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

## Spécialités des médecins (13 décembre 2026, version 0.58.0)

Objet : mesurer, par spécialité de l'exécutant, le taux de remboursement de la Sécurité sociale (montant remboursé ÷ base de remboursement) et la part exonérée, pour le financement propre de chaque spécialité (`data/secteurs.json`, champ `remboursement` des nœuds ; méthode : `docs/lots/medecins-secteurs.md`, § 13).

- `agreger-specialites.awk` (lancé par `lancer.sh`, variable `AWKSCRIPT`) : lignes dont l'exécutant est un médecin (`PSE_ACT_CAT` 1) seulement ; agrégat A par année de soins (année du mois de traitement, « avant », « apres »), groupe d'établissement exécutant (`ville` : exécutant sans établissement, `ETE_CAT_SNDS` 9999 ; `cds` ; `autre`), type d'établissement, spécialité (`PSE_SPE_SNDS`) et statut juridique de l'exécutant, motif d'exonération (`EXO_MTF`), nature d'assurance (`ASU_NAT`), type de remboursement, top C2S et taux de remboursement (`PRS_REM_TAU`) ; agrégat B par nature de prestation (non conservé).
- `consolider-specialites.py DOSSIER ANNEE` : écrit `specialites-ANNEE.tsv` (montants : dépense préfiltrée, dépassement, base et quantité des lignes de prestation de référence, remboursement préfiltré, C2S, AME, part complémentaire de l'ACS ; voir l'en-tête du script).
- Fichiers lus : les douze mois de 2021 à 2025, téléchargés le 13 décembre 2026 ; leurs empreintes SHA-256 sont **identiques**, mois par mois, à celles de `fichiers-2021.tsv` à `fichiers-2025.tsv`. Le serveur a refusé de nombreuses demandes (« Veuillez revenir plus tard, trop d'utilisateurs connectés pour les téléchargements », refus du site) ; les mois ont été repris jusqu'à réception complète. Une année sans agrégat serait interpolée entre les années mesurées qui l'encadrent (statut « estimé »).
- Lexique : `Lexique_open-DAMIR.xls` relu le 13 décembre 2026 (même empreinte que ci-dessus) pour les motifs d'exonération (`EXO_MTF` : 41 à 46, affections de longue durée ; 0, sans objet ; 99, valeur inconnue, absente des lignes de cabinets retenues).

Champ retenu (`outils/importer-secteurs.mjs`, fonction `damir`) : exécutant sans établissement (cabinet), statut libéral (`PSE_STJ_SNDS` 1), soins de l'année de traitement. Remboursement de la Sécurité sociale : remboursement préfiltré (régimes de base, forfaits compris) plus complémentaire santé solidaire, moins AME et part complémentaire de l'ACS (nulles sur ce champ). La nomenclature des spécialités d'Open DAMIR est regroupée (27 codes) : pas de code pour la radiothérapie, la chirurgie orthopédique est confondue avec toute la chirurgie (code 4), la médecine générale avec les médecins à expertise particulière.

Résultats (taux de la Sécurité sociale ; entre parenthèses, part de la base remboursée à 100 %) :

| Membre (codes) | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---|---|---|---|
| Ophtalmologie (15) | 0,765 (20 %) | 0,768 (21 %) | 0,771 (22 %) | 0,758 (22 %) | 0,753 (23 %) |
| Cardiologie (3) | 0,919 (60 %) | 0,921 (61 %) | 0,922 (62 %) | 0,919 (63 %) | 0,916 (64 %) |
| Gynécologie (7) | 0,821 (28 %) | 0,822 (27 %) | 0,820 (26 %) | 0,814 (26 %) | 0,811 (25 %) |
| Psychiatrie (33) | 0,861 (44 %) | 0,865 (44 %) | 0,859 (42 %) | 0,862 (43 %) | 0,867 (44 %) |
| ORL (11) | 0,809 (17 %) | 0,807 (16 %) | 0,808 (16 %) | 0,801 (17 %) | 0,802 (18 %) |
| Pédiatrie (12) | 0,849 (28 %) | 0,846 (27 %) | 0,845 (25 %) | 0,849 (25 %) | 0,873 (34 %) |
| Dermatologie (5) | 0,764 (10 %) | 0,768 (11 %) | 0,771 (11 %) | 0,766 (12 %) | 0,764 (12 %) |
| Anesthésie (2) | 0,846 (31 %) | 0,842 (29 %) | 0,841 (30 %) | 0,832 (30 %) | 0,837 (31 %) |
| Toute la chirurgie (4), non appliqué | 0,861 (32 %) | 0,856 (31 %) | 0,857 (32 %) | 0,849 (32 %) | 0,848 (32 %) |
| Imagerie (6) | 0,849 (45 %) | 0,851 (45 %) | 0,853 (46 %) | 0,850 (47 %) | 0,849 (48 %) |
| Autres spécialités | 0,884 (43 %) | 0,884 (43 %) | 0,885 (44 %) | 0,882 (44 %) | 0,882 (45 %) |
| Généralistes (1) | 0,861 (46 %) | 0,851 (42 %) | 0,847 (41 %) | 0,839 (41 %) | 0,831 (41 %) |

Contrôle avec la DREES (dépense des cabinets libéraux d'Open DAMIR en 2025 ÷ trois secteurs de la ligne de la spécialité, fiche 12, tableau 2) : de 0,88 à 1,05 pour l'ophtalmologie, la gynécologie, la psychiatrie, l'ORL, la pédiatrie et la dermatologie ; 0,81 pour l'anesthésie ; **0,71 pour la cardiologie** (champ différent : médecine vasculaire, consultations en établissement ; taux appliqué sous réserve) ; **2,02 pour la chirurgie** comparée à la seule chirurgie orthopédique (taux non appliqué). La part des dépassements dans les honoraires concorde avec le tableau 5 de la fiche (par exemple gynécologie 31,2 % contre 30,2 %, cardiologie 9,0 % contre 8,7 %).

Empreintes SHA-256 (13 décembre 2026) :

- `agreger-specialites.awk` : `434924d7a6338166495068a1667fcbad3c0b047877d27642304cf9c99edb7e3a` ;
- `consolider-specialites.py` : `55063e72f4c706fed41779161fe4df089160ec29cdbf8ceff79d158d48754563` ;
- `specialites-2021.tsv` : `658cfbb0ae8eeb1b77d92e8b7cc11ef11a2c8dc09f70e59505b606c178d253ce` ;
- `specialites-2022.tsv` : `e8c423406c884ea8696c6a2381eab654dd48733fad5114e1ea52176800491d56` ;
- `specialites-2023.tsv` : `71c2369ccfdde64691b50464fa97f46800d811621df101bdb86c3bed764e37dd` ;
- `specialites-2024.tsv` : `400953836ab7df4a9b6ad3d535f0a769c2cb6450b2343218271c58affc06d2a4` ;
- `specialites-2025.tsv` : `9692edaf7e0e98869d1a148b123f0c4e078d6933fee41cd3579f16f1c2152f8e`.

### Forfaits et contrats des médecins (version 0.61.0)

Décision de l'auteur du 13 décembre 2026 : le taux de remboursement porte sur les actes seuls ; les forfaits et contrats de chaque spécialité, versés entièrement par la Sécurité sociale, sont comptés à part. Ils sont isolés par la nature de prestation, dans l'agrégat B d'`agreger-specialites.awk` (lignes des médecins par année de soins, groupe d'établissement, spécialité, statut et nature), consolidé par `consolider-natures-medecins.py DOSSIER ANNEE` en `natures-medecins-ANNEE.tsv` (cabinets et centres de santé seulement ; mêmes montants que `specialites-ANNEE.tsv`).

- Natures retenues comme forfaits (liste `NATURES_FORFAITS` d'`outils/importer-secteurs.mjs`, libellés du lexique) : ROSP (1145, 1146, 1180, 1181), forfait patientèle médecin traitant (1173), forfait structure (1178, 1179), rémunération forfaitaire de suivi (1148), praticiens territoriaux (1150), certificat de décès (1169), aide maternité, paternité, adoption (1177), fonds pour l'innovation (1195), aides à l'installation et contrats démographiques (1640, 1646, 1647), forfaits IVG (1981, 3329), régulation et permanence des soins (1991 à 1999), primes de responsabilité civile et d'accréditation des spécialistes (4396, 4397). Les majorations et forfaits soumis au ticket modérateur (forfait pédiatrique, forfait de sécurité dermatologique, forfait de surveillance médicale…) restent avec les actes, comme les natures sans libellé dans le lexique de 2021 (par exemple 1088, 1048, 1066, versées à 100 % ; en 2021, 1928, 1929 et 1962, vraisemblablement liées à la covid-19).
- Forfaits versés dans l'année de traitement, quelle que soit l'année de soins (la ROSP et le forfait structure sont payés l'année suivante, année de soins « avant ») ; actes : soins de l'année, natures hors forfaits.
- Taux des actes = remboursement de la Sécurité sociale ÷ base, natures forfaitaires exclues ; part des forfaits = forfaits ÷ (dépense des actes + forfaits).

| Membre | Taux des actes 2021 / 2024 / 2025 | Part des forfaits 2021 / 2024 / 2025 |
|---|---|---|
| Ophtalmologie | 0,764 / 0,757 / 0,752 | 0,4 / 0,4 / 0,3 % |
| Cardiologie | 0,918 / 0,918 / 0,915 | 2,5 / 2,1 / 2,1 % |
| Gynécologie | 0,816 / 0,808 / 0,805 | 2,7 / 2,8 / 2,9 % |
| Psychiatrie | 0,860 / 0,860 / 0,865 | 1,2 / 1,5 / 1,5 % |
| ORL | 0,807 / 0,800 / 0,801 | 1,1 / 0,9 / 0,9 % |
| Pédiatrie | 0,846 / 0,843 / 0,868 | 3,9 / 4,5 / 4,4 % |
| Dermatologie | 0,763 / 0,764 / 0,763 | 1,5 / 1,3 / 1,2 % |
| Anesthésie | 0,843 / 0,826 / 0,830 | 3,7 / 4,5 / 4,7 % |
| Imagerie | 0,849 / 0,850 / 0,849 | 0,3 / 0,4 / 0,4 % |
| Autres spécialités | 0,881 / 0,879 / 0,880 | 2,7 / 2,4 / 2,2 % |
| Généralistes | 0,845 / 0,820 / 0,812 | 16,8 / 17,6 / 17,0 % |

Forfaits des généralistes en cabinet : 1,55 Md€ (2021) à 1,72 Md€ (2025).

Empreintes SHA-256 (13 décembre 2026) :

- `consolider-natures-medecins.py` : `db9aa32c4294a2518845ceaf0ed599ad081e06100d9c946d3113e67d47e4e2ac` ;
- `natures-medecins-2021.tsv` : `fe2501a467951a51067686c30fceafbbd1e88c898250f58b6be98ce1deb6e842` ;
- `natures-medecins-2022.tsv` : `7fcccec3517d7b243b9abb46e6276f1545e692e919ed7f4e845845949af5b2a1` ;
- `natures-medecins-2023.tsv` : `c999dbcda9a21ce2230162c403371363402e3261a291230771da1c30bbdf8689` ;
- `natures-medecins-2024.tsv` : `5fb6a4192e8766c8438a3c6f6bdae72d604ad82599048d865db6a57a11453a48` ;
- `natures-medecins-2025.tsv` : `ad5327dfe736de13792f6a997fc03ad7647271fdc4d4dbb0221d2b03d7bfcfce`.

## Infirmiers en pratique avancée (19 décembre 2026 ; sous-bloc « IPA libérales », outils/importer-ipa.mjs)

`ipa.py` lit `natures-AAAA.tsv` (2021 à 2025, déjà dans le dépôt : aucun nouveau téléchargement) et écrit `ipa-2021-2025.tsv` : les deux natures de prestation dont le libellé du lexique contient « pratique avancée », 3130 « PRATIQUE AVANCEE INFIRMIER PAI » et 3129 « PRATIQUE AVANCEE INFIRMIER MIP », par année de traitement, groupe d'établissement exécutant, catégorie et statut juridique de l'exécutant (montants de `consolider.py`). Les deux natures figurent déjà dans le lexique de juillet 2021 et dans les remboursements traités en 2021, dont des soins de 2020. Aucune autre nature n'est propre aux IPA (une IPA qui facture des actes infirmiers ordinaires n'est pas repérable : la nature d'activité de l'exécutant ne distingue pas la pratique avancée).

| Année de traitement | Cabinets (infirmier libéral) : dépense / base / remboursé (M€) | Centres de santé : dépense (M€) | Établissements : dépense (M€) |
|---|---|---|---|
| 2021 | 0,75 / 0,65 / 0,68 | 0,06 | 0,40 |
| 2022 | 2,67 / 2,40 / 2,39 | 0,26 | 1,63 |
| 2023 | 5,95 / 5,18 / 5,33 | 0,64 | 4,32 |
| 2024 | 10,65 / 9,35 / 9,42 | 1,20 | 7,77 |
| 2025 | 19,10 / 17,03 / 16,72 | 2,33 | 11,43 |

Remboursé : remboursement préfiltré de la Sécurité sociale (régimes de base), hors complémentaire santé solidaire (0,16 M€ en 2025 en cabinet). Établissements : exécutant de catégorie « établissement » hors centres de santé (consultations externes facturées par l'établissement, vraisemblablement d'IPA salariées).

Empreintes SHA-256 (19 décembre 2026) : `ipa.py` : `a66a0bbb75ef2ebf5938e2e18ca4427268e8f23dd110035df8ddc4df188e0eb2` ; `ipa-2021-2025.tsv` : `88489cf4d5051582e4f0e0a7a92bd7d65b51d62a10b5ae4b3adb3515cbf9063f`.
