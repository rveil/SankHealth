// Onglet « Effectifs » des fiches des offreurs de soins (version 0.75.0,
// lot 5 ; refondu en 0.76.1), en vue CSBM : effectifs seuls, sans aucun ratio
// montant / effectif (décision de l'auteur).
//
// Règles (décision de l'auteur, version 0.76.1) :
//   - l'onglet ne montre que les effectifs qui correspondent exactement au
//     bloc cliqué (un regroupement montre une ligne par composante) ; un bloc
//     sans source publique à sa mesure n'a pas d'onglet (null) ;
//   - une seule année : celle de la vue. Convention : la situation en fin
//     d'année. Pour l'année N, effectifs du RPPS au 1er janvier N+1, salariés
//     des établissements en ETP moyens de l'année N et praticiens libéraux au
//     31 décembre N (SAE), infirmières libérales actives en décembre N (SNDS),
//     entreprises et salariés de l'année N (Ésane). Si l'année n'est pas
//     publiée, la plus proche l'est, et l'onglet le dit.
//
// Chiffres : repères de data/professions.json (reperes, reperes_offreurs),
// partagés avec les fiches du périmètre « Professions ».

const nf = v => Math.round(v).toLocaleString('fr-FR');
const nf1 = v => v.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const UNITES = { personnes: 'personnes', ETP: 'ETP', 'établissements': 'établissements', entreprises: 'entreprises', 'pour 100 000 habitants': 'pour 100 000 hab.' };

// Conventions de date par nature de source : année visée et libellé de la date.
const DATES = {
  rpps: { decalage: 1, texte: k => `au 1er janvier ${k}` },
  snds: { decalage: 0, texte: k => `situation de décembre ${k}` },
  etp: { decalage: 0, texte: k => `moyenne de l’année ${k}` },
  fin: { decalage: 0, texte: k => `au 31 décembre ${k}` },
  annee: { decalage: 0, texte: k => `en ${k}` },
};

// Clé publiée la plus proche de la cible : la cible, sinon la plus récente antérieure, sinon la plus ancienne postérieure.
export function anneePubliee(valeurs, cible) {
  const ks = Object.keys(valeurs || {}).map(Number).sort((a, b) => a - b);
  if (!ks.length) return null;
  if (ks.includes(cible)) return { cle: cible, exacte: true };
  const avant = ks.filter(k => k < cible);
  return { cle: avant.length ? avant[avant.length - 1] : ks[0], exacte: false };
}
const valeurDe = (enr, cle) => ('valeur' in enr ? enr.valeur : enr.valeurs[cle]);

// Bloc : titre, champ, date (convention), lignes { libelle, valeur, unite, statut, total }.
// elements : [{ libelle, enr, total?, somme?: [enr, enr] }] — une somme d'enregistrements de même date.
function bloc(titre, champ, nature, elements, annee) {
  const els = elements.filter(e => e.enr || e.somme);
  if (!els.length) return null;
  const d = DATES[nature], cible = annee + d.decalage;
  const ref = els[0].enr || els[0].somme[0];
  const choix = 'valeur' in ref ? { cle: ref.annee, exacte: ref.annee === cible } : anneePubliee(ref.valeurs, cible);
  if (!choix) return null;
  const lignes = els.map(e => {
    const enrs = e.enr ? [e.enr] : e.somme;
    const vs = enrs.map(x => valeurDe(x, choix.cle));
    if (vs.some(v => v == null)) return null;
    const v = vs.reduce((a, b) => a + b, 0), u = enrs[0].unite;
    return { libelle: e.libelle, valeur: u === 'pour 100 000 habitants' ? nf1(v) : nf(v), unite: UNITES[u] || u, statut: enrs.some(x => x.statut === 'calcule') || enrs.length > 1 ? (enrs.every(x => x.statut === 'officiel') ? 'officiel' : 'calcule') : enrs[0].statut, total: !!e.total };
  }).filter(Boolean);
  if (!lignes.length) return null;
  const sources = [...new Set(els.flatMap(e => (e.enr ? [e.enr] : e.somme).map(x => x.source)))];
  const methodes = [...new Set(els.flatMap(e => (e.enr ? [e.enr] : e.somme).map(x => x.methode)).filter(Boolean))];
  const pos = choix.exacte ? null : choix.cle < cible ? 'dernière année publiée' : 'première année publiée';
  return { titre, champ, date: d.texte(choix.cle), annee: choix.cle, exacte: choix.exacte, ecart: pos ? `Année ${annee} non publiée : ${pos}.` : null, lignes, sources, methodes };
}

const CHAMP_RPPS = 'Personnes en activité, RPPS (DREES), France entière. Libéraux : exercice libéral exclusif, ou mixte (à la fois libéral et salarié), compté avec les libéraux.';
const CHAMP_DENSITE = 'Densité : libéraux exclusifs et mixtes pour 100 000 habitants, population estimée par l’Insee (somme des densités publiées).';

// Libéraux d'une profession ou d'une spécialité : exclusifs, mixtes, ensemble, puis densité si publiée.
function blocLiberaux(L, titre, annee, densite, complement = '') {
  if (!L) return null;
  return bloc(titre, `${CHAMP_RPPS}${densite ? ' ' + CHAMP_DENSITE : ''}${complement ? ' ' + complement : ''}`, 'rpps', [
    { libelle: 'Libéraux exclusifs', enr: L.liberal_exclusif },
    { libelle: 'Exercice mixte (libéral et salarié)', enr: L.mixte },
    { libelle: 'Ensemble (libéraux ou mixtes)', somme: [L.liberal_exclusif, L.mixte], total: true },
    ...(densite ? [{ libelle: 'Densité (libéraux ou mixtes)', enr: densite }] : []),
  ], annee);
}
function blocInfirmiers(L, annee, titre = 'Infirmiers libéraux') {
  return bloc(titre, 'Infirmières et infirmiers libéraux ayant une activité dans l’année, situation de décembre (SNDS agrégé, DREES), France entière ; les infirmiers à la fois libéraux et salariés y figurent. Les IPA libérales en font partie : leur effectif propre n’est pas publié.', 'snds',
    [{ libelle: 'Infirmiers libéraux', enr: L.infirmiers.liberal }], annee);
}
// Ligne « libéraux ou mixtes » d'une profession, pour un regroupement (une ligne par profession).
const ligneProf = (libelle, L) => (L ? { libelle, somme: [L.liberal_exclusif, L.mixte] } : null);

// Établissements de santé (SAE) : établissements, puis salariés par profession (ETP), puis praticiens libéraux.
const CATEGORIES = [['personnel_medical', 'Personnel médical salarié'], ['internes', 'Internes et docteurs juniors'], ['sages_femmes', 'Sages-femmes'], ['infirmiers', 'Infirmiers'], ['aides_soignants', 'Aides-soignants'], ['autres_soignants', 'Autres soignants et médico-techniques'], ['administratifs_techniques', 'Administratifs et techniques'], ['ensemble', 'Ensemble des salariés']];
const CHAMP_SAE = 'Statistique annuelle des établissements de santé (SAE, DREES), bases statistiques, France entière.';
function blocsEtablissements(E, titre, champ, annee, ecartMontant = '', prive = false) {
  if (!E) return [];
  return [
    bloc(`${titre} : établissements`, `${CHAMP_SAE} ${champ} Établissements : entités géographiques (FINESS) répondant à la SAE, tous types de soins.`, 'annee', [{ libelle: 'Établissements', enr: E.etablissements }], annee),
    bloc(`${titre} : salariés par profession`, `${CHAMP_SAE} Salariés en équivalent temps plein (ETP moyens annuels rémunérés). Personnel médical : médecins, pharmaciens et chirurgiens-dentistes salariés ; infirmiers : y compris spécialisés, IPA et cadres ; aides-soignants : y compris auxiliaires de puériculture et accompagnants éducatifs et sociaux.${prive ? '' : ' L’activité libérale des praticiens hospitaliers salariés (exercice mixte) n’est pas publiée par établissement.'}${ecartMontant ? ' ' + ecartMontant : ''}`, 'etp',
      CATEGORIES.map(([k, l]) => ({ libelle: l, enr: E[k], total: k === 'ensemble' })), annee),
    bloc(`${titre} : praticiens libéraux`, `${CHAMP_SAE} Praticiens non salariés qui exercent dans ces établissements, en personnes (et non en ETP).`, 'fin',
      [{ libelle: 'Praticiens libéraux', enr: E.liberaux_effectif }], annee),
  ].filter((b, i) => !(i === 2 && b && b.lignes[0].valeur === '0')); // aucun praticien libéral (AP-HP) : pas de tableau à zéro
}
function blocEsane(x, titre, annee) {
  return bloc(titre, 'Entreprises de la sous-classe et leurs salariés en équivalent temps plein, moyenne de l’année (Insee, Ésane) ; les entreprises sans salarié sont comptées.', 'annee',
    [{ libelle: 'Entreprises', enr: x.entreprises }, { libelle: 'Salariés (ETP)', enr: x.salaries_etp }], annee);
}

// Blocs SAE du site : identifiant du nœud → [bloc de l'extrait, titre, champ].
const ETAB = {
  agg_es_pub: ['public', 'Hôpitaux publics', 'Établissements publics de santé.', 'Champ différent du montant du bloc : les effectifs comprennent les soins de longue durée, comptés hors de la CSBM, et les hôpitaux des armées, que le site ne distingue pas : leur part du poste « soins hospitaliers publics » est répartie entre CHU, centres hospitaliers et établissements non lucratifs, au prorata des produits de l’assurance maladie (ATIH, comptes financiers).'],
  chu_chr: ['chu_chr', 'CHU et CHR', 'Centres hospitaliers régionaux et universitaires (catégorie regroupée PUB1).', 'Champ différent du montant du bloc : les effectifs comprennent le personnel des unités de soins de longue durée, dont les soins sont comptés hors de la CSBM (comptes de la santé, édition 2026, fiche des soins hospitaliers publics).'],
  ch: ['ch', 'Centres hospitaliers', 'Établissements publics hors CHU et CHR : centres hospitaliers, y compris les établissements de psychiatrie publique, les unités et établissements de soins de longue durée et les hôpitaux d’instruction des armées.', 'Champ différent du montant du bloc : les effectifs comprennent les soins de longue durée, comptés hors de la CSBM, et les hôpitaux des armées, que le site ne distingue pas : leur part du poste « soins hospitaliers publics » est répartie entre CHU, centres hospitaliers et établissements non lucratifs, au prorata des produits de l’assurance maladie (ATIH, comptes financiers).'],
  'autres.chu_chr': ['autres_chu_chr', 'Autres CHU et CHR', 'CHU et CHR hors les huit que le site isole.', 'Champ différent du montant du bloc : les effectifs comprennent le personnel des unités de soins de longue durée, dont les soins sont comptés hors de la CSBM (comptes de la santé, édition 2026, fiche des soins hospitaliers publics).'],
  chu_aphp: ['chu_aphp', 'AP-HP', 'Entité juridique de l’AP-HP (FINESS 750712184) : tous ses sites.', 'Champ différent du montant du bloc : les effectifs comprennent le personnel des unités de soins de longue durée, dont les soins sont comptés hors de la CSBM (comptes de la santé, édition 2026, fiche des soins hospitaliers publics).'],
  chu_hcl: ['chu_hcl', 'Hospices civils de Lyon', 'Entité juridique des HCL (FINESS 690781810) : tous ses sites.', 'Champ différent du montant du bloc : les effectifs comprennent le personnel des unités de soins de longue durée, dont les soins sont comptés hors de la CSBM (comptes de la santé, édition 2026, fiche des soins hospitaliers publics).'],
  chu_aphm: ['chu_aphm', 'AP-HM', 'Entité juridique de l’AP-HM (FINESS 130786049) : tous ses sites.', 'Champ différent du montant du bloc : les effectifs comprennent le personnel des unités de soins de longue durée, dont les soins sont comptés hors de la CSBM (comptes de la santé, édition 2026, fiche des soins hospitaliers publics).'],
  chu_lille: ['chu_lille', 'CHU de Lille', 'Entité juridique du CHU de Lille (FINESS 590780193) : tous ses sites.', 'Champ différent du montant du bloc : les effectifs comprennent le personnel des unités de soins de longue durée, dont les soins sont comptés hors de la CSBM (comptes de la santé, édition 2026, fiche des soins hospitaliers publics).'],
  chu_bordeaux: ['chu_bordeaux', 'CHU de Bordeaux', 'Entité juridique du CHU de Bordeaux (FINESS 330781196) : tous ses sites.', 'Champ différent du montant du bloc : les effectifs comprennent le personnel des unités de soins de longue durée, dont les soins sont comptés hors de la CSBM (comptes de la santé, édition 2026, fiche des soins hospitaliers publics).'],
  chu_montpellier: ['chu_montpellier', 'CHU de Montpellier', 'Entité juridique du CHU de Montpellier (FINESS 340780477) : tous ses sites, soins de longue durée compris.', 'Champ différent du montant du bloc : les effectifs comprennent le personnel des unités de soins de longue durée, dont les soins sont comptés hors de la CSBM (comptes de la santé, édition 2026, fiche des soins hospitaliers publics).'],
  chu_nice: ['chu_nice', 'CHU de Nice', 'Entité juridique du CHU de Nice (FINESS 060785011) : tous ses sites.', 'Champ différent du montant du bloc : les effectifs comprennent le personnel des unités de soins de longue durée, dont les soins sont comptés hors de la CSBM (comptes de la santé, édition 2026, fiche des soins hospitaliers publics).'],
  chu_dijon: ['chu_dijon', 'CHU de Dijon', 'Entité juridique du CHU de Dijon (FINESS 210780581) : tous ses sites.', 'Champ différent du montant du bloc : les effectifs comprennent le personnel des unités de soins de longue durée, dont les soins sont comptés hors de la CSBM (comptes de la santé, édition 2026, fiche des soins hospitaliers publics).'],
  agg_espic: ['prive_non_lucratif', 'Établissements privés à but non lucratif', 'Statut privé à but non lucratif (ESPIC et autres), CLCC compris.', 'Champ différent du montant du bloc : le montant ne couvre que les établissements non lucratifs financés comme le secteur public (ex-DG) ; les effectifs comprennent aussi les non lucratifs ex-OQN (dialyse, soins de suite…), dont les soins sont comptés avec les cliniques.'],
  espic: ['prive_non_lucratif', 'Établissements privés à but non lucratif', 'Statut privé à but non lucratif (ESPIC et autres), CLCC compris.', 'Champ différent du montant du bloc : le montant ne couvre que les établissements non lucratifs financés comme le secteur public (ex-DG) ; les effectifs comprennent aussi les non lucratifs ex-OQN (dialyse, soins de suite…), dont les soins sont comptés avec les cliniques.'],
  espic_hors_clcc: ['espic_hors_clcc', 'Établissements non lucratifs hors CLCC', 'Statut privé à but non lucratif, hors centres de lutte contre le cancer.', 'Champ différent du montant du bloc : le montant ne couvre que les établissements non lucratifs financés comme le secteur public (ex-DG) ; les effectifs comprennent aussi les non lucratifs ex-OQN (dialyse, soins de suite…), dont les soins sont comptés avec les cliniques.'],
  clcc: ['clcc', 'Centres de lutte contre le cancer', 'Centres de lutte contre le cancer (catégorie regroupée PNL6).'],
  agg_es_priv: ['prive_lucratif', 'Cliniques privées', 'Statut privé à but lucratif.', 'Champ différent du montant du bloc : le montant comprend les établissements non lucratifs ex-OQN et les honoraires des praticiens libéraux ; les effectifs ne comptent que les établissements à but lucratif.'],
  cliniques: ['prive_lucratif', 'Cliniques privées', 'Statut privé à but lucratif.', 'Champ différent du montant du bloc : le montant comprend les établissements non lucratifs ex-OQN et les honoraires des praticiens libéraux ; les effectifs ne comptent que les établissements à but lucratif.'],
};
const SPEC = {
  spec_ophtalmologie: ['Ophtalmologistes libéraux', ''], spec_orl: ['ORL libéraux', 'Spécialité agrégée du RPPS « oto-rhino-laryngologie ».'],
  spec_anesthesie: ['Anesthésistes-réanimateurs libéraux', 'Spécialité agrégée du RPPS « anesthésie-réanimation », médecine intensive-réanimation comprise.'],
  spec_cardiologie: ['Cardiologues libéraux', 'Spécialité agrégée du RPPS « cardiologie ».'], spec_dermatologie: ['Dermatologues libéraux', ''],
  spec_gynecologie: ['Gynécologues libéraux', 'Spécialité agrégée du RPPS « gynécologie » : gynécologie médicale et obstétrique.'],
  spec_pediatrie: ['Pédiatres libéraux', 'Spécialité agrégée du RPPS « pédiatrie », génétique médicale comprise ; la pédopsychiatrie est comptée en psychiatrie.'],
  spec_psychiatrie: ['Psychiatres libéraux', 'Spécialité agrégée du RPPS « psychiatrie », pédopsychiatrie et neuropsychiatrie comprises.'],
};

// Blocs de l'onglet pour un offreur (identifiant du nœud) et l'année de la vue ; null sans source à la mesure du bloc.
export function effectifsOffreur(donnees, id, annee) {
  const P = donnees.professions;
  if (!P || !P.reperes || !P.reperes_offreurs || !P.reperes_offreurs.liberaux) return null;
  const R = P.reperes, H = P.reperes_offreurs, L = H.liberaux, A = +annee;
  const dens = (x => x && x.densite && x.densite.liberal);
  const sp = R.medecins.specialites || {};
  const pharma = (s, titre) => bloc(titre, `${CHAMP_RPPS} Pharmaciens du secteur d’activité correspondant (RPPS) : libéraux (titulaires et associés) et salariés (adjoints et autres).`, 'rpps',
    [{ libelle: 'Pharmaciens libéraux ou mixtes', enr: s.liberal }, { libelle: 'Pharmaciens salariés', enr: s.salarie }], A);
  let liste;
  if (ETAB[id]) { const [b, t, c, e] = ETAB[id]; liste = blocsEtablissements(H.etablissements && H.etablissements[b], t, c, A, e, b === 'prive_lucratif'); }
  else if (SPEC[id]) liste = [blocLiberaux(L[id], SPEC[id][0], A, null, SPEC[id][1])];
  else {
    const f = {
      agg_med: () => [blocLiberaux(L.medecins, 'Médecins libéraux', A, dens(R.medecins), 'Toutes spécialités, médecine générale comprise.')],
      mg: () => [blocLiberaux(L.generalistes, 'Médecins généralistes libéraux', A, dens(sp.generalistes), 'Spécialité agrégée du RPPS « médecine générale ».')],
      ms: () => [blocLiberaux(L.specialistes, 'Médecins spécialistes libéraux', A, dens(sp.specialistes), 'Toutes spécialités hors médecine générale.')],
      ide: () => [blocInfirmiers(L, A)],
      mk: () => [blocLiberaux(L.kines, 'Masseurs-kinésithérapeutes libéraux', A, dens(R.kines))],
      dentistes: () => [blocLiberaux(L.dentistes, 'Chirurgiens-dentistes libéraux', A, dens(R.dentistes))],
      sage_femmes: () => [blocLiberaux(L.sages_femmes, 'Sages-femmes libérales', A, dens(R.sages_femmes))],
      orthophonistes: () => [blocLiberaux(L.orthophonistes, 'Orthophonistes libéraux', A, null)],
      podologues: () => [blocLiberaux(L.podologues, 'Pédicures-podologues libéraux', A, null)],
      // regroupement : une ligne par profession (son contenu)
      agg_paramed: () => [
        bloc('Autres professionnels de ville : libéraux ou mixtes', `${CHAMP_RPPS} Une ligne par profession dont l’effectif libéral est publié (orthophonistes : depuis le 1er janvier 2025) ; les orthoptistes et les autres auxiliaires ne le sont pas par mode d’exercice.`, 'rpps',
          [ligneProf('Masseurs-kinésithérapeutes', L.kines), ligneProf('Chirurgiens-dentistes', L.dentistes), ligneProf('Sages-femmes', L.sages_femmes), ligneProf('Orthophonistes', L.orthophonistes), ligneProf('Pédicures-podologues', L.podologues)].filter(Boolean), A),
        blocInfirmiers(L, A, 'Infirmiers libéraux'),
      ],
      agg_pharma: () => [pharma(R.pharmaciens.secteurs.officine, 'Pharmaciens d’officine'), blocEsane(H.esane.pharmacies, 'Pharmacies d’officine (sous-classe 4773Z)', A)],
      pharmacies: () => [pharma(R.pharmaciens.secteurs.officine, 'Pharmaciens d’officine'), blocEsane(H.esane.pharmacies, 'Pharmacies d’officine (sous-classe 4773Z)', A)],
      agg_biologie: () => [pharma(R.pharmaciens.secteurs.laboratoire, 'Pharmaciens de laboratoire'), blocEsane(H.esane.laboratoires, 'Laboratoires d’analyses médicales (sous-classe 8690B)', A)],
      labos: () => [pharma(R.pharmaciens.secteurs.laboratoire, 'Pharmaciens de laboratoire'), blocEsane(H.esane.laboratoires, 'Laboratoires d’analyses médicales (sous-classe 8690B)', A)],
      ambulances_vsl: () => [blocEsane(H.esane.ambulances, 'Ambulances (sous-classe 8690A)', A)],
      opticiens: () => [blocEsane(H.esane.optique, 'Commerces de détail d’optique (sous-classe 4778A)', A)],
      distrib_dm: () => [blocEsane(H.esane.articles_medicaux, 'Commerce de détail d’articles médicaux et orthopédiques (sous-classe 4774Z)', A)],
      agg_biens: () => [blocEsane(H.esane.optique, 'Optique (sous-classe 4778A)', A), blocEsane(H.esane.articles_medicaux, 'Articles médicaux et orthopédiques (sous-classe 4774Z)', A)],
    }[id];
    liste = f ? f() : [];
  }
  liste = liste.filter(Boolean);
  if (!liste.length) return null;
  return { blocs: liste, sources: [...new Set(liste.flatMap(b => b.sources))] };
}

// Offreurs qui ont un onglet « Effectifs » (pour les tests et la documentation).
export const OFFREURS_AVEC_EFFECTIFS = [...Object.keys(ETAB), ...Object.keys(SPEC), 'agg_med', 'mg', 'ms', 'ide', 'mk', 'dentistes', 'sage_femmes', 'orthophonistes', 'podologues', 'agg_paramed', 'agg_pharma', 'pharmacies', 'agg_biologie', 'labos', 'ambulances_vsl', 'opticiens', 'distrib_dm', 'agg_biens'];
