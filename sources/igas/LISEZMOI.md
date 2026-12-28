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

## `igas-igf-2025-hopitaux-extrait.txt`

- document : rapport conjoint IGAS (n° 2025-030R) et IGF (n° 2025-E-023-02), « Face à la gravité de la situation financière des hôpitaux publics, renforcer l'efficience par une intégration territoriale », septembre 2025, publié en décembre 2025 ;
- adresse du PDF : https://www.igas.gouv.fr/sites/igas/files/2025-12/Sitiuation_financi%C3%A8re_des_h%C3%B4pitaux%20publics%2C_renforcer_l%27efficience_par_une_int%C3%A9gration_territoriale_%28Igas-IGF%29.pdf (578 pages), téléchargé le 8 décembre 2026 par requête HTTPS directe ;
- empreinte SHA-256 du PDF : `a53e0462af2da8527dc1c4374e154dad512ba6f3af00bfd24dbcaeff126628f0` ;
- pages extraites : 121 et 122 (annexe I, tableau 9 « Détail des charges des établissements publics de santé sur la période 2019-2023 », Diamant, cube DGFiP : comptes 6021 « Produits pharmaceutiques et produits à usage médical », 6022 « Fournitures, produits finis et petit matériel médical et médico-technique », 6066 « Fournitures médicales », 6071, total des charges de titre 2 ; aussi comptes 631 « Impôts, taxes et versements assimilés sur rémunération (administration des impôts) », 633 « … (autres organismes) », 63 « autres impôts et taxes » et total des charges, pour la part d'impôts et taxes du profil « etab_public ») ;
- empreinte SHA-256 de l'extrait : `f26671a1feacf451c59b6fdec2a30df1d14195ebea989724703b6d57c27dd25e`.

## `igas-igf-2025-produits-extrait.txt` (version 0.91)

- document : même rapport que `igas-igf-2025-hopitaux-extrait.txt`, copie de vie-publique.fr (https://www.vie-publique.fr/files/rapport/pdf/302136.pdf, 578 pages), téléchargée le 28 décembre 2026 ; empreinte SHA-256 du PDF : `003d8c9a0166b84dafb6139d8867585727348cf7235c807acf05bcaf8ed76ae3` ;
- page extraite : 116 (annexe I, tableau 8 : produits des établissements publics de santé en 2019, 2021 et 2023, par compte) ;
- empreinte SHA-256 de l'extrait : `9d73e0f6103fa4ac004f8756976f64d3817b7c110a8f10ce59e29450e01a141c`.

Usage : évolution des comptes 7311x et 7312 entre 2021 et 2023, qui ramène à 2021 la structure des financements du secteur ex-DG (`outils/importer-remunerations.mjs`, `COMPTES_EPS`). Le compte 73115 (réadaptation) ne reçoit la part principale de cette activité qu'à partir de la réforme de 2023, le compte 73117 la portait avant : les deux sont lus ensemble.

## `igas-igf-2024-dm-extrait.txt`

- document : rapport conjoint IGAS (n° 2023-117R) et IGF (n° 2023-M-106-03), « Revue de dépenses : les dispositifs médicaux », mars 2024 ;
- adresse du PDF : https://www.igas.gouv.fr/sites/igas/files/2024-09/Rapport%20Igas-IGF%20dispositifs%20m%C3%A9dicaux%20%28revue%20de%20d%C3%A9penses%29.pdf (277 pages), téléchargé le 8 décembre 2026 ;
- empreinte SHA-256 du PDF : `85dba22a73de82173cacad94a55dbec7e043639842de444439903bbfaa5c3b9c` ;
- page extraite : 15 (graphique 3 « Évolution des charges de dispositifs médicaux des hôpitaux en M€ (2016-2022) », base Diamant, établissements publics de santé ; valeurs 2022 contrôlées sur l'image de la page : dispositifs stériles 1 365, fournitures de laboratoire et outils de diagnostic in vitro 980, dispositifs non stériles à usage unique 725, autres 403) ;
- empreinte SHA-256 de l'extrait : `fe4e0a7aaae45c16408e68d077b28872963ac2ce08d09f8c504756ea80890bbe`.

Usage des deux rapports : partage des achats de biens médicaux des établissements entre médicaments, dispositifs médicaux et consommables (`outils/profils-emploi.mjs`, `ACHATS_EPS_2023`, `DM_INTRA_GHS_2022`). Les pages de titre, qui nomment les membres des missions, ne sont pas reprises.

## Recherche sur l’exercice coordonné (décembre 2026)

Extraits relevés pour `docs/recherche/exercice-coordonne.md` ; repris dans les fiches des structures d’exercice coordonné (version 0.31.0). Texte des pages par `pdftotext -layout`, sans modification, précédé du repère `===== Page N du PDF =====` (numéro de page du fichier PDF). Documents téléchargés le 7 décembre 2026 par requête HTTPS directe.

| Document | Adresse | PDF : SHA-256 | Pages extraites (PDF) | Extrait : SHA-256 |
|---|---|---|---|---|
| IGAS, *Évaluation du modèle économique des centres de santé pluriprofessionnels*, rapport n° 2023-034R (mars 2024, publié en février 2025) | https://www.vie-publique.fr/files/rapport/pdf/297303.pdf (copie sur vie-publique.fr) | `bc7f012dda148f8852ef0e06ce2f5f42aa80f9443609dd0d855fa8b26a074a10` | 1, 45 | `cds-pluriprofessionnels-2025-rapport-extrait.txt` : `cead924af8d1a1859b596baae2461083c6eb09d81ed625ea16d87dcfcc2c3be5` |
| idem, annexes | https://www.igas.gouv.fr/sites/igas/files/2025-02/Rapport%20Igas%20-%20Centres%20de%20Sant%C3%A9%20pluriprofessionnels%20annexes_0.pdf | `ffb1b38664e70ae421dca4f89e367430c93f783e224530f6e8f23cd21fbd8d16` | 1, 22, 23, 124, 125, 128 | `cds-pluriprofessionnels-2025-annexes-extrait.txt` : `531571795b3b387eeb9ff99b51c073008313d1c7f1f691a0e534d3b29162d2db` |

Les montants viennent de la plateforme déclarative e-CDS : champ limité aux centres qui ont saisi et validé leurs données (hors centre LIVI ; les centres des collectivités territoriales y sont peu présents). Ce sont des minorants pour l'ensemble des centres.

## `igas-2026-cpts-extrait.txt`

- document : rapport IGAS n° 2026-037R, « Communautés professionnelles territoriales de santé : changer de modèle pour en améliorer l'impact », novembre 2026, publié le 7 décembre 2026 (page https://www.igas.gouv.fr/communautes-professionnelles-territoriales-de-sante-changer-de-modele-pour-en-ameliorer-limpact, signalée par l'auteur) ;
- adresse du PDF : https://www.igas.gouv.fr/sites/igas/files/2026-12/Rapport%20CPTS%20-%20changer%20de%20mod%C3%A8le%20pour%20en%20am%C3%A9liorer%20l%27impact.pdf (254 pages), téléchargé le 8 décembre 2026 par requête HTTPS directe ;
- empreinte SHA-256 du PDF : `f1689d13ce3345c5edaf1f60f1c72adb4b8e55021af342dd189e6af922a44427` ;
- pages extraites : 34 (trésorerie des CPTS, 223 K€ de disponibilités en moyenne en 2025), 35 (comptes peu détaillés : « Cette transparence ne permet pas toujours d'avoir une vision précise des dépenses des CPTS » ; libre utilisation des financements), 36 (dépenses immobilières, 6,4 % des dépenses de fonctionnement), 40 (professions des présidents de CPTS : médecins généralistes 55,8 %, infirmiers 12,3 %, pharmaciens 9,1 %, masseurs-kinésithérapeutes 8,1 %) et 50 (note 72 : « Les indemnisations et rémunérations représentent 26 % des dépenses des CPTS selon les réponses à l'enquête IGAS ») ;
- empreinte SHA-256 de l'extrait : `7ac1f22d8623100e084b19369620ea6b9bab4df45b49e1ccbb8b585e20e93f28`.

Usage : profil d'emploi des CPTS (`outils/profils-emploi.mjs`, `IGAS_CPTS`). Les pages de titre, qui nomment les membres de la mission, ne sont pas reprises.

## `igas-2026-cpts-financements-extrait.txt`

- document : même rapport que `igas-2026-cpts-extrait.txt` (IGAS n° 2026-037R, novembre 2026), même PDF (SHA-256 `f1689d13ce3345c5edaf1f60f1c72adb4b8e55021af342dd189e6af922a44427`), relu le 8 décembre 2026 ;
- pages extraites : 4 (synthèse : « 175 M€ versés en 2025, soit 572 M€ depuis 2021 »), 32 (tableau 6 : montants versés par l'assurance maladie aux CPTS, par taille, 2021 à 2025 ; source « SNDS, DCIR en année de soin avec 4 mois de recul (04/2026) »), 131 (annexe 1, tableau 2 : même série, avec la note « On ne retrouve pas forcément de montant liquidé pour toutes les CPTS signataires de l'ACI sur l'année » ; graphique 1 : répartition déclarative 2020-2024 entre fonctionnement et missions) et 133 (ressources complémentaires des CPTS ; FIR 2024 : amorçage 7,3 M€, structures d'appui 2,6 M€, financements thématiques 6,8 M€, d'après le rapport IGAS-IGF sur le FIR) ;
- texte par `pdftotext -layout`, sans modification, précédé du repère `===== Page N du PDF =====` ;
- empreinte SHA-256 de l'extrait : `3f7c78abd14a2ab0a82f9139e7333fa08771e8fbb1a5d70e4e36ac8f0baa40eb`.

Usage : note `docs/recherche/aci-structures.md` (§ 1.2 et 1.3) ; montants non encore repris dans les données. Licence Etalab 2.0 (pied de page du site).
