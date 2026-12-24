# DREES : démographie, revenus libéraux et effectifs hospitaliers par profession

Extraits pour l'étude du périmètre « Professions » (`docs/recherche/professions.md`, 19 décembre 2026). Le site lit seulement les fichiers produits par les importeurs cités plus bas. Fichiers téléchargés le 19 décembre 2026 sur `data.drees.solidarites-sante.gouv.fr` (API du catalogue, pièces jointes des jeux), licence Ouverte v2.0 (Etalab) pour les trois jeux. Seules des statistiques agrégées publiques ont été lues ; aucun accès au système national des données de santé.

## Jeu « La démographie des professionnels de santé depuis 2012 »

Adresse : https://data.drees.solidarites-sante.gouv.fr/explore/dataset/la-demographie-des-professionnels-de-sante-depuis-2012/ (mis à jour le 17 novembre 2026 ; Lisez-moi PDF, SHA-256 `85b054cd88ceaf84fcaed2021dc6513203632af5adf2de36b16208663ac75c7a`). Effectifs au 1er janvier (RPPS ; base tous salariés pour les infirmières salariées ; SNDS agrégé pour les infirmières libérales), par région, département, mode d'exercice et secteur d'activité.

Règle d'extraction (`extraire_rpps.py` de l'étude) : lignes « Ensemble » pour l'âge, le sexe et la spécialité détaillée ; tous les territoires (France, régions, départements) ; années 2021 et suivantes. Valeurs reprises sans modification, séparateur « ; ».

| Extrait | Fichier source (SHA-256) | Années | Dimensions conservées | SHA-256 de l'extrait |
|---|---|---|---|---|
| `demographie-medecins-2021-2026.csv` | `Médecins RPPS 2012-2026.xlsx`, feuille « Effectifs » (`16481f22ab583c6426fe3dc8d76b30021b32e2ec8f024a66d275b11999269a08`) | 2021-2026 | territoire, région, département, spécialités agrégées (médecine générale, autres), exercice (libéral, mixte, salarié hospitalier, autre salarié) | `33d64477a8a3808464170352c9ade5888354d069219e2737e85c648dee249dc9` |
| `densites-medecins-2021-2026.csv` | même fichier, feuille « Densités » (pour 100 000 habitants) | 2021-2026 | mêmes | `0b9aa6686068e36fd20a02d88929714586dc612d97c10ee0a50ee91a4e32670c` |
| `demographie-dentistes-2021-2026.csv` | `Chirurgiens-dentistes RPPS 2012-2026.xlsx` (`9f00c6d795bd1a02e5b0893ed5605234530b018465288c727d0707b38257d437`) | 2021-2026 | territoire, région, département, secteur d'activité, exercice | `8c0af2cc1551922221d41d7914004b2f35647b804beacae7c78ca39d471bdb7f` |
| `demographie-sages-femmes-2021-2026.csv` | `Sages-femmes RPPS 2012-2026.xlsx` (`65e6cacfd5534e251785800fd6bc85c5747807876d0853a677f927767359293b`) | 2021-2026 | mêmes | `c726c06c1af46df3c5c4d42fc106d0ef72844423ba20cadb605fa6b0bbf5cc24` |
| `demographie-pharmaciens-2021-2026.csv` | `Pharmaciens RPPS 2012-2026.xlsx` (`a5a694ea46289ac34c5606bcfe9e077b3f5395e580c7840542b296cbc56e392f`) | 2021-2026 | mêmes | `4b13bba1218ebc0ed92f7eff08afd2fae5eecbf6e9a1a71d39b5b47a62842d66` |
| `demographie-kines-2021-2026.csv` | `Kinésithérapeutes RPPS 2017-2026.xlsx` (`eb5f1def7f77eea51f66e872aeed9999085d7f27eda123a7af35947a464749e1`) | 2021-2026 | mêmes | `0368dca9a175d6978e3035a53bbf3a906bda0cb55f6ac48a241a76d24244310c` |
| `demographie-infirmieres-salariees-2021-2023.csv` | `Infirmières salariées BTS 2013-2023.xlsx` (`2be2b96c0b28d97dd63debbfc207fac55e369acb8ea4e34395df8113feaafdb4`) | 2021-2023 | région, département, secteur d'activité, spécialité | `b67fc03e7d26863d867702c274c33555a1c658002d625595727ae7a72c75d9ad` |
| `demographie-infirmieres-liberales-2021-2023.csv` | `Infirmières libérales SNDS 2012-2023.xlsx` (`b38f63fa021a0427f2cc791547547b23c0deee85deca8676a4261966f642c6e2`) | 2021-2023 | région, département | `2904298037198ab14f5849d2b71af55ac6f12e663da73143ba545a674d6351b8` |

Densités (version 0.75.0, lot 4, carte de la fenêtre « i ») : feuilles « Densités » (pour 100 000 habitants, population au 1er janvier estimée par l'Insee, recalculée chaque année par la DREES) des mêmes fichiers source, extraites le 19 décembre 2026 par `outils/extraire-densites.py` (lignes « Ensemble » pour l'âge, le sexe et le secteur d'activité ; tous les territoires ; 2021 et suivantes ; valeurs sans modification ; SHA-256 du script `20a353402a0cd63004287ab5ddd6c5a040f4de5ff6c0ceed80d1c70505fd9e8d`). Lues par `outils/importer-carte.mjs`, qui produit `data/carte.json`.

| Extrait | Fichier source | SHA-256 de l'extrait |
|---|---|---|
| `densites-dentistes-2021-2026.csv` | `Chirurgiens-dentistes RPPS 2012-2026.xlsx` | `f3338d34bd397f5666de4fe07a49882359fd61e5f3101342c573f5b08cd19f0f` |
| `densites-pharmaciens-2021-2026.csv` | `Pharmaciens RPPS 2012-2026.xlsx` | `59bbc9fcc499fa1f97ce53274d96316e67f41e35de51cdf64bdb17e60246a426` |
| `densites-sages-femmes-2021-2026.csv` | `Sages-femmes RPPS 2012-2026.xlsx` | `a630e2edc9fde47f78e9c190ec0c3cceffab3f1c2a83f38ff650a68ce06b891b` |
| `densites-kines-2021-2026.csv` | `Kinésithérapeutes RPPS 2017-2026.xlsx` | `87e1523e11be94491d259111b264a4da256ec6d93ba59d3f6d76c8970b1a80ed` |

Pour les masseurs-kinésithérapeutes, les densités 2025 et 2026 publiées sont identiques ; elles sont reprises telles quelles. En Corse, les densités départementales (2A, 2B) sont publiées pour toutes les professions extraites.

Séries territoriales depuis 2012 (version 0.78.0, vues liées de la fenêtre « i » : carte, courbe, tableau) : feuilles « Effectifs » et « Densités » des mêmes fichiers source, extraites le 20 décembre 2026 par `outils/extraire-rpps-territoires.py` (tous les territoires ; toutes les années publiées ; « Ensemble » pour l'âge, le sexe, le secteur d'activité et la spécialité détaillée ; spécialités agrégées des médecins conservées ; valeurs sans modification ; SHA-256 du script `be62513c09dc63d1eb686d02755c927410d47c5ce12080c95834a09d5be5ab88`). Lues par `outils/importer-carte.mjs`, qui produit `data/carte.json`.

| Extrait (`territoires/`) | Fichier source | Années | SHA-256 de l'extrait |
|---|---|---|---|
| `medecins.csv` | `Médecins RPPS 2012-2026.xlsx` | 2012-2026 | `95b152d77d787418cc8e72eaba1955b193bab3a9767d83a693762e14d4ce9434` |
| `dentistes.csv` | `Chirurgiens-dentistes RPPS 2012-2026.xlsx` | 2012-2026 | `c05d6d2dd292fa6a8f494b77188fc255136f82217ac80e80ee2c26637636639e` |
| `pharmaciens.csv` | `Pharmaciens RPPS 2012-2026.xlsx` | 2012-2026 | `6f3f058e2f2df4be135b8120e3e227f8bd774f9e2d98434858a7d69bdf1127ee` |
| `sages-femmes.csv` | `Sages-femmes RPPS 2012-2026.xlsx` | 2012-2026 | `faaecc722f6aa86944f71b4b61880ea820c1981571b3d0c64632332073d31932` |
| `kines.csv` | `Kinésithérapeutes RPPS 2017-2026.xlsx` | 2017-2026 | `7405d1dbf12a01487a9297a919bad96b7bee26bc499b99af5f9de5416d52aa70` |
| `infirmieres-liberales.csv` | `Infirmières libérales SNDS 2012-2023.xlsx` (effectifs seulement) | 2012-2023 | `540e12695b37e2a75a2dd65028b2e7027cba56e941fa85db49f557f08d71329f` |
| `infirmieres-salariees.csv` | `Infirmières salariées BTS 2013-2023.xlsx` (effectifs seulement) | 2013-2023 | `def8d2594ad5f79a60cf83931547652b4236cf35927eb4057f43d838db92fd5e` |

Ruptures et particularités, signalées dans la fenêtre : en 2024, le RPPS a été extrait au 30 septembre et l'activité reconstituée au 1er janvier par la DREES, à partir des dates de début et de fin d'activité (note « Lisez-moi » de la DREES, p. 6 : `drees-lisez-moi-demographie-ps.pdf`, extrait `drees-lisez-moi-demographie-ps-extrait.txt`) ; la série des masseurs-kinésithérapeutes commence en 2017 (RPPS ; ADELI auparavant), salariés redressés par la DREES avec la SAE ; infirmières en deux sources, sans mode « ensemble ». Les pharmaciens comptent un département « Corse non précisé » (code 20) jusqu'en 2018, écarté de la carte, et la valeur 9999 de leurs densités corses avant 2019 (densité non calculable) est lue comme non publiée.

Effectifs nationaux par mode d'exercice (version 0.76.1, onglet « Effectifs » des offreurs) : feuilles « Effectifs » extraites le 19 décembre 2026 par `outils/extraire-rpps.py` (France entière ; « Ensemble » pour l'âge, le sexe et le secteur ; 2021 et suivantes ; SHA-256 du script `8f4bf9979df90a5fb956764b3e8b170618ab4f04ec73e88fdeba2ec9409664eb`).

| Extrait | Fichier source (SHA-256) | SHA-256 de l'extrait |
|---|---|---|
| `rpps-medecins-specialites-france.csv` | `Médecins RPPS 2012-2026.xlsx` (empreinte ci-dessus) ; spécialités agrégées et regroupées (14) | `4c1a34557bdaf151ef1629e8d266ca26f2da72f955ec23de692e6a0a871955c2` |
| `rpps-orthophonistes-france.csv` | `Orthophonistes RPPS 2025-2026.xlsx` (`73b3a4c99dba927a7bfe70f1e136c4648be8d50b65469169eb86cf31d3d62292`) | `9663ae605163c8e6c285db482dd4d7abe650c9ee9d50827e4c91f75284216d08` |
| `rpps-pedicures-podologues-france.csv` | `Pédicures-podologues RPPS 2018-2026.xlsx` (`af004d52bb65121e0569fea5565d4734d08e2af32610ba8527611d111d470342`) | `0c02ee706625a54d00061b5b9a6ba7998da4d8e698e5897c58625d23b0d09a51` |

Le fichier des orthoptistes (RPPS 2025-2026) ne ventile pas les effectifs par mode d'exercice : il n'est pas extrait. La feuille « Effectifs par spécialités » des médecins donne les spécialités détaillées, mais sans le mode d'exercice : les libéraux ne sont publiés que par spécialité regroupée.

Les autres professions du jeu (orthophonistes, orthoptistes, pédicures-podologues, ergothérapeutes, psychomotriciens, manipulateurs, techniciens de laboratoire, audioprothésistes, opticiens, aides-soignantes salariées 2013-2021…) ont la même structure ; elles ne sont pas extraites ici.

## Jeu « Les revenus des professionnels de santé libéraux »

Adresse : https://data.drees.solidarites-sante.gouv.fr/explore/dataset/ods_revenu-liberal-des-medecins-liberaux_prod2022/ (mis à jour le 15 septembre 2026). Publications : Études et résultats n° 1322 (décembre 2024, médecins) et n° 1383 (septembre 2026, autres professions). Source Insee-DGFiP-Assurance Maladie, années 2017 et 2021 seulement (calcul tous les trois ou quatre ans).

- `revenus-liberaux-2017-2021.csv` : feuille « Revenu » de `Les_revenus_des_professionnels_de_santé_libéraux_VF.xlsx` (SHA-256 `fd3bde15dd13187581b518d42cccf8472156ae03194c7f726f36d5331bc7e8de`), 56 lignes (chirurgiens-dentistes, sages-femmes, infirmiers, kinésithérapeutes, médecins par spécialité) ; colonnes : revenu d'activité moyen et revenu libéral moyen, ensemble et par secteur, en euros courants ; SHA-256 de l'extrait `925727bd1f53cd0bbdb0a3363b589cd593ff235ee6faf81804c9df4b141a9ada`.
- Effectifs des médecins (tableau 1 de `Le_revenu_2021_des_médecins_libéraux_ER1322.xlsx`, SHA-256 `d423233623ba2977719e02a562a3020ba24c866adca94dcb81b651161c2a5a4e`) : 51 702 omnipraticiens et 47 431 spécialistes dans le champ du revenu 2021 (cités dans l'étude, non extraits).

## Jeu « Effectifs salariés hospitaliers — séries longues »

Adresse : https://data.drees.solidarites-sante.gouv.fr/explore/dataset/effectifs-salaries-hospitaliers-series-longues/ (mis à jour le 27 mai 2026). Source Insee (SIASP, DADS et BTS), DREES (SAE) ; salariés au 31 décembre, personnes physiques, secteur hospitalier (APE 8610Z), France entière.

- `effectifs-salaries-hospitaliers-2019-2024.csv` : feuille « Données » de `Effectifs salariés hospitaliers_Prod2026_DSN.xlsx` (SHA-256 `47dc174ce03791187662117622043819fc4133e3630c547fc1e1ca5d815f84a3`), années 2019 à 2024, par secteur (public, privé, ensemble) et groupe de professions (médecins et assimilés, internes, sages-femmes, infirmiers, aides-soignants, filière administrative, autres soignants, autres non soignants), valeurs arrondies au dixième ; SHA-256 de l'extrait `63a459d8e16b057c1a70569e120a9976b471912ea490d0972ade87e87ee78d2c`.

## Extension de l'onglet « Effectifs » (version 0.78.0)

Fichiers du même jeu (« La démographie des professionnels de santé depuis 2012 »), téléchargés le 20 décembre 2026 par l'API du catalogue (licence Ouverte v2.0), extraits par `outils/extraire-effectifs.py` (SHA-256 du script `db8da868113bbdfed15bfe95a94d24c292c4af74e839be1de77c3234bceaa4df`) : France entière, « Ensemble » pour l'âge, le sexe, la région, le département et le secteur ; une ligne par mode d'exercice ; années 2021 et suivantes ; valeurs sans modification (« ND » : moins de dix professionnels). Lus par `outils/importer-effectifs.mjs`, qui produit `data/effectifs.json`.

| Extrait | Fichier source (SHA-256) | SHA-256 de l'extrait |
|---|---|---|
| `rpps-medecins-specialites-detaillees-france.csv` | `Médecins RPPS 2012-2026.xlsx`, feuille « Effectifs par spécialités », spécialités SM08, SM28, SM37, SM44, SM45, SM94, tous modes d'exercice (`16481f22ab583c6426fe3dc8d76b30021b32e2ec8f024a66d275b11999269a08`) | `0330cbf95c3ffb9048550242f94d05f9c02278928613a36d90df373a8c1148b7` |
| `adeli-orthoptistes-france.csv` | `Orthoptistes ADELI 2012-2024.xlsx` (`b72cf6de7e3676aeafba9bb1809389d2254fde9dfe281f289266820c07ffa0af`) | `191813da58f0cb1865da6ea3c2272034765e421aac4ee34d510fb0e68488b392` |
| `adeli-audioprothesistes-france.csv` | `Audioprothésistes ADELI 2012-2024.xlsx` (`9e47c0b8f1435ccf1856c805ccab0fdbe47d10dc6053434db5653c707d1b834b`) | `d5eaf2576a864eb763d0703a91c62605ff254d294860a2178ab20b33e7c79342` |
| `adeli-psychologues-france.csv` | `Psychologues ADELI 2012-2024.xlsx`, feuille « Effectif » (`9335a260a283f70a96afbb3ceb9372024f30e90e95d491b5eeb07a99348e8316`) | `2b366b1a1ee7128efbf0428f7015258008d2eff23fe08adf8e0bc92c292ba323` |
| `adeli-ergotherapeutes-france.csv` | `Ergothérapeutes ADELI 2012-2024.xlsx` (`5d9c9e93d7cbf0734b259323c951d884c0c762d0c31b1a5ce066f598e8b18889`) | `de83f90bd631823e884e36e4ac19f448412ed34bdd4364c4affaf34935d319b9` |
| `adeli-psychomotriciens-france.csv` | `Psychomotriciens ADELI 2012-2024.xlsx` (`3f549ef725ffee9897564fec5479cc5a85485c0f8e83fbd479837a313b09a8f1`) | `8c09216ed33b4b240fe5ff079b543fd74c44808208782c01dceec69ed099463f` |
| `adeli-dieteticiens-france.csv` | `Diététiciens ADELI 2012-2024.xlsx` (`0ef65a45d497d7e5587e3be0e5a7d54eefdf90573f649e044d2d3d8f9ae97882`) | `3fc21d32666779e0c07c34f20aab650e2f315e0465d232e934e2e17665048379` |
| `rpps-orthoptistes-france.csv` | `Orthoptistes_RPPS2025-2026.xlsx`, sans mode d'exercice (`38963285b7765279955c69303843f9dd83de872b8d08329a4000311fa9d23dbc`) | `ce645bda1176028e7f51aea86a148b7ae314ff6aad6cde07931837fbe7aef71f` |
| `rpps-audioprothesistes-france.csv` | `Audioprothésistes_RPPS2025-2026.xlsx` (`01a6b6c08e9a1fd6acdc3e69dbca550a8d69268739fd7d346d840ed8c33c245b`) | `8700c346833079b57d10341bab59b5cc3dc98f323ce4a4cd0f8ba5e9d3721f21` |
| `rpps-ergotherapeutes-france.csv` | `Ergothérapeutes_RPPS2025-2026.xlsx` (`ca7ade3e71c8a126ad58986d7b38d36773dda15178fc66a46e7e399780b87cc2`) | `403c58d1e029a524f23741a4325a9f3f29d0cf5753435447c8452c8d7eba5dcd` |
| `rpps-psychomotriciens-france.csv` | `Psychomotriciens_RPPS2025-2026.xlsx`, sans mode d'exercice (`e582384687fb81497464600a78f81004131ff7ceef770807460ff453ff0073c7`) | `1869e672eca1c4f3df52c8fdcd9fe122a28d2991ec773ee3663ac89ffb8b6ff9` |

Le répertoire ADELI (jusqu'au 1er janvier 2024) et le RPPS (à partir de 2025, pour ces professions) ne comptent pas exactement les mêmes personnes : la série est rompue en 2025, ce que dit le champ de l'onglet. Le RPPS 2025 ne publie pas le mode d'exercice des audioprothésistes (« ND ») ; il ne le publie pas du tout pour les orthoptistes et les psychomotriciens. Les effectifs par mode d'exercice des médecins, chirurgiens-dentistes, sages-femmes, pharmaciens et masseurs-kinésithérapeutes (libéral, mixte, salarié hospitalier, autre salarié) sont lus dans les extraits `demographie-*-2021-2026.csv` ci-dessus (lignes France entière, tous secteurs).

## Pyramides des âges (version 0.87.0)

Dix-huit fichiers du même jeu, téléchargés le 24 décembre 2026 par l'API du catalogue (licence Ouverte v2.0), extraits par `outils/extraire-rpps-ages.py` dans `ages/` : France entière (hors Mayotte pour la Base Tous salariés), tous secteurs d'activité ; feuilles « Effectifs » (par tranche d'âge, sexe, mode d'exercice et, pour les médecins, spécialité) et « Ages moyens » quand elle existe ; toutes les années publiées ; valeurs sans modification (« ND » : non diffusé). Lus par `outils/importer-demographie.mjs`, qui produit `data/demographie.json`.

| Extrait | Fichier source (SHA-256) | SHA-256 de l'extrait |
|---|---|---|
| `ages/medecins.csv` | `Médecins RPPS 2012-2026.xlsx` (`16481f22ab583c6426fe3dc8d76b30021b32e2ec8f024a66d275b11999269a08`) | `f8464872c46c5a04b9073be2cf04c69b979235977991f4ff5896ae590cdedcf5` |
| `ages/dentistes.csv` | `Chirurgiens-dentistes RPPS 2012-2026.xlsx` (`9f00c6d795bd1a02e5b0893ed5605234530b018465288c727d0707b38257d437`) | `6148e777d632d91bed8b4f3f3c75a5b4029047e2a931fca80a62307929af5500` |
| `ages/pharmaciens.csv` | `Pharmaciens RPPS 2012-2026.xlsx` (`a5a694ea46289ac34c5606bcfe9e077b3f5395e580c7840542b296cbc56e392f`) | `ed4f3b89165d163b6beaf6837f613f65efc5556d718257315fdaca1124ec3db6` |
| `ages/sages-femmes.csv` | `Sages-femmes RPPS 2012-2026.xlsx` (`65e6cacfd5534e251785800fd6bc85c5747807876d0853a677f927767359293b`) | `825c38ff48c8f245a42b957ec8f1b9751c7329930d996a1d61f60274b87e2d5b` |
| `ages/kines.csv` | `Kinésithérapeutes RPPS 2017-2026.xlsx` (`eb5f1def7f77eea51f66e872aeed9999085d7f27eda123a7af35947a464749e1`) | `1ad8da9cdf5a049a65e8b11ec398680870bd70d7ad5631f3748e58946898f876` |
| `ages/pedicures-podologues.csv` | `Pédicures-podologues RPPS 2018-2026.xlsx` (`af004d52bb65121e0569fea5565d4734d08e2af32610ba8527611d111d470342`) | `0b4e17d14c22c5aed5b2dc425b9e245ca8ade0f0c47a6e35e4a7116a8c5f5bb4` |
| `ages/infirmieres-liberales.csv` | `Infirmières libérales SNDS 2012-2023.xlsx` (`b38f63fa021a0427f2cc791547547b23c0deee85deca8676a4261966f642c6e2`) | `dd72f076f6ff67310f2f4f074e9619edac0d8367398bb33a874526a13eb6d128` |
| `ages/infirmieres-salariees.csv` | `Infirmières salariées BTS 2013-2023.xlsx` (`2be2b96c0b28d97dd63debbfc207fac55e369acb8ea4e34395df8113feaafdb4`) | `585f243d0f8b191cb0e53f395e514ab738b4bed96c520fbefedc3afe9f821017` |
| `ages/aides-soignantes.csv` | `Aides-soignantes BTS 2013-2021.xlsx` (`72d092e19a3a359edc6017b37b09dff20f7b19fd1b3fb21ee4ee28dabe5b1bac`) | `01a4f80f4e9d15fd61db13ae4459ce2fb0c6d0556681d95091420449590442b2` |
| `ages/orthophonistes.csv` | `Orthophonistes_RPPS2025-2026.xlsx` (`73b3a4c99dba927a7bfe70f1e136c4648be8d50b65469169eb86cf31d3d62292`) | `e543eab1204492eea82ec1a6be89665bb3a2b7fc294540323444436e9244a4b7` |
| `ages/orthoptistes.csv` | `Orthoptistes_RPPS2025-2026.xlsx` (`38963285b7765279955c69303843f9dd83de872b8d08329a4000311fa9d23dbc`) | `ab69c3d9e5e015b358f4106bf9c2533173ab176e117329909d148b413f2af83f` |
| `ages/ergotherapeutes.csv` | `Ergothérapeutes_RPPS2025-2026.xlsx` (`ca7ade3e71c8a126ad58986d7b38d36773dda15178fc66a46e7e399780b87cc2`) | `28635547d60afb9f447bc477713d8542d77426a76bba653a1094cdf2d15c3668` |
| `ages/psychomotriciens.csv` | `Psychomotriciens_RPPS2025-2026.xlsx` (`e582384687fb81497464600a78f81004131ff7ceef770807460ff453ff0073c7`) | `dd5c89c1bdd1d24dc64f607a2c2c0e66f4565b3f384d14d33b052712e864cf97` |
| `ages/manipulateurs-erm.csv` | `Manipulateurs ERM_RPPS2025-2026.xlsx` (`1d7f05c274904243906bfc57ff4558037ce895c1398317cd3e1c87a1e7e6d0e2`) | `d4abd3125b9f41d8193a246b1ef7df5f31428aeb74cc1f872fe90f8c214acd89` |
| `ages/techniciens-laboratoire.csv` | `Techniciens de laboratoire_RPPS2025-2026.xlsx` (`9bc5f151732d885ad468917f41f2259cc2fe929dbe32cbf1939d000161273035`) | `6033e504018bb9d922e3200aa326874a96b2cf4ba18122f93af0e2b6ac217878` |
| `ages/audioprothesistes.csv` | `Audioprothésistes_RPPS2025-2026.xlsx` (`01a6b6c08e9a1fd6acdc3e69dbca550a8d69268739fd7d346d840ed8c33c245b`) | `9b9bd5225c108b7ea25e876e7df3a8e3a48f046e9d7478ca8e6e425690cda5d7` |
| `ages/opticiens-lunetiers.csv` | `Opticiens-lunetiers_RPPS2025-2026.xlsx` (`01f4ba9cac59c1f4d4be712268c0ea8348f55d2e5de1c9f414eb93bd5e6e4422`) | `bf3a0d6d195abb8f6763e78ae14107f1707f1c5dfa4cd9bb16d0cbf6c19376f6` |
| `ages/appareillage.csv` | `Professionnels de l’appareillage_RPPS2025-2026.xlsx` (`f97206e11c1dc81506fcc92f7377bb368724ab2f78ab673fb3328aff9ad95c53`) | `b247901f24ed1ae768410ed951698bb267393fe9da28fd4d57db83017bf468a4` |

Masseurs-kinésithérapeutes, 2024 : les tranches d'âge publiées totalisent 99 149 personnes pour un effectif de 104 231 ; l'année est écartée de la pyramide. Les fichiers ADELI (2012 à 2024) ne sont pas repris : effectifs limités aux moins de 62 ans, série rompue au passage au RPPS. Les psychologues et les diététiciens, publiés dans le seul ADELI, n'ont donc pas de pyramide.
