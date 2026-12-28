# Insee — Ésane 2023 et tableau des entrées-sorties 2023 — extraits

Extraits, sans modification des valeurs, de fichiers publiés par l'Insee sur `www.insee.fr`, téléchargés le 8 décembre 2026 par requête HTTPS directe. Ils servent au contrôle des profils d'emploi (`outils/profils-emploi.mjs`, `data/emploi.json`) et à la part importée des médicaments (`data/emploi.json`, `parts_importees`, source `insee_tes_2023`).

## `esane-2023-caracteristiques-extrait.csv`

- publication : « Principales caractéristiques des entreprises en 2023 » (Ésane 2023, année 2023), parue le 18 septembre 2025 ;
- page : https://www.insee.fr/fr/statistiques/8611562 ; fichier : https://www.insee.fr/fr/statistiques/fichier/8611562/DD_esane23m23ep_caracteristiques.xlsx ;
- empreinte SHA-256 du fichier téléchargé : `566d44b2d794e1432e328ac5fcaa1e74499db3d0ea45222a43df16938d7de8b7` ;
- contenu de l'extrait : ligne d'en-tête (ligne 12 de la feuille `princ_caract`) et lignes des sous-classes utilisées (4773Z, 4774Z, 4778A, 8610Z, 8621Z, 8622 et ses trois sous-classes, 8623Z, 8690A, 8690B, 8690D, 8690E), précédées de leur numéro de ligne dans la feuille ; valeurs en millions d'euros, effectifs en ETP ; séparateur « ; » ;
- empreinte SHA-256 de l'extrait : `a14c9d514700a80530a7a006e768f414a305e46483574a9603978da8afc5a601`.

## `esane-2023-cr-groupes-extrait.csv`

- publications : « Compte de résultat des entreprises en 2023 — Secteur Q — Santé humaine et action sociale » (https://www.insee.fr/fr/statistiques/8611630) et « — Secteur G — Commerce ; réparation d'automobiles et de motocycles » (https://www.insee.fr/fr/statistiques/8611612), parues le 18 septembre 2025 ;
- fichiers : `CR_NV_25_Sante_humaine_action_sociale_niveau_groupe_23m23.xlsx` (SHA-256 `cca88344d476279b89926ce41b9f6564e9f472b894342a6e56fab717dfc26ffa`) et `CR_NV_16_Commerce_reparation_d_automobiles_et_de_motocycles_niveau_groupe_23m23.xlsx` (SHA-256 `22560e93d7a5c4bbe6e30b572639da9bae38b079432979a882d27811f822c75d`), sous `https://www.insee.fr/fr/statistiques/fichier/<page>/` ;
- contenu de l'extrait : toutes les lignes du compte de résultat (à partir de la ligne 7, en-tête des groupes), pour les colonnes des groupes 861, 862 et 869 (secteur Q) puis 464 et 477 (secteur G), précédées du numéro de ligne ; en millions d'euros ;
- empreinte SHA-256 de l'extrait : `24008e31499e902dcf33dc301ecbbaffbbd1386eb87ac3f4b9ce94363dc7e9bf`.

Contrôle du 8 décembre 2026 : les 130 valeurs d'entrée recopiées dans `outils/profils-emploi.mjs` (`ESANE` : chiffre d'affaires, valeur ajoutée, frais de personnel, EBE, résultat courant avant impôts, ETP, numéro de ligne ; `GROUPES` : postes b, c, e, f, g, locations, crédit-bail, h, i, j, k, m, n, EBE) sont identiques aux cellules des fichiers. Seul écart, de libellé : la sous-classe 8622 s'intitule « Activité des médecins spécialistes » ; le script y ajoute « (8622A à C) ».

## Ésane 2021, 2022 et 2024 (version 0.92)

Une structure par année pour l'emploi de l'argent (`outils/profils-emploi.mjs`). Extraits produits par `python3 -I outils/extraire-esane.py`, au format de ceux de 2023 (le script reproduit ces derniers à l'identique) ; fichiers téléchargés le 28 décembre 2026 sous `https://www.insee.fr/fr/statistiques/fichier/<page>/`.

| Année | Fichier (page) | Fichier : SHA-256 | Extrait : SHA-256 |
|---|---|---|---|
| 2021 | `DD_esane21ep_caracteristiques.xlsx` (8241021) | `02b9f6ac9f62d4d9456fc42ee455d4a6c32b029080cede44c302155f47f2e457` | `esane-2021-caracteristiques-extrait.csv` : `432f8bcb83f3c2918690c4a54c661485e13b7ad1465382eb5ad836b3f7f754f6` |
| 2021 | `CR_NV_25_Sante_humaine_action_sociale_niveau_groupe_2021.xlsx` (8241420) | `2d02eaa7439c89a78c68a28bdbdd6a06f667e2352ef972ca9b74ca987b39c244` | `esane-2021-cr-groupes-extrait.csv` : `39b50cacd35a9b28de88e1c95dad62749efdea219d18735ece18a44ed713bd41` |
| 2021 | `CR_NV_16_Commerce_reparation_d_automobiles_et_de_motocycles_niveau_groupe_2021.xlsx` (8241404) | `0da1beec5e98c2a751833178238c358b5284a4065c26f0b8201f5340d9559afa` | `esane-2021-cr-groupes-extrait.csv` : `39b50cacd35a9b28de88e1c95dad62749efdea219d18735ece18a44ed713bd41` |
| 2022 | `DD_esane22m23ep_caracteristiques.xlsx` (8611562) | `1e4d739f419f18e315e51d84b15c1fadca84e22b1a9b9229a53948abccd2a3d7` | `esane-2022-caracteristiques-extrait.csv` : `c545b61b8ccaa25c9fee5d5ba084efd9bb057ef818ccda81f1d08eb6bef5d611` |
| 2022 | `CR_NV_25_Sante_humaine_action_sociale_niveau_groupe_22m23.xlsx` (8611630) | `ae4d6b3166a84e4312b8c326fdac6e0bd0eac01a1aff80aa5a0d0a0ab4c150fe` | `esane-2022-cr-groupes-extrait.csv` : `9f506467b19f1de4ef12bf8e51b5b1b62e22263bd4f5edca71df651b66a4cc4a` |
| 2022 | `CR_NV_16_Commerce_reparation_d_automobiles_et_de_motocycles_niveau_groupe_22m23.xlsx` (8611612) | `667aa3d634a85e7192cdfe4489d82dc44a4542763de08074de1c90d71c4e380d` | `esane-2022-cr-groupes-extrait.csv` : `9f506467b19f1de4ef12bf8e51b5b1b62e22263bd4f5edca71df651b66a4cc4a` |
| 2024 | `DD_esane24m24ep_caracteristiques.xlsx` (9034734) | `bc3b3b9a740e3e26bb52e81d7990e8fc78d7a9c868a0ba9e2e26db75195f5df5` | `esane-2024-caracteristiques-extrait.csv` : `d3739ba628a25e13a8bad6f868878b883da931c5a8e1be90bccbb28c3f76f8a4` |
| 2024 | `CR_NV_25_Sante_humaine_action_sociale_niveau_groupe_24m24.xlsx` (9034802) | `1bdfdff94c28e702e52551abb0c46d80466dabd8413b0fd60ee0048eeddd37a0` | `esane-2024-cr-groupes-extrait.csv` : `9434513e2be6cb1ea5094ee4a455bda4bc388530e3880f5ac2d0177fa991caf9` |
| 2024 | `CR_NV_16_Commerce_reparation_d_automobiles_et_de_motocycles_niveau_groupe_24m24.xlsx` (9034784) | `3e8a9ef50f8be9b8b4ac307d0b520e838eb2d5c31ee5bed5254bed5fcb994d1e` | `esane-2024-cr-groupes-extrait.csv` : `9434513e2be6cb1ea5094ee4a455bda4bc388530e3880f5ac2d0177fa991caf9` |

Données de 2021 : celles de l'édition 2022 (champ des entreprises) ; de 2022 : celles de l'édition 2023 ; de 2024 : l'édition 2024. L'édition 2024 révise aussi 2023 (`23m24`, chiffre d'affaires des laboratoires et des articles médicaux et orthopédiques relevé de 4 %, activités hospitalières abaissées de 1,4 %, autres sous-classes inchangées à 0,2 % près) : l'année 2023 garde les valeurs de l'édition 2023, déjà contrôlées. Le classeur du compte de résultat de 2021 contient des feuilles de brouillon : seule la feuille « resultat » est lue. Laboratoires : le résultat courant de 2021 et de 2022 dépasse l'excédent brut d'exploitation (produits financiers) ; il est borné à l'excédent brut.

## `tes-38-2023-produit-cf-extrait.txt`

- publication : « Tableaux de synthèse : TES et TEE en 2025 » (comptes nationaux annuels, base 2020), parue le 5 août 2026 ;
- page : https://www.insee.fr/fr/statistiques/8988861 ; fichier : https://www.insee.fr/fr/statistiques/fichier/8988861/TES_38_2023_fr.xlsx (tableau des entrées-sorties 2023, niveau 38, en millions d'euros) ;
- empreinte SHA-256 du fichier téléchargé : `9c6e730b924c18fd8ddba6d29d2c40d00e9729227c95ed6f59de489c1cfef658` ;
- contenu de l'extrait : titres et en-têtes des feuilles « TRP » (tableau des ressources en produits) et « TEF » (tableau des emplois finals), puis la ligne du produit CF « Industrie pharmaceutique », cellule par cellule (référence de cellule = valeur) ; le classeur n'est pas lisible par openpyxl (feuille de style non conforme) : les cellules ont été lues directement dans le XML du classeur ;
- empreinte SHA-256 de l'extrait : `250426cefaf0810bcdbba4a5ce5908e96fddd305aa16783e9366f0acc7f49aff`.

## `pib-t1101-b1gq-2019-2025.csv` (version 0.47.2)

- publication : comptes nationaux annuels 2025 (base 2020), tableau 1.101 « Le produit intérieur brut et ses composantes à prix courants », campagne de mai 2026 ;
- page : https://www.insee.fr/fr/statistiques/8988797?sommaire=8988934 ; fichier : https://www.insee.fr/fr/statistiques/fichier/8988797/T_1101_1103_fr.xlsx, téléchargé le 11 décembre 2026 (onglet « Métadonnées » : fichier créé le 21 mai 2026) ;
- empreinte SHA-256 du fichier téléchargé : `79dae87233daf59345a8fee530ae427877c9f68bd67f21d129bffaf12bad3c14` ;
- contenu de l'extrait : ligne B1GQ « Produit intérieur brut » de l'onglet « T_1101 en niveau » (ligne 7 de la feuille), colonnes 2019 à 2025, en milliards d'euros courants, sans modification ; séparateur « ; » ;
- empreinte SHA-256 de l'extrait : `de86aa363b7d24651ff764718365b66732edef3d58b837c117a121793f7a2e31` ;
- usage : `data/perspective.json` (`pib`), source `insee_comptes_nation_2025` ; transcription contrôlée par `tests/transcription-agregats.test.mjs`.

## `population-pop1-fr-2019-2026.csv` (version 0.47.2)

- publication : Bilan démographique 2025, chiffres détaillés, tableau POP1 « Population annuelle et composantes de l'évolution démographique », paru le 13 janvier 2026 ;
- page : https://www.insee.fr/fr/statistiques/8721185?sommaire=8721209 ; fichier : https://www.insee.fr/fr/statistiques/fichier/8721185/1_Pop_annu_compo_evol.xlsx, téléchargé le 11 décembre 2026 ;
- empreinte SHA-256 du fichier téléchargé : `359df35f30f3117deac54ff07a772c1df39f07c0bde718cba83fb9ffc0fba047` ;
- contenu de l'extrait : colonnes « Année » et « Population au 1er janvier » de l'onglet FR, années 2019 à 2026, précédées du numéro de ligne de la feuille ; libellés d'année recopiés tels quels (« 2023 (p) ») ;
- lecture de la marque « (p) » : la note du tableau dit « p : population au 1er janvier 2024, 2025, 2026, soldes migratoires 2023, 2024, 2025, état civil 2025 : résultats provisoires à fin 2025 ». Sur la ligne 2023, la marque porte donc sur le solde migratoire ; la population au 1er janvier 2023 est définitive ;
- empreinte SHA-256 de l'extrait : `1909d022ab0d2345bd8d6f2c03bf8b83fd527a2031252f0a50e63abc5344c0a2` ;
- usage : `data/perspective.json` (`population`), source `insee_bilan_demo_2025` ; transcription contrôlée par `tests/transcription-agregats.test.mjs`.

## Conditions de réutilisation

Mentions légales du site de l'Insee (https://www.insee.fr/fr/information/2008466, consultées le 8 décembre 2026), rubrique « Propriété intellectuelle et liens » : « Sauf mention contraire, les informations publiques diffusées sur ce site (données, bases de données, publications, fichiers téléchargeables) sont mises à disposition sous la Licence Ouverte / Open Licence version 2.0 (Etalab). Cette licence autorise la réutilisation libre, y compris à des fins commerciales, sous réserve de mentionner la source sous la forme « Source : Insee », de mentionner la date de dernière mise à jour des données lorsque celle-ci est connue et de ne pas altérer le sens des informations ou induire en erreur quant à leur interprétation. »

## `cofog-t3301-niveau1-1995-2025.csv` (bandeau enrichi, lot 6)

- publication : « Dépenses des administrations publiques ventilées par fonction en 2025 », comptes nationaux annuels (base 2020), Insee Résultats, 3 décembre 2026 ; page : https://www.insee.fr/fr/statistiques/8988847 ; fichier : https://www.insee.fr/fr/statistiques/fichier/8988847/T_3301_fr.xlsx (créé le 30 novembre 2026), téléchargé le 11 décembre 2026 ;
- empreinte SHA-256 du fichier téléchargé : `85d7904d60819cc582ec7bae8c78c84a7a2047ab640401e799b40734077a6fcd` ;
- contenu de l'extrait : feuille `T_3301` (tableau 3.301 « Dépenses des administrations publiques (S13) ventilées par fonction », consolidé, hors dépenses à l'intérieur du sous-secteur), opération « OTE — Total des dépenses des administrations publiques », total (`_Z`) et dix fonctions de niveau 1 (`GF01` à `GF10`), 1995 à 2025, en milliards d'euros, valeurs telles que lues dans les cellules ; séparateur « ; » ; 2025 provisoire, 2024 semi-définitif ;
- empreinte SHA-256 de l'extrait : `cf995337540ddd3efeff16b9d9b79dbfa80c75c942f78aedf5231917961ff78e` ;
- usage : `outils/importer-contexte.mjs` → `data/contexte.json` (`cofog`) ; Licence Ouverte 2.0, « Source : Insee ».

## `cofog-t3301-niveau2-1995-2025.csv` (fenêtres du bandeau, reprise graphique)

- même publication et même fichier que l'extrait de niveau 1 ci-dessus (`T_3301_fr.xlsx`, empreinte SHA-256 `85d7904d60819cc582ec7bae8c78c84a7a2047ab640401e799b40734077a6fcd`, retrouvée à l'identique au nouveau téléchargement du 12 décembre 2026) ;
- contenu de l'extrait : feuille `T_3301`, opération « OTE — Total des dépenses des administrations publiques », les 69 fonctions de niveau 2 (`GF0101` à `GF1009`), 1995 à 2025, en milliards d'euros, valeurs telles que lues dans les cellules ; séparateur « ; » ;
- empreinte SHA-256 de l'extrait : `f6aafd5073b553612fe31b7faa4ef318cef3e7afed39e3f8f49f45930dd3f652` ;
- usage : `outils/importer-contexte.mjs` → `data/contexte.json` (`cofog.sous_fonctions`, `cofog.depenses_niveau2`), sous-fonctions de la santé (07.1 à 07.6) et de la protection sociale (10.1 à 10.9), pour le treemap de la fenêtre de l'ONDAM. La santé (07) et la protection sociale (10) sont deux fonctions distinctes : les indemnités journalières maladie et l'invalidité sont en 10.1 « Maladie et invalidité » ; Licence Ouverte 2.0, « Source : Insee ».

## `ipc-moyennes-annuelles-2021-2025.csv` (version 0.64.0)

- publications : Informations rapides « Prix à la consommation — résultats annuels » de l'Insee, éditions 2022 (n° 9, parue le 13 janvier 2023, https://www.insee.fr/fr/statistiques/6688595), 2023 (n° 7, parue le 12 janvier 2024, https://www.insee.fr/fr/statistiques/7750173) et 2025 (n° 8, parue le 15 janvier 2026, https://www.insee.fr/fr/statistiques/8726461) ;
- fichiers « Données complémentaires », téléchargés le 13 décembre 2026 par requête HTTPS directe sous `https://www.insee.fr/fr/statistiques/fichier/<page>/` :
  - `Donnees complementaires 2022.xls` (SHA-256 `e10743476809fb5304b2a6826e8ce4a47717c96b57c80af9592d7dc230f8760d`) ;
  - `Donnees complementaires 2023.xls` (SHA-256 `a147b193794c6dbf00e1e9c4da518de6a3df59d46234d118d8444097b05a5304`) ;
  - `Donnees complementaires 2025_maj_21012026.xls` (SHA-256 `5e7800edc0f4e7ceb7b5a69faf0911f613af7ca9ba93d48ac3e86474b3e65969`) ;
- contenu de l'extrait : pour chaque fichier, ligne 6 de l'onglet « Moyennes annuelles » (poste 0 « ENSEMBLE » : indices des prix à la consommation de l'ensemble des ménages, base 100 en 2015, moyennes annuelles ; champ France hors Mayotte), une ligne par année publiée dans le fichier, sans modification ; séparateur « ; » ;
- empreinte SHA-256 de l'extrait : `aa24423d30ae15f8dec2a82d1485c37deeb26886bca3280c15aca046d026b95b` ;
- contrôle : les années communes à deux éditions (2022, 2023) ont la même valeur ; la série en base 2015 est arrêtée depuis le passage à la base 2025 (janvier 2026), les moyennes 2021 à 2025 sont complètes ;
- usage : `data/perspective.json` (`ipc`), source `insee_ipc` ; repère « si la dépense avait suivi l'inflation » (`src/inflation.js`) ; transcription contrôlée par `tests/inflation.test.mjs`.

## `non-salaries-2024-sante-extrait.csv` (étude « Professions », 19 décembre 2026)

- publication : « Revenus d'activité des non-salariés par activité — Données annuelles 2019 et 2024 », Chiffres-clés de l'Insee, parus le 9 décembre 2026, https://www.insee.fr/fr/statistiques/2381330 (base non-salariés 2024 ; champ France hors Mayotte, hors agriculture, non-salariés au 31 décembre) ;
- fichier : `marc-salair-rev-non-salarie.xlsx`, https://www.insee.fr/fr/statistiques/fichier/2381330/marc-salair-rev-non-salarie.xlsx, téléchargé le 19 décembre 2026, SHA-256 `f269192f988cfa7ec15f414da3d0c3703e5f397580e903ed10f1130fc6b5208b` ;
- contenu de l'extrait : feuille « Figure 1 », lignes « Santé humaine et action sociale », « médecins et dentistes », « professions paramédicales et sages-femmes » et « Ensemble » (effectifs en milliers y compris micro-entrepreneurs, revenu mensuel moyen hors micro-entrepreneurs, par sexe) ; SHA-256 `a3fe78ebdc4a3ccdd5731e728a4d3c6745710c25f7d5db775aba24b138012f4c` ;
- usage : aucun dans le site ; contrôle d'ordre de grandeur des revenus libéraux (`docs/recherche/professions.md`).

## `bts-salaires-eqtp-pcs-2019-2023.csv` (périmètre « Professions », lot 1)

- publication : « Séries longues sur les salaires dans le secteur privé — Base Tous salariés », Insee Résultats, https://www.insee.fr/fr/statistiques/8660332 (données jusqu'à 2023) ;
- fichier : `dd1_IR_salaires_SL_25_csv.zip`, https://www.insee.fr/fr/statistiques/fichier/8660332/dd1_IR_salaires_SL_25_csv.zip, téléchargé le 19 décembre 2026, SHA-256 `cee5fd44b6e99100a5d6c4bd981b3a1f0afb4e47dfbd8675260c94eb827a7a08` ; tableau `EQTP02.csv` (salaire net annuel moyen en équivalent temps plein, en euros courants, par sexe et catégorie socioprofessionnelle ; champ : salariés du secteur privé, France hors Mayotte) ;
- contenu de l'extrait : lignes 2019 à 2023, sexe « Ensemble » (E), catégories E (ensemble), PCS1 (cadres, chefs d'entreprise compris), PCS2 (professions intermédiaires), PCS3 (employés), PCS4 (ouvriers) ; SHA-256 `eadf0e0e1984b87e36d6e1dd0ed0c0ee3b21845d99b70ed24577b606ae0187a7` ;
- usage : `outils/importer-professions.mjs` → `data/professions.json`, pondération des salariés des officines et des laboratoires (rapport du salaire des cadres à celui des professions intermédiaires, 2023).

## `esane-2023-4932Z-4646Z-extrait.txt` (version 0.78.0)

Même fichier que `esane-2023-caracteristiques-extrait.csv` (https://www.insee.fr/fr/statistiques/fichier/8611562/DD_esane23m23ep_caracteristiques.xlsx, SHA-256 `566d44b2d794e1432e328ac5fcaa1e74499db3d0ea45222a43df16938d7de8b7`, téléchargé de nouveau le 20 décembre 2026), onglet `princ_caract` : lignes 1, 3, 7, 8, 10, 12 (en-têtes, champ, source), 893 (4646Z, commerce de gros de produits pharmaceutiques) et 1051 (4932Z, transports de voyageurs par taxis), préfixées de leur numéro, cellules séparées par « ; ». Empreinte de l'extrait : `be0c45cd73c480c19a370ae39834fc373054c386d5ae1c6272355d448b55e4a8`. Licence Ouverte v2.0 (Etalab), mention « Source : Insee ».

## `naf-47-74Z-extrait.txt` (version 0.78.0)

Page de la sous-classe 47.74Z de la NAF rév. 2 (https://www.insee.fr/fr/metadonnees/nafr2/sousClasse/47.74Z, « Dernière mise à jour le : 19/12/2025 »), téléchargée le 20 décembre 2026 (empreinte de la page HTML : `bc044842c8fdd0a5bdb3397fe33b1e932a0b8f68182b4fec5efad414479913b4`) ; texte de la page sans balises, de l'intitulé de la sous-classe à sa définition. La sous-classe comprend « la vente au détail de prothèses auditives » : les entreprises et salariés Ésane 4774Z comptent donc aussi les audioprothésistes. Empreinte de l'extrait : `7a8f7c46edb7e6911a9009bab563ad631dfb24fc3f718ab5efa248b2cbeca459`. Licence Ouverte v2.0 (Etalab).
