# Lots de travail décidés le 8 décembre 2026

Feuille de route issue des propositions de l'auteur (8 décembre 2026), après instruction par la session principale. Chaque lot est mené par une sous-session supervisée, qui pousse sur sa branche ; la session principale relit, teste, vérifie à 4 tailles d'écran, gère la version et fusionne.

| Lot | Fichier | Branche | Modèle et effort | Ordre |
|---|---|---|---|---|
| 1. Exports | `lot-1-exports.md` | `claude/lot-exports` | Sonnet, medium | Premier |
| 2. Évolution | `lot-2-evolution.md` | `claude/lot-evolution` | Sonnet, high | Après la fusion du lot 1 |
| 3. Explorer | `lot-3-explorer.md` | `claude/lot-explorer` | Sonnet, high | Après la fusion du lot 2 |
| 4. Par spécialité | `lot-4-specialites.md` | `claude/lot-specialites` | Opus, high | En parallèle (note d'abord) |
| 5. Pathologies | `lot-5-pathologies.md` | `claude/lot-pathologies` | Opus, high | En parallèle (note d'abord) |
| D. Prise en main et usages | `lot-d-prise-en-main.md` | `claude/prise-en-main` | Opus, medium | En parallèle (note seulement) |
| 6. Bandeau enrichi (décidé le 11 décembre) | `lot-6-bandeau.md` | `claude/lot-bandeau` | Opus, high | Note d’abord ; interface après le lot 5 |

Les lots 1 à 3 touchent les mêmes fichiers d'interface (`src/interface/`) : ils sont enchaînés, pas parallèles.

Propositions écartées ou reportées, avec la raison : `docs/arbitrages.md`, section « Points reportés ».

## Cadre commun à toutes les sous-sessions

- Lire d'abord `docs/architecture.md`, `docs/arbitrages.md`, `docs/mise-a-jour.md` et la fin de `JOURNAL.md`.
- Données publiques uniquement ; aucune donnée SNDS ni information interne à un organisme. Open DAMIR est autorisé. Les agrégats publiés par l'Assurance Maladie (data.ameli.fr, cartographie des pathologies) sont publics.
- Chaque chiffre est sourcé dans `data/sources.json`, avec un statut (officiel, calculé, estimé). Écart affiché, jamais absorbé.
- Le site ne stocke rien dans le navigateur. Site statique, sans serveur, sans appel à un service tiers à l'exécution.
- Typographie française dans les textes lus par le lecteur. Aucun montant ni pourcentage écrit à la main dans le Lisez-moi, le guide, À propos et le texte fixe des pages.
- Tests : `node --test` entièrement vert ; ajouter des tests pour toute nouvelle fonction. Vérification visuelle à 1440, 1024, 768 et 390 px : ni erreur de console, ni défilement horizontal, ni libellé tronqué.
- Ne pas toucher à `data/site.json`, `CITATION.cff` ni `JOURNAL.md`. Proposer dans le compte rendu le texte de l'entrée du journal, avec sa rubrique « À valider par l'auteur ».
- Ni fonction professionnelle ni adresse électronique dans le dépôt (seule exception : l'alias de la page « Retours », assemblé dans `src/documentation/retours.js`). Commits terminés par les lignes d'attribution demandées par l'environnement ; pas de PR.
- Rendre compte à la session principale avec send_message : décisions à prendre par l'auteur sous forme de questions fermées (2 à 4 options, option recommandée en tête).
