// Relecture des textes « à valider » (version 0.81).
//
// - extraireMarques(racine) : tous les passages marqués à valider du site :
//   · données (data/*.json) : clés « a_valider » (l'objet et ses textes, hors
//     objets imbriqués qui portent leur propre marque), « libelle_a_valider »
//     (libellé et nom court), « sous_titre_a_valider » (sous-titre), « <champ>_a_valider » (ce champ seul) ;
//   · pages (*.html) : éléments « data-a-valider » (leur contenu HTML) et notes
//     « Ce texte est provisoire » (class="note provisoire"), qui valent pour la page.
// - genererDocument(marques, ancien) : docs/relecture-a-valider.md, rangé par
//   page, vue, fiche ou fenêtre ; chaque passage numéroté, avec son emplacement
//   exact, son texte intégral, une case « validé » et un champ « correction »
//   par texte. Les cases et corrections déjà remplies sont conservées.
// - lireDocument(md) : passages, cases cochées et corrections.
// - appliquerRelecture(racine, md) : applique les corrections (si le texte du
//   site est encore celui du document), puis retire les marques des passages
//   validés. Les fichiers sont modifiés à l'endroit exact : le reste du texte,
//   mise en forme comprise, ne change pas.
//
// Usage : node outils/relecture.mjs --ecrire   (régénère le document)
//         node outils/appliquer-relecture.mjs  (applique le document rempli)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DOCUMENT = 'docs/relecture-a-valider.md';

// ---------------------------------------------------------------------------
// JSON avec positions : chaque valeur garde son début et sa fin dans le texte.

export function analyserJson(t) {
  let i = 0;
  const blanc = () => { while (i < t.length && /\s/.test(t[i])) i++; };
  const chaine = () => {
    const debut = i; i++;
    while (t[i] !== '"') { if (t[i] === '\\') i++; i++; }
    i++;
    return { type: 'chaine', debut, fin: i, valeur: JSON.parse(t.slice(debut, i)) };
  };
  const valeur = () => {
    blanc();
    const debut = i;
    if (t[i] === '{') {
      i++; const membres = [];
      blanc();
      if (t[i] === '}') { i++; return { type: 'objet', debut, fin: i, membres }; }
      for (;;) {
        blanc();
        const cle = chaine();
        blanc(); i++; // :
        const v = valeur();
        membres.push({ cle: cle.valeur, debutCle: cle.debut, valeur: v });
        blanc();
        if (t[i] === ',') { i++; continue; }
        i++; return { type: 'objet', debut, fin: i, membres };
      }
    }
    if (t[i] === '[') {
      i++; const elements = [];
      blanc();
      if (t[i] === ']') { i++; return { type: 'liste', debut, fin: i, elements }; }
      for (;;) {
        elements.push(valeur());
        blanc();
        if (t[i] === ',') { i++; continue; }
        i++; return { type: 'liste', debut, fin: i, elements };
      }
    }
    if (t[i] === '"') return chaine();
    const m = /^(true|false|null|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/.exec(t.slice(i, i + 40));
    i += m[0].length;
    return { type: 'autre', debut, fin: i, valeur: JSON.parse(m[0]) };
  };
  const racine = valeur();
  return racine;
}

export function noeudA(racine, chemin) {
  let n = racine;
  for (const k of chemin) {
    if (!n) return null;
    if (n.type === 'objet') n = (n.membres.find(m => m.cle === k) || {}).valeur;
    else if (n.type === 'liste') n = n.elements[k];
    else return null;
  }
  return n || null;
}

// Texte sans la propriété « cle » de l'objet au chemin donné (virgule comprise).
export function retirerPropriete(t, chemin, cle) {
  const o = noeudA(analyserJson(t), chemin);
  if (!o || o.type !== 'objet') throw new Error(`objet introuvable : ${chemin.join('.')}`);
  const k = o.membres.findIndex(m => m.cle === cle);
  if (k < 0) throw new Error(`clé « ${cle} » introuvable : ${chemin.join('.')}`);
  const m = o.membres[k];
  if (k > 0) return t.slice(0, o.membres[k - 1].valeur.fin) + t.slice(m.valeur.fin);
  if (o.membres.length > 1) return t.slice(0, m.debutCle) + t.slice(o.membres[1].debutCle);
  return t.slice(0, o.debut + 1) + t.slice(o.fin - 1);
}

export function remplacerChaine(t, chemin, nouveau) {
  const n = noeudA(analyserJson(t), chemin);
  if (!n || n.type !== 'chaine') throw new Error(`texte introuvable : ${chemin.join('.')}`);
  return t.slice(0, n.debut) + JSON.stringify(nouveau) + t.slice(n.fin);
}

// ---------------------------------------------------------------------------
// Extraction

// Clés techniques : jamais des textes à relire.
const TECHNIQUES = new Set(['id', 'ids', 'source', 'sources', 'url', 'couleur', 'cible', 'commande', 'unite', 'statut', 'date_controle',
  'date_consultation', 'reference', 'categorie', 'groupe', 'regle', 'offreurs', 'blocs', 'annee', 'annees', 'cle', 'cles', 'type', 'noeud',
  'noeuds', 'profil', 'applique_a', 'fichier', 'icone', 'perimetre', 'perimetres', 'etat', 'entite', 'membres', 'ordre', 'colonne', 'methode_id',
  'fond', 'champs', 'population', 'etablissements_ids']);
const NOMS = new Set(['libelle', 'court', 'titre', 'nom', 'nom_complet', 'geste', 'sous_titre', 'indicateur']);
// texte lisible : au moins un mot de trois lettres, moins de chiffres que de lettres (exclut coordonnées, tracés, codes)
const lisible = v => /\p{L}{3}/u.test(v) && (v.match(/\p{L}/gu) || []).length > (v.match(/[\d.,;:\-+]/g) || []).length;
const estTexte = (cle, v) => typeof v === 'string' && v.trim() && (NOMS.has(cle) || /\s/.test(v.trim()) || v.length > 25) && !/^https?:\/\//.test(v) && !/^[a-z0-9_]+$/.test(v) && lisible(v);

function textesDe(o, chemin, sortie, racine = true, cle = '') {
  if (Array.isArray(o)) { o.forEach((v, i) => textesDe(v, [...chemin, i], sortie, false, cle)); return; }
  if (o && typeof o === 'object') {
    if (!racine && o.a_valider === true) return; // passage à part
    // enregistrement chiffré (statut et source) : sa méthode relève de « Sources et méthodes », non de la relecture des textes
    if (!racine && 'statut' in o && 'source' in o) return;
    for (const [k, v] of Object.entries(o)) {
      if (TECHNIQUES.has(k) || k.endsWith('a_valider')) continue;
      textesDe(v, [...chemin, k], sortie, false, k);
    }
    return;
  }
  if (estTexte(cle, o)) sortie.push({ champ: chemin, texte: o });
}

const valeurA = (o, chemin) => chemin.reduce((x, k) => (x == null ? x : x[k]), o);

function marquesDonnees(racine) {
  const res = [];
  for (const nom of fs.readdirSync(path.join(racine, 'data')).filter(f => f.endsWith('.json')).sort()) {
    const fichier = 'data/' + nom;
    const d = JSON.parse(fs.readFileSync(path.join(racine, fichier), 'utf8'));
    (function parcourir(o, chemin) {
      if (Array.isArray(o)) return o.forEach((v, i) => parcourir(v, [...chemin, i]));
      if (!o || typeof o !== 'object') return;
      for (const [k, v] of Object.entries(o)) {
        if (!k.endsWith('a_valider') || v !== true) continue;
        const champs = [];
        if (k === 'libelle_a_valider') for (const c of ['libelle', 'court']) { if (typeof o[c] === 'string') champs.push({ champ: [c], texte: o[c] }); }
        else if (k === 'sous_titre_a_valider') { if (typeof o.sous_titre === 'string') champs.push({ champ: ['sous_titre'], texte: o.sous_titre }); }
        // « <champ>_a_valider » (version 0.82, par exemple « dans_le_diagramme_a_valider ») : ce seul champ
        else if (k !== 'a_valider' && typeof o[k.slice(0, -'_a_valider'.length)] === 'string') { const c = k.slice(0, -'_a_valider'.length); champs.push({ champ: [c], texte: o[c] }); }
        else textesDe(o, [], champs);
        res.push({ id: { f: fichier, p: chemin, m: k }, fichier, chemin, marque: k, objet: o, champs, donnees: d });
      }
      for (const [k, v] of Object.entries(o)) parcourir(v, [...chemin, k]);
    })(d, []);
  }
  return res;
}

const empreinte = s => { let h = 2166136261; for (const c of s) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619) >>> 0; } return h.toString(16).padStart(8, '0'); };
const RE_ELEMENT = /<([a-z][a-z0-9]*)\b([^>]*?)\sdata-a-valider(?:="")?([^>]*)>([\s\S]*?)<\/\1>/g;
const RE_NOTE = /<p class="note provisoire">([^<]*)<\/p>/g;

function marquesPages(racine) {
  const res = [];
  for (const fichier of fs.readdirSync(racine).filter(f => f.endsWith('.html')).sort()) {
    const h = fs.readFileSync(path.join(racine, fichier), 'utf8');
    const titre = (/<h1>([^<]*)<\/h1>/.exec(h) || [, fichier])[1];
    let n = 0;
    for (const m of h.matchAll(RE_ELEMENT)) {
      n++;
      res.push({ id: { f: fichier, m: 'data-a-valider', e: empreinte(m[4]) }, fichier, marque: 'data-a-valider', page: titre, rang: n, balise: m[1],
        champs: [{ champ: ['html'], texte: m[4] }] });
    }
    for (const m of h.matchAll(RE_NOTE)) {
      res.push({ id: { f: fichier, m: 'note-provisoire' }, fichier, marque: 'note-provisoire', page: titre, champs: [], note: m[1] });
    }
  }
  return res;
}

export function extraireMarques(racine = RACINE) {
  return [...marquesDonnees(racine), ...marquesPages(racine)];
}

// ---------------------------------------------------------------------------
// Emplacements : groupe (page, vue, fiche, fenêtre) et intitulé lisible.

export const GROUPES = ['Bandeau et fenêtres « i »', 'Diagramme : libellés et familles d’offreurs', 'Fiches des blocs', 'Vue Professionnels', 'Démo et thématiques', 'Aide des gestes', 'Documentation', 'Autres textes'];
export function emplacement(m) {
  const p = (m.chemin || []).join('.');
  const f = m.fichier;
  const nomObjet = m.objet && (m.objet.libelle || m.objet.titre || m.objet.nom || m.objet.geste || m.objet.id);
  if (m.marque === 'data-a-valider') return { groupe: 'Documentation', titre: `${m.page} : paragraphe n° ${m.rang} à valider` };
  if (m.marque === 'note-provisoire') return { groupe: 'Documentation', titre: `${m.page} : page entière (note « texte provisoire »)` };
  if (f === 'data/nomenclature.json' && p.startsWith('perimetres')) return { groupe: 'Bandeau et fenêtres « i »', titre: `Périmètre ${m.objet.libelle} : ${m.marque === 'sous_titre_a_valider' ? 'sous-titre' : 'textes'}` };
  if (f === 'data/textes.json' && p.startsWith('bandeau.tuiles.')) return { groupe: 'Bandeau et fenêtres « i »', titre: `Fenêtre « i » ${m.chemin[2]}${m.chemin[3] ? ', ' + m.chemin.slice(3).join(', ') : ''}` };
  if (f === 'data/carte.json') return { groupe: 'Bandeau et fenêtres « i »', titre: p ? `Cartes des fenêtres « i » : ${nomObjet || p}` : 'Cartes des fenêtres « i » : textes du fichier' };
  if (f === 'data/consommation.json') return { groupe: 'Diagramme : libellés et familles d’offreurs', titre: `Libellé du bloc ${m.objet.id}` };
  if (/familles_offreurs/.test(p)) return { groupe: 'Diagramme : libellés et familles d’offreurs', titre: `Familles d’offreurs (${f.replace('data/', '')})` };
  if (f === 'data/textes.json' && p.startsWith('fiches.noeuds.')) return { groupe: 'Fiches des blocs', titre: `Fiche ${m.chemin[2]} : description` };
  if (f === 'data/textes.json' && p.startsWith('structure_financement')) return { groupe: 'Fiches des blocs', titre: 'Fiches, onglet « Évolution » : structure du financement' };
  if (f === 'data/effectifs.json') return { groupe: 'Fiches des blocs', titre: p ? `Fiches, onglet « Effectifs » : ${p}` : 'Fiches, onglet « Effectifs » : textes du fichier' };
  if (f === 'data/reperes.json') return { groupe: 'Fiches des blocs', titre: p ? `Fiches, repères : ${p}` : 'Fiches, repères : textes du fichier' };
  if (f === 'data/professions.json' || (f === 'data/textes.json' && p.startsWith('professions'))) return { groupe: 'Vue Professionnels', titre: nomObjet ? `Métier : ${nomObjet}` : 'Vue Professionnels : textes' };
  if (f === 'data/parcours.json') {
    const parc = m.donnees.parcours[m.chemin[1]];
    return { groupe: 'Démo et thématiques', titre: `${parc.titre}, étape ${m.chemin[3] + 1}${m.objet.titre ? ' : ' + m.objet.titre : ''}` };
  }
  if (f === 'data/textes.json' && p.startsWith('aide.')) return { groupe: 'Aide des gestes', titre: `Geste : ${m.objet.geste}` };
  return { groupe: 'Autres textes', titre: `${f} › ${p || '(racine)'}` };
}

// ---------------------------------------------------------------------------
// Document

const cleId = id => JSON.stringify(id);
const citer = t => String(t).split('\n').map(l => '> ' + l).join('\n');

export function lireDocument(md) {
  const passages = [];
  const blocs = md.split('<!-- relecture {').slice(1).map(b => '{' + b);
  for (const b of blocs) {
    const fin = b.indexOf(' -->');
    const id = JSON.parse(b.slice(0, fin));
    const corps = b.slice(fin + 4);
    const valide = /^- \[[xX]\] validé/m.test(corps);
    const champs = [];
    for (const c of corps.split('<!-- champ [').slice(1).map(x => '[' + x)) {
      const f = c.indexOf(' -->');
      const champ = JSON.parse(c.slice(0, f));
      const reste = c.slice(f + 4);
      const lignes = [];
      for (const l of reste.replace(/^\n/, '').split('\n')) { if (!l.startsWith('>')) break; lignes.push(l.replace(/^> ?/, '')); }
      const corr = /```correction\n([\s\S]*?)```/.exec(reste);
      const correction = corr && corr[1].replace(/\n$/, '');
      champs.push({ champ, original: lignes.join('\n'), correction: correction ? correction : null });
    }
    passages.push({ id, cle: cleId(id), valide, champs });
  }
  return passages;
}

export function genererDocument(marques, ancien = '', version = '') {
  const avant = new Map(lireDocument(ancien).map(p => [p.cle, p]));
  const parGroupe = new Map(GROUPES.map(g => [g, []]));
  for (const m of marques) parGroupe.get(emplacement(m).groupe).push(m);
  const l = [];
  l.push('# Relecture des textes à valider', '');
  l.push(`Document de relecture${version ? ` de la version ${version}` : ''}, produit par \`node outils/relecture.mjs --ecrire\` à partir des marques du site (données \`a_valider\`, \`libelle_a_valider\`, \`sous_titre_a_valider\`, \`<champ>_a_valider\` ; pages \`data-a-valider\` et notes « texte provisoire »). ${marques.length} passages.`, '');
  l.push('Mode d’emploi :', '');
  l.push('1. Pour valider un passage tel quel, cocher sa case : `- [x] validé`.');
  l.push('2. Pour le corriger, écrire le texte corrigé, en entier, dans le bloc « correction » du texte concerné, et cocher la case si le passage est validé après correction. Un bloc laissé vide ne change rien.');
  l.push('3. Appliquer : `node outils/appliquer-relecture.mjs`. Les corrections sont écrites à l’endroit exact (si le texte du site n’a pas changé depuis le document), puis les marques des passages validés sont retirées. Un passage non coché garde sa marque.');
  l.push('4. Régénérer le document (`node outils/relecture.mjs --ecrire`) conserve les cases et les corrections déjà remplies.', '');
  l.push('Les commentaires `<!-- relecture … -->` et `<!-- champ … -->` repèrent chaque passage : ne pas les modifier.', '');
  let n = 0;
  for (const [g, liste] of parGroupe) {
    if (!liste.length) continue;
    l.push(`## ${g}`, '');
    for (const m of liste) {
      n++;
      const e = emplacement(m);
      const prec = avant.get(cleId(m.id));
      l.push(`### ${n}. ${e.titre}`, '');
      l.push(`<!-- relecture ${cleId(m.id)} -->`);
      if (m.chemin) l.push(`Emplacement : \`${m.fichier}\` › \`${m.chemin.join('.') || '(racine)'}\` (marque \`${m.marque}\`)`, '');
      else if (m.marque === 'data-a-valider') l.push(`Emplacement : \`${m.fichier}\`, élément \`<${m.balise} data-a-valider>\` n° ${m.rang} de la page`, '');
      else l.push(`Emplacement : \`${m.fichier}\`, note \`<p class="note provisoire">\` (« ${m.note} ») : la valider retire la note de la page.`, '');
      l.push(`- [${prec && prec.valide ? 'x' : ' '}] validé`, '');
      for (const c of m.champs) {
        const pc = prec && prec.champs.find(x => JSON.stringify(x.champ) === JSON.stringify(c.champ));
        l.push(`**\`${c.champ.join('.')}\`**`, '', `<!-- champ ${JSON.stringify(c.champ)} -->`, citer(c.texte), '', 'Correction :', '', '```correction', ...(pc && pc.correction ? [pc.correction] : []), '```', '');
      }
    }
  }
  return l.join('\n').replace(/\n{3,}/g, '\n\n') + '\n';
}

// ---------------------------------------------------------------------------
// Application

export function appliquerRelecture(racine, md) {
  const passages = lireDocument(md);
  const rapport = { corrections: 0, marquesRetirees: 0, erreurs: [], fichiers: new Set() };
  const lire = f => fs.readFileSync(path.join(racine, f), 'utf8');
  const ecrire = (f, t) => { fs.writeFileSync(path.join(racine, f), t); rapport.fichiers.add(f); };
  for (const p of passages) {
    const { id } = p;
    const aCorriger = p.champs.filter(c => c.correction != null && c.correction !== c.original);
    if (!aCorriger.length && !p.valide) continue;
    if (!fs.existsSync(path.join(racine, id.f))) { rapport.erreurs.push(`${id.f} : fichier absent`); continue; }
    let t = lire(id.f);
    if (id.f.endsWith('.json')) {
      const o = noeudA(analyserJson(t), id.p);
      const marque = o && o.type === 'objet' && o.membres.find(m => m.cle === id.m);
      // correction déjà écrite (seconde application du même document) : rien à refaire
      const dejaFaite = c => { const n = noeudA(analyserJson(t), [...id.p, ...c.champ]); return n && n.type === 'chaine' && n.valeur === c.correction; };
      if (!marque) { if (!p.valide || aCorriger.some(c => !dejaFaite(c))) rapport.erreurs.push(`${id.f} › ${id.p.join('.')} : marque « ${id.m} » absente`); continue; }
      let ok = true;
      for (const c of aCorriger) {
        const chemin = [...id.p, ...c.champ];
        const n = noeudA(analyserJson(t), chemin);
        if (dejaFaite(c)) continue;
        if (!n || n.type !== 'chaine' || n.valeur !== c.original) { rapport.erreurs.push(`${id.f} › ${chemin.join('.')} : le texte du site a changé depuis le document, correction non appliquée`); ok = false; continue; }
        t = remplacerChaine(t, chemin, c.correction); rapport.corrections++;
      }
      if (p.valide && ok) { t = retirerPropriete(t, id.p, id.m); rapport.marquesRetirees++; }
      JSON.parse(t);
      ecrire(id.f, t);
    } else if (id.m === 'data-a-valider') {
      const original = p.champs[0] ? p.champs[0].original : null;
      const cible = [...t.matchAll(RE_ELEMENT)].find(m => empreinte(m[4]) === id.e);
      if (!cible) {
        const fait = p.valide && aCorriger.every(c => t.includes('>' + c.correction + '<'));
        if (!fait && !(p.valide && !aCorriger.length && original && t.includes('>' + original + '<'))) rapport.erreurs.push(`${id.f} : élément à valider introuvable (texte changé depuis le document ?)`);
        continue;
      }
      let contenu = cible[4];
      if (aCorriger.length) {
        if (contenu !== original) { rapport.erreurs.push(`${id.f} : le texte du site a changé depuis le document`); continue; }
        contenu = aCorriger[0].correction; rapport.corrections++;
      }
      const ouvrante = p.valide ? `<${cible[1]}${cible[2]}${cible[3]}>` : `<${cible[1]}${cible[2]} data-a-valider=""${cible[3]}>`;
      if (p.valide) rapport.marquesRetirees++;
      t = t.slice(0, cible.index) + ouvrante + contenu + `</${cible[1]}>` + t.slice(cible.index + cible[0].length);
      ecrire(id.f, t);
    } else if (id.m === 'note-provisoire' && p.valide) {
      const m = RE_NOTE.exec(t); RE_NOTE.lastIndex = 0;
      if (!m) { continue; }
      const debutLigne = t.lastIndexOf('\n', m.index) + 1, finLigne = t.indexOf('\n', m.index + m[0].length);
      const ligneSeule = t.slice(debutLigne, m.index).trim() === '' && t.slice(m.index + m[0].length, finLigne).trim() === '';
      t = ligneSeule ? t.slice(0, debutLigne) + t.slice(finLigne + 1) : t.slice(0, m.index) + t.slice(m.index + m[0].length);
      rapport.marquesRetirees++;
      ecrire(id.f, t);
    }
  }
  rapport.fichiers = [...rapport.fichiers].sort();
  return rapport;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url) && process.argv.includes('--ecrire')) {
  const cible = path.join(RACINE, DOCUMENT);
  const ancien = fs.existsSync(cible) ? fs.readFileSync(cible, 'utf8') : '';
  const version = JSON.parse(fs.readFileSync(path.join(RACINE, 'data/site.json'), 'utf8')).version;
  const marques = extraireMarques(RACINE);
  fs.writeFileSync(cible, genererDocument(marques, ancien, version));
  console.log(`${DOCUMENT} : ${marques.length} passages.`);
}
