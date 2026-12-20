// Carte de la fenêtre « i » du périmètre « Professions » (lot 4, version
// 0.75.0) : produit data/carte.json.
//
// Fond de carte : IGN ADMIN EXPRESS COG 2026 simplifiée (data.gouv.fr, licence
// Ouverte 2.0), chemins SVG des départements et des régions à la tolérance de
// 2 km (sources/ign-admin-express, script carte_svg.py), en kilomètres ; les
// DROM sont en encarts à gauche (Guyane au quart) ; Paris et la petite
// couronne sont repris en encart agrandi. Aucun service externe n'est appelé
// par le site.
//
// Valeurs : densités pour 100 000 habitants publiées par la DREES (« La
// démographie des professionnels de santé depuis 2012 », feuilles
// « Densités », RPPS au 1er janvier), par département, région et France
// entière, de 2021 à 2026 :
//   - « ensemble » : densité publiée (officiel) ;
//   - « libéral ou mixte » et « salarié » : somme des densités publiées des
//     modes d'exercice correspondants (calculé) ;
//   - infirmiers : la DREES ne publie pas de densité ; effectifs (libérales :
//     SNDS agrégé ; salariées : Base Tous salariés, hors Mayotte) rapportés à
//     la population implicite des densités publiées des médecins (effectif ÷
//     densité), c'est-à-dire aux estimations de population de l'Insee qu'emploie
//     la DREES (calculé, 2021 à 2023).
// Une case « ND » (moins de 10 professionnels) ou « . » reste vide.
//
// Usage : node outils/importer-carte.mjs [--ecrire] (sans option : contrôle seul).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SORTIE = 'data/carte.json';
export const DATE_CONTROLE = '2026-12-19';
const lire = f => fs.readFileSync(path.join(RACINE, f), 'utf8');
const DOSSIER = 'sources/drees-professions/';
const SOURCE = 'drees_demographie_ps';

// ---- Lecture des extraits CSV (séparateur « ; ») ----
function csv(f) {
  const [tete, ...lignes] = lire(DOSSIER + f).replace(/\r/g, '').trim().split('\n').map(l => l.split(';'));
  return lignes.map(l => Object.fromEntries(tete.map((c, i) => [c, l[i]])));
}
// Code d'un territoire : « 075 -Paris » → « 75 », « 02A -Corse-du-Sud » → « 2A »,
// « 971 - Guadeloupe » → « 971 », « 84-Auvergne… » → « 84 ».
const codeDep = t => { const m = /^\s*(\d{2}[AB]|\d{3}|\d{2})\b/.exec(t); if (!m) return null; const c = m[1]; return c.length === 3 && c.startsWith('0') ? c.slice(1) : c; };
const codeReg = t => { const m = /^\s*(\d{2})\b/.exec(t); return m ? m[1] : null; };
const ENSEMBLE = t => /^0+\s*-\s*/.test(t) || /Ensemble|France entière/.test(t);
const nombre = v => { const x = Number(String(v).replace(',', '.')); return v != null && v !== '' && Number.isFinite(x) ? x : null; };

// Ligne d'un territoire : { niveau: 'france' | 'regions' | 'departements', code }
function territoire(l) {
  const dep = l.departement != null ? l.departement : l['Département'];
  const reg = l.region != null ? l.region : l['Région'];
  if (l.territoire != null && /^0-France entière/.test(l.territoire)) return { niveau: 'france', code: 'FR' };
  if (l.territoire != null && /^[0-9]-/.test(l.territoire) && /^00-Ensemble/.test(reg)) return null; // métropole, DROM
  if (/^00/.test(reg)) return { niveau: 'france', code: 'FR' };
  if (/^99/.test(reg)) return null; // COM ou étranger
  if (ENSEMBLE(dep)) return { niveau: 'regions', code: codeReg(reg) };
  return { niveau: 'departements', code: codeDep(dep), region: codeReg(reg) };
}

const EXERCICES = {
  ensemble: ['0-Ensemble'],
  liberal: ['1-Libéral', '2-Mixte'],
  salarie: ['3-Salarié hospitalier', '4-Autre Salarié'],
};
export const LIB_EXERCICES = { ensemble: 'Ensemble', liberal: 'Libéral ou mixte', salarie: 'Salarié' };
const TERR = f => 'territoires/' + f;

// Séries d'un extrait territorial (version 0.78.0) : { indicateur: { mode: { niveau: { année: { code: valeur } } } } }.
// Les modes « libéral ou mixte » et « salarié » sont des sommes des modes publiés ; une case manquante
// (« ND », « . ») rend la somme inconnue.
function series(fichier, filtre = () => true, modes = EXERCICES) {
  const res = {}, regions = {};
  const lignes = csv(TERR(fichier)).filter(filtre);
  const annees = Object.keys(lignes[0]).filter(c => /^\d{4}$/.test(c));
  for (const l of lignes) {
    const t = territoire(l);
    if (!t || !t.code) continue;
    if (t.region) regions[t.code] = t.region;
    for (const [m, codes] of Object.entries(modes)) {
      if (codes && !codes.includes(l.exercice)) continue;
      const r = (((res[l.indicateur] = res[l.indicateur] || {})[m] = res[l.indicateur][m] || {})[t.niveau] = res[l.indicateur][m][t.niveau] || {});
      for (const a of annees) {
        // 9999 : densité non calculable dans les fichiers de la DREES (Corse des pharmaciens avant 2019)
        const v0 = nombre(l[a]), v = l.indicateur === 'densite' && v0 === 9999 ? null : v0, cible = (r[a] = r[a] || {});
        if (v == null) cible[t.code] = null;
        else if (cible[t.code] !== null) cible[t.code] = Math.round(((cible[t.code] || 0) + v) * 100) / 100;
      }
    }
  }
  for (const i of Object.values(res)) for (const m of Object.values(i)) for (const n of Object.values(m)) for (const a of Object.keys(n)) {
    for (const c of Object.keys(n[a])) if (n[a][c] == null) delete n[a][c];
    if (!Object.keys(n[a]).length) delete n[a];
  }
  return { valeurs: res, annees: annees.filter(a => Object.values(res).some(i => Object.values(i).some(m => m.france && m.france[a]))), regions };
}

// Population implicite des densités publiées des médecins (effectif ÷ densité × 100 000), par territoire et année.
function populationImplicite() {
  const s = series('medecins.csv', l => l.specialites_agregees === '00-Ensemble', { ensemble: ['0-Ensemble'] }).valeurs;
  const pop = {};
  for (const [n, parAn] of Object.entries(s.effectif.ensemble)) for (const [a, v] of Object.entries(parAn)) for (const [c, e] of Object.entries(v)) {
    const d = s.densite.ensemble[n] && s.densite.ensemble[n][a] && s.densite.ensemble[n][a][c];
    if (d) (pop[a] = pop[a] || {})[n + ':' + c] = e / d * 1e5;
  }
  return pop;
}

// Infirmiers : effectifs publiés (libérales : SNDS agrégé ; salariées : Base Tous salariés, hors Mayotte), densités calculées.
function seriesInfirmiers() {
  const pop = populationImplicite();
  const lib = series('infirmieres-liberales.csv', () => true, { liberal: null });
  const sal = series('infirmieres-salariees.csv', () => true, { salarie: null });
  const effectif = { liberal: lib.valeurs.effectif.liberal, salarie: sal.valeurs.effectif.salarie };
  const densite = {};
  for (const [m, niv] of Object.entries(effectif)) for (const [n, parAn] of Object.entries(niv)) for (const [a, v] of Object.entries(parAn)) for (const [c, e] of Object.entries(v)) {
    const p = pop[a] && pop[a][n + ':' + c];
    if (p) ((((densite[m] = densite[m] || {})[n] = densite[m][n] || {})[a] = densite[m][n][a] || {})[c] = Math.round(e / p * 1e5 * 100) / 100);
  }
  const annees = [...new Set([...lib.annees, ...sal.annees])].sort();
  return { valeurs: { effectif, densite }, annees };
}

// ---- Professions de la carte (libellés à valider par l'auteur) ----
const MED = s => l => l.specialites_agregees === s;
// ruptures de série : année à partir de laquelle la série change (null : toute la série)
// DREES, note « Lisez-moi » de la démographie des professionnels de santé, p. 6 (sources/drees-professions/drees-lisez-moi-demographie-ps-extrait.txt)
const RUPTURE_2024 = { annee: 2024, texte: 'En 2024, le RPPS a été extrait au 30 septembre ; la DREES a reconstitué l’activité au 1er janvier.' };
export const PROFESSIONS_CARTE = [
  { id: 'medecins', profession: 'medecins', libelle: 'Médecins', fichier: 'medecins.csv', filtre: MED('00-Ensemble'), feuille: 'Médecins RPPS 2012-2026.xlsx', ruptures: [RUPTURE_2024] },
  { id: 'med_generalistes', profession: 'medecins', libelle: 'Médecins généralistes', fichier: 'medecins.csv', filtre: MED('1-Médecine générale'), feuille: 'Médecins RPPS 2012-2026.xlsx', ruptures: [RUPTURE_2024] },
  { id: 'med_specialistes', profession: 'medecins', libelle: 'Médecins spécialistes (hors médecine générale)', fichier: 'medecins.csv', filtre: MED('2-Autres spécialités'), feuille: 'Médecins RPPS 2012-2026.xlsx', ruptures: [RUPTURE_2024] },
  { id: 'dentistes', profession: 'dentistes', libelle: 'Chirurgiens-dentistes', fichier: 'dentistes.csv', feuille: 'Chirurgiens-dentistes RPPS 2012-2026.xlsx', ruptures: [RUPTURE_2024] },
  { id: 'pharmaciens', profession: 'pharmaciens', libelle: 'Pharmaciens', fichier: 'pharmaciens.csv', feuille: 'Pharmaciens RPPS 2012-2026.xlsx', ruptures: [RUPTURE_2024] },
  { id: 'sages_femmes', profession: 'sages_femmes', libelle: 'Sages-femmes', fichier: 'sages-femmes.csv', feuille: 'Sages-femmes RPPS 2012-2026.xlsx', ruptures: [RUPTURE_2024] },
  { id: 'kines', profession: 'kines', libelle: 'Masseurs-kinésithérapeutes', fichier: 'kines.csv', feuille: 'Kinésithérapeutes RPPS 2017-2026.xlsx', ruptures: [{ annee: null, texte: 'Série du RPPS à partir de 2017 : les années antérieures, recensées dans ADELI, ne sont pas reprises.' }, { annee: null, texte: 'Salariés du RPPS redressés par la DREES avec la SAE.' }, RUPTURE_2024] },
  { id: 'infirmiers', profession: 'infirmiers', libelle: 'Infirmiers', infirmiers: true, ruptures: [{ annee: null, texte: 'Deux sources, sans mode « ensemble » : libéraux actifs dans l’année (SNDS agrégé, situation de décembre, depuis 2012) et salariés (Base Tous salariés, hors Mayotte, depuis 2013), jusqu’en 2023. Un infirmier à la fois libéral et salarié compte dans les deux.' }, { annee: null, texte: 'Densités calculées : effectifs rapportés à la population qu’emploie la DREES pour les densités des médecins.' }] },
];

// ---- Fond de carte ----
const POINTS = /(-?\d+),(-?\d+)/g;
const transformer = (d, f) => d.replace(POINTS, (_, x, y) => { const [u, v] = f(+x, +y); return `${Math.round(u)},${Math.round(v)}`; });
const bornes = ds => {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (const d of ds) for (const m of d.matchAll(POINTS)) { const x = +m[1], y = +m[2]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  return { x0, x1, y0, y1 };
};
export const PETITE_COURONNE = ['75', '92', '93', '94'];
const DROM = ['971', '972', '973', '974', '976'];

function fond(regionsDep) {
  const dep = JSON.parse(lire('sources/ign-admin-express/departements-tolerance-2km.json'));
  const reg = JSON.parse(lire('sources/ign-admin-express/regions-tolerance-2km.json'));
  const departements = {}, regions = {};
  for (const [c, v] of Object.entries(dep)) {
    if (!regionsDep[c]) continue; // Saint-Martin, Saint-Barthélemy
    departements[c] = { nom: v.nom, region: regionsDep[c], d: v.d };
  }
  for (const [c, v] of Object.entries(reg)) if (v.nom) regions[c] = { nom: v.nom, d: v.d };
  // encart de Paris et de la petite couronne : agrandi quatre fois, en haut à gauche
  const metro = bornes(Object.entries(departements).filter(([c]) => !DROM.includes(c)).map(([, v]) => v.d));
  const pc = bornes(PETITE_COURONNE.map(c => departements[c].d));
  const K = 4, X = metro.x0 - 30 - (pc.x1 - pc.x0) * K * 0.15, Y = metro.y0;
  const encart = Object.fromEntries(PETITE_COURONNE.map(c => [c, { d: transformer(departements[c].d, (x, y) => [X + (x - pc.x0) * K, Y + (y - pc.y0) * K]) }]));
  const tout = bornes([...Object.values(departements).map(v => v.d), ...Object.values(encart).map(v => v.d)]);
  const m = 12;
  const cadre = `${tout.x0 - m} ${tout.y0 - m} ${tout.x1 - tout.x0 + 2 * m} ${tout.y1 - tout.y0 + 2 * m}`;
  const encadre = bornes(Object.values(encart).map(v => v.d));
  return {
    source: 'ign_admin_express',
    reference: 'IGN, ADMIN EXPRESS COG 2026 simplifiée (data.gouv.fr), départements et régions, tolérance de 2 km (extrait sources/ign-admin-express)',
    cadre, encart_cadre: `${encadre.x0 - 6} ${encadre.y0 - 6} ${encadre.x1 - encadre.x0 + 12} ${encadre.y1 - encadre.y0 + 12}`,
    departements, regions, encart_paris: encart,
  };
}

// Écriture compacte (fichier produit, lu à la demande) : une ligne par département,
// région ou profession, pour des différences lisibles sans alourdir le fichier.
export function ecrire(c) {
  const J = JSON.stringify;
  const bloc = (o, r) => '{\n' + Object.entries(o).map(([k, v]) => `${r}  ${J(k)}: ${J(v)}`).join(',\n') + `\n${r}}`;
  const { fond: f, professions, etablissements, ...tete } = c;
  const { departements, regions, encart_paris, ...fondTete } = f;
  return '{\n' + Object.entries(tete).map(([k, v]) => `  ${J(k)}: ${J(v)},`).join('\n') + '\n'
    + '  "fond": {\n' + Object.entries(fondTete).map(([k, v]) => `    ${J(k)}: ${J(v)},`).join('\n') + '\n'
    + `    "departements": ${bloc(departements, '    ')},\n    "regions": ${bloc(regions, '    ')},\n    "encart_paris": ${bloc(encart_paris, '    ')}\n  },\n`
    + (etablissements ? `  "etablissements": ${J(etablissements)},\n` : '')
    + '  "professions": [\n' + professions.map(p => '    ' + J(p)).join(',\n') + '\n  ]\n}\n';
}

// ---- Construction ----
const UNITES = { effectif: 'personnes', densite: 'pour 100 000 habitants' };
const enr = (indic, par_annee, statut, reference, methode) => ({ par_annee, unite: UNITES[indic], annee: null, statut, source: SOURCE, reference, date_controle: DATE_CONTROLE, ...(methode ? { methode } : {}) });

// ---- Établissements de santé (version 0.78.0, fenêtre « i » du périmètre « Établissements ») ----
// Nombre d'établissements (entités géographiques de la SAE) par catégorie, département, région et
// France entière ; extrait de outils/extraire-sae-etablissements.py.
const SAE = 'sources/drees-sae/sae-etablissements-departements-2021-2025.csv';
// Catégories (version 0.78.0, décision de l'auteur) : celles des blocs du diagramme, par secteur de
// financement des comptes de la santé (tarifs publics ou privés), et non par statut juridique ; chaque
// feuille garde son statut juridique, filtre secondaire de la fenêtre (outils/extraire-sae-etablissements.py).
export const FEUILLES_ETAB = { chu_chr: 'public', ch: 'public', clcc: 'prive_non_lucratif', pnl_tarifs_publics_autres: 'prive_non_lucratif', pnl_tarifs_prives: 'prive_non_lucratif', lucratif: 'prive_lucratif' };
export const CATEGORIES_ETAB = [
  { id: 'ensemble', libelle: 'Tous les établissements', feuilles: Object.keys(FEUILLES_ETAB) },
  { id: 'public', libelle: 'Publics', feuilles: ['chu_chr', 'ch'], famille: 'agg_es_pub' },
  { id: 'chu_chr', libelle: 'CHU et CHR', parent: 'public', feuilles: ['chu_chr'], famille: 'agg_es_pub' },
  { id: 'ch', libelle: 'Centres hospitaliers et autres publics', parent: 'public', feuilles: ['ch'], famille: 'agg_es_pub' },
  { id: 'pnl_tarifs_publics', libelle: 'Privé non lucratif aux tarifs publics (surtout ESPIC, dont CLCC)', court: 'Non lucratif, tarifs publics', feuilles: ['clcc', 'pnl_tarifs_publics_autres'], famille: 'agg_espic' },
  { id: 'clcc', libelle: 'Centres de lutte contre le cancer', parent: 'pnl_tarifs_publics', feuilles: ['clcc'], famille: 'agg_espic' },
  { id: 'pnl_tarifs_publics_autres', libelle: 'Autres privés non lucratifs aux tarifs publics', parent: 'pnl_tarifs_publics', feuilles: ['pnl_tarifs_publics_autres'], famille: 'agg_espic' },
  { id: 'tarifs_prives', libelle: 'Cliniques et autres privés aux tarifs privés', court: 'Cliniques, tarifs privés', feuilles: ['pnl_tarifs_prives', 'lucratif'], famille: 'agg_es_priv' },
];
export const STATUTS_JURIDIQUES = [
  { id: 'public', libelle: 'Public' }, { id: 'prive_non_lucratif', libelle: 'Privé non lucratif' }, { id: 'prive_lucratif', libelle: 'Privé lucratif' },
];
function etablissements(f) {
  const lignes = lire(SAE).replace(/\r/g, '').trim().split('\n').slice(1).map(l => l.split(';'));
  const annees = [...new Set(lignes.map(l => l[0]))].sort();
  const regionDe = c => (f.departements[c] || {}).region;
  const indicateurs = {};
  // une série par feuille (catégorie élémentaire) ; catégories regroupées et statuts juridiques sommés à l'affichage
  for (const cat of Object.keys(FEUILLES_ETAB).map(id => ({ id, feuilles: [id] }))) {
    const par = { france: {}, regions: {}, departements: {} };
    for (const a of annees) { par.france[a] = { FR: 0 }; par.regions[a] = {}; par.departements[a] = {}; for (const c of Object.keys(f.departements)) par.departements[a][c] = 0; for (const r of Object.keys(f.regions)) par.regions[a][r] = 0; }
    for (const [a, dep, c, n] of lignes) {
      if (!cat.feuilles.includes(c)) continue;
      par.france[a].FR += +n;
      if (f.departements[dep]) { par.departements[a][dep] += +n; par.regions[a][regionDe(dep)] += +n; }
    }
    const ref = `DREES, Statistique annuelle des établissements de santé, bases statistiques, table ID (extrait ${SAE})`;
    const methode = 'Comptage des établissements (entités géographiques) de la table ID par secteur de financement (statut juridique regroupé et mode de fixation des tarifs) et catégorie regroupée (outils/extraire-sae-etablissements.py) ; Saint-Pierre-et-Miquelon compté en France entière seulement.';
    indicateurs[cat.id] = Object.fromEntries(Object.entries(par).map(([n, v]) => [n, { par_annee: v, unite: 'établissements', annee: null, statut: 'calcule', source: 'drees_sae_bases', reference: ref, date_controle: DATE_CONTROLE, methode }]));
  }
  return { annees, situation: 'fin_annee', categories: CATEGORIES_ETAB.map(({ feuilles, ...c }) => c), feuilles: Object.fromEntries(CATEGORIES_ETAB.map(c => [c.id, c.feuilles])), statuts: STATUTS_JURIDIQUES, statut_des_feuilles: FEUILLES_ETAB, indicateurs, capacites: capacites(f) };
}

// Lits et places (version 0.78.0) : par activité, capacité (lits, places) et catégorie élémentaire, pour les
// départements et la France entière ; les régions, les catégories regroupées et « toutes activités » sont
// calculées à l'affichage (src/carte.js). Extrait de outils/extraire-sae-lits.py.
const SAE_LITS = 'sources/drees-sae/sae-lits-places-departements-2021-2025.csv';
export const ACTIVITES_ETAB = [
  { id: 'mco', libelle: 'Médecine, chirurgie, obstétrique (MCO)', court: 'MCO', lits: 'LIT_MCO', places: 'PLA_MCO', table: 'MCO' },
  { id: 'smr', libelle: 'Soins médicaux et de réadaptation (SMR)', court: 'SMR', lits: 'LIT', places: 'PLA', table: 'SSR (SMR en 2025), ligne SSR_TOT' },
  { id: 'psy', libelle: 'Psychiatrie', court: 'psychiatrie', lits: 'CAP_HTP', places: 'CAP_HDJ + CAP_HDN', table: 'PSY, ligne TOT' },
  { id: 'usld', libelle: 'Soins de longue durée (USLD)', court: 'USLD', lits: 'LIT', places: null, table: 'USLD' },
];
function capacites(f) {
  const lignes = lire(SAE_LITS).replace(/\r/g, '').trim().split('\n').slice(1).map(l => l.split(';'));
  const annees = [...new Set(lignes.map(l => l[0]))].sort();
  const feuilles = Object.keys(FEUILLES_ETAB);
  const indicateurs = {};
  for (const act of ACTIVITES_ETAB) for (const cap of ['lits', 'places']) {
    if (cap === 'places' && !act.places) continue;
    for (const cat of feuilles) {
      const dep = {}, fr = {};
      // départements sans capacité : absents (zéro)
      for (const a of annees) { dep[a] = {}; fr[a] = { FR: 0 }; }
      for (const [a, d, c, ac, cp, v] of lignes) {
        if (ac !== act.id || cp !== cap || c !== cat) continue;
        fr[a].FR += +v;
        if (f.departements[d]) dep[a][d] = (dep[a][d] || 0) + +v;
      }
      const ref = `DREES, Statistique annuelle des établissements de santé, bases statistiques, table ${act.table}, variable ${cap === 'lits' ? act.lits : act.places} (extrait ${SAE_LITS})`;
      const methode = 'Somme des capacités au 31 décembre des établissements (entités géographiques) de la catégorie, rattachés à leur département par la table ID (outils/extraire-sae-lits.py).';
      const e = par_annee => ({ par_annee, unite: cap, annee: null, statut: 'calcule', source: 'drees_sae_bases', reference: ref, date_controle: DATE_CONTROLE, methode });
      ((indicateurs[act.id] = indicateurs[act.id] || {})[cap] = indicateurs[act.id][cap] || {})[cat] = { departements: e(dep), france: e(fr) };
    }
  }
  return { annees, activites: ACTIVITES_ETAB.map(({ id, libelle, court, lits, places, table }) => ({ id, libelle, court, variables: { table, lits, places } })), indicateurs };
}

export function construire() {
  const regionsDep = {};
  const professions = [];
  for (const p of PROFESSIONS_CARTE) {
    const indicateurs = {};
    let annees;
    if (p.infirmiers) {
      const s = seriesInfirmiers();
      annees = s.annees;
      const ref = m => `DREES, La démographie des professionnels de santé depuis 2012, infirmières ${m === 'liberal' ? 'libérales (SNDS agrégé)' : 'salariées (Base Tous salariés)'}, effectifs (extrait sources/drees-professions/territoires/infirmieres-${m === 'liberal' ? 'liberales' : 'salariees'}.csv)`;
      const methode = 'Effectifs publiés par la DREES rapportés à la population implicite des densités publiées des médecins (effectif ÷ densité), soit les estimations de population de l’Insee qu’emploie la DREES.';
      for (const indic of ['effectif', 'densite']) indicateurs[indic] = Object.fromEntries(Object.entries(s.valeurs[indic]).map(([m, niv]) => [m, Object.fromEntries(Object.entries(niv).map(([n, v]) => [n, enr(indic, v, indic === 'effectif' ? 'officiel' : 'calcule', indic === 'effectif' ? ref(m) : ref(m) + ' ; densité calculée', indic === 'effectif' ? null : methode)]))]));
    } else {
      const s = series(p.fichier, p.filtre);
      Object.assign(regionsDep, s.regions);
      annees = s.annees;
      for (const indic of ['effectif', 'densite']) {
        const ref = `DREES, La démographie des professionnels de santé depuis 2012, ${p.feuille}, feuille « ${indic === 'effectif' ? 'Effectifs' : 'Densités'} » (extrait sources/drees-professions/territoires/${p.fichier})`;
        indicateurs[indic] = Object.fromEntries(Object.entries(s.valeurs[indic]).map(([m, niv]) => [m, Object.fromEntries(Object.entries(niv).map(([n, v]) => [n, enr(indic, v, m === 'ensemble' ? 'officiel' : 'calcule', ref,
          m === 'ensemble' ? null : `Somme des ${indic === 'effectif' ? 'effectifs' : 'densités'} publiés des modes d’exercice ${m === 'liberal' ? '« libéral » et « mixte »' : '« salarié hospitalier » et « autre salarié »'}.`)]))]));
      }
    }
    // date de situation : RPPS au 1er janvier de l'année du fichier ; infirmières (SNDS, Base Tous salariés) en fin d'année
    professions.push({ id: p.id, profession: p.profession, libelle: p.libelle, annees, situation: p.infirmiers ? 'fin_annee' : 'premier_janvier', modes: Object.keys(indicateurs.effectif), ...(p.infirmiers ? { libelles_exercices: { liberal: 'Libéral', salarie: 'Salarié' } } : {}), ruptures: p.ruptures, indicateurs });
  }
  // territoires absents du fond (pharmaciens : Corse publiée d'un seul tenant, code 20) : écartés
  const f = fond(regionsDep);
  for (const p of professions) for (const i of Object.values(p.indicateurs)) for (const m of Object.values(i)) for (const [n, r] of Object.entries(m)) {
    if (n === 'france') continue;
    for (const v of Object.values(r.par_annee)) for (const c of Object.keys(v)) if (!f[n][c]) delete v[c];
  }
  return {
    description: 'Fenêtre « i » du périmètre « Professions » (version 0.75.0 ; séries depuis 2012 en 0.78.0) : fond de carte IGN embarqué, effectifs et densités pour 100 000 habitants par profession, mode d’exercice, département, région et France entière (DREES, RPPS au 1er janvier ; infirmières : SNDS et Base Tous salariés). Produit par outils/importer-carte.mjs.',
    exercices: LIB_EXERCICES,
    fond: f,
    etablissements: etablissements(f),
    professions,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const c = construire();
  const texte = ecrire(c);
  for (const p of c.professions) console.log(p.id, p.annees[0] + '-' + p.annees.at(-1), p.modes.map(m => `${m}:${Object.keys(p.indicateurs.effectif[m].departements.par_annee[p.annees.at(-1)] || {}).length}`).join(' '));
  console.log('fond', Object.keys(c.fond.departements).length, 'départements,', Object.keys(c.fond.regions).length, 'régions ;', texte.length, 'octets');
  if (process.argv.includes('--ecrire')) fs.writeFileSync(path.join(RACINE, SORTIE), texte);
  else if (fs.existsSync(path.join(RACINE, SORTIE)) && fs.readFileSync(path.join(RACINE, SORTIE), 'utf8') !== texte) { console.error(`${SORTIE} n'est pas à jour`); process.exitCode = 1; }
}
