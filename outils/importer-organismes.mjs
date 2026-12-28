// Lecture par organisme (lot 5, phase A) : régimes d'assurance maladie
// obligatoire, caisses, familles d'organismes complémentaires et catégories
// d'établissements. Produit data/organismes.json.
//
// Ce script garde ensemble les valeurs lues dans les sources (avec leur
// localisation : rapport, tableau, page du PDF) et les règles de calcul. Le
// fichier JSON est la seule chose que le site lira ; pour le modifier, modifier
// ce script puis lancer `node outils/importer-organismes.mjs --ecrire`.
//
// Sources :
//   - rapports de la Commission des comptes de la sécurité sociale (CCSS) de
//     septembre 2023, octobre 2024, octobre 2025 et octobre 2026 : extraits des
//     pages citées dans sources/ccss/ ;
//   - notes d'analyse des comptes financiers de l'ATIH (exercices 2020, 2021 et
//     2022) : extraits dans sources/atih/ ;
//   - comptes de la santé de la DREES (jeu « cns_financement ») : extrait
//     sources/drees/cns_financement-2021-2025.csv, lu par ce script ;
//   - fiches de la DREES (comptes de la santé, éditions 2025 et 2026 ; Les
//     établissements de santé, éditions 2023 à 2026) : extraits des pages
//     citées dans sources/drees-fiches/ (spécialités médicales, généralistes à
//     expertise particulière, poids de l'AP-HP et des autres CHR).
//
// Règle de fond : un montant par organisme est donné dans son champ d'origine,
// nommé. Pour le rattacher à un nœud du diagramme, on en tire une part (clé de
// répartition, statut « calcule »), et l'écart de champ entre le total de la
// source et le montant du nœud est affiché, jamais absorbé.
//
// Les valeurs en M€ des sources sont converties en Md€ (division par 1 000, sans
// arrondi : les valeurs de départ ont au plus trois décimales en Md€).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { versTexte } from './json.mjs';
import { lireExtrait, appliquer, montantsPoste } from './importer-drees.mjs';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SORTIE = 'data/organismes.json';
export const DATE = '2026-12-06';
// Contrôle des estimations de poids hospitaliers (poids des offreurs, poids
// appliqués) : notes ATIH 2021 et 2022 relues le 8 décembre 2026 (mêmes
// fichiers), parts recalculées ; date ajoutée aux consultations de atih_cf_2022.
export const DATE_POIDS = '2026-12-08';
export const ANNEES = [2021, 2022, 2023, 2024, 2025];

const md = m => Math.round(m) / 1000;            // M€ entiers → Md€
const mdd = m => Math.round(m * 10) / 10000;     // M€ à une décimale → Md€
const r6 = x => Math.round(x * 1e6) / 1e6;

// ---------------------------------------------------------------------------
// 1. Valeurs lues dans les rapports de la CCSS, en M€, une édition par année :
// celle qui porte à la fois la branche maladie, le compte de la CNAM, les
// charges des autres régimes et l'invalidité spécifique de l'année.
// ---------------------------------------------------------------------------

export const EDITIONS = {
  2021: { source: 'ccss_2023_09', rapport: 'septembre 2023', pages: { branche: 27, cnam: 181, invalidite: 218, regimes: 219 },
    tabBranche: 'tableau 14 « Charges et produits de la branche maladie tous régimes (2021-2024), avant mesures nouvelles du PLFSS 2024 », colonne 2021',
    tabCnam: 'tableau 2 « Charges et produits nets de la CNAM », colonne 2021',
    tabRegimes: 'fiche 4.16, tableau 2 « Répartition des charges par régime et par section », colonne 2021' },
  2022: { source: 'ccss_2024_10', rapport: 'octobre 2024', pages: { branche: 18, cnam: 166, invalidite: 203, regimes: 204 },
    tabBranche: 'tableau 9 « Charges et produits de la branche maladie tous régimes (2021-2025) », colonne 2022',
    tabCnam: 'tableau 2 « Charges et produits nets de la CNAM-Maladie », colonne 2022',
    tabRegimes: 'fiche 4.16, tableau 2 « Charges PUMa et spécifiques des régimes d’assurance maladie autres que le régime général », colonne 2022' },
  2023: { source: 'ccss_2025_10', rapport: 'octobre 2025', pages: { branche: 23, cnam: 160, invalidite: 197, regimes: 198 },
    tabBranche: 'tableau 10 « Dépenses, recettes et solde de la branche maladie (2023-2026) », colonne 2023',
    tabCnam: 'tableau 2 « Charges et produits nets de la CNAM-Maladie », colonne 2023',
    tabRegimes: 'fiche 4.16, tableau 2 « Charges PUMa et spécifiques des régimes d’assurance maladie autres que le régime général », colonne 2023' },
  2024: { source: 'ccss_2026_10', rapport: 'octobre 2026', pages: { branche: 27, cnam: 173, invalidite: 210, regimes: 211 },
    tabBranche: 'tableau 10 « Charges, produits et solde de la branche maladie (2024-2027) », colonne 2024',
    tabCnam: 'tableau 2 « Charges et produits nets de la CNAM-Maladie », colonne 2024',
    tabRegimes: 'fiche 4.16, tableau 2 « Charges PUMa et spécifiques des régimes d’assurance maladie autres que le régime général », colonne 2024' },
  2025: { source: 'ccss_2026_10', rapport: 'octobre 2026', pages: { branche: 27, cnam: 173, invalidite: 210, regimes: 211 },
    tabBranche: 'tableau 10 « Charges, produits et solde de la branche maladie (2024-2027) », colonne 2025',
    tabCnam: 'tableau 2 « Charges et produits nets de la CNAM-Maladie », colonne 2025',
    tabRegimes: 'fiche 4.16, tableau 2 « Charges PUMa et spécifiques des régimes d’assurance maladie autres que le régime général », colonne 2025' },
};

// Branche maladie, tous régimes de base, charges nettes (fiche « Synthèse »).
export const BRANCHE = {
  2021: { total: 235416, prestations: 213986, ondam: 200389, hors_ondam: 13597, transferts: 14353, gestion: 7017, autres: 61 },
  2022: { total: 242178, prestations: 221605, ondam: 207172, hors_ondam: 14432, transferts: 13267, gestion: 7166, autres: 141 },
  2023: { total: 243967, prestations: 226064, ondam: 211090, hors_ondam: 14974, transferts: 10441, gestion: 7149, autres: 313 },
  2024: { total: 253013, prestations: 234560, ondam: 218867, hors_ondam: 15693, transferts: 10519, gestion: 7391, autres: 543 },
  2025: { total: 262617, prestations: 244079, ondam: 227740, hors_ondam: 16339, transferts: 10324, gestion: 7572, autres: 643 },
};

// Compte de la CNAM-Maladie, présenté sur le champ élargi de la PUMa (fiche 4.3).
export const CNAM = {
  2021: { charges: 233966, prestations: 212082, gestion: 6670, tsa: 2399 },
  2022: { charges: 240672, prestations: 220050, gestion: 6820, tsa: 2530 },
  2023: { charges: 242405, prestations: 224500, gestion: 6799, tsa: 2338 },
  2024: { charges: 251361, prestations: 232938, gestion: 7035, tsa: 2680 },
  2025: { charges: 260866, prestations: 242359, gestion: 7213, tsa: 2790 },
};

// Charges nettes des régimes autres que le régime général (fiche 4.16,
// tableau 2) : [PUMa, spécifique, total publié] ; transferts d'équilibrage du
// régime général (fiche 4.16, tableau 1).
export const REGIMES = {
  msa_exploitants: { libelle: 'Régime des exploitants agricoles', court: 'MSA exploitants', caisse: 'ccmsa', ligne: 'Régime des exploitants agricoles',
    2021: [6539, 175, 6714], 2022: [6608, 194, 6802], 2023: [6540, 183, 6723], 2024: [6116, 192, 6308], 2025: [5792, 194, 5986] },
  msa_salaries: { libelle: 'Régime des salariés agricoles', court: 'MSA salariés', caisse: 'ccmsa', ligne: 'Régime des salariés agricoles',
    2021: [5477, 0, 5477], 2022: [5671, 0, 5671], 2023: [5724, 0, 5724], 2024: [5896, 0, 5896], 2025: [6697, 0, 6697] },
  sncf: { libelle: 'Régime spécial de la SNCF (CPRP SNCF)', court: 'SNCF', ligne: 'CPRP SNCF',
    2021: [1625, 166, 1791], 2022: [1643, 181, 1824], 2023: [1640, 177, 1818], 2024: [1564, 188, 1752], 2025: [1670, 192, 1862] },
  mines: { libelle: 'Régime des mines (CANSSM)', court: 'Mines', ligne: 'CANSSM',
    2021: [860, 413, 1274], 2022: [848, 418, 1265], 2023: [830, 409, 1239], 2024: [647, 414, 1061], 2025: [647, 410, 1057] },
  cnmss: { libelle: 'Caisse nationale militaire de sécurité sociale (CNMSS)', court: 'Militaires', ligne: 'CNMSS',
    2021: [1764, 9, 1773], 2022: [1809, 9, 1818], 2023: [1844, 9, 1853], 2024: [1782, 9, 1792], 2025: [1877, 9, 1886] },
  crpcen: { libelle: 'Clercs et employés de notaires (CRPCEN)', court: 'Notaires', ligne: 'CRPCEN',
    2021: [306, 91, 396], 2022: [325, 98, 423], 2023: [342, 97, 439], 2024: [348, 101, 449], 2025: [379, 97, 476] },
  enim: { libelle: 'Établissement national des invalides de la marine (ENIM)', court: 'Marins', ligne: 'ENIM',
    2021: [383, 22, 405], 2022: [390, 30, 420], 2023: [387, 21, 408], 2024: [373, 20, 393], 2025: [376, 21, 397] },
  ratp: { libelle: 'Régime spécial de la RATP', court: 'RATP', ligne: 'RATP',
    2021: [323, 13, 337], 2022: [336, 14, 350], 2023: [342, 14, 356], 2024: [336, 15, 351], 2025: [362, 14, 376] },
  cavimac: { libelle: 'Régime des cultes (CAVIMAC)', court: 'Cultes', ligne: 'CAVIMAC',
    2021: [156, 1, 157], 2022: [153, 1, 154], 2023: [147, 1, 149], 2024: [138, 1, 139], 2025: [137, 2, 139] },
  assemblee_nationale: { libelle: 'Assemblée nationale', court: 'Assemblée nationale', ligne: 'Assemblée nationale',
    2021: [0, 28, 28], 2022: [0, 29, 29], 2023: [0, 28, 28], 2024: [0, 28, 28], 2025: [0, 29, 29] },
  senat: { libelle: 'Sénat', court: 'Sénat', ligne: 'Sénat',
    2021: [0, 14, 14], 2022: [0, 14, 14], 2023: [0, 14, 14], 2024: [0, 14, 14], 2025: [0, 16, 16] },
};
// Totaux publiés de la même table : [PUMa, spécifique, total].
export const TOTAUX_REGIMES = { 2021: [17433, 932, 18365], 2022: [17782, 990, 18772], 2023: [17796, 955, 18750], 2024: [17200, 983, 18183], 2025: [17937, 982, 18920] };
export const DOTATIONS = { 2021: 387, 2022: 404, 2023: 352, 2024: 320, 2025: 326 };

// Vue financière des régimes (version 0.40.0, docs/recherche/regimes-puma.md) :
// fiche 4.16, tableau 1 « Les charges et les produits spécifiques des
// (autres) régimes », édition de l'année (même page que le tableau 2) :
// transferts d'équilibrage versés par le régime général, régime par régime,
// et charges de gestion courante des charges spécifiques, dont CANSSM (M€).
// La gestion de la CANSSM n'est pas publiée pour 2021 (rapport de septembre
// 2023) : la valeur de 2022 (rapport d'octobre 2024) est reportée, le rapport
// de septembre 2023 décrivant ces charges comme stables de 2020 à 2022.
export const EQUILIBRAGE = {
  2021: { dotations: { cnmss: 9, msa_exploitants: 35, cavimac: 1, enim: 15, sncf: 118, mines: 139, crpcen: 69 }, gestion: 344, canssm: null },
  2022: { dotations: { cnmss: 9, msa_exploitants: 29, cavimac: 1, enim: 23, sncf: 118, mines: 147, crpcen: 76 }, gestion: 344, canssm: 307 },
  2023: { dotations: { cnmss: 9, msa_exploitants: 2, cavimac: 1, enim: 9, sncf: 124, mines: 128, crpcen: 79 }, gestion: 348, canssm: 311 },
  2024: { dotations: { cnmss: 9, msa_exploitants: -4, cavimac: 1, enim: 11, sncf: 128, mines: 96, crpcen: 79 }, gestion: 353, canssm: 316 },
  2025: { dotations: { cnmss: 9, msa_exploitants: 12, cavimac: 2, enim: 15, sncf: 128, mines: 87, crpcen: 74 }, gestion: 357, canssm: 319 },
};
export const CANSSM_REPORT = { 2021: 2022 };

// Indemnités journalières maladie des exploitants agricoles (IJ Amexa),
// prestations légales versées (M€) : MSA, bilans démographiques et financiers
// du régime des non-salariés agricoles, classeur, feuille « NSA1 », tableau 4,
// ligne « IJ AMEXA » (charges). Bilan 2022 pour 2021 et 2022, bilan 2024 pour
// 2023 et 2024, bilan 2025 pour 2025. Extraits dans sources/msa/.
export const IJ_HORS_INTEGRATION = {
  msa_exploitants: {
    2021: { v: 65.53060161, source: 'msa_bilan_nsa_2022', bilan: 2022 },
    2022: { v: 69.9468662, source: 'msa_bilan_nsa_2022', bilan: 2022 },
    2023: { v: 71.34560107, source: 'msa_bilan_nsa_2024', bilan: 2024 },
    2024: { v: 76.77926977, source: 'msa_bilan_nsa_2024', bilan: 2024 },
    2025: { v: 78.5544336, source: 'msa_bilan_nsa_2025', bilan: 2025 },
  },
};
export const DATE_MSA = '2026-12-13';

// Clé de financement des régimes (blocs du diagramme) : part des prestations
// de la branche maladie que chaque régime finance lui-même.
//   - autre régime r : ses charges spécifiques s, moins ses charges de gestion
//     g (CANSSM pour les mines ; pour les autres, gestion hors CANSSM répartie
//     au prorata de leurs charges spécifiques, faute de détail publié), soit
//     ses prestations p = s − g ; la dotation d'équilibrage d reçue du régime
//     général couvrant ses charges au prorata, le régime finance p × (1 − d/s) ;
//   - régime général : prestations sociales nettes du compte de la CNAM-Maladie
//     (droit commun de tous les régimes intégrés, fiche 4.3) plus la part des
//     dotations qui couvre des prestations, Σ p × d/s.
// Frais de gestion exclus partout (CNAM comprise). M€ ; renvoie aussi le détail.
//
// Exploitants agricoles (version 0.57.2) : leurs charges spécifiques
// comprennent les indemnités journalières maladie des exploitants (IJ Amexa),
// présentées dans la branche maladie mais hors de l'intégration financière au
// régime général (CCSS, octobre 2026, fiche 4.1, p. 158 du PDF). Ces
// indemnités, hors CSBM, sont retirées des prestations du régime, et la
// dotation d'équilibrage est rapportée aux seules charges spécifiques hors
// IJ, qu'elle seule équilibre. Montants publiés par la MSA (IJ_AMEXA).
export function cleFinancement(a) {
  const eq = EQUILIBRAGE[a];
  const canssm = eq.canssm ?? EQUILIBRAGE[CANSSM_REPORT[a]].canssm;
  const ids = Object.keys(REGIMES);
  const spec = id => REGIMES[id][a][1];
  const sAutres = ids.filter(id => id !== 'mines').reduce((t, id) => t + spec(id), 0);
  const gAutres = eq.gestion - canssm;
  const r = {};
  let dotPrest = 0;
  for (const id of ids) {
    const s = spec(id), d = eq.dotations[id] || 0;
    const g = id === 'mines' ? canssm : s ? gAutres * s / sAutres : 0;
    // IJ hors CSBM et hors intégration financière (exploitants agricoles)
    const ij = IJ_HORS_INTEGRATION[id] ? IJ_HORS_INTEGRATION[id][a].v : 0;
    const p = s - g - ij;
    const se = s - ij;
    const cle = se ? p * (1 - d / se) : 0;
    if (se) dotPrest += p * d / se;
    r[id] = { specifique: s, gestion: g, ...(ij ? { ij } : {}), prestations: p, dotation: d, cle };
  }
  r.regime_general = { prestations_cnam: CNAM[a].prestations, dotations_prestations: dotPrest, cle: CNAM[a].prestations + dotPrest };
  r.canssm = canssm;
  return r;
}

// Invalidité « spécifique » de régimes vieillesse classée en branche maladie
// (fiche 4.16, encadré 1) : charges nettes.
export const INVALIDITE = {
  cnracl: { libelle: 'Invalidité des affiliés de la CNRACL', court: 'CNRACL (invalidité)', ligne: 'CNRACL Maladie',
    2021: 448, 2022: 452, 2023: 468, 2024: 480, 2025: 556 },
  fonctionnaires_etat: { libelle: 'Invalidité des fonctionnaires de l’État', court: 'Fonctionnaires (invalidité)', ligne: 'Fonctionnaires Maladie (« FPE Maladie » dans le rapport d’octobre 2025)',
    2021: 379, 2022: 384, 2023: 399, 2024: 415, 2025: 432 },
  cnieg: { libelle: 'Invalidité du régime des industries électriques et gazières (CNIEG)', court: 'IEG (invalidité)', ligne: 'CNIEG Maladie',
    2021: 49, 2022: 52, 2023: 56, 2024: 62, 2025: 69 },
  fspoeie: { libelle: 'Invalidité du FSPOEIE (ouvriers des établissements industriels de l’État)', court: 'FSPOEIE (invalidité)', ligne: 'FSPOEIE Maladie',
    2021: 8, 2022: 8, 2023: 7, 2024: 7, 2025: 7 },
};
export const TOTAL_INVALIDITE = { 2021: 884, 2022: 896, 2023: 931, 2024: 964, 2025: 1063 };

// Branche autonomie, tous régimes de base (CNSA), dépenses : « Synthèse »,
// tableau 16 (rapport d'octobre 2025, p. 37 pour 2021 à 2023 ; octobre 2026,
// p. 42 pour 2024 et 2025).
export const AUTONOMIE = {
  2021: { v: 32568, source: 'ccss_2025_10', page: 37, rapport: 'octobre 2025' },
  2022: { v: 35169, source: 'ccss_2025_10', page: 37, rapport: 'octobre 2025' },
  2023: { v: 37579, source: 'ccss_2025_10', page: 37, rapport: 'octobre 2025' },
  2024: { v: 39908, source: 'ccss_2026_10', page: 42, rapport: 'octobre 2026' },
  2025: { v: 41772, source: 'ccss_2026_10', page: 42, rapport: 'octobre 2026' },
};

// Aide médicale de l'État : dépenses exécutées du programme 183 « Protection
// maladie » (M€), Cour des comptes, note d'exécution budgétaire 2025 de la
// mission Santé, tableau n° 11, colonne « Exécuté », p. 37 du PDF.
export const AME = {
  2021: { droit_commun: 923, soins_urgents: 70, total: 994.3 },
  2022: { droit_commun: 943.8, soins_urgents: 70, total: 1014.3 },
  2023: { droit_commun: 1076, soins_urgents: 70, total: 1146 },
  2024: { droit_commun: 1087.8, soins_urgents: 70, total: 1159.2 },
  2025: { droit_commun: 1137.8, soins_urgents: 70, total: 1208.75 },
};

// Branche AT-MP du régime général (version 0.26.0 → 0.27.0) : soins, compte de
// la CNAM AT-MP, fiche 4.4, tableau 1 « Évolution des charges et des produits
// nets de la CNAM AT-MP » (M€), lignes « Prestations en nature » (sous
// « Prestations exécutées en ville ») et « Prestations exécutées en
// établissements » ; une édition par année, comme la branche maladie.
// Extraits : sources/ccss-atmp/.
export const ATMP_RG = {
  2021: { ville: 471, etablissements: 444, fichier: 'ccss-2023-09-atmp-extraits.txt', page: 183 },
  2022: { ville: 490, etablissements: 468, fichier: 'ccss-2024-10-atmp-extraits.txt', page: 168 },
  2023: { ville: 493, etablissements: 486, fichier: 'ccss-2025-10-atmp-extraits.txt', page: 162 },
  2024: { ville: 556, etablissements: 495, fichier: 'ccss-2026-10-atmp-extraits.txt', page: 175 },
  2025: { ville: 503, etablissements: 420, fichier: 'ccss-2026-10-atmp-extraits.txt', page: 175 },
};

// Comptes détaillés des organismes complémentaires santé (DREES, rapport annuel
// sur la situation financière des organismes complémentaires), en M€ : extrait
// sources/drees-oc/ du jeu « organismes_complementaires_comptes_detailles ».
export const EXTRAIT_OC = 'sources/drees-oc/organismes_complementaires_comptes_detailles-2021-2024.csv';
export const ANNEES_OC = [2021, 2022, 2023, 2024];
export const NOMS_OC = { mutuelles: 'Mutuelles', institutions_prevoyance: 'Institutions de prévoyance', entreprises_assurance: "Entreprises d'assurance", ensemble: 'Ensemble' };
export const POSTES_OC = {
  cotisations: '1.1', autres_produits: '1.2', prestations: '2.1', frais_gestion_sinistres: '2.2', frais_acquisition: '2.3',
  frais_administration: '2.4', autres_charges: '2.5', resultat_technique: '3',
};
// table[annee][famille][contrat][code] = M€
export function lireOc(texte = fs.readFileSync(path.join(RACINE, EXTRAIT_OC), 'utf8')) {
  const lignes = texte.replace(/^\uFEFF/, '').trim().split('\n');
  const entete = lignes.shift().split(';');
  const col = nom => entete.indexOf(nom);
  const table = {};
  for (const l of lignes) {
    const c = l.split(';');
    const [a, fam, contrat, code] = [c[col('annee')], c[col('type_d_organismes_complementaires')], c[col('type_de_contrats')], c[col('code_poste')]];
    (((table[a] = table[a] || {})[fam] = table[a][fam] || {})[contrat] = table[a][fam][contrat] || {})[code] = Number(c[col('montant')]);
  }
  return table;
}

// ---------------------------------------------------------------------------
// 2. Valeurs lues dans les notes d'analyse des comptes financiers de l'ATIH :
// produits versés par l'assurance maladie (titre 1, y compris forfaits et
// dotations) des établissements publics et privés à but non lucratif, champ
// complet, en M€ ; couverture = part dans les produits « assurance maladie »
// totaux de la catégorie.
// ---------------------------------------------------------------------------

export const ATIH = {
  2020: { source: 'atih_cf_2020', page: 17, note: 'comptes financiers 2020, tableau « Champ complet » de l’annexe 1 (méthodologie)',
    am: { chu: 26474.4, ch_moins_20: 2423.7, ch_20_70: 9767.3, ch_70_150: 14605.4, ch_plus_150: 7461.3, espic_hors_clcc: 6714.3, clcc: 1744.9 },
    publics: 60734.8, ebnl: 8459.2, total: 69194.0, decimales: 1,
    couverture: { chu: 1, ch_moins_20: 0.8663, ch_20_70: 0.8972, ch_70_150: 0.942, ch_plus_150: 0.946, espic_hors_clcc: 0.8236, clcc: 0.7882, total: 0.9354 } },
  2021: { source: 'atih_cf_2021', page: 21, note: 'comptes financiers 2021, tableau « Champ complet » de l’annexe 1 (méthodologie)',
    am: { chu: 28035.3, ch_moins_20: 2692.4, ch_20_70: 10951.1, ch_70_150: 15592.6, ch_plus_150: 8271.8, espic_hors_clcc: 8024.9, clcc: 2174.9 },
    publics: 65547.2, ebnl: 10201.4, total: 75748.6, decimales: 1,
    couverture: { chu: 0.9888, ch_moins_20: 0.8905, ch_20_70: 0.9386, ch_70_150: 0.9332, ch_plus_150: 0.9738, espic_hors_clcc: 0.9264, clcc: 0.8985, total: 0.9541 } },
  2022: { source: 'atih_cf_2022', page: 27, note: 'comptes financiers 2022, tableau « Champ complet » de l’annexe 1 (méthodologie)',
    am: { chu: 29567, ch_moins_20: 2771, ch_20_70: 11566, ch_70_150: 17402, ch_plus_150: 9098, espic_hors_clcc: 9233, clcc: 2688 },
    publics: 70403, ebnl: 11921, total: 82325, decimales: 0,
    couverture: { chu: 1, ch_moins_20: 0.96, ch_20_70: 0.97, ch_70_150: 0.99, ch_plus_150: 1, espic_hors_clcc: 0.99, clcc: 1, total: 0.99 } },
};

// Note sur l'exercice 2023 (publiée le 15 janvier 2026) : nouveau format, sans le tableau
// « Champ complet » par catégorie ; seul le total des produits du titre 1 est lu.
export const ATIH_2023 = {
  source: 'atih_cf_2023', annee: 2023, page: 9, total: 86.0, texte: '86,0 milliards d\'euros', pagePerimetre: 17,
  perimetre: '1 209 établissements, environ 97 % de la masse financière du secteur public et 96 % de celle du secteur privé à but non lucratif',
};

export const CATEGORIES_ATIH = [
  { id: 'chu', libelle: 'CHU et CHR (AP-HP vraisemblablement comprise)', court: 'CHU et CHR (AP-HP vraisemblablement comprise)', noeuds: ['chu_chr'], ligne: 'dont CHU' },
  { id: 'ch_moins_20', libelle: 'Centres hospitaliers de moins de 20 M€ de produits', court: 'CH < 20 M€', noeuds: ['ch'], ligne: 'dont CH<20M' },
  { id: 'ch_20_70', libelle: 'Centres hospitaliers de 20 à 70 M€ de produits', court: 'CH 20-70 M€', noeuds: ['ch'], ligne: 'dont 20M<CH<70M' },
  { id: 'ch_70_150', libelle: 'Centres hospitaliers de 70 à 150 M€ de produits', court: 'CH 70-150 M€', noeuds: ['ch'], ligne: 'dont 70M<CH<150M' },
  { id: 'ch_plus_150', libelle: 'Centres hospitaliers de plus de 150 M€ de produits', court: 'CH > 150 M€', noeuds: ['ch'], ligne: 'dont CH>150M' },
  { id: 'espic_hors_clcc', libelle: 'Privé non lucratif aux tarifs publics hors centres de lutte contre le cancer', court: 'Non lucratif hors CLCC', noeuds: ['espic'], ligne: 'dont EBNL hors CLCC' },
  { id: 'clcc', libelle: 'Centres de lutte contre le cancer (CLCC)', court: 'CLCC', noeuds: ['espic'], ligne: 'dont CLCC' },
];

// ---------------------------------------------------------------------------
// 3. Familles d'organismes complémentaires (comptes de la santé, DREES).
// ---------------------------------------------------------------------------

export const FAMILLES_AMC = [
  { id: 'mutuelles', code: 'f210', libelle: 'Mutuelles', court: 'Mutuelles' },
  { id: 'institutions_prevoyance', code: 'f220', libelle: 'Institutions de prévoyance', court: 'Institutions de prévoyance' },
  { id: 'entreprises_assurance', code: 'f230', libelle: 'Entreprises d’assurance', court: 'Entreprises d’assurance' },
];
// Principaux organismes complémentaires (version 0.29.0) : rapports SFCR, état
// S.05.01, colonne C0010 « assurance des frais médicaux », ligne R0310
// « charge des sinistres, brut, assurance directe » (entité juridique), en k€ ;
// [valeur, page du PDF, statut]. Extraits : sources/oc-organismes/ (note de
// recherche docs/recherche/financeurs.md, § 1).
export const DATE_SFCR = '2026-12-08';
export const SFCR = [
  { id: 'oc_harmonie_mutuelle', libelle: 'Harmonie Mutuelle', court: 'Harmonie Mutuelle', famille: 'mutuelles', source: 'sfcr_harmonie_mutuelle', fichier: 'sfcr_harmonie_mutuelle_2021-2025.txt',
    valeurs: { 2021: [2206957.41, 41, 'calcule'], 2022: [2219330.117, 5], 2023: [2313882.66, 5], 2024: [2289929.48, 5], 2025: [2292433.73, 5] },
    methode2021: 'Cellule R0310 de la colonne C0010 vide dans le document publié pour 2021 : total C0200 de la ligne (2 221 260 524 €) moins la colonne C0020 (14 303 114 €), seule autre colonne renseignée.' },
  { id: 'oc_btp_prevoyance', libelle: 'BTP-Prévoyance', court: 'BTP-Prévoyance', famille: 'institutions_prevoyance', source: 'sfcr_btp_prevoyance', fichier: 'sfcr_btp_prevoyance_2021-2025.txt',
    valeurs: { 2021: [1218783, 2], 2022: [1287785, 2], 2023: [1372105, 2], 2024: [1470065, 3], 2025: [1498953, 3] } },
  { id: 'oc_malakoff_humanis_prevoyance', libelle: 'Malakoff Humanis Prévoyance', court: 'Malakoff Humanis Prév.', famille: 'institutions_prevoyance', source: 'sfcr_malakoff_humanis', fichier: 'sfcr_sgam_malakoff_humanis_2021-2025.txt',
    valeurs: { 2021: [1448703, 115], 2022: [1415288, 114], 2023: [1410166, 117], 2024: [1317324, 114], 2025: [1464897, 118] },
    note: 'Clause du document source, recopiée : « Toute reproduction, même partielle, est strictement interdite sans autorisation écrite de Malakoff Humanis ». Les montants sont repris avec un extrait des seules pages utiles et la citation de leur source, sans usage commercial ; l’articulation de cette clause avec le régime de réutilisation des informations publiques (code des relations entre le public et l’administration, art. L321-1 et suivants) et avec le caractère réglementaire de la publication est à faire valider par un juriste.' },
  { id: 'oc_ag2r_prevoyance', libelle: 'AG2R Prévoyance', court: 'AG2R Prévoyance', famille: 'institutions_prevoyance', source: 'sfcr_ag2r_la_mondiale', fichier: 'sfcr_sgam_ag2r_la_mondiale_ag2r_prevoyance_2021-2025.txt',
    valeurs: { 2021: [1065523, 150], 2022: [1215266, 144], 2023: [1229404, 140], 2024: [1148555, 145], 2025: [1099624, 141] } },
  { id: 'oc_klesia_prevoyance', libelle: 'Klesia Prévoyance', court: 'Klesia Prévoyance', famille: 'institutions_prevoyance', source: 'sfcr_klesia_prevoyance', fichier: 'sfcr_klesia_prevoyance_2022-2025.txt',
    valeurs: { 2022: [262660, 65], 2023: [355592, 67], 2024: [338639, 69], 2025: [368531, 69] },
    note: 'Rang (quatrième institution de prévoyance) non vérifié : le rapport d’Apicil Prévoyance n’a pas pu être lu. Pas de montant en 2021 : le tableau S.05.01 du rapport 2021 est une image sans texte ; cette année-là, l’organisme est compté dans « Autres institutions de prévoyance ».' },
  { id: 'oc_axa_france_vie', libelle: 'AXA France Vie', court: 'AXA France Vie', famille: 'entreprises_assurance', source: 'sfcr_axa_france_vie', fichier: 'sfcr_axa_france_vie_2021-2025.txt',
    valeurs: { 2021: [1940017.51, 3], 2022: [2187708.48, 3], 2023: [2362116, 3], 2024: [2749981.48, 4], 2025: [2645048, 4] } },
];

// Grands postes de la CSBM (comptes de la santé) pour détailler chaque famille.
export const POSTES_AMC = [
  ['p10000', 'soins_hospitaliers'], ['p21000', 'soins_courants_ville'], ['p22000', 'activites_techniques_auxiliaires'],
  ['p31000', 'medicaments_ambulatoire'], ['p32000', 'dispositifs_medicaux'],
];
const LIBELLES_POSTES = {
  soins_hospitaliers: 'Soins hospitaliers (p10000)', soins_courants_ville: 'Soins courants en ville (p21000)',
  activites_techniques_auxiliaires: 'Activités techniques et auxiliaires : biologie, transports (p22000)',
  medicaments_ambulatoire: 'Médicaments en ambulatoire (p31000)', dispositifs_medicaux: 'Dispositifs médicaux : optique, audioprothèses, autres (p32000)',
};

// ---------------------------------------------------------------------------
// Construction.
// ---------------------------------------------------------------------------

const REF_DREES = (poste, codes, annees = '2021 à 2025') =>
  `data.drees, jeu « cns_financement » (comptes de la santé, édition 2026), poste ${poste}, financeurs ${codes} ; années ${annees}. Extrait conservé dans sources/drees/cns_financement-2021-2025.csv.`;

const refOc = (famille, contrats, codes) => `DREES, jeu « organismes_complementaires_comptes_detailles » (rapport annuel sur la situation financière des organismes complémentaires, mis à jour le 16 décembre 2025), organismes : ${famille} ; contrats : ${contrats} ; codes de poste ${codes.join(', ')} ; années 2021 à 2024. Extrait conservé dans sources/drees-oc/.`;
const CHAMP_PRESTATIONS_OC = 'Prestations des comptes des organismes complémentaires (rapport de la DREES : toutes garanties santé, y compris prestations hors CSBM comme les chambres particulières, les forfaits, la prévention non remboursable, et celles d’organismes hors champ des comptes de la santé) moins prestations de la famille dans la CSBM (comptes de la santé, f210 à f230). Champs différents, écart affiché et non rapproché.';
const ref = (annee, cle, detail) => {
  const e = EDITIONS[annee];
  return `CCSS, rapport de ${e.rapport}, ${cle === 'branche' ? e.tabBranche : cle === 'cnam' ? e.tabCnam : e.tabRegimes}, p. ${e.pages[cle === 'regimes' ? 'regimes' : cle]} du PDF${detail ? ' ; ' + detail : ''}.`;
};
const refInval = (annee, ligne) => {
  const e = EDITIONS[annee];
  return `CCSS, rapport de ${e.rapport}, fiche 4.16, encadré 1 « Les prestations spécifiques d’invalidité des régimes spéciaux », ligne « ${ligne} », colonne ${annee}, p. ${e.pages.invalidite} du PDF.`;
};

function enr(champs) { return { ...champs }; }
// Source de vérification d'un enregistrement (version 0.28.0) : source autre que
// la sienne, qui sert à contrôler ou à rapprocher la valeur sans y entrer.
const verif = (source, controle) => ({ source, controle });

// ---------------------------------------------------------------------------
// 4. Poids des trois types d'établissements du secteur hospitalier public
// (offreurs chu_chr, ch, espic) : répartition du poste p11000 « Soins
// hospitaliers publics » de la DREES selon les trois groupes de catégories de
// l'ATIH (CHU et CHR ; centres hospitaliers ; établissements privés à but non
// lucratif, CLCC compris), parts des produits assurance maladie des notes ATIH
// 2022 (fourchette : étendue 2021-2022).
//
// Jusqu'à la version 0.8.0, le diagramme distinguait cinq offreurs : l'AP-HP
// et les « autres établissements publics » étaient isolés des CHU et des
// centres hospitaliers selon les proportions du prototype d'origine, sans
// source. Depuis la version 0.9.0 (trois niveaux de détail), l'AP-HP est un
// organisme de niveau 2 de « CHU et CHR » (montant à collecter) et les autres
// établissements publics, que l'ATIH ne distingue pas, sont compris dans les
// centres hospitaliers. L'ensemble « hopitaux_publics » a consigné les
// proportions du prototype jusqu'à la version 0.32 ; elles ont été retirées
// (décision de l'auteur, 8 décembre 2026) : l'historique git les conserve.
// ---------------------------------------------------------------------------

export function partsGroupes(a) {
  const am = ATIH[a].am, s = CATEGORIES_ATIH.reduce((t, c) => t + am[c.id], 0);
  return { chu: am.chu / s, ch: (am.ch_moins_20 + am.ch_20_70 + am.ch_70_150 + am.ch_plus_150) / s, espic: (am.espic_hors_clcc + am.clcc) / s };
}

const REF_ATIH_GROUPES = 'ATIH, notes d’analyse des comptes financiers 2022 (p. 27 du PDF) et 2021 (p. 21), tableau « Champ complet » de l’annexe 1, colonne « Produits Assurance Maladie » ; voir data/organismes.json, catégories d’établissements.';
const CHAMP_POIDS = 'Les parts sont celles des produits versés par l’assurance maladie (titre 1 des comptes financiers, y compris forfaits et dotations, établissements répondants) ; elles sont appliquées au poste « Soins hospitaliers publics » de la CSBM, qui couvre tous les financeurs et la consommation de soins : les deux champs diffèrent.';

// Offreur du diagramme → groupe de catégories ATIH.
export const GROUPES_HOPITAUX = {
  chu_chr: ['chu', 'CHU et CHR (AP-HP vraisemblablement comprise)', 'Poids des CHU et CHR (AP-HP comprise) : part du groupe CHU (ATIH 2022).'],
  ch: ['ch', 'centres hospitaliers (quatre tranches de produits)', 'Poids des centres hospitaliers : part des centres hospitaliers, toutes tranches de produits (ATIH 2022), qui comprennent les établissements publics que le prototype distinguait sous « autres établissements publics ».'],
  espic: ['espic', 'ESPIC, CLCC compris', 'Poids des ESPIC : part des établissements privés à but non lucratif, CLCC compris (ATIH 2022).'],
};

// Consommation de soins hospitaliers publics par type d'établissement, en M€, avant remises (version 0.93) : DREES,
// Les dépenses de santé en 2025 (édition 2026), fiche 08, tableau 1.
export const SOINS_HOSPITALIERS_PUBLICS = {
  annees: [2021, 2022, 2023, 2024, 2025],
  publics: [72548, 76599, 81207, 83613, 86099], non_lucratif: [10286, 10906, 12526, 12831, 13365], armees: [568, 315, 341, 381, 406],
  remises: [-1668, -2280, -3081, -3335, -3673], ensemble: [81733, 85539, 90994, 93490, 96197],
};
const REF_SOINS_PUBLICS = 'DREES, Les dépenses de santé en 2025 (édition 2026), fiche 08 « Les soins hospitaliers publics », tableau 1 ; extrait sources/drees-fiches/cns-2026-ouvrage-remunerations-extrait.txt';
// Part publiée du privé non lucratif, chaque année ; le reste (hôpitaux publics, y compris des armées) se partage entre
// CHU et centres hospitaliers selon les produits de l'assurance maladie de 2022 (ATIH), dernière année publiée.
export function partsParAnnee(k) {
  const S = SOINS_HOSPITALIERS_PUBLICS, g = partsGroupes(2022);
  return Object.fromEntries(S.annees.map((a, i) => { const e = S.non_lucratif[i] / (S.publics[i] + S.non_lucratif[i] + S.armees[i]); return [a, r6(k === 'espic' ? e : (1 - e) * g[k] / (g.chu + g.ch))]; }));
}

export function poidsHopitaux() {
  const g22 = partsGroupes(2022), g21 = partsGroupes(2021);
  const borne = k => [Math.min(g21[k], g22[k]), Math.max(g21[k], g22[k])];
  const groupe = (k, libelle) => enr({
    valeur: r6(g22[k]), unite: 'part', annee: 2022, statut: 'calcule', source: 'atih_cf_2022', reference: REF_ATIH_GROUPES, date_controle: DATE,
    methode: `Part du groupe « ${libelle} » dans la somme des produits assurance maladie des sept catégories ATIH (CHU ; centres hospitaliers en quatre tranches ; établissements privés à but non lucratif hors et dans les CLCC), en 2022. En 2021 : ${(100 * g21[k]).toFixed(1).replace('.', ',')} %. ${CHAMP_POIDS}`,
  });
  return Object.fromEntries(Object.entries(GROUPES_HOPITAUX).map(([id, [k, libelle, phrase]]) => [id, {
    valeur: r6(g22[k]), unite: 'part', annee: 2022, statut: 'estime', source: 'atih_cf_2022', reference: REF_ATIH_GROUPES, date_controle: DATE_POIDS,
    methode: `${phrase} ${CHAMP_POIDS} Fourchette : étendue 2021-2022 de la part du groupe. ${k === 'espic' ? 'Chaque année, le poids est la part publiée des soins en établissements privés à but non lucratif, avant remises' : 'Chaque année, ce que ne reçoivent pas les établissements privés à but non lucratif, dont la part est publiée, se partage entre CHU et centres hospitaliers selon ces poids'} (${REF_SOINS_PUBLICS}).`,
    parts_annuelles: partsParAnnee(k),
    fourchette: borne(k).map(r6), composantes: [groupe(k, libelle)],
  }]));
}

// Remplace, dans la consommation, les poids des offreurs du secteur hospitalier public.
export function appliquerPoids(consommation) {
  const poids = poidsHopitaux();
  for (const o of consommation.offreurs) if (poids[o.id]) o.drees.poids = poids[o.id];
}

// ---------------------------------------------------------------------------
// 5. Niveau fin de l'offre de soins (version 0.10.0) : spécialités médicales,
// généralistes à expertise particulière, AP-HP et autres CHR.
//
// Sources : fiches des publications de la DREES, extraits des pages citées dans
// sources/drees-fiches/ (adresse, date de consultation et empreintes dans le
// LISEZMOI). Les montants sont dans le champ de la source (Md€) ; les parts qui
// les rattachent à l'offreur du diagramme sont calculées, et l'écart de champ
// est affiché (ensembles « medecins_specialistes » et « medecins_generalistes »).
// ---------------------------------------------------------------------------

export const DATE_FICHES = '2026-12-07';
const D_FICHES = 'sources/drees-fiches/';
export const FICHES = {
  drees_cns2026_f11: { fichier: D_FICHES + 'cns-2026-fiche11-extrait.txt', titre: 'DREES, Les dépenses de santé en 2025 (édition 2026), fiche 11 « Les soins des médecins généralistes »' },
  drees_cns2026_f12: { fichier: D_FICHES + 'cns-2026-fiche12-extrait.txt', titre: 'DREES, Les dépenses de santé en 2025 (édition 2026), fiche 12 « Les soins des médecins spécialistes »' },
  drees_cns2026_f09: { fichier: D_FICHES + 'cns-2026-fiche09-extrait.txt', titre: 'DREES, Les dépenses de santé en 2025 (édition 2026), fiche 9 « Les soins hospitaliers privés »' },
  drees_cns2025_f04: { fichier: D_FICHES + 'cns-2025-fiche04-extrait.txt', titre: 'DREES, Les dépenses de santé en 2024 (édition 2025), fiche 4 « Les soins des médecins généralistes »' },
  drees_cns2025_f05: { fichier: D_FICHES + 'cns-2025-fiche05-extrait.txt', titre: 'DREES, Les dépenses de santé en 2024 (édition 2025), fiche 5 « Les soins des médecins spécialistes »' },
  drees_cns2024_f05: { fichier: D_FICHES + 'cns-2024-fiche05-extrait.txt', titre: 'DREES, Les dépenses de santé en 2023 (édition 2024), fiche 5 « Les soins des médecins spécialistes »' },
  drees_es2023_f07: { fichier: D_FICHES + 'es-2023-fiche07-extrait.txt', titre: 'DREES, Les établissements de santé en 2021 (Les Dossiers de la DREES n° 111, juillet 2023), fiche 7 « La situation économique et financière des hôpitaux publics »' },
  drees_es2024_f27: { fichier: D_FICHES + 'es-2024-fiche27-extrait.txt', titre: 'DREES, Les établissements de santé en 2022 (édition 2024), fiche 27 « La situation économique et financière des hôpitaux publics »' },
  drees_es2025_f23: { fichier: D_FICHES + 'es-2025-fiche23-extrait.txt', titre: 'DREES, Les établissements de santé en 2023 (édition 2025), fiche 23 « La situation économique et financière des hôpitaux publics »' },
  drees_es2026_a02: { fichier: D_FICHES + 'es-2026-annexe02-extrait.txt', titre: 'DREES, Les établissements de santé en 2024 (édition 2026), annexe 2 « Cadre juridique et institutionnel des établissements de santé »' },
  drees_es2026_f25: { fichier: D_FICHES + 'es-2026-fiche25-extrait.txt', titre: 'DREES, Les établissements de santé en 2024 (édition 2026), fiche 25 « La situation économique et financière des hôpitaux publics »' },
  drees_es2026_f26: { fichier: D_FICHES + 'es-2026-fiche26-extrait.txt', titre: 'DREES, Les établissements de santé en 2024 (édition 2026), fiche 26 « La situation économique et financière des cliniques privées à but lucratif »' },
};
// AP-HP : produits totaux (toutes activités confondues) du compte financier 2023, colonnes 2023 et 2022 (euros), page 10 du PDF.
export const APHP_CF = {
  source: 'aphp_cf_2023', fichier: 'sources/aphp/cf-2023-extrait.txt', page: 10,
  produits: { 2022: 9084088254.51, 2023: 9527216456.13 },
  titre: 'AP-HP, Comptes financiers 2023 (édités le 14/06/2024), état « Résultats », « Compte de résultat de l’établissement (toutes activités confondues) »',
};
const refFiche = (source, detail, page) => `${FICHES[source].titre}, ${detail}, p. ${page} du PDF de la fiche. Extrait conservé dans ${FICHES[source].fichier}.`;

// CHU isolés dans « CHU et CHR » : total des produits toutes activités de leur compte financier (état CR,
// ligne « 5- TOTAL DES PRODUITS ( I+III+V ) », en euros), ou, pour les HCL qui ne publient pas leur compte
// financier, recettes de la plaquette « chiffres clés » (somme des catégories du graphique « Recettes », en M€).
// Chaque montant est lu à la page citée ; `rendu` : valeur lue sur l'image de la page (texte non extractible).
export const D_CHU = 'sources/chu/';
export const LIGNE_CF = '5- TOTAL DES PRODUITS ( I+III+V )';
export const CHU_ISOLES = [
  {
    id: 'hcl', membre: 'chu_hcl', libelle: 'Hospices civils de Lyon (HCL)', court: 'HCL', plaquette: true,
    rubrique: 'graphique « Recettes »', reserve: 'Les recettes de la plaquette des HCL sont arrondies et leur périmètre (budgets annexes, exécution) n’est pas précisé.',
    champ: 'Recettes des Hospices civils de Lyon telles que les présente leur plaquette annuelle « chiffres clés » (graphique « Recettes » : assurance maladie, autres produits hospitaliers, autres produits), en millions d’euros arrondis, sommées ici. Les HCL ne publient pas leur compte financier : la plaquette ne précise ni si ces recettes couvrent les budgets annexes, ni s’il s’agit de montants exécutés. Champ différent de celui de la DREES (recettes des comptes de résultat, tous budgets) et de la CSBM.',
    mesures: [
      { annee: 2021, montants: [1688, 136, 307], textes: ['1688 M€', '136 M€', '307 M€'], source: 'hcl_cc_2021', fichier: 'hcl-chiffres-cles-2021-extrait.txt', page: 14 },
      { annee: 2022, montants: [878, 313.5, 138, 894], textes: ['878 M€', '313,5 M€', '138 M€', '894 M€'], source: 'hcl_cc_2022', fichier: 'hcl-chiffres-cles-2022-extrait.txt', page: 18 },
      { annee: 2023, montants: [1853, 148, 329], textes: ['1 853M€', '148M€', '329 M€'], source: 'hcl_cc_2023', fichier: 'hcl-chiffres-cles-2023-extrait.txt', page: 22 },
      { annee: 2024, montants: [1896, 162, 352], textes: ['1896M€', '162M€', '352M€'], source: 'hcl_cc_2024', fichier: 'hcl-chiffres-cles-2024-extrait.txt', page: 22 },
      { annee: 2025, montants: [1979, 177, 349], textes: ['1 979 M€', '177 M€', '349 M€'], source: 'hcl_cc_2025', fichier: 'hcl-chiffres-cles-2025-extrait.txt', page: 13 },
    ],
  },
  {
    id: 'aphm', membre: 'chu_aphm', libelle: 'Assistance publique – Hôpitaux de Marseille (AP-HM)', court: 'AP-HM', libelle_membre: 'AP-HM (Marseille)',
    mesures: [
      { annee: 2021, texte: '1 626 844 458,90', colonne: 'Exercice 2021', source: 'aphm_cf_2022', fichier: 'aphm-cf-2022-extrait.txt', page: 8 },
      { annee: 2022, texte: '1 650 537 616,37', colonne: 'Exercice 2022', source: 'aphm_cf_2022', fichier: 'aphm-cf-2022-extrait.txt', page: 8 },
      { annee: 2023, texte: '1 745 391 502,63', colonne: 'Exercice 2023', source: 'aphm_cf_2024', fichier: 'aphm-cf-2024-extrait.txt', page: 12 },
      { annee: 2024, texte: '1 795 202 158,93', colonne: 'Exercice 2024', source: 'aphm_cf_2024', fichier: 'aphm-cf-2024-extrait.txt', page: 12 },
      { annee: 2025, texte: '1 828 710 604,16', colonne: 'Exercice 2025', source: 'aphm_cf_2025', fichier: 'aphm-cf-2025-extrait.txt', page: 11 },
    ],
  },
  {
    id: 'chu_lille', membre: 'chu_lille', libelle: 'CHU de Lille', court: 'CHU de Lille',
    mesures: [
      { annee: 2021, texte: '1 554 219 512,08', colonne: 'EXERCICE N', source: 'lille_cf_2021', fichier: 'lille-cf-2021-extrait.txt', page: 16 },
      { annee: 2022, texte: '1 643 865 336,19', colonne: 'EXERCICE N', source: 'lille_cf_2022', fichier: 'lille-cf-2022-p16.png', page: 16, rendu: true },
      { annee: 2023, texte: '1 743 594 460,84', colonne: 'Exercice 2023', source: 'lille_cf_2024', fichier: 'lille-cf-2024-extrait.txt', page: 10 },
      { annee: 2024, texte: '1 762 442 573,18', colonne: 'Exercice 2024', source: 'lille_cf_2024', fichier: 'lille-cf-2024-extrait.txt', page: 10 },
    ],
  },
  {
    id: 'chu_bordeaux', membre: 'chu_bordeaux', libelle: 'CHU de Bordeaux', court: 'CHU de Bordeaux',
    mesures: [
      { annee: 2021, texte: '1 361 465 544,73', colonne: 'EXERCICE N-1', source: 'bordeaux_cf_2022', fichier: 'bordeaux-cf-2022-extrait.txt', page: 11 },
      { annee: 2022, texte: '1 422 538 908,51', colonne: 'EXERCICE N', source: 'bordeaux_cf_2022', fichier: 'bordeaux-cf-2022-extrait.txt', page: 11 },
      { annee: 2023, texte: '1 509 871 907,64', colonne: 'Exercice 2023', source: 'bordeaux_cf_2023', fichier: 'bordeaux-cf-2023-p10.png', page: 10, rendu: true },
      { annee: 2024, texte: '1 569 244 523,06', colonne: 'Exercice 2024', source: 'bordeaux_cf_2025', fichier: 'bordeaux-cf-2025-extrait.txt', page: 10 },
      { annee: 2025, texte: '1 638 784 278,30', colonne: 'Exercice 2025', source: 'bordeaux_cf_2025', fichier: 'bordeaux-cf-2025-extrait.txt', page: 10 },
    ],
  },
  {
    id: 'chu_montpellier', membre: 'chu_montpellier', libelle: 'CHU de Montpellier', court: 'CHU de Montpellier', plaquette: true,
    rubrique: 'rubrique « Finances » (exploitation)', reserve: 'Les recettes de la plaquette du CHU de Montpellier sont celles de l’exploitation, présentées par titres comme le compte de résultat principal : les budgets annexes n’y figurent vraisemblablement pas, ce qui minore un peu la part.',
    champ: 'Recettes d’exploitation du CHU de Montpellier telles que les présente sa plaquette annuelle « chiffres clés » (rubrique « Finances », « Exploitation en M€ » : produits versés par l’assurance maladie, autres produits de l’activité hospitalière, recettes subsidiaires), en millions d’euros arrondis à 0,1 M€ près, avec leur total. Présentation par titres du compte de résultat principal : la plaquette ne dit pas si les budgets annexes sont compris. Le compte financier du CHU n’est plus publié sur son site depuis l’exercice 2019. Champ différent de celui de la DREES (recettes des comptes de résultat, tous budgets) et de la CSBM.',
    mesures: [
      { annee: 2021, montants: [879, 57, 138], textes: ['879 81,8%', '57 5,3 %', '138 12,9%'], total: '1 074', source: 'montpellier_cc_2021', fichier: 'montpellier-chiffres-cles-2021-extrait.txt', page: 11 },
      { annee: 2022, montants: [939.5, 59.2, 134.4], textes: ['939,5 82,9%', '59,2 5,2 %', '134,4 11,9%'], total: '1 133,1', source: 'montpellier_cc_2022', fichier: 'montpellier-chiffres-cles-2022-extrait.txt', page: 11 },
      { annee: 2023, montants: [1004.4, 62.6, 151.5], textes: ['1 004,4 M€', '62,6 M€', '151,5 M€'], total: '1 218,5M€', source: 'montpellier_cc_2023', fichier: 'montpellier-chiffres-cles-2023-extrait.txt', page: 18 },
      { annee: 2024, montants: [1042.6, 72.1, 152.8], textes: ['1 042,6 M€', '72,1 M€', '152,8 M€'], total: '1 267,5M€', source: 'montpellier_cc_2024', fichier: 'montpellier-chiffres-cles-2024-extrait.txt', page: 18 },
    ],
  },
  {
    id: 'chu_nice', membre: 'chu_nice', libelle: 'CHU de Nice', court: 'CHU de Nice',
    mesures: [
      { annee: 2021, texte: '732 189 482,31', colonne: 'Exercice 2021', source: 'nice_cf_2022', fichier: 'nice-cf-2022-extrait.txt', page: 7 },
      { annee: 2022, texte: '756 052 482,71', colonne: 'Exercice 2022', source: 'nice_cf_2022', fichier: 'nice-cf-2022-extrait.txt', page: 7 },
      { annee: 2023, texte: '819 898 978,28', colonne: 'Exercice 2023', source: 'nice_cf_2024', fichier: 'nice-cf-2024-extrait.txt', page: 10 },
      { annee: 2024, texte: '870 105 764,06', colonne: 'Exercice 2024', source: 'nice_cf_2024', fichier: 'nice-cf-2024-extrait.txt', page: 10 },
    ],
  },
  {
    id: 'chu_dijon', membre: 'chu_dijon', libelle: 'CHU Dijon Bourgogne', court: 'CHU de Dijon', ligne: '5. Total des Produits (I+III+V)',
    mesures: [
      { annee: 2022, texte: '774 378 062', colonne: '2022', source: 'dijon_rf_2023', fichier: 'dijon-rf-2023-extrait.txt', page: 17 },
      { annee: 2023, texte: '827 577 840', colonne: '2023', source: 'dijon_rf_2023', fichier: 'dijon-rf-2023-extrait.txt', page: 17 },
      { annee: 2024, texte: '841 585 249', colonne: 'Année 2024', source: 'dijon_rf_2024', fichier: 'dijon-rf-2024-p15.png', page: 15, rendu: true, section: { page: 14, fichier: 'dijon-rf-2024-extrait.txt' } },
    ],
  },
];
export const TITRES_CHU = {
  hcl_cc_2021: 'Hospices civils de Lyon, « Les HCL en chiffres » 2021 (plaquette chiffres clés)',
  hcl_cc_2022: 'Hospices civils de Lyon, plaquette « chiffres clefs » 2022',
  hcl_cc_2023: 'Hospices civils de Lyon, plaquette « chiffres clefs » 2023',
  hcl_cc_2024: 'Hospices civils de Lyon, plaquette « chiffres clefs » 2024',
  hcl_cc_2025: 'Hospices civils de Lyon, plaquette « chiffres clés » 2025',
  aphm_cf_2022: 'AP-HM, Compte financier 2022, état CR « Compte de résultat de l’établissement (toutes activités confondues) »',
  aphm_cf_2024: 'AP-HM, Compte financier 2024 (définitif), état CR « Compte de résultat de l’exercice (toutes activités confondues) »',
  aphm_cf_2025: 'AP-HM, Compte financier 2025 (définitif, édité le 18/06/2026), état CR « Compte de résultat de l’exercice (toutes activités confondues) »',
  lille_cf_2021: 'CHU de Lille, Compte financier 2021 (définitif), état CR « Compte de résultat de l’établissement (toutes activités confondues) »',
  lille_cf_2022: 'CHU de Lille, Compte financier 2022 (définitif), état CR « Compte de résultat de l’établissement (toutes activités confondues) »',
  lille_cf_2024: 'CHU de Lille, Compte financier 2024 (définitif, édité le 11/06/2025), état CR « Compte de résultat de l’exercice (toutes activités confondues) »',
  bordeaux_cf_2022: 'CHU de Bordeaux, Compte financier 2022, état CR « Compte de résultat de l’établissement (toutes activités confondues) »',
  bordeaux_cf_2023: 'CHU de Bordeaux, Compte financier 2023, état CR « Compte de résultat de l’établissement (toutes activités confondues) »',
  bordeaux_cf_2025: 'CHU de Bordeaux, Compte financier 2025, état CR « Compte de résultat de l’exercice (toutes activités confondues) »',
  montpellier_cc_2021: 'CHU de Montpellier, plaquette « chiffres clés » 2021',
  montpellier_cc_2022: 'CHU de Montpellier, plaquette « chiffres clés » 2022',
  montpellier_cc_2023: 'CHU de Montpellier, plaquette « chiffres clés » 2023',
  montpellier_cc_2024: 'CHU de Montpellier, plaquette « chiffres clés » 2024',
  nice_cf_2022: 'CHU de Nice, Compte financier 2022, état CR « Compte de résultat de l’établissement (toutes activités confondues) »',
  nice_cf_2024: 'CHU de Nice, Compte financier 2024 (définitif, édité le 19/06/2025), état CR « Compte de résultat de l’exercice (toutes activités confondues) »',
  dijon_rf_2023: 'CHU Dijon Bourgogne, Rapport financier 2023 (version 1.0 du 15/05/2024), compte de résultat toutes activités confondues',
  dijon_rf_2024: 'CHU Dijon Bourgogne, Rapport financier 2024 (version 1.0 du 12/05/2025), compte de résultat toutes activités confondues',
};
export const eurosChu = t => Number(t.replace(/ /g, '').replace(',', '.'));
export const montantChu = (c, m) => c.plaquette ? Math.round(m.montants.reduce((x, y) => x + y, 0) * 10) / 10000 : eurosChu(m.texte) / 1e9;

// Médecins spécialistes (hors imagerie) : tableau 2 de la fiche 12 (édition 2026), colonne « Total »,
// soins courants en ville (cabinets libéraux et centres de santé), en M€, année 2025. Les dix spécialités
// les plus dépensières (« evolution » et « structure » : colonnes de la même ligne, pour le contrôle de transcription).
export const SPECIALITES_2025 = [
  { id: 'spec_ophtalmologie', libelle: 'Ophtalmologie', court: 'Ophtalmologie', ligne: /^\s*Ophtalmologie\b/, total: 2307, evolution: '+5,1', structure: '19,6' },
  { id: 'spec_cardiologie', libelle: 'Pathologie cardio-vasculaire et médecine vasculaire', court: 'Cardiologie et médecine vasculaire', ligne: /^\s*Pathologie cardio-vasculaire et/, total: 1674, evolution: '+6,7', structure: '14,2' },
  { id: 'spec_radiotherapie', libelle: 'Oncologie radiothérapeute et radiothérapie', court: 'Radiothérapie', ligne: /^\s*Oncologie radiothérapeute et/, total: 1278, evolution: '+1,4', structure: '10,8' },
  { id: 'spec_gynecologie', libelle: 'Gynécologie obstétrique et médicale', court: 'Gynécologie', ligne: /^\s*Gynécologie obstétrique et/, total: 992, evolution: '+1,8', structure: '8,4' },
  { id: 'spec_psychiatrie', libelle: 'Psychiatrie et neuropsychiatrie', court: 'Psychiatrie', ligne: /^\s*Psychiatrie\s*$|^\s*et neuropsychiatrie/, total: 927, evolution: '+6,6', structure: '7,9' },
  { id: 'spec_orl', libelle: 'Oto-rhino-laryngologie', court: 'ORL', ligne: /^\s*Oto-rhino-laryngologie\b/, total: 521, evolution: '+2,0', structure: '4,4' },
  { id: 'spec_pediatrie', libelle: 'Pédiatrie et psychiatrie de l’enfant et de l’adolescent', court: 'Pédiatrie', ligne: /^\s*Pédiatrie et psychiatrie de l/, total: 512, evolution: '+4,1', structure: '4,3' },
  { id: 'spec_dermatologie', libelle: 'Dermato-vénérologie', court: 'Dermatologie', ligne: /^\s*Dermato-vénérologie\b/, total: 493, evolution: '+3,0', structure: '4,2' },
  { id: 'spec_orthopedie', libelle: 'Chirurgie orthopédique et traumatologie', court: 'Chirurgie orthopédique', ligne: /^\s*Chirurgie orthopédique et/, total: 481, evolution: '+5,9', structure: '4,1' },
  { id: 'spec_anesthesie', libelle: 'Anesthésie, réanimation chirurgicale et réanimation médicale', court: 'Anesthésie-réanimation', ligne: /^\s*Anesthésie, réanimation/, total: 342, evolution: '+3,3', structure: '2,9' },
];
// Tableau 1 de la fiche 12 (page 1 du PDF), ligne « Soins des médecins spécialistes », M€, tous les ans.
export const SPECIALISTES_TOTAL = { 2021: 9526, 2022: 10012, 2023: 10624, 2024: 11255, 2025: 11784 };
export const PAGES_F12 = { tableau1: 1, tableau2: 3 };
// Même tableau 1, ligne « Dépenses de prévention » (exclues des soins des médecins spécialistes), M€.
export const PREVENTION_2026 = { 2021: 319, 2022: 267, 2023: 299, 2024: 286, 2025: 321 };

// Médecins généralistes : tableau 4 (soins courants par type de médecin généraliste, total en ville), M€.
export const GENERALISTES = {
  2024: { source: 'drees_cns2025_f04', page: 5, hors_mep: 10672, mep: 611, total: 11283, detail: 'tableau 4 « Décomposition des soins courants en cabinet libéral par type de médecin généraliste en 2024 », colonne « Total en ville »' },
  2025: { source: 'drees_cns2026_f11', page: 4, hors_mep: 11413, mep: 659, total: 12072, detail: 'tableau 4 « Décomposition des soins courants par type de médecin généraliste en 2025 », colonne « Total en ville »' },
};

// Médecins spécialistes, 2021 à 2024 : éditions antérieures de la fiche « Les soins des médecins spécialistes ».
// Chaque ligne reprend les nombres imprimés dans l'ordre des colonnes (contrôle de transcription) ; `col` donne
// la colonne lue pour chaque année. Nomenclature et champ propres à chaque édition : le total « comparable »
// retire les lignes que l'édition 2026 exclut (imagerie, anatomo-cytopathologie, stomatologie, spécialités non classées).
export const SPECIALITES_EDITIONS = {
  drees_cns2024_f05: {
    edition: 'édition 2024', page: 5, col: { 2021: 0, 2022: 1, 2023: 2 },
    detail: 'tableau 3 « Décomposition par spécialités des montants des soins courants des médecins spécialistes en ville (hors médecins généralistes) »',
    colonnes: a => `colonne « ${a} » des niveaux`,
    total: { libelle: 'Total médecins spécialistes (hors médecins généralistes)', ligne: /^Total médecins spécialistes \(hors médecins généralistes\)/, cols: [13345, 13929, 14854, '6,6', '100,0'] },
    hors_champ: [
      { libelle: 'Imagerie médicale', ligne: /^Imagerie médicale /, cols: [3033, 3131, 3365, '7,5', '22,7'] },
      { libelle: 'Anatomocytopathologie', ligne: /^Anatomocytopathologie /, cols: [256, 255, 245, '-3,8', '1,7'] },
      { libelle: 'Chirurgie orale, maxillo-faciale et stomatologie', ligne: /^Chirurgie orale, maxillo-faciale et stomatologie /, cols: [198, 194, 201, '3,8', '1,4'] },
      { libelle: 'Spécialités « non classées ailleurs »', ligne: /^Spécialités « non classées ailleurs »/, cols: [127, 134, 145, '8,5', '1,0'] },
    ],
    specialites: {
      spec_ophtalmologie: { libelle: 'Ophtalmologie', ligne: /^Ophtalmologie /, cols: [1871, 1974, 2135, '8,2', '14,4'] },
      spec_cardiologie: { libelle: 'Cardiologie et médecine vasculaire', ligne: /^Cardiologie et médecine vasculaire /, cols: [1273, 1359, 1490, '9,7', '10,0'] },
      spec_radiotherapie: { libelle: 'Radiothérapie', ligne: /^Radiothérapie /, cols: [992, 1050, 1105, '5,2', '7,4'] },
      spec_gynecologie: { libelle: 'Gynécologie et obstétrique', ligne: /^Gynécologie et obstétrique /, cols: [969, 964, 988, '2,5', '6,7'] },
      spec_psychiatrie: { libelle: 'Neuropsychiatrie et psychiatrie', ligne: /^Neuropsychiatrie et psychiatrie /, cols: [758, 791, 842, '6,4', '5,7'] },
      spec_orl: { libelle: 'Otorhinolaryngologie (ORL)', ligne: /^Otorhinolaryngologie \(ORL\) /, cols: [461, 481, 510, '6,0', '3,4'] },
      spec_pediatrie: { libelle: 'Pédiatrie', ligne: /^Pédiatrie /, cols: [419, 449, 464, '3,4', '3,1'] },
      spec_dermatologie: { libelle: 'Dermato-vénérologie', ligne: /^Dermato-vénérologie /, cols: [504, 512, 541, '5,6', '3,6'] },
      spec_orthopedie: { libelle: 'Chirurgie orthopédique et traumatologie', ligne: /^Chirurgie orthopédique et traumatologie /, cols: [388, 429, 466, '8,6', '3,1'] },
      spec_anesthesie: { libelle: 'Anesthésie et réanimation', ligne: /^Anesthésie et réanimation /, cols: [272, 291, 306, '4,9', '2,1'] },
    },
  },
  drees_cns2025_f05: {
    edition: 'édition 2025', page: 3, col: { 2024: 2 },
    detail: 'tableau 2 « Décomposition par spécialité des montants des soins courants des médecins spécialistes en ville (hors médecins généralistes) en 2024 »',
    colonnes: () => 'colonne « Total en ville »',
    total: { libelle: 'Total médecins spécialistes (hors médecins généralistes)', ligne: /^Total médecins spécialistes|^\(hors médecins généralistes\)/, cols: [11359, 470, 11830, '5,2', '100,0'] },
    hors_champ: [
      { libelle: 'Anatomocytopathologie', ligne: /^Anatomocytopathologie /, cols: [253, 0, 253, '-2,8', '2,2'] },
      { libelle: 'Stomatologie, chirurgie orale et chirurgie maxillo-faciale', ligne: /^Stomatologie, chirurgie orale et|^chirurgie maxillo-faciale/, cols: [189, 8, 197, '-0,4', '1,7'] },
      { libelle: 'Spécialités non classées ailleurs', ligne: /^Spécialités non classées ailleurs/, cols: [125, 0, 125, '11,2', '1,1'] },
    ],
    specialites: {
      spec_ophtalmologie: { libelle: 'Ophtalmologie', ligne: /^Ophtalmologie /, cols: [1975, 253, 2228, '4,5', '19,0'] },
      spec_cardiologie: { libelle: 'Médecine vasculaire et pathologies cardio-vasculaires', ligne: /^Médecine vasculaire et$|^pathologies cardio-vasculaires$/, cols: [1501, 34, 1535, '5,6', '13,1'] },
      spec_radiotherapie: { libelle: 'Oncologie radiothérapeute et radiothérapie', ligne: /^Oncologie radiothérapeute et radiothérapie /, cols: [1222, 0, 1222, '10,1', '10,4'] },
      spec_gynecologie: { libelle: 'Gynécologie obstétrique et gynécologie médicale', ligne: /^Gynécologie obstétrique et$|^gynécologie médicale$/, cols: [969, 27, 997, '1,9', '8,5'] },
      spec_psychiatrie: { libelle: 'Psychiatrie, neuropsychiatrie et psychiatrie de l’enfant et de l’adolescent', ligne: /^Psychiatrie, neuropsychiatrie et$/, cols: [860, 18, 879, '3,7', '7,5'] },
      spec_orl: { libelle: 'Oto-rhino-laryngologie', ligne: /^Oto-rhino-laryngologie /, cols: [490, 29, 519, '2,5', '4,4'] },
      spec_pediatrie: { libelle: 'Pédiatrie', ligne: /^Pédiatrie /, cols: [469, 16, 485, '4,3', '4,1'] },
      spec_dermatologie: { libelle: 'Dermato-vénérologie', ligne: /^Dermato-vénérologie /, cols: [476, 20, 497, '5,2', '4,2'] },
      // la chirurgie orthopédique n'est pas isolée : elle est comprise dans « Autres spécialités de « chirurgie » » (note 2 du tableau)
      spec_orthopedie: null,
      spec_anesthesie: { libelle: 'Anesthésie, réanimation chirurgicale et réanimation médicale', ligne: /^Anesthésie, réanimation chirurgicale$|^et réanimation médicale$/, cols: [328, 0, 328, '2,8', '2,8'] },
    },
    regroupee: { libelle: 'Autres spécialités de « chirurgie »', ligne: /^Autres spécialités de « chirurgie »/, cols: [1024, 9, 1033, '6,3', '8,8'] },
  },
};
// Valeur d'une ligne pour l'année (M€) et total comparable de l'édition.
export const valeurEdition = (ed, x, a) => x.cols[ed.col[a]];
export const totalComparable = (ed, a) => valeurEdition(ed, ed.total, a) - ed.hors_champ.reduce((s, h) => s + valeurEdition(ed, h, a), 0);

// Assurance Maladie (data.ameli.fr, jeu « honoraires ») : honoraires sans dépassement et dépassements des médecins
// généralistes libéraux, France entière, en euros. Sert aux parts hors MEP / MEP de 2021 à 2023 (non publiées par la DREES)
// et au rapprochement avec les comptes de la santé (spécialistes : « Ensemble des médecins spécialistes (hors généralistes) »).
export const AMELI = {
  source: 'ameli_honoraires', fichier: 'sources/assurance-maladie-honoraires/honoraires-france-medecins-extrait.csv',
  hors_mep: { libelle: 'Médecins généralistes (hors médecins à expertise particulière - MEP)', 2021: [8948532901, 98099326], 2022: [8813094161, 100166475], 2023: [8786145763, 114505551], 2024: [9265619539, 137895576], 2025: [9804472163, 121615550] },
  mep: { libelle: 'Médecins généralistes à expertise particulière (MEP)', 2021: [733844118, 64309418], 2022: [667612712, 57878472], 2023: [611927293, 53654375], 2024: [605967407, 49628994], 2025: [587759842, 44000438] },
  specialistes: { libelle: 'Ensemble des médecins spécialistes (hors généralistes)', 2021: [14341642790, 3283852252], 2022: [14605972899, 3520492029], 2023: [15434727954, 3963640896], 2024: [16098990516, 4357150375], 2025: [16808450793, 4703996740] },
  // spécialités que les comptes de la santé ne comptent pas parmi les soins des médecins spécialistes (2025)
  exclues_2025: [
    { libelle: 'Radiologues', 2025: [2855898631, 577483909] },
    { libelle: 'Médecins nucléaires', 2025: [364705769, 1849019] },
    { libelle: 'Médecins pathologistes', 2025: [503766093, 13507292] },
    { libelle: 'Stomatologues', 2025: [162226073, 124619634] },
  ],
  annees_parts: [2021, 2022, 2023],
};
// Fiche 9 de l'édition 2026 (soins hospitaliers privés), tableau 2 : rémunérations des praticiens en clinique en 2025 (M€),
// lignes des spécialistes (hors généralistes, biologie, kinésithérapeutes et autres professionnels). Rapprochement seulement.
export const CLINIQUES_SPECIALISTES_2025 = {
  source: 'drees_cns2026_f09', page: 3,
  detail: 'tableau 2 « Rémunérations des praticiens en clinique par catégorie en 2025 », colonne « 2025 »',
  lignes: [
    { libelle: 'Spécialités de médecine', ligne: /^Spécialités de médecine /, cols: [2648, 2774, '4,8', '39,1', '31,3'] },
    { libelle: 'Spécialités de chirurgie', ligne: /^Spécialités de chirurgie /, cols: [2052, 2178, '6,1', '30,7', '72,5'] },
    { libelle: 'Spécialités médico-chirurgicales', ligne: /^Spécialités$|^médico-chirurgicales$/, cols: [812, 834, '2,6', '11,8', '72,7'] },
    { libelle: 'Spécialités de plateaux techniques', ligne: /^Spécialités de plateaux$|^techniques$/, cols: [287, 298, '3,8', '4,2', '0,2'] },
  ],
};
// Fiche 12 de l'édition 2026, tableau 2, ligne « Total médecins spécialistes » : cabinets libéraux (secteur 1, secteur 2
// signataires de l'Optam, secteur 2 hors Optam), centres de santé, total (M€, 2025).
export const SPECIALISTES_2025_TOTAL = { cols: [4579, 3339, 3356, 510, 11784, '+4,7', '100,0'] };
export const honorairesAmeli = (cle, a) => AMELI[cle][a][0] + AMELI[cle][a][1];

// AP-HP et autres CHR : poids dans les recettes de l'ensemble des hôpitaux publics (hors SSA), en %, tableau 1 de la fiche
// « La situation économique et financière des hôpitaux publics », colonne « Poids dans les recettes ».
export const POIDS_CHR = {
  2021: { source: 'drees_es2023_f07', page: 2, aphp: 9.2, autres: 29.5, edition: 'édition 2023' },
  2022: { source: 'drees_es2024_f27', page: 2, aphp: 9.2, autres: 29.5, edition: 'édition 2024' },
  2023: { source: 'drees_es2025_f23', page: 2, aphp: 9.1, autres: 29.7, edition: 'édition 2025' },
  2024: { source: 'drees_es2026_f25', page: 2, aphp: 9.2, autres: 29.8, edition: 'édition 2026' },
};

// Recettes totales des hôpitaux publics (tous budgets), en Md€, publiées dans le texte des mêmes fiches :
// dénominateur des parts des CHU isolés (produits totaux de leur compte financier ÷ ces recettes).
export const RECETTES_EPS = {
  2021: { source: 'drees_es2023_f07', page: 3, md: 94.1, texte: '94,1 milliards d’euros en 2021 (après 88,5 milliards d’euros en 2020)' },
  2022: { source: 'drees_es2024_f27', page: 3, md: 98.0, texte: 'Les recettes atteignent 98,0 milliards d’euros en' },
  2023: { source: 'drees_es2025_f23', page: 3, md: 103.6, texte: 'atteignent 103,6 milliards d’euros en 2023' },
  2024: { source: 'drees_es2026_f25', page: 4, md: 107.1, texte: 'en 2023). Les recettes atteignent 107,1 milliards' },
};

const CHAMP_MS_FICHE = 'Soins courants de médecins spécialistes en ville (cabinets libéraux et centres de santé), tous financeurs, tels que les décompte la DREES dans les comptes de la santé (édition 2026) : hors médecins généralistes, radiologues, anatomo-cytopathologistes, stomatologues et dépenses de prévention. Même champ que l’offreur « Médecins spécialistes » du diagramme, imagerie exclue. Pour 2021 à 2024, montants des éditions 2024 et 2025 (nomenclatures propres à chaque édition), dont la structure est ramenée au total de l’édition 2026.';
const CHAMP_MG_FICHE = 'Soins courants de médecins généralistes en ville (cabinets libéraux et centres de santé), tous financeurs, tels que les décompte la DREES dans les comptes de la santé. Même champ que l’offreur « Médecins généralistes » du diagramme. Pour 2021 à 2023, seule la répartition entre MEP et hors MEP est connue, tirée des honoraires des libéraux publiés par l’Assurance Maladie (autre champ).';
const CHAMP_CHR = 'Poids dans les recettes de l’ensemble des hôpitaux publics (comptes de résultats des entités juridiques publiques, DGFiP, hors service de santé des armées), tous titres de recettes et toutes sources de financement. Champ de la DREES, distinct de la dépense hospitalière publique de la CSBM et des produits d’assurance maladie de l’ATIH.';

// Cliniques privées à but lucratif : recettes et part du chiffre d'affaires dans les recettes, 2019 à 2024
// (DREES, Les établissements de santé, édition 2026, fiche 26, tableau 1, page 2 du PDF).
export const CLINIQUES_DREES = {
  source: 'drees_es2026_f26', page: 2, annees: [2019, 2020, 2021, 2022, 2023, 2024],
  recettes: [15256, 15901, 17669, 18670, 19762, 20288], part_ca: [94.1, 89.8, 89.7, 89.0, 90.4, 90.7],
};
const iCli = a => CLINIQUES_DREES.annees.indexOf(a);
// chiffre d'affaires de l'ensemble des cliniques privées à but lucratif (M€) : recettes × part du chiffre d'affaires
export const caCliniques = a => (iCli(a) < 0 ? null : CLINIQUES_DREES.recettes[iCli(a)] * CLINIQUES_DREES.part_ca[iCli(a)] / 100);

// Principaux groupes de cliniques : chiffre d'affaires France publié par chaque groupe (Md€), tel qu'écrit dans le
// document (`texte`, contrôlé dans l'extrait conservé). Almaviva Santé : aucune publication consultable (lacune).
const D_GROUPES = 'sources/groupes-cliniques/';
export const GROUPES_CLINIQUES = [
  {
    id: 'ramsay_sante', libelle: 'Ramsay Santé (zone géographique France)', court: 'Ramsay Santé',
    champ: 'Chiffre d’affaires consolidé (normes IFRS) de la zone géographique France du groupe Ramsay Santé, exercice du 1er juillet au 30 juin (rattaché à l’année de sa clôture), toutes activités françaises. D’après la note 5.1 du document de 2025, le chiffre d’affaires du groupe se compose des soins facturés (92,0 %), des recettes hôtelières (3,7 %) et des redevances versées par les praticiens (4,3 %), qui rétribuent notamment le recouvrement de leurs honoraires : ces honoraires n’en font pas partie. Champ différent de celui des soins hospitaliers privés de la CSBM.',
    mesures: [
      { annee: 2021, valeur: 2.8425, texte: '2 842.5', source: 'ramsay_urd_2021', fichier: 'ramsay-urd-2021-extrait.txt', page: 73, colonne: 'du 1er juillet 2020 au 30 juin 2021' },
      { annee: 2022, valeur: 2.9794, texte: '2 979,4', source: 'ramsay_urd_2023', fichier: 'ramsay-urd-2023-extrait.txt', page: 72, colonne: 'du 1er juillet 2021 au 30 juin 2022', note: 'Colonne de comparaison du document d’enregistrement universel 2023.' },
      { annee: 2023, valeur: 3.1827, texte: '3 182,7', source: 'ramsay_urd_2023', fichier: 'ramsay-urd-2023-extrait.txt', page: 72, colonne: 'du 1er juillet 2022 au 30 juin 2023' },
      { annee: 2024, valeur: 3.4077, texte: '3 407,7', source: 'ramsay_urd_2024', fichier: 'ramsay-urd-2024-extrait.txt', page: 72, colonne: 'du 1er juillet 2023 au 30 juin 2024' },
      { annee: 2025, valeur: 3.6076, texte: '3 607,6', source: 'ramsay_urd_2025', fichier: 'ramsay-urd-2025-esef-extrait.txt', page: null, colonne: 'du 1er juillet 2024 au 30 juin 2025' },
    ],
    detail: m => `${m.page ? 'note 4.2' : 'note 5.1 « Chiffre d’affaires »'} « Informations relatives aux zones géographiques » (tableau « Chiffre d’Affaires (en millions d’euros) »), ligne « France », colonne « ${m.colonne} »`,
  },
  {
    id: 'elsan', libelle: 'Elsan', court: 'Elsan',
    champ: 'Chiffre d’affaires du groupe Elsan, arrondi à 0,1 Md€, tel que l’indiquent ses déclarations de performance extra-financière (2021 à 2023) et ses rapports de durabilité (2024 et 2025). Périmètre de ces documents : activités en France et à Monaco de 2021 à 2023 (la déclaration 2021 mentionne aussi deux hôpitaux au Maroc, sans dire s’ils entrent dans le chiffre d’affaires) ; établissements « exclusivement en France » en 2024 et 2025. Chiffre clé de présentation, non tiré des comptes consolidés. Champ différent de celui des soins hospitaliers privés de la CSBM.',
    mesures: [
      { annee: 2021, valeur: 2.6, texte: '2,6 milliards d’euros', source: 'elsan_dpef_2021', fichier: 'elsan-dpef-2021-extrait.txt', page: 5 },
      { annee: 2022, valeur: 2.9, texte: '2,9 Mds € de CA', source: 'elsan_dpef_2022', fichier: 'elsan-dpef-2022-extrait.txt', page: 6 },
      { annee: 2023, valeur: 3.1, texte: '3,1 Mds €', source: 'elsan_dpef_2023', fichier: 'elsan-dpef-2023-extrait.txt', page: 7 },
      { annee: 2024, valeur: 3.2, texte: '3,2 Mds €', source: 'elsan_rd_2024', fichier: 'elsan-rd-2024-extrait.txt', page: 6 },
      { annee: 2025, valeur: 3.3, texte: '3,3', source: 'elsan_rd_2025', fichier: 'elsan-rd-2025-extrait.txt', page: 6 },
    ],
    detail: () => 'chiffres clés, chiffre d’affaires',
  },
  {
    id: 'vivalto_sante', libelle: 'Vivalto Santé (France)', court: 'Vivalto Santé',
    champ: 'Chiffre d’affaires des 53 sites français du groupe Vivalto Santé, arrondi à 0,1 Md€, tel que l’indiquent ses déclarations de performance extra-financière 2023 et 2024 (hors activités en Espagne, au Portugal, en Suisse et en Europe centrale). Chiffre clé de présentation, non tiré des comptes consolidés. Champ différent de celui des soins hospitaliers privés de la CSBM.',
    mesures: [
      { annee: 2023, valeur: 1.3, texte: '1,3Md € de chiffre d’affaires', source: 'vivalto_dpef_2023', fichier: 'vivalto-dpef-2023-extrait.txt', page: 6 },
      { annee: 2024, valeur: 1.5, texte: '1,5Md € de chiffre d’affaires', source: 'vivalto_dpef_2024', fichier: 'vivalto-dpef-2024-extrait.txt', page: 6 },
    ],
    detail: () => 'présentation du groupe, colonne « France », ligne « chiffre d’affaires »',
  },
  {
    id: 'almaviva_sante', libelle: 'Almaviva Santé (groupe, Canada compris)', court: 'Almaviva Santé', millions: true, cle: 'chiffre_affaires_groupe',
    champ: 'Chiffre d’affaires du groupe Almaviva Santé, en millions d’euros, tel que l’indiquent ses déclarations de performance extra-financière : en 2023, 40 établissements en Île-de-France, en région Sud, en Corse et au Canada ; en 2024, périmètre de la déclaration (établissements acquis avant le 1er janvier 2024, hors Canada, Guadeloupe, Lyon et Gap) augmenté des établissements du Canada et de Gap. Le Canada est compris, sans que sa part soit publiée. Chiffre clé de présentation, non tiré des comptes consolidés. Champ différent de celui des soins hospitaliers privés de la CSBM.',
    mesures: [
      { annee: 2023, valeur: 0.558, texte: '558 millions € de chiffre d’affaires', source: 'almaviva_dpef_2023', fichier: 'almaviva-dpef-2023-extrait.txt', page: 7 },
      { annee: 2024, valeur: 0.603, texte: '603 millions €', source: 'almaviva_dpef_2024', fichier: 'almaviva-dpef-2024-extrait.txt', page: 10 },
    ],
    detail: m => m.annee === 2023 ? 'modèle d’affaires, liste des chiffres clés, ligne « 558 millions € de chiffre d’affaires »' : 'modèle d’affaires, chiffre clé « 603 millions € — Chiffre d’affaires* », note « * Périmètre DPEF et inclusion des établissements situés au Canada et à Gap » ; périmètre de la déclaration : p. 8 du PDF',
  },
];
export const fichierGroupe = m => D_GROUPES + m.fichier;
export const TITRES_GROUPES = {
  ramsay_urd_2021: 'Ramsay Santé, Document d’enregistrement universel 2021 (rapport financier annuel au 30 juin 2021, déposé auprès de l’AMF le 29 octobre 2021)',
  ramsay_urd_2023: 'Ramsay Santé, Document d’enregistrement universel 2023 (rapport financier annuel au 30 juin 2023)',
  ramsay_urd_2024: 'Ramsay Santé, Document d’enregistrement universel 2024 (rapport financier annuel au 30 juin 2024)',
  ramsay_urd_2025: 'Ramsay Santé, Document d’enregistrement universel 2025, version ESEF déposée auprès de l’AMF le 29 octobre 2025 (exercice clos le 30 juin 2025)',
  elsan_dpef_2021: 'Elsan, Déclaration de performance extra-financière 2021',
  elsan_dpef_2022: 'Elsan, Déclaration de performance extra-financière 2022',
  elsan_dpef_2023: 'Elsan, Déclaration de performance extra-financière 2023',
  elsan_rd_2024: 'Elsan, Rapport de durabilité 2024',
  elsan_rd_2025: 'Elsan, Rapport de durabilité 2025',
  vivalto_dpef_2023: 'Vivalto Santé, Déclaration de performance extra-financière 2023',
  vivalto_dpef_2024: 'Vivalto Santé, Déclaration de performance extra-financière 2024',
  almaviva_dpef_2023: 'Almaviva Santé, Déclaration de performance extra-financière 2023',
  almaviva_dpef_2024: 'Almaviva Santé, Déclaration de performance extra-financière 2024',
};

// Composition des centres hospitaliers régionaux (annexe 2 de l'édition 2026,
// page 1 du PDF) : citation contrôlée dans l'extrait conservé (tests).
export const COMPOSITION_CHR = {
  valeurs: { ensemble: 32, dont: 31 }, unite: 'établissements', annee: 2024, statut: 'officiel', date_controle: DATE_FICHES,
  libelle_ensemble: 'centres hospitaliers régionaux (CHR)', libelle_dont: 'centres hospitaliers universitaires (CHU)',
  citation: '31 des 32 CHR sont des CHU', source: 'drees_es2026_a02', page: 1,
  reference_courte: 'Les établissements de santé, édition 2026, annexe 2',
  reference: 'DREES, Les établissements de santé en 2024 (édition 2026), annexe 2 « Cadre juridique et institutionnel des établissements de santé », p. 1 du PDF.',
};

// Groupes de niveau 2 (consommation.json, detail_offreurs) qui s'appuient sur ces organismes.
// « nature » : membres « organismes » (zoom seulement) ou « categories »
// (affichées dans la vue détaillée quand l'offreur est seul dans sa famille,
// src/niveaux.js).
export function groupesFins() {
  const m = (id, libelle, court) => ({ id, libelle, ...(court ? { court } : {}), organisme: id });
  return {
    chu_chr: {
      offreur: 'chu_chr', nature: 'organismes', libelle: 'AP-HP et principaux CHU (DREES, comptes financiers)', regle: 'parts', denominateur: ['aphp', 'autres_chr'],
      membres: [
        { id: 'chu_aphp', libelle: 'AP-HP', court: 'AP-HP', organisme: 'aphp' },
        ...CHU_ISOLES.map(c => ({ id: c.membre, libelle: c.libelle_membre || c.libelle, court: c.court, organisme: c.id })),
      ],
      libelle_autres: 'Autres CHU et CHR', court_autres: 'Autres CHU et CHR',
      attendus: ['autres CHU isolés'], lacune: 'etablissements_chu_hors_aphp',
    },
    mg: {
      offreur: 'mg', nature: 'categories', libelle: 'selon le mode d’exercice (DREES)', regle: 'parts', meme_champ: true,
      membres: [m('mg_hors_mep', 'Médecins généralistes hors médecins à expertise particulière (MEP)', 'MG hors MEP'), m('mg_mep', 'Médecins généralistes à expertise particulière (MEP, exclusifs ou non)', 'MG à expertise particulière (MEP)')],
      lacune: 'mg_mep_avant_2024',
    },
    ms: {
      offreur: 'ms', nature: 'categories', libelle: 'par spécialité (DREES)', regle: 'parts', meme_champ: true,
      membres: [...SPECIALITES_2025.map(s => m(s.id, s.libelle, s.court)), m('imagerie', 'Imagerie médicale (actes et forfaits techniques)', 'Imagerie médicale')],
      lacune: 'ms_specialites_2021_2024',
    },
    cliniques: {
      offreur: 'cliniques', nature: 'organismes', libelle: 'principaux groupes (chiffre d’affaires publié)', regle: 'parts',
      membres: GROUPES_CLINIQUES.map(g => m(g.id, g.libelle, g.court)),
      attendus: ['autres groupes et cliniques indépendantes'], lacune: 'cliniques_groupes',
    },
  };
}

// Remplace, dans consommation.json, les groupes de niveau 2 qui portent des membres de ce lot.
export function appliquerDetails(consommation) {
  const g = groupesFins();
  consommation.detail_offreurs = consommation.detail_offreurs.map(x => g[x.offreur] || x);
}

export function construire(table = lireExtrait(), oc = lireOc()) {
  const csbm = (annee, poste, code) => table[annee][poste].montants[code];

  // --- base de répartition des régimes, par année -------------------------
  const base = {};
  for (const a of ANNEES) {
    const puma = Object.values(REGIMES).reduce((s, r) => s + r[a][0], 0);
    const spec = Object.values(REGIMES).reduce((s, r) => s + r[a][1], 0);
    const inval = Object.values(INVALIDITE).reduce((s, r) => s + r[a], 0);
    const rg = CNAM[a].charges - puma;
    base[a] = { puma, spec, inval, rg, total: CNAM[a].charges + spec + inval };
  }

  const organismes = [];
  // clé de financement des blocs (vue financière, version 0.40.0) : mesure « cle_financement »
  const refCle = a => `CCSS, rapport de ${EDITIONS[a].rapport}, colonne ${a} : fiche 4.3, ${EDITIONS[a].tabCnam.split(', colonne')[0]}, ligne « Prestations sociales nettes » (p. ${EDITIONS[a].pages.cnam} du PDF) ; fiche 4.16, tableau 1, lignes « Charges de gestion courante »${EQUILIBRAGE[a].canssm == null ? '' : ', « Dont CANSSM »'} et « Transferts d’équilibrage » par régime, et tableau 2, colonne « Spécifique » (p. ${EDITIONS[a].pages.regimes})${EQUILIBRAGE[a].canssm == null ? ` ; gestion de la CANSSM : rapport d’octobre 2024, fiche 4.16, tableau 1, ligne « Dont CANSSM », colonne ${CANSSM_REPORT[a]} (p. ${EDITIONS[CANSSM_REPORT[a]].pages.regimes} du PDF), reportée` : ''}.`;
  const METHODE_CLE = 'Part des prestations de la branche maladie que le régime finance lui-même (vue financière). Autres régimes : charges spécifiques (fiche 4.16, tableau 2) moins leurs charges de gestion (CANSSM pour les mines ; pour les autres régimes, charges de gestion hors CANSSM réparties au prorata de leurs charges spécifiques, faute de détail publié), multipliées par (1 − dotation d’équilibrage reçue du régime général ÷ charges spécifiques), la dotation étant supposée couvrir prestations et gestion au prorata. Régime général : prestations sociales nettes du compte « CNAM-Maladie », qui portent les prestations de droit commun de tous les régimes intégrés financièrement (fiche 4.3), plus la part des dotations d’équilibrage qui couvre des prestations des autres régimes. Frais de gestion exclus partout.';
  const recCle = (a, valeurs, ij = null) => enr({
    objet: 'cle_financement', valeurs, unite: 'Md€', annee: a, statut: EQUILIBRAGE[a].canssm == null || ij ? 'estime' : 'calcule', source: EDITIONS[a].source,
    reference: refCle(a) + (ij ? ` Indemnités journalières des exploitants (IJ Amexa) : MSA, bilan démographique et financier ${ij.bilan} du régime des non-salariés agricoles, feuille « NSA1 », tableau 4, ligne « IJ AMEXA » ; hors intégration financière : CCSS, rapport d’octobre 2026, fiche 4.1 (p. 158 du PDF).` : ''),
    date_controle: DATE,
    methode: METHODE_CLE + (EQUILIBRAGE[a].canssm == null ? ` En ${a}, la gestion de la CANSSM n’est pas publiée : valeur de ${CANSSM_REPORT[a]} reportée (le rapport de septembre 2023 la décrit stable de 2020 à 2022), d’où une estimation.` : '')
      + (ij ? ' Exploitants agricoles : les indemnités journalières maladie (IJ Amexa, publiées par la MSA), hors CSBM et hors de l’intégration financière au régime général, sont retirées des prestations spécifiques, et la dotation d’équilibrage est rapportée aux charges spécifiques hors IJ. Que les charges spécifiques publiées par la Commission des comptes comprennent ces IJ est déduit de sa fiche 4.1 (branche maladie « AMEXA ») : estimation. Le reste des prestations spécifiques garde la structure commune supposée.' : ''),
  });
  const CLES = Object.fromEntries(ANNEES.map(a => [a, cleFinancement(a)]));
  const mdc = x => r6(x / 1000);
  const champRegime = 'Charges nettes de la branche maladie du régime, en millions d’euros convertis en Md€ : charges de droit commun (« PUMa »), déjà comprises dans les charges nettes de l’Assurance Maladie, et prestations spécifiques du régime ; hors dotations d’équilibrage. Champ de la Commission des comptes de la sécurité sociale, distinct de la part « Sécurité sociale » de la CSBM.';

  const refBase = a => `CCSS, rapport de ${EDITIONS[a].rapport}, colonne ${a} : fiche 4.3, tableau 2, ligne « Charges nettes » (p. ${EDITIONS[a].pages.cnam} du PDF) ; fiche 4.16, tableau 2 (p. ${EDITIONS[a].pages.regimes}) ; fiche 4.16, encadré 1 (p. ${EDITIONS[a].pages.invalidite}).`;
  const recPart = (a, valeur, formule) => enr({
    valeur: r6(valeur), unite: 'part', annee: a, statut: 'calcule', source: EDITIONS[a].source,
    reference: refBase(a), date_controle: DATE, methode: formule,
  });

  // Régime général
  organismes.push({
    id: 'regime_general', libelle: 'Régime général (hors régimes distincts listés) et assurés rattachés à l’Assurance Maladie', court: 'Régime général', type: 'regime',
    // vue financière (version 0.40.0) : le bloc du diagramme « Régime général et régimes intégrés »
    // porte aussi le droit commun des régimes intégrés financièrement (mesure « cle_financement »)
    noeuds: ['secu'], noeud_detail: 'amo', caisse: 'cnam',
    champ: 'Reste des charges nettes du compte « CNAM-Maladie » (champ élargi de la PUMa) après déduction des charges « PUMa » des autres régimes de la fiche 4.16 : régime général, sections locales mutualistes, et assurés d’autres régimes rattachés à l’Assurance Maladie pour le risque maladie (fonctionnaires, Banque de France, etc.). Comprend aussi les transferts aux fonds de l’ONDAM et les charges de gestion de l’Assurance Maladie, que la source ne ventile pas par régime. Dérivé par soustraction : à lire comme un ordre de grandeur.',
    note: 'Lecture du champ de la PUMa (le compte « CNAM-Maladie » retrace les charges de droit commun des autres régimes, équilibrés par dotation ; les charges « PUMa » de la fiche 4.16 en sont donc une part, déjà comprise dans les charges de l’Assurance Maladie). Le montant obtenu par soustraction contient, en plus des prestations du régime général, les transferts aux fonds de l’ONDAM, les charges de gestion de l’Assurance Maladie et les prestations des assurés rattachés à l’Assurance Maladie dont le régime n’est pas listé. Ce montant est la lecture par caisse gestionnaire ; dans le diagramme, le bloc « Régime général et régimes intégrés » suit la lecture financière : le régime général finance aussi les prestations de droit commun des régimes intégrés financièrement depuis la LFSS pour 2016 (mesure « Clé de financement »).',
    mesures: ANNEES.map(a => enr({
      valeurs: { charges_cnam: md(CNAM[a].charges), puma_autres_regimes: md(base[a].puma), total: md(base[a].rg) },
      unite: 'Md€', annee: a, statut: 'calcule', source: EDITIONS[a].source,
      reference: `CCSS, rapport de ${EDITIONS[a].rapport}, colonne ${a} : fiche 4.3, tableau 2, ligne « Charges nettes » (p. ${EDITIONS[a].pages.cnam} du PDF) ; fiche 4.16, tableau 2, colonne « PUMA », somme des lignes des régimes (p. ${EDITIONS[a].pages.regimes}).`,
      date_controle: DATE,
      methode: 'Charges nettes du compte « CNAM-Maladie » (champ élargi de la PUMa) moins la somme des charges « PUMa » des autres régimes (fiche 4.16, tableau 2). La différence regroupe le régime général stricto sensu et les assurés rattachés à l’Assurance Maladie pour la maladie ; les transferts aux fonds de l’ONDAM et les charges de gestion de l’Assurance Maladie y figurent, faute de ventilation publiée.',
    })).concat(ANNEES.map(a => recCle(a, { prestations_cnam: md(CNAM[a].prestations), dotations_prestations: mdc(CLES[a].regime_general.dotations_prestations), cle: mdc(CLES[a].regime_general.cle) }))),
    parts: ANNEES.map(a => recPart(a, base[a].rg / base[a].total, 'Charges du régime ÷ base de répartition de l’année (charges nettes du compte « CNAM-Maladie » + charges spécifiques des autres régimes + invalidité spécifique classée en branche maladie) ; les parts de tous les régimes totalisent 100 %.')),
  });

  // Autres régimes
  for (const [id, r] of Object.entries(REGIMES)) {
    organismes.push({
      id, libelle: r.libelle, court: r.court, type: 'regime', noeuds: ['secu'], noeud_detail: 'amo', ...(r.caisse ? { caisse: r.caisse } : {}),
      champ: champRegime + (r.libelle.startsWith('Assemblée') || r.libelle === 'Sénat' ? ' Toutes les charges du régime sont classées « spécifiques » par la Commission des comptes : régime propre de l’assemblée, absent des régimes intégrés financièrement à l’Assurance Maladie (rapport d’octobre 2026, fiche 5.3, tableau 1).' : ''),
      note: 'Lecture par caisse gestionnaire (charges « PUMa » et spécifiques servies par le régime). Dans le diagramme, le bloc du régime suit la lecture financière : les charges de droit commun des régimes intégrés financièrement sont financées par le régime général depuis la LFSS pour 2016 ; le régime ne garde que la part de ses prestations spécifiques qu’il finance lui-même, hors gestion (mesure « Clé de financement »).',
      mesures: ANNEES.map(a => enr({
        valeurs: { puma: md(r[a][0]), specifique: md(r[a][1]), total: md(r[a][2]) },
        unite: 'Md€', annee: a, statut: 'officiel', source: EDITIONS[a].source,
        reference: ref(a, 'regimes', `ligne « ${r.ligne} », colonnes « PUMA », « Spécifique » et « Total »`),
        date_controle: DATE,
      })).concat(ANNEES.map(a => { const c = CLES[a][id]; return recCle(a, { specifique: md(c.specifique), gestion: mdc(c.gestion), ...(c.ij ? { ij_hors_csbm: mdc(c.ij) } : {}), dotation: md(c.dotation), cle: mdc(c.cle) }, c.ij ? IJ_HORS_INTEGRATION[id][a] : null); }))
        .concat(IJ_HORS_INTEGRATION[id] ? ANNEES.map(a => { const x = IJ_HORS_INTEGRATION[id][a]; return enr({
          objet: 'ij_hors_integration', valeur: mdc(x.v), unite: 'Md€', annee: a, statut: 'officiel', source: x.source,
          reference: `MSA, bilan démographique et financier ${x.bilan} du régime des non-salariés agricoles, classeur, feuille « NSA1 », tableau 4 « Charges », ligne « IJ AMEXA », colonne ${a}. Extrait conservé dans sources/msa/.`,
          date_controle: DATE_MSA,
          note: 'Indemnités journalières maladie des exploitants agricoles : hors CSBM, et hors de l’intégration financière de la branche maladie au régime général (CCSS, octobre 2026, fiche 4.1). Retirées des prestations spécifiques dans la clé de financement du bloc.',
        }); }) : []),
      parts: ANNEES.map(a => recPart(a, (r[a][0] + r[a][1]) / base[a].total, 'Charges du régime (PUMa + spécifique, somme des deux colonnes publiées) ÷ base de répartition de l’année ; les parts de tous les régimes totalisent 100 %.')),
    });
  }

  // Invalidité spécifique
  for (const [id, r] of Object.entries(INVALIDITE)) {
    organismes.push({
      id, libelle: r.libelle, court: r.court, type: 'regime', noeuds: ['secu'], noeud_detail: 'amo',
      champ: 'Pensions d’invalidité servies avant l’âge légal de départ en retraite par un régime vieillesse spécial, classées par analogie avec le régime général dans une branche maladie « fictive » : charges nettes. Ne comprend pas les soins, remboursés par l’Assurance Maladie.',
      mesures: ANNEES.map(a => enr({
        valeurs: { total: md(r[a]) }, unite: 'Md€', annee: a, statut: 'officiel', source: EDITIONS[a].source,
        reference: refInval(a, r.ligne), date_controle: DATE,
      })),
      parts: ANNEES.map(a => recPart(a, r[a] / base[a].total, 'Charges d’invalidité spécifique du régime ÷ base de répartition de l’année ; les parts de tous les régimes totalisent 100 %.')),
    });
  }

  // --- caisses et opérateurs ---------------------------------------------
  const caisses = [];
  caisses.push({
    id: 'cnam', libelle: 'Caisse nationale de l’assurance maladie et réseau des CPAM', court: 'Caisse nationale / CPAM', type: 'caisse', noeuds: ['secu'], noeud_detail: 'amo',
    champ: 'Compte « CNAM-Maladie » présenté sur le champ élargi de la protection universelle maladie (PUMa) : prestations de droit commun de tous les régimes qui lui sont intégrés financièrement, transferts aux fonds de l’ONDAM, charges de gestion courante. Ce montant recouvre celui du régime général et une partie de celui des autres régimes : ne pas l’additionner avec eux.',
    mesures: ANNEES.map(a => enr({
      valeurs: { charges_nettes: md(CNAM[a].charges), prestations_sociales_nettes: md(CNAM[a].prestations), charges_gestion_courante: md(CNAM[a].gestion) },
      unite: 'Md€', annee: a, statut: 'officiel', source: EDITIONS[a].source,
      reference: ref(a, 'cnam', 'lignes « Charges nettes », « Prestations sociales nettes » et « Charges de gestion courante »'), date_controle: DATE,
    })),
  });
  caisses.push({
    id: 'ccmsa', libelle: 'Caisse centrale de la mutualité sociale agricole (réseau des caisses de MSA)', court: 'CCMSA', type: 'caisse', noeuds: ['secu'], noeud_detail: 'amo',
    champ: 'Somme des charges nettes de la branche maladie des deux régimes agricoles (exploitants et salariés), champ des régimes de la fiche 4.16 (PUMa et spécifique). Compris dans la somme des régimes : ne pas l’additionner avec eux.',
    regimes: ['msa_exploitants', 'msa_salaries'],
    mesures: ANNEES.map(a => enr({
      valeurs: { total: md(REGIMES.msa_exploitants[a][0] + REGIMES.msa_exploitants[a][1] + REGIMES.msa_salaries[a][0] + REGIMES.msa_salaries[a][1]) },
      unite: 'Md€', annee: a, statut: 'calcule', source: EDITIONS[a].source,
      reference: ref(a, 'regimes', 'lignes « Régime des exploitants agricoles » et « Régime des salariés agricoles »'), date_controle: DATE,
      methode: 'Somme, pour les deux régimes agricoles, des colonnes « PUMA » et « Spécifique ».',
    })),
    parts: ANNEES.map(a => recPart(a, (REGIMES.msa_exploitants[a][0] + REGIMES.msa_exploitants[a][1] + REGIMES.msa_salaries[a][0] + REGIMES.msa_salaries[a][1]) / base[a].total, 'Somme des parts des deux régimes agricoles.')),
  });
  caisses.push({
    id: 'cnsa', libelle: 'Caisse nationale de solidarité pour l’autonomie (branche autonomie)', court: 'CNSA', type: 'caisse', noeuds: ['secu'], noeud_detail: 'amo', perimetre: 'dcsi',
    champ: 'Dépenses de la branche autonomie du régime général (CNSA), créée en 2021 ; les dépenses de soins du médico-social figurent dans l’ONDAM, via la contribution de l’assurance maladie, et dans la dépense courante de santé au sens international (soins de longue durée), pas dans la CSBM. Branche distincte de la branche maladie : hors de la base de répartition des régimes.',
    mesures: ANNEES.map(a => enr({
      valeurs: { depenses_branche_autonomie: md(AUTONOMIE[a].v) }, unite: 'Md€', annee: a, statut: 'officiel', source: AUTONOMIE[a].source,
      reference: `CCSS, rapport de ${AUTONOMIE[a].rapport}, « Synthèse », tableau 16 « Charges nettes, produits nets et soldes des régimes de base, par branche », rubrique « Autonomie », ligne « Dépenses », colonne ${a}, p. ${AUTONOMIE[a].page} du PDF.`,
      date_controle: DATE,
    })),
  });
  caisses.push({
    id: 'etat_ame', libelle: 'État (aide médicale de l’État)', court: 'État (AME)', type: 'caisse', noeuds: ['secu'], noeud_detail: 'etat',
    champ: 'Dépenses exécutées du programme 183 « Protection maladie » du budget de l’État au titre de l’aide médicale de l’État : AME de droit commun, soins urgents et « autres AME » (« Total AME » de la Cour des comptes, hors FIVA, qui n’entre que dans le total du programme). Ce sont des crédits exécutés, qui peuvent différer de la dépense effective facturée par l’assurance maladie (en 2023, 1,096 Md€ facturés pour l’AME de droit commun contre 1,076 Md€ exécutés ; en 2025, la note signale des dépenses effectives supérieures aux crédits). Le financeur « administrations publiques centrales et locales » des comptes de la santé (f120) couvre un champ plus large que l’AME.',
    mesures: [enr({
      par_annee: Object.fromEntries(ANNEES.map(a => [a, { droit_commun: r6(AME[a].droit_commun / 1000), soins_urgents: r6(AME[a].soins_urgents / 1000), total_ame: r6(AME[a].total / 1000) }])),
      unite: 'Md€', annee: null, statut: 'officiel', source: 'ccomptes_neb_2025_sante',
      reference: 'Cour des comptes, mission « Santé », note d’analyse de l’exécution budgétaire 2025, tableau n° 11 « Évolution des dépenses d’intervention du programme 183 », colonne « Exécuté » de chaque année, lignes « Dont AME de droit commun », « Dont soins urgents » et « Total AME », p. 37 du PDF.',
      date_controle: DATE,
      note: 'Millésimes 2021 à 2025 issus d’un même tableau. Le « Total AME » est la somme des dépenses de guichet (droit commun et soins urgents) et des « autres AME » (1,4 M€ en 2021) ; le FIVA n’y entre pas : il ne figure que dans la ligne « Total » du programme. Repris tel que publié.',
      verifications: [verif('drees_cns', 'Crédits exécutés rapprochés du financement de la CSBM par les administrations publiques centrales et locales (f120) : écart de champ affiché, non rapproché.')],
    })],
    ecart_champ: enr({
      par_annee: Object.fromEntries(ANNEES.map(a => [a, { total_source: r6(AME[a].total / 1000), montant_noeud: r6(csbm(a, 'p00000', 'f120')), ecart: r6(AME[a].total / 1000 - csbm(a, 'p00000', 'f120')) }])),
      unite: 'Md€', annee: null, statut: 'calcule', source: 'ccomptes_neb_2025_sante',
      reference: 'Cour des comptes, note d’exécution budgétaire 2025 de la mission « Santé », tableau n° 11, p. 37 du PDF. Nœud : ' + REF_DREES('p00000', 'f120'),
      date_controle: DATE,
      methode: 'Total AME exécuté (programme 183) moins financement de la CSBM par les administrations publiques centrales et locales (DREES, f120). Champs différents : crédits exécutés, qui peuvent différer de la dépense facturée, et la CSBM de l’État comprend d’autres dépenses que l’AME (hôpitaux militaires, soins des invalides de guerre ; masques payés par les collectivités en 2021) ; l’écart n’est pas rapproché.',
    }),
  });
  caisses.push({
    id: 'cnam_atmp', libelle: 'Branche accidents du travail et maladies professionnelles du régime général (compte « CNAM AT-MP »)', court: 'Branche AT-MP', type: 'caisse', noeuds: ['secu'], noeud_detail: 'amo',
    champ: 'Soins pris en charge par la branche AT-MP du régime général : prestations en nature servies en ville et prestations exécutées en établissements (compte « CNAM AT-MP »). Hors indemnités journalières et rentes, hors AT-MP des régimes agricoles et des autres régimes. Les comptes de la santé comptent ces soins dans le financement « Sécurité sociale » de la CSBM, sans les distinguer.',
    mesures: ANNEES.map(a => enr({
      valeurs: { prestations_nature_ville: md(ATMP_RG[a].ville), prestations_etablissements: md(ATMP_RG[a].etablissements), soins: md(ATMP_RG[a].ville + ATMP_RG[a].etablissements) },
      unite: 'Md€', annee: a, statut: 'calcule', source: EDITIONS[a].source,
      reference: `CCSS, rapport de ${EDITIONS[a].rapport}, fiche 4.4, tableau 1 « Évolution des charges et des produits nets de la CNAM AT-MP », colonne ${a}, lignes « Prestations en nature » et « Prestations exécutées en établissements », p. ${ATMP_RG[a].page} du PDF. Extrait conservé dans sources/ccss-atmp/${ATMP_RG[a].fichier}.`,
      date_controle: DATE,
      methode: 'Soins = prestations en nature servies en ville + prestations exécutées en établissements (somme des deux lignes publiées).',
    })),
  });
  organismes.push(...caisses);

  // --- familles d'organismes complémentaires ------------------------------
  const famillesAmc = FAMILLES_AMC.map(f => ({
    id: f.id, libelle: f.libelle, court: f.court, type: 'famille_complementaires', noeuds: ['amc'],
    champ: 'Dépenses de la CSBM financées par la famille d’organismes complémentaires (prestations versées), au sens des comptes de la santé de la DREES. Hors frais de gestion, hors cotisations, hors prestations de prévoyance non liées à la CSBM.',
    mesures: [
      enr({
        par_annee: Object.fromEntries(ANNEES.map(a => [a, { csbm: csbm(a, 'p00000', f.code) }])),
        unite: 'Md€', annee: null, statut: 'officiel', source: 'drees_cns', reference: REF_DREES('p00000 « Consommation de soins et de biens médicaux (CSBM) »', f.code), date_controle: DATE,
      }),
      enr({
        par_annee: Object.fromEntries(ANNEES.map(a => [a, Object.fromEntries(POSTES_AMC.map(([p, cle]) => [cle, csbm(a, p, f.code)]))])),
        unite: 'Md€', annee: null, statut: 'officiel', source: 'drees_cns',
        reference: REF_DREES(POSTES_AMC.map(([p]) => p).join(', ') + ' (grands postes de la CSBM)', f.code), date_controle: DATE,
      }),
    ],
    parts: [enr({
      par_annee: Object.fromEntries(ANNEES.map(a => [a, { part: r6(csbm(a, 'p00000', f.code) / csbm(a, 'p00000', 'f200')) }])),
      unite: 'part', annee: null, statut: 'calcule', source: 'drees_cns',
      reference: REF_DREES('p00000', `${f.code} et f200`), date_controle: DATE,
      methode: 'Prestations de la famille ÷ prestations de l’ensemble des organismes complémentaires (f200), sur la CSBM. Les trois familles totalisent 100 %.',
    })],
    postes: LIBELLES_POSTES,
    comptes_oc: [
      enr({
        par_annee: Object.fromEntries(ANNEES_OC.map(a => [a, Object.fromEntries(Object.entries(POSTES_OC).map(([cle, code]) => [cle, md(oc[a][NOMS_OC[f.id]].Ensemble[code])]))])),
        unite: 'Md€', annee: null, statut: 'officiel', source: 'drees_oc_comptes', reference: refOc(NOMS_OC[f.id], 'Ensemble', Object.values(POSTES_OC)), date_controle: DATE,
        note: 'Comptes des organismes qui couvrent le risque santé (cotisations collectées, prestations, frais, résultat technique). Non publié pour 2025.',
        verifications: [verif('drees_cns', `Prestations rapprochées du financement de la CSBM par la famille (${f.code}) : écart de champ affiché, non réparti.`)],
      }),
      enr({
        par_annee: Object.fromEntries(ANNEES_OC.map(a => [a, {
          prestations_individuel: md(oc[a][NOMS_OC[f.id]].Individuel['2.1']), prestations_collectif: md(oc[a][NOMS_OC[f.id]].Collectif['2.1']),
          cotisations_individuel: md(oc[a][NOMS_OC[f.id]].Individuel['1.1']), cotisations_collectif: md(oc[a][NOMS_OC[f.id]].Collectif['1.1']),
        }])),
        unite: 'Md€', annee: null, statut: 'officiel', source: 'drees_oc_comptes', reference: refOc(NOMS_OC[f.id], 'Individuel et Collectif', ['1.1', '2.1']), date_controle: DATE,
      }),
    ],
    ecart_champ: enr({
      par_annee: Object.fromEntries(ANNEES_OC.map(a => [a, {
        total_source: md(oc[a][NOMS_OC[f.id]].Ensemble['2.1']), montant_noeud: csbm(a, 'p00000', f.code),
        ecart: r6(md(oc[a][NOMS_OC[f.id]].Ensemble['2.1']) - csbm(a, 'p00000', f.code)),
      }])),
      unite: 'Md€', annee: null, statut: 'calcule', source: 'drees_oc_comptes',
      reference: refOc(NOMS_OC[f.id], 'Ensemble', ['2.1']) + ' Comparé à ' + REF_DREES('p00000', f.code, '2021 à 2024'), date_controle: DATE,
      methode: CHAMP_PRESTATIONS_OC,
    }),
  }));
  organismes.push(...famillesAmc);

  // --- principaux organismes complémentaires (SFCR) -----------------------
  for (const s of SFCR) {
    const fam = FAMILLES_AMC.find(f => f.id === s.famille);
    const annees = ANNEES.filter(a => s.valeurs[a]);
    organismes.push({
      id: s.id, libelle: s.libelle, court: s.court, type: 'organisme_complementaire', noeuds: ['amc'], detail_de: s.famille,
      champ: `Charge des sinistres de l’assurance des frais médicaux, brute, en assurance directe (rapport sur la solvabilité et la situation financière, état S.05.01, colonne C0010, ligne R0310) : entité juridique, hors acceptations et hors frais de gestion des sinistres, toutes zones. Champ différent de la CSBM (garanties santé hors CSBM, normes Solvabilité II) ; rapporté aux prestations de la famille « ${fam.libelle} » des comptes détaillés de la DREES pour obtenir une part de la famille.`,
      ...(s.note ? { note: s.note } : {}),
      mesures: annees.map(a => enr({
        valeurs: { sinistres_frais_medicaux: r6(s.valeurs[a][0] / 1e6) }, unite: 'Md€', annee: a, statut: s.valeurs[a][2] || 'officiel', source: s.source,
        reference: `Rapport SFCR de l’exercice ${a}, état S.05.01, colonne C0010, ligne R0310, p. ${s.valeurs[a][1]} du PDF. Extrait conservé dans sources/oc-organismes/${s.fichier}.`,
        date_controle: DATE_SFCR,
        ...(s.valeurs[a][2] === 'calcule' ? { methode: s.methode2021 } : {}),
      })),
      parts: annees.filter(a => ANNEES_OC.includes(a)).map(a => enr({
        valeur: r6(s.valeurs[a][0] / 1000 / oc[a][NOMS_OC[s.famille]].Ensemble['2.1']), unite: 'part', annee: a, statut: 'calcule', source: s.source,
        reference: `Rapport SFCR de l’exercice ${a} (R0310, p. ${s.valeurs[a][1]} du PDF) ; ${refOc(NOMS_OC[s.famille], 'Ensemble', ['2.1'])}`,
        date_controle: DATE_SFCR,
        methode: `Charge des sinistres frais médicaux en assurance directe (R0310) ÷ prestations de la famille « ${fam.libelle} » (poste 2.1 des comptes détaillés de la DREES, affaires directes). Les prestations de ${ANNEES_OC[ANNEES_OC.length - 1] + 1} ne sont pas publiées : la part de ${ANNEES_OC[ANNEES_OC.length - 1]} est reconduite.`,
      })),
    });
  }

  // --- catégories d'établissements ---------------------------------------
  const sommeAtih = a => CATEGORIES_ATIH.reduce((s, c) => s + ATIH[a].am[c.id], 0);
  const mAtih = a => ATIH[a].decimales === 1 ? mdd : md;
  const refAtih = (a, c) => `ATIH, note d’analyse des comptes financiers ${a} (« Situation financière des établissements de santé publics et privés à but non lucratif à fin ${a} »), ${ATIH[a].note}, ligne « ${c.ligne} », p. ${ATIH[a].page} du PDF.`;
  const categories = CATEGORIES_ATIH.map(c => ({
    id: c.id, libelle: c.libelle, court: c.court, type: 'categorie_etablissements', noeuds: c.noeuds,
    champ: 'Produits versés par l’assurance maladie (titre 1 des comptes financiers, y compris forfaits et dotations, donc au-delà des seuls soins de la CSBM : MIGAC, aide à la contractualisation, etc.), établissements répondants de la catégorie. Champ de l’ATIH, distinct de la dépense hospitalière publique de la CSBM.',
    mesures: [2020, 2021, 2022].map(a => enr({
      valeurs: { produits_assurance_maladie: mAtih(a)(ATIH[a].am[c.id]) }, unite: 'Md€', annee: a, statut: 'officiel', source: ATIH[a].source,
      reference: refAtih(a, c), date_controle: DATE,
      ...(a === 2020 ? { note: 'Couverture de la catégorie incomplète en 2020 pour les établissements privés à but non lucratif (voir « couverture ») : ne pas comparer aux années suivantes sans précaution.' } : {}),
    })),
    couverture: [2020, 2021, 2022].map(a => enr({
      valeur: ATIH[a].couverture[c.id], unite: 'part', annee: a, statut: 'officiel', source: ATIH[a].source,
      reference: refAtih(a, c).replace('ligne', 'colonne « Part dans les produits Assurance Maladie totaux », ligne'), date_controle: DATE,
    })),
    parts: [2021, 2022].map(a => enr({
      valeur: r6(ATIH[a].am[c.id] / sommeAtih(a)), unite: 'part', annee: a, statut: 'calcule', source: ATIH[a].source,
      reference: refAtih(a, c), date_controle: DATE,
      methode: 'Produits assurance maladie de la catégorie ÷ somme des produits assurance maladie des sept catégories (hôpitaux publics et établissements privés à but non lucratif). Les parts totalisent 100 % ; la somme des lignes détaillées diffère du total publié de moins de 0,01 %.',
    })),
  }));
  organismes.push(...categories);

  // AP-HP et autres CHR : poids dans les recettes de l'ensemble des hôpitaux publics (DREES), 2021 à 2024.
  // Pas de montant en Md€ : la source publie des poids, qui sont repris comme parts (statut officiel : valeurs publiées).
  const ANNEES_CHR = Object.keys(POIDS_CHR).map(Number);
  const poidsChr = (cle, quoi) => ANNEES_CHR.map(a => enr({
    valeur: r6(POIDS_CHR[a][cle] / 100), unite: 'part', annee: a, statut: 'officiel', source: POIDS_CHR[a].source,
    reference: refFiche(POIDS_CHR[a].source, `tableau 1 « Excédent ou déficit des hôpitaux publics », ligne « ${quoi} », colonne « Poids dans les recettes (%) »`, POIDS_CHR[a].page),
    date_controle: DATE_FICHES,
  }));
  organismes.push({
    id: 'aphp', libelle: 'AP-HP', court: 'AP-HP', type: 'etablissement', noeuds: ['chu_chr'], detail_de: 'chu',
    champ: CHAMP_CHR + ' L’AP-HP est une seule entité juridique. Les montants en Md€ sont les produits totaux de son compte financier (toutes activités confondues : budget principal et budgets annexes), d’un champ plus large que les produits d’assurance maladie ; le poids est celui publié par la DREES.',
    mesures: Object.entries(APHP_CF.produits).map(([a, v]) => enr({
      valeurs: { produits_totaux: r6(v / 1e9) }, unite: 'Md€', annee: Number(a), statut: 'officiel', source: APHP_CF.source,
      reference: `${APHP_CF.titre}, ligne « 5- TOTAL DES PRODUITS ( I+III+V) », colonne « Exercice : ${a} », p. ${APHP_CF.page} du PDF du compte financier (montant en euros converti en Md€). Extrait conservé dans ${APHP_CF.fichier}.`,
      date_controle: DATE_FICHES,
    })),
    parts: poidsChr('aphp', 'AP-HP'),
  });
  organismes.push({
    id: 'autres_chr', libelle: 'Autres CHU et CHR (31 centres hospitaliers régionaux hors AP-HP)', court: 'Autres CHU et CHR', type: 'categorie_etablissements', noeuds: ['chu_chr'], detail_de: 'chu',
    champ: CHAMP_CHR + ' Les 31 centres hospitaliers régionaux (CHR) hors AP-HP, non isolés dans la source. Contenu vérifié : la fiche 25 compte 1 établissement pour l’AP-HP et 31 pour les autres CHR, et l’annexe 2 de la même édition (page 1 du PDF) indique que « 31 des 32 CHR sont des CHU » ; les CHU, dont les Hospices civils de Lyon et l’AP-HM, sont donc tous dans cette catégorie, avec un CHR qui n’est pas un CHU. Aucune liste nominative des CHR n’a été consultée.',
    mesures: [], parts: poidsChr('autres', 'Autres CHR'),
    // composition des CHR (version 0.31.2) : reprise par la fiche de l'offreur « CHU et CHR »
    composition: COMPOSITION_CHR,
  });
  // CHU isolés : montant de leur source (compte financier ou plaquette), part = montant ÷ recettes totales des
  // hôpitaux publics publiées par la DREES (même édition que les poids de l'AP-HP et des autres CHR).
  const pctC = x => (100 * x).toFixed(1).replace('.', ',') + ' %';
  const mdC = x => x.toFixed(3).replace('.', ',');
  const entC = n => { const [e, d] = String(n).split('.'); return e.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (d ? ',' + d : ''); };
  const refRecettes = a => refFiche(RECETTES_EPS[a].source, `texte, « ${RECETTES_EPS[a].texte} »`, RECETTES_EPS[a].page);
  const controleAphp = Object.keys(APHP_CF.produits).map(Number).filter(a => RECETTES_EPS[a])
    .map(a => `${pctC(APHP_CF.produits[a] / 1e9 / RECETTES_EPS[a].md)} en ${a} contre ${String(POIDS_CHR[a].aphp).replace('.', ',')} % publiés`).join(', ');
  for (const c of CHU_ISOLES) {
    const refM = m => `${TITRES_CHU[m.source]}, ${c.plaquette ? `${c.rubrique}, montants ${m.textes.map(t => `« ${t} »`).join(', ')}${m.total ? `, total « ${m.total} »` : ''}` : `ligne « ${c.ligne || LIGNE_CF} », colonne « ${m.colonne} »`}, p. ${m.page} du PDF${m.rendu ? ' (valeur lue sur l’image de la page, texte non extractible)' : ''}. ${m.rendu ? 'Image de la page' : 'Extrait'} conservé${m.rendu ? 'e' : ''} dans ${D_CHU + m.fichier}.${m.section ? ` Intitulé de la section (« compte de résultat toutes activités confondues »), p. ${m.section.page} du PDF : extrait conservé dans ${D_CHU + m.section.fichier}.` : ''}`;
    const cle = c.plaquette ? 'recettes_chiffres_cles' : 'produits_totaux';
    organismes.push({
      id: c.id, libelle: c.libelle, court: c.court, type: 'etablissement', noeuds: ['chu_chr'], detail_de: 'autres_chr',
      champ: c.champ || `Total des produits du compte de résultat toutes activités confondues (budget principal et budgets annexes, sans neutralisation des opérations entre comptes de résultat) du compte financier de l’établissement${c.id === 'chu_dijon' ? ', tel que le reproduit son rapport financier' : ''}. Concept voisin des recettes des hôpitaux publics de la DREES (comptes de résultat, tous budgets), plus large que les produits d’assurance maladie et différent de la CSBM.`,
      mesures: c.mesures.map(m => enr({
        valeurs: { [cle]: r6(montantChu(c, m)) }, unite: 'Md€', annee: m.annee, statut: c.plaquette && !m.total ? 'calcule' : 'officiel', source: m.source, reference: refM(m), date_controle: DATE_FICHES,
        ...(c.plaquette ? { methode: m.total ? `Total des recettes imprimé par la plaquette (« ${m.total} »${/M€/.test(m.total) ? '' : ' millions €'}), égal à la somme de ses trois titres (${m.montants.map(entC).join(' + ')} M€), converti en Md€.` : `Somme des montants du ${c.rubrique} de la plaquette (${m.textes.join(' + ')} = ${entC(m.montants.reduce((x, y) => x + y, 0))} M€), convertie en Md€.` } : {}),
      })),
      parts: c.mesures.filter(m => RECETTES_EPS[m.annee]).map(m => {
        const v = montantChu(c, m), r = RECETTES_EPS[m.annee], pa = r6(v / r.md);
        return enr({
          valeur: pa, unite: 'part', annee: m.annee, statut: 'calcule', source: m.source, reference: `${refM(m)} Dénominateur : ${refRecettes(m.annee)}`, date_controle: DATE_FICHES,
          methode: `${c.plaquette ? 'Recettes de la plaquette' : 'Total des produits toutes activités'} (${mdC(v)} Md€) ÷ recettes totales des hôpitaux publics en ${m.annee} (${r.md.toFixed(1).replace('.', ',')} Md€, DREES, ${POIDS_CHR[m.annee].edition}) : ${pctC(pa)}. Même dénominateur que les poids de l’AP-HP et des autres CHR publiés par la DREES : la part du CHU dans l’offreur « CHU et CHR » est cette part rapportée à leur somme. Contrôle sur l’AP-HP, dont la DREES publie le poids : la même méthode donne ${controleAphp} ; le total des produits d’un compte financier dépasse un peu les recettes au sens de la DREES.${c.reserve ? ' ' + c.reserve : ''}`,
        });
      }),
    });
  }
  organismes.push({
    id: 'cliniques', libelle: 'Cliniques et autres privés aux tarifs privés', court: 'Cliniques, tarifs privés', type: 'categorie_etablissements', noeuds: ['cliniques'],
    champ: 'Soins hospitaliers privés de la CSBM (poste p12000), par financeur. Même champ que le bloc « Cliniques et autres privés aux tarifs privés » du diagramme ; les comptes financiers de l’ATIH ne couvrent pas les cliniques privées à but lucratif.',
    mesures: [enr({
      par_annee: Object.fromEntries(ANNEES.map(a => [a, { amo: csbm(a, 'p12000', 'f110'), etat: csbm(a, 'p12000', 'f120'), amc: csbm(a, 'p12000', 'f200'), menages: csbm(a, 'p12000', 'f300') }])),
      unite: 'Md€', annee: null, statut: 'officiel', source: 'drees_cns', reference: REF_DREES('p12000 « Soins hospitaliers privés »', 'f110, f120, f200, f300'), date_controle: DATE,
    })],
  });

  // --- niveau fin de l'offre de soins (0.10.0) ----------------------------
  const CODES_FIN = ['f110', 'f120', 'f200', 'f300'];

  const totalPostes = (a, postes) => r6(postes.reduce((s, p) => s + CODES_FIN.reduce((t, c) => t + (montantsPoste(table, a, p)[c] || 0), 0), 0));
  const msTotal = a => totalPostes(a, ['p21120_p21412', 'p22200']);
  const pct1 = x => (100 * x).toFixed(1).replace('.', ',') + ' %';

  // Médecins spécialistes : dix spécialités en 2025 (fiche 12, tableau 2), 2021 à 2024 (éditions 2024 et 2025
  // de la fiche, structure ramenée au total de l'édition 2026) et imagerie (CSBM, toutes années).
  const mdFr = x => x.toFixed(3).replace('.', ',');
  const refT1Court = a => `${FICHES.drees_cns2026_f12.titre}, tableau 1, ligne « Soins des médecins spécialistes (en millions d’euros) », colonne « ${a} », p. ${PAGES_F12.tableau1} du PDF.`;
  const entier = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  // Cliniques privées : principaux groupes, part de leur chiffre d'affaires France dans celui de l'ensemble des
  // cliniques privées à but lucratif (DREES), appliquée au poste p12000 de la CSBM (autre champ : estimé).
  const refCliniquesDrees = a => `${FICHES[CLINIQUES_DREES.source].titre}, tableau 1 « Compte de résultat des cliniques privées depuis 2019 », lignes « Recettes (en millions d’euros) » et « Chiffre d’affaires (en % des recettes) », colonne « ${a} », p. ${CLINIQUES_DREES.page} du PDF de la fiche. Extrait conservé dans ${FICHES[CLINIQUES_DREES.source].fichier}.`;
  for (const g of GROUPES_CLINIQUES) {
    const ref = m => `${TITRES_GROUPES[m.source]}, ${g.detail(m)}${m.page ? `, p. ${m.page} du PDF` : ' (document XHTML, sans pagination)'}. Extrait conservé dans ${fichierGroupe(m)}.`;
    organismes.push({
      id: g.id, libelle: g.libelle, court: g.court, type: 'groupe_etablissements', noeuds: ['cliniques'], champ: g.champ,
      mesures: g.mesures.map(m => enr({
        valeurs: { [g.cle || 'chiffre_affaires_france']: m.valeur }, unite: 'Md€', annee: m.annee, statut: 'officiel', source: m.source, reference: ref(m), date_controle: DATE_FICHES,
        ...(m.note ? { note: m.note } : {}),
      })),
      parts: g.mesures.filter(m => caCliniques(m.annee) !== null).map(m => {
        const ca = caCliniques(m.annee), p = m.valeur / (ca / 1000);
        return enr({
          valeur: r6(p), unite: 'part', annee: m.annee, statut: 'calcule', source: m.source, reference: `${ref(m)} Dénominateur : ${refCliniquesDrees(m.annee)}`, date_controle: DATE_FICHES,
          methode: `Chiffre d’affaires ${g.id === 'almaviva_sante' ? 'du groupe, Canada compris' : 'France du groupe'} (${String(m.valeur).replace('.', ',')} Md€${g.id === 'ramsay_sante' ? `, exercice ${m.colonne}` : ''}) ÷ chiffre d’affaires de l’ensemble des cliniques privées à but lucratif en ${m.annee} (recettes ${entier(CLINIQUES_DREES.recettes[iCli(m.annee)])} M€ × ${String(CLINIQUES_DREES.part_ca[iCli(m.annee)]).replace('.', ',')} % = ${entier(Math.round(ca))} M€, DREES) : ${pct1(p)}.${g.id === 'ramsay_sante' ? ' L’exercice du groupe est décalé de six mois par rapport à l’année civile de la DREES.' : g.id === 'almaviva_sante' ? ' Le montant du groupe comprend ses établissements du Canada (part non publiée) : la part est un majorant de celle de ses cliniques françaises.' : ' Montant du groupe arrondi à 0,1 Md€ dans sa source.'} Hypothèse : le poids du groupe dans le chiffre d’affaires des cliniques vaut pour les soins hospitaliers privés de la CSBM (qui comprennent les honoraires des praticiens libéraux en clinique, absents des deux chiffres d’affaires).`,
        });
      }),
    });
  }
  for (const s of SPECIALITES_2025) {
    const part = r6(s.total / 1000 / msTotal(2025));
    const ref = refFiche('drees_cns2026_f12', `tableau 2 « Décomposition par spécialité des montants des soins courants des médecins spécialistes en ville (hors médecins généralistes) en 2025 », colonne « Total », ligne « ${s.libelle} »`, PAGES_F12.tableau2);
    const mesures = [], parts = [];
    for (const [source, ed] of Object.entries(SPECIALITES_EDITIONS)) {
      const x = ed.specialites[s.id];
      if (!x) continue;
      for (const a of Object.keys(ed.col).map(Number)) {
        const v = valeurEdition(ed, x, a), tc = totalComparable(ed, a), t26 = SPECIALISTES_TOTAL[a];
        const refA = refFiche(source, `${ed.detail}, ${ed.colonnes(a)}, ligne « ${x.libelle} »`, ed.page);
        const horsChamp = ed.hors_champ.map(h => `${h.libelle.toLowerCase()} ${entier(valeurEdition(ed, h, a))}`).join(', ');
        const pa = r6(v / tc * (t26 / 1000) / msTotal(a));
        mesures.push(enr({
          valeurs: { soins_courants: md(v) }, unite: 'Md€', annee: a, statut: 'officiel', source, reference: refA, date_controle: DATE_FICHES,
          note: `Montant de l’${ed.edition} des comptes de la santé, nomenclature de cette édition (ligne « ${x.libelle} », contre « ${s.libelle} » dans l’édition 2026) : le champ de la ligne peut différer de celui de 2025.`,
        }));
        parts.push(enr({
          valeur: pa, unite: 'part', annee: a, statut: 'calcule', source, reference: `${refA} Total de l’édition 2026 : ${refT1Court(a)}`, date_controle: DATE_FICHES,
          methode: `Poids de la spécialité dans le total comparable de l’${ed.edition} (${entier(v)} ÷ ${entier(tc)} M€ ; total comparable = total du tableau, ${entier(valeurEdition(ed, ed.total, a))} M€, moins les lignes que l’édition 2026 ne compte pas parmi les soins des médecins spécialistes : ${horsChamp}), appliqué aux soins des médecins spécialistes de l’édition 2026 (${entier(t26)} M€), puis rapporté au montant de l’offreur « Médecins spécialistes (dont imagerie) » de la CSBM (${mdFr(msTotal(a))} Md€) : ${pct1(pa)}. Hypothèse : la structure par spécialité de l’${ed.edition} vaut pour le champ et les révisions de l’édition 2026 ; les nomenclatures diffèrent (voir la note du montant).`,
        }));
      }
    }
    mesures.push(enr({ valeurs: { soins_courants: md(s.total) }, unite: 'Md€', annee: 2025, statut: 'officiel', source: 'drees_cns2026_f12', reference: ref, date_controle: DATE_FICHES }));
    parts.push(enr({
      valeur: part, unite: 'part', annee: 2025, statut: 'calcule', source: 'drees_cns2026_f12', reference: ref, date_controle: DATE_FICHES,
      methode: `Soins de la spécialité (fiche 12, tableau 2) ÷ montant de l’offreur « Médecins spécialistes (dont imagerie) » de la CSBM (postes p21120_p21412 et p22200, tous financeurs, même édition ; ${mdFr(msTotal(2025))} Md€) : ${pct1(part)}. Même champ que l’offreur : la part appliquée à son montant redonne le montant de la source.`,
    }));
    organismes.push({
      id: s.id, libelle: s.libelle, court: s.court, type: 'specialite', noeuds: ['ms'], meme_champ: true, champ: CHAMP_MS_FICHE,
      mesures, parts,
    });
  }
  const refImagerie = a => REF_DREES('p22200 « Imagerie »', 'f110, f120, f200, f300', String(a));
  organismes.push({
    id: 'imagerie', libelle: 'Imagerie médicale (actes et forfaits techniques)', court: 'Imagerie médicale', type: 'specialite', noeuds: ['ms'], meme_champ: true,
    champ: 'Soins d’imagerie médicale de la CSBM (poste p22200 : actes et forfaits techniques), tous financeurs, comptes de la santé de la DREES. Même champ que l’offreur « Médecins spécialistes (dont imagerie) » du diagramme.',
    mesures: ANNEES.map(a => enr({ valeurs: { soins_courants: totalPostes(a, ['p22200']) }, unite: 'Md€', annee: a, statut: 'officiel', source: 'drees_cns', reference: refImagerie(a), date_controle: DATE })),
    parts: ANNEES.map(a => enr({
      valeur: r6(totalPostes(a, ['p22200']) / msTotal(a)), unite: 'part', annee: a, statut: 'calcule', source: 'drees_cns', reference: REF_DREES('p22200 « Imagerie » et p21120_p21412', 'f110, f120, f200, f300', String(a)), date_controle: DATE,
      methode: 'Imagerie (p22200) ÷ montant de l’offreur « Médecins spécialistes (dont imagerie) » (p21120_p21412 + p22200), même source et même champ.',
    })),
  });

  // Médecins généralistes : hors MEP / MEP en 2024 (édition 2025) et 2025 (édition 2026).
  const typesMg = [
    { id: 'mg_hors_mep', cle: 'hors_mep', libelle: 'Médecins généralistes hors médecins à expertise particulière (MEP)', court: 'MG hors MEP', quoi: 'Médecine générale' },
    { id: 'mg_mep', cle: 'mep', libelle: 'Médecins généralistes à expertise particulière (MEP, exclusifs ou non)', court: 'MG à expertise particulière (MEP)', quoi: 'Médecins à expertise particulière' },
  ];
  const totalAmeliMg = a => honorairesAmeli('hors_mep', a) + honorairesAmeli('mep', a);
  const refAmeli = (a, libelles) => `Assurance Maladie, jeu de données « Professionnels de santé libéraux : montants des honoraires par territoire (département, région) » (data.ameli.fr, identifiant « honoraires »), lignes « France entière » (région 99, département 999), année ${a}, ${libelles}, colonnes « hono_sans_depassement_totaux » et « depassements_totaux » (euros, convertis en Md€). Extrait conservé dans ${AMELI.fichier}.`;
  for (const t of typesMg) {
    const refG = a => refFiche(GENERALISTES[a].source, `${GENERALISTES[a].detail}, ligne « ${t.quoi} »`, GENERALISTES[a].page);
    const anneesG = Object.keys(GENERALISTES).map(Number);
    const refA = a => refAmeli(a, `ligne « ${AMELI[t.cle].libelle} »`);
    const refAT = a => refAmeli(a, `lignes « ${AMELI.hors_mep.libelle} » et « ${AMELI.mep.libelle} »`);
    organismes.push({
      id: t.id, libelle: t.libelle, court: t.court, type: 'specialite', noeuds: ['mg'], meme_champ: true, champ: CHAMP_MG_FICHE,
      mesures: [...AMELI.annees_parts.map(a => enr({
        objet: 'honoraires_liberaux_assurance_maladie',
        valeurs: { honoraires_sans_depassement: r6(AMELI[t.cle][a][0] / 1e9), depassements: r6(AMELI[t.cle][a][1] / 1e9) }, unite: 'Md€', annee: a, statut: 'officiel', source: AMELI.source, reference: refA(a), date_controle: DATE_FICHES,
        note: 'Honoraires des médecins généralistes libéraux (dépassements compris) publiés par l’Assurance Maladie : champ différent de celui du nœud (soins courants en ville de la DREES, avec contrats et prise en charge des cotisations, centres de santé compris). Les comptes de la santé ne publient la décomposition par type de médecin généraliste qu’à partir de 2024.',
      })), ...anneesG.map(a => enr({
        valeurs: { soins_courants: md(GENERALISTES[a][t.cle]) }, unite: 'Md€', annee: a, statut: 'officiel', source: GENERALISTES[a].source, reference: refG(a), date_controle: DATE_FICHES,
        ...(a === 2024 ? { note: 'Édition 2025 des comptes de la santé : le total en ville y est de 11 283 M€, contre 11 391 M€ pour 2024 dans l’édition 2026 qui sert de base au diagramme (révision).' } : {}),
      }))],
      parts: [...AMELI.annees_parts.map(a => {
        const p = honorairesAmeli(t.cle, a) / totalAmeliMg(a);
        return enr({
          valeur: r6(p), unite: 'part', annee: a, statut: 'calcule', source: AMELI.source, reference: refAT(a), date_controle: DATE_FICHES,
          meme_champ: false, champ_court: 'honoraires des généralistes libéraux, dépassements compris (Assurance Maladie)',
          methode: `Honoraires du type de médecin (sans dépassement + dépassements) ÷ honoraires de l’ensemble des médecins généralistes libéraux (hors MEP + MEP), ${a}, Assurance Maladie : ${pct1(p)}. Champ différent de celui du nœud : la part est appliquée aux soins de médecins généralistes de la CSBM (hypothèse : la répartition des honoraires des libéraux vaut pour les soins courants en ville, contrats, cotisations et centres de santé compris). Rupture en 2024 : à partir de cette année, la part vient des comptes de la santé (MEP : ${pct1(GENERALISTES[2024].mep / GENERALISTES[2024].total)} des soins en 2024, contre ${pct1(honorairesAmeli('mep', 2024) / totalAmeliMg(2024))} des honoraires dans le jeu de l’Assurance Maladie la même année).`,
        });
      }), ...anneesG.map(a => enr({
        valeur: r6(GENERALISTES[a][t.cle] / GENERALISTES[a].total), unite: 'part', annee: a, statut: 'calcule', source: GENERALISTES[a].source, reference: refG(a), date_controle: DATE_FICHES,
        methode: `Soins du type de médecin ÷ total des soins de médecins généralistes en ville de la même édition (${GENERALISTES[a].total} M€) : ${pct1(GENERALISTES[a][t.cle] / GENERALISTES[a].total)}.${a === 2024 ? ' Part calculée dans l’édition 2025, appliquée au montant 2024 de l’édition 2026 (révision à la hausse de 108 M€ du total) : hypothèse de structure inchangée.' : ' Même édition que le montant de l’offreur : la part appliquée à son montant redonne le montant de la source.'}`,
      }))],
    });
  }

  // --- ensembles : base, total de la source, écart de champ --------------
  const amoNoeud = a => csbm(a, 'p00000', 'f110');
  const regimesMaladie = {
    id: 'regimes_maladie', libelle: 'Branche maladie, tous régimes de base', noeuds: ['secu'], noeud_detail: 'amo',
    note: 'La base de répartition (compte « CNAM-Maladie » + charges spécifiques + invalidité spécifique, moins dotations d’équilibrage) retrouve le total publié de la branche maladie à 0,03 Md€ près chaque année, ce qui étaye la lecture du champ de la PUMa.',
    membres: [...new Set(organismes.filter(o => o.type === 'regime').map(o => o.id))],
    champ: 'Charges nettes de la branche maladie tous régimes de base de la CCSS, consolidées (hors doubles comptes entre l’Assurance Maladie et les autres régimes) : prestations (ONDAM et hors ONDAM), transferts, gestion courante.',
    base: ANNEES.map(a => enr({
      valeurs: { cnam: md(CNAM[a].charges), specifique_autres_regimes: md(base[a].spec), invalidite_specifique: md(base[a].inval), total: md(base[a].total) },
      unite: 'Md€', annee: a, statut: 'calcule', source: EDITIONS[a].source,
      reference: refBase(a),
      date_controle: DATE,
      methode: 'Base de répartition des parts : charges nettes du compte « CNAM-Maladie » (qui comprennent les charges « PUMa » des autres régimes) + charges spécifiques des autres régimes (somme des lignes) + invalidité spécifique classée en branche maladie (somme des lignes). Avant consolidation des dotations d’équilibrage.',
    })),
    total_source: ANNEES.map(a => enr({
      valeurs: { total: md(BRANCHE[a].total) }, unite: 'Md€', annee: a, statut: 'officiel', source: EDITIONS[a].source,
      reference: ref(a, 'branche', 'ligne « Charges nettes »'), date_controle: DATE,
      verifications: [verif('drees_cns', 'Rapproché du financement de la CSBM par la Sécurité sociale (f110) : écart de champ affiché, non rapproché ligne à ligne.')],
    })),
    decomposition_total_source: ANNEES.map(a => enr({
      valeurs: { prestations_sociales: md(BRANCHE[a].prestations), dont_ondam: md(BRANCHE[a].ondam), dont_hors_ondam: md(BRANCHE[a].hors_ondam), transferts: md(BRANCHE[a].transferts), gestion_courante: md(BRANCHE[a].gestion), autres_charges: md(BRANCHE[a].autres) },
      unite: 'Md€', annee: a, statut: 'officiel', source: EDITIONS[a].source,
      reference: ref(a, 'branche', 'lignes « Prestations sociales », « Prestations entrant dans le champ de l’ONDAM », « Prestations hors ONDAM », « Transferts », « Charges de gestion courante », « Autres charges nettes »'), date_controle: DATE,
      note: 'La somme des lignes peut différer du total de 1 M€ (arrondis de la source).',
    })),
    consolidation: ANNEES.map(a => {
      const brut = base[a].total, cons = brut - DOTATIONS[a], publie = BRANCHE[a].total;
      return enr({
        valeurs: { base_avant_consolidation: md(brut), dotations_equilibrage: md(DOTATIONS[a]), base_consolidee: md(cons), total_source: md(publie), ecart_residuel: md(cons - publie) },
        unite: 'Md€', annee: a, statut: 'calcule', source: EDITIONS[a].source,
        reference: `CCSS, rapport de ${EDITIONS[a].rapport}, colonne ${a} : fiche 4.16, tableau 1, ligne « Transferts d’équilibrage » (p. ${EDITIONS[a].pages.regimes} du PDF) ; ${EDITIONS[a].tabBranche.split(', colonne')[0]}, ligne « Charges nettes » (p. ${EDITIONS[a].pages.branche}) ; base de répartition : voir « base ».`,
        date_controle: DATE,
        methode: 'Base de répartition moins les dotations d’équilibrage versées par le régime général aux autres régimes (comptées à la fois dans les charges de l’Assurance Maladie et dans celles des régimes bénéficiaires), comparée au total publié de la branche maladie. L’écart résiduel (révisions, arrondis, autres consolidations) n’est pas expliqué plus avant.',
      });
    }),
    ecart_champ: ANNEES.map(a => enr({
      valeurs: { total_source: md(BRANCHE[a].total), montant_noeud: r6(amoNoeud(a)), ecart: r6(md(BRANCHE[a].total) - amoNoeud(a)) },
      unite: 'Md€', annee: a, statut: 'calcule', source: EDITIONS[a].source,
      reference: `${ref(a, 'branche', 'ligne « Charges nettes »')} Nœud : financement de la CSBM par la Sécurité sociale (DREES, f110), ${REF_DREES('p00000', 'f110', String(a))}`,
      date_controle: DATE,
      methode: 'Charges nettes de la branche maladie (CCSS) moins financement de la CSBM par la Sécurité sociale (DREES, f110). Les deux champs diffèrent : la branche maladie comprend les indemnités journalières, l’invalidité, les transferts, la gestion et des prestations hors CSBM, mais pas les prestations des branches AT-MP et autonomie ; la CSBM Sécurité sociale comprend les soins pris en charge par l’ensemble des régimes et risques (dont AT-MP). L’écart n’est pas rapproché ligne à ligne.',
    })),
  };

  const complementaires = {
    id: 'complementaires', libelle: 'Organismes complémentaires', noeuds: ['amc'], membres: FAMILLES_AMC.map(f => f.id),
    champ: 'Prestations des organismes complémentaires (f200) sur la CSBM, comptes de la santé de la DREES : même champ que le nœud « Organismes complémentaires » du diagramme.',
    total_source: enr({
      par_annee: Object.fromEntries(ANNEES.map(a => [a, { total: csbm(a, 'p00000', 'f200') }])),
      unite: 'Md€', annee: null, statut: 'officiel', source: 'drees_cns', reference: REF_DREES('p00000', 'f200'), date_controle: DATE,
    }),
    ecart_champ: enr({
      par_annee: Object.fromEntries(ANNEES.map(a => [a, {
        total_source: csbm(a, 'p00000', 'f200'),
        montant_noeud: csbm(a, 'p00000', 'f200'),
        somme_familles: r6(FAMILLES_AMC.reduce((s, f) => s + csbm(a, 'p00000', f.code), 0)),
        ecart: 0,
      }])),
      unite: 'Md€', annee: null, statut: 'calcule', source: 'drees_cns', reference: REF_DREES('p00000', 'f200, f210, f220, f230'), date_controle: DATE,
      methode: 'Même source et même champ que le nœud : pas d’écart de champ. La somme des trois familles est comparée au total des organismes complémentaires publié (écart nul à l’arrondi près).',
    }),
    comptes_oc: enr({
      par_annee: Object.fromEntries(ANNEES_OC.map(a => [a, Object.fromEntries(Object.entries(POSTES_OC).map(([cle, code]) => [cle, md(oc[a].Ensemble.Ensemble[code])]))])),
      unite: 'Md€', annee: null, statut: 'officiel', source: 'drees_oc_comptes', reference: refOc('Ensemble', 'Ensemble', Object.values(POSTES_OC)), date_controle: DATE,
      verifications: [verif('drees_cns', 'Prestations rapprochées du financement de la CSBM par les organismes complémentaires (f200) : écart de champ affiché, non réparti.')],
    }),
    ecart_champ_prestations_oc: enr({
      par_annee: Object.fromEntries(ANNEES_OC.map(a => [a, {
        total_source: md(oc[a].Ensemble.Ensemble['2.1']), montant_noeud: csbm(a, 'p00000', 'f200'),
        ecart: r6(md(oc[a].Ensemble.Ensemble['2.1']) - csbm(a, 'p00000', 'f200')),
      }])),
      unite: 'Md€', annee: null, statut: 'calcule', source: 'drees_oc_comptes',
      reference: refOc('Ensemble', 'Ensemble', ['2.1']) + ' Comparé à ' + REF_DREES('p00000', 'f200', '2021 à 2024'), date_controle: DATE,
      methode: CHAMP_PRESTATIONS_OC,
    }),
    taxe_solidarite_additionnelle: ANNEES.map(a => enr({
      valeur: md(CNAM[a].tsa), unite: 'Md€', annee: a, statut: 'officiel', source: EDITIONS[a].source,
      reference: ref(a, 'cnam', 'ligne « Taxe de solidarité additionnelle »'), date_controle: DATE,
      note: 'Taxe sur les cotisations des contrats complémentaires santé, affectée à l’Assurance Maladie (recette). Hors prestations : flux des organismes complémentaires vers l’assurance maladie, non compris dans la CSBM.',
    })),
  };

  // --- hôpitaux publics : parts et proposition de poids -------------------
  const poids = poidsHopitaux();

  const VERIF_P11000 = verif('drees_cns', 'Rapproché du financement par la Sécurité sociale du poste « Soins hospitaliers publics » (p11000) : écart de champ affiché, non rapproché ligne à ligne.');
  const hopitaux = {
    id: 'hopitaux_publics', libelle: 'Secteur hospitalier public et ESPIC', noeuds: ['chu_chr', 'ch', 'espic'],
    membres: CATEGORIES_ATIH.map(c => c.id),
    champ: 'Produits versés par l’assurance maladie (titre 1) des établissements publics et privés à but non lucratif répondants, ATIH ; à comparer au financement par la Sécurité sociale du poste « Soins hospitaliers publics » (p11000) de la CSBM.',
    // l'écart porte sur tout le poste p11000, que se partagent trois offreurs et deux familles du diagramme
    comparaison: 'le poste « Soins hospitaliers publics » de la CSBM (hôpitaux publics et ESPIC), financé par la Sécurité sociale',
    total_source: [...[2020, 2021, 2022].map(a => enr({
      valeurs: { produits_assurance_maladie: mAtih(a)(ATIH[a].total), dont_publics: mAtih(a)(ATIH[a].publics), dont_ebnl: mAtih(a)(ATIH[a].ebnl) },
      unite: 'Md€', annee: a, statut: 'officiel', source: ATIH[a].source,
      reference: `ATIH, note d’analyse des comptes financiers ${a}, ${ATIH[a].note}, lignes « Publics », « EBNL » et « TOTAL », colonne « Produits Assurance Maladie », p. ${ATIH[a].page} du PDF.`,
      date_controle: DATE,
      ...(a >= 2021 ? { verifications: [VERIF_P11000] } : {}),
    })), enr({
      valeurs: { produits_assurance_maladie: ATIH_2023.total }, unite: 'Md€', annee: 2023, statut: 'officiel', source: ATIH_2023.source,
      reference: `ATIH, « Situation financière des établissements de santé en 2023 » (15 janvier 2026), partie 7, p. ${ATIH_2023.page} du PDF : produits versés par l’assurance maladie (titre 1) « ${ATIH_2023.texte} » ; périmètre : ${ATIH_2023.perimetre} (encadré « Sources et méthodologie », p. ${ATIH_2023.pagePerimetre} du PDF).`,
      date_controle: DATE_FICHES,
      verifications: [VERIF_P11000],
      note: 'La note sur l’exercice 2023 ne publie plus le tableau « Champ complet » par catégorie : ni la répartition entre établissements publics et privés à but non lucratif, ni celle entre CHU, centres hospitaliers, CLCC et autres ESPIC. Son périmètre (1 209 établissements) diffère de celui de 2022 (1 221) ; la hausse de 6,1 % qu’elle publie porte sur un champ constant de 1 029 établissements.',
    })],
    ecart_champ: [...[2021, 2022].map(a => ({ a, total: mAtih(a)(ATIH[a].total), source: ATIH[a].source, page: ATIH[a].page, note: `note d’analyse des comptes financiers ${a}` })),
      { a: 2023, total: ATIH_2023.total, source: ATIH_2023.source, page: ATIH_2023.page, note: 'note « Situation financière des établissements de santé en 2023 »' }].map(({ a, total, source, page, note }) => enr({
      // 2023 : total publié à 0,1 Md€ près ; l'écart est arrondi au même pas (version 0.47.2)
      valeurs: { total_source: total, montant_noeud: r6(csbm(a, 'p11000', 'f110')), ecart: a === ATIH_2023.annee ? (Math.round((total - csbm(a, 'p11000', 'f110')) * 10) / 10 || 0) : r6(total - csbm(a, 'p11000', 'f110')) },
      unite: 'Md€', annee: a, statut: 'calcule', source,
      ...(a === ATIH_2023.annee ? { note: 'Total de l’ATIH publié à 0,1 Md€ près (« 86,0 milliards d’euros ») : l’écart est arrondi au même pas, soit à ± 0,05 Md€ ; il est nul à cette précision.' } : {}),
      reference: `ATIH, ${note}, p. ${page} du PDF. Nœud : ${REF_DREES('p11000 « Soins hospitaliers publics »', 'f110', String(a))}`,
      date_controle: a === ATIH_2023.annee ? DATE_FICHES : DATE,
      methode: 'Produits assurance maladie des établissements publics et privés à but non lucratif répondants (ATIH) moins financement par la Sécurité sociale du poste « Soins hospitaliers publics » (DREES, f110). L’ATIH compte les produits du titre 1, y compris dotations (MIGAC, aide à la contractualisation) et forfaits, sur les établissements répondants ; la DREES compte la consommation de soins de la CSBM du secteur public, ESPIC compris pour la majorité. L’écart n’est pas rapproché ligne à ligne.',
    })),
    poids_appliques: enr({
      valeurs: Object.fromEntries(Object.entries(poids).map(([id, p]) => [id, p.valeur])), unite: 'part', annee: 2022, statut: 'estime', source: 'atih_cf_2022',
      reference: REF_ATIH_GROUPES, date_controle: DATE_POIDS,
      methode: 'Poids repris dans data/consommation.json (drees.poids de chaque offreur) : parts ATIH 2022 des groupes CHU, centres hospitaliers et ESPIC ; depuis la version 0.93, la part des ESPIC est celle que publient les comptes de la santé, chaque année, et ces poids ne partagent plus que les hôpitaux publics. Voir le détail et les fourchettes dans consommation.json. Jusqu’à la version 0.8.0, l’AP-HP et les « autres établissements publics » étaient isolés à l’intérieur des deux premiers groupes selon les proportions du prototype, sans source (archive retirée en décembre 2026, conservée dans l’historique du dépôt).',
      fourchette: Object.fromEntries(Object.entries(poids).map(([id, p]) => [id, p.fourchette])),
    }),
  };

  // --- niveau fin : spécialistes et généralistes (écart de champ) ---------
  const refT1 = refFiche('drees_cns2026_f12', 'tableau 1 « Consommation de soins courants de médecins spécialistes en ville (hors médecins généralistes) », ligne « Soins des médecins spécialistes (en millions d’euros) »', PAGES_F12.tableau1);
  const medecinsSpecialistes = {
    id: 'medecins_specialistes', libelle: 'Médecins spécialistes (dont imagerie)', noeuds: ['ms'], membres: [...SPECIALITES_2025.map(x => x.id), 'imagerie'],
    champ: 'Soins courants de médecins spécialistes en ville hors imagerie (fiche 12 de la DREES, tableau 1) et imagerie du poste p22200 de la CSBM : même source que le nœud (comptes de la santé, édition 2026), tous financeurs.',
    total_source: Object.keys(SPECIALISTES_TOTAL).map(a => enr({
      valeurs: { soins_specialistes_hors_imagerie: md(SPECIALISTES_TOTAL[a]) }, unite: 'Md€', annee: +a, statut: 'officiel', source: 'drees_cns2026_f12', reference: refT1, date_controle: DATE_FICHES,
      verifications: [
        verif('drees_cns', 'Avec l’imagerie (p22200), égal au montant du nœud à l’arrondi près.'),
        verif('ameli_honoraires', 'Honoraires des spécialistes libéraux : écart de champ affiché ; rapprochement d’ordre de grandeur en 2025.'),
      ],
    })),
    ecart_champ: ANNEES.map(a => {
      const totalSource = r6(md(SPECIALISTES_TOTAL[a]) + totalPostes(a, ['p22200'])), noeud = msTotal(a);
      return enr({
        valeurs: { total_source: totalSource, montant_noeud: noeud, ecart: r6(totalSource - noeud) }, unite: 'Md€', annee: a, statut: 'calcule', source: 'drees_cns2026_f12',
        reference: `${refT1} Imagerie et nœud : ${REF_DREES('p21120_p21412 et p22200', 'f110, f120, f200, f300', String(a))}`, date_controle: DATE_FICHES,
        methode: 'Soins de médecins spécialistes hors imagerie (fiche 12, tableau 1, arrondis au million d’euros) + imagerie (CSBM, p22200) moins montant du nœud (somme des postes p21120_p21412 et p22200 de la CSBM). Même source et même champ : l’écart est un écart d’arrondi.',
      });
    }),
    // éditions 2024 et 2025 de la fiche : total du tableau par spécialité, lignes hors du champ de l'édition 2026, total comparable
    raccord_editions: Object.entries(SPECIALITES_EDITIONS).flatMap(([source, ed]) => Object.keys(ed.col).map(Number).map(a => {
      const total = valeurEdition(ed, ed.total, a), exclues = ed.hors_champ.reduce((t, h) => t + valeurEdition(ed, h, a), 0), tc = totalComparable(ed, a);
      return enr({
        valeurs: { total_edition: md(total), lignes_exclues: md(exclues), total_comparable: md(tc), total_edition_2026: md(SPECIALISTES_TOTAL[a]), ecart: r6(md(tc) - md(SPECIALISTES_TOTAL[a])) },
        unite: 'Md€', annee: a, statut: 'calcule', source,
        verifications: [verif('drees_cns2026_f12', 'Total comparable rapproché du total de l’édition 2026 pour la même année ; écart non réparti.')],
        reference: `${refFiche(source, `${ed.detail}, ${ed.colonnes(a)}, lignes « ${ed.total.libelle} », ${ed.hors_champ.map(h => `« ${h.libelle} »`).join(', ')}`, ed.page)} Édition 2026 : ${refT1Court(a)}`,
        date_controle: DATE_FICHES,
        methode: `Total du tableau par spécialité de l’${ed.edition} moins les lignes que l’édition 2026 ne compte pas parmi les soins des médecins spécialistes (${ed.hors_champ.map(h => h.libelle.toLowerCase()).join(', ')}), comparé au total de l’édition 2026 pour la même année. L’écart restant mêle révisions des comptes et différences de champ que les fiches ne détaillent pas (l’édition 2026 exclut aussi les dépenses à but préventif : ${PREVENTION_2026[a]} M€ cette année-là, ligne « Dépenses de prévention » de son tableau 1) ; il n’est pas réparti. Les parts des spécialités de cette édition sont calculées sur le total comparable, puis appliquées au total de l’édition 2026.`,
      });
    })),
    // honoraires de l'Assurance Maladie : tous les spécialistes libéraux, cabinet et clinique
    ecart_champ_assurance_maladie: ANNEES.map(a => {
      const total = r6(honorairesAmeli('specialistes', a) / 1e9), noeud = msTotal(a);
      return enr({
        valeurs: { total_source: total, montant_noeud: noeud, ecart: r6(total - noeud) }, unite: 'Md€', annee: a, statut: 'calcule', source: AMELI.source,
        reference: `${refAmeli(a, `ligne « ${AMELI.specialistes.libelle} »`)} Nœud : ${REF_DREES('p21120_p21412 et p22200', 'f110, f120, f200, f300', String(a))}`, date_controle: DATE_FICHES,
        methode: 'Honoraires (sans dépassement + dépassements) de l’ensemble des médecins spécialistes libéraux publiés par l’Assurance Maladie, moins le montant du nœud. Champs différents : les honoraires comprennent l’activité en clinique (comptée dans « Cliniques et autres privés aux tarifs privés » par la CSBM), les radiologues, médecins nucléaires, pathologistes et stomatologues ; ils excluent les centres de santé, les contrats non versés comme honoraires et la prise en charge des cotisations. Non repris dans les parts : voir le rapprochement de 2025.',
      });
    }),
    rapprochement_assurance_maladie: (() => {
      const e = x => x[0] + x[1], am = honorairesAmeli('specialistes', 2025), exclues = AMELI.exclues_2025.reduce((t, x) => t + e(x[2025]), 0);
      const cab = SPECIALISTES_2025_TOTAL.cols.slice(0, 3).reduce((t, x) => t + x, 0), cli = CLINIQUES_SPECIALISTES_2025.lignes.reduce((t, l) => t + l.cols[1], 0);
      const amC = r6((am - exclues) / 1e9), dr = md(cab + cli);
      return enr({
        valeurs: { honoraires_specialistes: r6(am / 1e9), specialites_hors_champ: r6(exclues / 1e9), honoraires_comparables: amC, soins_cabinets_liberaux: md(cab), remunerations_en_clinique: md(cli), drees_comparable: dr, ecart: r6(amC - dr) },
        unite: 'Md€', annee: 2025, statut: 'calcule', source: AMELI.source,
        verifications: [
          verif('drees_cns2026_f12', 'Soins des spécialistes en cabinet libéral (tableau 2).'),
          verif('drees_cns2026_f09', 'Rémunérations des praticiens spécialistes en clinique (tableau 2).'),
        ],
        reference: `${refAmeli(2025, `lignes « ${AMELI.specialistes.libelle} », ${AMELI.exclues_2025.map(x => `« ${x.libelle} »`).join(', ')}`)} ${refFiche('drees_cns2026_f12', 'tableau 2, ligne « Total médecins spécialistes », colonnes des cabinets libéraux (secteur 1, secteur 2 signataires de l’Optam, secteur 2 hors Optam)', PAGES_F12.tableau2)} ${refFiche(CLINIQUES_SPECIALISTES_2025.source, `${CLINIQUES_SPECIALISTES_2025.detail}, lignes ${CLINIQUES_SPECIALISTES_2025.lignes.map(l => `« ${l.libelle} »`).join(', ')}`, CLINIQUES_SPECIALISTES_2025.page)}`,
        date_controle: DATE_FICHES,
        methode: 'Rapprochement d’ordre de grandeur, non ligne à ligne. Assurance Maladie : honoraires de l’ensemble des spécialistes libéraux moins ceux des radiologues, médecins nucléaires, pathologistes et stomatologues (que les comptes de la santé traitent hors de la fiche des spécialistes). DREES : soins des spécialistes en cabinet libéral (fiche 12, centres de santé exclus) + rémunérations des praticiens spécialistes en clinique (fiche 9). Les deux se rejoignent à quelques pour cent près ; l’écart tient notamment aux contrats et à la prise en charge des cotisations (comptés par la DREES, absents ou partiels dans les honoraires) et aux conventions de classement des spécialités. La répartition par spécialité diffère davantage (par exemple les anesthésistes, surtout en clinique) : c’est pourquoi les parts des spécialités viennent des comptes de la santé.',
      });
    })(),
  };
  const refT4 = a => refFiche(GENERALISTES[a].source, `${GENERALISTES[a].detail}, ligne « Médecins généralistes »`, GENERALISTES[a].page);
  const medecinsGeneralistes = {
    id: 'medecins_generalistes', libelle: 'Médecins généralistes', noeuds: ['mg'], membres: ['mg_hors_mep', 'mg_mep'], champ: CHAMP_MG_FICHE,
    total_source: Object.keys(GENERALISTES).map(Number).map(a => enr({
      valeurs: { total_en_ville: md(GENERALISTES[a].total) }, unite: 'Md€', annee: a, statut: 'officiel', source: GENERALISTES[a].source, reference: refT4(a), date_controle: DATE_FICHES,
      verifications: [verif('drees_cns', a === 2024 ? 'Rapproché du montant du nœud (édition 2026)\u00a0: révision entre éditions, non analysée (voir «\u00a0Écarts et incohérences\u00a0»).' : 'Égal au montant du nœud à l’arrondi près.')],
    })),
    ecart_champ: Object.keys(GENERALISTES).map(Number).map(a => {
      const totalSource = md(GENERALISTES[a].total), noeud = totalPostes(a, ['p21110_p21411']);
      return enr({
        valeurs: { total_source: totalSource, montant_noeud: noeud, ecart: r6(totalSource - noeud) }, unite: 'Md€', annee: a, statut: 'calcule', source: GENERALISTES[a].source,
        reference: `${refT4(a)} Nœud : ${REF_DREES('p21110_p21411', 'f110, f120, f200, f300', String(a))}`, date_controle: DATE_FICHES,
        methode: a === 2024
          ? 'Total de la source (édition 2025 des comptes de la santé) moins montant du nœud (édition 2026). La différence est une révision du total de 2024 entre les deux éditions, non analysée plus avant.'
          : 'Total de la source moins montant du nœud, de la même édition (2026) : écart d’arrondi.',
      });
    }),
    // honoraires de l'Assurance Maladie (parts hors MEP / MEP de 2021 à 2023) : total de la source et écart de champ
    total_source_assurance_maladie: ANNEES.map(a => enr({
      valeurs: { hors_mep: r6(honorairesAmeli('hors_mep', a) / 1e9), mep: r6(honorairesAmeli('mep', a) / 1e9), total: r6(totalAmeliMg(a) / 1e9) }, unite: 'Md€', annee: a, statut: 'calcule', source: AMELI.source,
      verifications: [
        verif('drees_cns', 'Rapproché du montant du nœud : écart de champ affiché.'),
        ...(a === 2025 ? [verif('drees_cns2026_f11', 'Soins des généralistes en cabinet libéral moins la prise en charge des cotisations (tableaux 1 et 4), comparés aux honoraires : voir la méthode de l’écart de champ.')] : []),
      ],
      reference: refAmeli(a, `lignes « ${AMELI.hors_mep.libelle} » et « ${AMELI.mep.libelle} »`), date_controle: DATE_FICHES,
      methode: 'Honoraires sans dépassement + dépassements, par type de médecin généraliste, et leur somme (euros convertis en Md€).',
    })),
    ecart_champ_assurance_maladie: ANNEES.map(a => {
      const total = r6(totalAmeliMg(a) / 1e9), noeud = totalPostes(a, ['p21110_p21411']);
      return enr({
        valeurs: { total_source: total, montant_noeud: noeud, ecart: r6(total - noeud) }, unite: 'Md€', annee: a, statut: 'calcule', source: AMELI.source,
        reference: `${refAmeli(a, `lignes « ${AMELI.hors_mep.libelle} » et « ${AMELI.mep.libelle} »`)} Nœud : ${REF_DREES('p21110_p21411', 'f110, f120, f200, f300', String(a))}`, date_controle: DATE_FICHES,
        methode: 'Honoraires des médecins généralistes libéraux publiés par l’Assurance Maladie (hors MEP + MEP, dépassements compris) moins le montant du nœud. Champs différents : le nœud comprend les contrats et rémunérations forfaitaires, la prise en charge des cotisations et les centres de santé ; les honoraires comprennent une partie des forfaits. En 2025, les soins des généralistes en cabinet libéral de la DREES (11 445 M€, fiche 11, tableau 4) moins la prise en charge des cotisations (722 M€, tableau 1) donnent 10 723 M€, contre 10 558 M€ d’honoraires dans le jeu de l’Assurance Maladie (calcul : écart de 165 M€, 1,5 %). La part de chaque type de médecin n’est tirée de ce jeu que pour 2021 à 2023.',
      });
    }),
  };

  // --- cliniques privées : chiffre d'affaires de l'ensemble des cliniques (DREES) et écart de champ avec la CSBM
  const anneesCli = ANNEES.filter(a => caCliniques(a) !== null);
  const groupesCliniques = {
    id: 'groupes_cliniques', libelle: 'Cliniques privées à but lucratif (chiffre d’affaires)', noeuds: ['cliniques'], membres: GROUPES_CLINIQUES.map(g => g.id),
    champ: 'Chiffre d’affaires de l’ensemble des cliniques privées à but lucratif présentes dans la SAE (comptes déposés aux greffes des tribunaux de commerce, traitements de la DREES ; recettes × part du chiffre d’affaires dans les recettes). Les parts des groupes y sont calculées ; elles sont appliquées au poste « Soins hospitaliers privés » (p12000) de la CSBM, d’un autre champ.',
    total_source: anneesCli.map(a => enr({
      valeurs: { recettes: md(CLINIQUES_DREES.recettes[iCli(a)]), chiffre_affaires: r6(caCliniques(a) / 1000) }, unite: 'Md€', annee: a, statut: 'calcule', source: CLINIQUES_DREES.source,
      verifications: [verif('drees_cns', 'Rapproché des soins hospitaliers privés de la CSBM (p12000) : écart de champ affiché, non réparti entre les groupes.')],
      reference: refCliniquesDrees(a), date_controle: DATE_FICHES,
      methode: `Recettes publiées (M€) et chiffre d’affaires calculé : recettes × part du chiffre d’affaires dans les recettes (${String(CLINIQUES_DREES.part_ca[iCli(a)]).replace('.', ',')} %). Données ${a === 2024 ? 'provisoires ' : ''}de l’édition 2026 des établissements de santé.`,
    })),
    ecart_champ: anneesCli.map(a => {
      const total = r6(caCliniques(a) / 1000), noeud = totalPostes(a, ['p12000']);
      return enr({
        valeurs: { total_source: total, montant_noeud: noeud, ecart: r6(total - noeud) }, unite: 'Md€', annee: a, statut: 'calcule', source: CLINIQUES_DREES.source,
        reference: `${refCliniquesDrees(a)} Nœud : ${REF_DREES('p12000 « Soins hospitaliers privés »', 'f110, f120, f200, f300', String(a))}`, date_controle: DATE_FICHES,
        methode: 'Chiffre d’affaires des cliniques privées à but lucratif (DREES, comptes des entreprises) moins le montant du nœud (soins hospitaliers privés de la CSBM, tous financeurs). Champs différents : la CSBM compte la consommation de soins en clinique, rémunérations des praticiens comprises (7,1 Md€ en 2025, fiche 9 des comptes de la santé, édition 2026, tableau 2, ligne « Ensemble ») ; le chiffre d’affaires des cliniques comprend des recettes hors soins (hébergement, redevances versées par les praticiens) et n’inclut pas ces rémunérations. L’écart n’est pas réparti entre les groupes.',
      });
    }),
  };

  // Nom court de l'objet de chaque mesure (clé de lecture pour l'interface).
  const OBJETS = {
    regime: ['charges_nettes_branche_maladie'], categorie_etablissements: ['produits_assurance_maladie'],
    organisme_complementaire: ['sinistres_frais_medicaux_sfcr'],
    cnam: ['compte_cnam_maladie'], ccmsa: ['charges_regimes_agricoles'], cnsa: ['depenses_branche_autonomie'], cnam_atmp: ['soins_atmp_regime_general'], etat_ame: ['depenses_ame_executees'],
    cliniques: ['csbm_soins_hospitaliers_prives'], famille_complementaires: ['csbm_prestations', 'csbm_prestations_par_poste'],
    specialite: ['soins_courants_ville'], aphp: ['produits_totaux_compte_financier'], groupe_etablissements: ['chiffre_affaires_france'],
    almaviva_sante: ['chiffre_affaires_groupe'], etablissement: ['produits_totaux_compte_financier'],
    ...Object.fromEntries(CHU_ISOLES.filter(c => c.plaquette).map(c => [c.id, ['recettes_plaquette_chiffres_cles']])),
  };
  // Libellé court du champ de la mesure principale, et clé(s) de cette mesure (somme) pour l'index.
  const CHAMPS_COURTS = {
    regime_general: ['reste des charges de l’Assurance Maladie (par soustraction)', ['total']],
    cnracl: ['invalidité spécifique (branche maladie)', ['total']], fonctionnaires_etat: ['invalidité spécifique (branche maladie)', ['total']],
    cnieg: ['invalidité spécifique (branche maladie)', ['total']], fspoeie: ['invalidité spécifique (branche maladie)', ['total']],
    cnam: ['compte « CNAM-Maladie » (champ PUMa)', ['charges_nettes']], ccmsa: ['régimes agricoles (PUMa + spécifique)', ['total']],
    ...Object.fromEntries(SFCR.map(s => [s.id, ['sinistres santé en assurance directe (SFCR, R0310)', ['sinistres_frais_medicaux']]])),
    cnsa: ['dépenses de la branche autonomie', ['depenses_branche_autonomie']], cnam_atmp: ['soins de la branche AT-MP du régime général', ['soins']], etat_ame: ['crédits exécutés du programme 183', ['total_ame']],
    cliniques: ['soins hospitaliers privés de la CSBM', ['amo', 'etat', 'amc', 'menages']],
    aphp: ['produits totaux du compte financier, toutes activités (AP-HP)', ['produits_totaux']], autres_chr: ['poids dans les recettes des hôpitaux publics (DREES)', ['poids_recettes']],
    almaviva_sante: ['chiffre d’affaires du groupe, Canada compris', ['chiffre_affaires_groupe']],
    ...Object.fromEntries(CHU_ISOLES.filter(c => c.plaquette).map(c => [c.id, [`recettes de la plaquette « chiffres clés » (${c.court})`, ['recettes_chiffres_cles']]])),
  };
  for (const o of organismes) {
    const [court, principal] = CHAMPS_COURTS[o.id]
      || (o.type === 'regime' ? ['charges de la branche maladie (PUMa + spécifique)', ['total']]
        : o.type === 'famille_complementaires' ? ['prestations dans la CSBM', ['csbm']]
          : o.type === 'specialite' ? ['soins courants en ville, tous financeurs (comptes de la santé)', ['soins_courants']]
          : o.type === 'groupe_etablissements' ? ['chiffre d’affaires France publié par le groupe', ['chiffre_affaires_france']]
          : o.type === 'etablissement' ? ['produits totaux du compte financier, toutes activités', ['produits_totaux']]
          : ['produits d’assurance maladie (ATIH, titre 1)', ['produits_assurance_maladie']]);
    o.champ_court = court; o.principal = principal;
  }
  for (const o of organismes) {
    const noms = OBJETS[o.id] || OBJETS[o.type] || [];
    o.mesures = o.mesures.map((m, i) => ({ objet: noms[i] || noms[0], ...m }));
    if (o.comptes_oc) o.comptes_oc = o.comptes_oc.map((m, i) => ({ objet: ['comptes_oc', 'comptes_oc_par_contrat'][i], ...m }));
  }

  return {
    description: "Lecture par organisme (lot 5). Montants des régimes d'assurance maladie obligatoire, des caisses, des familles d'organismes complémentaires, des catégories d'établissements, des spécialités médicales et des modes d'exercice des généralistes, chacun dans son champ d'origine nommé. Aucun de ces montants n'est la part « Sécurité sociale » ou « organismes complémentaires » de la CSBM : pour se rattacher à un nœud du diagramme, on en tire une part (clé de répartition, statut « calcule ») et l'écart de champ entre le total de la source et le montant du nœud est donné, jamais absorbé (champs ecart_champ). Fichier produit par outils/importer-organismes.mjs ; schéma décrit dans docs/architecture.md § 3.1 et § 3.4.",
    organismes,
    ensembles: [regimesMaladie, complementaires, hopitaux, medecinsSpecialistes, medecinsGeneralistes, groupesCliniques],
    lacunes: [
      { id: 'regimes_ccss_avant_2021', libelle: 'Régimes : avant 2021', motif: 'hors du périmètre demandé (2021 à 2025).' },
      { id: 'regimes_maille_fine', libelle: 'Régime général : ventilation du reste de l’Assurance Maladie (transferts aux fonds, gestion) et des assurés rattachés', motif: 'non publié à cette maille dans la CCSS.' },
      { id: 'ame_facturation', libelle: 'AME : dépense effective facturée par l’assurance maladie, par année', motif: 'non publié à cette maille dans les sources lues : la note d’exécution budgétaire de la Cour des comptes donne les crédits exécutés, et la facturation seulement pour certaines années.' },
      { id: 'amc_2025', libelle: 'Organismes complémentaires : cotisations, frais de gestion et résultat en 2025', motif: 'non publié : les comptes détaillés de la DREES s’arrêtent à 2024 (rapport annuel publié en décembre 2025).' },
      { id: 'amc_css', libelle: 'Organismes complémentaires : complémentaire santé solidaire par famille', motif: 'non publié à cette maille dans le jeu « comptes détaillés » lu.' },
      { id: 'etablissements_chu_hors_aphp', libelle: 'Établissements : autres CHU isolés ; compte financier des HCL et du CHU de Montpellier ; CHU de Dijon en 2021 ; parts de 2025 (niveau 2 de « CHU et CHR »)', motif: 'non publié ou non consulté : la DREES isole l’AP-HP et regroupe les 31 autres centres hospitaliers régionaux (CHR) ; sept CHU sont isolés d’après leurs propres publications (AP-HM, CHU de Lille, de Bordeaux, de Nice et de Dijon : compte financier ou rapport financier ; HCL et CHU de Montpellier : plaquette « chiffres clés », leur compte financier n’étant pas publié pour la période). Huit autres CHU ont été recherchés sans succès, leur site ne publiant ni compte ni rapport financier : Toulouse, Strasbourg, Nantes, Nancy, Rouen, Grenoble, Tours, et Rennes (site non joignable depuis l’environnement de travail, recherche indirecte seulement) ; les plaquettes de Strasbourg (2021 et 2022) et de Nancy (2025) ne couvrent pas assez d’années pour être reprises. Les 16 autres CHR n’ont pas été recherchés ; Hospidiag (ATIH), qui aurait pu donner une source commune, n’est plus accessible (ScanSanté fermé). CHU de Dijon, 2021 : son rapport financier 2023 ne donne le total toutes activités que pour 2022 et 2023, l’année 2021 n’y figurant que par compte de résultat (principal et annexes), présentés par titres. CHU de Lille, 2025 : seul le compte principal est publié ; CHU de Nice et de Dijon, 2025 : compte non publié. Les recettes totales des hôpitaux publics de 2025 paraîtront dans l’édition 2027 des établissements de santé : les parts de 2024 sont reportées en 2025.' },
      { id: 'aphp_compte_financier', libelle: 'AP-HP : produits d’assurance maladie (titre 1) du compte financier, et années 2021 et 2024', motif: 'le compte financier 2023 de l’AP-HP (aphp.fr, consulté le 7 décembre 2026) donne le total des produits de 2022 et 2023, repris comme mesure de l’AP-HP. Les produits d’assurance maladie (titre 1) n’ont pas été rapprochés de la catégorie « CHU » de l’ATIH (établissement unique contre catégorie, champs de budgets différents), et les comptes financiers des autres exercices n’ont pas été consultés.' },
      { id: 'chr_poids_2025', libelle: 'AP-HP et autres CHR : poids dans les recettes en 2025', motif: 'non publié : la fiche de la DREES sur la situation économique et financière des hôpitaux publics en 2025 paraît dans l’édition 2027 des établissements de santé. Le poids 2024 est reporté, signalé comme tel.' },
      { id: 'cliniques_groupes', libelle: 'Cliniques privées : autres groupes ; Almaviva Santé en 2021, 2022 et 2025 et sans le Canada ; Vivalto Santé en 2021, 2022 et 2025 ; parts de 2025', motif: 'non publié ou non consultable : Almaviva Santé, aucune déclaration de performance extra-financière retrouvée pour 2021 et 2022 (seules celles de 2023 et 2024 sont liées depuis la page RSE du groupe) ; son rapport de durabilité 2025 donne « +1 milliard € » de chiffre d’affaires, ordre de grandeur décrivant le groupe au premier trimestre 2026, acquisitions de début 2026, Canada et Italie compris (note méthodologique), non repris ; la part du Canada dans ses montants de 2023 et 2024 n’est pas publiée ; Vivalto Santé : pas de document retrouvé pour 2021 et 2022, chiffre d’affaires France non publié pour 2025 (seule sa part, 47 %, dans le total du groupe) ; Ramsay Santé : exercice du 1er juillet au 30 juin, rattaché à l’année de sa clôture ; Elsan et Vivalto Santé : montants arrondis à 0,1 Md€. Le chiffre d’affaires de l’ensemble des cliniques privées en 2025 paraîtra dans l’édition 2027 des établissements de santé : les parts de 2024 sont reportées en 2025, signalées comme telles.' },
      { id: 'mg_mep_avant_2024', libelle: 'Médecins généralistes : MEP et hors MEP en 2021, 2022 et 2023 dans les comptes de la santé', motif: 'non publié à cette maille dans les comptes de la santé avant l’édition 2025 (données 2024). Pour 2021 à 2023, les parts viennent des honoraires des généralistes libéraux publiés par l’Assurance Maladie (data.ameli.fr, licence ODbL), d’un autre champ : montants rapportés estimés, et rupture de série en 2024 (MEP : 7,0 % des honoraires en 2023 dans ce jeu, 5,4 % des soins en 2024 dans l’édition 2025 des comptes de la santé, 6,5 % des honoraires la même année dans ce jeu). Rapprochement des deux sources dans « Sources et méthodes ».' },
      { id: 'ms_specialites_2021_2024', libelle: 'Médecins spécialistes : chirurgie orthopédique en 2024, nomenclature des spécialités avant 2025', motif: 'non publié à cette maille : l’édition 2025 des comptes de la santé (données 2024) range la chirurgie orthopédique dans « Autres spécialités de « chirurgie » » (1 033 M€) ; le site reporte sa part de 2023, signalée comme telle. Les éditions 2024 (données 2021 à 2023) et 2025 n’ont pas la nomenclature de l’édition 2026 (par exemple, la psychiatrie de l’enfant et de l’adolescent est comptée avec la psychiatrie dans l’édition 2025, avec la pédiatrie dans l’édition 2026) : chaque montant porte le libellé de son édition, et les parts de ces années sont ramenées au total de l’édition 2026 (voir raccord_editions dans l’ensemble « medecins_specialistes »).' },
      { id: 'etablissements_2023_2025', libelle: 'Établissements : produits par catégorie en 2023, 2024 et 2025 (partage des hôpitaux publics et des ESPIC, CLCC compris)', motif: 'non publié : la note de l’ATIH sur l’exercice 2023 (15 janvier 2026) ne détaille plus les produits d’assurance maladie par catégorie d’établissement ni par secteur (seul leur total, 86,0 Md€, est repris) ; la note sur 2024 n’était pas en ligne le 7 décembre 2026. Pour les CLCC, Unicancer ne publie aucun montant financier agrégé (rapports d’activité 2023 à 2025 consultés le 7 décembre 2026 : seul le volume d’achats mutualisés de sa centrale, 1,6 Md€ en 2025, y figure). Les parts de 2022 sont appliquées à toutes les années.' },
      { id: 'etablissements_disciplines', libelle: 'Établissements : dépense par discipline (MCO, psychiatrie, SMR, HAD) et par catégorie', motif: 'non publié à cette maille dans les sources consultées ; panorama « Les établissements de santé » de la DREES et ScanSanté (ATIH) inaccessibles depuis l’environnement de travail.' },
      { id: 'etablissements_cliniques_ratios', libelle: 'Cliniques privées : produits par catégorie', motif: 'non publié à cette maille dans les sources consultées ; seul le poste p12000 de la CSBM est repris.' },
    ],
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const sortie = construire();
  if (process.argv.includes('--ecrire')) {
    fs.writeFileSync(path.join(RACINE, SORTIE), versTexte(sortie));
    // poids des hôpitaux publics : réécrits dans consommation.json, dont le
    // financement des offreurs est recalculé par l'import des comptes de la santé
    const lire = f => JSON.parse(fs.readFileSync(path.join(RACINE, f), 'utf8'));
    const consommation = lire('data/consommation.json'), agregats = lire('data/agregats.json');
    appliquerPoids(consommation);
    appliquerDetails(consommation);
    appliquer(lireExtrait(), agregats, consommation);
    fs.writeFileSync(path.join(RACINE, 'data/consommation.json'), versTexte(consommation));
    console.log(`${SORTIE}, les poids et les groupes de niveau 2 de data/consommation.json écrits.`);
  } else {
    // Contrôle sans écriture : totaux de parts, écarts de consolidation, poids.
    const ens = sortie.ensembles.find(e => e.id === 'regimes_maladie');
    for (const c of ens.consolidation) console.log(c.annee, c.valeurs);
    for (const a of ANNEES) {
      const s = sortie.organismes.filter(o => o.type === 'regime' && o.parts).reduce((t, o) => t + o.parts.find(p => p.annee === a).valeur, 0);
      console.log(a, 'somme des parts des régimes', r6(s));
    }
    const h = sortie.ensembles.find(e => e.id === 'hopitaux_publics');
    console.log(JSON.stringify(h.poids_appliques.valeurs));
  }
}
