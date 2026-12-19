# Périmètre « Professions » : étude de faisabilité

Étude du 19 décembre 2026, sur `main` 0.74.2. Rapport seulement : aucune modification du site. Données publiques agrégées uniquement (aucun accès au SNDS) ; chaque fait renvoie à son document. Les extraits conservés sont décrits dans `sources/drees-professions/`, `sources/carmf/`, `sources/insee/` (section « non-salariés ») et `sources/ign-admin-express/`.

Conventions : **[source]** = lu dans le document cité ; **[calculé]** = opération faite pour l'étude à partir de valeurs lues ; **[hypothèse]** = supposition à vérifier. Montants en milliards d'euros (Md€) sauf mention.

## Synthèse

- **Le site a déjà la moitié du chemin.** Le bloc « emploi des ressources » (`data/emploi.json`) répartit chaque offreur entre 33 destinations, dont 7 de salaires et 11 de revenus libéraux par métier. En 2024 : 63,9 Md€ de salaires et 31,3 Md€ de revenus libéraux dans la CSBM [calculé avec le modèle du site]. Un périmètre « Professions » peut regrouper ces destinations par profession, sans nouvelle source pour le premier niveau.
- **Deux trous à combler.** (1) 22,9 Md€ de salaires du privé (cliniques, officines, biologie, transports, cabinets) sont en un seul bloc non ventilé par profession, soit 36 % des salaires. (2) Les revenus libéraux des infirmiers et des kinésithérapeutes sont nettement plus bas dans le site (CSBM) que la masse reconstituée par la DREES (revenu moyen × effectifs) : 2,8 contre 5,2 Md€ pour les infirmiers en 2021 [calculé], écart lié au champ CSBM (question 3).
- **La carte est faisable sans service externe.** La DREES publie, sous licence ouverte, les effectifs et les densités par département, région et mode d'exercice (libéral, mixte, salarié) de 2012 à 2026. Un fond de carte IGN simplifié tient en 49 Ko pour les départements (19 Ko compressé).
- **Recommandation : option C** (Sankey raccordé aux financeurs par regroupement des destinations existantes, plus une fiche et une carte nourries par les sources démographiques et de revenus), dans le champ CSBM, avec une mention de ce qui sort de la CSBM.

## 1. Revenus libéraux par profession, 2021-2025

### Sources trouvées

| Source | Contenu | Années | Granularité | Licence | Accès |
|---|---|---|---|---|---|
| Assurance Maladie, `data.ameli.fr`, jeu `honoraires` | honoraires sans dépassement et dépassements, totaux et moyens, par profession | 2010-2025 | France, région, département ; 38 professions et spécialités | ODbL 1.0 | lu le 8 décembre 2026 (`sources/data-ameli/catalogue.tsv`) ; extrait France 2021-2025 déjà conservé |
| Assurance Maladie, `data.ameli.fr`, jeu `honoraires-detailles` | honoraires par catégorie (actes, forfaits, rémunérations), trois niveaux | 2010-2025 | France, région, département | ODbL 1.0 | idem |
| DREES, jeu « Les revenus des professionnels de santé libéraux » | revenu d'activité et revenu libéral **moyens** (pas de masse), par profession, spécialité et secteur | **2017 et 2021 seulement** (calcul tous les trois ou quatre ans) | France ; médecins par spécialité, chirurgiens-dentistes, sages-femmes, infirmiers, kinésithérapeutes | Licence Ouverte 2.0 | Études et résultats n° 1322 (décembre 2024) et n° 1383 (septembre 2026) ; extrait `sources/drees-professions/revenus-liberaux-2017-2021.csv` |
| CARMF, « Revenu net d'activité indépendante » (RNAI) | effectif et RNAI moyen par spécialité | 2022, 2023, 2024 | France ; une quarantaine de spécialités | non déclarée | page des chiffres clés 2026 et fichier `RNS.csv` ; communiqué du 29 janvier 2026 ; extrait des agrégats dans `sources/carmf/` |
| Insee, « Revenus d'activité des non-salariés par activité » | effectifs et revenu mensuel moyen des non-salariés | 2019 et 2024 | deux groupes seulement : médecins et dentistes ; paramédicaux et sages-femmes | réutilisation libre avec mention | Chiffres-clés du 9 décembre 2026 ; Insee Première n° 2114 (juin 2026) ; extrait `sources/insee/non-salaries-2024-sante-extrait.csv` |
| CARPIMKO, CARCDSF | revenus des auxiliaires médicaux, des chirurgiens-dentistes et des sages-femmes | — | — | — | **aucune statistique primaire publique trouvée** ; les chiffres CARCDSF 2023 (122 279 € de revenu moyen des chirurgiens-dentistes) ne sont cités que par des sites bancaires, non vérifiés |
| Urssaf, données ouvertes | revenus et cotisations des praticiens et auxiliaires médicaux | — | — | — | **hôte `open.urssaf.fr` refusé par le réseau de la session** |

Valeurs repères lues :

- DREES 2021, revenu libéral moyen [source : feuille « Revenu », lignes 2021] : omnipraticiens 93 500 € ; spécialistes hors omnipraticiens 138 900 € (Études et résultats n° 1322, tableau 1 : 47 431 spécialistes) ; chirurgiens-dentistes 108 900 € ; infirmiers 53 100 € ; kinésithérapeutes 47 500 € ; sages-femmes 36 900 €.
- CARMF, RNAI moyen et effectif [source : `RNS.csv`] : ensemble des médecins 118 910 € (109 976) en 2022, 121 386 € (110 649) en 2023, 127 859 € (111 386) en 2024 ; médecine générale 97 099 € (57 227) et spécialistes 160 361 € (54 159) en 2024.
- Insee 2024 [source : Figure 1] : médecins et dentistes, 166 milliers de non-salariés, 10 180 € par mois hors micro-entrepreneurs ; paramédicaux et sages-femmes, 294 milliers, 3 890 € par mois.
- Assurance Maladie 2021 [source : extrait `honoraires`] : honoraires sans dépassement des infirmiers 9,74 Md€ ; des masseurs-kinésithérapeutes 5,86 Md€ (et 0,12 Md€ de dépassements) ; des médecins généralistes 9,68 Md€.

### Ce que le site a déjà

Les destinations `rev_*` de `data/emploi.json` (« Rev. médecins généralistes », « Rev. médecins spécialistes », « Rev. IDE libéraux », « Rev. masseurs-kinés », « Rev. autres PS libéraux », « Rev. chirurgiens-dentistes », « Rev. biologistes », « Rev. transporteurs », « Rev. pharmaciens titulaires », « Rev. opticiens indép. », « Rev. distributeurs DM et audioprothésistes ») sont calculées par profil d'offreur : le revenu du praticien avant cotisations personnelles est une part du chiffre d'affaires lue dans Ésane 2023 (par exemple 64,0 % pour les médecins généralistes, sous-classe 8621Z ; 69,1 % pour les infirmiers et sages-femmes, 8690D), appliquée au montant CSBM de l'offreur.

Montants du site (modèle de `main`, CSBM, Md€) [calculé] :

| Destination | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---:|---:|---:|---:|---:|
| Rev. médecins généralistes | 4,47 | 4,62 | 4,60 | 4,78 | 5,08 |
| Rev. médecins spécialistes | 8,60 | 8,95 | 9,49 | 9,97 | 10,37 |
| Rev. IDE libéraux | 2,81 | 2,84 | 2,80 | 2,77 | 2,72 |
| Rev. masseurs-kinés | 2,23 | 2,33 | 2,51 | 2,72 | 2,85 |
| Rev. chirurgiens-dentistes | 4,17 | 4,25 | 4,39 | 4,52 | 4,62 |
| Rev. autres PS libéraux | 1,63 | 1,74 | 1,88 | 2,07 | 2,18 |
| Total des revenus libéraux | 27,93 | 28,89 | 29,98 | 31,31 | 32,38 |

### Rapprochements

Masse reconstituée = revenu libéral moyen × effectif [calculé] :

| Profession | Année | Masse reconstituée | Site | Lecture |
|---|---|---:|---:|---|
| Médecins généralistes | 2021 | 4,83 (DREES : 93 500 € × 51 702) | 4,47 | concordant |
| Médecins spécialistes | 2021 | 6,59 (DREES : 138 900 € × 47 431) | 8,60 | le site est plus haut ; le champ DREES exclut les plus de 70 ans, les non-conventionnés et les nouveaux installés, et le site compte les honoraires perçus en clinique |
| Ensemble des médecins | 2024 | 14,24 (CARMF : 127 859 € × 111 386) | 14,75 | concordant |
| Chirurgiens-dentistes | 2021 | 4,05 (DREES : 108 900 € × 37 235 libéraux et mixtes au 1er janvier 2022, RPPS) | 4,17 | concordant |
| Infirmiers | 2021 | 5,24 (DREES : 53 100 € × 98 631 infirmières libérales, SNDS agrégé) | 2,81 | **écart de 2,4 Md€** |
| Kinésithérapeutes | 2021 | 3,82 (DREES : 47 500 € × 80 417 libéraux et mixtes au 1er janvier 2022) | 2,23 | **écart de 1,6 Md€** |

L'écart des infirmiers vient d'abord du champ : l'offreur « Infirmiers libéraux » vaut 5,81 Md€ en CSBM en 2021, contre 9,74 Md€ d'honoraires remboursables publiés par l'Assurance Maladie [source et calculé]. [Hypothèse] Une part des soins infirmiers aux personnes dépendantes (actes infirmiers de soins) est comptée par la DREES en soins de longue durée, donc dans la DCSi et non dans la CSBM. Pour les kinésithérapeutes, l'écart tient au champ et au taux de revenu (Ésane : groupe 869) ; il est à documenter. Ces écarts relèvent de la page « Écarts et incohérences » si le périmètre est construit.

### Ce qui manque

- Revenus 2022-2025 des professions autres que les médecins : la DREES n'a que 2017 et 2021 ; CARPIMKO et CARCDSF ne publient pas de série vérifiable. Il faut une projection (revenu 2021 × évolution des honoraires de l'Assurance Maladie), au statut « estimé ».
- Orthophonistes, orthoptistes, pédicures-podologues, pharmaciens titulaires, biologistes, transporteurs : pas de revenu DREES. Le site les traite par Ésane, ce qui suffit pour un premier niveau.
- Dépassements : publiés par l'Assurance Maladie, ils sont compris dans le chiffre d'affaires, donc dans le revenu ; ils ne sont pas isolables dans le revenu net.

### Raccord proposé

Le niveau « profession » reprend les destinations `rev_*` existantes. Le zoom « libéral » d'une profession peut montrer :

- l'honoraire total par grande catégorie (`honoraires-detailles`, Assurance Maladie) ;
- le revenu moyen (DREES 2021, CARMF 2022-2024 pour les médecins) dans la fiche, non dans le Sankey.

## 2. Salaires par profession

### Sources trouvées

| Source | Contenu | Années | Granularité | Licence |
|---|---|---|---|---|
| DREES, *Les établissements de santé*, édition 2026, fiche 08 (déjà au registre, `drees_es2026_effectifs`) | salaire mensuel net moyen en EQTP par catégorie et par secteur (public, privé non lucratif, privé lucratif, ensemble) | 2023 | ensemble des établissements de santé | publication DREES |
| DREES, même édition, fiche 07 | effectifs salariés au 31 décembre | 2023 | secteur public | idem |
| DREES, jeu « Effectifs salariés hospitaliers — séries longues » | effectifs par groupe de professions (médecins et assimilés, internes, sages-femmes, infirmiers, aides-soignants, filière administrative, autres soignants, autres non soignants) | 2003-2024 | public, privé, ensemble ; personnes physiques | Licence Ouverte 2.0 ; extrait `effectifs-salaries-hospitaliers-2019-2024.csv` |
| DREES, jeux « Bases statistiques SAE » et « Bases administratives SAE » | effectifs et ETP par catégorie de personnel, par établissement | annuel | établissement | Licence Ouverte 2.0 (non téléchargées pour cette étude) |
| DREES, « La démographie des professionnels de santé depuis 2012 » | effectifs par mode d'exercice et secteur d'activité (hôpital public, ESPIC, officine, laboratoire…) | 2012-2026 | département | Licence Ouverte 2.0 |
| Insee, Base Tous salariés, séries longues (`DS_BTS_SAL_EQTP_SEX_PCS`) | salaire moyen en EQTP par catégorie socioprofessionnelle | annuel | France | réutilisation libre ; les fichiers détaillés sont soumis à conditions selon l'année (à vérifier) |
| Insee, Ésane (déjà utilisé : `insee_esane_2023`) | frais de personnel et effectifs salariés en ETP par sous-classe NAF (officines, laboratoires, ambulances, cabinets) | 2023 | France | réutilisation libre |

Valeurs repères lues (fiche 08, tableau 1, 2023, salaire net mensuel en EQTP, colonne « Ensemble ») [source] :

- médecins, chirurgiens-dentistes et pharmaciens : 6 795 € ;
- sages-femmes : 3 538 € ;
- infirmiers : 2 804 € ;
- aides-soignants et agents de service hospitalier : 2 258 € ;
- rééducateurs : 2 541 € ;
- personnel médico-technique : 2 686 € ;
- personnel technique et ouvrier : 2 349 €.

Effectifs salariés hospitaliers au 31 décembre 2024 (public et privé) [source] :

- 116 482 médecins et assimilés ;
- 45 161 internes ;
- 16 953 sages-femmes ;
- 357 774 infirmiers ;
- 285 793 aides-soignants ;
- 158 580 personnels de la filière administrative ;
- 215 482 autres soignants ;
- 209 544 autres non soignants.

### Ce que le site a déjà

Deux blocs de `data/emploi.json` ventilent la masse salariale du secteur public hospitalier :

- personnel médical : `sal_med_hosp` 87,6 % et `sal_internes` 12,4 %, au statut « estimé » ;
- personnel non médical : `sal_ide` 31,8 %, `sal_as` 23,0 %, `sal_paramed` 16,7 %, `sal_admin` 28,5 %, au statut « calculé ».

La clé est « effectifs × salaire net moyen », lue dans les fiches 07 et 08. Le reste des salaires (cliniques, officines, laboratoires, distribution, transports, salariés des cabinets) forme `sal_prive`.

Montants 2024 (Md€) [calculé] :

| Destination | Montant |
|---|---:|
| Médecins hospitaliers | 8,53 |
| Internes | 1,21 |
| IDE salariés | 9,95 |
| Aides-soignants | 7,19 |
| Autres paramédicaux | 5,21 |
| Personnels administratifs, techniques et ouvriers | 8,92 |
| Salariés du privé, non ventilés | 22,94 |
| **Total des salaires** | **63,94** |

### Part ventilable, statut et écart

| Ensemble | Montant 2024 | Ventilation par profession | Statut |
|---|---:|---|---|
| Hôpitaux publics et ESPIC | 41,0 Md€ (64 %) | déjà ventilés en six professions ; on peut affiner (sages-femmes, rééducateurs, médico-technique, psychologues) avec les salaires de la fiche 08 et les ETP de la SAE au lieu des personnes physiques | « calculé » pour le non médical, « estimé » pour le médical (salaire des internes supposé) |
| Cliniques privées | partie de `sal_prive` | même méthode avec la colonne « privé lucratif » de la fiche 08 et les effectifs privés de la série longue ; leurs médecins sont surtout libéraux | « estimé » |
| Officines, laboratoires, transports, distribution, cabinets | reste de `sal_prive` | Ésane (ETP par sous-classe) × salaire moyen par catégorie (Base Tous salariés) ; pharmaciens adjoints et préparateurs (RPPS, secteur « officine ») ; ambulanciers ; techniciens de laboratoire | « estimé », avec fourchette |

L'écart non réparti tiendrait dans un nœud « Salariés non répartis ». [Hypothèse] Après ventilation des cliniques et des officines, il serait de l'ordre de quelques milliards. Il faut le chiffrer au lot 1.

## 3. Champ

| Champ | Ce qu'il couvre | Avantage | Inconvénient |
|---|---|---|---|
| CSBM (recommandé) | offreurs du diagramme ; même total que la vue CSBM | raccord exact aux financeurs et aux offreurs ; aucun nouveau montant à créer | sous-estime les professions dont une part de l'activité est en soins de longue durée (infirmiers libéraux, aides-soignants, personnels des EHPAD) |
| DCSi | ajoute soins de longue durée (EHPAD, SSIAD), prévention, gouvernance | profession complète (aides-soignants en EHPAD, infirmiers des SSIAD) | les offreurs du médico-social n'ont pas de profil d'emploi dans le site ; il faut le construire (DREES, enquête EHPA ; jeux « Badiane » : ETP de personnel soignant par EHPAD) |

Recommandation : construire le périmètre en CSBM, cohérent avec les vues existantes, et afficher dans la fenêtre « i » ce qui sort du champ. Exemple : « honoraires des infirmiers libéraux publiés par l'Assurance Maladie : 9,7 Md€ ; part CSBM : 5,8 Md€ ». L'extension DCSi peut venir en lot séparé.

## 4. Carte de la fenêtre « i »

### Données

| Source | Indicateurs | Années | Territoires | Licence |
|---|---|---|---|---|
| DREES, démographie des professionnels de santé | effectifs, âges moyens, densités pour 100 000 habitants ; par mode d'exercice (libéral, mixte, salarié hospitalier, autre salarié) et secteur d'activité | 2012-2026 (RPPS ; kinésithérapeutes depuis 2017, pédicures depuis 2018, autres professions RPPS depuis 2025, ADELI avant) | France, régions, départements, DROM | Licence Ouverte 2.0 |
| DREES, infirmières salariées (Base Tous salariés) et libérales (SNDS agrégé) | effectifs | 2013-2023 et 2012-2023 | départements | Licence Ouverte 2.0 |
| Assurance Maladie, `demographie-effectifs-et-les-densites` | effectifs et densités des libéraux | 2010-2025 | départements, régions | ODbL 1.0 (fichier complet de 413 Mo : à filtrer) |
| Assurance Maladie, `honoraires` | honoraires des libéraux | 2010-2025 | départements | ODbL 1.0 |
| Insee, estimations de population au 1er janvier | population | annuelle | départements, régions | réutilisation libre |

Indicateurs possibles :

- **densité** pour 100 000 habitants, par profession et mode d'exercice : directe, publiée par la DREES ;
- **effectifs** : directs ;
- **honoraires des libéraux par habitant** : honoraires de l'Assurance Maladie ÷ population de l'Insee [calculé] ;
- **salaires par habitant** : pas de masse salariale publique par département et par profession, au mieux effectifs × salaire moyen national ; à éviter, car la carte ne ferait que répéter les effectifs.

### Fond de carte

| Élément | Constat |
|---|---|
| Source | IGN ADMIN EXPRESS COG 2026, version simplifiée par la DRAAF d'Auvergne-Rhône-Alpes, sur data.gouv.fr ; licence Ouverte 2.0 ; GeoPackage de 58 Mo, SHA-256 `00081d6d850741ceef5e80870c02846a2225d0f133d792100426dffca40043ae` |
| Poids embarqué, départements | tolérance 2 km : 49 Ko (19 Ko compressé) ; 1 km : 94 Ko ; 5 km : 21 Ko |
| Poids embarqué, régions | tolérance 2 km : 19 Ko |
| Format | un chemin SVG par département ; essai `sources/ign-admin-express/` ; la tolérance de 2 km reste lisible à la largeur du panneau |
| À faire | encarts des DROM, zoom de Paris et de la petite couronne ; fichier à placer dans `data/` ; aucun appel à un service externe |
| À écarter | les contours SVG du catalogue de l'Assurance Maladie (`georef-svg0`), faute de licence déclarée |

## 5. Effets dans le site et conception

### Options

**Option A — Regroupement des destinations existantes**

- Colonnes : financeurs → offreurs → professions. Le zoom sur une profession la sépare en salariés et libéraux, puis en sous-professions quand elles existent.
- Le reste de l'emploi des ressources (charges, biens, prélèvements, résultat) forme un nœud « Autres emplois ». Décision de l'auteur (2026-12-19) : vue restreinte, sans ce nœud ; l'amont est réduit au prorata de la rémunération.
- Avantages :
  - raccord exact aux financeurs et à la CSBM ;
  - aucun double compte, car c'est la même colonne d'emploi, réordonnée ;
  - peu de données nouvelles.
- Inconvénients :
  - un gros nœud « Salariés non répartis » (36 % des salaires aujourd'hui) tant que le privé n'est pas ventilé ;
  - granularité limitée (six salariés hospitaliers, onze libéraux) ;
  - infirmiers libéraux sous-estimés par le champ.

**Option B — Jeu « professions » autonome**

- Colonnes : professions → statut (salarié, libéral) → sous-professions.
- Masses reconstituées depuis les sources externes : revenu moyen × effectifs, salaire × ETP.
- Comme la vue « Pathologies », elle ne se raccorde pas aux financeurs.
- Avantages :
  - profession complète, hors champ CSBM compris ;
  - toutes les spécialités et les professions RPPS.
- Inconvénients :
  - deuxième chiffrage concurrent de celui du bloc d'emploi, avec des écarts visibles ;
  - beaucoup d'estimations (revenus 2022-2025, salaires hors hôpital) ;
  - charge la plus lourde.

**Option C — Hybride (recommandée)**

- Le Sankey suit A, dans le champ CSBM.
- La fiche et la fenêtre « i » d'une profession utilisent les sources de B :
  - effectifs et densités (DREES) ;
  - revenu moyen (DREES 2021, CARMF 2022-2024) ;
  - salaire moyen (fiche 08) ;
  - honoraires (Assurance Maladie) ;
  - carte.
- Avantages :
  - un seul chiffrage des masses, celui du diagramme ;
  - des repères riches sans double compte ;
  - livrable par lots.
- Inconvénients :
  - le diagramme reste limité par le champ CSBM et par la ventilation du privé, à signaler dans la fiche ;
  - les écarts (infirmiers, kinésithérapeutes) sont à expliquer dans « Écarts et incohérences ».

### Articulation et double compte

- Le périmètre « Professions » remplace la colonne des destinations, il ne s'y ajoute pas.
- En vue CSBM avec destinations, « Salaires » et « Revenus libéraux » restent agrégés ; en vue « Professions », ils sont éclatés par métier.
- Une profession présente à la fois en salariés et en libéraux (médecins, infirmiers, sages-femmes, pharmaciens, kinésithérapeutes) est un seul nœud, décomposé au zoom.
- Les cotisations patronales et les cotisations des libéraux restent dans « Autres emplois » (ou dans un nœud « Cotisations ») : l'auteur doit décider si la rémunération affichée est nette de cotisations, comme aujourd'hui, ou « super-brute ».

### Charge par lot (ordre de grandeur, en sessions de travail du type de celles des versions 0.6x)

| Lot | Contenu | Charge |
|---|---|---|
| 1. Données | table de correspondance destinations → professions ; ventilation de `sal_prive` (cliniques par la fiche 08, officines, laboratoires et transports par Ésane et la Base Tous salariés) ; statuts et fourchettes ; tests | 2 sessions |
| 2. Vue Sankey | case « Professions » dans un groupe « Par métier » du bandeau ; colonnes et zoom (statut, sous-professions) ; onglet ; adresse ; accessibilité ; tests visuels 1440 et 390 px | 2 sessions |
| 3. Fiche et repères | effectifs, densité, revenus et salaires moyens, honoraires, écarts de champ ; textes ; « Sources et méthodes » | 1 session |
| 4. Carte | fond de carte (encarts DROM, Paris), extraction départementale (DREES, Assurance Maladie, Insee), carte choroplèthe accessible (tableau équivalent), légende | 2 sessions |
| 5. Extension DCSi (facultative) | profils d'emploi du médico-social (EHPAD, SSIAD) | 2 sessions ou plus |

## Points à faire valider par l'auteur

1. Option C, et champ CSBM pour le premier lot (DCSi plus tard).
2. Rémunération affichée : nette de cotisations, comme aujourd'hui, ou cotisations comprises.
3. Nœud « Salariés non répartis » visible tant que la ventilation du privé n'est pas faite, ou lot 1 obligatoire avant publication.
4. Indicateur par défaut de la carte : densité pour 100 000 habitants (recommandé) ; honoraires par habitant pour les libéraux en second choix ; pas de salaires par département.
5. Usage de la CARMF (licence non déclarée) : en repère cité dans la fiche, sans reprise du fichier complet.
6. Granularité du zoom : spécialités médicales (RPPS : médecine générale et autres ; DREES et CARMF : une quinzaine à une quarantaine de spécialités) ; professions paramédicales listées par le RPPS.

## Hôtes refusés par le réseau de la session

- `open.urssaf.fr` : données ouvertes de l'Urssaf (revenus et cotisations des praticiens et auxiliaires médicaux) ;
- `data.geopf.fr` et `geoservices.ign.fr` : téléchargement officiel des produits ADMIN EXPRESS de l'IGN (la copie simplifiée de data.gouv.fr suffit) ;
- `etalab-datasets.geo.data.gouv.fr` : contours administratifs d'Etalab (inutile si la copie IGN est retenue).

Seul `open.urssaf.fr` apporterait une donnée nouvelle : une série annuelle des revenus des libéraux non médecins, qui manque.
