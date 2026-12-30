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
  rac_par_habitant_ppa: { graphique: 'F30-2', fiche: 30, serie: 'rac_par_habitant_ppa', unite: '€ PPA santé par habitant (France = 1)', libelle: 'reste à charge des ménages par habitant en parité de pouvoir d’achat santé' },
};
function international() {
  const lignes = csv(INTER);
  const indicateurs = {};
  for (const [id, d] of Object.entries(INDICATEURS_INTERNATIONAUX)) {
    const par_annee = {};
    for (const l of lignes.filter(x => x.graphique === d.graphique && x.indicateur === d.serie)) {
      // Malte (fiche 30 seulement) : absente de la liste des pays de la fenêtre (fiche 29, données manquantes)
      if (l.pays === 'Malte') continue;
      const pays = PAYS[l.pays];
      if (!pays) throw new Error(`international : pays inconnu ${l.pays}`);
      (par_annee[l.annee] ||= {})[pays] = Math.round(Number(l.valeur) * (d.unite.startsWith('€') ? 1 : 100)) / (d.unite.startsWith('€') ? 1 : 100);
    }
    indicateurs[id] = {
      libelle: d.libelle, par_annee, unite: d.unite, annee: null, statut: 'officiel', source: 'drees_cns2026_panorama',
      reference: d.fiche === 30
        ? `DREES, Les dépenses de santé en 2025, édition 2026, fiche 30, graphique 2 « Reste à charge par habitant en 2023 et 2024, aux prix des soins de santé observés en France » : tableur « CNS2026 - Partie 4 Comparaisons internationales », onglet « F30 - Graph 2 », extrait ${INTER}`
        : `DREES, Les dépenses de santé en 2025, édition 2026, fiche 29, graphique ${d.graphique === '6-7' ? '6 et 7' : d.graphique} (${d.page}), série « ${d.serie === 'dcsi_par_habitant_ppa' ? 'DCSi par habitant en PPA santé' : d.serie} » : tableur « CNS2026 - Partie 4 Comparaisons internationales », extrait ${INTER}`,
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
// Capacités par activité et catégorie, France entière (version 0.90, périmètre « Établissements ») : lits et places
// au 31 décembre ; mêmes totaux que data/effectifs.json, « etablissements_france ».
const SAE_LITS = 'sources/drees-sae/sae-lits-places-departements-2021-2025.csv';
const TABLES_LITS = { mco: ['MCO', 'LIT_MCO', 'PLA_MCO'], smr: ['SSR (SMR en 2025), ligne SSR_TOT', 'LIT', 'PLA'], psy: ['PSY, ligne TOT', 'CAP_HTP', 'CAP_HDJ + CAP_HDN'], usld: ['USLD', 'LIT', null] };
function capacitesHospitalieres(annees) {
  const lignes = csv(SAE_LITS), r = {};
  for (const [act, [table, lits, places]] of Object.entries(TABLES_LITS)) for (const [cap, variable] of [['lits', lits], ['places', places]]) {
    if (!variable) continue;
    for (const cat of FEUILLES_SAE) {
      const fr = Object.fromEntries(annees.map(a => [a, { FR: 0 }]));
      for (const l of lignes) if (l.activite === act && l.capacite === cap && l.categorie === cat) fr[l.annee].FR += Number(l.valeur);
      (((r[act] ||= {})[cap] ||= {})[cat] = { france: {
        par_annee: fr, unite: cap, annee: null, statut: 'calcule', source: 'drees_sae_bases',
        reference: `DREES, Statistique annuelle des établissements de santé, bases statistiques, table ${table}, variable ${variable} (extrait ${SAE_LITS})`,
        date_controle: DATE_CONTROLE,
        methode: 'Somme des capacités au 31 décembre des établissements (entités géographiques) de la catégorie, classés par la table ID selon outils/categorie_sae.py (outils/extraire-sae-lits.py).',
      } });
    }
  }
  return r;
}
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
  return { annees, capacites: capacitesHospitalieres(annees), activites: ACTIVITES_HOSPITALIERES.map(({ indicateurs: i, ...a }) => ({ ...a, indicateurs: i })), indicateurs };
}

// ---- Situation financière des hôpitaux publics et des cliniques (DREES, Les établissements de santé 2026, fiches 25 et 26) ----
// Valeurs relues dans les extraits versés (sources/drees-fiches/) : chaque ligne est retrouvée par son libellé.
const F25 = 'sources/drees-fiches/es-2026-fiche25-extrait.txt', F26 = 'sources/drees-fiches/es-2026-fiche26-extrait.txt';
const RES_XLSX = 'sources/drees-fiches/es-2026-fiches25-26-xlsx-extrait.csv';
// séparateur de milliers : une seule espace (les colonnes sont séparées par plusieurs espaces)
const nombres = t => (t.match(/-?\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?:,\d+)?(?![\d,])|-?\d+(?:,\d+)?/g) || []).map(x => Number(x.replace(/[ \u00a0\u202f]/g, '').replace(',', '.')));
// ligne de l'extrait commençant par le libellé (après espaces), nombres qui la suivent sur la même ligne
// (suivante : les nombres sont sur la ligne non vide qui suit le libellé, libellé sur deux lignes)
function ligneExtrait(texte, libelle, n, suivante = false) {
  if (suivante) {
    const L = texte.split('\n'), i = L.findIndex(x => x.trim() === libelle);
    const l = i >= 0 ? L.slice(i + 1).find(x => x.trim()) : null;
    if (!l || nombres(l).length < n) throw new Error(`extrait : nombres après « ${libelle} » introuvables`);
    return nombres(l).slice(-n);
  }
  const l = texte.split('\n').find(x => x.trim().startsWith(libelle) && nombres(x.slice(x.indexOf(libelle) + libelle.length)).length >= n);
  if (!l) throw new Error(`extrait : ligne « ${libelle} » introuvable`);
  return nombres(l.slice(l.indexOf(libelle) + libelle.length)).slice(-n);
}
// catégories du tableau 1 de la fiche 25 : libellé (première ligne), identifiant
export const CATEGORIES_HOPITAUX = [
  ['des hôpitaux', 'ensemble', 'Ensemble des hôpitaux publics'], ['AP-HP', 'aphp', 'AP-HP'], ['Autres CHR', 'autres_chr', 'Autres CHR'],
  ['CH spécialisés', 'chs_psy', 'CH spécialisés en psychiatrie', true], ['CH ex-hôpitaux', 'ex_hopitaux_locaux', 'CH ex-hôpitaux locaux', true],
  ['Très grands CH', 'tres_grands_ch', 'Très grands CH'], ['Grands CH', 'grands_ch', 'Grands CH'], ['Moyens CH', 'moyens_ch', 'Moyens CH'], ['Petits CH', 'petits_ch', 'Petits CH'],
];
function situationFinanciere() {
  const t25 = lire(F25), t26 = lire(F26);
  const ans = (de, a) => Array.from({ length: a - de + 1 }, (_, i) => String(de + i));
  const serie = (vals, annees) => Object.fromEntries(annees.map((a, i) => [a, vals[i]]));
  const e = (valeurs, unite, source, reference, extra = {}) => ({ valeurs, unite, annee: Math.max(...Object.keys(valeurs).map(Number)), statut: 'officiel', source, reference, date_controle: '2026-12-07', ...extra });
  const T1 = 'DREES, Les établissements de santé en 2024, édition 2026, fiche 25, tableau 1 « Excédent ou déficit des hôpitaux publics depuis 2015 » (p. 184)';
  // tableau 1 : effectif, poids dans les recettes, 2015 à 2024 (12 nombres) ; libellés sur plusieurs lignes dans l'extrait
  const deficit = {};
  for (const [lib, id, nom, suivante] of CATEGORIES_HOPITAUX) {
    const v = ligneExtrait(t25, lib, 12, suivante);
    // effectif (entités juridiques) et poids dans les recettes de 2024 : colonnes du même tableau
    deficit[id] = { libelle: nom,
      excedent: e(serie(v.slice(2), ans(2015, 2024)), '% des recettes', 'drees_es2026_f25', `${T1}, ligne « ${nom} »`, { effectif_2024: v[0], poids_recettes_2024: v[1] }) };
  }
  const T2 = 'DREES, Les établissements de santé en 2024, édition 2026, fiche 25, tableau 2 « Produits et charges des hôpitaux publics (budget principal) depuis 2019 » (p. 186)';
  const titres = [['titre 1 : produits versés par l’Assurance maladie', 'produits_assurance_maladie'], ['titre 2 : produits à la charge des patients, organismes', 'produits_patients_oc_etat', true], ['titre 3 : autres produits', 'autres_produits'],
    ['titre 1 : charges de personnel', 'charges_personnel'], ['titre 2 : charges à caractère médical', 'charges_medicales'], ['titre 3 : charges à caractère hôtelier et général', 'charges_hotelieres'], ['titre 4 : charges d’amortissement, de provisions financières', 'charges_amortissements', true]];
  const budget = Object.fromEntries(titres.map(([lib, id, suivante]) => [id, e(serie(ligneExtrait(t25, lib, 6, suivante), ans(2019, 2024)), 'Md€', 'drees_es2026_f25', `${T2}, ligne « ${lib} »`)]));
  // recettes totales (budget global) : texte de la p. 186
  // texte sur deux colonnes dans l'extrait : les deux montants sont cherchés séparément
  const r24 = t25.match(/Les recettes atteignent ([\d,]+) milliards/), r23 = t25.match(/d’euros en 2024 \(après ([\d,]+) milliards d’euros en/);
  if (!r24 || !r23) throw new Error('fiche 25 : recettes totales introuvables');
  const rec = [null, r24[1], r23[1]];
  const recettes = e({ 2023: Number(rec[2].replace(',', '.')), 2024: Number(rec[1].replace(',', '.')) }, 'Md€', 'drees_es2026_f25', 'DREES, Les établissements de santé en 2024, édition 2026, fiche 25, texte p. 186 : « Les recettes atteignent 107,1 milliards d’euros en 2024 (après 103,6 milliards d’euros en 2023) » (budget global)');
  const T26 = 'DREES, Les établissements de santé en 2024, édition 2026, fiche 26, tableau 1 « Compte de résultat des cliniques privées depuis 2019 » (p. 196)';
  const c26 = (lib, unite) => e(serie(ligneExtrait(t26, lib, 6), ans(2019, 2024)), unite, 'drees_es2026_f26', `${T26}, ligne « ${lib.trim()} »`, { note: 'Données provisoires pour 2024.' });
  // résultat net en M€ (lot 0.79) : graphiques 1 des tableurs des fiches 25 et 26 (outils/extraire-es2026-resultats.py)
  const R = csv(RES_XLSX).filter(l => l.serie === 'Résultat net' && Number(l.annee) >= 2019);
  const resNet = (fiche, source, ref) => ({ ...e(Object.fromEntries(R.filter(l => l.fiche === fiche).map(l => [l.annee, Math.round(Number(l.valeur_millions_euros) * 10) / 10])), 'M€', source, ref), date_controle: DATE_CONTROLE });
  return {
    hopitaux_publics: { categories: deficit, recettes, budget_principal: budget,
      resultat_net: resNet('25', 'drees_es2026_f25', `DREES, Les établissements de santé en 2024, édition 2026, fiche 25, graphique 1 « Compte de résultat des hôpitaux publics depuis 2005 », série « Résultat net » : tableur de la fiche, onglet « ES_2026_F25 Graphique 1 » (extrait ${RES_XLSX})`) },
    cliniques: {
      recettes: c26('Recettes (en millions d’euros)', 'M€'), nombre: c26('Nombre de cliniques', 'cliniques'),
      ebe: c26('Excédent brut d’exploitation (en % des recettes)', '% des recettes'),
      resultat_exploitation: c26('Résultat d’exploitation (en % des recettes), dont :', '% des recettes'),
      resultat_net: c26('Résultat net (en % des recettes)', '% des recettes'),
      resultat_net_montant: { ...resNet('26', 'drees_es2026_f26', `DREES, Les établissements de santé en 2024, édition 2026, fiche 26, graphique 1 « Compte de résultat des cliniques privées depuis 2006 », série « Résultat net » : tableur de la fiche, onglet « ES2026_F26 Graphique 1 » (extrait ${RES_XLSX})`), note: 'Données provisoires pour 2024.' },
    },
  };
}

// ---- Frais de gestion par type d'organisme, prévention par nature (version 0.97, demandes de l'auteur) ----
// Deux postes de la DCSi que le diagramme ne détaille pas. Gestion : frais et dépenses financées de chaque type
// d'organisme, dans le même champ (comptes de la santé, gestion comprise, indemnités journalières exclues) ; frais des
// complémentaires par nature. Prévention : tableau complet de la DREES, par programme.
const CNS = 'sources/drees/cns_financement-2021-2025.csv', OC = 'sources/drees-oc/organismes_complementaires_comptes_detailles-2021-2024.csv', CNS25 = 'sources/drees-fiches/cns-2025-prevention-gestion-extrait.txt';
const DATES_097 = { drees_cns: '2026-12-08', drees_oc_comptes: '2026-12-06', drees_cns2025_panorama: '2026-12-30' };
const e097 = (valeurs, unite, statut, source, reference, extra) => ({ ...enr(valeurs, unite, statut, source, reference, extra), date_controle: DATES_097[source] });
export const ORGANISMES_GESTION = [['secu', 'f110', 'Sécurité sociale', null], ['prevoyance', 'f220', 'Institutions de prévoyance', 'Institutions de prévoyance'], ['mutuelles', 'f210', 'Mutuelles', 'Mutuelles'], ['assurances', 'f230', 'Entreprises d’assurance', "Entreprises d'assurance"], ['complementaires', 'f200', 'Ensemble des complémentaires', 'Ensemble']];
export const NATURES_GESTION = { acquisition: '2.3', administration: '2.4', sinistres: '2.2', cotisations: '1.1' };
function gestion() {
  const cns = csv(CNS), oc = lire(OC).replace(/^\uFEFF/, '').trim().split('\n').slice(1).map(l => l.split(';'));
  const serie = (poste, f) => { const r = Object.fromEntries(cns.filter(l => l.poste === poste && l.financeur === f).map(l => [l.annee, arrondi(Number(l.montant) / 1e9)])); if (Object.keys(r).length !== 5) throw new Error(`comptes de la santé : ${poste} ${f}`); return r; };
  const code = (type, c) => { const r = Object.fromEntries(oc.filter(l => l[1] === type && l[2] === 'Ensemble' && l[4] === c).map(l => [l[0], arrondi(Number(l[3]) / 1000)])); if (Object.keys(r).length !== 4) throw new Error(`comptes des complémentaires : ${type} ${c}`); return r; };
  const ref = (poste, nom, f) => `data.drees, jeu « cns_financement » (comptes de la santé, édition 2026), poste ${poste} « ${nom} », financeur ${f} ; extrait ${CNS}`;
  return { organismes: Object.fromEntries(ORGANISMES_GESTION.map(([id, f, libelle, type]) => [id, {
    libelle,
    gestion: e097(serie('q30000', f), 'Md€', 'officiel', 'drees_cns', ref('q30000', 'Gouvernance', f)),
    depenses: e097(serie('d00000', f), 'Md€', 'officiel', 'drees_cns', ref('d00000', 'Dépense courante de santé au sens international (DCSi)', f)),
    ...(type ? { natures: Object.fromEntries(Object.entries(NATURES_GESTION).map(([k, c]) => [k, e097(code(type, c), 'Md€', 'officiel', 'drees_oc_comptes', `DREES, jeu « organismes_complementaires_comptes_detailles » (rapport 2025 sur la situation financière des organismes complémentaires), ${type}, tous contrats, code ${c} ; extrait ${OC}`)])) } : {}),
  }])) };
}
// lignes du tableau 1 de la fiche 23 : libellé dans l'extrait (dernière ligne quand il en occupe plusieurs), identifiant, libellé du site, « dont »
export const PROGRAMMES_PREVENTION = [
  ['Prévention au travail', 'travail', 'Prévention au travail'],
  ['Programmes d’immunisation', 'immunisation', 'Vaccination'],
  ['Protection maternelle et infantile (PMI)', 'pmi', 'Protection maternelle et infantile'],
  ['Médecine scolaire', 'scolaire', 'Médecine scolaire'],
  ['précoce des maladies', 'depistage', 'Dépistage'],
  ['contrôle des risques et des maladies', 'epidemio', 'Surveillance épidémiologique, contrôle des risques'],
  ['d’intervention en cas de catastrophe', 'urgences', 'Préparation aux urgences sanitaires'],
  ['Lutte contre les addictions', 'addictions', 'Lutte contre les addictions'],
  ['Ensemble de la prévention', 'total', 'Total'],
];
function preventionParNature() {
  const t = lire(CNS25), A = [2021, 2022, 2023, 2024];
  // colonnes : 2014, 2020, 2021, 2022, 2023, 2024, évolution
  const ligne = lib => {
    const L = t.split('\n'), i = L.findIndex(x => x.trim().startsWith(lib)), apres = x => nombres(x.replace(lib, ''));
    const v = [i, i - 1].map(k => apres(L[k] || '')).find(n => n.length >= 7) || nombres((L[i + 1] || '')); if (i < 0 || v.length < 7) throw new Error('prévention : ' + lib);
    return Object.fromEntries(A.map((a, k) => [a, v[v.length - 7 + 2 + k] / 1000]));
  };
  const lignes = Object.fromEntries(PROGRAMMES_PREVENTION.map(([lib, id, libelle]) => [id, { libelle, montant: e097(ligne(lib), 'Md€', 'officiel', 'drees_cns2025_panorama', `DREES, Les dépenses de santé en 2024 (édition 2025), fiche 23, tableau 1, p. 133 du PDF, ligne « ${lib} » ; extrait ${CNS25}`) }]));
  const reste = Object.fromEntries(A.map(a => [a, arrondi(lignes.total.montant.valeurs[a] - Object.entries(lignes).filter(([k]) => k !== 'total').reduce((s, [, x]) => s + x.montant.valeurs[a], 0))]));
  const { total, ...autres } = lignes;
  return { ...autres, autres: { libelle: 'Autres (information, examens de santé…)', montant: e097(reste, 'Md€', 'calcule', 'drees_cns2025_panorama', `DREES, Les dépenses de santé en 2024 (édition 2025), fiche 23, tableau 1, p. 133 du PDF ; extrait ${CNS25}`, { methode: 'Total de la prévention, moins les lignes détaillées ici.' }) }, total };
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
  // situation financière (DREES, fiches 25 et 26) : budget global des hôpitaux publics ; cliniques lucratives
  drees_es_finances_hopitaux: c('hopitaux_publics_hors_ssa', 'budget_global_toutes_activites', 'publics'),
  drees_es_finances_cliniques: c('cliniques_lucratives', 'recettes_toutes_activites', 'prives_lucratifs'),
  // revenus libéraux moyens publiés (vue Professionnels, version 0.81) : DREES, revenu libéral « une fois les charges
  // fiscales et sociales déduites », avant impôt sur le revenu ; CARMF, revenu net d'activité indépendante
  drees_revenu_liberal: c('liberaux_conventionnes_70_ans', 'revenu_apres_charges_et_cotisations'),
  carmf_rnai: c('medecins_cotisants_carmf', 'revenu_declare_caisse_retraite'),
  ccss_branche_maladie: c('assures_puma', 'charges_branche_maladie'),
  // frais de gestion (gouvernance de la DCSi, hors CSBM)
  drees_gestion: c('assures_puma', 'frais_de_gestion'),
  ameli_prescriptions: c('prescriptions_des_medecins_liberaux', 'prescriptions_executees_base_remboursement'),
};
const E = (textes, dimensions) => ({ textes, dimensions: { defaut: dimensions } });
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
  }, dimensions: { defaut: ['activite'], ondam: ['activite'] }, declaration: 'ccss_branche_maladie' },
  rac_par_poste: { textes: {
    // {annee} : année des données (racParPoste, une seule pour tous les postes), écrite à la construction
    defaut: 'repère : reste à charge moyen par personne en {annee}, estimé par microsimulation sur les ménages ordinaires de métropole et la seule dépense individualisable présentée au remboursement ; il ne se rapporte pas au montant de l’année affichée.',
  }, dimensions: { defaut: ['population', 'activite', 'territoire', 'temps'] }, declaration: 'drees_ines_omar_rac_amc' },
  tsa: { textes: {
    defaut: 'repère hors champ : taxe sur les cotisations des contrats de complémentaire santé, affectée à la branche maladie ; ce n’est pas une dépense de soins et elle ne s’ajoute pas au montant.',
  }, dimensions: { defaut: ['activite'] }, declaration: 'ccss_tsa' },
  gestion: { textes: {
    defaut: 'repère hors champ : les frais de gestion ne font pas partie de la consommation de soins ; ils ne s’ajoutent pas au montant.',
    dcsi: 'repère : les frais de gestion sont une part du montant ; ils arrivent dans le bloc « Gouvernance du système de santé ».',
  }, dimensions: { defaut: ['activite'], dcsi: ['activite'] }, declaration: 'drees_gestion' },
  finances_hopitaux: { textes: {
    defaut: 'repère : comptes des hôpitaux publics (budget global, y compris les budgets annexes : soins de longue durée, Ehpad, instituts de formation), hors service de santé des armées ; ces résultats ne se rapportent pas au montant du bloc.',
  }, dimensions: { defaut: ['activite'] }, declaration: 'drees_es_finances_hopitaux' },
  finances_cliniques: { textes: {
    defaut: 'repère : comptes des seules cliniques privées à but lucratif (le bloc compte aussi des établissements non lucratifs aux tarifs privés), toutes activités ; ces résultats ne se rapportent pas au montant du bloc.',
  }, dimensions: { defaut: ['etablissements', 'activite'] }, declaration: 'drees_es_finances_cliniques' },
  revenu_liberal_moyen: { textes: {
    defaut: 'repère : revenu moyen par professionnel conventionné, après charges et cotisations sociales personnelles, avant impôt sur le revenu (DREES) ; le montant du bloc compte les revenus avant cotisations personnelles.',
  }, dimensions: { defaut: ['population', 'activite'] }, declaration: 'drees_revenu_liberal' },
  rnai: { textes: {
    defaut: 'repère : revenu déclaré à la caisse de retraite des médecins (bénéfices, revenus de gérance, primes Madelin), par cotisant ; il ne se rapporte pas au montant du bloc, compté avant cotisations personnelles.',
  }, dimensions: { defaut: ['population', 'activite'] }, declaration: 'carmf_rnai' },
  depassements: E({ defaut: 'repère : les dépassements recensés par l’Assurance Maladie comprennent ceux perçus en clinique, que le montant du bloc ne retient pas.' }, ['population']),
};
export const ELEMENTS_DETAIL = {
  prescriptions: { '*': { declaration: 'ameli_prescriptions', encart: 'prescriptions' } },
  // champ des honoraires de l'Assurance Maladie (data/effectifs.json, « ameli_honoraires » : libéraux, tous lieux)
  depassements: { '*': { declaration: 'ameli_honoraires', encart: 'depassements' } },
};

export function construire() {
  const rac = racParPoste();
  const anneesRac = [...new Set(Object.values(rac.postes).map(p => p.annee))];
  if (anneesRac.length !== 1) throw new Error('reste à charge par poste : plusieurs années ' + anneesRac);
  return {
    description: 'Repères hors champ du lot 0.79 (outils/importer-reperes.mjs, docs/contenus-non-affiches.md) : prescriptions des médecins libéraux par poste et dépassements d’honoraires par spécialité (data.ameli) ; reste à charge après complémentaire par poste et dixième de niveau de vie (DREES) ; comparaisons internationales de la DCSi (DREES, fiche 29) ; activité hospitalière par catégorie (SAE) ; situation financière des hôpitaux publics et des cliniques (DREES) ; champs et encarts de ces éléments (règle de l’audit des champs).',
    prescriptions: prescriptions(),
    depassements: depassements(),
    rac_par_poste: rac,
    international: international(),
    activite_hospitaliere: activiteHospitaliere(),
    situation_financiere: situationFinanciere(),
    gestion: gestion(),
    prevention: preventionParNature(),
    champs: CHAMPS,
    encarts: { ...ENCARTS, rac_par_poste: { ...ENCARTS.rac_par_poste, textes: { defaut: ENCARTS.rac_par_poste.textes.defaut.replace('{annee}', anneesRac[0]) } } },
    elements_detail: ELEMENTS_DETAIL,
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const texte = versTexte(construire());
  if (process.argv.includes('--ecrire')) { fs.writeFileSync(path.join(RACINE, SORTIE), texte); console.log(SORTIE, 'écrit'); }
  else console.log(SORTIE, fs.existsSync(path.join(RACINE, SORTIE)) && lire(SORTIE) === texte ? 'à jour' : 'à réécrire (--ecrire)');
}
