# Fiches de la DREES (comptes de la santé, établissements de santé) — extraits de pages

Chaque fichier `.txt` est l'extrait, sans modification des valeurs, des pages utiles d'une fiche de publication de la DREES : texte du PDF obtenu par `pdftotext -layout`, une page après l'autre, précédée du repère `===== Page N du PDF =====` (N : numéro de page du PDF de la fiche, non de la publication complète). Ils servent à `outils/importer-organismes.mjs` (spécialités médicales et modes d'exercice des généralistes, poids de l'AP-HP et des autres CHR) ; `tests/organismes.test.mjs` contrôle que chaque valeur reprise figure à la page citée.

Tous les fichiers ont été téléchargés le 7 décembre 2026 sur le site de la DREES (`drees.solidarites-sante.gouv.fr`), en accès public, par requête HTTPS directe.

## `cns-2026-fiche11-extrait.txt`

- publication : Les dépenses de santé en 2025 (comptes de la santé, édition 2026), fiche 11 « Les soins des médecins généralistes » ;
- adresse : https://drees.solidarites-sante.gouv.fr/sites/default/files/2026-09/CNS2026%20-%20Fiche%2011%20-%20Les%20soins%20des%20m%C3%A9decins%20g%C3%A9n%C3%A9ralistes.pdf ;
- empreinte SHA-256 du PDF téléchargé : `597271710a035c7dad3db9da05b9ab60cd8e6308d8ab337a12cdbf7f6d9edd49` ;
- pages extraites : 1 (tableau 1 : soins courants des généralistes, 2015 à 2025) et 4 (tableau 4 : décomposition par type de médecin généraliste en 2025) ;
- empreinte SHA-256 de l'extrait : `19617df33663c9b0d52c90c8ce8202707d5e6b7b695da3beb93a8670534f35cd` (contrôlée par `tests/organismes.test.mjs`).

## `cns-2026-fiche12-extrait.txt`

- publication : Les dépenses de santé en 2025 (comptes de la santé, édition 2026), fiche 12 « Les soins des médecins spécialistes » ;
- adresse : https://drees.solidarites-sante.gouv.fr/sites/default/files/2026-09/CNS2026%20-%20Fiche%2012%20-%20Les%20soins%20des%20m%C3%A9decins%20sp%C3%A9cialistes.pdf ;
- empreinte SHA-256 du PDF téléchargé : `18375d2bd20ba824eb962e589d5e47c672f4b2f03857e8a3ab6afd46708cd0c1` ;
- pages extraites : 1 (tableau 1 : soins courants des spécialistes, 2015 à 2025) et 3 (tableau 2 : décomposition par spécialité en 2025) ;
- empreinte SHA-256 de l'extrait : `85681a73846a6a35dcd9f1510abf2bde692906339890c891b4bee509a852c4ef` (contrôlée par `tests/organismes.test.mjs`).

## `cns-2025-fiche04-extrait.txt`

- publication : Les dépenses de santé en 2024 (comptes de la santé, édition 2025), fiche 4 « Les soins des médecins généralistes » ;
- adresse : https://drees.solidarites-sante.gouv.fr/sites/default/files/2025-09/CNS%20-%20Fiche%2004%20-%20Les%20soins%20des%20m%C3%A9decins%20g%C3%A9n%C3%A9ralistes.pdf ;
- empreinte SHA-256 du PDF téléchargé : `5031367c97a04d74e23bc75f86c86d40c8cf3b45762f525168880a409c22a762` ;
- pages extraites : 1 (tableau 1) et 5 (tableau 4 : décomposition par type de médecin généraliste en 2024) ;
- empreinte SHA-256 de l'extrait : `ef1b12af587d584401c3ee129fe2950f4c885be115306c0a640e20cb5d043779` (contrôlée par `tests/organismes.test.mjs`).

## `es-2023-fiche07-extrait.txt`

- publication : Les établissements de santé en 2021 (Les Dossiers de la DREES n° 111, juillet 2023), fiche 7 « La situation économique et financière des hôpitaux publics » ;
- adresse : https://drees.solidarites-sante.gouv.fr/sites/default/files/2023-07/7%20-%20La%20situation%20%C3%A9conomique%20et%20financi%C3%A8re%20des%20h%C3%B4pitaux%20publics.pdf ;
- empreinte SHA-256 du PDF téléchargé : `9716609869ac6cc4b78c423f439685e5ea1a4104c2c2f67bf9a9af1a508b9162` ;
- pages extraites : 2 (tableau 1 : excédent ou déficit des hôpitaux publics, poids dans les recettes en 2021) ;
- empreinte SHA-256 de l'extrait : `85dd6f4e52dc521e5e24a94b052fcf296350ccd31517c733e1d5ef2681000b65` (contrôlée par `tests/organismes.test.mjs`).

## `es-2024-fiche27-extrait.txt`

- publication : Les établissements de santé en 2022 (édition 2024), fiche 27 « La situation économique et financière des hôpitaux publics » ;
- adresse : https://drees.solidarites-sante.gouv.fr/sites/default/files/2024-07/ES24%20-%20Fiche%2027%20-%20La%20situation%20%C3%A9conomique%20et%20financi%C3%A8re%20des%20h%C3%B4pitaux%20publics.pdf ;
- empreinte SHA-256 du PDF téléchargé : `ab9f269924ef8680da99d554c5f0fa504585d5e7e0509cc159c7f83bf3a19739` ;
- pages extraites : 2 (tableau 1, poids dans les recettes en 2022) ;
- empreinte SHA-256 de l'extrait : `76b3fc8f80f00108e5be7bb2b536294cd423e472d84ed8131c42cd6166cf4374` (contrôlée par `tests/organismes.test.mjs`).

## `es-2025-fiche23-extrait.txt`

- publication : Les établissements de santé en 2023 (édition 2025), fiche 23 « La situation économique et financière des hôpitaux publics » ;
- adresse : https://drees.solidarites-sante.gouv.fr/sites/default/files/2025-07/ES%202025%20-%20Fiche%2023%20-%20La%20situation%20%C3%A9conomique%20et%20financi%C3%A8re%20des%20h%C3%B4pitaux%20publics.pdf ;
- empreinte SHA-256 du PDF téléchargé : `3c70ba9614f9ab8683c1ca50a46616dad207dd2cec450a9d3bdd88de0022d118` ;
- pages extraites : 2 (tableau 1, poids dans les recettes en 2023) ;
- empreinte SHA-256 de l'extrait : `a906be539c179956d1e06d0c58d564263b0092aa36139357ff71e53aaf2733ba` (contrôlée par `tests/organismes.test.mjs`).

## `es-2026-fiche25-extrait.txt`

- publication : Les établissements de santé en 2024 (édition 2026), fiche 25 « La situation économique et financière des hôpitaux publics » ;
- adresse : https://drees.solidarites-sante.gouv.fr/sites/default/files/2026-07/ES%202026%20-%20Fiche%2025%20-%20La%20situation%20%C3%A9conomique%20et%20financi%C3%A8re%20des%20h%C3%B4pitaux%20publics.pdf ;
- empreinte SHA-256 du PDF téléchargé : `ac8b25e354eb845b07be12acdc2e97434340e7e3469980ec5a45b4f5b8dfd3e0` ;
- pages extraites : 2 (tableau 1, poids dans les recettes en 2024) ;
- empreinte SHA-256 de l'extrait : `4549191182f741a6be721fd2baef7df6a4938b05f1fea38635fa1882b585a604` (contrôlée par `tests/organismes.test.mjs`).

## Conditions de réutilisation

Le pied de page du site de la DREES indique : « Sauf mention contraire, tous les contenus de ce site sont sous licence etalab-2.0 » (page d'accueil consultée le 7 décembre 2026, lien vers la Licence Ouverte 2.0 d'Etalab ; les jeux de données de data.drees portent la mention « Licence Ouverte v2.0 (Etalab) »). La licence autorise la réutilisation, y compris commerciale, à condition de mentionner la source et la date de la dernière mise à jour. Les fiches elles-mêmes ne portent pas de mention contraire. Les extraits conservés ici sont limités aux tableaux repris ; la source (DREES), le titre de la fiche et l'édition sont cités dans `data/sources.json` et dans la référence de chaque valeur.

## Usage

- `drees_cns2026_f12` : montants des dix spécialités les plus dépensières en 2025 (tableau 2, colonne « Total ») et totaux 2021 à 2025 (tableau 1) ;
- `drees_cns2026_f11`, `drees_cns2025_f04` : soins des médecins généralistes hors MEP et des médecins à expertise particulière (MEP), 2025 et 2024 (tableau 4) ;
- `drees_es2023_f07`, `drees_es2024_f27`, `drees_es2025_f23`, `drees_es2026_f25` : poids de l'AP-HP et des autres CHR dans les recettes des hôpitaux publics, 2021 à 2024 (tableau 1, colonne « Poids dans les recettes »).

Les fiches des comptes de la santé de l'édition 2025 (fiche 5, spécialistes) ont aussi été lues le 7 décembre 2026 mais non retenues : voir la lacune `ms_specialites_2021_2024` de `data/organismes.json`.
