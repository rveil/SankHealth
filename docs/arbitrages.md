# Arbitrages de l'auteur

Session d'arbitrage du 8 décembre 2026, sur la branche `claude/arbitrages`. Elle tranche les points « à valider par l'auteur » restés ouverts dans `JOURNAL.md` (toutes versions), `data/*.json`, `docs/` et les notes de recherche des branches `claude/recherche-financeurs` (§ 7) et `claude/recherche-exercice-coordonne`. La session principale reportera ces arbitrages au journal à la fusion.

Points écartés de l'inventaire parce qu'ils sont déjà tranchés : ceux qu'une entrée ultérieure du journal règle, et les décisions prises avec la session principale (0.23.0, 0.24.0, financeurs, exercice coordonné, mentions restrictives de reproduction des CHU et des SFCR). Les points de `docs/cible-industrielle.md` (§ 9) ne sont pas repris : ils relèvent de la DREES, d'experts du SNDS, d'un juriste ou d'un décideur, pas de l'auteur du site.

Inventaire : 16 points en quatre séries (données et méthodes ; sources et libellés ; interface ; documentation).

## Décisions

| Date | Point | Version d'origine | Décision | À changer, et où |
|---|---|---|---|---|
| 8 déc. 2026 | Clé des régimes « PUMa » : lecture du champ (régime général par soustraction, transferts aux fonds, gestion et assurés rattachés compris ; base retrouvant la branche maladie à 0,03 Md€ près) ; clé plus large que la CSBM ; disparition de l'Assemblée nationale et du Sénat | 0.26.0, 0.27.0 ; notes de `organismes.json` | Validé tel quel | Fait ici : phrase « la lecture du champ de la protection universelle maladie reste à valider par l'auteur » retirée du point « Lecture par organisme » des limites (`data/textes.json`). À faire : retirer le préfixe « À valider par l'auteur : » des deux notes produites par `outils/importer-organismes.mjs` (l. 752 et 1100), puis régénérer `data/organismes.json`. |
| 8 déc. 2026 | Soins AT-MP du régime général : répartition par bloc (établissements : hôpitaux publics, ESPIC, cliniques ; ville : autres offreurs) au prorata du financement « Sécurité sociale » ; baisse de 2025 tirée de la seule édition d'octobre 2026 | 0.27.0 | Validé ; 2025 à signaler | À faire : la fiche du bloc AT-MP (méthode ou note du montant 2025) signale que 2025 repose sur la seule CCSS d'octobre 2026, à revoir avec l'édition suivante. |
| 8 déc. 2026 | AME : crédits exécutés comptés en f120, part avancée par la Cnam en f110 (hypothèse déduite des montants) ; clé uniforme sur tous les offreurs | 0.26.0, 0.27.0 ; § 7, point 3, de la note financeurs | Hypothèse validée ; clé uniforme gardée | À faire : la fiche AME dit explicitement que la part est appliquée uniformément à tous les offreurs, faute de ventilation publiée par poste, alors que l'AME est surtout hospitalière. |
| 8 déc. 2026 | « Hôpitaux militaires, invalides de guerre et autres » : environ 0,2 Md€ du pic de 2021 non documenté | 0.27.0 | À signaler dans la fiche | À faire : la fiche du bloc `etat_autres` indique que, pour 2021, environ 0,2 Md€ n'est pas documenté, en plus des masques payés par les collectivités (252 M€). Montants inchangés. |

## À faire (session principale)

1. `outils/importer-organismes.mjs` : retirer « À valider par l'auteur : » des notes du reste du régime général (l. 752) et de la base de répartition (l. 1100) ; régénérer `data/organismes.json` (`--ecrire`).
2. Fiche AT-MP : mention de 2025 tirée d'une seule édition.
3. Fiche AME : mention de la clé uniforme.
4. Fiche `etat_autres` : mention des 0,2 Md€ non documentés en 2021.
