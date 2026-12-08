// Structures d'exercice coordonné (version 0.31.0).
//
// Catégorie d'offreurs de soins de ville « Structures d'exercice coordonné »,
// à CSBM constante : maisons de santé (ACI MSP), CPTS (ACI CPTS), centres de
// santé infirmiers, centres de santé dentaires, centres de santé médicaux et
// polyvalents. Méthode : docs/recherche/exercice-coordonne.md, § 8.3, 8.5
// (variante « parts de 2023 », retenue par l'auteur) et 9.4.
//
// Totaux officiels :
//   - centres de santé : poste p21400 du jeu « Partage volume/prix » de la
//     DREES (édition 2026), sources/drees/cns_partage_volume_prix-centres-sante-2021-2025.csv ;
//   - MSP et CPTS : lignes « Structures territoriales de santé (CPTS et MSP) »
//     des contrats et assimilés des généralistes (fiche 11, tableau 2) et des
//     spécialistes (fiche 12, tableau 3) de l'ouvrage de l'édition 2026.
// Répartition (estimée) :
//   - centres : actes et forfaits des centres de santé (établissement exécutant
//     de catégorie 2206) lus dans Open DAMIR (sources/open-damir/synthese-AAAA.tsv),
//     répartis entre les trois types de centres par la clé de l'IGAS (39 % des
//     actes aux centres médicaux et polyvalents) et, pour la rémunération
//     spécifique, par les parts de 2023 du rapport « Charges et produits »
//     pour 2025 (tableau 22) ; portés au champ des comptes de la santé par le
//     coefficient p21400 / (actes + forfaits d'Open DAMIR) ;
//   - MSP et CPTS : lignes de la DREES partagées au prorata des montants dus
//     au titre de l'exercice (aciMsp, aciCpts ; exercice 2025 estimé pour les deux).
// Financement de chaque morceau : part de l'Assurance maladie et de la C2S
// (Open DAMIR, profession par profession) comptée en Sécurité sociale (la
// DREES y range la C2S : édition 2026, fiche 23, tableau 3) ; le reste est
// partagé entre complémentaires et ménages dans la proportion publiée pour
// l'ensemble des centres en 2024 (fiche 10 de l'édition 2025, tableau 3).
//
// Chaque montant d'un membre est un « morceau » (membre × offreur d'origine ×
// ligne) : il est retiré, financeur par financeur, de l'offreur où la DREES le
// classe (dentistes, ide, mg, ms, sage_femmes, mk, autres_ps). Les morceaux
// des autres auxiliaires sont rattachés aux membres de niveau 2 d'autres_ps
// (orthoptistes, orthophonistes, podologues). Le module est pur : il lit les
// extraits et renvoie les morceaux ; outils/importer-drees.mjs les applique.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ANNEES = ['2021', '2022', '2023', '2024', '2025'];
export const EXTRAIT_VP = 'sources/drees/cns_partage_volume_prix-centres-sante-2021-2025.csv';
export const SYNTHESE = a => `sources/open-damir/synthese-${a}.tsv`;
export const CENTRES = a => `sources/open-damir/centres-${a}.tsv`;
export const DATE = '2026-12-08';

// Clé de l'IGAS : part des centres médicaux et polyvalents dans les honoraires
// de l'ensemble des centres (2021 et 2022 : 39,0 %), note § 7.3.
export const CLE_IGAS = 0.39;
// Date de contrôle des financements des membres et du total de la catégorie
// (outils/importer-drees.mjs) : valeurs d'entrée relues le 8 décembre 2026
// (DREES, Cour des comptes, Sénat, IGAS, rapport « Charges et produits » ;
// Open DAMIR par sondage : fichier de décembre 2023 retéléchargé, même
// empreinte, agrégats recalculés indépendamment ; voir docs/controles/2026-12-08.md).
export const DATE_CONTROLE_MEMBRES = '2026-12-08';
// Rémunération spécifique « au titre de 2023 » par type de centre (rapport
// Charges et produits pour 2025, tableau 22, M€) : polyvalents 47 et médicaux
// 11, dentaires 25, infirmiers 11 ; somme des types 94 (total publié 95, arrondi).
export const RFS_2023 = { medicaux: 58, dentaires: 25, infirmiers: 11 };
// Variante de la consigne initiale (bornes de la fourchette) : centres
// médicaux et polyvalents 57 M€ en 2022 et 74 M€ en 2024 (Cour des comptes),
// part de 2024 les autres années ; reste partagé entre dentaires et
// infirmiers comme en 2024 (21,2 et 24,2 M€).
export const RFS_COUR = { '2022': 57, '2024': 74, part: 74 / 119.4, dentaires: 21.2, infirmiers: 24.2 };
// Expérimentations « article 51 » des centres infirmiers : part de 2024 (2,0 sur 22,3 M€).
export const ART51_INF = 2.0 / 22.3;
// Structure publiée du financement des centres de santé en 2024 (DREES,
// édition 2025, fiche 10, tableau 3) : complémentaires 28,3 %, ménages 10,3 %.
export const PARTAGE_RESTE = { amc: 28.3, menages: 10.3 };

// Lignes « Structures territoriales de santé (CPTS et MSP) » (M€), édition 2026.
export const STRUCTURES = {
  mg: { v: [37, 61, 73, 95, 66], reference: 'fiche 11, tableau 2, p. 92 du PDF' },
  ms: { v: [20, 37, 51, 69, 56], reference: 'fiche 12, tableau 3, p. 99 du PDF' },
};
// Maisons de santé et CPTS : montants dus par l'Assurance maladie au titre de
// l'exercice (arbitrage de l'auteur, version 0.36.0 ; note
// docs/recherche/aci-structures.md), en M€.
//   ACI MSP : 2021 à 2023, présentation de l'Assurance Maladie aux partenaires
//   conventionnels du 6 décembre 2024 (série officielle) ; 2024, Cour des
//   comptes 2026 (181 M€) ; 2025, non publié, estimé par la dernière croissance
//   annuelle (2023 à 2024 : la croissance ralentit chaque année, 39, 22 puis
//   18 % : la moyenne de 2022 à 2024 surpondérerait une année plus ancienne et
//   plus rapide ; arbitrage de l'auteur, version 0.37.0).
//   ACI CPTS : Open DAMIR, nature 1927 par année de soins (exercice de
//   rattachement du forfait), traitements de 2021 à 2025
//   (sources/open-damir/cpts-annee-soins.tsv) ; 2024 sans les soldes traités
//   en 2026 (minorant) ; 2025 estimé à un an de recul, comme 2024 : montant
//   traité en 2025 × (exercice 2024 connu / exercice 2024 traité en 2024).
export const ACI_MSP = { '2021': 90.266537, '2022': 125.351104, '2023': 153.516599, '2024': 181 };
// Série ACI MSP par exercice : { annee: { valeur (M€), statut } } ; années
// manquantes estimées par la dernière croissance annuelle publiée.
export function aciMsp(publie = ACI_MSP) {
  const r = {};
  for (const a of ANNEES) {
    if (publie[a] != null) { r[a] = { valeur: publie[a], statut: 'officiel' }; continue; }
    const p = String(+a - 1), pp = String(+a - 2);
    if (!r[p] || publie[p] == null || publie[pp] == null) throw new Error(`ACI MSP ${a} : pas de tendance publiée`);
    const croissance = publie[p] / publie[pp];
    r[a] = { valeur: r[p].valeur * croissance, statut: 'estime', croissance };
  }
  return r;
}
export const CPTS_EXERCICE = 'sources/open-damir/cpts-annee-soins.tsv';
export function lireCptsExercice(texte = lire(CPTS_EXERCICE)) {
  const [entete, ...lignes] = texte.trim().split('\n').map(l => l.split('\t'));
  const r = {};
  for (const c of lignes) {
    if (!ANNEES.includes(c[0])) continue;
    r[c[0]] = { total: Number(c[entete.indexOf('total_traite_2021_2025')]), memeAnnee: Number(c[entete.indexOf(`traite_${c[0]}`)]) };
  }
  return r;
}
// Série ACI CPTS par exercice : { annee: { valeur (M€), statut } }.
export function aciCpts(lu = lireCptsExercice()) {
  const r = {};
  for (const a of ANNEES) r[a] = { valeur: lu[a].total, statut: 'calcule' };
  const recul = lu['2024'].total / lu['2024'].memeAnnee;
  r['2025'] = { valeur: lu['2025'].memeAnnee * recul, statut: 'estime', recul };
  return r;
}
// Version prudente (arbitrages de l'auteur, versions 0.35.0 et 0.35.1) : dans
// la CSBM, maisons de santé et CPTS réunies = ligne « Structures territoriales »
// de la DREES (généralistes et spécialistes), plus au plus l'écart inexpliqué
// entre la ligne « ROSP et contrats » des médecins et ses montants Open DAMIR
// correspondants, plafonné aux montants versés. Rien n'est pris sur les autres
// modes des médecins (« Autres contrats » compris : montants plats, alors que
// les accords doublent) ni sur les autres professions. Le tout est partagé
// entre maisons de santé et CPTS au prorata des montants versés de l'année ;
// les montants versés sont des repères hors champ.
//   « ROSP et contrats » (M€, fiche 11, tableau 2 ; fiche 12, tableau 3 ; mêmes
//   lignes que outils/importer-remunerations.mjs) : après retrait des forfaits
//   des centres rangés dans ce mode (ROSP, aide à l'installation, rémunération
//   spécifique : arbitrage 0.32.0), comparée aux natures d'Open DAMIR versées
//   hors centres de santé : ROSP (1145, 1146, 1180, 1181), forfait structure
//   (1178, 1179), aides à l'installation et contrats démographiques (1640,
//   1646, 1647) ; seul l'écart positif est retenu.
export const ROSP_DREES = { mg: [541, 561, 584, 596, 658], ms: [107, 124, 136, 149, 159] };
export const NATURES_ROSP = ['1145', '1146', '1180', '1181', '1178', '1179', '1640', '1646', '1647'];
export const NATURES = a => `sources/open-damir/natures-${a}.tsv`;
// Part de l'État dans le financement des centres de santé en 2024 (DREES,
// édition 2025, fiche 10, tableau 3 : 35 M€ sur 3 842), reconduite chaque
// année et appliquée aux trois types de centres (arbitrage, version 0.32.0).
export const ETAT_CENTRES = 35 / 3842;
// Prise en charge des cotisations des praticiens des centres (DREES, édition
// 2025, fiche 10, tableau 1, M€) ; 2025 non publiée : part de 2024 dans les
// soins en centre de santé (246 / 3 842) appliquée au poste p21400 de 2025.
export const COTISATIONS = { '2021': 182, '2022': 206, '2023': 214, '2024': 246, part2025: 246 / 3842 };

// Membres de la catégorie (identifiant d'offreur).
export const MEMBRES = {
  msp: { libelle: 'Maisons de santé pluriprofessionnelles (ACI)', court: 'Maisons de santé' },
  cpts: { libelle: 'Communautés professionnelles territoriales de santé (ACI)', court: 'CPTS' },
  cds_infirmiers: { libelle: 'Centres de santé infirmiers', court: 'Centres infirmiers' },
  cds_dentaires: { libelle: 'Centres de santé dentaires', court: 'Centres dentaires' },
  cds_medicaux: { libelle: 'Centres de santé médicaux et polyvalents', court: 'Centres médicaux' },
};
export const OFFREURS_SOURCES = ['mg', 'ms', 'sage_femmes', 'mk', 'autres_ps', 'dentistes', 'ide', 'labos'];
// Mode de rémunération de l'offreur d'origine dont chaque forfait des centres
// est retiré (arbitrage de l'auteur, version 0.32.0) ; les actes sont retirés
// des honoraires (modes « reste »), sauf leur part de prise en charge des
// cotisations, retirée du mode « cotisations ».
export const MODE_FORFAIT = {
  mg: { fpmt: 'fmt', rosp: 'rosp', installation: 'rosp', rfs: 'rosp', article51: 'experimentations', structures: null },
  ms: { structures: null },
  dentistes: { rfs: 'contrats' },
  ide: { rfs: 'contrats', article51: 'contrats' },
};
// Offreurs dont le financement ne porte pas de reste à charge publié : la part
// « ménages » de leurs morceaux va aux complémentaires (sages-femmes : reste à
// charge nul après report d'un montant négatif publié, voir importer-drees).
const SANS_MENAGES = new Set(['sage_femmes']);

const lire = f => fs.readFileSync(path.join(RACINE, f), 'utf8');
const arrondi = x => Math.round(x * 1e6) / 1e6;

// Somme (M€) de la dépense des natures données, hors centres de santé (groupe d'exécutant ≠ cds).
export function lireNaturesHorsCentres(a, natures = NATURES_ROSP, texte = lire(NATURES(a))) {
  const l = texte.trim().split('\n').map(x => x.split('\t'));
  const col = n => l[0].indexOf(n);
  const [cn, cg, cd] = [col('PRS_NAT'), col('groupe_ete'), col('depense')];
  const set = new Set(natures);
  return l.slice(1).filter(x => set.has(x[cn]) && x[cg] !== 'cds').reduce((t, x) => t + Number(x[cd]), 0) / 1e6;
}

export function lireP21400(texte = lire(EXTRAIT_VP)) {
  const r = {};
  for (const l of texte.trim().split('\n').slice(1)) {
    const [annee, , poste, , type, montant] = l.split(';');
    if (poste === 'p21400' && type === 'valeur') r[annee] = Number(montant) / 1e6;
  }
  return r;
}

// Synthèse d'une année : { poste: { dep, amo, c2s } } (M€).
export function lireSynthese(a, texte = lire(SYNTHESE(a))) {
  const r = {};
  const [entete, ...lignes] = texte.trim().split('\n');
  const col = entete.split('\t');
  for (const l of lignes) {
    const c = l.split('\t'), v = n => Number(c[col.indexOf(n)]);
    r[c[1]] = { dep: v('depense_meur'), amo: v('rembourse_amo_meur'), c2s: v('rembourse_c2s_meur') };
  }
  return r;
}

// Actes des orthoptistes, orthophonistes et pédicures-podologues des centres
// (catégorie 2206, hors natures de forfaits) : parts de chacun (dépense, AMO, C2S).
const NATURES_FORFAITS = new Set(['4379', '4380', '1173', '1145', '1146', '1180', '1181', '1148', '1195', '1640']);
const AUXILIAIRES = { orthoptiste: 'orthoptistes', orthoptiste_orthophoniste: 'orthoptistes', orthophoniste: 'orthophonistes', pedicure_podologue: 'podologues' };
export function lireAuxiliaires(a, texte = lire(CENTRES(a))) {
  const r = {};
  const [entete, ...lignes] = texte.trim().split('\n');
  const col = entete.split('\t');
  const i = n => col.indexOf(n);
  for (const l of lignes) {
    const c = l.split('\t');
    if (c[i('ETE_CAT_SNDS')] !== '2206' || NATURES_FORFAITS.has(c[i('PRS_NAT')])) continue;
    const m = AUXILIAIRES[c[i('profession')]];
    if (!m) continue;
    const x = r[m] || (r[m] = { dep: 0, amo: 0, c2s: 0 });
    x.dep += Number(c[i('depense')]) / 1e6; x.amo += Number(c[i('rembourse_amo')]) / 1e6; x.c2s += Number(c[i('rembourse_c2s')]) / 1e6;
  }
  return r;
}

// Forfait patientèle médecin traitant (nature 1173) et ROSP (1145, 1146, 1180,
// 1181, 1148) versés aux centres : part du forfait patientèle dans leur somme.
export function lirePartFpmt(a, texte = lire(CENTRES(a))) {
  const [entete, ...lignes] = texte.trim().split('\n');
  const col = entete.split('\t'), i = n => col.indexOf(n);
  let fpmt = 0, rosp = 0;
  for (const l of lignes) {
    const c = l.split('\t');
    if (c[i('ETE_CAT_SNDS')] !== '2206') continue;
    const n = c[i('PRS_NAT')], v = Number(c[i('depense')]);
    if (n === '1173') fpmt += v; else if (['1145', '1146', '1180', '1181', '1148'].includes(n)) rosp += v;
  }
  return fpmt / (fpmt + rosp);
}

const mul = (v, k) => ({ dep: v.dep * k, amo: v.amo * k, c2s: v.c2s * k });
const forfait = x => ({ dep: x, amo: x, c2s: 0 });

// Répartition des trois membres « centres » pour une année et une variante
// (« 2023 » : retenue ; « cour » : bornes). Renvoie les morceaux en M€ (champ
// Open DAMIR, avant coefficient) et le coefficient de passage au champ.
export function centresAnnee(a, s, aux, p21400, variante = '2023', partFpmt = 0.8) {
  // total des actes : somme des lignes par profession, comme membres-centres.py
  // (la ligne « total » de la synthèse, arrondie à part, en diffère de quelques
  // centaines de milliers d'euros) ; les trois membres totalisent exactement p21400
  const actesTot = ['dentaire', 'medecin_generaliste', 'medecin_specialiste', 'infirmier', 'auxiliaires_hors_infirmiers', 'sage_femme', 'kinesitherapeute', 'autres']
    .reduce((t, p) => t + s[p].dep, 0);
  const baseMed = ['medecin_generaliste', 'medecin_specialiste', 'auxiliaires_hors_infirmiers', 'sage_femme', 'kinesitherapeute', 'autres']
    .reduce((t, p) => t + s[p].dep, 0);
  const dent = s.dentaire, inf = s.infirmier;
  const k = (CLE_IGAS * actesTot - baseMed) / (dent.dep + inf.dep);
  const rfsTot = s.rfs.dep;
  const totalOD = actesTot + rfsTot + s.fpmt_rosp.dep + s.article51.dep + s.autres_forfaits.dep;
  const coef = p21400[a] / totalOD;
  let rfs;
  if (variante === '2023') {
    const t = RFS_2023.medicaux + RFS_2023.dentaires + RFS_2023.infirmiers;
    rfs = { medicaux: rfsTot * RFS_2023.medicaux / t, dentaires: rfsTot * RFS_2023.dentaires / t, infirmiers: rfsTot * RFS_2023.infirmiers / t };
  } else {
    const med = RFS_COUR[a] != null ? RFS_COUR[a] : rfsTot * RFS_COUR.part;
    const reste = rfsTot - med, d = RFS_COUR.dentaires + RFS_COUR.infirmiers;
    rfs = { medicaux: med, dentaires: reste * RFS_COUR.dentaires / d, infirmiers: reste * RFS_COUR.infirmiers / d };
  }
  const artInf = s.article51.dep * ART51_INF;
  const auxTot = Object.values(aux).reduce((t, x) => t + x.dep, 0);
  // [membre, offreur, membre de niveau 2 de l'offreur ou null, ligne, montants, forfait (clé de MODE_FORFAIT) ou null]
  const m = [
    ['cds_medicaux', 'mg', null, 'actes de médecins généralistes', s.medecin_generaliste],
    // autres actes (biologie, non renseigné) : retirés des laboratoires (arbitrage, version 0.32.0)
    ['cds_medicaux', 'labos', null, 'autres actes (biologie, non renseigné)', s.autres],
    ['cds_medicaux', 'mg', null, 'forfait patientèle médecin traitant', mul(s.fpmt_rosp, partFpmt), 'fpmt'],
    ['cds_medicaux', 'mg', null, 'ROSP', mul(s.fpmt_rosp, 1 - partFpmt), 'rosp'],
    ['cds_medicaux', 'mg', null, 'aide à l’installation', s.autres_forfaits, 'installation'],
    ['cds_medicaux', 'mg', null, 'rémunération spécifique', forfait(rfs.medicaux), 'rfs'],
    ['cds_medicaux', 'mg', null, 'expérimentations « article 51 »', forfait(s.article51.dep - artInf), 'article51'],
    ['cds_medicaux', 'ms', null, 'actes de médecins spécialistes', s.medecin_specialiste],
    // auxiliaires : répartis entre les membres d'autres_ps selon la profession
    // (la synthèse et le détail par profession concordent au dixième de M€)
    ...Object.entries(aux).map(([id, x]) => ['cds_medicaux', 'autres_ps', id, `actes des ${id}`, mul(x, s.auxiliaires_hors_infirmiers.dep / auxTot)]),
    ['cds_medicaux', 'sage_femmes', null, 'actes de sages-femmes', s.sage_femme],
    ['cds_medicaux', 'mk', null, 'actes de masseurs-kinésithérapeutes', s.kinesitherapeute],
    ['cds_medicaux', 'dentistes', null, 'actes dentaires des centres polyvalents', mul(dent, k)],
    ['cds_medicaux', 'ide', null, 'actes infirmiers des centres polyvalents', mul(inf, k)],
    ['cds_dentaires', 'dentistes', null, 'actes dentaires', mul(dent, 1 - k)],
    ['cds_dentaires', 'dentistes', null, 'rémunération spécifique', forfait(rfs.dentaires), 'rfs'],
    ['cds_infirmiers', 'ide', null, 'actes infirmiers', mul(inf, 1 - k)],
    ['cds_infirmiers', 'ide', null, 'rémunération spécifique', forfait(rfs.infirmiers), 'rfs'],
    ['cds_infirmiers', 'ide', null, 'expérimentations « article 51 »', forfait(artInf), 'article51'],
  ].map(([membre, offreur, sous, ligne, v, forf = null]) => ({ membre, offreur, sous, ligne, forfait: forf, ...v }));
  return { morceaux: m, coef, k, totalOD, rfs };
}

// Financement (Md€) d'un morceau porté au champ des comptes de la santé.
function financer(x, coef, offreur) {
  const amo = (x.amo + x.c2s) * coef, reste = Math.max(0, x.dep - x.amo - x.c2s) * coef;
  const kAmc = SANS_MENAGES.has(offreur) ? 1 : PARTAGE_RESTE.amc / (PARTAGE_RESTE.amc + PARTAGE_RESTE.menages);
  return { amo: arrondi(amo / 1000), etat: 0, amc: arrondi(reste * kAmc / 1000), menages: arrondi(reste * (1 - kAmc) / 1000) };
}

const somme = fs_ => fs_.reduce((t, f) => ({ amo: t.amo + f.amo, etat: t.etat + f.etat, amc: t.amc + f.amc, menages: t.menages + f.menages }), { amo: 0, etat: 0, amc: 0, menages: 0 });
const total = f => f.amo + f.etat + f.amc + f.menages;

// Calcul complet : { morceaux: [{ annee, membre, offreur, sous, ligne, financement }],
// membres: { id: { par_annee, fourchette } }, retraits: { offreur: { annee: fin } },
// retraitsSous: { membreNiveau2: { annee: fin } }, details: { annee: {...} } }.
export function calculer({ p21400 = lireP21400(), synthese = a => lireSynthese(a), auxiliaires = a => lireAuxiliaires(a), partFpmt = a => lirePartFpmt(a), aciCptsEx = aciCpts(), aciMspEx = aciMsp() } = {}) {
  const morceaux = [], details = {};
  const cptsEx = aciCptsEx, mspEx = aciMspEx;
  for (const a of ANNEES) {
    const s = synthese(a), aux = auxiliaires(a), pf = partFpmt(a);
    const c = centresAnnee(a, s, aux, p21400, '2023', pf);
    const cour = centresAnnee(a, s, aux, p21400, 'cour', pf);
    const lot = c.morceaux.map(x => ({ annee: a, membre: x.membre, offreur: x.offreur, sous: x.sous, ligne: x.ligne, forfait: x.forfait, financement: financer(x, c.coef, x.offreur) }));
    // État : part publiée pour l'ensemble des centres, appliquée à chaque type
    // de centre ; prise sur ses actes (les forfaits sont versés par
    // l'Assurance maladie), au prorata, les autres financeurs diminués d'autant
    for (const id of ['cds_infirmiers', 'cds_dentaires', 'cds_medicaux']) {
      const du = lot.filter(x => x.membre === id), actes = du.filter(x => !x.forfait);
      const etat = ETAT_CENTRES * du.reduce((t, x) => t + total(x.financement), 0);
      const base = actes.reduce((t, x) => t + total(x.financement), 0);
      for (const x of actes) {
        const f = x.financement, t = total(f), e = etat * t / base, k = 1 - e / t;
        x.financement = { amo: arrondi(f.amo * k), etat: arrondi(e), amc: arrondi(f.amc * k), menages: arrondi(f.menages * k) };
      }
    }
    // modes de rémunération chez l'offreur d'origine : forfait → son mode ;
    // actes → prise en charge des cotisations (part des cotisations des centres
    // au prorata des actes, Sécurité sociale) et honoraires (« _reste »)
    const cotis = COTISATIONS[a] != null ? COTISATIONS[a] : COTISATIONS.part2025 * p21400[a];
    const actesTot = lot.filter(x => !x.forfait).reduce((t, x) => t + total(x.financement), 0);
    for (const x of lot) {
      if (x.forfait) {
        const mode = MODE_FORFAIT[x.offreur] && MODE_FORFAIT[x.offreur][x.forfait];
        if (!mode) throw new Error(`exercice coordonné : mode inconnu pour ${x.offreur} ${x.forfait}`);
        x.modes = { [mode]: { ...x.financement } };
      } else {
        const c_ = arrondi(cotis / 1000 * total(x.financement) / actesTot);
        if (c_ > x.financement.amo) throw new Error(`exercice coordonné : cotisations au-delà de la Sécurité sociale (${x.offreur} ${a})`);
        x.modes = { cotisations: { amo: c_, etat: 0, amc: 0, menages: 0 }, _reste: { ...x.financement, amo: arrondi(x.financement.amo - c_) } };
      }
      morceaux.push(x);
    }
    const i = ANNEES.indexOf(a);
    // maisons de santé et CPTS : montants versés
    const verses = { msp: mspEx[a].valeur, cpts: cptsEx[a].valeur };
    const kM = verses.msp / (verses.msp + verses.cpts);
    const ligne = {};
    for (const o of ['mg', 'ms']) {
      const v = STRUCTURES[o].v[i] / 1000, vm = arrondi(v * kM);
      ligne[o] = { msp: vm, cpts: arrondi(v - vm) };
      morceaux.push({ annee: a, membre: 'msp', offreur: o, sous: null, ligne: 'structures territoriales (part des MSP)', forfait: 'structures', financement: { amo: vm, etat: 0, amc: 0, menages: 0 } });
      morceaux.push({ annee: a, membre: 'cpts', offreur: o, sous: null, ligne: 'structures territoriales (part des CPTS)', forfait: 'structures', financement: { amo: arrondi(v - vm), etat: 0, amc: 0, menages: 0 } });
    }
    // complément (version prudente) : écart positif de la ligne « ROSP et contrats »
    // des médecins avec Open DAMIR, plafonné aux montants versés
    const odRosp = lireNaturesHorsCentres(a) / 1000;
    const rospRestant = Object.fromEntries(['mg', 'ms'].map(o => [o, ROSP_DREES[o][i] / 1000
      - lot.filter(x => x.offreur === o && x.modes && x.modes.rosp).reduce((t, x) => t + total(x.modes.rosp), 0)]));
    const ecartRosp = Math.max(0, rospRestant.mg + rospRestant.ms - odRosp);
    const plafond = (verses.msp + verses.cpts) / 1000 - (STRUCTURES.mg.v[i] + STRUCTURES.ms.v[i]) / 1000;
    if (plafond < 0) throw new Error(`exercice coordonné : ${a}, montants versés inférieurs à la ligne de la DREES`);
    const brut = ecartRosp;
    const r = brut > plafond ? plafond / brut : 1;
    const complement = { rosp: arrondi(ecartRosp * r), plafond: arrondi(plafond), brut: arrondi(brut), odRosp: arrondi(odRosp), rospRestant, parOffreur: {} };
    complement.total = complement.rosp;
    const crMg = arrondi(complement.rosp * rospRestant.mg / (rospRestant.mg + rospRestant.ms));
    for (const [o, cr] of [['mg', crMg], ['ms', arrondi(complement.rosp - crMg)]]) {
      complement.parOffreur[o] = cr;
      const crm = arrondi(cr * kM);
      for (const [m, v] of [['msp', crm], ['cpts', arrondi(cr - crm)]]) {
        if (v <= 0) continue;
        morceaux.push({ annee: a, membre: m, offreur: o, sous: null, ligne: 'écart inexpliqué de « ROSP et contrats » des médecins (au plus)', forfait: 'complement',
          financement: { amo: v, etat: 0, amc: 0, menages: 0 }, modes: { rosp: { amo: v, etat: 0, amc: 0, menages: 0 } } });
      }
    }
    const retenu = Object.fromEntries(['msp', 'cpts'].map(m => [m, morceaux.filter(x => x.annee === a && x.membre === m).reduce((t, x) => t + total(x.financement), 0)]));
    const ecart = Object.fromEntries(['msp', 'cpts'].map(m => [m, arrondi(verses[m] / 1000 - retenu[m])]));
    const parMembre = v => {
      const r = {};
      for (const x of v.morceaux) r[x.membre] = (r[x.membre] || 0) + x.dep * v.coef;
      return r;
    };
    details[a] = { coef: c.coef, k: c.k, totalOD: c.totalOD, rfs: c.rfs, p21400: p21400[a], champ2023: parMembre(c), champCour: parMembre(cour), partMsp: kM, verses, statutCpts: cptsEx[a].statut, statutMsp: mspEx[a].statut, ligne, complement, retenu, ecart, cotisations: cotis, partFpmt: pf };
  }
  const membres = {};
  for (const id of Object.keys(MEMBRES)) {
    const par_annee = {}, fourchette = {};
    for (const a of ANNEES) {
      const f = somme(morceaux.filter(x => x.annee === a && x.membre === id).map(x => x.financement));
      par_annee[a] = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, arrondi(v)]));
      const d = details[a];
      if (d.champ2023[id] != null) {
        // bornes des deux variantes ; la valeur centrale (somme arrondie des financeurs) y est toujours comprise
        const v = [d.champ2023[id] / 1000, d.champCour[id] / 1000, total(par_annee[a])];
        fourchette[a] = [arrondi(Math.min(...v)), arrondi(Math.max(...v))];
      }
    }
    membres[id] = { par_annee, ...(Object.keys(fourchette).length ? { fourchette } : {}) };
  }
  const retraits = {}, retraitsSous = {};
  for (const x of morceaux) {
    for (const [cible, cle] of [[retraits, x.offreur], ...(x.sous ? [[retraitsSous, x.sous]] : [])]) {
      const r = (cible[cle] = cible[cle] || {});
      const f = r[x.annee] || (r[x.annee] = { amo: 0, etat: 0, amc: 0, menages: 0 });
      for (const k in f) f[k] = arrondi(f[k] + x.financement[k]);
    }
  }
  return { morceaux, membres, retraits, retraitsSous, details };
}

// Applique le calcul aux offreurs de consommation.json (modifiés en place) :
// retrait financeur par financeur dans les offreurs d'origine, financement
// des membres. Lève une erreur si un retrait rend un montant négatif.
export function appliquerOffreurs(consommation, calc = calculer()) {
  const par = Object.fromEntries(consommation.offreurs.map(o => [o.id, o]));
  for (const [id, r] of Object.entries(calc.retraits)) {
    const o = par[id];
    if (!o) throw new Error(`exercice coordonné : offreur ${id} inconnu`);
    for (const a of ANNEES) {
      const f = o.financement.par_annee[a];
      for (const k of Object.keys(r[a])) {
        const v = arrondi((f[k] || 0) - r[a][k]);
        if (v < 0) throw new Error(`exercice coordonné : retrait négatif pour ${id} ${a} ${k} (${v})`);
        f[k] = v;
      }
    }
  }
  return calc;
}

// Textes de méthode et de référence.
const fmt = (x, d = 0) => x.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }).replace(/ /g, ' ');
const pct = x => fmt(100 * x, 1) + ' %';
export function methodeRetrait(id, calc) {
  const membres = [...new Set(calc.morceaux.filter(x => x.offreur === id).map(x => x.membre))].map(m => `« ${MEMBRES[m].court} »`);
  const r = calc.retraits[id]['2025'];
  return `Poste de la DREES moins la part estimée des structures d’exercice coordonné (${membres.join(', ')}), retirée financeur par financeur : ${fmt(1000 * total(r))} M€ en 2025. La part de chaque financeur dans le montant retiré est celle d’Open DAMIR (Assurance maladie et complémentaire santé solidaire comptées en Sécurité sociale ; le reste partagé entre complémentaires et ménages comme pour l’ensemble des centres de santé en 2024), l’État recevant pour les centres la part publiée pour leur ensemble${SANS_MENAGES.has(id) ? ' ; reste à charge nul ici : la part des ménages est retirée des complémentaires' : ''}. Méthode : fiche « Structures d’exercice coordonné ».`;
}

export function methodeMembre(id, calc) {
  const d = calc.details;
  if (id === 'msp' || id === 'cpts') {
    const msp = id === 'msp', x = d['2024'];
    const fm = v => fmt(1000 * v);
    const v = msp ? 'maisons de santé' : 'CPTS';
    return `Part de l’accord conventionnel interprofessionnel des ${v} comptée dans la consommation de soins (version prudente) : la ligne « Structures territoriales de santé (CPTS et MSP) » des contrats des généralistes et des spécialistes (DREES, édition 2026), plus au plus l’écart que la ligne « ROSP et contrats » des médecins laisse inexpliqué face à Open DAMIR, après retrait des forfaits des centres de santé (${ANNEES.map(a => `${fm(d[a].complement.total)}\u00a0M€ en ${a}`).join(', ')}, pour les deux accords), plafonné aux montants dus ; le tout partagé entre maisons de santé et CPTS au prorata des montants dus au titre de l’exercice de l’année (ACI des maisons de santé : Assurance Maladie et Cour des comptes ; ACI des CPTS : Open DAMIR par année de soins ; ${pct(msp ? x.partMsp : 1 - x.partMsp)} pour les ${v} en 2024). Les exercices 2025 sont estimés : accord des maisons de santé par sa dernière croissance annuelle, accord des CPTS à un an de recul des paiements. Ce montant est retiré, à CSBM constante, des modes correspondants des généralistes et des spécialistes ; rien n’est pris sur la permanence des soins, le forfait médecin traitant, le SAS, les assistants, l’article 51, les honoraires ni sur les autres professions. Financé par la Sécurité sociale. Le montant dû au titre de l’exercice (${fm(x.verses[id] / 1000)}\u00a0M€ en 2024) est un repère hors champ : l’écart (${fm(x.ecart[id])}\u00a0M€) correspond à une part de l’accord vraisemblablement hors des soins de la CSBM (coordination, projets).`;
  }
  const a = '2025', x = d[a];
  const membre = { cds_medicaux: 'medicaux', cds_dentaires: 'dentaires', cds_infirmiers: 'infirmiers' }[id];
  const t = RFS_2023.medicaux + RFS_2023.dentaires + RFS_2023.infirmiers;
  const desc = {
    cds_medicaux: `actes de médecins, sages-femmes, kinésithérapeutes, auxiliaires et autres actes (biologie, non renseigné : retirés des laboratoires) des centres de santé, plus la part des actes dentaires et infirmiers qui porte leur total à ${pct(CLE_IGAS)} des actes (clé de l’IGAS : part des centres médicaux et polyvalents dans les honoraires des centres en 2021 et 2022 ; ${pct(x.k)} des actes dentaires et infirmiers en ${a}), forfait patientèle médecin traitant, ROSP, aide à l’installation et expérimentations « article 51 » (hors part des centres infirmiers)`,
    cds_dentaires: `actes dentaires des centres de santé, hors la part rattachée aux centres polyvalents (${pct(1 - x.k)} en ${a})`,
    cds_infirmiers: `actes infirmiers des centres de santé, hors la part rattachée aux centres polyvalents (${pct(1 - x.k)} en ${a}), et ${pct(ART51_INF)} des expérimentations « article 51 » des centres (part de 2024)`,
  }[id];
  return `Total officiel des centres de santé : poste p21400 de la DREES (${fmt(x.p21400)} M€ en ${a}). Part du membre estimée sur Open DAMIR (remboursements traités dans l’année, établissements exécutants de catégorie 2206) : ${desc}, plus ${fmt(RFS_2023[membre])}/${t} de la rémunération spécifique des centres (parts de 2023 du rapport « Charges et produits » pour 2025, tableau 22). Montants portés au champ des comptes de la santé par le coefficient p21400 / (actes + forfaits d’Open DAMIR) : ${fmt(x.coef, 4)} en ${a} (prise en charge des cotisations, soins non remboursables, décalage entre soins et remboursements). Financement : Assurance maladie et complémentaire santé solidaire (comptée en Sécurité sociale par la DREES) d’après Open DAMIR, profession par profession ; reste partagé entre complémentaires et ménages comme pour l’ensemble des centres en 2024 (${fmt(PARTAGE_RESTE.amc, 1)} et ${fmt(PARTAGE_RESTE.menages, 1)} % du poste) ; État : ${pct(ETAT_CENTRES)} du montant (part publiée pour l’ensemble des centres en 2024, reconduite), prise sur les actes. Chez l’offreur d’origine, chaque forfait est retiré de son mode de rémunération, et la prise en charge des cotisations des centres (publiée par la DREES jusqu’en 2024 ; 2025 : même part qu’en 2024) du mode « cotisations », au prorata des actes. Fourchette : variante où la rémunération spécifique des centres médicaux et polyvalents suit les montants de la Cour des comptes (57 M€ en 2022, 74 M€ en 2024).`;
}
