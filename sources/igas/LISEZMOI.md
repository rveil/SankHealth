# IGAS — extraits

## IGAS-IGF — « La chaîne de distribution pharmaceutique » (janvier 2026) — extrait

### `igas-igf-2026-distribution-extrait.txt`

- document : rapport conjoint de l'Inspection générale des affaires sociales (n° 2025-094R) et de l'Inspection générale des finances (n° 2025-E-094-03), « La chaîne de distribution pharmaceutique », janvier 2026, publié le 7 mai 2026 (page https://www.igas.gouv.fr/la-chaine-de-distribution-pharmaceutique) ;
- adresse du PDF : https://www.igas.gouv.fr/sites/igas/files/2026-05/Rapport%20IGAS-IGF%20chaine%20de%20distribution%20pharmaceutique%20%282026%29.pdf (33 pages), téléchargé le 8 décembre 2026 par requête HTTPS directe ;
- empreinte SHA-256 du PDF : `0ccdee01f9e8e874fe41489dbbe817c6138feaa86ff6c00a9874978b2fb27dc8` ;
- pages extraites (numéros de page du PDF ; pages 6 et 7 du rapport imprimé) : 12 (marge du grossiste-répartiteur « fixée en proportion du PFHT (~ 7%) avec un plafond à 32,50 € et un plancher à 0,3 € », forfait de 0,63 € pour les spécialités conservées au froid, abandon de la marge sur les génériques) et 13 (tableau 2 « Barème de calcul des marges des officines et des grossistes-répartiteurs » : 6,93 % pour les grossistes-répartiteurs, d'après l'arrêté du 4 août 1987) ; texte `pdftotext -layout`, sans modification, précédé du repère `===== Page N du PDF =====` ;
- empreinte SHA-256 de l'extrait : `6d1b0a76e6bdb5f65b01e78a218306a7e13a1e33584500f915973036a33b041f`.

Usage : marge brute des grossistes-répartiteurs du profil d'emploi « grossistes » (`outils/profils-emploi.mjs`, `BAREME_REPARTITEURS`). Les pages de titre, qui nomment les membres de la mission, ne sont pas reprises.

Réutilisation : pied de page du site de l'IGAS (consulté le 8 décembre 2026) : « Sauf mention explicite de propriété intellectuelle détenue par des tiers, les contenus de ce site sont proposés sous licence etalab-2.0. »

## Recherche sur l’exercice coordonné (décembre 2026)

Extraits relevés pour `docs/recherche/exercice-coordonne.md` ; repris dans les fiches des structures d’exercice coordonné (version 0.31.0). Texte des pages par `pdftotext -layout`, sans modification, précédé du repère `===== Page N du PDF =====` (numéro de page du fichier PDF). Documents téléchargés le 7 décembre 2026 par requête HTTPS directe.

| Document | Adresse | PDF : SHA-256 | Pages extraites (PDF) | Extrait : SHA-256 |
|---|---|---|---|---|
| IGAS, *Évaluation du modèle économique des centres de santé pluriprofessionnels*, rapport n° 2023-034R (mars 2024, publié en février 2025) | https://www.vie-publique.fr/files/rapport/pdf/297303.pdf (copie sur vie-publique.fr) | `bc7f012dda148f8852ef0e06ce2f5f42aa80f9443609dd0d855fa8b26a074a10` | 1, 45 | `cds-pluriprofessionnels-2025-rapport-extrait.txt` : `cead924af8d1a1859b596baae2461083c6eb09d81ed625ea16d87dcfcc2c3be5` |
| idem, annexes | https://www.igas.gouv.fr/sites/igas/files/2025-02/Rapport%20Igas%20-%20Centres%20de%20Sant%C3%A9%20pluriprofessionnels%20annexes_0.pdf | `ffb1b38664e70ae421dca4f89e367430c93f783e224530f6e8f23cd21fbd8d16` | 1, 22, 23, 124, 125, 128 | `cds-pluriprofessionnels-2025-annexes-extrait.txt` : `531571795b3b387eeb9ff99b51c073008313d1c7f1f691a0e534d3b29162d2db` |

Les montants viennent de la plateforme déclarative e-CDS : champ limité aux centres qui ont saisi et validé leurs données (hors centre LIVI ; les centres des collectivités territoriales y sont peu présents). Ce sont des minorants pour l'ensemble des centres.
