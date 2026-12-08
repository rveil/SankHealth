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
//   - MSP et CPTS : lignes de la DREES partagées au prorata des montants
//     versés (2022 : Cour des comptes ; 2024 : Cour des comptes et Open DAMIR).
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
// Part des MSP dans les montants versés : 2021 à 2023, montants de 2022
// (ACI MSP 125 M€, ACI CPTS 105,8 M€, Cour des comptes 2024) ; 2024 et 2025,
// montants de 2024 (ACI MSP 181 M€, Cour des comptes 2026 ; rémunération des
// CPTS 183,1 M€ versés, Open DAMIR).
export const PART_MSP = { '2021': 125 / 230.8, '2022': 125 / 230.8, '2023': 125 / 230.8, '2024': 181 / 364.1, '2025': 181 / 364.1 };

// Membres de la catégorie (identifiant d'offreur).
export const MEMBRES = {
  msp: { libelle: 'Maisons de santé pluriprofessionnelles (ACI)', court: 'Maisons de santé' },
  cpts: { libelle: 'Communautés professionnelles territoriales de santé (ACI)', court: 'CPTS' },
  cds_infirmiers: { libelle: 'Centres de santé infirmiers', court: 'Centres infirmiers' },
  cds_dentaires: { libelle: 'Centres de santé dentaires', court: 'Centres dentaires' },
  cds_medicaux: { libelle: 'Centres de santé médicaux et polyvalents', court: 'Centres médicaux' },
};
export const OFFREURS_SOURCES = ['mg', 'ms', 'sage_femmes', 'mk', 'autres_ps', 'dentistes', 'ide'];
// Offreurs dont le financement ne porte pas de reste à charge publié : la part
// « ménages » de leurs morceaux va aux complémentaires (sages-femmes : reste à
// charge nul après report d'un montant négatif publié, voir importer-drees).
const SANS_MENAGES = new Set(['sage_femmes']);

const lire = f => fs.readFileSync(path.join(RACINE, f), 'utf8');
const arrondi = x => Math.round(x * 1e6) / 1e6;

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

const mul = (v, k) => ({ dep: v.dep * k, amo: v.amo * k, c2s: v.c2s * k });
const forfait = x => ({ dep: x, amo: x, c2s: 0 });

// Répartition des trois membres « centres » pour une année et une variante
// (« 2023 » : retenue ; « cour » : bornes). Renvoie les morceaux en M€ (champ
// Open DAMIR, avant coefficient) et le coefficient de passage au champ.
export function centresAnnee(a, s, aux, p21400, variante = '2023') {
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
  // [membre, offreur, membre de niveau 2 de l'offreur ou null, ligne, montants]
  const m = [
    ['cds_medicaux', 'mg', null, 'actes de médecins généralistes', s.medecin_generaliste],
    ['cds_medicaux', 'mg', null, 'autres actes (biologie, non renseigné)', s.autres],
    ['cds_medicaux', 'mg', null, 'forfait patientèle médecin traitant et ROSP', s.fpmt_rosp],
    ['cds_medicaux', 'mg', null, 'aide à l’installation', s.autres_forfaits],
    ['cds_medicaux', 'mg', null, 'rémunération spécifique', forfait(rfs.medicaux)],
    ['cds_medicaux', 'mg', null, 'expérimentations « article 51 »', forfait(s.article51.dep - artInf)],
    ['cds_medicaux', 'ms', null, 'actes de médecins spécialistes', s.medecin_specialiste],
    // auxiliaires : répartis entre les membres d'autres_ps selon la profession
    // (la synthèse et le détail par profession concordent au dixième de M€)
    ...Object.entries(aux).map(([id, x]) => ['cds_medicaux', 'autres_ps', id, `actes des ${id}`, mul(x, s.auxiliaires_hors_infirmiers.dep / auxTot)]),
    ['cds_medicaux', 'sage_femmes', null, 'actes de sages-femmes', s.sage_femme],
    ['cds_medicaux', 'mk', null, 'actes de masseurs-kinésithérapeutes', s.kinesitherapeute],
    ['cds_medicaux', 'dentistes', null, 'actes dentaires des centres polyvalents', mul(dent, k)],
    ['cds_medicaux', 'ide', null, 'actes infirmiers des centres polyvalents', mul(inf, k)],
    ['cds_dentaires', 'dentistes', null, 'actes dentaires', mul(dent, 1 - k)],
    ['cds_dentaires', 'dentistes', null, 'rémunération spécifique', forfait(rfs.dentaires)],
    ['cds_infirmiers', 'ide', null, 'actes infirmiers', mul(inf, 1 - k)],
    ['cds_infirmiers', 'ide', null, 'rémunération spécifique', forfait(rfs.infirmiers)],
    ['cds_infirmiers', 'ide', null, 'expérimentations « article 51 »', forfait(artInf)],
  ].map(([membre, offreur, sous, ligne, v]) => ({ membre, offreur, sous, ligne, ...v }));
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
export function calculer({ p21400 = lireP21400(), synthese = a => lireSynthese(a), auxiliaires = a => lireAuxiliaires(a) } = {}) {
  const morceaux = [], details = {};
  for (const a of ANNEES) {
    const s = synthese(a), aux = auxiliaires(a);
    const c = centresAnnee(a, s, aux, p21400, '2023');
    const cour = centresAnnee(a, s, aux, p21400, 'cour');
    for (const x of c.morceaux) morceaux.push({ annee: a, membre: x.membre, offreur: x.offreur, sous: x.sous, ligne: x.ligne, financement: financer(x, c.coef, x.offreur) });
    const i = ANNEES.indexOf(a);
    for (const o of ['mg', 'ms']) {
      const v = STRUCTURES[o].v[i] / 1000, kM = PART_MSP[a];
      morceaux.push({ annee: a, membre: 'msp', offreur: o, sous: null, ligne: 'structures territoriales (part des MSP)', financement: { amo: arrondi(v * kM), etat: 0, amc: 0, menages: 0 } });
      morceaux.push({ annee: a, membre: 'cpts', offreur: o, sous: null, ligne: 'structures territoriales (part des CPTS)', financement: { amo: arrondi(v - arrondi(v * kM)), etat: 0, amc: 0, menages: 0 } });
    }
    const parMembre = v => {
      const r = {};
      for (const x of v.morceaux) r[x.membre] = (r[x.membre] || 0) + x.dep * v.coef;
      return r;
    };
    details[a] = { coef: c.coef, k: c.k, totalOD: c.totalOD, rfs: c.rfs, p21400: p21400[a], champ2023: parMembre(c), champCour: parMembre(cour), partMsp: PART_MSP[a] };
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
  return `Poste de la DREES moins la part estimée des structures d’exercice coordonné (${membres.join(', ')}), retirée financeur par financeur : ${fmt(1000 * total(r))} M€ en 2025. La part de chaque financeur dans le montant retiré est celle d’Open DAMIR (Assurance maladie et complémentaire santé solidaire comptées en Sécurité sociale ; le reste partagé entre complémentaires et ménages comme pour l’ensemble des centres de santé en 2024)${SANS_MENAGES.has(id) ? ', reste à charge nul ici : la part des ménages est retirée des complémentaires' : ''}. Méthode : fiche « Structures d’exercice coordonné ».`;
}

export function methodeMembre(id, calc) {
  const d = calc.details;
  if (id === 'msp' || id === 'cpts') {
    return `Total officiel des maisons de santé et des CPTS : lignes « Structures territoriales de santé (CPTS et MSP) » que la DREES range dans les contrats et assimilés des généralistes et des spécialistes (édition 2026). Partage estimé au prorata des montants versés : part des maisons de santé ${pct(d['2021'].partMsp)} de 2021 à 2023 (ACI MSP 125 M€ et ACI CPTS 105,8 M€ en 2022, Cour des comptes), ${pct(d['2024'].partMsp)} en 2024 et 2025 (ACI MSP 181 M€, Cour des comptes ; rémunération des CPTS 183,1 M€ versés en 2024, Open DAMIR). Financé par la Sécurité sociale. Ces montants ne sont qu’une partie des montants versés (repères de la fiche) : la DREES ne dit pas où elle classe le reste.`;
  }
  const a = '2025', x = d[a];
  const membre = { cds_medicaux: 'medicaux', cds_dentaires: 'dentaires', cds_infirmiers: 'infirmiers' }[id];
  const t = RFS_2023.medicaux + RFS_2023.dentaires + RFS_2023.infirmiers;
  const desc = {
    cds_medicaux: `actes de médecins, sages-femmes, kinésithérapeutes, auxiliaires et autres actes des centres de santé, plus la part des actes dentaires et infirmiers qui porte leur total à ${pct(CLE_IGAS)} des actes (clé de l’IGAS : part des centres médicaux et polyvalents dans les honoraires des centres en 2021 et 2022 ; ${pct(x.k)} des actes dentaires et infirmiers en ${a}), forfait patientèle médecin traitant, ROSP, aide à l’installation et expérimentations « article 51 » (hors part des centres infirmiers)`,
    cds_dentaires: `actes dentaires des centres de santé, hors la part rattachée aux centres polyvalents (${pct(1 - x.k)} en ${a})`,
    cds_infirmiers: `actes infirmiers des centres de santé, hors la part rattachée aux centres polyvalents (${pct(1 - x.k)} en ${a}), et ${pct(ART51_INF)} des expérimentations « article 51 » des centres (part de 2024)`,
  }[id];
  return `Total officiel des centres de santé : poste p21400 de la DREES (${fmt(x.p21400)} M€ en ${a}). Part du membre estimée sur Open DAMIR (remboursements traités dans l’année, établissements exécutants de catégorie 2206) : ${desc}, plus ${fmt(RFS_2023[membre])}/${t} de la rémunération spécifique des centres (parts de 2023 du rapport « Charges et produits » pour 2025, tableau 22). Montants portés au champ des comptes de la santé par le coefficient p21400 / (actes + forfaits d’Open DAMIR) : ${fmt(x.coef, 4)} en ${a} (prise en charge des cotisations, soins non remboursables, décalage entre soins et remboursements). Financement : Assurance maladie et complémentaire santé solidaire (comptée en Sécurité sociale par la DREES) d’après Open DAMIR, profession par profession ; reste partagé entre complémentaires et ménages comme pour l’ensemble des centres en 2024 (${fmt(PARTAGE_RESTE.amc, 1)} et ${fmt(PARTAGE_RESTE.menages, 1)} % du poste). Fourchette : variante où la rémunération spécifique des centres médicaux et polyvalents suit les montants de la Cour des comptes (57 M€ en 2022, 74 M€ en 2024).`;
}
