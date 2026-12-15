# Bibliothèques embarquées

Copiées telles quelles depuis leurs paquets npm, sans modification. Le site n'en télécharge aucune depuis un domaine tiers.

| Fichier | Paquet | Licence | SHA-256 |
|---|---|---|---|
| `preact/preact.module.js` | `preact@10.29.8`, `dist/preact.module.js` | MIT (`preact/LICENSE`) | `c30e721ebfdc6e2ad4c18c14d2dfb82667829c8aec27de1207774e3fc16858a8` |
| `preact/hooks.module.js` | `preact@10.29.8`, `hooks/dist/hooks.module.js` | MIT (`preact/LICENSE`) | `a6ee626f2d01570592dd569a792e3f050154aa02890eead8c223fa3ed5aa3d5a` |
| `htm/htm.module.js` | `htm@3.1.1`, `dist/htm.module.js` | Apache 2.0 (`htm/LICENSE`) | `ab33dd3f38059b9be4d5f5350128eefb2356639c4e0bbe9d9e8b3ba75847e9e4` |
| `xlsx/xlsx.full.min.js` | `xlsx@0.18.5` (SheetJS, édition communautaire), `dist/xlsx.full.min.js` | Apache 2.0 (`xlsx/LICENSE`) | `c9506197caf809a075b6dee1da0d36fb19da7158ffe8a88e7b0c96c5d8623c99` |

`hooks.module.js` importe le module nu `preact` : la correspondance vers `vendor/preact/preact.module.js` est déclarée par la carte d'import (`<script type="importmap">`) de `index.html`.

`xlsx/xlsx.full.min.js` (version 0.18.5, paquet npm `xlsx`, publié par SheetJS) n'est pas chargé au démarrage : le script est ajouté à la page au clic sur « Classeur Excel de la vue » (menu « Télécharger ») (`src/interface/export-classeur.js`), depuis ce dossier. La version 0.18.5 a une faille connue à la lecture de fichiers (CVE-2023-30533, pollution de prototype à l'ouverture d'un fichier piégé) ; elle est sans effet ici, le site n'utilise la bibliothèque que pour écrire un classeur et n'en lit aucun. Le fichier contient des adresses d'espaces de noms XML (formats Office), jamais chargées.

Pour mettre à jour une bibliothèque : récupérer le paquet (`npm pack preact@x.y.z`), copier les mêmes fichiers, mettre à jour ce tableau, puis lancer les tests (`node --test`), dont le test de fumée.
