# Lot 1 — Exports

Objectif : rendre les données du site réutilisables et citables, sans serveur.

Existant : export CSV de la vue (`src/export-csv.js`), image PNG et SVG (`src/interface/export-image.js`), tableau des flux (`src/interface/tableau.js`), impression du Lisez-moi (test d'impression en deux pages).

À faire :
1. **Classeur Excel multi-onglets** de la vue courante : flux, nœuds, séries 2021 à la dernière année (montant, statut, source par nœud), sources (registre), écarts (`data/ecarts.json`), onglet « Lisez-moi » (périmètre, année, réglages, date, version, citation recommandée). Bibliothèque chargée depuis un CDN autorisé (cdnjs ou jsdelivr, version exacte figée), au clic seulement, pour ne pas alourdir le chargement.
2. **Export JSON complet** : jeu de données entier avec ses métadonnées (statut, source, date de contrôle) et un schéma documenté (`docs/`), réutilisable par d'autres outils.
3. **Impression** : feuille de style d'impression de la vue courante (diagramme, bandeau, légende, sources) et d'une fiche de nœud (montants, sources, écarts, mise en perspective). « Enregistrer en PDF » passe par l'impression du navigateur ; pas de bibliothèque PDF.
4. **Mode intégrable** : paramètre d'adresse (par exemple `?integre=1`) qui affiche le seul diagramme, avec un lien vers le site complet et la citation ; extrait `<iframe>` proposé dans le menu « Partager ».

Tests : contenu des onglets (totaux égaux au graphe), JSON valide et complet, mode intégrable sans en-tête, impression sans débordement.
