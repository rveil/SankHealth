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
//     sources/drees/cns_financement-2021-2025.csv, lu par ce script.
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
import { lireExtrait, appliquer } from './importer-drees.mjs';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SORTIE = 'data/organismes.json';
export const DATE = '2026-12-06';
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

export const CATEGORIES_ATIH = [
  { id: 'chu', libelle: 'CHU et CHR (AP-HP vraisemblablement comprise)', court: 'CHU et CHR (AP-HP vraisemblablement comprise)', noeuds: ['aphp', 'chu_chr'], ligne: 'dont CHU' },
  { id: 'ch_moins_20', libelle: 'Centres hospitaliers de moins de 20 M€ de produits', court: 'CH < 20 M€', noeuds: ['ch', 'autres_pub'], ligne: 'dont CH<20M' },
  { id: 'ch_20_70', libelle: 'Centres hospitaliers de 20 à 70 M€ de produits', court: 'CH 20-70 M€', noeuds: ['ch', 'autres_pub'], ligne: 'dont 20M<CH<70M' },
  { id: 'ch_70_150', libelle: 'Centres hospitaliers de 70 à 150 M€ de produits', court: 'CH 70-150 M€', noeuds: ['ch', 'autres_pub'], ligne: 'dont 70M<CH<150M' },
  { id: 'ch_plus_150', libelle: 'Centres hospitaliers de plus de 150 M€ de produits', court: 'CH > 150 M€', noeuds: ['ch', 'autres_pub'], ligne: 'dont CH>150M' },
  { id: 'espic_hors_clcc', libelle: 'Établissements privés à but non lucratif hors centres de lutte contre le cancer', court: 'ESPIC hors CLCC', noeuds: ['espic'], ligne: 'dont EBNL hors CLCC' },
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

// ---------------------------------------------------------------------------
// 4. Poids des cinq catégories d'établissements du secteur hospitalier public
// (offreurs aphp, chu_chr, ch, autres_pub, espic) : répartition du poste p11000
// « Soins hospitaliers publics » de la DREES. Remplace les montants 2023 du
// prototype d'origine (sans source) :
//   - parts des trois groupes de catégories dans les produits assurance maladie
//     des notes ATIH 2022 (fourchette : étendue 2021-2022) : statut « calcule » ;
//   - partage interne aux CHU (AP-HP / autres CHU) et aux centres hospitaliers
//     (CH / autres établissements publics) : proportions du prototype, statut
//     « estime », fourchette de ± 25 % de la proportion, non publié dans les
//     sources lues.
// ---------------------------------------------------------------------------

export const POIDS_PROTOTYPE = { aphp: 9.5, chu_chr: 30, ch: 45, autres_pub: 9.2, espic: 6 };
const MARGE_PARTAGE = 0.25;

export function partsGroupes(a) {
  const am = ATIH[a].am, s = CATEGORIES_ATIH.reduce((t, c) => t + am[c.id], 0);
  return { chu: am.chu / s, ch: (am.ch_moins_20 + am.ch_20_70 + am.ch_70_150 + am.ch_plus_150) / s, espic: (am.espic_hors_clcc + am.clcc) / s };
}

const REF_ATIH_GROUPES = 'ATIH, notes d’analyse des comptes financiers 2022 (p. 27 du PDF) et 2021 (p. 21), tableau « Champ complet » de l’annexe 1, colonne « Produits Assurance Maladie » ; voir data/organismes.json, catégories d’établissements.';
const CHAMP_POIDS = 'Les parts sont celles des produits versés par l’assurance maladie (titre 1 des comptes financiers, y compris forfaits et dotations, établissements répondants) ; elles sont appliquées au poste « Soins hospitaliers publics » de la CSBM, qui couvre tous les financeurs et la consommation de soins : les deux champs diffèrent.';

export function poidsHopitaux() {
  const g22 = partsGroupes(2022), g21 = partsGroupes(2021);
  const borne = k => [Math.min(g21[k], g22[k]), Math.max(g21[k], g22[k])];
  const groupe = (k, libelle) => enr({
    valeur: r6(g22[k]), unite: 'part', annee: 2022, statut: 'calcule', source: 'atih_cf_2022', reference: REF_ATIH_GROUPES, date_controle: DATE,
    methode: `Part du groupe « ${libelle} » dans la somme des produits assurance maladie des sept catégories ATIH (CHU ; centres hospitaliers en quatre tranches ; établissements privés à but non lucratif hors et dans les CLCC), en 2022. En 2021 : ${(100 * g21[k]).toFixed(1).replace('.', ',')} %. ${CHAMP_POIDS}`,
  });
  const partage = (cle, libelle) => enr({
    valeur: r6(cle), unite: 'part', annee: 2023, statut: 'estime', source: 'prototype', reference: '', date_controle: null,
    methode: `Partage ${libelle} : proportion des montants 2023 saisis à la main dans le prototype d’origine (${Object.entries(POIDS_PROTOTYPE).map(([k, v]) => `${k} ${String(v).replace('.', ',')}`).join(', ')}), sans source documentée. Partage non publié dans les sources lues. Fourchette : proportion ± 25 % (convention, faute de source).`,
    fourchette: [r6(cle * (1 - MARGE_PARTAGE)), r6(Math.min(1, cle * (1 + MARGE_PARTAGE)))],
  });
  const pChu = POIDS_PROTOTYPE.aphp / (POIDS_PROTOTYPE.aphp + POIDS_PROTOTYPE.chu_chr);
  const pCh = POIDS_PROTOTYPE.autres_pub / (POIDS_PROTOTYPE.ch + POIDS_PROTOTYPE.autres_pub);
  const gChu = groupe('chu', 'CHU (AP-HP vraisemblablement comprise)'), gCh = groupe('ch', 'centres hospitaliers et autres établissements publics'), gEspic = groupe('espic', 'ESPIC, CLCC compris');
  const pc = partage(pChu, 'AP-HP / autres CHU'), pch = partage(pCh, 'autres établissements publics / centres hospitaliers');
  const [cb, hb, eb] = [borne('chu'), borne('ch'), borne('espic')];
  const noteGlobale = 'Partage interne au groupe non publié dans les sources lues.';
  const avec = (valeur, fourchette, libelle, composantes, extra = {}) => ({
    valeur: r6(valeur), unite: 'part', annee: 2022, statut: 'estime', source: 'atih_cf_2022', reference: REF_ATIH_GROUPES, date_controle: null,
    methode: `${libelle} ${CHAMP_POIDS} Fourchette : étendue 2021-2022 de la part du groupe ; pour les offreurs d’un groupe partagé, elle combine aussi la fourchette du partage interne (statut « estime »).`,
    fourchette: fourchette.map(r6), composantes, ...extra,
  });
  return {
    aphp: avec(g22.chu * pChu, [cb[0] * pc.fourchette[0], cb[1] * pc.fourchette[1]], 'Poids de l’AP-HP : part du groupe CHU (ATIH 2022) multipliée par le partage AP-HP / autres CHU du prototype.', [gChu, pc], { note: noteGlobale }),
    chu_chr: avec(g22.chu * (1 - pChu), [cb[0] * (1 - pc.fourchette[1]), cb[1] * (1 - pc.fourchette[0])], 'Poids des autres CHU / CHR : part du groupe CHU (ATIH 2022) multipliée par le complément du partage AP-HP / autres CHU.', [gChu, pc], { note: noteGlobale }),
    ch: avec(g22.ch * (1 - pCh), [hb[0] * (1 - pch.fourchette[1]), hb[1] * (1 - pch.fourchette[0])], 'Poids des centres hospitaliers : part du groupe centres hospitaliers et autres établissements publics (ATIH 2022) multipliée par le complément du partage CH / autres établissements publics.', [gCh, pch], { note: noteGlobale }),
    autres_pub: avec(g22.ch * pCh, [hb[0] * pch.fourchette[0], hb[1] * pch.fourchette[1]], 'Poids des autres établissements publics : part du groupe centres hospitaliers et autres établissements publics (ATIH 2022) multipliée par le partage du prototype ; l’ATIH ne distingue pas cette catégorie.', [gCh, pch], { note: noteGlobale }),
    espic: avec(g22.espic, eb, 'Poids des ESPIC : part des établissements privés à but non lucratif, CLCC compris (ATIH 2022).', [gEspic]),
  };
}

// Remplace, dans la consommation, les poids des offreurs du secteur hospitalier public.
export function appliquerPoids(consommation) {
  const poids = poidsHopitaux();
  for (const o of consommation.offreurs) if (poids[o.id]) o.drees.poids = poids[o.id];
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
  const champRegime = 'Charges nettes de la branche maladie du régime, en millions d’euros convertis en Md€ : charges de droit commun (« PUMa »), déjà comprises dans les charges nettes de la CNAM, et prestations spécifiques du régime ; hors dotations d’équilibrage. Champ de la Commission des comptes de la sécurité sociale, distinct de la part « Sécurité sociale » de la CSBM.';

  const refBase = a => `CCSS, rapport de ${EDITIONS[a].rapport}, colonne ${a} : fiche 4.3, tableau 2, ligne « Charges nettes » (p. ${EDITIONS[a].pages.cnam} du PDF) ; fiche 4.16, tableau 2 (p. ${EDITIONS[a].pages.regimes}) ; fiche 4.16, encadré 1 (p. ${EDITIONS[a].pages.invalidite}).`;
  const recPart = (a, valeur, formule) => enr({
    valeur: r6(valeur), unite: 'part', annee: a, statut: 'calcule', source: EDITIONS[a].source,
    reference: refBase(a), date_controle: DATE, methode: formule,
  });

  // Régime général
  organismes.push({
    id: 'regime_general', libelle: 'Régime général (hors régimes distincts listés) et assurés rattachés à la CNAM', court: 'Régime général', type: 'regime',
    noeuds: ['secu'], noeud_detail: 'amo', caisse: 'cnam',
    champ: 'Reste des charges nettes du compte de la CNAM-Maladie (champ élargi de la PUMa) après déduction des charges « PUMa » des autres régimes de la fiche 4.16 : régime général, sections locales mutualistes, et assurés d’autres régimes rattachés à la CNAM pour le risque maladie (fonctionnaires, Banque de France, etc.). Comprend aussi les transferts aux fonds de l’ONDAM et les charges de gestion de la CNAM, que la source ne ventile pas par régime. Dérivé par soustraction : à lire comme un ordre de grandeur.',
    note: 'À valider par l’auteur : lecture du champ de la PUMa (le compte de la CNAM retrace les charges de droit commun des autres régimes, équilibrés par dotation ; les charges « PUMa » de la fiche 4.16 en sont donc une part, déjà comprise dans les charges de la CNAM). Le montant obtenu par soustraction contient, en plus des prestations du régime général, les transferts aux fonds de l’ONDAM, les charges de gestion de la CNAM et les prestations des assurés rattachés à la CNAM dont le régime n’est pas listé.',
    mesures: ANNEES.map(a => enr({
      valeurs: { charges_cnam: md(CNAM[a].charges), puma_autres_regimes: md(base[a].puma), total: md(base[a].rg) },
      unite: 'Md€', annee: a, statut: 'calcule', source: EDITIONS[a].source,
      reference: `CCSS, rapport de ${EDITIONS[a].rapport}, colonne ${a} : fiche 4.3, tableau 2, ligne « Charges nettes » (p. ${EDITIONS[a].pages.cnam} du PDF) ; fiche 4.16, tableau 2, colonne « PUMA », somme des lignes des régimes (p. ${EDITIONS[a].pages.regimes}).`,
      date_controle: DATE,
      methode: 'Charges nettes de la CNAM-Maladie (champ élargi de la PUMa) moins la somme des charges « PUMa » des autres régimes (fiche 4.16, tableau 2). La différence regroupe le régime général stricto sensu et les assurés rattachés à la CNAM pour la maladie ; les transferts aux fonds de l’ONDAM et les charges de gestion de la CNAM y figurent, faute de ventilation publiée.',
    })),
    parts: ANNEES.map(a => recPart(a, base[a].rg / base[a].total, 'Charges du régime ÷ base de répartition de l’année (charges nettes de la CNAM-Maladie + charges spécifiques des autres régimes + invalidité spécifique classée en branche maladie) ; les parts de tous les régimes totalisent 100 %.')),
  });

  // Autres régimes
  for (const [id, r] of Object.entries(REGIMES)) {
    organismes.push({
      id, libelle: r.libelle, court: r.court, type: 'regime', noeuds: ['secu'], noeud_detail: 'amo', ...(r.caisse ? { caisse: r.caisse } : {}),
      champ: champRegime + (r.libelle.startsWith('Assemblée') || r.libelle === 'Sénat' ? ' Prestations spécifiques seulement : les assurés sont rattachés à la CNAM pour le risque maladie de droit commun.' : ''),
      mesures: ANNEES.map(a => enr({
        valeurs: { puma: md(r[a][0]), specifique: md(r[a][1]), total: md(r[a][2]) },
        unite: 'Md€', annee: a, statut: 'officiel', source: EDITIONS[a].source,
        reference: ref(a, 'regimes', `ligne « ${r.ligne} », colonnes « PUMA », « Spécifique » et « Total »`),
        date_controle: DATE,
      })),
      parts: ANNEES.map(a => recPart(a, (r[a][0] + r[a][1]) / base[a].total, 'Charges du régime (PUMa + spécifique, somme des deux colonnes publiées) ÷ base de répartition de l’année ; les parts de tous les régimes totalisent 100 %.')),
    });
  }

  // Invalidité spécifique
  for (const [id, r] of Object.entries(INVALIDITE)) {
    organismes.push({
      id, libelle: r.libelle, court: r.court, type: 'regime', noeuds: ['secu'], noeud_detail: 'amo',
      champ: 'Pensions d’invalidité servies avant l’âge légal de départ en retraite par un régime vieillesse spécial, classées par analogie avec le régime général dans une branche maladie « fictive » : charges nettes. Ne comprend pas les soins, remboursés par la CNAM.',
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
    id: 'cnam', libelle: 'Caisse nationale de l’assurance maladie et réseau des CPAM', court: 'Cnam / CPAM', type: 'caisse', noeuds: ['secu'], noeud_detail: 'amo',
    champ: 'Compte de la CNAM-Maladie présenté sur le champ élargi de la protection universelle maladie (PUMa) : prestations de droit commun de tous les régimes qui lui sont intégrés financièrement, transferts aux fonds de l’ONDAM, charges de gestion courante. Ce montant recouvre celui du régime général et une partie de celui des autres régimes : ne pas l’additionner avec eux.',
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
    champ: 'Dépenses exécutées du programme 183 « Protection maladie » du budget de l’État au titre de l’aide médicale de l’État : AME de droit commun, soins urgents et autres dispositifs (« Total AME » de la Cour des comptes). Ce sont des crédits exécutés, qui peuvent différer de la dépense effective facturée par l’assurance maladie (en 2023, 1,096 Md€ facturés pour l’AME de droit commun contre 1,076 Md€ exécutés ; en 2025, la note signale des dépenses effectives supérieures aux crédits). Le financeur « administrations publiques centrales et locales » des comptes de la santé (f120) couvre un champ plus large que l’AME.',
    mesures: [enr({
      par_annee: Object.fromEntries(ANNEES.map(a => [a, { droit_commun: r6(AME[a].droit_commun / 1000), soins_urgents: r6(AME[a].soins_urgents / 1000), total_ame: r6(AME[a].total / 1000) }])),
      unite: 'Md€', annee: null, statut: 'officiel', source: 'ccomptes_neb_2025_sante',
      reference: 'Cour des comptes, mission « Santé », note d’analyse de l’exécution budgétaire 2025, tableau n° 11 « Évolution des dépenses d’intervention du programme 183 », colonne « Exécuté » de chaque année, lignes « Dont AME de droit commun », « Dont soins urgents » et « Total AME », p. 37 du PDF.',
      date_controle: DATE,
      note: 'Millésimes 2021 à 2025 issus d’un même tableau. Le « Total AME » comprend aussi les autres dispositifs (autres AME, FIVA) ; il est repris tel que publié.',
    })],
    ecart_champ: enr({
      par_annee: Object.fromEntries(ANNEES.map(a => [a, { total_source: r6(AME[a].total / 1000), montant_noeud: r6(csbm(a, 'p00000', 'f120')), ecart: r6(AME[a].total / 1000 - csbm(a, 'p00000', 'f120')) }])),
      unite: 'Md€', annee: null, statut: 'calcule', source: 'ccomptes_neb_2025_sante',
      reference: 'Cour des comptes, note d’exécution budgétaire 2025 de la mission « Santé », tableau n° 11, p. 37 du PDF. Nœud : ' + REF_DREES('p00000', 'f120'),
      date_controle: DATE,
      methode: 'Total AME exécuté (programme 183) moins financement de la CSBM par les administrations publiques centrales et locales (DREES, f120). Champs différents : l’AME comprend des dépenses hors CSBM (FIVA, autres dispositifs) et la CSBM de l’État comprend d’autres dépenses que l’AME ; l’écart n’est pas rapproché.',
    }),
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

  // AP-HP : non isolable dans les sources consultées
  organismes.push({
    id: 'aphp', libelle: 'AP-HP', court: 'AP-HP', type: 'categorie_etablissements', noeuds: ['aphp'],
    champ: 'Produits versés par l’assurance maladie (titre 1) de l’AP-HP : non relevés.',
    absence: 'non publié à cette maille dans les sources consultées (la note de l’ATIH ne l’isole pas et la rattache vraisemblablement à la catégorie « CHU » ; son compte financier n’a pas pu être consulté)',
    mesures: [],
  });
  organismes.push({
    id: 'cliniques', libelle: 'Cliniques privées', court: 'Cliniques privées', type: 'categorie_etablissements', noeuds: ['cliniques'],
    champ: 'Soins hospitaliers privés de la CSBM (poste p12000), par financeur. Même champ que l’offreur « Cliniques privées » du diagramme ; les comptes financiers de l’ATIH ne couvrent pas les cliniques privées à but lucratif.',
    mesures: [enr({
      par_annee: Object.fromEntries(ANNEES.map(a => [a, { amo: csbm(a, 'p12000', 'f110'), etat: csbm(a, 'p12000', 'f120'), amc: csbm(a, 'p12000', 'f200'), menages: csbm(a, 'p12000', 'f300') }])),
      unite: 'Md€', annee: null, statut: 'officiel', source: 'drees_cns', reference: REF_DREES('p12000 « Soins hospitaliers privés »', 'f110, f120, f200, f300'), date_controle: DATE,
    })],
  });

  // --- ensembles : base, total de la source, écart de champ --------------
  const amoNoeud = a => csbm(a, 'p00000', 'f110');
  const regimesMaladie = {
    id: 'regimes_maladie', libelle: 'Branche maladie, tous régimes de base', noeuds: ['secu'], noeud_detail: 'amo',
    note: 'À valider par l’auteur : la base de répartition (CNAM + charges spécifiques + invalidité spécifique, moins dotations d’équilibrage) retrouve le total publié de la branche maladie à 0,03 Md€ près chaque année, ce qui étaye la lecture du champ de la PUMa.',
    membres: [...new Set(organismes.filter(o => o.type === 'regime').map(o => o.id))],
    champ: 'Charges nettes de la branche maladie tous régimes de base de la CCSS, consolidées (hors doubles comptes entre la CNAM et les autres régimes) : prestations (ONDAM et hors ONDAM), transferts, gestion courante.',
    base: ANNEES.map(a => enr({
      valeurs: { cnam: md(CNAM[a].charges), specifique_autres_regimes: md(base[a].spec), invalidite_specifique: md(base[a].inval), total: md(base[a].total) },
      unite: 'Md€', annee: a, statut: 'calcule', source: EDITIONS[a].source,
      reference: refBase(a),
      date_controle: DATE,
      methode: 'Base de répartition des parts : charges nettes de la CNAM-Maladie (qui comprennent les charges « PUMa » des autres régimes) + charges spécifiques des autres régimes (somme des lignes) + invalidité spécifique classée en branche maladie (somme des lignes). Avant consolidation des dotations d’équilibrage.',
    })),
    total_source: ANNEES.map(a => enr({
      valeurs: { total: md(BRANCHE[a].total) }, unite: 'Md€', annee: a, statut: 'officiel', source: EDITIONS[a].source,
      reference: ref(a, 'branche', 'ligne « Charges nettes »'), date_controle: DATE,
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
        methode: 'Base de répartition moins les dotations d’équilibrage versées par le régime général aux autres régimes (comptées à la fois dans les charges de la CNAM et dans celles des régimes bénéficiaires), comparée au total publié de la branche maladie. L’écart résiduel (révisions, arrondis, autres consolidations) n’est pas expliqué plus avant.',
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
      note: 'Taxe sur les cotisations des contrats complémentaires santé, affectée à la CNAM (recette). Hors prestations : flux des organismes complémentaires vers l’assurance maladie, non compris dans la CSBM.',
    })),
  };

  // --- hôpitaux publics : parts et proposition de poids -------------------
  const proto = Object.values(POIDS_PROTOTYPE).reduce((t, v) => t + v, 0);
  const partsProto = Object.fromEntries(Object.entries(POIDS_PROTOTYPE).map(([id, v]) => [id, r6(v / proto)]));
  const poids = poidsHopitaux();

  const hopitaux = {
    id: 'hopitaux_publics', libelle: 'Secteur hospitalier public et ESPIC', noeuds: ['aphp', 'chu_chr', 'ch', 'autres_pub', 'espic'],
    membres: CATEGORIES_ATIH.map(c => c.id),
    champ: 'Produits versés par l’assurance maladie (titre 1) des établissements publics et privés à but non lucratif répondants, ATIH ; à comparer au financement par la Sécurité sociale du poste « Soins hospitaliers publics » (p11000) de la CSBM.',
    total_source: [2020, 2021, 2022].map(a => enr({
      valeurs: { produits_assurance_maladie: mAtih(a)(ATIH[a].total), dont_publics: mAtih(a)(ATIH[a].publics), dont_ebnl: mAtih(a)(ATIH[a].ebnl) },
      unite: 'Md€', annee: a, statut: 'officiel', source: ATIH[a].source,
      reference: `ATIH, note d’analyse des comptes financiers ${a}, ${ATIH[a].note}, lignes « Publics », « EBNL » et « TOTAL », colonne « Produits Assurance Maladie », p. ${ATIH[a].page} du PDF.`,
      date_controle: DATE,
    })),
    ecart_champ: [2021, 2022].map(a => enr({
      valeurs: { total_source: mAtih(a)(ATIH[a].total), montant_noeud: r6(csbm(a, 'p11000', 'f110')), ecart: r6(mAtih(a)(ATIH[a].total) - csbm(a, 'p11000', 'f110')) },
      unite: 'Md€', annee: a, statut: 'calcule', source: ATIH[a].source,
      reference: `ATIH, note d’analyse des comptes financiers ${a}, p. ${ATIH[a].page} du PDF. Nœud : ${REF_DREES('p11000 « Soins hospitaliers publics »', 'f110', String(a))}`,
      date_controle: DATE,
      methode: 'Produits assurance maladie des établissements publics et privés à but non lucratif répondants (ATIH) moins financement par la Sécurité sociale du poste « Soins hospitaliers publics » (DREES, f110). L’ATIH compte les produits du titre 1, y compris dotations (MIGAC, aide à la contractualisation) et forfaits, sur les établissements répondants ; la DREES compte la consommation de soins de la CSBM du secteur public, ESPIC compris pour la majorité. L’écart n’est pas rapproché ligne à ligne.',
    })),
    poids_avant: enr({
      valeurs: partsProto, unite: 'part', annee: 2023, statut: 'estime', source: 'prototype',
      reference: 'Prototype d’origine : montants 2023 des offreurs aphp, chu_chr, ch, autres_pub et espic de data/consommation.json (drees.poids) avant le lot 5 (commit 170de82), sans référence documentée.', date_controle: null,
      methode: 'Poids de chaque offreur dans la répartition du poste « Soins hospitaliers publics » avant le lot 5 : montants 2023 saisis à la main dans le prototype d’origine, sans source documentée (9,5 ; 30 ; 45 ; 9,2 ; 6), ramenés à leur somme.',
    }),
    poids_appliques: enr({
      valeurs: Object.fromEntries(Object.entries(poids).map(([id, p]) => [id, p.valeur])), unite: 'part', annee: 2022, statut: 'estime', source: 'atih_cf_2022',
      reference: REF_ATIH_GROUPES, date_controle: null,
      methode: 'Poids repris dans data/consommation.json (drees.poids de chaque offreur) : parts ATIH 2022 des groupes CHU, centres hospitaliers et ESPIC, partagées à l’intérieur des deux premiers groupes selon les proportions du prototype (partage non publié dans les sources lues). Voir le détail et les fourchettes dans consommation.json.',
      fourchette: Object.fromEntries(Object.entries(poids).map(([id, p]) => [id, p.fourchette])),
    }),
  };

  // Nom court de l'objet de chaque mesure (clé de lecture pour l'interface).
  const OBJETS = {
    regime: ['charges_nettes_branche_maladie'], categorie_etablissements: ['produits_assurance_maladie'],
    cnam: ['compte_cnam_maladie'], ccmsa: ['charges_regimes_agricoles'], cnsa: ['depenses_branche_autonomie'], etat_ame: ['depenses_ame_executees'],
    cliniques: ['csbm_soins_hospitaliers_prives'], famille_complementaires: ['csbm_prestations', 'csbm_prestations_par_poste'],
  };
  // Libellé court du champ de la mesure principale, et clé(s) de cette mesure (somme) pour l'index.
  const CHAMPS_COURTS = {
    regime_general: ['reste des charges de la Cnam (par soustraction)', ['total']],
    cnracl: ['invalidité spécifique (branche maladie)', ['total']], fonctionnaires_etat: ['invalidité spécifique (branche maladie)', ['total']],
    cnieg: ['invalidité spécifique (branche maladie)', ['total']], fspoeie: ['invalidité spécifique (branche maladie)', ['total']],
    cnam: ['compte de la Cnam-Maladie (champ PUMa)', ['charges_nettes']], ccmsa: ['régimes agricoles (PUMa + spécifique)', ['total']],
    cnsa: ['dépenses de la branche autonomie', ['depenses_branche_autonomie']], etat_ame: ['crédits exécutés du programme 183', ['total_ame']],
    cliniques: ['soins hospitaliers privés de la CSBM', ['amo', 'etat', 'amc', 'menages']],
  };
  for (const o of organismes) {
    const [court, principal] = CHAMPS_COURTS[o.id]
      || (o.type === 'regime' ? ['charges de la branche maladie (PUMa + spécifique)', ['total']]
        : o.type === 'famille_complementaires' ? ['prestations dans la CSBM', ['csbm']]
          : ['produits d’assurance maladie (ATIH, titre 1)', ['produits_assurance_maladie']]);
    o.champ_court = court; o.principal = principal;
  }
  for (const o of organismes) {
    const noms = OBJETS[o.id] || OBJETS[o.type] || [];
    o.mesures = o.mesures.map((m, i) => ({ objet: noms[i] || noms[0], ...m }));
    if (o.comptes_oc) o.comptes_oc = o.comptes_oc.map((m, i) => ({ objet: ['comptes_oc', 'comptes_oc_par_contrat'][i], ...m }));
  }

  return {
    description: "Lecture par organisme (lot 5). Montants des régimes d'assurance maladie obligatoire, des caisses, des familles d'organismes complémentaires et des catégories d'établissements, chacun dans son champ d'origine nommé. Aucun de ces montants n'est la part « Sécurité sociale » ou « organismes complémentaires » de la CSBM : pour se rattacher à un nœud du diagramme, on en tire une part (clé de répartition, statut « calcule ») et l'écart de champ entre le total de la source et le montant du nœud est donné, jamais absorbé (champs ecart_champ). Fichier produit par outils/importer-organismes.mjs ; schéma décrit dans docs/architecture.md § 3.1 et § 3.4.",
    organismes,
    ensembles: [regimesMaladie, complementaires, hopitaux],
    lacunes: [
      { id: 'regimes_ccss_avant_2021', libelle: 'Régimes : avant 2021', motif: 'hors du périmètre demandé (2021 à 2025).' },
      { id: 'regimes_maille_fine', libelle: 'Régime général : ventilation du reste de la CNAM (transferts aux fonds, gestion) et des assurés rattachés', motif: 'non publié à cette maille dans la CCSS.' },
      { id: 'ame_facturation', libelle: 'AME : dépense effective facturée par l’assurance maladie, par année', motif: 'non publié à cette maille dans les sources lues : la note d’exécution budgétaire de la Cour des comptes donne les crédits exécutés, et la facturation seulement pour certaines années.' },
      { id: 'amc_2025', libelle: 'Organismes complémentaires : cotisations, frais de gestion et résultat en 2025', motif: 'non publié : les comptes détaillés de la DREES s’arrêtent à 2024 (rapport annuel publié en décembre 2025).' },
      { id: 'amc_css', libelle: 'Organismes complémentaires : complémentaire santé solidaire par famille', motif: 'non publié à cette maille dans le jeu « comptes détaillés » lu.' },
      { id: 'etablissements_aphp', libelle: 'Établissements : AP-HP isolée des autres CHU', motif: 'non publié à cette maille dans les sources consultées ; compte financier de l’AP-HP (aphp.fr) inaccessible depuis l’environnement de travail.', source: 'aphp_cf_2023' },
      { id: 'etablissements_2023_2025', libelle: 'Établissements : produits par catégorie en 2023, 2024 et 2025', motif: 'notes d’analyse des comptes financiers de l’ATIH postérieures à 2022 non retrouvées sur le site de l’ATIH.' },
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
    appliquer(lireExtrait(), agregats, consommation);
    fs.writeFileSync(path.join(RACINE, 'data/consommation.json'), versTexte(consommation));
    console.log(`${SORTIE} et les poids de data/consommation.json écrits.`);
  } else {
    // Contrôle sans écriture : totaux de parts, écarts de consolidation, poids.
    const ens = sortie.ensembles.find(e => e.id === 'regimes_maladie');
    for (const c of ens.consolidation) console.log(c.annee, c.valeurs);
    for (const a of ANNEES) {
      const s = sortie.organismes.filter(o => o.type === 'regime' && o.parts).reduce((t, o) => t + o.parts.find(p => p.annee === a).valeur, 0);
      console.log(a, 'somme des parts des régimes', r6(s));
    }
    const h = sortie.ensembles.find(e => e.id === 'hopitaux_publics');
    console.log(JSON.stringify(h.poids_appliques.valeurs), JSON.stringify(h.poids_avant.valeurs));
  }
}
