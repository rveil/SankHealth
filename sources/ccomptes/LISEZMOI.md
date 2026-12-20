# Cour des comptes — note d'exécution budgétaire de la mission Santé — extrait

`neb-2025-sante-extrait.txt` contient la page 37 du PDF (texte `pdftotext -layout`, sans modification) de la note « Mission Santé — Analyse de l'exécution budgétaire 2025 » :

- adresse : https://www.ccomptes.fr/sites/default/files/2026-04/NEB-2026-Sante.pdf ;
- téléchargée le 6 décembre 2026 ; PDF complet : SHA-256 `189b3ccfe8966f82ce4866d7395baef25bf6c9d85cb5da3f52d6d8564a5ab6ac` ;
- extrait : SHA-256 `d621a7b2f568f263e5741289ac5a957a353fac0ca892a19c6ab19ff64fa13698` (contrôlé par `tests/organismes.test.mjs`).

La page porte le tableau n° 11 « Évolution des dépenses d'intervention du programme 183 » (LFI et exécuté, 2021 à 2025), dont les lignes « Dont AME de droit commun », « Dont soins urgents » et « Total AME » sont reprises pour l'aide médicale de l'État. La note de 2023 du même organisme (tableau n° 10) donne les mêmes valeurs d’exécution pour 2021, 2022 et 2023.

## `neb-2025-sante-p19-p28-extrait.txt` (contrôle du 8 décembre 2026)

Pages 19 et 28 du PDF (texte `pdftotext -layout`, sans modification, précédé du repère `===== Page N du PDF =====`) de la même note « Mission Santé — Analyse de l'exécution budgétaire 2025 », téléchargée de nouveau le 8 décembre 2026 : même adresse, même empreinte (`189b3ccfe8966f82ce4866d7395baef25bf6c9d85cb5da3f52d6d8564a5ab6ac`). Extrait : SHA-256 `83417d72d120494e2f3c74ae22d13883efbbcf6491da811ffe8d193fbec45b00`.

- p. 19 : tableau n° 2 « crédits prévus en PLF, votés en LFI, exécutés et réellement payés par l'assurance maladie entre 2023 et 2025 pour l'AME de droit commun » (2023 : exécutés 1 076,0 M€ ; dépense réelle de la CNAM 1 096,0 M€) ;
- p. 28 : tableau n° 9 « évolution des dépenses d'AME de droit commun facturées (en M€) » (total 2023 : 1 096,00 ; 2024 : 1 255,00 ; 2025, prévision : 1 351,00).

Usage : montant facturé de l'AME de droit commun en 2023 (`data/ecarts.json`, point « ame »).

## `role-chu-2017-extrait.txt` (version 0.19.0)

Page 9 du PDF (synthèse ; texte `pdftotext -layout`, sans modification) du rapport « Le rôle des CHU dans l'enseignement supérieur et la recherche médicale », communication à la commission des affaires sociales du Sénat, décembre 2017 (publié le 18 janvier 2018) :

- adresse : https://www.ccomptes.fr/sites/default/files/2018-01/20180118-rapport-role-des-CHU.pdf ;
- téléchargé le 7 décembre 2026 par requête HTTPS directe ; PDF complet (246 pages) : SHA-256 `fa4684c8f600bfa02ec948196694a1e87cb732014121eb54c8184a813528a792` ;
- extrait : SHA-256 `f8df3354461f12ed1e6d44b3cc7a473c5ffc1c99c3b90de71c882d3b359401f2` (contrôlé par `tests/remunerations.test.mjs`).

Phrase reprise : « En 2016, ces financements MERRI s'élèvent à 3,5 Md€, dont la très grande majorité (73 %) est versée aux CHU. » Citée pour mémoire dans la méthode du mode MIGAC des hôpitaux publics. La répartition appliquée est celle, plus récente, de la dotation socle en 2023 (Académie nationale de médecine, 2024 : `sources/academie-medecine/`).

## Recherche sur l'exercice coordonné (décembre 2026)

Extraits relevés pour `docs/recherche/exercice-coordonne.md` (MSP, CPTS, centres de santé) ; repris depuis la version 0.31.0 comme repères hors champ dans les fiches des structures d’exercice coordonné (`data/consommation.json`, `reperes`), et lus par `tests/exercice-coordonne.test.mjs`. Texte des pages obtenu par `pdftotext -layout`, sans modification, précédé du repère `===== Page N du PDF =====` (numéro de page du fichier PDF). Documents téléchargés le 7 décembre 2026 sur ccomptes.fr par requête HTTPS directe.

| Document | Adresse | PDF : SHA-256 | Pages extraites (PDF) | Extrait : SHA-256 |
|---|---|---|---|---|
| Cour des comptes, « Le dispositif du médecin traitant », communication à la commission des affaires sociales de l'Assemblée nationale, septembre 2026 | https://www.ccomptes.fr/sites/default/files/2026-09/20260930-Dispositif-du-medecin-traitant.pdf | `bce314728987a8c7625f846d448c6b3fc0439d64fb95dbcc9d13886b8393cd36` | 1, 19, 42, 43, 53, 56, 84, 88, 90 à 93 | `medecin-traitant-2026-extrait.txt` : `9ac4b9e97c38b29f15f648dfeb9b6f1a7809719b5bed90c715496995750562ed` |
| Cour des comptes, rapport public thématique « L'organisation territoriale des soins de premier recours », mai 2024 (avec la réponse de la Cnam) | https://www.ccomptes.fr/sites/default/files/2024-06/20240513-Organisation_territoriale-soins-premier-recours.pdf | `2044128490c216fdf6b002a070d154f104c6e166b4b05bdbc9f9785813d78555` | 1, 53, 54, 56, 60, 71, 72, 166 à 170, 173, 174 | `premier-recours-2024-extrait.txt` : `e0fe95fd9fcb01fff82f98802391b3d5baf4a4794cbcfdd2202c15a4d6635a30` |
| Cour des comptes, « Sécurité sociale 2022 » (RALFSS), octobre 2022 | https://www.ccomptes.fr/sites/default/files/2023-10/20221004-rapport-securite-sociale-2022.pdf | `c50619c68bbc728b51b8d19157bb1bd0e5f34d2ceebad5e259bb7dde8444a284` | 1, 147 | `ralfss-2022-extrait.txt` : `f25710c37daf8b73c6287f52bc520595abe433e70979c50ab1e4c980a7db5b16` |
| Cour des comptes, RALFSS 2023, mai 2023 | https://www.ccomptes.fr/sites/default/files/2023-10/20230524-RALFSS-2023_0.pdf | `94e6bbfc5e2ae99befd433e38c2bd11137eef6312629aa4bc578f351c5c86cfa` | 1, 149, 180 | `ralfss-2023-extrait.txt` : `112a04b7eee5b59d600c40563abc7b4d6bec2f26e730708fe9df7f640196e7a3` |
| Cour des comptes, « La sécurité sociale 2026 » (RALFSS), mai 2026 | https://www.ccomptes.fr/sites/default/files/2026-09/20260527-RALFSS-2026.pdf | `830dff64264a9459acbc68c5a2f1df6c4f850d7f40f79bf2e3287c2b3881bf96` | 1, 202, 212 | `ralfss-2026-extrait.txt` : `762a4356ea8b14c1e37504249c0094e98be1192bf3379cb16a83b29444d4ed5d` |

Consultés sans rien y trouver sur les montants de l'exercice coordonné : RALFSS 2024 (https://www.ccomptes.fr/sites/default/files/2024-06/20240529-RALFSS-2024.pdf) et RALFSS 2025 (https://www.ccomptes.fr/sites/default/files/2025-05/20250526-RALFSS-2025_0.pdf).

## Extension de l'onglet « Effectifs » (version 0.78.0)

Téléchargés le 20 décembre 2026 ; texte `pdftotext -layout`, une page après l'autre, précédée du repère `===== Page N du PDF =====`.

- `ralfss-2026-ch7-transports-extrait.txt` : La sécurité sociale 2026 (RALFSS), chapitre VII « Les transports de patients à la charge de l'assurance-maladie », mai 2026, pages 1, 4 (chiffres clés : parc de véhicules) et 16 du PDF (39 112 taxis conventionnés en 2024) ; adresse : https://www.ccomptes.fr/sites/default/files/2026-05/20260527-RALFSS-2026-7-Transports-patients-a-la-charge-de-l-assurance-maladie.pdf ; empreinte du PDF : `f64515a444a4c4a28998fb3d86fb9bba015592ddfdf84109a077df8cc5063e07` ; empreinte de l'extrait : `1baade98d817be27b202ff2862982e44d0f5899188e03a36c3a70fb617821b2e`.
- `audit-flash-ipa-2023-extrait.txt` : audit flash « Les infirmiers en pratique avancée », juillet 2023, pages 1, 7, 9 et 16 du PDF (131 IPA libéraux fin août 2022) ; adresse : https://www.ccomptes.fr/system/files/2023-07/20230705-Infirmiers-en-pratique-avancee.pdf ; empreinte du PDF : `d213349e328e1b042368a896b32e054a4523c55a3a7c9a3bfe29b11a5f769048` ; empreinte de l'extrait : `e771d71f72832d1ccb4c312e1caed67f08acaad976ec09548897c4c474c0b539`.

Mention de reproduction du site de la Cour (page des mentions légales, relevée le 20 décembre 2026), recopiée mot pour mot : « À l'exception de l'iconographie (photos tmaubert - Cour des comptes), sauf mention spécifiée (droits réservés), la reproduction des contenus de ce site est autorisée, sous réserve du respect : de la mention explicite du site www.ccomptes.fr comme source des éléments reproduits et des mentions permettant de déterminer la nature et l'origine des documents reproduits (date, intitulé, formation juridictionnelle...) ; de l'intégrité des données qui suppose que la teneur et la portée des textes et informations reproduits ne soient pas altérées, notamment par des retraitements (modifications des contenus, insertion de commentaires sans que ceux-ci puissent être clairement distingués du texte authentique, coupes altérant le sens du document) de nature à induire le lecteur en erreur. »
