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
- **IGAS**, rapport « Centres de santé pluriprofessionnels » (février 2025) et ses annexes : non consulté (même raison).
- **ACI MSP** : 2021, 2023 (153,5 M€ relayé par la presse, non vérifié) et 2025 manquent. **ACI CPTS** : 2021, 2024 et 2025 manquent ; pas de ventilation par mission.
- **Accord national des centres de santé** : seulement 2022 et 2024, et seulement pour les centres médicaux et polyvalents ; rien pour les centres dentaires et infirmiers. Nouvel accord signé le 28 août 2025 (REPSS 2026, p. 11) : rupture de dispositif à partir de 2026.
- **Année de référence** des montants ACI (exercice ou versement) : jamais précisée.
- **Centres de santé par type** (médicaux, dentaires, infirmiers, polyvalents) : aucun montant de soins publié ; la DREES ventile par profession du praticien.
- **Financement des centres** : une seule année (2024), en agrégat ; rien par profession.
- **Rupture d'édition** : les montants 2021-2024 par profession viennent de l'édition 2025, dont le champ diffère (stomatologie comptée avec les spécialistes ; total 3 842 M€ en 2024 contre 3 925 dans l'édition 2026). Les soins infirmiers en centre baissent de 193 M€ (2024, édition 2025) à environ 117-137 M€ (2025, édition 2026) sans explication publiée : rupture probable de champ (soins de longue durée).
- **Contrats et cotisations des centres** : 2025 non publié (la fiche 10 disparaît dans l'édition 2026).
- **Destination du reste des ACI** dans les comptes de la santé : non publiée (§ 2). Question à poser à la DREES (bureau des comptes de la santé).
- Pistes écartées par la règle des données publiques : Open DAMIR et toute extraction du SNDS permettraient sans doute de ventiler honoraires et forfaits des centres par catégorie de centre et par profession. À arbitrer par l'auteur.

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

Tous les documents ont été consultés le 7 décembre 2026.
