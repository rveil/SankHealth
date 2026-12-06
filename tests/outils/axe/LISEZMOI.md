# axe-core (outil de test)

Copie de `axe.min.js` du paquet npm `axe-core` 4.10.2 (licence MPL 2.0, voir `LICENSE`), utilisée par `tests/accessibilite.test.mjs` pour les contrôles d'accessibilité automatisés.

Ce fichier n'est jamais chargé par le site : le test l'injecte dans la page servie localement. Mise à jour : `npm pack axe-core@<version>`, puis copier `package/axe.min.js` et `package/LICENSE` ici.
