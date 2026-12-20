// Onglet « Effectifs », extension de la version 0.78.0 : produit data/effectifs.json.
//
// Données nouvelles de l'onglet (les repères de la version 0.76.1 restent dans
// data/professions.json) :
//   - rpps_exercices : effectifs du RPPS par mode d'exercice (libéral, mixte,
//     salarié hospitalier, autre salarié, ensemble), France entière, pour les
//     cinq professions du RPPS (vue « Professions », colonne des métiers) ;
//   - specialites : spécialités détaillées du RPPS, tous modes d'exercice
//     (chirurgie orthopédique, radiothérapie, imagerie) ;
//   - auxiliaires : orthoptistes, audioprothésistes, psychologues,
//     ergothérapeutes, psychomotriciens, diététiciens (ADELI jusqu'en 2024, RPPS
//     ensuite) ;
//   - esane : taxis (4932Z) et commerce de gros pharmaceutique (4646Z) ;
//   - groupes : salariés, praticiens et établissements publiés par les quatre
//     groupes de cliniques ;
//   - structures : maisons de santé, CPTS, centres de santé, unités de soins de
//     longue durée, grossistes-répartiteurs, taxis conventionnés, IPA ;
//   - encarts : textes « Champ différent du bloc », par périmètre (à valider).
// Valeurs lues dans les extraits de sources/ (voir les LISEZMOI) ; chaque
// valeur reprise d'un document est contrôlée dans son extrait (tests).
//
// Usage : node outils/importer-effectifs.mjs [--ecrire] (sans option : contrôle seul).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { versTexte } from './json.mjs';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SORTIE = 'data/effectifs.json';
export const DATE_CONTROLE = '2026-12-20';
const lire = f => fs.readFileSync(path.join(RACINE, f), 'utf8');
// annee : dernière année de la série (convention des fichiers de données)
const enr = (valeurs, unite, statut, source, reference, extra = {}) => ({ valeurs, unite, annee: Math.max(...Object.keys(valeurs).map(Number)), statut, source, reference, date_controle: DATE_CONTROLE, ...extra });

// ---- Extraits CSV de la DREES ----
function csv(f) {
  const [tete, ...lignes] = lire(f).trim().split('\n').map(l => l.split(';'));
  return lignes.map(l => Object.fromEntries(tete.map((c, i) => [c, l[i]])));
}
const annees = (ligne, decalage = 0) => Object.fromEntries(Object.entries(ligne).filter(([k, v]) => k.startsWith('effectif_') && v !== 'ND' && v !== '' && v != null).map(([k, v]) => [String(+k.slice(9) + decalage), +v]));
const REF_DEMO = 'DREES, La démographie des professionnels de santé depuis 2012';

// RPPS par mode d'exercice (France entière, toutes spécialités, tous secteurs).
const PROF_RPPS = { medecins: 'medecins', dentistes: 'dentistes', sages_femmes: 'sages-femmes', pharmaciens: 'pharmaciens', kines: 'kines' };
const MODES_RPPS = { '0-Ensemble': 'ensemble', '1-Libéral': 'liberal', '2-Mixte': 'mixte', '3-Salarié hospitalier': 'salarie_hospitalier', '4-Autre Salarié': 'autre_salarie' };
function rppsExercices() {
  const r = {};
  for (const [id, f] of Object.entries(PROF_RPPS)) {
    const fichier = `sources/drees-professions/demographie-${f}-2021-2026.csv`;
    const lignes = csv(fichier).filter(l => l.territoire === '0-France entière' && l.region === '00-Ensemble' && l.departement === '000-Ensemble' && l.tranche_age === '00-Ensemble' && l.sexe === '0-Ensemble'
      && (l.specialites_agregees ?? '00-Ensemble') === '00-Ensemble' && (l.specialites ?? '00-Ensemble') === '00-Ensemble' && (l.secteur_activite ?? '00-Ensemble') === '00-Ensemble');
    r[id] = {};
    for (const l of lignes) {
      const m = MODES_RPPS[l.exercice];
      if (m) r[id][m] = enr(annees(l), 'personnes', 'officiel', 'drees_demographie_ps', `${REF_DEMO}, RPPS, effectifs au 1er janvier, France entière, exercice « ${l.exercice.slice(2)} » (extrait ${fichier})`);
    }
  }
  return r;
}

// Spécialités détaillées (feuille « Effectifs par spécialités »).
const SPEC = { orthopedie: 'SM08', medecine_nucleaire: 'SM28', oncologie_radiotherapie: 'SM37', radiodiagnostic: 'SM44', radiotherapie: 'SM45', radiologie_interventionnelle: 'SM94' };
function specialites() {
  const f = 'sources/drees-professions/rpps-medecins-specialites-detaillees-france.csv';
  const lignes = csv(f);
  return Object.fromEntries(Object.entries(SPEC).map(([id, code]) => {
    const l = lignes.find(x => x.specialites_detaillees.startsWith(code + ' '));
    return [id, enr(annees(l), 'personnes', 'officiel', 'drees_demographie_ps', `${REF_DEMO}, RPPS, feuille « Effectifs par spécialités », « ${l.specialites_detaillees} », effectifs au 1er janvier, tous modes d’exercice (extrait ${f})`)];
  }));
}

// Auxiliaires : ADELI (2021-2024) et RPPS (2025-2026), libéraux ou mixtes et ensemble.
const AUX = ['orthoptistes', 'audioprothesistes', 'psychologues', 'ergotherapeutes', 'psychomotriciens', 'dieteticiens'];
function auxiliaires() {
  const r = {};
  for (const p of AUX) {
    const fa = `sources/drees-professions/adeli-${p}-france.csv`, a = csv(fa);
    const x = r[p] = {
      liberal_adeli: enr(annees(a.find(l => l.exercice === '1-Libéraux ou mixtes')), 'personnes', 'officiel', 'drees_demographie_ps', `${REF_DEMO}, répertoire ADELI, effectifs au 1er janvier, France entière, exercice « Libéraux ou mixtes » (extrait ${fa})`),
      ensemble_adeli: enr(annees(a.find(l => l.exercice === '0-Ensemble')), 'personnes', 'officiel', 'drees_demographie_ps', `${REF_DEMO}, répertoire ADELI, effectifs au 1er janvier, France entière, tous modes d’exercice (extrait ${fa})`),
    };
    const fr = `sources/drees-professions/rpps-${p}-france.csv`;
    if (!fs.existsSync(path.join(RACINE, fr))) continue;
    const rp = csv(fr);
    const tot = rp.find(l => !('exercice' in l) || l.exercice === '0-Ensemble');
    x.ensemble_rpps = enr(annees(tot), 'personnes', 'officiel', 'drees_demographie_ps', `${REF_DEMO}, RPPS, effectifs au 1er janvier, France entière, tous modes d’exercice (extrait ${fr})`);
    const lib = rp.find(l => l.exercice === '1-Libéral'), mix = rp.find(l => l.exercice === '2-Mixte');
    if (lib && mix) {
      const vl = annees(lib), vm = annees(mix);
      const v = Object.fromEntries(Object.keys(vl).filter(k => k in vm).map(k => [k, vl[k] + vm[k]]));
      if (Object.keys(v).length) x.liberal_rpps = enr(v, 'personnes', 'calcule', 'drees_demographie_ps', `${REF_DEMO}, RPPS, effectifs au 1er janvier, France entière, exercices « Libéral » et « Mixte » (extrait ${fr})`, { methode: 'Libéraux ou mixtes (RPPS) : somme des exercices « Libéral » et « Mixte » publiés (2025 non publié, moins de dix professionnels ou non renseigné).' });
    }
  }
  return r;
}

// ---- Valeurs reprises de documents (contrôlées dans leurs extraits par tests/effectifs.test.mjs) ----
// [{ fichier, texte }] : texte que l'extrait doit contenir
export const DOCUMENTS = [];
const doc = (fichier, texte) => { DOCUMENTS.push({ fichier, texte }); return texte; };

const ESANE = 'sources/insee/esane-2023-4932Z-4646Z-extrait.txt';
const esane = (code, ligne, entreprises, etp, libelle) => (doc(ESANE, `L${ligne}|a732;${code};`), doc(ESANE, `;${entreprises}.0;${etp};`), {
  entreprises: { valeur: entreprises, unite: 'entreprises', annee: 2023, statut: 'officiel', source: 'insee_esane_2023', reference: `Insee, Ésane 2023, caractéristiques comptables par sous-classe, ${libelle} (${code}), nombre d’entreprises (extrait ${ESANE}, ligne ${ligne})`, date_controle: DATE_CONTROLE },
  salaries_etp: { valeur: etp, unite: 'ETP', annee: 2023, statut: 'officiel', source: 'insee_esane_2023', reference: `Insee, Ésane 2023, caractéristiques comptables par sous-classe, ${libelle} (${code}), effectifs salariés en équivalent temps plein (extrait ${ESANE}, ligne ${ligne})`, date_controle: DATE_CONTROLE },
});

const G = 'sources/groupes-cliniques/';
function groupes() {
  const ramsay = G + 'ramsay-urd-2024-effectifs-extrait.txt';
  doc(ramsay, '25 389             26 242            25 736'); doc(ramsay, '7 700 en France métropolitaine');
  const elsan = { 2021: ['elsan_dpef_2021', 'elsan-dpef-2021-extrait.txt', 5, '28 000 collaborateurs', '7 500 médecins', '137 établissements de santé'], 2022: ['elsan_dpef_2022', 'elsan-dpef-2022-extrait.txt', 6, '28 000 salariés', '7 500 praticiens', '+ 140 établissements'], 2023: ['elsan_dpef_2023', 'elsan-dpef-2023-extrait.txt', 7, '+ 28 000', '7 500', '210'], 2024: ['elsan_rd_2024', 'elsan-rd-2024-extrait.txt', 6, '28 000', '7 500', '217'], 2025: ['elsan_rd_2025', 'elsan-rd-2025-extrait.txt', 6, 'PRÈS DE 28 000', '7 500', '217'] };
  for (const [, f, , ...t] of Object.values(elsan)) t.forEach(x => doc(G + f, x));
  const elsanEnr = (v, unite, libelle) => Object.entries(elsan).map(([a, [s, f, p]]) => enr({ [a]: v[a] }, unite, 'officiel', s, `Elsan, ${s.includes('rd') ? 'rapport de durabilité' : 'déclaration de performance extra-financière'} ${a}, chiffres clés, p. ${p} du PDF, « ${libelle} » (extrait ${G}${f})`));
  doc(G + 'vivalto-dpef-2023-extrait.txt', '9000 salariés'); doc(G + 'vivalto-dpef-2023-extrait.txt', '53 sites en France');
  doc(G + 'vivalto-dpef-2024-extrait.txt', '9 166 salariés ETP'); doc(G + 'vivalto-dpef-2024-extrait.txt', '53 sites en France');
  doc(G + 'almaviva-dpef-2023-extrait.txt', '4 300 collaborateurs'); doc(G + 'almaviva-dpef-2023-extrait.txt', '2 000 praticiens partenaires'); doc(G + 'almaviva-dpef-2023-extrait.txt', '40 établissements de santé');
  doc(G + 'almaviva-dpef-2024-extrait.txt', '4 039'); doc(G + 'almaviva-dpef-2024-extrait.txt', '1 924');
  return {
    ramsay_sante: {
      titre: 'Ramsay Santé (France)', date: 'juin', libelle_salaries: 'Collaborateurs (salariés)',
      champ: 'Effectifs publiés par le groupe pour la France, au 30 juin (fin de son exercice, rattaché à l’année de sa clôture), en personnes ; praticiens libéraux exerçant dans ses établissements de France métropolitaine, nombre arrondi, à la date du document.',
      salaries: enr({ 2022: 25736, 2023: 26242, 2024: 25389 }, 'personnes', 'officiel', 'ramsay_urd_2024', `Ramsay Santé, document d’enregistrement universel 2024, section 4.2.1, tableau « Répartition géographique des effectifs au 30 juin », ligne France, p. 182 du PDF (extrait ${ramsay})`),
      praticiens: enr({ 2024: 7700 }, 'personnes', 'officiel', 'ramsay_urd_2024', `Ramsay Santé, document d’enregistrement universel 2024, section 1.2.1, « plus de 10 000 praticiens […] dont 7 700 en France métropolitaine », p. 13 du PDF (extrait ${ramsay})`),
    },
    elsan: {
      titre: 'Elsan',
      champ: 'Chiffres clés publiés par le groupe pour l’année, arrondis (« près de », « plus de ») ; établissements : établissements de santé, puis, à partir de 2023, « établissements de santé et centres dédiés à la prise en charge des patients ».',
      salaries: elsanEnr({ 2021: 28000, 2022: 28000, 2023: 28000, 2024: 28000, 2025: 28000 }, 'personnes', 'collaborateurs'),
      praticiens: elsanEnr({ 2021: 7500, 2022: 7500, 2023: 7500, 2024: 7500, 2025: 7500 }, 'personnes', 'médecins'),
      etablissements: elsanEnr({ 2021: 137, 2022: 140, 2023: 210, 2024: 217, 2025: 217 }, 'établissements', 'établissements'),
    },
    vivalto_sante: {
      titre: 'Vivalto Santé (France)',
      champ: 'Chiffres publiés par le groupe pour ses sites français : salariés en personnes (2023, nombre arrondi), puis en équivalent temps plein (2024) ; établissements : sites en France. Les praticiens ne sont publiés que pour le groupe européen.',
      salaries: [enr({ 2024: 9166 }, 'ETP', 'officiel', 'vivalto_dpef_2024', `Vivalto Santé, déclaration de performance extra-financière 2024, p. 6 du PDF, « 9 166 salariés ETP » (extrait ${G}vivalto-dpef-2024-extrait.txt)`), enr({ 2023: 9000 }, 'personnes', 'officiel', 'vivalto_dpef_2023', `Vivalto Santé, déclaration de performance extra-financière 2023, p. 6 du PDF, « 9000 salariés » (extrait ${G}vivalto-dpef-2023-extrait.txt)`)],
      etablissements: [enr({ 2024: 53 }, 'établissements', 'officiel', 'vivalto_dpef_2024', `Vivalto Santé, déclaration de performance extra-financière 2024, p. 6 du PDF, « 53 sites en France » (extrait ${G}vivalto-dpef-2024-extrait.txt)`), enr({ 2023: 53 }, 'établissements', 'officiel', 'vivalto_dpef_2023', `Vivalto Santé, déclaration de performance extra-financière 2023, p. 6 du PDF, « 53 sites en France » (extrait ${G}vivalto-dpef-2023-extrait.txt)`)],
    },
    almaviva_sante: {
      titre: 'Almaviva Santé',
      champ: 'Chiffres publiés par le groupe : en 2023, groupe entier, Canada compris, nombres arrondis ; en 2024, périmètre de la déclaration de performance extra-financière (établissements acquis avant 2024, hors Canada, Guadeloupe, Lyon et Gap).',
      salaries: [enr({ 2024: 4039 }, 'personnes', 'officiel', 'almaviva_dpef_2024', `Almaviva Santé, déclaration de performance extra-financière 2024, p. 10 du PDF, « 4 039 salariés » (extrait ${G}almaviva-dpef-2024-extrait.txt)`), enr({ 2023: 4300 }, 'personnes', 'officiel', 'almaviva_dpef_2023', `Almaviva Santé, déclaration de performance extra-financière 2023, p. 7 du PDF, « 4 300 collaborateurs » (extrait ${G}almaviva-dpef-2023-extrait.txt)`)],
      praticiens: [enr({ 2024: 1924 }, 'personnes', 'officiel', 'almaviva_dpef_2024', `Almaviva Santé, déclaration de performance extra-financière 2024, p. 10 du PDF, « 1 924 praticiens partenaires » (extrait ${G}almaviva-dpef-2024-extrait.txt)`), enr({ 2023: 2000 }, 'personnes', 'officiel', 'almaviva_dpef_2023', `Almaviva Santé, déclaration de performance extra-financière 2023, p. 7 du PDF, « 2 000 praticiens partenaires » (extrait ${G}almaviva-dpef-2023-extrait.txt)`)],
      etablissements: enr({ 2023: 40 }, 'établissements', 'officiel', 'almaviva_dpef_2023', `Almaviva Santé, déclaration de performance extra-financière 2023, p. 7 du PDF, « 40 établissements de santé implantés en région Île de France, en région Sud, en Corse, Canada » (extrait ${G}almaviva-dpef-2023-extrait.txt)`),
    },
  };
}

function structures() {
  const CP24 = 'sources/assurance-maladie-rapports/charges-produits-2024-extrait.txt', CP25 = 'sources/assurance-maladie-rapports/charges-produits-2025-extrait.txt', MT = 'sources/ccomptes/medecin-traitant-2026-extrait.txt';
  const R23 = 'sources/plfss/placss-2023-annexe1-repss-maladie-extrait.txt', R25 = 'sources/plfss/placss-2025-annexe1-repss-maladie-extrait.txt';
  doc(CP24, '1 755 MSP en accord conventionnel interprofessionnel (ACI)'); doc(CP25, 'l’Assurance Maladie a recensé 1 953 MSP adhérentes à l’ACI'); doc(MT, 'l’assurance maladie a financé 2 247 MSP'); doc(MT, '2 800 MSP en 2025');
  doc(CP24, '416 CPTS en ACI'); doc(R23, '546 d’entre elles avaient signé leur ACI'); doc(R25, '738 d’entre elles avaient signé leur ACI');
  const FN = 'sources/fncs/observatoire-cds-2022-2025-extrait.txt';
  // exercice N : tableur publié en N+1 ; ligne 12 de l'onglet « Implantation »
  const cds = { 2022: [319, 167, 633, 1119, 1209, 470, 2798], 2023: [341, 210, 678, 1229, 1266, 450, 2945], 2024: [372, 226, 722, 1320, 1284, 432, 3036], 2025: [395, 258, 744, 1397, 1248, 417, 3062] };
  for (const v of Object.values(cds)) doc(FN, `| ${v.join(' | ')} |`);
  const col = i => Object.fromEntries(Object.entries(cds).map(([a, v]) => [a, v[i]]));
  const refCds = c => `Observatoire des centres de santé (ministère de la santé, plateforme e-CDS de l’ATIH), tableaux nationaux publiés par la FNCS (exercices 2022 à 2025, tableurs de 2023 à 2026), onglet « Implantation », ligne 12, colonne « ${c} » (extrait ${FN})`;
  const cdsEnr = (i, c) => enr(col(i), 'centres', 'officiel', 'fncs_observatoire_cds', refCds(c));
  const CHAMP_CDS = 'Centres de santé ayant validé leur dossier sur la plateforme de l’observatoire des centres de santé au titre de l’exercice, adhérents ou non à l’accord national (ministère de la santé, ATIH ; chiffres relayés par la Fédération nationale des centres de santé).';
  const RC = 'sources/ccomptes/ralfss-2026-ch7-transports-extrait.txt';
  doc(RC, 'pour atteindre 39 112');
  const SE = 'sources/senat/r22-828-penuries-repartiteurs-extrait.txt';
  doc(SE, 'd’environ 235 grossistes-répartiteurs autorisés');
  const IPA_S = 'sources/senat/l24-557-ipa-extrait.txt', IPA_C = 'sources/ccomptes/audit-flash-ipa-2023-extrait.txt';
  doc(IPA_S, 'Nombre total distinct d\'IPA'); doc(IPA_S, '2 365'); doc(IPA_S, '419'); doc(IPA_C, '131 IPA libéraux');
  const U = 'sources/drees-sae/sae-usld-lits-unites-2021-2025.csv', F2 = 'sources/drees-fiches/es-2026-fiche02-xlsx-extrait.csv', ER = 'sources/drees-fiches/er1394-xlsx-extrait.csv';
  const unites = Object.fromEntries(lire(U).trim().split('\n').map(l => l.split(',')).filter(l => l[2] === 'total' && l[3] === 'lignes_LIT_pos').map(l => [l[0], +l[4]]));
  doc(F2, 'USLD (long séjour),31756,31598,31433,31353,31400,31054,30890,30547,30184,29528,29212,28963'); doc(ER, 'SLD,25311,2588,869,28768');
  return {
    _msp: [
      enr({ 2024: 2247, 2025: 2800 }, 'structures', 'officiel', 'ccomptes_2026_medecin_traitant', `Cour des comptes, Le dispositif du médecin traitant, septembre 2026 : « En 2024, l’assurance maladie a financé 2 247 MSP au titre de l’accord cadre » (p. 91) ; « 2 800 MSP en 2025 conventionnées avec l’assurance maladie » (p. 53) (extrait ${MT})`),
      enr({ 2023: 1953 }, 'structures', 'officiel', 'cnam_charges_produits_2025', `Assurance Maladie, Charges et produits pour 2025, p. 214 du PDF : « Au titre de l’année 2023, l’Assurance Maladie a recensé 1 953 MSP adhérentes à l’ACI » (extrait ${CP25})`),
      enr({ 2022: 1755 }, 'structures', 'officiel', 'cnam_charges_produits_2024', `Assurance Maladie, Charges et produits pour 2024, p. 183 du PDF : « 1 755 MSP en accord conventionnel interprofessionnel (ACI) » au 31 décembre 2022 (extrait ${CP24})`),
    ],
    _cpts: [
      enr({ 2025: 738 }, 'structures', 'officiel', 'placss_2025_repss_maladie', `PLACSS 2025, annexe 1 (REPSS Maladie), tableau 1 « CPTS en fonctionnement (Contrat ACI signé) », décembre 2025 (extrait ${R25})`),
      enr({ 2023: 546 }, 'structures', 'officiel', 'placss_2023_repss_maladie', `PLACSS 2023, annexe 1 (REPSS Maladie), p. 159 du PDF, tableau 1 « CPTS en fonctionnement (Contrat ACI signé) », janvier 2024, rattaché à la fin de 2023 (extrait ${R23})`),
      enr({ 2022: 416 }, 'structures', 'officiel', 'cnam_charges_produits_2024', `Assurance Maladie, Charges et produits pour 2024, p. 183 du PDF : « 416 CPTS en ACI » au 31 décembre 2022 (extrait ${CP24})`),
    ],
    cds: { champ: CHAMP_CDS, medicaux: cdsEnr(0, 'centres médicaux'), polyvalents_sans: cdsEnr(1, 'Centres de santé polyvalents sans auxiliaires médicaux'), polyvalents_avec: cdsEnr(2, 'Centres de santé polyvalents avec auxiliaires médicaux'), activite_medicale: cdsEnr(3, 'Total centres à activité médicale'), dentaires: cdsEnr(4, 'Centres de santé dentaires'), infirmiers: cdsEnr(5, 'Centres de santé infirmiers'), total: cdsEnr(6, 'Grand Total') },
    taxis: enr({ 2024: 39112 }, 'véhicules', 'officiel', 'ccomptes_2026_ralfss_transports', `Cour des comptes, La sécurité sociale 2026 (RALFSS), chapitre VII, p. 16 du PDF : « le nombre de taxis conventionnés a crû de 11 % entre 2015 et 2024, pour atteindre 39 112 » (véhicules ; encadré des chiffres clés, p. 4 : parc d’après le fichier national des professions de santé) (extrait ${RC})`),
    grossistes: enr({ 2023: 235 }, 'établissements', 'estime', 'senat_2023_penuries', `Sénat, rapport n° 828 (2022-2023) de la commission d’enquête sur la pénurie de médicaments, tome I, p. 192 du PDF : l’ANSM « estime […] à un total d’environ 235 grossistes-répartiteurs autorisés » (réponse écrite de l’ANSM, short-liners compris) (extrait ${SE})`, { methode: 'Ordre de grandeur donné par l’ANSM (« environ ») : autorisations de grossiste-répartiteur, qui portent sur des établissements.' }),
    ipa_toutes: enr({ 2024: 2365 }, 'personnes', 'officiel', 'senat_2025_ipa', `Sénat, rapport n° 557 (2024-2025) sur la proposition de loi relative à la profession d’infirmier, p. 55 du PDF, tableau d’après l’Ordre national des infirmiers : « Nombre total distinct d’IPA » 2 365, date des données non précisée, rattachée à la fin de 2024 (extrait ${IPA_S})`),
    ipa_liberales: [
      enr({ 2024: 419 }, 'personnes', 'officiel', 'senat_2025_ipa', `Sénat, rapport n° 557 (2024-2025), p. 55 du PDF, d’après l’Ordre national des infirmiers : « Dont libéraux et mixtes » 419 (extrait ${IPA_S})`),
      enr({ 2022: 131 }, 'personnes', 'officiel', 'ccomptes_2023_ipa', `Cour des comptes, audit flash « Les infirmiers en pratique avancée », juillet 2023, p. 16 du PDF : « Fin août 2022, seuls 131 IPA libéraux exerçaient » (extrait ${IPA_C})`),
    ],
    usld_lits: [
      enr({ 2021: 30184, 2022: 29528, 2023: 29212, 2024: 28963 }, 'lits', 'officiel', 'drees_es2026_f02', `DREES, Les établissements de santé, édition 2026, fiche 02, tableur, onglet « ES2026_F02_graphique1 », ligne « USLD (long séjour) », lits installés au 31 décembre (extrait ${F2})`),
      enr({ 2025: 28768 }, 'lits', 'officiel', 'drees_er1394', `DREES, Études et résultats n° 1394 (octobre 2026), tableur, onglet « Tableau complémentaire B », ligne « SLD », lits au 31 décembre 2025, provisoire (extrait ${ER})`),
    ],
    usld_unites: enr(unites, 'établissements', 'calcule', 'drees_sae_bases', `DREES, SAE, bases statistiques 2021 à 2025, tables USLD (redressées) et ID : entités répondant au bordereau USLD avec au moins un lit (extrait ${U}, indicateur « lignes_LIT_pos »)`, { methode: 'Nombre d’entités qui répondent au bordereau des unités de soins de longue durée de la SAE avec au moins un lit installé ; une entité peut répondre pour plusieurs établissements géographiques. Aucun décompte n’est publié.' }),
  };
}

// ---- Encarts « Champ différent du bloc » (textes à valider par l'auteur) ----
const ENCARTS = {
  hopitaux_publics: { defaut: 'les effectifs comprennent les unités de soins de longue durée, dont les soins sont comptés hors de la CSBM, et les hôpitaux des armées, que le site ne distingue pas et dont il répartit la part entre CHU, centres hospitaliers et établissements non lucratifs.', dcsi: 'les effectifs comprennent les unités de soins de longue durée, dont les soins sont comptés dans le bloc « Soins de longue durée », et les hôpitaux des armées, que le site ne distingue pas et dont il répartit la part entre CHU, centres hospitaliers et établissements non lucratifs.', professions: 'les effectifs comprennent le personnel des unités de soins de longue durée et des hôpitaux des armées, dont les salaires ne sont pas dans le bloc.' },
  hopitaux_publics_ondam: { defaut: 'le montant est la part de la Sécurité sociale des soins hospitaliers publics et non lucratifs de la consommation de soins ; les effectifs comprennent les unités de soins de longue durée, hors de cette assiette, et les non lucratifs financés comme les cliniques, comptés dans « Établissements privés ».' },
  hopitaux_sld: { defaut: 'les effectifs comprennent le personnel des unités de soins de longue durée, dont les soins sont comptés hors de la CSBM.', dcsi: 'les effectifs comprennent le personnel des unités de soins de longue durée, dont les soins sont comptés dans le bloc « Soins de longue durée ».', professions: 'les effectifs comprennent le personnel des unités de soins de longue durée, dont les salaires ne sont pas dans le bloc.' },
  non_lucratifs: { defaut: 'le montant ne couvre que les établissements non lucratifs financés comme le secteur public ; les effectifs comprennent aussi ceux financés comme les cliniques (dialyse, soins médicaux et de réadaptation…), dont les soins sont comptés avec les cliniques.' },
  cliniques: { defaut: 'le montant comprend les établissements non lucratifs financés comme les cliniques et les honoraires des praticiens libéraux ; les effectifs ne comptent que les établissements à but lucratif.', ondam: 'le montant comprend les établissements non lucratifs financés comme les cliniques ; les effectifs ne comptent que les établissements à but lucratif.', professions: 'le montant comprend les rémunérations versées par les établissements non lucratifs financés comme les cliniques ; les effectifs ne comptent que les établissements à but lucratif.' },
  medecins_cliniques: { defaut: 'le montant ne comprend pas les honoraires perçus en clinique, comptés dans les soins hospitaliers privés, alors que le RPPS compte tous les libéraux, y compris ceux qui exercent en clinique.', ondam: null, professions: 'le montant ne comprend pas les honoraires perçus en clinique, rattachés au bloc des cliniques, alors que le RPPS compte tous les libéraux ; il comprend les salaires du personnel des cabinets, qui ne sont pas comptés.' },
  specialite_tous_modes: { defaut: 'le montant ne couvre que l’activité libérale de la spécialité ; l’effectif compte tous ses médecins, libéraux et salariés, le RPPS ne publiant pas le mode d’exercice par spécialité détaillée.', professions: 'l’effectif compte tous les médecins de la spécialité, libéraux et salariés, le RPPS ne publiant pas le mode d’exercice par spécialité détaillée.' },
  imagerie: { defaut: 'le montant couvre les actes et forfaits techniques d’imagerie libérale de toutes les spécialités ; l’effectif compte les radiologues et les médecins nucléaires, libéraux et salariés, le RPPS ne publiant pas le mode d’exercice par spécialité détaillée.' },
  ipa: { defaut: 'le bloc ne couvre que les IPA libérales ; l’Ordre publie aussi l’ensemble des IPA inscrites, et la date de ses chiffres n’est pas précisée.' },
  autres_auxiliaires: { defaut: 'le poste réunit des professions que les comptes de la santé détaillent dans leur fiche des auxiliaires médicaux (psychologues, ergothérapeutes, psychomotriciens, diététiciens) ; le répertoire compte tous leurs libéraux, y compris pour une activité non remboursable.' },
  audioprothesistes: { defaut: 'le montant couvre la vente d’audioprothèses par tous les distributeurs ; l’effectif compte les audioprothésistes inscrits au répertoire, libéraux ou salariés.' },
  taxis_esane: { defaut: 'Ésane compte toutes les entreprises de taxi, conventionnées ou non, et toute leur activité.' },
  grossistes: { defaut: 'l’ANSM donne un ordre de grandeur des autorisations de grossiste-répartiteur, qui portent sur des établissements, petits répartiteurs spécialisés compris.' },
  grossistes_esane: { defaut: 'Ésane compte tout le commerce de gros de produits pharmaceutiques, dépositaires et autres grossistes compris, et non les seuls répartiteurs.' },
  centres_sante: { defaut: 'nombre de centres et non de professionnels : les salariés des centres de santé ne sont pas publiés.' },
  usld: { defaut: 'le bloc couvre aussi les soins aux personnes âgées et handicapées des établissements et services médico-sociaux ; les chiffres ne comptent que les unités de soins de longue durée des établissements de santé.' },
  groupes_cliniques: { defaut: 'chiffres publiés par le groupe, pour toutes ses activités ; le montant du bloc est une part estimée des soins hospitaliers privés, honoraires des praticiens libéraux compris.', professions: 'chiffres publiés par le groupe, pour toutes ses activités ; le montant du bloc est une part estimée des rémunérations versées par les cliniques.' },
  rpps_autres_salaries: { defaut: 'le RPPS compte aussi les salariés hors des établissements de santé et des cabinets (centres de santé, établissements médico-sociaux, industrie, enseignement…), dont les salaires ne sont pas dans le bloc.' },
  infirmiers_salaries: { defaut: 'les infirmiers salariés sont ceux de tous les employeurs, établissements médico-sociaux et centres de santé compris, alors que le bloc ne compte que les salaires versés par les établissements de santé.' },
  personnel_medical: { defaut: 'le personnel médical salarié de la SAE comprend aussi les pharmaciens et les chirurgiens-dentistes salariés, comptés dans d’autres blocs.' },
  autres_ps: { defaut: 'les salariés des officines et des laboratoires (préparateurs, techniciens) ne sont pas comptés ; les libéraux sont ceux des professions dont l’effectif est publié une à une.' },
  distribution: { defaut: 'Ésane compte toute l’activité des sous-classes, ventes non remboursables et commerce de gros hors répartition compris.' },
  administratifs: { defaut: 'les secrétaires et assistants des cabinets libéraux, compris dans le bloc, ne sont pas comptés.' },
};

export function construire() {
  const S = structures();
  const ligne = (libelle, x, total = false) => ({ libelle, ...x, total });
  return {
    description: 'Onglet « Effectifs » des fiches, extension de la version 0.78.0 (outils/importer-effectifs.mjs) : effectifs par mode d’exercice et spécialité détaillée (RPPS, ADELI), Ésane, groupes de cliniques, nombre de structures, et textes des encarts « Champ différent du bloc » par périmètre. Les repères de la version 0.76.1 sont dans data/professions.json.',
    a_valider: true,
    rpps_exercices: rppsExercices(),
    specialites: specialites(),
    auxiliaires: auxiliaires(),
    esane: { taxis: esane('4932Z', 1051, 77279, 21207.1, 'transports de voyageurs par taxis'), grossistes: esane('4646Z', 893, 2998, 67929.2, 'commerce de gros de produits pharmaceutiques') },
    groupes: groupes(),
    structures: {
      msp: { champ: 'Maisons de santé pluriprofessionnelles sous accord conventionnel interprofessionnel (ACI), d’après l’Assurance Maladie : signataires au 31 décembre (2022, 2023), financées au titre de l’année (2024), conventionnées (2025, nombre arrondi cité par la Cour des comptes).', lignes: [{ libelle: 'Maisons de santé sous ACI', suite: S._msp }] },
      cpts: { champ: 'Communautés professionnelles territoriales de santé signataires de l’accord conventionnel interprofessionnel (ACI) : Assurance Maladie (fin de 2022), puis ministère de la santé (CPTS en fonctionnement, contrat ACI signé, en janvier 2024 et en décembre 2025).', lignes: [{ libelle: 'CPTS sous ACI', suite: S._cpts }] },
      cds_medicaux: { champ: S.cds.champ, lignes: [ligne('Centres médicaux', S.cds.medicaux), ligne('Centres polyvalents sans auxiliaires médicaux', S.cds.polyvalents_sans), ligne('Centres polyvalents avec auxiliaires médicaux', S.cds.polyvalents_avec), ligne('Centres à activité médicale', S.cds.activite_medicale, true)] },
      cds_dentaires: { champ: S.cds.champ, lignes: [ligne('Centres de santé dentaires', S.cds.dentaires)] },
      cds_infirmiers: { champ: S.cds.champ, lignes: [ligne('Centres de santé infirmiers', S.cds.infirmiers)] },
      centres_sante: { champ: S.cds.champ, lignes: [ligne('Centres à activité médicale', S.cds.activite_medicale), ligne('Centres dentaires', S.cds.dentaires), ligne('Centres infirmiers', S.cds.infirmiers), ligne('Ensemble des centres de santé', S.cds.total, true)] },
      taxis_conventionnes: { champ: 'Taxis conventionnés par l’Assurance Maladie, en véhicules (Cour des comptes, d’après le fichier national des professions de santé).', exercice: 'mixte', lignes: [ligne('Taxis conventionnés', S.taxis)] },
      grossistes: { champ: 'Grossistes-répartiteurs autorisés par l’ANSM, ordre de grandeur donné par l’agence à la commission d’enquête du Sénat en 2023.', lignes: [ligne('Grossistes-répartiteurs autorisés', S.grossistes)] },
      ipa: { champ: 'Infirmiers en pratique avancée : libéraux en exercice (Cour des comptes, fin août 2022), puis libéraux et mixtes inscrits au tableau de l’Ordre national des infirmiers, et ensemble des IPA inscrites (chiffres de l’Ordre cités par le Sénat en avril 2025).', exercice: 'liberal', lignes: [{ libelle: 'IPA libérales ou mixtes', suite: S.ipa_liberales }, ligne('Ensemble des IPA inscrites', S.ipa_toutes)] },
      usld: { champ: 'Unités de soins de longue durée des établissements de santé (SAE, DREES), France entière, service de santé des armées compris : lits installés au 31 décembre (publiés) ; unités : entités répondant au bordereau avec au moins un lit (calcul du site).', lignes: [{ libelle: 'Lits', suite: S.usld_lits }, ligne('Unités (entités répondantes)', S.usld_unites)] },
    },
    encarts: Object.fromEntries(Object.entries(ENCARTS).map(([k, textes]) => [k, { textes, a_valider: true }])),
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const d = construire();
  for (const { fichier, texte } of DOCUMENTS) if (!lire(fichier).includes(texte)) throw new Error(`${fichier} : « ${texte} » introuvable`);
  const texte = versTexte(d);
  if (process.argv.includes('--ecrire')) { fs.writeFileSync(path.join(RACINE, SORTIE), texte); console.log(SORTIE, 'écrit'); }
  else console.log(SORTIE, fs.existsSync(path.join(RACINE, SORTIE)) && lire(SORTIE) === texte ? 'à jour' : 'à réécrire (--ecrire)', `; ${DOCUMENTS.length} valeurs contrôlées dans leurs extraits`);
}
