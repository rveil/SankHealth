# Open DAMIR — dictionnaire des variables

Les 55 variables des fichiers mensuels de 2024, dans l'ordre de la ligne d'en-tête. Libellés : lexique officiel (`Lexique_open-DAMIR.xls`, 2021), onglet « Variables ordre alphabétique ». Les nomenclatures reprises dans `lexique-nomenclatures.tsv` sont signalées.

| N° | Variable | Libellé | Nomenclature reprise |
|---|---|---|---|
| 1 | `FLX_ANN_MOI` | Année et mois de traitement |  |
| 2 | `ORG_CLE_REG` | Région de l'organisme de liquidation |  |
| 3 | `AGE_BEN_SNDS` | Tranche d'âge du bénéficiaire au moment des soins |  |
| 4 | `BEN_RES_REG` | Région de résidence du bénéficiaire |  |
| 5 | `BEN_CMU_TOP` | Top bénéficiaire CMU-C (C2S) |  |
| 6 | `BEN_QLT_COD` | Qualité du bénéficiaire |  |
| 7 | `BEN_SEX_COD` | Sexe du bénéficiaire |  |
| 8 | `DDP_SPE_COD` | Discipline de prestation de l'établissement exécutant |  |
| 9 | `ETE_CAT_SNDS` | Catégorie de l'établissement exécutant | oui (46 codes) |
| 10 | `ETE_REG_COD` | Région d'implantation de l'établissement exécutant |  |
| 11 | `ETE_TYP_SNDS` | Type de l'établissement exécutant | oui (7 codes) |
| 12 | `ETP_REG_COD` | Région d'implantation de l'établissement prescripteur |  |
| 13 | `ETP_CAT_SNDS` | Catégorie de l'établissement prescripteur |  |
| 14 | `MDT_TYP_COD` | Mode de traitement de l'établissement exécutant |  |
| 15 | `MFT_COD` | Mode de fixation des tarifs de l'établissement exécutant |  |
| 16 | `PRS_FJH_TYP` | Type de prise en charge du forfait journalier |  |
| 17 | `PRS_ACT_COG` | Coefficient global |  |
| 18 | `PRS_ACT_NBR` | Dénombrement |  |
| 19 | `PRS_ACT_QTE` | Quantité |  |
| 20 | `PRS_DEP_MNT` | Montant du dépassement |  |
| 21 | `PRS_PAI_MNT` | Montant de la dépense |  |
| 22 | `PRS_REM_BSE` | Base de remboursement |  |
| 23 | `PRS_REM_MNT` | Montant versé ou remboursé |  |
| 24 | `FLT_ACT_COG` | Coefficient global préfiltré |  |
| 25 | `FLT_ACT_NBR` | Dénombrement préfiltré |  |
| 26 | `FLT_ACT_QTE` | Quantité préfiltrée |  |
| 27 | `FLT_PAI_MNT` | Montant de la dépense préfiltré |  |
| 28 | `FLT_DEP_MNT` | Montant du dépassement préfiltré |  |
| 29 | `FLT_REM_MNT` | Montant versé ou remboursé préfiltré |  |
| 30 | `SOI_ANN` | Année de soins |  |
| 31 | `SOI_MOI` | Mois de soins |  |
| 32 | `ASU_NAT` | Nature d'assurance | oui (12 codes) |
| 33 | `ATT_NAT` | Nature de l'accident du travail |  |
| 34 | `CPL_COD` | Complément d'acte |  |
| 35 | `CPT_ENV_TYP` | Type d'enveloppe | oui (10 codes) |
| 36 | `DRG_AFF_NAT` | Nature du destinataire du règlement (affinée) |  |
| 37 | `ETE_IND_TAA` | Indicateur TAA privé / public |  |
| 38 | `EXO_MTF` | Motif d'exonération du ticket modérateur |  |
| 39 | `MTM_NAT` | Modulation du ticket modérateur |  |
| 40 | `PRS_NAT` | Nature de prestation | oui (1080 codes) |
| 41 | `PRS_PPU_SEC` | Secteur privé / public |  |
| 42 | `PRS_REM_TAU` | Taux de remboursement |  |
| 43 | `PRS_REM_TYP` | Type de remboursement | oui (13 codes) |
| 44 | `PRS_PDS_QCP` | Qualificatif parcours de soins |  |
| 45 | `EXE_INS_REG` | Région du professionnel exécutant |  |
| 46 | `PSE_ACT_SNDS` | Nature d'activité du professionnel exécutant | oui (14 codes) |
| 47 | `PSE_ACT_CAT` | Catégorie de l'exécutant | oui (11 codes) |
| 48 | `PSE_SPE_SNDS` | Spécialité médicale du professionnel exécutant | oui (27 codes) |
| 49 | `PSE_STJ_SNDS` | Statut juridique du professionnel exécutant | oui (4 codes) |
| 50 | `PRE_INS_REG` | Région du professionnel prescripteur |  |
| 51 | `PSP_ACT_SNDS` | Nature d'activité du professionnel prescripteur |  |
| 52 | `PSP_ACT_CAT` | Catégorie du prescripteur |  |
| 53 | `PSP_SPE_SNDS` | Spécialité médicale du professionnel prescripteur |  |
| 54 | `PSP_STJ_SNDS` | Statut juridique du professionnel prescripteur |  |
| 55 | `ETB_DCS_MCO` | (absente du lexique de 2021 ; valeur « Z » dans les lignes lues) |  |

Il n'existe dans Open DAMIR aucune variable « rémunération forfaitaire » : chaque forfait est une **nature de prestation** (`PRS_NAT`), versée soit au professionnel (catégorie et statut de l'exécutant renseignés), soit à une structure (catégorie de l'exécutant 0 « établissement », statut 2 « salarié » ou 9). Le tableau du § 9 de `docs/recherche/exercice-coordonne.md` recense les natures forfaitaires de 2024.
