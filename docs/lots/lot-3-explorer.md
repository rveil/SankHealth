# Lot 3 — Explorer et recherche

Objectif : trouver plus vite un montant ou une réponse, sans serveur ni modèle de langage.

Existant : « Explorer » (`src/interface/explorer.js`, `data/recherche.json`, `src/index-entites.js`), démo (`data/parcours.json`).

Écarté : recherche en langage naturel par un modèle (site statique, pas de clé ni de service tiers) ; historique et favoris stockés dans le navigateur (règle du projet). Un favori est une adresse « Partager ».

À faire :
1. **Filtre par montant** : « flux de plus de X Md€ » pour l'année et le périmètre affichés, résultat en liste cliquable qui met la vue en évidence.
2. **Catalogue de questions enrichi** : synonymes et formulations courantes (« qui finance les hôpitaux publics ? », « combien coûtent les médicaments ? », « part des complémentaires dans la CSBM ? »), avec une réponse directe tirée des données et un lien vers la vue.
3. **Questions selon le nœud** : la fiche propose 2 à 4 questions pertinentes (« D'où vient l'argent des cliniques privées ? », « Que font les laboratoires de leurs recettes ? »), générées à partir du type de nœud et de ses voisins.

Tests : chaque question du catalogue renvoie une vue valide et un montant égal au graphe ; filtre par montant exact ; navigation au clavier.
