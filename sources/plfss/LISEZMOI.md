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
- classeur « Annexe-6-Donnees-PLFSS-2027.xlsx » publié avec l'annexe (SHA-256 `d01c3fbe32f38fe0693139d445ef69f343343b7e838a6a8aec769337ce2eab09`) : ses feuilles « Financements MCO-HAD-Urgences », « Financements SMR » et « Financements PSY » reprennent les tableaux de 2024 (mêmes valeurs que l'annexe 6 du PLFSS 2026), non ceux de 2025 ; non conservé.

Lu sur les images, ligne « TOTAL » (M€, 2025) : MCO et HAD, objectifs de santé publique 1 139,2, missions spécifiques 8 984,8, dotation annuelle de financement 414,6, dotation populationnelle des urgences 3 454,8, dotation complémentaire qualité des urgences 86,3, forfaits annuels 237,0, IFAQ 492,2, séjours 42 861,4, actes et consultations externes 5 462,2, produits de santé en sus 9 711,4 ; SMR, MIGAC 983,6, dotation populationnelle 4 237,5, dotation pédiatrique 229,7, plateaux techniques 105,2, IFAQ 91,2, séjours 4 347,3, actes externes 6,7, molécules en sus 52,1 ; psychiatrie, dotation populationnelle 9 465,1, nouvelles activités 30,1, activités spécifiques 334,0, recherche 13,3, transformation 674,3, IFAQ 113,5, file active 2 527,0, qualité du codage 20,7.

**Non reprise** (choix de l'auteur, 7 décembre 2026) : d'une année à l'autre, les dotations progressent d'environ 3 % (urgences 3 541,1 contre 3 446,4 ; psychiatrie, dotation populationnelle 9 465,1 contre 9 228,5 ; actes et consultations externes 5 462,2 contre 5 301,0), mais les séjours MCO passent de 51 123,1 à 42 861,4 (−16 %), les produits en sus de 11 752,4 à 9 711,4 (−17 %) et les séjours SMR de 5 338,8 à 4 347,3 (−19 %). Les sources des colonnes ne sont plus détaillées (« données ATIH » au lieu de « recettes séjours et suppléments y compris dialyse (y compris SMA) ») : le champ a changé sans être décrit (secteur ex-DG seul, année incomplète ou fin de la sécurisation modulée à l'activité, dont le complément versé en MCO et HAD en 2024 n'atteint que 0,82 Md€ d'après le classeur : 639 + 13 M€ dans le secteur ex-DG, feuille « Sécurisation exDG », et 154 + 12 M€ dans le secteur ex-OQN, feuille « Sécurisation exOQN »). La structure 2024 reste appliquée à toutes les années.

## Conditions de réutilisation

Aucune licence ni mention de réutilisation n'a été relevée sur le document ; la page des mentions légales du site de l'Assemblée nationale n'a pas été trouvée aux adresses essayées. Règle de l'auteur : un document public sans licence explicite est repris avec citation de la source. Les annexes au PLFSS sont des documents administratifs publiés par le Gouvernement ; leur réutilisation relève a priori du code des relations entre le public et l'administration (articles L321-1 et suivants), à faire confirmer par un juriste.
