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

// Densités publiées d'un extrait, par exercice, niveau, année et code.
function densites(fichier, filtre = () => true) {
  const res = {}, regions = {};
  const lignes = csv(fichier).filter(filtre);
  const annees = Object.keys(lignes[0]).filter(c => c.startsWith('densite_')).map(c => c.slice(8));
  for (const [ex, modes] of Object.entries(EXERCICES)) {
    const r = res[ex] = { france: {}, regions: {}, departements: {} };
    for (const l of lignes) {
      if (!modes.includes(l.exercice)) continue;
      const t = territoire(l);
      if (!t || !t.code) continue;
      if (t.region) regions[t.code] = t.region;
      for (const a of annees) {
        const v = nombre(l['densite_' + a]);
        const cible = (r[t.niveau][a] = r[t.niveau][a] || {});
        // somme des modes ; une case manquante (« ND », « . ») rend la somme inconnue
        if (v == null) cible[t.code] = null;
        else if (cible[t.code] !== null) cible[t.code] = Math.round(((cible[t.code] || 0) + v) * 100) / 100;
      }
    }
    for (const n of Object.values(r)) for (const a of Object.keys(n)) for (const c of Object.keys(n[a])) if (n[a][c] == null) delete n[a][c];
  }
  return { valeurs: res, annees, regions };
}

// Population implicite des densités publiées des médecins (effectif ÷ densité × 100 000).
function populationImplicite() {
  const ens = l => l.specialites_agregees === '00-Ensemble' && l.exercice === '0-Ensemble';
  const eff = csv('demographie-medecins-2021-2026.csv').filter(ens), den = csv('densites-medecins-2021-2026.csv').filter(ens);
  const pop = {};
  const cle = l => { const t = territoire(l); return t && t.code ? t.niveau + ':' + t.code : null; };
  const parCle = Object.fromEntries(den.map(l => [cle(l), l]));
  for (const l of eff) {
    const k = cle(l), d = parCle[k];
    if (!k || !d) continue;
    for (const c of Object.keys(l).filter(c => c.startsWith('effectif_'))) {
      const a = c.slice(9), e = nombre(l[c]), x = nombre(d['densite_' + a]);
      if (e != null && x) (pop[a] = pop[a] || {})[k] = e / x * 1e5;
    }
  }
  return pop;
}

// Densités calculées des infirmières (libérales, salariées).
function densitesInfirmiers() {
  const pop = populationImplicite();
  const res = { liberal: { france: {}, regions: {}, departements: {} }, salarie: { france: {}, regions: {}, departements: {} } };
  const lib = csv('demographie-infirmieres-liberales-2021-2023.csv').filter(l => /^0 - Ensemble/.test(l.sexe) && /^00 - Ensemble/.test(l.tranche_age));
  const sal = csv('demographie-infirmieres-salariees-2021-2023.csv').filter(l => /^0-Ensemble/.test(l["Secteur d'activité"]) && /^0-Ensemble/.test(l['Spécialité']) && /^0-Ensemble/.test(l.Sexe) && /^00-Ensemble/.test(l["Tranche d'âge"]));
  for (const [ex, lignes] of [['liberal', lib], ['salarie', sal]]) {
    for (const l of lignes) {
      const t = territoire(l);
      if (!t || !t.code) continue;
      for (const c of Object.keys(l).filter(c => c.startsWith('effectif_'))) {
        const a = c.slice(9), e = nombre(l[c]), p = pop[a] && pop[a][t.niveau + ':' + t.code];
        if (e == null || !p) continue;
        (res[ex][t.niveau][a] = res[ex][t.niveau][a] || {})[t.code] = Math.round(e / p * 1e5 * 100) / 100;
      }
    }
  }
  return res;
}

// ---- Professions de la carte (libellés à valider par l'auteur) ----
const MED = s => l => l.specialites_agregees === s;
export const PROFESSIONS_CARTE = [
  { id: 'medecins', profession: 'medecins', libelle: 'Médecins', fichier: 'densites-medecins-2021-2026.csv', filtre: MED('00-Ensemble'), feuille: 'Médecins RPPS 2012-2026.xlsx' },
  { id: 'med_generalistes', profession: 'medecins', libelle: 'Médecins généralistes', fichier: 'densites-medecins-2021-2026.csv', filtre: MED('1-Médecine générale'), feuille: 'Médecins RPPS 2012-2026.xlsx' },
  { id: 'med_specialistes', profession: 'medecins', libelle: 'Médecins spécialistes (hors médecine générale)', fichier: 'densites-medecins-2021-2026.csv', filtre: MED('2-Autres spécialités'), feuille: 'Médecins RPPS 2012-2026.xlsx' },
  { id: 'dentistes', profession: 'dentistes', libelle: 'Chirurgiens-dentistes', fichier: 'densites-dentistes-2021-2026.csv', feuille: 'Chirurgiens-dentistes RPPS 2012-2026.xlsx' },
  { id: 'pharmaciens', profession: 'pharmaciens', libelle: 'Pharmaciens', fichier: 'densites-pharmaciens-2021-2026.csv', feuille: 'Pharmaciens RPPS 2012-2026.xlsx' },
  { id: 'sages_femmes', profession: 'sages_femmes', libelle: 'Sages-femmes', fichier: 'densites-sages-femmes-2021-2026.csv', feuille: 'Sages-femmes RPPS 2012-2026.xlsx' },
  { id: 'kines', profession: 'kines', libelle: 'Masseurs-kinésithérapeutes', fichier: 'densites-kines-2021-2026.csv', feuille: 'Kinésithérapeutes RPPS 2017-2026.xlsx' },
  { id: 'infirmiers', profession: 'infirmiers', libelle: 'Infirmiers', infirmiers: true },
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
  const { fond: f, professions, ...tete } = c;
  const { departements, regions, encart_paris, ...fondTete } = f;
  return '{\n' + Object.entries(tete).map(([k, v]) => `  ${J(k)}: ${J(v)},`).join('\n') + '\n'
    + '  "fond": {\n' + Object.entries(fondTete).map(([k, v]) => `    ${J(k)}: ${J(v)},`).join('\n') + '\n'
    + `    "departements": ${bloc(departements, '    ')},\n    "regions": ${bloc(regions, '    ')},\n    "encart_paris": ${bloc(encart_paris, '    ')}\n  },\n`
    + '  "professions": [\n' + professions.map(p => '    ' + J(p)).join(',\n') + '\n  ]\n}\n';
}

// ---- Construction ----
const enr = (par_annee, statut, reference, methode) => ({ par_annee, unite: 'pour 100 000 habitants', annee: null, statut, source: SOURCE, reference, date_controle: DATE_CONTROLE, ...(methode ? { methode } : {}) });

export function construire() {
  const regionsDep = {};
  const professions = [];
  for (const p of PROFESSIONS_CARTE) {
    let valeurs, annees;
    const ref = p.infirmiers ? null : `DREES, La démographie des professionnels de santé depuis 2012, ${p.feuille}, feuille « Densités » (extrait sources/drees-professions/${p.fichier})`;
    const series = {};
    if (p.infirmiers) {
      valeurs = densitesInfirmiers();
      annees = Object.keys(valeurs.liberal.france).sort();
      const methode = 'Effectifs publiés par la DREES (infirmières libérales : SNDS agrégé, France entière ; salariées : Base Tous salariés, hors Mayotte) rapportés à la population implicite des densités publiées des médecins (effectif ÷ densité), soit les estimations de population de l’Insee qu’emploie la DREES.';
      for (const ex of ['liberal', 'salarie']) series[ex] = Object.fromEntries(Object.entries(valeurs[ex]).map(([n, v]) => [n, enr(v, 'calcule', `DREES, La démographie des professionnels de santé depuis 2012, infirmières ${ex === 'liberal' ? 'libérales (SNDS agrégé)' : 'salariées (Base Tous salariés)'}, effectifs (extrait sources/drees-professions/demographie-infirmieres-${ex === 'liberal' ? 'liberales' : 'salariees'}-2021-2023.csv) ; densité calculée`, methode)]));
    } else {
      const d = densites(p.fichier, p.filtre);
      Object.assign(regionsDep, d.regions);
      annees = d.annees;
      for (const ex of Object.keys(EXERCICES)) {
        const calc = ex !== 'ensemble';
        series[ex] = Object.fromEntries(Object.entries(d.valeurs[ex]).map(([n, v]) => [n, enr(v, calc ? 'calcule' : 'officiel', ref,
          calc ? `Somme des densités publiées des modes d’exercice ${ex === 'liberal' ? '« libéral » et « mixte »' : '« salarié hospitalier » et « autre salarié »'} (même population de référence).` : null)]));
      }
    }
    professions.push({ id: p.id, profession: p.profession, libelle: p.libelle, a_valider: true, annees, ...(p.infirmiers ? { libelles_exercices: { liberal: 'Libéral', salarie: 'Salarié' } } : {}), exercices: series });
  }
  return {
    description: 'Carte de la fenêtre « i » du périmètre « Professions » (version 0.75.0, lot 4) : fond de carte IGN embarqué et densités pour 100 000 habitants par profession, mode d’exercice, département et région (DREES, RPPS au 1er janvier). Produit par outils/importer-carte.mjs.',
    a_valider: true,
    exercices: LIB_EXERCICES,
    fond: fond(regionsDep),
    professions,
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const c = construire();
  const texte = ecrire(c);
  for (const p of c.professions) console.log(p.id, p.annees.join(','), Object.keys(p.exercices).map(ex => `${ex}:${Object.keys(p.exercices[ex].departements.par_annee[p.annees.at(-1)] || {}).length}`).join(' '));
  console.log('fond', Object.keys(c.fond.departements).length, 'départements,', Object.keys(c.fond.regions).length, 'régions ;', texte.length, 'octets');
  if (process.argv.includes('--ecrire')) fs.writeFileSync(path.join(RACINE, SORTIE), texte);
  else if (fs.existsSync(path.join(RACINE, SORTIE)) && fs.readFileSync(path.join(RACINE, SORTIE), 'utf8') !== texte) { console.error(`${SORTIE} n'est pas à jour`); process.exitCode = 1; }
}
