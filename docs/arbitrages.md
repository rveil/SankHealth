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
| 8 déc. 2026 | Structures d'exercice coordonné : affichage à l'implémentation (cinq membres estimés, ou trois membres officiels) | note `exercice-coordonne.md`, § 7.7 et 8.4 | Cinq membres au statut « estimé », avec fourchettes ; totaux officiels (`p21400` ; MSP et CPTS) au niveau de la catégorie ; montants versés (ACI MSP, CPTS, rémunération spécifique des centres) en repères hors champ dans les fiches | À faire, une fois la recherche terminée (Open DAMIR 2021-2023 et 2025) : implémentation selon le § 8.3, révisé au § 9.4. |
| 8 déc. 2026 | Réutilisation des produits de l'ATIH (origine mentionnée, sans modification, sans usage commercial) | 0.14.0 | Même règle que pour les CHU et les SFCR : montants repris avec extrait et citation, clause recopiée (`sources/atih/LISEZMOI.md`), articulation avec le CRPA soumise au juriste avec les autres | Rien à changer dans les données ; joindre l'ATIH à la question posée au juriste. |
| 8 déc. 2026 | Libellés des financeurs : « Régime général et assurés rattachés » (« Régime général »), « Institutions de prévoyance » (« Inst. de prévoyance »), « Entreprises d'assurance » (« Assurances »), « Hôpitaux militaires, invalides de guerre et autres » (« Hôp. militaires et autres ») | 0.26.0, 0.27.0 | Validés tels quels | Rien. |
| 8 déc. 2026 | Signe du bouton des fenêtres de colonne | 0.24.0 | « i » pour les colonnes à arborescence (financeurs, offreurs de soins ou postes de dépenses, destinations) ; « ? » pour les colonnes optionnelles grisées (modes de rémunération, intermédiaires) | À faire : changer le signe du bouton des deux colonnes optionnelles (code de l'en-tête, tests d'accessibilité et captures `18-fenetre-modes`) ; vérifier qu'il ne se confond pas avec le bouton « ? » de l'aide des gestes (nom accessible distinct, par exemple « Comment afficher les modes de rémunération »). |
| 8 déc. 2026 | Intermédiaires masqués partout hors des zooms qui les proposent, vue d'ensemble comprise (espace de leur colonne réservé sous l'en-tête) | 0.22.0 | Validé tel quel | Rien. |
| 8 déc. 2026 | Montants sous 1 Md€ en M€ à deux chiffres significatifs (écarts et montants par organisme au million près, export CSV en Md€) | 0.23.0 | Validé tel quel | Rien. |
| 8 déc. 2026 | Recherche : « mutuelles » et « MSA » ouvrent le bloc du diagramme avant la fiche de l'organisme ; « AME » ouvre le bloc AME | 0.26.0 | Validé tel quel | Rien. |
| 8 déc. 2026 | Points mineurs : lien de la MSA vers la CCMSA et des régimes spéciaux vers chaque régime ; détail des types d'offreurs non listé dans la fenêtre des intermédiaires ; diagramme redessiné plus étroit à l'ouverture du panneau | 0.21.0, 0.24.0, 0.26.0 | Validés tels quels | Rien. |

## À faire (session principale)

1. `outils/importer-organismes.mjs` : retirer « À valider par l'auteur : » des notes du reste du régime général (l. 752) et de la base de répartition (l. 1100) ; régénérer `data/organismes.json` (`--ecrire`).
2. Fiche AT-MP : mention de 2025 tirée d'une seule édition.
3. Fiche AME : mention de la clé uniforme.
4. Fiche `etat_autres` : mention des 0,2 Md€ non documentés en 2021.
5. Structures d'exercice coordonné : cinq membres estimés, à implémenter quand la recherche sera close.
6. Bouton « ? » pour les colonnes des modes de rémunération et des intermédiaires (« i » ailleurs).
