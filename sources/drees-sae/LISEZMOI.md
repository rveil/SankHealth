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
- extraction : `outils/extraire-sae.py` (SHA-256 `d011a083499ccaae1995819ad1e2f03adc264249be6ff011c3a687e277cbf425`), regroupements décrits en tête du script ; depuis la version 0.76.1, un bloc par nœud du site : établissements publics, CHU et CHR (catégorie regroupée PUB1), autres établissements publics, huit CHU isolés par leur FINESS juridique (vérifié par les raisons sociales de la table ID), autres CHU et CHR, privé à but non lucratif, CLCC (PNL6) et hors CLCC, privé à but lucratif ; un contrôle vérifie que les parties égalent le tout ; la somme des catégories est contrôlée contre le total de la SAE (N9999 + M9999 + internes), à un ETP près ;
- extrait : `sae-personnel-etp-blocs-2021-2025.csv` (année, bloc, catégorie, valeur ; SHA-256 `1cf4a75f3c33d885a75e6bfd546390ede46301632cb702279c5652bb8d59295c`), lu par `outils/importer-professions.mjs`.

Champ : établissements de santé répondant à la SAE (entités géographiques), France entière, y compris le service de santé des armées ; ETP moyens annuels rémunérés des salariés. Les praticiens libéraux des cliniques ne sont pas salariés : leur effectif au 31 décembre est donné à part.

## `sae-usld-lits-unites-2021-2025.csv` (version 0.78.0)

Agrégats calculés le 20 décembre 2026 dans les bases statistiques de la SAE 2021 à 2025 (mêmes archives que ci-dessus, mêmes empreintes) : tables `USLD_{année}r.csv` (variable `LIT`, lits installés au 31 décembre) et `ID_{année}r.csv` (statut `STJR`), par année et statut (public, privé non lucratif, privé lucratif, total) ; indicateurs `LIT` (lits), `lignes` (entités répondant au bordereau USLD), `lignes_LIT_pos` (entités avec au moins un lit, retenu comme nombre d'unités, calculé) et leurs valeurs dans les DROM. Empreinte : `8175fbfe7e1da48c9caf764603de213fb35bcee72c5e2dab947d9b17227a1026`. Les lits calculés égalent les lits publiés de 2022 et 2024 (fiche 02 de l'édition 2026) ; en 2023 et 2025, la base actuelle diffère de quelques dizaines de lits des chiffres publiés, que le site retient. Une entité peut répondre pour plusieurs établissements géographiques : aucun décompte des USLD n'est publié.

## Nombre d'établissements par département et catégorie (version 0.78.0)

Fenêtre « i » du périmètre « Établissements » : table ID des mêmes archives (2021 à 2025), une ligne par établissement (entité géographique). Catégories alignées sur les blocs du diagramme (décision de l'auteur après l'étude `docs/etude-statut-juridique.md`) : secteur de financement des comptes de la santé, lu dans le mode de fixation des tarifs `mft` (0 public, 1 dotation globale ou ex-DG, 3 tarif d'autorité, 4 ex-OQN, 5 autres, 9 indéterminé) et le statut juridique regroupé `stjr` (1 public, 2 privé lucratif, 3 privé non lucratif) :

| Catégorie | Règle | Feuilles |
|---|---|---|
| Publics | `stjr` 1 | CHU et CHR (`catr` PUB1), autres publics |
| Privé non lucratif aux tarifs publics | `stjr` 3 et `mft` 1 | CLCC (`catr` PNL6), autres |
| Cliniques et autres privés aux tarifs privés | `stjr` 3 et `mft` ≠ 1 (ex-OQN, tarif d'autorité, autres, indéterminé) ; `stjr` 2, quel que soit `mft` | non lucratifs aux tarifs privés, lucratifs |

Règle proposée pour les cas limites (à confirmer avec le calcul des effectifs par `mft`) : les non lucratifs à tarif d'autorité ou « autres » (36 en 2024) vont avec le secteur privé, comme dans le § 2.2 de l'étude ; les lucratifs sous dotation (8 à 20 selon l'année) restent avec les lucratifs, les comptes de la santé rangeant tout le lucratif dans le secteur privé. En 2024 : 607 non lucratifs ex-DG (dont 26 CLCC), 654 non lucratifs aux tarifs privés, 1 294 lucratifs. Chaque feuille garde son statut juridique (filtre secondaire de la fenêtre). Département : variable `dep` ; les codes 9A à 9F des départements d'outre-mer deviennent 971 à 976 (Saint-Pierre-et-Miquelon, 9E, sous 975, compté en France entière seulement).

- extraction : `outils/extraire-sae-etablissements.py` (SHA-256 `b139978ea4c3d5db77910b1e33544076d70fb9d8d56e9a13163a678174774a5e`) ;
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

- extraction : `outils/extraire-sae-lits.py` (SHA-256 `4b0937ea926c985c6571ded89283d2ed22f96d2d7ded677b2156f45dce9ff6b7`) ; un contrôle arrête l'extraction si un établissement figure deux fois dans une table ou manque à la table ID ;
- extrait : `sae-lits-places-departements-2021-2025.csv` (année, département, catégorie, activité, capacité, valeur ; SHA-256 `74e18e9f2067bd89edcb7866a55d09557881d3baf219f2f7602b330f632e23e8`), lu par `outils/importer-carte.mjs` (partie « etablissements › capacites » de `data/carte.json`).


## `sae-personnel-etp-mft-2021-2025.csv` (version 0.78.0, option C de l'étude du statut juridique)

Mêmes archives et mêmes tables que l'extrait par bloc (ID, Q20, Q21, Q23 ; 2022 au format SAS), téléchargées de nouveau le 20 décembre 2026 (empreintes identiques à celles du tableau ci-dessus). Extraction : `python3 -I outils/extraire-sae.py --mft …` (SHA-256 du script `d011a083499ccaae1995819ad1e2f03adc264249be6ff011c3a687e277cbf425` ; l'extrait par bloc qu'il produit sans l'option est inchangé, octet pour octet). Les établissements privés sont classés par mode de fixation des tarifs (variable `mft` de la table ID : 1 dotation globale ou ex-DG, 3 tarif d'autorité, 4 ex-OQN, 5 autres, 9 indéterminé), comme le découpage des comptes de la santé (secteur hospitalier public : publics et non lucratifs ex-DG ; secteur privé : lucratifs et non lucratifs ex-OQN) :

| Bloc de l'extrait | Établissements retenus |
|---|---|
| `tp_non_lucratif` (privé non lucratif aux tarifs publics) | statut privé non lucratif (`stjr` 3) et `mft` 1 ; ventilé en `tp_clcc` (catégorie PNL6) et `tp_hors_clcc`, et en `tp_espic` (`espic` 6) et `tp_non_espic` |
| `tpr` (privé aux tarifs privés) | tous les établissements à but lucratif (`stjr` 2, quel que soit `mft`) ; non lucratifs ex-OQN (`mft` 4, ventilés ESPIC et non ESPIC) ; non lucratifs à tarif d'autorité, « autres » ou indéterminés (`mft` 3, 5, 9 ou vide) : `tpr_lucratif`, `tpr_non_lucratif_ex_oqn`, `tpr_non_lucratif_autres` ; repère : `tpr_lucratif_ex_dg` (lucratifs `mft` 1) |

Classement proposé, à valider par l'auteur : les non lucratifs à tarif d'autorité ou « autres » (36 entités en 2024, environ 3 300 ETP) et les lucratifs ex-DG (16 entités en 2024, environ 1 900 ETP) sont rangés avec le privé aux tarifs privés (ils ne relèvent pas de la dotation des non lucratifs ex-DG ; les comptes de la santé comptent tous les établissements lucratifs dans les cliniques). En 2021, les non lucratifs « autres » (`mft` 5) emploient environ 2 900 ETP, dont 2 200 dans des ESPIC, soit nettement plus que les années suivantes : l'hospitalisation à domicile y est vraisemblablement classée (étude, § 2.3) ; 2021 est à lire avec prudence. Contrôles : les parties égalent le tout, et la somme des catégories est contrôlée contre le total de la SAE, à un ETP près. Catégories supplémentaires : `administratifs` (N1000) et `techniques` (N5000), séparés pour les clés de répartition des salaires de la vue Professionnels.

- extrait : `sae-personnel-etp-mft-2021-2025.csv` (année, bloc, catégorie, valeur ; SHA-256 `79de4745bffd6151ec104bc45db6b49c24e0cf53e8dc900db750b4ce0e68a16c`), lu par `outils/importer-effectifs.mjs` et `outils/importer-professions.mjs`.

Règle de classement commune (version 0.78.0) : `outils/categorie_sae.py` (SHA-256 `7757e2622e7f9fa6fbafff14f52d3435f3c5cd29d2501e2d3d0ced562c8eb7d1`), fonction `categorie()` chargée par les trois extracteurs (`extraire-sae.py --mft`, `extraire-sae-etablissements.py`, `extraire-sae-lits.py`) ; vérifié le 20 décembre 2026 : les extraits par bloc, par mode de fixation des tarifs et par département sont identiques, octet pour octet, après la mise en commun (l'extrait des lits n'a pas été régénéré, ses tables n'ayant pas été extraites, mais la fonction est la même, caractère pour caractère). Contrôle 2024 : 1 429 publics, 607 non lucratifs aux tarifs publics (dont 26 CLCC), 654 non lucratifs aux tarifs privés, 1 294 lucratifs.

## Activité hospitalière par catégorie (lot 0.79)

`sae-activite-departements-2021-2025.csv` (année, département, catégorie, activité, indicateur, valeur ; SHA-256 `f18af80af0b2ce010bc613365d22d6135b5f6894fb17433c0941dd8e47b784eb`), produit par `python3 -I outils/extraire-sae-activite.py <sortie> <dossiers 2021 à 2025>` à partir des tables ID, MCO, SSR (SMR en 2025), PSY et HAD (publiée à partir de 2023) des mêmes archives « Bases statistiques - formats SAS-CSV » ; variables d'après le « Dictionnaire des variables par bordereaux » de la SAE : MCO (SEJHC_MCO, SEJ0_MCO, JOU_MCO, SEJHP_MCO, SEA_MCO), SMR (ligne SSR_TOT : SEJHC, JOUHC, JOUHP), psychiatrie (ligne TOT : SEJ_HTP, JOU_HTP, VEN_HDJ + VEN_HDN), HAD (SEJ_HAD, JOU_HAD). Catégorie : même règle `outils/categorie_sae.py` que les capacités. Lu par `outils/importer-reperes.mjs` (totaux France entière par catégorie, `data/reperes.json`, « activite_hospitaliere ») ; le détail départemental reste dans l'extrait. Totaux 2024 : 10,49 millions de séjours en hospitalisation complète en MCO (dont 1,35 million de 0 jour), 51,2 millions de journées, 9,47 millions de séjours en hospitalisation partielle ou chirurgie ambulatoire, 10,1 millions de séances ; SMR 30,2 millions de journées en hospitalisation complète ; psychiatrie 15,8 millions de journées à temps plein ; HAD 7,7 millions de journées. Déclarations des établissements : elles ne se comparent pas ligne à ligne au PMSI (règles de comptage des séjours et des séances différentes).

Recoupement avec une publication (lot 0.79) : fiche 03 « L'activité en hospitalisation complète et partielle » de *Les établissements de santé en 2024*, édition 2026, tableau 1 (2024, France y compris le SSA ; extrait `sources/drees-fiches/es-2026-fiche03-xlsx-extrait.csv`). Psychiatrie : identique (515 582 séjours à temps plein, 15 812 044 journées, 4 054 963 venues), la DREES publiant la SAE. SMR : séjours en hospitalisation complète +1,0 % dans la SAE (909 534 contre 900 335), journées +0,3 %, journées partielles +0,4 %. MCO : journées en hospitalisation complète −0,2 % (51 153 588 contre 51 260 725) ; mais séjours en hospitalisation complète +12,4 % (10 493 984 contre 9 340 286) et séjours en hospitalisation partielle −10,5 % (9 469 930 contre 10 577 684). Pour le MCO et le SMR, la DREES publie le PMSI (« ATIH, PMSI-MCO et PMSI-SMR », notes du tableau), dont les règles de comptage diffèrent des déclarations à la SAE ; l'écart en MCO est du même ordre que les séjours de 0 jour comptés en hospitalisation complète par la SAE (1 350 410), ce qui suggère, sans que la source le dise, un classement différent de ces séjours. Séances et HAD : non recoupés (fiche des autres prises en charge non trouvée à l'adresse attendue).
