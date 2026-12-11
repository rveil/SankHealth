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

## 3. Démo et parcours guidés (décisions de l'auteur sur `docs/prise-en-main.md`)

- **Démo en six étapes** (douze auparavant) : vue d'ensemble ; qui paie, avec le zoom sur la Sécurité sociale ; qui est payé ; **l'ONDAM et ses écarts à la CSBM** (renvoi vers « Écarts et incohérences ») ; comparaison de deux années ; « Partager » et pages de vérification (Écarts, Sources et méthodes, Guide). Les explications d'interface (fiche, zoom, fil d'Ariane, filtres, couleurs, « Explorer ») ne sont plus dans la démo : elles sont dans le Guide (`guide.html`, rubrique « Démo, parcours et questions » et rubriques de chaque commande). L'étape « Explorer » à recherche saisie lettre à lettre disparaît de la démo ; le code (`saisie`, `puis`) reste disponible, sans usage.
- **Type « parcours »** (`data/parcours.json`) : plusieurs étapes, sans halo, proposé dans la rubrique « Parcours guidés » d'« Explorer » et retrouvé par la recherche. Quitter laisse la vue affichée. Une étape peut porter des `liens` vers des pages du site.
- **Deux parcours ciblés pour un public interne**, d'après les textes de `docs/prise-en-main.md` (§ 1.3.1 et 1.3.2), sans chiffre écrit : « Pilotage de l'ONDAM » (l'ONDAM réalisé, ce qui n'est pas dans la CSBM, les soins de ville, l'évolution) et « Les médecins libéraux en négociation » (dépense, financeurs, généralistes par mode de rémunération, une dépense et non un revenu). Le parcours sur l'exercice coordonné viendra plus tard ; une question d'« Explorer » le couvre en attendant.
- **Gabarits ajoutés** (`src/parcours.js`) : `so_ville`, `so_ville_part`, `ecart_ville`, `ondam_debut`, `evol_ondam_pct`, `med_secu`, `med_amc`, `med_menages` (et parts), `hop_pub_secu`, `hop_pub_amc`, `hop_pub_menages` (et parts), `exco`. Le sous-objectif des soins de ville est la somme de ses postes et de l'écart qui lui est rattaché (montant de l'accolade du diagramme) ; il n'est pas un bloc : la troisième étape de l'ONDAM sélectionne l'écart « soins de ville hors CSBM ». Pour que l'adresse conserve ce bloc, les identifiants des nœuds d'écart de l'ONDAM sont désormais reconnus (`src/etat.js`).
- **Captures régénérées** (`outils/captures-demo.mjs`, `docs/captures/demo/`, et les deux captures de la démo de `docs/captures/zoom/`) ; légendes : `docs/captures/LISEZMOI.md`.

Tests : `tests/parcours.test.mjs` (six étapes, parcours, liens, montants égaux au graphe), `tests/demo.test.mjs` (halo à chaque étape, fiche sous la carte, parcours dans « Explorer », axe-core, deux styles, téléphone).

## Points laissés à l'auteur

Voir le compte rendu de la sous-session : bouton « Retour » quand le cran précédent est la vue d'ensemble, au sommet d'un zoom (vue d'ensemble, ou bloc resté sélectionné), Échap, seuil « au moins » ou « plus de », étape « Explorer » de la démo.
