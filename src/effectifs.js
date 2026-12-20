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

import { encartsDe } from './encarts.js';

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
    return { libelle: e.libelle, valeur: u === 'pour 100 000 habitants' ? nf1(v) : nf(v), unite: UNITES[u] || u, statut: enrs.some(x => x.statut === 'calcule') || enrs.length > 1 ? (enrs.every(x => x.statut === 'officiel') ? 'officiel' : 'calcule') : enrs[0].statut, total: !!e.total };
  }).filter(Boolean);
  if (!lignes.length) return null;
  const sources = [...new Set(utilises.map(x => x.source))];
  const methodes = [...new Set(utilises.map(x => x.methode).filter(Boolean))];
  const pos = choix.exacte ? null : choix.cle < cible ? 'dernière année publiée' : 'première année publiée';
  return { titre, champ, date: d.texte(choix.cle), annee: choix.cle, exacte: choix.exacte, ecart: pos ? `Année ${annee} non publiée : ${pos}.` : null, lignes, sources, methodes, exercice: opts.exercice || null, encart: opts.encart || null };
}

const CHAMP_RPPS = 'Personnes en activité, RPPS (DREES), France entière. Libéraux : exercice libéral exclusif, ou mixte (à la fois libéral et salarié), compté avec les libéraux.';
const CHAMP_DENSITE = 'Densité : libéraux exclusifs et mixtes pour 100 000 habitants, population estimée par l’Insee (somme des densités publiées).';
const CHAMP_ADELI = 'Personnes en activité, France entière (DREES) : répertoire ADELI au 1er janvier jusqu’en 2024, RPPS ensuite, quand il publie le mode d’exercice ; « libéraux ou mixtes » : exercice libéral exclusif ou mixte (ADELI), somme des deux (RPPS). Le passage d’un répertoire à l’autre rompt la série.';

// Libéraux d'une profession ou d'une spécialité : exclusifs, mixtes, ensemble, puis densité si publiée.
function blocLiberaux(L, titre, annee, densite, complement = '', encart = null) {
  if (!L) return null;
  return bloc(titre, `${CHAMP_RPPS}${densite ? ' ' + CHAMP_DENSITE : ''}${complement ? ' ' + complement : ''}`, 'rpps', [
    { libelle: 'Libéraux exclusifs', enr: L.liberal_exclusif },
    { libelle: 'Exercice mixte (libéral et salarié)', enr: L.mixte },
    { libelle: 'Ensemble (libéraux ou mixtes)', somme: [L.liberal_exclusif, L.mixte], total: true },
    ...(densite ? [{ libelle: 'Densité (libéraux ou mixtes)', enr: densite }] : []),
  ], annee, { exercice: 'liberal', encart });
}
const CHAMP_IDE = 'Infirmières et infirmiers libéraux ayant une activité dans l’année, situation de décembre (SNDS agrégé, DREES), France entière ; les infirmiers à la fois libéraux et salariés y figurent.';
function blocInfirmiers(L, annee, titre = 'Infirmiers libéraux', complement = ' Les IPA libérales en font partie : leur effectif propre n’est pas publié.', encart = null) {
  return bloc(titre, CHAMP_IDE + complement, 'snds', [{ libelle: 'Infirmiers libéraux', enr: L.infirmiers.liberal }], annee, { exercice: 'liberal', encart });
}
// Ligne « libéraux ou mixtes » d'une profession, pour un regroupement (une ligne par profession).
const ligneProf = (libelle, L) => (L ? { libelle, somme: [L.liberal_exclusif, L.mixte] } : null);

// Établissements de santé (SAE) : établissements, puis salariés par profession (ETP), puis praticiens libéraux.
// Es : une catégorie de la SAE, ou plusieurs, sommées (vue ONDAM : publics et non lucratifs).
const CATEGORIES = [['personnel_medical', 'Personnel médical salarié'], ['internes', 'Internes et docteurs juniors'], ['sages_femmes', 'Sages-femmes'], ['infirmiers', 'Infirmiers'], ['aides_soignants', 'Aides-soignants'], ['autres_soignants', 'Autres soignants et médico-techniques'], ['administratifs_techniques', 'Administratifs et techniques'], ['ensemble', 'Ensemble des salariés']];
const CHAMP_SAE = 'Statistique annuelle des établissements de santé (SAE, DREES), bases statistiques, France entière.';
const CHAMP_ETP = 'Salariés en équivalent temps plein (ETP moyens annuels rémunérés). Personnel médical : médecins, pharmaciens et chirurgiens-dentistes salariés ; infirmiers : y compris spécialisés, IPA et cadres ; aides-soignants : y compris auxiliaires de puériculture et accompagnants éducatifs et sociaux.';
const ligneSae = (Es, k, libelle, total = false) => (Es.every(E => E && E[k]) ? (Es.length > 1 ? { libelle, somme: Es.map(E => E[k]), total } : { libelle, enr: Es[0][k], total }) : null);
function blocsEtablissements(Es, titre, champ, annee, encart = null, prive = false) {
  Es = [].concat(Es);
  if (!Es.every(Boolean)) return [];
  return [
    bloc(`${titre} : établissements`, `${CHAMP_SAE} ${champ} Établissements : entités géographiques (FINESS) répondant à la SAE, tous types de soins.`, 'annee', [ligneSae(Es, 'etablissements', 'Établissements')], annee, { exercice: 'structure', encart }),
    bloc(`${titre} : salariés par profession`, `${CHAMP_SAE} ${CHAMP_ETP}${prive ? '' : ' L’activité libérale des praticiens hospitaliers salariés (exercice mixte) n’est pas publiée par établissement.'}`, 'etp',
      CATEGORIES.map(([k, l]) => ligneSae(Es, k, l, k === 'ensemble')), annee, { exercice: 'salarie', encart }),
    bloc(`${titre} : praticiens libéraux`, `${CHAMP_SAE} Praticiens non salariés qui exercent dans ces établissements, en personnes (et non en ETP).`, 'fin',
      [ligneSae(Es, 'liberaux_effectif', 'Praticiens libéraux')], annee, { exercice: 'liberal', encart }),
  ].filter((b, i) => !(i === 2 && b && b.lignes[0].valeur === '0')); // aucun praticien libéral (AP-HP) : pas de tableau à zéro
}
const CHAMP_ESANE = 'Entreprises de la sous-classe et leurs salariés en équivalent temps plein, moyenne de l’année (Insee, Ésane) ; les entreprises sans salarié sont comptées.';
function blocEsane(x, titre, annee, encart = null, lignes = ['entreprises', 'salaries_etp']) {
  if (!x) return null;
  const L = { entreprises: { libelle: 'Entreprises', enr: x.entreprises }, salaries_etp: { libelle: 'Salariés (ETP)', enr: x.salaries_etp } };
  return bloc(titre, CHAMP_ESANE, 'annee', lignes.map(k => L[k]), annee, { exercice: lignes.length > 1 ? 'mixte' : lignes[0] === 'entreprises' ? 'liberal' : 'salarie', encart });
}

// Blocs SAE du site : identifiant du nœud → [catégorie(s) de l'extrait, titre, champ, clé d'encart].
const ETAB = {
  agg_es_pub: ['public', 'Hôpitaux publics', 'Établissements publics de santé.', 'hopitaux_publics'],
  chu_chr: ['chu_chr', 'CHU et CHR', 'Centres hospitaliers régionaux et universitaires (catégorie regroupée PUB1).', 'hopitaux_sld'],
  ch: ['ch', 'Centres hospitaliers', 'Établissements publics hors CHU et CHR : centres hospitaliers, y compris les établissements de psychiatrie publique, les unités et établissements de soins de longue durée et les hôpitaux d’instruction des armées.', 'hopitaux_publics'],
  'autres.chu_chr': ['autres_chu_chr', 'Autres CHU et CHR', 'CHU et CHR hors les huit que le site isole.', 'hopitaux_sld'],
  chu_aphp: ['chu_aphp', 'AP-HP', 'Entité juridique de l’AP-HP (FINESS 750712184) : tous ses sites.', 'hopitaux_sld'],
  chu_hcl: ['chu_hcl', 'Hospices civils de Lyon', 'Entité juridique des HCL (FINESS 690781810) : tous ses sites.', 'hopitaux_sld'],
  chu_aphm: ['chu_aphm', 'AP-HM', 'Entité juridique de l’AP-HM (FINESS 130786049) : tous ses sites.', 'hopitaux_sld'],
  chu_lille: ['chu_lille', 'CHU de Lille', 'Entité juridique du CHU de Lille (FINESS 590780193) : tous ses sites.', 'hopitaux_sld'],
  chu_bordeaux: ['chu_bordeaux', 'CHU de Bordeaux', 'Entité juridique du CHU de Bordeaux (FINESS 330781196) : tous ses sites.', 'hopitaux_sld'],
  chu_montpellier: ['chu_montpellier', 'CHU de Montpellier', 'Entité juridique du CHU de Montpellier (FINESS 340780477) : tous ses sites, soins de longue durée compris.', 'hopitaux_sld'],
  chu_nice: ['chu_nice', 'CHU de Nice', 'Entité juridique du CHU de Nice (FINESS 060785011) : tous ses sites.', 'hopitaux_sld'],
  chu_dijon: ['chu_dijon', 'CHU de Dijon', 'Entité juridique du CHU de Dijon (FINESS 210780581) : tous ses sites.', 'hopitaux_sld'],
  agg_espic: ['prive_non_lucratif', 'Établissements privés à but non lucratif', 'Statut privé à but non lucratif (ESPIC et autres), CLCC compris.', 'non_lucratifs'],
  espic: ['prive_non_lucratif', 'Établissements privés à but non lucratif', 'Statut privé à but non lucratif (ESPIC et autres), CLCC compris.', 'non_lucratifs'],
  espic_hors_clcc: ['espic_hors_clcc', 'Établissements non lucratifs hors CLCC', 'Statut privé à but non lucratif, hors centres de lutte contre le cancer.', 'non_lucratifs'],
  clcc: ['clcc', 'Centres de lutte contre le cancer', 'Centres de lutte contre le cancer (catégorie regroupée PNL6).', null],
  agg_es_priv: ['prive_lucratif', 'Cliniques privées', 'Statut privé à but lucratif.', 'cliniques'],
  cliniques: ['prive_lucratif', 'Cliniques privées', 'Statut privé à but lucratif.', 'cliniques'],
};
// Vue ONDAM : le poste « Établissements publics et ESPIC » réunit les deux regroupements.
const ETAB_ONDAM = { agg_es_pub: [['public', 'prive_non_lucratif'], 'Établissements publics et privés à but non lucratif', 'Établissements publics de santé et établissements privés à but non lucratif (somme des deux statuts).', 'hopitaux_publics_ondam'] };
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
function blocAuxiliaire(A, k, titre, annee, encart) {
  if (!A[k]) return null;
  return bloc(titre, CHAMP_ADELI, 'rpps', [
    { libelle: 'Libéraux ou mixtes', enr: auxLib(A, k) },
    { libelle: 'Ensemble (tous modes d’exercice)', enr: auxTot(A, k), total: true },
  ], annee, { exercice: 'liberal', encart });
}
function blocAuxiliairesLiberaux(A, cles, titre, annee, encart = null) {
  return bloc(titre, `${CHAMP_ADELI} Une ligne par profession.`, 'rpps', cles.map(k => A[k] ? { libelle: AUX.find(x => x[0] === k)[1], enr: auxLib(A, k) } : null), annee, { exercice: 'liberal', encart });
}
// Structures (maisons de santé, CPTS, centres de santé, soins de longue durée, grossistes) : nombre publié.
function blocStructure(s, titre, nature, annee, encart = null) {
  if (!s) return null;
  return bloc(titre, s.champ, nature, s.lignes.map(l => ({ libelle: l.libelle, enr: l.suite || l, total: !!l.total })), annee, { exercice: s.exercice || 'structure', encart });
}
// Groupes de cliniques : salariés, praticiens et établissements publiés par le groupe.
function blocGroupe(g, titre, annee) {
  if (!g) return null;
  return bloc(titre, g.champ, g.date || 'annee', [
    { libelle: g.libelle_salaries || 'Salariés', enr: g.salaries },
    { libelle: 'Praticiens', enr: g.praticiens },
    { libelle: 'Établissements', enr: g.etablissements },
  ].filter(l => l.enr), annee, { exercice: 'mixte', encart: g.encart || 'groupes_cliniques' });
}

// Périmètres qui ont l'onglet : CSBM, DCSi, ONDAM (offreurs) et « Professions ».
export const PERIMETRES_EFFECTIFS = ['csbm', 'dcsi', 'ondam', 'professions'];

// Blocs CSBM (et DCSi, ONDAM) d'un offreur.
function blocsOffreur(donnees, id, A, perimetre) {
  const P = donnees.professions, X = donnees.effectifs || {};
  const R = P.reperes, H = P.reperes_offreurs, L = H.liberaux;
  const S = X.specialites || {}, AX = X.auxiliaires || {}, ST = X.structures || {}, ES = { ...H.esane, ...(X.esane || {}) }, G = X.groupes || {};
  const dens = (x => x && x.densite && x.densite.liberal);
  const sp = R.medecins.specialites || {};
  const pharma = (s, titre) => bloc(titre, `${CHAMP_RPPS} Pharmaciens du secteur d’activité correspondant (RPPS) : libéraux (titulaires et associés) et salariés (adjoints et autres).`, 'rpps',
    [{ libelle: 'Pharmaciens libéraux ou mixtes', enr: s.liberal }, { libelle: 'Pharmaciens salariés', enr: s.salarie }], A, { exercice: 'mixte' });
  if (perimetre === 'ondam' && ETAB_ONDAM[id]) { const [b, t, c, e] = ETAB_ONDAM[id]; return blocsEtablissements(b.map(k => H.etablissements && H.etablissements[k]), t, c, A, e); }
  if (ETAB[id]) { const [b, t, c, e] = ETAB[id]; return blocsEtablissements(H.etablissements && H.etablissements[b], t, c, A, e, b === 'prive_lucratif'); }
  if (SPEC[id]) return [blocLiberaux(L[id], SPEC[id][0], A, null, SPEC[id][1], 'medecins_cliniques')];
  const taxis = () => blocEsane(ES.taxis, 'Taxis (sous-classe 4932Z)', A, 'taxis_esane');
  const auxiliaires = () => blocAuxiliairesLiberaux(AX, ['orthoptistes', 'psychologues', 'ergotherapeutes', 'psychomotriciens', 'dieteticiens'], 'Orthoptistes et autres auxiliaires : libéraux ou mixtes', A);
  const f = {
    agg_med: () => [blocLiberaux(L.medecins, 'Médecins libéraux', A, dens(R.medecins), 'Toutes spécialités, médecine générale comprise.', 'medecins_cliniques')],
    mg: () => [blocLiberaux(L.generalistes, 'Médecins généralistes libéraux', A, dens(sp.generalistes), 'Spécialité agrégée du RPPS « médecine générale ».', 'medecins_cliniques')],
    ms: () => [blocLiberaux(L.specialistes, 'Médecins spécialistes libéraux', A, dens(sp.specialistes), 'Toutes spécialités hors médecine générale.', 'medecins_cliniques')],
    spec_orthopedie: () => [bloc('Chirurgiens orthopédistes', CHAMP_SPEC_DETAIL, 'rpps', [{ libelle: 'Chirurgie orthopédique et traumatologie', enr: S.orthopedie }], A, { exercice: 'liberal', encart: 'specialite_tous_modes' })],
    spec_radiotherapie: () => [bloc('Oncologues radiothérapeutes', CHAMP_SPEC_DETAIL, 'rpps', [
      { libelle: 'Oncologie, option radiothérapie', enr: S.oncologie_radiotherapie }, { libelle: 'Radiothérapie (ancienne qualification)', enr: S.radiotherapie },
      { libelle: 'Ensemble', somme: [S.oncologie_radiotherapie, S.radiotherapie], total: true }], A, { exercice: 'liberal', encart: 'specialite_tous_modes' })],
    imagerie: () => [bloc('Radiologues et médecins nucléaires', CHAMP_SPEC_DETAIL, 'rpps', [
      { libelle: 'Radiodiagnostic', enr: S.radiodiagnostic }, { libelle: 'Radiologie, option radiologie interventionnelle avancée', enr: S.radiologie_interventionnelle },
      { libelle: 'Médecine nucléaire', enr: S.medecine_nucleaire },
      { libelle: 'Ensemble', somme: [S.radiodiagnostic, S.radiologie_interventionnelle, S.medecine_nucleaire], total: true }], A, { exercice: 'liberal', encart: 'imagerie' })],
    ide: () => [blocInfirmiers(L, A)],
    ipa: () => [blocStructure(ST.ipa, 'Infirmiers en pratique avancée', 'annee', A, 'ipa')],
    mk: () => [blocLiberaux(L.kines, 'Masseurs-kinésithérapeutes libéraux', A, dens(R.kines))],
    dentistes: () => [blocLiberaux(L.dentistes, 'Chirurgiens-dentistes libéraux', A, dens(R.dentistes))],
    sage_femmes: () => [blocLiberaux(L.sages_femmes, 'Sages-femmes libérales', A, dens(R.sages_femmes))],
    orthophonistes: () => [blocLiberaux(L.orthophonistes, 'Orthophonistes libéraux', A, null)],
    podologues: () => [blocLiberaux(L.podologues, 'Pédicures-podologues libéraux', A, null)],
    orthoptistes: () => [blocAuxiliaire(AX, 'orthoptistes', 'Orthoptistes', A, null)],
    autres_auxiliaires: () => [blocAuxiliairesLiberaux(AX, ['psychologues', 'ergotherapeutes', 'psychomotriciens', 'dieteticiens'], 'Autres auxiliaires médicaux : libéraux ou mixtes', A, 'autres_auxiliaires')],
    autres_ps: () => [
      bloc('Orthophonistes et pédicures-podologues : libéraux ou mixtes', `${CHAMP_RPPS} Une ligne par profession (orthophonistes : depuis le 1er janvier 2025).`, 'rpps',
        [ligneProf('Orthophonistes', L.orthophonistes), ligneProf('Pédicures-podologues', L.podologues)], A, { exercice: 'liberal' }),
      auxiliaires(),
    ],
    // regroupement : une ligne par profession (son contenu)
    agg_paramed: () => [
      bloc('Autres professionnels de ville : libéraux ou mixtes', `${CHAMP_RPPS} Une ligne par profession dont l’effectif libéral est publié par le RPPS (orthophonistes : depuis le 1er janvier 2025).`, 'rpps',
        [ligneProf('Masseurs-kinésithérapeutes', L.kines), ligneProf('Chirurgiens-dentistes', L.dentistes), ligneProf('Sages-femmes', L.sages_femmes), ligneProf('Orthophonistes', L.orthophonistes), ligneProf('Pédicures-podologues', L.podologues)].filter(Boolean), A, { exercice: 'liberal' }),
      blocInfirmiers(L, A, 'Infirmiers libéraux'),
      auxiliaires(),
    ],
    agg_pharma: () => [pharma(R.pharmaciens.secteurs.officine, 'Pharmaciens d’officine'), blocEsane(H.esane.pharmacies, 'Pharmacies d’officine (sous-classe 4773Z)', A)],
    pharmacies: () => [pharma(R.pharmaciens.secteurs.officine, 'Pharmaciens d’officine'), blocEsane(H.esane.pharmacies, 'Pharmacies d’officine (sous-classe 4773Z)', A)],
    agg_biologie: () => [pharma(R.pharmaciens.secteurs.laboratoire, 'Pharmaciens de laboratoire'), blocEsane(H.esane.laboratoires, 'Laboratoires d’analyses médicales (sous-classe 8690B)', A)],
    labos: () => [pharma(R.pharmaciens.secteurs.laboratoire, 'Pharmaciens de laboratoire'), blocEsane(H.esane.laboratoires, 'Laboratoires d’analyses médicales (sous-classe 8690B)', A)],
    ambulances_vsl: () => [blocEsane(H.esane.ambulances, 'Ambulances (sous-classe 8690A)', A)],
    taxis: () => [blocStructure(ST.taxis_conventionnes, 'Taxis conventionnés', 'annee', A), taxis()],
    transports: () => [blocEsane(H.esane.ambulances, 'Ambulances (sous-classe 8690A)', A), blocStructure(ST.taxis_conventionnes, 'Taxis conventionnés', 'annee', A), taxis()],
    agg_transport: () => [blocEsane(H.esane.ambulances, 'Ambulances (sous-classe 8690A)', A), blocStructure(ST.taxis_conventionnes, 'Taxis conventionnés', 'annee', A), taxis()],
    opticiens: () => [blocEsane(H.esane.optique, 'Commerces de détail d’optique (sous-classe 4778A)', A)],
    audio: () => [blocAuxiliaire(AX, 'audioprothesistes', 'Audioprothésistes', A, 'audioprothesistes')],
    distrib_dm: () => [blocEsane(H.esane.articles_medicaux, 'Commerce de détail d’articles médicaux et orthopédiques (sous-classe 4774Z)', A)],
    agg_biens: () => [blocEsane(H.esane.optique, 'Optique (sous-classe 4778A)', A), blocEsane(H.esane.articles_medicaux, 'Articles médicaux et orthopédiques (sous-classe 4774Z)', A), blocAuxiliaire(AX, 'audioprothesistes', 'Audioprothésistes', A, 'audioprothesistes')],
    grossistes: () => [blocStructure(ST.grossistes, 'Grossistes-répartiteurs', 'annee', A, 'grossistes'), blocEsane(ES.grossistes, 'Commerce de gros de produits pharmaceutiques (sous-classe 4646Z)', A, 'grossistes_esane')],
    // structures sans professionnels propres : nombre de structures
    msp: () => [blocStructure(ST.msp, 'Maisons de santé pluriprofessionnelles', 'annee', A)],
    cpts: () => [blocStructure(ST.cpts, 'Communautés professionnelles territoriales de santé', 'annee', A)],
    cds_medicaux: () => [blocStructure(ST.cds_medicaux, 'Centres de santé médicaux et polyvalents', 'annee', A, 'centres_sante')],
    cds_dentaires: () => [blocStructure(ST.cds_dentaires, 'Centres de santé dentaires', 'annee', A, 'centres_sante')],
    cds_infirmiers: () => [blocStructure(ST.cds_infirmiers, 'Centres de santé infirmiers', 'annee', A, 'centres_sante')],
    agg_exercice_coordonne: () => [blocStructure(ST.msp, 'Maisons de santé pluriprofessionnelles', 'annee', A), blocStructure(ST.cpts, 'Communautés professionnelles territoriales de santé', 'annee', A), blocStructure(ST.centres_sante, 'Centres de santé', 'annee', A, 'centres_sante')],
    sld: () => [blocStructure(ST.usld, 'Unités de soins de longue durée', 'annee', A, 'usld')],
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

// Résultat de l'onglet : blocs, sources, encarts (textes, en tête de l'onglet) ; null sans bloc.
function resultat(donnees, liste, perimetre) {
  liste = liste.filter(Boolean);
  if (!liste.length) return null;
  return { blocs: liste, sources: [...new Set(liste.flatMap(b => b.sources))], encarts: encartsDe(donnees, liste.map(b => b.encart), perimetre) };
}

// Blocs de l'onglet pour un offreur (identifiant du nœud), l'année et le périmètre de la vue ;
// null sans source proche du bloc. Vue « Professions » : modele requis (modes d'exercice rémunérés).
export function effectifsOffreur(donnees, id, annee, perimetre = 'csbm', modele = null) {
  const P = donnees.professions;
  if (!P || !P.reperes || !P.reperes_offreurs || !P.reperes_offreurs.liberaux || !PERIMETRES_EFFECTIFS.includes(perimetre)) return null;
  let liste = blocsOffreur(donnees, id, +annee, perimetre).filter(Boolean);
  if (perimetre === 'professions') {
    const modes = modesOffreur(donnees, modele, id, +annee);
    if (!modes) return null;
    liste = liste.filter(b => b.exercice === 'mixte' || modes.has(b.exercice));
  }
  return resultat(donnees, liste, perimetre);
}

// ---- Vue « Professions », colonne de droite : métiers (version 0.78.0) ----
// Bloc « met_<profession> » : effectif total, ventilé par mode d'exercice ;
// « met_<profession>@<exercice> » : effectif de ce mode ; « met_<sous-profession> » :
// source la plus proche, quand il y en a une.
const PREFIXE = 'met_';
const SAE3 = ['public', 'prive_non_lucratif', 'prive_lucratif'];
const LIB_SAE = { public: 'Établissements publics', prive_non_lucratif: 'Établissements privés à but non lucratif', prive_lucratif: 'Établissements privés à but lucratif' };
// Salariés d'une catégorie de la SAE, par statut d'établissement, puis ensemble.
function blocSaeCategorie(H, cat, titre, statuts, annee, encart = null, complement = '') {
  const Es = statuts.map(s => H.etablissements[s]);
  if (!Es.every(E => E && E[cat])) return null;
  return bloc(titre, `${CHAMP_SAE} ${CHAMP_ETP}${complement ? ' ' + complement : ''}`, 'etp', [
    ...(statuts.length > 1 ? statuts.map((s, i) => ({ libelle: LIB_SAE[s], enr: Es[i][cat] })) : []),
    { libelle: statuts.length > 1 ? 'Ensemble' : LIB_SAE[statuts[0]], ...(statuts.length > 1 ? { somme: Es.map(E => E[cat]) } : { enr: Es[0][cat] }), total: statuts.length > 1 },
  ], annee, { exercice: 'salarie', encart });
}
// Effectifs du RPPS par mode d'exercice (cinq professions) : libéral, mixte, salarié hospitalier, autre salarié.
const CHAMP_RPPS_MODES = 'Personnes en activité, RPPS (DREES), France entière, par mode d’exercice : libéral exclusif, mixte (à la fois libéral et salarié), salarié exclusivement hospitalier, autre salarié.';
function blocRppsModes(E, titre, annee, modes, encart) {
  if (!E) return null;
  const L = { liberal: { libelle: 'Libéraux exclusifs', enr: E.liberal }, mixte: { libelle: 'Exercice mixte (libéral et salarié)', enr: E.mixte }, salarie_hospitalier: { libelle: 'Salariés hospitaliers', enr: E.salarie_hospitalier }, autre_salarie: { libelle: 'Autres salariés', enr: E.autre_salarie } };
  const tous = modes.length === 4;
  return bloc(titre, CHAMP_RPPS_MODES, 'rpps', [...modes.map(m => L[m]), tous ? { libelle: 'Ensemble', enr: E.ensemble, total: true } : { libelle: 'Ensemble', somme: modes.map(m => E[m]), total: true }], annee,
    { exercice: tous ? 'mixte' : modes.includes('liberal') ? 'liberal' : 'salarie', encart });
}
const RPPS_METIERS = { medecins: 'Médecins', dentistes: 'Chirurgiens-dentistes', sages_femmes: 'Sages-femmes', pharmaciens: 'Pharmaciens', kines: 'Masseurs-kinésithérapeutes' };
const MODES = { tous: ['liberal', 'mixte', 'salarie_hospitalier', 'autre_salarie'], liberal: ['liberal', 'mixte'], salarie: ['salarie_hospitalier', 'autre_salarie'] };

function blocsMetier(donnees, prof, ex, A) {
  const P = donnees.professions, X = donnees.effectifs || {};
  const R = P.reperes, H = P.reperes_offreurs, L = H.liberaux, RM = X.rpps_exercices || {}, AX = X.auxiliaires || {}, ES = { ...H.esane, ...(X.esane || {}) };
  const voit = e => !ex || ex === e;
  const sfx = !ex ? 'par mode d’exercice' : ex === 'liberal' ? 'libéraux ou mixtes' : 'salariés';
  if (RPPS_METIERS[prof]) return [blocRppsModes(RM[prof], `${RPPS_METIERS[prof]} : ${sfx}`, A, MODES[ex || 'tous'], ex === 'liberal' ? null : 'rpps_autres_salaries')];
  const f = {
    infirmiers: () => [
      voit('liberal') ? blocInfirmiers(L, A, 'Infirmiers libéraux', '') : null,
      voit('salarie') && R.infirmiers.effectifs.salarie ? bloc('Infirmiers salariés', 'Infirmières et infirmiers salariés, tous employeurs, Base Tous salariés (Insee, exploitation DREES), France hors Mayotte.', 'annee', [{ libelle: 'Infirmiers salariés', enr: R.infirmiers.effectifs.salarie }], A, { exercice: 'salarie', encart: 'infirmiers_salaries' }) : null,
      !ex && R.infirmiers.effectifs.salarie ? bloc('Infirmiers : ensemble', 'Somme des infirmiers libéraux (SNDS, situation de décembre) et salariés (Base Tous salariés) de la même année : un infirmier à la fois libéral et salarié peut être compté deux fois.', 'annee', [{ libelle: 'Libéraux', enr: L.infirmiers.liberal }, { libelle: 'Salariés', enr: R.infirmiers.effectifs.salarie }, { libelle: 'Ensemble', somme: [L.infirmiers.liberal, R.infirmiers.effectifs.salarie], total: true }], A, { exercice: 'mixte', encart: 'infirmiers_salaries' }) : null,
    ],
    aides_soignants: () => [blocSaeCategorie(H, 'aides_soignants', 'Aides-soignants salariés des établissements de santé', SAE3, A)],
    autres_ps: () => [
      voit('salarie') ? blocSaeCategorie(H, 'autres_soignants', 'Autres soignants et médico-techniques salariés des établissements de santé', SAE3, A, 'autres_ps') : null,
      voit('liberal') ? bloc('Orthophonistes et pédicures-podologues : libéraux ou mixtes', `${CHAMP_RPPS} Une ligne par profession (orthophonistes : depuis le 1er janvier 2025).`, 'rpps', [ligneProf('Orthophonistes', L.orthophonistes), ligneProf('Pédicures-podologues', L.podologues)], A, { exercice: 'liberal', encart: 'autres_ps' }) : null,
      voit('liberal') ? blocAuxiliairesLiberaux(AX, ['orthoptistes', 'psychologues', 'ergotherapeutes', 'psychomotriciens', 'dieteticiens'], 'Orthoptistes et autres auxiliaires : libéraux ou mixtes', A, 'autres_ps') : null,
    ],
    transports: () => [
      blocEsane(ES.ambulances, 'Ambulances (sous-classe 8690A)', A, null, ex === 'liberal' ? ['entreprises'] : ex === 'salarie' ? ['salaries_etp'] : undefined),
      blocEsane(ES.taxis, 'Taxis (sous-classe 4932Z)', A, 'taxis_esane', ex === 'liberal' ? ['entreprises'] : ex === 'salarie' ? ['salaries_etp'] : undefined),
    ],
    distribution: () => [
      blocEsane(ES.optique, 'Optique (sous-classe 4778A)', A, 'distribution', ex === 'liberal' ? ['entreprises'] : ex === 'salarie' ? ['salaries_etp'] : undefined),
      blocEsane(ES.articles_medicaux, 'Articles médicaux et orthopédiques (sous-classe 4774Z)', A, 'distribution', ex === 'liberal' ? ['entreprises'] : ex === 'salarie' ? ['salaries_etp'] : undefined),
      ex === 'liberal' ? null : blocEsane(ES.grossistes, 'Commerce de gros de produits pharmaceutiques (sous-classe 4646Z)', A, 'distribution', ex === 'salarie' ? ['salaries_etp'] : undefined),
    ],
    administratifs: () => [blocSaeCategorie(H, 'administratifs_techniques', 'Personnels administratifs et techniques des établissements de santé', SAE3, A, 'administratifs')],
  }[prof];
  return f ? f() : [];
}

// Sous-professions : source la plus proche (statuts des établissements « hospitaliers » : publics et non lucratifs).
const HOSP = ['public', 'prive_non_lucratif'], CLIN = ['prive_lucratif'];
function blocsSous(donnees, sous, A) {
  const P = donnees.professions, X = donnees.effectifs || {};
  const R = P.reperes, H = P.reperes_offreurs, L = H.liberaux, RM = X.rpps_exercices || {}, AX = X.auxiliaires || {}, ES = { ...H.esane, ...(X.esane || {}) };
  const sp = R.medecins.specialites || {}, ph = R.pharmaciens.secteurs;
  const sae = (cat, titre, statuts, encart = null) => blocSaeCategorie(H, cat, titre, statuts, A, encart);
  const rpps1 = (E, k, titre, encart = null) => E && E[k] ? bloc(titre, CHAMP_RPPS_MODES, 'rpps', [{ libelle: titre, enr: E[k] }], A, { exercice: 'salarie', encart }) : null;
  const pharmaS = (s, k, titre) => bloc(titre, `${CHAMP_RPPS} Pharmaciens du secteur d’activité correspondant (RPPS).`, 'rpps', [{ libelle: titre, enr: s[k] }], A, { exercice: k === 'liberal' ? 'liberal' : 'salarie' });
  const esane = (cles, k) => cles.map(([x, t]) => blocEsane(ES[x], t, A, x === 'taxis' ? 'taxis_esane' : x === 'ambulances' ? null : 'distribution', [k]));
  const f = {
    med_generalistes: () => [blocLiberaux(L.generalistes, 'Médecins généralistes libéraux', A, sp.generalistes && sp.generalistes.densite && sp.generalistes.densite.liberal, 'Spécialité agrégée du RPPS « médecine générale ».')],
    med_specialistes: () => [blocLiberaux(L.specialistes, 'Médecins spécialistes libéraux', A, sp.specialistes && sp.specialistes.densite && sp.specialistes.densite.liberal, 'Toutes spécialités hors médecine générale.')],
    med_hospitaliers: () => [sae('personnel_medical', 'Personnel médical salarié des hôpitaux publics et non lucratifs', HOSP, 'personnel_medical')],
    med_internes: () => [sae('internes', 'Internes et docteurs juniors', SAE3)],
    med_cliniques: () => [sae('personnel_medical', 'Personnel médical salarié des cliniques', CLIN, 'personnel_medical')],
    cd_liberaux: () => [blocLiberaux(L.dentistes, 'Chirurgiens-dentistes libéraux', A, null)],
    cd_hospitaliers: () => [rpps1(RM.dentistes, 'salarie_hospitalier', 'Chirurgiens-dentistes salariés hospitaliers')],
    ph_titulaires: () => [pharmaS(ph.officine, 'liberal', 'Pharmaciens d’officine libéraux ou mixtes')],
    ph_biologistes_liberaux: () => [pharmaS(ph.laboratoire, 'liberal', 'Pharmaciens de laboratoire libéraux ou mixtes')],
    ph_hospitaliers: () => [rpps1(RM.pharmaciens, 'salarie_hospitalier', 'Pharmaciens salariés hospitaliers')],
    ph_officines: () => [pharmaS(ph.officine, 'salarie', 'Pharmaciens d’officine salariés')],
    ph_laboratoires: () => [pharmaS(ph.laboratoire, 'salarie', 'Pharmaciens de laboratoire salariés')],
    sf_liberales: () => [blocLiberaux(L.sages_femmes, 'Sages-femmes libérales', A, null)],
    sf_hospitalieres: () => [sae('sages_femmes', 'Sages-femmes salariées des hôpitaux publics et non lucratifs', HOSP)],
    sf_cliniques: () => [sae('sages_femmes', 'Sages-femmes salariées des cliniques', CLIN)],
    ide_liberaux: () => [blocInfirmiers(L, A)],
    ide_hospitaliers: () => [sae('infirmiers', 'Infirmiers salariés des hôpitaux publics et non lucratifs', HOSP)],
    ide_cliniques: () => [sae('infirmiers', 'Infirmiers salariés des cliniques', CLIN)],
    mk_liberaux: () => [blocLiberaux(L.kines, 'Masseurs-kinésithérapeutes libéraux', A, null)],
    as_hospitaliers: () => [sae('aides_soignants', 'Aides-soignants salariés des hôpitaux publics et non lucratifs', HOSP)],
    as_cliniques: () => [sae('aides_soignants', 'Aides-soignants salariés des cliniques', CLIN)],
    aps_liberaux: () => [bloc('Orthophonistes et pédicures-podologues : libéraux ou mixtes', `${CHAMP_RPPS} Une ligne par profession (orthophonistes : depuis le 1er janvier 2025).`, 'rpps', [ligneProf('Orthophonistes', L.orthophonistes), ligneProf('Pédicures-podologues', L.podologues)], A, { exercice: 'liberal', encart: 'autres_ps' }),
      blocAuxiliairesLiberaux(AX, ['orthoptistes', 'psychologues', 'ergotherapeutes', 'psychomotriciens', 'dieteticiens'], 'Orthoptistes et autres auxiliaires : libéraux ou mixtes', A, 'autres_ps')],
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
  return resultat(donnees, liste, 'professions');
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
