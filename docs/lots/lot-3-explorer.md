# Lot 3 — Navigation, Explorer, démo et parcours

Objectif : trouver plus vite un montant ou une réponse, sans serveur ni modèle de langage ; rendre la navigation prévisible ; guider un public interne. Version 0.44.0.

Existant avant le lot : « Explorer » (`src/interface/explorer.js`, `data/recherche.json`, `src/index-entites.js`), démo (`data/parcours.json`).

Écarté : recherche en langage naturel par un modèle (site statique, pas de clé ni de service tiers) ; historique et favoris stockés dans le navigateur (règle du projet). Un favori est une adresse « Partager ».

## 1. Navigation (décision de l'auteur du 11 décembre 2026)

Une seule règle : **le fil d'Ariane est une pile**, et chaque zoom et chaque sélection y ajoutent un cran (`src/pile-navigation.js`, en mémoire : rien n'est stocké dans le navigateur). Un cran est la partie « navigation » de l'état (bloc zoomé ou sélectionné, décomposition, colonnes optionnelles, bloc sélectionné dans le zoom) ; l'année, le périmètre, les filtres et la comparaison n'en font pas partie.

| Geste | Effet |
|---|---|
| Croix de la fiche | Toujours la vue d'ensemble (sélection retirée, zoom annulé). Pour la fiche d'un filtre (aucun bloc choisi), elle retire le filtre. |
| « ← Retour » (dans la fiche) | Cran précédent de la pile, zoom et fiche compris. Visible seulement s'il y en a un ; nom accessible « Retour à la vue précédente (…) » ; le focus passe au titre de la fiche. |
| Clic sur un autre nœud | Bascule de la sélection, sans cran de plus. |
| Clic dans le vide du cadre | Remonte d'un cran : bloc sélectionné dans un zoom → désélectionné (fiche du bloc zoomé) ; fiche du bloc zoomé → dézoom d'un niveau avec la fiche du niveau au-dessus, ou vue d'ensemble au sommet ; bloc sélectionné hors zoom → la fiche se ferme (`etatClicVide`, `src/navigation.js`). |
| Échap | Même règle que le clic dans le vide, après la fenêtre ouverte et le menu « Partager ». |
| Précédent du navigateur | Chaque cran est une entrée d'historique ; la pile suit l'historique. |

Ne comptent pas comme un clic dans le vide : un glisser (déplacement de la vue, pincement), le second clic d'un double-clic, le clic qui referme le menu « Partager », un clic sur un bouton, un « i », un en-tête, le panneau, un flux. **Un libellé de bloc se clique désormais comme son bloc** (sinon il aurait compté comme le vide). La pile est vidée au changement de périmètre, dans une lecture guidée et en mode intégrable.

Tests : `tests/pile-navigation.test.mjs` (règles et parcours complets), `tests/navigation-gestes.test.mjs` (chaque geste dans le navigateur, au doigt compris), `tests/zoom.test.mjs`.

## 2. Explorer

1. **Filtre par montant** (`src/filtre-montant.js`) : champ « Flux d'au moins (Md€) » (« 10 », « 2,5 », « 500 M€ »). La liste donne les flux du graphe de l'année et du périmètre affichés dont le montant atteint le seuil (≥), du plus gros au plus petit, avec leur part du périmètre ; chaque extrémité est un bouton qui sélectionne son bloc (ses flux, celui-ci compris, sont mis en avant). Montants lus dans le graphe, jamais recalculés. Quarante flux au plus sont listés.
2. **Catalogue de questions enrichi** : quinze questions (`data/parcours.json`), chacune avec ses `formulations`, une `reponse` directe à gabarits et un contrôle `verifie` (bloc et variable dont le test compare le montant au graphe de la vue). Une phrase tapée dans la recherche retrouve la question (`src/questions.js` : mots-outils, casse, accents et ponctuation ignorés ; début de mot suffisant) ; le résultat donne la réponse et ouvre la vue. Entrée dans le champ ouvre la première entité, à défaut la première question.
3. **Questions selon le nœud** (`src/questions-noeud.js`) : la fiche propose deux à quatre questions générées d'après la nature du bloc et ses voisins (« D'où vient l'argent des cliniques privées ? », « Que deviennent les recettes des laboratoires de biologie ? », « Par quels modes de rémunération passent les recettes… ? », « Comment ont évolué les montants… ? », « Qui reçoit le plus de l'argent… ? »). Les accords viennent de `noms_questions` (`data/recherche.json`) ; un bloc sans entrée est cité entre guillemets. En dernier recours (bloc d'un seul voisin, année de départ de la série), un renvoi vers « Sources et méthodes ».

Tests : `tests/explorer.test.mjs` (seuil exact, flux du graphe, vue valide et montant égal au graphe pour chaque question, chaque année et chaque périmètre, formulations, 2 à 4 questions pour chaque bloc affiché, gestes et axe-core).
