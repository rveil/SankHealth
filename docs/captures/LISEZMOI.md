# Captures avant/après — lot 0

Écran de 1440 × 900 px, navigateur Chromium.

- `avant/` : prototype d'origine (`index.html` empaqueté, commit `3cdb023`), React et Babel servis depuis une copie locale de leurs paquets npm à la place d'unpkg.com.
- `apres/` : version du lot 0, produite par `node outils/captures.mjs docs/captures/apres`.

| Capture | Ce qu'elle montre |
|---|---|
| `csbm` | Vue par défaut (CSBM 2023, agrégée) : hachures sur les nœuds estimés, nœuds d'écart de répartition, aide sous le diagramme. |
| `ondam`, `ondam-fiche` | Vue ONDAM ; fiche avec le montant et la part de l'ONDAM, statut réel. |
| `dcsi-2021` | Bandeau DCSi suivant l'année ; filtre destination désactivé hors CSBM. |
| `csbm-detaille`, `editorial-detaille` | Vue entièrement détaillée, styles clair et sombre. |
| `fiche-dentistes`, `fiche-non-reparti` | Écart de répartition signalé dans la fiche (après seulement). |
| `fiche-audio` | Texte de la fiche audioprothésistes, provisoire (après seulement). |
| `limites` | Panneau « Limites » (après seulement). |

# Captures avant/après — lot 4 (usage en direct)

Dossier `lot-4/`, produit par `node outils/captures.mjs docs/captures/lot-4/<avant|apres> 1 jpeg [racine]` : `avant/` sert une copie de travail de `main` avant le lot 4, `apres/` la version du lot. Ordinateur 1440 × 900 ; téléphone (iPhone 13, 390 × 844, portrait et paysage) ; tablette (768 × 1024 et 1024 × 768).

| Capture | Ce qu'elle montre |
|---|---|
| `telephone`, `telephone-paysage` | Page entière : avant, en-tête écrasé et diagramme de 900 px qui déborde ; après, en-tête et indicateurs réorganisés, réglages repliés, diagramme réduit à la largeur de l'écran. |
| `telephone-reglages` | Réglages dépliés (après seulement). |
| `telephone-toucher`, `telephone-fiche` | Premier toucher sur « Établissements publics » : avant, la fiche s'ouvre aussitôt, dans une fenêtre réduite ; après, le premier toucher met le nœud en évidence, le second ouvre la fiche en plein écran. |
| `tablette`, `tablette-paysage` | Page entière sur tablette. |
| `csbm`, `csbm-detaille`, `editorial-detaille`, `ondam-fiche`, `limites` | Ordinateur : barre d'outils (tableau des flux, exports, zoom, présentation), légende de la vue, contrastes ajustés, limite « Usage » mise à jour. |
| `tableau-flux`, `presentation`, `clavier-focus` | Tableau des flux, mode présentation, focus clavier sur un nœud (après seulement). |

## Lot 1

`lot-1/avant/` (version 0.1.0, `main` avant les lots 1, 2 et 4) et `lot-1/apres/` (branche du lot 1 réalignée sur les lots 2 et 4, version 0.4.0), produits par `node outils/captures.mjs` : vue CSBM par défaut (2023 avant, 2025 provisoire après), vue ONDAM, vue DCSi 2021, panneau « Limites » ; après seulement : fiche ONDAM, tableau des flux, téléphone.
