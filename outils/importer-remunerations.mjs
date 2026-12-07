// Modes de rémunération des offreurs de soins (version 0.15.0).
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

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SOURCE = 'drees_cns_2026_ouvrage';
export const EXTRAIT = 'sources/drees-fiches/cns-2026-ouvrage-remunerations-extrait.txt';
export const DATE = '2026-12-07';
export const ANNEES = [2021, 2022, 2023, 2024, 2025];
// écart toléré entre la somme publiée des modes et le montant de l'offreur
// (Md€) : arrondis des tableaux au million d'euros
export const TOLERANCE = 0.006;
const FINANCEURS = ['amo', 'etat', 'amc', 'menages'];
const arrondi = x => Math.round(x * 1e6) / 1e6;

// Ligne d'un tableau : page du PDF de l'ouvrage, début du libellé tel qu'il
// figure sur la ligne des montants (pdftotext), montants 2021 à 2025 (M€).
const L = (page, motif, v, k = 1) => ({ page, motif, v, k });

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
      { id: 'structures', libelle: 'Structures territoriales de santé (CPTS et MSP)', court: 'CPTS et MSP', groupe: 'forfaits', regle: 'amo', lignes: [L(92, 'Structures territoriales', [37, 61, 73, 95, 66])], exercice_coordonne: true,
        description: 'Rémunérations liées aux maisons de santé pluriprofessionnelles (MSP) et aux communautés professionnelles territoriales de santé (CPTS), notamment au titre de leurs accords conventionnels interprofessionnels (ACI MSP, ACI CPTS), pour la part que les comptes de la santé rattachent aux médecins généralistes. Les comptes de la santé ne publient pas le total de ces accords, toutes professions confondues.' },
      { id: 'experimentations', libelle: 'Expérimentations d’organisations innovantes (article 51)', court: 'Article 51', groupe: 'forfaits', regle: 'amo', lignes: [L(92, 'Expérimentation d\'organisations', [12, 32, 47, 52, 57])], exercice_coordonne: true,
        description: 'Financements des expérimentations d’organisations innovantes en santé (article 51 de la loi de financement de la sécurité sociale pour 2018), pour la part rattachée aux médecins généralistes.' },
      { id: 'protocoles', libelle: 'Protocoles de coopération entre professionnels', court: 'Protocoles de coopération', groupe: 'forfaits', regle: 'amo', lignes: [L(92, 'Protocoles de coopération', [25, 37, 42, 47, 55])], exercice_coordonne: true,
        description: 'Financements des protocoles de coopération entre professionnels de santé, pour la part rattachée aux médecins généralistes. Le dispositif Asalée (coopération entre médecins généralistes et infirmiers) relève de cette catégorie de protocoles ; la fiche ne le nomme pas.' },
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
      { id: 'structures', libelle: 'Structures territoriales de santé (CPTS et MSP)', court: 'CPTS et MSP', groupe: 'forfaits', regle: 'amo', lignes: [L(99, 'Structures territoriales', [20, 37, 51, 69, 56])], exercice_coordonne: true,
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

// Offreurs sans décomposition par mode dans les sources consultées.
export const LACUNES = [
  { offreurs: ['chu_chr', 'ch', 'espic'], motif: 'Les comptes de la santé valorisent les soins hospitaliers publics (hôpitaux publics et ESPIC) au coût de production (salaires, cotisations, consommations intermédiaires : fiche 8, tableau 2), sans ventilation par mode de financement. La ventilation des financements de l’Assurance maladie (séjours et séances payés par GHS, forfaits annuels, MIGAC dont MERRI, dotations de psychiatrie et de SMR, IFAQ, liste en sus) figure dans le rapport au Parlement sur le financement des établissements de santé et dans les annexes du PLFSS, que l’environnement de travail n’a pas pu consulter (sites inaccessibles le 7 décembre 2026) ; la note de l’ATIH sur les comptes financiers 2023 ne publie que le total des produits versés par l’assurance maladie (titre 1).' },
  { offreurs: ['autres_ps'], motif: 'La fiche 17 des comptes de la santé décompose les soins des autres auxiliaires médicaux par profession (psychologues, orthophonistes, orthoptistes…), non par mode de rémunération.' },
  { offreurs: ['opticiens', 'audio', 'distrib_dm'], motif: 'Biens médicaux vendus à l’unité, au tarif de la liste des produits et prestations ou à prix libre : les fiches 23 à 25 des comptes de la santé ne les décomposent pas par mode de rémunération.' },
];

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
    const N = o.financement.par_annee[a];
    if (!N) throw new Error(`${d.offreur} : financement absent pour ${a}`);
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
      const autres = d.modes.filter(m => m !== dernier).reduce((s, m) => s + res[m.id].par_annee[a][f], 0);
      res[dernier.id].par_annee[a][f] = arrondi((N[f] || 0) - autres);
    }
  });
  return { res, controles };
}

const refLignes = (lignes, d) => lignes.map(l => `p. ${l.page} du PDF${l.motif ? `, ligne « ${l.motif.replace(/'/g, '’')}… »` : ''}${l.k < 0 ? ' (déduite)' : ''}`).join(' ; ');

// Enregistrements de consommation.json (modes_remuneration).
export function construire(table, consommation) {
  const groupes = [];
  for (const d of OFFREURS) {
    const { res } = decomposer(table, consommation, d);
    const restes = d.modes.filter(m => m.regle === 'reste');
    groupes.push({
      offreur: d.offreur,
      libelle: 'par mode de rémunération',
      reference: `DREES, Les dépenses de santé en 2025 (comptes de la santé, édition 2026), ${d.reference}.`,
      modes: d.modes.map(m => {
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
        if (m.lignes.length > 1) phrases.push(m.lignes.some(l => l.k < 0) ? 'Montant publié obtenu par différence de deux lignes du tableau.' : 'Somme de plusieurs lignes publiées.');
        return {
          id: m.id, libelle: m.libelle, court: m.court, groupe: m.groupe, regle: m.regle,
          ...(m.exercice_coordonne ? { exercice_coordonne: true } : {}),
          description: m.description,
          financement: {
            par_annee: r.par_annee, unite: 'Md€', annee: null, statut, source: SOURCE,
            reference: `${d.reference.split(' ; ')[0].split(',')[0]} : ${refLignes(m.lignes, d)}${m.postes ? ` ; jeu cns_financement, poste ${m.postes.join(', ')}` : ''}.`,
            date_controle: DATE, methode: phrases.join(' '),
          },
        };
      }),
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
  if (process.argv.includes('--ecrire')) {
    consommation.modes_remuneration = { groupes, lacunes };
    fs.writeFileSync(fichier, versTexte(consommation));
    console.log('data/consommation.json : modes_remuneration écrits (' + groupes.length + ' offreurs, ' + groupes.reduce((s, g) => s + g.modes.length, 0) + ' modes).');
  }
}
