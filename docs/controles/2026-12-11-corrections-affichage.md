# Corrections de l'affichage — suite du contrôle du 11 décembre 2026

Branche `claude/corrections-affichage`, à partir de `main` 0.47.1. Suite des constats du rapport `2026-12-11-affichage.md`, après validation des quatre recommandations par l'auteur.

| Constat | Correction | Fichiers |
|---|---|---|
| 1 (diagramme à 390 px) | Plancher d'échelle du dessin : 700 px de largeur utile (700 / 900 d'échelle). Sous ce plancher, la vue (`viewBox`) n'en montre qu'une partie : le glisser existant la déplace, le pincement et les boutons de zoom agissent comme avant, le clic dans le vide reste un clic dans le vide (un glisser n'en est pas un). Mise en page à 1 000 unités de large sous le plancher, pour que les libellés agrandis gardent leur place. Indice « Faites glisser pour voir la suite du diagramme → » tant que la vue n'a pas bougé. L'export d'image garde l'emprise complète du dessin. | `src/interface/app.js` (`taille()`), `src/interface/diagramme.js` |
| 2, 3, 9 (tailles de texte) | Dessin : aucun texte sous 10 px à l'écran (facteur F appliqué aux tailles et aux interlignes quand l'échelle est inférieure à 0,95). HTML : 11 px au moins (quinze règles à 10 ou 10,5 px). Impression de la vue : dessin à 1 030 × 380 unités, zone de 159 mm de haut pour le bandeau, le diagramme et la légende ; textes de 7,9 pt (4,5 pt avant). | `assets/styles.css`, `src/interface/app.js`, `src/interface/diagramme.js` |
| 4, 5 (cibles) | Boutons « i » des tuiles : 24 px (zone cliquable de 44 px au toucher). Puces et boutons : 24 px au moins, 44 px sous `pointer: coarse`. Boutons « i » et en-têtes des colonnes du diagramme : zone cliquable de 44 px au toucher (la bande des titres grandit d'autant). | `assets/styles.css`, `src/interface/diagramme.js` |
| 6, 7 (clavier) | Échap dans « Partager » : le focus revient au bouton. Échap dans la démo : elle se quitte (après un cran du fil d'Ariane, comme avant) et le focus revient à « Démo ». | `src/interface/app.js`, `src/interface/parcours.js` (`quitterLecture`) |
| 8 (onglets de la documentation) | Onglets sur plusieurs lignes à 390 px (aucun caché) ; en-tête non collant sur téléphone. | `assets/documentation.css` |

Tests : `tests/lisibilite.test.mjs` (nouveau : polices du dessin et du HTML à cinq tailles, échelle minimale, glisser au doigt, recentrage, cibles, Échap, onglets de la documentation, impression) ; `tests/navigation-gestes.test.mjs` (le dessin est amené en haut de l'écran avant de toucher) et `tests/ecarts.test.mjs` (ancre dans la moitié haute de l'écran à 390 px, l'en-tête étant plus haut) mis à jour.

Limites connues : à 390 px, les destinations ne sont visibles qu'après un glissement (indice affiché) ; les blocs du diagramme restent des barres de 13 unités de large (constat 14, non traité) ; fil d'Ariane et liens en ligne de la documentation non modifiés (constats 15 et 16).
