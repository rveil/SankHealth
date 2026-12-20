// Repères hors champ du lot 0.79 (contenus non affichés, docs/contenus-non-affiches.md) :
// produit data/reperes.json.
//
//   - prescriptions : montants prescrits par les médecins libéraux, par poste
//     (data.ameli, jeu « prescriptions », base de remboursement), pour les blocs
//     des médecins (fiches, onglet Détail) ; repère hors champ, non additif au
//     diagramme (la dépense prescrite est comptée chez l'exécutant) ;
//   - champs et encarts de ces éléments (règle de l'audit des champs,
//     src/champs.js), à valider.
// Valeurs reprises sans modification des extraits de sources/ ; une somme de
// lignes publiées est « calculé ».
//
// Usage : node outils/importer-reperes.mjs [--ecrire] (sans option : contrôle seul).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { versTexte } from './json.mjs';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SORTIE = 'data/reperes.json';
export const DATE_CONTROLE = '2026-12-20';
const lire = f => fs.readFileSync(path.join(RACINE, f), 'utf8');
const csv = f => { const [t, ...l] = lire(f).trim().split('\n').map(x => x.split(';')); return l.map(x => Object.fromEntries(t.map((c, i) => [c, x[i]]))); };
const enr = (valeurs, unite, statut, source, reference, extra = {}) => ({ valeurs, unite, annee: Math.max(...Object.keys(valeurs).map(Number)), statut, source, reference, date_controle: DATE_CONTROLE, ...extra });
const arrondi = v => Math.round(v * 1e6) / 1e6;

// ---- Prescriptions des médecins libéraux (data.ameli) ----
const PRESC = 'sources/data-ameli/extraits/prescriptions-france-2021-2025.csv';
export const POSTES = { 1: 'médicaments', 2: 'dispositifs médicaux (liste des produits et prestations)', 3: 'biologie', 4: 'soins infirmiers', 5: 'kinésithérapie', 6: 'transports des malades', 7: 'indemnités journalières', 8: 'autres', total: 'total' };
// bloc du site → catégories de professionnels du jeu (plusieurs : somme, statut calculé)
export const CORRESPONDANCES = {
  agg_med: ['Ensemble des médecins'],
  mg: ['Médecins généralistes (hors médecins à expertise particulière - MEP)', 'Médecins généralistes à expertise particulière (MEP)'],
  ms: ['Ensemble des médecins spécialistes (hors généralistes)'],
  spec_ophtalmologie: ['Ophtalmologues'], spec_orl: ['Oto-rhino-laryngologistes'], spec_anesthesie: ['Anesthésistes-réanimateurs'],
  spec_cardiologie: ['Cardiologues'], spec_dermatologie: ['Dermatologues'], spec_gynecologie: ['Gynécologues médicaux et obstétriciens'],
  spec_pediatrie: ['Pédiatres'], spec_psychiatrie: ['Psychiatres'], spec_radiotherapie: ['Radiothérapeutes'],
  imagerie: ['Radiologues', 'Médecins nucléaires'],
};
function prescriptions() {
  const lignes = csv(PRESC);
  const par_bloc = {};
  for (const [id, cats] of Object.entries(CORRESPONDANCES)) {
    par_bloc[id] = { categories: cats, postes: {} };
    for (const p of Object.keys(POSTES)) {
      const v = {};
      for (const a of ['2021', '2022', '2023', '2024', '2025']) {
        const xs = cats.map(c => lignes.find(l => l.annee === a && l.profession_sante === c && l.poste_prescription === p));
        if (xs.some(x => !x)) throw new Error(`prescriptions : ${id} ${p} ${a} absent`);
        v[a] = arrondi(xs.reduce((t, x) => t + Number(x.montant_total_prescription), 0) / 1e9);
      }
      par_bloc[id].postes[p] = enr(v, 'Md€', cats.length > 1 ? 'calcule' : 'officiel', 'ameli_prescriptions',
        `Assurance Maladie, data.ameli.fr, jeu « prescriptions », France entière, ${cats.map(c => `« ${c} »`).join(' + ')}, poste « ${p === 'total' ? 'total postes de prescriptions' : POSTES[p]} », montant total prescrit en base de remboursement (extrait ${PRESC})`,
        cats.length > 1 ? { methode: 'Somme des catégories de professionnels publiées.' } : {});
    }
  }
  return { postes: POSTES, par_bloc };
}

// ---- Dépassements d'honoraires des médecins libéraux (data.ameli, jeu « honoraires ») ----
const HONO = 'sources/data-ameli/extraits/honoraires-france-2021-2025-toutes-professions.csv';
// mêmes blocs que les prescriptions ; généralistes : ligne « Ensemble » publiée
export const CORRESPONDANCES_HONORAIRES = { ...CORRESPONDANCES, mg: ['Ensemble des médecins généralistes'] };
function depassements() {
  const lignes = csv(HONO).filter(l => l.region === '99' && l.departement === '999');
  const par_bloc = {};
  for (const [id, cats] of Object.entries(CORRESPONDANCES_HONORAIRES)) {
    const serie = champ => {
      const v = {};
      for (const a of ['2021', '2022', '2023', '2024', '2025']) {
        const xs = cats.map(c => lignes.find(l => l.annee === a && l.profession_sante === c));
        if (xs.some(x => !x || x[champ] === '')) throw new Error(`honoraires : ${id} ${champ} ${a} absent`);
        v[a] = arrondi(xs.reduce((t, x) => t + Number(x[champ]), 0) / 1e9);
      }
      return v;
    };
    const ref = quoi => `Assurance Maladie, data.ameli.fr, jeu « honoraires », France entière (région 99, département 999), ${cats.map(c => `« ${c} »`).join(' + ')}, ${quoi} (extrait ${HONO})`;
    // extrait de la consultation du 12 décembre 2026 (registre, ameli_honoraires)
    const plusieurs = { date_controle: '2026-12-12', ...(cats.length > 1 ? { methode: 'Somme des catégories de professionnels publiées.' } : {}) };
    par_bloc[id] = {
      categories: cats,
      depassements: enr(serie('depassements_totaux'), 'Md€', cats.length > 1 ? 'calcule' : 'officiel', 'ameli_honoraires', ref('« depassements_totaux »'), plusieurs),
      sans_depassement: enr(serie('hono_sans_depassement_totaux'), 'Md€', cats.length > 1 ? 'calcule' : 'officiel', 'ameli_honoraires', ref('« hono_sans_depassement_totaux »'), plusieurs),
    };
  }
  return { par_bloc };
}

// ---- Reste à charge après complémentaire par poste et dixième de niveau de vie (DREES, CS 2026, fiche 14, graphique 6) ----
const RAC = 'sources/drees-complementaire/cs26-fiche14-graphique6.csv';
// libellés de la DREES → identifiants
export const POSTES_RAC = { 'Optique': 'optique', 'Médecins': 'medecins', 'Prothèses dentaires': 'protheses_dentaires', 'Autres (médicaments, etc.)': 'autres', 'Hôpital public et privé': 'hopital', 'Prothèses auditives': 'protheses_auditives', 'Orthodontie': 'orthodontie', 'Total': 'total' };
function racParPoste() {
  const lignes = csv(RAC);
  const categories = lignes.map(l => (l.categorie === 'Ensemble' ? 'ensemble' : l.categorie));
  const postes = {};
  for (const [lib, id] of Object.entries(POSTES_RAC)) {
    postes[id] = {
      libelle: lib === 'Autres (médicaments, etc.)' ? 'Autres (médicaments, etc.)' : lib,
      valeurs: Object.fromEntries(lignes.map((l, i) => [categories[i], Number(l[lib])])),
      unite: '€ par personne', annee: 2023, statut: 'officiel', source: 'drees_complementaire_2026',
      reference: `DREES, La complémentaire santé, édition 2026, fiche 14, graphique 6 (p. 109), série « ${lib} » : fichier de données de la fiche (XLSX, onglet « Fiche 14 - Graphique 6 »), extrait ${RAC}`,
      date_controle: DATE_CONTROLE,
    };
  }
  return { categories, postes };
}

// ---- Taxe de solidarité additionnelle (data/organismes.json, ensemble « complementaires », CCSS) : lue par src/reperes-financeurs.js ----
// ---- Rapprochement des honoraires des spécialistes (data/organismes.json, ensemble « medecins_specialistes ») : idem ----

// ---- Comparaisons internationales (DREES, CNS 2026, fiche 29, tableur « Partie 4 ») ----
const INTER = 'sources/drees-etat/cns-2026-partie4-graphiques-4-5-6.csv';
// libellés de la DREES → identifiants des pays de data/contexte.json (international.pays)
const PAYS = { 'Allemagne': 'DE', 'Autriche': 'AT', 'France': 'FR', 'Belgique': 'BE', 'Suède': 'SE', 'Finlande': 'FI', 'Pays-Bas': 'NL', 'Danemark': 'DK', 'Irlande': 'IE', 'Luxembourg': 'LU', 'Portugal': 'PT', 'Espagne': 'ES', 'Italie': 'IT', 'Grèce': 'GR', 'Chypre': 'CY', 'Slovénie': 'SI', 'Tchéquie': 'CZ', 'Pologne': 'PL', 'Lettonie': 'LV', 'Slovaquie': 'SK', 'Estonie': 'EE', 'Lituanie': 'LT', 'Hongrie': 'HU', 'Bulgarie': 'BG', 'Croatie': 'HR', 'Roumanie': 'RO', 'États-Unis': 'US', 'Suisse': 'CH', 'Canada': 'CA', 'Royaume-Uni': 'UK', 'Japon': 'JP', 'Norvège': 'NO', 'Islande': 'IS', 'Union européenne': 'UE' };
export const INDICATEURS_INTERNATIONAUX = {
  dcsi_par_habitant_ppa: { graphique: '4', serie: 'dcsi_par_habitant_ppa', unite: '€ PPA santé par habitant (France = 1)', page: 'p. 185', libelle: 'DCSi par habitant en parité de pouvoir d’achat santé' },
  part_publique: { graphique: '5', serie: 'Part totale des administrations publiques', unite: '% de la DCSi', page: 'p. 188', libelle: 'part de la DCSi financée par les administrations publiques' },
  part_menages: { graphique: '5', serie: 'Ménages', unite: '% de la DCSi', page: 'p. 188', libelle: 'part de la DCSi financée par les ménages (reste à charge)' },
  soins_longue_duree: { graphique: '6-7', serie: 'Soins de longue durée', unite: '% de la DCSi', page: 'p. 189', libelle: 'part des soins de longue durée dans la DCSi' },
};
function international() {
  const lignes = csv(INTER);
  const indicateurs = {};
  for (const [id, d] of Object.entries(INDICATEURS_INTERNATIONAUX)) {
    const par_annee = {};
    for (const l of lignes.filter(x => x.graphique === d.graphique && x.indicateur === d.serie)) {
      const pays = PAYS[l.pays];
      if (!pays) throw new Error(`international : pays inconnu ${l.pays}`);
      (par_annee[l.annee] ||= {})[pays] = Math.round(Number(l.valeur) * (d.unite.startsWith('€') ? 1 : 100)) / (d.unite.startsWith('€') ? 1 : 100);
    }
    indicateurs[id] = {
      libelle: d.libelle, par_annee, unite: d.unite, annee: null, statut: 'officiel', source: 'drees_cns2026_panorama',
      reference: `DREES, Les dépenses de santé en 2025, édition 2026, fiche 29, graphique ${d.graphique === '6-7' ? '6 et 7' : d.graphique} (${d.page}), série « ${d.serie === 'dcsi_par_habitant_ppa' ? 'DCSi par habitant en PPA santé' : d.serie} » : tableur « CNS2026 - Partie 4 Comparaisons internationales », extrait ${INTER}`,
      date_controle: DATE_CONTROLE,
      methode: d.unite.startsWith('€') ? 'Valeurs du tableur arrondies à l’euro.' : 'Valeurs du tableur arrondies au centième de point.',
      note: 'Données de la DREES pour la France ; OCDE, Eurostat et OMS (système international des comptes de la santé, SHA) pour les autres pays. Union européenne : moyenne des pays disponibles.',
    };
  }
  return { indicateurs };
}

// ---- Activité hospitalière par catégorie (SAE, outils/extraire-sae-activite.py ; même classement que les capacités) ----
const SAE_ACTIVITE = 'sources/drees-sae/sae-activite-departements-2021-2025.csv';
// feuilles de catégorie (outils/categorie_sae.py ; data/carte.json, etablissements.feuilles)
const FEUILLES_SAE = ['chu_chr', 'ch', 'clcc', 'pnl_tarifs_publics_autres', 'pnl_tarifs_prives', 'lucratif'];
export const ACTIVITES_HOSPITALIERES = [
  { id: 'mco', libelle: 'Médecine, chirurgie, obstétrique (MCO)', court: 'MCO', table: 'MCO', indicateurs: [
    { id: 'sejours_hc', libelle: 'Séjours en hospitalisation complète', variables: 'SEJHC_MCO' },
    { id: 'dont_sejours_0_jour', libelle: 'dont séjours de 0 jour', variables: 'SEJ0_MCO', dont: true },
    { id: 'journees_hc', libelle: 'Journées en hospitalisation complète', variables: 'JOU_MCO' },
    { id: 'sejours_hp', libelle: 'Séjours en hospitalisation partielle ou chirurgie ambulatoire', variables: 'SEJHP_MCO' },
    { id: 'seances', libelle: 'Séances (dialyse, chimiothérapie, radiothérapie…)', variables: 'SEA_MCO' },
  ] },
  { id: 'smr', libelle: 'Soins médicaux et de réadaptation (SMR)', court: 'SMR', table: 'SSR (SMR en 2025), ligne SSR_TOT', indicateurs: [
    { id: 'sejours_hc', libelle: 'Séjours en hospitalisation complète', variables: 'SEJHC' },
    { id: 'journees_hc', libelle: 'Journées en hospitalisation complète', variables: 'JOUHC' },
    { id: 'journees_hp', libelle: 'Journées en hospitalisation partielle', variables: 'JOUHP' },
  ] },
  { id: 'psy', libelle: 'Psychiatrie', court: 'psychiatrie', table: 'PSY, ligne TOT', indicateurs: [
    { id: 'sejours_htp', libelle: 'Séjours à temps plein', variables: 'SEJ_HTP' },
    { id: 'journees_htp', libelle: 'Journées à temps plein', variables: 'JOU_HTP' },
    { id: 'venues_hp', libelle: 'Venues en hospitalisation de jour ou de nuit', variables: 'VEN_HDJ + VEN_HDN' },
  ] },
  { id: 'had', libelle: 'Hospitalisation à domicile (HAD)', court: 'HAD', table: 'HAD (publiée à partir de 2023)', indicateurs: [
    { id: 'sejours', libelle: 'Séjours', variables: 'SEJ_HAD' },
    { id: 'journees', libelle: 'Journées', variables: 'JOU_HAD' },
  ] },
];
function activiteHospitaliere() {
  const lignes = csv(SAE_ACTIVITE);
  const annees = [...new Set(lignes.map(l => l.annee))].sort();
  const indicateurs = {};
  for (const act of ACTIVITES_HOSPITALIERES) for (const ind of act.indicateurs) for (const cat of FEUILLES_SAE) {
    // années où la table existe (HAD : 2023 et après) ; zéro si la catégorie n'a pas d'activité
    const ans = annees.filter(a => lignes.some(l => l.annee === a && l.activite === act.id));
    const fr = Object.fromEntries(ans.map(a => [a, { FR: 0 }]));
    for (const l of lignes) if (l.activite === act.id && l.indicateur === ind.id && l.categorie === cat) fr[l.annee].FR += Number(l.valeur);
    (((indicateurs[act.id] ||= {})[ind.id] ||= {})[cat] = { france: {
      par_annee: fr, unite: ind.id.startsWith('journees') ? 'journées' : ind.id === 'seances' ? 'séances' : ind.id === 'venues_hp' ? 'venues' : 'séjours', annee: null, statut: 'calcule', source: 'drees_sae_bases',
      reference: `DREES, Statistique annuelle des établissements de santé, bases statistiques, table ${act.table}, variable ${ind.variables} (extrait ${SAE_ACTIVITE})`,
      date_controle: DATE_CONTROLE,
      methode: 'Somme des déclarations annuelles des établissements (entités géographiques) de la catégorie, classés par la table ID selon outils/categorie_sae.py (outils/extraire-sae-activite.py).',
    } });
  }
  return { annees, activites: ACTIVITES_HOSPITALIERES.map(({ indicateurs: i, ...a }) => ({ ...a, indicateurs: i })), indicateurs };
}

// ---- Champs et encarts des éléments de ce fichier (règle de l'audit des champs) ----
const c = (population, activite, etablissements = null, territoire = 'france_entiere', temps = 'annee') => ({ population, activite, etablissements, territoire, temps });
export const CHAMPS = {
  // dépense prescrite par les médecins libéraux et exécutée par d'autres professionnels, en base de remboursement ;
  // France entière : métropole et cinq DROM, Mayotte comprise (fiche du jeu ; docs/recherche/data-ameli.md), hors COM
  // comptes de la branche maladie tous régimes (CCSS, data/organismes.json) : champ de la PUMa
  // reste à charge après complémentaire (Ines-Omar 2023) : ménages ordinaires, dépense individualisable, métropole
  drees_ines_omar_rac_amc: c('menages_ordinaires', 'depense_individualisable_presentee_amo', null, 'france_metropolitaine', 'annee_2023'),
  // taxe de solidarité additionnelle : recette de la CNAM-Maladie, flux hors CSBM
  ccss_tsa: c('assures_complementaire', 'taxe_sur_cotisations'),
  ccss_branche_maladie: c('assures_puma', 'charges_branche_maladie'),
  ameli_prescriptions: c('prescriptions_des_medecins_liberaux', 'prescriptions_executees_base_remboursement'),
};
const E = (textes, dimensions) => ({ textes, dimensions: { defaut: dimensions }, a_valider: true });
export const ENCARTS = {
  prescriptions: E({
    defaut: 'repère hors champ : dépense prescrite par ces médecins et exécutée par d’autres (pharmacies, infirmiers, kinésithérapeutes, laboratoires, transporteurs…), en base de remboursement ; hors indemnités journalières, elle est déjà comptée dans les blocs de ces exécutants ; elle ne s’ajoute pas au montant de ce bloc.',
    // ONDAM : les indemnités journalières y forment un bloc (consommation.json, postes_hors_csbm « ij », périmètre ondam) ;
    // la DCSi, comme la CSBM, les exclut
    ondam: 'repère hors champ : dépense prescrite par ces médecins et exécutée par d’autres (pharmacies, infirmiers, kinésithérapeutes, laboratoires, transporteurs…), en base de remboursement ; elle est déjà comptée dans les blocs de ces exécutants et, pour les indemnités journalières, dans le leur ; elle ne s’ajoute pas au montant de ce bloc.',
  }, ['population', 'activite']),
  // comptes de la branche maladie (src/branche-maladie.js) : fiche de la Sécurité sociale (défaut) et du périmètre ONDAM
  branche_maladie: { textes: {
    defaut: 'comptes de la branche maladie de tous les régimes de base : outre les soins, ils comprennent les indemnités journalières, les pensions d’invalidité, les transferts à d’autres organismes et les frais de gestion ; ils ne s’ajoutent pas au diagramme.',
    ondam: 'comptes de la branche maladie seulement : l’ONDAM comprend aussi des dépenses financées par d’autres branches (autonomie, accidents du travail et maladies professionnelles) ; les prestations dans le champ de l’ONDAM n’en sont qu’une partie.',
  }, dimensions: { defaut: ['activite'], ondam: ['activite'] }, declaration: 'ccss_branche_maladie', a_valider: true },
  rac_par_poste: { textes: {
    defaut: 'repère : reste à charge moyen par personne en 2023, estimé par microsimulation sur les ménages ordinaires de métropole et la seule dépense individualisable présentée au remboursement ; il ne se rapporte pas au montant de l’année affichée.',
  }, dimensions: { defaut: ['population', 'activite', 'territoire', 'temps'] }, declaration: 'drees_ines_omar_rac_amc', a_valider: true },
  tsa: { textes: {
    defaut: 'repère hors champ : taxe sur les cotisations des contrats de complémentaire santé, versée à l’assurance maladie ; ce n’est pas une dépense de soins et elle ne s’ajoute pas au montant.',
  }, dimensions: { defaut: ['activite'] }, declaration: 'ccss_tsa', a_valider: true },
  depassements: E({ defaut: 'repère : les dépassements recensés par l’Assurance Maladie comprennent ceux perçus en clinique, que le montant du bloc ne retient pas.' }, ['population']),
};
export const ELEMENTS_DETAIL = {
  prescriptions: { '*': { declaration: 'ameli_prescriptions', encart: 'prescriptions' } },
  // champ des honoraires de l'Assurance Maladie (data/effectifs.json, « ameli_honoraires » : libéraux, tous lieux)
  depassements: { '*': { declaration: 'ameli_honoraires', encart: 'depassements' } },
};

export function construire() {
  return {
    description: 'Repères hors champ du lot 0.79 (outils/importer-reperes.mjs, docs/contenus-non-affiches.md) : prescriptions des médecins libéraux par poste et dépassements d’honoraires par spécialité (data.ameli) ; reste à charge après complémentaire par poste et dixième de niveau de vie (DREES) ; comparaisons internationales de la DCSi (DREES, fiche 29) ; activité hospitalière par catégorie (SAE) ; champs et encarts de ces éléments (règle de l’audit des champs).',
    a_valider: true,
    prescriptions: prescriptions(),
    depassements: depassements(),
    rac_par_poste: racParPoste(),
    international: international(),
    activite_hospitaliere: activiteHospitaliere(),
    champs: CHAMPS,
    encarts: ENCARTS,
    elements_detail: ELEMENTS_DETAIL,
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const texte = versTexte(construire());
  if (process.argv.includes('--ecrire')) { fs.writeFileSync(path.join(RACINE, SORTIE), texte); console.log(SORTIE, 'écrit'); }
  else console.log(SORTIE, fs.existsSync(path.join(RACINE, SORTIE)) && lire(SORTIE) === texte ? 'à jour' : 'à réécrire (--ecrire)');
}
