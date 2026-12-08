# Open DAMIR (Assurance Maladie) — agrégats sur les centres de santé et les rémunérations de structure, 2021 à 2025

Open DAMIR est la base « complète » des dépenses de l'Assurance maladie inter-régimes, publiée en données ouvertes par la Cnam (Licence Ouverte / Etalab 2.0), un fichier par mois de traitement (remboursement). L'usage en a été confirmé par l'auteur les 7 et 8 décembre 2026 ; aucune donnée du SNDS n'est utilisée.

- Portail : https://open-data-assurance-maladie.ameli.fr/depenses/download.php?Dir_Rep=Open_DAMIR&Annee=2024 (liste des fichiers ; les liens de téléchargement portent un jeton de session) ;
- lexique : https://open-data-assurance-maladie.ameli.fr/depenses/download.php?Dir_Rep=Open_DAMIR&Annee=Lexique, fichier `Lexique_open-DAMIR.xls` (dernière modification indiquée : 1er juillet 2021), SHA-256 `246ccc7586d6a003f2372322fd53827e0f9c94fb47ecc4b2de9343b3e9309cd5` ; les nomenclatures utiles en sont reprises dans `lexique-nomenclatures.tsv` (variables `ETE_CAT_SNDS`, `ETE_TYP_SNDS`, `PSE_ACT_CAT`, `PSE_ACT_SNDS`, `PSE_SPE_SNDS`, `PSE_STJ_SNDS`, `PRS_REM_TYP`, `CPT_ENV_TYP`, `ASU_NAT`, `PRS_NAT`). Plusieurs natures de prestation récentes n'y figurent pas (libellé vide dans les agrégats) ;
- consultés et téléchargés les 7 et 8 décembre 2026 ; 2021 à 2023 et 2025 : liste des fichiers de chaque année sur le même portail (`Annee=AAAA`).

## Usage dans le site (version 0.31.0)

`outils/exercice-coordonne.mjs` lit `synthese-AAAA.tsv` (actes et forfaits des centres de santé par profession, rémunération des CPTS) et `centres-AAAA.tsv` (partage des auxiliaires entre orthoptistes, orthophonistes et pédicures-podologues) pour estimer les trois membres « centres de santé » et leur financement, selon la variante retenue de `membres-centres.tsv` ; `tests/exercice-coordonne.test.mjs` vérifie les empreintes ci-dessous et retrouve `membres-centres.tsv` et `retraits-centres.tsv`. Les autres fichiers servent aux notes de recherche (`docs/recherche/exercice-coordonne.md`, `docs/recherche/verification-open-damir.md`).

## Méthode

Les fichiers bruts (environ 1 Go compressé et 35 à 50 millions de lignes par mois) ne sont pas conservés : `lancer.sh` les télécharge en flux, calcule leur empreinte et leur taille au passage, et les fait lire par `agreger.awk`, qui produit deux agrégats par mois (voir l'en-tête du script). Un mois n'est retenu que si la taille reçue égale celle annoncée par le serveur ; le serveur coupe parfois la connexion en cours de transfert, le mois est alors repris. `consolider.py` additionne les douze mois et produit les fichiers ci-dessous.

Champ et conventions :
- **mois de traitement** de janvier à décembre 2024 (fichiers `A202401` à `A202412`) : les montants portent sur les remboursements traités en 2024, dont une petite part de soins de 2023 (colonne `SOI_ANN`) ; ce n'est pas exactement l'année de soins 2024 ;
- **centres de santé** : établissement exécutant de catégorie 2206 « Centres de santé » ; les catégories 2201 « Dispensaires ou centres de soins » et 2202 « Établissements de PMI et de planification familiale » sont gardées à part ;
- **profession** de l'exécutant : spécialité médicale (`PSE_SPE_SNDS`) si elle est renseignée (1 : généraliste ; 18 et 36 : soins dentaires, comme dans l'édition 2026 des comptes de la santé ; 6 : radiologie ; 37 et 38 : biologie et anatomo-cytopathologie ; autres : spécialistes), sinon nature d'activité (`PSE_ACT_SNDS`) ou catégorie (`PSE_ACT_CAT`) ; « non renseigné » regroupe les montants versés à la structure elle-même ;
- **montants** (euros) : `depense` = montant de la dépense « préfiltré » (`FLT_PAI_MNT`, qui exclut les lignes de C2S et les prestations pour information et évite de compter deux fois un acte) ; `depassement` et `base` = dépassement et base de remboursement des lignes de prestation de référence ; `rembourse_amo` = montant remboursé préfiltré (`FLT_REM_MNT`) ; `rembourse_c2s` = part prise en charge au titre de la complémentaire santé solidaire ; `quantite` = quantité d'actes des lignes de prestation de référence.

## Fichiers

| Fichier | Contenu |
|---|---|
| `agreger.awk`, `lancer.sh`, `consolider.py` | Scripts (agrégation en flux, téléchargement avec contrôle de taille, consolidation annuelle ; `consolider.py` prend l'année en argument facultatif, 2024 par défaut, qui fixe le nom des sorties). |
| `lister.py`, `synthetiser.py`, `membres-centres.py` | Scripts : `fichiers-AAAA.tsv` à partir des journaux de `lancer.sh` ; `synthese-AAAA.tsv` à partir de `centres-AAAA.tsv` et `natures-AAAA.tsv` (reproduit `synthese-2024.tsv` à l'identique) ; répartition des trois membres « centres » (`membres-centres.tsv`, variante retenue le 8 décembre 2026 : colonne `retenue`) et retraits par offreur (`retraits-centres.tsv`), voir §§ 8.5 et 9.4 de la note. |
| `lexique-nomenclatures.tsv` | Nomenclatures extraites du lexique officiel. |
| `fichiers-AAAA.tsv` (2021 à 2025) | Pour chaque mois : taille annoncée, taille reçue, empreinte SHA-256 du fichier `.csv.gz` téléchargé, nombre de lignes lues. |
| `centres-AAAA.tsv` (2021 à 2025) | Établissements exécutants 2201, 2202, 2206, par profession, statut juridique, nature de prestation, type d'enveloppe, année de soins. |
| `natures-AAAA.tsv` (2021 à 2025) | Toutes les natures de prestation, par groupe d'établissement exécutant (`cds`, `ville` pour exécutant sans établissement, `autre`), catégorie et statut de l'exécutant, année de soins. |
| `synthese-AAAA.tsv` (2021 à 2025) | Montants retenus pour la note (voir `docs/recherche/exercice-coordonne.md`, § 8) : actes des centres de santé (catégorie 2206) par profession, forfaits versés aux centres (rémunération spécifique, FPMT et ROSP, expérimentations), rémunération des CPTS ; dépense, dépassements, base, remboursements de l'Assurance maladie et de la C2S, parts calculées. |

Résultat de contrôle : pour chacune des cinq années, les douze fichiers mensuels (janvier à décembre ; 2025 est publiée en entier) ont été reçus en entier (taille reçue égale à la taille annoncée, vérifiée sur chaque ligne de `fichiers-AAAA.tsv`). Des transferts coupés par le serveur ont été repris par `lancer.sh` (2022 : 4 mois, 2023 : 2 mois, 2025 : 2 mois et un lien introuvable, repris). Aucune nature de prestation correspondant à l'ACI des maisons de santé n'a été trouvée.

| Année | Lignes lues | Go compressés |
|---|---|---|
| 2021 | 413 405 170 | 10,61 |
| 2022 | 423 708 016 | 11,21 |
| 2023 | 431 637 485 | 11,31 |
| 2024 | 442 809 171 | 11,56 |
| 2025 | 412 366 794 | 11,01 |

Vérifications de non-régression : `consolider.py` modifié (année en argument) redonne, sur les agrégats mensuels de 2021, des fichiers identiques octet pour octet à ceux de la version précédente ; les agrégats mensuels de 2024 n'ayant pas été conservés, 2024 n'a pas été relancé (ses fichiers sont inchangés). `synthetiser.py` appliqué à `centres-2024.tsv` et `natures-2024.tsv` redonne `synthese-2024.tsv` à l'identique. Les codes des natures 4379, 4380, 1173, 1145, 1146, 1180, 1181, 1148, 1195, 1640 et 1927 existent chaque année de 2021 à 2025.

Empreintes SHA-256 des fichiers produits (7 et 8 décembre 2026) :

- `agreger.awk` : `4fbea2e5bfcb24405af2f45e4361854cef74c822dd210add6254841451a52657` ;
- `lancer.sh` : `23a3174512dce1a680fb2d1aafc2a8b8d68867bdd0524f353de295dcd57b8f63` ;
- `consolider.py` : `bc041dee8c7fba658b3d5293f5b88dd8f054e9ae43a251e016717102aeb83dcb` ;
- `lister.py` : `d62ec8333a84fcedd046342d790e696e1d14ab52ef4e388cac05e3099d8b04db` ;
- `synthetiser.py` : `78613a1e5b589827eeb12991c6dec1b151e8c7b9e46d7969e4b9483b7b1a5371` ;
- `membres-centres.py` : `384a79828aeba1b1e20e70cb4b20caaeafa7974ccadbb9ac9f115c54f0a77c9a` ;
- `lexique-nomenclatures.tsv` : `c5a5e0f2f307ed0740b230d1c4270d0f6dcd3a5e071eb909f3c23e87a1b9c74d` ;
- `fichiers-2021.tsv` : `366dff791a6fbc08c216e37093d48398d4ca9a5c0b1972cf299123db33433eed` ;
- `fichiers-2022.tsv` : `328c82b26f7df94df1a515fe4a8f19ff7f8b20bff168ca875941879c77fd7292` ;
- `fichiers-2023.tsv` : `b815b4f76ac2926a14e4772215c4a4529bf1bf170ab417989ca489c6dbe3407a` ;
- `fichiers-2024.tsv` : `33b280ecea567bfa889c88fc9c219cd6035217436a3dcfe59fd8b5d070340432` ;
- `fichiers-2025.tsv` : `5f1513f6a8eb98ce1f233f19c51fd3ae418767e3d7d062dec67a902c2ad944cd` ;
- `centres-2021.tsv` : `a07fc73abf3d35f7715cd1f4f4266b669b05a1c694995ef9381728f6d75e2982` ;
- `centres-2022.tsv` : `b404afe56565d37a61f7aab2cd59799106509446cc4ed1db1e1ad7e5d3ab0fa9` ;
- `centres-2023.tsv` : `2c02818b06edfa6facffcd46c77b28a103dcf99b65f5f41544ecf656d53645c5` ;
- `centres-2024.tsv` : `5f37cecbb304c6a00f2932aa95830be8104ce5f5725a2e96c5ed5c5b7b2eff26` ;
- `centres-2025.tsv` : `e7226ba8ffa5f8c2accec06eb49bc655707bd18af5a912cfe9233fd3254a8dc4` ;
- `natures-2021.tsv` : `69fd251c8999d088acb0305d64d9c9733bedec1e53cd798b87d13f68b663bac9` ;
- `natures-2022.tsv` : `175afb1c4fedb52db0333a27082c18690c33eee0e09216e361658f91adbf4c4a` ;
- `natures-2023.tsv` : `73f298c96e7bfd0d9c26966bbdd35d2db59f841509d66c68d9d03aef4ccb901d` ;
- `natures-2024.tsv` : `8a95572d88e2e70436b6721465a0ef0cd31fc1e0abc9f67a70a0ac17eb637ffa` ;
- `natures-2025.tsv` : `5cd207c59aae7c8233445059e9464e185fb725194872472b41a9f20135962f79` ;
- `synthese-2021.tsv` : `ff380b01c5c012c1c8d94320dc5c2ed8c0dbdc2326a167f35702111cccb97edf` ;
- `synthese-2022.tsv` : `dc6b32aa0151a376dfe4a09181c108430626fa2804dff1e985052a43f20928f7` ;
- `synthese-2023.tsv` : `a7c594942f7c01d6ea85518e65113e101f65df4abe2fec0087585dfe4c0c2d78` ;
- `synthese-2024.tsv` : `5507b16718391fb310eb7c9c7a1e3969c7c12296cb42f0c1622ec614d104b558` ;
- `synthese-2025.tsv` : `5124e43a05be81aae51cdd1dd1cfd5572b1022f11d306a87cef1f07dcc9705d6` ;
- `membres-centres.tsv` : `074df802d08ab8594451357f0b201006ddbe7a614aafa33d41d1ff8a9058c7a6`  ;
- `retraits-centres.tsv` : `11cdddcf833e15fe4b18a631aa4f5880e9188b5c38bd7ea2865a3ab239ca457c`.

## Rémunération des CPTS par exercice (8 décembre 2026)

`cpts-annee-soins.py` relit les agrégats `natures-2021.tsv` à `natures-2025.tsv` (aucun nouveau téléchargement) et écrit `cpts-annee-soins.tsv` : montant remboursé par l'Assurance maladie pour la nature 1927 « Rémunération CPTS », toutes catégories d'exécutant, par année de soins (exercice de rattachement du forfait) et par année de traitement. Les totaux par année de traitement retrouvent la ligne `remuneration_cpts_1927` de `synthese-AAAA.tsv`. Usage : `docs/recherche/aci-structures.md`, § 1.2.

- `cpts-annee-soins.py` : `89837b8f12e028fd525688525e8c90604224b3cbf3dfb485c87bccb79e58e751` ;
- `cpts-annee-soins.tsv` : `34c0c10b7f39e6c478c1f7c657857b6ff514ff9fcedf87f2efbb8c4c0789f276`.
