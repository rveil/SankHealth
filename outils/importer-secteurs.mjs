// Médecins libéraux par secteur conventionnel (note docs/lots/medecins-secteurs.md,
// validée par l'auteur le 12 décembre 2026).
//
// Pour chaque membre des offreurs « Médecins spécialistes » (ms) et « Médecins
// généralistes » (mg) et pour chaque année, le script calcule :
//   - parts : part du secteur 1, du secteur 2 Optam et du secteur 2 hors Optam
//     dans le montant du membre (cabinets libéraux ; centres de santé exclus,
//     comme le nœud, qui en est diminué) ;
//   - depassements : part des dépassements d'honoraires dans le montant de
//     chaque secteur ;
//   - cotisations : part de la prise en charge des cotisations (Sécurité
//     sociale, secteur 1 seulement) dans le montant du membre.
// Le site applique ces parts au montant du nœud, financeur par financeur
// (src/secteurs.js) : les montants des nœuds ne changent pas.
//
// Sources (valeurs recopiées ci-dessous avec leur localisation ;
// tests/secteurs.test.mjs vérifie que chacune figure sur sa page) :
//   - DREES, comptes de la santé, édition 2026, fiche 12 (spécialistes) :
//     tableau 2 (montants 2025 par spécialité et par secteur), tableau 5 (part
//     des dépassements dans les honoraires, 2025), tableau 1 (prise en charge
//     des cotisations, 2021 à 2025), graphique 3 (structure par secteur),
//     texte (parts de 2021) ;
//   - même édition, fiche 11 (généralistes) : tableau 4 (secteur 1 et 2,
//     2025), texte (parts de 2024 ; dépassements), graphique 2, tableau 1 ;
//   - data.ameli (jeux « honoraires » et « demographie-secteurs-conventionnels »,
//     extraits de sources/data-ameli/extraits/) : partage Optam / hors Optam du
//     secteur 2 des généralistes, imagerie (radiologues et médecins
//     nucléaires), effectifs par secteur.
//
//   - Open DAMIR (version 0.60.0 ; sources/open-damir/specialites-AAAA.tsv) :
//     taux de remboursement de la Sécurité sociale par spécialité ; évolution
//     du ticket modérateur et des dépassements des spécialistes ;
//   - fiche 4 de la même édition (graphique 4) et tableau 6 de la fiche 12 :
//     part des dépassements des spécialistes payée par les complémentaires en
//     ville.
//
// `node outils/importer-secteurs.mjs` affiche les contrôles ;
// `--ecrire` écrit data/secteurs.json.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { versTexte } from './json.mjs';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const ANNEES = [2021, 2022, 2023, 2024, 2025];
export const SECTEURS = ['s1', 's2o', 's2n'];
export const DATE_CONTROLE = '2026-12-12';
export const DATE_DAMIR = '2026-12-13';
const fr = (x, n) => x.toFixed(n).replace('.', ',');
export const F12 = 'sources/drees-fiches/cns-2026-fiche12-extrait.txt';
export const F11 = 'sources/drees-fiches/cns-2026-fiche11-extrait.txt';
const AMELI = 'sources/data-ameli/extraits/';
export const HONORAIRES = AMELI + 'honoraires-france-2021-2025-toutes-professions.csv';
export const EFFECTIFS = AMELI + 'effectifs-secteurs-conventionnels-france-2020-2025.csv';

// ---------------------------------------------------------------------------
// Valeurs lues dans les fiches de la DREES. Chaque relevé : fichier, page du
// PDF, libellé de la ligne, valeurs dans l'ordre de la ligne imprimée.
// ---------------------------------------------------------------------------

// Fiche 12, tableau 2 (p. 3 du PDF) : cabinets secteur 1, secteur 2 Optam,
// secteur 2 hors Optam, centres de santé, total (M€, 2025).
export const TABLEAU2 = {
  spec_ophtalmologie: { libelle: 'Ophtalmologie', v: [402, 573, 1051, 281, 2307] },
  spec_cardiologie: { libelle: 'Pathologie cardio-vasculaire et', v: [1074, 343, 218, 39, 1674] },
  spec_radiotherapie: { libelle: 'Oncologie radiothérapeute et', v: [1016, 239, 23, 0, 1278] },
  spec_gynecologie: { libelle: 'Gynécologie obstétrique et', v: [176, 437, 350, 30, 992] },
  spec_psychiatrie: { libelle: 'Psychiatrie', v: [420, 197, 290, 20, 927] },
  spec_orl: { libelle: 'Oto-rhino-laryngologie', v: [121, 163, 207, 30, 521] },
  spec_pediatrie: { libelle: 'Pédiatrie et psychiatrie de l', v: [194, 174, 126, 17, 512] },
  spec_dermatologie: { libelle: 'Dermato-vénérologie', v: [192, 92, 188, 21, 493] },
  spec_orthopedie: { libelle: 'Chirurgie orthopédique et trau', v: [38, 227, 213, 3, 481] },
  spec_anesthesie: { libelle: 'Anesthésie, réanimation', v: [90, 137, 114, 0, 342] },
  total: { libelle: 'Total médecins spécialistes', v: [4579, 3339, 3356, 510, 11784] },
};
// Fiche 12, tableau 5 (p. 7 du PDF) : part des dépassements dans les
// honoraires (%), centres de santé et cabinets secteur 1, cabinets secteur 2
// Optam, cabinets secteur 2 hors Optam, ensemble (2025).
export const TABLEAU5 = {
  spec_ophtalmologie: { libelle: 'Ophtalmologie', v: [1.9, 28.7, 39.7, 26.5] },
  spec_cardiologie: { libelle: 'Pathologie cardio-vasculaire', v: [1.1, 15.0, 35.7, 8.7] },
  spec_radiotherapie: { libelle: 'Oncologie radiothérapeute et radiothérapie', v: [0.0, 3.8, 18.0, 1.1] },
  spec_gynecologie: { libelle: 'Gynécologie obstétrique et médicale', v: [3.2, 27.0, 48.3, 30.2] },
  spec_psychiatrie: { libelle: 'Psychiatrie et neuropsychiatrie', v: [2.0, 23.5, 50.3, 22.4] },
  spec_orl: { libelle: 'Oto-rhino-laryngologie', v: [2.1, 20.2, 34.7, 21.2] },
  spec_pediatrie: { libelle: 'Pédiatrie et psychiatrie', v: [1.7, 21.5, 47.4, 20.4] },
  spec_dermatologie: { libelle: 'Dermato-vénérologie', v: [4.4, 20.5, 42.6, 22.7] },
  spec_orthopedie: { libelle: 'Chirurgie orthopédique et traumatologie', v: [4.6, 24.9, 40.7, 30.6] },
  spec_anesthesie: { libelle: 'Anesthésie, réanimation', v: [3.0, 26.9, 36.4, 24.7] },
  total: { libelle: 'Ensemble des médecins spécialistes', v: [1.4, 21.3, 41.3, 19.0] },
};
// Fiche 12, tableau 1 (p. 1 du PDF) : soins des spécialistes et prise en
// charge des cotisations, 2021 à 2025 (M€ ; la ligne imprimée commence par 2015).
export const TABLEAU1_SPE = {
  total: { libelle: 'Soins des médecins spécialistes', v: [9526, 10012, 10624, 11255, 11784], decalage: 1 },
  cotisations: { libelle: 'Prise en charge des cotisations', v: [403, 437, 386, 401, 336], decalage: 1 },
};
// Fiche 11, tableau 1 (p. 1 du PDF) : soins des généralistes et prise en
// charge des cotisations, 2021 à 2025 (M€).
export const TABLEAU1_MG = {
  total: { libelle: 'généralistes', v: [10361, 10778, 10846, 11391, 12072], decalage: 1 },
  cotisations: { libelle: '', v: [737, 808, 687, 720, 722], decalage: 1 },
};
// Fiche 11, tableau 4 (p. 4 du PDF) : cabinets secteur 1, cabinets secteur 2,
// centres de santé, total (M€, 2025).
export const TABLEAU4_MG = {
  mg_hors_mep: { libelle: 'Médecine générale', v: [10275, 512, 626, 11413] },
  mg_mep: { libelle: 'Médecins à expertise particulière', v: [547, 112, 0, 659] },
};
// Textes et graphiques (parts en %), avec la phrase qui les porte.
export const TEXTES = {
  // fiche 12, p. 2 : « En 2021, les cabinets libéraux de médecins en secteur 1
  // représentaient 45 % des dépenses, les cabinets libéraux de secteur 2
  // signataires de l'Optam 23 % »
  spe_2021_s1: { fichier: F12, page: 2, motif: /secteur 1 représentaient 45 % des dé/, v: 45 },
  spe_2021_s2o: { fichier: F12, page: 2, motif: /tam 23 %\./, v: 23 },
  // fiche 12, p. 5 : part du secteur 2 « (57 % en 2025, contre 52 % en 2021) »
  spe_2021_s2: { fichier: F12, page: 5, motif: /\(57 % en 2025, contre 52 % en 2021\)/, v: 52 },
  // fiche 12, p. 5 : graphique 3, structure de la dépense par secteur (contrats
  // et assimilés : 4 % en secteur 1, 3 % en secteur 2 ; cotisations : 6 % en
  // secteur 1) ; centres de santé : cotisations 10 % (p. 4, texte)
  spe_contrats_s1: { fichier: F12, page: 5, motif: /90\s+4\s+10/, v: 4 },
  spe_cotisations_s1: { fichier: F12, page: 5, motif: /100\s+4\n\s+6\s+3/, v: 6 },
  spe_contrats_s2: { fichier: F12, page: 5, motif: /100\s+4\n\s+6\s+3/, v: 3 },
  spe_cotisations_cds: { fichier: F12, page: 4, motif: /secteur 1, représente 10 % des dépenses en centre/, v: 10 },
  // fiche 11, p. 2 : 2024, secteur 1 91 %, centres de santé 5 %, secteur 2 4 %
  mg_2024_s1: { fichier: F11, page: 2, motif: /En 2024, 91 % de la dépense de soins courants/, v: 91 },
  mg_2024_cds: { fichier: F11, page: 2, motif: /sentent 5 % de cette dépense/, v: 5 },
  mg_2024_s2: { fichier: F11, page: 2, motif: /médecins généralistes de secteur 2 représentent 4 %/, v: 4 },
  // fiche 11, p. 3 : graphique 2 (2024) : secteur 1 : contrats 19 %, cotisations
  // 6 % ; secteur 2 : contrats 17 % ; centres de santé : cotisations 10 % (p. 2)
  mg_contrats_s1: { fichier: F11, page: 3, motif: /80\s+19\s/, v: 19 },
  mg_cotisations_s1: { fichier: F11, page: 3, motif: /100\s+2\s+3\n\s+6\s+6/, v: 6 },
  mg_contrats_s2: { fichier: F11, page: 3, motif: /90\s+17/, v: 17 },
  mg_cotisations_cds: { fichier: F11, page: 2, motif: /10 % de la dépense de soins\s/, v: 10 },
  // fiche 11, p. 4 : dépassements « 30,9 % de leurs honoraires en 2025 »
  // (secteur 2) et « 0,6 % » (secteur 1)
  mg_dep_s2: { fichier: F11, page: 4, motif: /représentent 30,9 % de leurs honoraires en/, v: 30.9 },
  mg_dep_s1: { fichier: F11, page: 4, motif: /\(0,6 %\)\./, v: 0.6 },
};

const lire = f => fs.readFileSync(path.join(RACINE, f), 'utf8');

// Page n d'un extrait (« ===== Page n du PDF ===== »).
export function page(texte, n) {
  const parts = texte.split(/^===== Page (\d+) du PDF =====\n/m);
  for (let i = 1; i < parts.length; i += 2) if (+parts[i] === n) return parts[i + 1];
  throw new Error(`page ${n} absente`);
}
// Nombre au format imprimé (« 1 074 », « 28,7 », « 0,0 »).
const imprime = (x, decimales) => {
  const s = decimales ? x.toFixed(decimales).replace('.', ',') : String(Math.round(x));
  return s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
};
// La page contient-elle une ligne portant ces valeurs, dans l'ordre, près du
// libellé (même ligne ou deux lignes au-dessus) ? decalage : nombre de
// valeurs imprimées avant la première relevée (année 2015 des tableaux 1).
export function ligneTrouvee(textePage, { libelle, v, decalage = 0 }, decimales = 0) {
  const nb = v.map(x => imprime(x, decimales).replace(/ /g, '\\s')).join('\\s+');
  const motif = new RegExp((decalage ? '(?:[\\d\\s]+?\\s)' : '(?:^|\\s)') + nb + '(?:\\s|$)');
  const lignes = textePage.split('\n');
  return lignes.some((l, i) => motif.test(l) && (!libelle || [i, i - 1, i - 2].some(j => j >= 0 && lignes[j].includes(libelle))));
}

// ---------------------------------------------------------------------------
// data.ameli
// ---------------------------------------------------------------------------
function csv(f) {
  const [tete, ...lignes] = lire(f).trim().split('\n');
  const cols = tete.split(';');
  return lignes.map(l => Object.fromEntries(l.split(';').map((x, i) => [cols[i], x])));
}
const nombre = x => (x === '' || x === 'NC' ? null : Number(x));
export function honoraires() {
  const r = {};
  for (const l of csv(HONORAIRES)) r[`${l.annee}|${l.profession_sante}`] = {
    base: nombre(l.hono_sans_depassement_totaux) / 1e9, dep: nombre(l.depassements_totaux) / 1e9,
    t: nombre(l.taux_depassement_s2), tn: nombre(l.taux_depassement_s2_non_optam), to: nombre(l.taux_depassement_s2_optam),
  };
  return r;
}
export function effectifs() {
  const r = {};
  const code = { 1: 's1', 3: 's2o', 4: 's2n', 5: 's3' };
  for (const l of csv(EFFECTIFS)) {
    const k = `${l.annee}|${l.profession_sante}`;
    (r[k] = r[k] || {})[code[l.secteur_conventionnel]] = Number(l.effectif);
  }
  return r;
}
// Piste data.ameli (note, § 3) pour un ensemble de catégories : base du
// secteur 2 = dépassements ÷ taux du secteur 2 ; part hors Optam de cette base
// = (taux S2 − taux Optam) ÷ (taux hors Optam − taux Optam) ; secteur 1 par
// différence. Renvoie bases, dépassements et montants (Md€) par secteur.
export function piste(H, annee, categories) {
  const r = { base: { s1: 0, s2o: 0, s2n: 0 }, dep: { s1: 0, s2o: 0, s2n: 0 }, honoraires: 0 };
  for (const c of categories) {
    const h = H[`${annee}|${c}`];
    if (!h) throw new Error(`data.ameli : ${c} ${annee} absent`);
    const bs2 = h.dep / h.t, w = (h.t - h.to) / (h.tn - h.to), bn = bs2 * w;
    if (!(w >= 0 && w <= 1 && bs2 <= h.base)) throw new Error(`data.ameli : ${c} ${annee} instable`);
    r.base.s1 += h.base - bs2; r.base.s2o += bs2 - bn; r.base.s2n += bn;
    r.dep.s2o += (bs2 - bn) * h.to; r.dep.s2n += bn * h.tn;
    r.honoraires += h.base + h.dep;
  }
  r.montant = Object.fromEntries(SECTEURS.map(s => [s, r.base[s] + r.dep[s]]));
  return r;
}
const normer = o => { const t = SECTEURS.reduce((s, k) => s + o[k], 0); return Object.fromEntries(SECTEURS.map(k => [k, o[k] / t])); };
const arrondi = (x, n = 6) => Math.round(x * 10 ** n) / 10 ** n;
const arrondir = o => Object.fromEntries(Object.entries(o).map(([k, x]) => [k, arrondi(x)]));

// Catégories data.ameli
const CAT_SPE = 'Ensemble des médecins spécialistes (hors généralistes)';
const CAT_MG = { mg_hors_mep: 'Médecins généralistes (hors médecins à expertise particulière - MEP)', mg_mep: 'Médecins généralistes à expertise particulière (MEP)' };
const CAT_IMAGERIE = ['Radiologues', 'Médecins nucléaires'];
// Effectifs : catégories data.ameli de chaque membre (chirurgie orthopédique :
// tous les chirurgiens, que data.ameli ne détaille pas).
export const CAT_EFFECTIFS = {
  agg_med: ['Ensemble des médecins'],
  ms: [CAT_SPE],
  mg: [CAT_MG.mg_hors_mep, CAT_MG.mg_mep],
  mg_hors_mep: [CAT_MG.mg_hors_mep], mg_mep: [CAT_MG.mg_mep],
  spec_ophtalmologie: ['Ophtalmologues'], spec_cardiologie: ['Cardiologues', 'Médecins vasculaires'], spec_radiotherapie: ['Radiothérapeutes'],
  spec_gynecologie: ['Gynécologues médicaux et obstétriciens'], spec_psychiatrie: ['Psychiatres'], spec_orl: ['Oto-rhino-laryngologistes'],
  spec_pediatrie: ['Pédiatres'], spec_dermatologie: ['Dermatologues'], spec_orthopedie: ['Chirurgiens'], spec_anesthesie: ['Anesthésistes-réanimateurs'],
  imagerie: CAT_IMAGERIE,
};

// ---------------------------------------------------------------------------
// Open DAMIR (version 0.60.0) : taux de remboursement de la Sécurité sociale
// par spécialité de l'exécutant, cabinets libéraux (exécutant sans
// établissement, ETE_CAT_SNDS 9999 ; statut libéral), année de soins égale à
// l'année de traitement. Agrégats : sources/open-damir/specialites-AAAA.tsv
// (agreger-specialites.awk, consolider-specialites.py).
// ---------------------------------------------------------------------------
export const DAMIR = a => `sources/open-damir/specialites-${a}.tsv`;
// spécialités Open DAMIR (PSE_SPE_SNDS, 27 codes regroupés) de chaque membre ;
// la radiothérapie n'a pas de code propre (pas de mesure) ; la chirurgie
// orthopédique est approchée par toute la chirurgie (code 4)
export const CODES_DAMIR = {
  spec_ophtalmologie: ['15'], spec_cardiologie: ['3'], spec_gynecologie: ['7'], spec_psychiatrie: ['33'], spec_orl: ['11'],
  spec_pediatrie: ['12'], spec_dermatologie: ['5'], spec_orthopedie: ['4'], spec_anesthesie: ['2'], imagerie: ['6'],
  mg_hors_mep: ['1'], mg_mep: ['1'],
};
// hors champ des spécialistes des comptes de la santé : généralistes,
// stomatologie et dentistes (soins dentaires), biologie et anatomo-cytopathologie
// (laboratoires), non renseignée ou inconnue
const HORS_SPE = ['1', '18', '36', '37', '38', '0', '99'];
CODES_DAMIR['autres.ms'] = ['2', '3', '4', '5', '6', '7', '8', '9', '11', '12', '13', '14', '15', '31', '32', '33', '34', '35', '42', '80']
  .filter(c => !Object.entries(CODES_DAMIR).some(([id, cs]) => id.startsWith('spec_') || id === 'imagerie' ? cs.includes(c) : false));
export const APPROCHES = { spec_orthopedie: 'toute la chirurgie (code « 4 Chirurgie » d’Open DAMIR, qui ne détaille pas la chirurgie orthopédique)' };
export function lireDamir(a) {
  const [tete, ...lignes] = lire(DAMIR(a)).trim().split('\n');
  const cols = tete.split('\t');
  return lignes.map(l => { const v = l.split('\t'); return Object.fromEntries(cols.map((c, i) => [c, i >= 7 ? Number(v[i]) : v[i]])); });
}
// agrégats d'un ensemble de codes : base, dépassements, dépense, remboursements
// de la Sécurité sociale (régimes de base et C2S ; AME et part complémentaire
// de l'ACS retirées), base remboursée à 100 %
export function damir(L, a, codes, { groupes = ['ville'], statuts = ['1'] } = {}) {
  const r = { base: 0, depassement: 0, depense: 0, securite_sociale: 0, base_100: 0, base_ald: 0 };
  for (const l of L) {
    if (l.soins !== String(a) || !groupes.includes(l.groupe_ete) || !codes.includes(l.PSE_SPE_SNDS)) continue;
    if (l.groupe_ete !== 'cds' && !statuts.includes(l.PSE_STJ_SNDS)) continue;
    r.base += l.base; r.depassement += l.depassement; r.depense += l.depense;
    r.securite_sociale += l.rembourse_amo + l.rembourse_c2s - l.rembourse_ame - l.part_oc_acs;
    if (l.PRS_REM_TAU === '100') r.base_100 += l.base;
    if (['41', '42', '43', '44', '45', '46'].includes(l.EXO_MTF)) r.base_ald += l.base;
  }
  return r;
}
// années dont les agrégats Open DAMIR sont dans le dépôt ; les autres sont
// interpolées entre les années mesurées qui les encadrent (statut estimé)
export const anneesDamir = () => ANNEES.filter(a => fs.existsSync(path.join(RACINE, DAMIR(a))));
// contrôle : dépense des cabinets libéraux d'Open DAMIR rapportée à celle de la
// DREES (fiche 12, tableau 2, 2025, trois secteurs) ; hors de [0,8 ; 1,2],
// la spécialité est signalée (note de méthode, point d'écart)
export function controleDamir(R = remboursements()) {
  const r = {};
  for (const id of Object.keys(CODES_DAMIR)) if (TABLEAU2[id]) r[id] = R[id][2025].depense / 1e6 / (TABLEAU2[id].v[0] + TABLEAU2[id].v[1] + TABLEAU2[id].v[2]);
  return r;
}
// Forfaits et contrats des médecins (décision de l'auteur du 13 décembre 2026,
// version 0.61.0) : natures de prestation versées entièrement par la Sécurité
// sociale, hors actes ; libellés du lexique Open DAMIR. Comptées à part, pour la
// Sécurité sociale, et retirées du taux de remboursement des actes. Les natures
// sans libellé dans le lexique (2021) restent avec les actes.
export const NATURES_FORFAITS = {
  1145: 'ROSP', 1146: 'ROSP', 1180: 'ROSP', 1181: 'ROSP (médecin traitant de l’enfant)',
  1173: 'forfait patientèle médecin traitant', 1178: 'forfait structure', 1179: 'forfait structure (complément)',
  1148: 'rémunération forfaitaire par consultation pour le suivi', 1150: 'rémunération des praticiens territoriaux de médecine générale',
  1169: 'rémunération pour certificat de décès', 1177: 'aide financière maternité, paternité, adoption', 1195: 'fonds pour l’innovation',
  1640: 'aide à l’installation (CAIM)', 1646: 'aide forfaitaire (COSCOM)', 1647: 'contrat démographique',
  1981: 'forfait IVG', 3329: 'forfait médicament IVG',
  1991: 'régulation', 1992: 'permanence des soins', 1993: 'permanence des soins', 1994: 'permanence des soins', 1995: 'permanence des soins',
  1996: 'permanence des soins', 1997: 'permanence des soins', 1998: 'permanence des soins', 1999: 'permanence des soins',
  4396: 'prime de responsabilité civile des spécialistes', 4397: 'prime d’accréditation des spécialistes',
};
export const NATURES = a => `sources/open-damir/natures-medecins-${a}.tsv`;
export function lireNatures(a) {
  const [tete, ...lignes] = lire(NATURES(a)).trim().split('\n');
  const cols = tete.split('\t');
  return lignes.map(l => { const v = l.split('\t'); return Object.fromEntries(cols.map((c, i) => [c, i >= 5 ? Number(v[i]) : v[i]])); });
}
// actes (soins de l'année, natures hors forfaits) et forfaits (versés dans
// l'année, quelle que soit l'année de soins : la ROSP et le forfait structure
// sont payés l'année suivante) d'un ensemble de spécialités, cabinets libéraux
export function actesForfaits(N, a, codes) {
  const r = { base: 0, securite_sociale: 0, depense: 0, forfaits: 0 };
  for (const l of N) {
    if (l.groupe_ete !== 'ville' || l.PSE_STJ_SNDS !== '1' || !codes.includes(l.PSE_SPE_SNDS)) continue;
    const ss = l.rembourse_amo + l.rembourse_c2s - l.rembourse_ame - l.part_oc_acs;
    if (l.PRS_NAT in NATURES_FORFAITS) { r.forfaits += ss; continue; }
    if (l.soins !== String(a)) continue;
    r.base += l.base; r.securite_sociale += ss; r.depense += l.depense;
  }
  return { ...r, taux_actes: r.securite_sociale / r.base, part_forfaits: r.forfaits / (r.depense + r.forfaits) };
}
export function remboursements() {
  const res = {};
  const mesurees = anneesDamir();
  for (const a of mesurees) {
    const L = lireDamir(a);
    const NT = lireNatures(a);
    for (const [id, codes] of Object.entries(CODES_DAMIR)) {
      const x = damir(L, a, codes), af = actesForfaits(NT, a, codes);
      (res[id] = res[id] || {})[a] = { ...x, taux_securite_sociale: x.securite_sociale / x.base, part_exoneree: x.base_100 / x.base, part_ald: x.base_ald / x.base,
        taux_actes: af.taux_actes, part_forfaits: af.part_forfaits, forfaits: af.forfaits };
    }
    // ensemble des spécialistes du champ des comptes de la santé (cabinets
    // libéraux et centres de santé) : ticket modérateur et participations
    // (base − Sécurité sociale), pour la part des complémentaires
    const spe = [...new Set(Object.entries(CODES_DAMIR).filter(([id]) => id !== 'imagerie' && !id.startsWith('mg')).flatMap(([, c]) => c))].filter(c => c !== '6');
    const x = damir(L, a, spe, { groupes: ['ville', 'cds'] });
    (res.ensemble_spe = res.ensemble_spe || {})[a] = { ...x, reste: x.base - x.securite_sociale };
  }
  for (const a of ANNEES.filter(a => !mesurees.includes(a))) {
    const av = Math.max(...mesurees.filter(b => b < a)), ap = Math.min(...mesurees.filter(b => b > a));
    if (!isFinite(av) || !isFinite(ap)) throw new Error(`Open DAMIR : ${a} ni mesurée ni encadrée`);
    const t = (a - av) / (ap - av);
    for (const id of Object.keys(res)) res[id][a] = { ...Object.fromEntries(Object.keys(res[id][av]).map(k => [k, res[id][av][k] + t * (res[id][ap][k] - res[id][av][k])])), interpolee: [av, ap] };
  }
  return res;
}

// Part des dépassements des spécialistes payée par les complémentaires, en
// ville seulement (version 0.60.0). Méthode de la DREES et du HCAAM (rapport
// d'octobre 2025, annexe 4) : les complémentaires paient d'abord le ticket
// modérateur, puis les dépassements ; elles ne paient ni participations
// forfaitaires ni franchises. Part = (complémentaires − ticket modérateur) ÷
// dépassements, sur le champ des soins de spécialistes en ville (cabinets et
// centres de santé, radiologues exclus).
//   - 2025 : comptes de la santé, édition 2026 : complémentaires (fiche 12,
//     tableau 6), ticket modérateur et dépassements (fiche 4, graphique 4 ;
//     fiche 12, texte) ;
//   - 2021 à 2024 : complémentaires du jeu cns_financement (même édition) ;
//     ticket modérateur et dépassements de 2025 ramenés à l'année par leur
//     évolution dans Open DAMIR (base moins remboursement de la Sécurité
//     sociale ; dépassements), même champ.
export const F04 = 'sources/drees-fiches/cns-2026-fiche04-extrait.txt';
export const TEXTES_OC = {
  // fiche 4, p. 6 : graphique 4, « Soins de médecins spécialistes » : ticket
  // modérateur 1,3 ; dépassements 2,1 ; total 3,8 (Md€, 2025)
  tm_dep_2025: { fichier: F04, page: 6, motif: /Soins de médecins spécialistes\s+1,3\s+2,1\s+3,8/, tm: 1.3, dep: 2.1, total: 3.8 },
  // fiche 12, p. 5 : « dépassements … en ville sont de 2,1 milliards d’euros en 2025 »
  dep_2025: { fichier: F12, page: 5, motif: /en ville sont de 2,1 milliards d’euros en 2025/, v: 2.1 },
  // fiche 12, p. 7 : tableau 6, complémentaires 2 349 M€, ménages 1 450 M€ (2025)
  oc_2025: { fichier: F12, page: 7, motif: /Organismes complémentaires\s+2 349\s+19,9/, v: 2349 },
  menages_2025: { fichier: F12, page: 7, motif: /Ménages\s+1 450\s+12,3/, v: 1450 },
};
const CNS = 'sources/drees/cns_financement-2021-2025.csv';
export function complementairesVille() {
  const r = {};
  for (const l of csv(CNS)) if (l.poste === 'p21120_p21412' && ['f200', 'f300'].includes(l.financeur)) (r[l.annee] = r[l.annee] || {})[l.financeur] = Number(l.montant) / 1e9;
  return r;
}
export function partComplementaires(R = remboursements()) {
  const T = TEXTES_OC, cns = complementairesVille(), e = R.ensemble_spe;
  const res = {};
  for (const a of ANNEES) {
    const tm = T.tm_dep_2025.tm * e[a].reste / e[2025].reste;
    const dep = T.dep_2025.v * e[a].depassement / e[2025].depassement;
    const oc = cns[a].f200, men = cns[a].f300;
    res[a] = { oc, menages: men, tm, dep, part: (oc - tm) / dep };
  }
  return res;
}

// ---------------------------------------------------------------------------
// Calcul
// ---------------------------------------------------------------------------
const SPECIALITES = Object.keys(TABLEAU2).filter(k => k !== 'total');
const pct = x => x / 100;

export function calculer() {
  const H = honoraires();
  const T = TEXTES;
  const res = {}; // id → annee → { parts, depassements, cotisations, statut, methode }
  const pose = (id, a, x) => { (res[id] = res[id] || {})[a] = x; };

  // --- Spécialistes hors imagerie ---
  const cab = v => ({ s1: v[0], s2o: v[1], s2n: v[2] });
  const lignes = Object.fromEntries(SPECIALITES.map(id => [id, cab(TABLEAU2[id].v)]));
  const total25 = cab(TABLEAU2.total.v);
  lignes['autres.ms'] = Object.fromEntries(SECTEURS.map(s => [s, total25[s] - SPECIALITES.reduce((x, id) => x + lignes[id][s], 0)]));
  // parts des honoraires dans le montant de chaque secteur (graphique 3)
  const honSpe = { s1: 1 - pct(T.spe_contrats_s1.v) - pct(T.spe_cotisations_s1.v), s2o: 1 - pct(T.spe_contrats_s2.v), s2n: 1 - pct(T.spe_contrats_s2.v) };
  // dépassements (M€, 2025) par ligne et par secteur ; « Autres » : reste de l'ensemble
  const depLigne = {};
  for (const id of SPECIALITES) depLigne[id] = Object.fromEntries(SECTEURS.map((s, i) => [s, lignes[id][s] * honSpe[s] * pct(TABLEAU5[id].v[i])]));
  const depTotal = Object.fromEntries(SECTEURS.map((s, i) => [s, total25[s] * honSpe[s] * pct(TABLEAU5.total.v[i])]));
  depLigne['autres.ms'] = Object.fromEntries(SECTEURS.map(s => [s, depTotal[s] - SPECIALITES.reduce((x, id) => x + depLigne[id][s], 0)]));
  // cotisations : part du montant ; part des centres de santé retirée au poids de 2025
  const cdsSpe = TABLEAU2.total.v[3];
  const kSpe = 1 - pct(T.spe_cotisations_cds.v) * cdsSpe / TABLEAU1_SPE.cotisations.v[4];
  const cotSpe = a => kSpe * TABLEAU1_SPE.cotisations.v[ANNEES.indexOf(a)] / TABLEAU1_SPE.total.v[ANNEES.indexOf(a)];
  // parts globales (cabinets) : 2021 (texte), 2025 (tableau 2), interpolées entre les deux
  const p21 = normer({ s1: T.spe_2021_s1.v, s2o: T.spe_2021_s2o.v, s2n: T.spe_2021_s2.v - T.spe_2021_s2o.v });
  const p25 = normer(total25);
  const cible = a => { const t = (a - 2021) / 4; return Object.fromEntries(SECTEURS.map(s => [s, p21[s] + t * (p25[s] - p21[s])])); };
  // coefficients par secteur, communs aux lignes, ajustés pour retrouver la cible (poids : montants 2025)
  const ids = [...SPECIALITES, 'autres.ms'];
  const coefficients = a => {
    const T2 = cible(a); let k = { s1: 1, s2o: 1, s2n: 1 };
    const W = ids.reduce((x, id) => x + SECTEURS.reduce((y, s) => y + lignes[id][s], 0), 0);
    for (let i = 0; i < 500; i++) {
      const agg = { s1: 0, s2o: 0, s2n: 0 };
      for (const id of ids) {
        const w = SECTEURS.reduce((y, s) => y + lignes[id][s], 0), d = SECTEURS.reduce((y, s) => y + lignes[id][s] * k[s], 0);
        for (const s of SECTEURS) agg[s] += w * lignes[id][s] * k[s] / d / W;
      }
      k = Object.fromEntries(SECTEURS.map(s => [s, k[s] * T2[s] / agg[s]]));
    }
    return k;
  };
  for (const a of ANNEES) {
    const k = a === 2025 ? { s1: 1, s2o: 1, s2n: 1 } : coefficients(a);
    for (const id of ids) {
      const parts = normer(Object.fromEntries(SECTEURS.map(s => [s, lignes[id][s] * k[s]])));
      const depassements = Object.fromEntries(SECTEURS.map(s => [s, lignes[id][s] > 0 ? depLigne[id][s] / lignes[id][s] : 0]));
      pose(id, a, { parts, depassements, cotisations: cotSpe(a), statut: a === 2025 ? 'calcule' : 'estime' });
    }
  }

  // --- Imagerie (radiologues et médecins nucléaires, data.ameli) ---
  for (const a of ANNEES) {
    const p = piste(H, a, CAT_IMAGERIE);
    const montant = p.montant, m = SECTEURS.reduce((x, s) => x + montant[s], 0);
    // dépassements rapportés au montant du secteur dans data.ameli ; secteur 1 :
    // taux de l'ensemble des spécialistes (DREES, tableau 5), data.ameli ne le publiant pas
    const depassements = { s1: pct(TABLEAU5.total.v[0]), s2o: p.dep.s2o / montant.s2o, s2n: p.dep.s2n / montant.s2n };
    pose('imagerie', a, { parts: normer(montant), depassements, cotisations: 0, statut: 'estime', honoraires: m });
  }

  // --- Généralistes ---
  const s2Total25 = (TABLEAU4_MG.mg_hors_mep.v[1] + TABLEAU4_MG.mg_mep.v[1]) / (TABLEAU4_MG.mg_hors_mep.v[0] + TABLEAU4_MG.mg_mep.v[0] + TABLEAU4_MG.mg_hors_mep.v[1] + TABLEAU4_MG.mg_mep.v[1]);
  const s2Total24 = T.mg_2024_s2.v / (T.mg_2024_s1.v + T.mg_2024_s2.v);
  // 2021 à 2023 (version 0.57.0, décision de l'auteur : interpoler) : part de
  // 2021 tirée des honoraires de data.ameli, recalée sur le champ de la DREES
  // par le rapport mesuré en 2024, année publiée la plus proche ; 2022 et 2023
  // interpolées entre 2021 et 2024. Le rapport de 2025 (tableau 4, valeurs
  // exactes) diffère nettement de celui de 2024 (texte, pourcentages arrondis) :
  // écart signalé dans la note de méthode.
  const s2Piste = a => { const m = piste(H, a, Object.values(CAT_MG)).montant; return (m.s2o + m.s2n) / (m.s1 + m.s2o + m.s2n); };
  const s2Total21 = s2Piste(2021) * s2Total24 / s2Piste(2024);
  const s2TotalAnnee = a => (a === 2025 ? s2Total25 : a === 2024 ? s2Total24 : s2Total21 + (a - 2021) / 3 * (s2Total24 - s2Total21));
  const honMg = { s1: 1 - pct(T.mg_contrats_s1.v) - pct(T.mg_cotisations_s1.v), s2: 1 - pct(T.mg_contrats_s2.v) };
  const cdsMg = TABLEAU4_MG.mg_hors_mep.v[2] + TABLEAU4_MG.mg_mep.v[2];
  const kMg = 1 - pct(T.mg_cotisations_cds.v) * cdsMg / TABLEAU1_MG.cotisations.v[4];
  const cotMg = a => kMg * TABLEAU1_MG.cotisations.v[ANNEES.indexOf(a)] / TABLEAU1_MG.total.v[ANNEES.indexOf(a)];
  for (const a of ANNEES) {
    // part Optam du secteur 2 et taux de dépassement Optam / hors Optam : data.ameli,
    // ramenés au taux publié par la DREES pour l'ensemble du secteur 2
    const pistes = Object.fromEntries(Object.entries(CAT_MG).map(([id, c]) => [id, piste(H, a, [c])]));
    for (const id of Object.keys(CAT_MG)) {
      const l = TABLEAU4_MG[id].v, s2_25 = l[1] / (l[0] + l[1]);
      const s2 = a === 2025 ? s2_25 : s2_25 * s2TotalAnnee(a) / s2Total25;
      const p = pistes[id], o = p.montant.s2o / (p.montant.s2o + p.montant.s2n);
      const parts = { s1: 1 - s2, s2o: s2 * o, s2n: s2 * (1 - o) };
      const ho = p.dep.s2o / p.montant.s2o, hn = p.dep.s2n / p.montant.s2n; // part des dépassements dans les honoraires
      const hS2 = o * ho + (1 - o) * hn, f = pct(T.mg_dep_s2.v) / hS2;
      const depassements = { s1: pct(T.mg_dep_s1.v) * honMg.s1, s2o: ho * f * honMg.s2, s2n: hn * f * honMg.s2 };
      pose(id, a, { parts, depassements, cotisations: cotMg(a), statut: 'estime' });
    }
  }
  return { res, controles: { p21, p25, cible, depTotal, honSpe, honMg, kSpe, kMg, mgS2: { 2021: s2Total21, 2024: s2Total24, 2025: s2Total25, rapport2024: s2Total24 / s2Piste(2024), rapport2025: s2Total25 / s2Piste(2025) } } };
}

// ---------------------------------------------------------------------------
// Fichier data/secteurs.json
// ---------------------------------------------------------------------------
const REF_F12 = 'DREES, Les dépenses de santé en 2025 (édition 2026), fiche 12 « Les soins des médecins spécialistes » : tableau 2 (p. 3 du PDF de la fiche), tableau 5 (p. 7), tableau 1 (p. 1), graphique 3 (p. 5), texte (p. 2, 4 et 5). Extrait conservé dans sources/drees-fiches/cns-2026-fiche12-extrait.txt.';
const REF_F11 = 'DREES, Les dépenses de santé en 2025 (édition 2026), fiche 11 « Les soins des médecins généralistes » : tableau 4 (p. 4 du PDF de la fiche), tableau 1 (p. 1), graphique 2 (p. 3), texte (p. 2 et 4) ; data.ameli, jeu « honoraires » (taux de dépassement du secteur 2, Optam et hors Optam). Extraits conservés dans sources/drees-fiches/cns-2026-fiche11-extrait.txt et sources/data-ameli/extraits/.';
const REF_IMAGERIE = 'data.ameli, jeu « honoraires », lignes « Radiologues » et « Médecins nucléaires », France entière : honoraires sans dépassement, dépassements, taux de dépassement du secteur 2 (ensemble, Optam, hors Optam). Extrait conservé dans sources/data-ameli/extraits/honoraires-france-2021-2025-toutes-professions.csv.';
function methodeDe(id, a) {
  if (id === 'imagerie') return 'Parts tirées des honoraires des radiologues et des médecins nucléaires libéraux (data.ameli) : base du secteur 2 = dépassements ÷ taux de dépassement du secteur 2 ; partage Optam / hors Optam par les deux taux ; secteur 1 par différence. Les forfaits techniques sont supposés se répartir comme les honoraires (hypothèse). Dépassements du secteur 1 : taux de l’ensemble des spécialistes (DREES).';
  if (id.startsWith('mg')) return `Part du secteur 2 dans les cabinets : DREES, fiche 11, tableau 4 (2025)${a === 2025 ? '' : a === 2024 ? ', ramenée à la part globale publiée pour 2024 (texte de la fiche : 4 % pour le secteur 2, 91 % pour le secteur 1)' : a === 2021 ? ', ramenée à une part globale estimée : celle des honoraires des généralistes libéraux (data.ameli, 2021), recalée sur le champ de la DREES par le rapport des deux sources en 2024' : ', ramenée à une part globale interpolée entre 2021 (honoraires de data.ameli recalés sur la DREES) et 2024 (texte de la fiche)'} ; partage Optam / hors Optam du secteur 2 : honoraires des généralistes libéraux (data.ameli, taux de dépassement). Dépassements : 30,9 % des honoraires du secteur 2 et 0,6 % du secteur 1 (DREES, 2025, reconduits), partagés entre Optam et hors Optam selon les taux de data.ameli ; honoraires rapportés au montant par le graphique 2 (contrats, cotisations).`;
  const autres = id === 'autres.ms' ? ' Pour « Autres » : total des spécialistes moins les dix lignes détaillées.' : '';
  return a === 2025
    ? `Parts des colonnes « cabinets libéraux » (secteur 1, secteur 2 Optam, secteur 2 hors Optam) du tableau 2 de la fiche 12 de la DREES, centres de santé exclus.${autres} Dépassements : part des dépassements dans les honoraires (tableau 5), honoraires rapportés au montant par le graphique 3 (contrats et assimilés, prise en charge des cotisations).`
    : `Parts de 2025 (tableau 2 de la fiche 12 de la DREES), multipliées par un coefficient par secteur commun à toutes les spécialités, ajusté pour retrouver les parts globales de l’année ; celles-ci sont interpolées entre 2021 (texte de la fiche : secteur 1 45 %, secteur 2 Optam 23 %, secteur 2 52 %) et 2025.${autres} Dépassements : taux de 2025 reconduits (« stable depuis 2021 » selon la DREES).`;
}
function sourceDe(id) { return id === 'imagerie' ? 'ameli_honoraires' : id.startsWith('mg') ? 'drees_cns2026_f11' : 'drees_cns2026_f12'; }
function referenceDe(id) { return id === 'imagerie' ? REF_IMAGERIE : id.startsWith('mg') ? REF_F11 : REF_F12; }

// Typographie française des textes lus par le lecteur : espace insécable
// avant les deux-points, le point-virgule, les points d'interrogation et
// d'exclamation, et à l'intérieur des guillemets.
const typo = t => t.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
const typographier = v => (typeof v === 'string' ? typo(v) : Array.isArray(v) ? v.map(typographier)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, ['description', 'methode', 'note', 'libelle'].includes(k) ? typographier(x) : typeof x === 'object' ? typographier(x) : x])) : v);

export function construire() {
  return typographier(construireBrut());
}
function construireBrut() {
  const { res } = calculer();
  const E = effectifs();
  const noeuds = {};
  for (const [id, parAn] of Object.entries(res)) {
    noeuds[id] = {
      parts: ANNEES.map(a => ({
        valeurs: arrondir(parAn[a].parts), unite: 'part', annee: a, statut: parAn[a].statut, source: sourceDe(id), reference: referenceDe(id),
        date_controle: DATE_CONTROLE, methode: methodeDe(id, a),
      })),
      depassements: ANNEES.map(a => ({
        valeurs: arrondir(parAn[a].depassements), unite: 'part', annee: a, statut: 'estime', source: sourceDe(id), reference: referenceDe(id),
        date_controle: DATE_CONTROLE, methode: 'Part des dépassements d’honoraires dans le montant de chaque secteur. ' + (id === 'imagerie' ? 'Voir la méthode des parts.' : id.startsWith('mg') ? 'Voir la méthode des parts.' : 'Part des dépassements dans les honoraires (tableau 5 de la fiche 12, 2025, reconduite les autres années) × part des honoraires dans le montant (graphique 3 : contrats et assimilés, prise en charge des cotisations).'),
      })),
      cotisations: {
        par_annee: Object.fromEntries(ANNEES.map(a => [a, { secteur_1: arrondi(parAn[a].cotisations) }])), unite: 'part', annee: null, statut: 'estime', source: id === 'imagerie' ? 'drees_cns2026_f12' : sourceDe(id), reference: id === 'imagerie' ? REF_F12 : referenceDe(id), date_controle: DATE_CONTROLE,
        methode: id === 'imagerie' ? 'Aucune : la prise en charge des cotisations des radiologues n’est pas publiée à part (fiche 19 non extraite) ; part nulle (hypothèse).' : 'Prise en charge des cotisations par l’Assurance maladie rapportée à la dépense (tableau 1 de la fiche), diminuée de la part des centres de santé (10 % de leur dépense, au poids de 2025), attribuée au seul secteur 1.',
      },
    };
  }
  // taux de remboursement de la Sécurité sociale (Open DAMIR, version 0.60.0)
  const R = remboursements();
  for (const [id, codes] of Object.entries(CODES_DAMIR)) {
    // spécialité approchée (chirurgie orthopédique : toute la chirurgie, deux
    // fois le montant de la DREES) : taux non appliqué, part de l'offreur
    if (!noeuds[id] || APPROCHES[id]) continue;
    noeuds[id].remboursement = ANNEES.map(a => ({
      valeurs: { taux_actes: arrondi(R[id][a].taux_actes), part_forfaits: arrondi(R[id][a].part_forfaits), part_exoneree: arrondi(R[id][a].part_exoneree) },
      unite: 'part', annee: a, statut: R[id][a].interpolee ? 'estime' : 'calcule', source: 'open_damir',
      reference: R[id][a].interpolee ? `Open DAMIR, interpolation entre ${R[id][a].interpolee.join(' et ')} (agrégats conservés dans sources/open-damir/specialites-AAAA.tsv, voir LISEZMOI) ; spécialité${codes.length > 1 ? 's' : ''} ${codes.join(', ')} (PSE_SPE_SNDS).` : `Open DAMIR, fichiers mensuels de ${a} (mois de traitement), soins de ${a} ; lignes des médecins exécutants libéraux sans établissement (cabinets), spécialité${codes.length > 1 ? 's' : ''} ${codes.join(', ')} (PSE_SPE_SNDS). Agrégats conservés dans sources/open-damir/specialites-${a}.tsv et natures-medecins-${a}.tsv (voir LISEZMOI).`,
      date_controle: DATE_DAMIR,
      methode: `${R[id][a].interpolee ? `Interpolation linéaire entre ${R[id][a].interpolee.join(' et ')}, années mesurées les plus proches. ` : ''}Taux des actes : remboursements de la Sécurité sociale (régimes de base et complémentaire santé solidaire) ÷ base de remboursement, natures de prestation forfaitaires exclues (version 0.61.0, décision de l’auteur). Part des forfaits : forfaits et contrats versés dans l’année par la Sécurité sociale (forfait patientèle médecin traitant, forfait structure, ROSP, aides à l’installation, régulation et permanence des soins, primes des spécialistes…), rapportés à la dépense des actes plus ces forfaits. Part exonérée : base remboursée à 100 %.${id.startsWith('mg') ? ' Open DAMIR ne distingue pas les médecins à expertise particulière : mêmes valeurs pour les deux types.' : ''}`,
    }));
  }
  const P = partComplementaires(R);
  const depassementsComplementaires = {
    ms: ANNEES.map(a => ({
      valeur: arrondi(P[a].part), unite: 'part', annee: a, statut: 'estime', source: 'drees_cns2026_f04',
      reference: 'DREES, Les dépenses de santé en 2025 (édition 2026) : fiche 4, graphique 4 (p. 6 du PDF de la fiche : ticket modérateur et dépassements des soins de médecins spécialistes, 2025) ; fiche 12, texte (p. 5 : dépassements en ville, 2,1 Md€) et tableau 6 (p. 7 : complémentaires et ménages) ; jeu « cns_financement » (poste p21120_p21412, financeur f200, 2021 à 2024) ; Open DAMIR (évolution du ticket modérateur et des dépassements). Extraits conservés dans sources/drees-fiches/ et sources/drees/ ; agrégats dans sources/open-damir/specialites-AAAA.tsv.',
      date_controle: DATE_DAMIR,
      methode: `Part des dépassements des spécialistes en ville payée par les complémentaires : (financement des complémentaires − ticket modérateur) ÷ dépassements, les complémentaires payant d’abord le ticket modérateur (méthode de la DREES et du HCAAM, rapport d’octobre 2025, annexe 4). ${a === 2025 ? 'Valeurs publiées pour 2025' : 'Complémentaires de l’année (comptes de la santé) ; ticket modérateur et dépassements de 2025 ramenés à l’année par leur évolution dans Open DAMIR'} : complémentaires ${fr(P[a].oc, 2)} Md€, ticket modérateur ${fr(P[a].tm, 2)} Md€, dépassements ${fr(P[a].dep, 2)} Md€. Champ : soins de spécialistes en ville (cabinets et centres de santé), radiologues exclus ; appliquée aussi à l’imagerie, dont les comptes de la santé ne séparent pas complémentaires et ménages (hypothèse).`,
    })),
  };
  const effectifsNoeuds = {};
  for (const [id, cats] of Object.entries(CAT_EFFECTIFS)) {
    effectifsNoeuds[id] = ANNEES.map(a => {
      const v = { s1: 0, s2o: 0, s2n: 0, s3: 0 };
      for (const c of cats) { const e = E[`${a}|${c}`]; if (!e) throw new Error(`effectifs : ${c} ${a}`); for (const k of Object.keys(v)) v[k] += e[k] || 0; }
      return {
        valeurs: v, unite: 'personnes', annee: a, statut: cats.length > 1 ? 'calcule' : 'officiel', source: 'ameli_secteurs_conventionnels',
        reference: `data.ameli, jeu « demographie-secteurs-conventionnels », France entière, année ${a}, ${cats.map(c => `« ${c} »`).join(' + ')} ; secteurs 1, 3 (Optam ou Optam-CO), 4 (secteur 2 sans Optam), 5 (non conventionnés). Extrait conservé dans sources/data-ameli/extraits/effectifs-secteurs-conventionnels-france-2020-2025.csv.`,
        date_controle: DATE_CONTROLE, ...(cats.length > 1 ? { methode: 'Somme des catégories de data.ameli citées.' } : {}),
        ...(id === 'spec_orthopedie' ? { note: 'Tous les chirurgiens : data.ameli ne détaille pas la chirurgie orthopédique.' } : {}),
      };
    });
  }
  return {
    description: 'Médecins libéraux par secteur conventionnel (case « Par secteur conventionnel » du zoom) : pour chaque membre des offreurs « Médecins spécialistes » et « Médecins généralistes » et chaque année, part du secteur 1, du secteur 2 Optam et du secteur 2 hors Optam dans le montant (cabinets libéraux), part des dépassements d’honoraires dans le montant de chaque secteur, part de la prise en charge des cotisations (secteur 1) ; effectifs par secteur (secteur 3 compris). Produit par outils/importer-secteurs.mjs ; méthode : docs/lots/medecins-secteurs.md.',
    secteurs: [
      { id: 's1', libelle: 'Secteur 1', court: 'S1', description: 'Médecins conventionnés qui appliquent les tarifs de la convention médicale, sans dépassement sauf exigence particulière du patient ; l’Assurance maladie prend en charge une partie de leurs cotisations sociales.' },
      { id: 's2o', libelle: 'Secteur 2 Optam', court: 'S2 Optam', description: 'Médecins conventionnés à honoraires libres qui ont adhéré à l’option de pratique tarifaire maîtrisée (Optam ou Optam-CO) : ils limitent leurs dépassements en contrepartie de primes et d’un meilleur remboursement de leurs patients.' },
      { id: 's2n', libelle: 'Secteur 2 hors Optam', court: 'S2 hors Optam', description: 'Médecins conventionnés à honoraires libres sans adhésion à l’Optam : dépassements fixés « avec tact et mesure », remboursés par l’Assurance maladie sur la base du tarif de la convention.' },
    ],
    // secteur 3 (non conventionnés) : effectif seulement
    secteur_3: { libelle: 'Secteur 3 (non conventionnés)', description: 'Médecins non conventionnés : honoraires libres, remboursés sur la base d’un tarif d’autorité très faible ; leurs soins ne sont pas isolés dans les comptes de la santé et restent dans les trois secteurs, sans être identifiés.' },
    // nœuds qui peuvent être ventilés (le zoom propose la case) : familles, types, membres
    zooms: ['agg_med', 'mg', 'ms'],
    noeuds,
    // part des dépassements payée par les complémentaires, par offreur (version 0.60.0)
    depassements_complementaires: depassementsComplementaires,
    effectifs: effectifsNoeuds,
    // montants des cabinets libéraux publiés par la DREES (somme des trois
    // secteurs) : l'écart avec le nœud est affiché dans la fiche, jamais réparti
    cabinets_drees: {
      ms: {
        valeur: arrondi((TABLEAU2.total.v[0] + TABLEAU2.total.v[1] + TABLEAU2.total.v[2]) / 1000), unite: 'Md€', annee: 2025, statut: 'calcule', source: 'drees_cns2026_f12',
        reference: 'Fiche 12, tableau 2 (p. 3 du PDF de la fiche), ligne « Total médecins spécialistes (hors médecins généralistes) », colonnes des cabinets libéraux (secteur 1, secteur 2 signataires de l’Optam, secteur 2 hors Optam). Extrait conservé dans sources/drees-fiches/cns-2026-fiche12-extrait.txt.',
        date_controle: DATE_CONTROLE, methode: 'Somme des trois colonnes des cabinets libéraux (centres de santé exclus) ; à comparer au nœud des spécialistes, imagerie retirée.',
      },
      mg: {
        valeur: arrondi((TABLEAU4_MG.mg_hors_mep.v[0] + TABLEAU4_MG.mg_hors_mep.v[1] + TABLEAU4_MG.mg_mep.v[0] + TABLEAU4_MG.mg_mep.v[1]) / 1000), unite: 'Md€', annee: 2025, statut: 'calcule', source: 'drees_cns2026_f11',
        reference: 'Fiche 11, tableau 4 (p. 4 du PDF de la fiche), lignes « Médecine générale » et « Médecins à expertise particulière », colonnes des cabinets libéraux (secteur 1, secteur 2). Extrait conservé dans sources/drees-fiches/cns-2026-fiche11-extrait.txt.',
        date_controle: DATE_CONTROLE, methode: 'Somme des colonnes des cabinets libéraux (centres de santé exclus) ; à comparer au nœud des généralistes.',
      },
    },
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const { res, controles: c } = calculer();
  const f = x => (100 * x).toFixed(1).replace('.', ',') + ' %';
  console.log('Parts globales des spécialistes (cabinets) : 2021', SECTEURS.map(s => f(c.p21[s])).join(' / '), '; 2025', SECTEURS.map(s => f(c.p25[s])).join(' / '));
  console.log('Dépassements des spécialistes 2025 (M€, cabinets) :', SECTEURS.map(s => c.depTotal[s].toFixed(0)).join(' / '), '; total', SECTEURS.reduce((x, s) => x + c.depTotal[s], 0).toFixed(0));
  for (const id of Object.keys(res)) console.log(id.padEnd(20), ANNEES.map(a => `${a} ${SECTEURS.map(s => (100 * res[id][a].parts[s]).toFixed(0)).join('/')}`).join('  '));
  for (const [k, t] of Object.entries(TEXTES)) if (!t.motif.test(page(lire(t.fichier), t.page))) throw new Error(`texte ${k} introuvable`);
  for (const [k, l] of Object.entries(TABLEAU2)) if (!ligneTrouvee(page(lire(F12), 3), l)) throw new Error(`tableau 2 : ${k}`);
  for (const [k, l] of Object.entries(TABLEAU5)) if (!ligneTrouvee(page(lire(F12), 7), l, 1)) throw new Error(`tableau 5 : ${k}`);
  for (const [k, l] of Object.entries(TABLEAU1_SPE)) if (!ligneTrouvee(page(lire(F12), 1), l)) throw new Error(`tableau 1 (fiche 12) : ${k}`);
  for (const [k, l] of Object.entries(TABLEAU1_MG)) if (!ligneTrouvee(page(lire(F11), 1), l)) throw new Error(`tableau 1 (fiche 11) : ${k}`);
  for (const [k, l] of Object.entries(TABLEAU4_MG)) if (!ligneTrouvee(page(lire(F11), 4), l)) throw new Error(`tableau 4 (fiche 11) : ${k}`);
  console.log('Relevés retrouvés dans les extraits.');
  if (process.argv.includes('--ecrire')) {
    fs.writeFileSync(path.join(RACINE, 'data/secteurs.json'), versTexte(construire()));
    console.log('data/secteurs.json écrit.');
  }
}
