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

## Lot 1

`lot-1/avant/` (version 0.1.0, `main` avant le lot 1) et `lot-1/apres/` (branche du lot 1), produits par `node outils/captures.mjs` : vue CSBM par défaut (2023 avant, 2025 après), vue ONDAM, vue DCSi 2021, panneau « Limites ».
