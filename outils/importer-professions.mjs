// Périmètre « Professions » (lot 1, version 0.75.0) : produit data/professions.json.
//
// Le périmètre regroupe, par profession, les destinations « Salaires » et
// « Revenus libéraux » du bloc d'emploi des ressources (data/emploi.json) :
// mêmes montants que le diagramme de la CSBM, sans double compte. Chaque flux
// d'un offreur vers une destination de salaires ou de revenus est affecté à une
// sous-profession (salariée ou libérale) par une règle (REGLES), directement ou
// par une clé de répartition (CLES) estimée à partir des sources publiques :
//   - DREES, Les établissements de santé, édition 2026, fiches 07 et 08
//     (effectifs et salaires du secteur hospitalier, 2023) ;
//   - DREES, effectifs salariés hospitaliers, séries longues (privé, 2023) ;
//   - DREES, démographie des professionnels de santé (RPPS, effectifs par mode
//     d'exercice et secteur d'activité au 1er janvier 2023) ;
//   - Insee, Ésane 2023 (effectifs salariés en ETP par sous-classe) et Base Tous
//     salariés (salaire net moyen en EQTP par catégorie, 2023).
// Les salariés des centres de santé, que ces sources ne décrivent pas, restent
// « non répartis » : c'est l'écart affiché.
//
// Les repères des fiches (effectifs, revenus et salaires moyens) sont lus dans
// les mêmes extraits et dans ceux de la CARMF.
//
// Usage : node outils/importer-professions.mjs [--ecrire] (sans option : contrôle seul).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { versTexte } from './json.mjs';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SORTIE = 'data/professions.json';
export const DATE_CONTROLE = '2026-12-19';
const lire = f => fs.readFileSync(path.join(RACINE, f), 'utf8');
export const normaliser = t => t.replace(/\s*\|\s*/g, ' | ').replace(/\s+/g, ' ');

// ---- Professions et sous-professions (libellés à valider par l'auteur) ----
export const PROFESSIONS = [
  { id: 'medecins', libelle: 'Médecins', court: 'Médecins' },
  { id: 'dentistes', libelle: 'Chirurgiens-dentistes', court: 'Chirurgiens-dentistes' },
  { id: 'pharmaciens', libelle: 'Pharmaciens et biologistes', court: 'Pharmaciens' },
  { id: 'sages_femmes', libelle: 'Sages-femmes', court: 'Sages-femmes' },
  { id: 'infirmiers', libelle: 'Infirmiers', court: 'Infirmiers' },
  { id: 'kines', libelle: 'Masseurs-kinésithérapeutes', court: 'Masseurs-kinés' },
  { id: 'aides_soignants', libelle: 'Aides-soignants', court: 'Aides-soignants' },
  { id: 'autres_ps', libelle: 'Autres professions de santé', court: 'Autres prof. de santé' },
  { id: 'transports', libelle: 'Transports sanitaires', court: 'Transports sanitaires' },
  { id: 'distribution', libelle: 'Optique, audition et distribution', court: 'Optique, distribution' },
  { id: 'administratifs', libelle: 'Personnels administratifs, techniques et ouvriers', court: 'Pers. administratifs' },
  { id: 'non_repartis', libelle: 'Salariés non répartis', court: 'Non répartis' },
].map((p, i) => ({ ...p, ordre: i + 1 }));

const S = (id, profession, exercice, libelle) => ({ id, profession, exercice, libelle });
export const SOUS_PROFESSIONS = [
  S('med_generalistes', 'medecins', 'liberal', 'Médecins généralistes libéraux'),
  S('med_specialistes', 'medecins', 'liberal', 'Médecins spécialistes libéraux'),
  S('med_hospitaliers', 'medecins', 'salarie', 'Médecins hospitaliers'),
  S('med_internes', 'medecins', 'salarie', 'Internes et faisant fonction'),
  S('med_cliniques', 'medecins', 'salarie', 'Médecins salariés des cliniques'),
  S('cd_liberaux', 'dentistes', 'liberal', 'Chirurgiens-dentistes libéraux'),
  S('cd_hospitaliers', 'dentistes', 'salarie', 'Chirurgiens-dentistes hospitaliers'),
  S('ph_titulaires', 'pharmaciens', 'liberal', 'Pharmaciens titulaires d’officine'),
  S('ph_biologistes_liberaux', 'pharmaciens', 'liberal', 'Biologistes libéraux'),
  S('ph_hospitaliers', 'pharmaciens', 'salarie', 'Pharmaciens hospitaliers'),
  S('ph_officines', 'pharmaciens', 'salarie', 'Pharmaciens salariés d’officine'),
  S('ph_laboratoires', 'pharmaciens', 'salarie', 'Pharmaciens biologistes salariés'),
  S('sf_liberales', 'sages_femmes', 'liberal', 'Sages-femmes libérales'),
  S('sf_hospitalieres', 'sages_femmes', 'salarie', 'Sages-femmes hospitalières'),
  S('sf_cliniques', 'sages_femmes', 'salarie', 'Sages-femmes des cliniques'),
  S('ide_liberaux', 'infirmiers', 'liberal', 'Infirmiers libéraux'),
  S('ide_hospitaliers', 'infirmiers', 'salarie', 'Infirmiers hospitaliers'),
  S('ide_cliniques', 'infirmiers', 'salarie', 'Infirmiers des cliniques'),
  S('mk_liberaux', 'kines', 'liberal', 'Masseurs-kinésithérapeutes libéraux'),
  S('as_hospitaliers', 'aides_soignants', 'salarie', 'Aides-soignants hospitaliers'),
  S('as_cliniques', 'aides_soignants', 'salarie', 'Aides-soignants des cliniques'),
  S('aps_liberaux', 'autres_ps', 'liberal', 'Orthophonistes, orthoptistes, pédicures-podologues et autres libéraux'),
  S('aps_hospitaliers', 'autres_ps', 'salarie', 'Rééducateurs, médico-techniques et autres soignants hospitaliers'),
  S('aps_cliniques', 'autres_ps', 'salarie', 'Autres soignants des cliniques'),
  S('aps_officines', 'autres_ps', 'salarie', 'Préparateurs et autres salariés des officines'),
  S('aps_laboratoires', 'autres_ps', 'salarie', 'Techniciens et autres salariés des laboratoires'),
  S('tr_entrepreneurs', 'transports', 'liberal', 'Entrepreneurs de transport sanitaire'),
  S('tr_salaries', 'transports', 'salarie', 'Ambulanciers et autres salariés des transports'),
  S('dis_independants', 'distribution', 'liberal', 'Opticiens, audioprothésistes et distributeurs indépendants'),
  S('dis_salaries', 'distribution', 'salarie', 'Salariés de l’optique, de l’audition et de la distribution'),
  S('adm_hospitaliers', 'administratifs', 'salarie', 'Personnels administratifs, techniques et ouvriers hospitaliers'),
  S('adm_cliniques', 'administratifs', 'salarie', 'Personnels administratifs, techniques et ouvriers des cliniques'),
  S('adm_cabinets', 'administratifs', 'salarie', 'Secrétaires et assistants des cabinets libéraux'),
  S('nr_centres', 'non_repartis', 'salarie', 'Salariés des centres de santé'),
];

// ---- Règles : (destination, offreurs?) → sous-profession ou clé ----
// La première règle qui s'applique l'emporte ; une règle sans « offreurs »
// vaut pour tous les offreurs et intermédiaires.
const R = (destination, offreurs, vers) => ({ destination, ...(offreurs ? { offreurs } : {}), ...vers });
export const REGLES = [
  R('rev_mg', null, { sous: 'med_generalistes' }),
  R('rev_ms', null, { sous: 'med_specialistes' }),
  R('rev_dentistes', null, { sous: 'cd_liberaux' }),
  R('rev_pharma', null, { sous: 'ph_titulaires' }),
  R('rev_biologistes', null, { sous: 'ph_biologistes_liberaux' }),
  R('rev_ide', null, { sous: 'ide_liberaux' }),
  R('rev_mk', null, { sous: 'mk_liberaux' }),
  R('rev_autres_ps', ['sage_femmes'], { sous: 'sf_liberales' }),
  R('rev_autres_ps', null, { sous: 'aps_liberaux' }),
  R('rev_transporteurs', null, { sous: 'tr_entrepreneurs' }),
  R('rev_opticiens', null, { sous: 'dis_independants' }),
  R('rev_distrib_dm', null, { sous: 'dis_independants' }),
  R('sal_med_hosp', null, { cle: 'hospitaliers_medicaux' }),
  R('sal_internes', null, { sous: 'med_internes' }),
  R('sal_ide', null, { sous: 'ide_hospitaliers' }),
  R('sal_as', null, { sous: 'as_hospitaliers' }),
  R('sal_paramed', null, { sous: 'aps_hospitaliers' }),
  R('sal_admin', null, { sous: 'adm_hospitaliers' }),
  R('sal_prive', ['cliniques'], { cle: 'cliniques' }),
  R('sal_prive', ['pharmacies'], { cle: 'officines' }),
  R('sal_prive', ['labos'], { cle: 'laboratoires' }),
  R('sal_prive', ['transports'], { sous: 'tr_salaries' }),
  R('sal_prive', ['opticiens', 'audio', 'distrib_dm', 'grossistes', 'centrales'], { sous: 'dis_salaries' }),
  R('sal_prive', ['mg', 'ms', 'dentistes', 'ide', 'mk', 'sage_femmes', 'autres_ps', 'msp', 'cpts'], { sous: 'adm_cabinets' }),
  R('sal_prive', ['cds_dentaires', 'cds_medicaux', 'cds_infirmiers'], { sous: 'nr_centres' }),
];

// ---- Lectures contrôlées ----
// Nombre lu dans un extrait texte : le passage (expression régulière sur le
// texte normalisé) doit exister et contenir la valeur écrite à la française.
const fr = x => x.toLocaleString('fr-FR').replace(/\u202f/g, ' ');
function lu(valeur, extrait, motif) {
  const t = normaliser(lire(extrait));
  const m = t.match(new RegExp(motif));
  if (!m) throw new Error(`Passage introuvable dans ${extrait} : ${motif}`);
  if (!m[0].includes(fr(valeur))) throw new Error(`${fr(valeur)} absent du passage « ${m[0]} » (${extrait})`);
  return valeur;
}
// Cellule d'un extrait CSV (séparateur « ; ») : lignes dont les premières
// colonnes valent les filtres donnés, colonne nommée.
function csv(fichier) {
  const [tete, ...lignes] = lire(fichier).trim().split(/\r?\n/).map(l => l.split(';'));
  return { tete, lignes };
}
function cellule(fichier, filtres, colonne) {
  const { tete, lignes } = csv(fichier);
  const ic = tete.indexOf(colonne);
  if (ic < 0) throw new Error(`Colonne ${colonne} absente de ${fichier}`);
  const ok = lignes.filter(l => Object.entries(filtres).every(([k, v]) => l[tete.indexOf(k)] === v));
  if (ok.length !== 1) throw new Error(`${ok.length} lignes pour ${JSON.stringify(filtres)} dans ${fichier}`);
  return Number(ok[0][ic]);
}

const F07 = 'sources/drees-fiches/es-2026-fiche07-extrait.txt';
const F08 = 'sources/drees-fiches/es-2026-fiche08-extrait.txt';
const DEMO = p => `sources/drees-professions/demographie-${p}-2021-2026.csv`;
const SERIE = 'sources/drees-professions/effectifs-salaries-hospitaliers-2019-2024.csv';
const ESANE = 'sources/insee/esane-2023-caracteristiques-extrait.csv';
const BTS = 'sources/insee/bts-salaires-eqtp-pcs-2019-2023.csv';
const REV = 'sources/drees-professions/revenus-liberaux-2017-2021.csv';
const CARMF = 'sources/carmf/carmf-rnai-2022-2024-extrait.csv';

const FR = { territoire: '0-France entière', region: '00-Ensemble', departement: '000-Ensemble', tranche_age: '00-Ensemble', sexe: '0-Ensemble' };
const rpps = (prof, secteur, exercice, annee, extra = {}) => cellule(DEMO(prof), { ...FR, ...(secteur ? { secteur_activite: secteur } : {}), exercice, ...extra }, `effectif_${annee}`);
const rppsMed = (exercice, annee, spec = '00-Ensemble') => cellule(DEMO('medecins'), { ...FR, specialites_agregees: spec, specialites: '00-Ensemble', exercice }, `effectif_${annee}`);
const prive = groupe => cellule(SERIE, { secteur: 'Secteur Privé', groupe }, '2023');
// ETP salariés 2023 des établissements privés aux tarifs privés (SAE, classement par mode de fixation des tarifs).
const SAE_MFT = 'sources/drees-sae/sae-personnel-etp-mft-2021-2025.csv';
const mft = (categorie, annee = 2023) => {
  const l = fs.readFileSync(path.join(RACINE, SAE_MFT), 'utf8').trim().split('\n').map(x => x.split(';')).find(x => x[0] === String(annee) && x[1] === 'tpr' && x[2] === categorie);
  if (!l) throw new Error(`SAE par MFT : tpr ${categorie} absent en ${annee}`);
  return +l[3];
};
const esaneEtp = (ligne, annee = 2023) => cellule(ESANE.replace('2023', annee), { ligne }, 'Effectifs salariés en équivalent temps plein');
const bts = (pcs, annee = 2023) => cellule(BTS, { ANNEE1: String(annee), SEXE: 'E', PCS: pcs }, 'SALAIRE');

const arrondi = x => Math.round(x * 1e6) / 1e6;
function parts(poids) {
  const t = Object.values(poids).reduce((a, b) => a + b, 0);
  const v = Object.fromEntries(Object.entries(poids).map(([k, x]) => [k, arrondi(x / t)]));
  const ecart = arrondi(1 - Object.values(v).reduce((a, b) => a + b, 0));
  const k0 = Object.keys(v).sort((a, b) => v[b] - v[a])[0];
  v[k0] = arrondi(v[k0] + ecart);
  return v;
}

// ---- Clés de répartition (2023, année de référence ; une par année depuis la version 0.93) ----
// Années couvertes par les sources : les effectifs sont ceux de l'année ; les salaires hospitaliers, publiés dans les
// fiches lues pour 2023 seulement, gardent leurs écarts entre métiers de 2023 ; ceux du privé suivent la Base Tous
// salariés (2024, pas encore publiée : 2023).
export const ANNEES_CLES = [2021, 2022, 2023, 2024];
export function cles() {
  const parAnnee = Object.fromEntries(ANNEES_CLES.map(a => [a, clesAnnee(a)])), r = parAnnee[2023];
  for (const [k, c] of Object.entries(r)) {
    c.methode += k === 'officines' || k === 'laboratoires'
      ? ' Valeurs de 2023 ; même calcul pour 2021, 2022 et 2024, avec les effectifs et les salaires de chaque année (salaires de 2023 pour 2024) ; 2025 reprend 2024.'
      : ' Valeurs de 2023 ; même calcul pour 2021, 2022 et 2024, avec les effectifs de chaque année et les salaires de 2023 ; 2025 reprend 2024.';
    c.autres_annees = Object.fromEntries(ANNEES_CLES.filter(a => a !== 2023).map(a => [a, { valeurs: parAnnee[a][k].valeurs }]));
  }
  return r;
}
function clesAnnee(an) {
  // Personnel médical hospitalier du secteur public (bloc sal_med_hosp).
  const publics = groupe => Math.round(cellule(SERIE, { secteur: 'Secteur Public', groupe }, String(an)));
  const nMed = an !== 2023 ? publics('Médecins et assimilés') : lu(92854, F07, 'Médecins et assimilés 74 024 85 198 88 586 91 883 92 854'), sMed = lu(6811, F08, 'Médecins, chirurgiens-dentistes, 6 811');
  const nSf = an !== 2023 ? publics('Sages-femmes') : lu(13450, F07, 'Sages-femmes 9 091 12 320 12 917 13 239 13 450'), sSf = lu(3569, F08, 'pharmaciens Sages-femmes 3 569');
  const hm = rppsMed('3-Salarié hospitalier', an), hp = rpps('pharmaciens', '00-Ensemble', '3-Salarié hospitalier', an), hd = rpps('dentistes', '00-Ensemble', '3-Salarié hospitalier', an);
  const mMed = nMed * sMed, tot = hm + hp + hd;
  const hosp = parts({ med_hospitaliers: mMed * hm / tot, ph_hospitaliers: mMed * hp / tot, cd_hospitaliers: mMed * hd / tot, sf_hospitalieres: nSf * sSf });

  // Cliniques (version 0.78.0, option C de docs/etude-statut-juridique.md) : ETP salariés de la SAE 2023 des
  // établissements privés aux tarifs privés (lucratifs, non lucratifs ex-OQN et autres : classement par mode de
  // fixation des tarifs, comme le montant des soins hospitaliers privés) × salaires du privé lucratif (an).
  const cl = {
    med: [mft('personnel_medical', an), lu(6274, F08, 'Médecins, chirurgiens-dentistes, 6 811 \\+4,8 6 915 \\+4,0 6 274')],
    int: [mft('internes', an), 2400],
    sf: [mft('sages_femmes', an), lu(3345, F08, 'Sages-femmes 3 569 \\+2,7 3 552 \\+4,7 3 345')],
    ide: [mft('infirmiers', an), lu(2602, F08, 'Infirmiers 2 872 \\+2,2 2 625 \\+4,5 2 602')],
    as: [mft('aides_soignants', an), lu(1911, F08, 'Aides soignants et agents 2 397 \\+4,4 1 988 \\+5,3 1 911')],
    aps: [mft('autres_soignants', an), lu(2292, F08, 'Personnel soignant 2 585 \\+3,2 2 372 \\+4,9 2 292')],
    adm: [mft('administratifs', an), lu(2282, F08, 'Personnel administratif 2 381 \\+5,2 2 551 \\+3,7 2 282')],
    tech: [mft('techniques', an), lu(2303, F08, 'Personnel technique et ouvrier 2 341 \\+4,8 2 507 \\+5,3 2 303')],
  };
  const m = k => cl[k][0] * cl[k][1];
  const cliniques = parts({ med_cliniques: m('med'), med_internes: m('int'), sf_cliniques: m('sf'), ide_cliniques: m('ide'), as_cliniques: m('as'), aps_cliniques: m('aps'), adm_cliniques: m('adm') + m('tech') });

  // Officines et laboratoires : pharmaciens salariés (RPPS, 1er janvier an) au salaire des cadres,
  // autres salariés (ETP Ésane 2023 moins les pharmaciens) au salaire des professions intermédiaires.
  const s1 = bts('PCS1', Math.min(an, 2023)), s2 = bts('PCS2', Math.min(an, 2023));
  const offPh = rpps('pharmaciens', '05-Pharmacie', '4-Autre Salarié', an), offEtp = esaneEtp('1010', an);
  const officines = parts({ ph_officines: offPh * s1, aps_officines: (offEtp - offPh) * s2 });
  const labPh = rpps('pharmaciens', '06-Laboratoire', '4-Autre Salarié', an), labEtp = esaneEtp('1471', an);
  const laboratoires = parts({ ph_laboratoires: labPh * s1, aps_laboratoires: (labEtp - labPh) * s2 });

  const commun = { unite: 'part', annee: 2023, statut: 'estime', date_controle: DATE_CONTROLE };
  const f = x => fr(Math.round(x));
  return {
    hospitaliers_medicaux: {
      valeurs: hosp, ...commun, source: 'drees_demographie_ps',
      reference: `DREES, Les établissements de santé, édition 2026 : fiche 07, tableau 1 (effectifs 2023 du secteur public), p. 3 du PDF ; fiche 08, tableau 1 (salaires nets 2023), p. 2 du PDF ; DREES, démographie des professionnels de santé, RPPS au 1er janvier 2023 (exercice « salarié hospitalier »)`,
      methode: `Masse salariale du personnel médical hospitalier public (bloc des médecins hospitaliers) répartie par effectifs × salaire mensuel net moyen en EQTP : médecins, chirurgiens-dentistes et pharmaciens ${f(nMed)} × ${f(sMed)} € ; sages-femmes ${f(nSf)} × ${f(sSf)} €. La première part est partagée selon les effectifs salariés hospitaliers du RPPS (médecins ${f(hm)}, pharmaciens ${f(hp)}, chirurgiens-dentistes ${f(hd)}), à salaire égal.`,
    },
    cliniques: {
      valeurs: cliniques, ...commun, date_controle: '2026-12-20', source: 'drees_sae_bases',
      reference: `DREES, SAE, bases statistiques 2023, établissements privés aux tarifs privés (lucratifs, non lucratifs ex-OQN et autres), ETP moyens annuels rémunérés des salariés par catégorie (extrait ${SAE_MFT}) ; DREES, Les établissements de santé, édition 2026, fiche 08, tableau 1 (salaires nets 2023, colonne « secteur privé à but lucratif »), p. 2 du PDF`,
      methode: `Salaires des cliniques et autres privés aux tarifs privés répartis par ETP salariés de la SAE (établissements classés par mode de fixation des tarifs, comme le montant) × salaire mensuel net moyen du privé lucratif : médecins ${f(cl.med[0])} × ${f(cl.med[1])} € ; internes ${f(cl.int[0])} × ${f(cl.int[1])} € (hypothèse, comme pour le secteur public) ; sages-femmes ${f(cl.sf[0])} × ${f(cl.sf[1])} € ; infirmiers ${f(cl.ide[0])} × ${f(cl.ide[1])} € ; aides-soignants ${f(cl.as[0])} × ${f(cl.as[1])} € ; autres soignants ${f(cl.aps[0])} × ${f(cl.aps[1])} € ; personnel administratif ${f(cl.adm[0])} × ${f(cl.adm[1])} € ; personnel technique et ouvrier ${f(cl.tech[0])} × ${f(cl.tech[1])} €. Effectifs en ETP de la SAE ; les non lucratifs ex-OQN et à tarif d’autorité ou « autres » sont comptés avec les lucratifs (classement à valider).`,
    },
    officines: {
      valeurs: officines, ...commun, source: 'insee_bts_series',
      reference: `DREES, démographie des professionnels de santé, RPPS au 1er janvier 2023 (pharmaciens, secteur « Pharmacie », exercice « autre salarié ») ; Insee, Ésane 2023, sous-classe 4773Z (ligne 1010) ; Insee, Base Tous salariés, séries longues, tableau EQTP02 (2023)`,
      methode: `Salaires des officines répartis entre ${f(offPh)} pharmaciens salariés, au salaire net moyen des cadres du privé (${f(s1)} € par an en EQTP), et ${f(offEtp - offPh)} autres salariés (ETP Ésane moins les pharmaciens), au salaire des professions intermédiaires (${f(s2)} €). Approximation : les pharmaciens sont comptés en personnes et non en ETP.`,
    },
    laboratoires: {
      valeurs: laboratoires, ...commun, source: 'insee_bts_series',
      reference: `DREES, démographie des professionnels de santé, RPPS au 1er janvier 2023 (pharmaciens, secteur « Laboratoire », exercice « autre salarié ») ; Insee, Ésane 2023, sous-classe 8690B (ligne 1471) ; Insee, Base Tous salariés, séries longues, tableau EQTP02 (2023)`,
      methode: `Salaires des laboratoires répartis entre ${f(labPh)} pharmaciens biologistes salariés, au salaire net moyen des cadres du privé (${f(s1)} €), et ${f(labEtp - labPh)} autres salariés (ETP Ésane moins les pharmaciens), au salaire des professions intermédiaires (${f(s2)} €). Les médecins biologistes salariés ne sont pas isolés par le RPPS publié : ils sont comptés avec les autres salariés.`,
    },
  };
}

// ---- Repères des fiches : effectifs, revenus et salaires moyens ----
const ANNEES_RPPS = [2021, 2022, 2023, 2024, 2025, 2026];
const serie = fn => Object.fromEntries(ANNEES_RPPS.map(a => [a, fn(a)]));
const enrEff = (valeurs, reference, source = 'drees_demographie_ps') => ({ valeurs, unite: 'personnes', annee: 2026, statut: 'officiel', source, reference, date_controle: DATE_CONTROLE });
function effectifsRpps(prof) {
  const ref = `DREES, démographie des professionnels de santé, RPPS, effectifs au 1er janvier, France entière (extrait sources/drees-professions/demographie-${prof}-2021-2026.csv)`;
  const g = ex => serie(a => prof === 'medecins' ? rppsMed(ex, a) : rpps(prof, '00-Ensemble', ex, a));
  const lib = g('1-Libéral'), mix = g('2-Mixte'), sh = g('3-Salarié hospitalier'), as = g('4-Autre Salarié');
  return {
    total: enrEff(g('0-Ensemble'), ref),
    liberal: enrEff(serie(a => lib[a] + mix[a]), `${ref} ; exercice libéral ou mixte`),
    salarie: enrEff(serie(a => sh[a] + as[a]), `${ref} ; exercice salarié (hospitalier ou autre)`),
  };
}
// Effectifs RPPS d'un sous-ensemble : spécialités agrégées des médecins (version 0.75.0, lot 5).
function effectifsMedSpec(spec, libelle) {
  const ref = `DREES, démographie des professionnels de santé, RPPS, effectifs au 1er janvier, France entière, ${libelle} (extrait sources/drees-professions/demographie-medecins-2021-2026.csv)`;
  const g = ex => serie(a => rppsMed(ex, a, spec));
  const lib = g('1-Libéral'), mix = g('2-Mixte'), sh = g('3-Salarié hospitalier'), as = g('4-Autre Salarié');
  return {
    total: enrEff(g('0-Ensemble'), ref),
    liberal: enrEff(serie(a => lib[a] + mix[a]), `${ref} ; exercice libéral ou mixte`),
    salarie: enrEff(serie(a => sh[a] + as[a]), `${ref} ; exercice salarié (hospitalier ou autre)`),
  };
}
// Effectifs RPPS d'une profession dans un secteur d'activité (pharmaciens : officine, laboratoire).
function effectifsSecteur(prof, secteur, libelle) {
  const ref = `DREES, démographie des professionnels de santé, RPPS, effectifs au 1er janvier, France entière, secteur « ${libelle} » (extrait sources/drees-professions/demographie-${prof}-2021-2026.csv)`;
  const g = ex => serie(a => rpps(prof, secteur, ex, a));
  const lib = g('1-Libéral'), mix = g('2-Mixte'), as = g('4-Autre Salarié');
  return {
    liberal: enrEff(serie(a => lib[a] + mix[a]), `${ref} ; exercice libéral ou mixte`),
    salarie: enrEff(as, `${ref} ; exercice salarié`),
  };
}
// Densités nationales pour 100 000 habitants publiées par la DREES (population Insee au 1er janvier).
const DENS = p => `sources/drees-professions/densites-${p}-2021-2026.csv`;
function densitesRpps(prof, spec = null, libelle = null) {
  const filtre = ex => ({ territoire: '0-France entière', region: '00-Ensemble', departement: '000-Ensemble', exercice: ex, ...(spec ? { specialites_agregees: spec, specialites: '00-Ensemble' } : prof === 'medecins' ? { specialites_agregees: '00-Ensemble', specialites: '00-Ensemble' } : {}) });
  const d = ex => serie(a => cellule(DENS(prof), filtre(ex), `densite_${a}`));
  const ref = `DREES, démographie des professionnels de santé, RPPS, densité pour 100 000 habitants au 1er janvier, France entière${libelle ? ', ' + libelle : ''} (extrait sources/drees-professions/densites-${prof}-2021-2026.csv)`;
  const lib = d('1-Libéral'), mix = d('2-Mixte');
  const e = (valeurs, reference, statut = 'officiel', methode) => ({ valeurs, unite: 'pour 100 000 habitants', annee: 2026, statut, source: 'drees_demographie_ps', reference, date_controle: DATE_CONTROLE, ...(methode ? { methode } : {}) });
  return {
    total: e(d('0-Ensemble'), ref),
    liberal: e(serie(a => Math.round((lib[a] + mix[a]) * 100) / 100), `${ref} ; exercice libéral ou mixte`, 'calcule', 'Somme des densités publiées des exercices « libéral » et « mixte » (même population de référence).'),
  };
}
// Établissements de santé (SAE, bases statistiques 2021 à 2025) : ETP salariés par statut et
// grande catégorie, praticiens libéraux et nombre d'établissements (sources/drees-sae/).
const SAE = 'sources/drees-sae/sae-personnel-etp-blocs-2021-2025.csv';
const CATEGORIES_SAE = ['personnel_medical', 'internes', 'sages_femmes', 'infirmiers', 'aides_soignants', 'autres_soignants', 'administratifs_techniques', 'ensemble', 'liberaux_effectif', 'etablissements'];
function etablissementsSae(bloc, libelle) {
  const { tete, lignes } = csv(SAE);
  const i = k => tete.indexOf(k);
  const unite = c => (c === 'liberaux_effectif' ? 'personnes' : c === 'etablissements' ? 'établissements' : 'ETP');
  const quoi = c => (c === 'liberaux_effectif' ? 'praticiens libéraux, effectif au 31 décembre (table Q20, EFFLIB)' : c === 'etablissements' ? 'établissements répondants (table ID)' : `ETP moyens annuels rémunérés des salariés, ${c.replace(/_/g, ' ')}`);
  return Object.fromEntries(CATEGORIES_SAE.map(c => {
    const v = Object.fromEntries(lignes.filter(l => l[i('bloc')] === bloc && l[i('categorie')] === c).map(l => [+l[i('annee')], Number(l[i('valeur')])]));
    if (Object.keys(v).length < 5) throw new Error(`SAE : ${bloc} ${c} incomplet`);
    return [c, { valeurs: v, unite: unite(c), annee: Math.max(...Object.keys(v).map(Number)), statut: 'officiel', source: 'drees_sae_bases', reference: `DREES, SAE, bases statistiques 2021 à 2025, ${libelle}, ${quoi(c)} (extrait sources/drees-sae/sae-personnel-etp-blocs-2021-2025.csv)`, date_controle: DATE_CONTROLE }];
  }));
}
// Blocs de l'extrait SAE (outils/extraire-sae.py) : libellés des champs.
const BLOCS_SAE = {
  public: 'établissements publics', chu_chr: 'CHU et CHR (catégorie regroupée PUB1)', ch: 'établissements publics hors CHU et CHR',
  autres_chu_chr: 'CHU et CHR hors les huit CHU isolés par le site', chu_aphp: 'AP-HP (FINESS juridique 750712184)', chu_hcl: 'Hospices civils de Lyon (FINESS juridique 690781810)',
  chu_aphm: 'AP-HM (FINESS juridique 130786049)', chu_lille: 'CHU de Lille (FINESS juridique 590780193)', chu_bordeaux: 'CHU de Bordeaux (FINESS juridique 330781196)',
  chu_montpellier: 'CHU de Montpellier (FINESS juridique 340780477)', chu_nice: 'CHU de Nice (FINESS juridique 060785011)', chu_dijon: 'CHU de Dijon (FINESS juridique 210780581)',
  prive_non_lucratif: 'établissements privés à but non lucratif', clcc: 'centres de lutte contre le cancer (catégorie regroupée PNL6)', espic_hors_clcc: 'établissements privés à but non lucratif hors CLCC',
  prive_lucratif: 'établissements privés à but lucratif',
};

// Libéraux par bloc du site (version 0.76.1) : effectifs RPPS au 1er janvier, libéraux exclusifs et
// mixtes (libéral et salarié) ; infirmières libérales actives dans l'année (SNDS agrégé, situation
// de décembre). Spécialités agrégées du RPPS rapprochées des spécialités du site.
const RPPS_FR = f => `sources/drees-professions/${f}`;
const SPEC_RPPS = {
  spec_ophtalmologie: '03-Ophtalmologie', spec_orl: '04-Oto-rhino-laryngologie', spec_anesthesie: '05-Anesthésie-Réanimation', spec_cardiologie: '06-Cardiologie',
  spec_dermatologie: '07-Dermatologie', spec_gynecologie: '09-Gynécologie', spec_pediatrie: '10-Pédiatrie', spec_psychiatrie: '12-Psychiatrie',
};
function liberauxRpps() {
  const enr = (valeurs, reference) => ({ valeurs, unite: 'personnes', annee: Math.max(...Object.keys(valeurs).map(Number)), statut: 'officiel', source: 'drees_demographie_ps', reference, date_controle: DATE_CONTROLE });
  const lireFr = (f, filtre) => {
    const { tete, lignes } = csv(RPPS_FR(f));
    const i = k => tete.indexOf(k);
    const l = ex => lignes.find(x => x[i('exercice')] === ex && Object.entries(filtre).every(([k, v]) => x[i(k)] === v));
    const serie = ex => Object.fromEntries(tete.filter(c => c.startsWith('effectif_')).map(c => [+c.slice(9), Number(l(ex)[i(c)])]).filter(([, v]) => Number.isFinite(v)));
    const ref = `DREES, démographie des professionnels de santé, RPPS, effectifs au 1er janvier, France entière${Object.values(filtre).filter(v => !/^0+-/.test(v)).map(v => ', ' + v.replace(/^\d+-/, '')).join('')} (extrait sources/drees-professions/${f})`;
    return { liberal_exclusif: enr(serie('1-Libéral'), `${ref} ; exercice libéral exclusif`), mixte: enr(serie('2-Mixte'), `${ref} ; exercice mixte (libéral et salarié)`) };
  };
  const med = (agr, spec) => lireFr('rpps-medecins-specialites-france.csv', { specialites_agregees: agr, specialites: spec });
  const sal = (prof, secteur = '00-Ensemble') => {
    // fichiers déjà extraits (lot 1) : France entière, tous secteurs
    const ref = `DREES, démographie des professionnels de santé, RPPS, effectifs au 1er janvier, France entière (extrait sources/drees-professions/demographie-${prof}-2021-2026.csv)`;
    return { liberal_exclusif: enr(serie(a => rpps(prof, secteur, '1-Libéral', a)), `${ref} ; exercice libéral exclusif`), mixte: enr(serie(a => rpps(prof, secteur, '2-Mixte', a)), `${ref} ; exercice mixte (libéral et salarié)`) };
  };
  const inf = effectifsInfirmiers().liberal;
  return {
    medecins: med('00-Ensemble', '00-Ensemble'),
    generalistes: med('1-Médecine générale', '00-Ensemble'),
    specialistes: med('2-Autres spécialités', '00-Ensemble'),
    ...Object.fromEntries(Object.entries(SPEC_RPPS).map(([id, code]) => [id, med('2-Autres spécialités', code)])),
    kines: sal('kines'), dentistes: sal('dentistes'), sages_femmes: sal('sages-femmes'),
    orthophonistes: lireFr('rpps-orthophonistes-france.csv', {}),
    podologues: lireFr('rpps-pedicures-podologues-france.csv', {}),
    infirmiers: { liberal: { ...inf, reference: inf.reference + ' ; infirmières libérales actives dans l’année (situation de décembre)' } },
  };
}

// Ésane 2023 (Insee) : nombre d'entreprises et effectifs salariés en ETP d'une sous-classe.
function esane(ligne, libelle) {
  // extrait relevé à la consultation du 8 décembre 2026 (registre : insee_esane_2023)
  const DATE_ESANE = '2026-12-08';
  const ref = c => `Insee, Ésane 2023, caractéristiques comptables par sous-classe, ${libelle}, ${c} (extrait sources/insee/esane-2023-caracteristiques-extrait.csv, ligne ${ligne})`;
  const v = c => cellule(ESANE, { ligne }, c);
  return {
    entreprises: { valeur: v("Nombre d'entreprises"), unite: 'entreprises', annee: 2023, statut: 'officiel', source: 'insee_esane_2023', reference: ref('nombre d’entreprises'), date_controle: DATE_ESANE },
    salaries_etp: { valeur: v('Effectifs salariés en équivalent temps plein'), unite: 'ETP', annee: 2023, statut: 'officiel', source: 'insee_esane_2023', reference: ref('effectifs salariés en équivalent temps plein'), date_controle: DATE_ESANE },
  };
}
// Repères des fiches des offreurs (onglet « Effectifs », lot 5) : établissements et entreprises.
export function reperesOffreurs() {
  return {
    etablissements: Object.fromEntries(Object.entries(BLOCS_SAE).map(([b, l]) => [b, etablissementsSae(b, l)])),
    liberaux: liberauxRpps(),
    esane: {
      pharmacies: esane('1010', 'commerce de détail de produits pharmaceutiques (4773Z)'),
      laboratoires: esane('1471', 'laboratoires d’analyses médicales (8690B)'),
      ambulances: esane('1470', 'ambulances (8690A)'),
      optique: esane('1020', 'commerces de détail d’optique (4778A)'),
      articles_medicaux: esane('1012', 'commerce de détail d’articles médicaux et orthopédiques (4774Z)'),
    },
  };
}

function effectifsInfirmiers() {
  const ans = [2021, 2022, 2023];
  const sal = Object.fromEntries(ans.map(a => [a, cellule('sources/drees-professions/demographie-infirmieres-salariees-2021-2023.csv', { 'Région': '00-France entière (hors Mayotte)', 'Département': '00-France entière (hors Mayotte)', "Secteur d'activité": '0-Ensemble', 'Spécialité': '0-Ensemble', 'Sexe': '0-Ensemble', "Tranche d'âge": '00-Ensemble' }, `effectif_${a}`)]));
  const lib = Object.fromEntries(ans.map(a => [a, cellule('sources/drees-professions/demographie-infirmieres-liberales-2021-2023.csv', { region: '00 - Ensemble', departement: '00 - Ensemble', sexe: '0 - Ensemble', tranche_age: '00 - Ensemble' }, `effectif_${a}`)]));
  const e = (v, r) => ({ ...enrEff(v, r), annee: 2023 });
  return {
    liberal: e(lib, 'DREES, démographie des professionnels de santé : infirmières libérales (SNDS agrégé), effectifs, France entière (extrait sources/drees-professions/demographie-infirmieres-liberales-2021-2023.csv)'),
    salarie: e(sal, 'DREES, démographie des professionnels de santé : infirmières salariées (Base Tous salariés), effectifs, France hors Mayotte (extrait sources/drees-professions/demographie-infirmieres-salariees-2021-2023.csv)'),
  };
}
function revenuDrees(profession, specialite = 'sans objet', regroupement = specialite) {
  const { tete, lignes } = csv(REV);
  const i = k => tete.indexOf(k);
  const v = Object.fromEntries([2017, 2021].map(a => {
    const l = lignes.find(x => x[i('profession')].replace(/²$/, '') === profession && x[i('regroupement')] === regroupement && x[i('specialite')] === specialite && x[i('annee')] === String(a));
    if (!l) throw new Error(`Revenu DREES absent : ${profession} ${specialite} ${a}`);
    return [a, Number(l[i('revenu_liberal_ensemble')])];
  }));
  return { valeurs: v, unite: '€ par an', annee: 2021, statut: 'officiel', source: 'drees_revenus_liberaux', reference: `DREES, Les revenus des professionnels de santé libéraux (Études et résultats n° 1322 et n° 1383), revenu libéral annuel moyen en euros courants, ${profession}${specialite !== 'sans objet' ? `, ${specialite}` : ''} (extrait sources/drees-professions/revenus-liberaux-2017-2021.csv)`, date_controle: DATE_CONTROLE };
}
function rnaiCarmf(libelle) {
  // une cellule entre guillemets peut tenir sur deux lignes : on les rejoint
  const lignes = [];
  for (const l of lire(CARMF).split(/\r?\n/)) {
    if (lignes.length && (lignes.at(-1).match(/"/g) || []).length % 2) lignes[lignes.length - 1] += l; else lignes.push(l);
  }
  const v = {};
  let dans = false;
  for (const l of lignes) {
    const c = l.split(';');
    if (c[0] && c[0].trim()) dans = c[0].replace(/"/g, '').trim().startsWith(libelle);
    if (dans && /^20\d\d$/.test(c[1])) v[+c[1]] = Number(c[3].replace(/[\s €]/g, ''));
  }
  if (Object.keys(v).length !== 3) throw new Error(`RNAI CARMF incomplet : ${libelle}`);
  return { valeurs: v, unite: '€ par an', annee: 2024, statut: 'officiel', source: 'carmf_rnai', reference: `CARMF, revenu net d’activité indépendante (RNAI) moyen, ${libelle.toLowerCase()} (chiffres clés 2026 ; extrait sources/carmf/carmf-rnai-2022-2024-extrait.csv)`, date_controle: DATE_CONTROLE };
}
const salaire = (valeur, motif, categorie) => ({ valeurs: { 2023: lu(valeur, F08, motif) }, unite: '€ net par mois en EQTP', annee: 2023, statut: 'officiel', source: 'drees_es2026_effectifs', reference: `DREES, Les établissements de santé, édition 2026, fiche 08, tableau 1 (salaires mensuels nets moyens en EQTP, 2023, ensemble des établissements), ${categorie}, p. 2 du PDF`, date_controle: '2026-12-08' });

export function reperes() {
  return {
    medecins: {
      effectifs: effectifsRpps('medecins'),
      densite: densitesRpps('medecins'),
      specialites: {
        generalistes: { effectifs: effectifsMedSpec('1-Médecine générale', 'médecine générale'), densite: densitesRpps('medecins', '1-Médecine générale', 'médecine générale') },
        specialistes: { effectifs: effectifsMedSpec('2-Autres spécialités', 'autres spécialités'), densite: densitesRpps('medecins', '2-Autres spécialités', 'autres spécialités') },
      },
      revenu_liberal: { generalistes: revenuDrees('Médecins', 'Omnipraticiens', 'Omnipraticiens'), ensemble: revenuDrees('Médecins', 'Ensemble', 'Ensemble') },
      rnai: { generalistes: rnaiCarmf('Médecine générale'), specialistes: rnaiCarmf('Moyenne des spécialistes'), ensemble: rnaiCarmf('Ensemble des déclarations') },
      salaire_hospitalier: salaire(6795, 'Médecins, chirurgiens-dentistes, 6 811 \\+4,8 6 915 \\+4,0 6 274 \\+5,7 6 795', 'médecins, chirurgiens-dentistes et pharmaciens'),
    },
    dentistes: { effectifs: effectifsRpps('dentistes'), densite: densitesRpps('dentistes'), revenu_liberal: { ensemble: revenuDrees('Chirurgiens-dentistes') } },
    pharmaciens: { effectifs: effectifsRpps('pharmaciens'), densite: densitesRpps('pharmaciens'), secteurs: { officine: effectifsSecteur('pharmaciens', '05-Pharmacie', 'Pharmacie'), laboratoire: effectifsSecteur('pharmaciens', '06-Laboratoire', 'Laboratoire') } },
    sages_femmes: {
      effectifs: effectifsRpps('sages-femmes'), densite: densitesRpps('sages-femmes'), revenu_liberal: { ensemble: revenuDrees('Sages-femmes') },
      salaire_hospitalier: salaire(3538, 'Sages-femmes 3 569 \\+2,7 3 552 \\+4,7 3 345 \\+4,6 3 538', 'sages-femmes'),
    },
    infirmiers: {
      effectifs: effectifsInfirmiers(), revenu_liberal: { ensemble: revenuDrees('Infirmiers') },
      salaire_hospitalier: salaire(2804, 'Infirmiers 2 872 \\+2,2 2 625 \\+4,5 2 602 \\+4,2 2 804', 'infirmiers'),
    },
    kines: { effectifs: effectifsRpps('kines'), densite: densitesRpps('kines'), revenu_liberal: { ensemble: revenuDrees('Kinésithérapeutes') } },
    aides_soignants: { salaire_hospitalier: salaire(2258, 'Aides soignants et agents 2 397 \\+4,4 1 988 \\+5,3 1 911 \\+5,5 2 258', 'aides-soignants et agents de service hospitalier') },
  };
}

export function construire() {
  return {
    description: 'Périmètre « Professions » (version 0.75.0) : regroupement par profession des destinations « Salaires » et « Revenus libéraux » du bloc d’emploi des ressources (mêmes montants que la CSBM). Professions, sous-professions (salariées ou libérales), règles d’affectation des flux, clés de répartition estimées (2023) et repères des fiches. Écrit par outils/importer-professions.mjs.',
    professions: PROFESSIONS,
    sous_professions: SOUS_PROFESSIONS,
    regles: REGLES,
    cles: cles(),
    reperes: reperes(),
    reperes_offreurs: reperesOffreurs(),
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const d = construire();
  if (process.argv.includes('--ecrire')) {
    fs.writeFileSync(path.join(RACINE, SORTIE), versTexte(d));
    console.log(`${SORTIE} écrit : ${d.professions.length} professions, ${d.sous_professions.length} sous-professions, ${Object.keys(d.cles).length} clés.`);
  } else console.log(JSON.stringify(d.cles, null, 1).slice(0, 3000));
}
