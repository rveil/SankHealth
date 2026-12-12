// Dépenses par pathologie (lot 5) : cartographie des pathologies et des
// dépenses de l'Assurance Maladie (Cnam, data.ameli.fr, jeu « depenses »).
// Produit data/pathologies.json.
//
// Source : extrait sources/data-ameli/extraits/depenses-pathologies-tous-niveaux-2021-2024.csv
// (les 80 codes de la cartographie, 2021 à 2024, toutes les lignes de postes ;
// voir sources/data-ameli/LISEZMOI.md et docs/recherche/pathologies.md).
//
// Règles :
//   - les montants sont repris tels quels (lignes « Partiel » : un montant par
//     groupe, par poste de la Cnam et par année), convertis d'euros en Md€ et
//     arrondis au millier d'euros ; statut « officiel » ;
//   - les lignes de total de chaque groupe (« Total des dépenses remboursées »)
//     et les effectifs de patients (« ntop ») sont repris tels quels ;
//   - l'arborescence (niveaux 1, 2 et 3) se déduit de « niveau_prioritaire » et
//     des libellés ; le regroupement des 27 postes de la Cnam en 18 postes
//     affichés et leur rattachement à l'ONDAM et à la CSBM sont des règles
//     écrites ci-dessous, appliquées par src/pathologies.js ;
//   - le mode d'affectation de chaque poste (directe ou proratisation), le
//     retrait des soins courants et les mises en garde viennent du document de
//     méthode d'affectation de l'Assurance Maladie (mise à jour d'avril 2026,
//     sources/ameli-cartographie/, pages du PDF citées).
//
// Usage : node outils/importer-pathologies.mjs            (contrôles)
//         node outils/importer-pathologies.mjs --ecrire   (écrit data/pathologies.json)

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { versTexte } from './json.mjs';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const EXTRAIT = 'sources/data-ameli/extraits/depenses-pathologies-tous-niveaux-2021-2024.csv';
export const SORTIE = 'data/pathologies.json';
export const SOURCE = 'ameli_cartographie';
export const DATE = '2026-12-10';
export const ANNEES = [2021, 2022, 2023, 2024];
export const CODE_TOTAL = 'POP_TOT_IND';
export const CODE_SOINS_COURANTS = 'top_SoiCour';
const LIGNE_TOTAL = 'Total des dépenses remboursées';

// Grands postes de la Cnam (dep_niv_1).
// Couleurs des grands postes dans la vue : trois teintes contrôlées ensemble
// (bande de luminance, saturation, séparation pour les daltonismes).
export const GRANDS_POSTES = [
  { id: 'ville', libelle: 'Soins de ville', cnam: 'Soins de ville', couleur: '#257de0' },
  { id: 'hopital', libelle: 'Hospitalisations', cnam: 'Hospitalisations (tous secteurs)', couleur: '#f47230' },
  { id: 'especes', libelle: 'Prestations en espèces', cnam: 'Prestations en espèces', couleur: '#00b894' },
];

// Les 27 postes de la Cnam (dep_niv_2, lignes « Partiel »), dans l'ordre d'écriture des montants.
// Méthode d'affectation (avril 2026) : « affectation » d'après l'annexe 1 (p. 14 et 15) ;
// « soins_courants » : poste dont on retranche la consommation courante de soins (étape 3,
// p. 8 : soins de ville hors transports et sages-femmes, IJ maladie et AT-MP) ;
// « precaution » : montants estimés à partir des dotations (p. 4 à 6).
const ESTIME_DOTATIONS = 'estimés à partir des dotations des établissements (coût moyen à la journée)';
export const POSTES_CNAM = [
  ['generalistes', 'ville', 'Soins de généralistes remboursés', 'proratisation', true],
  ['specialistes', 'ville', 'Soins autres spécialistes remboursés', 'proratisation', true],
  ['infirmiers', 'ville', 'Soins infirmiers remboursés', 'proratisation', true],
  ['kinesitherapie', 'ville', 'Soins de kinésithérapie remboursés', 'proratisation', true],
  ['sages_femmes', 'ville', 'Soins de sages-femmes remboursés', 'proratisation', false],
  ['autres_paramedicaux', 'ville', 'Soins d\'autres paramédicaux remboursés', 'proratisation', true],
  ['dentaires', 'ville', 'Soins dentaires remboursés', 'proratisation', true],
  ['biologie', 'ville', 'Biologie remboursée', 'proratisation', true],
  ['medicaments', 'ville', 'Médicaments remboursés', 'proratisation', true],
  ['autres_produits', 'ville', 'Autres produits de santé remboursés', 'proratisation', true],
  ['transports', 'ville', 'Transports remboursés', 'proratisation', false],
  ['autres_ville', 'ville', 'Autres dépenses de soins de ville remboursés', 'proratisation', true],
  ['mco_public', 'hopital', 'Hospitalisations séjour MCO secteur public remboursées', 'directe', false],
  ['mco_prive', 'hopital', 'Hospitalisations séjour MCO secteur privé remboursées', 'directe', false],
  ['sus_public', 'hopital', 'Hospitalisations liste en sus MCO secteur public remboursées', 'directe', false],
  ['sus_prive', 'hopital', 'Hospitalisations liste en sus MCO secteur privé remboursées', 'directe', false],
  ['externes_public', 'hopital', 'Actes et consultations externes MCO secteur public remboursés', 'proratisation', false],
  ['ssr_public', 'hopital', 'Hospitalisations en SSR secteur public remboursées', 'directe', false, `Montants ${ESTIME_DOTATIONS}, à interpréter avec précaution ; à partir de 2024, volet « dotation » estimé et volet activité.`],
  ['ssr_prive', 'hopital', 'Hospitalisations en SSR secteur privé remboursées', 'directe', false, `À partir de 2024, volet « dotation » ${ESTIME_DOTATIONS} : montants à interpréter avec précaution.`],
  ['psy_public', 'hopital', 'Hospitalisations en psychiatrie secteur public remboursées', 'directe', false, `Montants ${ESTIME_DOTATIONS}, à interpréter avec précaution ; comprend l’activité externe de la psychiatrie publique, estimée et répartie entre les maladies psychiatriques et les traitements psychotropes.`],
  ['psy_prive', 'hopital', 'Hospitalisations en psychiatrie secteur privé remboursées', 'directe', false, `À partir de 2022, volet « séjour » ${ESTIME_DOTATIONS} : montants à interpréter avec précaution.`],
  ['had_public', 'hopital', 'Hospitalisations en HAD secteur public remboursées', 'directe', false],
  ['had_prive', 'hopital', 'Hospitalisations en HAD secteur privé remboursées', 'directe', false],
  ['ij_maladie', 'especes', 'Indemnités journalières maladie et AT/MP remboursées', 'proratisation', true],
  ['ij_maternite', 'especes', 'Indemnités journalières maternité et autres prestations remboursées', 'directe', false],
  ['invalidite', 'especes', 'Prestations d\'invalidité remboursées', 'proratisation', false],
  ['rentes_atmp', 'especes', 'Rentes de victimes ATMP remboursées', 'proratisation', false],
].map(([id, grand_poste, libelle, affectation, soins_courants, precaution]) => ({ id, grand_poste, libelle, affectation, soins_courants, ...(precaution ? { precaution } : {}) }));

// Les 18 postes affichés : regroupement des postes de la Cnam ; « ondam » :
// sous-objectif de l'ONDAM dont relève le poste (null : hors champ de l'ONDAM) ;
// « csbm » : poste de soins, comparable à la CSBM.
export const POSTES = [
  ['medecins', 'Médecins (généralistes et spécialistes)', 'Médecins', ['generalistes', 'specialistes'], 'so_ville'],
  ['infirmiers', 'Soins infirmiers', 'Infirmiers', ['infirmiers'], 'so_ville'],
  ['kine_paramedicaux', 'Kinésithérapie, autres paramédicaux, sages-femmes', 'Kinés et paramédicaux', ['kinesitherapie', 'autres_paramedicaux', 'sages_femmes'], 'so_ville'],
  ['dentaires', 'Soins dentaires', 'Dentaires', ['dentaires'], 'so_ville'],
  ['biologie', 'Biologie', 'Biologie', ['biologie'], 'so_ville'],
  ['medicaments', 'Médicaments', 'Médicaments', ['medicaments'], 'so_ville'],
  ['autres_produits', 'Autres produits de santé', 'Autres produits', ['autres_produits'], 'so_ville'],
  ['transports', 'Transports', 'Transports', ['transports'], 'so_ville'],
  ['autres_ville', 'Autres soins de ville', 'Autres soins de ville', ['autres_ville'], 'so_ville'],
  ['sejours_mco', 'Séjours MCO (liste en sus comprise)', 'Séjours MCO', ['mco_public', 'mco_prive', 'sus_public', 'sus_prive'], 'so_etab'],
  ['externes', 'Actes et consultations externes', 'Consultations externes', ['externes_public'], 'so_etab'],
  ['psychiatrie', 'Psychiatrie', 'Psychiatrie', ['psy_public', 'psy_prive'], 'so_etab'],
  ['ssr', 'Soins de suite et de réadaptation', 'SSR', ['ssr_public', 'ssr_prive'], 'so_etab'],
  ['had', 'Hospitalisation à domicile', 'HAD', ['had_public', 'had_prive'], 'so_etab'],
  ['ij_maladie', 'Indemnités journalières maladie et AT-MP', 'IJ maladie et AT-MP', ['ij_maladie'], 'so_ville'],
  ['invalidite', 'Invalidité', 'Invalidité', ['invalidite'], null],
  ['rentes_atmp', 'Rentes AT-MP', 'Rentes AT-MP', ['rentes_atmp'], null],
  ['ij_maternite', 'Indemnités journalières maternité et autres prestations', 'IJ maternité', ['ij_maternite'], null],
].map(([id, libelle, court, composantes, ondam]) => {
  const grand_poste = POSTES_CNAM.find(p => p.id === composantes[0]).grand_poste;
  return { id, libelle, court, grand_poste, composantes, ondam, csbm: grand_poste !== 'especes' };
});

// Libellés courts des groupes de niveau 1 (affichage) ; les autres niveaux gardent le libellé de la Cnam.
export const COURTS = {
  HHP_CAT_INC: 'Hospitalisations ponctuelles hors pathologies',
  CAN_CAT_CAT: 'Cancers',
  MCV_CAT_CAT: 'Maladies cardioneurovasculaires',
  PSY_CAT_CAT: 'Maladies psychiatriques',
  POP_TOT_ABS: 'Aucune pathologie, traitement ni épisode repéré',
  DIA_CAT_CAT: 'Diabète',
  MAT_CAT_INC: 'Maternité',
  NEU_CAT_CAT: 'Maladies neurologiques',
  IRV_CAT_CAT: 'Maladies inflammatoires, rares, VIH',
  TPS_CAT_EXC: 'Traitements psychotropes (hors pathologies)',
  TFC_CAT_EXC: 'Traitements du risque vasculaire (hors pathologies)',
  [CODE_SOINS_COURANTS]: 'Soins courants (toute la population)',
  IRT_CAT_CAT: 'Insuffisance rénale chronique terminale',
  RES_CAT_EXC: 'Maladies respiratoires chroniques',
  ALD_CAT_CAT: 'Autres affections de longue durée',
  MFP_CAT_EXC: 'Maladies du foie ou du pancréas',
  TAA_CAT_EXC: 'Traitements antalgiques ou anti-inflammatoires',
  INF_COV_HOS: 'Hospitalisation pour Covid-19',
};

// Nature de chaque groupe de niveau 1 (version 0.49.0), d'après la typologie de
// la cartographie : pathologies, traitements chroniques (hors pathologie),
// épisodes de soins, et groupes qui ne sont pas des pathologies (hospitalisations
// ponctuelles, personnes sans pathologie repérée, soins courants). Les
// sous-groupes prennent la nature de leur groupe de niveau 1.
export const NATURES = {
  pathologie: 'Pathologie', traitement: 'Traitement chronique', episode: 'Épisode de soins', hors_pathologie: 'Hors pathologie',
};
export const NATURE_GROUPE = {
  CAN_CAT_CAT: 'pathologie', DIA_CAT_CAT: 'pathologie', IRT_CAT_CAT: 'pathologie', MCV_CAT_CAT: 'pathologie', MFP_CAT_EXC: 'pathologie',
  IRV_CAT_CAT: 'pathologie', NEU_CAT_CAT: 'pathologie', PSY_CAT_CAT: 'pathologie', RES_CAT_EXC: 'pathologie', ALD_CAT_CAT: 'pathologie',
  TAA_CAT_EXC: 'traitement', TFC_CAT_EXC: 'traitement', TPS_CAT_EXC: 'traitement',
  MAT_CAT_INC: 'episode', INF_COV_HOS: 'episode',
  HHP_CAT_INC: 'hors_pathologie', POP_TOT_ABS: 'hors_pathologie', top_SoiCour: 'hors_pathologie',
};

// Formes abrégées des libellés courts les plus longs, pour le diagramme sur
// petit écran (le libellé court reste dans le nom accessible et la fiche).
export const ABREGES = {
  HHP_CAT_INC: 'Hospitalisations ponctuelles',
  POP_TOT_ABS: 'Sans pathologie repérée',
  IRV_CAT_CAT: 'Inflammatoires, rares, VIH',
  TPS_CAT_EXC: 'Traitements psychotropes',
  TFC_CAT_EXC: 'Risque vasculaire (traitements)',
  [CODE_SOINS_COURANTS]: 'Soins courants',
  IRT_CAT_CAT: 'Insuffisance rénale terminale',
  RES_CAT_EXC: 'Maladies respiratoires',
  ALD_CAT_CAT: 'Autres ALD',
  MFP_CAT_EXC: 'Foie ou pancréas',
  TAA_CAT_EXC: 'Antalgiques (traitements)',
  INF_COV_HOS: 'Covid-19 (hospitalisation)',
  // niveaux 2 et 3 (zooms)
  MCV_TRC_IND: 'Rythme ou conduction cardiaque',
  PSY_ENF_IND: 'Troubles débutant dans l’enfance',
  TFC_HTA_EXC: 'Antihypertenseurs',
  TFC_LIP_EXC: 'Hypolipémiants',
  TPS_ADR_EXC: 'Antidépresseurs ou thymorégulateurs',
  TPS_ANX_EXC: 'Anxiolytiques',
  TPS_HYP_EXC: 'Hypnotiques',
  TPS_NLE_EXC: 'Neuroleptiques',
  CAN_BPU_SUR: 'Bronchopulmonaire, surveillance',
  CAN_SEI_SUR: 'Cancer du sein, surveillance',
  CAN_PRO_SUR: 'Prostate, surveillance',
  IFL_MIC_IND: 'Inflammatoires intestinales',
  IFL_SPA_IND: 'Spondylarthrite et apparentées',
  IFL_PRM_IND: 'Polyarthrite et apparentées',
  IFL_AUT_IND: 'Autres inflammatoires chroniques',
  RAR_MMH_IND: 'Métaboliques héréditaires, amylose',
  RAR_HTH_CAT: 'Hémophilie, hémostase grave',
};

// ---------------------------------------------------------------------------
// Lecture de l'extrait (séparateur « ; », sans guillemets : vérifié).

export function lireExtrait(texte = fs.readFileSync(path.join(RACINE, EXTRAIT), 'utf8')) {
  const [entete, ...lignes] = texte.replace(/\n$/, '').split('\n');
  const cols = entete.split(';');
  return lignes.map(l => {
    const v = l.split(';');
    if (v.length !== cols.length) throw new Error(`Ligne mal formée : ${l}`);
    return Object.fromEntries(cols.map((c, i) => [c, v[i]]));
  });
}

const md = euros => Math.round(Number(euros) / 1000) / 1e6; // euros → Md€, au millier d'euros
const niveaux = l => l.niveau_prioritaire.split(',');

function enregistrement(par_annee, unite, reference) {
  return { par_annee, unite, annee: null, statut: 'officiel', source: SOURCE, reference, date_controle: DATE };
}

// Construit le contenu de data/pathologies.json à partir des lignes de l'extrait.
export function construire(lignes) {
  const cnamId = Object.fromEntries(POSTES_CNAM.map(p => [p.libelle, p.id]));
  const parCode = new Map();
  for (const l of lignes) {
    if (!ANNEES.includes(Number(l.annee))) throw new Error(`Année hors champ : ${l.annee}`);
    if (!parCode.has(l.top)) parCode.set(l.top, []);
    parCode.get(l.top).push(l);
  }
  // Ligne de référence de chaque code (dernière année) : libellés, niveaux, rang.
  const ref = code => parCode.get(code).find(l => l.dep_niv_2 === LIGNE_TOTAL && l.annee === String(ANNEES[ANNEES.length - 1]));
  const codes = [...parCode.keys()];
  const niv = code => niveaux(ref(code));
  const libelleDe = code => {
    const r = ref(code), n = niv(code);
    if (code === CODE_SOINS_COURANTS || code === CODE_TOTAL) return r.patho_niv1;
    if (n.includes('1')) return r.patho_niv1;
    if (n.includes('2')) return r.patho_niv2;
    return r.patho_niv3;
  };
  const parentDe = code => {
    const r = ref(code), n = niv(code);
    if (code === CODE_TOTAL) return undefined;
    if (n.includes('1')) return null;
    if (n.includes('2')) return codes.find(c => c !== code && niv(c).includes('1') && ref(c).patho_niv1 === r.patho_niv1);
    return codes.find(c => c !== code && niv(c)[0] === '2' && ref(c).patho_niv2 === r.patho_niv2);
  };

  const reference = code => `data.ameli.fr, jeu « depenses » (version du 6 juillet 2026), extrait ${EXTRAIT}, code ${code}`;
  const decrire = code => {
    const ls = parCode.get(code);
    const montants = {}, total = {}, patients = {};
    for (const a of ANNEES) {
      const an = ls.filter(l => l.annee === String(a));
      montants[a] = {};
      for (const p of POSTES_CNAM) {
        const l = an.find(x => x.dep_niv_2 === p.libelle);
        if (!l || l.type_somme !== 'Partiel') throw new Error(`${code} ${a} : poste absent ${p.libelle}`);
        montants[a][p.id] = md(l.montant);
      }
      const t = an.find(x => x.dep_niv_2 === LIGNE_TOTAL);
      total[a] = { total: md(t.montant) };
      if (t.ntop !== '') patients[a] = { patients: Number(t.ntop) };
    }
    for (const l of ls) if (l.type_somme === 'Partiel' && !(l.dep_niv_2 in cnamId)) throw new Error(`${code} : poste inconnu ${l.dep_niv_2}`);
    const g = {
      id: code,
      libelle: libelleDe(code),
      ...(COURTS[code] ? { court: COURTS[code] } : {}),
      ...(ABREGES[code] ? { abrege: ABREGES[code] } : {}),
      parent: parentDe(code),
      ordre: ref(code).tri === '' ? (code === CODE_SOINS_COURANTS ? 1000 : 0) : Number(ref(code).tri),
      montants: enregistrement(montants, 'Md€', `${reference(code)}, lignes « Partiel » (27 postes) ; euros convertis en Md€, arrondis au millier d’euros.`),
      total: enregistrement(total, 'Md€', `${reference(code)}, ligne « ${LIGNE_TOTAL} » ; euros convertis en Md€, arrondis au millier d’euros.`),
    };
    if (Object.keys(patients).length) g.patients = enregistrement(patients, 'personnes', `${reference(code)}, colonne « ntop » de la ligne « ${LIGNE_TOTAL} ».`);
    if (g.parent === undefined) delete g.parent;
    return g;
  };

  const groupes = codes.filter(c => c !== CODE_TOTAL).map(decrire).sort((a, b) => a.ordre - b.ordre);
  // nature : celle du groupe de niveau 1 (une nature manquante est une erreur)
  const racine = g => (g.parent ? racine(groupes.find(x => x.id === g.parent)) : g);
  for (const g of groupes) {
    const nature = NATURE_GROUPE[racine(g).id];
    if (!nature) throw new Error(`Nature inconnue pour le groupe ${racine(g).id}`);
    g.nature = nature;
  }
  const total = decrire(CODE_TOTAL);
  return {
    description: 'Dépenses par pathologie (lot 5) : cartographie des pathologies et des dépenses de l’Assurance Maladie (data.ameli.fr, jeu « depenses »), 2021 à 2024. Montants remboursés par l’ensemble des régimes et affectés à chaque groupe de pathologies, de traitements chroniques ou d’épisodes de soins, par poste de la cartographie (mode d’affectation de chaque poste d’après la méthode d’avril 2026) ; effectifs de patients. Écrit par outils/importer-pathologies.mjs depuis l’extrait conservé ; lu par src/pathologies.js. Pas encore lu par le site (interface après la fusion du lot 3).',
    champ: 'Dépenses remboursées individualisables (rattachables à une personne), tous régimes, prestations en espèces comprises. Ni CSBM ni ONDAM : la vue ne se raccorde pas aux financeurs du diagramme principal ; son total est rapproché de l’ONDAM réalisé et de la part Sécurité sociale de la CSBM.',
    lecture: 'Les montants sont exclusifs : chaque euro est affecté à un seul groupe, et la somme des groupes, soins courants compris, égale le total. Les patients ne le sont pas : une personne compte dans chacun de ses groupes. La dépense par patient est la dépense affectée au groupe rapportée à ses patients, non la dépense totale de ces patients.',
    methode_affectation: 'Méthode d’affectation de l’Assurance Maladie (mise à jour d’avril 2026). La dépense de chaque poste est partagée, sans double compte, entre les pathologies, traitements et épisodes de soins repérés, les hospitalisations hors pathologies, les personnes sans pathologie repérée et les soins courants. Les séjours hospitaliers sont affectés directement : chacun est rattaché à une seule pathologie d’après ses diagnostics ; les indemnités journalières maternité vont à la maternité. Avant toute affectation, un forfait de consommation courante de soins, par poste, âge et sexe, est retranché des soins de ville (hors transports et sages-femmes) et des indemnités journalières maladie et AT-MP de chaque personne : leur somme forme les soins courants. Les autres postes (soins de ville, médicaments compris, consultations externes des hôpitaux publics, indemnités journalières maladie et AT-MP, invalidité, rentes AT-MP) sont proratisés : la dépense d’une personne qui a plusieurs pathologies est partagée entre elles au prorata des dépenses moyennes des personnes qui n’ont que l’une d’elles.',
    rapprochement: {
      ondam: 'Postes rattachés à l’ONDAM : soins de ville et indemnités journalières maladie et AT-MP au sous-objectif « soins de ville », hospitalisations au sous-objectif « établissements de santé » ; invalidité, rentes AT-MP et indemnités journalières maternité hors champ de l’ONDAM (rattachement supposé, à référencer). Seul l’écart total est solide : la frontière entre ville et établissements n’est pas la même dans les deux sources.',
      csbm: 'Soins de ville et hospitalisations de la cartographie, rapprochés du financement de la CSBM par la Sécurité sociale (comptes de la santé, financeur f110) ; prestations en espèces exclues, hors CSBM.',
    },
    natures: NATURES,
    grands_postes: GRANDS_POSTES,
    postes_cnam: POSTES_CNAM,
    postes: POSTES,
    total,
    groupes,
  };
}

// ---------------------------------------------------------------------------

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const donnees = construire(lireExtrait());
  const ecart = Math.max(...ANNEES.map(a => {
    const racines = donnees.groupes.filter(g => g.parent === null);
    const s = racines.reduce((t, g) => t + g.total.par_annee[a].total, 0);
    return Math.abs(s - donnees.total.total.par_annee[a].total);
  }));
  console.log(`${donnees.groupes.length} groupes, ${donnees.postes_cnam.length} postes de la Cnam, ${donnees.postes.length} postes affichés ; écart maximal somme des groupes − total : ${(ecart * 1e3).toFixed(3)} M€`);
  if (process.argv.includes('--ecrire')) {
    fs.writeFileSync(path.join(RACINE, SORTIE), versTexte(donnees));
    console.log(`Écrit : ${SORTIE}`);
  }
}
