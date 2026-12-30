# Fiches de la DREES (comptes de la santé, établissements de santé) — extraits de pages

Chaque fichier `.txt` est l'extrait, sans modification des valeurs, des pages utiles d'une fiche de publication de la DREES : texte du PDF obtenu par `pdftotext -layout`, une page après l'autre, précédée du repère `===== Page N du PDF =====` (N : numéro de page du PDF de la fiche, non de la publication complète). Ils servent à `outils/importer-organismes.mjs` (spécialités médicales et modes d'exercice des généralistes, poids de l'AP-HP et des autres CHR, rapprochement avec les honoraires de l'Assurance Maladie) ; `tests/organismes.test.mjs` contrôle que chaque valeur reprise figure à la page citée.

Tous les fichiers ont été téléchargés le 7 décembre 2026 sur le site de la DREES (`drees.solidarites-sante.gouv.fr`), en accès public, par requête HTTPS directe.

## `cns-2026-fiche11-extrait.txt`

- publication : Les dépenses de santé en 2025 (comptes de la santé, édition 2026), fiche 11 « Les soins des médecins généralistes » ;
- adresse : https://drees.solidarites-sante.gouv.fr/sites/default/files/2026-09/CNS2026%20-%20Fiche%2011%20-%20Les%20soins%20des%20m%C3%A9decins%20g%C3%A9n%C3%A9ralistes.pdf ;
- empreinte SHA-256 du PDF téléchargé : `597271710a035c7dad3db9da05b9ab60cd8e6308d8ab337a12cdbf7f6d9edd49` ;
- pages extraites : 1 (tableau 1 : soins courants des généralistes, 2015 à 2025) et 4 (tableau 4 : décomposition par type de médecin généraliste en 2025) ; ajoutées le 12 décembre 2026 (médecins par secteur conventionnel, `docs/lots/medecins-secteurs.md`) : 2 (texte : parts du secteur 1, du secteur 2 et des centres de santé en 2024, prise en charge des cotisations du secteur 1), 3 (graphique 2 : structure de la dépense par secteur en 2024 ; tableau 2 : contrats et assimilés) et 5 (graphique 3 et texte : part des dépassements dans les honoraires, secteur 2 et secteur 1, 2025) ; même PDF, même empreinte, relu le 12 décembre 2026 ;
- empreinte SHA-256 de l'extrait : `e6fa3b8279a5d5ae53474c86ad471b6e01a83edf65c9cdd98863e38483bad1af` (avant l'ajout des pages 2, 3 et 5 : `19617df33663c9b0d52c90c8ce8202707d5e6b7b695da3beb93a8670534f35cd`) (contrôlée par `tests/organismes.test.mjs`).

## `cns-2026-fiche12-extrait.txt`

- publication : Les dépenses de santé en 2025 (comptes de la santé, édition 2026), fiche 12 « Les soins des médecins spécialistes » ;
- adresse : https://drees.solidarites-sante.gouv.fr/sites/default/files/2026-09/CNS2026%20-%20Fiche%2012%20-%20Les%20soins%20des%20m%C3%A9decins%20sp%C3%A9cialistes.pdf ;
- empreinte SHA-256 du PDF téléchargé : `18375d2bd20ba824eb962e589d5e47c672f4b2f03857e8a3ab6afd46708cd0c1` ;
- pages extraites : 1 (tableau 1 : soins courants des spécialistes, 2015 à 2025) et 3 (tableau 2 : décomposition par spécialité et par secteur conventionnel en 2025) ; ajoutées le 12 décembre 2026 (médecins par secteur conventionnel, `docs/lots/medecins-secteurs.md`) : 2 (texte : parts du secteur 1 et du secteur 2 Optam en 2021 et en 2025), 4 (graphique 2, texte sur la prise en charge des cotisations réservée au secteur 1, tableau 3 : contrats et assimilés), 5 (graphique 3 : structure de la dépense par secteur ; texte : dépassements, part du secteur 2 en 2021 et en 2025), 6 (tableau 4 : effectifs ; graphique 4 : part des dépassements par secteur) et 7 (tableau 5 : part des dépassements dans les honoraires par spécialité et par secteur ; tableau 6 : financement, 2025) ; même PDF, même empreinte, relu le 12 décembre 2026 ;
- empreinte SHA-256 de l'extrait : `97396f16b3464fbf103af0b493df7b77beab85e639aa6f2ae0e221df9a81acdc` (avant l'ajout des pages 2 et 4 à 7 : `85681a73846a6a35dcd9f1510abf2bde692906339890c891b4bee509a852c4ef`) (contrôlée par `tests/organismes.test.mjs`).

## `cns-2026-ouvrage-infirmiers-extrait.txt` (recherche du 19 décembre 2026 : infirmiers en pratique avancée)

- publication : Les dépenses de santé en 2025 — Édition 2026, ouvrage complet ; même PDF que `cns-2026-ouvrage-remunerations-extrait.txt` (empreinte `701218541a1154381ee1af22ab33f6e8616185a4663d36c66b2b13117d6988ef`, obtenu de nouveau le 19 décembre 2026 par l'outil de lecture de pages web) ;
- pages extraites (PDF) : 116 à 118 (fiche 15, « Les soins infirmiers » : champ, tableau 1, financement), 231 (annexe 3 : soins infirmiers de longue durée repérés par la nomenclature des actes), 244 (annexe 4 : montants issus du SNDS depuis 2021) ;
- recherche dans le texte intégral de l'ouvrage : aucune mention de la pratique avancée ni d'Asalée ;
- empreinte SHA-256 de l'extrait : `5087f0c525187a122717a53dd046b35e92c4ec01ef874bb630b8d15110e4ae5b`.

## `cns-2026-fiche04-extrait.txt` (version 0.58.0)

- publication : Les dépenses de santé en 2025 (comptes de la santé, édition 2026), fiche 4 « Le financement de la dépense courante de santé au sens international » ;
- adresse : https://drees.solidarites-sante.gouv.fr/sites/default/files/2026-09/CNS2026%20-%20Fiche%2004%20-%20Le%20financement%20de%20la%20d%C3%A9pense%20courante%20de%20sant%C3%A9%20au%20sens%20international.pdf ; PDF obtenu le 13 décembre 2026 par l'outil de lecture de pages web (une requête directe reçoit une page de contrôle anti-robot du site) ;
- empreinte SHA-256 du PDF téléchargé : `daa3233a4b344d5e9b3a7d96d416fecfd74df4ad6e1cda0b5d382d18deec22ba` (8 pages) ;
- pages extraites : 5 (texte : reste à charge après assurance maladie obligatoire, dépassements des spécialistes en ville et en clinique) et 6 (graphique 4 : décomposition de la dépense non prise en charge par les administrations publiques en 2025, par poste ; ligne « Soins de médecins spécialistes » : ticket modérateur 1,3, dépassements 2,1, total 3,8 Md€) ; sert, avec le tableau 6 de la fiche 12 (complémentaires et ménages), à la part des dépassements des spécialistes payée par les complémentaires en ville (`outils/importer-secteurs.mjs`, `data/secteurs.json`) ;
- empreinte SHA-256 de l'extrait : `b44ef31236bd4bf2c9eab249ac4073ba56c19cb9fc6228463ca6f5a9eef48fbd`.

## `cns-2025-fiche04-extrait.txt`

- publication : Les dépenses de santé en 2024 (comptes de la santé, édition 2025), fiche 4 « Les soins des médecins généralistes » ;
- adresse : https://drees.solidarites-sante.gouv.fr/sites/default/files/2025-09/CNS%20-%20Fiche%2004%20-%20Les%20soins%20des%20m%C3%A9decins%20g%C3%A9n%C3%A9ralistes.pdf ;
- empreinte SHA-256 du PDF téléchargé : `5031367c97a04d74e23bc75f86c86d40c8cf3b45762f525168880a409c22a762` ;
- pages extraites : 1 (tableau 1) et 5 (tableau 4 : décomposition par type de médecin généraliste en 2024) ;
- empreinte SHA-256 de l'extrait : `ef1b12af587d584401c3ee129fe2950f4c885be115306c0a640e20cb5d043779` (contrôlée par `tests/organismes.test.mjs`).

## `cns-2026-ouvrage-remunerations-extrait.txt` (version 0.15.0)

- publication : Les dépenses de santé en 2025 — Résultats des comptes de la santé — Édition 2026 (Panoramas de la DREES, parue le 1er octobre 2026), **ouvrage complet** (265 pages) ;
- adresse : https://drees.solidarites-sante.gouv.fr/sites/default/files/2026-09/Les%20d%C3%A9penses%20de%20sant%C3%A9%20en%202025_1.pdf (lien « Ouvrage » de la page de la publication, https://drees.solidarites-sante.gouv.fr/publications-communique-de-presse-infographie-documents-de-reference/261001-les-d%C3%A9penses-de-sant%C3%A9-en-2025-edition-2026-panorama-de-la-drees) ;
- téléchargé le 7 décembre 2026 ; le site de la DREES refusait ce jour-là les requêtes HTTPS directes (page de vérification anti-robot au lieu du PDF) : le fichier a été obtenu par l'outil de lecture de pages web de l'environnement de travail. Empreinte SHA-256 du PDF : `701218541a1154381ee1af22ab33f6e8616185a4663d36c66b2b13117d6988ef` ;
- pages extraites (numéros de page du PDF de l'ouvrage, non ceux imprimés) : 70 (fiche 8, tableau 1 : soins hospitaliers publics, dont remises conventionnelles ; ajoutée en version 0.16.0), 77 (fiche 9, tableau 3 : décomposition des soins hospitaliers privés), 90 à 92 (fiche 11, tableaux 1 et 2 : soins et contrats et assimilés des médecins généralistes, texte sur la prise en charge des cotisations), 96 et 99 (fiche 12, tableaux 1 et 3 : médecins spécialistes), 104 (fiche 13, sages-femmes), 108 (fiche 14, soins dentaires), 117 (fiche 15, soins infirmiers), 120 (fiche 16, kinésithérapie), 130 (fiche 18, laboratoires), 134 (fiche 19, imagerie médicale), 137 et 139 (fiche 20, tableaux 1 et 2 : transports sanitaires), 144 (fiche 21, tableau 1 : médicaments en ambulatoire et rémunérations des pharmaciens) ; ajoutées en version 0.19.0 : 87 (vue d’ensemble des établissements, déficit global des hôpitaux publics en 2024), 123 et 126 (fiche 17, tableaux 1 et 3 : autres auxiliaires médicaux par profession et par financeur), 154 et 155 (fiche 23, tableaux 1 et 3 : optique médicale par panier), 158 et 159 (fiche 24, tableaux 1 et 3 : audioprothèses par panier), 161 et 164 (fiche 25, tableaux 1 et 2 : dispositifs médicaux par catégorie et par lieu de dispensation), 218 (annexe : soins hospitaliers publics estimés par les coûts, déficit compris, dans les comptes de la santé ; versements de l’Assurance maladie dans l’ONDAM) et 227 (annexe 2 : estimation des soins hospitaliers non marchands, part de la Sécurité sociale intégrant le déficit des hôpitaux) ; le PDF, obtenu de nouveau le 7 décembre 2026 par l’outil de lecture de pages web, a la même empreinte ;
- empreinte SHA-256 de l'extrait : `ace50cfb49a035c8afe612ed840c56293b857336cadd9f60ff5e49a3db5f274e` (version 0.16.0 : `60f27fa1a54b885fbe7c93f068459582cfb5092d0b681af3bab22af787f049ea`, pages identiques) (contrôlée par `tests/remunerations.test.mjs`).

Les pages 90 et 96 reprennent, à l'identique, les tableaux 1 des fiches 11 et 12 publiées séparément (ci-dessus). Usage : `outils/importer-remunerations.mjs` (modes de rémunération de chaque offreur). Point relevé : dans le tableau 1 de la fiche 21, les rémunérations forfaitaires (23 M€) et les actes (1 M€) des pharmaciens en 2021 ne totalisent pas la ligne qui les réunit (224 M€) ; seule cette ligne est reprise.

## `cns-2026-fiche09-extrait.txt`

- publication : Les dépenses de santé en 2025 (comptes de la santé, édition 2026), fiche 9 « Les soins hospitaliers privés » ;
- adresse : https://drees.solidarites-sante.gouv.fr/sites/default/files/2026-09/CNS2026%20-%20Fiche%2009%20-%20Les%20soins%20hospitaliers%20priv%C3%A9s.pdf ;
- empreinte SHA-256 du PDF téléchargé : `f134ce2251e944eb60051c1da8efb877a0df19eb36515ec8ef6bd6b812b0329b` ;
- pages extraites : 3 (tableau 2 : rémunérations des praticiens en clinique par catégorie, 2024 et 2025) ;
- empreinte SHA-256 de l'extrait : `c196677dc38cc51e96cfeda999a5db9633f23b189dadabeec56fa5ddb2572232` (contrôlée par `tests/organismes.test.mjs`).

## `cns-2025-fiche05-extrait.txt`

- publication : Les dépenses de santé en 2024 (comptes de la santé, édition 2025), fiche 5 « Les soins des médecins spécialistes », version mise en ligne en décembre 2025 (les pages extraites sont identiques à celles de la version de septembre 2025, empreinte `955b28ab0fe652a45c01280eb592416e87d84dcc878d7fcd4f66fa8182d7011e`, comparées le 7 décembre 2026) ;
- adresse : https://drees.solidarites-sante.gouv.fr/sites/default/files/2025-12/CNS%20-%20Fiche%2005%20-%20Les%20soins%20des%20m%C3%A9decins%20sp%C3%A9cialistes.pdf ;
- empreinte SHA-256 du PDF téléchargé : `3bcfd565b2b6714b692667c66b04ebb7bc18dccf9ccab797bbf1d49748d247a2` ;
- pages extraites : 1 (tableau 1 : soins courants des spécialistes, 2014 à 2024) et 3 (tableau 2 : décomposition par spécialité en 2024) ;
- empreinte SHA-256 de l'extrait : `5007d1ed45c309a5acc7910a46e4fab45efe1516c0980fe7d2cb21a086173b1f` (contrôlée par `tests/organismes.test.mjs`).

## `cns-2024-fiche05-extrait.txt`

- publication : Les dépenses de santé en 2023 (comptes de la santé, édition 2024), fiche 5 « Les soins des médecins spécialistes » (la première page porte la mention « Fiche 06 » ; le titre et les en-têtes des pages suivantes portent « 05 ») ;
- adresse : https://drees.solidarites-sante.gouv.fr/sites/default/files/2025-02/CNS24%20-%20Fiche%2005%20-%20Les%20soins%20des%20m%C3%A9decins%20sp%C3%A9cialistes.pdf ;
- empreinte SHA-256 du PDF téléchargé : `196de580d014573b84fb14f9da2b0d118449290770fa2138f0ffaf3cd87d76af` ;
- pages extraites : 1 (tableau 1 : soins courants des spécialistes, 2013 à 2023) et 5 (tableau 3 : décomposition par spécialités, 2021 à 2023) ;
- empreinte SHA-256 de l'extrait : `e76998adc77331e51777ffadf16b0f872c591af254ab3ebcefa49af94d537cf3` (contrôlée par `tests/organismes.test.mjs`).

## `es-2023-fiche07-extrait.txt`

- publication : Les établissements de santé en 2021 (Les Dossiers de la DREES n° 111, juillet 2023), fiche 7 « La situation économique et financière des hôpitaux publics » ;
- adresse : https://drees.solidarites-sante.gouv.fr/sites/default/files/2023-07/7%20-%20La%20situation%20%C3%A9conomique%20et%20financi%C3%A8re%20des%20h%C3%B4pitaux%20publics.pdf ;
- empreinte SHA-256 du PDF téléchargé : `9716609869ac6cc4b78c423f439685e5ea1a4104c2c2f67bf9a9af1a508b9162` ;
- pages extraites : 2 (tableau 1 : excédent ou déficit des hôpitaux publics, poids dans les recettes en 2021) et 3 (recettes totales des hôpitaux publics en 2021) ;
- empreinte SHA-256 de l'extrait : `24fdde6508127b6850cc0c205f9ea116c621ac18655026b355a2290f7309ac6a` (contrôlée par `tests/organismes.test.mjs`).

## `es-2024-fiche27-extrait.txt`

- publication : Les établissements de santé en 2022 (édition 2024), fiche 27 « La situation économique et financière des hôpitaux publics » ;
- adresse : https://drees.solidarites-sante.gouv.fr/sites/default/files/2024-07/ES24%20-%20Fiche%2027%20-%20La%20situation%20%C3%A9conomique%20et%20financi%C3%A8re%20des%20h%C3%B4pitaux%20publics.pdf ;
- empreinte SHA-256 du PDF téléchargé : `ab9f269924ef8680da99d554c5f0fa504585d5e7e0509cc159c7f83bf3a19739` ;
- pages extraites : 2 (tableau 1, poids dans les recettes en 2022) et 3 (recettes totales des hôpitaux publics en 2022) ;
- empreinte SHA-256 de l'extrait : `385b9ce7fe14a67c66be99359d43fca685717e86ddb695004f157f4b3b4589c7` (contrôlée par `tests/organismes.test.mjs`).

## `es-2025-fiche23-extrait.txt`

- publication : Les établissements de santé en 2023 (édition 2025), fiche 23 « La situation économique et financière des hôpitaux publics » ;
- adresse : https://drees.solidarites-sante.gouv.fr/sites/default/files/2025-07/ES%202025%20-%20Fiche%2023%20-%20La%20situation%20%C3%A9conomique%20et%20financi%C3%A8re%20des%20h%C3%B4pitaux%20publics.pdf ;
- empreinte SHA-256 du PDF téléchargé : `3c70ba9614f9ab8683c1ca50a46616dad207dd2cec450a9d3bdd88de0022d118` ;
- pages extraites : 2 (tableau 1, poids dans les recettes en 2023) et 3 (recettes totales des hôpitaux publics en 2023) ;
- empreinte SHA-256 de l'extrait : `4e3dc16a960d39bf9f5f0664b422142dc977df7dae9a1cf789e7d70aa479b2d0` (contrôlée par `tests/organismes.test.mjs`).

## `es-2026-fiche25-extrait.txt`

- publication : Les établissements de santé en 2024 (édition 2026), fiche 25 « La situation économique et financière des hôpitaux publics » ;
- adresse : https://drees.solidarites-sante.gouv.fr/sites/default/files/2026-07/ES%202026%20-%20Fiche%2025%20-%20La%20situation%20%C3%A9conomique%20et%20financi%C3%A8re%20des%20h%C3%B4pitaux%20publics.pdf ;
- empreinte SHA-256 du PDF téléchargé : `ac8b25e354eb845b07be12acdc2e97434340e7e3469980ec5a45b4f5b8dfd3e0` ;
- pages extraites : 2 (tableau 1, poids dans les recettes en 2024) et 4 (recettes totales des hôpitaux publics en 2024) ;
- empreinte SHA-256 de l'extrait : `bd4d24baca080f9591d4978511d26c9e58f8a3d99bbcad7816c601a28a8d19ce` (contrôlée par `tests/organismes.test.mjs`).

## `es-2026-annexe02-extrait.txt`

- publication : Les établissements de santé en 2024 (édition 2026), annexe 2 « Cadre juridique et institutionnel des établissements de santé » ;
- adresse : https://drees.solidarites-sante.gouv.fr/sites/default/files/2026-07/ES%202026%20-%20Annexe%202%20-%20Cadre%20juridique%20et%20institutionnel%20des%20%C3%A9tablissements%20de%20sant%C3%A9.pdf ;
- empreinte SHA-256 du PDF téléchargé : `ae069aaa2ab17a3e10a84db2a4f5360f4e4ee6e23f47bab7bcc56ddd2c7a6537` ;
- pages extraites : 1 (définition des CHR et des CHU : « 31 des 32 CHR sont des CHU ») ;
- empreinte SHA-256 de l'extrait : `8d089cfbbdcb5391f3771bda16e6c4c3c551ade7b7fbc93ce1e4039d6f5ff512` (contrôlée par `tests/organismes.test.mjs`).

## `es-2026-fiche26-extrait.txt`

- publication : Les établissements de santé en 2024 (édition 2026), fiche 26 « La situation économique et financière des cliniques privées à but lucratif » ;
- adresse : https://drees.solidarites-sante.gouv.fr/sites/default/files/2026-07/ES%202026%20-%20Fiche%2026%20-%20La%20situation%20%C3%A9conomique%20et%20financi%C3%A8re%20des%20cliniques%20priv%C3%A9es%20%C3%A0%20but%20lucratif.pdf ;
- empreinte SHA-256 du PDF téléchargé : `7b98638434471e9d9493a897cd88bd0c58b5e612b46f57ed4c89aa066dcdd11a` ;
- pages extraites : 2 (tableau 1 : compte de résultat des cliniques privées, 2019 à 2024 ; recettes et part du chiffre d'affaires) ;
- empreinte SHA-256 de l'extrait : `f6d80dd4d0ac40c199c7b7b6b10c29883b11972f787052ab00ed3d9830a30199` (contrôlée par `tests/organismes.test.mjs`).

## `es-2026-fiche03-xlsx-extrait.csv`

- publication : Les établissements de santé en 2024 (édition 2026), fiche 03 « L'activité en hospitalisation complète et partielle », tableur https://drees.solidarites-sante.gouv.fr/sites/default/files/2026-07/ES%202026%20-%20Fiche%2003%20-%20L%27activit%C3%A9%20en%20hospitalisation%20compl%C3%A8te%20et%20partielle.xlsx, téléchargé le 20 décembre 2026 ; empreinte SHA-256 `45964c508bc85591e4d79bc72ff02535c49464f041806c61d49bc4e1378f00e9` (non versé) ;
- contenu : tableau 1 (journées et séjours par discipline et statut en 2024 ; MCO et SMR d'après le PMSI, psychiatrie et SLD d'après la SAE ; France y compris le SSA), format long, produit par `python3 -I outils/extraire-es2026-activite.py <fiche03.xlsx>` ; empreinte de l'extrait `10816f0b09411b57c956e7a20d09fdef8763e02f4ec38b9f6bf14544e3374364` ;
- usage : recoupement de l'activité tirée de la SAE (`sources/drees-sae/LISEZMOI.md`, rubrique « Activité » de la fenêtre des établissements).

## `es-2026-fiches25-26-xlsx-extrait.csv`

- publication : Les établissements de santé en 2024 (édition 2026), fiches 25 et 26, tableurs (mêmes adresses que les PDF, en `.xlsx`), téléchargés le 20 décembre 2026 ; empreintes SHA-256 : fiche 25 `c5b9986e9f3dfdeb1d152d7a21145928cc456a9c6d5fd2ac7dd9ad5c182bc8ba`, fiche 26 `c20a2ff7d69474e1ddadc602cf74c0ae1cde2e77f59a8c8d371f80b645e5de2c` (non versés) ;
- contenu : onglets « Graphique 1 » (compte de résultat en millions d'euros : résultats d'exploitation, financier, exceptionnel et net ; hôpitaux publics 2005 à 2024, cliniques 2006 à 2024), format long, valeurs sans arrondi, produit par `python3 -I outils/extraire-es2026-resultats.py <fiche25.xlsx> <fiche26.xlsx>` ;
- contrôles : le résultat net des hôpitaux publics (−2 912,9 M€ en 2024, −2 352,1 M€ en 2023) est cohérent avec le déficit publié en % des recettes (−2,7 % de 107,1 Md€) ; celui des cliniques (193,6 M€ en 2024) avec le résultat net de 1,0 % de 20 288 M€ de recettes ;
- empreinte SHA-256 de l'extrait : `713fb80f23bebe65b727009651dc0f2bf1620669a61a0dcb990bebdad8c764c0` ;
- usage : résultat net de la rubrique « Situation financière » des fiches hospitalières (`data/reperes.json`, lot 0.79).

## Conditions de réutilisation

Le pied de page du site de la DREES indique : « Sauf mention contraire, tous les contenus de ce site sont sous licence etalab-2.0 » (page d'accueil consultée le 7 décembre 2026, lien vers la Licence Ouverte 2.0 d'Etalab ; les jeux de données de data.drees portent la mention « Licence Ouverte v2.0 (Etalab) »). La licence autorise la réutilisation, y compris commerciale, à condition de mentionner la source et la date de la dernière mise à jour. Les fiches elles-mêmes ne portent pas de mention contraire. Les extraits conservés ici sont limités aux tableaux repris ; la source (DREES), le titre de la fiche et l'édition sont cités dans `data/sources.json` et dans la référence de chaque valeur.

## Usage

- `drees_cns2026_f12` : montants des dix spécialités les plus dépensières en 2025 (tableau 2, colonne « Total »), totaux 2021 à 2025 et dépenses de prévention exclues (tableau 1) ;
- `drees_cns2024_f05`, `drees_cns2025_f05` : montants des mêmes spécialités en 2021 à 2023 (tableau 3 de l'édition 2024) et en 2024 (tableau 2 de l'édition 2025), avec les lignes que l'édition 2026 ne compte pas parmi les soins des spécialistes ; la structure de chaque édition est ramenée au total de l'édition 2026 (voir `raccord_editions` dans `data/organismes.json`) ;
- `drees_cns2026_f09` : rémunérations des spécialistes en clinique en 2025, pour le rapprochement avec les honoraires de l'Assurance Maladie ;
- `drees_cns2026_f11`, `drees_cns2025_f04` : soins des médecins généralistes hors MEP et des médecins à expertise particulière (MEP), 2025 et 2024 (tableau 4) ;
- `drees_es2023_f07`, `drees_es2024_f27`, `drees_es2025_f23`, `drees_es2026_f25` : poids de l'AP-HP et des autres CHR dans les recettes des hôpitaux publics, 2021 à 2024 (tableau 1, colonne « Poids dans les recettes ») ;
- `drees_es2026_a02` : vérification du contenu de la catégorie « Autres CHR » (31 des 32 CHR sont des CHU, dont les Hospices civils de Lyon et l'AP-HM) ;
- `drees_es2026_f26` : chiffre d'affaires de l'ensemble des cliniques privées à but lucratif, 2021 à 2024 (recettes × part du chiffre d'affaires), dénominateur des parts des groupes de cliniques (voir `sources/groupes-cliniques/`).

## Recherche sur l'exercice coordonné (décembre 2026)

Extraits relevés pour `docs/recherche/exercice-coordonne.md` ; ils ne sont lus par aucun outil ni aucun test et ne modifient pas les données du site.

### `cns-2025-fiche10-extrait.txt`

- publication : Les dépenses de santé en 2024 (comptes de la santé, édition 2025), fiche 10 « Les soins en centre de santé » (version mise en ligne en décembre 2025) ;
- adresse : https://drees.solidarites-sante.gouv.fr/sites/default/files/2025-12/CNS%20-%20Fiche%2010%20-%20Les%20soins%20en%20centre%20de%20sant%C3%A9.pdf ;
- consulté et téléchargé le 7 décembre 2026 ; le site de la DREES refusant ce jour-là les requêtes HTTPS directes (page de vérification anti-robot), le PDF a été obtenu par l'outil de lecture de pages web de l'environnement de travail. Empreinte SHA-256 du PDF (3 pages) : `4d55504efd12a52d2fd967c0000960269d8ef44a69b56de073c881223ed7a945` ;
- pages extraites : 1 à 3 (tableau 1 : consommation de soins courants en centre de santé, 2014 et 2020 à 2024, avec honoraires, contrats et assimilés, prise en charge des cotisations ; tableau 2 : soins ambulatoires par praticien et lieu d'exécution en 2024 ; tableau 3 : financement par financeur et lieu d'exécution en 2024) ;
- empreinte SHA-256 de l'extrait : `d1c8ba97f6d52c0fec8ecc35728a1b99004b8886173f60f4edc4f5d2556c90eb`.

Point relevé : le texte de la page 1 donne à la fois 3 826 et 3 842 millions d'euros pour 2024 ; le tableau 1 donne 3 842. Cette fiche n'existe plus dans l'édition 2026 (le poste « soins en centre de santé » est supprimé, voir ci-dessous).

### `cns-2026-ouvrage-centres-sante-extrait.txt`

- publication : Les dépenses de santé en 2025 — Résultats des comptes de la santé — Édition 2026 (Panoramas de la DREES, 1er octobre 2026), ouvrage complet ; même PDF que `cns-2026-ouvrage-remunerations-extrait.txt` (empreinte `701218541a1154381ee1af22ab33f6e8616185a4663d36c66b2b13117d6988ef`, obtenu de nouveau le 7 décembre 2026 par l'outil de lecture de pages web) ;
- pages extraites (numéros de page du PDF) : 33 (vue d'ensemble : volumes des généralistes en centre de santé), 92 (fiche 11, tableau 2 : contrats et assimilés des généralistes, dont « Structures territoriales de santé (CPTS et MSP) »), 97 (fiche 12 : part des centres de santé dans les soins des spécialistes), 99 (fiche 12, tableau 3 : contrats et assimilés des spécialistes), 105 (fiche 13 : sages-femmes en centre de santé), 110 et 111 (fiche 14 : part des soins dentaires en centre de santé, graphique 3), 116 (fiche 15 : 2 % des soins infirmiers en centre de santé), 120 (fiche 16 : 10 M€ de kinésithérapie en centre de santé), 123 (fiche 17, tableau 1 : auxiliaires médicaux en centre de santé), 230 (annexe 3 : suppression du poste des soins en centre de santé et répartition de ses 4,0 Md€ de 2025 entre les postes de soins courants), 236 (annexe 3 : intégration des centres de santé dans les postes par profession), 251 (glossaire : définition du centre de santé) ;
- empreinte SHA-256 de l'extrait : `b80a24ca36fb559cba77c890985a15abd41d9d188f7ad285b5e3f9c5685a5aba`.

Les pages 92, 99, 120 et 123 figurent aussi dans `cns-2026-ouvrage-remunerations-extrait.txt` ; elles sont reprises ici pour que l'extrait se suffise à lui-même.

### `cns-2025-fiche04-contrats-extrait.txt`

- publication : Les dépenses de santé en 2024 (comptes de la santé, édition 2025), fiche 4 « Les soins des médecins généralistes », version de décembre 2025 (différente de celle de septembre 2025 relevée dans `cns-2025-fiche04-extrait.txt`) ;
- adresse : https://drees.solidarites-sante.gouv.fr/sites/default/files/2025-12/CNS%20-%20Fiche%2004%20-%20Les%20soins%20des%20m%C3%A9decins%20g%C3%A9n%C3%A9ralistes.pdf ; PDF obtenu le 7 décembre 2026 par l'outil de lecture de pages web (même raison que ci-dessus), empreinte SHA-256 `7b0a205c20f892ca911b0f58982033466c40f5880fadcb5f1bfea9608305d70b` ;
- pages extraites : 1 et 3 (tableau 2 : contrats et assimilés des généralistes en cabinet libéral, 2021 à 2024, dont la ligne « CPTS ») ;
- empreinte SHA-256 de l'extrait : `60da79cd6cd5aa9b2f482e957c5d1281e4f0b057fdf0f88dc7ca96147946473f`.

### `cns-2023-annexe2-extrait.txt`

- publication : Les dépenses de santé en 2022 (comptes de la santé, édition 2023), annexe 2 « La méthodologie des comptes de la santé » ;
- adresse : https://drees.solidarites-sante.gouv.fr/sites/default/files/2023-11/Annexe%202%20-%20La%20m%C3%A9thodologie%20des%20comptes%20de%20la%20sant%C3%A9.pdf ; PDF obtenu le 7 décembre 2026 par l'outil de lecture de pages web, empreinte SHA-256 `ee91a2507668a7e9056b45f8950103841dcff66b803c3c3f4176c02b0af0027f` ;
- page extraite : 1 (sources des soins ambulatoires : données comptables de l'Assurance maladie, transferts au profit des professionnels de santé) ;
- empreinte SHA-256 de l'extrait : `13dac907d698633f6de6ed5992475627a5fadaf9705033ceccc70a565a9a1f24`.

## Fiches déposées par l'auteur (contrôle du 8 décembre 2026)

Le site de la DREES (`drees.solidarites-sante.gouv.fr` et `www.drees.solidarites-sante.gouv.fr`) oppose une vérification anti-robot aux téléchargements automatisés. Le 8 décembre 2026, l'auteur a téléchargé lui-même les PDF suivants sur le site et les a joints à la session de contrôle ; les extraits (texte `pdftotext -layout` des pages utiles, sans modification, précédé du repère `===== Page N du PDF =====`) en sont tirés. Ils servent à `outils/profils-emploi.mjs` (profils d'emploi des hôpitaux publics et des cliniques, clés de répartition des salaires hospitaliers).

| Extrait | Publication | Adresse | PDF : SHA-256 | Pages (PDF) | Extrait : SHA-256 |
|---|---|---|---|---|---|
| `es-2026-fiche07-extrait.txt` | *Les établissements de santé en 2024*, édition 2026, fiche 07 « Les évolutions des effectifs salariés du secteur hospitalier » | https://drees.solidarites-sante.gouv.fr/sites/default/files/2026-07/ES%202026%20-%20Fiche%2007%20-%20Les%20%C3%A9volutions%20des%20effectifs%20salari%C3%A9s%20du%20secteur%20hospitalier.pdf | `105eb22f8c4d6b0fc0af0a8f2e4c6a76b9462703f9437fdda1f948f860d6375f` | 3 (tableau 1 : effectifs au 31 décembre, secteurs public et privé) | `61c9932036e02ad7b935bea6b5f77e8514164967a2f17a5f0ebaa65ac03b6b21` |
| `es-2026-fiche08-extrait.txt` | même ouvrage, fiche 08 « Les salaires dans les établissements de santé » | https://drees.solidarites-sante.gouv.fr/sites/default/files/2026-07/ES%202026%20-%20Fiche%2008%20-%20Les%20salaires%20dans%20les%20%C3%A9tablissements%20de%20sant%C3%A9.pdf | `94d4c0b01b9fa1a2ed07483e78f3031ae3cdbe5b353bbc3e90163e2169fdba9b` | 2 (tableau 1 : salaires mensuels nets en EQTP, 2023) | `1518501111a8870d0c9824cb779e19d2adab3ab6e9e2ea9897efc95cf38957eb` |
| `es-2026-fiche24-extrait.txt` | même ouvrage, fiche 24 « La part des établissements de santé dans la consommation de soins » | https://drees.solidarites-sante.gouv.fr/sites/default/files/2026-05/ES2026%20-%20Fiche%2024%20-%20La%20part%20des%20%C3%A9tablissements%20de%20sant%C3%A9%20dans%20la%20consommation%20de%20soins.pdf | `3c339b605139dfc78c79acc537f876c34f8fb03d3073970aa61d94bef214a3c1` | 3 (tableau 2 : soins hospitaliers publics par poste de dépense) et 4 (tableau 3 : secteur privé à but lucratif) | `b4f94123f8d15f2e033dbcd4f3cbea6aae5e63cc986f13b8ebd5964df1af5c6f` |
| `es-2025-fiche24-extrait.txt` | *Les établissements de santé en 2023*, édition 2025, fiche 24 « La situation économique et financière des cliniques privées à but lucratif » (fichier « embargo » de la page de l'ouvrage) | https://drees.solidarites-sante.gouv.fr/sites/default/files/2025-05/DREES%20-%20Pano%20-%20ES%202025%20-%20Fiche%2024_La%20situation%20%C3%A9conomique%20et%20financi%C3%A8re%20des%20cliniques%20priv%C3%A9es%20%C3%A0%20but%20lucratif_embargo.pdf | `377ce04dd233dc3ae50b06221f845f064966f016bdcc83eeceb2d447c88bf758` | 3 (tableau 1 : compte de résultat des cliniques privées, 2018 à 2023) | `38c306d11409084f92ef9fe96ade89d75fde35bef784ecccbd484b6fc0ea01ce` |

Déposés aussi par l'auteur le même jour, sans nouvel extrait : l'ouvrage complet des comptes de la santé, édition 2026 (même empreinte `701218541a1154381ee1af22ab33f6e8616185a4663d36c66b2b13117d6988ef` qu'au 7 décembre ; pages 92 et 99 identiques à `cns-2026-ouvrage-remunerations-extrait.txt`) et la fiche 10 de l'édition 2025 (même empreinte `4d55504efd12a52d2fd967c0000960269d8ef44a69b56de073c881223ed7a945` ; pages 1 à 3 identiques à `cns-2025-fiche10-extrait.txt`).

Réutilisation : publications de la DREES sous Licence Ouverte 2.0 (Etalab), comme indiqué au registre pour l'ouvrage des comptes de la santé.

## Soins de longue durée (version 0.78.0, onglet « Effectifs »)

Téléchargés le 20 décembre 2026 (le site de la DREES refusant les requêtes directes, par un outil de lecture de pages ; empreintes calculées sur les fichiers enregistrés).

- `es-2026-fiche02-extrait.txt` : Les établissements de santé, édition 2026, fiche 02 « Les capacités d'accueil en hospitalisation complète et partielle », pages 1, 2 et 6 du PDF (texte `pdftotext -layout`) ; adresse : https://drees.solidarites-sante.gouv.fr/sites/default/files/2026-07/ES%202026%20-%20Fiche%2002%20-%20Les%20capacit%C3%A9s%20d%E2%80%99accueil%20en%20hospitalisation%20compl%C3%A8te%20et%20partielle.pdf ; empreinte du PDF : `4728068f4ad1a55f526300eaa8d92ccc523719866d10db89cc8bc5e15929670c` ; empreinte de l'extrait : `172bcd47466b71336be7f32a0ab3e3cb58a47dda79b93a0f563a5c84f54b843e`.
- `es-2026-fiche02-xlsx-extrait.csv` : tableur de la même fiche (même adresse en `.xlsx`, empreinte `0415e5ab3043ebb1500514094554b961c4992457236521986b168c03dacc6773`), lignes utiles des onglets « ES2026_F02_graphique1 » (lits d'USLD, 2013 à 2024) et « ES2026_F02_Tableau compl A » ; empreinte de l'extrait : `556097885ac7b9fc70e19b113d89ae28a00463ac74955a22f8d97cad62079f71`.
- `er1394-xlsx-extrait.csv` : Études et résultats n° 1394 (28 octobre 2026), tableur https://drees.solidarites-sante.gouv.fr/sites/default/files/2026-10/ER1394_SAE.xlsx (empreinte `2c33e6746b5cd80e8ae72bb38aa41c3d1658978c196bc8b64209c36a8bc39567`), onglets « Tableau 2 », « Tableau complémentaire A » et « B » (lits de soins de longue durée au 31 décembre 2025, provisoires) ; empreinte de l'extrait : `11cb78f0ce026b6424aacdc153f05ca6f57a24f4d8e53d4ff66d8431d1001768`. Mention du PDF (page 6) : « Reproduction autorisée sous réserve de la mention des sources ».

## `cns-2026-fiche09-tableau1-extrait.txt` (version 0.78.0)

Même PDF que l'extrait de la fiche 09 ci-dessus (empreinte `f134ce2251e944eb60051c1da8efb877a0df19eb36515ec8ef6bd6b812b0329b`, obtenu de nouveau le 20 décembre 2026 par un outil de lecture de pages, le site refusant les requêtes directes), page 1 du PDF (p. 73 de l'ouvrage) : tableau 1 « Consommation de soins hospitaliers privés », par producteur (cliniques privées, établissements privés à but non lucratif ex-OQN, remises conventionnelles ou dérogatoires), 2021 à 2025, en millions d'euros ; note 1 : « Sont retenus ici uniquement les EBNL sur la grille tarifaire du privé (ex-OQN). » Texte `pdftotext -layout`. Empreinte de l'extrait : `024688e0df98aaf04449607c7eda24af97c382f0e0aa46757b5e51ba31d7c9cb`.

### `cns-2025-prevention-gestion-extrait.txt` (version 0.97)

DREES, Les dépenses de santé en 2024 (édition 2025), pages 1, 133, 137, 138 et 139 du PDF : fiche 23, tableau 1 (dépenses de prévention par programme, 2014 à 2024), et fiche 24 (dépenses de gestion, avertissement sur la comparaison entre Sécurité sociale et complémentaires, graphique 2). Texte par `pdftotext -layout`, sans modification ; lu par `outils/importer-reperes.mjs`. PDF téléchargé le 30 décembre 2026 sur https://www.vie-publique.fr/files/rapport/pdf/300515.pdf (SHA-256 `701205022646e98ac4f2cc69f6ea515d2bd41b46f811c47ec896d6c9e7a6d3df`) ; extrait : SHA-256 `4ba8e4f29b88305c30dd2adc6484e45a7427873005344a08452796f494dccdb7`. L'édition 2026 donne le même tableau (fiche 27), non relevé : le site de la DREES refuse les téléchargements automatisés.
