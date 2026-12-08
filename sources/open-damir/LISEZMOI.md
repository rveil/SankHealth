# Open DAMIR (Assurance Maladie) — agrégats sur les centres de santé et les rémunérations de structure, 2024

Open DAMIR est la base « complète » des dépenses de l'Assurance maladie inter-régimes, publiée en données ouvertes par la Cnam (Licence Ouverte / Etalab 2.0), un fichier par mois de traitement (remboursement). L'usage en a été confirmé par l'auteur le 7 décembre 2026 ; aucune donnée du SNDS n'est utilisée.

- Portail : https://open-data-assurance-maladie.ameli.fr/depenses/download.php?Dir_Rep=Open_DAMIR&Annee=2024 (liste des fichiers ; les liens de téléchargement portent un jeton de session) ;
- lexique : https://open-data-assurance-maladie.ameli.fr/depenses/download.php?Dir_Rep=Open_DAMIR&Annee=Lexique, fichier `Lexique_open-DAMIR.xls` (dernière modification indiquée : 1er juillet 2021), SHA-256 `246ccc7586d6a003f2372322fd53827e0f9c94fb47ecc4b2de9343b3e9309cd5` ; les nomenclatures utiles en sont reprises dans `lexique-nomenclatures.tsv` (variables `ETE_CAT_SNDS`, `ETE_TYP_SNDS`, `PSE_ACT_CAT`, `PSE_ACT_SNDS`, `PSE_SPE_SNDS`, `PSE_STJ_SNDS`, `PRS_REM_TYP`, `CPT_ENV_TYP`, `ASU_NAT`, `PRS_NAT`). Plusieurs natures de prestation récentes n'y figurent pas (libellé vide dans les agrégats) ;
- consultés et téléchargés le 7 décembre 2026.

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
| `agreger.awk`, `lancer.sh`, `consolider.py` | Scripts (agrégation en flux, téléchargement avec contrôle de taille, consolidation annuelle). |
| `lexique-nomenclatures.tsv` | Nomenclatures extraites du lexique officiel. |
| `fichiers-2024.tsv` | Pour chaque mois : taille annoncée, taille reçue, empreinte SHA-256 du fichier `.csv.gz` téléchargé, nombre de lignes lues. |
| `centres-2024.tsv` | Établissements exécutants 2201, 2202, 2206, par profession, statut juridique, nature de prestation, type d'enveloppe, année de soins. |
| `natures-2024.tsv` | Toutes les natures de prestation, par groupe d'établissement exécutant (`cds`, `ville` pour exécutant sans établissement, `autre`), catégorie et statut de l'exécutant, année de soins. |
| `synthese-2024.tsv` | Montants retenus pour la note (voir `docs/recherche/exercice-coordonne.md`, § 8) : actes des centres de santé (catégorie 2206) par profession, forfaits versés aux centres (rémunération spécifique, FPMT et ROSP, expérimentations), rémunération des CPTS ; dépense, dépassements, base, remboursements de l'Assurance maladie et de la C2S, parts calculées. |

Résultat de contrôle : les douze fichiers de 2024 ont été reçus en entier (taille reçue égale à la taille annoncée), soit 442 809 171 lignes et 11,56 Go compressés. Aucune nature de prestation correspondant à l'ACI des maisons de santé n'a été trouvée.

Empreintes SHA-256 des fichiers produits (7 et 8 décembre 2026) :

- `agreger.awk` : `4fbea2e5bfcb24405af2f45e4361854cef74c822dd210add6254841451a52657` ;
- `lancer.sh` : `23a3174512dce1a680fb2d1aafc2a8b8d68867bdd0524f353de295dcd57b8f63` ;
- `consolider.py` : `d276793e88003e13279f0051b2724c111f3e99d1a6f3b8b83a18b8bc07f6c6c8` ;
- `lexique-nomenclatures.tsv` : `c5a5e0f2f307ed0740b230d1c4270d0f6dcd3a5e071eb909f3c23e87a1b9c74d` ;
- `fichiers-2024.tsv` : `33b280ecea567bfa889c88fc9c219cd6035217436a3dcfe59fd8b5d070340432` ;
- `centres-2024.tsv` : `5f37cecbb304c6a00f2932aa95830be8104ce5f5725a2e96c5ed5c5b7b2eff26` ;
- `natures-2024.tsv` : `8a95572d88e2e70436b6721465a0ef0cd31fc1e0abc9f67a70a0ac17eb637ffa` ;
- `synthese-2024.tsv` : `5507b16718391fb310eb7c9c7a1e3969c7c12296cb42f0c1622ec614d104b558`.
