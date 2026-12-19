// Onglet « Effectifs » des fiches des offreurs de soins (version 0.75.0,
// lot 5), en vue CSBM : effectifs seuls, sans aucun ratio montant / effectif
// (décision de l'auteur). Les chiffres viennent des repères de
// data/professions.json, partagés avec les fiches du périmètre
// « Professions » : RPPS (DREES) au 1er janvier pour les professionnels,
// salariés des établissements de santé en ETP (DREES, SAE),
// entreprises et salariés en ETP (Insee, Ésane). Un offreur sans source
// publique n'a pas d'onglet (null).

const nf = v => (Number.isInteger(v) ? v.toLocaleString('fr-FR') : v.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }));
const annees = enr => Object.keys(enr.valeurs || {}).map(Number).sort((a, b) => a - b);

// Bloc « série » : une ligne par année, une colonne par série (enregistrements à valeurs par année).
function blocSerie(titre, champ, colonnes) {
  const cols = colonnes.filter(c => c.enr);
  if (!cols.length) return null;
  const ans = [...new Set(cols.flatMap(c => annees(c.enr)))].sort((a, b) => b - a);
  return {
    type: 'serie', titre, champ,
    colonnes: cols.map(c => ({ libelle: c.libelle, unite: c.enr.unite, statut: c.enr.statut })),
    lignes: ans.map(a => ({ annee: a, valeurs: cols.map(c => (c.enr.valeurs[a] != null ? nf(c.enr.valeurs[a]) : '—')) })),
    sources: cols.map(c => c.enr.source), references: cols.map(c => c.enr.reference), methodes: cols.map(c => c.enr.methode).filter(Boolean),
  };
}
// Bloc « liste » : une ligne par élément, valeur de la dernière année et de la première.
function blocListe(titre, champ, elements) {
  const els = elements.filter(e => e.enr);
  if (!els.length) return null;
  const valeurUnique = els.every(e => 'valeur' in e.enr);
  const ans = valeurUnique ? [els[0].enr.annee] : [...new Set(els.flatMap(e => annees(e.enr)))].sort((a, b) => a - b);
  const montrees = valeurUnique ? ans : [ans[ans.length - 1], ans[0]];
  return {
    type: 'liste', titre, champ, annees: montrees,
    lignes: els.map(e => {
      // ETP arrondis à l'unité à l'affichage
      const f = v => nf(e.enr.unite === 'ETP' ? Math.round(v) : v);
      return { libelle: e.libelle, total: !!e.total, unite: e.enr.unite, statut: e.enr.statut, valeurs: montrees.map(a => (valeurUnique ? f(e.enr.valeur) : e.enr.valeurs[a] != null ? f(e.enr.valeurs[a]) : '—')) };
    }),
    sources: els.map(e => e.enr.source), references: els.map(e => e.enr.reference), methodes: [],
  };
}

const CHAMP_RPPS = 'Personnes en activité au 1er janvier (RPPS), France entière ; un professionnel qui exerce à la fois en libéral et comme salarié (mixte) est compté avec les libéraux.';
const CHAMP_DENSITE = 'Densité : professionnels pour 100 000 habitants, population au 1er janvier estimée par l’Insee.';

function blocsProfession(R, titre) {
  if (!R) return [];
  const e = R.effectifs || {};
  // une seule table par profession : effectifs par mode d'exercice, puis densité d'ensemble
  const b = blocSerie(titre, R.densite ? `${CHAMP_RPPS} ${CHAMP_DENSITE}` : CHAMP_RPPS, [
    { libelle: 'Libéral ou mixte', enr: e.liberal }, { libelle: 'Salarié', enr: e.salarie }, { libelle: 'Ensemble', enr: e.total },
    { libelle: 'Densité', enr: R.densite && R.densite.total },
  ]);
  return [b];
}
function blocsInfirmiers(R) {
  const e = R.infirmiers.effectifs;
  return [blocSerie('Infirmiers : effectifs', 'Personnes : infirmières libérales (SNDS agrégé, France entière) ; infirmières salariées (Base Tous salariés, France hors Mayotte). Une infirmière à la fois libérale et salariée figure dans les deux colonnes.', [{ libelle: 'Libérales', enr: e.liberal }, { libelle: 'Salariées', enr: e.salarie }])];
}
// Établissements de santé (SAE) : ETP salariés par grande catégorie, dernière et première année.
const CATEGORIES = [['personnel_medical', 'Personnel médical salarié'], ['internes', 'Internes et docteurs juniors'], ['sages_femmes', 'Sages-femmes'], ['infirmiers', 'Infirmiers'], ['aides_soignants', 'Aides-soignants'], ['autres_soignants', 'Autres soignants et médico-techniques'], ['administratifs_techniques', 'Administratifs et techniques'], ['ensemble', 'Ensemble des salariés']];
const CHAMP_SAE = 'Salariés en équivalent temps plein (ETP moyens annuels rémunérés), établissements répondant à la SAE, France entière. Personnel médical : médecins, pharmaciens et chirurgiens-dentistes salariés ; infirmiers : y compris spécialisés, IPA et cadres ; aides-soignants : y compris auxiliaires de puériculture et accompagnants éducatifs et sociaux.';
function blocsEtablissements(H, statut, titre) {
  const E = H.etablissements && H.etablissements[statut];
  if (!E) return [];
  return [
    blocListe(`${titre} : salariés en ETP`, CHAMP_SAE, CATEGORIES.map(([k, l]) => ({ libelle: l, enr: E[k], total: k === 'ensemble' }))),
    blocListe(`${titre} : établissements et praticiens libéraux`, 'Établissements : entités géographiques répondant à la SAE (tous types de soins). Praticiens libéraux : effectif au 31 décembre des praticiens non salariés qui exercent dans ces établissements.', [{ libelle: 'Établissements', enr: E.etablissements }, { libelle: 'Praticiens libéraux (personnes)', enr: E.liberaux_effectif }]),
  ];
}
function blocEsane(E, cle, titre) {
  const x = E.esane[cle];
  return blocListe(titre, 'Entreprises de la sous-classe et leurs salariés en équivalent temps plein, moyenne de l’année (Insee, Ésane) ; les entreprises sans salarié sont comptées.', [{ libelle: 'Entreprises', enr: x.entreprises }, { libelle: 'Salariés (ETP)', enr: x.salaries_etp }]);
}

// Blocs de l'onglet pour un offreur (identifiant du regroupement ou du membre) ; null sans source.
export function effectifsOffreur(donnees, id) {
  const P = donnees.professions;
  if (!P || !P.reperes || !P.reperes_offreurs) return null;
  const R = P.reperes, H = P.reperes_offreurs;
  const sp = R.medecins.specialites || {};
  const pharma = (s, titre) => blocSerie(`Pharmaciens (${titre}) : effectifs`, `${CHAMP_RPPS} Libéraux : titulaires et associés ; salariés : adjoints et autres.`, [{ libelle: 'Libéral ou mixte', enr: s.liberal }, { libelle: 'Salarié', enr: s.salarie }]);
  const blocs = {
    agg_med: () => [...blocsProfession(sp.generalistes, 'Médecins généralistes'), ...blocsProfession(sp.specialistes, 'Médecins spécialistes (autres spécialités)')],
    mg: () => blocsProfession(sp.generalistes, 'Médecins généralistes'),
    ms: () => blocsProfession(sp.specialistes, 'Médecins spécialistes (autres spécialités)'),
    agg_paramed: () => [...blocsInfirmiers(R), ...blocsProfession(R.kines, 'Masseurs-kinésithérapeutes'), ...blocsProfession(R.dentistes, 'Chirurgiens-dentistes'), ...blocsProfession(R.sages_femmes, 'Sages-femmes')],
    ide: () => blocsInfirmiers(R),
    mk: () => blocsProfession(R.kines, 'Masseurs-kinésithérapeutes'),
    dentistes: () => blocsProfession(R.dentistes, 'Chirurgiens-dentistes'),
    sage_femmes: () => blocsProfession(R.sages_femmes, 'Sages-femmes'),
    agg_es_pub: () => blocsEtablissements(H, 'public', 'Hôpitaux publics'),
    chu_chr: () => blocsEtablissements(H, 'public', 'Hôpitaux publics (ensemble)'),
    ch: () => blocsEtablissements(H, 'public', 'Hôpitaux publics (ensemble)'),
    agg_espic: () => blocsEtablissements(H, 'prive_non_lucratif', 'Établissements privés à but non lucratif (dont ESPIC)'),
    espic: () => blocsEtablissements(H, 'prive_non_lucratif', 'Établissements privés à but non lucratif (dont ESPIC)'),
    agg_es_priv: () => blocsEtablissements(H, 'prive_lucratif', 'Cliniques privées à but lucratif'),
    cliniques: () => blocsEtablissements(H, 'prive_lucratif', 'Cliniques privées à but lucratif'),
    agg_pharma: () => [pharma(R.pharmaciens.secteurs.officine, 'officine'), blocEsane(H, 'pharmacies', 'Pharmacies d’officine (sous-classe 4773Z)')],
    pharmacies: () => [pharma(R.pharmaciens.secteurs.officine, 'officine'), blocEsane(H, 'pharmacies', 'Pharmacies d’officine (sous-classe 4773Z)')],
    agg_biologie: () => [pharma(R.pharmaciens.secteurs.laboratoire, 'laboratoire'), blocEsane(H, 'laboratoires', 'Laboratoires d’analyses médicales (sous-classe 8690B)')],
    labos: () => [pharma(R.pharmaciens.secteurs.laboratoire, 'laboratoire'), blocEsane(H, 'laboratoires', 'Laboratoires d’analyses médicales (sous-classe 8690B)')],
    agg_transport: () => [blocEsane(H, 'ambulances', 'Ambulances (sous-classe 8690A)')],
    transports: () => [blocEsane(H, 'ambulances', 'Ambulances (sous-classe 8690A)')],
    agg_biens: () => [blocEsane(H, 'optique', 'Commerces de détail d’optique (sous-classe 4778A)'), blocEsane(H, 'articles_medicaux', 'Commerce de détail d’articles médicaux et orthopédiques (sous-classe 4774Z)')],
    opticiens: () => [blocEsane(H, 'optique', 'Commerces de détail d’optique (sous-classe 4778A)')],
    distrib_dm: () => [blocEsane(H, 'articles_medicaux', 'Commerce de détail d’articles médicaux et orthopédiques (sous-classe 4774Z)')],
  }[id];
  if (!blocs) return null;
  const liste = blocs().filter(Boolean);
  if (!liste.length) return null;
  return { blocs: liste, sources: [...new Set(liste.flatMap(b => b.sources))] };
}

// Offreurs qui ont un onglet « Effectifs » (pour les tests et la documentation).
export const OFFREURS_AVEC_EFFECTIFS = ['agg_med', 'mg', 'ms', 'agg_paramed', 'ide', 'mk', 'dentistes', 'sage_femmes', 'agg_es_pub', 'chu_chr', 'ch', 'agg_espic', 'espic', 'agg_es_priv', 'cliniques', 'agg_pharma', 'pharmacies', 'agg_biologie', 'labos', 'agg_transport', 'transports', 'agg_biens', 'opticiens', 'distrib_dm'];
