// Modes de financement des offreurs de soins (version 0.15.0).
//
// Source : DREES, Les dépenses de santé en 2025 — Résultats des comptes de la
// santé, édition 2026 (ouvrage complet). Les fiches par offreur décomposent la
// consommation de chacun selon la façon dont il est rémunéré : honoraires,
// contrats et assimilés (forfaits, rémunérations sur objectifs, aides
// conventionnelles, structures d'exercice coordonné…), prise en charge des
// cotisations, forfaits techniques, séjours et séances, produits en sus.
// Les pages utiles sont conservées dans EXTRAIT (pdftotext -layout, une page du
// PDF après l'autre) ; tests/remunerations.test.mjs contrôle que chaque valeur
// ci-dessous figure, dans l'ordre des années, sur la ligne citée de sa page.
//
// Même édition, même champ que le jeu « cns_financement » dont sont tirés les
// montants des offreurs : la somme des modes d'un offreur égale son montant,
// aux arrondis de publication près (au plus TOLERANCE, contrôlé ici).
//
// Règles de calcul du financement de chaque mode, par année et par financeur
// détaillé (Md€) :
//   - « poste » : sous-poste du jeu cns_financement (montants publiés par
//     financeur ; un total « complémentaires et ménages » publié seul est
//     partagé selon la proportion de l'offreur, statut estimé ; un montant
//     négatif publié est mis à zéro et reporté sur le reste) ;
//   - « amo » : rémunération versée par l'Assurance maladie (contrats et
//     assimilés, prise en charge des cotisations : les fiches le disent) ;
//     montant publié, financé par la Sécurité sociale ;
//   - « reste » : le financement de l'offreur moins celui des modes
//     précédents, financeur par financeur. S'il y a plusieurs modes « reste »,
//     ce reste est partagé au prorata de leurs montants publiés, avec la même
//     structure de financement pour chacun (hypothèse : statut estimé).
// Ainsi, la somme des modes égale le financement de l'offreur, financeur par
// financeur. L'écart entre le montant publié des modes « reste » et leur
// montant calculé (arrondis) est contrôlé. Un offreur que les sources ne
// décomposent pas n'a pas de modes : il figure dans LACUNES, avec le motif.
//
// `node outils/importer-remunerations.mjs` affiche les contrôles ;
// `--ecrire` réécrit « modes_remuneration » dans data/consommation.json.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { versTexte } from './json.mjs';
import { lireExtrait, montantsPoste, FINANCEURS_DREES } from './importer-drees.mjs';
import { calculer as calculerEC, MEMBRES as MEMBRES_EC, DATE_CONTROLE_MEMBRES } from './exercice-coordonne.mjs';

// Structures d'exercice coordonné (version 0.31.0) : les offreurs d'origine
// sont diminués de la part des centres de santé et des structures
// territoriales. Le contrôle des totaux publiés se fait sur le montant avant
// retrait ; le mode « transfere » (lignes « Structures territoriales ») sort
// des modes de l'offreur ; la part des centres est retirée des modes « reste »
// (honoraires), faute de ventilation publiée des centres par mode.
let CALC_EC = null;
const retraitEC = id => { CALC_EC = CALC_EC || calculerEC(); return CALC_EC.retraits[id] || null; };
// modes « amo » diminués d'une part des centres (offreur.mode → années)
const CENTRES_RETIRES = {};
const morceauxEC = (id, a, membres) => { CALC_EC = CALC_EC || calculerEC(); return CALC_EC.morceaux.filter(x => x.offreur === id && x.annee === String(a) && membres.includes(x.membre)); };

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SOURCE = 'drees_cns_2026_ouvrage';
export const EXTRAIT = 'sources/drees-fiches/cns-2026-ouvrage-remunerations-extrait.txt';
// Annexe 6 du PLFSS 2026 (financements des établissements de santé en 2024,
// par compartiment, tous secteurs) : version 0.16.0
export const EXTRAIT_PLFSS = 'sources/plfss/plfss-2026-annexe6-extrait.txt';
export const SOURCE_PLFSS = 'plfss_2026_annexe6';
// Dotation socle des MERRI (version 0.19.0) : montant 2024 (classeur de
// l'annexe 6 du PLFSS 2027, feuille « Détail des MIG ») et parts par catégorie
// d'établissement en 2023 (Académie nationale de médecine, 2024).
export const EXTRAIT_MIG = 'sources/plfss/plfss-2027-annexe6-donnees-mig-extrait.txt';
export const EXTRAIT_ANM = 'sources/academie-medecine/academie-medecine-merri-2024-extrait.txt';
// Structure de chaque année (version 0.91) : annexe 6 du PLFSS 2025 (financements 2023), annexe 3 du PLACSS 2025
// (dépenses des établissements en 2025 par secteur tarifaire), rapport IGAS-IGF (produits des hôpitaux publics)
export const EXTRAIT_PLFSS25 = 'sources/plfss/plfss-2025-annexe6-extrait.txt';
export const EXTRAIT_PLACSS = 'sources/plfss/placss-2025-annexe3-etablissements-extrait.txt';
export const EXTRAIT_IGAS = 'sources/igas/igas-igf-2025-produits-extrait.txt';
export const EXTRAITS = { cns: EXTRAIT, plfss: EXTRAIT_PLFSS, anm: EXTRAIT_ANM, plfss25: EXTRAIT_PLFSS25, placss: EXTRAIT_PLACSS, igas: EXTRAIT_IGAS };
export const DATE = '2026-12-07';
export const DATE_EXDG = '2026-12-28';
export const ANNEES = [2021, 2022, 2023, 2024, 2025];
// écart toléré entre la somme publiée des modes et le montant de l'offreur
// (Md€) : arrondis des tableaux au million d'euros
export const TOLERANCE = 0.006;
const FINANCEURS = ['amo', 'etat', 'amc', 'menages'];
const arrondi = x => Math.round(x * 1e6) / 1e6 + 0; // « + 0 » : pas de -0 (identité avec le JSON écrit)

// Ligne d'un tableau : page du PDF de l'ouvrage, début du libellé tel qu'il
// figure sur la ligne des montants (pdftotext), montants 2021 à 2025 (M€).
const L = (page, motif, v, k = 1) => ({ page, motif, v, k });
// ligne de l'annexe 6 du PLFSS : une seule année (2024), M€ à une décimale ;
// i : rang de la valeur retenue dans la ligne (colonne du tableau)
const LP = (page, motif, v, i) => ({ page, motif, v, i, k: 1, extrait: 'plfss', decimales: 1 });

// Groupes de modes (couleur et ordre d'affichage).
export const GROUPES = {
  activite: 'Activité (actes, séjours, produits)',
  forfaits: 'Forfaits et contrats',
  cotisations: 'Prise en charge des cotisations',
};

// Textes communs.
const T = {
  cotisations: 'Prise en charge par l’Assurance maladie d’une partie des cotisations sociales des professionnels conventionnés en secteur 1 (fiches 11 et 12 des comptes de la santé).',
  contratsDef: 'Rémunérations versées directement par l’Assurance maladie, en complément des honoraires (« contrats et assimilés » des comptes de la santé).',
};

// Décompositions par offreur. Pour chaque mode : id, libellé, forme courte,
// groupe, règle (amo, reste, poste), lignes lues (somme, coefficient k) ou
// poste DREES, description (sans chiffre).
export const OFFREURS = [
  {
    offreur: 'mg', reference: 'fiche 11, tableau 1 (p. 90 du PDF) et tableau 2 (p. 92 du PDF)',
    total: L(90, 'généralistes', [10361, 10778, 10846, 11391, 12072]),
    modes: [
      { id: 'honoraires', libelle: 'Honoraires (consultations, visites, actes)', court: 'Honoraires', groupe: 'activite', regle: 'reste', lignes: [L(90, 'Honoraires', [7931, 8147, 8149, 8594, 9143])],
        description: 'Consultations, visites, téléconsultations et actes techniques, dépassements compris, facturés en cabinet libéral ou en centre de santé.' },
      { id: 'fmt', libelle: 'Forfaits médecin traitant (dont FPMT)', court: 'Forfaits médecin traitant', groupe: 'forfaits', regle: 'amo', lignes: [L(92, 'Forfaits médecin traitant', [879, 889, 973, 958, 1014])],
        description: 'Forfaits liés à la fonction de médecin traitant, dont le forfait patientèle médecin traitant (FPMT). ' + T.contratsDef },
      { id: 'rosp', libelle: 'Rémunérations sur objectifs, contrats et intéressement (dont ROSP)', court: 'ROSP et contrats', groupe: 'forfaits', regle: 'amo', lignes: [L(92, 'Rémunérations sur objectifs', [541, 561, 584, 596, 658])],
        description: 'Rémunération sur objectifs de santé publique (ROSP), forfait structure, contrats démographiques et d’intéressement. ' + T.contratsDef },
      { id: 'pds', libelle: 'Permanence des soins', court: 'Permanence des soins', groupe: 'forfaits', regle: 'amo', lignes: [L(92, 'Permanences des soins', [153, 165, 175, 184, 190])],
        description: 'Rémunérations de la permanence des soins ambulatoire (PDSA) : astreintes et régulation. ' + T.contratsDef },
      { id: 'assistants', libelle: 'Aide à l’embauche d’assistants médicaux', court: 'Assistants médicaux', groupe: 'forfaits', regle: 'amo', lignes: [L(92, 'Aide à l\'embauche', [26, 40, 64, 91, 109])],
        description: 'Aide conventionnelle à l’emploi d’un assistant médical. ' + T.contratsDef },
      { id: 'structures', libelle: 'Structures territoriales de santé (CPTS et MSP)', court: 'CPTS et MSP', groupe: 'forfaits', regle: 'amo', lignes: [L(92, 'Structures territoriales', [37, 61, 73, 95, 66])], exercice_coordonne: true, transfere: ['msp', 'cpts'],
        description: 'Rémunérations liées aux maisons de santé pluriprofessionnelles (MSP) et aux communautés professionnelles territoriales de santé (CPTS), notamment au titre de leurs accords conventionnels interprofessionnels (ACI MSP, ACI CPTS), pour la part que les comptes de la santé rattachent aux médecins généralistes. Les comptes de la santé ne publient pas le total de ces accords, toutes professions confondues.' },
      { id: 'experimentations', libelle: 'Expérimentations d’organisations innovantes (article 51)', court: 'Article 51', groupe: 'forfaits', regle: 'amo', lignes: [L(92, 'Expérimentation d\'organisations', [12, 32, 47, 52, 57])], exercice_coordonne: true,
        description: 'Financements des expérimentations d’organisations innovantes en santé (article 51 de la loi de financement de la sécurité sociale pour 2018), pour la part rattachée aux médecins généralistes.' },
      { id: 'protocoles', libelle: 'Protocoles de coopération entre professionnels', court: 'Protocoles de coopération', groupe: 'forfaits', regle: 'amo', lignes: [L(92, 'Protocoles de coopération', [25, 37, 42, 47, 55])], exercice_coordonne: true,
        description: 'Financements des protocoles de coopération entre professionnels de santé, pour la part rattachée aux médecins généralistes. Le dispositif Asalée (coopération entre médecins généralistes et infirmiers) relève de cette catégorie de protocoles ; la fiche ne le nomme pas, et la part de sa subvention comprise dans cette ligne n’est pas publiée (page « Écarts et incohérences »).' },
      { id: 'sas', libelle: 'Service d’accès aux soins (SAS)', court: 'SAS', groupe: 'forfaits', regle: 'amo', lignes: [L(92, 'SAS - Service', [1, 19, 33, 36, 39])],
        description: 'Rémunérations des médecins participant au service d’accès aux soins (régulation et prise en charge des soins non programmés). ' + T.contratsDef },
      { id: 'autres_contrats', libelle: 'Autres contrats et rémunérations assimilées', court: 'Autres contrats', groupe: 'forfaits', regle: 'amo', lignes: [L(92, 'Autres contrats', [19, 18, 20, 19, 19])],
        description: T.contratsDef },
      { id: 'cotisations', libelle: 'Prise en charge des cotisations', court: 'Cotisations', groupe: 'cotisations', regle: 'amo', lignes: [L(90, 'Prise en charge des', [737, 808, 687, 720, 722])], description: T.cotisations },
    ],
    controles: [{ libelle: 'contrats et assimilés (tableau 1 et total du tableau 2)', lignes: [L(90, 'Contrats et assimilés', [1693, 1823, 2010, 2078, 2208]), L(92, 'Contrats et assimilés', [1693, 1823, 2010, 2078, 2208])], modes: ['fmt', 'rosp', 'pds', 'assistants', 'structures', 'experimentations', 'protocoles', 'sas', 'autres_contrats'] }],
  },
  {
    offreur: 'ms', reference: 'fiche 12, tableau 1 (p. 96 du PDF) et tableau 3 (p. 99 du PDF) ; fiche 19, tableau 1 (p. 134 du PDF)',
    total: null, totaux: [L(96, '', [9526, 10012, 10624, 11255, 11784]), L(134, '', [4642, 4850, 5172, 5528, 5761])],
    modes: [
      { id: 'honoraires', libelle: 'Honoraires des spécialistes (hors imagerie)', court: 'Honoraires', groupe: 'activite', regle: 'reste', lignes: [L(96, 'Honoraires', [8898, 9312, 9931, 10508, 11090])],
        description: 'Consultations, visites et actes techniques des médecins spécialistes en ville (cabinet libéral, centre de santé), dépassements compris, hors radiologues et médecins nucléaires.' },
      { id: 'honoraires_imagerie', libelle: 'Honoraires d’imagerie (radiologues, médecine nucléaire)', court: 'Honoraires d’imagerie', groupe: 'activite', regle: 'reste', lignes: [L(134, 'Honoraires', [3109, 3204, 3405, 3559, 3703])],
        description: 'Honoraires des radiologues et des médecins nucléaires (fiche 19 des comptes de la santé).' },
      { id: 'forfaits_techniques', libelle: 'Forfaits techniques d’imagerie', court: 'Forfaits techniques', groupe: 'activite', regle: 'reste', lignes: [L(134, 'Forfaits techniques', [1329, 1427, 1568, 1762, 1867])],
        description: 'Forfaits techniques rémunérant l’équipement lourd (scanner, IRM, tomographie par émission de positons), facturés en sus des honoraires.' },
      { id: 'rosp', libelle: 'Rémunérations sur objectifs, contrats et intéressement', court: 'ROSP et contrats', groupe: 'forfaits', regle: 'amo', lignes: [L(99, 'Rémunérations sur objectifs', [107, 124, 136, 149, 159])],
        description: 'Rémunération sur objectifs de santé publique, forfait structure, contrats démographiques et d’intéressement. ' + T.contratsDef },
      { id: 'structures', libelle: 'Structures territoriales de santé (CPTS et MSP)', court: 'CPTS et MSP', groupe: 'forfaits', regle: 'amo', lignes: [L(99, 'Structures territoriales', [20, 37, 51, 69, 56])], exercice_coordonne: true, transfere: ['msp', 'cpts'],
        description: 'Rémunérations liées aux MSP et aux CPTS, notamment au titre de leurs accords conventionnels interprofessionnels (ACI), pour la part que les comptes de la santé rattachent aux médecins spécialistes.' },
      { id: 'assistants', libelle: 'Aide à l’embauche d’assistants médicaux', court: 'Assistants médicaux', groupe: 'forfaits', regle: 'amo', lignes: [L(99, 'Aide à l\'embauche', [6, 10, 20, 36, 47])],
        description: 'Aide conventionnelle à l’emploi d’un assistant médical. ' + T.contratsDef },
      { id: 'protocoles', libelle: 'Protocoles de coopération entre professionnels', court: 'Protocoles de coopération', groupe: 'forfaits', regle: 'amo', lignes: [L(99, 'Protocoles de coopération', [9, 15, 24, 36, 47])], exercice_coordonne: true,
        description: 'Financements des protocoles de coopération entre professionnels de santé, pour la part rattachée aux médecins spécialistes.' },
      { id: 'rcp', libelle: 'Aide à l’assurance en responsabilité civile professionnelle', court: 'Aide RC professionnelle', groupe: 'forfaits', regle: 'amo', lignes: [L(99, 'Aide à la souscription', [35, 36, 36, 37, 30])],
        description: 'Aide à la souscription d’une assurance en responsabilité civile professionnelle (spécialités à risque). ' + T.contratsDef },
      { id: 'fmt', libelle: 'Forfaits médecin traitant (dont FPMT)', court: 'Forfaits médecin traitant', groupe: 'forfaits', regle: 'amo', lignes: [L(99, 'Forfaits médecin traitant', [30, 30, 32, 10, 10])],
        description: 'Forfaits liés à la fonction de médecin traitant exercée par des spécialistes. ' + T.contratsDef },
      { id: 'autres_contrats', libelle: 'Autres contrats et rémunérations assimilées', court: 'Autres contrats', groupe: 'forfaits', regle: 'amo', lignes: [L(99, 'Autres contrats', [18, 11, 8, 9, 9])], description: T.contratsDef },
      { id: 'contrats_imagerie', libelle: 'Contrats et assimilés de l’imagerie', court: 'Contrats d’imagerie', groupe: 'forfaits', regle: 'amo', lignes: [L(134, 'Contrats et assimilés', [25, 31, 40, 47, 43])],
        description: 'Contrats et assimilés des radiologues et des médecins nucléaires ; la fiche 19 ne les détaille pas par dispositif. ' + T.contratsDef },
      { id: 'cotisations', libelle: 'Prise en charge des cotisations', court: 'Cotisations', groupe: 'cotisations', regle: 'amo', lignes: [L(96, 'Prise en charge des cotisations', [403, 437, 386, 401, 336]), L(134, 'Prise en charge des', [178, 187, 160, 160, 147])], description: T.cotisations + ' Spécialistes et imagerie réunis.' },
    ],
    controles: [{ libelle: 'contrats et assimilés des spécialistes (tableaux 1 et 3)', lignes: [L(96, 'Contrats et assimilés', [225, 263, 307, 346, 358])], modes: ['rosp', 'structures', 'assistants', 'protocoles', 'rcp', 'fmt', 'autres_contrats'] }],
  },
  {
    offreur: 'sage_femmes', reference: 'fiche 13, tableau 1 (p. 104 du PDF)',
    total: L(104, '', [501, 537, 572, 652, 696]),
    modes: [
      { id: 'honoraires', libelle: 'Honoraires', court: 'Honoraires', groupe: 'activite', regle: 'reste', lignes: [L(104, 'Honoraires', [474, 508, 542, 610, 662])], description: 'Actes et consultations des sages-femmes en ville.' },
      { id: 'ivg', libelle: 'IVG médicamenteuses en ville (forfaits)', court: 'IVG en ville', groupe: 'activite', regle: 'reste', lignes: [L(104, '', [2, 3, 4, 5, 6])], description: 'Interruptions volontaires de grossesse médicamenteuses réalisées en ville, rémunérées par forfait.' },
      { id: 'contrats', libelle: 'Contrats et assimilés', court: 'Contrats', groupe: 'forfaits', regle: 'amo', lignes: [L(104, 'Contrats et assimilés', [9, 12, 12, 21, 8])], description: T.contratsDef + ' La fiche 13 ne les détaille pas par dispositif.' },
      { id: 'cotisations', libelle: 'Prise en charge des cotisations', court: 'Cotisations', groupe: 'cotisations', regle: 'amo', lignes: [L(104, '', [16, 14, 13, 16, 19])], description: T.cotisations },
    ],
  },
  {
    offreur: 'dentistes', reference: 'fiche 14, tableau 1 (p. 108 du PDF)',
    total: L(108, 'dentaires', [14386, 14811, 15464, 15961, 16365]),
    modes: [
      { id: 'honoraires', libelle: 'Honoraires (soins, prothèses, orthodontie)', court: 'Honoraires', groupe: 'activite', regle: 'reste', lignes: [L(108, 'Honoraires', [13959, 14300, 14948, 15374, 15819])], description: 'Honoraires des chirurgiens-dentistes, des orthodontistes et des médecins spécialistes des soins dentaires : soins conservateurs et prothèses, dépassements compris.' },
      { id: 'contrats', libelle: 'Contrats et assimilés', court: 'Contrats', groupe: 'forfaits', regle: 'amo', lignes: [L(108, 'Contrats et assimilés', [91, 128, 157, 195, 141])], description: T.contratsDef + ' La fiche 14 ne les détaille pas par dispositif.' },
      { id: 'cotisations', libelle: 'Prise en charge des cotisations', court: 'Cotisations', groupe: 'cotisations', regle: 'amo', lignes: [L(108, '', [336, 382, 359, 391, 405])], description: T.cotisations },
    ],
  },
  {
    offreur: 'ide', reference: 'fiche 15, tableau 1 (p. 117 du PDF)',
    total: L(117, '', [6046, 6084, 5994, 5944, 5830]),
    modes: [
      { id: 'soins', libelle: 'Honoraires : soins infirmiers', court: 'Soins infirmiers', groupe: 'activite', regle: 'reste', lignes: [L(117, 'Soins des infirmières', [4545, 4569, 4507, 4414, 4316])], description: 'Actes infirmiers (soins techniques, bilans de soins infirmiers) facturés en ville.' },
      { id: 'deplacements', libelle: 'Honoraires : frais de déplacement', court: 'Frais de déplacement', groupe: 'activite', regle: 'reste', lignes: [L(117, 'Frais de déplacement', [1149, 1157, 1126, 1203, 1147])], description: 'Indemnités forfaitaires et kilométriques de déplacement au domicile des patients.' },
      { id: 'contrats', libelle: 'Contrats et assimilés', court: 'Contrats', groupe: 'forfaits', regle: 'amo', lignes: [L(117, 'Contrats et assimilés', [70, 91, 145, 116, 146])], description: T.contratsDef + ' La fiche 15 ne les détaille pas par dispositif.' },
      { id: 'cotisations', libelle: 'Prise en charge des cotisations', court: 'Cotisations', groupe: 'cotisations', regle: 'amo', lignes: [L(117, '', [282, 267, 215, 211, 220])], description: T.cotisations },
    ],
  },
  {
    offreur: 'mk', reference: 'fiche 16, tableau 1 (p. 120 du PDF)',
    total: L(120, '', [5235, 5472, 5906, 6399, 6696]),
    modes: [
      { id: 'honoraires', libelle: 'Honoraires', court: 'Honoraires', groupe: 'activite', regle: 'reste', lignes: [L(120, 'Honoraires', [5031, 5203, 5677, 6094, 6429])], description: 'Actes de masso-kinésithérapie facturés en ville.' },
      { id: 'contrats', libelle: 'Contrats et assimilés', court: 'Contrats', groupe: 'forfaits', regle: 'amo', lignes: [L(120, 'Contrats et assimilés', [48, 59, 71, 95, 64])], description: T.contratsDef + ' La fiche 16 ne les détaille pas par dispositif.' },
      { id: 'cotisations', libelle: 'Prise en charge des cotisations', court: 'Cotisations', groupe: 'cotisations', regle: 'amo', lignes: [L(120, '', [155, 210, 157, 210, 203])], description: T.cotisations },
    ],
  },
  {
    offreur: 'labos', reference: 'fiche 18, tableau 1 (p. 130 du PDF)',
    total: L(130, '', [4903, 4841, 5018, 4959, 4896]),
    modes: [
      { id: 'analyses', libelle: 'Analyses et prélèvements (actes)', court: 'Analyses et prélèvements', groupe: 'activite', regle: 'reste', lignes: [L(130, 'Analyses et prélèvements', [4878, 4813, 4992, 4932, 4877])], description: 'Actes de biologie médicale et d’anatomo-cytopathologie, rémunérés à l’acte selon la nomenclature.' },
      { id: 'contrats', libelle: 'Contrats et assimilés', court: 'Contrats', groupe: 'forfaits', regle: 'amo', lignes: [L(130, 'Contrats et assimilés', [5, 5, 6, 6, 3])], description: T.contratsDef },
      { id: 'cotisations', libelle: 'Prise en charge des cotisations', court: 'Cotisations', groupe: 'cotisations', regle: 'amo', lignes: [L(130, '', [21, 23, 21, 21, 16])], description: T.cotisations },
    ],
  },
  {
    offreur: 'transports', reference: 'fiche 20, tableau 1 (p. 137 du PDF) et tableau 2 (p. 139 du PDF)',
    total: L(137, '', [5649, 6079, 6710, 6872, 6867]),
    modes: [
      { id: 'trajets', libelle: 'Trajets (tarifs des transports)', court: 'Trajets', groupe: 'activite', regle: 'reste', lignes: [L(137, 'Trajets', [5456, 5689, 5936, 6203, 6267])], description: 'Transports facturés au trajet : ambulances, véhicules sanitaires légers, taxis conventionnés.' },
      { id: 'garde', libelle: 'Indemnités de garde ambulancière', court: 'Garde ambulancière', groupe: 'forfaits', regle: 'amo', lignes: [L(139, 'Indemnités de garde', [135, 274, 544, 554, 572])], description: 'Indemnités de garde ambulancière et dispositif des transports urgents pré-hospitaliers qui les remplace depuis 2022.' },
      { id: 'aide_ars', libelle: 'Aide transitoire des agences régionales de santé', court: 'Aide des ARS', groupe: 'forfaits', regle: 'amo', lignes: [L(139, 'Aide transitoire', [54, 112, 192, 88, 0])], description: 'Aide transitoire versée par les agences régionales de santé aux entreprises de transport sanitaire. Rattachée à la Sécurité sociale comme les autres contrats (hypothèse : le financeur n’est pas précisé par la fiche).' },
      { id: 'bonne_pratique', libelle: 'Contrats de bonne pratique', court: 'Bonne pratique', groupe: 'forfaits', regle: 'amo', lignes: [L(139, 'Contrats de bonne pratique', [3, 4, 36, 26, 28])], description: T.contratsDef },
      { id: 'autres_contrats', libelle: 'Autres contrats et rémunérations assimilées', court: 'Autres contrats', groupe: 'forfaits', regle: 'amo', lignes: [L(139, 'Autres contrats', [1, 1, 1, 1, 0])], description: T.contratsDef },
    ],
    controles: [{ libelle: 'contrats et assimilés (tableaux 1 et 2)', lignes: [L(137, 'Contrats et assimilés', [193, 390, 774, 669, 600]), L(139, 'Contrats et assimilés', [193, 390, 774, 669, 600])], modes: ['garde', 'aide_ars', 'bonne_pratique', 'autres_contrats'] }],
  },
  {
    offreur: 'pharmacies', reference: 'fiche 21, tableau 1 (p. 144 du PDF) ; jeu cns_financement, poste p31200',
    total: L(144, 'Ensemble', [30883, 32344, 33167, 34494, 34947]),
    modes: [
      { id: 'medicaments', libelle: 'Médicaments remboursables (prix et marges, nets des remises)', court: 'Médicaments remboursables', groupe: 'activite', regle: 'reste',
        lignes: [L(144, 'Médicaments remboursables', [28304, 29522, 30288, 31490, 31894]), L(144, 'dont honoraires de dispensation', [3929, 4076, 4115, 4182, 4206], -1)],
        description: 'Médicaments remboursables délivrés en officine ou rétrocédés par les pharmacies hospitalières : prix fabricant, marges réglementées de distribution et taxes, nets des remises conventionnelles et d’accès dérogatoire versées par les laboratoires (calculé : médicaments remboursables moins les honoraires de dispensation).' },
      { id: 'dispensation', libelle: 'Honoraires de dispensation', court: 'Honoraires de dispensation', groupe: 'activite', regle: 'reste', lignes: [L(144, 'dont honoraires de dispensation', [3929, 4076, 4115, 4182, 4206])], description: 'Honoraires de dispensation des pharmaciens d’officine (par conditionnement, par ordonnance, selon l’âge du patient et la nature des médicaments).' },
      { id: 'forfaits', libelle: 'Rémunérations forfaitaires et actes des pharmaciens', court: 'Forfaits et actes', groupe: 'forfaits', regle: 'reste', lignes: [L(144, 'Rémunérations forfaitaires et actes', [224, 223, 227, 245, 253])],
        description: 'Rémunérations forfaitaires (dont rémunération sur objectifs de santé publique) et actes des pharmaciens (vaccination, entretiens). Ligne agrégée retenue : en 2021, les deux lignes détaillées du tableau ne totalisent pas cette ligne.' },
      { id: 'non_remboursables', libelle: 'Médicaments non remboursables', court: 'Non remboursables', groupe: 'activite', regle: 'poste', postes: ['p31200'], lignes: [L(144, 'Médicaments non remboursables', [2355, 2598, 2652, 2760, 2800])], description: 'Médicaments non remboursables, à prix libre, payés par les ménages et les organismes complémentaires.' },
    ],
  },
  {
    offreur: 'cliniques', reference: 'fiche 9, tableau 3 (p. 77 du PDF) ; jeu cns_financement, postes p12100 à p12500',
    total: L(77, 'Ensemble', [24151, 24977, 26480, 27184, 27904]),
    modes: [
      { id: 'mco', libelle: 'Séjours et séances MCO (GHS)', court: 'Séjours MCO', groupe: 'activite', regle: 'poste', postes: ['p12220'], lignes: [L(77, 'MCO', [10924, 10894, 11549, 11330, 11516])], description: 'Séjours de médecine, chirurgie, obstétrique et odontologie, payés par groupe homogène de séjours (GHS, tarification à l’activité), forfaits annuels et dotations compris.' },
      { id: 'smr', libelle: 'Soins médicaux et de réadaptation', court: 'SMR', groupe: 'activite', regle: 'poste', postes: ['p12250'], lignes: [L(77, 'SMR', [2308, 2636, 2709, 3112, 3234])], description: 'Séjours de soins médicaux et de réadaptation (prix de journée et modèle de financement mixte depuis 2023).' },
      { id: 'psy', libelle: 'Psychiatrie', court: 'Psychiatrie', groupe: 'activite', regle: 'poste', postes: ['p12240'], lignes: [L(77, 'PSY', [953, 990, 1029, 1072, 1092])], description: 'Séjours de psychiatrie (prix de journée, puis dotations du modèle de financement de 2022).' },
      { id: 'had', libelle: 'Hospitalisation à domicile', court: 'HAD', groupe: 'activite', regle: 'poste', postes: ['p12210'], lignes: [L(77, 'HAD', [859, 918, 1018, 1130, 1131])], description: 'Séjours d’hospitalisation à domicile, payés par groupe homogène de tarifs (GHT).' },
      { id: 'dialyse', libelle: 'Séances de dialyse', court: 'Dialyse', groupe: 'activite', regle: 'poste', postes: ['p12230'], lignes: [L(77, 'Dialyse', [1400, 1451, 1505, 1531, 1545])], description: 'Séances et forfaits de dialyse des centres privés.' },
      { id: 'medicaments_sus', libelle: 'Médicaments en sus', court: 'Médicaments en sus', groupe: 'activite', regle: 'poste', postes: ['p12300'], lignes: [L(77, 'Médicaments en sus', [669, 719, 786, 887, 903])], description: 'Médicaments de la liste en sus, remboursés en plus du GHS, nets des remises conventionnelles.' },
      { id: 'dm_sus', libelle: 'Dispositifs médicaux en sus', court: 'DM en sus', groupe: 'activite', regle: 'poste', postes: ['p12100'], lignes: [L(77, 'Dispositifs médicaux', [861, 914, 970, 977, 1021])], description: 'Dispositifs médicaux implantables de la liste en sus, remboursés en plus du GHS.' },
      { id: 'cures', libelle: 'Cures thermales (forfaits)', court: 'Cures thermales', groupe: 'activite', regle: 'poste', postes: ['p12500'], lignes: [L(77, 'Cures thermales', [219, 299, 346, 371, 371])], description: 'Forfaits de surveillance médicale et de soins thermaux.' },
      { id: 'honoraires', libelle: 'Honoraires des praticiens', court: 'Honoraires des praticiens', groupe: 'activite', regle: 'reste', lignes: [L(77, 'Honoraires des praticiens', [5644, 5834, 6268, 6451, 6732])], description: 'Honoraires des praticiens libéraux exerçant en clinique (médecins, biologistes, kinésithérapeutes…), dépassements compris.' },
      { id: 'contrats', libelle: 'Contrats et assimilés des praticiens', court: 'Contrats', groupe: 'forfaits', regle: 'amo', lignes: [L(77, 'Contrats et assimilés', [169, 168, 169, 195, 229])], description: T.contratsDef + ' Praticiens libéraux exerçant en clinique.' },
      { id: 'cotisations', libelle: 'Prise en charge des cotisations', court: 'Cotisations', groupe: 'cotisations', regle: 'amo', lignes: [L(77, '', [146, 154, 131, 129, 130])], description: T.cotisations + ' Praticiens libéraux exerçant en clinique.' },
    ],
  },
];


// ---- Hôpitaux publics et ESPIC (secteur ex-DG), versions 0.16.0 et 0.91 ------
// Les comptes de la santé valorisent les soins hospitaliers publics au coût de
// production, sans ventilation par mode. La ventilation est estimée, année par
// année (version 0.91 ; la structure de 2024 valait jusque-là pour toutes), à
// partir des financements de l'Assurance maladie :
//   - 2023 et 2024 : annexes 6 des PLFSS 2025 et 2026, financements par
//     compartiment, tous secteurs ; on en retire la part des cliniques ;
//   - 2024 et 2025 : séjours, produits en sus et activité SMR du seul secteur
//     ex-DG (PLACSS 2025, annexe 3, tableau 7 : constat 2025, et 2024 par le
//     taux d'évolution publié) ; dotations de 2025 : annexe 6 du PLFSS 2027 ;
//   - 2021 : structure de 2023, ramenée à 2021 par l'évolution des comptes des
//     hôpitaux publics, compte par compte (rapport IGAS-IGF, tableau 8) ;
//   - 2022 : moyenne de 2021 et de 2023, faute de source (année « reportée »).
// Part des cliniques : comptes de la santé (financement Sécurité sociale de
// leurs modes). Leurs séjours y comprennent leurs dotations (urgences, MIGAC,
// forfaits, qualité) : seule la part « tarifs » du secteur ex-OQN (PLACSS) est
// retirée des séjours, le reste l'est des dotations, au prorata. Jusqu'à la
// version 0.90, tout l'était des séjours, sous-estimés d'environ 3 Md€ en 2024.
// Hypothèses (méthode de chaque mode) : actes et consultations externes
// comptés entièrement dans le secteur ex-DG ; même structure pour les trois
// offreurs (CHU et CHR, centres hospitaliers, ESPIC), hors dotation socle des
// MERRI ; elle s'applique au financement par la Sécurité sociale (amo) de chaque
// offreur. Le financement par l'État et les collectivités, et celui des
// complémentaires et des ménages, forment deux modes à part, repris tels quels
// des comptes de la santé.
export const ANNEE_STRUCTURE = 2024;
export const ANNEXE6 = {
  mco: LP(20, 'Total', [9158.4, 3446.4, 236.2, 491.2, 395.2, 51123.1, 5301.0, 11752.4]),
  smr: LP(21, 'Total', [4349.4, 103.4, 1023.8, 91.1, 5338.8, 5.4, 44.1]),
  psy: LP(22, 'Total dotations régionales', [9228.5, 40.9, 326.1, 13.0, 505.8, 113.6, 2470.4, 18.3]),
};
const LE = (extrait, page, motif, v, decimales) => ({ page, motif, v, k: 1, extrait, decimales });
// Financements 2023 (annexe 6 du PLFSS 2025) : mêmes colonnes qu'en 2024 en MCO (sans distinguer la HAD) et en
// psychiatrie ; SMR avant la réforme (DAF, MIGAC, IFAQ, dotation modulée, prix de journée, actes externes)
export const ANNEXE6_2023 = {
  mco: LE('plfss25', 16, 'Total', [11334.4, 3241.3, 220.1, 492.1, 310.5, 51139.2, 4977.2, 10389.8], 1),
  smr: LE('plfss25', 19, 'Total', [6808.8, 625.5, 91.2, 959.9, 2311.4, 1.3], 1),
  psy: LE('plfss25', 21, 'Total dotations régionales', [8795.8, 51.7, 317.9, 15.9, 718.5, 113.6, 2362.6, 20.0], 1),
};
// Dépenses des établissements en 2025 (PLACSS 2025, annexe 3, tableau 7) : objectif voté, objectif rectifié,
// constat provisoire (retenu, rang 2) ; taux d'évolution à périmètre constant depuis 2024 (%)
export const PLACSS_2025 = {
  tarifs_dg: { ...LE('placss', 14, 'Part tarifs ex-DG', [48183, 48576, 48487], 0), taux: 3.3 },
  sus_dg: { ...LE('placss', 14, 'Liste en sus ex-DG', [5771, 5635, 5703], 0), taux: 0.8 },
  smr_dg: { ...LE('placss', 14, 'Activité', [4350, 4368, 4367], 0), taux: 6.9 },
  smr_sus_dg: { ...LE('placss', 14, 'LeS', [42, 57, 52], 0), taux: 22.1 },
  tarifs_oqn: { ...LE('placss', 14, 'Part tarifs ex-OQN', [12068, 11962, 11914], 0), taux: 2.1 },
  smr_oqn: { ...LE('placss', 14, 'SMR ex-OQN', [1602, 1563, 1555], 0), taux: 11.8 },
};
const constat = (cle, annee) => { const l = PLACSS_2025[cle]; return annee === 2025 ? l.v[2] : l.v[2] / (1 + l.taux / 100); };
// Produits des établissements publics de santé (rapport IGAS-IGF, annexe I, tableau 8, M€) : 2019, 2021, 2023
export const COMPTES_EPS = {
  sejours: LE('igas', 116, '73111', [28388, 30945, 33057], 0),
  medicaments: LE('igas', 116, '73112', [3053, 3993, 5551], 0),
  dispositifs: LE('igas', 116, '73113', [959, 1020, 1108], 0),
  forfaits: LE('igas', 116, '73114', [1316, 2803, 3465], 0),
  smr: LE('igas', 116, '73115', [563, 648, 4262], 0),
  psy: LE('igas', 116, '73117', [11278, 12638, 10505], 0),
  migac: { ...LE('igas', 116, '73118', [6199, 10075, 9898], 0), coupe: true }, // montants sur la ligne suivante
  ace: LE('igas', 116, '7312', [4113, 4252, 4455], 0),
};
// Déficit global des hôpitaux publics (Md€ ; DREES, comptes de la santé 2026, p. 87 du PDF) : contrôle du total ex-DG
export const DEFICITS = { 2023: 2.4, 2024: 2.9, 2025: 2.3 };
// Années dont la structure ne vient pas d'une source de l'année
export const REPORTS_EXDG = { 2022: 'moyenne de 2021 et de 2023' };
// Dotation socle des MERRI : seul compartiment réparti différemment entre les
// trois offreurs, selon les parts des catégories d'établissements en 2023 ;
// SSA (hôpitaux des armées) exclu, parts normalisées sur les autres.
export const SOCLE_MERRI = { ligne: 3, motif: 'Dotation socle de financement des activités de recherche, d\'enseignement et d\'innovation', v: 2016.7, annee: 2024 };
export const PARTS_SOCLE = LP(3, 'Total', [81.1, 8.1, 3.3, 2.5, 2.3, 1.4, 0.8, 0.4], undefined);
PARTS_SOCLE.extrait = 'anm';
PARTS_SOCLE.colonnes = ['CHR/U', 'CLCC', 'EBNL', 'CH', 'GCS', 'GHT', 'SSA', 'CHS'];
PARTS_SOCLE.annee = 2023;
PARTS_SOCLE.total = 1921;
export const RATTACHEMENT_SOCLE = { chu_chr: ['CHR/U'], ch: ['CH', 'CHS', 'GHT', 'GCS'], espic: ['CLCC', 'EBNL'] };
export function partSocle(offreurId) {
  const p = c => PARTS_SOCLE.v[PARTS_SOCLE.colonnes.indexOf(c)];
  const inclus = Object.values(RATTACHEMENT_SOCLE).flat();
  return somme(RATTACHEMENT_SOCLE[offreurId].map(p)) / somme(inclus.map(p));
}
// Écart de champ (version 0.19.0) : les comptes de la santé estiment les
// soins hospitaliers publics par les coûts, déficit compris (p. 218 et 227 du
// PDF de l'ouvrage) ; déficit global des hôpitaux publics en 2024 (p. 87).
export const DEFICIT_HP = { page: 87, motif: 'hôpitaux publics s\'est accentué et a atteint', suite: '2,9 milliards d’euros (après 2,4 milliards en 2023)', annee: 2024, v: 2.9 };
export const CITATIONS_ECART = [
  { page: 218, texte: 'Les soins financés par déficit hospitalier sont inclus' },
  { page: 218, texte: 'Dans l’Ondam les dépenses de soins hospitaliers publics correspondent aux ver-' },
  { page: 227, texte: 'Dans les comptes de la santé, la part financée par la Sécurité sociale intègre donc le déficit' },
];
// MERRI (version 0.19.0) : seul ordre de grandeur publié de la part des CHU,
// cité sans être appliqué (choix de l'auteur).
export const EXTRAIT_MERRI = 'sources/ccomptes/role-chu-2017-extrait.txt';
export const MERRI_CHU = { page: 9, texte: 'dont la très grande majorité (73 %) est versée aux CHU', annee: 2016, total: 3.5, part: 0.73 };
// Annexe 6 du PLFSS 2027 (financements 2025) : dotations et actes externes, tous secteurs (tableaux en image,
// lus sur l'image : sources/plfss). Ses colonnes « Séjours » et « Produits en sus » ne portent que sur le secteur
// ex-DG (séjours et actes externes : 48,3 Md€, contre 48,5 Md€ dans le PLACSS) : le constat du PLACSS est préféré.
export const ANNEXE6_2027 = {
  mco: { objectifs: 1139.2, missions: 8984.8, daf: 414.6, urgences: 3454.8, urgences_qualite: 86.3, forfaits: 237.0, ifaq: 492.2, sejours: 42861.4, ace: 5462.2, en_sus: 9711.4 },
  smr: { migac: 983.6, populationnelle: 4237.5, pediatrique: 229.7, plateaux: 105.2, ifaq: 91.2, sejours: 4347.3, ace: 6.7, en_sus: 52.1 },
  psy: { populationnelle: 9465.1, nouvelles: 30.1, specifiques: 334.0, recherche: 13.3, transformation: 674.3, ifaq: 113.5, file_active: 2527.0, codage: 20.7 },
};
export const REMISES_PUBLIC = L(70, 'Remises conventionnelles', [-1668, -2280, -3081, -3335, -3673]);
const somme = arr => arr.reduce((s, x) => s + x, 0);
const val = (l, i) => l.v[i];
// Composantes ex-DG d'une année (M€), avant parts : { id: montant }.
export function composantesExDG(consommation, annee = ANNEE_STRUCTURE) {
  const g = (consommation.modes_remuneration && consommation.modes_remuneration.groupes || []).find(x => x.offreur === 'cliniques');
  if (!g) throw new Error('modes des cliniques absents : écrire d’abord les modes des autres offreurs');
  const am = (id, a = annee) => 1000 * g.modes.find(m => m.id === id).financement.par_annee[a].amo;
  const tarifees = a => am('mco', a) + am('had', a) + am('dialyse', a);
  if (annee === 2022) {
    const x = composantesExDG(consommation, 2021), y = composantesExDG(consommation, 2023);
    return Object.fromEntries(Object.keys(x).map(k => [k, (x[k] + y[k]) / 2]));
  }
  if (annee === 2021) {
    const y = composantesExDG(consommation, 2023), C = COMPTES_EPS, k = (...ids) => somme(ids.map(i => C[i].v[1])) / somme(ids.map(i => C[i].v[2]));
    const remises = a => REMISES_PUBLIC.v[ANNEES.indexOf(a)];
    return {
      sejours: y.sejours * k('sejours'), ace: y.ace * k('ace'), migac: y.migac * k('migac'),
      urgences: y.urgences * k('forfaits'), forfaits: y.forfaits * k('forfaits'), ifaq: y.ifaq * k('forfaits'),
      // montants bruts des comptes, remises de chaque année déduites
      en_sus: (y.en_sus - remises(2023)) * k('medicaments', 'dispositifs') + remises(2021),
      // en 2021, l'essentiel du SMR est compté avec la psychiatrie (dotation annuelle de financement) : évolution commune
      smr: y.smr * k('smr', 'psy'), psy: y.psy * k('smr', 'psy'),
    };
  }
  // part des cliniques dans les dotations MCO : leurs séjours des comptes de la santé, moins leur part « tarifs »
  // (2023 : même proportion qu'en 2024), répartie entre les compartiments au prorata
  const tarifsOqn = annee === 2023 ? tarifees(2023) * constat('tarifs_oqn', 2024) / tarifees(2024) : constat('tarifs_oqn', annee);
  const dotationsCliniques = tarifees(annee) - tarifsOqn;
  let D, r;
  if (annee === 2025) {
    const { mco, smr, psy } = ANNEXE6_2027;
    D = { migac: mco.objectifs + mco.missions, urgences: mco.urgences + mco.urgences_qualite, forfaits: mco.forfaits + mco.daf, ifaq: mco.ifaq + smr.ifaq + psy.ifaq };
    r = { ace: mco.ace, dotationsSmr: smr.migac + smr.populationnelle + smr.pediatrique + smr.plateaux, psy: somme(Object.values(psy)) - psy.ifaq };
  } else {
    const { mco, smr, psy } = annee === 2023 ? ANNEXE6_2023 : ANNEXE6;
    D = { migac: val(mco, 0), urgences: val(mco, 1), forfaits: val(mco, 2) + val(mco, 4), ifaq: val(mco, 3) + val(smr, annee === 2023 ? 2 : 3) + val(psy, 5) };
    r = { ace: val(mco, 6), dotationsSmr: annee === 2023 ? null : val(smr, 0) + val(smr, 1) + val(smr, 2), psy: somme(psy.v) - val(psy, 5) };
  }
  const garde = 1 - dotationsCliniques / somme(Object.values(D));
  const dotations = Object.fromEntries(Object.entries(D).map(([k, v]) => [k, v * garde]));
  const psyDg = r.psy - am('psy');
  if (annee === 2023) {
    const { mco, smr } = ANNEXE6_2023;
    return {
      sejours: val(mco, 5) - tarifsOqn, ace: r.ace, ...dotations,
      en_sus: val(mco, 7) - am('medicaments_sus') - am('dm_sus') + REMISES_PUBLIC.v[ANNEES.indexOf(2023)],
      smr: somme(smr.v) - val(smr, 2) - am('smr'), psy: psyDg,
    };
  }
  return {
    sejours: constat('tarifs_dg', annee) - r.ace, ace: r.ace, ...dotations,
    en_sus: constat('sus_dg', annee) + constat('smr_sus_dg', annee),
    smr: r.dotationsSmr - (am('smr') - constat('smr_oqn', annee)) + constat('smr_dg', annee), psy: psyDg,
  };
}
// Ce que lit chaque composante, pour la méthode de son mode.
const FORMULES = {
  sejours: 'séjours et suppléments MCO et HAD, dialyse comprise. 2024 et 2025 : part « tarifs » du secteur ex-DG (PLACSS 2025), moins les actes externes ; 2023 : tous secteurs (annexe 6), moins la part « tarifs » des cliniques ; 2021 : évolution du compte 73111',
  ace: 'actes et consultations externes MCO (annexes 6), comptés entièrement dans le secteur ex-DG (hypothèse : en clinique, les consultations sont des honoraires de praticiens libéraux) ; 2021 : évolution du compte 7312',
  en_sus: 'produits de santé financés en sus, nets des remises. 2024 et 2025 : liste en sus du secteur ex-DG, SMR compris (PLACSS 2025) ; 2023 : tous secteurs (annexe 6), moins les cliniques et les remises du secteur hospitalier public (fiche 8 des comptes de la santé, tableau 1, p. 70) ; 2021 : évolution des comptes 73112 et 73113, remises de 2021 déduites',
  migac: 'missions d’intérêt général et aides à la contractualisation MCO (en 2025, dotations « objectifs de santé publique » et « missions spécifiques »), moins la part estimée des cliniques ; 2021 : évolution du compte 73118',
  urgences: 'dotations des urgences, moins la part estimée des cliniques ; 2021 : évolution du compte 73114 (forfaits et dotations annuels)',
  forfaits: 'forfaits annuels et dotation annuelle de financement MCO (établissements des outre-mer), moins la part estimée des cliniques ; 2021 : évolution du compte 73114',
  ifaq: 'incitation financière à l’amélioration de la qualité en MCO, en SMR et en psychiatrie, moins la part estimée des cliniques ; 2021 : évolution du compte 73114',
  smr: 'dotations SMR moins celles des cliniques, et activité SMR du secteur ex-DG (PLACSS 2025) en 2024 et 2025 ; 2023 : tous financements SMR (annexe 6), moins les cliniques ; hors IFAQ et molécules en sus. La réforme de juillet 2023 change la composition du mode, non son champ ; 2021 : évolution commune du SMR et de la psychiatrie dans les comptes des hôpitaux publics',
  psy: 'dotations de psychiatrie hors IFAQ (annexes 6), moins le financement Sécurité sociale de la psychiatrie des cliniques ; 2021 : évolution commune du SMR et de la psychiatrie dans les comptes des hôpitaux publics',
};
const MODES_EXDG = [
  { id: 'sejours', libelle: 'Séjours et séances MCO, HAD et dialyse (GHS, GHT)', court: 'Séjours (GHS)', groupe: 'activite', description: 'Séjours de médecine, chirurgie, obstétrique, payés par groupe homogène de séjours (tarification à l’activité), hospitalisation à domicile (groupes homogènes de tarifs) et séances de dialyse, suppléments et sécurisation modulée à l’activité compris.' },
  { id: 'ace', libelle: 'Actes et consultations externes', court: 'Consultations externes', groupe: 'activite', description: 'Consultations et actes réalisés à l’hôpital sans hospitalisation, facturés à l’acte, y compris les passages aux urgences non suivis d’hospitalisation.' },
  { id: 'en_sus', libelle: 'Médicaments et dispositifs en sus (nets des remises)', court: 'Produits en sus', groupe: 'activite', description: 'Médicaments et dispositifs médicaux de la liste en sus, remboursés en plus du GHS, nets des remises conventionnelles et d’accès dérogatoire versées par les laboratoires.' },
  { id: 'migac', libelle: 'Missions d’intérêt général et aide à la contractualisation (MIGAC, dont MERRI)', court: 'MIGAC', groupe: 'forfaits', description: 'Dotations finançant les missions d’intérêt général (dont l’enseignement, la recherche, le rôle de recours et l’innovation : MERRI) et les aides à la contractualisation, en médecine, chirurgie, obstétrique.' },
  { id: 'urgences', libelle: 'Dotations des urgences (populationnelle et qualité)', court: 'Dotations urgences', groupe: 'forfaits', description: 'Dotation populationnelle et compartiment qualité du financement des structures de médecine d’urgence (réforme de 2021).' },
  { id: 'forfaits', libelle: 'Forfaits annuels et autres dotations MCO', court: 'Forfaits annuels', groupe: 'forfaits', description: 'Forfaits annuels (coordination des prélèvements et greffes, activités isolées, maladie rénale chronique) et dotation annuelle de financement des établissements MCO des outre-mer.' },
  { id: 'ifaq', libelle: 'Incitation financière à l’amélioration de la qualité (IFAQ)', court: 'IFAQ', groupe: 'forfaits', description: 'Dotation versée selon les résultats des établissements en matière de qualité et de sécurité des soins, en MCO, SMR et psychiatrie.' },
  { id: 'smr', libelle: 'Soins médicaux et de réadaptation (séjours et dotations)', court: 'SMR', groupe: 'forfaits', description: 'Financement mixte des soins médicaux et de réadaptation depuis juillet 2023 : séjours (environ la moitié), dotation populationnelle, plateaux techniques spécialisés et MIGAC.' },
  { id: 'psy', libelle: 'Psychiatrie (dotations)', court: 'Psychiatrie', groupe: 'forfaits', description: 'Dotations de psychiatrie du modèle de financement de 2022 : dotation populationnelle, dotation à la file active, nouvelles activités, activités spécifiques, recherche, transformation.' },
];
const MODES_HORS_AM = [
  { id: 'etat', libelle: 'Financements de l’État et des collectivités', court: 'État et collectivités', groupe: 'cotisations', financeurs: ['etat'], description: 'Part des soins hospitaliers publics financée par l’État et les collectivités locales dans les comptes de la santé (financeur « administrations publiques centrales et locales »), sans ventilation par mode.' },
  { id: 'patients', libelle: 'Paiements des patients et des complémentaires (ticket modérateur, forfait journalier…)', court: 'Patients et complémentaires', groupe: 'cotisations', financeurs: ['amc', 'menages'], description: 'Part des soins hospitaliers publics payée par les organismes complémentaires et les ménages : ticket modérateur, forfait journalier hospitalier, participations forfaitaires, prestations pour exigence particulière.' },
];
export const OFFREURS_EXDG = ['chu_chr', 'ch', 'espic'];

// Décomposition d'un offreur ex-DG : parts de la structure de chaque année appliquées à son financement par
// la Sécurité sociale ; État, complémentaires et ménages repris des comptes de la santé.
export function decomposerExDG(consommation, offreurId) {
  const o = consommation.offreurs.find(x => x.id === offreurId);
  const comps = Object.fromEntries(ANNEES.map(a => [a, composantesExDG(consommation, a)]));
  const totaux = Object.fromEntries(ANNEES.map(a => [a, somme(Object.values(comps[a]))]));
  // dotation socle des MERRI : sa part de 2024 dans le total ex-DG, chaque année ; hors d'elle, structure commune aux trois offreurs
  const partS = SOCLE_MERRI.v / totaux[SOCLE_MERRI.annee], p = partSocle(offreurId);
  const parts = {};
  for (const a of ANNEES) {
    for (const [id, v] of Object.entries(comps[a])) if (!(v > 0)) throw new Error(`ex-DG ${a} : composante ${id} non positive (${v})`);
    const S = partS * totaux[a];
    if (!(comps[a].migac > S)) throw new Error(`ex-DG ${a} : MIGAC hors dotation socle non positives`);
    parts[a] = Object.fromEntries(Object.entries(comps[a]).map(([k, v]) => [k, (k === 'migac' ? v - S : v) / (totaux[a] - S)]));
  }
  const res = Object.fromEntries([...MODES_EXDG, ...MODES_HORS_AM].map(m => [m.id, { par_annee: {} }]));
  const socle = {};
  for (const a of ANNEES) {
    const N = o.financement.par_annee[a];
    // dotation socle de l'offreur : part de sa catégorie dans la dotation, rapportée au financement Sécurité sociale des trois offreurs
    const amoTrois = somme(OFFREURS_EXDG.map(j => consommation.offreurs.find(x => x.id === j).financement.par_annee[a].amo || 0));
    socle[a] = arrondi(p * partS * amoTrois);
    const base = (N.amo || 0) - socle[a];
    if (!(base > 0)) throw new Error(`ex-DG ${offreurId} ${a} : dotation socle supérieure au financement`);
    let reste = N.amo || 0;
    MODES_EXDG.forEach((m, i) => {
      const v = i === MODES_EXDG.length - 1 ? reste : arrondi(base * parts[a][m.id] + (m.id === 'migac' ? socle[a] : 0));
      reste = arrondi(reste - v);
      res[m.id].par_annee[a] = { amo: arrondi(v), etat: 0, amc: 0, menages: 0 };
    });
    for (const m of MODES_HORS_AM) res[m.id].par_annee[a] = Object.fromEntries(FINANCEURS.map(f => [f, m.financeurs.includes(f) ? (N[f] || 0) : 0]));
  }
  return { res, comps, totaux, parts, partSocle: p, socle };
}

// Modes des centres de santé (version 0.33.0).
const FORFAIT_CENTRE = { fpmt: 'forfaits', rosp: 'forfaits', installation: 'forfaits', rfs: 'rfs', article51: 'experimentations' };
export const MODES_CENTRES = [
  { id: 'actes', libelle: 'Actes des praticiens salariés (honoraires)', court: 'Actes', groupe: 'activite', natures: 'actes des praticiens du centre (hors natures de forfaits)',
    description: 'Consultations, actes techniques, soins et prothèses dentaires, soins infirmiers… facturés par le centre pour ses praticiens salariés, au tarif conventionnel (dépassements compris).',
    methode: 'Actes des centres d’Open DAMIR attribués au type de centre (clé de l’IGAS), moins leur part de prise en charge des cotisations ; financement de l’Assurance maladie et de la complémentaire santé solidaire lu dans Open DAMIR, reste partagé entre complémentaires et ménages, part de l’État publiée pour l’ensemble des centres.' },
  { id: 'forfaits', libelle: 'Forfait médecin traitant, ROSP et autres forfaits', court: 'Forfaits médecin traitant et ROSP', groupe: 'forfaits', natures: 'natures 1173 (forfait patientèle médecin traitant), 1145, 1146, 1180, 1181, 1148 (ROSP) et 1640 (aide à l’installation)',
    description: 'Forfait patientèle médecin traitant, rémunération sur objectifs de santé publique et aides de la convention médicale versés au centre pour ses médecins.',
    methode: 'Forfaits versés aux centres de santé dans Open DAMIR, attribués aux centres médicaux et polyvalents ; financés par la Sécurité sociale.' },
  { id: 'rfs', libelle: 'Rémunération spécifique (accord national des centres de santé)', court: 'Rémunération spécifique', groupe: 'forfaits', natures: 'natures 4379 (avance) et 4380 (solde) de la rémunération forfaitaire spécifique',
    description: 'Rémunération forfaitaire de l’accord national des centres de santé (accès aux soins, travail en équipe, système d’information), versée au gestionnaire.',
    methode: 'Rémunération spécifique versée aux centres dans Open DAMIR, partagée entre types de centres selon les parts de 2023 du rapport « Charges et produits » pour 2025 (tableau 22) ; financée par la Sécurité sociale.' },
  { id: 'experimentations', libelle: 'Expérimentations d’organisations innovantes (article 51)', court: 'Article 51', groupe: 'forfaits', natures: 'nature 1195 (fonds pour l’innovation du système de santé)',
    description: 'Financements des expérimentations de l’article 51 de la loi de financement de la sécurité sociale pour 2018 versés aux centres.',
    methode: 'Expérimentations versées aux centres dans Open DAMIR ; part des centres infirmiers de 2024 reconduite ; financées par la Sécurité sociale.' },
  { id: 'cotisations', libelle: 'Prise en charge des cotisations', court: 'Cotisations', groupe: 'cotisations', natures: '',
    description: 'Participation de l’Assurance maladie aux cotisations sociales des praticiens salariés des centres, conventionnés en secteur 1, versée au gestionnaire.',
    methode: 'Prise en charge des cotisations des centres publiée par la DREES (édition 2025, fiche 10), partagée entre centres au prorata de leurs actes ; financée par la Sécurité sociale.' },
];

// Offreurs sans décomposition par mode dans les sources consultées.
export const LACUNES = [
  { offreurs: ['autres_ps'], motif: 'Les soins des autres auxiliaires médicaux sont payés à l’acte. La fiche 17 des comptes de la santé les décompose par profession (psychologues, orthophonistes, orthoptistes, pédicures-podologues, ergothérapeutes, psychomotriciens, diététiciens : tableau 1, p. 123 du PDF de l’ouvrage) et, pour 2025 seulement, par financeur (tableau 3, p. 126 : l’Assurance maladie finance 7 % des soins de psychologues, par le dispositif Mon Soutien Psy, et rien des soins d’ergothérapeutes, de psychomotriciens et de diététiciens) ; elle ne publie ni contrats et assimilés ni prise en charge des cotisations.' },
  { offreurs: ['msp', 'cpts'], motif: 'Maisons de santé et CPTS : un seul mode, leur accord conventionnel interprofessionnel. La part que la DREES rattache aux médecins figure dans les contrats et assimilés des généralistes et des spécialistes (fiche 11, tableau 2, p. 92 du PDF de l’ouvrage, et fiche 12, tableau 3, p. 99) , à laquelle s’ajoute au plus l’écart inexpliqué de leur ligne « ROSP et contrats » face à Open DAMIR ; le reste des montants dus au titre de l’exercice est un repère hors champ, vraisemblablement hors des soins de la CSBM. Les centres de santé ont, eux, leurs modes (actes, forfaits, rémunération spécifique, expérimentations, prise en charge des cotisations).' },
  { offreurs: ['opticiens', 'audio', 'distrib_dm'], motif: 'Biens médicaux vendus à l’unité, avec la marge du distributeur, au tarif de la liste des produits et prestations ou à prix libre : la notion de mode de financement ne s’y applique pas. Les fiches 23 à 25 des comptes de la santé les décomposent par panier (100 % Santé ou tarif libre : optique, tableaux 1 et 3, p. 154 et 155 du PDF de l’ouvrage ; audioprothèses, tableaux 1 et 3, p. 158 et 159), par catégorie de dispositifs et par lieu de dispensation (fiche 25, tableaux 1 et 2, p. 161 et 164), remises déduites : une ventilation qui relèverait de « Détailler », non de « Par mode ».' },
];

const fmtMd = v => (v / 1000).toFixed(1).replace('.', ',');
const fmtM = v => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
// Montant d'un mode (Md€) pour une année : somme des lignes lues.
export const montantLignes = (lignes, i) => lignes.reduce((s, l) => s + l.k * l.v[i], 0) / 1000;

// Décompose un offreur pour toutes les années. consommation : data/consommation.json.
export function decomposer(table, consommation, d) {
  const o = consommation.offreurs.find(x => x.id === d.offreur);
  if (!o) throw new Error(`modes : offreur ${d.offreur} inconnu`);
  const res = Object.fromEntries(d.modes.map(m => [m.id, { par_annee: {}, partages: [], negatifs: [] }]));
  const controles = [];
  ANNEES.forEach((a, i) => {
    const Nr = o.financement.par_annee[a];
    if (!Nr) throw new Error(`${d.offreur} : financement absent pour ${a}`);
    // montant avant retrait des structures d'exercice coordonné (contrôles, modes publiés)
    const ret = retraitEC(d.offreur);
    const N = ret ? Object.fromEntries(FINANCEURS.map(f => [f, (Nr[f] || 0) + (ret[a][f] || 0)])) : Nr;
    const total = FINANCEURS.reduce((s, f) => s + (N[f] || 0), 0);
    const publie = (d.totaux || [d.total]).reduce((s, l) => s + l.v[i], 0) / 1000;
    const sommeModes = d.modes.reduce((s, m) => s + montantLignes(m.lignes, i), 0);
    controles.push({ annee: a, offreur: total, total_publie: publie, somme_modes: sommeModes });
    if (Math.abs(publie - total) > TOLERANCE) throw new Error(`${d.offreur} ${a} : total publié ${publie} ≠ montant de l'offreur ${total}`);
    if (Math.abs(sommeModes - total) > TOLERANCE) throw new Error(`${d.offreur} ${a} : somme des modes ${sommeModes} ≠ montant de l'offreur ${total}`);
    const reste = { ...Object.fromEntries(FINANCEURS.map(f => [f, N[f] || 0])) };
    const fin = {};
    for (const m of d.modes) {
      const r = Object.fromEntries(FINANCEURS.map(f => [f, 0]));
      if (m.regle === 'poste') {
        for (const poste of m.postes) {
          const x = montantsPoste(table, a, poste);
          for (const [code, f] of Object.entries(FINANCEURS_DREES)) if (f in r && x[code]) r[f] += x[code];
          const conjoint = x['f200-f300'];
          if (conjoint != null && x.f200 == null && x.f300 == null) {
            const k = N.amc + N.menages ? N.amc / (N.amc + N.menages) : 0.5;
            r.amc += conjoint * k; r.menages += conjoint * (1 - k);
            res[m.id].partages.push(String(a));
          }
        }
        for (const f of FINANCEURS) if (r[f] < 0) { res[m.id].negatifs.push(`${a}, ${f} : ${r[f]}`); r[f] = 0; }
      } else if (m.regle === 'amo') {
        r.amo = montantLignes(m.lignes, i);
      } else continue;
      for (const f of FINANCEURS) reste[f] -= r[f];
      fin[m.id] = r;
    }
    // part des centres de santé (et de tout morceau non transféré par un mode) retirée du reste
    if (ret) {
      const transferes = d.modes.filter(m => m.transfere).flatMap(m => m.transfere);
      const autres = Object.keys(MEMBRES_EC).filter(id => !transferes.includes(id));
      // mode par mode (version 0.32.0) : forfaits des centres retirés de leur mode,
      // prise en charge des cotisations du mode « cotisations », le reste des honoraires
      for (const x of morceauxEC(d.offreur, a, Object.keys(MEMBRES_EC)).filter(y => y.modes)) {
        for (const [mode, v] of Object.entries(x.modes)) {
          if (mode === '_reste') { for (const f of FINANCEURS) reste[f] -= v[f] || 0; continue; }
          if (!fin[mode]) throw new Error(`${d.offreur} ${a} : mode ${mode} absent (exercice coordonné)`);
          for (const f of FINANCEURS) {
            fin[mode][f] -= v[f] || 0;
            if (fin[mode][f] < -1e-9) throw new Error(`${d.offreur} ${a} : mode ${mode} négatif pour ${f} après retrait des centres (${fin[mode][f]})`);
          }
          (CENTRES_RETIRES[d.offreur + '.' + mode] = CENTRES_RETIRES[d.offreur + '.' + mode] || new Set()).add(x.membre.startsWith('cds_') ? 'centres' : 'accords');
        }
      }
      // mode transféré : son montant doit égaler les morceaux retirés à ce titre
      for (const m of d.modes.filter(x => x.transfere)) {
        const v = morceauxEC(d.offreur, a, m.transfere).filter(y => y.forfait === 'structures').reduce((t, x) => t + x.financement.amo, 0);
        if (Math.abs(v - fin[m.id].amo) > 1e-6) throw new Error(`${d.offreur} ${a} : mode ${m.id} ${fin[m.id].amo} ≠ morceaux retirés ${v}`);
      }
    }
    const restes = d.modes.filter(m => m.regle === 'reste');
    const base = restes.reduce((s, m) => s + montantLignes(m.lignes, i), 0);
    for (const f of FINANCEURS) if (reste[f] < -1e-6) throw new Error(`${d.offreur} ${a} : reste négatif pour ${f} (${reste[f]})`);
    for (const m of restes) {
      const k = base ? montantLignes(m.lignes, i) / base : 1 / restes.length;
      fin[m.id] = Object.fromEntries(FINANCEURS.map(f => [f, Math.max(0, reste[f]) * k]));
    }
    // le dernier mode « reste » reçoit l'arrondi, pour une somme exacte
    for (const m of d.modes) res[m.id].par_annee[a] = Object.fromEntries(FINANCEURS.map(f => [f, arrondi(fin[m.id][f])]));
    const dernier = restes[restes.length - 1];
    for (const f of FINANCEURS) {
      const autres = d.modes.filter(m => m !== dernier && !m.transfere).reduce((s, m) => s + res[m.id].par_annee[a][f], 0);
      res[dernier.id].par_annee[a][f] = arrondi((Nr[f] || 0) - autres);
    }
  });
  return { res, controles };
}

const refLignes = (lignes, d) => lignes.map(l => `p. ${l.page} du PDF${l.motif ? `, ligne « ${l.motif.replace(/'/g, '’')}… »` : ''}${l.k < 0 ? ' (déduite)' : ''}`).join(' ; ');

// Sources d'entrée d'une estimation (version 0.80) : citées dans la référence ou
// la méthode d'un mode ex-DG, sans être sa source initiale (dotation socle des
// MERRI de l'annexe 6 du PLFSS 2027, parts de l'Académie nationale de médecine,
// ordre de grandeur de la Cour des comptes). Le registre et la cartographie les
// rattachent au chiffre (champ « sources_complementaires »).
export function complementaires(f) {
  const t = `${f.reference || ''} ${f.methode || ''}`;
  const l = [];
  if (t.includes('PLFSS 2027')) l.push('plfss_2027_annexe6');
  if (t.includes('PLFSS 2026')) l.push('plfss_2026_annexe6');
  if (t.includes('PLFSS 2025')) l.push('plfss_2025_annexe6');
  if (t.includes('IGAS-IGF')) l.push('igas_igf_2025_hopitaux');
  if (t.includes('Académie nationale de médecine')) l.push('anm_2024_merri');
  if (t.includes('Cour des comptes') && t.includes('MERRI')) l.push('ccomptes_2017_chu');
  return l.length ? { ...f, sources_complementaires: l } : f;
}

// Enregistrements de consommation.json (modes_remuneration).
export function construire(table, consommation) {
  const groupes = [];
  for (const d of OFFREURS) {
    const { res } = decomposer(table, consommation, d);
    const restes = d.modes.filter(m => m.regle === 'reste');
    groupes.push({
      offreur: d.offreur,
      libelle: 'par mode de financement',
      reference: `DREES, Les dépenses de santé en 2025 (comptes de la santé, édition 2026), ${d.reference}.`,
      modes: d.modes.filter(m => !m.transfere).map(m => {
        const r = res[m.id];
        const phrases = [];
        let statut;
        if (m.regle === 'poste') {
          phrases.push(`Financement publié par la DREES pour le poste ${m.postes.join(', ')} du jeu cns_financement, financeur par financeur ; montant égal, aux arrondis près, à celui du tableau cité.`);
          if (r.partages.length) phrases.push(`La DREES ne publie que le total « organismes complémentaires et ménages » de ce poste : il est partagé entre les deux selon la proportion de l’offreur la même année (estimation).`);
          if (r.negatifs.length) phrases.push('Montant négatif publié pour un financeur (remises, arrondis) : mis à zéro, il réduit d’autant le mode calculé par différence.');
          statut = r.partages.length ? 'estime' : (r.negatifs.length ? 'calcule' : 'officiel');
        } else if (m.regle === 'amo') {
          phrases.push('Montant publié par la DREES (tableau cité), versé par l’Assurance maladie : financé par la Sécurité sociale.');
          statut = 'calcule';
        } else if (restes.length === 1) {
          phrases.push('Calculé par différence : financement de l’offreur moins celui de ses autres modes, financeur par financeur. Le montant obtenu égale, aux arrondis près, celui du tableau cité.');
          statut = 'calcule';
        } else {
          phrases.push(`Calculé par différence avec les autres modes, puis partagé entre ${restes.map(x => `« ${x.court} »`).join(', ')} au prorata de leurs montants publiés ; même structure de financement supposée pour chacun (hypothèse).`);
          statut = 'estime';
        }
        if (m.regle === 'reste' && retraitEC(d.offreur)) {
          const tr = d.modes.filter(x => x.transfere);
          phrases.push(`Les actes en centre de santé sont retirés de ce mode (catégorie « Structures d’exercice coordonné »), hors leur part de prise en charge des cotisations${tr.length ? `, et la ligne « ${tr[0].libelle} » sort des modes de l’offreur` : ''} (estimation).`);
          statut = 'estime';
        }
        if (m.regle === 'amo' && CENTRES_RETIRES[d.offreur + '.' + m.id]) {
          const quoi = CENTRES_RETIRES[d.offreur + '.' + m.id];
          if (m.id === 'cotisations') phrases.push('La prise en charge des cotisations des praticiens des centres de santé (publiée par la DREES pour l’ensemble des centres jusqu’en 2024 ; 2025 : même part qu’en 2024), partagée au prorata des actes en centre, est retirée de ce mode (catégorie « Structures d’exercice coordonné ») : estimation.');
          else if (quoi.has('centres')) phrases.push('Les forfaits versés aux centres de santé qui relèvent de ce mode (Open DAMIR, portés au champ des comptes de la santé) en sont retirés (catégorie « Structures d’exercice coordonné ») : estimation.');
          if (quoi.has('accords')) phrases.push('Une part des accords conventionnels des maisons de santé et des CPTS en est aussi retirée (version prudente) : l’écart que ce mode laisse inexpliqué face à Open DAMIR, après retrait des forfaits des centres de santé, au plus, plafonné aux montants versés : estimation.');
          statut = 'estime';
        }
        if (m.lignes.length > 1) phrases.push(m.lignes.some(l => l.k < 0) ? 'Montant publié obtenu par différence de deux lignes du tableau.' : 'Somme de plusieurs lignes publiées.');
        return {
          id: m.id, libelle: m.libelle, court: m.court, groupe: m.groupe, regle: m.regle,
          ...(m.exercice_coordonne ? { exercice_coordonne: true } : {}),
          description: m.description,
          financement: {
            par_annee: r.par_annee, unite: 'Md€', annee: null, statut, source: SOURCE,
            reference: `${d.reference.split(' ; ')[0].split(',')[0]} : ${refLignes(m.lignes, d)}${m.postes ? ` ; jeu cns_financement, poste ${m.postes.join(', ')}` : ''}.`,
            date_controle: DATE, methode: phrases.join(' '),
            // contrôle de l'import (version 0.28.0 : champ « verifications ») : somme des modes = offreur
            verifications: [{ source: 'drees_cns', controle: 'Somme des modes égale au financement de l’offreur dans le jeu « cns_financement », financeur par financeur ; total publié du tableau égal au montant de l’offreur à 6 M€ près (contrôles de l’import).' }],
          },
        };
      }),
    });
  }
  // hôpitaux publics et ESPIC : structure ex-DG de chaque année (les modes des cliniques
  // doivent être calculés d'abord : ils entrent dans la différence)
  const avecCliniques = { ...consommation, modes_remuneration: { groupes } };
  const REF = 'PLACSS 2025, annexe 3, tableau 7, p. 14 du PDF (2024 et 2025) ; PLFSS 2027, annexe 6, p. 19 et 20 du PDF (2025) ; PLFSS 2026, annexe 6, p. 20 à 22 du PDF (2024) ; PLFSS 2025, annexe 6, p. 16, 19 et 21 du PDF (2023) ; rapport IGAS-IGF de septembre 2025, annexe I, tableau 8, p. 116 du PDF (2021)';
  for (const id of OFFREURS_EXDG) {
    const { res, comps, totaux, parts, partSocle: pSocle, socle } = decomposerExDG(avecCliniques, id);
    const total = totaux[ANNEE_STRUCTURE];
    const amoDe = (j, a) => consommation.offreurs.find(o => o.id === j).financement.par_annee[a].amo;
    const cats = RATTACHEMENT_SOCLE[id].join(', ');
    const pct = x => (100 * x).toFixed(1).replace('.', ',') + ' %';
    const amo = OFFREURS_EXDG.reduce((x, j) => x + amoDe(j, ANNEE_STRUCTURE), 0);
    const inexplique = amo - total / 1000 - DEFICIT_HP.v;
    groupes.push({
      offreur: id,
      libelle: 'par mode de financement (structure du secteur ex-DG et dotation socle des MERRI, estimées)',
      // écart de champ : financements ex-DG de l'ONDAM et financement Sécurité sociale des trois offreurs (comptes de la santé)
      ecart_champ: {
        valeurs: { source: arrondi(total / 1000), noeud: arrondi(amo), ecart: arrondi(total / 1000 - amo) }, unite: 'Md€', annee: ANNEE_STRUCTURE,
        statut: 'calcule', source: 'placss_2025_annexe3', reference: 'PLACSS 2025, annexe 3, tableau 7, p. 14 du PDF ; PLFSS 2026, annexe 6, p. 20 à 22 du PDF (part des cliniques déduite) ; comptes de la santé 2026, poste p11000, financeur f110.',
        date_controle: DATE_EXDG,
        verifications: [{ source: 'drees_cns', controle: 'Rapproché du financement par la Sécurité sociale des CHU et CHR, des centres hospitaliers et des ESPIC (poste p11000, f110) : écart affiché, non réparti ; voir « Écarts et incohérences ».' }],
        methode: 'Total des financements de l’Assurance maladie au secteur ex-DG en 2024 reconstitué ci-dessus (champ de l’ONDAM, valorisation des recettes), comparé au financement par la Sécurité sociale des CHU et CHR, des centres hospitaliers et des ESPIC dans les comptes de la santé (champ de la CSBM, coût de production, unités de soins de longue durée exclues). L’écart est affiché, non réparti : seules les parts sont appliquées.',
        explication: {
          valeurs: { deficit_hopitaux_publics: DEFICIT_HP.v, non_explique: arrondi(inexplique) }, unite: 'Md€', annee: DEFICIT_HP.annee,
          statut: 'calcule', source: SOURCE, date_controle: DATE_EXDG,
          reference: `DREES, Les dépenses de santé en 2025 (comptes de la santé, édition 2026) : p. ${DEFICIT_HP.page} (déficit global des hôpitaux publics en 2024), p. 218 et 227 du PDF (méthode).`,
          methode: `Les comptes de la santé estiment les soins hospitaliers publics par leurs coûts de production, et la part de la Sécurité sociale y intègre le déficit des hôpitaux (coûts non couverts par des recettes la même année) ; l’ONDAM retrace les versements de l’Assurance maladie. Le déficit global des hôpitaux publics (ESPIC non compris) atteint ${String(DEFICIT_HP.v).replace('.', ',')} Md€ en ${DEFICIT_HP.annee}, soit ${Math.round(100 * DEFICIT_HP.v / (amo - total / 1000))} % de l’écart. Le reste, ${inexplique.toFixed(1).replace('.', ',')} Md€, n’est pas expliqué par les sources consultées (déficit des ESPIC, non publié dans l’ouvrage ; écarts de valorisation entre coûts et recettes) : il n’est pas réparti.`,
        },
      },
      reference: `${REF} ; DREES, Les dépenses de santé en 2025 (comptes de la santé, édition 2026), fiches 8 et 9.`,
      modes: [...MODES_EXDG.map(m => ({
        id: m.id, libelle: m.libelle, court: m.court, groupe: m.groupe, regle: 'structure', description: m.description,
        financement: complementaires({
          par_annee: res[m.id].par_annee, unite: 'Md€', annee: null, statut: 'estime', source: 'placss_2025_annexe3', reports: { ...REPORTS_EXDG },
          reference: `${REF} ; comptes de la santé 2026, cliniques privées (fiche 9, jeu cns_financement)${m.id === 'en_sus' ? ' ; fiche 8, tableau 1, p. 70 du PDF de l’ouvrage' : ''}${m.id === 'migac' ? ' ; PLFSS 2027, annexe 6, classeur de données, feuille « Détail des MIG », dotation socle 2024 ; Académie nationale de médecine, Bull Acad Natl Med 2024, tableau 1, p. 3 du PDF' : ''}.`,
          date_controle: DATE_EXDG,
          methode: `Part de ce mode dans les financements de l’Assurance maladie au secteur ex-DG, dotation socle des MERRI exclue, chaque année : ${ANNEES.map(a => `${pct(parts[a][m.id])} en ${a}`).join(', ')}. Elle est appliquée au financement de l’offreur par la Sécurité sociale, sa dotation socle des MERRI déduite (hypothèse : même structure pour les CHU, les centres hospitaliers et les ESPIC). Montant dans le secteur ex-DG en ${ANNEE_STRUCTURE} : ${(comps[ANNEE_STRUCTURE][m.id] / 1000).toFixed(2).replace('.', ',')} Md€, sur un total de ${(total / 1000).toFixed(1).replace('.', ',')} Md€. Ce que le montant comprend : ${FORMULES[m.id]}. 2022 : moyenne de 2021 et de 2023, faute de source publiée (la part de la psychiatrie qui en résulte est celle de la dotation publiée pour 2022). Les sources changent d’une année à l’autre : une évolution de quelques points d’un mode entre 2023 et 2024 peut en venir.${m.id === 'migac' ? ` S’y ajoute la dotation socle des MERRI de l’offreur (${cats}) : ${pct(pSocle)} de la dotation socle en ${PARTS_SOCLE.annee} (Académie nationale de médecine, 2024, tableau 1, d’après la première circulaire budgétaire ; service de santé des armées exclu), appliqués à la dotation socle de ${SOCLE_MERRI.annee} (${fmtM(SOCLE_MERRI.v.toFixed(1)).replace('.', ',')} M€, classeur de l’annexe 6 du PLFSS 2027) rapportée au total ex-DG, puis au financement Sécurité sociale des trois offreurs, chaque année : ${(socle[ANNEE_STRUCTURE]).toFixed(2).replace('.', ',')} Md€ en ${ANNEE_STRUCTURE}. Part du mode dans le financement Sécurité sociale de l’offreur en ${ANNEE_STRUCTURE} : ${pct(res.migac.par_annee[ANNEE_STRUCTURE].amo / amoDe(id, ANNEE_STRUCTURE))}. Pour mémoire, 73 % des MERRI allaient aux CHU en 2016 selon la Cour des comptes.` : ''}`,
        }),
      })), ...MODES_HORS_AM.map(m => ({
        id: m.id, libelle: m.libelle, court: m.court, groupe: m.groupe, regle: 'financeur', description: m.description,
        financement: {
          par_annee: res[m.id].par_annee, unite: 'Md€', annee: null, statut: 'calcule', source: 'drees_cns',
          reference: `data.drees, jeu « cns_financement » (comptes de la santé, édition 2026), poste p11000, financeur${m.financeurs.length > 1 ? 's f200 et f300' : ' f120'}, part de l’offreur.`,
          date_controle: '2026-12-06',
          methode: 'Financement de l’offreur par ' + (m.financeurs.length > 1 ? 'les organismes complémentaires et les ménages' : 'l’État et les collectivités') + ', repris tel quel (montant de l’offreur, lui-même part estimée du poste des soins hospitaliers publics).',
        },
      }))],
    });
  }
  // centres de santé (version 0.33.0) : modes tirés des morceaux d'Open DAMIR
  // et de la prise en charge des cotisations (DREES), par type de centre
  CALC_EC = CALC_EC || calculerEC();
  for (const id of ['cds_infirmiers', 'cds_dentaires', 'cds_medicaux']) {
    const par = Object.fromEntries(MODES_CENTRES.map(m => [m.id, {}]));
    for (const x of CALC_EC.morceaux.filter(y => y.membre === id)) {
      for (const [cle, v] of Object.entries(x.modes)) {
        const mode = cle === '_reste' ? 'actes' : cle === 'cotisations' ? 'cotisations' : FORFAIT_CENTRE[x.forfait];
        const f = par[mode][x.annee] || (par[mode][x.annee] = Object.fromEntries(FINANCEURS.map(k => [k, 0])));
        for (const k of FINANCEURS) f[k] = arrondi(f[k] + (v[k] || 0));
      }
    }
    // le dernier mode présent reçoit l'arrondi : la somme des modes égale le membre, financeur par financeur
    const o = consommation.offreurs.find(x => x.id === id);
    const presents = MODES_CENTRES.filter(m => ANNEES.some(a => par[m.id][a] && FINANCEURS.some(k => par[m.id][a][k] > 0)));
    for (const a of ANNEES) {
      for (const m of presents) par[m.id][a] = par[m.id][a] || Object.fromEntries(FINANCEURS.map(k => [k, 0]));
      const actes = par.actes[a];
      for (const k of FINANCEURS) actes[k] = arrondi(o.financement.par_annee[a][k] - presents.filter(m => m.id !== 'actes').reduce((t, m) => t + par[m.id][a][k], 0));
    }
    groupes.push({
      offreur: id, libelle: 'par mode de financement',
      reference: 'Open DAMIR 2021 à 2025 (natures de prestation des établissements exécutants de catégorie 2206 : actes, rémunération spécifique 4379 et 4380, forfait patientèle 1173, ROSP, aide à l’installation 1640, expérimentations 1195) et DREES, édition 2025, fiche 10, tableau 1 (prise en charge des cotisations des centres).',
      modes: presents.map(m => ({
        id: m.id, libelle: m.libelle, court: m.court, groupe: m.groupe, regle: 'centre', description: m.description,
        financement: {
          par_annee: Object.fromEntries(ANNEES.map(a => [a, par[m.id][a]])), unite: 'Md€', annee: null, statut: 'estime',
          source: m.id === 'cotisations' ? 'drees_cns2025_f10' : 'open_damir',
          reference: m.id === 'cotisations' ? 'Fiche 10 de l’édition 2025 des comptes de la santé, tableau 1, ligne « Prise en charge des cotisations » (2021 à 2024 ; 2025 : part de 2024 reconduite), partagée au prorata des actes en centre.' : `Open DAMIR, ${m.natures} ; sources/open-damir/synthese-AAAA.tsv et centres-AAAA.tsv.`,
          date_controle: DATE_CONTROLE_MEMBRES,
          methode: m.methode + ' Montants Open DAMIR portés au champ des comptes de la santé par le coefficient p21400 / (actes + forfaits), comme le montant du centre ; la somme des modes égale le centre, financeur par financeur (les actes reçoivent l’arrondi).',
        },
      })),
    });
  }
  return { groupes, lacunes: LACUNES.map(l => ({ ...l })) };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const fichier = path.join(RACINE, 'data/consommation.json');
  const consommation = JSON.parse(fs.readFileSync(fichier, 'utf8'));
  const table = lireExtrait();
  for (const d of OFFREURS) {
    const { controles } = decomposer(table, consommation, d);
    console.log(d.offreur, controles.map(c => `${c.annee}: offreur ${c.offreur.toFixed(3)}, publié ${c.total_publie.toFixed(3)}, modes ${c.somme_modes.toFixed(3)}`).join(' | '));
    for (const c of d.controles || []) {
      ANNEES.forEach((a, i) => {
        const s = c.modes.reduce((x, id) => x + d.modes.find(m => m.id === id).lignes[0].v[i], 0);
        for (const l of c.lignes) if (Math.abs(s - l.v[i]) > 2) throw new Error(`${d.offreur} ${a} : ${c.libelle} ${l.v[i]} ≠ ${s}`);
      });
    }
  }
  const { groupes, lacunes } = construire(table, consommation);
  const exdg = decomposerExDG({ ...consommation, modes_remuneration: { groupes } }, 'ch');
  for (const a of ANNEES) {
    const amo = OFFREURS_EXDG.reduce((x, id) => x + consommation.offreurs.find(o => o.id === id).financement.par_annee[a].amo, 0), t = exdg.totaux[a] / 1000;
    console.log(`ex-DG ${a} (M€) :`, Object.entries(exdg.comps[a]).map(([k, v]) => `${k} ${v.toFixed(0)}`).join(', '), `; total ${t.toFixed(1)} Md€, comptes de la santé ${amo.toFixed(1)}${DEFICITS[a] ? `, reste après déficit ${(amo - t - DEFICITS[a]).toFixed(1)}` : ''}`);
  }
  if (process.argv.includes('--ecrire')) {
    consommation.modes_remuneration = { groupes, lacunes };
    fs.writeFileSync(fichier, versTexte(consommation));
    console.log('data/consommation.json : modes_remuneration écrits (' + groupes.length + ' offreurs, ' + groupes.reduce((s, g) => s + g.modes.length, 0) + ' modes).');
  }
}
