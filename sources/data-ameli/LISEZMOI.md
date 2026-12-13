# Données de data.ameli.fr (Assurance Maladie) : inventaire, extraits et rapprochements

Inventaire du catalogue de `data.ameli.fr` (Caisse nationale de l'Assurance Maladie), extraits France entière des jeux utiles à la recherche sur les flux de l'assurance maladie, et scripts de rapprochement avec le modèle. Ces fichiers servent à `docs/recherche/data-ameli.md` ; un seul est lu par un outil et un test du site : `extraits/depenses-pathologies-tous-niveaux-2021-2024.csv`, source de `data/pathologies.json` (lot 5, voir `docs/recherche/pathologies.md`). Le jeu `honoraires`, déjà utilisé par le site, reste décrit dans `sources/assurance-maladie-honoraires/LISEZMOI.md` ; l'extrait étendu à toutes les professions est ici, sans toucher à l'extrait existant.

## Consultation

- adresse du catalogue : https://data.ameli.fr/api/explore/v2.1/catalog/datasets (51 jeux, lus par pages de 100) ; adresse d'un export : https://data.ameli.fr/api/explore/v2.1/catalog/datasets/<identifiant>/exports/csv?use_labels=false&delimiter=%3B ;
- date de consultation et de téléchargement : 8 décembre 2026 ; 51 exports CSV, 13 144 562 lignes, 2,03 Go, tous complets (le nombre de lignes de chaque fichier égale `records_count` du catalogue) ; les fichiers complets ne sont pas dans le dépôt ;
- `catalogue.tsv` : un jeu par ligne (identifiant, titre, thème, source déclarée, licence, dernière mise à jour du catalogue, lignes annoncées et lues, années, champs, taille, empreinte SHA-256 du fichier téléchargé, statut, apport au modèle) ; la métadonnée de mise à jour des jeux « accès aux soins » ne suit pas celle des données (§ 1.4 de la note) ;
- seules des statistiques agrégées publiques ont été consultées : aucune donnée individuelle, aucun accès au système national des données de santé (SNDS), aucun contournement (aucun hôte refusé, aucune page anti-robot) ;
- licence : Open Database License (ODbL) 1.0 pour 27 jeux (https://www.opendatacommons.org/licenses/odbl/1.0/ : réutilisation libre avec mention de la source, Cnam, `data.ameli.fr`, et partage dans les mêmes conditions de toute base dérivée) ; **aucune licence déclarée pour 24 jeux** (les 16 jeux de risques professionnels et les 8 jeux de fonds de carte et de référentiels) : aucun n'est repris ici.

## Extraits conservés (jeux sous ODbL)

Valeurs reprises sans modification ; seules des lignes (France entière, années utiles) et des colonnes sont retenues ; les champs de présentation (`vision_*`, versions `_integer`) sont écartés. Séparateur `;`, UTF-8. Champ commun des jeux « professionnels de santé libéraux » : professionnels actifs au 31 décembre, en exercice libéral, ayant perçu au moins un euro d'honoraires, en France métropolitaine et dans cinq départements d'outre-mer.

| Jeu (identifiant) | Extrait (`extraits/`) | Lignes | SHA-256 du fichier téléchargé | SHA-256 de l'extrait | Contenu |
|---|---|---:|---|---|---|
| `honoraires` | `honoraires-france-2021-2025-toutes-professions.csv` | 190 | `a264d67a4c7ab766693c8d145f41e54d5f2efa4888bfea12ff7edb5080861a54` | `43f8a6954e1972e8d4989d9e9eb61a0eff99fb6ab550c299422a8af11b0667a8` | région 99, département 999 ; années 2021 à 2025 ; toutes professions ; colonnes `annee`, `profession_sante`, `region`, `departement`, `hono_sans_depassement_totaux`, `depassements_totaux`, taux de dépassement de secteur 2 |
| `honoraires-detailles` | `honoraires-detailles-france-2021-2025.csv` | 3520 | `99e2cfb871a33372033a6967ef0b238a98547dd841b578d8faa177f843de1820` | `42f09773287505e34c88566c3dd4fd8441d5c316c426cc4c2a2d6d60345640ae` | France entière ; 2021 à 2025 ; montants totaux et moyens par profession et par catégorie d'honoraires (trois niveaux) |
| `demographie-exercices-liberaux` | `effectifs-exercices-liberaux-france-2020-2025.csv` | 456 | `76da13434139d86d06cc32cb310271f31bc9d50cab5052d7b5242e9fbaf3a89b` | `f864403520d332064c4ed72bf2e57ced04f2af174091944f3e8e5d928879331b` | France entière ; 2020 à 2025 ; exercice libéral exclusif ou mixte |
| `demographie-secteurs-conventionnels` | `effectifs-secteurs-conventionnels-france-2020-2025.csv` | 648 | `23894e56ac8b42d1d9f0192c3cf843635a10e1fd7813ec0287cf886c125a6acf` | `5118d277b9da59c3d1af6b26bc7b4c1b03af233b2a0cb78325ab78e3e2edab4c` | France entière ; 2020 à 2025 |
| `patientele` | `patientele-france-2021-2025.csv` | 190 | `38e347b6ef54419b59aba9e8ad60c0a01782e4536023543cb4b469a25b3cf394` | `bdad726c49751ac0dc55f03bce41459b95cbce3834f91351be2300d2844cb971` | France entière ; 2021 à 2025 ; moyennes par professionnel |
| `prescriptions` | `prescriptions-france-2021-2025.csv` | 1215 | `b5ed37e35b688ca8005fe1fa7cd28462f5df8deb547cacbccbd84bdd3f321c44` | `b22634c2e8522980601c37c202321e9b7cb51fd98a60cb61a8df9d53318a42b5` | France entière ; 2021 à 2025 ; montants totaux et moyens par poste |
| `contrats-aide-assistantsmed-annuelle` | `assistants-medicaux-france-2019-2025.csv` | 7 | `3e5a12183870905bf1020057bdbcf3c0a7da63da50e96af9ed2698756f0eb8eb` | `8d3dbbe9386c5a5ebc1a89dc805cadb6e236da5bdd226a8ffb44088453b83e18` | France entière ; 2019 à 2025 |
| `medecins-optam-annuelle` | `optam-france-2021-2025.csv` | 140 | `d9008d1c9dae333feb684a09fadf905a696f7eae6be94dd1b165d56e73df1f97` | `77cc44ccf8c1f1b2d490edd71f5d2811e22b1f5a7ac28d37bd75049ba5bf9501` | France entière ; 2021 à 2025 |
| `couverture-sas` | `couverture-sas-france-2021-2025.csv` | 5 | `73483ff536421c5ad9482162a003da6b2058478dc97aefcd292289ab4e991e91` | `2d8aae75a7cb422aa284bb23666e268b26508ddfa3b265d0269872cf8ceb5c8a` | France entière ; 2021 à 2025 |
| `depenses` | `depenses-pathologies-2021-2024.csv` | 2356 | `889770136a27442b0ca13e77d29e5e8b4ff96f8872fbea0a0a18103332a396b4` | `10024a3d157922153146b0cdf07b48c65d02d17cd5babd7c690696086fcb604a` | national ; 2021 à 2024 ; groupes de pathologies de premier niveau (`niveau_prioritaire` contenant 1) avec leurs postes de dépenses |
| `depenses` | `depenses-pathologies-tous-niveaux-2021-2024.csv` | 9920 | `889770136a27442b0ca13e77d29e5e8b4ff96f8872fbea0a0a18103332a396b4` | `681354f5911ae492b27b5ae38f907b358a5c60a306827ed9c559a702337569c6` | national ; 2021 à 2024 ; les 80 codes de la cartographie (niveaux 1, 2 et 3, total et soins courants) avec leurs postes ; colonnes `niveau_prioritaire` et `tri` conservées, `montant_moy` écartée ; export téléchargé de nouveau le 10 décembre 2026 (même empreinte) ; source de `data/pathologies.json` (`outils/importer-pathologies.mjs`, lot 5) |

Extraits non conservés : 41 jeux (dont six jugés utiles : `contrats-aide-assistantsmed-infra-annuelle`, `demographie-effectifs-et-les-densites`, `file-active-medgen-annuelle`, `medgen-zones-sous-dotees-annuelle`, `patientele-medecintraitant-generalistes-annuelle`, `risques-professionnels-depenses-par-poste-maj`), faute de besoin ou, pour `risques-professionnels-depenses-par-poste-maj`, faute de licence déclarée. Les valeurs de ce dernier jeu citées dans la note sont lues dans l'export du 8 décembre 2026 (empreinte dans `catalogue.tsv`).

## Pages « Méthode » consultées

Pages de documentation du site, lues le 8 décembre 2026 (contenu servi dans le code HTML de la page ; texte non repris dans le dépôt, résumé au § 6 de `docs/recherche/data-ameli.md`). Le contenu d'une page peut changer : l'empreinte SHA-256 est celle du fichier HTML consulté.

| Thème | Adresse | SHA-256 de la page consultée |
|---|---|---|
| Professionnels de santé libéraux | https://data.ameli.fr/pages/data-professionnels-sante-liberaux-methode | `13c57675aa19b4b30d6d80bc48e46c1405eca2ae0fd502be26c1826b2908154c` |
| Pathologies | https://data.ameli.fr/pages/methode | `18aa95dfda99488852afedb83354f0e1043c4a50c24436c768acbcbd745ed4c1` |
| Accès aux soins | https://data.ameli.fr/pages/methode-acces-aux-soins | `ff2969449635285a59068dbf35fe709a3441f3cace19e69638db11047e7d4e6e` |
| Risques professionnels | https://data.ameli.fr/pages/data-risques-professionnels-methode | `a0e7d08105ff7484047d51a0d2628a9b7b311dee1f6b76457fbc6cf1ef4e113f` |

Documents cités par ces pages et **non consultés** : composition des postes de dépenses de la cartographie, méthode détaillée d'affectation des dépenses aux pathologies, composition de la population de la cartographie, méthode détaillée du repérage (PDF) ; tableaux Excel et fiches PDF du site `ameli.fr` (rubrique « Études et données »).

## Scripts

Chaîne complète, à lancer avec un répertoire de travail `TRAVAIL` hors du dépôt (les données téléchargées sont non fiables : les scripts sont lancés depuis un autre répertoire, avec `python3 -I`) :

1. `python3 -I inventaire.py TRAVAIL TRAVAIL/cat.tsv` : lit le catalogue, écrit `TRAVAIL/catalogue-brut.json` ;
2. `./telecharger.sh TRAVAIL` : télécharge les 51 exports dans `TRAVAIL/csv/` (reprise des fichiers déjà complets ; `LISTE=` change la liste ; compter une à deux heures, certains exports dépassent 400 Mo et les connexions sont parfois coupées) ;
3. `python3 -I cataloguer.py TRAVAIL catalogue.tsv` : calcule les empreintes, compte les lignes, écrit `catalogue.tsv` ;
4. `python3 -I extraire.py TRAVAIL/csv extraits` : écrit les extraits ci-dessus ;
5. `python3 -I rapprocher.py RACINE_DU_DEPOT > rapprochements.md` : rapproche les extraits de `data/consommation.json`, `data/perspective.json`, `data/agregats.json` et `sources/drees/cns_financement-2021-2025.csv` (lecture seule) ; écrit aussi `rapprochements.tsv` (colonnes `tableau`, `ligne`, `annee`, `modele`, `data_ameli`, `unite` ; numérotation de la note `docs/recherche/data-ameli.md`, tableaux 1 à 14 et 17 ; le tableau 15 n'est qu'une lecture des extraits d'effectifs, d'Optam et de SAS).

Les scripts utilisent `curl` pour les transferts (le client HTTP de Python n'a pas franchi le proxy de l'environnement de travail).

## Usage

Quatre extraits servent au site :

- `depenses-pathologies-tous-niveaux-2021-2024.csv`, lu par `outils/importer-pathologies.mjs` (qui écrit `data/pathologies.json`) et par `tests/pathologies.test.mjs` (empreinte, recalcul) ;
- `honoraires-france-2021-2025-toutes-professions.csv` et `effectifs-exercices-liberaux-france-2020-2025.csv`, repris dans `data/perspective.json` depuis le lot 4 (`honoraires_liberaux`, `effectifs_liberaux` : honoraires par professionnel libéral des fiches, pédicures-podologues exclus) ; `tests/perspective.test.mjs` vérifie que les valeurs du site sont celles des extraits.

Depuis la version 0.53.0 (médecins libéraux par secteur conventionnel, `data/secteurs.json`, écrit par `outils/importer-secteurs.mjs`) : `effectifs-secteurs-conventionnels-france-2020-2025.csv` (effectifs par secteur, secteur 3 compris) et, dans `honoraires-france-2021-2025-toutes-professions.csv`, les taux de dépassement du secteur 2 (ensemble, Optam, hors Optam) des radiologues, des médecins nucléaires et des généralistes ; `tests/secteurs.test.mjs` contrôle les empreintes des deux extraits.

Licence ODbL : reprise avec attribution (Cnam, data.ameli.fr) ; clause de partage dans les mêmes conditions à soumettre au juriste avec les autres clauses de réutilisation. Les autres fichiers ne sont lus par aucun outil ni test. Pour intégrer un chiffre au modèle, voir les propositions du § 5 de `docs/recherche/data-ameli.md` : elles supposent l'accord de l'auteur et la vérification de la licence.
