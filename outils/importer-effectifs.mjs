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

// Champ des répertoires (version 0.81) : DREES, note « Lisez-moi » de la démographie des professionnels de
// santé (sources/drees-professions/drees-lisez-moi-demographie-ps-extrait.txt, p. 1, 3, 5 et 6). Textes à
// valider, ajoutés par src/effectifs.js au champ des blocs ADELI et RPPS ; « rupture » : texte de la
// rupture de série des professions passées de l'ADELI au RPPS. Version 0.82 (p. 3-4) : la DREES compte
// « en exercice » les professions paramédicales sans ordre professionnel, « actifs occupés » (en
// activité) les professions à ordre, pédicures-podologues et kinésithérapeutes compris ; la rupture
// vaut pour toute bascule, le passage à « en exercice » pour les seules professions sans ordre.
const CHAMPS_REPERTOIRES = {
  adeli: 'Pour l’ADELI, la DREES ne retient que les professionnels de moins de 62 ans, pour limiter l’effet des cessations d’activité non déclarées.',
  rpps_sans_ordre: 'Pour les professions paramédicales sans ordre professionnel, passées de l’ADELI au RPPS en octobre 2024, le RPPS compte les professionnels en exercice, et non plus en activité : l’effectif est plus élevé. Les professions à ordre (pédicures-podologues, masseurs-kinésithérapeutes…) restent comptées en activité.',
  rpps_ordres: 'Remplaçants compris ; hors bénévoles, étudiants, internes et docteurs juniors, et praticiens du seul service de santé des armées.',
  rupture: 'Rupture de série : à cette date, le RPPS remplace le répertoire ADELI pour cette profession ; l’écart avec l’année précédente n’est pas une évolution.',
  rupture_sans_ordre: 'Rupture de série : à cette date, le RPPS remplace le répertoire ADELI pour cette profession, sans ordre professionnel, et compte les professionnels en exercice, et non plus en activité ; l’écart avec l’année précédente n’est pas une évolution.',
};
// Rupture de série : première année du RPPS, après le répertoire ADELI (signalée dans l'onglet quand elle est retenue).
const rupture = (v, sansOrdre) => ({ annee: Math.min(...Object.keys(v).map(Number)), texte: sansOrdre ? CHAMPS_REPERTOIRES.rupture_sans_ordre : CHAMPS_REPERTOIRES.rupture });
// Auxiliaires du site : professions paramédicales sans ordre professionnel (note de la DREES, p. 3-4).
const SANS_ORDRE = true;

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
    x.ensemble_rpps = enr(annees(tot), 'personnes', 'officiel', 'drees_demographie_ps', `${REF_DEMO}, RPPS, effectifs au 1er janvier, France entière, tous modes d’exercice (extrait ${fr})`, { rupture: rupture(annees(tot), SANS_ORDRE) });
    const lib = rp.find(l => l.exercice === '1-Libéral'), mix = rp.find(l => l.exercice === '2-Mixte');
    if (lib && mix) {
      const vl = annees(lib), vm = annees(mix);
      const v = Object.fromEntries(Object.keys(vl).filter(k => k in vm).map(k => [k, vl[k] + vm[k]]));
      if (Object.keys(v).length) x.liberal_rpps = enr(v, 'personnes', 'calcule', 'drees_demographie_ps', `${REF_DEMO}, RPPS, effectifs au 1er janvier, France entière, exercices « Libéral » et « Mixte » (extrait ${fr})`, { methode: 'Libéraux ou mixtes (RPPS) : somme des exercices « Libéral » et « Mixte » publiés (2025 non publié, moins de dix professionnels ou non renseigné).', rupture: rupture(v, SANS_ORDRE) });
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
      titre: 'Almaviva Santé', encart: 'groupe_almaviva', declaration: 'groupe_almaviva',
      champ: 'Chiffres publiés par le groupe : en 2023, groupe entier, Canada compris, nombres arrondis ; en 2024, périmètre de sa déclaration de performance extra-financière, plus restreint que le groupe.',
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
  doc('sources/insee/naf-47-74Z-extrait.txt', 'la vente au détail de prothèses auditives');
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


// ---- Établissements privés par mode de fixation des tarifs (SAE ; option C, docs/etude-statut-juridique.md) ----
const MFT = 'sources/drees-sae/sae-personnel-etp-mft-2021-2025.csv';
const BLOCS_MFT = {
  tp_non_lucratif: 'privé non lucratif aux tarifs publics (non lucratifs ex-DG)', tp_clcc: 'centres de lutte contre le cancer aux tarifs publics', tp_hors_clcc: 'privé non lucratif aux tarifs publics hors CLCC',
  tp_espic: 'ESPIC aux tarifs publics', tp_non_espic: 'non lucratifs non ESPIC aux tarifs publics',
  tpr: 'privé aux tarifs privés (lucratifs, non lucratifs ex-OQN et autres)', tpr_lucratif: 'établissements à but lucratif', tpr_non_lucratif_ex_oqn: 'non lucratifs ex-OQN',
  tpr_non_lucratif_ex_oqn_espic: 'ESPIC ex-OQN', tpr_non_lucratif_ex_oqn_non_espic: 'non lucratifs non ESPIC ex-OQN', tpr_non_lucratif_autres: 'non lucratifs à tarif d’autorité, « autres » ou indéterminés', tpr_lucratif_ex_dg: 'lucratifs ex-DG',
};
const CATS_MFT = ['personnel_medical', 'internes', 'sages_femmes', 'infirmiers', 'aides_soignants', 'autres_soignants', 'administratifs_techniques', 'ensemble', 'liberaux_effectif', 'etablissements'];
function etablissementsMft() {
  const lignes = lire(MFT).trim().split('\n').slice(1).map(l => l.split(';'));
  return Object.fromEntries(Object.entries(BLOCS_MFT).map(([b, libelle]) => [b, Object.fromEntries(CATS_MFT.map(c => {
    const v = Object.fromEntries(lignes.filter(l => l[1] === b && l[2] === c).map(l => [l[0], +l[3]]));
    if (Object.keys(v).length !== 5) throw new Error(`SAE par MFT : ${b} ${c} incomplet`);
    const unite = c === 'liberaux_effectif' ? 'personnes' : c === 'etablissements' ? 'établissements' : 'ETP';
    const quoi = c === 'liberaux_effectif' ? 'praticiens libéraux, effectif au 31 décembre (table Q20, EFFLIB)' : c === 'etablissements' ? 'établissements répondants (table ID)' : `ETP moyens annuels rémunérés des salariés, ${c.replace(/_/g, ' ')}`;
    return [c, enr(v, unite, 'officiel', 'drees_sae_bases', `DREES, SAE, bases statistiques 2021 à 2025, ${libelle}, classés par mode de fixation des tarifs (table ID, variable MFT), ${quoi} (extrait ${MFT})`)];
  }))]));
}

// ---- Soins des établissements privés à but non lucratif ex-OQN (DREES, fiche 09, tableau 1) ----
const F09T1 = 'sources/drees-fiches/cns-2026-fiche09-tableau1-extrait.txt';
function nonLucratifsExOqn() {
  doc(F09T1, '2 322     2 497       2 636      2 741       2 754');
  doc(F09T1, 'Sont retenus ici uniquement les EBNL sur la grille tarifaire du privé (ex-OQN).');
  return enr({ 2021: 2322, 2022: 2497, 2023: 2636, 2024: 2741, 2025: 2754 }, 'M€', 'officiel', 'drees_cns_2026_ouvrage', `DREES, Les dépenses de santé en 2025, édition 2026, fiche 09, tableau 1 « Consommation de soins hospitaliers privés », ligne « Établissements privés à but non lucratif » (note 1 : établissements sur la grille tarifaire du privé, ex-OQN), p. 1 du PDF de la fiche, p. 73 de l’ouvrage (extrait ${F09T1})`);
}

// ---- Infirmières salariées des hôpitaux (base Tous salariés, DREES) ----
function infirmieresHopital() {
  const f = 'sources/drees-professions/demographie-infirmieres-salariees-2021-2023.csv';
  const [tete, ...lignes] = lire(f).trim().split('\n').map(l => l.split(';'));
  const i = Object.fromEntries(tete.map((c, k) => [c, k]));
  const ligne = sec => lignes.find(l => l[i['Région']].startsWith('00-') && l[i['Département']].startsWith('00-') && l[i["Secteur d'activité"]] === sec && l[i['Spécialité']] === '0-Ensemble' && l[i['Sexe']] === '0-Ensemble' && l[i["Tranche d'âge"]] === '00-Ensemble');
  const v = l => Object.fromEntries(tete.map((c, k) => [c, l[k]]).filter(([c]) => c.startsWith('effectif_')).map(([c, x]) => [c.slice(9), +x]));
  const r = sec => enr(v(ligne(sec)), 'personnes', 'officiel', 'drees_demographie_ps', `${REF_DEMO} : infirmières salariées (Base Tous salariés), France hors Mayotte, secteur « ${sec.slice(2)} » (extrait ${f})`);
  return { public: r('1-Hôpital public'), prive: r('2-Hôpital privé') };
}

// ---- Rémunérations des praticiens en clinique (DREES, comptes de la santé, édition 2026, fiche 09, tableau 2) ----
const F09 = 'sources/drees-fiches/cns-2026-fiche09-extrait.txt';
const CLINIQUE = { generalistes: ['Médecins généralistes', 408, 454, 'Médecins généralistes            408       454'], medecine: ['Spécialités de médecine', 2648, 2774, 'Spécialités de médecine         2 648     2 774'], chirurgie: ['Spécialités de chirurgie', 2052, 2178, 'Spécialités de chirurgie        2 052     2 178'], medico_chirurgicales: ['Spécialités médico-chirurgicales', 812, 834, '812       834'], plateaux: ['Spécialités de plateaux techniques', 287, 298, '287       298'], kines: ['Kinésithérapeutes', 160, 164, 'Kinésithérapeutes                160       164'], autres: ['Autres professionnels', 57, 54, 'Autres professionnels1            57        54'] };
function clinique() {
  const categories = {};
  for (const [k, [libelle, a, b, texte]] of Object.entries(CLINIQUE)) {
    doc(F09, texte);
    categories[k] = { libelle, ...enr({ 2024: a, 2025: b }, 'M€', 'officiel', 'drees_cns_2026_ouvrage', `DREES, Les dépenses de santé en 2025, édition 2026, fiche 09, tableau 2 « Rémunérations des praticiens en clinique par catégorie », ligne « ${libelle} », p. 3 du PDF (extrait ${F09})`) };
  }
  // catégories de la fiche 09 qui correspondent à chaque bloc (à valider : rattachement des spécialités)
  const correspondances = { agg_med: ['generalistes', 'medecine', 'chirurgie', 'medico_chirurgicales', 'plateaux'], mg: ['generalistes'], ms: ['medecine', 'chirurgie', 'medico_chirurgicales', 'plateaux'],
    spec_cardiologie: ['medecine'], spec_dermatologie: ['medecine'], spec_pediatrie: ['medecine'], spec_psychiatrie: ['medecine'], spec_ophtalmologie: ['medico_chirurgicales'], spec_orl: ['medico_chirurgicales'], spec_gynecologie: ['medico_chirurgicales'],
    spec_orthopedie: ['chirurgie'], spec_radiotherapie: ['plateaux'], imagerie: ['plateaux'], mk: ['kines'], sage_femmes: ['autres'], dentistes: ['autres'], orthophonistes: ['autres'], podologues: ['autres'] };
  return { categories, correspondances };
}

// ---- Champs (règle de l'audit, docs/audit-champs-fiches.md, § 3.4) ----
// Cinq dimensions : population, activite, etablissements (liste ou null), territoire, temps.
// « temps » : « annee » = convention de l'onglet (situation en fin d'année de la vue, ou année),
// alignée sur l'année du montant ; tout autre valeur diffère.
const c = (population, activite, etablissements = null, territoire = 'france_entiere', temps = 'annee') => ({ population, activite, etablissements, territoire, temps });
const PUB = ['public', 'armees'], DG = ['non_lucratif_ex_dg'], OQN = ['non_lucratif_ex_oqn'], TPR = ['lucratif', 'non_lucratif_tarifs_prives'];
export const CHAMPS = {
  // montants des blocs
  m_hop_public: c('etablissements', 'csbm', PUB), m_hop_chu: c('etablissements', 'csbm', PUB), m_hop_public_espic: c('etablissements', 'csbm', [...PUB, ...DG]),
  m_entite: c('etablissements', 'toutes_activites', ['public']),
  m_espic: c('etablissements', 'csbm', [...DG, 'armees']), m_clcc: c('etablissements', 'csbm', ['clcc']),
  m_cliniques: c('etablissements_et_praticiens', 'csbm', TPR), m_cliniques_ondam: c('etablissements', 'csbm', TPR),
  m_groupe: c('groupe', 'csbm', null, 'france'), m_groupe_canada: c('groupe', 'csbm', null, 'groupe_canada_compris'),
  m_med_cabinet: c('liberaux_cabinet', 'csbm'), m_med_tous_lieux: c('liberaux_tous_lieux', 'csbm'), m_med_cabinet_salaries: c('liberaux_cabinet_et_salaries_des_cabinets', 'csbm'), m_med_cabinet_centres: c('liberaux_cabinet_et_centres', 'csbm'),
  m_imagerie: c('actes_imagerie_toutes_specialites', 'csbm'),
  m_paramed_cabinet: c('liberaux_cabinet', 'csbm'), m_ide: c('infirmiers_liberaux', 'csbm'), m_auxiliaires: c('liberaux_cabinet_et_centres', 'csbm'), m_audio: c('audioprothesistes', 'csbm'),
  m_ipa: c('ipa_liberales', 'csbm', null, 'france_entiere', 'annee_traitement'),
  m_officines: c('officines', 'medicaments'), m_laboratoires: c('laboratoires', 'csbm'), m_transport_sanitaire: c('transporteurs_sanitaires', 'csbm'), m_taxis: c('taxis_conventionnes', 'csbm'),
  m_opticiens: c('opticiens', 'csbm'), m_distrib_dm: c('distributeurs_dm', 'csbm'), m_grossistes: c('grossistes_repartiteurs', 'csbm'),
  m_msp: c('msp_aci', 'aci'), m_cpts: c('cpts_aci', 'aci'), m_centres_sante: c('centres_sante', 'csbm'), m_sld: c('sld_sanitaire_et_medico_social', 'dcsi'),
  // métiers de la vue « Professions » : rémunérations au titre de la CSBM (revenus libéraux, salaires des établissements de santé)
  m_metier_liberal: c('liberaux_remuneres', 'csbm'), m_metier_salarie: c('salaries_etablissements_sante', 'csbm', [...PUB, ...DG, ...TPR]),
  m_metier: c('liberaux_et_salaries_etablissements_sante', 'csbm', [...PUB, ...DG, ...TPR]),
  // éléments des onglets
  sae_public: c('etablissements', 'csbm_et_usld', PUB), sae_chu: c('etablissements', 'toutes_activites', ['public']), sae_public_espic: c('etablissements', 'csbm_et_usld', [...PUB, ...DG, ...OQN]),
  sae_espic: c('etablissements', 'csbm_et_usld', [...DG, ...OQN]), sae_clcc: c('etablissements', 'csbm', ['clcc']), sae_lucratif: c('etablissements', 'csbm', ['lucratif']),
  // établissements privés par mode de fixation des tarifs (option C)
  sae_tp_non_lucratif: c('etablissements', 'csbm_et_usld', DG), sae_tp_clcc: c('etablissements', 'csbm', ['clcc']), sae_tpr: c('etablissements', 'csbm', TPR), sae_public_tp: c('etablissements', 'csbm_et_usld', [...PUB, ...DG]),
  sae_metier: c('salaries_etablissements_sante', 'csbm_et_usld', [...PUB, ...DG, ...TPR]),
  rpps_med_liberaux: c('liberaux_tous_lieux', 'csbm'), rpps_liberaux_hors_csbm: c('liberaux_tous_lieux', 'csbm_et_hors_csbm'), rpps_liberaux_clinique: c('liberaux_tous_lieux', 'csbm'),
  rpps_spec_tous_modes: c('medecins_tous_modes', 'csbm'), rpps_imagerie: c('radiologues_et_nucleaires_tous_modes', 'csbm'),
  snds_ide: c('infirmiers_liberaux', 'csbm_et_hors_csbm'), adeli_liberaux: c('liberaux_tous_lieux', 'csbm'), rpps_audio: c('audioprothesistes', 'csbm'),
  ordre_ipa: c('ipa_inscrites', 'csbm', null, 'france_entiere', 'date_non_precisee'),
  rpps_officines: c('officines', 'toutes_activites'), esane_officines: c('officines', 'toutes_activites'), rpps_labo: c('pharmaciens_de_laboratoire', 'toutes_activites'), esane_labos: c('laboratoires', 'toutes_activites'),
  esane_ambulances: c('transporteurs_sanitaires', 'toutes_activites'), cdc_taxis: c('taxis_conventionnes', 'csbm'), esane_taxis: c('taxis', 'toutes_activites'),
  esane_optique: c('opticiens', 'toutes_activites'), esane_articles_medicaux: c('commerce_articles_medicaux', 'toutes_activites'),
  ansm_grossistes: c('grossistes_repartiteurs', 'csbm'), esane_grossistes: c('commerce_gros_pharmaceutique', 'toutes_activites'),
  structures_msp: c('msp_aci', 'aci'), structures_cpts: c('cpts_aci', 'aci'), structures_cds: c('centres_sante', 'csbm'), structures_usld: c('usld', 'csbm_et_usld'),
  groupe: c('groupe', 'toutes_activites', null, 'france'), groupe_almaviva: c('groupe', 'toutes_activites', null, 'variable_selon_annee'),
  // vue « Professions », métiers
  rpps_metier_liberal: c('liberaux_tous_lieux', 'csbm_et_hors_csbm'), rpps_metier_hospitalier: c('salaries_hospitaliers_exclusifs', 'csbm_et_hors_csbm', [...PUB, ...DG, ...TPR]),
  snds_metier: c('infirmiers_liberaux', 'csbm_et_hors_csbm'), bts_hopital: c('salaries_etablissements_sante', 'csbm_et_usld', [...PUB, ...DG, ...TPR], 'france_hors_mayotte'),
  esane_metier: c('entreprises_et_salaries_sous_classe', 'toutes_activites'), adeli_metier: c('liberaux_tous_lieux', 'csbm_et_hors_csbm'),
  rpps_tous_modes_publie: c('tous_modes_dont_autres_salaries', 'csbm_et_hors_csbm'),
  clinique_categorie: c('praticiens_de_la_categorie_en_clinique', 'csbm', TPR),
  rpps_metier_tous: c('liberaux_et_salaries_hospitaliers_exclusifs', 'csbm_et_hors_csbm', [...PUB, ...DG, ...TPR]),
  m_esane_metier: c('entreprises_et_salaries_sous_classe', 'csbm'), m_administratifs: c('salaries_etablissements_et_cabinets', 'csbm', [...PUB, ...DG, ...TPR]),
  m_sous_hosp: c('salaries', 'csbm', [...PUB, ...DG]), m_sous_clin: c('salaries', 'csbm', TPR), m_sous_tous: c('salaries', 'csbm', [...PUB, ...DG, ...TPR]),
  m_sous_hosp_medecins: c('medecins_salaries', 'csbm', [...PUB, ...DG]), m_sous_clin_medecins: c('medecins_salaries', 'csbm', TPR),
  sae_sous_hosp: c('salaries', 'csbm_et_usld', [...PUB, ...DG]), sae_sous_clin: c('salaries', 'csbm', TPR), sae_sous_tous: c('salaries', 'csbm_et_usld', [...PUB, ...DG, ...TPR]),
  sae_sous_hosp_pm: c('personnel_medical_salarie', 'csbm_et_usld', [...PUB, ...DG]), sae_sous_clin_pm: c('personnel_medical_salarie', 'csbm', TPR),
  ameli_honoraires: c('liberaux_tous_lieux', 'csbm'),
  m_officines_titulaires: c('pharmaciens_titulaires', 'csbm'), m_officines_salaries: c('pharmaciens_salaries_officines', 'csbm'), m_labo_liberaux: c('biologistes_liberaux', 'csbm'), m_labo_salaries: c('biologistes_salaries', 'csbm'),
};
const MED = Object.fromEntries(['agg_med', 'mg', 'ms', 'spec_ophtalmologie', 'spec_orl', 'spec_anesthesie', 'spec_cardiologie', 'spec_dermatologie', 'spec_gynecologie', 'spec_pediatrie', 'spec_psychiatrie', 'spec_orthopedie', 'spec_radiotherapie'].map(id => [id, { defaut: 'm_med_cabinet', ondam: 'm_med_tous_lieux', professions: 'm_med_cabinet_salaries', organisme: 'm_med_cabinet_centres' }]));
const CHU = Object.fromEntries(['chu_chr', 'autres.chu_chr', 'chu_aphp', 'chu_hcl', 'chu_aphm', 'chu_lille', 'chu_bordeaux', 'chu_montpellier', 'chu_nice', 'chu_dijon'].map(id => [id, { defaut: 'm_hop_chu', organisme: 'm_entite' }]));
const m = defaut => ({ defaut });
export const MONTANTS = {
  agg_es_pub: { defaut: 'm_hop_public', ondam: 'm_hop_public_espic' }, ch: m('m_hop_public'), ...CHU,
  agg_espic: m('m_espic'), espic: m('m_espic'), espic_hors_clcc: m('m_espic'), clcc: m('m_clcc'),
  agg_es_priv: { defaut: 'm_cliniques', ondam: 'm_cliniques_ondam' }, cliniques: { defaut: 'm_cliniques', ondam: 'm_cliniques_ondam' },
  ramsay_sante: m('m_groupe'), elsan: m('m_groupe'), vivalto_sante: m('m_groupe'), almaviva_sante: m('m_groupe_canada'),
  ...MED, imagerie: { defaut: 'm_imagerie' },
  mk: m('m_paramed_cabinet'), dentistes: m('m_paramed_cabinet'), sage_femmes: m('m_paramed_cabinet'), orthophonistes: m('m_paramed_cabinet'), podologues: m('m_paramed_cabinet'), agg_paramed: m('m_paramed_cabinet'),
  ide: m('m_ide'), ipa: m('m_ipa'), orthoptistes: m('m_auxiliaires'), autres_auxiliaires: m('m_auxiliaires'), autres_ps: m('m_auxiliaires'), audio: m('m_audio'),
  pharmacies: m('m_officines'), agg_pharma: m('m_officines'), labos: m('m_laboratoires'), agg_biologie: m('m_laboratoires'),
  ambulances_vsl: m('m_transport_sanitaire'), taxis: m('m_taxis'), opticiens: m('m_opticiens'), distrib_dm: m('m_distrib_dm'), grossistes: m('m_grossistes'),
  msp: m('m_msp'), cpts: m('m_cpts'), cds_medicaux: m('m_centres_sante'), cds_dentaires: m('m_centres_sante'), cds_infirmiers: m('m_centres_sante'), sld: m('m_sld'),
  // métiers : montant de la profession, de l'exercice, ou de la sous-profession (selon son exercice)
  metier: m('m_metier'), metier_liberal: m('m_metier_liberal'), metier_salarie: m('m_metier_salarie'),
  ...Object.fromEntries(['met_transports', 'met_transports@liberal', 'met_transports@salarie', 'met_tr_entrepreneurs', 'met_tr_salaries', 'met_distribution', 'met_distribution@liberal', 'met_distribution@salarie', 'met_dis_independants', 'met_dis_salaries'].map(id => [id, m('m_esane_metier')])),
  met_administratifs: m('m_administratifs'),
  ...Object.fromEntries(['met_sf_hospitalieres', 'met_ide_hospitaliers', 'met_as_hospitaliers', 'met_aps_hospitaliers', 'met_adm_hospitaliers', 'met_cd_hospitaliers', 'met_ph_hospitaliers'].map(id => [id, m('m_sous_hosp')])),
  ...Object.fromEntries(['met_sf_cliniques', 'met_ide_cliniques', 'met_as_cliniques', 'met_aps_cliniques', 'met_adm_cliniques'].map(id => [id, m('m_sous_clin')])),
  met_med_hospitaliers: m('m_sous_hosp_medecins'), met_med_cliniques: m('m_sous_clin_medecins'), met_med_internes: m('m_sous_tous'),
  met_ph_titulaires: m('m_officines_titulaires'), met_ph_officines: m('m_officines_salaries'), met_ph_biologistes_liberaux: m('m_labo_liberaux'), met_ph_laboratoires: m('m_labo_salaries'),
};

// ---- Encarts « Champ différent du bloc » (textes à valider par l'auteur) ----
// textes : par périmètre (defaut, csbm, dcsi, ondam, professions, organisme ; null : pas d'encart) ;
// dimensions : dimensions de champ que la phrase nomme (src/champs.js), par périmètre si elles diffèrent.
const E = (textes, dimensions) => ({ textes, dimensions: Array.isArray(dimensions) ? { defaut: dimensions } : dimensions });
const ENCARTS = {
  hopitaux_publics: E({ defaut: 'les effectifs comprennent les unités de soins de longue durée, dont les soins sont comptés hors de la CSBM ; le montant comprend en outre une part estimée des hôpitaux des armées, que ces effectifs ne comptent pas.', dcsi: 'les effectifs comprennent les unités de soins de longue durée, dont les soins sont comptés dans le bloc « Soins de longue durée » ; le montant comprend en outre une part estimée des hôpitaux des armées, que ces effectifs ne comptent pas.', professions: 'les effectifs comprennent le personnel des unités de soins de longue durée, dont les salaires ne sont pas dans le bloc ; le montant comprend en outre une part estimée des salaires des hôpitaux des armées, que ces effectifs ne comptent pas.' }, ['activite']),
  hopitaux_chu: E({ defaut: 'les effectifs comprennent les unités de soins de longue durée, dont les soins sont comptés hors de la CSBM ; le montant comprend en outre une part estimée des hôpitaux des armées, que ces effectifs ne comptent pas.', dcsi: 'les effectifs comprennent les unités de soins de longue durée, dont les soins sont comptés dans le bloc « Soins de longue durée » ; le montant comprend en outre une part estimée des hôpitaux des armées, que ces effectifs ne comptent pas.', professions: 'les effectifs comprennent le personnel des unités de soins de longue durée, dont les salaires ne sont pas dans le bloc ; le montant comprend en outre une part estimée des salaires des hôpitaux des armées, que ces effectifs ne comptent pas.' }, ['activite', 'etablissements']),
  hopitaux_publics_ondam: E({ defaut: 'les effectifs comprennent les unités de soins de longue durée, hors de l’assiette du bloc.' }, ['activite']),
  non_lucratifs: E({ defaut: 'les effectifs comprennent les unités de soins de longue durée, comptées hors de la CSBM ; le montant, réparti au prorata à partir du secteur public hospitalier de la DREES, comprend en outre une part estimée des hôpitaux des armées, que ces effectifs ne comptent pas.', dcsi: 'les effectifs comprennent les unités de soins de longue durée, comptées dans le bloc « Soins de longue durée » ; le montant, réparti au prorata à partir du secteur public hospitalier de la DREES, comprend en outre une part estimée des hôpitaux des armées, que ces effectifs ne comptent pas.', professions: 'les effectifs comprennent le personnel des unités de soins de longue durée, dont les salaires ne sont pas dans le bloc ; le montant, réparti au prorata à partir du secteur public hospitalier de la DREES, comprend en outre une part estimée des salaires des hôpitaux des armées, que ces effectifs ne comptent pas.' }, ['activite', 'etablissements']),
  cliniques: E({ defaut: 'le montant comprend les honoraires des praticiens libéraux, que les effectifs salariés ne comptent pas : ces praticiens sont comptés à part.', professions: 'le montant comprend les honoraires des praticiens libéraux, que les effectifs salariés ne comptent pas : ces praticiens sont comptés à part.' }, ['population']),
  groupes_cliniques: E({ defaut: 'chiffres publiés par le groupe pour toutes ses activités ; le montant du bloc est une part estimée des soins hospitaliers privés.', professions: 'chiffres publiés par le groupe pour toutes ses activités ; le montant du bloc est une part estimée des rémunérations versées par les cliniques.' }, ['activite']),
  groupe_almaviva: E({ defaut: 'chiffres publiés par le groupe pour toutes ses activités, Canada compris certaines années et non d’autres, alors que le montant du bloc rapporte au groupe entier une part estimée des soins hospitaliers privés.', professions: 'chiffres publiés par le groupe pour toutes ses activités, Canada compris certaines années et non d’autres, alors que le montant du bloc rapporte au groupe entier une part estimée des rémunérations versées par les cliniques.' }, ['activite', 'territoire']),
  medecins_cliniques: E({ defaut: 'l’effectif compte tous les libéraux, y compris pour leur activité en clinique, dont les honoraires sont rattachés au bloc des cliniques et autres privés aux tarifs privés.', professions: 'l’effectif compte tous les libéraux, y compris pour leur activité en clinique, dont les honoraires sont rattachés au bloc des cliniques et autres privés aux tarifs privés ; le montant comprend les salaires du personnel des cabinets, qui ne sont pas comptés.', organisme: 'l’effectif compte les libéraux, y compris pour leur activité en clinique ; le montant retient les soins en cabinet et en centre de santé.' }, ['population']),
  medecins_cliniques_detail: E({ defaut: 'l’effectif compte tous les libéraux, y compris pour leur activité en clinique, dont les honoraires sont rattachés au bloc des cliniques et autres privés aux tarifs privés (voir l’onglet Détail).', professions: 'l’effectif compte tous les libéraux, y compris pour leur activité en clinique, dont les honoraires sont rattachés au bloc des cliniques et autres privés aux tarifs privés (voir l’onglet Détail) ; le montant comprend les salaires du personnel des cabinets, qui ne sont pas comptés.', organisme: 'l’effectif compte les libéraux, y compris pour leur activité en clinique ; le montant retient les soins en cabinet et en centre de santé.' }, ['population']),
  specialite_tous_modes: E({ defaut: 'l’effectif compte tous les médecins de la spécialité, libéraux et salariés, le RPPS ne publiant pas le mode d’exercice par spécialité détaillée ; le montant ne retient que l’activité libérale.' }, ['population']),
  imagerie: E({ defaut: 'le montant couvre les actes et forfaits techniques d’imagerie libérale de toutes les spécialités ; l’effectif compte les radiologues et les médecins nucléaires, libéraux et salariés, le RPPS ne publiant pas le mode d’exercice par spécialité détaillée.' }, ['population']),
  kines: E({ defaut: 'l’effectif comprend l’activité en clinique, rattachée au bloc des cliniques et autres privés aux tarifs privés, et la kinésithérapie à domicile classée hors CSBM.', dcsi: 'l’effectif comprend l’activité en clinique, rattachée au bloc des cliniques et autres privés aux tarifs privés, et la kinésithérapie à domicile classée en soins de longue durée.' }, ['population', 'activite']),
  dentistes: E({ defaut: 'l’effectif comprend l’activité en clinique et les examens de prévention, comptés hors de ce bloc.' }, ['population', 'activite']),
  paramed_clinique: E({ defaut: 'l’effectif comprend l’activité en clinique, rattachée au bloc des cliniques et autres privés aux tarifs privés.' }, ['population']),
  paramed: E({ defaut: 'les effectifs sont ceux des professions publiées une à une ; ils comprennent aussi l’activité en clinique et les soins classés hors CSBM.', dcsi: 'les effectifs sont ceux des professions publiées une à une ; ils comprennent aussi l’activité en clinique et les soins classés en soins de longue durée.' }, ['population', 'activite']),
  infirmiers: E({ defaut: 'l’effectif comprend l’activité de ces infirmiers auprès des personnes dépendantes, que les comptes de la santé classent en soins de longue durée, hors CSBM.', dcsi: 'l’effectif comprend l’activité de ces infirmiers auprès des personnes dépendantes, comptée dans le bloc « Soins de longue durée ».' }, ['activite']),
  ipa: E({ defaut: 'le bloc ne couvre que les IPA libérales, en année de traitement des remboursements ; l’Ordre publie aussi l’ensemble des IPA inscrites, et la date de ses chiffres n’est pas précisée.' }, ['population', 'temps']),
  auxiliaires: E({ defaut: 'l’effectif compte les libéraux inscrits au répertoire, y compris pour leur activité en clinique ; le montant retient les soins en cabinet et en centre de santé.' }, ['population']),
  autres_auxiliaires: E({ defaut: 'le poste réunit des professions que les comptes de la santé détaillent dans leur fiche des auxiliaires médicaux (psychologues, ergothérapeutes, psychomotriciens, diététiciens) ; l’effectif compte leurs libéraux inscrits au répertoire, y compris pour leur activité en clinique.' }, ['population']),
  pharmacies: E({ defaut: 'les officines, leurs pharmaciens et leurs salariés vendent aussi des dispositifs médicaux et des produits hors CSBM ; le montant ne retient que les médicaments.', professions: 'les officines et leurs pharmaciens vendent aussi des dispositifs médicaux et des produits hors CSBM, alors que le bloc ne retient que les rémunérations au titre des médicaments.' }, ['activite']),
  laboratoires: E({ defaut: 'les médecins biologistes ne sont pas comptés, le RPPS ne les isolant pas par mode d’exercice, et les entreprises comptent toute leur activité, y compris les analyses facturées en clinique et les dépistages, comptés hors de ce bloc.' }, ['population', 'activite']),
  esane_activite: E({ defaut: 'les entreprises et leurs salariés couvrent toute l’activité de la sous-classe, au-delà de la consommation de soins et de biens médicaux.' }, ['activite']),
  distrib_dm: E({ defaut: 'les entreprises et leurs salariés couvrent toute l’activité de la sous-classe, au-delà de la consommation de soins et de biens médicaux, y compris la vente de prothèses auditives, comptée dans le bloc des audioprothésistes.' }, ['population', 'activite']),
  taxis_esane: E({ defaut: 'Ésane compte toutes les entreprises de taxi, conventionnées ou non, et toute leur activité.' }, ['population', 'activite']),
  grossistes_esane: E({ defaut: 'Ésane compte tout le commerce de gros de produits pharmaceutiques, dépositaires et autres grossistes compris, et toute son activité.' }, ['population', 'activite']),
  usld: E({ defaut: 'le bloc couvre aussi les soins aux personnes âgées et handicapées des établissements et services médico-sociaux ; les chiffres ne comptent que les unités de soins de longue durée des établissements de santé.' }, ['population', 'activite']),
  // vue « Professions », métiers
  metier_rpps: E({ defaut: 'le RPPS ne compte pas les internes, dont la rémunération est dans le bloc, et compte toute l’activité des libéraux et des salariés hospitaliers, y compris hors CSBM ; les autres salariés ne sont pas retenus.' }, ['population', 'activite']),
  metier_liberal: E({ defaut: 'l’effectif compte tous les libéraux et mixtes inscrits, pour toute leur activité, y compris hors CSBM.' }, ['population', 'activite']),
  metier_salarie: E({ defaut: 'le RPPS ne compte que les salariés exclusivement hospitaliers, sans les internes, et pour toute leur activité.' }, ['population', 'activite', 'etablissements']),
  metier_infirmiers: E({ defaut: 'le bloc réunit les infirmiers libéraux et les salariés des établissements de santé ; chaque tableau n’en compte qu’une partie : les libéraux pour toute leur activité, y compris auprès des personnes dépendantes hors CSBM, et les salariés des hôpitaux publics et privés, en France hors Mayotte, unités de soins de longue durée comprises.' }, ['population', 'activite', 'etablissements', 'territoire']),
  metier_sae: E({ defaut: 'les ETP de la SAE comprennent le personnel des unités de soins de longue durée, dont les salaires ne sont pas dans le bloc.' }, ['activite']),
  metier_autres_ps: E({ defaut: 'les salariés des officines et des laboratoires (préparateurs, techniciens) ne sont pas comptés ; les libéraux sont ceux des professions publiées une à une, pour toute leur activité ; les ETP hospitaliers comprennent les unités de soins de longue durée.' }, ['population', 'activite', 'etablissements']),
  metier_esane: E({ defaut: 'les entreprises et leurs salariés couvrent toute l’activité des sous-classes, au-delà de la consommation de soins et de biens médicaux.' }, ['population', 'activite', 'etablissements']),
  metier_administratifs: E({ defaut: 'les secrétaires et assistants des cabinets libéraux, compris dans le bloc, ne sont pas comptés ; les ETP comprennent le personnel des unités de soins de longue durée.' }, ['population', 'activite']),
  sous_sae: E({ defaut: 'les ETP de la SAE comprennent le personnel des unités de soins de longue durée ; pour le personnel médical, ils comprennent aussi les pharmaciens et les chirurgiens-dentistes salariés ; les établissements non lucratifs y comprennent ceux financés comme les cliniques, les cliniques n’y comprennent pas ces derniers.' }, ['population', 'activite', 'etablissements']),
  clinique_detail: E({ defaut: 'rémunérations perçues en clinique par les praticiens de la catégorie de la DREES qui comprend ce bloc, rattachées au bloc des cliniques et autres privés aux tarifs privés et non dans ce montant.' }, ['population', 'etablissements']),
  metier_total_publie: E({ defaut: 'le total publié comprend aussi les salariés hors hôpital (centres de santé, médico-social, industrie, enseignement…), dont les salaires ne sont pas dans le montant du bloc.' }, ['population', 'activite', 'etablissements']),
  metier_total_publie_kines: E({ defaut: 'le total publié comprend aussi tous les kinésithérapeutes salariés, dont les salaires ne sont pas dans le montant du bloc, qui ne retient que les libéraux.' }, ['population', 'activite', 'etablissements']),
  honoraires_ameli: E({ defaut: 'les honoraires et l’effectif de l’Assurance Maladie comprennent l’activité en clinique, que le montant du bloc ne retient pas.' }, ['population']),
  metier_officines: E({ defaut: 'les pharmaciens d’officine exercent aussi pour des produits hors CSBM.' }, ['population', 'activite']),
};
// Note de champ identique (aucun écart) : fiche d'organisme des CHU nommés.
const NOTES_CHAMP = { meme_entite: 'Même entité juridique que le montant de cette fiche, toutes activités comprises.' };

export function construire() {
  const S = structures();
  const ligne = (libelle, x, total = false) => ({ libelle, ...x, total });
  return {
    description: 'Onglet « Effectifs » des fiches, extension de la version 0.78.0 (outils/importer-effectifs.mjs) : effectifs par mode d’exercice et spécialité détaillée (RPPS, ADELI), Ésane, groupes de cliniques, nombre de structures, et textes des encarts « Champ différent du bloc » par périmètre. Les repères de la version 0.76.1 sont dans data/professions.json.',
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
    etablissements_france: etablissementsFrance(),
    etablissements_mft: etablissementsMft(),
    non_lucratifs_ex_oqn: nonLucratifsExOqn(),
    infirmieres_hopital: infirmieresHopital(),
    clinique: clinique(),
    champs: CHAMPS,
    // onglet Détail : champ déclaré du ratio par professionnel (RPPS, 1er janvier N+1) et des honoraires par praticien (data.ameli)
    elements_detail: {
      professionnel: { agg_med: { declaration: 'rpps_med_liberaux', encart: 'medecins_cliniques' }, mg: { declaration: 'rpps_med_liberaux', encart: 'medecins_cliniques' }, ms: { declaration: 'rpps_med_liberaux', encart: 'medecins_cliniques' }, mk: { declaration: 'rpps_liberaux_hors_csbm', encart: 'kines' }, sage_femmes: { declaration: 'rpps_liberaux_clinique', encart: 'paramed_clinique' }, dentistes: { declaration: 'rpps_liberaux_hors_csbm', encart: 'dentistes' } },
      honoraires: { '*': { declaration: 'ameli_honoraires', encart: 'honoraires_ameli' } },
      clinique: { '*': { declaration: 'clinique_categorie', encart: 'clinique_detail' } },
    },
    montants: MONTANTS,
    encarts: ENCARTS,
    notes_champ: { textes: NOTES_CHAMP },
    champs_repertoires: { ...CHAMPS_REPERTOIRES },
  };
}

// Case « Établissements » du bandeau (version 0.80.0) : nombre d'établissements et lits et places,
// France entière, sommes des catégories de data/carte.json (SAE, mêmes chiffres que la carte de la fenêtre).
function etablissementsFrance() {
  const E = JSON.parse(lire('data/carte.json')).etablissements, I = E.capacites.indicateurs;
  const fr = (x, a) => ((x.france.par_annee[a] || {}).FR || 0);
  const etab = {}, lp = {}, chu = {}, ch = {};
  for (const a of E.capacites.annees) {
    etab[a] = Object.values(E.indicateurs).reduce((s, x) => s + fr(x, a), 0);
    chu[a] = fr(E.indicateurs.chu_chr, a); ch[a] = fr(E.indicateurs.ch, a);
    lp[a] = Object.values(I).flatMap(t => Object.values(t)).flatMap(c => Object.values(c)).reduce((s, x) => s + fr(x, a), 0);
  }
  const ref = 'DREES, Statistique annuelle des établissements de santé, bases statistiques (data/carte.json, somme des catégories, France entière)';
  return {
    etablissements: enr(etab, 'établissements', 'calcule', 'drees_sae_bases', ref + ' : établissements (entités géographiques) de la table ID', { methode: 'Somme, pour la France entière, des établissements des six catégories de la carte (CHU et CHR, centres hospitaliers, CLCC, autres privés non lucratifs aux tarifs publics, privés non lucratifs aux tarifs privés, privés lucratifs).' }),
    lits_places: enr(lp, 'lits et places', 'calcule', 'drees_sae_bases', ref + ' : lits et places au 31 décembre, MCO, SMR, psychiatrie et USLD, hors hospitalisation à domicile', { methode: 'Somme, pour la France entière, des lits et des places des quatre activités (MCO, SMR, psychiatrie, USLD) et des six catégories de la carte.' }),
    // établissements publics, par catégorie : schéma des statuts et des tarifs (version 0.83) ; les privés sont dans « etablissements_mft »
    chu_chr: enr(chu, 'établissements', 'calcule', 'drees_sae_bases', ref.replace('somme des catégories', 'CHU et CHR') + ' : établissements (entités géographiques) de la table ID', { methode: 'Comptage des établissements publics de la catégorie regroupée des CHU et CHR (PUB1).' }),
    ch: enr(ch, 'établissements', 'calcule', 'drees_sae_bases', ref.replace('somme des catégories', 'centres hospitaliers et autres publics') + ' : établissements (entités géographiques) de la table ID', { methode: 'Comptage des autres établissements publics.' }),
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const d = construire();
  for (const { fichier, texte } of DOCUMENTS) if (!lire(fichier).includes(texte)) throw new Error(`${fichier} : « ${texte} » introuvable`);
  const texte = versTexte(d);
  if (process.argv.includes('--ecrire')) { fs.writeFileSync(path.join(RACINE, SORTIE), texte); console.log(SORTIE, 'écrit'); }
  else console.log(SORTIE, fs.existsSync(path.join(RACINE, SORTIE)) && lire(SORTIE) === texte ? 'à jour' : 'à réécrire (--ecrire)', `; ${DOCUMENTS.length} valeurs contrôlées dans leurs extraits`);
}
