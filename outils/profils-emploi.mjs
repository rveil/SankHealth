// Calcul des profils d'emploi des offreurs (data/emploi.json : blocs et profils).
//
// Version 0.92 : une structure par année, 2021 à 2024. Les valeurs de 2023 (année
// de référence) restent dans « valeurs » et « fourchette » de chaque composante ;
// celles des autres années dans « autres_annees », calculées par les mêmes règles.
// 2025, que les sources ne couvrent pas encore, reprend 2024 (« annees_structure »).
// Les valeurs d'entrée d'Ésane sont lues dans sources/insee/ (extraits) ; les
// autres sont recopiées des sources citées (DREES, Les établissements de santé,
// éditions 2025 et 2026 ; IGAS-IGF).
// Le script applique les règles décrites dans le champ « methode » de chaque
// composante, puis réécrit les clés « blocs » et « profils » de data/emploi.json.
// Il ne touche à rien d'autre.
//
// Usage : node outils/profils-emploi.mjs [--ecrire]
// Sans --ecrire, il affiche les profils calculés.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const FICHIER = path.join(RACINE, 'data/emploi.json');
const ANNEE = 2023;
export const ANNEES_PROFILS = [2021, 2022, 2023, 2024];
// année sans source : année dont la structure est reprise
export const ANNEES_STRUCTURE = { 2021: 2021, 2022: 2022, 2023: 2023, 2024: 2024, 2025: 2024 };

// Date du dernier contrôle de chaque source (AAAA-MM-JJ) : valeurs d'entrée
// confrontées à la source ce jour-là et calcul reproduit. Égale à la
// date_consultation de la source dans data/sources.json (test « donnees »).
// Une estimation reçoit cette date seulement si sa source figure dans
// ESTIMATIONS_CONTROLEES : toutes ses valeurs d'entrée ont alors été relues,
// et seules ses hypothèses (fourchette) restent à l'appréciation du lecteur.
const CONTROLES = {
  insee_esane_2023: '2026-12-08',
  drees_es2026_conso: '2026-12-08',
  drees_es2026_effectifs: '2026-12-08',
  drees_es2025_cliniques: '2026-12-08',
  igas_igf_2026_distribution: '2026-12-08',
  igas_igf_2025_hopitaux: '2026-12-12',
  igas_cds_2025: '2026-12-08',
  igas_cpts_2026: '2026-12-08',
};
const ESTIMATIONS_CONTROLEES = new Set(['igas_cpts_2026', 'igas_cds_2025', 'insee_esane_2023', 'igas_igf_2026_distribution', 'igas_igf_2025_hopitaux', 'drees_es2026_conso', 'drees_es2026_effectifs', 'drees_es2025_cliniques']);
function dateControle(source) {
  if (!CONTROLES[source]) throw new Error(`date de contrôle inconnue pour la source ${source}`);
  return CONTROLES[source];
}

// ---------------------------------------------------------------------------
// 1. Données d'entrée
// ---------------------------------------------------------------------------

// Insee, Ésane, « Principales caractéristiques au niveau sous-classe » et
// « Compte de résultat au niveau groupe », en millions d'euros (ETP = effectifs
// salariés en équivalent temps plein), lus dans les extraits de sources/insee/.
const CODES = ['8621Z', '8622', '8623Z', '8690A', '8690B', '8690D', '8690E', '8610Z', '4773Z', '4774Z', '4778A'];
const COLONNES = { CA: "Chiffre d'affaires Hors Taxes", VA: 'Valeur ajoutée - y compris autres produits et autres charges', FP: 'Frais de personnel', EBE: "Excédent brut d'exploitation", RCAI: 'Résultat courant avant impôts', ETP: 'Effectifs salariés en équivalent temps plein' };
// b, c : achats et variation de stock de marchandises ; e, f : achats et
// variation de stock de matières premières et approvisionnements ; g : autres
// achats et charges externes, dont loc (locations) et cb (crédit-bail) ;
// h, i : autres produits et autres charges d'exploitation ; j, k : impôts et
// subventions d'exploitation ; m : salaires et traitements ; n : charges
// patronales.
const POSTES = { CA: /^Chiffre d'affaires Hors Taxes/, b: /\(b\)$/, c: /\(c\)$/, e: /\(e\)$/, f: /\(f\)$/, g: /\(g\)$/, loc: /^dont : Locations/, cb: /^dont : Crédit-bail/, h: /\(h\)$/, i: /\(i\)$/, j: /\(j\)$/, k: /\(k\)$/, m: /\(m\)$/, n: /\(n\)$/, EBE: /^= Excédent brut/ };
const extrait = (annee, nom) => fs.readFileSync(path.join(RACINE, `sources/insee/esane-${annee}-${nom}-extrait.csv`), 'utf8').trim().split('\n').map(l => l.split(';'));
const nombre = x => { const n = Number(x); if (!Number.isFinite(n) || x === '') throw new Error(`valeur Ésane illisible : « ${x} »`); return n; };
export function lireEsane(annee) {
  const [entete, ...lignes] = extrait(annee, 'caracteristiques'), esane = {}, groupes = {};
  for (const code of CODES) {
    const l = lignes.find(x => x[2] === code);
    esane[code] = { libelle: l[3].trim() + (code === '8622' ? ' (8622A à C)' : ''), ligne: Number(l[0]), ...Object.fromEntries(Object.entries(COLONNES).map(([k, c]) => [k, nombre(l[entete.indexOf(c)])])) };
  }
  let colonnes = [];
  for (const [n, libelle, ...v] of extrait(annee, 'cr-groupes')) {
    if (n === 'fichier') continue;
    if (/^secteur d'activité$/i.test(libelle)) { colonnes = v; v.forEach(g => { groupes[g] = {}; }); continue; }
    for (const [k, motif] of Object.entries(POSTES)) if (motif.test(libelle)) colonnes.forEach((g, i) => { groupes[g][k] = nombre(v[i]); });
  }
  return { ESANE: esane, GROUPES: groupes };
}
// données de l'année en cours de calcul (voir « Assemblage »)
let annee = ANNEE, ESANE, GROUPES;

// DREES, Les établissements de santé, édition 2026, fiche 24, tableau 2 :
// structure des coûts de production des soins hospitaliers du secteur public
// (part en 2024, en %) et évolutions 2024, 2023 et 2022 (en %).
export const CNS_PUBLIC_2024 = {
  remu_medical: [14.7, 3.0, 5.5, 6.4],
  remu_non_medical: [47.5, 3.7, 4.6, 5.0],
  services_sante: [2.9, 3.0, 16.9, 11.6],
  biens_medicaux: [13.1, 7.2, 5.7, 0.0],
  energie: [1.7, -29.0, 77.3, 13.2],
  autres_achats: [8.1, -0.6, 6.0, 4.4],
  ccf: [5.4, -1.5, 2.9, 6.8],
  impots_autres: [6.6, 8.0, 4.7, 6.0],
};

// DREES, Les établissements de santé, édition 2026, fiche 24, tableau 3 :
// secteur privé à but lucratif, en millions d'euros.
export const CNS_PRIVE = {
  2021: { honoraires: 5701.5, total: 24058.7 }, 2022: { honoraires: 5892.1, total: 24753.9 },
  2023: { honoraires: 6336.7, total: 26033.3 }, 2024: { honoraires: 6621.6, total: 27096.0 },
};

// DREES, compte de résultat des cliniques privées, en % des recettes : 2023,
// Les établissements de santé, édition 2025, fiche 24, tableau 1 ; 2021, 2022
// et 2024, édition 2026, fiche 26, tableau 1.
export const CLINIQUES = {
  2021: { achats_consommes: 18.6, autres_achats_charges_externes: 26.3, salaires_bruts: 28.3, cotisations_sociales: 11.1, impots_taxes: 4.6, dotations_amortissements: 3.7, charges_financieres: 0.3, charges_exceptionnelles: 1.4, participation: 0.6, impots_benefices: 1.2, resultat_net: 3.4 },
  2022: { achats_consommes: 18.8, autres_achats_charges_externes: 26.7, salaires_bruts: 28.2, cotisations_sociales: 11.1, impots_taxes: 4.5, dotations_amortissements: 3.8, charges_financieres: 0.4, charges_exceptionnelles: 1.4, participation: 0.4, impots_benefices: 1.0, resultat_net: 2.9 },
  2023: { achats_consommes: 19.9, autres_achats_charges_externes: 27.3, salaires_bruts: 28.1, cotisations_sociales: 11.0, impots_taxes: 4.3, dotations_amortissements: 3.9, charges_financieres: 0.8, charges_exceptionnelles: 1.0, participation: 0.4, impots_benefices: 0.9, resultat_net: 1.8 },
  2024: { achats_consommes: 20.3, autres_achats_charges_externes: 27.5, salaires_bruts: 27.8, cotisations_sociales: 10.9, impots_taxes: 4.1, dotations_amortissements: 4.2, charges_financieres: 1.1, charges_exceptionnelles: 1.5, participation: 0.3, impots_benefices: 0.7, resultat_net: 1.0 },
};

// DREES, Les établissements de santé, édition 2026, fiche 07, tableau 1 :
// effectifs salariés du secteur hospitalier public au 31 décembre 2023 ;
// fiche 08, tableau 1 : salaires mensuels nets moyens en EQTP, secteur public, 2023.
const EFFECTIFS_PUBLIC_2023 = {
  medecins: 92854, internes: 40264, sages_femmes: 13450,
  infirmiers: 263999, aides_soignants: 228477, autres_soignants: 153482,
  administratifs: 114827, autres_non_soignants: 173519,
};
const SALAIRES_PUBLIC_2023 = {
  medecins: 6811, sages_femmes: 3569, infirmiers: 2872, aides_soignants: 2397,
  personnel_soignant: 2585, personnel_administratif: 2381, personnel_technique: 2341,
};

// Hypothèses (statut estimé).
const H = {
  // Salaire mensuel net moyen d'un interne, gardes comprises (non publié dans les fiches lues).
  salaire_interne: [2400, 2000, 2900],
  // Coût annuel moyen d'un salarié de cabinet (k€ par ETP), référence : Ésane 8690A (FP / ETP), ± 20 %.
  cout_salarie_cabinet: null,
  // Coût annuel moyen d'un salarié d'officine (k€ par ETP), référence : Ésane 8610Z (FP / ETP), ± 20 %.
  cout_salarie_officine: null,
  // Marge brute des grossistes-répartiteurs en part de leur chiffre d'affaires :
  // barème réglementé (voir BAREME_REPARTITEURS), fourchette de 5 à 7 %.
  marge_grossistes: null,
};
// IGAS-IGF, « La chaîne de distribution pharmaceutique » (janvier 2026),
// tableau 2, p. 13 du PDF : marge des grossistes-répartiteurs de 6,93 % du prix
// fabricant hors taxe (PFHT), plancher 0,30 €, plafond 32,50 € ; texte p. 12.
const BAREME_REPARTITEURS = { taux: 0.0693, plancher: 0.30, plafond: 32.50 };
H.marge_grossistes = [BAREME_REPARTITEURS.taux / (1 + BAREME_REPARTITEURS.taux), 0.05, 0.07];
const coutRef = (code) => ESANE[code].FP / ESANE[code].ETP; // M€ par ETP
function chargerAnnee(a) {
  annee = a;
  ({ ESANE, GROUPES } = lireEsane(a));
  H.cout_salarie_cabinet = [coutRef('8690A'), coutRef('8690A') * 0.8, coutRef('8690A') * 1.2];
  H.cout_salarie_officine = [coutRef('8610Z'), coutRef('8610Z') * 0.8, coutRef('8610Z') * 1.2];
}

// Ratio des charges patronales dans les frais de personnel d'un groupe Ésane.
const rho = g => GROUPES[g].n / (GROUPES[g].m + GROUPES[g].n);

// ---------------------------------------------------------------------------
// 2. Outils
// ---------------------------------------------------------------------------

const REF = {
  esane: code => `Ésane 2023, principales caractéristiques au niveau sous-classe, ligne ${ESANE[code].ligne} (${code} — ${ESANE[code].libelle})`,
  groupe: g => `Ésane 2023, compte de résultat au niveau groupe, colonne ${g}`,
};

function enr(valeurs, meta) {
  return { valeurs, unite: 'part', annee: ANNEE, ...meta };
}
function officielOuCalcule(statut, source, reference, methode, extra = {}) {
  return { statut, source, reference, date_controle: dateControle(source), ...(methode ? { methode } : {}), ...extra };
}
function estime(source, reference, methode, extra = {}) {
  return { statut: 'estime', source, reference, date_controle: ESTIMATIONS_CONTROLEES.has(source) ? dateControle(source) : null, methode, ...extra };
}

// Répartition des consommations intermédiaires d'un groupe Ésane :
// achats (marchandises, matières), locations (y c. crédit-bail), autres charges.
function structureCI(g) {
  const G = GROUPES[g];
  const achats = G.b + G.c + G.e + G.f;
  const loyers = (G.loc || 0) + (G.cb || 0);
  const autres = G.g - loyers + G.i;
  const t = achats + loyers + autres;
  return { achats: achats / t, loyers: loyers / t, autres: autres / t };
}

// Arrondit toutes les parts d'un profil au millionième, en reportant l'écart
// d'arrondi (au plus quelques millionièmes) sur la plus grande part, pour que
// le total soit exactement 100 %.
// Les prélèvements obligatoires d'une composante (cotisations patronales,
// impôts et taxes) sont arrondis d'un bloc, puis partagés entre leurs
// destinations : leur total reste celui de l'ancienne destination unique.
// Version 0.81 (décision de l'auteur) : les revenus libéraux sont comptés avant
// cotisations sociales personnelles, comme le revenu mixte de la comptabilité
// nationale ; il n'y a plus de destination « Cotisations des libéraux ».
const PRELEVEMENTS = ['cot_employeurs', 'impots_production'];
function arrondirProfil(composantes) {
  const cles = [];
  for (const c of composantes) if (c.valeurs) {
    const po = PRELEVEMENTS.filter(k => k in c.valeurs);
    const total = Math.round(po.reduce((a, k) => a + c.valeurs[k], 0) * 1e6);
    for (const k in c.valeurs) { c.valeurs[k] = Math.round(c.valeurs[k] * 1e6); cles.push([c, k]); }
    if (po.length > 1) { const kmax = po.reduce((m, k) => (c.valeurs[k] > c.valeurs[m] ? k : m)); c.valeurs[kmax] += total - po.reduce((a, k) => a + c.valeurs[k], 0); }
  }
  const somme = composantes.reduce((s, c) => s + (c.valeurs ? Object.values(c.valeurs).reduce((a, b) => a + b, 0) : Math.round(c.valeur * 1e6)), 0);
  const ecart = 1e6 - somme;
  if (Math.abs(ecart) > 20) throw new Error(`écart d'arrondi trop grand : ${ecart}`);
  const [c, k] = cles.reduce((m, x) => (x[0].valeurs[x[1]] > m[0].valeurs[m[1]] ? x : m));
  c.valeurs[k] += ecart;
  for (const [c2, k2] of cles) c2.valeurs[k2] /= 1e6;
  for (const c2 of composantes) {
    if (c2.fourchette && !Array.isArray(c2.fourchette)) for (const k2 in c2.fourchette) c2.fourchette[k2] = c2.fourchette[k2].map(x => Math.round(x * 1e6) / 1e6);
    if (Array.isArray(c2.fourchette)) c2.fourchette = c2.fourchette.map(x => Math.round(x * 1e6) / 1e6);
    if (c2.valeur != null) c2.valeur = Math.round(c2.valeur * 1e6) / 1e6;
  }
  return composantes;
}

const pct = x => (100 * x).toFixed(1).replace('.', ',') + ' %';

// ---------------------------------------------------------------------------
// 3. Profils fondés sur Ésane
// ---------------------------------------------------------------------------

// Profil d'un secteur de professionnels libéraux (entreprises individuelles et
// sociétés d'exercice) : les frais de personnel comprennent les cotisations
// personnelles de l'exploitant (définitions Ésane), qu'il faut séparer du coût
// des salariés.
function profilLiberal({ code, groupeCI, revenu, achat, cout = H.cout_salarie_cabinet, libCout }) {
  const S = ESANE[code], CA = S.CA;
  const ci = (CA - S.VA) / CA;
  const taxes = (S.VA - S.FP - S.EBE) / CA;
  // le résultat courant peut dépasser l'EBE (produits financiers) : il est alors borné à l'EBE
  const resultat = Math.min(S.RCAI, S.EBE), amort = (S.EBE - resultat) / CA;
  const fp = S.FP / CA, rcai = resultat / CA;
  const st = structureCI(groupeCI);
  const r = rho('861');
  const sal = c => (S.ETP * c) / CA; // coût des salariés en part du CA
  const [c0, cBas, cHaut] = cout;
  const s0 = sal(c0), sBas = sal(cBas), sHaut = sal(cHaut);
  const avant = s => fp - s + rcai; // revenu du praticien avant cotisations personnelles
  return [
    enr({ impots_production: taxes, amortissements: amort }, officielOuCalcule('calcule', 'insee_esane_2023', REF.esane(code),
      `Impôts et taxes nets de subventions = (valeur ajoutée − frais de personnel − EBE) / chiffre d'affaires ; amortissements, provisions et résultat financier = (EBE − résultat courant avant impôts) / chiffre d'affaires.`)),
    enr({ [achat]: ci * st.achats, chg_loyers: ci * st.loyers, chg_autres: ci * st.autres }, estime('insee_esane_2023', `${REF.esane(code)} ; ${REF.groupe(groupeCI)}`,
      `Consommations intermédiaires = (chiffre d'affaires − valeur ajoutée) / chiffre d'affaires = ${pct(ci)} (calculé). Leur partage entre achats, locations et autres charges externes reprend la structure du groupe Ésane ${groupeCI} (achats ${pct(st.achats)}, locations ${pct(st.loyers)}, autres ${pct(st.autres)}), faute de détail par sous-classe.`)),
    enr({ sal_prive: s0 * (1 - r), cot_employeurs: s0 * r }, estime('insee_esane_2023', `${REF.esane(code)} ; ${REF.groupe('861')}`,
      `Coût des salariés = effectifs salariés en ETP (${Math.round(S.ETP).toLocaleString('fr-FR')}) × coût moyen par ETP (${(c0 * 1000).toFixed(1).replace('.', ',')} k€, ${libCout}, fourchette ± 20 %), partagé entre salaires et cotisations patronales selon le ratio du groupe Ésane 861 (charges patronales = ${pct(r)} des frais de personnel).`,
      { fourchette: { sal_prive: [sBas * (1 - r), sHaut * (1 - r)], cot_employeurs: [sBas * r, sHaut * r] } })),
    enr({ [revenu]: avant(s0) }, estime('insee_esane_2023', REF.esane(code),
      `Revenu du praticien avant cotisations sociales personnelles = frais de personnel − coût des salariés + résultat courant avant impôts = ${pct(avant(s0))} du chiffre d'affaires (Ésane comptabilise les cotisations personnelles de l'exploitant dans les frais de personnel, et la rémunération des gérants de sociétés d'exercice dans les salaires). Recettes moins charges professionnelles, avant cotisations sociales personnelles et impôt sur le revenu, comme le revenu mixte de la comptabilité nationale (version 0.81) ; fourchette : celle du coût des salariés.`,
      { fourchette: { [revenu]: [avant(sHaut), avant(sBas)] } })),
  ];
}

// Profil d'un secteur de sociétés (laboratoires, transporteurs, commerces) :
// les frais de personnel sont ceux des salariés, dirigeants salariés compris.
function profilSociete({ code, groupeCI, groupeFP, revenu, achat, libRevenu }) {
  const S = ESANE[code], CA = S.CA;
  const ci = (CA - S.VA) / CA;
  const taxes = (S.VA - S.FP - S.EBE) / CA;
  const fp = S.FP / CA;
  const st = structureCI(groupeCI);
  const r = rho(groupeFP);
  const deficit = S.RCAI < 0;
  const amort = deficit ? S.EBE / CA : Math.max(0, S.EBE - S.RCAI) / CA;
  // le résultat courant peut dépasser l'EBE (laboratoires en 2021 et 2022 : produits financiers) : borné à l'EBE
  const res = deficit ? 0 : Math.min(S.RCAI, S.EBE) / CA;
  const calc = {
    impots_production: taxes, amortissements: amort, ...(res ? { [revenu]: res } : {}),
  };
  return [
    enr(calc, officielOuCalcule('calcule', 'insee_esane_2023', REF.esane(code),
      `Impôts et taxes nets de subventions = (valeur ajoutée − frais de personnel − EBE) / chiffre d'affaires ; ` +
      (deficit
        ? `le résultat courant avant impôts étant négatif en 2023 (${S.RCAI.toLocaleString('fr-FR')} M€), tout l'EBE est affecté aux amortissements, provisions et frais financiers, qui l'excèdent.`
        : `amortissements, provisions et résultat financier = (EBE − résultat courant avant impôts) / chiffre d'affaires ; ${libRevenu} = résultat courant avant impôts / chiffre d'affaires.`))),
    enr({ [achat]: ci * st.achats, chg_loyers: ci * st.loyers, chg_autres: ci * st.autres }, estime('insee_esane_2023', `${REF.esane(code)} ; ${REF.groupe(groupeCI)}`,
      `Consommations intermédiaires = (chiffre d'affaires − valeur ajoutée) / chiffre d'affaires = ${pct(ci)} (calculé). Leur partage entre achats, locations et autres charges externes reprend la structure du groupe Ésane ${groupeCI} (achats ${pct(st.achats)}, locations ${pct(st.loyers)}, autres ${pct(st.autres)}), faute de détail par sous-classe.`)),
    enr({ sal_prive: fp * (1 - r), cot_employeurs: fp * r }, officielOuCalcule('calcule', 'insee_esane_2023', `${REF.esane(code)} ; ${REF.groupe(groupeFP)}`,
      `Frais de personnel / chiffre d'affaires = ${pct(fp)}, partagés entre salaires et cotisations patronales selon le ratio du groupe Ésane ${groupeFP} (charges patronales = ${pct(r)} des frais de personnel).`)),
  ];
}

// ---------------------------------------------------------------------------
// 4. Secteur public hospitalier (comptes de la santé)
// ---------------------------------------------------------------------------

// Parts de l'année : celles de 2024, ramenées par les évolutions publiées de chaque poste.
export function partsPubliques(a) {
  const brut = {};
  for (const [k, [part, ...evolutions]] of Object.entries(CNS_PUBLIC_2024)) brut[k] = evolutions.slice(0, 2024 - a).reduce((v, e) => v / (1 + e / 100), part);
  const t = Object.values(brut).reduce((x, y) => x + y, 0);
  return Object.fromEntries(Object.entries(brut).map(([k, v]) => [k, v / t]));
}

// Effectifs du secteur public au 31 décembre de l'année (DREES, séries longues) ; 2023 : fiche 07 (mêmes chiffres).
const GROUPES_SERIE = { medecins: 'Médecins et assimilés', internes: 'Internes', sages_femmes: 'Sages-femmes', infirmiers: 'Infirmiers', aides_soignants: 'Aides-soignants', autres_soignants: 'dont Autres soignants', administratifs: 'Filière administrative', autres_non_soignants: 'dont Autres non soignants' };
export function effectifsPublics(a) {
  if (a === ANNEE) return EFFECTIFS_PUBLIC_2023;
  const l = fs.readFileSync(path.join(RACINE, 'sources/drees-professions/effectifs-salaries-hospitaliers-2019-2024.csv'), 'utf8').trim().split(/\r?\n/).map(x => x.split(';'));
  return Object.fromEntries(Object.entries(GROUPES_SERIE).map(([k, g]) => { const x = l.find(y => y[0] === 'Secteur Public' && y[1] === g); if (!x) throw new Error(`effectifs hospitaliers : ${g}`); return [k, Math.round(+x[l[0].indexOf(String(a))])]; }));
}

function blocsHospitaliers(a = ANNEE) {
  const E = effectifsPublics(a), W = SALAIRES_PUBLIC_2023;
  const medecins = E.medecins * W.medecins + E.sages_femmes * W.sages_femmes;
  const interne = s => E.internes * s;
  const [i0, iBas, iHaut] = H.salaire_interne;
  const medical = s => ({ sal_med_hosp: medecins / (medecins + interne(s)), sal_internes: interne(s) / (medecins + interne(s)) });
  const m0 = medical(i0), mBas = medical(iBas), mHaut = medical(iHaut);
  const nm = {
    sal_ide: E.infirmiers * W.infirmiers,
    sal_as: E.aides_soignants * W.aides_soignants,
    sal_paramed: E.autres_soignants * W.personnel_soignant,
    sal_admin: E.administratifs * W.personnel_administratif + E.autres_non_soignants * W.personnel_technique,
  };
  const tnm = Object.values(nm).reduce((a, b) => a + b, 0);
  const r6 = x => Math.round(x * 1e6) / 1e6;
  const nonMed = Object.fromEntries(Object.entries(nm).map(([k, v]) => [k, r6(v / tnm)]));
  nonMed.sal_ide = r6(1 - nonMed.sal_as - nonMed.sal_paramed - nonMed.sal_admin);
  const med = { sal_med_hosp: r6(m0.sal_med_hosp) };
  med.sal_internes = r6(1 - med.sal_med_hosp);
  return {
    salaires_hospitaliers_medicaux: {
      valeurs: med, unite: 'part', annee: ANNEE,
      ...estime('drees_es2026_effectifs', 'Fiche 07, tableau 1 (effectifs au 31 décembre 2023, secteur public), p. 3 du PDF ; fiche 08, tableau 1 (salaires nets 2023, secteur public), p. 2 du PDF',
        `Répartition de la masse salariale du personnel médical du secteur public : effectifs × salaire mensuel net moyen en EQTP. Médecins, chirurgiens-dentistes et pharmaciens : ${E.medecins.toLocaleString('fr-FR')} × ${W.medecins} € ; sages-femmes : ${E.sages_femmes.toLocaleString('fr-FR')} × ${W.sages_femmes} € (rangées avec les médecins) ; internes, docteurs juniors et FFI : ${E.internes.toLocaleString('fr-FR')} × ${i0} €. Le salaire des internes n'est pas publié dans les fiches lues : c'est une hypothèse (fourchette ${iBas} à ${iHaut} €). Les effectifs sont des personnes physiques et non des ETP.`,
        { fourchette: { sal_med_hosp: [r6(mHaut.sal_med_hosp), r6(mBas.sal_med_hosp)], sal_internes: [r6(mBas.sal_internes), r6(mHaut.sal_internes)] } }),
    },
    salaires_hospitaliers_non_medicaux: {
      valeurs: nonMed, unite: 'part', annee: ANNEE,
      ...officielOuCalcule('calcule', 'drees_es2026_effectifs', 'Fiche 07, tableau 1 (effectifs au 31 décembre 2023, secteur public), p. 3 du PDF ; fiche 08, tableau 1 (salaires nets 2023, secteur public), p. 2 du PDF',
        `Répartition de la masse salariale du personnel non médical du secteur public : effectifs × salaire mensuel net moyen en EQTP. Infirmiers : ${W.infirmiers} € ; aides-soignants (catégorie « aides-soignants et agents de service hospitalier ») : ${W.aides_soignants} € ; autres personnels soignants : salaire moyen du personnel soignant, ${W.personnel_soignant} € ; filière administrative : ${W.personnel_administratif} € ; autres personnels non soignants : salaire du personnel technique et ouvrier, ${W.personnel_technique} €.`,
        { note: "Approximation : les effectifs sont des personnes physiques et non des ETP, et la catégorie de salaire la plus proche est appliquée aux « autres personnels » ; les cadres de direction ne sont pas isolés (ils sont compris dans la filière administrative)." }),
    },
  };
}

// Part des cotisations patronales dans les rémunérations (salaires et cotisations), hôpitaux publics : valeur,
// sans les autres charges sociales (6471, 6472), et taux des cliniques en borne haute (les ESPIC du même secteur
// cotisent au régime général).
export function cotisationsPubliques(a = annee) {
  const C = CHARGES_EPS[a], K = CLINIQUES[a], prive = K.cotisations_sociales / (K.salaires_bruts + K.cotisations_sociales);
  const f = (sal, secu, autres) => { const v = (secu + autres) / (sal + secu + autres); return [v, secu / (sal + secu), Math.max(v, prive)]; };
  return { medical: f(C.sal_m, C.secu_m, C.autres_m), nonMedical: f(C.sal_nm, C.secu_nm, C.autres_nm) };
}
// Partage des « autres achats de biens et services » : l'entretien et les locations se partagent les autres services
// extérieurs (compte 61) comme leurs lignes médicales, seules isolées par le tableau ; la restauration et l'hôtellerie
// prennent les approvisionnements et les fournitures, moins l'énergie, que les comptes de la santé comptent à part.
// Calculé pour 2021 et 2023, années du tableau ; 2022 : moyenne ; 2024 : 2023 (l'énergie de 2024 a trop baissé pour être
// retranchée des fournitures de 2023).
export function clesAutresAchats(a = annee) {
  if (a === 2022) return moyenne(clesAutresAchats(2021), clesAutresAchats(2023));
  if (a > 2023) return clesAutresAchats(2023);
  const p = partsPubliques(a), C = CHARGES_EPS[a], A = ACHATS_EPS[a], medicaux = A.c6021 + A.c6071 + A.c6022 + A.c6066;
  const energie = medicaux * p.energie / p.biens_medicaux, loc = C.c6131 / (C.c6131 + C.c6151);
  const brut = { chg_loyers: C.c6131 + C.c61 * loc, chg_maintenance: C.c6151 + C.c61 * (1 - loc), chg_services: C.c62, chg_restauration: C.c602 + C.c606 - energie };
  const t = Object.values(brut).reduce((x, y) => x + y, 0);
  return Object.fromEntries(Object.entries(brut).map(([k, v]) => [k, v / t]));
}

function profilPublic() {
  const p = partsPubliques(annee), T = cotisationsPubliques(), C = CHARGES_EPS[annee], m = n => Math.round(n).toLocaleString('fr-FR');
  const autres = p.autres_achats, cle = clesAutresAchats(annee);
  const refCns = 'Fiche 24, tableau 2 (structure des coûts du secteur public hospitalier en 2024 et évolutions 2023-2024), p. 3 du PDF';
  const methodeCns = 'Part 2023 = part 2024 / (1 + évolution 2023-2024), puis normalisation à 100 % des huit postes du tableau.';
  const REF_CHARGES = 'Annexe I, tableau 9 « Détail des charges des établissements publics de santé sur la période 2019-2023 », p. 121 et 122 du PDF ; extrait sources/igas/igas-igf-2025-hopitaux-extrait.txt';
  const LIMITES = 'Le tableau donne 2021 et 2023 : 2022 est leur moyenne, 2024 reprend 2023. Hypothèse : le taux des hôpitaux publics vaut pour les ESPIC du même secteur des comptes de la santé.';
  const salaires = (bloc, remu, t, lib, comptes, sal, secu, autresC) => ({ bloc, valeur: remu * (1 - t[0]), unite: 'part', annee: ANNEE,
    ...estime('igas_igf_2025_hopitaux', `${REF_CHARGES} ; DREES, ${refCns}`, `Rémunérations du personnel ${lib} = ${pct(remu)} des coûts des comptes de la santé (calculé : ${methodeCns}). Salaires bruts = rémunérations × (1 − part des cotisations patronales), lue dans les charges des hôpitaux publics en 2023 : ${m(secu + autresC)} M€ de cotisations (${comptes}) pour ${m(sal)} M€ de salaires, soit ${pct(t[0])}. Fourchette : ${pct(t[1])} sans les autres charges sociales, ${pct(t[2])} au taux le plus haut, hôpitaux publics ou cliniques. ${LIMITES}`,
      { fourchette: [remu * (1 - t[2]), remu * (1 - t[1])] }) });
  const cot = i => p.remu_medical * T.medical[i] + p.remu_non_medical * T.nonMedical[i];
  return [
    salaires('salaires_hospitaliers_medicaux', p.remu_medical, T.medical, 'médical', 'comptes 6452 et 6472', C.sal_m, C.secu_m, C.autres_m),
    salaires('salaires_hospitaliers_non_medicaux', p.remu_non_medical, T.nonMedical, 'non médical', 'comptes 6451 et 6471', C.sal_nm, C.secu_nm, C.autres_nm),
    enr({ cot_employeurs: cot(0) }, estime('igas_igf_2025_hopitaux', `${REF_CHARGES} ; DREES, ${refCns}`,
      `Cotisations patronales = rémunérations du personnel médical × ${pct(T.medical[0])} + rémunérations du personnel non médical × ${pct(T.nonMedical[0])}, taux lus dans les charges des hôpitaux publics (voir les salaires). ${LIMITES}`,
      { fourchette: { cot_employeurs: [cot(1), cot(2)] } })),
    enr({ centrales: p.biens_medicaux, chg_autres: p.services_sante, chg_energie: p.energie, amortissements: p.ccf },
      officielOuCalcule('calcule', 'drees_es2026_conso', refCns,
        `${methodeCns} Achats de biens médicaux → achats de biens médicaux des établissements ; services de santé (sous-traitance médicale, personnels extérieurs) → autres charges externes ; énergie, chauffage, eau → énergie ; consommation de capital fixe → amortissements. Le poste « impôts nets de subventions et autres charges » fait l'objet de la composante suivante.`)),
    ...impotsPublics(p.impots_autres, refCns, methodeCns),
    enr(Object.fromEntries(Object.entries(cle).map(([k, v]) => [k, autres * v])),
      estime('igas_igf_2025_hopitaux', `${REF_CHARGES} ; DREES, ${refCns}`,
        `Autres achats de biens et de services = ${pct(autres)} des coûts des comptes de la santé (calculé). Partage d'après les charges des hôpitaux publics en 2023 : locations (compte 6131, ${m(C.c6131)} M€) et entretien (compte 6151, ${m(C.c6151)} M€), qui se partagent dans la même proportion les autres services extérieurs (compte 61, ${m(C.c61)} M€), dont le tableau ne donne pas le détail ; services (compte 62, ${m(C.c62)} M€) ; restauration et hôtellerie : approvisionnements et fournitures non médicaux (comptes 602 et 606, ${m(C.c602 + C.c606)} M€), moins l'énergie, comptée à part. ${LIMITES}`)),
  ];
}

// ---------------------------------------------------------------------------
// 5. Cliniques privées, intermédiaires
// ---------------------------------------------------------------------------

function profilCliniques() {
  const hon = CNS_PRIVE[annee].honoraires / CNS_PRIVE[annee].total;
  const k = (1 - hon) / 100;
  const C = CLINIQUES[annee];
  const st = GROUPES['861'];
  const loyers = (st.loc + st.cb) / st.g;
  const somme = Object.values(C).reduce((a, b) => a + b, 0);
  const reliquat = 100 - somme;
  return [
    { profil: 'ms', valeur: hon, unite: 'part', annee: ANNEE,
      ...officielOuCalcule('calcule', 'drees_es2026_conso', 'Fiche 24, tableau 3 (secteur privé à but lucratif, 2023), p. 4 du PDF',
        `Honoraires des praticiens libéraux exerçant en clinique = ${CNS_PRIVE[annee].honoraires.toLocaleString('fr-FR')} M€ sur ${CNS_PRIVE[annee].total.toLocaleString('fr-FR')} M€ de consommation de soins du secteur privé à but lucratif (${pct(hon)}). Ils sont répartis selon le profil des médecins spécialistes libéraux.`) },
    enr({ centrales: k * C.achats_consommes, sal_prive: k * (C.salaires_bruts + C.participation), cot_employeurs: k * C.cotisations_sociales, impots_production: k * (C.impots_taxes + C.impots_benefices),
      amortissements: k * C.dotations_amortissements, chg_financiers: k * C.charges_financieres, autres: k * (C.charges_exceptionnelles + C.resultat_net) },
      officielOuCalcule('calcule', 'drees_es2025_cliniques', 'Fiche 24, tableau 1 (compte de résultat des cliniques privées, 2023, en % des recettes), p. 3 du PDF',
        `Part des rémunérations des cliniques (${pct(1 - hon)}) × structure de leurs emplois en % des recettes : achats consommés ${C.achats_consommes} ; salaires bruts ${C.salaires_bruts} et participation ${C.participation} ; cotisations sociales ${C.cotisations_sociales}, impôts et taxes ${C.impots_taxes} et impôts sur les bénéfices ${C.impots_benefices} ; dotations aux amortissements ${C.dotations_amortissements} ; charges financières ${C.charges_financieres} ; charges exceptionnelles ${C.charges_exceptionnelles} et résultat net ${C.resultat_net}.`,
        { note: 'Données 2023 provisoires (échantillon de 690 cliniques). Les recettes comprennent les subventions d\'exploitation (4,0 % en 2023). Les impôts sur les bénéfices, publiés à part, sont rangés avec les impôts et taxes, faute de destination propre.' })),
    enr({ chg_loyers: k * C.autres_achats_charges_externes * loyers, chg_autres: k * C.autres_achats_charges_externes * (1 - loyers) },
      estime('drees_es2025_cliniques', `Fiche 24, tableau 1, colonne 2023, p. 3 du PDF ; ${REF.groupe('861')}`,
        `Autres achats et charges externes = ${C.autres_achats_charges_externes} % des recettes (officiel). Part des locations et du crédit-bail reprise du groupe Ésane 861 (${pct(loyers)}).`)),
    enr({ autres: k * reliquat }, estime('drees_es2025_cliniques', 'Fiche 24, tableau 1 (compte de résultat des cliniques privées), colonne 2023, p. 3 du PDF',
      `Reliquat non détaillé par le tableau (${reliquat.toFixed(1).replace('.', ',')} % des recettes) : autres charges d'exploitation et arrondis des parts publiées à une décimale. Il est montré tel quel, sans être réparti.`)),
  ];
}

// IGAS-IGF, « Situation financière des hôpitaux publics » (décembre 2025),
// annexe I, tableau 9, p. 121 et 122 du PDF : charges des établissements publics
// de santé en 2023 (M€, Diamant, cube DGFiP).
// Le tableau donne 2021 et 2023 ; 2022 est leur moyenne, 2024 reprend 2023.
const moyenne = (x, y) => Object.fromEntries(Object.keys(x).map(k => [k, (x[k] + y[k]) / 2]));
const parAnneeEps = (v2021, v2023) => ({ 2021: v2021, 2022: moyenne(v2021, v2023), 2023: v2023, 2024: v2023 });
export const ACHATS_EPS = parAnneeEps({ c6021: 8185, c6071: 76, c6022: 4473, c6066: 1063 }, { c6021: 9534, c6071: 61, c6022: 4579, c6066: 1112 });
// Même tableau : impôts, taxes et versements assimilés sur rémunération versés
// à l'administration des impôts (631 : taxe sur les salaires) et aux autres
// organismes (633, sauf 6339), autres impôts et taxes (63, sauf 631, 6319, 633
// et 6339), total des charges, en 2023 (M€).
export const TAXES_EPS = parAnneeEps({ c631: 3366, c633: 1540, c63_autres: 30, total: 86338 }, { c631: 3729, c633: 1706, c63_autres: 48, total: 96425 });
// Même tableau, charges de personnel et charges à caractère hôtelier et général (version 0.93, M€) : salaires (641 et
// 642), cotisations (6451, 6452, 6471, 6472), locations et entretien médicaux (6131, 6151), approvisionnements
// hôteliers et généraux (602 sauf médicaux), fournitures non stockées, énergie et eau comprises (606 sauf 6066),
// autres services extérieurs (61 et 62, sauf sous-traitance, personnel extérieur et lignes médicales).
export const CHARGES_EPS = parAnneeEps(
  { sal_nm: 31 + 22214 + 2103 + 2835, sal_m: 1852 + 4075 + 295 + 1767 + 879, secu_nm: 9802, secu_m: 2798, autres_nm: 590, autres_m: 26, c6131: 243, c6151: 619, c602: 1186, c606: 1387, c61: 1746, c62: 2586 },
  { sal_nm: 38 + 24464 + 2633 + 2697, sal_m: 2203 + 4492 + 236 + 1838 + 1146, secu_nm: 10661, secu_m: 3107, autres_nm: 662, autres_m: 32, c6131: 280, c6151: 691, c602: 1397, c606: 2510, c61: 1986, c62: 2852 });
const REF_TAXES_EPS = 'Annexe I, tableau 9 « Détail des charges des établissements publics de santé sur la période 2019-2023 », colonne 2023, comptes 631, 633 et 63 et total des charges, p. 121 du PDF ; extrait sources/igas/igas-igf-2025-hopitaux-extrait.txt';

// Poste « impôts nets de subventions et autres charges » des comptes de la
// santé (secteur public hospitalier), partagé entre impôts et taxes (taxe sur
// les salaires surtout) et autres charges, selon le poids des impôts et taxes
// dans les charges des hôpitaux publics (IGAS-IGF, Diamant).
function impotsPublics(poste, refCns, methodeCns) {
  const T = TAXES_EPS[annee], m = n => n.toLocaleString('fr-FR');
  const part = x => Math.min(poste, x / T.total);
  const t0 = part(T.c631 + T.c63_autres), tBas = part(T.c631), tHaut = part(T.c631 + T.c63_autres + T.c633);
  // arrondi au millionième fait ici, pour que le poste garde son arrondi d'avant le partage
  const r6 = x => Math.round(x * 1e6) / 1e6;
  return [enr({ impots_production: r6(t0), autres: r6(poste) - r6(t0) }, estime('igas_igf_2025_hopitaux', `${REF_TAXES_EPS} ; DREES, ${refCns}`,
    `Poste « impôts nets de subventions et autres charges » des comptes de la santé = ${pct(poste)} des coûts (calculé : ${methodeCns}). Sa part d'impôts et taxes est estimée par le poids des impôts et taxes dans les charges des établissements publics de santé en 2023 : taxe sur les salaires et autres versements à l'administration des impôts (compte 631, ${m(T.c631)} M€) et autres impôts et taxes (compte 63 hors versements sur rémunération, ${m(T.c63_autres)} M€), sur ${m(T.total)} M€ de charges, soit ${pct(t0)} ; le reste du poste (${pct(poste - t0)}) demeure en « autres ». Fourchette : du seul compte 631 (${pct(tBas)}) à l'ajout des versements sur rémunération aux autres organismes (compte 633, ${m(T.c633)} M€ : formation continue, mobilité…), soit ${pct(tHaut)}. Hypothèses : le ratio des hôpitaux publics vaut pour les ESPIC du même secteur des comptes de la santé, et pour les coûts des comptes de la santé comme pour les charges comptables ; le poste des comptes de la santé est net des subventions d'exploitation, ce qui peut rendre la part d'impôts surestimée.`,
    { fourchette: { impots_production: [tBas, tHaut], autres: [poste - tHaut, poste - tBas] } }))];
}
// IGAS-IGF, « Revue de dépenses : les dispositifs médicaux » (mars 2024),
// graphique 3, p. 15 du PDF : dispositifs médicaux « intra-GHS » des
// établissements publics en 2022 (M€, base Diamant), par catégorie.
const DM_INTRA_GHS_2022 = { steriles: 1365, labo_div: 980, non_steriles_uu: 725, autres: 403 };

// Structures d'exercice coordonné (version 0.31.0).
// Centres de santé : IGAS, annexes du rapport sur les centres de santé
// pluriprofessionnels (2025), p. 124 du PDF : part des charges de personnel
// dans les charges d'exploitation des centres de l'échantillon e-CDS, médiane
// 78,9 % (premier décile 57,7 %, troisième quartile 85,2 %).
const CDS_PERSONNEL = [0.789, 0.577, 0.852];
const REF_IGAS_CDS = 'Annexes du rapport, p. 124 du PDF (part des charges de personnel dans les charges d’exploitation, centres pluriprofessionnels de l’échantillon e-CDS : médiane, premier décile, troisième quartile) ; extrait sources/igas/cds-pluriprofessionnels-2025-annexes-extrait.txt';
function profilCentre({ code, groupeCI, achat, libelle }) {
  const S = ESANE[code], CA = S.CA;
  const [p0, pBas, pHaut] = CDS_PERSONNEL;
  // employeurs de salariés : ratio du groupe 861 (activités hospitalières), le
  // groupe 862 mêlant les cotisations personnelles des praticiens libéraux
  const r = rho('861');
  const st = structureCI(groupeCI);
  // reste des charges : structure des charges hors personnel et hors revenu du secteur libéral
  const hors = { impots_production: (S.VA - S.FP - S.EBE) / CA, amortissements: (S.EBE - S.RCAI) / CA,
    [achat]: (CA - S.VA) / CA * st.achats, chg_loyers: (CA - S.VA) / CA * st.loyers, chg_autres: (CA - S.VA) / CA * st.autres };
  const th = Object.values(hors).reduce((a, b) => a + b, 0);
  const parts = k => Object.fromEntries(Object.entries(hors).map(([d, v]) => [d, k * v / th]));
  return [
    enr({ sal_prive: p0 * (1 - r), cot_employeurs: p0 * r }, estime('igas_cds_2025', `${REF_IGAS_CDS} ; ${REF.groupe('861')}`,
      `Les praticiens des centres de santé sont salariés : la rémunération des centres va d’abord aux salaires. Charges de personnel = ${pct(p0)} des recettes (médiane de la part des charges de personnel dans les charges d’exploitation des centres pluriprofessionnels, IGAS ; fourchette du premier décile, ${pct(pBas)}, au troisième quartile, ${pct(pHaut)}), en supposant les recettes égales aux charges ; partage entre salaires et cotisations patronales selon le ratio du groupe Ésane 861, activités hospitalières (charges patronales = ${pct(r)} des frais de personnel). Hypothèse : le ratio des centres pluriprofessionnels vaut pour les ${libelle}.`,
      { fourchette: { sal_prive: [pBas * (1 - r), pHaut * (1 - r)], cot_employeurs: [pBas * r, pHaut * r] } })),
    enr(parts(1 - p0), estime('insee_esane_2023', `${REF.esane(code)} ; ${REF.groupe(groupeCI)}`,
      `Autres charges (${pct(1 - p0)} des recettes) réparties comme les charges hors personnel et hors revenu du praticien du secteur libéral correspondant (Ésane ${code}) : impôts et taxes, amortissements, achats, locations et autres charges externes. Hypothèse : même structure en centre qu’en cabinet.`,
      { fourchette: Object.fromEntries(Object.keys(hors).map(d => [d, [parts(1 - pHaut)[d], parts(1 - pBas)[d]]])) })),
  ];
}

// Maisons de santé et CPTS : l’emploi des accords conventionnels (rémunération
// des professionnels associés, coordinateur, système d’information, missions)
// n’est pas publié au niveau national.
function profilStructure(libelle) {
  return [enr({ autres: 1 }, estime('ccomptes_2024_premier_recours', 'Aucun emploi chiffré de l’accord conventionnel des maisons de santé dans les sources consultées (Cour des comptes, 2024 et 2026 ; Sénat, rapport sur les CPTS, 2025 ; rapports « Charges et produits » de l’Assurance Maladie ; IRDES, rapport n° 559, 2014, sur les expérimentations de nouveaux modes de rémunération, qui ne donne que la fréquence des usages et non leur montant)',
    `Emploi de la rémunération des ${libelle} non publié : selon les sources consultées, elle finance la coordination (coordinateur, temps de concertation), le système d’information et les missions, et peut être reversée aux professionnels associés ; aucune répartition nationale n’est publiée. Le montant est montré tel quel, vers « Autres », sans être réparti.`))];
}

// IGAS, « Communautés professionnelles territoriales de santé : changer de
// modèle pour en améliorer l'impact » (rapport n° 2026-037R, novembre 2026) :
// indemnisations et rémunérations des professionnels = 26 % des dépenses des
// CPTS (enquête IGAS, note 72, p. 50 du PDF) ; professions des présidents de
// CPTS (p. 40) ; dépenses de fonctionnement, immobilier, trésorerie (p. 34 et 36).
const IGAS_CPTS = {
  indemnisations: 0.26,
  presidents: { rev_mg: 55.8, rev_ide: 12.3, rev_pharma: 9.1, rev_mk: 8.1 },
};

function profilCpts() {
  const I = IGAS_CPTS;
  const autresPresidents = 100 - Object.values(I.presidents).reduce((a, b) => a + b, 0);
  // Médecins généralistes à part ; les autres professions sont regroupées dans
  // « autres professionnels de santé libéraux » (le modèle n'affiche pas les
  // flux de moins de 1 M€, que donnerait un partage plus fin).
  const parts = { rev_mg: I.presidents.rev_mg / 100, rev_autres_ps: 1 - I.presidents.rev_mg / 100 };
  // revenus avant cotisations sociales personnelles (version 0.81)
  const r0 = Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, I.indemnisations * v]));
  const fmt = x => x.toLocaleString('fr-FR', { maximumFractionDigits: 1 });
  const refIgas = 'Rapport IGAS n° 2026-037R : note 72, p. 50 du PDF (« Les indemnisations et rémunérations représentent 26 % des dépenses des CPTS selon les réponses à l’enquête IGAS ») ; professions des présidents de CPTS, p. 40 du PDF ; dépenses de fonctionnement, immobilier et trésorerie, p. 34 à 36 du PDF';
  return [
    enr(r0, estime('igas_cpts_2026', refIgas,
      `Indemnisations et rémunérations des professionnels de santé (temps consacré aux missions, animation, gouvernance) = ${pct(I.indemnisations)} des dépenses des CPTS (enquête de l’IGAS, juillet 2026), comptées en revenus avant cotisations sociales personnelles (version 0.81). Partage entre professions selon la profession des présidents de CPTS, faute de mieux : médecins généralistes ${fmt(I.presidents.rev_mg)} % ; autres professions ${fmt(100 - I.presidents.rev_mg)} % (infirmiers ${fmt(I.presidents.rev_ide)} %, pharmaciens ${fmt(I.presidents.rev_pharma)} %, masseurs-kinésithérapeutes ${fmt(I.presidents.rev_mk)} %, autres ${fmt(autresPresidents)} %), regroupées dans les revenus des autres professionnels de santé libéraux.`)),
    enr({ autres: 1 - I.indemnisations }, estime('igas_cpts_2026', refIgas,
      `Reste des financements (${pct(1 - I.indemnisations)}), non ventilé par les sources : salaires et charges des équipes salariées (deux à trois salariés dans six CPTS sur dix en 2026 ; salaire moyen d’un coordonnateur, 45 560 euros bruts annuels, enquête de la FCPTS citée par l’IGAS), fonctionnement (dont immobilier, 6,4 % des dépenses de fonctionnement), actions des missions, et trésorerie accumulée (223 K€ de disponibilités en moyenne en 2025 : les dépenses restent inférieures aux financements). L’IGAS note que les comptes des CPTS ne détaillent pas leurs dépenses. Montré tel quel, vers « Autres ».`)),
  ];
}

function profilCentrales() {
  const A = ACHATS_EPS[annee], D = DM_INTRA_GHS_2022;
  const consommables6022 = D.non_steriles_uu + D.labo_div;
  const medicaments = A.c6021 + A.c6071;
  const consommables = A.c6066 + consommables6022;
  const dm = A.c6022 - consommables6022;
  const t = medicaments + dm + consommables;
  const m = n => n.toLocaleString('fr-FR');
  return [enr({ bien_medicaments: medicaments / t, bien_dm: dm / t, bien_consommables: consommables / t }, estime('igas_igf_2025_hopitaux',
    'Annexe I, tableau 9 « Détail des charges des établissements publics de santé sur la période 2019-2023 », colonne 2023, comptes 6021, 6022, 6066 et 6071, p. 121 et 122 du PDF ; partage des dispositifs médicaux : IGAS-IGF, « Revue de dépenses : les dispositifs médicaux » (mars 2024), graphique 3, p. 15 du PDF',
    `Partage des achats de biens médicaux des établissements selon les comptes 2023 des hôpitaux publics (M€) : médicaments = produits pharmaceutiques et produits à usage médical (6021, ${m(A.c6021)}) et marchandises à caractère médical et pharmaceutique (6071, ${m(A.c6071)}) ; dispositifs médicaux = fournitures, produits finis et petit matériel médical (6022, ${m(A.c6022)}) hors consommables ; consommables = fournitures médicales non stockées (6066, ${m(A.c6066)}) et, dans le compte 6022, les dispositifs non stériles à usage unique (${m(D.non_steriles_uu)}) et les fournitures de laboratoire et de diagnostic in vitro (${m(D.labo_div)}), montants 2022 de la revue de dépenses. Résultat (calculé) : médicaments ${pct(medicaments / t)}, dispositifs médicaux ${pct(dm / t)}, consommables ${pct(consommables / t)}. Hypothèses : la structure des hôpitaux publics vaut pour l'ensemble des établissements (les cliniques, dont les achats sont environ quatre fois moindres, achètent proportionnellement plus de dispositifs) ; le compte 6021 comprend aussi produits sanguins, solutés et gaz médicaux, et les médicaments rétrocédés aux patients ; les montants 2022 des dispositifs sont rapportés au compte 6022 de 2023.`,
    { fourchette: { bien_medicaments: [0.55, 0.7], bien_dm: [0.14, 0.28], bien_consommables: [0.12, 0.25] } }))];
}

function profilGrossistes() {
  const G = GROUPES['464'];
  const [m0, mBas, mHaut] = H.marge_grossistes;
  const marge = G.CA - G.b - G.c;
  const usages = { chg_autres: G.e + G.f + G.g - G.h + G.i, impots_production: G.j - G.k, cot_employeurs: G.n, sal_prive: G.m, autres: G.EBE };
  const tu = Object.values(usages).reduce((a, b) => a + b, 0);
  return [
    enr({ bien_medicaments: 1 - m0 }, estime('igas_igf_2026_distribution', 'Tableau 2 « Barème de calcul des marges des officines et des grossistes-répartiteurs », colonne « Grossistes-répartiteurs », p. 13 du PDF ; texte de la p. 12 (plafond, plancher, forfait froid)',
      `Achats de médicaments auprès des laboratoires = 1 − marge brute. Le barème réglementé (arrêté du 4 août 1987 modifié) fixe la marge des grossistes-répartiteurs à ${(100 * BAREME_REPARTITEURS.taux).toFixed(2).replace('.', ',')} % du prix fabricant hors taxe, avec un plancher de 0,30 € et un plafond de 32,50 € par boîte : vendu au prix fabricant majoré de la marge, un médicament laisse au répartiteur ${pct(m0)} de son prix de vente (calculé : 6,93 / 106,93). Hypothèse : ce taux s'applique à tout le chiffre d'affaires en 2023 (barème décrit en janvier 2026, en vigueur depuis 2020 selon des sources secondaires non relues). Fourchette ${pct(mBas)} à ${pct(mHaut)} : en deçà, le plafond des médicaments chers et l'abandon de la marge sur les génériques au profit des officines (compensé par des prestations payées par les fabricants) ; au-delà, le forfait de 0,63 € des produits conservés au froid et les marges libres des produits non remboursables. Les données Ésane de la sous-classe 4646Z ne sont pas utilisables : elles regroupent répartiteurs, dépositaires et filiales de distribution des laboratoires.`,
      { fourchette: { bien_medicaments: [1 - mHaut, 1 - mBas] } })),
    enr(Object.fromEntries(Object.entries(usages).map(([k, v]) => [k, m0 * v / tu])), estime('insee_esane_2023', REF.groupe('464'),
      `Emploi de la marge brute selon la structure du groupe Ésane 464 (commerce de gros de biens domestiques) : autres consommations ${pct(usages.chg_autres / tu)}, impôts et taxes nets de subventions ${pct(usages.impots_production / tu)}, cotisations patronales ${pct(usages.cot_employeurs / tu)}, salaires ${pct(usages.sal_prive / tu)}, excédent brut d'exploitation ${pct(usages.autres / tu)} (marge brute du groupe : ${Math.round(marge).toLocaleString('fr-FR')} M€).`)),
  ];
}

// ---------------------------------------------------------------------------
// 6. Assemblage
// ---------------------------------------------------------------------------

const libCab = 'coût moyen par ETP des ambulances, Ésane 8690A';
const profilsDeLAnnee = () => [
  { id: 'etab_public', libelle: 'Secteur public hospitalier (établissements publics et ESPIC)', applique_a: ['chu_chr', 'ch', 'espic'],
    description: "Structure des coûts du secteur public hospitalier des comptes de la santé, qui regroupe les établissements publics et la majorité des ESPIC.", composantes: profilPublic() },
  { id: 'cliniques', libelle: 'Cliniques et autres privés aux tarifs privés', applique_a: ['cliniques'],
    description: 'Honoraires des praticiens libéraux (comptes de la santé) et rémunérations des cliniques réparties selon leurs comptes (DREES).', composantes: profilCliniques() },
  { id: 'mg', libelle: 'Médecins généralistes', applique_a: ['mg'], description: 'Insee, Ésane 2023, sous-classe 8621Z.',
    composantes: profilLiberal({ code: '8621Z', groupeCI: '862', revenu: 'rev_mg', achat: 'bien_consommables', libCout: libCab }) },
  { id: 'ms', libelle: 'Médecins spécialistes', applique_a: ['ms'], description: 'Insee, Ésane 2023, sous-classes 8622A à 8622C.',
    composantes: profilLiberal({ code: '8622', groupeCI: '862', revenu: 'rev_ms', achat: 'bien_consommables', libCout: libCab }) },
  { id: 'ide', libelle: 'Infirmiers libéraux', applique_a: ['ide'], description: 'Insee, Ésane 2023, sous-classe 8690D (infirmiers et sages-femmes).',
    composantes: profilLiberal({ code: '8690D', groupeCI: '869', revenu: 'rev_ide', achat: 'bien_consommables', libCout: libCab }) },
  { id: 'sage_femmes', libelle: 'Sages-femmes', applique_a: ['sage_femmes'], description: 'Insee, Ésane 2023, sous-classe 8690D (infirmiers et sages-femmes) : pas de détail propre aux sages-femmes.',
    composantes: profilLiberal({ code: '8690D', groupeCI: '869', revenu: 'rev_autres_ps', achat: 'bien_consommables', libCout: libCab }) },
  { id: 'mk', libelle: 'Masseurs-kinésithérapeutes', applique_a: ['mk'], description: 'Insee, Ésane 2023, sous-classe 8690E (rééducation, appareillage, pédicurie-podologie).',
    composantes: profilLiberal({ code: '8690E', groupeCI: '869', revenu: 'rev_mk', achat: 'bien_consommables', libCout: libCab }) },
  { id: 'autres_ps', libelle: 'Autres auxiliaires médicaux', applique_a: ['autres_ps'], description: 'Insee, Ésane 2023, sous-classe 8690E (rééducation, appareillage, pédicurie-podologie).',
    composantes: profilLiberal({ code: '8690E', groupeCI: '869', revenu: 'rev_autres_ps', achat: 'bien_consommables', libCout: libCab }) },
  { id: 'dentistes', libelle: 'Chirurgiens-dentistes', applique_a: ['dentistes'], description: 'Insee, Ésane 2023, sous-classe 8623Z.',
    composantes: profilLiberal({ code: '8623Z', groupeCI: '862', revenu: 'rev_dentistes', achat: 'bien_dm', libCout: libCab }) },
  { id: 'msp', libelle: 'Maisons de santé pluriprofessionnelles', applique_a: ['msp'], description: 'Emploi de l’accord conventionnel non publié.', composantes: profilStructure('maisons de santé pluriprofessionnelles') },
  { id: 'cpts', libelle: 'Communautés professionnelles territoriales de santé', applique_a: ['cpts'], description: 'Indemnisations des professionnels d’après l’enquête de l’IGAS (2026) ; le reste n’est pas ventilé.', composantes: profilCpts() },
  { id: 'cds_infirmiers', libelle: 'Centres de santé infirmiers', applique_a: ['cds_infirmiers'], description: 'IGAS (charges de personnel des centres de santé) et Insee, Ésane 2023, sous-classe 8690D.',
    composantes: profilCentre({ code: '8690D', groupeCI: '869', achat: 'bien_consommables', libelle: 'centres infirmiers' }) },
  { id: 'cds_dentaires', libelle: 'Centres de santé dentaires', applique_a: ['cds_dentaires'], description: 'IGAS (charges de personnel des centres de santé) et Insee, Ésane 2023, sous-classe 8623Z.',
    composantes: profilCentre({ code: '8623Z', groupeCI: '862', achat: 'bien_dm', libelle: 'centres dentaires' }) },
  { id: 'cds_medicaux', libelle: 'Centres de santé médicaux et polyvalents', applique_a: ['cds_medicaux'], description: 'IGAS (charges de personnel des centres de santé pluriprofessionnels) et Insee, Ésane 2023, sous-classe 8621Z.',
    composantes: profilCentre({ code: '8621Z', groupeCI: '862', achat: 'bien_consommables', libelle: 'centres médicaux et polyvalents' }) },
  { id: 'labos', libelle: 'Laboratoires de biologie', applique_a: ['labos'], description: 'Insee, Ésane 2023, sous-classe 8690B.',
    composantes: profilSociete({ code: '8690B', groupeCI: '869', groupeFP: '861', revenu: 'rev_biologistes', achat: 'bien_consommables', libRevenu: 'résultat' }) },
  { id: 'transports', libelle: 'Transporteurs sanitaires', applique_a: ['transports'], description: 'Insee, Ésane 2023, sous-classe 8690A (ambulances).',
    composantes: profilSociete({ code: '8690A', groupeCI: '869', groupeFP: '861', revenu: 'rev_transporteurs', achat: 'chg_energie', libRevenu: 'résultat' }) },
  { id: 'pharmacies', libelle: "Pharmacies d'officine", applique_a: ['pharmacies'], description: 'Insee, Ésane 2023, sous-classe 4773Z.',
    composantes: profilLiberal({ code: '4773Z', groupeCI: '477', revenu: 'rev_pharma', achat: 'grossistes', cout: H.cout_salarie_officine, libCout: 'coût moyen par ETP des activités hospitalières, Ésane 8610Z' }) },
  { id: 'opticiens', libelle: 'Opticiens', applique_a: ['opticiens'], description: 'Insee, Ésane 2023, sous-classe 4778A.',
    composantes: profilSociete({ code: '4778A', groupeCI: '477', groupeFP: '477', revenu: 'rev_opticiens', achat: 'bien_dm', libRevenu: 'résultat' }) },
  { id: 'audio', libelle: 'Audioprothésistes', applique_a: ['audio'], description: "Insee, Ésane 2023, sous-classe 4774Z (commerce de détail d'articles médicaux et orthopédiques), qui comprend les audioprothésistes.",
    composantes: profilSociete({ code: '4774Z', groupeCI: '477', groupeFP: '477', revenu: 'rev_distrib_dm', achat: 'bien_dm', libRevenu: 'résultat' }) },
  { id: 'distrib_dm', libelle: 'Distributeurs DM (matériel, orthopédie)', applique_a: ['distrib_dm'], description: "Insee, Ésane 2023, sous-classe 4774Z (commerce de détail d'articles médicaux et orthopédiques).",
    composantes: profilSociete({ code: '4774Z', groupeCI: '477', groupeFP: '477', revenu: 'rev_distrib_dm', achat: 'bien_dm', libRevenu: 'résultat' }) },
  { id: 'centrales', libelle: 'Achats de biens médicaux des établissements', applique_a: ['centrales'], description: 'Structure des achats de biens médicaux des hôpitaux publics en 2023 (IGAS-IGF), bornée par des fourchettes.', composantes: profilCentrales() },
  { id: 'grossistes', libelle: 'Grossistes-répartiteurs', applique_a: ['grossistes'], description: 'Marge réglementée des répartiteurs (barème cité par l’IGAS et l’IGF, 2026), emploi de la marge selon Ésane.', composantes: profilGrossistes() },
];

// Source d'une composante pour une autre année que 2023 (même tableau, autre millésime).
const SOURCE_ANNEE = { insee_esane_2023: a => `insee_esane_${a}`, drees_es2025_cliniques: () => 'drees_es2026_f26' };
export function calculerProfils() {
  const parAnnee = {};
  for (const a of ANNEES_PROFILS) {
    chargerAnnee(a);
    parAnnee[a] = profilsDeLAnnee();
    for (const p of parAnnee[a]) arrondirProfil(p.composantes);
  }
  const profils = parAnnee[ANNEE], json = JSON.stringify;
  for (const [i, p] of profils.entries()) {
    p.annee = ANNEE;
    for (const [k, c] of p.composantes.entries()) {
      const autres = {};
      for (const a of ANNEES_PROFILS.filter(x => x !== ANNEE)) {
        const x = parAnnee[a][i].composantes[k];
        if (x.source !== c.source || x.statut !== c.statut || x.bloc !== c.bloc || x.profil !== c.profil) throw new Error(`${p.id}[${k}] : composantes différentes en ${a}`);
        const f = SOURCE_ANNEE[c.source];
        autres[a] = { ...(x.valeurs ? { valeurs: x.valeurs } : { valeur: x.valeur }), ...(x.fourchette ? { fourchette: x.fourchette } : {}), ...(f ? { source: f(a) } : {}) };
      }
      // composante qui ne dépend pas de l'année (barème, enquête d'une seule année) : pas de valeurs par année
      const fixe = Object.values(autres).every(x => json(x.valeurs ?? x.valeur) === json(c.valeurs ?? c.valeur));
      if (!fixe) {
        const dernieres = Object.entries(ANNEES_STRUCTURE).filter(([y, a]) => +y !== a);
        const suite = `Valeurs de ${ANNEE} ; même calcul pour ${ANNEES_PROFILS.filter(x => x !== ANNEE).join(', ')}, avec les données de chaque année${dernieres.map(([y, a]) => ` ; ${y} reprend ${a}`).join('')}.`;
        c.methode = c.methode ? `${c.methode} ${suite}` : suite;
        c.autres_annees = autres;
      }
    }
  }
  chargerAnnee(ANNEE);
  // clés de répartition des salaires hospitaliers : effectifs de chaque année, écarts de salaire de 2023
  const blocs = blocsHospitaliers();
  for (const a of ANNEES_PROFILS.filter(x => x !== ANNEE)) for (const [k, b] of Object.entries(blocsHospitaliers(a))) (blocs[k].autres_annees ||= {})[a] = { valeurs: b.valeurs, ...(b.fourchette ? { fourchette: b.fourchette } : {}) };
  for (const b of Object.values(blocs)) b.methode += ` Valeurs de ${ANNEE} ; même calcul pour 2021, 2022 et 2024, avec les effectifs de chaque année (DREES, séries longues) et les salaires de ${ANNEE} ; 2025 reprend 2024.`;
  return { blocs, profils };
}

const { blocs, profils: PROFILS } = calculerProfils();
const emploi = JSON.parse(fs.readFileSync(FICHIER, 'utf8'));
emploi.annees_structure = Object.fromEntries(Object.entries(ANNEES_STRUCTURE).map(([y, a]) => [y, String(a)]));
emploi.blocs = blocs;
emploi.profils = PROFILS;

// Mise en forme du dépôt : un objet ou une liste de valeurs simples tient sur
// une ligne s'il ne dépasse pas 120 caractères ; sinon, une clé par ligne.
function formater(v, retrait = 0, prefixe = 0) {
  if (v === null || typeof v !== 'object') return JSON.stringify(v);
  const compact = JSON.stringify(v, null, 1).replace(/\n\s*/g, ' ').replace(/\[ /g, '[').replace(/ \]/g, ']').replace(/\{ /g, '{').replace(/ \}/g, '}');
  const simple = (Array.isArray(v) ? v : Object.values(v)).every(x => x === null || typeof x !== 'object');
  if ((!Array.isArray(v) || simple) && retrait + prefixe + compact.length <= 120) return compact;
  const sp = ' '.repeat(retrait + 2);
  if (Array.isArray(v)) return '[\n' + v.map(x => sp + formater(x, retrait + 2)).join(',\n') + '\n' + ' '.repeat(retrait) + ']';
  return '{\n' + Object.entries(v).map(([k, x]) => { const c = JSON.stringify(k) + ': '; return sp + c + formater(x, retrait + 2, c.length); }).join(',\n') + '\n' + ' '.repeat(retrait) + '}';
}

if (process.argv[1] && path.resolve(process.argv[1]) !== fileURLToPath(import.meta.url)) {
  // importé par un test : rien à écrire ni à afficher
} else if (process.argv.includes('--ecrire')) {
  fs.writeFileSync(FICHIER, formater(emploi) + '\n');
  console.log('data/emploi.json réécrit (blocs, profils).');
} else {
  for (const p of PROFILS) {
    const tot = {};
    for (const c of p.composantes) {
      if (c.valeurs) for (const [k, v] of Object.entries(c.valeurs)) tot[k] = (tot[k] || 0) + v;
      else tot[(c.bloc || c.profil)] = (tot[(c.bloc || c.profil)] || 0) + c.valeur;
    }
    const s = Object.values(tot).reduce((a, b) => a + b, 0);
    console.log(p.id.padEnd(12), s.toFixed(9), Object.entries(tot).map(([k, v]) => `${k} ${(100 * v).toFixed(1)}`).join(' | '));
  }
  console.log(JSON.stringify(emploi.blocs, null, 1).slice(0, 600));
}
