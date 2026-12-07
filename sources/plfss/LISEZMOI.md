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
- l'annexe 6 du PLFSS 2027 (financements 2025) n'était pas en ligne sur les sites de l'Assemblée nationale ni du Sénat.

## Conditions de réutilisation

Aucune licence ni mention de réutilisation n'a été relevée sur le document ; la page des mentions légales du site de l'Assemblée nationale n'a pas été trouvée aux adresses essayées. Règle de l'auteur : un document public sans licence explicite est repris avec citation de la source. Les annexes au PLFSS sont des documents administratifs publiés par le Gouvernement ; leur réutilisation relève a priori du code des relations entre le public et l'administration (articles L321-1 et suivants), à faire confirmer par un juriste.
