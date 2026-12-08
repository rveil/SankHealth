# Lot 4 — Montants par spécialité (note de faisabilité, puis implémentation)

Objectif : rapporter les montants aux effectifs par spécialité (généralistes, spécialistes par grande spécialité, autres professions), au-delà de l'agrégat actuel « par professionnel » (`src/perspective.js`, `data/perspective.json`).

Phase 1, note de faisabilité seulement (`docs/recherche/specialites.md`), sans toucher au code : sources d'effectifs (data.ameli.fr, démographie : effectifs et densités ; DREES, RPPS), concordance de champ entre montants (comptes de la santé, Open DAMIR par spécialité) et effectifs (libéraux, salariés, mixtes ; équivalents temps plein ou têtes), années disponibles, maille proposée, statut des ratios. Rendre compte et attendre le feu vert de la session principale.

Écarté : revenu net estimé (charges et cotisations sans source homogène, sujet sensible) ; dimension territoriale (autre outil).

Phase 2, après feu vert : implémentation dans la mise en perspective des fiches, avec tests.
