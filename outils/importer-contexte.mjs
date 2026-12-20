// Données de contexte des fenêtres « i » du bandeau (lot 6, version 0.47.0).
//
// Quatre extraits conservés dans sources/ (voir le LISEZMOI de chaque dossier) :
// - Insee, tableau 3.301 « Dépenses des administrations publiques ventilées par
//   fonction » (COFOG, niveau 1) : sources/insee/cofog-t3301-niveau1-1995-2025.csv ;
//   niveau 2 de la santé (07) et de la protection sociale (10), même tableau :
//   sources/insee/cofog-t3301-niveau2-1995-2025.csv ;
// - DREES, « Les dépenses de santé en 2025 », édition 2026, fiche 29,
//   graphique 3 (DCSi en % du PIB, 2024 et 2025 ; tableur « Partie 4 » de la DREES depuis le
//   lot 0.79, qui remplace la lecture géométrique du PDF) : sources/drees-etat/cns-2026-partie4-graphique3.csv ;
// - DREES, « La complémentaire santé », édition 2026, fiches 14 et 15
//   (Ines-Omar 2023) : sources/drees-complementaire/cs26-fiches-14-15-valeurs.csv (valeurs étiquetées) ;
//   reste à charge en % du revenu : fichier de données XLSX de la fiche 15 (lot 0.79),
//   sources/drees-complementaire/cs26-fiche15-graphique1.csv ;
// - douanes, séries annuelles A129 brutes estimées 2011-2025 et repères de
//   2000 et 2010 de l'analyse annuelle 2025 : sources/douanes/.
//
// Rien n'est estimé ici : les valeurs sont recopiées (euros convertis en Md€
// pour les douanes) ; seuls les totaux des douanes sont calculés (somme des
// postes A129 du fichier). Écrit data/contexte.json (`--ecrire`) ; sans option,
// affiche les contrôles. tests/contexte.test.mjs refait la lecture des extraits
// et vérifie que les données servies leur sont égales.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { versTexte } from './json.mjs';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DATE_CONTROLE = '2026-12-11';
export const ANNEES_SITE = ['2021', '2022', '2023', '2024', '2025'];
export const EXTRAITS = {
  cofog: 'sources/insee/cofog-t3301-niveau1-1995-2025.csv',
  cofog2: 'sources/insee/cofog-t3301-niveau2-1995-2025.csv',
  international: 'sources/drees-etat/cns-2026-partie4-graphique3.csv',
  fiche15: 'sources/drees-complementaire/cs26-fiche15-graphique1.csv',
  deciles: 'sources/drees-complementaire/cs26-fiches-14-15-valeurs.csv',
  douanes: 'sources/douanes/historique-produit-sante-2011-2025.csv',
  reperes: 'sources/douanes/analyse-annuelle-2025-reperes.csv',
};

const lireCsv = rel => fs.readFileSync(path.join(RACINE, rel), 'utf8').trim().split('\n').map(l => l.split(';'));
const nombre = t => (t === '' ? null : Number(t.replace(',', '.')));
const arrondi = (v, n = 6) => Math.round(v * 10 ** n) / 10 ** n;

// Libellés courts des fonctions de niveau 1 (affichage) ; libellé complet : extrait.
const COURTS_COFOG = {
  GF01: 'Services généraux', GF02: 'Défense', GF03: 'Ordre et sécurité', GF04: 'Économie', GF05: 'Environnement',
  GF06: 'Logement, équipements collectifs', GF07: 'Santé', GF08: 'Loisirs, culture et culte', GF09: 'Enseignement', GF10: 'Protection sociale',
};
// Niveau 2 retenu (fenêtre de l'ONDAM) : santé et protection sociale, avec un
// libellé court d'affichage ; libellé complet et code (« 10.1 ») : extrait.
const COURTS_COFOG_2 = {
  GF0701: 'Produits et appareils médicaux', GF0702: 'Soins ambulatoires', GF0703: 'Services hospitaliers', GF0704: 'Santé publique',
  GF0705: 'Recherche en santé', GF0706: 'Santé, autres',
  GF1001: 'Maladie et invalidité', GF1002: 'Vieillesse', GF1003: 'Survivants', GF1004: 'Famille et enfants', GF1005: 'Chômage',
  GF1006: 'Logement', GF1007: 'Exclusion sociale', GF1008: 'Recherche en protection sociale', GF1009: 'Protection sociale, autres',
};
// Libellés plus courts encore, pour les petites tuiles.
const ABREGES_COFOG_2 = { GF0701: 'Produits médicaux', GF0702: 'Ambulatoire', GF0703: 'Hôpital', GF1001: 'Maladie, invalidité', GF1004: 'Famille' };
// Codes des pays de la fiche 29 (libellés de la fiche).
const CODES_PAYS = {
  'Allemagne': 'DE', 'Autriche': 'AT', 'France': 'FR', 'Belgique': 'BE', 'Suède': 'SE', 'Finlande': 'FI', 'Pays-Bas': 'NL', 'Danemark': 'DK',
  'Irlande': 'IE', 'Luxembourg': 'LU', 'Portugal': 'PT', 'Espagne': 'ES', 'Italie': 'IT', 'Grèce': 'GR', 'Chypre': 'CY', 'Slovénie': 'SI',
  'Tchéquie': 'CZ', 'Pologne': 'PL', 'Lettonie': 'LV', 'Slovaquie': 'SK', 'Estonie': 'EE', 'Lituanie': 'LT', 'Hongrie': 'HU', 'Bulgarie': 'BG',
  'Croatie': 'HR', 'Roumanie': 'RO', 'États-Unis': 'US', 'Suisse': 'CH', 'Canada': 'CA', 'Royaume-Uni': 'UK', 'Japon': 'JP', 'Norvège': 'NO',
  'Islande': 'IS', 'Union européenne': 'UE',
};
const CLES_DECILES = { 'Ensemble': 'ensemble', 'Top 5 %': 'top5', 'Top 1 %': 'top1' };
const cleDecile = c => CLES_DECILES[c] || c;
export const POSTES_DOUANE = [
  { id: 'C21Z', libelle: 'Produits pharmaceutiques', court: 'Pharmacie', nomenclature: 'CPF 21, principes actifs et préparations' },
  { id: 'C26F', libelle: 'Équipements électromédicaux de diagnostic et de traitement', court: 'Équipements électromédicaux', nomenclature: 'CPF 26.60' },
  { id: 'C32B', libelle: 'Instruments à usage médical, optique et dentaire', court: 'Instruments médicaux et optique', nomenclature: 'CPF 32.50' },
];

function cofog() {
  const [entete, ...lignes] = lireCsv(EXTRAITS.cofog);
  const ans = entete.slice(2);
  const par_annee = {};
  for (const a of ANNEES_SITE) {
    const j = ans.indexOf(a) + 2;
    par_annee[a] = Object.fromEntries(lignes.map(l => [l[0] === '_Z' ? 'total' : l[0], Number(l[j])]));
  }
  const libelles = Object.fromEntries(lignes.filter(l => l[0] !== '_Z').map(l => [l[0], l[1].replace(/^\d+ - /, '')]));
  // niveau 2 : sous-fonctions de la santé et de la protection sociale
  const [entete2, ...lignes2] = lireCsv(EXTRAITS.cofog2);
  const ans2 = entete2.slice(2), retenues = lignes2.filter(l => l[0] in COURTS_COFOG_2);
  const par_annee2 = Object.fromEntries(ANNEES_SITE.map(a => [a, Object.fromEntries(retenues.map(l => [l[0], Number(l[ans2.indexOf(a) + 2])]))]));
  return {
    fonctions: Object.keys(COURTS_COFOG).map(id => ({ id, libelle: libelles[id], court: COURTS_COFOG[id] })),
    sous_fonctions: retenues.map(l => {
      const [, code, libelle] = l[1].match(/^(\d+\.\d+) - (.*)$/);
      return { id: l[0], parent: l[0].slice(0, 4), code, libelle, court: COURTS_COFOG_2[l[0]], ...(ABREGES_COFOG_2[l[0]] ? { abrege: ABREGES_COFOG_2[l[0]] } : {}) };
    }),
    depenses_niveau2: {
      par_annee: par_annee2, unite: 'Md€', annee: null, statut: 'officiel', source: 'insee_cofog_2026',
      reference: 'Tableau 3.301 (fichier T_3301_fr.xlsx, feuille T_3301), opération OTE, fonctions de niveau 2 de la santé (GF0701 à GF0706) et de la protection sociale (GF1001 à GF1009).',
      date_controle: '2026-12-12', provisoires: ['2025'],
      note: 'Même tableau et même champ que le niveau 1 ; la somme des sous-fonctions égale la fonction, à l’arrondi de publication près. La santé (07) et la protection sociale (10) sont deux fonctions distinctes : les indemnités journalières maladie et l’invalidité sont en 10.1 « Maladie et invalidité », hors santé.',
    },
    depenses: {
      par_annee, unite: 'Md€', annee: null, statut: 'officiel', source: 'insee_cofog_2026',
      reference: 'Tableau 3.301 « Dépenses des administrations publiques (S13) ventilées par fonction » (fichier T_3301_fr.xlsx, feuille T_3301), opération OTE « Total des dépenses des administrations publiques », total (_Z) et fonctions GF01 à GF10.',
      date_controle: DATE_CONTROLE, provisoires: ['2025'],
      note: 'Dépenses consolidées (hors dépenses à l’intérieur du sous-secteur), en euros courants ; 2024 semi-définitif, 2025 provisoire. Les indemnités journalières et l’invalidité sont en protection sociale (10.1), la perte d’autonomie des personnes âgées en 10.2 (fiche méthodologique COFOG de l’Insee, février 2025).',
    },
  };
}

function international() {
  const [, ...lignes] = lireCsv(EXTRAITS.international);
  // zones du tableur : « hors-UE » → « Hors UE » ; moyenne de l'UE : « Ensemble »
  const ZONES = { 'hors-UE': 'Hors UE', '': 'Ensemble' };
  const pays = lignes.map(([zone, nom]) => ({ id: CODES_PAYS[nom], libelle: nom, zone: nom === 'Union européenne' ? 'Ensemble' : (ZONES[zone] ?? zone) }));
  const par_annee = { 2024: {}, 2025: {} };
  // valeurs du tableur, arrondies au centième de point
  const c = t => Math.round(nombre(t) * 100) / 100;
  for (const [, nom, a24, a25] of lignes) {
    if (a24 !== '') par_annee[2024][CODES_PAYS[nom]] = c(a24);
    if (a25 !== '') par_annee[2025][CODES_PAYS[nom]] = c(a25);
  }
  return {
    pays,
    part_pib: {
      par_annee, unite: '% du PIB', annee: null, statut: 'officiel', source: 'drees_cns2026_panorama',
      reference: 'Fiche 29 « Comparaisons internationales de la dépense courante de santé en 2024 et 2025 », graphique 3 « DCSi en % du PIB en 2024 et 2025 », p. 187 de l’ouvrage : tableur « CNS2026 - Partie 4 Comparaisons internationales », onglet « F29 - Graph 3 » (extrait sources/drees-etat/cns-2026-partie4-graphique3.csv).',
      date_controle: '2026-12-20', provisoires: ['2025'],
      methode: 'Valeurs du tableur de la DREES arrondies au centième de point (lot 0.79 : remplacent la lecture géométrique du PDF, retrouvée à 0,02 point près).',
      note: 'DREES (comptes de la santé) pour la France ; OCDE, Eurostat et OMS (système international des comptes de la santé, SHA) pour les autres pays. 2025 : estimations provisoires, projetées par l’OCDE pour les pays qui n’en ont pas transmis. Moyenne de l’UE calculée sur les pays disponibles (Malte absente). Bulgarie, Chypre, Croatie et Roumanie : pas de donnée 2025.',
    },
  };
}

function deciles() {
  const [, ...lignes] = lireCsv(EXTRAITS.deciles);
  const serie = (fiche, graphique, indicateur) => Object.fromEntries(lignes
    .filter(l => l[0] === fiche && l[1] === graphique && l[3] === indicateur).map(l => [cleDecile(l[2]), nombre(l[4])]));
  const base = { annee: 2023, source: 'drees_complementaire_2026', date_controle: DATE_CONTROLE };
  const [t15, ...l15] = lireCsv(EXTRAITS.fiche15);
  const fiche15 = col => Object.fromEntries(l15.map(l => [cleDecile(l[0]), nombre(l[t15.indexOf(col)])]));
  const champ = 'Ines-Omar 2023 : France métropolitaine, ménages ordinaires ; dépense de santé individualisable et présentée au remboursement de l’assurance maladie obligatoire.';
  return {
    categories: ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'ensemble'],
    rac_amo_euros: { valeurs: serie('fiche 14', 'graphique 1', 'RAC après AMO (RAC AMO)'), unite: '€ par personne', statut: 'officiel', ...base,
      reference: 'Fiche 14, graphique 1 « Reste à charge après remboursement par l’assurance maladie obligatoire et complémentaire, selon le niveau de vie », série « RAC AMO », p. 104 (valeurs étiquetées).', note: champ },
    rac_amc_euros: { valeurs: serie('fiche 14', 'graphique 1', 'RAC après AMC (RAC AMC)'), unite: '€ par personne', statut: 'officiel', ...base,
      reference: 'Fiche 14, graphique 1, série « RAC AMC », p. 104 (valeurs étiquetées).', note: champ },
    // tableur de la fiche 15 (lot 0.79), affiché au dixième comme les étiquettes du PDF
    primes_revenu: { valeurs: fiche15('Primes de complémentaire santé (en % du revenu disponible avant financement de l\'AMO et de l\'AMC)'), unite: '% du revenu', statut: 'officiel', ...base, date_controle: '2026-12-20',
      reference: 'Fiche 15, graphique 1 « Dépenses affectées au financement du système de santé et au paiement des soins », série « Primes », p. 112 : fichier de données XLSX de la fiche 15, onglet « Fiche 15 - Graphique 1 », colonne « Primes de complémentaire santé (en % du revenu disponible avant financement de l’AMO et de l’AMC) » (extrait sources/drees-complementaire/cs26-fiche15-graphique1.csv).',
      note: champ + ' Primes : cotisations des complémentaires, taxe de solidarité additionnelle et contributions à la C2S participative comprises. Revenu : revenu disponible augmenté des primes des contrats d’entreprise et des prélèvements directs qui financent l’assurance maladie obligatoire.' },
    // fichier de données XLSX de la fiche 15 (lot 0.79) : remplace la lecture géométrique du graphique 1
    rac_amc_revenu: { valeurs: fiche15('RAC AMC (en % du revenu disponible avant financement de l\'AMO et de l\'AMC)'), unite: '% du revenu', statut: 'officiel', ...base, date_controle: '2026-12-20',
      reference: 'Fiche 15, graphique 1, série « RAC AMC », p. 112 : fichier de données XLSX de la fiche 15, onglet « Fiche 15 - Graphique 1 », colonne « RAC AMC (en % du revenu disponible avant financement de l’AMO et de l’AMC) » (extrait sources/drees-complementaire/cs26-fiche15-graphique1.csv).', note: champ },
    effort_total: { valeurs: serie('fiche 15', 'graphique 4', 'Total'), unite: '% du revenu', statut: 'officiel', ...base,
      reference: 'Fiche 15, graphique 4 « Distribution des taux d’effort des ménages pour l’ensemble des dépenses de santé », totaux, p. 116 (valeurs étiquetées).',
      note: champ + ' Ménages classés par dixième de taux d’effort (et non de niveau de vie, malgré le libellé de l’axe : voir la lecture du graphique) ; effort : financement de l’assurance maladie obligatoire, primes et reste à charge après complémentaire.' },
  };
}

function balance() {
  const [entete, ...lignes] = lireCsv(EXTRAITS.douanes);
  const ans = entete.slice(4);
  const val = (flux, code, j) => Number(lignes.find(l => l[0] === flux && l[3] === code)[4 + j]) / 1e9;
  const echanges = {}, total = {};
  ans.forEach((a, j) => {
    echanges[a] = {};
    for (const p of POSTES_DOUANE) {
      echanges[a][p.id + '_exportations'] = arrondi(val('Export', p.id, j));
      echanges[a][p.id + '_importations'] = arrondi(val('Import', p.id, j));
    }
    total[a] = { exportations: arrondi(val('Export', 'TOTAL_A129_CALCULE', j)), importations: arrondi(val('Import', 'TOTAL_A129_CALCULE', j)) };
  });
  const [, ...rep] = lireCsv(EXTRAITS.reperes);
  const reperes = {};
  for (const a of ['2000', '2010']) {
    reperes[a] = {};
    for (const l of rep) {
      const id = l[0] === 'TOTAL_HORS_MIL_SEUIL' ? 'total' : l[0];
      reperes[a][id + '_exportations'] = nombre(l[a === '2000' ? 2 : 3]);
      reperes[a][id + '_importations'] = nombre(l[a === '2000' ? 4 : 5]);
    }
  }
  const champ = 'Importations CAF, exportations FAB, hors matériel militaire et données sous le seuil.';
  return {
    postes: POSTES_DOUANE,
    echanges: {
      par_annee: echanges, unite: 'Md€', annee: null, statut: 'officiel', source: 'dgddi_historique_a129',
      reference: 'Archive Historique_produit.zip (« Les données A129 », séries longues annuelles), fichiers HISTO_PRODUIT_EXPORT.XLS et HISTO_PRODUIT_IMPORT.XLS, lignes C21Z, C26F et C32B, années 2011 à 2025.',
      date_controle: DATE_CONTROLE, note: champ + ' Données brutes estimées (déclarations tardives estimées), comme les tableaux de synthèse. Valeurs publiées en euros, converties en Md€.',
    },
    total: {
      par_annee: total, unite: 'Md€', annee: null, statut: 'calcule', source: 'dgddi_historique_a129',
      reference: 'Mêmes fichiers, somme des 75 postes A129, années 2011 à 2025.', date_controle: DATE_CONTROLE,
      methode: 'Somme des exportations et des importations des 75 postes A129 du fichier. Même champ que la ligne « Total CAF/FAB hors matériel militaire et sous le seuil » de l’analyse annuelle ; pour 2025, − 87,8 Md€ contre − 90,6 Md€ publiés en février 2026 (millésime antérieur, révisions).',
      note: champ,
    },
    reperes: {
      par_annee: reperes, unite: 'Md€', annee: null, statut: 'officiel', source: 'dgddi_comex_2025',
      reference: 'Tableaux et graphiques de synthèse, exportations et importations par produit, colonnes 2000 et 2010, lignes C21Z, C26F, C32B et « Total FAB / CAF hors matériel militaire et sous le seuil », p. 24 à 27.',
      date_controle: DATE_CONTROLE, note: champ + ' Valeurs publiées à une décimale.',
    },
  };
}

export function construire() {
  return {
    description: 'Données de contexte des fenêtres « i » du bandeau (lot 6) : dépenses publiques par fonction (Insee, COFOG), dépense courante de santé en % du PIB par pays (DREES, fiche 29), reste à charge et primes par décile de niveau de vie (DREES, Ines-Omar 2023), échanges extérieurs de produits de santé (douanes). Produit par outils/importer-contexte.mjs à partir des extraits de sources/ ; chaque série est un enregistrement chiffré. Les graphiques de la CSBM et le schéma d’emboîtement lisent data/agregats.json et le modèle.',
    cofog: cofog(),
    international: international(),
    deciles: deciles(),
    balance: balance(),
  };
}

function main() {
  const c = construire();
  const Y = c.cofog.depenses.par_annee['2025'];
  const somme = Object.keys(COURTS_COFOG).reduce((s, k) => s + Y[k], 0);
  console.log('COFOG 2025 : total', Y.total, 'somme des fonctions', somme.toFixed(3));
  console.log('Fiche 29 : France', c.international.part_pib.par_annee[2025].FR, '% en 2025 ;', Object.keys(c.international.part_pib.par_annee[2024]).length, 'pays en 2024');
  for (const a of ['2023', '2024', '2025']) {
    const e = c.balance.echanges.par_annee[a], t = c.balance.total.par_annee[a];
    const s = POSTES_DOUANE.map(p => (e[p.id + '_exportations'] - e[p.id + '_importations']).toFixed(2));
    console.log(`Douanes ${a} : soldes ${s.join(' ; ')} ; total ${(t.exportations - t.importations).toFixed(2)}`);
  }
  if (process.argv.includes('--ecrire')) {
    fs.writeFileSync(path.join(RACINE, 'data/contexte.json'), versTexte(c));
    console.log('data/contexte.json écrit.');
  }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
