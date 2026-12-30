// Page « Versions » : le journal des versions (JOURNAL.md) lu tel quel et mis
// en forme, sans copie. Sous-ensemble de Markdown du journal : titres de
// version (« ## 0.24.0 — 7 décembre 2026 »), paragraphes, listes à puces,
// gras et code en ligne. Le titre et l'introduction du fichier ne sont pas
// repris (la page a les siens).
//
// Module sans dépendance au navigateur (testé par node --test).

// [{ version, date, id, blocs: [{ type: 'paragraphe', texte } | { type: 'liste', items: [{ texte, sous: [texte] }] }] }]
export function analyserJournal(texte) {
  const versions = [];
  let v = null, bloc = null;
  for (const ligne of String(texte).split(/\r?\n/)) {
    const t = /^## (.+?)\s+—\s+(.+)$/.exec(ligne);
    if (t) {
      v = { version: t[1].trim(), date: t[2].trim(), id: idVersion(t[1]), blocs: [] };
      versions.push(v);
      bloc = null;
      continue;
    }
    if (!v) continue;
    if (!ligne.trim()) { bloc = null; continue; }
    const puce = /^[-*] (.*)$/.exec(ligne), sousPuce = /^\s{2,}[-*] (.*)$/.exec(ligne);
    const dernier = () => bloc.items[bloc.items.length - 1];
    if (puce) {
      if (!bloc || bloc.type !== 'liste') { bloc = { type: 'liste', items: [] }; v.blocs.push(bloc); }
      bloc.items.push({ texte: puce[1].trim(), sous: [] });
    } else if (sousPuce && bloc && bloc.type === 'liste') dernier().sous.push(sousPuce[1].trim());
    else if (bloc && bloc.type === 'liste') {
      const d = dernier();
      if (d.sous.length) d.sous[d.sous.length - 1] += ' ' + ligne.trim(); else d.texte += ' ' + ligne.trim();
    }
    else if (bloc) bloc.texte += ' ' + ligne.trim();
    else { bloc = { type: 'paragraphe', texte: ligne.trim() }; v.blocs.push(bloc); }
  }
  return versions;
}

// Ancre d'une version : « v0-24-0 », « avant-0-1-0 ».
export function idVersion(version) {
  const s = String(version).trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return /^\d/.test(s) ? 'v' + s : s;
}

// Segments d'une ligne : [{ type: 'texte' | 'gras' | 'code', texte }].
export function segments(s) {
  const r = [];
  for (const m of String(s).split(/(\*\*[^*]+\*\*|`[^`]+`)/)) {
    if (!m) continue;
    if (m.length > 4 && m.startsWith('**') && m.endsWith('**')) r.push({ type: 'gras', texte: m.slice(2, -2) });
    else if (m.length > 2 && m.startsWith('`') && m.endsWith('`')) r.push({ type: 'code', texte: m.slice(1, -1) });
    else r.push({ type: 'texte', texte: m });
  }
  return r;
}

// Typographie française à l'affichage (le journal est écrit au clavier) :
// apostrophe courbe, espaces insécables dans les guillemets et avant : ; ? !
export function typographier(s) {
  return String(s).replace(/'/g, '’').replace(/« /g, '«\u00a0').replace(/ »/g, '\u00a0»').replace(/ ([:;?!])/g, '\u00a0$1');
}

// HTML statique de la page « Versions » (outils/generer-versions.mjs) :
// { sommaire, sections }, chaînes échappées. La version en ligne est signalée.
const echapper = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const enLigneHtml = s => segments(s).map(x => (x.type === 'gras' ? `<strong>${echapper(typographier(x.texte))}</strong>`
  : x.type === 'code' ? `<code>${echapper(x.texte)}</code>` : echapper(typographier(x.texte)))).join('');
// ---- Thèmes (version 0.99.2) ----
// data/themes-versions.json donne une lettre par puce de chaque version (ou par paragraphe, sans puce) : le thème de
// la ligne, ou « - » pour une ligne de suivi. Les onglets par thème sont composés dans le navigateur à partir de ces
// marques (themes-versions.js) : une ligne du journal n'est écrite qu'une fois dans la page.
export const lignesDe = v => { const l = v.blocs.filter(b => b.type === 'liste').flatMap(b => b.items.map(i => i.texte)); return l.length ? l : v.blocs.map(b => b.texte); };
export function verifierClassement(versions, { themes, classement }) {
  const codes = new Set(themes.map(t => t.code)), fautes = [];
  for (const v of versions) {
    const c = classement[v.version], n = lignesDe(v).length;
    if (c == null) fautes.push(`${v.version} : version absente`);
    else if (c.length !== n) fautes.push(`${v.version} : ${c.length} lettre(s) pour ${n} ligne(s)`);
    else if ([...c].some(x => x !== '-' && !codes.has(x))) fautes.push(`${v.version} : lettre inconnue`);
  }
  for (const k of Object.keys(classement)) if (!versions.some(v => v.version === k)) fautes.push(`${k} : absente du journal`);
  return fautes;
}

// Une version du journal en HTML (titre de niveau 2, ou 4 dans une étape).
function versionEnHtml(v, enLigne, niveau = 2, classement = null) {
  const h = 'h' + niveau;
  const lettres = [...(classement ? classement[v.version] || '' : '')], puces = v.blocs.some(b => b.type === 'liste');
  const marque = deListe => { if (!classement || deListe !== puces) return ''; const c = lettres.shift(); return c && c !== '-' ? ` data-theme="${c}"` : ''; };
  return [
    `<section class="version" id="${v.id}" aria-labelledby="${v.id}-titre">`,
    `  <${h} id="${v.id}-titre">${echapper(v.version)} — ${echapper(typographier(v.date))}${v.version === enLigne ? ' <span class="statut officiel">version en ligne</span>' : ''}</${h}>`,
    ...v.blocs.map(b => (b.type === 'liste'
      ? '  <ul>\n' + b.items.map(i => `    <li${marque(true)}>${enLigneHtml(i.texte)}${i.sous.length ? '\n      <ul>\n' + i.sous.map(x => `        <li>${enLigneHtml(x)}</li>`).join('\n') + '\n      </ul>\n    ' : ''}</li>`).join('\n') + '\n  </ul>'
      : `  <p${marque(false)}>${enLigneHtml(b.texte)}</p>`)),
    '</section>',
  ].join('\n');
}

// ---- Étapes (version 0.72) ----
// Les étapes sont décrites dans data/etapes-versions.json (nom, première et
// dernière version, résumé) ; leurs dates sont tirées des titres du journal,
// jamais écrites à la main.
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

// « 6 décembre 2026 » → { jour: '6', mois: 'décembre', annee: '2026', cle: 20261206 } ; null si la date ne se lit pas.
export function lireDate(s) {
  const m = /^(1er|\d{1,2}) (\S+) (\d{4})$/.exec(String(s).trim());
  if (!m || !MOIS.includes(m[2])) return null;
  const j = m[1] === '1er' ? 1 : Number(m[1]);
  return { jour: m[1], mois: m[2], annee: m[3], cle: Number(m[3]) * 10000 + (MOIS.indexOf(m[2]) + 1) * 100 + j };
}

// Période d'une étape, d'après les dates de ses versions : « le 13 décembre 2026 »,
// « du 6 au 8 décembre 2026 », « du 15 juin au 6 décembre 2026 ». Chaque date
// affichée est l'une des dates du journal, reprise telle quelle.
export function periode(dates) {
  const lues = dates.map(d => { const x = lireDate(d); if (!x) throw new Error(`date illisible dans le journal : « ${d} »`); return x; });
  lues.sort((a, b) => a.cle - b.cle);
  const debut = lues[0], fin = lues[lues.length - 1];
  const complet = x => `${x.jour} ${x.mois} ${x.annee}`;
  if (debut.cle === fin.cle) return `le ${complet(debut)}`;
  if (debut.annee !== fin.annee) return `du ${complet(debut)} au ${complet(fin)}`;
  if (debut.mois !== fin.mois) return `du ${debut.jour} ${debut.mois} au ${complet(fin)}`;
  return `du ${debut.jour} au ${complet(fin)}`;
}

// Versions (de la plus récente à la plus ancienne, comme le journal) rangées
// dans les étapes (de la plus ancienne à la plus récente, comme le fichier) :
// [{ numero, id, nom, resume, versions, periode, premiere, derniere }], de la
// plus récente à la plus ancienne. Chaque version appartient à une étape et
// une seule ; une étape dont la dernière version est null reçoit les suivantes.
export function grouperEtapes(versions, etapes) {
  const chrono = [...versions].reverse(), pos = new Map(chrono.map((v, i) => [v.version, i]));
  let attendu = 0;
  const r = etapes.map((e, k) => {
    const i = pos.get(e.premiere);
    if (i == null) throw new Error(`étape « ${e.nom} » : version ${e.premiere} absente du journal`);
    if (i !== attendu) throw new Error(`étape « ${e.nom} » : commence à ${e.premiere}, ${chrono[attendu] ? chrono[attendu].version : 'aucune'} attendue`);
    const derniere = e.derniere == null ? chrono.length - 1 : pos.get(e.derniere);
    if (derniere == null || derniere < i) throw new Error(`étape « ${e.nom} » : dernière version ${e.derniere} absente ou antérieure`);
    if (e.derniere == null && k !== etapes.length - 1) throw new Error(`étape « ${e.nom} » : seule la dernière étape peut rester ouverte`);
    attendu = derniere + 1;
    const vs = chrono.slice(i, derniere + 1);
    return { numero: k + 1, id: `etape-${k + 1}`, nom: e.nom, resume: e.resume, versions: [...vs].reverse(), periode: periode(vs.map(v => v.date)), premiere: vs[0].version, derniere: vs[vs.length - 1].version };
  });
  if (attendu !== chrono.length) throw new Error(`versions hors étape à partir de ${chrono[attendu].version} : compléter data/etapes-versions.json`);
  return r.reverse();
}

const majuscule = s => s.charAt(0).toUpperCase() + s.slice(1);

// HTML statique de la page « Versions » (outils/generer-versions.mjs) :
// { sommaire, sections }, chaînes échappées. La version en ligne est signalée ;
// avec des étapes, chaque étape a sa période, son résumé et le détail de ses
// versions, replié sauf pour l'étape de la version en ligne.
export function journalEnHtml(versions, enLigne, etapes = null, classement = null) {
  if (!etapes) {
    const sommaire = '<ul>' + versions.map(v => `<li><a href="#${v.id}">${echapper(v.version)}</a></li>`).join('') + '</ul>';
    return { sommaire, sections: versions.map(v => versionEnHtml(v, enLigne)).join('\n') };
  }
  const groupes = grouperEtapes(versions, etapes);
  const sommaire = '<ol class="versions-etapes">' + groupes.map(g => `<li><a href="#${g.id}">Étape ${g.numero} · ${echapper(typographier(g.nom))}</a></li>`).join('') + '</ol>';
  const sections = groupes.map(g => {
    const enCours = g.versions.some(v => v.version === enLigne);
    const n = g.versions.length;
    const nomV = v => (/^avant/i.test(v) ? 'la version d’origine' : echapper(v));
    const bornes = n === 1 ? `version ${nomV(g.premiere)}` : `${n} versions, de ${nomV(g.premiere)} à ${nomV(g.derniere)}`;
    return [
      `<section class="etape" id="${g.id}" aria-labelledby="${g.id}-titre">`,
      `<h3 id="${g.id}-titre">Étape ${g.numero} · ${echapper(typographier(g.nom))}${enCours ? ' <span class="statut officiel">en cours</span>' : ''}</h3>`,
      `<p class="etape-periode">${echapper(majuscule(g.periode))} · ${bornes}</p>`,
      `<p class="etape-resume">${echapper(typographier(g.resume))}</p>`,
      `<details class="etape-detail"${enCours ? ' open' : ''}>`,
      `<summary>Détail ${n === 1 ? 'de la version' : `des ${n} versions`}</summary>`,
      ...g.versions.map(v => versionEnHtml(v, enLigne, 4, classement)),
      '</details>',
      '</section>',
    ].join('\n');
  }).join('\n');
  return { sommaire, sections };
}

// Page « Versions » régénérée : contenu entre les marqueurs remplacé.
export const MARQUEURS = { themes: ['<!-- debut-themes -->', '<!-- fin-themes -->'], sommaire: ['<!-- debut-sommaire -->', '<!-- fin-sommaire -->'], journal: ['<!-- debut-journal -->', '<!-- fin-journal -->'] };
export function pageVersions(page, journal, enLigne, etapes, themes) {
  const versions = analyserJournal(journal), fautes = verifierClassement(versions, themes);
  if (fautes.length) throw new Error(`data/themes-versions.json à compléter :\n${fautes.join('\n')}`);
  const { sommaire, sections } = journalEnHtml(versions, enLigne, etapes, themes.classement);
  // un onglet par thème, rempli dans le navigateur ; masqué sans JavaScript, où le journal entier reste affiché
  const onglets = themes.themes.map(t => `<section class="chapitre versions-theme" id="versions-${t.id}" data-theme-versions="${t.code}" hidden>\n  <h2>${echapper(typographier(t.nom))}</h2>\n  <p class="chapitre-intro">${echapper(typographier(t.resume))}</p>\n</section>`).join('\n');
  let r = page;
  for (const [cle, contenu] of [['sommaire', sommaire], ['journal', sections], ['themes', onglets]]) {
    const [a, b] = MARQUEURS[cle], i = r.indexOf(a), j = r.indexOf(b);
    if (i < 0 || j < i) throw new Error(`versions.html : marqueurs ${cle} absents`);
    r = r.slice(0, i + a.length) + '\n' + contenu + '\n' + r.slice(j);
  }
  return r;
}
