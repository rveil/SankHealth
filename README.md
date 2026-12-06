# SankHealth

Diagramme de Sankey interactif des flux financiers de la santé en France : qui finance la dépense, quels offreurs de soins la reçoivent, et ce qu'ils en font. CSBM, ONDAM et DCSi, 2021 à 2023.

Site : <https://rveil.github.io/SankHealth/> — prototype, chiffres en cours de fiabilisation.

## Lancer en local

```bash
node outils/serveur.mjs
```

Puis ouvrir <http://localhost:8000/SankHealth/>. Aucune installation : le site est statique, sans étape de compilation ni ressource externe.

## Tester

```bash
node --test
```

Le test de fumée dans un navigateur s'exécute si Playwright est installé sur la machine ; sinon il est sauté.

## Organisation

- `index.html`, `src/`, `assets/`, `vendor/` : le site (modules JavaScript natifs, Preact et htm embarqués) ;
- `data/` : toutes les données et tous les textes, chaque chiffre avec son statut et sa source ;
- `tests/` : non-régression, conservation des flux, totaux, validité des données, autonomie du site, fumée ;
- `docs/` : inventaire, feuille de route, [architecture](docs/architecture.md) (schéma des données, ajout d'une donnée ou d'une source, choix techniques).

## Auteur

Raphaël Veil, médecin de santé publique — travail personnel, qui n'engage aucune institution.
