// Page « Cartographie des données » (version 0.80) : pour chaque source du
// registre (data/sources.json), son producteur, le jeu de données, les années,
// le statut des chiffres qui en viennent et les emplacements du site où elle
// sert, avec un lien direct. Tout est calculé depuis les données : les chiffres
// qui la citent (source initiale ou de vérification), les points de la page
// « Écarts » et les autres fichiers qui la nomment (textes des fiches, fenêtres
// « i »). Présentation (décision de l'auteur, version 0.80) : diagramme de flux
// en tête, puis tableau filtrable, puis cartes par producteur (cinq ouvertes).
//
// assemblerCartographie est sans DOM (testé par node --test) ; les fonctions
// « rendre… » construisent la page.

import { FICHIERS_CHIFFRES, decrireChemin, anneesDe, ongletDe, organismeCourt, verificationsDe, ONGLETS_SOURCES } from '../sources-methodes.js';
import { listerEnregistrements } from '../donnees.js';
import { sourcesDesEcarts } from '../ecarts.js';
import { LIBELLES_STATUT, STATUTS } from '../statut.js';
import { col } from '../export-tableau.js';
import { boutonTelecharger } from './telecharger.js';

// Vues du site (colonne de droite du diagramme de flux) : les onglets de
// « Sources et méthodes », plus les pages et textes qui citent une source sans en lire de chiffre.
// Les chiffres des établissements servent à leur périmètre (activité, version 0.90), à sa fenêtre « i » et
// aux fiches hospitalières.
const LIBELLES_VUES = { etablissements: 'Établissements (périmètre, fenêtre « i » et fiches hospitalières)' };
export const VUES = [
  ...ONGLETS_SOURCES.filter(o => !['principes', 'sources'].includes(o.id)).map(o => ({ id: o.id, libelle: LIBELLES_VUES[o.id] || o.libelle, ...(LIBELLES_VUES[o.id] ? { court: o.id === 'etablissements' ? 'Établissements' : o.libelle } : {}) })),
  { id: 'textes', libelle: 'Textes des fiches et fenêtres' },
  { id: 'ecarts', libelle: 'Écarts et incohérences' },
];
const PERIMETRE_VUE = { csbm: null, ondam: 'ondam', dcsi: 'dcsi', pathologies: 'pathologies', professionnels: 'professions', etablissements: 'etablissements', indicateurs: null };
const adresseVue = v => (PERIMETRE_VUE[v] ? `index.html?perimetre=${PERIMETRE_VUE[v]}` : 'index.html');

// Emplacement du site où sert un chiffre : { cle, libelle, adresse }.
const CONTEXTE_FENETRE = { cofog: ['info-ondam', 'donnees', 'Fenêtre « i » de l’ONDAM'], international: ['info-dcsi', 'international', 'Fenêtre « i » de la DCSi, International'],
  deciles: ['info-reste_a_charge', 'donnees', 'Fenêtre « i » du reste à charge'], balance: ['info-importations', 'donnees', 'Fenêtre « i » des importations'] };
export function emplacementDe(chemin, donnees) {
  const p = chemin.split('.');
  const C = donnees.consommation || {};
  const fiche = (id, libelle, extra = '') => ({ cle: 'entite:' + id + extra, libelle: `Fiche : ${libelle}`, adresse: `index.html?entite=${encodeURIComponent(id)}${extra}` });
  const fenetre = (panneau, rubrique, libelle) => ({ cle: `${panneau}:${rubrique}`, libelle, adresse: `index.html?panneau=${panneau}&rubrique=${rubrique}` });
  switch (p[0]) {
    case 'agregats': {
      const v = ongletDe(chemin, donnees);
      return { cle: 'vue:' + v, libelle: `Vue ${ONGLETS_SOURCES.find(o => o.id === v).libelle} et son indicateur du bandeau`, adresse: adresseVue(v) };
    }
    case 'consommation': {
      const liste = C[p[1]];
      const e = Array.isArray(liste) ? liste[+p[2]] : null;
      if (p[1] === 'ondam') return { cle: 'vue:ondam', libelle: 'Vue ONDAM', adresse: 'index.html?perimetre=ondam' };
      if (p[1] === 'postes_hors_csbm' && e) return fiche(e.id, e.libelle, '&perimetre=dcsi');
      if (p[1] === 'modes_remuneration') {
        const g = (C.modes_remuneration.groupes || [])[+p[3]], o = g && (C.offreurs || []).find(x => x.id === g.offreur);
        return o ? fiche(o.id, `${o.libelle}, modes de financement`, '&isoler=1&modes=1') : { cle: 'vue:csbm', libelle: 'Vue CSBM', adresse: 'index.html' };
      }
      if (e && e.id && e.libelle) return fiche(e.id, e.libelle);
      return { cle: 'vue:csbm', libelle: 'Vue CSBM', adresse: 'index.html' };
    }
    case 'emploi': return { cle: 'colonne-destinations', libelle: 'Colonne « Destinations » (emploi des ressources)', adresse: 'index.html?panneau=colonne-destinations' };
    case 'perspective': return ['population', 'pib', 'ipc'].includes(p[1])
      ? { cle: 'bandeau', libelle: 'Bandeau (part du PIB, par habitant) et courbes d’évolution', adresse: 'index.html?panneau=info-csbm&rubrique=evolution' }
      : { cle: 'fiches-detail', libelle: 'Fiches, onglet « Détail » (mise en perspective)', adresse: 'index.html?entite=agg_med' };
    case 'organismes': {
      const O = donnees.organismes || {};
      const o = p[1] === 'organismes' ? (O.organismes || [])[+p[2]] : null;
      return o ? fiche('org.' + o.id, o.court || o.libelle) : { cle: 'explorer-organismes', libelle: 'Explorer, organismes', adresse: 'index.html?panneau=explorer' };
    }
    case 'pathologies': return { cle: 'vue:pathologies', libelle: 'Vue Pathologies', adresse: 'index.html?perimetre=pathologies' };
    case 'professions': return p[1] === 'reperes_offreurs'
      ? { cle: 'fiches-effectifs', libelle: 'Fiches des offreurs, onglet « Effectifs »', adresse: 'index.html?entite=agg_es_pub' }
      : { cle: 'vue:pathologies-pro', libelle: 'Vue Professionnels', adresse: 'index.html?perimetre=professions' };
    case 'carte': return p[1] === 'etablissements'
      ? fenetre('info-etablissements', 'capacites', 'Fenêtre « i » des établissements, carte')
      : fenetre('info-professions', 'cartographie', 'Fenêtre « i » des professionnels, cartographie');
    case 'demographie': return fenetre('info-professions', 'demographie', 'Fenêtre « i » des professionnels, pyramide des âges');
    case 'effectifs': return { cle: 'fiches-effectifs', libelle: 'Fiches des offreurs, onglet « Effectifs »', adresse: 'index.html?entite=agg_es_pub' };
    case 'contexte': { const f = CONTEXTE_FENETRE[p[1]]; return f ? fenetre(...f) : fenetre('info-csbm', 'donnees', 'Fenêtres « i » du bandeau'); }
    case 'secteurs': return fiche('agg_med', 'Médecins libéraux, par secteur conventionnel', '&isoler=1&secteurs=1');
    case 'revalorisations': return fiche('agg_med', 'Médecins libéraux, revalorisations (onglet « Évolution »)');
    case 'reperes': return p[1] === 'activite_hospitaliere'
      ? fenetre('info-etablissements', 'activite', 'Fenêtre « i » des établissements, activité')
      : fiche('agg_med', 'Médecins libéraux, repères hors champ');
    default: return { cle: 'vue:csbm', libelle: 'Vue CSBM', adresse: 'index.html' };
  }
}

// Fichiers qui nomment une source sans en lire de chiffre (listes « sources »
// des textes, des fenêtres « i », du glossaire…) : emplacement de chaque fichier.
const FICHIERS_TEXTES = {
  textes: ['textes', 'Textes des fiches et des limites', 'index.html?entite=agg_med'],
  nomenclature: ['textes', 'Définitions des périmètres (fenêtres « i »)', 'index.html?panneau=info-csbm&rubrique=definition'],
  contexte: ['textes', 'Fenêtres « i » du bandeau', 'index.html?panneau=info-csbm&rubrique=financement'],
  glossaire: ['textes', 'Glossaire', 'glossaire.html'],
  parcours: ['textes', 'Démo et thèmes', 'index.html?panneau=parcours'],
  organismes: ['textes', 'Explorer, organismes', 'index.html?panneau=explorer'],
  effectifs: ['textes', 'Fiches des offreurs, onglet « Effectifs »', 'index.html?entite=agg_es_pub'],
  demographie: ['textes', 'Fenêtre « i » des professionnels : pyramide des âges', 'index.html?panneau=info-professions&rubrique=demographie'],
  carte: ['textes', 'Fenêtres « i » : cartes', 'index.html?panneau=info-etablissements&rubrique=capacites'],
  reperes: ['textes', 'Fiches : repères hors champ', 'index.html?entite=agg_med'],
  revalorisations: ['textes', 'Fiche des médecins libéraux et autres libéraux, revalorisations', 'index.html?entite=agg_med'],
};
// Sources nommées dans le code (listes « SOURCES » des vues) : un test vérifie
// que toute source du registre citée dans src/ figure ici.
export const SOURCES_DU_CODE = {
  ameli_cartographie: ['vue:pathologies', 'Vue Pathologies (ligne des sources)', 'index.html?perimetre=pathologies', 'pathologies'],
  ameli_cartographie_methode: ['vue:pathologies', 'Vue Pathologies (ligne des sources)', 'index.html?perimetre=pathologies', 'pathologies'],
  drees_effectifs_hosp_series: ['vue:professions', 'Vue Professionnels (ligne des sources)', 'index.html?perimetre=professions', 'professionnels'],
  drees_demographie_ps: ['vue:professions', 'Vue Professionnels (ligne des sources)', 'index.html?perimetre=professions', 'professionnels'],
  insee_bts_series: ['vue:professions', 'Vue Professionnels (ligne des sources)', 'index.html?perimetre=professions', 'professionnels'],
  insee_esane_2021: ['vue:professions', 'Vue Professionnels (ligne des sources)', 'index.html?perimetre=professions', 'professionnels'],
  insee_esane_2022: ['vue:professions', 'Vue Professionnels (ligne des sources)', 'index.html?perimetre=professions', 'professionnels'],
  insee_esane_2023: ['vue:professions', 'Vue Professionnels (ligne des sources)', 'index.html?perimetre=professions', 'professionnels'],
  insee_esane_2024: ['vue:professions', 'Vue Professionnels (ligne des sources)', 'index.html?perimetre=professions', 'professionnels'],
  drees_es2026_conso: ['vue:professions', 'Vue Professionnels (ligne des sources)', 'index.html?perimetre=professions', 'professionnels'],
  drees_es2026_effectifs: ['vue:professions', 'Vue Professionnels (ligne des sources)', 'index.html?perimetre=professions', 'professionnels'],
};
function sourcesNommees(v, ids, vues = new Set()) {
  if (typeof v === 'string') { if (ids.has(v)) vues.add(v); return vues; }
  if (Array.isArray(v)) { for (const x of v) sourcesNommees(x, ids, vues); return vues; }
  if (v && typeof v === 'object') for (const x of Object.values(v)) sourcesNommees(x, ids, vues);
  return vues;
}

// Assemble la cartographie : { sources: [...], producteurs: [...], liens: [...], nonUtilisees: [...] }.
export function assemblerCartographie(donnees) {
  const registre = donnees.sources.sources;
  const ids = new Set(Object.keys(registre));
  const fiches = Object.fromEntries([...ids].map(id => [id, {
    id, ...registre[id], producteur: organismeCourt(donnees, registre[id].organisme) || registre[id].organisme,
    chiffres: 0, verifies: 0, parStatut: Object.fromEntries(STATUTS.map(s => [s, 0])), annees: new Set(),
    vues: new Map(), emplacements: new Map(),
  }]));
  const inconnues = new Set();
  const ajouter = (id, vue, emplacement, poids = 1) => {
    const f = fiches[id];
    if (!f) { inconnues.add(id); return; }
    f.vues.set(vue, (f.vues.get(vue) || 0) + poids);
    if (emplacement && !f.emplacements.has(emplacement.cle)) f.emplacements.set(emplacement.cle, emplacement);
  };
  for (const fichier of FICHIERS_CHIFFRES) {
    if (!donnees[fichier]) continue;
    for (const { chemin, enr } of listerEnregistrements(donnees[fichier], fichier)) {
      const vue = ongletDe(chemin, donnees), lieu = emplacementDe(chemin, donnees);
      if (fiches[enr.source]) {
        const f = fiches[enr.source];
        f.chiffres++; f.parStatut[enr.statut]++;
        anneesDe(enr, decrireChemin(chemin, donnees).annee).forEach(a => f.annees.add(a));
      }
      ajouter(enr.source, vue, lieu);
      for (const v of verificationsDe(enr)) { ajouter(v.source, vue, lieu); if (fiches[v.source]) fiches[v.source].verifies++; }
      // sources d'entrée d'une estimation (version 0.80), citées dans sa référence
      for (const id of enr.sources_complementaires || []) ajouter(id, vue, lieu);
    }
  }
  const ecarts = sourcesDesEcarts(donnees);
  for (const [id, n] of Object.entries(ecarts)) ajouter(id, 'ecarts', { cle: 'ecarts', libelle: `Écarts et incohérences (${n}\u00a0point${n > 1 ? 's' : ''})`, adresse: 'ecarts.html' }, n);
  for (const [id, [cle, libelle, adresse, vue]] of Object.entries(SOURCES_DU_CODE)) {
    if (!fiches[id]) continue;
    if (fiches[id].vues.size) { if (!fiches[id].emplacements.has(cle)) fiches[id].emplacements.set(cle, { cle, libelle, adresse }); } else ajouter(id, vue, { cle, libelle, adresse });
  }
  // tout autre fichier de données qui nomme une source : son emplacement, ou un libellé par défaut
  const autres = Object.keys(donnees).filter(f => !['sources', 'ecarts', 'lexique'].includes(f) && !(f in FICHIERS_TEXTES) && donnees[f] && typeof donnees[f] === 'object');
  const tousTextes = { ...FICHIERS_TEXTES, ...Object.fromEntries(autres.map(f => [f, ['textes', `Données : ${f}.json`, 'sources-et-methodes.html']])) };
  for (const [fichier, [vue, libelle, adresse]] of Object.entries(tousTextes)) {
    if (!donnees[fichier]) continue;
    for (const id of sourcesNommees(donnees[fichier], ids)) {
      if (fiches[id].vues.size) { if (!fiches[id].emplacements.has('texte:' + fichier)) fiches[id].emplacements.set('texte:' + fichier, { cle: 'texte:' + fichier, libelle, adresse }); continue; }
      ajouter(id, vue, { cle: 'texte:' + fichier, libelle, adresse });
    }
  }
  const sources = Object.values(fiches).map(f => ({
    ...f, annees: [...f.annees].sort(), vues: [...f.vues.entries()].map(([vue, n]) => ({ vue, n })).sort((a, b) => b.n - a.n),
    emplacements: [...f.emplacements.values()].sort((a, b) => a.libelle.localeCompare(b.libelle, 'fr')),
  }));
  const utilisees = sources.filter(s => s.vues.length);
  // producteurs → vues (diagramme de flux) : poids = chiffres lus et vérifiés, ou 1 par citation
  const producteurs = new Map();
  for (const s of utilisees) {
    const p = producteurs.get(s.producteur) || { nom: s.producteur, sources: [], poids: 0 };
    p.sources.push(s); p.poids += s.vues.reduce((t, v) => t + v.n, 0);
    producteurs.set(s.producteur, p);
  }
  const liste = [...producteurs.values()].sort((a, b) => b.poids - a.poids || a.nom.localeCompare(b.nom, 'fr'));
  const liens = [];
  for (const p of liste) for (const s of p.sources) for (const v of s.vues) {
    const l = liens.find(x => x.producteur === p.nom && x.vue === v.vue);
    if (l) l.n += v.n; else liens.push({ producteur: p.nom, vue: v.vue, n: v.n });
  }
  return { sources, utilisees, producteurs: liste, liens, nonUtilisees: sources.filter(s => !s.vues.length), inconnues: [...inconnues] };
}

// ---------------------------------------------------------------------------
// Rendu (DOM)

const pluriel = (n, un, plusieurs) => `${n}\u00a0${n > 1 ? plusieurs : un}`;
const annees = a => (a.length > 2 ? `${a[0]} à ${a[a.length - 1]}` : a.join(', ') || '—');
const libelleVue = id => (VUES.find(v => v.id === id) || { libelle: id }).libelle;
// nom court d'une vue dans le diagramme de flux (place limitée à droite)
const courtVue = id => { const v = VUES.find(x => x.id === id) || { libelle: id }; return v.court || v.libelle; };

function el(nom, attributs = {}, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(attributs)) if (v != null && v !== false) e.setAttribute(k, v === true ? '' : v);
  for (const c of enfants.flat(Infinity)) if (c != null && c !== false) e.append(c);
  return e;
}
const statuts = s => STATUTS.filter(k => s.parStatut[k]).map(k => el('span', { class: 'statut ' + k }, `${LIBELLES_STATUT[k]} ${s.parStatut[k]}`));

// Schéma : une carte par producteur, ses jeux de données et les vues où ils servent ;
// au-delà des cinq premiers producteurs, les cartes sont repliées (décision de l'auteur, version 0.80).
export const CARTES_OUVERTES = 5;
export function rendreSchema(c) {
  return el('div', { class: 'carto-schema' },
    el('div', { class: 'carto-colonnes', 'aria-hidden': 'true' }, el('span', {}, 'Producteur'), el('span', {}, 'Jeux de données'), el('span', {}, 'Vues du site')),
    c.producteurs.slice(0, CARTES_OUVERTES).map(carte),
    c.producteurs.length > CARTES_OUVERTES ? el('details', { class: 'sm-repli carto-autres' },
      el('summary', {}, `Afficher les ${c.producteurs.length - CARTES_OUVERTES}\u00a0autres producteurs`), c.producteurs.slice(CARTES_OUVERTES).map(carte)) : null);
}
const carte = p => el('section', { class: 'carto-producteur', 'aria-label': p.nom },
      el('h3', {}, p.nom, el('span', { class: 'sm-compte' }, ` (${pluriel(p.sources.length, 'jeu', 'jeux')})`)),
      el('ul', { class: 'carto-jeux' }, p.sources.map(s => el('li', {},
        el('span', { class: 'carto-jeu' }, s.url ? el('a', { href: s.url, rel: 'noopener' }, s.titre) : s.titre, s.annees.length ? ` · ${annees(s.annees)}` : ''),
        el('span', { class: 'carto-fleche', 'aria-hidden': 'true' }, '→'),
        el('span', { class: 'carto-vues' }, s.vues.map(v => el('span', { class: 'carto-vue', 'data-vue': v.vue, title: libelleVue(v.vue) }, courtVue(v.vue))))))));

// Emplacements d'une source : les trois premiers, puis « + n autres » repliés
// (décision de l'auteur, version 0.80) ; le résumé dit au lecteur d'écran ce qu'il déplie
// (« + 4 autres emplacements », le dernier mot n'étant lu que par lui).
export const EMPLACEMENTS_VISIBLES = 3;
function emplacements(liste) {
  const li = e => el('li', {}, el('a', { href: e.adresse }, e.libelle));
  const reste = liste.slice(EMPLACEMENTS_VISIBLES);
  return [el('ul', { class: 'carto-liens' }, liste.slice(0, EMPLACEMENTS_VISIBLES).map(li)),
    reste.length ? el('details', { class: 'carto-plus' },
      el('summary', {}, `+ ${reste.length}\u00a0autre${reste.length > 1 ? 's' : ''}`, el('span', { class: 'lecteur-seul' }, ` emplacement${reste.length > 1 ? 's' : ''}`)),
      el('ul', { class: 'carto-liens' }, reste.map(li))) : null];
}

// Tableau filtrable : texte libre, producteur, vue. Rien n'est stocké.
export function rendreTableau(c) {
  const champ = el('input', { type: 'search', id: 'carto-filtre', placeholder: 'Source, organisme, jeu…', autocomplete: 'off' });
  const prod = el('select', { id: 'carto-producteur' }, el('option', { value: '' }, 'Tous les producteurs'), c.producteurs.map(p => el('option', { value: p.nom }, p.nom)));
  const vue = el('select', { id: 'carto-vue' }, el('option', { value: '' }, 'Toutes les vues'), VUES.map(v => el('option', { value: v.id }, v.libelle)));
  const compte = el('p', { class: 'carto-compte', role: 'status' });
  const lignes = c.utilisees.map(s => {
    const tr = el('tr', { 'data-producteur': s.producteur, 'data-vues': s.vues.map(v => v.vue).join(' '), 'data-texte': [s.libelle, s.titre, s.organisme, s.edition || ''].join(' ').toLowerCase() },
      el('td', {}, s.producteur),
      el('td', {}, el('strong', {}, s.url ? el('a', { href: s.url, rel: 'noopener' }, s.titre) : s.titre), s.edition ? [el('br'), s.edition] : null),
      el('td', {}, annees(s.annees)),
      el('td', {}, s.chiffres ? [pluriel(s.chiffres, 'chiffre', 'chiffres'), el('br'), statuts(s)] : '—', s.verifies ? [el('br'), `vérifie ${s.verifies}`] : null),
      el('td', {}, emplacements(s.emplacements)));
    return tr;
  });
  const appliquer = () => {
    const t = champ.value.trim().toLowerCase(), p = prod.value, v = vue.value;
    let n = 0;
    for (const tr of lignes) {
      const ok = (!t || tr.dataset.texte.includes(t) || tr.dataset.producteur.toLowerCase().includes(t)) && (!p || tr.dataset.producteur === p) && (!v || tr.dataset.vues.split(' ').includes(v));
      tr.hidden = !ok; if (ok) n++;
    }
    compte.textContent = `${pluriel(n, 'source affichée', 'sources affichées')} sur ${lignes.length}.`;
  };
  for (const x of [champ, prod, vue]) x.addEventListener('input', appliquer);
  appliquer();
  return el('div', { class: 'carto-tableau' },
    el('div', { class: 'carto-filtres' },
      el('label', { for: 'carto-filtre' }, 'Rechercher'), champ,
      el('label', { for: 'carto-producteur' }, 'Producteur'), prod,
      el('label', { for: 'carto-vue' }, 'Vue'), vue),
    compte,
    // les sources affichées, filtres compris
    boutonTelecharger(() => ({ id: 'sources-et-emplacements', titre: 'Sources du registre utilisées par le site', colonnes: [col('identifiant', 'Identifiant'), col('producteur', 'Producteur'), col('source', 'Jeu de données'), col('edition', 'Édition'), col('annees', 'Années'), col('chiffres', 'Chiffres'), ...STATUTS.map(k => col(k, LIBELLES_STATUT[k])), col('verifies', 'Vérifie'), col('emplacements', 'Où elle sert'), col('adresse', 'Adresse')],
      lignes: c.utilisees.filter((x, i) => !lignes[i].hidden).map(x => [x.id, x.producteur, x.titre, x.edition || '', annees(x.annees), x.chiffres || 0, ...STATUTS.map(k => x.parStatut[k] || 0), x.verifies || 0, x.emplacements.map(e => e.libelle).join(' | '), x.url || '']) }), { nom: 'Sources et emplacements' }),
    el('div', { class: 'defile', tabindex: '0', role: 'region', 'aria-label': 'Cartographie des sources' }, el('table', {},
      el('caption', {}, 'Sources du registre utilisées par le site'),
      el('thead', {}, el('tr', {}, ['Producteur', 'Jeu de données', 'Années', 'Chiffres et statut', 'Où elle sert'].map(h => el('th', { scope: 'col' }, h)))),
      el('tbody', {}, lignes))));
}

export function rendreNonUtilisees(c) {
  if (!c.nonUtilisees.length) return el('p', {}, 'Toutes les sources du registre servent au moins une fois.');
  return [el('p', {}, `${pluriel(c.nonUtilisees.length, 'source du registre n’est', 'sources du registre ne sont')} citée${c.nonUtilisees.length > 1 ? 's' : ''} nulle part dans les données : à relier à un chiffre ou à retirer du registre.`),
    el('ul', {}, c.nonUtilisees.map(s => el('li', {}, el('strong', {}, s.titre), ` (${s.producteur}, identifiant « ${s.id} »)`)))];
}

// Diagramme de flux producteurs → vues, dans le style du site (Sobre) :
// nœuds pleins, flux gris translucides, libellés sur halo ; survol ou focus d'un
// producteur : ses flux en couleur. Les dix premiers producteurs, puis « Autres ».
// espace de noms SVG lu dans le navigateur (aucune adresse écrite dans le code de la documentation)
let espaceSvg = null;
const SVG = () => { if (!espaceSvg) { const t = document.createElement('template'); t.innerHTML = '<svg></svg>'; espaceSvg = t.content.firstChild.namespaceURI; } return espaceSvg; };
const s = (nom, attrs = {}, ...enfants) => { const e = document.createElementNS(SVG(), nom); for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v); e.append(...enfants); return e; };
export const MAX_PRODUCTEURS = 10;
export function donneesFlux(c, max = MAX_PRODUCTEURS) {
  const tete = c.producteurs.slice(0, max).map(p => p.nom);
  const gauche = [...tete, ...(c.producteurs.length > max ? ['Autres producteurs'] : [])];
  const liens = new Map();
  for (const l of c.liens) {
    const g = tete.includes(l.producteur) ? l.producteur : 'Autres producteurs';
    const k = g + '|' + l.vue;
    liens.set(k, (liens.get(k) || 0) + l.n);
  }
  const droite = VUES.map(v => v.id).filter(v => [...liens.keys()].some(k => k.endsWith('|' + v)));
  return { gauche, droite, liens: [...liens.entries()].map(([k, n]) => { const [g, v] = k.split('|'); return { g, v, n }; }) };
}
const COULEURS = ['#1f5f8b', '#d4a03a', '#4c9a6a', '#7d5aa0', '#c44a3f', '#15807c', '#d98a3c', '#5d5aa8', '#6b7480', '#2b6e9e', '#9aa3ad'];
export function rendreFlux(c) {
  const f = donneesFlux(c);
  const L = 900, H = 560, marge = 8, largeurNoeud = 14, xg = 230, xd = L - 250;
  // poids en racine carrée : les comptes de la santé pèsent des centaines de chiffres, une citation 1
  const poids = n => Math.sqrt(n);
  const total = f.liens.reduce((t, l) => t + poids(l.n), 0);
  const espace = (H - marge * (Math.max(f.gauche.length, f.droite.length) + 1)) / total;
  const place = (ids, cle) => {
    const libre = H - ids.reduce((t, id) => t + f.liens.filter(l => l[cle] === id).reduce((u, l) => u + poids(l.n), 0) * espace, 0);
    const pas = libre / (ids.length + 1);
    let y = pas;
    return ids.map(id => { const h = f.liens.filter(l => l[cle] === id).reduce((t, l) => t + poids(l.n), 0) * espace; const n = { id, y, h, decal: 0 }; y += h + pas; return n; });
  };
  const ng = place(f.gauche, 'g'), nd = place(f.droite, 'v');
  const svg = s('svg', { viewBox: `0 0 ${L} ${H}`, class: 'carto-flux', role: 'group', 'aria-labelledby': 'carto-flux-titre' }, s('title', { id: 'carto-flux-titre' }, 'Diagramme de flux : producteurs de données vers les vues du site (épaisseur : racine carrée du nombre de chiffres et de citations). Le détail est dans le tableau de l’autre onglet.'));
  const gFlux = s('g', { class: 'carto-liens' });
  svg.append(gFlux);
  const tries = f.liens.slice().sort((a, b) => f.gauche.indexOf(a.g) - f.gauche.indexOf(b.g) || f.droite.indexOf(a.v) - f.droite.indexOf(b.v));
  for (const l of tries) {
    const a = ng.find(n => n.id === l.g), b = nd.find(n => n.id === l.v);
    const h = poids(l.n) * espace;
    const y0 = a.y + a.decal + h / 2, y1 = b.y + b.decal + h / 2;
    a.decal += h; b.decal += h;
    const x0 = xg + largeurNoeud, x1 = xd, xm = (x0 + x1) / 2;
    const i = f.gauche.indexOf(l.g);
    gFlux.append(s('path', { d: `M${x0},${y0.toFixed(1)} C${xm},${y0.toFixed(1)} ${xm},${y1.toFixed(1)} ${x1},${y1.toFixed(1)}`, 'stroke-width': Math.max(1, h).toFixed(2), 'data-producteur': l.g, style: `--couleur:${COULEURS[i % COULEURS.length]}` },
      s('title', {}, `${l.g} → ${libelleVue(l.v)} : ${pluriel(l.n, 'chiffre ou citation', 'chiffres ou citations')}`)));
  }
  const noeud = (n, x, couleur, libelle, cote, producteur) => {
    const g = s('g', { class: 'carto-noeud', ...(producteur ? { tabindex: '0', role: 'button', 'aria-label': `${libelle} : montrer ses flux`, 'data-producteur': libelle } : {}) },
      s('rect', { x, y: n.y, width: largeurNoeud, height: n.h, fill: couleur, rx: 1 }),
      s('text', { x: cote === 'g' ? x - 6 : x + largeurNoeud + 6, y: n.y + n.h / 2, 'text-anchor': cote === 'g' ? 'end' : 'start', 'dominant-baseline': 'middle' }, libelle));
    return g;
  };
  ng.forEach((n, i) => svg.append(noeud(n, xg, COULEURS[i % COULEURS.length], n.id, 'g', true)));
  nd.forEach(n => svg.append(noeud(n, xd, '#6b7480', courtVue(n.id), 'd', false)));
  const surligner = p => { svg.classList.toggle('carto-surligne', !!p); for (const x of gFlux.children) x.classList.toggle('actif', x.dataset.producteur === p); };
  for (const g of svg.querySelectorAll('.carto-noeud[data-producteur]')) {
    for (const ev of ['mouseenter', 'focus']) g.addEventListener(ev, () => surligner(g.dataset.producteur));
    for (const ev of ['mouseleave', 'blur']) g.addEventListener(ev, () => surligner(null));
  }
  const cadre = el('div', { class: 'defile carto-flux-cadre' }, svg);
  return el('div', { class: 'avec-telecharger' }, boutonTelecharger(() => ({ id: 'donnees-producteurs-vues', titre: 'Des producteurs aux vues du site', note: 'Nombre de chiffres lus ou vérifiés et de citations ; l’épaisseur des flux en est la racine carrée.', sansTitre: true, colonnes: [col('producteur', 'Producteur'), col('vue', 'Vue du site'), col('nombre', 'Chiffres et citations')], lignes: tries.map(l => [l.g, libelleVue(l.v), l.n]) }), { nom: 'Des producteurs aux vues du site', zone: cadre }), cadre);
}
