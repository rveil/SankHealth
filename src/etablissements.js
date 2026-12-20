// Périmètre « Établissements » (version 0.78.0, lot 2) : la consommation de
// soins et de biens médicaux réduite aux établissements de santé, regroupements
// d'offreurs hospitaliers (hôpitaux publics : CHU et CHR, centres hospitaliers ;
// privé non lucratif aux tarifs publics, surtout ESPIC, dont CLCC ; cliniques et autres privés aux tarifs privés), jusqu'aux destinations. Mêmes montants
// que la vue CSBM : les financeurs, intermédiaires et destinations ne gardent que
// ce qui passe par ces offreurs (src/modele.js, option « offreurs » du graphe).

export const PERIMETRE = 'etablissements';
export const FAMILLES = ['agg_es_pub', 'agg_espic', 'agg_es_priv'];
