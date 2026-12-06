# Fichiers de référence

Ces deux scripts sont extraits, sans modification, du fichier `index.html` empaqueté du commit `3cdb023` (prototype d'origine) :

- `modele-origine.js` : modèle de données d'origine (`window.HF_DATA`) ;
- `mise-en-page-origine.js` : mise en page d'origine (`window.HF_LAYOUT`).

Ils servent uniquement au test de non-régression (`tests/non-regression.test.mjs`), qui vérifie que le modèle et la mise en page de `src/` produisent le même graphe que l'original. Ils ne sont pas chargés par le site.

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
