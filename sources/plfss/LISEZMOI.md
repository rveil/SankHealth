# Annexes du PLFSS — extraits

## `plfss-2026-annexe6-extrait.txt` (version 0.16.0)

- document : projet de loi de financement de la sécurité sociale pour 2026, annexe 6 « Situation financière des établissements de santé et des établissements médico-sociaux financés par les régimes obligatoires de base de la sécurité sociale » (PDF de 95 pages, créé le 13 octobre 2025) ;
- adresse : https://www.assemblee-nationale.fr/dyn/contenu/visualisation/1088685/file/PLFSS2026-Annexe6-2025-10-13_avec%20couverture.pdf ;
- téléchargé le 7 décembre 2026 par requête HTTPS directe ; empreinte SHA-256 du PDF : `5740757575dafdc5ae670a4683b2c3695548b039a34458817309fcde41d7f6da` ;
- pages extraites (numéros de page du PDF, non ceux imprimés) : 6 (présentation des modalités de financement, secteurs ex-DG et ex-OQN), 20 (MCO et HAD, financements 2024 par région), 21 (SMR), 22 (psychiatrie) ; texte obtenu par `pdftotext -layout`, une page après l'autre, sans modification ;
- empreinte SHA-256 de l'extrait : `d1f481db8e118b4faf18d0db892394b004b3abc0c91ff4787423685bbea91e1b` (contrôlée par `tests/remunerations.test.mjs`).

Ce qui est lu : la ligne « Total » de chaque tableau (en millions d'euros), tous secteurs confondus (établissements publics et privés). Les sources des colonnes sont imprimées sous chaque tableau (arrêtés de dotations régionales 2024, données HAPI 2024, recettes des séjours et valorisation PMSI 2024 ; produits en sus hors remises). Usage : `outils/importer-remunerations.mjs` (structure des financements du secteur ex-DG, modes de rémunération des hôpitaux publics et des ESPIC).

Autres documents consultés le 7 décembre 2026, non repris :

- PLFSS 2026, annexe 5 « ONDAM et dépenses de santé » (https://www.assemblee-nationale.fr/dyn/contenu/visualisation/1088682/file/PLFSS2026-Annexe5-2025-10-14_avec%20couverture-2.pdf, SHA-256 `000a060af2a725d079527094153e09a1f900c39a0abfc4c7b7675d73decabe1e`) : composition qualitative des sous-objectifs, constat 2024 de l'ONDAM établissements de santé (105,4 Md€) ; pas de montant par compartiment ;
- PLFSS 2024, annexe 6 (https://www.assemblee-nationale.fr/dyn/content/download/706624/file/Annexe%206.pdf) : financements 2022 de la psychiatrie et des USLD seulement, pas de tableau MCO ni SMR par compartiment ;
- PLACSS 2025, annexes 5 et 6 : pas de ventilation des financements hospitaliers ;
- l'annexe 6 du PLFSS 2027 (financements 2025) n'était pas en ligne sur les sites de l'Assemblée nationale ni du Sénat ; elle l'était sur celui de la Sécurité sociale (ci-dessous, version 0.19.0).

## Annexe 6 du PLFSS 2027 (version 0.19.0) : consultée, non reprise

- document : projet de loi de financement de la sécurité sociale pour 2027, annexe 6 « Les modalités de financement des établissements de santé et médico-sociaux » (PDF de 87 pages, créé le 9 octobre 2026) ;
- adresse : https://www.securite-sociale.fr/files/live/sites/SSFR/files/medias/PLFSS/2027/PLFSS2027-Annexe6-vdef.pdf (page « PLFSS pour 2027 » du site de la Sécurité sociale) ; non trouvée sur les sites de l'Assemblée nationale et du Sénat ;
- téléchargée le 7 décembre 2026 par requête HTTPS directe ; empreinte SHA-256 du PDF : `cb2776a5cbb9b43aa899e851ffa5ae334e3076557e07a0e862c21005d2811b8a` ;
- `plfss-2027-annexe6-extrait.txt` : page 11 du PDF (fin de la sécurisation modulée à l'activité en 2025 ; objectifs de santé publique et missions spécifiques substitués aux MIGAC en MCO depuis le 1er janvier 2025), texte `pdftotext -layout` ; SHA-256 `73ed2bd127f7755f6ef586a756fa758811854b9723d9ac36d43c9f88090f1abe` ;
- `plfss-2027-annexe6-p19.png` et `plfss-2027-annexe6-p20.png` : pages 19 et 20 du PDF (rendu à 150 points par pouce), dont les tableaux « Financements 2025 » par région (MCO et HAD ; SMR ; psychiatrie) sont des images sans texte ; SHA-256 `0b166f957ce535ef31e98b482b8d134f725d9b9fce9954c5d680011f50f432fd` et `bc3a5ff051cad084213192c972bc1a662c95bb02b87280c26d17589d369f9684` (contrôlées par `tests/remunerations.test.mjs`) ;
- classeur « Annexe-6-Donnees-PLFSS-2027.xlsx » publié avec l'annexe (SHA-256 `d01c3fbe32f38fe0693139d445ef69f343343b7e838a6a8aec769337ce2eab09`) : ses feuilles « Financements MCO-HAD-Urgences », « Financements SMR » et « Financements PSY » reprennent les tableaux de 2024 (mêmes valeurs que l'annexe 6 du PLFSS 2026), non ceux de 2025 ; non conservé, sauf la feuille « Détail des MIG » (ci-dessous).
- `plfss-2027-annexe6-donnees-mig-extrait.txt` (version 0.19.0) : feuille « Détail des MIG » du classeur (répartition des crédits des MIG alloués en 2024 par nature, source HAPI 2024), cellules non vides transcrites ligne par ligne (numéro de ligne, valeurs séparées par des tabulations, sans arrondi) ; SHA-256 `1117c581256470248c5eb09fa48d06bce432f7159f7fec0e23a1d32f96ffac02`. Ligne 3 reprise : « Dotation socle de financement des activités de recherche, d'enseignement et d'innovation », 2 016,7 M€ en 2024 (dotation socle des MERRI, répartie entre les trois offreurs selon les parts de 2023 publiées par l'Académie nationale de médecine).

Lu sur les images, ligne « TOTAL » (M€, 2025) : MCO et HAD, objectifs de santé publique 1 139,2, missions spécifiques 8 984,8, dotation annuelle de financement 414,6, dotation populationnelle des urgences 3 454,8, dotation complémentaire qualité des urgences 86,3, forfaits annuels 237,0, IFAQ 492,2, séjours 42 861,4, actes et consultations externes 5 462,2, produits de santé en sus 9 711,4 ; SMR, MIGAC 983,6, dotation populationnelle 4 237,5, dotation pédiatrique 229,7, plateaux techniques 105,2, IFAQ 91,2, séjours 4 347,3, actes externes 6,7, molécules en sus 52,1 ; psychiatrie, dotation populationnelle 9 465,1, nouvelles activités 30,1, activités spécifiques 334,0, recherche 13,3, transformation 674,3, IFAQ 113,5, file active 2 527,0, qualité du codage 20,7.

**Non reprise** (choix de l'auteur, 7 décembre 2026) : d'une année à l'autre, les dotations progressent d'environ 3 % (urgences 3 541,1 contre 3 446,4 ; psychiatrie, dotation populationnelle 9 465,1 contre 9 228,5 ; actes et consultations externes 5 462,2 contre 5 301,0), mais les séjours MCO passent de 51 123,1 à 42 861,4 (−16 %), les produits en sus de 11 752,4 à 9 711,4 (−17 %) et les séjours SMR de 5 338,8 à 4 347,3 (−19 %). Les sources des colonnes ne sont plus détaillées (« données ATIH » au lieu de « recettes séjours et suppléments y compris dialyse (y compris SMA) ») : le champ a changé sans être décrit (secteur ex-DG seul, année incomplète ou fin de la sécurisation modulée à l'activité, dont le complément versé en MCO et HAD en 2024 n'atteint que 0,82 Md€ d'après le classeur : 639 + 13 M€ dans le secteur ex-DG, feuille « Sécurisation exDG », et 154 + 12 M€ dans le secteur ex-OQN, feuille « Sécurisation exOQN »). La structure 2024 reste appliquée à toutes les années.

## Conditions de réutilisation

Aucune licence ni mention de réutilisation n'a été relevée sur le document ; la page des mentions légales du site de l'Assemblée nationale n'a pas été trouvée aux adresses essayées. Règle de l'auteur : un document public sans licence explicite est repris avec citation de la source. Les annexes au PLFSS sont des documents administratifs publiés par le Gouvernement ; leur réutilisation relève a priori du code des relations entre le public et l'administration (articles L321-1 et suivants), à faire confirmer par un juriste.

## Recherche sur l'exercice coordonné (décembre 2026)

Extraits relevés pour `docs/recherche/exercice-coordonne.md` ; aucun outil ni test ne les lit. Texte des pages par `pdftotext -layout`, sans modification, précédé du repère `===== Page N du PDF =====`. Documents téléchargés le 7 décembre 2026 sur assemblee-nationale.fr.

| Document | Adresse | PDF : SHA-256 | Pages extraites (PDF) | Extrait : SHA-256 |
|---|---|---|---|---|
| PLACSS 2025, annexe 1, REPSS « Maladie » (mai 2026) | https://www.assemblee-nationale.fr/dyn/contenu/visualisation/1113002/file/PLACSS%202025%20Annexe%201%20-%20REPSS%20Maladie%202026.pdf | `2aa57d68a17993847c1cb36f2b2e84cc7e68585be1ed0c3f3577582edeccbbb7` | 1, 11, 28, 29, 63, 166, 167 | `placss-2025-annexe1-repss-maladie-extrait.txt` : `e842a1a193034eb1f8981d72e5ff8e0e1b59c6cab2f153259b983ff0194fca0f` |
| PLACSS 2024, annexe 1, REPSS « Maladie » (mai 2025) | https://www.assemblee-nationale.fr/dyn/contenu/visualisation/922279/file/x.pdf | `c4a04dfd5feb528b985783e7a464b42b829a6cd5dce55369369094970643c8a3` | 1, 168 | `placss-2024-annexe1-repss-maladie-extrait.txt` : `c1951393ab66b5b2f5995cb8460d8cb9d398568c14b7e550baa293c25824f01e` |
| PLACSS 2025, annexe 3 « ONDAM et dépenses de santé » (mai 2026) | https://www.assemblee-nationale.fr/dyn/contenu/visualisation/1112982/file/x.pdf | `4e8bc4462b5253ddd45762d1d17637ef8b60c2b66b93a1b53ad2e2674f5c209f` | 1, 5, 6, 11, 12, 13, 15 | `placss-2025-annexe3-ondam-extrait.txt` : `1133c199d285e093cf1e0264d70e9e25cffb517d8c67a9bbe5d0719b11f2f09b` |
| PLFSS 2026, annexe 5 « ONDAM et dépenses de santé » (octobre 2025) | https://www.assemblee-nationale.fr/dyn/contenu/visualisation/1088682/file/PLFSS2026-Annexe5-2025-10-14_avec%20couverture-2.pdf | `000a060af2a725d079527094153e09a1f900c39a0abfc4c7b7675d73decabe1e` | 1, 16, 33 | `plfss-2026-annexe5-extrait.txt` : `d9ee274f64a8855258c44d9d3420c80c6554f5820b9b396dfb4c531251bbcfda` |

Les adresses en `/file/x.pdf` sont la forme générique servie par l'Assemblée nationale pour le même fichier.

## `placss-2023-annexe1-repss-maladie-extrait.txt` (version 0.78.0)

PLACSS 2023, annexe 1, rapport d'évaluation des politiques de sécurité sociale « Maladie » (mai 2024), pages 1, 159 et 160 du PDF (maisons de santé et centres de santé au 31 décembre 2023 ; tableau 1 : CPTS en janvier 2024, dont 546 sous contrat ACI) ; adresse : https://www.securite-sociale.fr/files/live/sites/SSFR/files/medias/PLACSS/2023/PLACSS_REPSS-2023_Maladie.pdf ; téléchargé le 20 décembre 2026 ; empreinte du PDF : `2754b223dbc3d68e3d214ad0ecc0cbde0cc57dff5997d48dad459c36e499da30` ; empreinte de l'extrait (`pdftotext -layout`) : `e3d29a5765eebf59a760952aacf4ef56c3946ba6636b87c5d2f6f4aff6590af1`. Aucune mention de reproduction dans le PDF.
