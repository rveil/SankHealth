// Établissements de santé : nombre et capacités de la case du bandeau, schéma des statuts et des tarifs.
// Leur périmètre (version 0.90) dit comment ils sont payés : src/etablissements-flux.js. Un premier périmètre
// (versions 0.78.0 et 0.79.0), la CSBM réduite aux blocs hospitaliers, avait été supprimé : doublon du
// zoom sur la famille d'offreurs « Établissements de santé » (src/familles-offreurs.js).

import { melanger } from './carte.js';

// Blocs hospitaliers (regroupements d'offreurs) : hôpitaux publics, privé non lucratif aux tarifs publics, cliniques.
export const FAMILLES = ['agg_es_pub', 'agg_espic', 'agg_es_priv'];

// Case « Établissements » du bandeau (version 0.80.0) : nombre d'établissements et
// lits et places, France entière, de l'année affichée (sinon la dernière année publiée par la SAE) ;
// data/effectifs.json, « etablissements_france » (sommes des catégories de data/carte.json).
export function caseEtablissements(donnees, annee) {
  const F = (donnees.effectifs || {}).etablissements_france;
  if (!F) return null;
  const annees = Object.keys(F.etablissements.valeurs).map(Number).sort((a, b) => a - b);
  const a = annees.includes(+annee) ? +annee : annees.filter(x => x <= +annee).pop() || annees[annees.length - 1];
  return {
    annee: a, decalee: a !== +annee, nombre: F.etablissements.valeurs[a], litsPlaces: F.lits_places.valeurs[a],
    statut: F.etablissements.statut, sources: [...new Set([F.etablissements.source, F.lits_places.source])],
  };
}

// Trois blocs, une teinte hospitalière en trois intensités bien séparées, lisibles en niveaux de gris : mêmes
// couleurs que les secteurs de la carte (src/interface/carte.js).
export const couleursDesBlocs = teinte => ({ agg_es_pub: melanger(teinte, '#000000', 0.3), agg_espic: teinte, agg_es_priv: melanger(teinte, '#ffffff', 0.55) });

// Schéma des statuts et des tarifs (version 0.83, demande de l'auteur) : statut juridique (public, privé non
// lucratif, privé lucratif) croisé avec l'échelle tarifaire (tarifs publics, ex-DG ; tarifs privés, ex-OQN).
// Zones élémentaires, disjointes, dont la somme est le nombre d'établissements de la case ; « bloc » : bloc
// du diagramme qui porte leurs dépenses. Les CLCC sont des ESPIC (code de la santé publique, L. 6161-5).
export const ZONES_STATUTS = [
  { id: 'chu_chr', statut: 'public', tarif: 'ex_dg', bloc: 'agg_es_pub' },
  { id: 'ch', statut: 'public', tarif: 'ex_dg', bloc: 'agg_es_pub' },
  { id: 'clcc', statut: 'non_lucratif', tarif: 'ex_dg', espic: true, bloc: 'agg_espic' },
  { id: 'espic_dg', statut: 'non_lucratif', tarif: 'ex_dg', espic: true, bloc: 'agg_espic' },
  { id: 'espic_oqn', statut: 'non_lucratif', tarif: 'ex_oqn', espic: true, bloc: 'agg_es_priv' },
  { id: 'autres_dg', statut: 'non_lucratif', tarif: 'ex_dg', bloc: 'agg_espic' },
  { id: 'autres_oqn', statut: 'non_lucratif', tarif: 'ex_oqn', bloc: 'agg_es_priv' },
  { id: 'cliniques', statut: 'lucratif', tarif: 'ex_oqn', bloc: 'agg_es_priv' },
];
// Ensembles : titres de lignes et de colonnes, et ESPIC ; un ensemble réunit les zones qui remplissent sa condition.
export const ENSEMBLES_STATUTS = {
  public: z => z.statut === 'public', non_lucratif: z => z.statut === 'non_lucratif', lucratif: z => z.statut === 'lucratif',
  ex_dg: z => z.tarif === 'ex_dg', ex_oqn: z => z.tarif === 'ex_oqn', espic: z => !!z.espic,
};
export const zonesDe = id => (ENSEMBLES_STATUTS[id] ? ZONES_STATUTS.filter(ENSEMBLES_STATUTS[id]).map(z => z.id) : [id]);

export function schemaStatuts(donnees, annee) {
  const c = caseEtablissements(donnees, annee), E = donnees.effectifs || {}, F = E.etablissements_france, X = E.etablissements_mft;
  if (!c || !F.chu_chr || !X) return null;
  const v = e => e.valeurs[c.annee], n = bloc => v(X[bloc].etablissements);
  const nombres = {
    chu_chr: v(F.chu_chr), ch: v(F.ch),
    clcc: n('tp_clcc'), espic_dg: n('tp_espic') - n('tp_clcc'), autres_dg: n('tp_non_espic'),
    espic_oqn: n('tpr_non_lucratif_ex_oqn_espic'),
    // non lucratifs hors ESPIC ex-OQN, et ceux à tarif d'autorité ou autre, dont la qualité d'ESPIC n'est pas ventilée
    autres_oqn: n('tpr_non_lucratif_ex_oqn_non_espic') + n('tpr_non_lucratif_autres'),
    cliniques: n('tpr_lucratif'),
  };
  for (const id of Object.keys(ENSEMBLES_STATUTS)) nombres[id] = zonesDe(id).reduce((s, z) => s + nombres[z], 0);
  return { annee: c.annee, decalee: c.decalee, total: c.nombre, nombres, lucratifsDotation: n('tpr_lucratif_ex_dg'), autresTarifs: n('tpr_non_lucratif_autres'), statut: 'calcule', source: X.tp_espic.etablissements.source };
}
