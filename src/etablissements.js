// Établissements de santé (version 0.80.0). Le périmètre « Établissements » des versions 0.78.0 et
// 0.79.0 (la CSBM réduite aux trois blocs hospitaliers) est supprimé : doublon du zoom sur la famille
// d'offreurs « Établissements de santé » (src/familles-offreurs.js). Sa fenêtre « i » devient celle
// d'un indicateur clé du bandeau.

// Blocs hospitaliers (regroupements d'offreurs) : hôpitaux publics, privé non lucratif aux tarifs publics, cliniques.
export const FAMILLES = ['agg_es_pub', 'agg_espic', 'agg_es_priv'];

// Case « Établissements » du bandeau (version 0.80.0, indicateur clé) : nombre d'établissements et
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
