# Lot 1 — Exports

Objectif : rendre les données du site réutilisables et citables, sans serveur.

Existant : export CSV de la vue (`src/export-csv.js`), image PNG et SVG (`src/interface/export-image.js`), tableau des flux (`src/interface/tableau.js`), impression du Lisez-moi (test d'impression en deux pages).

À faire :
1. **Classeur Excel multi-onglets** de la vue courante : flux, nœuds, séries 2021 à la dernière année (montant, statut, source par nœud), sources (registre), écarts (`data/ecarts.json`), onglet « Lisez-moi » (périmètre, année, réglages, date, version, citation recommandée). Bibliothèque chargée depuis un CDN autorisé (cdnjs ou jsdelivr, version exacte figée), au clic seulement, pour ne pas alourdir le chargement.
2. **Export JSON complet** : jeu de données entier avec ses métadonnées (statut, source, date de contrôle) et un schéma documenté (`docs/`), réutilisable par d'autres outils.
3. **Impression** : feuille de style d'impression de la vue courante (diagramme, bandeau, légende, sources) et d'une fiche de nœud (montants, sources, écarts, mise en perspective). « Enregistrer en PDF » passe par l'impression du navigateur ; pas de bibliothèque PDF.
4. **Mode intégrable** : paramètre d'adresse (par exemple `?integre=1`) qui affiche le seul diagramme, avec un lien vers le site complet et la citation ; extrait `<iframe>` proposé dans le menu « Partager ».

5. **Cadrage des images PNG et SVG** (`src/interface/export-image.js`, défauts constatés le 8 décembre 2026 sur la 0.38.1) :
   - la ligne de sources du pied déborde à droite et se coupe (adresse tronquée) : la renvoyer à la ligne ou l'abréger, dans la largeur de l'image ;
   - la largeur de l'image est celle de la fenêtre, pas celle du contenu : en vue ONDAM à 1024 px, un tiers de l'image est vide à droite ; recadrer sur l'emprise réelle du dessin (boîte englobante), avec une marge régulière ;
   - aucune marge en haut ni à gauche (titres de colonnes collés au bord) et aucun titre : ajouter une marge et un titre (vue, périmètre, année).
   Vérifier les deux formats sur les trois vues (CSBM, ONDAM, DCSi), en mode comparaison et filtré, à 1440 et 1024 px ; ajouter un test qui contrôle que le pied et le dessin tiennent dans l'image.

Tests : contenu des onglets (totaux égaux au graphe), JSON valide et complet, mode intégrable sans en-tête, impression sans débordement, images cadrées.
