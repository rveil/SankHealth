# DREES : Statistique annuelle des établissements de santé (SAE), personnels en ETP

Extrait pour l'onglet « Effectifs » des fiches des hôpitaux publics, des établissements privés à but non lucratif (dont ESPIC) et des cliniques privées (version 0.75.0). Seules des statistiques publiques ont été lues.

- jeu source : « Bases statistiques SAE », data.drees.solidarites-sante.gouv.fr (identifiant `708_bases-statistiques-sae`, modifié le 18 décembre 2026), licence Ouverte v2.0 (Etalab) ; https://data.drees.solidarites-sante.gouv.fr/explore/dataset/708_bases-statistiques-sae/information/ ;
- fichiers téléchargés le 19 décembre 2026 (pièces jointes du jeu) :

| Année | Pièce jointe | SHA-256 |
|---|---|---|
| 2021 | `SAE 2021 Bases statistiques - formats SAS-CSV.7z` | `85908591e9ef3e7c031fa633bb0b99b0f2c6826d13e893e76b3a64eb06393cde` |
| 2022 | `SAE 2022 Bases statistiques - formats SAS-CSV.7z` | `bd3b19bd3d94f17637fd75885713c6ab23dbfc3a3884acd2fa143fd5ea678582` |
| 2023 | `SAE 2023 Bases statistiques - formats SAS-CSV.7z` | `56f2f2891c4cf3015f255c39f5924f0dc0e13ee83727773ab05491228af67998` |
| 2024 | `SAE 2024 Bases statistiques - formats SAS-CSV.7z` | `933409cd72d16b3b940dd6dbd1cbf41e2fe3e7698bab6b9deb8b5c398c71df6e` |
| 2025 | `SAE 2025 Bases statistiques - formats SAS-CSV.7z` | `b86f407093e35a23baaee786ba1ad1278b523ec7c549a88169b794a75f89128f` |

- tables lues : ID (statut juridique regroupé `stjr` : 1 public, 2 privé à but lucratif, 3 privé à but non lucratif), Q20 (personnel médical salarié, ligne M9999, ETP moyens annuels rémunérés `ETPSAL` ; praticiens libéraux, effectif au 31 décembre `EFFLIB`), Q21 (internes, discipline 9999, `ETP_INT`), Q23 (sages-femmes et personnel non médical, `ETPPNM`, par code métier) ; nomenclatures du « Dictionnaire des variables par bordereaux » SAE 2024 (jeu `707_bases-administratives-sae`) ;
- le CSV de la table Q23 de 2022 est tronqué dans l'archive (dernière ligne incomplète, environ la moitié des établissements) : pour 2022, les quatre tables sont lues au format SAS de la même archive ;
- extraction : `outils/extraire-sae.py` (SHA-256 `0c20ae86c1c88ddbabe5b5224a9ce2be6e621f29e97a03c5671f73ddc9fbbffe`), regroupements décrits en tête du script ; depuis la version 0.76.1, un bloc par nœud du site : établissements publics, CHU et CHR (catégorie regroupée PUB1), autres établissements publics, huit CHU isolés par leur FINESS juridique (vérifié par les raisons sociales de la table ID), autres CHU et CHR, privé à but non lucratif, CLCC (PNL6) et hors CLCC, privé à but lucratif ; un contrôle vérifie que les parties égalent le tout ; la somme des catégories est contrôlée contre le total de la SAE (N9999 + M9999 + internes), à un ETP près ;
- extrait : `sae-personnel-etp-blocs-2021-2025.csv` (année, bloc, catégorie, valeur ; SHA-256 `1cf4a75f3c33d885a75e6bfd546390ede46301632cb702279c5652bb8d59295c`), lu par `outils/importer-professions.mjs`.

Champ : établissements de santé répondant à la SAE (entités géographiques), France entière, y compris le service de santé des armées ; ETP moyens annuels rémunérés des salariés. Les praticiens libéraux des cliniques ne sont pas salariés : leur effectif au 31 décembre est donné à part.

## Nombre d'établissements par département et catégorie (version 0.78.0)

Fenêtre « i » du périmètre « Établissements » : table ID des mêmes archives (2021 à 2025), une ligne par établissement (entité géographique). Catégories alignées sur les blocs du diagramme (décision de l'auteur après l'étude `docs/etude-statut-juridique.md`) : secteur de financement des comptes de la santé, lu dans le mode de fixation des tarifs `mft` (0 public, 1 dotation globale ou ex-DG, 3 tarif d'autorité, 4 ex-OQN, 5 autres, 9 indéterminé) et le statut juridique regroupé `stjr` (1 public, 2 privé lucratif, 3 privé non lucratif) :

| Catégorie | Règle | Feuilles |
|---|---|---|
| Publics | `stjr` 1 | CHU et CHR (`catr` PUB1), autres publics |
| Privé non lucratif aux tarifs publics | `stjr` 3 et `mft` 1 | CLCC (`catr` PNL6), autres |
| Cliniques et autres privés aux tarifs privés | `stjr` 3 et `mft` ≠ 1 (ex-OQN, tarif d'autorité, autres, indéterminé) ; `stjr` 2, quel que soit `mft` | non lucratifs aux tarifs privés, lucratifs |

Règle proposée pour les cas limites (à confirmer avec le calcul des effectifs par `mft`) : les non lucratifs à tarif d'autorité ou « autres » (36 en 2024) vont avec le secteur privé, comme dans le § 2.2 de l'étude ; les lucratifs sous dotation (8 à 20 selon l'année) restent avec les lucratifs, les comptes de la santé rangeant tout le lucratif dans le secteur privé. En 2024 : 607 non lucratifs ex-DG (dont 26 CLCC), 654 non lucratifs aux tarifs privés, 1 294 lucratifs. Chaque feuille garde son statut juridique (filtre secondaire de la fenêtre). Département : variable `dep` ; les codes 9A à 9F des départements d'outre-mer deviennent 971 à 976 (Saint-Pierre-et-Miquelon, 9E, sous 975, compté en France entière seulement).

- extraction : `outils/extraire-sae-etablissements.py` (SHA-256 `395f100999325f387550c07ff47d10baf33cd9a47cd7045a3e82102425457531`) ;
- extrait : `sae-etablissements-departements-2021-2025.csv` (année, département, catégorie, nombre d'établissements ; SHA-256 `b2e4fbb289f0903fb5a2e731311bbe825542510c75f99389ca07376fae6f6b51`), lu par `outils/importer-carte.mjs`, qui produit la partie « etablissements » de `data/carte.json` (catégories agrégées, régions et France entière).

## Lits et places par département, catégorie et activité (version 0.78.0)

Tables MCO, SSR (SMR dans la base 2025), PSY et USLD des mêmes archives, rattachées à leur département et à leur catégorie par la table ID (mêmes règles que ci-dessus). Capacités au 31 décembre, une ligne par établissement géographique :

| Activité | Table | Lits | Places |
|---|---|---|---|
| Médecine, chirurgie, obstétrique | MCO | `LIT_MCO` (hospitalisation complète) | `PLA_MCO` (hospitalisation partielle) |
| Soins médicaux et de réadaptation | SSR, SMR en 2025 ; ligne `GDE = SSR_TOT` (total de l'établissement) | `LIT` | `PLA` |
| Psychiatrie | PSY ; ligne `DIS = TOT` (toutes disciplines) | `CAP_HTP` (hospitalisation à temps plein) | `CAP_HDJ` + `CAP_HDN` (hospitalisation de jour et de nuit) |
| Soins de longue durée | USLD | `LIT` | — |

Ruptures et choix : la table SSR prend le nom SMR dans la base 2025 (réforme des autorisations), avec les mêmes variables et la même ligne totale ; les totaux nationaux ne montrent pas de saut (101 271 lits en 2024, 101 116 en 2025). L'hospitalisation à domicile n'est pas reprise : sa table (HAD, variable `PLATOT`) n'est publiée dans les bases statistiques qu'à partir de 2023. Les autres capacités de psychiatrie à temps plein (placement familial, appartements thérapeutiques, centres de crise : `CAP_PFT`, `CAP_AAT`, `CAP_ACP`, `CAP_CCU`) ne sont pas reprises.

- extraction : `outils/extraire-sae-lits.py` (SHA-256 `5caee4298e478a41acab1ba07f4c346b747a11d7c194eb400a37deb40950e749`) ; un contrôle arrête l'extraction si un établissement figure deux fois dans une table ou manque à la table ID ;
- extrait : `sae-lits-places-departements-2021-2025.csv` (année, département, catégorie, activité, capacité, valeur ; SHA-256 `74e18e9f2067bd89edcb7866a55d09557881d3baf219f2f7602b330f632e23e8`), lu par `outils/importer-carte.mjs` (partie « etablissements › capacites » de `data/carte.json`).

