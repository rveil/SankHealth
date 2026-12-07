# Groupes de cliniques privées — extraits de pages

Chaque fichier `.txt` est l'extrait, sans modification des valeurs, de la page d'un document publié par un groupe de cliniques où figure son chiffre d'affaires : texte du PDF obtenu par `pdftotext -layout`, précédé du repère `===== Page N du PDF =====` (N : numéro de page du fichier PDF). Le document 2025 de Ramsay Santé n'a été consulté qu'au format ESEF (fichier XHTML de l'archive déposée auprès de l'AMF) : son extrait reprend le texte de la note concernée, balises retirées, une cellule de tableau par ligne précédée de « | ». Ils servent à `outils/importer-organismes.mjs` (constante `GROUPES_CLINIQUES`) ; `tests/organismes.test.mjs` contrôle que chaque valeur reprise figure dans l'extrait.

Tous les documents ont été téléchargés le 7 décembre 2026, en accès public, par requête HTTPS directe.

## Ramsay Santé (zone géographique France, exercice du 1er juillet au 30 juin)

- `ramsay-urd-2021-extrait.txt` : Document d'enregistrement universel 2021 (rapport financier annuel au 30 juin 2021), note 4.2, page 73 du PDF ; adresse : https://echanges.dila.gouv.fr/OPENDATA/AMF/324/8888/01/FC324424062_20211029.pdf ; empreinte du PDF : `ec90c80038d401372462c10d381dfee266d0db3a4cbc52687c132398f819cd94` ; empreinte de l'extrait : `57537997eaace870b670ec147ee5bf7e04b9caee2c3a801f1c83ee927c38260a`.
- `ramsay-urd-2023-extrait.txt` : Document d'enregistrement universel 2023, note 4.2, page 72 du PDF (exercices clos au 30 juin 2023 et, en comparaison, au 30 juin 2022) ; adresse : https://www.ramsaysante.fr/sites/default/files/pdf/GDS2023_URD_FR.pdf ; empreinte du PDF : `229a7ee2e8c1c8bd4d1fa80fc58b1422567dfdb39e516cb5943c287f5bcb7abf` ; empreinte de l'extrait : `2a974150a6a1732fb1278c627c56875e4edc0ae85e0530d02ec6314606f67654`.
- `ramsay-urd-2024-extrait.txt` : Document d'enregistrement universel 2024, note 4.2, page 72 du PDF ; adresse : https://www.ramsaysante.fr/sites/default/files/pdf/DEU-2024-30-10-24.pdf ; empreinte du PDF : `c65e8b4f0c291595a1bd7a73568394ea3a18e8cfc094c90528d3079467f2fc84` ; empreinte de l'extrait : `7a277f874f286ed16f6fda6e256b63e2bdd9b23ccc0b8b62696d1ccd7537ff14`.
- `ramsay-urd-2025-esef-extrait.txt` : Document d'enregistrement universel 2025, version ESEF, note 5.1 « Chiffre d'affaires » (tableau par zone géographique et composition du chiffre d'affaires) ; adresse de l'archive : https://echanges.dila.gouv.fr/OPENDATA/AMF/324/8888/01/FC324601659_20251029.zip ; empreinte de l'archive : `af3e1a23a8533e90c2f321a8b1fb59c4e7f65ab43e76d65c9461c8d456d232e7` ; fichier lu : `ramsaysante-2025-06-30-0-fr.html`, empreinte `dcf52184d41c4b087b9d1cdf8dce3af41c977a972eba08b6aa1fae330482c028` ; empreinte de l'extrait : `a594e5236b69e0a4341c0505bd820a82d08b7eef938a504518a7d79b17eaa9c7`.

Le document 2022 (https://www.ramsaysante.fr/sites/default/files/pdf/Document%20d%27Enregistrement%20Universel%202022.pdf, empreinte `dc8fe9a77cb1ec576fbbc57264ca1f48cd6d639f337ccc928a997e50bf6e0f1e`) a aussi été lu : son tableau par zone géographique (page 69) donne le même montant pour l'exercice 2021-2022 que la colonne de comparaison du document 2023, retenue parce que son texte se lit ligne à ligne.

## Elsan (montants arrondis à 0,1 Md€)

- `elsan-dpef-2021-extrait.txt` : Déclaration de performance extra-financière 2021, page 5 du PDF ; adresse : https://www.elsan.care/sites/default/files/DPEF%202021%20ELSAN%20INTERACTIVE_0.pdf ; empreinte du PDF : `dc80385292e982f70679a881571aa3826af74bbef274b7d4bb55c5f46aad0886` ; empreinte de l'extrait : `757f5b305b5167136b820e604087b3ac0b2f682762ab6a9a2837896918f9371c`.
- `elsan-dpef-2022-extrait.txt` : Déclaration de performance extra-financière 2022, page 6 du PDF ; adresse : https://res.cloudinary.com/dpkkwt8w0/image/upload/DPEF%20ELSAN%202022_INTERACTIF.pdf ; empreinte du PDF : `12a3d543c4a2bde96ffc19bb256c325bdc630ea3d17609b9089d0995e88c2b99` ; empreinte de l'extrait : `6a80cb4230be6e26cb0343d223a743e40e1888ea02ec78c1249b775d05fce6c2`.
- `elsan-dpef-2023-extrait.txt` : Déclaration de performance extra-financière 2023, page 7 du PDF ; adresse : https://res.cloudinary.com/dpkkwt8w0/image/upload/DPEF%202023.pdf ; empreinte du PDF : `894696681e0aebeb8613b50aee846a6df75f6721490ddf78560270f71acf5143` ; empreinte de l'extrait : `aafa7c1b62e440f7670640a8d157aa7b48ad71584d8cab6a404c8f7157de56ea`.
- `elsan-rd-2024-extrait.txt` : Rapport de durabilité 2024, page 6 du PDF ; adresse : https://res.cloudinary.com/dpkkwt8w0/image/upload/Rapport%20de%20durabilit%C3%A9%20ELSAN%2024.pdf ; empreinte du PDF : `c6acfc4fbf44811c0f1bccd74107a23238dd388ac606a2e7316090ba4719baf2` ; empreinte de l'extrait : `9e8a54f2ca41f5f3f171495111852995d7d42a244ea25c5713b34fe6f40fe2d2`.
- `elsan-rd-2025-extrait.txt` : Rapport de durabilité 2025, page 6 du PDF (le montant, « 3,3 », est séparé de son intitulé dans le texte extrait ; il a aussi été lu sur le rendu de la page) ; adresse : https://res.cloudinary.com/dpkkwt8w0/raw/upload/v1780559697/2026-06/RD%202025%20bd.pdf ; empreinte du PDF : `8003398559a1b7dfed50a9e1efba559b9e8c3fcc7767f5d841d925883fe05b8a` ; empreinte de l'extrait : `3e22f4cb02217e44f59f1c0553cea4238aaad309f7d8e51cfa2fda09535f7341`.

Les documents de 2022 à 2025 sont hébergés chez un prestataire (`res.cloudinary.com`) ; les liens ont été pris sur la page RSE du site `www.elsan.care`.

## Vivalto Santé (sites français, montants arrondis à 0,1 Md€)

- `vivalto-dpef-2023-extrait.txt` : Déclaration de performance extra-financière 2023, page 6 du PDF ; adresse : https://www.vivalto-sante.fr/sites/default/files/2025-12/Declaration-de-Performance-Extra-Financiere-2023-Vivalto-Sante.pdf ; empreinte du PDF : `b9e58afb79f330667b6c89876f1c30d070c07e24b098fd8df3d38a96f399bbc3` ; empreinte de l'extrait : `eb5e143abb4b08ebc1a958ab9139d3cb35c4bfb8abb3b9c9fc655b3b5524f1f4`.
- `vivalto-dpef-2024-extrait.txt` : Déclaration de performance extra-financière 2024, page 6 du PDF ; adresse : https://www.vivalto-sante.fr/sites/default/files/2025-12/Declaration-de-Performance-Extra-Financiere-2024-Vivalto-Sante.pdf ; empreinte du PDF : `e85002473ba8779ea1c85bffebeb60bcb06f9290fd44e83f319151a878645127` ; empreinte de l'extrait : `db7b19dc44ae8d19bb82da337c79bc79323541e5144f862871cd479b67fda87b`.

## Non trouvés

- Almaviva Santé : aucun document lu. Les sites du groupe ont été refusés par le réseau de l'environnement de travail ; les versions publiques des décisions de l'Autorité de la concurrence sur ses acquisitions ne donnent pas de montant.
- Vivalto Santé : aucun document retrouvé pour 2021 et 2022 ; pour 2025, la plaquette « L'Essentiel Groupe 2026 » ne donne que le chiffre d'affaires du groupe (sept pays) et la part de la France (47 %), non reprise.
- Ramsay Santé, exercice clos au 30 juin 2026 : le communiqué de résultats annuels consulté (6 octobre 2026) ne donne pas de chiffre d'affaires pour la zone France.

## Conditions de réutilisation

Aucun de ces documents ne porte de licence ni de condition de réutilisation (seuls des crédits photographiques y figurent). Ce sont des documents publics, publiés par les groupes ou déposés auprès de l'Autorité des marchés financiers ; seuls des chiffres en sont repris, avec la citation de leur source (groupe, titre, exercice, page), dans `data/sources.json` et dans la référence de chaque valeur.
