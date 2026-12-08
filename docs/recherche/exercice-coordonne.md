# Structures d'exercice coordonné : inventaire des sources

Note de recherche, décembre 2026. Objet : préparer une catégorie d'offreurs de soins de ville « Structures d'exercice coordonné » (maisons de santé pluriprofessionnelles, centres de santé, communautés professionnelles territoriales de santé) sans modifier le total de la CSBM. Aucune modification du code ni des données de l'application ; les extraits des sources sont dans `sources/` (voir § 6).

Conventions. Montants en millions d'euros courants (M€). « Officiel » : publié tel quel ; « calculé » : obtenu par une formule explicite à partir de chiffres officiels ; « estimé » : repose sur une hypothèse. Les pages sont celles du fichier PDF (« p. 91 du PDF »), sauf mention contraire. Abréviations des sources :

- **CNS 2026** : DREES, *Les dépenses de santé en 2025*, comptes de la santé, édition 2026 (1er octobre 2026), ouvrage complet. https://drees.solidarites-sante.gouv.fr/sites/default/files/2026-09/Les%20d%C3%A9penses%20de%20sant%C3%A9%20en%202025_1.pdf. Extraits : `sources/drees-fiches/cns-2026-ouvrage-centres-sante-extrait.txt` et `cns-2026-ouvrage-remunerations-extrait.txt`.
- **CNS 2025 f10** : DREES, *Les dépenses de santé en 2024*, édition 2025, fiche 10 « Les soins en centre de santé » (version de décembre 2025). Extrait : `sources/drees-fiches/cns-2025-fiche10-extrait.txt`.
- **CNS 2025 f04 / f05** : même édition, fiches 4 (généralistes) et 5 (spécialistes). Extraits : `cns-2025-fiche04-extrait.txt`, `cns-2025-fiche04-contrats-extrait.txt`, `cns-2025-fiche05-extrait.txt`.
- **VP 2026** : data.drees, jeu « Les comptes de la santé - Partage volume/prix » (édition 2026, modifié le 1er octobre 2026), poste `p21400` « Centres de santé ». Extrait : `sources/drees/cns_partage_volume_prix-centres-sante-2021-2025.csv`.
- **SHA 2026** : data.drees, jeu « Système international des comptes de la santé » (modifié le 1er décembre 2026), prestataire HP.3.4. Extrait : `sources/drees/cns_sha-hp34-2021-2025.csv`.
- **CC 2026** : Cour des comptes, *Le dispositif du médecin traitant*, communication à la commission des affaires sociales de l'Assemblée nationale, septembre 2026. https://www.ccomptes.fr/sites/default/files/2026-09/20260930-Dispositif-du-medecin-traitant.pdf. Extrait : `sources/ccomptes/medecin-traitant-2026-extrait.txt`.
- **CC 2024** : Cour des comptes, rapport public thématique *L'organisation territoriale des soins de premier recours*, mai 2024, avec la réponse de la Cnam. https://www.ccomptes.fr/sites/default/files/2024-06/20240513-Organisation_territoriale-soins-premier-recours.pdf. Extrait : `sources/ccomptes/premier-recours-2024-extrait.txt`.
- **RALFSS 2022, 2023, 2026** : Cour des comptes, rapports sur l'application des lois de financement de la sécurité sociale. Extraits : `sources/ccomptes/ralfss-2022-extrait.txt`, `ralfss-2023-extrait.txt`, `ralfss-2026-extrait.txt`.
- **Sénat r25-032** : Sénat, rapport d'information n° 32 (2025-2026), MECSS, *Financement des CPTS*, 15 octobre 2025. https://www.senat.fr/rap/r25-032/r25-0321.pdf. Extrait : `sources/senat/r25-032-cpts-extrait.txt`.
- **Sénat l25-131** : Sénat, rapport n° 131 (2025-2026) sur le PLFSS pour 2026, tome II, fascicule 2. Extrait et image : `sources/senat/l25-131-plfss2026-t2-f2-*`.
- **REPSS 2026** : PLACSS 2025, annexe 1, REPSS « Maladie » (mai 2026). Extrait : `sources/plfss/placss-2025-annexe1-repss-maladie-extrait.txt`.
- **ONDAM 2025** : PLACSS 2025, annexe 3 « ONDAM et dépenses de santé » (mai 2026). Extrait : `sources/plfss/placss-2025-annexe3-ondam-extrait.txt`.
- **CCSS** : rapports de la Commission des comptes de la sécurité sociale (juillet 2022 à octobre 2026). Extraits : `sources/ccss/ccss-*-remunerations-forfaitaires-extrait.txt`.
- **QE / QOSD** : réponses ministérielles à des questions parlementaires. Extraits : `sources/assemblee-nationale/`.

## En bref

- Les comptes de la santé **ne distinguent plus les centres de santé** dans l'édition 2026 : « Le poste des soins en centre de santé est supprimé. Les dépenses afférentes (4,0 milliards d'euros en 2025) sont réparties dans les différents postes de soins courants en ville » (CNS 2026, annexe 3, p. 230 du PDF). Le total reste publié dans le jeu VP 2026 (poste `p21400`) : 2 904, 3 258, 3 622, 3 925 et 4 060 M€ de 2021 à 2025.
- Les rémunérations des MSP et des CPTS sont rattachées par la DREES aux **« contrats et assimilés » des médecins**, ligne « Structures territoriales de santé (CPTS et MSP) » : 57, 98, 124, 164 et 122 M€ de 2021 à 2025 (généralistes et spécialistes réunis). C'est nettement moins que les montants versés selon la Cour des comptes et le Sénat (230,8 M€ en 2022 pour l'ACI MSP et l'ACI CPTS réunis). La destination du reste n'est pas publiée.
- Montants versés publiés : **ACI MSP** 125 M€ en 2022 et 181 M€ en 2024 ; **ACI CPTS** 105,8 M€ en 2022 et 121 M€ en 2023 ; **centres de santé médicaux et polyvalents** 57 M€ en 2022 et 74 M€ en 2024. Aucun montant pour 2021 ni 2025. Les rapports « Charges et produits » de l'Assurance Maladie n'ont pas pu être consultés (§ 3).
- Recommandation : commencer par l'option légère (§ 4.2). Elle ne mobilise que des montants rattachés par la DREES à un poste connu.

## 1. Montants

### 1.1 Accords conventionnels interprofessionnels (ACI) : montants versés par l'Assurance maladie

Le champ (régimes, année d'exercice ou de versement) n'est précisé par aucune des sources ; la rémunération ACI d'une année est versée l'année suivante, et les documents écrivent « en 2024 » sans dire s'il s'agit de l'exercice ou du versement.

| Objet | Année | Montant (M€) | Champ exact | Financeur | Source | Statut |
|---|---|---|---|---|---|---|
| ACI MSP | 2019 | 55,6 | Montant total versé ; moyenne 60 680 € par structure | Assurance maladie | RALFSS 2022, p. 147 ; CC 2024, p. 167 ; CC 2026, p. 91 (« 916 MSP et 56 M€ en 2019 ») | officiel |
| ACI MSP | 2021 | non trouvé | — | — | Cherché : CC 2024, RALFSS 2022 à 2026, CCSS, REPSS 2024 et 2026, Sénat | — |
| ACI MSP | 2022 | 125 | Montant total ; moyenne 72 500 € par structure ; 1 755 MSP sous contrat fin 2022 | Assurance maladie | CC 2024, p. 71 et 168 ; réponse de la Cnam, p. 174 (« les montants de 125 millions d'euros octroyés aux MSP en 2022 […] sont exacts ») ; effectif : p. 53 | officiel |
| ACI MSP | 2023 | 153,5 (non vérifié) | 1 953 MSP rémunérées | Assurance maladie | Chiffre relayé par la presse spécialisée, attribué à une présentation de la Cnam du 6 décembre 2024 ; document source non accessible depuis l'environnement de travail | non retenu |
| ACI MSP | 2024 | 181 | 2 247 MSP financées ; moyenne 81 000 € par MSP | Assurance maladie | CC 2026, p. 91 | officiel |
| ACI MSP | 2025 | non trouvé | 2 800 MSP conventionnées en 2025 (CC 2026, p. 53) | — | — | — |
| ACI CPTS | 2021 | non trouvé | 164 contrats ACI cumulés en septembre 2021, 186 en novembre 2021 | — | Effectifs : Sénat l25-131, p. 119 (graphique) | — |
| ACI CPTS | 2022 | 105,8 | Montant global ; moyenne d'un peu plus de 300 000 € pour les 348 CPTS analysées | Assurance maladie | CC 2024, p. 72 (note 115) et p. 168 ; Sénat r25-032, p. 27 | officiel |
| ACI CPTS | 2023 | 121 | 508 CPTS signataires ; moyenne 240 000 € (chiffre transmis par la Cnam aux rapporteurs) | Assurance maladie | Sénat r25-032, p. 6 et 27 | officiel |
| ACI CPTS | 2024, 2025 | non trouvé | 631 contrats cumulés en novembre 2024, 714 en juillet 2025 ; 738 CPTS signataires fin 2025 | — | Sénat l25-131, p. 119 ; REPSS 2026, p. 166 | — |
| ACI CPTS, maximum théorique | 2025 | 254 par an | Si les 700 CPTS signataires au 31 mai 2025 atteignaient tous leurs indicateurs | — | Sénat r25-032, p. 25 et 27 | officiel (non versé) |
| ACI MSP et accord national CDS (médicaux et polyvalents) réunis | 2024 | 255 | « financements collectifs versés aux MSP et centres de santé » | Assurance maladie | CC 2026, p. 19 ; 181 + 74 = 255 (calculé) | officiel |

Répartition des CPTS entre fonctionnement et missions : non publiée au niveau national ; « ni la Cnam, ni la DGOS n'ont pu fournir aux rapporteurs une analyse des montants versés par mission et action » (Sénat r25-032, p. 27).

### 1.2 Centres de santé : accord national et soins

| Objet | Année | Montant (M€) | Champ exact | Financeur | Source | Statut |
|---|---|---|---|---|---|---|
| Accord national, rémunérations forfaitaires | 2022 | 57 | Centres polyvalents et médicaux | Assurance maladie | CC 2024, p. 168 ; réponse de la Cnam, p. 174 (« ce sont 57 millions d'euros qui ont été accordés aux centres de santé polyvalents et médicaux et non 30 millions ») | officiel |
| Accord national, « rémunérations forfaitaires collectives » | 2024 | 74 | Centres médicaux et polyvalents seulement ; 1 151 centres conventionnés et rémunérés fin 2024 (305 médicaux, 846 polyvalents) | Assurance maladie | CC 2026, p. 91 (montant) et p. 56 (effectifs) | officiel |
| FPMT et ROSP versés aux centres de santé | 2024 | 37 | Forfait patientèle médecin traitant et ROSP | Assurance maladie | CC 2026, p. 84, note 219 | officiel |
| Accord national, centres dentaires et infirmiers | 2021-2025 | non trouvé | — | — | Cherché : CC 2024, CC 2026, RALFSS, REPSS, Sénat l22-323 | — |
| Soins courants en centre de santé (CSBM) | 2021 | 2 911 (éd. 2025) ; 2 904 (éd. 2026) | Honoraires, contrats et assimilés, prise en charge des cotisations ; tous financeurs | Tous | CNS 2025 f10, tableau 1, p. 1 ; VP 2026, `p21400` | officiel |
| idem | 2022 | 3 249 ; 3 258 | idem | Tous | idem | officiel |
| idem | 2023 | 3 616 ; 3 622 | idem | Tous | idem | officiel |
| idem | 2024 | 3 842 ; 3 925 | idem | Tous | idem | officiel |
| idem | 2025 | 4 060 (éd. 2026) | idem | Tous | VP 2026 ; « 4,0 milliards d'euros » (CNS 2026, p. 230) | officiel |
| dont honoraires | 2021 à 2024 | 2 618 ; 2 897 ; 3 228 ; 3 469 | Édition 2025 | Tous | CNS 2025 f10, tableau 1 | officiel |
| dont contrats et assimilés | 2021 à 2024 | 110 ; 145 ; 174 ; 127 | Édition 2025 | Assurance maladie | idem | officiel |
| dont prise en charge des cotisations | 2021 à 2024 | 182 ; 206 ; 214 ; 246 | Édition 2025 ; « en raison de leur conventionnement en secteur 1 » | Assurance maladie | idem | officiel |

**Par profession** (la DREES ventile par profession du praticien, non par type de centre : les soins d'un dentiste exerçant en centre polyvalent sont comptés avec les soins dentaires) :

| Profession (offreur du modèle) | 2021 | 2022 | 2023 | 2024 | 2025 | Source et statut |
|---|---|---|---|---|---|---|
| Médecins généralistes (`mg`) | 314 | 396 | 487 | 574 | 626 | 2021-2024 : CNS 2025 f04, tableau 1 ; 2025 : CNS 2026, fiche 11, tableau 4, p. 93. Officiel |
| Médecins spécialistes (`ms`) | 310 | 377 | 428 | 470 | 510 | 2021-2024 : CNS 2025 f05, tableau 1 (édition 2025, stomatologie comprise) ; 2025 : CNS 2026, fiche 12, tableau 2. Officiel |
| Soins dentaires (`dentistes`) | 2 027 | 2 194 | 2 390 | 2 549 | 2 651 | 2024 publié : 2 475 (CNS 2025 f10, tableau 2, éd. 2025). 2025 : 16,2 % × 16 365 (CNS 2026, p. 110). Autres années : voir § 4.3. Calculé (2025), estimé (2021-2024) |
| Infirmiers (`ide`) | 158 | 171 | 186 | 199 | 137 | 2024 publié : 193 (éd. 2025). 2025 : par différence avec le total `p21400` ; contrôle : « 2 % » des 5 830 M€ de soins infirmiers = 117 (CNS 2026, p. 116) et « 0,1 milliard » (p. 230). Calculé (2025), estimé (2021-2024) |
| Sages-femmes (`sage_femmes`) | 21 | 23 | 25 | 27 | 27 | 2024 publié : 26 (éd. 2025). 2025 : 3,9 % × 696 (CNS 2026, p. 104). Calculé (2025), estimé (2021-2024) |
| Kinésithérapeutes (`mk`) | 7 | 7 | 8 | 8 | 10 | 2024 publié : 8 (éd. 2025) ; 2025 : 10 M€ (CNS 2026, p. 120, note 1). Officiel (2024 éd. 2025, 2025), estimé (2021-2023) |
| Autres auxiliaires (`autres_ps`) | 67 | 90 | 98 | 98 | 99 | CNS 2026, fiche 17, tableau 1, p. 123 (orthoptistes : 65, 88, 95, 95, 96). Officiel |
| **Total** | **2 904** | **3 258** | **3 622** | **3 925** | **4 060** | VP 2026, `p21400`. Officiel |

**Financement des centres de santé** (2024 seulement, CNS 2025 f10, tableau 3) : Sécurité sociale 2 326 M€ (60,5 %), État 35 (0,9 %), organismes complémentaires 1 086 (28,3 %), ménages 395 (10,3 %), total 3 842. En cabinet libéral : 63,6 %, 0,2 %, 22,4 % et 13,8 %. Le financement par profession et par lieu n'est pas publié. Calculé : appliquer à chaque part de centre de santé la structure de financement de la profession (jeu `cns_financement`) donnerait 51,5 % pour la Sécurité sociale et 34,7 % pour les complémentaires, loin des parts publiées. Les centres de santé, plus souvent en tiers payant et plus orientés vers les prothèses dentaires « 100 % santé » (32,5 % des dépenses dentaires en centre contre 21,4 % en cabinet, CNS 2026, p. 111), ont donc une structure de financement propre. Tiers payant : aucun montant public trouvé (obligation rappelée dans le rapport du Sénat l22-323, p. 5).

**Effectifs** : 2 900 centres de santé en 2024 selon l'Assurance maladie (CNS 2025 f10, p. 1) ; près de 2 500 adhérents à l'accord national fin 2022, dont environ la moitié de centres médicaux ou polyvalents (CC 2024, p. 53, note 63) ; 1 300 centres de santé dentaires (RALFSS 2026, p. 202) ; 729 centres de santé pluriprofessionnels fin 2025 selon la DGOS (REPSS 2026, p. 166).

### 1.3 Contexte : rémunérations forfaitaires et financements hors ACI

| Objet | Année | Montant (M€) | Champ | Source | Statut |
|---|---|---|---|---|---|
| « dont rémunérations forfaitaires » des soins de ville | 2019 ; 2021 à 2025 | 1 414 ; 1 645 ; 1 879 ; 2 048 ; 2 248 ; 2 475 | Régime général ; comprend explicitement les forfaits CPTS (CCSS juin 2025, p. 87) ; l'ACI MSP et les centres de santé n'y sont pas nommés | CCSS mai 2023, p. 79 ; mai 2024, p. 85 ; juin 2025, p. 85 ; mai 2026, p. 94 | officiel |
| Ligne « Rémunérations forfaitaires » de l'ONDAM soins de ville | 2025 | 2 749 réalisé (objectif 2 585, rectifié 2 695) | Tous régimes | ONDAM 2025, tableau 6, p. 12 | officiel |
| FIR, sous-mission « parcours de santé coordonnés et nouveaux modes d'exercice » | 2021 | 97,65 | National ; la Cour estime l'apport des ARS aux structures d'exercice coordonné à 100 M€ par an | CC 2024, p. 166 et 168 | officiel (97,65), estimé par la Cour (100) |
| Aides des collectivités, nettes, aux MSP et centres de santé | 2022 | 140 | Estimation de la Cour | CC 2024, p. 169 | estimé par la Cour |
| Total des aides à l'exercice coordonné | 2022 | 530 | Cnam 290 (125 + 105 + 57, arrondis) + ARS 100 + collectivités 140 | CC 2024, p. 169 et 170 | estimé par la Cour |
| FIR accordé aux MSP | 2024 | 27 | Plus 45 M€ du fonds pour la modernisation et l'investissement en santé pour 2024-2026 | QOSD n° 87, réponse au JO du 22 janvier 2025, p. 3 | officiel (déclaration ministérielle) |
| FIR versé aux CPTS du Grand Est | 2024 | 0,505 | Contre 8,1 M€ d'ACI dans la même région | Sénat r25-032, p. 27 | officiel |

## 2. Classement dans les comptes de la santé (édition 2026)

**Centres de santé.** Jusqu'à l'édition 2025, les soins en centre de santé formaient un poste de la CSBM (fiche 10). Dans l'édition 2026, ils sont répartis dans les postes de soins courants par profession : `p21110_p21411` (généralistes « en centre de santé et libéral »), `p21120_p21412` (spécialistes), `p21130_p21413` (sages-femmes), `p21210_p21431` (infirmiers), `p21220_p21432` (kinésithérapie), `p21240_p21434` (orthoptistes), `p21260_p21436` (autres auxiliaires), `p21300_p21420` (soins dentaires). Le jeu `cns_financement` utilisé par le site ne contient que ces postes fusionnés ; le jeu VP 2026 publie en outre le total `p21400` « Centres de santé » (un « dont », sans financeur). Les montants des centres de santé sont donc aujourd'hui **dans les blocs `mg`, `ms`, `dentistes`, `ide`, `mk`, `sage_femmes` et `autres_ps`** du modèle, en proportion du tableau du § 1.2 (5,2 % de `mg`, 16,2 % de `dentistes` en 2025). Les centres de PMI sont comptés parmi les centres de santé, pour environ 30 M€ de soins courants en 2024 ; l'essentiel de leurs dépenses relève de la prévention (CNS 2025 f10, note 1).

Ce que comprend le poste : honoraires, contrats et assimilés et prise en charge des cotisations (CNS 2025 f10, tableau 1). Les « contrats et assimilés » des centres (110 à 174 M€) correspondent vraisemblablement à l'accord national (rémunérations forfaitaires, FPMT et ROSP des centres : 74 + 37 = 111 M€ en 2024 pour les seuls centres médicaux et polyvalents, contre 127 M€ publiés) ; ce rapprochement est une supposition, la DREES ne détaille pas la ligne. La « prise en charge des cotisations » des centres (246 M€ en 2024) correspond, selon toute vraisemblance, à la participation de l'Assurance maladie aux cotisations des praticiens salariés, versée au gestionnaire (dispositif dit « Teulade ») ; supposition à faire valider par la DREES. Les soins sont valorisés par les honoraires et forfaits, non par le coût de production : les subventions des collectivités qui couvrent le déficit des centres municipaux ne sont pas dans la CSBM (supposition cohérente avec la part de 0,9 % de l'État dans le financement des centres).

**SHA.** Le prestataire HP.3.4 du jeu SHA 2026 (« Ambulatory health care centres ») ne mesure pas les centres de santé : il comprend les séances de dialyse du secteur privé (fonction HC.1.2, égale chaque année au poste `p12230`) et 1,2 Md€ de prévention (HC.6, centres de PMI notamment). Sans ces deux fonctions, il donne 2 943, 3 298, 3 664, 3 967 et 4 100 M€ de 2021 à 2025, proche mais non égal à `p21400` (écart de 39 à 42 M€, dont l'imagerie HC.4.2, 103 à 139 M€). Son financement n'est publié que pour l'ensemble du prestataire. Il ne sert pas à la décomposition.

**MSP et CPTS.** L'édition 2026 isole une ligne « Structures territoriales de santé (CPTS et MSP) » dans les contrats et assimilés des généralistes (37, 61, 73, 95, 66 M€ de 2021 à 2025 ; CNS 2026, fiche 11, tableau 2, p. 92) et des spécialistes (20, 37, 51, 69, 56 M€ ; fiche 12, tableau 3, p. 99), donc dans les postes `p21110_p21411` et `p21120_p21412`, **dans la CSBM**. L'édition 2025 ne retenait, pour les généralistes en cabinet libéral, qu'une ligne « CPTS » (32, 47, 51, 44 M€ de 2021 à 2024 ; CNS 2025 f04, tableau 2, p. 3) : les MSP y étaient ailleurs, sans doute dans « Autres contrats » (72 M€ en 2022). Le modèle reprend déjà la ligne de l'édition 2026 comme mode de rémunération « Structures territoriales de santé (CPTS et MSP) » de `mg` et de `ms` (`data/consommation.json`, `modes_remuneration`).

Les montants rattachés aux médecins (98 M€ en 2022, 164 M€ en 2024) sont inférieurs aux montants versés (230,8 M€ en 2022 pour l'ACI MSP et l'ACI CPTS ; 181 M€ pour la seule ACI MSP en 2024). Deux lectures sont possibles, sans source pour trancher : la DREES répartit l'ACI entre les professions membres des structures (le reste serait alors dans les contrats des infirmiers, kinésithérapeutes, dentistes, sages-femmes, que les fiches 13 à 16 ne détaillent pas), ou une partie est classée hors CSBM (prévention institutionnelle `q20000` pour la mission de prévention des CPTS, ou gouvernance `q30000`). La baisse de 2025 (164 à 122 M€) peut tenir à des contrats « partiellement connus pour l'année 2025 et susceptibles de révisions » (CNS 2026, fiche 16, p. 120).

**FIR et autres financements.** Aucune source ne dit où la DREES classe les crédits du FIR destinés aux MSP, CPTS et centres de santé, ni les aides à l'investissement. Côté ONDAM, la CCSS range les forfaits CPTS dans les « rémunérations forfaitaires » du sous-objectif soins de ville ; l'ACI MSP et l'accord national des centres n'y sont pas nommés ; le FIR relève du cinquième sous-objectif (ONDAM 2025, tableau 1, p. 6). Les honoraires des centres de santé sont « affectés aux soins de ville » de l'ONDAM (REPSS 2026, p. 63).

## 3. Lacunes

- **Rapports « Charges et produits » de l'Assurance Maladie (2022 à 2027)** et pages ameli.fr sur la rémunération des MSP, des CPTS et des centres : non consultés. Le site assurance-maladie.ameli.fr opposait une vérification anti-robot à toute requête (7 décembre 2026) ; ameli.fr, circulaires.ameli.fr, rapport-annuel.assurance-maladie.fr, igas.gouv.fr, sante.gouv.fr, vie-publique.fr et ars.sante.fr étaient injoignables depuis l'environnement de travail. Ce sont pourtant les sources les plus probables des séries annuelles complètes : à consulter à la main.
- **IGAS**, rapport « Centres de santé pluriprofessionnels » (février 2025) et ses annexes : non consulté lors de la première passe ; consulté depuis (§ 7).
- **ACI MSP** : 2021, 2023 (153,5 M€ relayé par la presse, non vérifié) et 2025 manquent. **ACI CPTS** : 2021, 2024 et 2025 manquent ; pas de ventilation par mission.
- **Accord national des centres de santé** : seulement 2022 et 2024, et seulement pour les centres médicaux et polyvalents ; rien pour les centres dentaires et infirmiers. Nouvel accord signé le 28 août 2025 (REPSS 2026, p. 11) : rupture de dispositif à partir de 2026.
- **Année de référence** des montants ACI (exercice ou versement) : jamais précisée.
- **Centres de santé par type** (médicaux, dentaires, infirmiers, polyvalents) : aucun montant de soins publié ; la DREES ventile par profession du praticien.
- **Financement des centres** : une seule année (2024), en agrégat ; rien par profession.
- **Rupture d'édition** : les montants 2021-2024 par profession viennent de l'édition 2025, dont le champ diffère (stomatologie comptée avec les spécialistes ; total 3 842 M€ en 2024 contre 3 925 dans l'édition 2026). Les soins infirmiers en centre baissent de 193 M€ (2024, édition 2025) à environ 117-137 M€ (2025, édition 2026) sans explication publiée : rupture probable de champ (soins de longue durée).
- **Contrats et cotisations des centres** : 2025 non publié (la fiche 10 disparaît dans l'édition 2026).
- **Destination du reste des ACI** dans les comptes de la santé : non publiée (§ 2). Question à poser à la DREES (bureau des comptes de la santé).
- Pistes écartées par la règle des données publiques : Open DAMIR et toute extraction du SNDS permettraient sans doute de ventiler honoraires et forfaits des centres par catégorie de centre et par profession. À arbitrer par l'auteur. Mise à jour : voir § 7 (Open DAMIR non exploité).

## 4. Proposition de décomposition à CSBM constante

Principe : tout montant de la catégorie « Structures d'exercice coordonné » est retiré, financeur par financeur, de l'offreur où la DREES le classe aujourd'hui ; le total de la CSBM et celui de chaque financeur restent inchangés. Montants en M€.

### 4.1 Option complète : structures et centres de santé entiers

Membres :

1. **Centres de santé** : poste `p21400` entier (VP 2026), décomposé par profession comme au § 1.2 et retiré des offreurs correspondants. Sous-membres possibles : « soins dentaires », « soins médicaux » (`mg` + `ms`), « soins infirmiers et paramédicaux » (`ide`, `mk`, `sage_femmes`, `autres_ps`). Ce découpage suit la profession, non le type de centre.
2. **MSP et CPTS** : ligne « Structures territoriales de santé (CPTS et MSP) » des généralistes et des spécialistes, retirée de `mg` et `ms` (financeur : Sécurité sociale, à 100 %). Statut : officiel.

| | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---|---|---|---|
| Centres de santé (`p21400`) | 2 904 | 3 258 | 3 622 | 3 925 | 4 060 |
| Structures territoriales (CPTS et MSP), part rattachée aux médecins | 57 | 98 | 124 | 164 | 122 |
| **Catégorie** | **2 961** | **3 356** | **3 746** | **4 089** | **4 182** |
| Part de la CSBM (calculé) | 1,34 % | 1,46 % | 1,55 % | 1,64 % | 1,63 % |

Financement des centres : appliquer à chaque part de centre la structure publiée pour l'ensemble des centres en 2024 (60,5 / 0,9 / 28,3 / 10,3 %), pour toutes les années (estimé) ; exception pour les sages-femmes, dont la part des ménages est nulle dans le modèle (report sur les autres auxiliaires) : leur propre structure. Contrôle fait pour 2024 et 2025 : aucun reliquat libéral négatif par financeur pour les autres offreurs.

Limites : décomposition par profession calculée ou estimée pour 2021-2024 (deux éditions des comptes) ; financement estimé à partir d'une seule année ; la catégorie ne compte pas la part des ACI que la DREES ne rattache pas aux médecins ; l'objet « centre de santé » mélange des structures très différentes (centres dentaires lucratifs de fait, centres municipaux polyvalents, centres infirmiers).

### 4.2 Option légère (recommandée) : rémunérations de structure seulement

Les honoraires des centres restent dans les professions ; la catégorie ne porte que ce qui est versé à la structure en tant que telle.

| Membre | 2021 | 2022 | 2023 | 2024 | 2025 | Retiré de | Statut |
|---|---|---|---|---|---|---|---|
| Structures territoriales (CPTS et MSP), part des généralistes | 37 | 61 | 73 | 95 | 66 | `mg`, financeur Sécurité sociale | officiel |
| idem, part des spécialistes | 20 | 37 | 51 | 69 | 56 | `ms`, financeur Sécurité sociale | officiel |
| Centres de santé, contrats et assimilés (accord national, FPMT, ROSP) | 110 | 145 | 174 | 127 | 131 | Professions des centres, au prorata du § 1.2 (dont `dentistes` ≈ 65 %) | officiel 2021-2024 (édition 2025) ; 2025 estimé : 127 × 4 060 / 3 925 |
| **Total** | **167** | **243** | **298** | **291** | **253** | | |

Variante : ajouter la prise en charge des cotisations des centres (182, 206, 214, 246 M€ ; 2025 estimé à 254), si la DREES confirme qu'elle est versée au gestionnaire. Total alors de 349 à 537 M€.

Le partage de la ligne « Structures territoriales » entre MSP et CPTS n'est pas publié. Il peut être estimé au prorata des montants versés connus : part des MSP 54,2 % en 2022 (125 / 230,8), statut estimé ; pas d'autre année sans le chiffre 2023 non vérifié. Préférer un seul membre « MSP et CPTS ».

Limites : les montants sont ceux que la DREES rattache aux médecins, pas les montants versés (environ 40 % de ceux-ci en 2022) ; la ventilation des contrats des centres entre professions est estimée (prorata des soins), alors que l'accord national rémunère surtout les centres médicaux et polyvalents (les 111 M€ connus de 2024 iraient plutôt à `mg`) ; l'année 2025 repose sur une estimation.

### 4.3 Méthode des montants par profession (option complète)

- 2025 : montants officiels de l'édition 2026 (`mg`, `ms`, `mk`, `autres_ps`) ; parts publiées appliquées au total du poste (`dentistes` : 16,2 % de 16 365 ; `sage_femmes` : 3,9 % de 696), calculé ; `ide` par différence avec `p21400` (137), calculé.
- 2021 à 2024 : `mg` et `ms` de l'édition 2025 (fiches 4 et 5, tableau 1), `autres_ps` de l'édition 2026 ; le reste de `p21400` (édition 2026) est partagé entre `dentistes`, `ide`, `sage_femmes` et `mk` au prorata du tableau 2 de la fiche 10 de l'édition 2025 (2 475, 193, 26, 8 en 2024), estimé. Le résultat 2024 (2 549 pour les dentistes) diffère des 2 475 publiés dans l'édition 2025 parce que le total de l'édition 2026 est supérieur de 83 M€.

### 4.4 Ce qu'il faut faire valider avant d'implémenter

1. Auprès de la DREES : la destination du reste des ACI ; le contenu des « contrats et assimilés » et de la « prise en charge des cotisations » des centres ; la série 2021-2025 des centres par profession et par financeur dans le champ de l'édition 2026.
2. Rapports « Charges et produits » (consultation manuelle) : séries annuelles ACI MSP, ACI CPTS, accord national des centres par type de centre.
3. Choix de l'auteur : catégorie « structures » seules (option légère) ou centres entiers (option complète) ; libellé des membres (par profession ou par type de centre).

## 5. Recommandation

Recommandation de la première passe ; l'auteur a depuis retenu une cible à cinq membres, chiffrée au § 7.

Retenir l'option légère, avec un seul membre « MSP et CPTS » repris de la DREES et un membre « Centres de santé (accord national) ». C'est la seule qui ne déplace que des montants dont la DREES dit où ils se trouvent ; elle s'appuie sur des modes de rémunération déjà présents dans le modèle. Afficher à côté, dans la fiche du nœud, les montants versés publiés par la Cour des comptes et le Sénat (ACI MSP, ACI CPTS, accord national), avec l'écart de champ, comme le site le fait déjà pour les organismes. L'option complète est utile pour montrer le poids des centres de santé (4,1 Md€ en 2025), mais ses montants 2021-2024 sont estimés et sa structure de financement n'est connue que pour 2024 ; elle gagnerait à attendre une réponse de la DREES.

## 6. Sources conservées

Extraits ajoutés pour cette note (description, adresse, empreintes et pages dans chaque `LISEZMOI.md`) :

- `sources/drees-fiches/` : `cns-2025-fiche10-extrait.txt`, `cns-2026-ouvrage-centres-sante-extrait.txt`, `cns-2025-fiche04-contrats-extrait.txt`, `cns-2023-annexe2-extrait.txt` ;
- `sources/drees/` : `cns_partage_volume_prix-centres-sante-2021-2025.csv`, `cns_sha-hp34-2021-2025.csv` ;
- `sources/ccomptes/` : `medecin-traitant-2026-extrait.txt`, `premier-recours-2024-extrait.txt`, `ralfss-2022-extrait.txt`, `ralfss-2023-extrait.txt`, `ralfss-2026-extrait.txt` ;
- `sources/senat/` (nouveau) : `r25-032-cpts-extrait.txt`, `l25-131-plfss2026-t2-f2-extrait.txt` et `l25-131-plfss2026-t2-f2-p119.png`, `r24-137-acces-soins-extrait.txt`, `l22-323-centres-sante-extrait.txt` ;
- `sources/ccss/` : `ccss-2022-07`, `2023-05`, `2024-05`, `2025-06`, `2026-05`, `2026-10-remunerations-forfaitaires-extrait.txt` ;
- `sources/plfss/` : `placss-2025-annexe1-repss-maladie-extrait.txt`, `placss-2024-annexe1-repss-maladie-extrait.txt`, `placss-2025-annexe3-ondam-extrait.txt`, `plfss-2026-annexe5-extrait.txt` ;
- `sources/assemblee-nationale/` (nouveau) : `qosd87-2025-fir-msp-extrait.txt`, `qe2971-2026-msp-extrait.txt`, `qe5499-2026-cpts-extrait.txt`.

Ajoutés au § 7 : `sources/igas/` (nouveau) : `cds-pluriprofessionnels-2025-rapport-extrait.txt`, `cds-pluriprofessionnels-2025-annexes-extrait.txt` ; `sources/fncs/` (nouveau) : `cpn-cds-2020-09-bilan-extrait.txt`, `cpn-cds-2021-02-avenant4-extrait.txt`.

Tous les documents ont été consultés le 7 décembre 2026.

## 7. Suite : chiffrage des cinq membres (arbitrage de l'auteur, décembre 2026)

Cible arbitrée : une catégorie « Structures d'exercice coordonné » à cinq membres (maisons de santé : ACI MSP perçu par la SISA ; CPTS : ACI CPTS ; centres de santé infirmiers ; centres de santé dentaires ; centres de santé médicaux et polyvalents, honoraires et accord national compris), 2021 à 2025, à CSBM constante. Les montants versés publiés (§ 1.1 et 1.2) seront affichés dans la fiche comme repères hors champ.

### 7.1 Ce qui a pu être consulté, et ce qui ne l'a pas été

- **Assurance Maladie** (rapports « Charges et produits », pages ameli.fr, circulaires) : www.ameli.fr, assurance-maladie.ameli.fr et www.assurance-maladie.ameli.fr renvoient une page de vérification anti-robot (HTTP 403) ; circulaires.ameli.fr ne répond pas ; non contourné. Seule la synthèse du rapport pour 2026 (novembre 2025, copie hébergée par une caisse primaire sur rapport-annuel.assurance-maladie.fr) a pu être lue : elle ne contient aucun montant sur l'exercice coordonné.
- **Open DAMIR** : non exploité. L'accès au portail de téléchargement a été refusé par le dispositif d'autorisation de l'environnement de travail, l'autorisation d'utiliser Open DAMIR n'étant pas confirmée par l'utilisateur dans la session. Le portail open-data-assurance-maladie.ameli.fr renvoie par ailleurs vers une page ameli soumise à la même vérification anti-robot.
- **Comptes rendus et présentations des commissions paritaires** : les présentations de la Cnam aux commissions paritaires de l'ACI MSP et de l'ACI CPTS (dont le bilan chiffré 2018-2023 de l'ACI MSP, présenté le 6 décembre 2024) sont publiées sur le site d'un syndicat de médecins généralistes, injoignable depuis l'environnement de travail ; non consultées. Pour les centres de santé, le site de la FNCS publie des présentations de la Cnam jusqu'à février 2021 seulement (exercice 2019).
- **IGAS** : rapport et annexes consultés (copie du rapport sur vie-publique.fr, annexes sur igas.gouv.fr).
- **AVECsanté, FCPTS** : sites joignables ; aucun bilan chiffré trouvé.

### 7.2 Nouveaux montants

| Objet | Année | Montant (M€) | Champ exact | Source | Statut |
|---|---|---|---|---|---|
| Rémunération forfaitaire spécifique (accord national), centres dentaires | 2019 | 9,81 | 636 centres (Finess principaux) ayant atteint les prérequis | Cnam, CPN des centres de santé, 22 septembre 2020, p. 12 du PDF (`sources/fncs/cpn-cds-2020-09-bilan-extrait.txt`) | officiel |
| idem, centres infirmiers | 2019 | 11,20 | 458 centres | idem | officiel |
| idem, centres polyvalents et médicaux | 2019 | 30,18 | 461 centres | idem | officiel |
| idem, total | 2019 | 51,20 (51,6 dans la présentation du 3 février 2021, 1 573 centres) | 1 555 centres sur 1 791 | idem ; `cpn-cds-2021-02-avenant4-extrait.txt`, p. 14 | officiel |
| Honoraires des centres médicaux et polyvalents (dépassements compris) | 2016 à 2022 | 552 ; 538 ; 632 ; 696 ; 757 ; 1 022 ; 1 127 | Centres ayant saisi et validé leurs données dans e-CDS (hors centre LIVI) : minorant | IGAS, annexes, tableau 8, p. 23 du PDF | officiel |
| Financements des centres pluriprofessionnels : total | 2021 ; 2022 | 891,2 ; 910,1 | e-CDS, centres pluriprofessionnels déclarants (525 en 2021, 586 en 2022) | IGAS, annexes, tableau 83, p. 125 ; effectifs, tableau 6, p. 22 | officiel |
| dont honoraires | 2021 ; 2022 | 704,7 ; 723,2 | idem | idem | officiel |
| dont rémunération forfaitaire spécifique | 2021 ; 2022 | 30,2 ; 40,1 | idem | idem | officiel |
| dont autres forfaits (MPA, FMT, RMT, RST) et ROSP | 2021 ; 2022 | 14,3 + 3,8 ; 15,5 + 4,2 | idem | idem | officiel |
| dont subvention « Teulade » | 2021 ; 2022 | 33,3 ; 34,9 | idem | idem | officiel |

La subvention dite « Teulade » (participation de l'Assurance maladie aux cotisations des praticiens salariés, versée au centre) figure bien parmi les recettes des centres (IGAS, annexes, p. 124 et 125) : cela conforte la lecture de la « prise en charge des cotisations » des centres dans les comptes de la santé (§ 2) comme une recette de la structure, sans le démontrer.

### 7.3 Clé de répartition par type de centre

Les comptes de la santé ventilent les centres par profession du praticien, non par type de centre. Clé retenue pour isoler les centres médicaux et polyvalents : part de leurs honoraires (IGAS, tableau 8) dans les honoraires de l'ensemble des centres (CNS 2025 f10, tableau 1) : 1 022 / 2 618 = 39,0 % en 2021 ; 1 127 / 2 897 = 38,9 % en 2022. Moyenne retenue : 39,0 %, appliquée à toutes les années (calculé pour 2021 et 2022, estimé ensuite). C'est un minorant (couverture partielle d'e-CDS). Les centres médicaux et polyvalents prennent toute l'activité en centre des médecins, sages-femmes, kinésithérapeutes et autres auxiliaires, et, pour le surplus, une part des soins dentaires et infirmiers en centre (activité dentaire et infirmière des centres polyvalents), au prorata de ces deux montants. Le reste des soins dentaires en centre forme les centres dentaires, le reste des soins infirmiers les centres infirmiers.

### 7.4 Chiffrage des cinq membres (M€)

| Membre | 2021 | 2022 | 2023 | 2024 | 2025 | Statut | Retiré de |
|---|---|---|---|---|---|---|---|
| Maisons de santé (ACI MSP) | 31 | 53 | 67 | 89 | 66 | estimé | `mg` et `ms`, au prorata de leurs lignes « Structures territoriales » ; Sécurité sociale |
| CPTS (ACI CPTS) | 26 | 45 | 57 | 75 | 56 | estimé | idem |
| Centres de santé infirmiers | 128 | 144 | 160 | 173 | 122 | estimé | `ide` |
| Centres de santé dentaires | 1 644 | 1 845 | 2 051 | 2 222 | 2 356 | estimé | `dentistes` |
| Centres de santé médicaux et polyvalents | 1 132 | 1 270 | 1 412 | 1 530 | 1 582 | estimé (2021-2022 : calculé) | `mg`, `ms`, `sage_femmes`, `mk`, `autres_ps` (toute leur part en centre), plus 383, 349, 339, 327 et 295 M€ de `dentistes` et 30, 27, 26, 26 et 15 M€ de `ide` |
| **Total** | **2 961** | **3 356** | **3 746** | **4 089** | **4 182** | | |
| dont centres de santé (= `p21400`) | 2 904 | 3 258 | 3 622 | 3 925 | 4 060 | officiel | |
| dont MSP et CPTS (= lignes DREES des médecins) | 57 | 98 | 124 | 164 | 122 | officiel | |

Méthodes :
- **MSP et CPTS** : total officiel (lignes « Structures territoriales de santé (CPTS et MSP) » des fiches 11 et 12 de l'édition 2026), partagé au prorata des montants versés en 2022, seule année où les deux sont publiés : MSP 125 / (125 + 105,8) = 54,2 % (CC 2024). Ce sont les montants que la DREES rattache aux médecins, non les montants versés (environ 40 % de ceux-ci en 2022).
- **Centres** : décomposition par profession du § 1.2 (officielle ou calculée pour 2025, estimée pour 2021-2024), puis clé du § 7.3.
- **Financement des centres** : structure publiée pour l'ensemble des centres en 2024 (Sécurité sociale 60,5 %, État 0,9 %, organismes complémentaires 28,3 %, ménages 10,3 %), appliquée à chaque membre et à chaque année (estimé). Pour l'ensemble des centres : Sécurité sociale 1 758, 1 972, 2 193, 2 376, 2 458 M€ ; État 26, 30, 33, 36, 37 ; complémentaires 821, 921, 1 024, 1 110, 1 148 ; ménages 299, 335, 372, 404, 417 (2021 à 2025, calculé). Le retrait dans chaque offreur se fait avec la même structure ; exception pour `sage_femmes` (part des ménages nulle dans le modèle) : retrait selon la structure propre de l'offreur. Aucun reliquat libéral négatif par financeur en 2024 et 2025 pour les autres offreurs (contrôle fait). Limite : les centres dentaires, plus orientés vers le panier « 100 % santé », ont sans doute une part de complémentaires plus élevée que les centres polyvalents ; ce n'est pas publié.
- **MSP et CPTS** : financement Sécurité sociale à 100 %.

Limites propres aux cinq membres :
- la clé de type de centre repose sur deux années (2021, 2022) et sur un champ déclaratif partiel ; elle sous-estime probablement les centres médicaux et polyvalents ;
- les centres infirmiers sont assimilés à l'activité infirmière en centre non absorbée par les centres polyvalents ; la rupture de 2025 (§ 3) s'y reporte entièrement (128 à 173 M€, puis 122) ;
- les ophtalmologistes et orthoptistes des centres « ophtalmologiques », classés « médicaux » par la Cnam, sont bien dans le membre « médicaux et polyvalents » ;
- le partage MSP / CPTS repose sur une seule année.

### 7.5 Où peut se trouver le reste des ACI

Écart entre montants versés et lignes DREES : 2022, 230,8 M€ versés (ACI MSP 125, ACI CPTS 105,8) contre 98 M€ rattachés aux médecins, soit 133 M€ ; 2024, au moins 181 M€ versés pour la seule ACI MSP contre 164 M€ pour MSP et CPTS. Hypothèses, par ordre de vraisemblance, toutes à confirmer par la DREES :
1. répartition de l'ACI entre les professions membres des structures : le reste serait dans les « contrats et assimilés » des infirmiers (145 M€ en 2023), kinésithérapeutes (71), chirurgiens-dentistes (157), sages-femmes (12), que les fiches ne détaillent pas ;
2. classement d'une partie (missions de prévention des CPTS) en prévention institutionnelle (`q20000`), hors CSBM ;
3. classement en gouvernance (`q30000`) des crédits de fonctionnement des CPTS.

Dans le premier cas, la catégorie pourrait reprendre les montants versés en les retirant aussi des contrats de ces professions ; ce n'est pas proposé tant que la DREES ne l'a pas confirmé.

### 7.6 Points à faire valider

- **DREES** : destination du reste des ACI (§ 7.5) ; contenu des « contrats et assimilés » et de la « prise en charge des cotisations » des centres ; possibilité d'obtenir, dans le champ de l'édition 2026, la série 2021-2025 des centres par profession, par financeur et, si la DREES la calcule, par catégorie Finess de centre.
- **Cnam** : séries 2021-2025 de l'ACI MSP, de l'ACI CPTS et de l'accord national par type de centre (exercice et versement, tous régimes), FPMT et ROSP des centres ; ces séries figurent vraisemblablement dans les bilans présentés aux commissions paritaires et dans les rapports « Charges et produits ».
- **Accès** : pour aller plus loin sans le SNDS, il faudrait soit confirmer explicitement l'usage d'Open DAMIR et l'accès au portail de téléchargement, soit déposer à la main les rapports « Charges et produits » et les présentations des commissions paritaires.

### 7.7 Recommandation de chiffrage

Les cinq membres sont chiffrables, mais seuls deux totaux sont officiels (centres : `p21400` ; MSP et CPTS ensemble : lignes DREES des médecins) ; tout le partage entre les cinq membres est estimé. Proposition : implémenter les cinq membres avec le statut « estimé » et des fourchettes, en affichant au niveau de la catégorie les deux totaux officiels, et dans la fiche de chaque membre les montants versés publiés (ACI MSP 125 M€ en 2022 et 181 M€ en 2024 ; ACI CPTS 105,8 M€ en 2022 et 121 M€ en 2023 ; accord national des centres médicaux et polyvalents 57 M€ en 2022 et 74 M€ en 2024) comme repères hors champ. Si l'auteur préfère n'afficher que des montants officiels ou calculés, regrouper en trois membres : « Centres de santé » (officiel), « MSP et CPTS » (officiel), et le détail par type de centre seulement dans la fiche.

## 8. Open DAMIR 2024 (usage confirmé par l'auteur le 7 décembre 2026)

### 8.1 Données et contrôles

Douze fichiers mensuels Open DAMIR de 2024 (mois de traitement janvier à décembre), lus en flux sans conservation du brut : 442,8 millions de lignes, 11,6 Go compressés. Pour chaque mois, la taille reçue est égale à la taille annoncée par le serveur ; empreintes dans `sources/open-damir/fichiers-2024.tsv`. Le serveur coupe parfois les transferts longs : les mois concernés ont été repris en entier. Scripts, nomenclatures et agrégats dans `sources/open-damir/` (voir son LISEZMOI). Le lexique officiel date de 2021 ; plusieurs natures de prestation récentes n'y ont pas de libellé.

Limites propres à Open DAMIR : les montants sont ceux des remboursements **traités** en 2024 (5,2 % de la dépense des centres porte sur des soins de 2023 ou antérieurs) ; aucune variable ne donne le **type** de centre (dentaire, infirmier, médical, polyvalent) : les centres de santé sont identifiés par la catégorie de l'établissement exécutant (2206), leur activité par la profession du praticien ; la base ne retrace ni la part des complémentaires ni celle des ménages, seulement la dépense, la base, le remboursement de l'Assurance maladie et celui de la complémentaire santé solidaire (C2S).

### 8.2 Montants 2024 (`sources/open-damir/synthese-2024.tsv`)

Établissements exécutants « centres de santé » (catégorie 2206), en M€ ; statut : officiel au sens de la donnée publiée (agrégation de la base, sans retraitement) ; les parts sont calculées.

| Poste | Dépense | dont dépassements | Remboursé AMO | Remboursé C2S | Part AMO | Part C2S |
|---|---|---|---|---|---|---|
| Actes dentaires | 2 142,3 | 702,5 | 711,3 | 321,6 | 33,2 % | 15,0 % |
| Actes de médecins généralistes | 452,5 | 0,1 | 325,7 | 15,3 | 72,0 % | 3,4 % |
| Actes de médecins spécialistes (radiologie comprise) | 440,6 | 0,2 | 316,0 | 15,0 | 71,7 % | 3,4 % |
| Actes infirmiers | 178,6 | 0,0 | 162,5 | 1,4 | 91,0 % | 0,8 % |
| Actes d'orthoptistes, orthophonistes, podologues | 89,0 | 0,0 | 56,0 | 5,3 | 62,9 % | 5,9 % |
| Actes de sages-femmes | 15,4 | 0,0 | 12,3 | 0,5 | 79,7 % | 3,3 % |
| Actes de kinésithérapeutes | 6,9 | 0,2 | 4,9 | 0,2 | 71,4 % | 2,4 % |
| Autres actes (biologie, non renseigné) | 17,5 | 0,0 | 14,4 | 0,5 | 82,5 % | 3,1 % |
| **Total des actes** | **3 342,7** | **702,9** | **1 603,0** | **359,8** | **48,0 %** | **10,8 %** |
| Rémunération spécifique des centres (natures 4379 avance et 4380 solde) | 119,4 | | 119,4 | | 100 % | |
| Forfait patientèle médecin traitant et ROSP (1173, 1145, 1146, 1180, 1181, 1148) | 36,1 | | 36,1 | | 100 % | |
| Expérimentations « article 51 » (1195) | 22,3 | | 22,3 | | 100 % | |
| Hors centres : rémunération des CPTS (nature 1927, toutes catégories d'exécutant) | 183,1 | | 183,1 | | 100 % | |

Rapprochements :
- **Centres de santé, total** : actes et forfaits, 3 521,9 M€, contre 3 842 M€ (CNS 2025 f10, édition 2025) et 3 925 M€ (`p21400`, édition 2026) dans les comptes de la santé pour 2024. L'écart (320 à 403 M€) tient au moins à la prise en charge des cotisations (246 M€ dans les comptes de la santé, absente d'Open DAMIR), aux soins non remboursables et aux différences de date (soins contre remboursements). Calculé.
- **Par profession** : la structure est proche de celle de la DREES (CNS 2025 f10, tableau 2) : actes dentaires 64,1 % des actes contre 64,4 % ; généralistes 13,5 % contre 14,9 % ; spécialistes 13,2 % contre 12,2 % ; infirmiers 5,3 % contre 5,0 %. Calculé.
- **FPMT et ROSP des centres** : 36,1 M€, conformes aux 37 M€ publiés par la Cour (CC 2026, p. 84, note 219).
- **Rémunération spécifique** : 119,4 M€ pour l'ensemble des centres ; la Cour en donne 74 M€ pour les centres médicaux et polyvalents : le reste, 45,4 M€, irait aux centres dentaires et infirmiers (calculé ; même ordre de grandeur que leur part en 2019, 21 M€ sur 51,2 M€, `sources/fncs/`).
- **CPTS** : 183,1 M€ versés en 2024 (mois de traitement), après 105,8 M€ en 2022 et 121 M€ en 2023 (Cour, Sénat). C'est plus que la ligne « Structures territoriales de santé (CPTS et MSP) » que la DREES rattache aux médecins en 2024 (164 M€) : confirmation que la DREES ne rattache aux médecins qu'une partie des ACI.
- **ACI MSP** : aucune nature de prestation d'Open DAMIR ne correspond (recherche sur les natures versées à des structures, par montant, nombre de paiements et calendrier). L'ACI MSP est vraisemblablement payé par un circuit que la base ne retrace pas ; le montant publié de la Cour (181 M€ en 2024) reste la seule référence.
- **Financement** : sur les actes, Assurance maladie 48,0 %, C2S 10,8 %, reste (complémentaires et ménages) 41,3 % ; la DREES donne 60,5 % pour la Sécurité sociale sur l'ensemble du poste, cotisations et forfaits compris. Le classement de la C2S (Sécurité sociale ou organismes complémentaires) dans les comptes de la santé est à vérifier avant de reprendre ces parts.

### 8.3 Chiffrage révisé des cinq membres

Les centres sont recalculés à partir d'Open DAMIR 2024, puis portés au champ des comptes de la santé :
1. centres médicaux et polyvalents : actes de médecins, sages-femmes, kinésithérapeutes, auxiliaires et autres, plus la part des actes dentaires et infirmiers nécessaire pour atteindre 39,0 % des actes (clé IGAS, § 7.3), soit 281,8 M€ pris au prorata sur les actes dentaires et infirmiers ; plus la rémunération spécifique des centres médicaux et polyvalents (74 M€, Cour), FPMT et ROSP, expérimentations (part des médecins) ;
2. centres dentaires : le reste des actes dentaires, plus 21,2 M€ de rémunération spécifique ;
3. centres infirmiers : le reste des actes infirmiers, plus 24,2 M€ de rémunération spécifique et 2,0 M€ d'expérimentations ;
4. passage au champ CSBM : coefficient 3 925,2 / 3 521,9 = 1,1145 appliqué aux trois membres (le poste de la DREES comprend en plus la prise en charge des cotisations et les soins non remboursables) ;
5. autres années : parts de 2024 (40,8 %, 54,0 % et 5,2 %) appliquées au poste `p21400` de chaque année.

MSP et CPTS : la ligne DREES (total officiel) est partagée au prorata des montants versés : 2024 et 2025, MSP 181 / (181 + 183,1) = 49,7 % ; 2021 à 2023, 54,2 % (2022, § 7.4).

| Membre (M€) | 2021 | 2022 | 2023 | 2024 | 2025 | Statut | Financement (part du montant) |
|---|---|---|---|---|---|---|---|
| Maisons de santé (ACI MSP) | 31 | 53 | 67 | 82 | 61 | estimé (total MSP + CPTS officiel) | Sécurité sociale 100 % |
| CPTS (ACI CPTS) | 26 | 45 | 57 | 82 | 61 | estimé (idem) | Sécurité sociale 100 % |
| Centres de santé infirmiers | 151 | 169 | 188 | 204 | 211 | estimé (2024 : calculé sur Open DAMIR, puis porté au champ) | AMO 92,3 %, C2S 0,7 %, reste 7,1 % |
| Centres de santé dentaires | 1 569 | 1 761 | 1 958 | 2 121 | 2 194 | idem | AMO 33,9 %, C2S 14,8 %, reste 51,2 % |
| Centres de santé médicaux et polyvalents | 1 184 | 1 328 | 1 476 | 1 600 | 1 655 | idem | AMO 67,4 %, C2S 5,3 %, reste 27,3 % |
| **Total** | **2 961** | **3 356** | **3 746** | **4 089** | **4 182** | totaux officiels | |

Parts de financement : calculées sur Open DAMIR 2024 (actes et forfaits de chaque membre). Pour le modèle, le « reste » peut être partagé entre complémentaires et ménages dans le rapport publié par la DREES pour l'ensemble des centres en 2024 (28,3 / 10,3, soit 73 % et 27 %) : centres dentaires AMC 37,5 %, ménages 13,7 % ; centres médicaux et polyvalents AMC 20,0 %, ménages 7,3 % ; centres infirmiers AMC 5,2 %, ménages 1,9 % (estimé). La part de la C2S est à rattacher selon le classement de la DREES (à vérifier).

Retrait dans les autres offreurs (2024, M€, estimé) : `dentistes` 2 121 + la part dentaire des centres polyvalents (290, soit 260,1 × 1,1145) = 2 411 ; `ide` 204 + 24 (part infirmière des centres polyvalents) = 228 ; `mg`, `ms`, `sage_femmes`, `mk`, `autres_ps` : leurs actes en centre (Open DAMIR, portés au champ), soit respectivement 504 + 40 (FPMT, ROSP) + 23 (expérimentations) + 82 (rémunération spécifique des centres médicaux et polyvalents, rattachée aux généralistes), 491, 17, 8 et 99 ; les 20 M€ d'autres actes (biologie, non renseigné) sont à retirer de `labos` ou de `mg` ; plus, pour `mg` et `ms`, les lignes « Structures territoriales » (95 et 69). Les montants retirés ne dépassent nulle part ceux de l'offreur, financeur par financeur (contrôle à refaire à l'implémentation).

Changements par rapport au § 7.4 : les centres infirmiers et dentaires sont un peu plus élevés en 2024, les centres médicaux et polyvalents un peu plus élevés aussi, au détriment de la part dentaire absorbée ; surtout, la structure de financement est désormais propre à chaque membre (les centres dentaires sont financés pour moitié hors Assurance maladie, les centres infirmiers à plus de 90 % par elle).

### 8.4 Lacunes et points à valider après Open DAMIR

- **ACI MSP** : absent d'Open DAMIR. Seuls les montants publiés par la Cour et la présentation de la Cnam (non consultée) le renseignent.
- **Type de centre** : non disponible dans Open DAMIR ; la clé IGAS (39 %) reste la seule base, sur deux années et un champ déclaratif partiel.
- **Années 2021 à 2023 et 2025** : la même méthode demanderait de lire les fichiers de ces années (environ 12 Go chacune, une heure de traitement environ) ; non fait. Les parts de 2024 sont appliquées aux autres années.
- **Prise en charge des cotisations des centres** (246 M€ dans les comptes de la santé) : absente d'Open DAMIR ; elle est répartie au prorata entre les trois membres « centres » par le coefficient de passage au champ.
- **C2S** : rattachement dans les comptes de la santé à vérifier auprès de la DREES.
- **Recommandation** : implémenter les cinq membres avec les montants ci-dessus, le statut « estimé » et des fourchettes ; afficher les totaux officiels (centres : `p21400` ; MSP et CPTS : lignes DREES) et, comme repères hors champ, les montants versés : ACI MSP 181 M€ (2024, Cour), rémunération des CPTS 183 M€ (2024, Open DAMIR), rémunération spécifique des centres 119 M€ (2024, Open DAMIR, dont 74 M€ pour les centres médicaux et polyvalents selon la Cour).

### 8.5 Open DAMIR 2021 à 2025

#### Données et contrôles

Mêmes scripts et même lecture que pour 2024 (§ 8.1) : douze fichiers mensuels par année (2025 est publiée en entier), lus en flux sans conservation du brut ; pour chaque fichier, la taille reçue est égale à la taille annoncée (`sources/open-damir/fichiers-AAAA.tsv`, empreintes comprises). Lignes lues : 413,4 millions (2021), 423,7 (2022), 431,6 (2023), 442,8 (2024), 412,4 (2025). Les transferts coupés par le serveur ont été repris en entier. Les natures 4379, 4380, 1173, 1145, 1146, 1180, 1181, 1148, 1195, 1640 et 1927 existent chaque année : aucun autre code n'a été nécessaire pour la rémunération spécifique des centres ni pour les CPTS (1927 : 24,6 M€ dès 2021, année de montée en charge). Le poste « aide à l'installation » (1640, 1,3 M€ en 2024) est le « poste forfaitaire divers » de la synthèse 2024 ; je l'ai identifié par son montant et sa base, la correspondance est calculée et non documentée par la Cnam. 2024 n'a pas été relancé (agrégats mensuels non conservés) ; `consolider.py` modifié redonne à l'identique, sur 2021, les fichiers de la version précédente, et `synthetiser.py` redonne `synthese-2024.tsv` à l'identique. Statut : montants de la base publiée (officiel au sens de la donnée), parts et rapprochements calculés. Mêmes réserves qu'en § 8.1 (mois de traitement, pas année de soins ; pas de type de centre).

#### Synthèse par année (centres de santé, catégorie 2206, M€)

#### 2021

| Poste | Dépense | dont dépassements | Remboursé AMO | Remboursé C2S | Part AMO | Part C2S | Part des actes |
|---|---|---|---|---|---|---|---|
| Actes dentaires | 1 708,6 | 578,7 | 624,8 | 217,2 | 36,6 % | 12,7 % | 66,6 % |
| Actes de médecins généralistes | 257,3 | 0,8 | 211,0 | 6,4 | 82,0 % | 2,5 % | 10,0 % |
| Actes de médecins spécialistes (radiologie comprise) | 294,1 | 0,1 | 217,7 | 8,7 | 74,0 % | 2,9 % | 11,5 % |
| Actes infirmiers | 206,2 | 0,0 | 188,0 | 1,2 | 91,2 % | 0,6 % | 8,0 % |
| Actes d'orthoptistes, orthophonistes, podologues | 60,9 | 0,0 | 38,9 | 3,4 | 63,9 % | 5,6 % | 2,4 % |
| Actes de sages-femmes | 6,8 | 0,0 | 5,5 | 0,2 | 80,6 % | 3,0 % | 0,3 % |
| Actes de kinésithérapeutes | 5,1 | 0,2 | 3,6 | 0,2 | 70,8 % | 3,1 % | 0,2 % |
| Autres actes (biologie, non renseigné) | 26,1 | 0,0 | 21,9 | 1,0 | 84,1 % | 3,9 % | 1,0 % |
| **Total des actes** | 2 565,1 | 579,8 | 1 311,4 | 238,3 | 51,1 % | 9,3 % | 100,0 % |
| Rémunération spécifique des centres (4379, 4380) | 72,6 | | 72,6 | | 100 % | | |
| FPMT et ROSP (1173, 1145, 1146, 1180, 1181, 1148) | 21,2 | | 21,2 | | 100 % | | |
| Article 51 (1195) | 9,6 | | 9,6 | | 100 % | | |
| Aide à l'installation (1640) | 0,6 | | 0,6 | | 100 % | | |
| Hors centres : rémunération des CPTS (1927) | 24,6 | | 24,6 | | 100 % | | |

#### 2022

| Poste | Dépense | dont dépassements | Remboursé AMO | Remboursé C2S | Part AMO | Part C2S | Part des actes |
|---|---|---|---|---|---|---|---|
| Actes dentaires | 1 838,5 | 620,3 | 679,2 | 228,7 | 36,9 % | 12,4 % | 65,9 % |
| Actes de médecins généralistes | 285,7 | 0,1 | 228,3 | 7,2 | 79,9 % | 2,5 % | 10,2 % |
| Actes de médecins spécialistes (radiologie comprise) | 352,4 | 0,1 | 260,9 | 10,4 | 74,0 % | 2,9 % | 12,6 % |
| Actes infirmiers | 189,4 | 0,0 | 172,8 | 1,3 | 91,2 % | 0,7 % | 6,8 % |
| Actes d'orthoptistes, orthophonistes, podologues | 79,8 | 0,0 | 51,4 | 4,5 | 64,5 % | 5,6 % | 2,9 % |
| Actes de sages-femmes | 9,7 | 0,0 | 7,8 | 0,3 | 80,5 % | 2,9 % | 0,3 % |
| Actes de kinésithérapeutes | 4,9 | 0,1 | 3,5 | 0,1 | 71,6 % | 2,6 % | 0,2 % |
| Autres actes (biologie, non renseigné) | 27,5 | 0,0 | 23,6 | 0,8 | 86,0 % | 3,0 % | 1,0 % |
| **Total des actes** | 2 787,9 | 620,7 | 1 427,5 | 253,2 | 51,2 % | 9,1 % | 100,0 % |
| Rémunération spécifique des centres (4379, 4380) | 78,1 | | 78,1 | | 100 % | | |
| FPMT et ROSP (1173, 1145, 1146, 1180, 1181, 1148) | 25,6 | | 25,6 | | 100 % | | |
| Article 51 (1195) | 15,5 | | 15,5 | | 100 % | | |
| Aide à l'installation (1640) | 1,0 | | 1,0 | | 100 % | | |
| Hors centres : rémunération des CPTS (1927) | 88,4 | | 88,4 | | 100 % | | |

#### 2023

| Poste | Dépense | dont dépassements | Remboursé AMO | Remboursé C2S | Part AMO | Part C2S | Part des actes |
|---|---|---|---|---|---|---|---|
| Actes dentaires | 2 041,7 | 677,6 | 741,8 | 272,7 | 36,3 % | 13,4 % | 65,8 % |
| Actes de médecins généralistes | 357,7 | 0,4 | 261,5 | 11,7 | 73,1 % | 3,3 % | 11,5 % |
| Actes de médecins spécialistes (radiologie comprise) | 403,0 | 0,2 | 293,4 | 13,1 | 72,8 % | 3,3 % | 13,0 % |
| Actes infirmiers | 172,8 | 0,0 | 157,0 | 1,2 | 90,9 % | 0,7 % | 5,6 % |
| Actes d'orthoptistes, orthophonistes, podologues | 89,3 | 0,0 | 57,6 | 5,2 | 64,5 % | 5,8 % | 2,9 % |
| Actes de sages-femmes | 12,7 | 0,0 | 10,1 | 0,4 | 79,4 % | 3,3 % | 0,4 % |
| Actes de kinésithérapeutes | 6,1 | 0,2 | 4,4 | 0,2 | 71,5 % | 2,5 % | 0,2 % |
| Autres actes (biologie, non renseigné) | 17,3 | 0,0 | 14,3 | 0,6 | 82,2 % | 3,7 % | 0,6 % |
| **Total des actes** | 3 100,8 | 678,4 | 1 540,1 | 305,1 | 49,7 % | 9,8 % | 100,0 % |
| Rémunération spécifique des centres (4379, 4380) | 110,2 | | 110,2 | | 100 % | | |
| FPMT et ROSP (1173, 1145, 1146, 1180, 1181, 1148) | 29,5 | | 29,5 | | 100 % | | |
| Article 51 (1195) | 22,9 | | 22,9 | | 100 % | | |
| Aide à l'installation (1640) | 0,9 | | 0,9 | | 100 % | | |
| Hors centres : rémunération des CPTS (1927) | 129,7 | | 129,7 | | 100 % | | |

#### 2024

| Poste | Dépense | dont dépassements | Remboursé AMO | Remboursé C2S | Part AMO | Part C2S | Part des actes |
|---|---|---|---|---|---|---|---|
| Actes dentaires | 2 142,3 | 702,5 | 711,3 | 321,6 | 33,2 % | 15,0 % | 64,1 % |
| Actes de médecins généralistes | 452,5 | 0,1 | 325,7 | 15,3 | 72,0 % | 3,4 % | 13,5 % |
| Actes de médecins spécialistes (radiologie comprise) | 440,6 | 0,2 | 316,0 | 15,0 | 71,7 % | 3,4 % | 13,2 % |
| Actes infirmiers | 178,6 | 0,0 | 162,5 | 1,4 | 91,0 % | 0,8 % | 5,3 % |
| Actes d'orthoptistes, orthophonistes, podologues | 89,0 | -0,0 | 56,0 | 5,3 | 62,9 % | 5,9 % | 2,7 % |
| Actes de sages-femmes | 15,4 | 0,0 | 12,3 | 0,5 | 79,7 % | 3,3 % | 0,5 % |
| Actes de kinésithérapeutes | 6,9 | 0,2 | 4,9 | 0,2 | 71,4 % | 2,4 % | 0,2 % |
| Autres actes (biologie, non renseigné) | 17,5 | 0,0 | 14,4 | 0,5 | 82,5 % | 3,1 % | 0,5 % |
| **Total des actes** | 3 342,7 | 702,9 | 1 603,0 | 359,8 | 48,0 % | 10,8 % | 100,0 % |
| Rémunération spécifique des centres (4379, 4380) | 119,4 | | 119,4 | | 100 % | | |
| FPMT et ROSP (1173, 1145, 1146, 1180, 1181, 1148) | 36,1 | | 36,1 | | 100 % | | |
| Article 51 (1195) | 22,3 | | 22,3 | | 100 % | | |
| Aide à l'installation (1640) | 1,3 | | 1,3 | | 100 % | | |
| Hors centres : rémunération des CPTS (1927) | 183,1 | | 183,1 | | 100 % | | |

#### 2025

| Poste | Dépense | dont dépassements | Remboursé AMO | Remboursé C2S | Part AMO | Part C2S | Part des actes |
|---|---|---|---|---|---|---|---|
| Actes dentaires | 2 263,9 | 720,2 | 745,2 | 379,2 | 32,9 % | 16,8 % | 64,2 % |
| Actes de médecins généralistes | 484,6 | 0,3 | 349,1 | 16,7 | 72,0 % | 3,5 % | 13,7 % |
| Actes de médecins spécialistes (radiologie comprise) | 470,8 | 0,2 | 336,3 | 16,0 | 71,4 % | 3,4 % | 13,4 % |
| Actes infirmiers | 175,2 | 0,0 | 159,2 | 1,5 | 90,9 % | 0,8 % | 5,0 % |
| Actes d'orthoptistes, orthophonistes, podologues | 89,7 | 0,0 | 56,1 | 5,4 | 62,6 % | 6,0 % | 2,5 % |
| Actes de sages-femmes | 17,4 | 0,0 | 13,9 | 0,6 | 79,6 % | 3,3 % | 0,5 % |
| Actes de kinésithérapeutes | 8,9 | 0,2 | 6,2 | 0,2 | 70,5 % | 2,6 % | 0,3 % |
| Autres actes (biologie, non renseigné) | 15,1 | 0,0 | 12,1 | 0,4 | 80,5 % | 2,6 % | 0,4 % |
| **Total des actes** | 3 525,5 | 721,0 | 1 678,2 | 420,0 | 47,6 % | 11,9 % | 100,0 % |
| Rémunération spécifique des centres (4379, 4380) | 132,5 | | 132,5 | | 100 % | | |
| FPMT et ROSP (1173, 1145, 1146, 1180, 1181, 1148) | 41,8 | | 41,8 | | 100 % | | |
| Article 51 (1195) | 18,3 | | 18,3 | | 100 % | | |
| Aide à l'installation (1640) | 1,3 | | 1,3 | | 100 % | | |
| Hors centres : rémunération des CPTS (1927) | 214,9 | | 214,9 | | 100 % | | |

#### Rapprochement avec les comptes de la santé (poste `p21400`, édition 2026)

| M€ | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---|---|---|---|
| Open DAMIR, centres 2206 (actes et forfaits) | 2 669,1 | 2 908,1 | 3 264,3 | 3 521,8 | 3 719,4 |
| `p21400` (DREES) | 2 903,9 | 3 257,9 | 3 622,5 | 3 925,2 | 4 060,4 |
| Écart | 234,8 | 349,8 | 358,2 | 403,4 | 341,0 |
| Écart en % de `p21400` | 8,1 % | 10,7 % | 9,9 % | 10,3 % | 8,4 % |
| Coefficient de passage au champ | 1,0880 | 1,1203 | 1,1097 | 1,1145 | 1,0917 |

**Variante retenue par l'auteur (8 décembre 2026) : parts de 2023** (58/94, 25/94, 11/94 du rapport Charges et produits 2025, tableau 22, appliquées à toutes les années)

| Membre (M€, champ comptes de la santé) | 2021 | 2022 | 2023 | 2024 | 2025 | AMO 2025 | C2S 2025 | Reste 2025 |
|---|---|---|---|---|---|---|---|---|
| Centres médicaux et polyvalents | 1 170 | 1 318 | 1 474 | 1 599 | 1 656 | 67,4 % | 5,6 % | 27,0 % |
| Centres dentaires | 1 540 | 1 750 | 1 968 | 2 133 | 2 218 | 34,1 % | 16,5 % | 49,5 % |
| Centres infirmiers | 194 | 190 | 180 | 193 | 187 | 91,8 % | 0,8 % | 7,4 % |
| Rémunération spécifique des centres médicaux et polyvalents (M€ Open DAMIR) | 44,8 | 48,2 | 68,0 | 73,7 | 81,8 | | | |
| Part d'actes dentaires et infirmiers prélevée pour atteindre 39 % | 18,3 % | 16,1 % | 14,6 % | 12,1 % | 11,8 % | | | |

**Variante non retenue (consigne initiale)** : 57 M€ en 2022 et 74 M€ en 2024 selon la Cour, part de 2024 les autres années

| Membre (M€, champ comptes de la santé) | 2021 | 2022 | 2023 | 2024 | 2025 | AMO 2025 | C2S 2025 | Reste 2025 |
|---|---|---|---|---|---|---|---|---|
| Centres médicaux et polyvalents | 1 171 | 1 328 | 1 475 | 1 600 | 1 656 | 67,4 % | 5,6 % | 27,0 % |
| Centres dentaires | 1 533 | 1 738 | 1 957 | 2 121 | 2 205 | 33,7 % | 16,6 % | 49,7 % |
| Centres infirmiers | 200 | 192 | 191 | 204 | 200 | 92,3 % | 0,7 % | 7,0 % |
| Rémunération spécifique des centres médicaux et polyvalents (M€ Open DAMIR) | 45,0 | 57,0 | 68,3 | 74,0 | 82,1 | | | |
| Part d'actes dentaires et infirmiers prélevée pour atteindre 39 % | 18,3 % | 16,1 % | 14,6 % | 12,1 % | 11,8 % | | | |

Hypothèses : clé IGAS de 39 % constante sur toute la période ; rémunération spécifique (natures 4379 et 4380 d'Open DAMIR) répartie entre centres médicaux et polyvalents, dentaires et infirmiers selon les parts de 2023 du rapport Charges et produits 2025 (polyvalents 47 et médicaux 11, dentaires 25, infirmiers 11 M€ ; somme des types 94 M€ pour un total publié de 95, arrondi), soit 58/94, 25/94 et 11/94, pour toutes les années ; part des expérimentations « article 51 » des centres infirmiers de 2024 (2,0 sur 22,3 M€) ; FPMT, ROSP et aide à l'installation rattachés aux centres médicaux et polyvalents.

**Choix de la variante.** La consigne initiale (57 M€ en 2022 et 74 M€ en 2024 selon la Cour, part de 2024 les autres années) donnait, pour la rémunération spécifique, un résultat peu différent : moins de 1 % d'écart pour les centres médicaux et polyvalents et dentaires (au plus 12 M€), 6,2 % pour les centres infirmiers en 2025 (12,4 M€). L'auteur a retenu les parts de 2023, publiées par type de centre et applicables à toutes les années (décision transmise par la session principale le 8 décembre 2026).

Fichiers : `sources/open-damir/synthese-AAAA.tsv`, `membres-centres.tsv` (toutes parts de financement par année et par variante ; colonne `retenue`), `retraits-centres.tsv` (retraits par offreur, variante retenue), scripts `synthetiser.py` et `membres-centres.py`.

## 9. Rapports « Charges et produits », data.ameli et forfaits dans Open DAMIR (8 décembre 2026)

### 9.1 Rapports « Charges et produits » 2023 à 2027

Les cinq rapports (propositions pour 2023 à 2027, juillet 2022 à juillet 2026) ont été fournis par l'auteur ; extraits dans `sources/assurance-maladie-rapports/`. Seul le rapport pour 2025 (juillet 2024) contient un bilan chiffré de l'exercice coordonné ; les rapports pour 2026 et 2027 n'en contiennent pas ; aucun ne donne le montant de l'ACI CPTS.

| Objet | Exercice (« au titre de ») | Montant | Source | Statut |
|---|---|---|---|---|
| ACI MSP, rémunération totale | 2023 | 153 M€ (+ 22 % sur 2022) ; 1 953 MSP adhérentes, 1 918 rémunérées ; 80 036 € en moyenne | Rapport pour 2025, tableau 25, p. 216 du PDF | officiel |
| ACI MSP | 2022 | + 39 % sur 2021 | Rapport pour 2024, p. 183 | officiel (taux) |
| ACI MSP | 2022 ; 2021 | 125,4 ; 90,2 M€ | 153 / 1,22 et 125,4 / 1,39 ; cohérent avec les 125 M€ de la Cour (§ 1.1) | calculé |
| Accord national des centres de santé, rémunération forfaitaire spécifique, total | 2021 ; 2022 ; 2023 | 71 ; 94,5 ; 95 M€ | Rapport pour 2025, p. 212 | officiel |
| idem, par type de centre | 2023 | polyvalents 47, médicaux 11, dentaires 25, infirmiers 11 M€ ; 836, 328, 1 225 et 446 centres ; 671, 237, 994 et 339 rémunérés | idem, tableau 22 | officiel |
| ROSP versée aux centres de santé | 2021 ; 2022 ; 2023 | 4,99 ; 5,91 ; 7,06 M€ (681, 822 et 950 centres) ; série depuis 2017 | idem, tableau 23, p. 213 | officiel |
| Centres de santé adhérents à l'accord national | 2023 | 2 899, dont 1 252 dentaires, 448 infirmiers, 333 médicaux, 866 polyvalents | idem, p. 209 | officiel |
| Effectifs fin 2022 | 2022 | 1 755 MSP en ACI, 2 498 centres adhérents, 416 CPTS en ACI | Rapport pour 2024, p. 183 | officiel |

Ces montants sont rattachés à l'exercice et versés l'année suivante ; Open DAMIR, lui, enregistre les paiements à leur date de traitement (la rémunération spécifique payée en 2024, 119,4 M€, mêle avances et soldes de deux exercices). Pour l'année 2023, la répartition par type (médicaux et polyvalents 58 M€, dentaires 25, infirmiers 11) diffère de celle retenue au § 8.3 (74 M€ pour les médicaux et polyvalents selon la Cour, qui porte vraisemblablement sur un autre exercice ou un autre champ). Clé retenue désormais : parts de 2023 (61 %, 26 %, 12 %).

### 9.2 data.ameli

Le site data.ameli.fr (Cnam) ne s'appuie pas sur Open DAMIR : chaque jeu de dépenses consulté indique « Les données sont issues du système national des données de santé (SNDS) » (jeux `honoraires`, `honoraires-detailles`, `prescriptions`, `depenses`). Aucun des 51 jeux du catalogue ne distingue les centres de santé, les MSP, les SISA ou les CPTS. Le jeu `honoraires-detailles` ventile les honoraires des professionnels libéraux par type (actes, consultations, « rémunérations forfaitaires »), sans les rémunérations versées aux structures. data.ameli.fr n'est pas joignable depuis l'environnement de travail (consultation par l'outil de lecture de pages web, 8 décembre 2026).

### 9.3 Les rémunérations forfaitaires dans Open DAMIR

Open DAMIR n'a pas de variable « rémunération forfaitaire » (dictionnaire des 55 variables : `sources/open-damir/dictionnaire-variables.md`) : chaque forfait est une nature de prestation (`PRS_NAT`). Natures forfaitaires de 2024 (mois de traitement), en M€ :

| Nature | Libellé | Montant 2024 | Versé à |
|---|---|---|---|
| 1173 | Forfait patientèle médecin traitant | 952,3 | médecins (923,7), centres de santé (28,7) |
| 1178, 1179 | Forfait structure médecin (et complément) | 333,5 | médecins |
| 1145, 1146, 1180, 1181 | ROSP (dont ROSP médecin traitant de l'enfant) | 303 | médecins, centres de santé (7,2) |
| 1927 | Rémunération CPTS | 183,1 | structures (exécutant « établissement », hors catégorie Finess connue) |
| 1907 | Rémunération des soins de proximité | 167,6 | établissements (hôpitaux de proximité, vraisemblablement) |
| 4379, 4380 | Avance et solde de la rémunération spécifique des centres de santé | 119,9 | centres de santé |
| 1195 | Fonds pour l'innovation (expérimentations « article 51 ») | 106,0 | établissements, centres de santé (22,6), médecins |
| 3101 | Forfait structure des auxiliaires médicaux | 91,1 | infirmiers, kinésithérapeutes, etc. |
| 1640, 1646, 1647 | Aides à l'installation et contrats démographiques des médecins | 56,8 | médecins |
| 1991 à 1999 | Régulation et permanence des soins | 182,8 (natures de plus de 1 M€) | médecins |

L'ACI CPTS (1927) et l'accord national des centres (4379, 4380 ; FPMT et ROSP des centres) sont donc bien dans les rémunérations forfaitaires d'Open DAMIR, chacun sous un code propre. L'**ACI MSP** n'y figure pas : aucune nature, libellée ou non, n'a le profil attendu (environ 150 à 180 M€ par an, environ 2 000 bénéficiaires, versements groupés). La rémunération des SISA passe vraisemblablement par un circuit de paiement que la base ne retrace pas ; à confirmer auprès de la Cnam.

### 9.4 Effet sur le chiffrage

**Tableau final des cinq membres, 2021 à 2025** (variante retenue par l'auteur le 8 décembre 2026 : rémunération spécifique des centres répartie selon les parts de 2023 du rapport Charges et produits 2025, § 8.5 ; M€, champ des comptes de la santé).

| Membre (M€) | 2021 | 2022 | 2023 | 2024 | 2025 | Statut |
|---|---|---|---|---|---|---|
| Maisons de santé (ACI MSP) | 31 | 53 | 67 | 82 | 61 | estimé (ligne DREES « structures territoriales » partagée au prorata des montants versés, § 8.3) |
| CPTS (ACI CPTS) | 26 | 45 | 57 | 82 | 61 | estimé (idem) |
| Centres de santé infirmiers | 194 | 190 | 180 | 193 | 187 | estimé (Open DAMIR, porté au champ par le coefficient `p21400` / montants Open DAMIR) |
| Centres de santé dentaires | 1 540 | 1 750 | 1 968 | 2 133 | 2 218 | estimé (Open DAMIR, porté au champ par le coefficient `p21400` / montants Open DAMIR) |
| Centres de santé médicaux et polyvalents | 1 170 | 1 318 | 1 474 | 1 599 | 1 656 | estimé (Open DAMIR, porté au champ par le coefficient `p21400` / montants Open DAMIR) |
| **Total** | **2 961** | **3 356** | **3 746** | **4 089** | **4 182** | totaux officiels, à l'arrondi près |

Financement des centres (variante retenue ; part AMO / part C2S / reste, en % du montant ; calculé sur Open DAMIR). MSP et CPTS : Sécurité sociale 100 %. Le « reste » peut être partagé entre complémentaires et ménages à 73 % et 27 % (rapport publié par la DREES pour l'ensemble des centres en 2024 ; estimé). Le classement de la C2S dans les comptes de la santé est à vérifier.

| Membre | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---|---|---|---|
| Centres médicaux et polyvalents | 67,2 / 5,6 / 27,3 | 68,2 / 5,1 / 26,7 | 67,1 / 5,4 / 27,5 | 67,4 / 5,3 / 27,3 | 67,4 / 5,6 / 27,0 |
| Centres dentaires | 37,4 / 12,5 / 50,0 | 37,8 / 12,3 / 49,9 | 37,4 / 13,1 / 49,5 | 34,3 / 14,8 / 50,9 | 34,1 / 16,5 / 49,5 |
| Centres infirmiers | 91,6 / 0,6 / 7,8 | 91,8 / 0,6 / 7,6 | 91,7 / 0,6 / 7,7 | 91,8 / 0,7 / 7,5 | 91,8 / 0,8 / 7,4 |

Retraits par offreur du modèle (M€, estimé ; leur somme égale le poste `p21400` de chaque année) :

| Offreur | 2021 | 2022 | 2023 | 2024 | 2025 | Contenu |
|---|---|---|---|---|---|---|
| `dentistes` | 1 880 | 2 083 | 2 298 | 2 423 | 2 510 | centres dentaires + part dentaire des centres polyvalents |
| `ide` | 234 | 224 | 208 | 217 | 210 | centres infirmiers + part infirmière des centres polyvalents |
| `mg` | 362 | 420 | 529 | 651 | 684 | actes des généralistes en centre, rémunération spécifique des centres médicaux et polyvalents, FPMT et ROSP, expérimentations (part des médecins), aide à l'installation |
| `ms` | 320 | 395 | 447 | 491 | 514 | actes des spécialistes en centre (radiologie comprise) |
| `sage_femmes` | 7 | 11 | 14 | 17 | 19 | actes des sages-femmes |
| `mk` | 6 | 6 | 7 | 8 | 10 | actes des kinésithérapeutes |
| `autres_ps` | 66 | 89 | 99 | 99 | 98 | orthoptistes, orthophonistes, podologues |
| `autres_biologie_non_renseigne` | 28 | 31 | 19 | 20 | 16 | biologie et non renseigné : à retirer de `labos` ou de `mg` |

Les montants retirés ne dépassent nulle part ceux de l'offreur, financeur par financeur : contrôle à refaire à l'implémentation. Fichiers : `sources/open-damir/membres-centres.tsv` (colonne `retenue`), `retraits-centres.tsv`.

Repères hors champ, désormais complets ou presque, à afficher dans les fiches (montants versés, Assurance maladie) :

| | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---|---|---|---|
| ACI MSP (au titre de l'exercice) | 90,3 | 125,4 | 153,5 | 181 (Cour) | non publié |
| ACI CPTS (versements) | 24,6 (Open DAMIR) | 105,8 (Cour) ; 88,4 (Open DAMIR) | 121 (Sénat, d'après la Cnam) ; 129,7 (Open DAMIR) | 183,1 (Open DAMIR) | 214,9 (Open DAMIR) |
| Rémunération spécifique des centres (au titre de l'exercice) | 71 | 94,5 | 95 | non publié (versés, Open DAMIR : 72,6 ; 78,1 ; 110,2 ; 119,4 ; 132,5 de 2021 à 2025) | non publié |
| ROSP des centres | 4,99 | 5,91 | 7,06 | non publié | non publié |

### 9.5 Bilans de l'ACI MSP présentés par la Cnam aux partenaires conventionnels

Présentations publiées par le syndicat Les Généralistes-CSMF (extraits : `sources/cnam-commissions-paritaires/`). Elles donnent la série officielle de l'ACI MSP, au titre de chaque exercice :

| Exercice | 2018 | 2019 | 2020 | 2021 | 2022 | 2023 |
|---|---|---|---|---|---|---|
| Rémunération ACI MSP (€) | 46 634 777 | 55 585 538 | 72 397 890 | 90 266 537 | 125 351 104 | 153 516 599 |
| MSP rémunérées | | 916 | | 1 455 | non trouvé | 1 918 |

Source : présentation du 6 décembre 2024, p. 14 du PDF (série 2018-2023) ; relevé de la CPN du 8 juin 2022, p. 3 (1 455 MSP et 90,3 M€ au titre de 2021) ; présentation du 10 juin 2020, p. 10 (916 structures au titre de 2019) ; rapport « Charges et produits » pour 2025, tableau 25 (1 918 MSP en 2023). Statut : officiel. La même présentation donne aussi une répartition par axe (accès aux soins, travail en équipe, système d'information) dont le total diffère légèrement (153,9 M€ en 2023, « hors majoration, hors proratisation ») ; la série ci-dessus est retenue. Le montant calculé du § 9.1 pour 2021 (90,2 M€) est confirmé à 0,1 M€ près.

Aucun bilan chiffré de l'ACI CPTS postérieur à 2020 n'a été trouvé ; Open DAMIR (183,1 M€ versés en 2024) et la Cour et le Sénat (105,8 M€ en 2022, 121 M€ en 2023) restent les seules références.

## 10. Mise en œuvre dans le site (version 0.31.0)

Le tableau final du § 9.4 est repris tel quel : `outils/exercice-coordonne.mjs` refait le calcul à partir des synthèses d'Open DAMIR et retrouve `membres-centres.tsv` (variante retenue) et `retraits-centres.tsv` au dixième de million d'euros près (`tests/exercice-coordonne.test.mjs`). Choix d'implémentation : C2S comptée en Sécurité sociale (classement de la DREES, fiche 23 de l'édition 2026, tableau 3 ; voir `docs/recherche/verification-open-damir.md`) ; « autres actes » des centres (biologie, non renseigné) retirés des généralistes, le poste p21400 ne comprenant que des postes de soins courants par profession ; actes des auxiliaires partagés entre orthoptistes, orthophonistes et pédicures-podologues d'après `centres-AAAA.tsv` ; part des ménages des actes de sages-femmes portée aux complémentaires (reste à charge nul dans le modèle). Emplois : centres de santé d'après la part des charges de personnel publiée par l'IGAS (annexes, p. 124) ; maisons de santé et CPTS vers « Autres », faute de source. Voir `JOURNAL.md`, version 0.31.0.


## 11. Version prudente des accords (version 0.35.0, 8 décembre 2026)

Arbitrage de l'auteur (`docs/arbitrages.md`, points 20 et 21) : dans la CSBM, maisons de santé et CPTS réunies valent la ligne « Structures territoriales de santé » des généralistes et des spécialistes, plus au plus l'écart que les lignes « ROSP et contrats » et « Autres contrats » des médecins laissent inexpliqué face à Open DAMIR ; rien n'est pris sur les autres modes des médecins ni sur les autres professions ; les montants versés sont des repères hors champ. Partage entre les deux membres : au prorata des montants versés de l'année (proposition à valider).

Méthode (calculée, `outils/exercice-coordonne.mjs`) : la ligne « ROSP et contrats » (fiche 11, tableau 2 ; fiche 12, tableau 3) contient, dans le modèle, la ROSP, l'aide à l'installation et la rémunération spécifique des centres médicaux et polyvalents (arbitrage 0.32.0) ; ces montants, déjà retirés vers les centres, sont déduits avant la comparaison, faite aux natures d'Open DAMIR versées hors centres de santé (ROSP 1145, 1146, 1180, 1181 ; forfait structure 1178, 1179 ; aides à l'installation et contrats démographiques 1640, 1646, 1647 ; dépense de l'année de traitement, `sources/open-damir/natures-AAAA.tsv`). La ligne « Autres contrats » (contenu non publié) est retenue entière, au plus. Le tout est plafonné aux montants versés moins la ligne « Structures territoriales ». M€ :

| « ROSP et contrats » des médecins, DREES | 648 | 685 | 720 | 745 | 817 |
| dont forfaits des centres rangés dans ce mode (ROSP, installation, rémunération spécifique) | 54,8 | 62,1 | 84,4 | 91,8 | 99,8 |
| Reste, hors centres | 593,2 | 622,9 | 635,6 | 653,2 | 717,2 |
| Open DAMIR hors centres : ROSP, forfait structure, aides à l’installation | 625,2 | 628,6 | 668,9 | 683,7 | 706,1 |
| Écart positif retenu | 0,0 | 0,0 | 0,0 | 0,0 | 11,2 |
| « Autres contrats » des médecins, DREES (retenus entiers) | 37,0 | 29,0 | 28,0 | 28,0 | 28,0 |
| Plafond : montants versés moins ligne « Structures territoriales » | 57,9 | 115,8 | 159,2 | 200,1 | 273,9 |
| **Complément retenu** | **37,0** | **29,0** | **28,0** | **28,0** | **39,2** |
| Ligne « Structures territoriales » (généralistes et spécialistes) | 57 | 98 | 124 | 164 | 122 |
| **Maisons de santé et CPTS dans la CSBM** | **94,0** | **127,0** | **152,0** | **192,0** | **161,2** |
| dont maisons de santé | 73,9 | 74,5 | 82,4 | 95,4 | 73,7 |
| dont CPTS | 20,1 | 52,5 | 69,6 | 96,6 | 87,5 |
| Montants versés (maisons de santé + CPTS), repères | 114,9 | 213,8 | 283,2 | 364,1 | 395,9 |

| Pour mémoire : écart brut, tous exécutants, sans déduire les forfaits des centres (analyse de la session d'arbitrage pour 2024) | 17,0 | 49,2 | 43,0 | 51,3 | 99,6 |

Lecture : une fois déduits les forfaits des centres que le modèle range dans « ROSP et contrats », Open DAMIR verse aux médecins hors centres plus que ce qui reste de la ligne de 2021 à 2024 ; seule la ligne « Autres contrats » laisse de la place pour une part des accords. L'écart brut (50 M€ en 2024, 80 M€ avec « Autres contrats ») tient, pour l'essentiel, à la rémunération spécifique des centres médicaux et polyvalents (82 M€ en 2024 dans le modèle). Le reste des montants versés (de 21 M€ en 2021 à 235 M€ en 2025) est vraisemblablement hors des soins de la CSBM (coordination, projets, trésorerie des CPTS : IGAS, rapport n° 2026-037R, p. 34) ; la question est posée à la DREES (point d'écart `aci-msp-cpts`).

**Version 0.35.1 (arbitrage de l'auteur, 8 décembre 2026).** La ligne « Autres contrats » n'est pas prise pour les accords : ses montants sont plats (37, 29, 28, 28, 28 M€) alors que les accords doublent. Le complément se limite à l'écart positif de « ROSP et contrats » (nul de 2021 à 2024, 11,2 M€ en 2025) ; maisons de santé et CPTS réunies valent donc la ligne « Structures territoriales » de 2021 à 2024, et 133,2 M€ en 2025. Déduction des forfaits des centres avant la comparaison et partage au prorata des montants versés : validés.
