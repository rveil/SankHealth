# Fichiers de référence

Ces deux scripts sont extraits, sans modification, du fichier `index.html` empaqueté du commit `3cdb023` (prototype d'origine) :

- `modele-origine.js` : modèle de données d'origine (`window.HF_DATA`) ;
- `mise-en-page-origine.js` : mise en page d'origine (`window.HF_LAYOUT`).

Ils servent uniquement au test de non-régression (`tests/non-regression.test.mjs`), qui vérifie que le modèle et la mise en page de `src/` produisent le même graphe que l'original. Ils ne sont pas chargés par le site.

Le dossier `donnees/` est une copie figée, au lot 0, des fichiers de `data/` lus par le modèle (`agregats`, `consommation`, `emploi`, `nomenclature`), dont les valeurs sont celles du prototype. Le test de non-régression alimente le modèle avec cette copie : il contrôle la logique de calcul, et reste valable quand les lots 1 et 2 corrigent les valeurs de `data/`. Si une évolution du schéma de données l'exige, migrer cette copie sans changer ses valeurs.

Au lot 1, la copie a été migrée au nouveau schéma (montants par année et par financeur, sous-objectifs ONDAM par année) par `migrer-lot1.mjs`, qui écrit les montants que le modèle d'origine calculait : le modèle du lot 1 reproduit ainsi l'original sur cette copie, pour les vues CSBM et ONDAM.

Pour les régénérer depuis l'historique git :

```bash
node outils/extraire-origine.mjs
```

Le test vérifie aussi, quand le commit `3cdb023` est présent dans l'historique local, que ces fichiers sont identiques à ceux du fichier empaqueté.

Empreintes SHA-256 :

```
57a83f066407c16509f5d359d1e0e9d9395fc86014d38129537cda4d66ac0eb2  modele-origine.js
8463cb58bc3cd9f63582db07700f8e909995b95d57af103e7e566e404f0f3ab5  mise-en-page-origine.js
```

## Partage des prélèvements obligatoires

`prelevements-0.50.json` fige, sur la version 0.50.1, la destination unique « Prélèvements obligatoires » avant son partage en trois destinations (cotisations patronales, cotisations des libéraux, impôts et taxes) : part de chaque profil d'emploi, montant du regroupement et flux de chaque offreur ou intermédiaire, par année (CSBM, Md€). `tests/prelevements.test.mjs` vérifie que le partage ne change aucun de ces totaux.
