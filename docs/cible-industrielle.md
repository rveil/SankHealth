# SankHealth — Note d'architecture cible

Lot 7 de la feuille de route (`docs/02-feuille-de-route.md`, § 3). Rédigée le 6 décembre 2026. Cette note ne contient aucune donnée chiffrée et n'engage aucune institution.

**Objet.** Décrire le passage du prototype public à un outil alimenté par le système décisionnel de l'Assurance Maladie (SNIIRAM, base principale du SNDS) : ce que ce système peut produire, ce qu'il ne produira pas, le contrat de données à respecter, l'architecture et la trajectoire.

**Lecteur.** Un décideur de l'Assurance Maladie qui connaît le SNDS. Les notions d'ingénierie sont expliquées simplement.

**Conventions de lecture.**

- **[S]** : fait tiré d'une source publique, citée au § 10 ;
- **[D]** : déduction de l'auteur de la note à partir de sources ;
- **[H]** : hypothèse, à confirmer ;
- **« à vérifier »** : nom de table ou de variable, ou règle, qui n'a pas été trouvé dans une source publique ;
- **⚑ Spécialiste** : choix d'ingénierie, juridique ou de sécurité qui mérite l'avis d'un spécialiste avant décision.

La documentation du SNDS citée est la documentation collaborative publique du Health Data Hub, lue dans son état du 4 décembre 2026. Les noms de tables et de variables cités sans mention y figurent textuellement.

**En bref.** Le décisionnel peut produire avec une bonne fiabilité la colonne « Sécurité sociale » des flux vers les offreurs de ville, les cliniques et l'activité valorisée des hôpitaux publics, avec des axes que les données ouvertes n'offrent pas (territoire, âge, sexe, pathologie, secteur conventionnel, catégorie d'établissement) et une fraîcheur mensuelle. Il ne produit ni la part des organismes complémentaires, ni le reste à charge final des ménages, ni les dépenses non présentées au remboursement, ni les dotations hospitalières et médico-sociales, ni le FIR, ni la prévention institutionnelle, ni les coûts de gestion. L'outil cible est donc hybride : un socle d'agrégats publiés (DREES, Commission des comptes de la sécurité sociale) qui fixe les totaux, et des ventilations fines issues du décisionnel, calées sur ces totaux, avec des écarts affichés.

---

## 1. Ce que le prototype apporte et ce qu'il n'est pas

**Ce qu'il apporte.** Le prototype représente les flux financiers de la santé en deux blocs de données distincts (`docs/architecture.md`, § 3.1) :

- **la consommation** : qui finance quel poste de dépense et quel offreur (financeur → poste → offreur). Depuis le lot 1, ses montants viennent des comptes de la santé de la DREES (édition 2026, jeu `cns_financement`), par poste de la nomenclature DREES et par financeur (Sécurité sociale, État et collectivités, organismes complémentaires, ménages, entreprises). Chaque offreur porte sa règle de correspondance avec les postes de la DREES. Trois périmètres sont proposés : CSBM, DCSi et ONDAM réalisé ;
- **l'emploi des ressources par les offreurs** : ce que les offreurs font de leurs recettes (salaires, revenus libéraux, charges externes, biens et importations, prélèvements obligatoires). Ces profils viennent des comptes des offreurs (DREES pour les établissements, INSEE Ésane pour les secteurs libéraux et commerciaux).

Tout chiffre est un **enregistrement** qui porte sa valeur, son unité, son année, son statut (`officiel`, `calcule`, `estime`), sa source (identifiant dans un registre des sources), sa référence précise (tableau, poste, page) et sa date de contrôle (`docs/architecture.md`, § 3.2). Les estimations portent leur méthode et, si possible, une fourchette.

La **règle de conservation** s'applique partout : ce qui entre dans un nœud en sort, et chaque colonne égale l'agrégat publié du périmètre. Un écart est affiché dans un nœud dédié, jamais absorbé. Des tests automatiques le vérifient pour chaque année, périmètre et niveau de détail.

**Ce qu'il n'est pas.** Le prototype n'est ni une source statistique, ni un outil de pilotage. Il ne produit aucun chiffre nouveau : il met en forme des agrégats publiés, avec un recul d'un à deux ans. Il ne descend pas sous le niveau national, ne distingue pas les régimes, ne ventile pas par population. Plusieurs nœuds restent estimés, en particulier la répartition des soins hospitaliers publics entre AP-HP, autres CHU, centres hospitaliers, autres établissements publics et ESPIC, faite au prorata de poids sans source documentée.

---

## 2. Correspondance entre les flux du bloc « consommation » et les sources du décisionnel

### 2.1 Principes de lecture

Le bloc « consommation » du prototype (schéma du lot 1) décrit, pour chaque offreur ou poste, un montant par financeur détaillé : `amo` (Sécurité sociale, f110 de la DREES), `etat` (administrations publiques centrales et locales, f120), `amc` (organismes complémentaires, f200), `menages` (f300) et `entreprises` (f400, hors CSBM). Chaque flux « financeur → offreur » est donc une cellule de ce tableau croisé.

Le décisionnel ne raisonne pas en financeurs mais en **montants de la facture** [S] :

| Montant | Ce qu'il mesure | Variable (DCIR, table `ER_PRS_F`) |
|---|---|---|
| Dépense présentée | Montant payé par le patient ou facturé | `PRS_PAI_MNT` |
| Base de remboursement | Tarif de responsabilité | `BSE_REM_BSE`, `CPL_REM_BSE` |
| Montant remboursé par l'assurance maladie obligatoire | Part prise en charge par le régime | `BSE_REM_MNT`, `CPL_REM_MNT` |
| Dépassement | Écart entre dépense et base | `PRS_DEP_MNT` |
| Prises en charge supplémentaires | Complémentaire santé solidaire, régime local d'Alsace-Moselle, AME | `ARO_REM_MNT` (table `ER_ARO_F`), typé par `ARO_REM_TYP` |

D'où trois règles de passage [D] :

- le flux `amo` se reconstitue à partir des montants remboursés, tous régimes, après les filtres d'usage ;
- le flux `etat` ne se reconstitue que pour la part qui transite par les caisses (AME, identifiable par `RGM_COD` ou `ARO_REM_TYP` [S]) ; le classement de chaque dispositif entre f110 et f120 doit suivre celui de la DREES (à vérifier dans ses « Sources et méthodes ») ;
- les flux `amc` et `menages` ne se reconstituent pas séparément : le décisionnel donne seulement le **reste à charge après assurance maladie obligatoire** (dépense moins remboursements), que se partagent complémentaires et ménages. « Le RAC après AMC n'est pas calculable » [S].

**Filtres communs** [S]. Les lignes transmises pour information sont exclues (`DPN_QLF` et `PRS_DPN_QLP` différents de 71 et 72). Les prestations facturées directement par les établissements publics ex-DG sont exclues du DCIR (`ETE_IND_TAA`, table `ER_ETE_F`) et lues dans le PMSI, qui est exhaustif pour ces établissements : sinon, elles seraient comptées deux fois. La documentation propose un filtre plus fin, qui combine `ETE_IND_TAA`, `PRS_PPU_SEC`, `ETE_CAT_COD` et `MDT_COD` ; il est à arrêter avec les équipes qui produisent déjà des données de dépense.

**Date de rattachement** [S]. Le DCIR est organisé par mois de traitement (`FLX_DIS_DTD`) ; la date des soins est `EXE_SOI_DTD`. Un remboursement peut être demandé jusqu'à 27 mois après les soins, mais 99 % des soins sont remontés à 6 mois. Pour une année de soins, il faut donc lire au moins cinq mois de flux supplémentaires. Les comptes de la santé et l'ONDAM étant établis en droits constatés, l'outil cible doit raisonner en **date de soins**, et signaler comme provisoires les mois récents [D].

**Régimes** [S]. Tous les régimes remontent de façon suffisamment exhaustive dans le DCIR à partir de 2015. Les régimes de l'Assemblée nationale, du Sénat et la Caisse des Français de l'étranger n'y figurent pas. Les variables de régime sont `RGM_GRG_COD`, `RGM_COD` et `ORG_AFF_BEN`.

### 2.2 Financeurs

| Financeur (prototype) | Source dans le décisionnel | Fiabilité | Hors de portée |
|---|---|---|---|
| Sécurité sociale (`amo`) | DCIR : montants remboursés (`BSE_REM_MNT`, `CPL_REM_MNT`), tous régimes ; PMSI : montant pris en charge par l'assurance maladie des séjours et actes des établissements ex-DG (tables de valorisation, § 2.3) | Élevée pour la ville et les cliniques ; moyenne pour l'hôpital public | Dotations et forfaits hospitaliers et médico-sociaux, FIR, rémunérations forfaitaires hors acte (à vérifier), régimes absents du DCIR |
| État et collectivités (`etat`) | DCIR : AME et soins urgents identifiés par régime ou par prise en charge supplémentaire [S] | Moyenne | Dépenses de l'État et des collectivités qui ne transitent pas par les caisses : budgets de prévention, centres de santé municipaux hors facturation, subventions |
| Organismes complémentaires (`amc`) | Aucune. Le SNDS ne contient pas encore l'échantillon de données des complémentaires prévu par la loi de 2016 [S]. Les tables de valorisation du PMSI comportent un « montant remboursable par l'organisme complémentaire » (`MNT_RAC`, `MT_RAC`), qu'aucune fiche n'exploite [S] | Nulle aujourd'hui | Toute la colonne : elle reste reprise des comptes de la santé |
| Ménages (`menages`) | Reste à charge après assurance maladie obligatoire, sur les soins présentés au remboursement (DCIR, PMSI) ; la base « RAC » de la DREES en donne une méthode publique [S] | Faible pour le reste à charge final | Reste à charge après complémentaire, dépenses non présentées au remboursement, automédication |
| Entreprises (`entreprises`, hors CSBM) | Aucune | — | Médecine du travail : reprise des comptes de la santé |

### 2.3 Offreurs et postes de la CSBM

Colonne « Poste DREES » : codes du jeu `cns_financement` que le prototype associe à chaque offreur (champ `drees` de `consommation.json`, lot 1).

| Offreur (prototype) | Poste DREES | Source dans le décisionnel | Fiabilité (part `amo`) | Hors de portée ou mal couvert |
|---|---|---|---|---|
| Hôpitaux publics : AP-HP, autres CHU/CHR, centres hospitaliers, autres établissements publics, ESPIC | p11000 | PMSI des établissements ex-DG (statut `STA_ETA` « DGF » ou « STC », table `T_MCOaaE`) [S]. MCO : `T_MCOaaVALO` (`MNT_TOT_AM` jusqu'en 2021, `MT_TOT_AM` ensuite). SMR : `T_SSRaaVALO` (`MNT_AM_RSF`). HAD : `T_HADaaVALO`. Psychiatrie : `T_RIPaaSTC` (`TOT_MNT_AM`, sur tarifs journaliers). Actes et consultations externes : `T_MCOaaVALOACE`, `T_MCOaaCSTC`. Liste en sus : `T_MCOaaMED`, `T_MCOaaMEDATU`, `T_MCOaaMEDAPAC`, `T_MCOaaDMIP`. Catégorie d'établissement : FINESS et référentiel `BE_IDE_R` [S] | Moyenne pour l'activité valorisée ; faible pour le total du poste | Dotations : MIGAC, DAF, forfaits annuels, financements à la qualité, dotations populationnelles ; aucune variable du SNDS ne les porte [D]. La valorisation SMR (`MNT_AM_RSF`) ne correspondait qu'à 10 % du tarif de 2017 à juillet 2023 [S]. La psychiatrie ambulatoire n'est pas valorisée [S]. Les fiches se contredisent sur l'inclusion de la liste en sus dans le total valorisé [S] |
| Cliniques privées | p12000 (séjours, dispositifs et médicaments en sus, honoraires, cures thermales) | DCIR : frais de séjour des établissements ex-OQN, prestations en sus (code 3320, table `ER_UCD_F`) [S], honoraires des professionnels libéraux exerçant en établissement privé (lieu d'exécution `ETB_EXE_FIN`, `PRS_PPU_SEC`) [S] ; cures thermales (à vérifier) | Élevée | Dépassements et suppléments non présentés ; part complémentaire. Le rattachement des honoraires en clinique à ce poste, et non aux médecins, suit la DREES (poste p12400) [S] et doit être reproduit dans la chaîne [D] |
| Médecins généralistes | p21110_p21411 | DCIR, `ER_PRS_F` filtré sur la spécialité de l'exécutant (`PSE_SPE_COD`) et hors établissement ; référentiel des professionnels `DA_PRA_R` [S] | Élevée pour les actes | Rémunérations forfaitaires (forfait médecin traitant, rémunération sur objectifs) : présence et nature de prestation dans le DCIR à vérifier. Centres de santé : repérage à vérifier |
| Médecins spécialistes (dont imagerie) | p21120_p21412, p22200 | Idem ; imagerie repérable par spécialité ou par acte CCAM (table `ER_CAM_F`) | Élevée | Idem ; dépassements payés mais non présentés |
| Sages-femmes | p21130_p21413 | DCIR, spécialité de l'exécutant | Élevée | — |
| Infirmiers | p21210_p21431 | DCIR, spécialité de l'exécutant | Élevée | Soins infirmiers en EHPAD et SSIAD, compris dans les forfaits médico-sociaux : hors poste et hors DCIR [S] |
| Masseurs-kinésithérapeutes | p21220_p21432 | DCIR, spécialité de l'exécutant | Élevée | — |
| Autres auxiliaires (orthophonistes, orthoptistes, pédicures-podologues, autres) | p21230 à p21260 | DCIR, spécialité de l'exécutant | Élevée pour les actes remboursables | Actes non remboursés (pédicurie hors prise en charge) |
| Chirurgiens-dentistes | p21300_p21420 | DCIR, spécialité de l'exécutant ; actes CCAM dentaires | Élevée pour la part `amo` | Prothèses et orthodontie : forte part complémentaire et ménages, non mesurée |
| Laboratoires de biologie | p22100 | DCIR, table `ER_BIO_F` | Élevée | Actes hors nomenclature (nature 4381, exclue de DAMIR) [S] |
| Transporteurs sanitaires | p22300 | DCIR, table `ER_TRS_F` (ambulances, VSL, taxis conventionnés) | Élevée | Transports pris en charge dans les budgets hospitaliers |
| Pharmacies d'officine | p31000 | DCIR, table `ER_PHA_F` (médicaments remboursables) ; rétrocession hospitalière, présente dans le DCIR (natures 3317 à 3319, 3330, 3351 à 3357) et rattachée aux soins de ville de l'ONDAM [S] | Élevée pour p31100 | Médicaments non remboursables (p31200) et automédication : absents (nature 4382, exclue de DAMIR) [S]. Remises et clauses de sauvegarde : hors DCIR [H] |
| Opticiens | p32100 | DCIR, table `ER_TIP_F` (LPP) | Élevée pour la part `amo`, qui est faible | Dépense hors panier 100 % Santé et part complémentaire, majoritaires : non mesurées |
| Audioprothésistes | p32200 | DCIR, `ER_TIP_F` | Élevée pour la part `amo` | Idem |
| Distributeurs de dispositifs médicaux | p32300 | DCIR, `ER_TIP_F` | Élevée | Dispositifs non remboursables [H] |

### 2.4 Postes hors CSBM (DCSi et ONDAM)

| Poste (prototype) | Source dans le décisionnel | Fiabilité | Hors de portée |
|---|---|---|---|
| Soins de longue durée (q10000) | Séjours en ESMS repérables (`IR_ESM_R`, sans montant, non exhaustive en 2022) ; facturations partielles de certains ESMS (`DDP_GDE_COD`) [S] | Faible | Forfaits soins des EHPAD et des services de soins à domicile, USLD : aucun montant [S] |
| Prévention institutionnelle (q20000) | DCIR, table comptable `ER_CPT_F` : compte 6563 « prévention » et gestion « PM » (vaccinations, FNPEIS) [S] ; actes de prévention remboursés (dépistages, vaccins) dans `ER_PRS_F` | Faible | Prévention financée par l'État (Santé publique France, programmes), les collectivités et les employeurs |
| Gouvernance (q30000) | Aucune | — | Coûts de gestion des régimes et des complémentaires, administration sanitaire : comptes des organismes, comptes de la santé |
| Indemnités journalières (ONDAM) | DCIR, `ER_PRS_F` (natures de prestation croisées avec le risque `RGO_ASU_NAT`) [S] | Moyenne | Maintien de salaire des fonctionnaires, compléments employeur et de prévoyance ; la documentation conseille de s'en tenir au régime général [S] |
| Médico-social (ONDAM) | Idem soins de longue durée | Faible | Contribution de l'assurance maladie à la branche autonomie : comptabilité [H] |
| FIR et soutien à l'investissement (ONDAM) | Aucune variable du SNDS [S] | — | Données comptables des agences régionales de santé |
| Autres prises en charge (ONDAM) | Aucune | — | Rapports de la Commission des comptes |

### 2.5 Ce que ces sources ne portent pas, ou mal

| Montant | Pourquoi | Source de substitution |
|---|---|---|
| Part des organismes complémentaires | Échantillon des complémentaires prévu par la loi, non encore intégré au SNDS [S] | DREES (comptes de la santé, rapport sur les complémentaires santé) |
| Reste à charge réel des ménages | Calculable seulement après assurance maladie obligatoire [S] | DREES (comptes de la santé, microsimulation) |
| Dépenses non présentées au remboursement | Le SNDS ne contient que les soins présentés au remboursement [S] | DREES, à partir de données de ventes et d'enquêtes [H] |
| Dotations hospitalières (MIGAC, DAF, forfaits) | Financements hors séjour ; la table comptable `ER_CPT_F` exclut les séjours en hôpital public [S] | ATIH, arrêtés de financement, comptes des établissements, rapports de la Commission des comptes |
| Financement médico-social | Forfaits et dotations versés aux établissements, sans facture individuelle [S] | CNSA, comptes de la branche autonomie |
| FIR | Enveloppe gérée par les agences régionales de santé, sans flux de prestation [S] | Rapports sur le FIR, comptes des ARS [H] |
| Prévention institutionnelle | Très partiellement dans `ER_CPT_F` [S] | Comptes de la santé |
| Coûts de gestion | Absents [S] | Comptes des organismes, comptes de la santé |

La DREES publie un projet de « micro-fondation des comptes de la santé » (édition 2026), qui « ne peut tourner que [sur] le portail Cnam » [S]. Sa lecture est un préalable : il établit probablement une partie des règles de passage décrites ici [H].

---

## 3. Ce que le décisionnel ne couvrira pas

### 3.1 Le bloc « emploi des ressources »

Ce que les offreurs font de leurs recettes relève de leurs comptes, pas des données de remboursement. Les sources sont celles du lot 2 et restent hors du décisionnel :

| Offreurs | Sources |
|---|---|
| Établissements publics et privés | Comptes financiers et retraitements comptables (ATIH), panorama des établissements de santé (DREES) |
| Professions libérales | Statistiques d'entreprises (INSEE, Ésane), revenus déclarés aux caisses de retraite des libéraux, cotisations (URSSAF) |
| Officines, laboratoires, distributeurs | INSEE (Ésane, comptes nationaux) |
| Importations de biens médicaux | Douanes, comptes nationaux |

Le décisionnel apporte au mieux une **clé de ventilation** plus fine des recettes (par exemple, la part des honoraires d'un spécialiste en secteur 2 qui relève des dépassements), pas la répartition des charges [D].

### 3.2 Articulation des deux blocs

Les deux blocs restent des fichiers distincts, liés par l'identifiant de l'offreur, comme aujourd'hui. Le bloc « consommation » peut devenir mensuel et territorial ; le bloc « emploi » reste annuel et national, avec un à trois ans de recul. L'outil cible applique donc les profils d'emploi d'une année de référence, affichée, aux recettes de l'année consultée, comme le fait déjà le prototype, et masque la partie aval pour une vue territoriale ou infra-annuelle, faute de profils d'emploi à cette maille [D].

### 3.3 Écart de champ entre « remboursé par l'Assurance Maladie », comptes de la santé et ONDAM

Trois vues coexistent et ne doivent pas être confondues :

| Vue | Champ | Base temporelle | Producteur |
|---|---|---|---|
| Remboursé par l'Assurance Maladie (décisionnel) | Prestations présentées au remboursement et liquidées, tous régimes présents dans le DCIR, et activité hospitalière valorisée | Date de soins ou date de traitement, au choix | Assurance Maladie |
| CSBM et DCSi (comptes de la santé) | Toute la consommation de soins et de biens médicaux, quel que soit le financeur, remboursable ou non ; la DCSi y ajoute soins de longue durée, prévention et gouvernance [S] | Annuelle, en comptabilité nationale | DREES |
| ONDAM réalisé | Dépenses des régimes obligatoires de base dans un champ voté : soins de ville (dont indemnités journalières), établissements de santé, médico-social, FIR, autres prises en charge [S] | Annuelle, en droits constatés | Commission des comptes de la sécurité sociale |

L'outil cible ne doit pas présenter la vue « remboursé » comme une CSBM ou un ONDAM. Le passage d'une vue à l'autre se fait par un **tableau de passage** explicite, ligne à ligne (par exemple : remboursé tous régimes, plus dotations, plus FIR, moins éléments hors champ, égale ONDAM réalisé), dont chaque ligne est un enregistrement sourcé et dont le résidu est affiché [D]. La DREES publie une annexe de comparaison des agrégats (édition 2026, annexe 1), qui n'a pas pu être lue pour cette note : c'est la référence à reprendre (à vérifier).

---

## 4. Ce que le décisionnel permettrait en plus

| Axe | Intérêt pour un décideur | Source | Difficulté |
|---|---|---|---|
| Territoire (région, département, voire zone d'emploi) | Disparités de dépense et de structure de financement ; dialogue avec les ARS | Résidence du bénéficiaire (`BEN_RES_DPT`, `BEN_RES_COM`, `IR_BEN_R`) ou lieu de l'offreur [S] | Moyenne : choisir entre lieu de résidence et lieu de soins ; secret statistique aux mailles fines ; dotations sans territorialisation simple |
| Régime | Contribution de chaque régime ; cohérence avec les comptes des régimes | `RGM_GRG_COD`, `ORG_AFF_BEN` [S] | Faible après 2015 ; reprise progressive des sections locales mutualistes par le régime général à gérer [S] |
| Âge et sexe | Concentration de la dépense, effet du vieillissement | `BEN_NAI_ANN`, `BEN_SEX_COD`, âge au soin `BEN_AMA_COD` [S] | Faible |
| Pathologie | Dépense par grande pathologie, cohérente avec la publication annuelle de l'Assurance Maladie | Cartographie des pathologies et des dépenses : tables `CRTO_CT_IND_G12_AAAA`, `CRTO_CT_DEP_G12_AAAA` ; version G13 (2015-2024) documentée en juillet 2026 ; tous régimes depuis G8 [S] | Moyenne : annuelle, avec un an et demi de recul ; dépenses réaffectées par pathologie non disponibles au niveau individuel [S] ; base de remboursement vide pour certains champs (SMR depuis 2024) [S] |
| Spécialité et secteur conventionnel | Poids des dépassements, effet des dispositifs de maîtrise (OPTAM) | `PSE_SPE_COD`, `PSE_CNV_COD` (DCIR), `PFS_PRA_SPE`, `CNV_CNV_COD` (`DA_PRA_R`), `PRS_CRD_OPT` [S] | Faible pour les libéraux ; le RPPS n'est pas encore disponible dans le SNDS [S] |
| Catégorie d'établissement | Remplacer l'estimation actuelle (AP-HP, CHU, CH, ESPIC) par une ventilation mesurée | FINESS, `BE_IDE_R`, `ETE_CAT_COD` [S] | Faible pour l'activité valorisée ; les dotations restent à ventiler par une autre source |
| Fraîcheur mensuelle | Suivi infra-annuel, lecture avancée de l'ONDAM | DCIR par mois de traitement [S] ; statistique mensuelle de l'Assurance Maladie (régime général, MSA, indépendants, hors prestations hospitalières) [S] | Moyenne : données provisoires pendant six mois ; correction des jours ouvrés et des effets de calendrier |

Toutes ces ventilations ne valent que pour la part `amo` et, partiellement, pour le reste à charge après assurance maladie obligatoire. Les nœuds financés par les complémentaires ou par dotation restent nationaux et annuels.

Les données ouvertes de l'Assurance Maladie offrent déjà une partie de ces axes, en agrégé : Open DAMIR (mensuel, départemental, soins de ville tous régimes), Open Medic, Open Bio, Open LPP, Open CCAM (annuels, régionaux), Data Pathologies [S]. Une étape intermédiaire, sans accès au SNDS, peut s'appuyer sur elles (§ 8).

---

## 5. Contrat de données

Le contrat de données est l'ensemble des règles qu'une chaîne d'alimentation doit respecter pour que l'application puisse lire ses fichiers sans modification. Il est conçu pour que **le prototype et l'outil cible lisent le même format**.

### 5.1 Format

- Mêmes fichiers, mêmes champs : `consommation.json` et `agregats.json` au schéma du lot 1 (`docs/architecture.md`, § 3) ; `emploi.json` inchangé.
- Même enregistrement : `valeur` ou `valeurs`, `unite`, `annee`, `statut`, `source`, `reference`, `date_controle`, `methode` si le statut est `calcule` ou `estime`, `fourchette` facultative.
- Mêmes statuts : un montant produit par la chaîne à partir du décisionnel est `calcule`, avec sa méthode (requête, filtres, version de la chaîne) ; il n'est jamais `officiel`, qui reste réservé aux chiffres repris tels quels d'une publication [D].
- Le registre des sources accueille une entrée par **extraction** : système source, version de la chaîne, millésime, date d'arrêté des données.
- Extension du schéma pour les axes (§ 4) : une dimension supplémentaire dans les séries, par exemple `par_annee` → `par_annee_et_territoire`. ⚑ Spécialiste : la forme exacte (fichiers JSON par axe, ou format tabulaire en colonnes) dépend des volumes ; le JSON actuel convient aux vues nationales, pas aux croisements fins.

### 5.2 Contrôles automatiques repris

Les tests du prototype deviennent des contrôles bloquants de la chaîne, exécutés avant toute publication :

| Contrôle | Règle |
|---|---|
| Conservation | Entrées égales aux sorties pour chaque nœud ; profils d'emploi à 100 % |
| Totaux | Chaque colonne égale l'agrégat de référence du périmètre ; pour la vue « remboursé », égalité avec un total de contrôle indépendant (comptabilité des régimes) à une tolérance documentée |
| Calage | Pour les vues CSBM, DCSi et ONDAM : le total des ventilations issues du décisionnel est rapproché de l'agrégat publié ; l'écart est porté par un nœud « Écart de champ », jamais réparti |
| Traçabilité | Tout enregistrement renvoie à une source du registre et à une version de la chaîne ; aucune valeur sans statut |
| Secret statistique | Aucune cellule sous le seuil retenu (§ 7) ; contrôle aussi des cellules déductibles par différence |
| Forme | Schéma, références croisées, unités |

### 5.3 Millésimes et révisions

- Chaque extraction est datée et **conservée** : on ne réécrit pas un fichier publié, on publie une nouvelle version.
- Les mois récents portent la mention « provisoire » tant que le recul de liquidation n'est pas atteint (six mois au moins [S]), comme le fait le prototype pour l'année provisoire des comptes de la santé.
- Une révision (nouvelle édition DREES, nouveau constat de la Commission des comptes, correction de la chaîne) produit un **journal des révisions** : enregistrement, ancienne valeur, nouvelle valeur, motif.
- L'application affiche le millésime de chaque chiffre et permet de comparer deux versions.

---

## 6. Architecture cible

### 6.1 Trois couches

1. **Extraction et agrégation, dans l'environnement sécurisé du décisionnel.** Des programmes versionnés lisent le DCIR, le PMSI et les référentiels, appliquent les filtres et les règles de passage (§ 2), et produisent des agrégats. Aucune donnée individuelle ne sort de cette couche.
2. **Couche d'agrégats.** Les agrégats, contrôlés (§ 5.2) et soumis au secret statistique, sont écrits au format du contrat de données, avec les données publiques (comptes de la santé, ONDAM, profils d'emploi). C'est le seul point de passage vers l'application.
3. **Application de consultation.** Le site actuel, enrichi des axes : il lit les fichiers de la couche d'agrégats et ne calcule que des mises en forme.

```mermaid
flowchart LR
  subgraph S["Environnement sécurisé du décisionnel"]
    DCIR["DCIR et référentiels"] --> X["Programmes d'extraction<br/>et d'agrégation (versionnés)"]
    PMSI["PMSI par champ"] --> X
    CARTO["Cartographie des pathologies"] --> X
    X --> C1["Contrôles : conservation,<br/>totaux, secret statistique"]
  end
  C1 -->|"agrégats seulement"| A["Couche d'agrégats<br/>(contrat de données)"]
  P["Données publiques : DREES,<br/>Commission des comptes, ATIH, INSEE"] --> A
  A --> I["Application interne"]
  A -->|"sous-ensemble diffusable"| W["Site public"]
```

Le principe clé est la **séparation** : l'application ne voit jamais le décisionnel, seulement des fichiers d'agrégats contrôlés. Elle peut donc rester un site statique, simple à héberger et à auditer.

### 6.2 Options d'hébergement et de diffusion

| Option | Description | Avantages | Inconvénients | À faire valider |
|---|---|---|---|---|
| A. Interne seulement | Agrégats et application hébergés sur le réseau de l'Assurance Maladie ; accès des agents habilités | Mailles fines possibles (secret statistique appliqué aux sorties de l'environnement sécurisé, mais diffusion restreinte) ; aucun enjeu de publication | Pas de bénéfice public ; double effort si le site public est maintenu à part | Règles internes de diffusion des agrégats ; hébergement (⚑ Spécialiste) |
| B. Interne et public sur agrégats | Une même chaîne produit deux jeux : interne détaillé, public limité aux mailles diffusables (national, régional, par grande catégorie) ; même application | Une seule chaîne, un seul code ; transparence ; cohérence avec la politique de données ouvertes de l'Assurance Maladie | Gouvernance de publication à organiser (validation, calendrier, communication) ; contrôle renforcé des cellules déductibles | Statut juridique de la diffusion publique d'agrégats issus du SNDS (juriste, DPO) ; seuils ; responsable de publication |
| C. Public adossé aux données ouvertes | Pas d'accès au SNDS : la chaîne lit les données ouvertes existantes (Open DAMIR, Open Medic, Data Pathologies…) | Faisable sans habilitation ; prolonge le prototype | Axes et fraîcheur limités à ceux des données ouvertes ; pas de PMSI détaillé ; recul d'un à deux ans [S] | Licences de réutilisation (à vérifier) |

Recommandation de l'auteur de la note : viser l'option B, en passant par C comme étape (§ 8). L'option B garde une seule chaîne et un seul format, et fait de la diffusion publique un sous-ensemble contrôlé de la vue interne.

⚑ Spécialiste : le choix de l'hébergement (infrastructure interne, offre d'hébergement de l'État, hébergeur certifié de données de santé si l'application interne héberge des agrégats sensibles) relève des équipes d'architecture et de sécurité.

---

## 7. Conformité et sécurité

**Aucune donnée individuelle hors de l'environnement sécurisé.** Le référentiel de sécurité du SNDS (arrêté du 6 mai 2024) dispose que « seules des données anonymes peuvent faire l'objet d'une sortie » [S]. La couche d'agrégats (§ 6.1) ne contient donc que des données anonymes au sens de ce référentiel ; la qualification d'anonymat d'un jeu d'agrégats donné relève du délégué à la protection des données (⚑ DPO).

**Secret statistique.** La documentation publique ne fixe pas de seuil réglementaire unique. Le référentiel de sécurité indique qu'il « n'a pas vocation à définir les méthodes d'anonymisation » ; la pratique courante est le masquage des effectifs inférieurs à 11, et certaines études retiennent des seuils plus élevés [S]. Pour des montants, le risque vient aussi des cellules où un seul offreur ou un très petit nombre d'offreurs concentre la dépense (un établissement dans un département, par exemple) : une règle de dominance est à définir [D]. ⚑ DPO et statisticien : seuil d'effectif, règle de dominance, traitement des cellules déductibles par différence.

**Cadre d'accès au SNDS** [S]. Deux voies : l'accès permanent, ouvert aux organismes listés par décret (le décret du 29 juin 2021 a élargi la liste et fixe des profondeurs d'historique par organisme), et l'accès sur projet, après avis du CESREES et autorisation de la CNIL, ou par conformité à une méthodologie de référence. La Cnam et le Health Data Hub sont responsables conjoints du traitement. La base juridique de la chaîne (mission de l'organisme au titre d'un accès permanent, ou projet autorisé) est à établir par un juriste (⚑ Juriste). Un outil de pilotage interne de l'Assurance Maladie relève a priori de la première voie [H].

**Traçabilité** [S]. Le référentiel de sécurité impose l'imputabilité des accès, la conservation des traces six mois, une revue annuelle des habilitations et un audit au moins tous les trois ans. La chaîne y ajoute sa propre traçabilité : versions des programmes, date d'arrêté des données, journal des révisions (§ 5.3).

**Interdiction de finalités.** Les textes du SNDS excluent certaines finalités (promotion de produits de santé, sélection des risques par les assureurs). La diffusion publique d'agrégats doit en tenir compte (⚑ Juriste) ; ces dispositions n'ont pas pu être relues dans le texte de loi pour cette note (à vérifier).

---

## 8. Trajectoire

| Étape | Contenu | Conservé | Remplacé ou ajouté | Prérequis |
|---|---|---|---|---|
| 0. Prototype (actuel) | Agrégats publiés, national, annuel | — | — | — |
| 1. Données ouvertes | Ventilations de la part `amo` par territoire, âge et sexe, profession, à partir d'Open DAMIR et des autres jeux ouverts, calées sur les comptes de la santé ; nœud « Écart de champ » | Application, contrat de données, contrôles | Chaîne d'import des données ouvertes ; extension du schéma aux axes | Aucun accès au SNDS |
| 2. Pilote décisionnel | Une vue « remboursé par l'Assurance Maladie » nationale, annuelle puis mensuelle, produite dans l'environnement sécurisé ; ventilation mesurée des catégories d'établissements publics ; tableau de passage vers l'ONDAM | Application, contrat, bloc « emploi » | Estimations du prototype remplacées par des montants calculés | Habilitation et base juridique ; reprise des règles de la DREES (micro-fondation) ; équipe de production |
| 3. Outil interne | Axes complets (territoire, régime, pathologie, secteur), fraîcheur mensuelle, millésimes et révisions | Idem | Hébergement interne, gestion des accès | Hébergement validé ; règles de secret ; gouvernance des révisions |
| 4. Diffusion publique sur agrégats | Sous-ensemble diffusable de l'outil interne | Idem | Calendrier et validation de publication | Avis juridique et du DPO ; responsable de publication |

**Ce qui est conservé du prototype** : le format de données et ses statuts, les contrôles automatiques, le principe des écarts visibles, le bloc « emploi des ressources », l'application de consultation. **Ce qui est remplacé** : les estimations sans source (répartition des hôpitaux publics), la répartition des sous-objectifs de l'ONDAM entre postes, aujourd'hui déduite du financement de la CSBM (lot 1), la mise à jour manuelle par une chaîne versionnée.

**Risques.**

- Confusion des champs : présenter une vue « remboursé » comme la CSBM ou l'ONDAM. Parade : tableau de passage et nœud d'écart obligatoires (§ 3.3).
- Divergence avec les chiffres publiés par l'Assurance Maladie (rapport « Charges et produits », statistique mensuelle). Parade : réutiliser les règles et référentiels de ces productions plutôt que d'en créer d'autres [H].
- Dépendance à une équipe de production : la chaîne doit être documentée et reprise par une équipe pérenne.
- Fausse précision des axes fins : ventiler la part `amo` sans ventiler les dotations ni la part complémentaire peut fausser les comparaisons territoriales. Parade : afficher la part non ventilée.
- Risque de réidentification sur les mailles fines (§ 7).

**Ordre de grandeur de l'effort**, en termes qualitatifs. L'étape 1 est un prolongement du prototype, à la portée d'une petite équipe. L'étape 2 est l'effort principal : il tient moins à la technique qu'à l'établissement des règles de passage et à leur rapprochement avec les productions existantes. Les étapes 3 et 4 relèvent surtout de l'intégration au système d'information et de la gouvernance. Aucun chiffrage n'est proposé.

---

## 9. Limites de cette note et points à valider

**Limites.**

- La note repose uniquement sur des sources publiques. Elle ne connaît ni les productions internes de l'Assurance Maladie (datamarts, tableaux de bord), ni leurs règles de gestion, qui peuvent déjà couvrir une partie de la chaîne.
- Plusieurs sources n'ont pas pu être consultées depuis l'environnement de rédaction : textes de Légifrance (articles L. 1461-1 et suivants du code de la santé publique), site de la CNIL, site snds.gouv.fr, data.ameli.fr, annexe 1 des comptes de la santé 2026. Les règles correspondantes sont tirées de leur reprise dans la documentation du SNDS et signalées.
- Les correspondances du § 2 sont des règles de principe ; elles n'ont pas été éprouvées sur les données.
- La documentation du SNDS est collaborative : elle peut contenir des erreurs ou des contradictions (deux sont signalées au § 2.3 : inclusion de la liste en sus dans le total valorisé MCO, table qui porte `ETE_IND_TAA`).

**Points à valider.**

| Point | Par qui |
|---|---|
| Classement des dispositifs entre Sécurité sociale (f110) et État (f120) dans la reconstitution | Statisticien, avec la DREES |
| Repérage des rémunérations forfaitaires des professionnels et des centres de santé dans le DCIR | Expert du DCIR |
| Filtre exact d'exclusion des établissements ex-DG du DCIR | Expert du DCIR et du PMSI |
| Inclusion de la liste en sus dans `MNT_TOT_AM` / `MT_TOT_AM` | Expert du PMSI |
| Contenu de la micro-fondation des comptes de la santé de la DREES | DREES |
| Tableau de passage « remboursé → ONDAM » | Équipes de l'ONDAM, Commission des comptes |
| Base juridique de la chaîne et de la diffusion publique | Juriste |
| Seuils de secret statistique et règle de dominance | DPO, statisticien |
| Forme du schéma pour les axes fins et hébergement | Architecte (⚑ Spécialiste) |
| Choix de l'option de diffusion (§ 6.2) | Décideur |

---

## 10. Sources

Consultées le 6 décembre 2026.

**Documentation collaborative du SNDS (Health Data Hub).** Site : https://documentation-snds.health-data-hub.fr/. Lue dans le dépôt public de sa source, https://gitlab.com/healthdatahub/documentation-snds, état du 4 décembre 2026 (révision `3f5ba6a`). Pages utilisées, sous `snds/` :

| Page | Objet |
|---|---|
| `introduction/01-snds.md`, `introduction/03-acces-snds.md` | Composantes, conservation, voies d'accès |
| `CNAM/contexte_reglementaire/2-Décret_SNDS-29062021.md` | Décret n° 2021-848 du 29 juin 2021 |
| `CNAM/contexte_reglementaire/3-Référentiel_Sécurité_SNDS_06052024.md` | Référentiel de sécurité, arrêté du 6 mai 2024 |
| `formation_snds/comprendre_snds/initiation/schema_relationnel_snds.md` | Délais de remontée (27 mois, 99 % à 6 mois) |
| `fiches/tables_affinees.md`, `fiches/prestation.md` | Tables du DCIR |
| `fiches/montant_soins_de_ville.md` | Montants, reste à charge après complémentaire, échantillon des complémentaires |
| `fiches/2023-12-11_Synthese_Filtres_SNDS_V1.md` | Filtres usuels |
| `fiches/historique_donnees.md`, `fiches/sections_locales_mutualistes.md` | Régimes et historique |
| `fiches/statistiques_mensuelles.md` | Statistique mensuelle |
| `fiches/depenses_hopital_public.md`, `fiches/Valorisation_MCO.md`, `fiches/actes_consult_externes.md`, `fiches/medicaments_de_la_liste_en_sus.md`, `fiches/rac_hopital_public.md` | Dépenses hospitalières publiques, valorisation, ACE, liste en sus |
| `fiches/fiche_etab_prives.md`, `fiches/residents_ehpad.md` | Établissements privés, médico-social |
| `fiches/Donnees_comptables.md` | Table comptable `ER_CPT_F` |
| `fiches/aide_medicale_etat.md` | AME |
| `fiches/base_rac.md` | Base « reste à charge » de la DREES |
| `fiches/indemnites_journalieres.md` | Indemnités journalières |
| `fiches/professionnel_sante.md`, `fiches/ref_etab.md` | Référentiels des professionnels et des établissements |
| `fiches/cartographie_pathologies.md`, `CNAM/tables_de_la_cartographie/` | Cartographie des pathologies et des dépenses |
| `aller_plus_loin/open_data/README.md` | Données ouvertes, secret statistique |
| `aller_plus_loin/programmes.md` | Programmes publics, dont la micro-fondation des comptes de la santé (DREES) |
| `tables/.schemas/` (DCIR, PMSI MCO, SMR, HAD, RIM-P, référentiels, cartographie) | Noms de tables et de variables |

**DREES.** « Les dépenses de santé en 2025 — Résultats des comptes de la santé — Édition 2026 », Panoramas de la DREES, paru le 1er octobre 2026 : https://drees.solidarites-sante.gouv.fr/publications-communique-de-presse-infographie-documents-de-reference/261001-les-d%C3%A9penses-de-sant%C3%A9-en-2025-edition-2026-panorama-de-la-drees. Jeu de données « cns_financement », édition 2026 : https://data.drees.solidarites-sante.gouv.fr/explore/dataset/cns_financement/information/ (via l'extrait du lot 1, `sources/drees/`).

**Commission des comptes de la sécurité sociale.** Rapports cités dans `data/sources.json` (lot 1) pour l'ONDAM réalisé et ses sous-objectifs.

**Non consultées** (accès refusé depuis l'environnement de rédaction) ; à relire avant diffusion de la note :

- articles L. 1461-1 à L. 1461-7 et R. 1461-1 et suivants du code de la santé publique, https://www.legifrance.gouv.fr/ ;
- CNIL, pages sur le SNDS, https://www.cnil.fr/ ;
- https://www.snds.gouv.fr/ ;
- Data Pathologies et autres jeux de données de l'Assurance Maladie, https://data.ameli.fr/ ;
- DREES, comptes de la santé 2026, annexe 1 « Comparaison des différents agrégats macroéconomiques de dépenses de santé » et annexe 2 « Sources et méthodes ».
