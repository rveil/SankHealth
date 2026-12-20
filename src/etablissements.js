// Périmètre « Établissements » (version 0.78.0, lot 2) : la consommation de
// soins et de biens médicaux réduite aux établissements de santé, regroupements
// d'offreurs hospitaliers (hôpitaux publics : CHU et CHR, centres hospitaliers ;
// privé non lucratif aux tarifs publics, surtout ESPIC, dont CLCC ; cliniques et autres privés aux tarifs privés), jusqu'aux destinations. Mêmes montants
// que la vue CSBM : les financeurs, intermédiaires et destinations ne gardent que
// ce qui passe par ces offreurs (src/modele.js, option « offreurs » du graphe).

export const PERIMETRE = 'etablissements';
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
