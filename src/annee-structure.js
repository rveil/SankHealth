// Année dont l'emploi de l'argent reprend la structure (data/emploi.json, « annees_structure », version 0.92) :
// la même, sauf la dernière tant que les comptes des entreprises et des hôpitaux ne sont pas publiés.
export const anneeStructure = (donnees, annee) => Number((donnees.emploi.annees_structure || {})[annee] || annee);
