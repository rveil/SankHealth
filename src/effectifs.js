// Onglet « Effectifs » des fiches (version 0.75.0, lot 5 ; refondu en 0.76.1 ;
// étendu en 0.78.0) : effectifs seuls, sans aucun ratio montant / effectif
// (décision de l'auteur).
//
// Règles (décisions de l'auteur) :
//   - une seule année : celle de la vue. Convention : la situation en fin
//     d'année. Pour l'année N, effectifs du RPPS (et du répertoire ADELI) au
//     1er janvier N+1, salariés des établissements en ETP moyens de l'année N
//     et praticiens libéraux au 31 décembre N (SAE), infirmières libérales
//     actives en décembre N (SNDS), entreprises et salariés de l'année N
//     (Ésane), chiffres des groupes et des structures de l'année N. Si l'année
//     n'est pas publiée, la plus proche l'est, et l'onglet le dit ;
//   - version 0.78.0 : « source publique au plus près, et encart ». Un bloc
//     sans source à sa mesure montre la meilleure source publique, et un encart
//     en tête de l'onglet dit l'écart de champ (texte dans data/effectifs.json,
//     « encarts », par périmètre : src/encarts.js). Pas d'onglet (null) quand
//     aucune source n'est proche ;
//   - périmètres : CSBM, DCSi et ONDAM (mêmes effectifs, seul le montant du
//     bloc change ; l'encart peut changer), « Professions » : offreurs de la
//     colonne du milieu, effectifs du mode d'exercice qu'ils rémunèrent ;
//     métiers de la colonne de droite, tous modes d'exercice réunis, avec la
//     ventilation par mode (effectifsMetier) ;
//   - structures sans professionnels propres (maisons de santé, CPTS, centres
//     de santé, soins de longue durée, grossistes-répartiteurs) : nombre de
//     structures.
//
// Chiffres : repères de data/professions.json (reperes, reperes_offreurs) et
// data/effectifs.json (outils/importer-effectifs.mjs).

import { texteEncart, dimensionsEncart } from './encarts.js';
import { ecartDeChamp, champMontant, champNomme } from './champs.js';

const nf = v => Math.round(v).toLocaleString('fr-FR');
const nf1 = v => v.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const UNITES = { personnes: 'personnes', ETP: 'ETP', 'établissements': 'établissements', entreprises: 'entreprises', 'pour 100 000 habitants': 'pour 100 000 hab.', structures: 'structures', centres: 'centres', lits: 'lits', 'véhicules': 'véhicules' };
export const UNITES_AFFICHEES = Object.values(UNITES);

// Conventions de date par nature de source : année visée et libellé de la date.
const DATES = {
  rpps: { decalage: 1, texte: k => `au 1er janvier ${k}` },
  snds: { decalage: 0, texte: k => `situation de décembre ${k}` },
  etp: { decalage: 0, texte: k => `moyenne de l’année ${k}` },
  fin: { decalage: 0, texte: k => `au 31 décembre ${k}` },
  juin: { decalage: 0, texte: k => `au 30 juin ${k}` },
  annee: { decalage: 0, texte: k => `en ${k}` },
};

// Clé publiée la plus proche de la cible : la cible, sinon la plus récente antérieure, sinon la plus ancienne postérieure.
export function anneePubliee(valeurs, cible) {
  const ks = Object.keys(valeurs || {}).filter(k => valeurs[k] != null).map(Number).sort((a, b) => a - b);
  if (!ks.length) return null;
  if (ks.includes(cible)) return { cle: cible, exacte: true };
  const avant = ks.filter(k => k < cible);
  return { cle: avant.length ? avant[avant.length - 1] : ks[0], exacte: false };
}
const valeurDe = (enr, cle) => ('valeur' in enr ? (enr.annee === cle ? enr.valeur : null) : enr.valeurs[cle]);
const valeursDe = enr => ('valeur' in enr ? { [enr.annee]: enr.valeur } : enr.valeurs);
// Une composante peut être une suite d'enregistrements (par exemple RPPS, puis
// ADELI avant 2025) : le premier qui publie l'année retenue.
const resoudre = (x, cle) => (Array.isArray(x) ? x.find(e => e && valeurDe(e, cle) != null) || null : x);
const premier = x => (Array.isArray(x) ? x.filter(Boolean) : [x]);
const union = x => Object.assign({}, ...premier(x).reverse().map(valeursDe));

// Bloc : titre, champ, date (convention), lignes { libelle, valeur, unite, statut, total },
// exercice (liberal, salarie, mixte, structure : filtre de la vue « Professions »), clé d'encart.
// elements : [{ libelle, enr, total?, somme?: [enr, enr] }] ; enr ou membre de somme : enregistrement ou suite.
function bloc(titre, champ, nature, elements, annee, opts = {}) {
  const els = elements.filter(e => e && (e.enr || (e.somme && e.somme.every(Boolean))));
  if (!els.length) return null;
  const d = DATES[nature], cible = annee + d.decalage;
  const ref = els[0].enr || els[0].somme[0];
  const choix = anneePubliee(union(ref), cible);
  if (!choix) return null;
  const utilises = [];
  const lignes = els.map(e => {
    const enrs = (e.enr ? [e.enr] : e.somme).map(x => resoudre(x, choix.cle));
    if (enrs.some(x => !x)) return null;
    const vs = enrs.map(x => valeurDe(x, choix.cle));
    if (vs.some(v => v == null)) return null;
    utilises.push(...enrs);
    const v = vs.reduce((a, b) => a + b, 0), u = enrs[0].unite;
    return { libelle: e.libelle, brut: v, valeur: u === 'pour 100 000 habitants' ? nf1(v) : nf(v), unite: UNITES[u] || u, statut: enrs.some(x => x.statut === 'calcule') || enrs.length > 1 ? (enrs.every(x => x.statut === 'officiel') ? 'officiel' : 'calcule') : enrs[0].statut, total: !!e.total };
  }).filter(Boolean);
  if (!lignes.length) return null;
  const sources = [...new Set(utilises.map(x => x.source))];
  const methodes = [...new Set(utilises.map(x => x.methode).filter(Boolean))];
  const pos = choix.exacte ? null : choix.cle < cible ? 'dernière année publiée' : 'première année publiée';
  // rupture de série (ADELI puis RPPS) : signalée quand l'année retenue est la première du nouveau répertoire
  const ruptures = [...new Set(utilises.map(x => x.rupture).filter(x => x && x.annee === choix.cle).map(x => x.texte))];
  return { titre, champ, date: d.texte(choix.cle), annee: choix.cle, exacte: choix.exacte, ecart: pos ? `Année ${annee} non publiée : ${pos}.` : null, rupture: ruptures.join(' ') || null, lignes, sources, methodes, exercice: opts.exercice || null, encart: opts.encart || null, declaration: opts.champ || null, composante: opts.composante || null };
}

const LIBERAUX_RPPS = 'Libéraux : exercice libéral exclusif, ou mixte (à la fois libéral et salarié), compté avec les libéraux.';
const CHAMP_RPPS = `Personnes en activité, RPPS (DREES), France entière. ${LIBERAUX_RPPS}`;
// Libellés validés par l'auteur le 24 décembre 2026 (version 0.82, libellés alignés sur la note « Lisez-moi » de la DREES,
// sources/drees-professions/drees-lisez-moi-demographie-ps-extrait.txt, p. 1 et 3-4) : la DREES
// compte « en exercice » les professions paramédicales sans ordre professionnel passées au RPPS
// (orthophonistes, orthoptistes, ergothérapeutes…), « actifs occupés » (en activité) les
// professions à ordre (médecins, chirurgiens-dentistes, sages-femmes, pharmaciens,
// masseurs-kinésithérapeutes, pédicures-podologues) et les professions de l'ADELI.
const CHAMP_RPPS_EXERCICE = `Personnes en exercice, RPPS (DREES), France entière. ${LIBERAUX_RPPS}`;
const CHAMP_RPPS_ORTHO_PODO = `Personnes en exercice (orthophonistes, sans ordre professionnel) ou en activité (pédicures-podologues, profession à ordre), RPPS (DREES), France entière. ${LIBERAUX_RPPS}`;
const CHAMP_RPPS_AUTRES_PS = `Personnes en activité (masseurs-kinésithérapeutes, chirurgiens-dentistes, sages-femmes, pédicures-podologues) ou en exercice (orthophonistes), RPPS (DREES), France entière. ${LIBERAUX_RPPS}`;
const CHAMP_DENSITE = 'Densité : libéraux exclusifs et mixtes pour 100 000 habitants, population estimée par l’Insee (somme des densités publiées).';
// Validé par l'auteur le 24 décembre 2026 : auxiliaires (sans ordre) « en activité » dans l'ADELI, « en exercice » dans le RPPS (même note de la DREES)
const CHAMP_ADELI = 'Personnes en activité dans le répertoire ADELI au 1er janvier jusqu’en 2024, puis en exercice dans le RPPS, quand il publie le mode d’exercice, France entière (DREES) ; « libéraux ou mixtes » : exercice libéral exclusif ou mixte (ADELI), somme des deux (RPPS). Le passage d’un répertoire à l’autre rompt la série.';

// Libéraux d'une profession ou d'une spécialité : exclusifs, mixtes, ensemble, puis densité si publiée.
function blocLiberaux(L, titre, annee, densite, complement = '', encart = null, champ = 'rpps_med_liberaux', composante = null, base = CHAMP_RPPS) {
  if (!L) return null;
  return bloc(titre, `${base}${densite ? ' ' + CHAMP_DENSITE : ''}${complement ? ' ' + complement : ''}`, 'rpps', [
    { libelle: 'Libéraux exclusifs', enr: L.liberal_exclusif },
    { libelle: 'Exercice mixte (libéral et salarié)', enr: L.mixte },
    { libelle: 'Ensemble (libéraux ou mixtes)', somme: [L.liberal_exclusif, L.mixte], total: true },
    ...(densite ? [{ libelle: 'Densité (libéraux ou mixtes)', enr: densite }] : []),
  ], annee, { exercice: 'liberal', encart, champ, composante });
}
const CHAMP_IDE = 'Infirmières et infirmiers libéraux ayant une activité dans l’année, situation de décembre (SNDS agrégé, DREES), France entière ; les infirmiers à la fois libéraux et salariés y figurent.';
function blocInfirmiers(L, annee, titre = 'Infirmiers libéraux', complement = ' Les IPA libérales en font partie : leur effectif propre n’est pas publié.', encart = 'infirmiers', champ = 'snds_ide') {
  return bloc(titre, CHAMP_IDE + complement, 'snds', [{ libelle: 'Infirmiers libéraux', enr: L.infirmiers.liberal }], annee, { exercice: 'liberal', encart, champ });
}
// Ligne « libéraux ou mixtes » d'une profession, pour un regroupement (une ligne par profession).
const ligneProf = (libelle, L) => (L ? { libelle, somme: [L.liberal_exclusif, L.mixte] } : null);

// Établissements de santé (SAE) : établissements, puis salariés par profession (ETP), puis praticiens libéraux.
// Es : une catégorie de la SAE, ou plusieurs, sommées (vue ONDAM : publics et non lucratifs).
const CATEGORIES = [['personnel_medical', 'Personnel médical salarié'], ['internes', 'Internes et docteurs juniors'], ['sages_femmes', 'Sages-femmes'], ['infirmiers', 'Infirmiers'], ['aides_soignants', 'Aides-soignants'], ['autres_soignants', 'Autres soignants et médico-techniques'], ['administratifs_techniques', 'Administratifs et techniques'], ['ensemble', 'Ensemble des salariés']];
const CHAMP_SAE = 'Statistique annuelle des établissements de santé (SAE, DREES), bases statistiques, France entière.';
const CHAMP_ETP = 'Salariés en équivalent temps plein (ETP moyens annuels rémunérés). Personnel médical : médecins, pharmaciens et chirurgiens-dentistes salariés ; infirmiers : y compris spécialisés, IPA et cadres ; aides-soignants : y compris auxiliaires de puériculture et accompagnants éducatifs et sociaux.';
const ligneSae = (Es, k, libelle, total = false) => (Es.every(E => E && E[k]) ? (Es.length > 1 ? { libelle, somme: Es.map(E => E[k]), total } : { libelle, enr: Es[0][k], total }) : null);
// ventilation (option C, version 0.78.0) : [[catégorie SAE, libellé, dont?]] — statut juridique et qualité d'ESPIC
// à l'intérieur du bloc : établissements par statut, et tableau distinct des salariés (ETP) par statut.
function blocsEtablissements(Es, titre, champ, annee, encart = null, prive = false, decl = null, ventilation = null) {
  Es = [].concat(Es);
  if (!Es.every(Boolean)) return [];
  const V = ventilation ? ventilation.filter(([E]) => E) : null;
  const parStatut = k => V.map(([E, l, dont]) => ({ libelle: dont ? `dont ${l}` : l, enr: E[k] })).concat([{ libelle: 'Ensemble', enr: Es[0][k], total: true }]);
  return [
    bloc(`${titre} : établissements`, `${CHAMP_SAE} ${champ} Établissements : entités géographiques (FINESS) répondant à la SAE, tous types de soins.`, 'annee', V ? parStatut('etablissements') : [ligneSae(Es, 'etablissements', 'Établissements')], annee, { exercice: 'structure', encart, champ: decl }),
    V ? bloc(`${titre} : salariés par statut juridique`, `${CHAMP_SAE} ${CHAMP_ETP} Ventilation par statut juridique et qualité d’ESPIC (table ID, variables STJR et ESPIC) ; « dont » : partie de la ligne qui précède.`, 'etp', parStatut('ensemble'), annee, { exercice: 'salarie', encart, champ: decl }) : null,
    bloc(`${titre} : salariés par profession`, `${CHAMP_SAE} ${CHAMP_ETP}${prive ? '' : ' L’activité libérale des praticiens hospitaliers salariés (exercice mixte) n’est pas publiée par établissement.'}`, 'etp',
      CATEGORIES.map(([k, l]) => ligneSae(Es, k, l, k === 'ensemble')), annee, { exercice: 'salarie', encart, champ: decl }),
    bloc(`${titre} : praticiens libéraux`, `${CHAMP_SAE} Praticiens non salariés qui exercent dans ces établissements, en personnes (et non en ETP).`, 'fin',
      [ligneSae(Es, 'liberaux_effectif', 'Praticiens libéraux')], annee, { exercice: 'liberal', encart, champ: decl }),
  ].filter(Boolean).filter(b => !(/praticiens libéraux$/.test(b.titre) && b.lignes[0].valeur === '0')); // aucun praticien libéral (AP-HP) : pas de tableau à zéro
}
const CHAMP_ESANE = 'Entreprises de la sous-classe et leurs salariés en équivalent temps plein, moyenne de l’année (Insee, Ésane) ; les entreprises sans salarié sont comptées.';
function blocEsane(x, titre, annee, encart = null, lignes = ['entreprises', 'salaries_etp'], champ = null, composante = null) {
  if (!x) return null;
  const L = { entreprises: { libelle: 'Entreprises', enr: x.entreprises }, salaries_etp: { libelle: 'Salariés (ETP)', enr: x.salaries_etp } };
  return bloc(titre, CHAMP_ESANE, 'annee', lignes.map(k => L[k]), annee, { exercice: lignes.length > 1 ? 'mixte' : lignes[0] === 'entreprises' ? 'liberal' : 'salarie', encart, champ, composante });
}

// Blocs SAE du site : identifiant du nœud → [catégorie(s) de l'extrait, titre, champ, clé d'encart].
const ETAB = {
  agg_es_pub: ['public', 'Hôpitaux publics', 'Établissements publics de santé.', 'hopitaux_publics', 'sae_public'],
  chu_chr: ['chu_chr', 'CHU et CHR', 'Centres hospitaliers régionaux et universitaires (catégorie regroupée PUB1).', 'hopitaux_chu', 'sae_chu'],
  ch: ['ch', 'Centres hospitaliers', 'Établissements publics hors CHU et CHR : centres hospitaliers, y compris les établissements de psychiatrie publique, les unités et établissements de soins de longue durée et les hôpitaux d’instruction des armées.', 'hopitaux_publics', 'sae_public'],
  'autres.chu_chr': ['autres_chu_chr', 'Autres CHU et CHR', 'CHU et CHR hors les huit que le site isole.', 'hopitaux_chu', 'sae_chu'],
  chu_aphp: ['chu_aphp', 'AP-HP', 'Entité juridique de l’AP-HP (FINESS 750712184) : tous ses sites.', 'hopitaux_chu', 'sae_chu'],
  chu_hcl: ['chu_hcl', 'Hospices civils de Lyon', 'Entité juridique des HCL (FINESS 690781810) : tous ses sites.', 'hopitaux_chu', 'sae_chu'],
  chu_aphm: ['chu_aphm', 'AP-HM', 'Entité juridique de l’AP-HM (FINESS 130786049) : tous ses sites.', 'hopitaux_chu', 'sae_chu'],
  chu_lille: ['chu_lille', 'CHU de Lille', 'Entité juridique du CHU de Lille (FINESS 590780193) : tous ses sites.', 'hopitaux_chu', 'sae_chu'],
  chu_bordeaux: ['chu_bordeaux', 'CHU de Bordeaux', 'Entité juridique du CHU de Bordeaux (FINESS 330781196) : tous ses sites.', 'hopitaux_chu', 'sae_chu'],
  chu_montpellier: ['chu_montpellier', 'CHU de Montpellier', 'Entité juridique du CHU de Montpellier (FINESS 340780477) : tous ses sites, soins de longue durée compris.', 'hopitaux_chu', 'sae_chu'],
  chu_nice: ['chu_nice', 'CHU de Nice', 'Entité juridique du CHU de Nice (FINESS 060785011) : tous ses sites.', 'hopitaux_chu', 'sae_chu'],
  chu_dijon: ['chu_dijon', 'CHU de Dijon', 'Entité juridique du CHU de Dijon (FINESS 210780581) : tous ses sites.', 'hopitaux_chu', 'sae_chu'],
  // privé : établissements classés par mode de fixation des tarifs (option C de l'étude du statut juridique), comme les montants
  agg_espic: ['tp_non_lucratif', 'Privé non lucratif aux tarifs publics', 'Établissements privés à but non lucratif financés comme le secteur public : mode de fixation des tarifs « dotation globale » (ex-DG) de la SAE, ESPIC ou non, CLCC compris.', 'non_lucratifs', 'sae_tp_non_lucratif', 'tp'],
  espic: ['tp_non_lucratif', 'Privé non lucratif aux tarifs publics', 'Établissements privés à but non lucratif financés comme le secteur public : mode de fixation des tarifs « dotation globale » (ex-DG) de la SAE, ESPIC ou non, CLCC compris.', 'non_lucratifs', 'sae_tp_non_lucratif', 'tp'],
  espic_hors_clcc: ['tp_hors_clcc', 'Privé non lucratif aux tarifs publics hors CLCC', 'Établissements privés à but non lucratif financés comme le secteur public (ex-DG), hors centres de lutte contre le cancer.', 'non_lucratifs', 'sae_tp_non_lucratif'],
  clcc: ['tp_clcc', 'Centres de lutte contre le cancer', 'Centres de lutte contre le cancer (catégorie regroupée PNL6), financés comme le secteur public (ex-DG).', null, 'sae_tp_clcc'],
  agg_es_priv: ['tpr', 'Cliniques et autres privés aux tarifs privés', 'Établissements à but lucratif et établissements à but non lucratif aux tarifs privés : mode de fixation des tarifs ex-OQN, tarif d’autorité ou « autres » de la SAE (classement des deux derniers à valider), comme le secteur privé des comptes de la santé.', 'cliniques', 'sae_tpr', 'tpr'],
  cliniques: ['tpr', 'Cliniques et autres privés aux tarifs privés', 'Établissements à but lucratif et établissements à but non lucratif aux tarifs privés : mode de fixation des tarifs ex-OQN, tarif d’autorité ou « autres » de la SAE (classement des deux derniers à valider), comme le secteur privé des comptes de la santé.', 'cliniques', 'sae_tpr', 'tpr'],
};
// Vue ONDAM : le poste « Établissements publics et ESPIC » réunit les deux regroupements.
const ETAB_ONDAM = { agg_es_pub: [['public', 'tp_non_lucratif'], 'Établissements publics et privé non lucratif aux tarifs publics', 'Établissements publics de santé et établissements privés à but non lucratif financés comme le secteur public (ex-DG), somme des deux.', 'hopitaux_publics_ondam', 'sae_public_tp'] };
// Ventilation par statut juridique à l'intérieur d'un bloc (catégories de l'extrait par mode de fixation des tarifs).
const VENTILATIONS = {
  tp: [['tp_espic', 'ESPIC'], ['tp_non_espic', 'non lucratifs non ESPIC']],
  tpr: [['tpr_lucratif', 'établissements à but lucratif'], ['tpr_non_lucratif_ex_oqn', 'non lucratifs ex-OQN'], ['tpr_non_lucratif_ex_oqn_espic', 'ESPIC', true], ['tpr_non_lucratif_autres', 'non lucratifs à tarif d’autorité ou « autres »']],
};
const SPEC = {
  spec_ophtalmologie: ['Ophtalmologistes libéraux', ''], spec_orl: ['ORL libéraux', 'Spécialité agrégée du RPPS « oto-rhino-laryngologie ».'],
  spec_anesthesie: ['Anesthésistes-réanimateurs libéraux', 'Spécialité agrégée du RPPS « anesthésie-réanimation », médecine intensive-réanimation comprise.'],
  spec_cardiologie: ['Cardiologues libéraux', 'Spécialité agrégée du RPPS « cardiologie ».'], spec_dermatologie: ['Dermatologues libéraux', ''],
  spec_gynecologie: ['Gynécologues libéraux', 'Spécialité agrégée du RPPS « gynécologie » : gynécologie médicale et obstétrique.'],
  spec_pediatrie: ['Pédiatres libéraux', 'Spécialité agrégée du RPPS « pédiatrie », génétique médicale comprise ; la pédopsychiatrie est comptée en psychiatrie.'],
  spec_psychiatrie: ['Psychiatres libéraux', 'Spécialité agrégée du RPPS « psychiatrie », pédopsychiatrie et neuropsychiatrie comprises.'],
};
const CHAMP_SPEC_DETAIL = 'Médecins en activité, RPPS (DREES), France entière, spécialité détaillée, tous modes d’exercice réunis (feuille « Effectifs par spécialités ») : le RPPS ne publie le mode d’exercice que par spécialité regroupée.';
// Professions de l'ADELI (puis du RPPS) : orthoptistes, audioprothésistes et autres auxiliaires.
const AUX = [['orthoptistes', 'Orthoptistes'], ['psychologues', 'Psychologues'], ['ergotherapeutes', 'Ergothérapeutes'], ['psychomotriciens', 'Psychomotriciens'], ['dieteticiens', 'Diététiciens'], ['audioprothesistes', 'Audioprothésistes']];
const auxLib = (A, k) => A[k] && [A[k].liberal_rpps, A[k].liberal_adeli];
const auxTot = (A, k) => A[k] && [A[k].ensemble_rpps, A[k].ensemble_adeli];
function blocAuxiliaire(A, k, titre, annee, encart, champ = 'adeli_liberaux', composante = null) {
  if (!A[k]) return null;
  return bloc(titre, CHAMP_ADELI, 'rpps', [
    { libelle: 'Libéraux ou mixtes', enr: auxLib(A, k) },
    { libelle: 'Ensemble (tous modes d’exercice)', enr: auxTot(A, k), total: true },
  ], annee, { exercice: 'liberal', encart, champ, composante });
}
function blocAuxiliairesLiberaux(A, cles, titre, annee, encart = null, champ = 'adeli_liberaux') {
  return bloc(titre, `${CHAMP_ADELI} Une ligne par profession.`, 'rpps', cles.map(k => A[k] ? { libelle: AUX.find(x => x[0] === k)[1], enr: auxLib(A, k) } : null), annee, { exercice: 'liberal', encart, champ });
}
// Structures (maisons de santé, CPTS, centres de santé, soins de longue durée, grossistes) : nombre publié.
function blocStructure(s, titre, nature, annee, encart = null, champ = null, composante = null) {
  if (!s) return null;
  return bloc(titre, s.champ, nature, s.lignes.map(l => ({ libelle: l.libelle, enr: l.suite || l, total: !!l.total })), annee, { exercice: s.exercice || 'structure', encart, champ, composante });
}
// Groupes de cliniques : salariés, praticiens et établissements publiés par le groupe.
function blocGroupe(g, titre, annee) {
  if (!g) return null;
  return bloc(titre, g.champ, g.date || 'annee', [
    { libelle: g.libelle_salaries || 'Salariés', enr: g.salaries },
    { libelle: 'Praticiens', enr: g.praticiens },
    { libelle: 'Établissements', enr: g.etablissements },
  ].filter(l => l.enr), annee, { exercice: 'mixte', encart: g.encart || 'groupes_cliniques', champ: g.declaration || 'groupe' });
}

// Périmètres qui ont l'onglet : CSBM, DCSi, ONDAM (offreurs) et « Professions ».
// « etablissements » (vue des établissements de santé, version 0.78.0) : mêmes blocs, mêmes montants et mêmes règles de champ qu'en CSBM.
export const PERIMETRES_EFFECTIFS = ['csbm', 'dcsi', 'ondam', 'professions'];

// Blocs CSBM (et DCSi, ONDAM) d'un offreur.
function blocsOffreur(donnees, id, A, perimetre) {
  const P = donnees.professions, X = donnees.effectifs || {};
  const R = P.reperes, H = P.reperes_offreurs, L = H.liberaux;
  const S = X.specialites || {}, AX = X.auxiliaires || {}, ST = X.structures || {}, ES = { ...H.esane, ...(X.esane || {}) }, G = X.groupes || {};
  const dens = (x => x && x.densite && x.densite.liberal);
  const sp = R.medecins.specialites || {};
  const pharma = (s, titre, champ, encart, composante = null) => bloc(titre, `${CHAMP_RPPS} Pharmaciens du secteur d’activité correspondant (RPPS) : libéraux (titulaires et associés) et salariés (adjoints et autres).`, 'rpps',
    [{ libelle: 'Pharmaciens libéraux ou mixtes', enr: s.liberal }, { libelle: 'Pharmaciens salariés', enr: s.salarie }], A, { exercice: 'mixte', champ, encart, composante });
  const sae = k => (H.etablissements || {})[k] || (X.etablissements_mft || {})[k];
  if (perimetre === 'ondam' && ETAB_ONDAM[id]) { const [b, t, c, e, d] = ETAB_ONDAM[id]; return blocsEtablissements(b.map(sae), t, c, A, e, false, d); }
  if (ETAB[id]) {
    const [b, t, c, e, d, v] = ETAB[id];
    const ventilation = v ? VENTILATIONS[v].map(([k, l, dont]) => [sae(k), l, dont]) : null;
    return blocsEtablissements(sae(b), t, c, A, e, b === 'tpr', d, ventilation);
  }
  // médecins : l'encart renvoie à l'onglet Détail quand celui-ci affiche les rémunérations en clinique de la catégorie
  const encMed = (((X.clinique || {}).correspondances || {})[id]) ? 'medecins_cliniques_detail' : 'medecins_cliniques';
  if (SPEC[id]) return [blocLiberaux(L[id], SPEC[id][0], A, null, SPEC[id][1], encMed)];
  // composantes d'un regroupement : chaque tableau se compare au montant de sa composante
  const ambulances = () => blocEsane(H.esane.ambulances, 'Ambulances (sous-classe 8690A)', A, 'esane_activite', undefined, 'esane_ambulances', 'ambulances_vsl');
  const taxisCdc = () => blocStructure(ST.taxis_conventionnes, 'Taxis conventionnés', 'annee', A, null, 'cdc_taxis', 'taxis');
  const taxis = () => blocEsane(ES.taxis, 'Taxis (sous-classe 4932Z)', A, 'taxis_esane', undefined, 'esane_taxis', 'taxis');
  const optique = () => blocEsane(H.esane.optique, 'Commerces de détail d’optique (sous-classe 4778A)', A, 'esane_activite', undefined, 'esane_optique', 'opticiens');
  const articles = () => blocEsane(H.esane.articles_medicaux, 'Commerce de détail d’articles médicaux et orthopédiques (sous-classe 4774Z)', A, 'distrib_dm', undefined, 'esane_articles_medicaux', 'distrib_dm');
  const audio = () => blocAuxiliaire(AX, 'audioprothesistes', 'Audioprothésistes', A, null, 'rpps_audio', 'audio');
  const officines = () => [pharma(R.pharmaciens.secteurs.officine, 'Pharmaciens d’officine', 'rpps_officines', 'pharmacies', 'pharmacies'), blocEsane(H.esane.pharmacies, 'Pharmacies d’officine (sous-classe 4773Z)', A, 'pharmacies', undefined, 'esane_officines', 'pharmacies')];
  const labos = () => [pharma(R.pharmaciens.secteurs.laboratoire, 'Pharmaciens de laboratoire', 'rpps_labo', 'laboratoires', 'labos'), blocEsane(H.esane.laboratoires, 'Laboratoires d’analyses médicales (sous-classe 8690B)', A, 'laboratoires', undefined, 'esane_labos', 'labos')];
  const msp = () => blocStructure(ST.msp, 'Maisons de santé pluriprofessionnelles', 'annee', A, null, 'structures_msp', 'msp');
  const cpts = () => blocStructure(ST.cpts, 'Communautés professionnelles territoriales de santé', 'annee', A, null, 'structures_cpts', 'cpts');
  const cds = (k, titre, comp) => blocStructure(ST[k], titre, 'annee', A, null, 'structures_cds', comp);
  const auxiliaires = (encart = 'auxiliaires') => blocAuxiliairesLiberaux(AX, ['orthoptistes', 'psychologues', 'ergotherapeutes', 'psychomotriciens', 'dieteticiens'], 'Orthoptistes et autres auxiliaires : libéraux ou mixtes', A, encart);
  const f = {
    agg_med: () => [blocLiberaux(L.medecins, 'Médecins libéraux', A, dens(R.medecins), 'Toutes spécialités, médecine générale comprise.', encMed)],
    mg: () => [blocLiberaux(L.generalistes, 'Médecins généralistes libéraux', A, dens(sp.generalistes), 'Spécialité agrégée du RPPS « médecine générale ».', encMed)],
    ms: () => [blocLiberaux(L.specialistes, 'Médecins spécialistes libéraux', A, dens(sp.specialistes), 'Toutes spécialités hors médecine générale.', encMed)],
    spec_orthopedie: () => [bloc('Chirurgiens orthopédistes', CHAMP_SPEC_DETAIL, 'rpps', [{ libelle: 'Chirurgie orthopédique et traumatologie', enr: S.orthopedie }], A, { exercice: 'liberal', encart: 'specialite_tous_modes', champ: 'rpps_spec_tous_modes' })],
    spec_radiotherapie: () => [bloc('Oncologues radiothérapeutes', CHAMP_SPEC_DETAIL, 'rpps', [
      { libelle: 'Oncologie, option radiothérapie', enr: S.oncologie_radiotherapie }, { libelle: 'Radiothérapie (ancienne qualification)', enr: S.radiotherapie },
      { libelle: 'Ensemble', somme: [S.oncologie_radiotherapie, S.radiotherapie], total: true }], A, { exercice: 'liberal', encart: 'specialite_tous_modes', champ: 'rpps_spec_tous_modes' })],
    imagerie: () => [bloc('Radiologues et médecins nucléaires', CHAMP_SPEC_DETAIL, 'rpps', [
      { libelle: 'Radiodiagnostic', enr: S.radiodiagnostic }, { libelle: 'Radiologie, option radiologie interventionnelle avancée', enr: S.radiologie_interventionnelle },
      { libelle: 'Médecine nucléaire', enr: S.medecine_nucleaire },
      { libelle: 'Ensemble', somme: [S.radiodiagnostic, S.radiologie_interventionnelle, S.medecine_nucleaire], total: true }], A, { exercice: 'liberal', encart: 'imagerie', champ: 'rpps_imagerie' })],
    ide: () => [blocInfirmiers(L, A)],
    ipa: () => [blocStructure(ST.ipa, 'Infirmiers en pratique avancée', 'annee', A, 'ipa', 'ordre_ipa')],
    mk: () => [blocLiberaux(L.kines, 'Masseurs-kinésithérapeutes libéraux', A, dens(R.kines), '', 'kines', 'rpps_liberaux_hors_csbm')],
    dentistes: () => [blocLiberaux(L.dentistes, 'Chirurgiens-dentistes libéraux', A, dens(R.dentistes), '', 'dentistes', 'rpps_liberaux_hors_csbm')],
    sage_femmes: () => [blocLiberaux(L.sages_femmes, 'Sages-femmes libérales', A, dens(R.sages_femmes), '', 'paramed_clinique', 'rpps_liberaux_clinique')],
    orthophonistes: () => [blocLiberaux(L.orthophonistes, 'Orthophonistes libéraux', A, null, '', 'paramed_clinique', 'rpps_liberaux_clinique', null, CHAMP_RPPS_EXERCICE)],
    podologues: () => [blocLiberaux(L.podologues, 'Pédicures-podologues libéraux', A, null, '', 'paramed_clinique', 'rpps_liberaux_clinique')],
    orthoptistes: () => [blocAuxiliaire(AX, 'orthoptistes', 'Orthoptistes', A, 'auxiliaires')],
    autres_auxiliaires: () => [blocAuxiliairesLiberaux(AX, ['psychologues', 'ergotherapeutes', 'psychomotriciens', 'dieteticiens'], 'Autres auxiliaires médicaux : libéraux ou mixtes', A, 'autres_auxiliaires')],
    autres_ps: () => [
      bloc('Orthophonistes et pédicures-podologues : libéraux ou mixtes', `${CHAMP_RPPS_ORTHO_PODO} Une ligne par profession (orthophonistes : depuis le 1er janvier 2025).`, 'rpps',
        [ligneProf('Orthophonistes', L.orthophonistes), ligneProf('Pédicures-podologues', L.podologues)], A, { exercice: 'liberal', encart: 'auxiliaires', champ: 'rpps_liberaux_clinique' }),
      auxiliaires(),
    ],
    // regroupement : une ligne par profession (son contenu)
    agg_paramed: () => [
      bloc('Autres professionnels de ville : libéraux ou mixtes', `${CHAMP_RPPS_AUTRES_PS} Une ligne par profession dont l’effectif libéral est publié par le RPPS (orthophonistes : depuis le 1er janvier 2025).`, 'rpps',
        [ligneProf('Masseurs-kinésithérapeutes', L.kines), ligneProf('Chirurgiens-dentistes', L.dentistes), ligneProf('Sages-femmes', L.sages_femmes), ligneProf('Orthophonistes', L.orthophonistes), ligneProf('Pédicures-podologues', L.podologues)].filter(Boolean), A, { exercice: 'liberal', encart: 'paramed', champ: 'rpps_liberaux_hors_csbm' }),
      blocInfirmiers(L, A, 'Infirmiers libéraux', undefined, 'paramed'),
      auxiliaires('paramed'),
    ],
    agg_pharma: officines, pharmacies: officines, agg_biologie: labos, labos,
    ambulances_vsl: () => [ambulances()],
    taxis: () => [taxisCdc(), taxis()],
    transports: () => [ambulances(), taxisCdc(), taxis()],
    agg_transport: () => [ambulances(), taxisCdc(), taxis()],
    opticiens: () => [optique()], audio: () => [audio()], distrib_dm: () => [articles()],
    agg_biens: () => [optique(), articles(), audio()],
    grossistes: () => [blocStructure(ST.grossistes, 'Grossistes-répartiteurs', 'annee', A, null, 'ansm_grossistes'), blocEsane(ES.grossistes, 'Commerce de gros de produits pharmaceutiques (sous-classe 4646Z)', A, 'grossistes_esane', undefined, 'esane_grossistes')],
    // structures sans professionnels propres : nombre de structures
    msp: () => [msp()], cpts: () => [cpts()],
    cds_medicaux: () => [cds('cds_medicaux', 'Centres de santé médicaux et polyvalents')],
    cds_dentaires: () => [cds('cds_dentaires', 'Centres de santé dentaires')],
    cds_infirmiers: () => [cds('cds_infirmiers', 'Centres de santé infirmiers')],
    agg_exercice_coordonne: () => [msp(), cpts(), cds('centres_sante', 'Centres de santé', 'cds_medicaux')],
    sld: () => [blocStructure(ST.usld, 'Unités de soins de longue durée', 'annee', A, 'usld', 'structures_usld')],
  }[id];
  const liste = f ? f() : [];
  // groupes de cliniques (membres du bloc des cliniques)
  if (G[id]) liste.push(blocGroupe(G[id], G[id].titre, A));
  return liste;
}

// Exercices (salarié, libéral) que rémunère un offreur dans la vue « Professions » :
// flux de rémunération de ses offreurs de niveau 1 (graphe CSBM détaillé), mémorisés par modèle et par année.
const memoModes = new WeakMap();
function modesOffreur(donnees, modele, id, annee) {
  const M = modele && modele.METIERS;
  if (!M) return null;
  let parAnnee = memoModes.get(modele);
  if (!parAnnee) memoModes.set(modele, parAnnee = new Map());
  if (!parAnnee.has(annee)) {
    const { flux } = M.flux(modele.buildGraph(annee, { perimetre: 'csbm', detailDest: true, detailOff: true }));
    const parOffreur = {};
    for (const f of flux) if (f.value > 0) (parOffreur[f.de] = parOffreur[f.de] || new Set()).add(f.exercice);
    parAnnee.set(annee, parOffreur);
  }
  const parOffreur = parAnnee.get(annee), C = donnees.consommation;
  const membreDe = (C.detail_offreurs || []).find(d => d.membres.some(m => m.id === id));
  const ids = parOffreur[id] ? [id] : membreDe ? [membreDe.offreur] : C.offreurs.filter(o => o.regroupement === id).map(o => o.id);
  const modes = new Set(ids.flatMap(x => [...(parOffreur[x] || [])]));
  return modes.size ? modes : null;
}

// Résultat de l'onglet : blocs, sources, encarts ; null sans bloc.
// Règle de champ (src/champs.js) : chaque tableau déclare son champ ; comparé au champ du
// montant du bloc (ou de sa composante, dans un regroupement) pour le périmètre, il porte
// les dimensions qui diffèrent (ecartChamp) ; s'il n'y en a aucune, pas d'encart.
// Encarts : [{ texte, dimensions }], en tête de l'onglet, une fois chacun.
// Champ des répertoires (data/effectifs.json, « champs_repertoires », version 0.81, révisé en 0.82 :
// « rpps_sans_ordre » pour les seuls blocs des professions sans ordre — auxiliaires, orthophonistes — d'après la note
// « Lisez-moi » de la DREES) : ajouté au champ des blocs ADELI et RPPS, une seule fois par onglet
// (« dits » : phrases déjà ajoutées à un bloc précédent).
function completerChamp(donnees, b, dits) {
  const R = (donnees.effectifs || {}).champs_repertoires;
  if (!R || typeof b.champ !== 'string') return;
  const phrases = [];
  if (b.champ.startsWith(CHAMP_ADELI)) phrases.push(R.adeli, R.rpps_sans_ordre);
  else if (b.champ.includes('(orthophonistes : depuis le 1er janvier 2025)') || /^Orthophonistes /.test(b.titre || '')) phrases.push(R.rpps_sans_ordre);
  // champ des professions à ordre : sur le total publié, tous modes d'exercice (onglet imprimable en trois pages au plus)
  else if (b.champ.startsWith(CHAMP_RPPS_TOUS)) phrases.push(R.rpps_ordres);
  const ajout = phrases.filter(p => p && !dits.has(p)).map(p => (dits.add(p), p)).join(' ');
  if (ajout) b.champ = `${b.champ} ${ajout}`;
}

function resultat(donnees, liste, perimetre, idMontant) {
  liste = liste.filter(Boolean);
  if (!liste.length) return null;
  const dits = new Set();
  for (const b of liste) completerChamp(donnees, b, dits);
  const encarts = new Map();
  for (const b of liste) {
    const m = champMontant(donnees, b.composante || idMontant, perimetre), e = b.declaration && champNomme(donnees, b.declaration);
    b.ecartChamp = m && e ? ecartDeChamp(m, e) : null;
    if (b.ecartChamp && !b.ecartChamp.length) {
      b.encart = null;
      // champ identique, signalé comme tel (fiche d'organisme d'un CHU nommé : même entité juridique)
      const notes = ((donnees.effectifs || {}).notes_champ || {}).textes || {};
      if (perimetre === 'organisme' && ((donnees.effectifs.montants || {})[idMontant] || {}).organisme === 'm_entite') b.noteChamp = notes.meme_entite || null;
    }
    const t = b.encart && b.ecartChamp && b.ecartChamp.length ? texteEncart(donnees, b.encart, perimetre) : null;
    if (!t) continue;
    const x = encarts.get(t) || { texte: t, dimensions: [], couvertes: dimensionsEncart(donnees, b.encart, perimetre) };
    x.dimensions = [...new Set([...x.dimensions, ...b.ecartChamp])];
    encarts.set(t, x);
  }
  return { blocs: liste, sources: [...new Set(liste.flatMap(b => b.sources))], encarts: [...encarts.values()].map(({ texte, dimensions }) => ({ texte, dimensions })) };
}

// Blocs de l'onglet pour un offreur (identifiant du nœud), l'année et le périmètre de la vue ;
// null sans source proche du bloc. Vue « Professions » : modele requis (modes d'exercice rémunérés).
export function effectifsOffreur(donnees, id, annee, perimetre = 'csbm', modele = null) {
  const P = donnees.professions;
  if (!P || !P.reperes || !P.reperes_offreurs || !P.reperes_offreurs.liberaux || ![...PERIMETRES_EFFECTIFS, 'organisme'].includes(perimetre)) return null;
  let liste = blocsOffreur(donnees, id, +annee, perimetre).filter(Boolean);
  if (perimetre === 'professions') {
    const modes = modesOffreur(donnees, modele, id, +annee);
    if (!modes) return null;
    liste = liste.filter(b => b.exercice === 'mixte' || modes.has(b.exercice));
  }
  return resultat(donnees, liste, perimetre, id);
}

// Médecins et professions de ville : rémunérations des praticiens de la catégorie perçues en clinique
// (DREES, comptes de la santé, fiche 09, tableau 2), affichées dans l'onglet Détail (décision de
// l'auteur : l'onglet Effectifs ne montre que des effectifs) ; année du montant, ou la plus proche publiée.
export function remunerationsClinique(donnees, id, annee) {
  const C = (donnees.effectifs || {}).clinique;
  const cats = C && C.correspondances[id];
  if (!cats) return null;
  const enrs = cats.map(k => C.categories[k]);
  const choix = anneePubliee(enrs[0].valeurs, annee);
  if (!choix || enrs.some(e => e.valeurs[choix.cle] == null)) return null;
  const v = enrs.reduce((t, e) => t + e.valeurs[choix.cle], 0);
  return { annee: choix.cle, exacte: choix.exacte, valeur: nf(v), unite: 'M€', categories: enrs.map(e => e.libelle), statut: enrs.length > 1 ? 'calcule' : 'officiel', sources: [...new Set(enrs.map(e => e.source))] };
}

// ---- Vue « Professions », colonne de droite : métiers (version 0.78.0) ----
// Bloc « met_<profession> » : effectif total, ventilé par mode d'exercice ;
// « met_<profession>@<exercice> » : effectif de ce mode ; « met_<sous-profession> » :
// source la plus proche, quand il y en a une.
const PREFIXE = 'met_';
// statuts de la SAE : privé classé par mode de fixation des tarifs (option C), comme les montants
const SAE3 = ['public', 'tp_non_lucratif', 'tpr'];
const LIB_SAE = { public: 'Établissements publics', tp_non_lucratif: 'Privé non lucratif aux tarifs publics', tpr: 'Cliniques et autres privés aux tarifs privés' };
// Salariés d'une catégorie de la SAE, par statut d'établissement, puis ensemble (ETP : tableau distinct,
// jamais ajouté à des personnes).
function blocSaeCategorie(H, cat, titre, statuts, annee, encart, champ) {
  const Es = statuts.map(s => H.etablissements[s] || (H.mft || {})[s]);
  if (!Es.every(E => E && E[cat])) return null;
  return bloc(titre, `${CHAMP_SAE} ${CHAMP_ETP}`, 'etp', [
    ...(statuts.length > 1 ? statuts.map((s, i) => ({ libelle: LIB_SAE[s], enr: Es[i][cat] })) : []),
    { libelle: statuts.length > 1 ? 'Ensemble' : LIB_SAE[statuts[0]], ...(statuts.length > 1 ? { somme: Es.map(E => E[cat]) } : { enr: Es[0][cat] }), total: statuts.length > 1 },
  ], annee, { exercice: 'salarie', encart, champ });
}
// Effectifs du RPPS par mode d'exercice (vue « Professions ») : libéral, mixte, salarié exclusivement
// hospitalier (décision de l'auteur : les autres salariés, hors des établissements de santé, ne sont pas retenus).
const CHAMP_RPPS_MODES = 'Personnes en activité, RPPS (DREES), France entière, par mode d’exercice : libéral exclusif, mixte (à la fois libéral et salarié, compté avec les libéraux), salarié exclusivement hospitalier. Les autres salariés (centres de santé, médico-social, industrie…) ne sont pas retenus.';
const LIB_MODES = { liberal: 'Libéraux exclusifs', mixte: 'Exercice mixte (libéral et salarié)', salarie_hospitalier: 'Salariés hospitaliers' };
function blocRppsModes(E, titre, annee, modes, encart, champ) {
  if (!E || !modes.every(m => E[m])) return null;
  return bloc(titre, CHAMP_RPPS_MODES, 'rpps', [...modes.map(m => ({ libelle: LIB_MODES[m], enr: E[m] })), ...(modes.length > 1 ? [{ libelle: modes.length === 3 ? 'Ensemble des trois modes' : 'Ensemble (libéraux ou mixtes)', somme: modes.map(m => E[m]), total: true }] : [])], annee,
    { exercice: modes.includes('salarie_hospitalier') ? (modes.length > 1 ? 'mixte' : 'salarie') : 'liberal', encart, champ });
}
const CHAMP_RPPS_TOUS = 'Personnes en activité, RPPS (DREES), France entière, tous modes d’exercice : libéraux, mixtes, salariés hospitaliers et autres salariés (centres de santé, médico-social, industrie, enseignement…).';
const RPPS_METIERS = { medecins: 'Médecins', dentistes: 'Chirurgiens-dentistes', sages_femmes: 'Sages-femmes', pharmaciens: 'Pharmaciens', kines: 'Masseurs-kinésithérapeutes' };
const MODES = { tous: ['liberal', 'mixte', 'salarie_hospitalier'], liberal: ['liberal', 'mixte'], salarie: ['salarie_hospitalier'] };
const AUX_LIB = ['orthoptistes', 'psychologues', 'ergotherapeutes', 'psychomotriciens', 'dieteticiens'];
const CHAMP_BTS = 'Infirmières et infirmiers salariés des hôpitaux publics et privés, Base Tous salariés (Insee, exploitation DREES), France hors Mayotte.';

function blocsMetier(donnees, prof, ex, A) {
  const P = donnees.professions, X = donnees.effectifs || {};
  const H = { ...P.reperes_offreurs, mft: X.etablissements_mft }, L = H.liberaux, RM = X.rpps_exercices || {}, AX = X.auxiliaires || {}, ES = { ...H.esane, ...(X.esane || {}) }, IH = X.infirmieres_hopital;
  const voit = e => !ex || ex === e;
  const esLignes = ex === 'liberal' ? ['entreprises'] : ex === 'salarie' ? ['salaries_etp'] : undefined;
  if (RPPS_METIERS[prof]) {
    // masseurs-kinésithérapeutes : le bloc ne retient que les libéraux (les salariés sont dans « Autres professions de santé »)
    const mode = prof === 'kines' ? 'liberal' : ex || 'tous';
    const sfx = mode === 'tous' ? 'par mode d’exercice' : mode === 'liberal' ? 'libéraux ou mixtes' : 'salariés hospitaliers';
    const champ = { tous: 'rpps_metier_tous', liberal: 'rpps_metier_liberal', salarie: 'rpps_metier_hospitalier' }[mode];
    const E = RM[prof];
    // total publié, tous modes d'exercice : tableau distinct, jamais additionné aux autres (décision de l'auteur)
    const publie = !ex && E && E.ensemble ? bloc(`${RPPS_METIERS[prof]} : ensemble publié, tous modes d’exercice`, `${CHAMP_RPPS_TOUS} Total publié par la DREES, autres salariés compris.`, 'rpps', [{ libelle: 'Ensemble publié (tous modes d’exercice)', enr: E.ensemble }], A, { exercice: 'mixte', encart: prof === 'kines' ? 'metier_total_publie_kines' : 'metier_total_publie', champ: 'rpps_tous_modes_publie' }) : null;
    return [blocRppsModes(E, `${RPPS_METIERS[prof]} : ${sfx}`, A, MODES[mode], { tous: 'metier_rpps', liberal: 'metier_liberal', salarie: 'metier_salarie' }[mode], champ), publie];
  }
  const f = {
    infirmiers: () => [
      voit('liberal') ? blocInfirmiers(L, A, 'Infirmiers libéraux', '', 'metier_infirmiers', 'snds_metier') : null,
      voit('salarie') && IH ? bloc('Infirmiers salariés des hôpitaux', CHAMP_BTS, 'annee', [{ libelle: 'Hôpitaux publics', enr: IH.public }, { libelle: 'Établissements privés', enr: IH.prive }, { libelle: 'Ensemble des hôpitaux', somme: [IH.public, IH.prive], total: true }], A, { exercice: 'salarie', encart: 'metier_infirmiers', champ: 'bts_hopital' }) : null,
    ],
    aides_soignants: () => [blocSaeCategorie(H, 'aides_soignants', 'Aides-soignants salariés des établissements de santé', SAE3, A, 'metier_sae', 'sae_metier')],
    autres_ps: () => [
      voit('salarie') ? blocSaeCategorie(H, 'autres_soignants', 'Autres soignants et médico-techniques salariés des établissements de santé', SAE3, A, 'metier_autres_ps', 'sae_metier') : null,
      voit('liberal') ? bloc('Orthophonistes et pédicures-podologues : libéraux ou mixtes', `${CHAMP_RPPS_ORTHO_PODO} Une ligne par profession (orthophonistes : depuis le 1er janvier 2025).`, 'rpps', [ligneProf('Orthophonistes', L.orthophonistes), ligneProf('Pédicures-podologues', L.podologues)], A, { exercice: 'liberal', encart: 'metier_autres_ps', champ: 'rpps_metier_liberal' }) : null,
      voit('liberal') ? blocAuxiliairesLiberaux(AX, AUX_LIB, 'Orthoptistes et autres auxiliaires : libéraux ou mixtes', A, 'metier_autres_ps', 'adeli_metier') : null,
    ],
    transports: () => [
      blocEsane(ES.ambulances, 'Ambulances (sous-classe 8690A)', A, 'metier_esane', esLignes, 'esane_metier'),
      blocEsane(ES.taxis, 'Taxis (sous-classe 4932Z)', A, 'metier_esane', esLignes, 'esane_metier'),
    ],
    distribution: () => [
      blocEsane(ES.optique, 'Optique (sous-classe 4778A)', A, 'metier_esane', esLignes, 'esane_metier'),
      blocEsane(ES.articles_medicaux, 'Articles médicaux et orthopédiques (sous-classe 4774Z)', A, 'metier_esane', esLignes, 'esane_metier'),
      ex === 'liberal' ? null : blocEsane(ES.grossistes, 'Commerce de gros de produits pharmaceutiques (sous-classe 4646Z)', A, 'metier_esane', esLignes, 'esane_metier'),
    ],
    administratifs: () => [blocSaeCategorie(H, 'administratifs_techniques', 'Personnels administratifs et techniques des établissements de santé', SAE3, A, 'metier_administratifs', 'sae_metier')],
  }[prof];
  return f ? f() : [];
}

// Sous-professions : source la plus proche (statuts des établissements « hospitaliers » : publics et non lucratifs).
const HOSP = ['public', 'tp_non_lucratif'], CLIN = ['tpr'];
function blocsSous(donnees, sous, A) {
  const P = donnees.professions, X = donnees.effectifs || {};
  const R = P.reperes, H = { ...P.reperes_offreurs, mft: X.etablissements_mft }, L = H.liberaux, RM = X.rpps_exercices || {}, AX = X.auxiliaires || {}, ES = { ...H.esane, ...(X.esane || {}) };
  const sp = R.medecins.specialites || {}, ph = R.pharmaciens.secteurs;
  const sae = (cat, titre, statuts) => blocSaeCategorie(H, cat, titre, statuts, A, 'sous_sae',
    statuts.length === 3 ? 'sae_sous_tous' : `sae_sous_${statuts === HOSP ? 'hosp' : 'clin'}${cat === 'personnel_medical' ? '_pm' : ''}`);
  const rpps1 = (E, k, titre) => E && E[k] ? bloc(titre, CHAMP_RPPS_MODES, 'rpps', [{ libelle: titre, enr: E[k] }], A, { exercice: 'salarie', encart: 'metier_salarie', champ: 'rpps_metier_hospitalier' }) : null;
  const pharmaS = (s, k, titre, labo) => bloc(titre, `${CHAMP_RPPS} Pharmaciens du secteur d’activité correspondant (RPPS).`, 'rpps', [{ libelle: titre, enr: s[k] }], A, { exercice: k === 'liberal' ? 'liberal' : 'salarie', encart: labo ? 'laboratoires' : 'metier_officines', champ: labo ? 'rpps_labo' : 'rpps_officines' });
  const lib = (Lx, titre, dens, complement) => blocLiberaux(Lx, titre, A, dens, complement, 'metier_liberal', 'rpps_metier_liberal');
  const esane = (cles, k) => cles.map(([x, t]) => blocEsane(ES[x], t, A, 'metier_esane', [k], 'esane_metier'));
  const f = {
    med_generalistes: () => [lib(L.generalistes, 'Médecins généralistes libéraux', sp.generalistes && sp.generalistes.densite && sp.generalistes.densite.liberal, 'Spécialité agrégée du RPPS « médecine générale ».')],
    med_specialistes: () => [lib(L.specialistes, 'Médecins spécialistes libéraux', sp.specialistes && sp.specialistes.densite && sp.specialistes.densite.liberal, 'Toutes spécialités hors médecine générale.')],
    med_hospitaliers: () => [sae('personnel_medical', 'Personnel médical salarié des hôpitaux publics et non lucratifs', HOSP)],
    med_internes: () => [sae('internes', 'Internes et docteurs juniors', SAE3)],
    med_cliniques: () => [sae('personnel_medical', 'Personnel médical salarié des cliniques', CLIN)],
    cd_liberaux: () => [lib(L.dentistes, 'Chirurgiens-dentistes libéraux', null)],
    cd_hospitaliers: () => [rpps1(RM.dentistes, 'salarie_hospitalier', 'Chirurgiens-dentistes salariés hospitaliers')],
    ph_titulaires: () => [pharmaS(ph.officine, 'liberal', 'Pharmaciens d’officine libéraux ou mixtes')],
    ph_biologistes_liberaux: () => [pharmaS(ph.laboratoire, 'liberal', 'Pharmaciens de laboratoire libéraux ou mixtes', true)],
    ph_hospitaliers: () => [rpps1(RM.pharmaciens, 'salarie_hospitalier', 'Pharmaciens salariés hospitaliers')],
    ph_officines: () => [pharmaS(ph.officine, 'salarie', 'Pharmaciens d’officine salariés')],
    ph_laboratoires: () => [pharmaS(ph.laboratoire, 'salarie', 'Pharmaciens de laboratoire salariés', true)],
    sf_liberales: () => [lib(L.sages_femmes, 'Sages-femmes libérales', null)],
    sf_hospitalieres: () => [sae('sages_femmes', 'Sages-femmes salariées des hôpitaux publics et non lucratifs', HOSP)],
    sf_cliniques: () => [sae('sages_femmes', 'Sages-femmes salariées des cliniques', CLIN)],
    ide_liberaux: () => [blocInfirmiers(L, A, 'Infirmiers libéraux', undefined, 'metier_liberal', 'snds_metier')],
    ide_hospitaliers: () => [sae('infirmiers', 'Infirmiers salariés des hôpitaux publics et non lucratifs', HOSP)],
    ide_cliniques: () => [sae('infirmiers', 'Infirmiers salariés des cliniques', CLIN)],
    mk_liberaux: () => [lib(L.kines, 'Masseurs-kinésithérapeutes libéraux', null)],
    as_hospitaliers: () => [sae('aides_soignants', 'Aides-soignants salariés des hôpitaux publics et non lucratifs', HOSP)],
    as_cliniques: () => [sae('aides_soignants', 'Aides-soignants salariés des cliniques', CLIN)],
    aps_liberaux: () => [bloc('Orthophonistes et pédicures-podologues : libéraux ou mixtes', `${CHAMP_RPPS_ORTHO_PODO} Une ligne par profession (orthophonistes : depuis le 1er janvier 2025).`, 'rpps', [ligneProf('Orthophonistes', L.orthophonistes), ligneProf('Pédicures-podologues', L.podologues)], A, { exercice: 'liberal', encart: 'metier_liberal', champ: 'rpps_metier_liberal' }),
      blocAuxiliairesLiberaux(AX, AUX_LIB, 'Orthoptistes et autres auxiliaires : libéraux ou mixtes', A, 'metier_liberal', 'adeli_metier')],
    aps_hospitaliers: () => [sae('autres_soignants', 'Autres soignants et médico-techniques salariés des hôpitaux publics et non lucratifs', HOSP)],
    aps_cliniques: () => [sae('autres_soignants', 'Autres soignants et médico-techniques salariés des cliniques', CLIN)],
    tr_entrepreneurs: () => esane([['ambulances', 'Ambulances (sous-classe 8690A)'], ['taxis', 'Taxis (sous-classe 4932Z)']], 'entreprises'),
    tr_salaries: () => esane([['ambulances', 'Ambulances (sous-classe 8690A)'], ['taxis', 'Taxis (sous-classe 4932Z)']], 'salaries_etp'),
    dis_independants: () => esane([['optique', 'Optique (sous-classe 4778A)'], ['articles_medicaux', 'Articles médicaux et orthopédiques (sous-classe 4774Z)']], 'entreprises'),
    dis_salaries: () => esane([['optique', 'Optique (sous-classe 4778A)'], ['articles_medicaux', 'Articles médicaux et orthopédiques (sous-classe 4774Z)'], ['grossistes', 'Commerce de gros de produits pharmaceutiques (sous-classe 4646Z)']], 'salaries_etp'),
    adm_hospitaliers: () => [sae('administratifs_techniques', 'Personnels administratifs et techniques des hôpitaux publics et non lucratifs', HOSP)],
    adm_cliniques: () => [sae('administratifs_techniques', 'Personnels administratifs et techniques des cliniques', CLIN)],
  }[sous];
  return f ? f() : [];
}

// Montant de référence d'un bloc de la colonne des métiers : déclaré pour le bloc (« montants »), sinon
// selon ses exercices (profession salariée et libérale, libérale seule, salariée seule).
function montantMetier(donnees, id, nu, ex) {
  const X = donnees.effectifs || {};
  if ((X.montants || {})[id]) return id;
  const P = donnees.professions;
  const sous = (P.sous_professions || []).find(s => s.id === nu);
  const exs = ex ? [ex] : sous ? [sous.exercice] : [...new Set(P.sous_professions.filter(s => s.profession === nu).map(s => s.exercice))];
  return exs.length > 1 ? 'metier' : `metier_${exs[0]}`;
}

// Blocs de l'onglet pour un bloc de la colonne des métiers (« met_… ») ; null sans source proche.
export function effectifsMetier(donnees, id, annee) {
  const P = donnees.professions;
  if (!P || !P.reperes || !P.reperes_offreurs || !P.reperes_offreurs.liberaux || typeof id !== 'string' || !id.startsWith(PREFIXE)) return null;
  const [nu, ex] = id.slice(PREFIXE.length).split('@');
  const A = +annee;
  let liste;
  if ((P.professions || []).some(p => p.id === nu)) liste = blocsMetier(donnees, nu, ex || null, A);
  else if ((P.sous_professions || []).some(s => s.id === nu)) liste = blocsSous(donnees, nu, A);
  else return null;
  return resultat(donnees, liste, 'professions', montantMetier(donnees, id, nu, ex || null));
}

// Onglet d'un nœud dans une vue : offreur (acteur, intermédiaire) ou métier.
export function effectifsNoeud(donnees, modele, n, annee, perimetre) {
  if (!n || !PERIMETRES_EFFECTIFS.includes(perimetre)) return null;
  if (perimetre === 'professions' && n.kind === 'dest') return effectifsMetier(donnees, n.id, annee);
  if (n.kind !== 'acteur' && n.kind !== 'interm') return null;
  return effectifsOffreur(donnees, n.id, annee, perimetre, modele);
}

// Offreurs qui ont un onglet « Effectifs » en CSBM (pour les tests et la documentation).
export const OFFREURS_AVEC_EFFECTIFS = [...Object.keys(ETAB), ...Object.keys(SPEC), 'agg_med', 'mg', 'ms', 'spec_orthopedie', 'spec_radiotherapie', 'imagerie', 'ide', 'ipa', 'mk', 'dentistes', 'sage_femmes', 'orthophonistes', 'podologues', 'orthoptistes', 'autres_auxiliaires', 'autres_ps', 'agg_paramed', 'agg_pharma', 'pharmacies', 'agg_biologie', 'labos', 'ambulances_vsl', 'taxis', 'transports', 'agg_transport', 'opticiens', 'audio', 'distrib_dm', 'agg_biens', 'grossistes', 'msp', 'cpts', 'cds_medicaux', 'cds_dentaires', 'cds_infirmiers', 'agg_exercice_coordonne', 'ramsay_sante', 'elsan', 'vivalto_sante', 'almaviva_sante'];
