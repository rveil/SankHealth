# data.ameli.fr : inventaire du catalogue et rapprochements avec le modèle

Note de recherche, 8 décembre 2026. Objet : inventorier les jeux de données de data.ameli.fr (Caisse nationale de l'Assurance Maladie), dire ce que chacun peut compléter ou vérifier dans le modèle SankHealth (`data/consommation.json`, `data/perspective.json`, `data/organismes.json`), et rapprocher les montants et les effectifs de 2021 à 2025. Aucune modification de `data/`, `src/`, `tests/`, `outils/`, ni de `docs/recherche/exercice-coordonne.md` : les propositions sont au § 5. Seules des statistiques agrégées publiques et les pages « Méthode » du site (§ 6) ont été consultées ; aucune donnée individuelle, aucun accès au système national des données de santé (SNDS). Extraits, empreintes, licences et scripts : `sources/data-ameli/` (`LISEZMOI.md`, `catalogue.tsv`, `rapprochements.tsv`).

Conventions. Montants en millions d'euros courants (M€), sauf mention. **Officiel** : valeur publiée par data.ameli.fr, reprise telle quelle. **Calculé** : formule explicite à partir de valeurs officielles (écarts, ratios, sommes). **Estimé** : repose sur une hypothèse, signalée comme telle. **Confiance** d'un rapprochement : élevée (champs concordants et écart inférieur à 2 %), moyenne (écart expliqué par un champ documenté), faible (écart non expliqué ou champ non vérifié). « Modèle » désigne `data/consommation.json` (comptes de la santé de la DREES, édition 2026) ; sauf mention, le montant du modèle est le financement par la Sécurité sociale (financeur `amo`, poste `f110`). « Cnam » désigne les données de data.ameli.fr.

## En bref

- **Catalogue** : 51 jeux, 13,1 millions de lignes, 2,0 Go, tous téléchargés le 8 décembre 2026 (le nombre de lignes de chaque export égale celui du catalogue). Dix jeux sont repris sous forme d'extraits France entière, six autres sont utiles sans être repris, vingt-sept servent de contexte (risques professionnels hors dépenses, accès aux soins sans montant, pathologies sans montant) et huit sont des fonds de carte ou des référentiels. 27 jeux déclarent la licence ODbL ; 24 n'en déclarent aucune (risques professionnels et référentiels) : aucun extrait n'en est conservé.
- **Exercice coordonné** : rien. Aucun jeu ne contient de variable ou de modalité « maison de santé », « SISA », « CPTS » ni « centre de santé ». La ligne « Forfait structure » de `honoraires-detailles` est un forfait versé aux médecins libéraux (329 M€ en 2024 pour les généralistes et les spécialistes), et non l'ACI MSP. data.ameli ne couvre que les professionnels libéraux : les rémunérations versées aux structures lui échappent (§ 4).
- **Meilleurs recoupements** (confiance élevée) : « Soins de généralistes remboursés » égale la ligne « honoraires » du modèle à 0,7 % près de 2021 à 2024 ; « Soins autres spécialistes remboursés » égale la somme honoraires, imagerie et forfaits techniques à 1,2 % près ; les indemnités journalières à 2 % près ; le forfait médecin traitant, le forfait structure et la ROSP de 2024 retrouvent Open DAMIR à 1,5 % près ; les honoraires des généralistes (hors centres de santé et cotisations) à 1,6 % près de 2022 à 2025 ; ceux des sages-femmes à 4 % près.
- **Plus gros écart, expliqué par le champ** : infirmiers (le modèle est inférieur de 38 % à 48 % aux honoraires de data.ameli, soit 3,4 à 4,2 Md€ de financement par la Sécurité sociale en 2021-2024) et masseurs-kinésithérapeutes (− 9 % à − 15 %). La DREES classe une part de ces soins (patients dépendants, bilans de soins infirmiers) dans les soins de longue durée : 5 257 M€ pour les infirmiers et 1 235 M€ pour les kinésithérapeutes en 2024 (officiel, d'après `docs/recherche/verification-open-damir.md`) ; en les ajoutant, l'écart de 2024 devient + 4,6 % et + 6,1 % (calculé). Les montants par profession ne sont connus ici que pour 2024.
- **Écarts qui restent à traiter** : contrats des chirurgiens-dentistes (91 à 195 M€ de 2021 à 2024 dans le modèle, contre 15 à 20 M€ de rémunérations forfaitaires dans data.ameli, composées surtout du forfait informatique, des aides à l'installation et d'expérimentations) ; forfait médecin traitant 2023 des généralistes (+ 9,4 % dans le modèle, + 0,8 % dans data.ameli) ; forfaits des généralistes, permanence des soins comprise (+ 10 % à + 20 % dans le modèle, dont 74 à 194 M€ de modes versés à des structures ou à des établissements).
- **Pages « Méthode »** (consultées le 8 décembre 2026, § 6) : elles expliquent une grande partie des écarts. Honoraires et prescriptions viennent de la base des professionnels « Amos » (tous régimes) ; les prescriptions sont en base de remboursement (et non en remboursé) ; les forfaits comprennent la permanence des soins, l'aide aux assistants médicaux et la prime Optam ; les honoraires des pédicures-podologues sont incomplets jusqu'en 2024 et intègrent les soins non remboursés et les dispositifs médicaux en 2025 ; la cartographie des pathologies ne retient que les dépenses individualisables (ni dotations hospitalières) et compte les tests et vaccins de la Covid-19 de 2021-2022 ; les contrats d'assistants sont comptés au 31 décembre. Les pages n'expliquent pas la baisse de l'Optam de 2025, le saut des frais de santé AT-MP de 2023 ni les contrats des dentistes.
- **Assistants médicaux** : 2 459 contrats fin 2021, 9 304 fin 2025 ; le montant du modèle (32 M€ puis 156 M€) représente 13,0 à 16,8 k€ par contrat de fin d'année : ordre de grandeur cohérent.
- **Propositions** (§ 5) : étendre le rapprochement des honoraires aux infirmiers, kinésithérapeutes, sages-femmes et chirurgiens-dentistes, avec l'écart de champ des soins de longue durée ; citer « dépenses remboursées par poste » comme contrôle de la ligne « honoraires » ; faire vérifier par la DREES trois points (forfait médecin traitant 2023, forfait médecin traitant des spécialistes 2021-2023, contrats des dentistes) ; ajouter des repères (dépassements, adhérents à l'Optam, contrats d'assistants, effectif des infirmiers libéraux).

## 1. Inventaire du catalogue

### 1.1 Accès et méthode

Le catalogue a été lu par l'interface de programmation du site (`https://data.ameli.fr/api/explore/v2.1/catalog/datasets`, 51 jeux, pagination par 100) ; chaque jeu a été téléchargé par son export CSV (`/api/explore/v2.1/catalog/datasets/<identifiant>/exports/csv?use_labels=false&delimiter=%3B`), le 8 décembre 2026. Aucun hôte n'a été refusé et aucune page anti-robot n'est apparue. Les transferts ont subi des coupures de connexion répétées (réinitialisations par le proxy de l'environnement ou par le serveur, cause non établie), sans refus d'hôte ni page anti-robot ; chaque export a été repris jusqu'à son terme (quatre jeux de petite taille ont été téléchargés à part). L'empreinte SHA-256 de chaque fichier est dans `sources/data-ameli/catalogue.tsv`. Les quatre pages « Méthode » du site ont aussi été lues (`/pages/data-professionnels-sante-liberaux-methode`, `/pages/methode` pour les pathologies, `/pages/methode-acces-aux-soins`, `/pages/data-risques-professionnels-methode`) ; leur contenu est résumé au § 6, sans reprise du texte. Les fichiers complets (2,0 Go) restent hors du dépôt ; ne sont conservés que des extraits France entière (région 99, département 999).

### 1.2 Les 51 jeux par famille

| Famille (préfixe du titre) | Jeux | Lignes | Années | Contenu | Montants en euros |
|---|---:|---:|---|---|---|
| Professionnels de santé libéraux | 8 | 5 944 553 | 2010-2025 | honoraires, honoraires détaillés, prescriptions, patientèle, effectifs et densités, exercices libéraux, secteurs conventionnels, âges | oui (honoraires, prescriptions) |
| Accès aux soins (Observatoire de l'accès aux soins) | 16 | 76 809 | 2012-2025, plus le 30 juin 2026 | contrats d'assistants médicaux, Optam, couverture du SAS, file active, zones sous-dotées, primo-installations, patientèle « médecin traitant », ALD sans médecin traitant ; chaque indicateur en deux jeux, annuel et infra-annuel | non |
| Pathologies | 3 | 5 865 490 | 2015-2024 | dépenses remboursées, effectifs de patients, comorbidités | oui (dépenses) |
| Risques professionnels | 16 | 1 256 312 | 2005-2025 | sinistralité, causes, maladies professionnelles, TMS, entreprises et salariés par secteur NAF et par région ; dépenses par poste | un seul jeu (dépenses par poste) |
| Pour visualisation (fonds de carte, référentiels) | 8 | 1 398 | — | formes SVG, référentiels de régions, de départements, de professions, de pathologies, de secteurs d'activité | non |

Source déclarée : le système national des données de santé (SNDS) pour 24 jeux (familles « professionnels », « accès aux soins » et « pathologies » sauf `effectifs`, dont la fiche n'indique pas de source) ; le système national de tarification des risques professionnels (SNTRP) et la déclaration sociale nominative (DSN) pour les 16 jeux de risques professionnels ; la fiche de `couverture-sas` dit deux choses contraires (Insee dans le corps du texte, SNDS à la rubrique « Source ») ; la page « Méthode » de l'Observatoire les concilie : déploiement du service par département selon le ministère de la santé, population couverte calculée avec l'Insee. Le détail par jeu (identifiant, titre, thème, source, licence, date, lignes, années, champs, taille, empreinte) est dans `catalogue.tsv`.

### 1.3 Jeux repris ou utiles

| Identifiant | Apport | Années | Lignes | Mise à jour (catalogue) | Licence | Statut |
|---|---|---|---:|---|---|---|
| `contrats-aide-assistantsmed-annuelle` | Nombre de contrats d'aide à l'emploi d'assistants médicaux et taux d'adhésion : contrôle du poste « Aide à l'embauche d'assistants médicaux » | 2019-2025 | 840 | 2025-01-28 | ODbL | repris |
| `contrats-aide-assistantsmed-infra-annuelle` | Même indicateur au 30 juin 2026 (donnée infra-annuelle) | 2026 | 120 | 2025-01-28 | ODbL | utile |
| `couverture-sas` | Part de la population couverte par le service d'accès aux soins (source déclarée : Insee) | 2021-2025 | 600 | 2025-02-14 | ODbL | repris |
| `demographie-effectifs-et-les-densites` | Effectifs et densités par âge et sexe ; redondant avec demographie-exercices-liberaux pour le total France entière | 2010-2025 | 3 694 080 | 2026-10-28 | ODbL | utile |
| `demographie-exercices-liberaux` | Effectifs libéraux exclusifs et mixtes au 31 décembre : contrôle des effectifs DREES | 2010-2025 | 142 080 | 2026-10-12 | ODbL | repris |
| `demographie-secteurs-conventionnels` | Effectifs par secteur conventionnel et adhésion à l'Optam | 2010-2025 | 190 680 | 2026-10-28 | ODbL | repris |
| `depenses` | Dépenses remboursées, tous régimes, par pathologie et par poste : contrôle du financement par la Sécurité sociale des offreurs | 2015-2024 | 24 800 | 2026-07-06 | ODbL | repris |
| `file-active-medgen-annuelle` | File active moyenne par spécialité : activité, sans montant | 2016-2025 | 33 120 | 2025-01-28 | ODbL | utile |
| `honoraires` | Honoraires sans dépassement et dépassements par profession ; déjà utilisé (médecins) ; extrait étendu à toutes les professions | 2010-2025 | 71 040 | 2026-10-28 | ODbL | repris |
| `honoraires-detailles` | Honoraires par catégorie : actes, rémunérations forfaitaires (forfait médecin traitant, ROSP, forfait structure, autres forfaits), déplacements, dépassements | 2010-2025 | 1 351 680 | 2026-10-12 | ODbL | repris |
| `medecins-optam-annuelle` | Adhésion à l'Optam / Optam-ACO des médecins de secteur 2 | 2017-2025 | 30 240 | 2025-01-28 | ODbL | repris |
| `medgen-zones-sous-dotees-annuelle` | Installations de généralistes en zones sous-dotées : lié aux contrats démographiques, sans montant | 2020-2025 | 720 | 2025-01-28 | ODbL | utile |
| `patientele` | Patientèle moyenne par professionnel (file active, patients médecin traitant) | 2016-2025 | 45 120 | 2026-10-28 | ODbL | repris |
| `patientele-medecintraitant-generalistes-annuelle` | Patientèle « médecin traitant » moyenne des généralistes (même variable que patientele) | 2016-2025 | 1 200 | 2025-01-28 | ODbL | utile |
| `prescriptions` | Montants prescrits par les médecins libéraux, par poste (médicaments, LPP, biologie, soins infirmiers, kinésithérapie, transports, indemnités journalières) | 2010-2025 | 449 280 | 2026-10-28 | ODbL | repris |
| `risques-professionnels-depenses-par-poste-maj` | Dépenses AT-MP (régime général) par risque et par poste : frais de santé, indemnités journalières, rentes ; licence non déclarée : non reprise dans le dépôt | 2015-2025 | 176 | 2026-11-30 | non renseignée | utile |

« repris » : un extrait France entière est conservé dans `sources/data-ameli/extraits/` ; « utile » : analysé ou utile, sans extrait conservé.

### 1.4 Champ commun et réserves

- **Champ des jeux « professionnels de santé libéraux »** (fiches de `honoraires`, `honoraires-detailles`, `prescriptions`, `patientele`, `demographie-*`) : professionnels actifs au 31 décembre, en exercice libéral, en France métropolitaine et dans cinq départements d'outre-mer (Guadeloupe, Guyane, La Réunion, Martinique, Mayotte), ayant perçu au moins un euro d'honoraires, conventionnés ou non ; cumul emploi-retraite compris. Sont donc exclus les salariés (centres de santé, établissements), les praticiens qui n'ont perçu aucun honoraire dans l'année et les remplaçants (leur activité est comptée chez le remplacé). La page « Méthode » précise la source : base individuelle des professionnels « Amos » inter-régimes (démographie, honoraires, prescriptions) et DCIR (patientèle), donc tous régimes ; l'exercice libéral comprend les cabinets, les maisons de santé pluriprofessionnelles et l'exercice en établissement privé.
- **Secret statistique** : aucun montant ni effectif lorsque moins de cinq professionnels ; la valeur est alors « NS ». Sans effet au niveau France entière.
- **Date de mise à jour du catalogue** : pour les seize jeux « accès aux soins », la métadonnée `modified` du catalogue (28 janvier au 14 février 2025) ne suit pas les mises à jour des données (année 2025 ajoutée le 11 juin 2026 selon les fiches). Elle n'est pas fiable pour dater les données.
- **Ruptures de série** (relevées dans les données ; causes données par les pages « Méthode » quand elles existent, § 6) :
  - `honoraires-detailles`, généralistes : « Autres actes techniques » 475,9 M€ en 2021, 109,9 en 2022, 20,8 en 2023 (hypothèse : actes liés à la crise sanitaire en 2021, que la page « Méthode » ne mentionne pas pour les honoraires) ; « Activité payée forfaitairement » 3,8 M€ en 2021, 108,2 en 2022 ; en 2025, reclassement entre consultations, visites et téléconsultations (visites 439,3 M€ en 2024, 139,9 en 2025 ; téléconsultations 150,7 puis 426,1). Seuls les niveaux 1 (« Actes », « Rémunérations forfaitaires », « Dépassements », etc.) et les totaux sont comparables d'une année à l'autre.
  - `honoraires` et `honoraires-detailles`, pédicures-podologues : 93,3 M€ en 2024, 575,4 M€ en 2025, dont des dépassements passés de 2,4 à 375,7 M€ ; l'ensemble des auxiliaires médicaux est faussé en 2025 (dépassements de 194,6 à 585,7 M€). Cause donnée par la page « Méthode » : jusqu'en 2024, les honoraires de cette profession sont incomplets (les semelles et prothèses sont comptées dans les remboursements d'assurés au titre des dispositifs ; les soins de pédicurie non remboursés sont absents) ; à partir de 2025, ces activités sont intégrées.
  - `medecins-optam-annuelle` : adhérents de 17 293 en 2024 à 15 461 en 2025 (taux de 52,7 % à 44,5 %) ; non expliqué par la page « Méthode ».
  - `risques-professionnels-depenses-par-poste-maj` : frais de santé de 575,5 M€ en 2022 à 783,4 M€ en 2023 ; non expliqué par la page « Méthode ».

## 2. Ce que chaque jeu apporte au modèle

| Question du modèle | Jeu(x) | Compléter ou vérifier | Limites |
|---|---|---|---|
| Honoraires détaillés par type (actes, forfaits, déplacements, dépassements) | `honoraires-detailles`, `honoraires` | Vérifier la ligne « honoraires » et les forfaits des médecins ; compléter pour les infirmiers, kinésithérapeutes, sages-femmes, dentistes (honoraires et dépassements par profession) | Libéraux seuls ; sous-niveaux instables (§ 1.4) ; pour les auxiliaires médicaux, les sages-femmes et les dentistes, seul le total des rémunérations forfaitaires est publié (le détail ne figure que pour les généralistes, les MEP, les pédiatres et l'ensemble des spécialistes) |
| « Rémunérations forfaitaires » par profession et par niveau | `honoraires-detailles` | Vérifier : forfait médecin traitant, ROSP, forfait structure, autres forfaits des généralistes (hors MEP, MEP) et des spécialistes ; total des forfaits des autres professions | « Autres forfaits » non détaillé (prime Optam, permanence des soins ambulatoire, assistants, aides à l'installation : indistincts) ; ACI des MSP et des CPTS absents (versés aux structures) |
| Effectifs et densités | `demographie-exercices-liberaux`, `demographie-effectifs-et-les-densites`, `demographie-secteurs-conventionnels` | Contrôler les effectifs de `perspective.json` ; compléter par l'effectif des infirmiers libéraux (absent du modèle) | Définition différente de celle de la DREES (§ 3.4) |
| Patientèle | `patientele`, `patientele-medecintraitant-generalistes-annuelle` | Donner une patientèle moyenne par généraliste (1 001 patients « médecin traitant » en 2021, 1 033 en 2025) et estimer le forfait par patient | Moyennes par professionnel, non des totaux |
| Contrats d'aide aux assistants médicaux | `contrats-aide-assistantsmed-annuelle` | Vérifier le poste « Aide à l'embauche d'assistants médicaux » (nombre de contrats) | Aucun montant en euros |
| OPTAM, secteurs conventionnels | `medecins-optam-annuelle`, `demographie-secteurs-conventionnels` | Compléter par les effectifs de secteur 2 et d'adhérents | Pas de lien chiffré avec les dépassements (§ 3.6) |
| Prescriptions par poste | `prescriptions` | Compléter : montants prescrits par les médecins libéraux, par poste | Base du montant non précisée dans la fiche |
| Dépenses par pathologie et par poste | `depenses` (et `effectifs`, `comorbidites` sans montant) | Vérifier le financement par la Sécurité sociale de dix offreurs ou postes ; compléter par une lecture par pathologie | Tous régimes, tous exécutants ; 2015-2024 seulement |
| Risques professionnels (AT-MP) | `risques-professionnels-depenses-par-poste-maj` ; quinze autres jeux sans montant | Compléter : dépenses AT-MP du régime général (frais de santé, indemnités journalières, rentes) | Régime général seul ; licence non déclarée ; le modèle n'a pas de branche AT-MP |
| MSP, CPTS, centres de santé, SISA | aucun | Rien à vérifier ni à compléter | Hors champ des libéraux (§ 4) |
| Accès aux soins (SAS, zones sous-dotées, primo-installations, file active) | `couverture-sas`, `medgen-zones-sous-dotees-annuelle`, `primo-installes-medgen-annuelle`, `file-active-medgen-annuelle` | Contexte seulement : aucun montant | — |

## 3. Rapprochements avec le modèle, 2021 à 2025

### 3.1 Synthèse (année 2024)

| Rapprochement, 2024 (M€) | Modèle (ou référence) | data.ameli | Écart | Explication | Confiance |
|---|---:|---:|---:|---|---|
| Généralistes : honoraires remboursés par la Sécurité sociale | 6 103 | 6 100 | + 2 (+ 0,0 %) | Concordance directe ; ligne du modèle calculée par différence | élevée |
| Spécialistes : honoraires, imagerie et forfaits techniques remboursés | 11 054 | 10 938 | + 116 (+ 1,1 %) | Concordance de la somme de trois modes estimés | élevée |
| Indemnités journalières (maladie et AT-MP) | 17 083 | 16 751 | + 332 (+ 2,0 %) | Champ de l'ONDAM (hors crise) contre remboursements tous régimes | élevée |
| Généralistes : honoraires des libéraux (modèle hors centres de santé et cotisations) | 10 097 | 10 059 | + 38 (+ 0,4 %) | Cotisations et centres de santé retranchés ; 2021 écarté (actes de crise sanitaire) | élevée |
| Sages-femmes : honoraires des libéraux (idem) | 609 | 613 | − 4 (− 0,7 %) | Même méthode | élevée |
| Généralistes : rémunérations forfaitaires, permanence des soins comprise | 2 078 | 1 837 | + 241 (+ 13,1 %) | Dont 194 M€ de MSP-CPTS, article 51 et protocoles sans équivalent chez les libéraux ; centres de santé ; 2023 non corroboré | moyenne |
| Spécialistes : rémunérations forfaitaires | 393 | 384 | + 9 (+ 2,3 %) | Forfait médecin traitant surévalué avant 2024 dans le modèle | moyenne |
| Spécialistes : honoraires des libéraux (modèle hors centres et cotisations) | 15 752 | 20 456 | − 4 704 (− 23,0 %) | Activité en clinique comptée en « cliniques privées » par la DREES | moyenne |
| Chirurgiens-dentistes : honoraires des libéraux (idem) | 13 021 | 12 156 | + 865 (+ 7,1 %) | Non expliqué (contrats : environ 1 point) | faible |
| Infirmiers : honoraires des libéraux (idem) | 5 534 | 10 318 | − 4 783 (− 46,4 %) | Soins de longue durée classés hors CSBM (5 257 M€) : avec eux, + 4,6 % | moyenne |
| Masseurs-kinésithérapeutes : honoraires des libéraux (idem) | 6 181 | 6 989 | − 809 (− 11,6 %) | Soins de longue durée (1 235 M€) : avec eux, + 6,1 % | moyenne |
| Contrats des chirurgiens-dentistes | 195 | 20 | + 175 (+ 859,3 %) | Contrats des centres dentaires et autres contrats que data.ameli ne voit pas (hypothèse) | faible |
| Contrats des infirmiers | 116 | 48 | + 68 (+ 144,0 %) | ACI et contrats des centres que data.ameli ne voit pas (hypothèse) | faible |
| Transports | 6 401 | 5 881 | + 519 (+ 8,8 %) | Trajets du modèle (5 732 M€) à − 2,5 % ; en plus : garde ambulancière (554 M€) et aides (114 M€) | moyenne |
| Biologie | 3 459 | 3 033 | + 426 (+ 14,1 %) | 2021-2022 : tests de dépistage de la Covid-19 (page Méthode), classés hors CSBM ; 2024 : non expliqué | faible |
| Hospitalisations (tous secteurs) | 112 211 | 94 018 | + 18 193 (+ 19,4 %) | Dotations (MIGAC, urgences, forfaits, IFAQ : 14,7 Md€) non individualisables, hors cartographie | moyenne |
| Soins dentaires | 6 174 | 4 346 | + 1 829 (+ 42,1 %) | Non expliqué | faible |
| Infirmiers : soins infirmiers remboursés | 5 396 | 9 555 | − 4 159 (− 43,5 %) | Même écart de périmètre que ci-dessus | moyenne |
| Forfait patientèle médecin traitant (comparé à Open DAMIR) | 923,7 (Open DAMIR) | 922,1 | − 1,6 (− 0,2 %) | Années de traitement et centres de santé exclus | élevée |
| Forfait structure des médecins (comparé à Open DAMIR) | 333,5 (Open DAMIR) | 328,5 | − 5,0 (− 1,5 %) | Idem | élevée |
| ROSP des médecins (comparé à Open DAMIR) | 295,8 (Open DAMIR) | 294,1 | − 1,7 (− 0,6 %) | Idem | élevée |
| Assistants médicaux (nombre de contrats et montant par contrat) | 127 (modèle, généralistes et spécialistes) | 7 660 contrats | 16,6 k€ par contrat | Aucun montant dans data.ameli ; ordre de grandeur cohérent | moyenne |

Écart = modèle moins data.ameli, relatif à data.ameli ; pour les trois lignes Open DAMIR : data.ameli moins Open DAMIR, relatif à Open DAMIR.

Chaque ligne est détaillée ci-dessous. Les écarts sont calculés (modèle moins data.ameli) ; les explications sont des hypothèses, sauf mention.

### 3.2 Rémunérations forfaitaires des médecins

Source de data.ameli : `honoraires-detailles`, niveau 1 « Rémunérations forfaitaires », France entière (statut officiel). Modèle : `modes_remuneration`, offreurs `mg` et `ms`, financeur `amo`.

**Tableau 1 — Médecins généralistes : rémunérations forfaitaires (M€ ; modèle : financement par la Sécurité sociale)**

| Ligne | Série | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---:|---:|---:|---:|---:|
| Forfait médecin traitant | Modèle | 879 | 889 | 973 | 958 | 1 014 |
| Forfait médecin traitant | data.ameli | 835 | 850 | 857 | 914 | 940 |
| Forfait médecin traitant | Écart (modèle − data.ameli) | 44 | 39 | 116 | 44 | 74 |
| Forfait médecin traitant | Écart en % de data.ameli | +5,2 | +4,6 | +13,5 | +4,8 | +7,9 |
| ROSP et forfait structure | Modèle | 541 | 561 | 584 | 596 | 658 |
| ROSP et forfait structure | data.ameli | 481 | 476 | 496 | 500 | 506 |
| ROSP et forfait structure | Écart (modèle − data.ameli) | 60 | 85 | 88 | 96 | 152 |
| ROSP et forfait structure | Écart en % de data.ameli | +12,4 | +18,0 | +17,8 | +19,1 | +30,0 |
| Autres forfaits, permanence des soins comprise (assistants, MSP-CPTS, art. 51, protocoles, SAS, autres contrats, permanence des soins) | Modèle | 273 | 372 | 454 | 524 | 535 |
| Autres forfaits, permanence des soins comprise (assistants, MSP-CPTS, art. 51, protocoles, SAS, autres contrats, permanence des soins) | data.ameli | 216 | 258 | 316 | 423 | 391 |
| Autres forfaits, permanence des soins comprise (assistants, MSP-CPTS, art. 51, protocoles, SAS, autres contrats, permanence des soins) | Écart (modèle − data.ameli) | 57 | 114 | 138 | 101 | 144 |
| Autres forfaits, permanence des soins comprise (assistants, MSP-CPTS, art. 51, protocoles, SAS, autres contrats, permanence des soins) | Écart en % de data.ameli | +26,4 | +43,9 | +43,7 | +23,8 | +36,7 |
| Total, permanence des soins comprise | Modèle | 1 693 | 1 822 | 2 011 | 2 078 | 2 207 |
| Total, permanence des soins comprise | data.ameli | 1 533 | 1 584 | 1 669 | 1 837 | 1 837 |
| Total, permanence des soins comprise | Écart (modèle − data.ameli) | 160 | 238 | 342 | 241 | 370 |
| Total, permanence des soins comprise | Écart en % de data.ameli | +10,5 | +15,0 | +20,5 | +13,1 | +20,1 |
| Dont modes du modèle sans équivalent chez les libéraux : MSP-CPTS, article 51, protocoles de coopération (modèle seul) | Modèle | 74 | 130 | 162 | 194 | 178 |

**Lecture.** La page « Méthode » précise le contenu des « rémunérations forfaitaires » de data.ameli : forfaits de permanence des soins (régulation, gardes, astreintes), ROSP, forfait structure, forfait patientèle médecin traitant, primes Optam, aide à l'emploi d'assistants médicaux et aides à l'installation en zone sous-dotée ; la catégorie « Autres forfaits » regroupe notamment la prime Optam et la permanence des soins ambulatoire. Il faut donc comparer avec la permanence des soins du modèle : le total du modèle dépasse alors celui de data.ameli de 10,5 % à 20,5 % (160 à 370 M€), et « Autres forfaits » de 24 % à 44 %. Une partie de cet écart tient à des modes que les libéraux ne perçoivent pas dans leurs honoraires : ACI des MSP et des CPTS (versés à la structure), fonds de l'article 51 et protocoles de coopération, soit 74 à 194 M€ selon l'année (dernière ligne du tableau) ; une autre aux centres de santé, que data.ameli exclut (28,7 M€ de forfait patientèle en 2024 d'après Open DAMIR). Le mode « ROSP et contrats » du modèle dépasse de 60 à 152 M€ la ROSP et le forfait structure de data.ameli : la différence est compatible avec les contrats démographiques et d'intéressement et la prime Optam, que la ligne du modèle inclut (56,8 M€ d'aides à l'installation et de contrats démographiques en 2024 d'après Open DAMIR, `docs/recherche/exercice-coordonne.md` § 9.3), mais n'est pas démontrée. L'année 2023 du forfait médecin traitant se détache : + 9,4 % dans le modèle (889 puis 973 M€), + 0,8 % dans data.ameli (850 puis 857 M€) ; elle n'est corroborée par aucune autre source et mérite une vérification auprès de la DREES. La note `docs/recherche/verification-open-damir.md` rapproche les mêmes modes d'Open DAMIR 2024 (généralistes et spécialistes réunis) : forfait médecin traitant 968 M€ dans le modèle contre 952,3 M€ ; aide à l'embauche d'assistants 127 contre 135,1 ; mode « ROSP et contrats » 745 contre 885,6 (celui d'Open DAMIR comprend aussi le forfait structure, les contrats démographiques et d'autres natures). **Confiance** : moyenne pour le total, élevée pour le forfait médecin traitant 2024 (cf. tableau 4).

**Tableau 2 — Médecins spécialistes : rémunérations forfaitaires (M€ ; modèle : financement par la Sécurité sociale)**

| Ligne | Série | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---:|---:|---:|---:|---:|
| Forfait médecin traitant | Modèle | 30 | 30 | 32 | 10 | 10 |
| Forfait médecin traitant | data.ameli | 7 | 7 | 7 | 8 | 9 |
| Forfait médecin traitant | Écart (modèle − data.ameli) | 23 | 23 | 25 | 2 | 1 |
| Forfait médecin traitant | Écart en % de data.ameli | +347,9 | +313,1 | +329,8 | +20,0 | +10,5 |
| ROSP et forfait structure | Modèle | 107 | 124 | 136 | 149 | 159 |
| ROSP et forfait structure | data.ameli | 99 | 104 | 115 | 122 | 132 |
| ROSP et forfait structure | Écart (modèle − data.ameli) | 8 | 20 | 21 | 27 | 27 |
| ROSP et forfait structure | Écart en % de data.ameli | +7,8 | +19,0 | +18,2 | +22,0 | +20,2 |
| Autres forfaits (assistants, MSP-CPTS, protocoles, RC, imagerie, autres contrats) | Modèle | 113 | 140 | 179 | 234 | 232 |
| Autres forfaits (assistants, MSP-CPTS, protocoles, RC, imagerie, autres contrats) | data.ameli | 190 | 206 | 229 | 254 | 267 |
| Autres forfaits (assistants, MSP-CPTS, protocoles, RC, imagerie, autres contrats) | Écart (modèle − data.ameli) | −77 | −66 | −50 | −20 | −35 |
| Autres forfaits (assistants, MSP-CPTS, protocoles, RC, imagerie, autres contrats) | Écart en % de data.ameli | −40,4 | −32,1 | −22,0 | −7,7 | −13,1 |
| Total | Modèle | 250 | 294 | 347 | 393 | 401 |
| Total | data.ameli | 295 | 318 | 352 | 384 | 408 |
| Total | Écart (modèle − data.ameli) | −45 | −24 | −5 | 9 | −7 |
| Total | Écart en % de data.ameli | −15,4 | −7,4 | −1,4 | +2,3 | −1,8 |

**Lecture.** Pour les spécialistes, le total est proche (− 15,4 % en 2021, puis entre − 7 % et + 2 %), avec une ventilation différente. Le forfait médecin traitant est surévalué dans le modèle de 2021 à 2023 (30 à 32 M€, contre 6,7 à 7,4 M€ dans data.ameli), puis retombe à 10 M€ en 2024 et 2025, au niveau de data.ameli (8,3 et 9,1 M€) : c'est un effet de rupture d'édition de la DREES (lignes de 2021 à 2023 issues de l'édition précédente), à confirmer. Les forfaits techniques du modèle (1,0 à 1,3 Md€) n'ont pas de contrepartie dans les rémunérations forfaitaires de data.ameli : la page « Méthode » compte l'« activité payée forfaitairement » (forfaits d'IVG en ville, forfaits d'urgence, télésurveillance) parmi les honoraires liés aux actes, non parmi les rémunérations forfaitaires ; les forfaits techniques du modèle y sont vraisemblablement aussi (hypothèse). La prime Optam, que la page range dans les rémunérations forfaitaires des médecins, n'est isolée dans aucune des deux sources et explique sans doute une part des écarts de ventilation. **Confiance** : moyenne.

**Tableau 3 — Auxiliaires médicaux, sages-femmes, dentistes : contrats du modèle et rémunérations forfaitaires de data.ameli (M€)**

| Ligne | Série | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---:|---:|---:|---:|---:|
| Infirmiers | Modèle | 70 | 91 | 145 | 116 | 146 |
| Infirmiers | data.ameli | 75 | 53 | 52 | 48 | 48 |
| Infirmiers | Écart (modèle − data.ameli) | −5 | 38 | 93 | 68 | 98 |
| Infirmiers | Écart en % de data.ameli | −6,1 | +73,2 | +181,5 | +144,0 | +205,2 |
| Masseurs-kinésithérapeutes | Modèle | 48 | 59 | 71 | 95 | 64 |
| Masseurs-kinésithérapeutes | data.ameli | 50 | 47 | 46 | 50 | 65 |
| Masseurs-kinésithérapeutes | Écart (modèle − data.ameli) | −2 | 12 | 25 | 45 | −1 |
| Masseurs-kinésithérapeutes | Écart en % de data.ameli | −4,9 | +26,5 | +55,4 | +90,4 | −1,7 |
| Sages-femmes | Modèle | 9 | 12 | 12 | 21 | 8 |
| Sages-femmes | data.ameli | 9 | 9 | 10 | 13 | 24 |
| Sages-femmes | Écart (modèle − data.ameli) | −0 | 3 | 2 | 8 | −16 |
| Sages-femmes | Écart en % de data.ameli | −0,3 | +28,2 | +24,3 | +60,2 | −67,1 |
| Chirurgiens-dentistes | Modèle | 91 | 128 | 157 | 195 | 141 |
| Chirurgiens-dentistes | data.ameli | 20 | 15 | 17 | 20 | 43 |
| Chirurgiens-dentistes | Écart (modèle − data.ameli) | 71 | 113 | 140 | 175 | 98 |
| Chirurgiens-dentistes | Écart en % de data.ameli | +347,4 | +727,7 | +843,0 | +859,3 | +225,9 |

**Lecture.** Pour les auxiliaires médicaux, les sages-femmes et les chirurgiens-dentistes, data.ameli ne détaille pas les forfaits (le référentiel `referentiel-professions` indique « non » à la vision « rémunérations » pour ces professions) ; seul le total « Rémunérations forfaitaires » est publié. Il est proche des « contrats » du modèle en 2021 (infirmiers 70 contre 75 M€, kinésithérapeutes 48 contre 50, sages-femmes 9 contre 9) puis s'en écarte : en 2024, les contrats du modèle sont deux fois plus élevés pour les infirmiers (116 contre 48 M€) et les kinésithérapeutes (95 contre 50), et dix fois pour les chirurgiens-dentistes (195 contre 20). D'après la page « Méthode », les rémunérations forfaitaires de ces professions sont essentiellement le forfait d'aide à la modernisation et à l'informatisation du cabinet (FAMI), les contrats incitatifs à l'installation en zone sous-dense et, à titre secondaire, des expérimentations de l'article 51, des vacations et, pour les dentistes, des gardes de permanence des soins : cela explique qu'elles soient faibles (15 à 20 M€ pour les dentistes de 2021 à 2024). Les contrats du modèle comprennent ceux des centres de santé (110, 145 et 174 M€ de « contrats et assimilés » des centres en 2021, 2022 et 2023, CNS 2025 fiche 10) et, vraisemblablement, des ACI : data.ameli ne les voit pas. L'ordre de grandeur est compatible, sans que l'écart soit établi ligne à ligne. **Confiance** : faible (infirmiers, dentistes), moyenne (kinésithérapeutes, sages-femmes).

**Tableau 4 — Recoupement des rémunérations forfaitaires des médecins en 2024 : Open DAMIR et data.ameli (M€)**

| Rémunération | Open DAMIR (mois de traitement) | data.ameli (généralistes + spécialistes) | Écart (data.ameli − Open DAMIR) | Écart en % |
|---|---:|---:|---:|---:|
| Forfait patientèle médecin traitant, versé aux médecins (natures 1173) | 923,7 | 922,1 | −1,6 | −0,2 |
| Forfait structure médecin (natures 1178 et 1179) | 333,5 | 328,5 | −5,0 | −1,5 |
| ROSP versée aux médecins (natures 1145, 1146, 1180, 1181 : 303 M€ dont 7,2 M€ aux centres de santé) | 295,8 | 294,1 | −1,7 | −0,6 |

**Lecture.** Le recoupement avec Open DAMIR est le plus net : le forfait patientèle médecin traitant, le forfait structure et la ROSP des médecins libéraux de data.ameli retrouvent les natures de prestations d'Open DAMIR à 0,2 %, 1,5 % et 0,6 % près en 2024 (les deux sources peuvent dater les paiements différemment ; centres de santé exclus de data.ameli). Les deux sources reposent sur le SNDS et se confirment. **Confiance** : élevée. Le forfait structure de data.ameli (329 M€) est un forfait versé aux médecins ; il ne doit pas être confondu avec l'ACI MSP (181 M€ en 2024, Cour des comptes).

### 3.3 Aide à l'embauche d'assistants médicaux

Source : `contrats-aide-assistantsmed-annuelle`, ligne France entière (statut officiel pour le nombre de contrats et le taux). Le jeu ne donne aucun montant.

**Tableau 5 — Aide à l'embauche d'assistants médicaux : montant du modèle et contrats (data.ameli, France entière)**

| Ligne | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---:|---:|---:|---:|---:|
| Modèle, généralistes (M€) | 26 | 40 | 64 | 91 | 109 |
| Modèle, spécialistes (M€) | 6 | 10 | 20 | 36 | 47 |
| Modèle, total (M€) | 32 | 50 | 84 | 127 | 156 |
| Contrats d'aide à l'emploi (nombre, data.ameli) | 2 459 | 3 556 | 5 695 | 7 660 | 9 304 |
| Taux d'adhésion des généralistes (%, data.ameli) | 4,5 | 6,2 | 11,3 | 14,7 | 16,7 |
| Montant du modèle par contrat de fin d'année (k€) | 13,0 | 14,1 | 14,7 | 16,6 | 16,8 |

**Lecture.** Le nombre de contrats est multiplié par 3,8 de 2021 à 2025 ; le montant du modèle l'est par 4,9. Le montant par contrat de fin d'année augmente de 13,0 à 16,8 k€, ce qui reste cohérent avec des contrats à temps partiel, ouverts en cours d'année, ou des aides variables selon l'ancienneté (hypothèses non vérifiées). La page « Méthode » de l'Observatoire précise que l'indicateur dénombre les contrats d'aide conventionnelle à l'emploi d'un assistant médical signés avec l'Assurance Maladie, avec des données au 31 décembre (le dernier ajout, du 11 juin 2026, porte sur le 31 décembre 2025) : c'est un stock de fin d'année, non un flux. L'aide est ouverte aux médecins libéraux de secteur 1 ou de secteur 2 adhérents à l'Optam, hors radiologues, radiothérapeutes, stomatologues, anesthésistes, anatomo-cytopathologistes et médecins nucléaires, sous un seuil de patientèle « médecin traitant » (30e percentile national) ou pour les primo-installés et les médecins en situation de handicap ou d'ALD. L'objectif conventionnel est de 10 000 contrats en 2025 (9 304 constatés, soit 93 %), puis + 10 % par an. Les spécialistes éligibles sont donc dans le champ du modèle. Les montants conventionnels (plafonds par équivalent temps plein, quotité de temps de travail) n'ont pas été consultés : ils sont à vérifier avant tout calcul plus fin dans l'avenant à la convention médicale. Open DAMIR donne 135,1 M€ de remboursements de la nature d'aide à l'emploi des assistants en 2024 (nature 1088, rapprochement déduit : à confirmer auprès de la Cnam, `docs/recherche/verification-open-damir.md`), soit 17,6 k€ par contrat de fin d'année contre 16,6 k€ pour le modèle (127 M€, − 6 %). Le modèle comprend aussi des spécialistes (47 M€ en 2025), alors que le taux d'adhésion de data.ameli ne porte que sur les généralistes (hors MEP) : 4,5 % en 2021, 16,7 % en 2025 (17,1 % au 30 juin 2026 pour 9 987 contrats). **Confiance** : moyenne.

**Tableau 6 — Forfait médecin traitant des généralistes (hors MEP) rapporté à leur patientèle « médecin traitant » (estimation)**

| Ligne | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---:|---:|---:|---:|---:|
| Patients « médecin traitant » par généraliste (moyenne, data.ameli) | 1 001 | 1 014 | 1 025 | 1 033 | 1 033 |
| Généralistes libéraux hors MEP au 31 décembre (exclusif + mixte, data.ameli) | 52 291 | 52 169 | 51 930 | 51 775 | 52 452 |
| Patients « médecin traitant » estimés (millions, produit des deux lignes) | 52,3 | 52,9 | 53,2 | 53,5 | 54,2 |
| Forfait médecin traitant (M€, data.ameli) | 808,4 | 824,3 | 832,9 | 890,0 | 916,4 |
| Forfait par patient « médecin traitant » (€, estimation) | 15,4 | 15,6 | 15,6 | 16,6 | 16,9 |

**Lecture** (estimé). Le produit de la patientèle « médecin traitant » moyenne par le nombre de généralistes libéraux hors MEP donne 52 à 54 millions de patients ; le forfait médecin traitant (808 à 916 M€ pour les généralistes hors MEP) représente alors 15,4 à 16,9 € par patient. Ce ratio est un ordre de grandeur : la moyenne de la fiche et l'effectif au 31 décembre ne portent pas sur les mêmes professionnels. **Confiance** : faible.

### 3.4 Honoraires par profession

Source : `honoraires` (honoraires sans dépassement + dépassements, France entière). Modèle : financement de l'offreur par tous les financeurs. Le tableau 7 compare les montants bruts ; le tableau 8 retire du modèle les soins en centre de santé et la prise en charge des cotisations, que les honoraires des libéraux ne comprennent pas (méthode déjà suivie dans `data/organismes.json` pour 2025 ; soins en centre de santé de `docs/recherche/exercice-coordonne.md` § 1.2, estimés pour dentistes, infirmiers, sages-femmes et kinésithérapeutes avant 2025).

**Tableau 7 — Honoraires des libéraux (data.ameli, sans dépassement + dépassements) et offreurs du modèle, tous financeurs (M€)**

| Ligne | Série | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---:|---:|---:|---:|---:|
| Médecins généralistes | Modèle | 10 361 | 10 778 | 10 846 | 11 391 | 12 072 |
| Médecins généralistes | data.ameli | 9 845 | 9 639 | 9 566 | 10 059 | 10 558 |
| Médecins généralistes | Écart (modèle − data.ameli) | 516 | 1 139 | 1 279 | 1 332 | 1 514 |
| Médecins généralistes | Écart en % de data.ameli | +5,2 | +11,8 | +13,4 | +13,2 | +14,3 |
| Médecins spécialistes (dont imagerie) | Modèle | 14 168 | 14 862 | 15 796 | 16 783 | 17 545 |
| Médecins spécialistes (dont imagerie) | data.ameli | 17 625 | 18 126 | 19 398 | 20 456 | 21 512 |
| Médecins spécialistes (dont imagerie) | Écart (modèle − data.ameli) | −3 458 | −3 265 | −3 602 | −3 673 | −3 967 |
| Médecins spécialistes (dont imagerie) | Écart en % de data.ameli | −19,6 | −18,0 | −18,6 | −18,0 | −18,4 |
| Infirmiers | Modèle | 6 046 | 6 084 | 5 994 | 5 944 | 5 830 |
| Infirmiers | data.ameli | 9 745 | 9 863 | 9 809 | 10 318 | 10 516 |
| Infirmiers | Écart (modèle − data.ameli) | −3 700 | −3 778 | −3 815 | −4 373 | −4 687 |
| Infirmiers | Écart en % de data.ameli | −38,0 | −38,3 | −38,9 | −42,4 | −44,6 |
| Masseurs-kinésithérapeutes | Modèle | 5 235 | 5 472 | 5 906 | 6 399 | 6 696 |
| Masseurs-kinésithérapeutes | data.ameli | 5 983 | 6 128 | 6 575 | 6 989 | 7 323 |
| Masseurs-kinésithérapeutes | Écart (modèle − data.ameli) | −749 | −656 | −669 | −591 | −627 |
| Masseurs-kinésithérapeutes | Écart en % de data.ameli | −12,5 | −10,7 | −10,2 | −8,5 | −8,6 |
| Sages-femmes | Modèle | 501 | 537 | 572 | 652 | 696 |
| Sages-femmes | data.ameli | 483 | 513 | 545 | 613 | 666 |
| Sages-femmes | Écart (modèle − data.ameli) | 18 | 24 | 27 | 39 | 30 |
| Sages-femmes | Écart en % de data.ameli | +3,8 | +4,7 | +5,0 | +6,4 | +4,4 |
| Chirurgiens-dentistes | Modèle | 14 386 | 14 811 | 15 464 | 15 961 | 16 365 |
| Chirurgiens-dentistes | data.ameli | 11 316 | 11 428 | 11 838 | 12 156 | 12 529 |
| Chirurgiens-dentistes | Écart (modèle − data.ameli) | 3 070 | 3 382 | 3 626 | 3 805 | 3 836 |
| Chirurgiens-dentistes | Écart en % de data.ameli | +27,1 | +29,6 | +30,6 | +31,3 | +30,6 |
| Autres auxiliaires (orthophonistes, orthoptistes, pédicures-podologues) | Modèle | 3 332 | 3 574 | 3 865 | 4 223 | 4 436 |
| Autres auxiliaires (orthophonistes, orthoptistes, pédicures-podologues) | data.ameli | 1 318 | 1 346 | 1 472 | 1 602 | 2 139 |
| Autres auxiliaires (orthophonistes, orthoptistes, pédicures-podologues) | Écart (modèle − data.ameli) | 2 014 | 2 228 | 2 394 | 2 621 | 2 297 |
| Autres auxiliaires (orthophonistes, orthoptistes, pédicures-podologues) | Écart en % de data.ameli | +152,8 | +165,5 | +162,7 | +163,7 | +107,4 |

**Tableau 8 — Honoraires des libéraux : modèle ramené au champ des libéraux (total de l'offreur moins soins en centre de santé moins prise en charge des cotisations) et data.ameli (M€)**

| Ligne | Série | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---:|---:|---:|---:|---:|
| Médecins généralistes | Modèle | 9 310 | 9 574 | 9 672 | 10 097 | 10 724 |
| Médecins généralistes | data.ameli | 9 845 | 9 639 | 9 566 | 10 059 | 10 558 |
| Médecins généralistes | Écart (modèle − data.ameli) | −535 | −65 | 105 | 38 | 166 |
| Médecins généralistes | Écart en % de data.ameli | −5,4 | −0,7 | +1,1 | +0,4 | +1,6 |
| Médecins spécialistes (dont imagerie) | Modèle | 13 277 | 13 861 | 14 822 | 15 752 | 16 552 |
| Médecins spécialistes (dont imagerie) | data.ameli | 17 625 | 18 126 | 19 398 | 20 456 | 21 512 |
| Médecins spécialistes (dont imagerie) | Écart (modèle − data.ameli) | −4 349 | −4 266 | −4 576 | −4 704 | −4 960 |
| Médecins spécialistes (dont imagerie) | Écart en % de data.ameli | −24,7 | −23,5 | −23,6 | −23,0 | −23,1 |
| Infirmiers | Modèle | 5 606 | 5 646 | 5 593 | 5 534 | 5 473 |
| Infirmiers | data.ameli | 9 745 | 9 863 | 9 809 | 10 318 | 10 516 |
| Infirmiers | Écart (modèle − data.ameli) | −4 140 | −4 216 | −4 216 | −4 783 | −5 044 |
| Infirmiers | Écart en % de data.ameli | −42,5 | −42,8 | −43,0 | −46,4 | −48,0 |
| Masseurs-kinésithérapeutes | Modèle | 5 073 | 5 255 | 5 741 | 6 181 | 6 483 |
| Masseurs-kinésithérapeutes | data.ameli | 5 983 | 6 128 | 6 575 | 6 989 | 7 323 |
| Masseurs-kinésithérapeutes | Écart (modèle − data.ameli) | −911 | −873 | −834 | −809 | −840 |
| Masseurs-kinésithérapeutes | Écart en % de data.ameli | −15,2 | −14,2 | −12,7 | −11,6 | −11,5 |
| Sages-femmes | Modèle | 464 | 500 | 534 | 609 | 650 |
| Sages-femmes | data.ameli | 483 | 513 | 545 | 613 | 666 |
| Sages-femmes | Écart (modèle − data.ameli) | −19 | −13 | −11 | −4 | −16 |
| Sages-femmes | Écart en % de data.ameli | −3,8 | −2,5 | −2,0 | −0,7 | −2,5 |
| Chirurgiens-dentistes | Modèle | 12 023 | 12 235 | 12 715 | 13 021 | 13 309 |
| Chirurgiens-dentistes | data.ameli | 11 316 | 11 428 | 11 838 | 12 156 | 12 529 |
| Chirurgiens-dentistes | Écart (modèle − data.ameli) | 707 | 806 | 877 | 865 | 780 |
| Chirurgiens-dentistes | Écart en % de data.ameli | +6,2 | +7,1 | +7,4 | +7,1 | +6,2 |
| Autres auxiliaires (orthophonistes, orthoptistes, pédicures-podologues) | Modèle | 3 265 | 3 484 | 3 767 | 4 125 | 4 337 |
| Autres auxiliaires (orthophonistes, orthoptistes, pédicures-podologues) | data.ameli | 1 318 | 1 346 | 1 472 | 1 602 | 2 139 |
| Autres auxiliaires (orthophonistes, orthoptistes, pédicures-podologues) | Écart (modèle − data.ameli) | 1 947 | 2 138 | 2 296 | 2 523 | 2 198 |
| Autres auxiliaires (orthophonistes, orthoptistes, pédicures-podologues) | Écart en % de data.ameli | +147,7 | +158,8 | +156,0 | +157,5 | +102,8 |

**Lecture.** Une fois les centres de santé et les cotisations retirés, les honoraires des généralistes concordent (− 0,7 %, + 1,1 %, + 0,4 % et + 1,6 % de 2022 à 2025) ; l'écart de 2021 (− 5,4 %, soit 535 M€) correspond à l'ordre de grandeur des « autres actes techniques » de 2021 (476 M€ en 2021 contre 10 M€ en 2024 : hypothèse d'actes liés à la crise sanitaire, que la DREES classerait hors CSBM). Les sages-femmes concordent aussi (de − 0,7 % à − 3,8 %). Les spécialistes restent inférieurs de 23 % à 25 % : l'activité en clinique, que les honoraires comprennent (la page « Méthode » inclut dans l'exercice libéral l'exercice en établissement privé) et que les comptes de la santé classent en « cliniques privées » (6 084 M€ en 2025), explique l'écart (rapprochement de 2025 de `data/organismes.json`). Les chirurgiens-dentistes sont supérieurs de 6 % à 7 % dans le modèle, écart non expliqué (contrats de 91 à 195 M€ du modèle : environ 1 point ; le reste est inexpliqué). La page « Méthode » indique que les dentistes fixent librement leurs tarifs de prothèses et d'orthodontie : les dépassements (tableau 11) sont de l'ordre des honoraires sans dépassement, et les honoraires de data.ameli sont mesurés sur les seules prestations soumises au remboursement. **Les infirmiers sont inférieurs de 42 % à 48 % dans le modèle, les kinésithérapeutes de 11 % à 15 %** : c'est l'écart le plus important (3,4 à 4,2 Md€ de financement par la Sécurité sociale pour les infirmiers, 2021-2024). Les deux composantes (actes, déplacements) sont inférieures dans la même proportion (tableau 9), ce qui désigne une différence de périmètre plutôt qu'une erreur de montant. L'explication est documentée par l'autre session de recherche (`docs/recherche/verification-open-damir.md`, d'après la DREES, fiches 15 et 16 des comptes de la santé) : la DREES exclut de la CSBM les bilans de soins infirmiers, les soins aux patients dépendants et la kinésithérapie à domicile, classés en soins de longue durée, soit 5 257 M€ pour les infirmiers et 1 235 M€ pour les kinésithérapeutes en 2024 (officiel). Avec ces montants, le modèle du tableau 8 dépasse data.ameli de 4,6 % pour les infirmiers (5 534 + 5 257 = 10 791 M€ contre 10 318 M€) et de 6,1 % pour les kinésithérapeutes (6 181 + 1 235 = 7 416 M€ contre 6 989 M€) en 2024 (calculé) : les soins de longue durée de la DREES, qui couvrent tous les exécutants, sont un peu plus larges que les honoraires des seuls libéraux. Pour 2021-2023 et 2025, les montants par profession ne sont pas dans les extraits du dépôt ; la baisse de ces soins entre les éditions 2025 et 2026 des comptes de la santé (soins infirmiers en centre de santé : 193 M€ en 2024, environ 137 M€ en 2025, `docs/recherche/exercice-coordonne.md` § 3) va dans le même sens. **Confiance** : élevée pour les généralistes et les sages-femmes, moyenne pour les spécialistes, les infirmiers et les kinésithérapeutes (2024 seulement), faible pour les dentistes.

**Tableau 9 — Infirmiers : composantes (M€)**

| Ligne | Série | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---:|---:|---:|---:|---:|
| Actes (data.ameli) / soins infirmiers (modèle, tous financeurs) | Modèle | 4 545 | 4 569 | 4 508 | 4 414 | 4 316 |
| Actes (data.ameli) / soins infirmiers (modèle, tous financeurs) | data.ameli | 7 823 | 7 921 | 7 821 | 8 100 | 8 298 |
| Actes (data.ameli) / soins infirmiers (modèle, tous financeurs) | Écart (modèle − data.ameli) | −3 279 | −3 352 | −3 313 | −3 686 | −3 981 |
| Actes (data.ameli) / soins infirmiers (modèle, tous financeurs) | Écart en % de data.ameli | −41,9 | −42,3 | −42,4 | −45,5 | −48,0 |
| Indemnités de déplacement / frais de déplacement | Modèle | 1 149 | 1 157 | 1 126 | 1 203 | 1 147 |
| Indemnités de déplacement / frais de déplacement | data.ameli | 1 814 | 1 886 | 1 933 | 2 167 | 2 168 |
| Indemnités de déplacement / frais de déplacement | Écart (modèle − data.ameli) | −665 | −729 | −807 | −964 | −1 020 |
| Indemnités de déplacement / frais de déplacement | Écart en % de data.ameli | −36,7 | −38,7 | −41,7 | −44,5 | −47,1 |

**Tableau 10 — Autres auxiliaires médicaux : postes des comptes de la santé (tous financeurs, extrait DREES du dépôt) et honoraires data.ameli (M€)**

| Ligne | Série | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---:|---:|---:|---:|---:|
| Orthophonistes (p21230_p21433) | Modèle | 1 134 | 1 149 | 1 241 | 1 342 | 1 356 |
| Orthophonistes (p21230_p21433) | data.ameli | 1 090 | 1 102 | 1 203 | 1 285 | 1 325 |
| Orthophonistes (p21230_p21433) | Écart (modèle − data.ameli) | 44 | 47 | 38 | 57 | 31 |
| Orthophonistes (p21230_p21433) | Écart en % de data.ameli | +4,0 | +4,3 | +3,2 | +4,5 | +2,3 |
| Orthoptistes (p21240_p21434) | Modèle | 311 | 353 | 387 | 430 | 452 |
| Orthoptistes (p21240_p21434) | data.ameli | 174 | 181 | 196 | 224 | 238 |
| Orthoptistes (p21240_p21434) | Écart (modèle − data.ameli) | 136 | 172 | 191 | 207 | 214 |
| Orthoptistes (p21240_p21434) | Écart en % de data.ameli | +78,2 | +95,4 | +97,3 | +92,4 | +90,1 |
| Pédicures-podologues (p21250_p21435) | Modèle | 285 | 306 | 306 | 334 | 353 |
| Pédicures-podologues (p21250_p21435) | data.ameli | 54 | 64 | 72 | 93 | 575 |
| Pédicures-podologues (p21250_p21435) | Écart (modèle − data.ameli) | 231 | 243 | 234 | 241 | −222 |
| Pédicures-podologues (p21250_p21435) | Écart en % de data.ameli | +427,3 | +381,7 | +322,9 | +258,2 | −38,6 |
| Autres auxiliaires : psychologues, ergothérapeutes, psychomotriciens, diététiciens (p21260_p21436) | Modèle | 1 603 | 1 766 | 1 931 | 2 117 | 2 274 |

**Lecture.** Pour les orthophonistes, l'écart est de 2 % à 5 %. Pour les orthoptistes (+ 78 % à + 97 %), la page « Méthode » apporte le mécanisme : les « autres types d'honoraires » des médecins comprennent les actes de professionnels auxiliaires salariés (kinésithérapeutes, infirmiers, orthoptistes) ; ces actes sont donc comptés chez le médecin et non chez l'orthoptiste. Pour les pédicures-podologues (le modèle est cinq fois supérieur en 2021), la page indique que les honoraires de data.ameli sont incomplets jusqu'en 2024 (dispositifs médicaux comptés dans les remboursements d'assurés ; soins de pédicurie non remboursés absents) ; ils sont intégrés en 2025, ce qui renverse l'écart (575 M€ dans data.ameli contre 353 M€ dans le modèle ; les semelles relèvent vraisemblablement d'un autre poste des comptes de la santé, hypothèse). Le poste « autres auxiliaires » (psychologues, ergothérapeutes, psychomotriciens, diététiciens ; 1 603 M€ en 2021) n'a aucune contrepartie dans data.ameli. **Confiance** : faible.

**Tableau 11 — Dépassements d'honoraires des libéraux (data.ameli, M€) et taux rapporté aux honoraires sans dépassement (%)**

| Ligne | Série | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---:|---:|---:|---:|---:|
| Médecins généralistes | data.ameli | 162 | 158 | 168 | 188 | 166 |
| Médecins spécialistes | data.ameli | 3 284 | 3 520 | 3 964 | 4 357 | 4 704 |
| Chirurgiens-dentistes | data.ameli | 5 707 | 5 778 | 5 921 | 5 994 | 6 046 |
| Masseurs-kinésithérapeutes | data.ameli | 122 | 135 | 165 | 187 | 205 |

Taux de dépassement (dépassements / honoraires sans dépassement, %) : généralistes : 2021 1,7, 2022 1,7, 2023 1,8, 2024 1,9, 2025 1,6 ; spécialistes : 2021 22,9, 2022 24,1, 2023 25,7, 2024 27,1, 2025 28,0 ; dentistes : 2021 101,7, 2022 102,2, 2023 100,1, 2024 97,3, 2025 93,3 ; kinésithérapeutes : 2021 2,1, 2022 2,2, 2023 2,6, 2024 2,8, 2025 2,9.

**Lecture.** Les dépassements, absents du modèle, apportent un repère : 4 704 M€ pour les spécialistes en 2025 (+ 43 % depuis 2021 ; 28,0 % des honoraires sans dépassement), 6 046 M€ pour les chirurgiens-dentistes (93 % des honoraires sans dépassement, ce qui reflète des tarifs libres en prothèse), 166 M€ pour les généralistes. Ils sont financés par les organismes complémentaires et les ménages ; le modèle ne les isole pas. Les honoraires de data.ameli s'entendent comme la somme des rémunérations perçues (tarif conventionnel, dépassements, forfaits et aides conventionnelles) du 1er janvier au 31 décembre, et non comme des revenus (charges et cotisations non déduites). Statut officiel.

### 3.5 Dépenses remboursées par poste (« dépenses par pathologie »)

Source : `depenses`, ligne « Total consommants tous régimes », postes de soins de ville, d'hospitalisation et de prestations en espèces, 2021 à 2024 (statut officiel ; dépenses remboursées par l'ensemble des régimes, tous exécutants, sans distinction libéraux ou salariés). Modèle : financement par la Sécurité sociale. La dernière année publiée est 2024. La page « Méthode » précise que la cartographie porte sur les bénéficiaires de tous les régimes ayant eu recours à des soins remboursés (67,6 millions en 2024), que seules les dépenses individualisables (rattachables à un individu) sont retenues, et que chaque nouvelle version remplace la précédente (les versions successives ne sont pas comparables entre elles : les extraits du dépôt sont ceux de la version de juillet 2026).

**Tableau 12 — Dépenses remboursées par poste, tous régimes (data.ameli, « dépenses par pathologie », total des consommants) et financement par la Sécurité sociale du modèle (M€)**

| Ligne | Série | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---:|---:|---:|---:|---:|
| Généralistes (modèle : honoraires, hors forfaits et cotisations) | Modèle | 5 832 | 6 007 | 5 929 | 6 103 | 6 524 |
| Généralistes (modèle : honoraires, hors forfaits et cotisations) | data.ameli | 5 837 | 5 963 | 5 904 | 6 100 | — |
| Généralistes (modèle : honoraires, hors forfaits et cotisations) | Écart (modèle − data.ameli) | −5 | 44 | 25 | 2 | — |
| Généralistes (modèle : honoraires, hors forfaits et cotisations) | Écart en % de data.ameli | −0,1 | +0,7 | +0,4 | +0,0 | — |
| Autres spécialistes (modèle : honoraires + imagerie + forfaits techniques) | Modèle | 9 465 | 9 903 | 10 511 | 11 054 | 11 567 |
| Autres spécialistes (modèle : honoraires + imagerie + forfaits techniques) | data.ameli | 9 441 | 9 813 | 10 390 | 10 938 | — |
| Autres spécialistes (modèle : honoraires + imagerie + forfaits techniques) | Écart (modèle − data.ameli) | 24 | 90 | 121 | 116 | — |
| Autres spécialistes (modèle : honoraires + imagerie + forfaits techniques) | Écart en % de data.ameli | +0,3 | +0,9 | +1,2 | +1,1 | — |
| Infirmiers (modèle : tout le financement de l'offreur) | Modèle | 5 561 | 5 585 | 5 480 | 5 396 | 5 292 |
| Infirmiers (modèle : tout le financement de l'offreur) | data.ameli | 8 956 | 9 146 | 9 103 | 9 555 | — |
| Infirmiers (modèle : tout le financement de l'offreur) | Écart (modèle − data.ameli) | −3 395 | −3 561 | −3 623 | −4 159 | — |
| Infirmiers (modèle : tout le financement de l'offreur) | Écart en % de data.ameli | −37,9 | −38,9 | −39,8 | −43,5 | — |
| Kinésithérapie | Modèle | 3 616 | 3 788 | 4 047 | 4 363 | 4 528 |
| Kinésithérapie | data.ameli | 4 219 | 4 300 | 4 605 | 4 838 | — |
| Kinésithérapie | Écart (modèle − data.ameli) | −603 | −512 | −558 | −475 | — |
| Kinésithérapie | Écart en % de data.ameli | −14,3 | −11,9 | −12,1 | −9,8 | — |
| Sages-femmes | Modèle | 453 | 480 | 504 | 576 | 611 |
| Sages-femmes | data.ameli | 410 | 432 | 451 | 506 | — |
| Sages-femmes | Écart (modèle − data.ameli) | 43 | 48 | 54 | 70 | — |
| Sages-femmes | Écart en % de data.ameli | +10,5 | +11,2 | +11,9 | +13,8 | — |
| Soins dentaires | Modèle | 5 687 | 5 921 | 6 176 | 6 174 | 6 456 |
| Soins dentaires | data.ameli | 4 300 | 4 445 | 4 582 | 4 346 | — |
| Soins dentaires | Écart (modèle − data.ameli) | 1 387 | 1 476 | 1 593 | 1 829 | — |
| Soins dentaires | Écart en % de data.ameli | +32,3 | +33,2 | +34,8 | +42,1 | — |
| Autres paramédicaux | Modèle | 1 185 | 1 251 | 1 363 | 1 526 | 1 611 |
| Autres paramédicaux | data.ameli | 1 000 | 1 046 | 1 159 | 1 295 | — |
| Autres paramédicaux | Écart (modèle − data.ameli) | 185 | 205 | 204 | 231 | — |
| Autres paramédicaux | Écart en % de data.ameli | +18,5 | +19,6 | +17,6 | +17,8 | — |
| Biologie | Modèle | 3 446 | 3 422 | 3 612 | 3 459 | 3 360 |
| Biologie | data.ameli | 6 178 | 4 746 | 3 315 | 3 033 | — |
| Biologie | Écart (modèle − data.ameli) | −2 732 | −1 324 | 297 | 426 | — |
| Biologie | Écart en % de data.ameli | −44,2 | −27,9 | +8,9 | +14,1 | — |
| Transports | Modèle | 5 268 | 5 685 | 6 287 | 6 401 | 6 394 |
| Transports | data.ameli | 4 839 | 5 192 | 5 646 | 5 881 | — |
| Transports | Écart (modèle − data.ameli) | 429 | 492 | 641 | 519 | — |
| Transports | Écart en % de data.ameli | +8,9 | +9,5 | +11,3 | +8,8 | — |
| Indemnités journalières maladie et AT-MP (modèle : IJ du sous-objectif soins de ville) | Modèle | 13 845 | 14 969 | 15 811 | 17 083 | 17 913 |
| Indemnités journalières maladie et AT-MP (modèle : IJ du sous-objectif soins de ville) | data.ameli | 13 802 | 14 822 | 15 573 | 16 751 | — |
| Indemnités journalières maladie et AT-MP (modèle : IJ du sous-objectif soins de ville) | Écart (modèle − data.ameli) | 43 | 147 | 238 | 332 | — |
| Indemnités journalières maladie et AT-MP (modèle : IJ du sous-objectif soins de ville) | Écart en % de data.ameli | +0,3 | +1,0 | +1,5 | +2,0 | — |
| Hospitalisations tous secteurs (modèle : CHU, CH, ESPIC, cliniques) | Modèle | 97 720 | 102 533 | 109 075 | 112 211 | 115 291 |
| Hospitalisations tous secteurs (modèle : CHU, CH, ESPIC, cliniques) | data.ameli | 78 506 | 81 911 | 88 743 | 94 018 | — |
| Hospitalisations tous secteurs (modèle : CHU, CH, ESPIC, cliniques) | Écart (modèle − data.ameli) | 19 214 | 20 622 | 20 332 | 18 193 | — |
| Hospitalisations tous secteurs (modèle : CHU, CH, ESPIC, cliniques) | Écart en % de data.ameli | +24,5 | +25,2 | +22,9 | +19,4 | — |

Médicaments et autres produits de santé : data.ameli « Médicaments remboursés » (2021 : 27 552, 2022 : 29 265, 2023 : 29 371, 2024 : 30 651 M€) et « Autres produits de santé remboursés » (2021 : 7 797, 2022 : 8 052, 2023 : 8 407, 2024 : 8 886 M€) ; modèle, pharmacies d'officine, financement par la Sécurité sociale (2021 : 23 459, 2022 : 24 399, 2023 : 25 114, 2024 : 26 034 M€).

**Lecture.** Les concordances les plus fortes concernent les médecins : « Soins de généralistes remboursés » égale la ligne « honoraires » du modèle (5 832 contre 5 837 M€ en 2021 ; 6 103 contre 6 100 M€ en 2024), et « Soins autres spécialistes remboursés » égale la somme honoraires, imagerie et forfaits techniques (+ 0,3 % à + 1,2 %). La ligne « honoraires » du modèle étant calculée par différence (total de l'offreur moins les autres modes), ce recoupement conforte, en somme, les montants des forfaits, des contrats et des cotisations retranchés. Les indemnités journalières concordent à 0,3 % à 2,0 % près (la valeur de 2021 du modèle est celle du seul régime général, présentée comme borne basse dans `agregats.json` : le rapprochement ne la contredit pas, sans la confirmer). Écarts : infirmiers (− 38 % à − 44 %) et kinésithérapie (− 10 % à − 14 %), expliqués par les soins de longue durée (§ 3.4) ; soins dentaires (+ 32 % à + 42 %, en hausse ; pas d'explication, la baisse de 2024 des dépenses remboursées, de 4 582 à 4 346 M€, n'a pas de pendant dans le modèle) ; biologie (− 44 % en 2021 et − 28 % en 2022 : la page « Méthode » confirme qu'un nombre important de personnes sans pathologie ont réalisé des tests antigéniques ou se sont fait vacciner contre la Covid-19 en 2021 et, moins, en 2022, et que ces dépenses figurent dans la cartographie ; la DREES les classerait dans la prévention institutionnelle, 17,6 Md€ en 2021 contre 8,6 Md€ en 2024 ; puis + 9 % et + 14 % en 2023 et 2024, sans explication ; Open DAMIR donne au contraire une dépense de laboratoire supérieure de 9,8 % au modèle en 2024, ce qui indique que le poste « Biologie remboursée » de data.ameli est plus étroit) ; transports (+ 9 % à + 11 % : en 2024, les trajets du modèle sont à − 2,5 % de data.ameli ; le poste comprend en plus la garde ambulancière, 554 M€, et des aides, 114 M€) ; hospitalisations (+ 19 % à + 25 %, soit 18 à 21 Md€ : le modèle comprend des dotations qui ne sont pas des remboursements de séjours rattachables à un individu, MIGAC, urgences, forfaits annuels et IFAQ, soit 12,7 Md€ en 2021 et 14,7 Md€ en 2024 pour les trois secteurs publics et ESPIC ; la page « Méthode » confirme que seules les dépenses individualisables sont retenues ; reste 3,5 à 7,2 Md€ selon l'année, d'origine inconnue). Médicaments : les dépenses remboursées de data.ameli (30 651 M€ en 2024) dépassent de 17,7 % l'offreur « Pharmacies d'officine » (26 034 M€) ; l'autre session de recherche note que les remises sur les médicaments (5 192 M€ en 2024) ne sont pas déduites des remboursements (`docs/recherche/verification-open-damir.md`) : en les ajoutant, le modèle atteint 31 226 M€, soit + 1,9 % de data.ameli (calculé, ordre de grandeur : le poste du modèle comprend aussi les honoraires de dispensation). Les « autres produits de santé remboursés » (8 886 M€ en 2024) ne sont pas rapprochés. **Confiance** : élevée (généralistes, spécialistes, indemnités journalières), moyenne (infirmiers et kinésithérapie en 2024, médicaments, transports, hospitalisations), faible (biologie, soins dentaires).

### 3.6 Effectifs

Source : `demographie-exercices-liberaux` (libéraux exclusifs et mixtes au 31 décembre, France entière, statut officiel). Modèle : `perspective.json`, effectifs de la DREES au 1er janvier (répertoire RPPS), exercice libéral exclusif ou mixte. Pour rapprocher les dates, la ligne « 31 décembre N − 1 » correspond au 1er janvier N.

**Tableau 13 — Effectifs : DREES (RPPS, au 1er janvier de l'année N ; modèle) et Cnam (libéraux ayant perçu au moins 1 € d'honoraires, au 31 décembre de l'année N − 1 puis N)**

| Profession | Série | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---:|---:|---:|---:|---:|
| Généralistes | DREES, libéral exclusif (modèle) | 57 533 | 57 033 | 56 738 | 55 747 | 55 841 |
| Généralistes | DREES, libéral exclusif + mixte (modèle) | 65 898 | 65 470 | 65 305 | 65 055 | 65 537 |
| Généralistes | Cnam au 31 décembre N − 1, exclusif | 53 343 | 52 694 | 52 294 | 51 751 | 51 382 |
| Généralistes | Cnam au 31 décembre N − 1, exclusif + mixte | 57 947 | 57 156 | 56 606 | 55 979 | 55 546 |
| Généralistes | Cnam au 31 décembre N, exclusif + mixte | 57 156 | 56 606 | 55 979 | 55 546 | 56 005 |
| Spécialistes | DREES, libéral exclusif (modèle) | 42 895 | 43 066 | 43 679 | 44 370 | 44 898 |
| Spécialistes | DREES, libéral exclusif + mixte (modèle) | 62 000 | 62 040 | 62 822 | 64 182 | 64 961 |
| Spécialistes | Cnam au 31 décembre N − 1, exclusif | 38 325 | 38 569 | 39 180 | 39 942 | 40 650 |
| Spécialistes | Cnam au 31 décembre N − 1, exclusif + mixte | 55 167 | 55 021 | 55 378 | 55 911 | 56 613 |
| Spécialistes | Cnam au 31 décembre N, exclusif + mixte | 55 021 | 55 378 | 55 911 | 56 613 | 57 346 |
| Masseurs-kinésithérapeutes | DREES, libéral exclusif (modèle) | 76 004 | 78 047 | 81 000 | 83 869 | 87 044 |
| Masseurs-kinésithérapeutes | DREES, libéral exclusif + mixte (modèle) | 78 363 | 80 417 | 83 487 | 86 574 | 89 817 |
| Masseurs-kinésithérapeutes | Cnam au 31 décembre N − 1, exclusif | 69 725 | 71 428 | 73 612 | 76 797 | 80 093 |
| Masseurs-kinésithérapeutes | Cnam au 31 décembre N − 1, exclusif + mixte | 71 831 | 73 457 | 75 610 | 78 769 | 82 101 |
| Masseurs-kinésithérapeutes | Cnam au 31 décembre N, exclusif + mixte | 73 457 | 75 610 | 78 769 | 82 101 | 84 528 |
| Sages-femmes | DREES, libéral exclusif (modèle) | 5 471 | 5 915 | 6 219 | 6 352 | 6 593 |
| Sages-femmes | DREES, libéral exclusif + mixte (modèle) | 7 929 | 8 347 | 8 694 | 8 959 | 9 207 |
| Sages-femmes | Cnam au 31 décembre N − 1, exclusif | 5 466 | 5 814 | 6 249 | 6 525 | 6 721 |
| Sages-femmes | Cnam au 31 décembre N − 1, exclusif + mixte | 6 798 | 7 223 | 7 692 | 7 975 | 8 190 |
| Sages-femmes | Cnam au 31 décembre N, exclusif + mixte | 7 223 | 7 692 | 7 975 | 8 190 | 8 490 |
| Chirurgiens-dentistes | DREES, libéral exclusif (modèle) | 34 010 | 34 246 | 34 524 | 34 447 | 35 464 |
| Chirurgiens-dentistes | DREES, libéral exclusif + mixte (modèle) | 36 895 | 37 235 | 37 646 | 37 652 | 39 136 |
| Chirurgiens-dentistes | Cnam au 31 décembre N − 1, exclusif | 35 482 | 35 725 | 36 007 | 36 334 | 36 947 |
| Chirurgiens-dentistes | Cnam au 31 décembre N − 1, exclusif + mixte | 37 188 | 37 458 | 37 817 | 38 281 | 39 126 |
| Chirurgiens-dentistes | Cnam au 31 décembre N, exclusif + mixte | 37 458 | 37 817 | 38 281 | 39 126 | 40 149 |
| Infirmiers (Cnam seul : aucun effectif infirmier dans le modèle) | Cnam au 31 décembre N, exclusif + mixte | 99 099 | 99 506 | 99 472 | 99 023 | 99 435 |

**Lecture.** La DREES compte plus de praticiens que la Cnam : pour les exercices libéral exclusif et mixte réunis, la Cnam (au 31 décembre N − 1) est inférieure de 12 % à 15 % pour les généralistes, de 11 % à 13 % pour les spécialistes, de 8 % à 9 % pour les kinésithérapeutes, de 11 % à 14 % pour les sages-femmes, et supérieure de 0 % à 2 % pour les chirurgiens-dentistes. Ces écarts tiennent vraisemblablement au champ de la Cnam, que la page « Méthode » précise : au moins un euro d'honoraires perçu dans l'année (les praticiens inscrits sans activité facturée ne sont pas comptés), remplaçants non décomptés (leur activité est comptée chez le remplacé), effectif compté au lieu du cabinet principal, et, pour l'exercice mixte, seule la partie libérale (les praticiens hospitaliers en activité libérale à l'hôpital sont comptés en « mixte »). Les remplaçants sont vraisemblablement comptés par le répertoire RPPS de la DREES (hypothèse). Ils ne signalent pas une erreur du modèle. Les tendances concordent (généralistes en baisse, kinésithérapeutes et sages-femmes en hausse). Les infirmiers n'ont pas d'effectif dans le modèle (« données RPPS jugées de qualité insuffisante ») : data.ameli en publie un, 99 099 en 2021 et 99 435 en 2025 (libéraux exclusifs et mixtes, au moins un euro d'honoraires), à employer avec son propre champ. **Confiance** : élevée pour les tendances, moyenne pour les niveaux.

### 3.7 Prescriptions des médecins libéraux

Source : `prescriptions`, ligne « Ensemble des médecins », France entière (statut officiel). La page « Méthode » précise la base : le montant des prescriptions est la **base de remboursement** (tarif conventionnel) des prescriptions exécutées, soit la part remboursée, la participation forfaitaire ou la franchise et le ticket modérateur, et non le montant remboursé. Cela explique que les montants de kinésithérapie prescrits (4 537 M€ en 2021) dépassent le total remboursé de la profession (4 219 M€) et en représentent 73 % à 76 % des honoraires. Le poste « médicaments » comprend les honoraires de dispensation des pharmaciens ; les actes de radiologie ne sont pas identifiés (le radiologue est considéré comme prescripteur de ses examens) ; les indemnités journalières excluent la maternité et la paternité.

**Tableau 14 — Prescriptions des médecins libéraux (data.ameli, montants en M€) et honoraires des libéraux qui exécutent la prescription (data.ameli, M€)**

| Poste de prescription | Série | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---|---:|---:|---:|---:|---:|
| Soins infirmiers | Montant prescrit | 5 402 | 5 520 | 5 599 | 5 818 | 5 855 |
| Soins infirmiers | Honoraires de la profession | 9 745 | 9 863 | 9 809 | 10 318 | 10 516 |
| Soins infirmiers | Part prescrite par les médecins libéraux (%) | 55 | 56 | 57 | 56 | 56 |
| Kinésithérapie | Montant prescrit | 4 537 | 4 609 | 4 905 | 5 161 | 5 341 |
| Kinésithérapie | Honoraires de la profession | 5 983 | 6 128 | 6 575 | 6 989 | 7 323 |
| Kinésithérapie | Part prescrite par les médecins libéraux (%) | 76 | 75 | 75 | 74 | 73 |
| Transports des malades | Montant prescrit | 1 795 | 1 862 | 1 919 | 1 982 | 1 921 |
| Biologie | Montant prescrit | 4 820 | 4 279 | 3 857 | 3 665 | 3 477 |
| Médicaments | Montant prescrit | 17 752 | 18 516 | 18 927 | 19 520 | 20 264 |

**Lecture.** Les médecins libéraux prescrivent 62,1 Md€ en 2025 (indemnités journalières 14,6 ; médicaments 20,3 ; dispositifs médicaux 7,2 ; soins infirmiers 5,9 ; kinésithérapie 5,3 ; biologie 3,5 ; transports 1,9 ; autres 3,4), soit une lecture par prescripteur que le modèle n'a pas. La base de remboursement n'étant pas le financement de la Sécurité sociale, ces montants ne servent pas de contrôle des financements du modèle : ils complètent seulement. Les soins infirmiers prescrits (55 % à 57 % des honoraires des infirmiers) indiquent que près de la moitié de l'activité infirmière n'est pas prescrite par un médecin libéral (prescripteurs hospitaliers, actes sans prescription : hypothèses ; le ratio est calculé sur la même base de remboursement que les honoraires). La baisse de la biologie (4 820 M€ en 2021, 3 477 M€ en 2025) suit vraisemblablement la fin des tests de dépistage de la Covid-19. **Confiance** : moyenne (base de remboursement précisée par la page « Méthode »).

### 3.8 Optam, secteurs conventionnels et service d'accès aux soins

**Tableau 15 — Médecins spécialistes libéraux par secteur conventionnel au 31 décembre (data.ameli) ; adhérents à l'Optam ; couverture du service d'accès aux soins (SAS)**

| Ligne | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---:|---:|---:|---:|---:|
| Spécialistes, conventionnés de secteur 1 | 26 510 | 25 870 | 25 130 | 24 465 | 23 847 |
| Spécialistes, conventionnés de secteur 2 ayant adhéré à l'Optam/Optam-CO | 13 044 | 13 845 | 14 742 | 15 833 | 14 131 |
| Spécialistes, conventionnés de secteur 2 n'ayant pas adhéré à l'Optam/Optam-CO | 15 243 | 15 447 | 15 824 | 16 095 | 19 149 |
| Spécialistes, non conventionnés | 224 | 216 | 215 | 220 | 219 |
| Ensemble des médecins : adhérents Optam / Optam-ACO | 14 948 | 15 554 | 16 293 | 17 293 | 15 461 |
| Ensemble des médecins : taux d'adhésion des médecins de secteur 2 éligibles (%) | 51,8 | 52,6 | 52,0 | 52,7 | 44,5 |
| Spécialistes : taux de dépassement, secteur 2, ensemble (%) | 46,0 | 46,7 | 48,1 | 49,1 | 49,1 |
| Spécialistes : taux de dépassement, secteur 2, adhérents à l'Optam (%) | 26,1 | 27,1 | 28,5 | 29,7 | 27,1 |
| Spécialistes : taux de dépassement, secteur 2, non adhérents (%) | 69,0 | 70,4 | 72,9 | 75,4 | 70,5 |
| Population couverte par le SAS (%) | 29,3 | 35,2 | 78,5 | 96,5 | 98,5 |

**Lecture.** Les spécialistes de secteur 1 diminuent (26 510 puis 23 847 de 2021 à 2025) ; les adhérents à l'Optam augmentent jusqu'en 2024 (14 948 puis 17 293 médecins) avant une rupture en 2025 (15 461 ; taux de 44,5 % contre 52,7 %) dont les fiches ne donnent pas la cause. La page « Méthode » de l'Observatoire rappelle que l'Optam-ACO a été étendue aux anesthésistes par la convention de 2024 et que l'éligibilité suppose un taux de dépassement de l'année précédente au plus égal à 100 % (et, pour l'Optam-ACO, au moins 50 actes de chirurgie ou d'anesthésie) ; la baisse de 2025 touche surtout les chirurgiens (3 785 puis 3 018 adhérents) et les anesthésistes-réanimateurs (1 288 puis 1 007), ce qui évoque un changement des conditions d'éligibilité (hypothèse, non confirmée par la page). Le taux d'adhésion est calculé parmi les médecins de secteur 2 éligibles. Le jeu `honoraires` publie en outre le taux de dépassement des spécialistes de secteur 2 selon l'adhésion à l'Optam : 46,0 % en 2021 et 49,1 % en 2025 pour l'ensemble du secteur 2, 26,1 % puis 27,1 % pour les adhérents (29,7 % en 2024), 69,0 % puis 70,5 % pour les non-adhérents (75,4 % en 2024) ; cette série est le seul lien chiffré entre l'Optam et les dépassements (§ 3.4). La couverture du service d'accès aux soins passe de 29,3 % à 98,5 % de la population (déploiement par département selon le ministère de la santé, population couverte calculée avec l'Insee : ce qui lève l'incohérence de la fiche, § 1.2). Ces jeux ne portent aucun montant ; le modèle n'a pas d'équivalent. Statut officiel.

### 3.9 Dépenses liées aux risques professionnels (AT-MP)

Source : `risques-professionnels-depenses-par-poste-maj` (régime général : salariés et entreprises, assurance volontaire AT-MP, certains agents publics ; sont exclus les régimes agricoles, la fonction publique et les indépendants non assurés). Licence non déclarée : le fichier n'est pas repris dans le dépôt ; les valeurs ci-dessous sont lues dans l'export du 8 décembre 2026 (empreinte dans `catalogue.tsv`). Montants en M€, tous risques confondus (accidents du travail, accidents de trajet, maladies professionnelles).

**Tableau 16 — Dépenses du régime général au titre des risques professionnels, par poste (data.ameli, M€)**

| Poste | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---:|---:|---:|---:|---:|
| Frais de santé (frais médicaux, pharmacie, hospitalisation) | 585,0 | 575,5 | 783,4 | 785,3 | 787,7 |
| Indemnités journalières | 3 748,8 | 3 988,7 | 4 336,5 | 4 795,9 | 5 302,4 |
| Indemnités en capital, rentes, capital décès | 3 835,0 | 3 817,2 | 3 880,6 | 4 386,2 | 4 463,9 |
| Tous postes | 8 168,9 | 8 381,3 | 9 000,6 | 9 967,4 | 10 554,0 |

**Lecture.** Le modèle n'a pas de branche AT-MP : `data/organismes.json` précise que la branche maladie ne comprend pas les prestations AT-MP, alors que la CSBM financée par la Sécurité sociale comprend les soins pris en charge au titre des AT-MP. La page « Méthode » précise que ces dépenses sont celles imputées aux comptes employeurs pour établir les taux de cotisation AT-MP des entreprises du régime général, en trois postes (frais de santé, indemnités journalières, indemnités en capital, rentes et capital décès) : ce n'est pas l'ensemble des dépenses de la branche. Les frais de santé (585 à 788 M€) donnent donc une borne basse de cette composante. Les indemnités journalières AT-MP (3 749 M€ en 2021, 5 302 M€ en 2025) sont comprises dans les indemnités journalières remboursées (13 802 M€ en 2021 dans `depenses`) : environ 27 %. Les seize jeux « risques professionnels » ne contiennent aucun autre montant en euros. **Confiance** : moyenne (champ du régime général seul).

### 3.10 Dépenses par pathologie

**Tableau 17 — Dépenses remboursées tous régimes par groupe de pathologies, traitements chroniques et épisodes de soins (data.ameli, Md€) et effectif de patients en 2024 (millions)**

| Groupe | 2021 | 2022 | 2023 | 2024 | Patients 2024 (M) |
|---|---:|---:|---:|---:|---:|
| Total consommants tous régimes | 186,9 | 193,8 | 202,2 | 212,6 | 67,61 |
| Hospitalisations hors pathologies repérées (avec ou sans … | 38,8 | 40,8 | 44,5 | 47,1 | 10,59 |
| Cancers | 23,2 | 24,7 | 27,1 | 29,3 | 3,58 |
| Maladies cardioneurovasculaires | 20,3 | 21,0 | 22,3 | 23,5 | 5,64 |
| Maladies psychiatriques | 17,4 | 18,5 | 19,5 | 20,3 | 2,99 |
| Pas de pathologie repérée, traitement, maternité, hospitalisation … | 14,9 | 14,6 | 13,7 | 14,0 | 35,87 |
| Diabète | 9,8 | 10,4 | 10,9 | 11,5 | 4,47 |
| Maternité (avec ou sans pathologies) | 9,1 | 9,1 | 9,1 | 9,4 | 1,09 |
| Maladies neurologiques | 7,9 | 8,1 | 8,6 | 9,1 | 1,92 |
| Maladies inflammatoires ou rares ou infection VIH | 7,0 | 7,8 | 8,4 | 8,9 | 1,54 |
| Traitements psychotropes (hors pathologies) | 7,8 | 8,1 | 8,2 | 8,8 | 5,86 |
| Traitements du risque vasculaire (hors pathologies) | 6,5 | 6,8 | 7,1 | 7,4 | 9,03 |
| Soins courants | 7,4 | 7,2 | 6,2 | 6,0 | 0,00 |
| Insuffisance rénale chronique terminale | 4,3 | 4,4 | 4,6 | 4,8 | 0,10 |
| Maladies respiratoires chroniques (hors mucoviscidose) | 3,8 | 4,2 | 4,4 | 4,7 | 4,23 |
| Affections de longue durée (dont 31 et 32) pour d'autres causes | 3,7 | 3,8 | 4,0 | 4,2 | 1,72 |
| Maladies du foie ou du pancréas (hors mucoviscidose) | 1,4 | 1,4 | 1,5 | 1,5 | 0,61 |
| Traitements antalgiques ou anti-inflammatoires (hors pathologies, … | 1,4 | 1,6 | 1,5 | 1,5 | 1,05 |
| Hospitalisation pour Covid-19 | 2,3 | 1,4 | 0,6 | 0,4 | 0,08 |

**Lecture.** Les montants sont exclusifs : chaque euro est affecté à un seul groupe, et la somme des groupes, avec la ligne « Soins courants », égale le total. Les patients ne le sont pas : une personne compte dans chacun de ses groupes (en 2024, 90,4 millions de présences dans les groupes pour 67,6 millions de personnes, calculé ; correction du 10 décembre 2026, voir `docs/recherche/pathologies.md` § 5). Le jeu donne aussi, par groupe, les dépenses de soins de ville, d'hospitalisation et de prestations en espèces, avec le nombre de recourants et le montant moyen. Le modèle n'a pas de lecture par pathologie : data.ameli pourrait en fournir une, tous régimes, de 2015 à 2024, sans lien direct avec les offreurs. Le total remboursé (212,6 Md€ en 2024 : 94,0 d'hospitalisation, 86,4 de soins de ville et 32,2 de prestations en espèces) n'est pas un agrégat des comptes de la santé : il ne recouvre ni la CSBM ni l'ONDAM (256,4 Md€ réalisés en 2024). Statut officiel.

## 4. Maisons de santé, CPTS, centres de santé

Recherche faite dans les titres, descriptions, champs et valeurs des 51 jeux : aucun ne contient les termes « MSP », « maison de santé », « SISA », « CPTS », « centre de santé », « exercice coordonné » ni « ACI ». Le seul terme voisin est « forfait structure » (`honoraires-detailles`), forfait versé aux médecins libéraux (ses critères d'attribution n'ont pas été consultés), retrouvé à 1,5 % près dans les natures de prestations d'Open DAMIR (§ 3.2). Le champ des jeux, limité aux libéraux ayant perçu au moins un euro d'honoraires, exclut par construction :

- l'ACI MSP, versé à la structure (la SISA) : 125 M€ en 2022, 153 M€ en 2023, 181 M€ en 2024 selon les rapports et la Cour des comptes ;
- l'ACI CPTS (183,1 M€ en 2024 dans Open DAMIR) ;
- l'accord national des centres de santé et les soins des salariés des centres.

Ce que data.ameli apporte indirectement : (1) la part de l'activité des libéraux qui relève de leur forfait structure (329 M€) et de leurs « autres forfaits » (généralistes : 216 M€ en 2021, 391 M€ en 2025 ; spécialistes : 190 à 267 M€) ; (2) un moyen de borner, par différence, ce que le modèle range en « contrats » au-delà de ce que touchent les libéraux (écarts du tableau 3 : de 64 à 296 M€ selon l'année, en additionnant infirmiers, kinésithérapeutes, sages-femmes et dentistes), à rapprocher des « contrats et assimilés » des centres de santé (110 à 174 M€ de 2021 à 2023) ; (3) l'effectif de libéraux (exclusifs, mixtes) qui permet de calculer des ratios par professionnel hors structures. L'exercice coordonné reste à chiffrer par Open DAMIR et les rapports de la Cnam (§ 8 et § 9 de la note `docs/recherche/exercice-coordonne.md`).

## 5. Propositions (sans modification de `data/` dans cette session)

1. **Étendre le rapprochement des honoraires** (`data/organismes.json`, ensembles à ajouter ou à compléter) aux infirmiers, kinésithérapeutes, sages-femmes, chirurgiens-dentistes et autres auxiliaires, avec le champ du tableau 8 ; source `ameli_honoraires` étendue à l'extrait `sources/data-ameli/extraits/honoraires-france-2021-2025-toutes-professions.csv` (mêmes valeurs que l'extrait existant pour les médecins, vérifiées : 140 lignes identiques). Statut calculé. Pour les infirmiers et les kinésithérapeutes, présenter l'écart de champ nommé (soins de longue durée : 5 257 et 1 235 M€ en 2024), proposé aussi par `docs/recherche/verification-open-damir.md` ; relever les montants de 2021-2023 et 2025 dans les fiches 15 et 16 des comptes de la santé. Aucune correction des montants du modèle n'est nécessaire.
2. **Citer `depenses` comme contrôle de la ligne « honoraires »** des généralistes et des spécialistes (nouvelle source `ameli_depenses`) : l'écart est inférieur à 1,3 % de 2021 à 2024 (tableau 12). Statut inchangé (calculé) ; la mention renforce la confiance.
3. **Faire vérifier par la DREES** : (a) le forfait médecin traitant des généralistes de 2023 (973 M€ contre 857 M€ dans data.ameli) ; (b) le forfait médecin traitant des spécialistes de 2021 à 2023 (30 à 32 M€ contre 7 M€) ; (c) les contrats des chirurgiens-dentistes (91 à 195 M€ contre 15 à 20 M€ de 2021 à 2024), avec ceux des infirmiers (116 contre 48 M€ en 2024).
4. **Repères à afficher dans les fiches**, sans effet sur les totaux (statut officiel, source Cnam, champ des libéraux) : dépassements d'honoraires (spécialistes, dentistes, généralistes, kinésithérapeutes ; tableau 11) ; nombre de contrats d'assistants médicaux et taux d'adhésion (tableau 5) ; adhérents à l'Optam (tableau 15, avec la rupture de 2025) ; effectif des infirmiers libéraux (99 099 en 2021, 99 435 en 2025), clairement présenté comme celui de la Cnam, car la DREES n'en publie pas.
5. **Ne rien chercher de plus dans data.ameli pour l'exercice coordonné** : le champ l'exclut (§ 4). L'effort porte sur Open DAMIR et les rapports de la Cnam.
6. **Idées à arbitrer** : une lecture par prescripteur (tableau 14, en base de remboursement) ; une lecture par pathologie (tableau 17) ; une branche AT-MP (§ 3.9), après vérification de la licence des jeux de risques professionnels.

## 6. Ce que disent les pages « Méthode » du site

Les pages « Méthode » du site (consultées le 8 décembre 2026 ; quatre pages : professionnels de santé libéraux, pathologies, accès aux soins, risques professionnels) donnent des définitions qui expliquent une grande partie des écarts du § 3. Statut : officiel pour la définition ; l'effet sur le rapprochement est calculé ou estimé comme indiqué au § 3. Le texte des pages n'est pas repris.

| Point de méthode | Ce que dit la page | Écart ou choix du § 3 concerné |
|---|---|---|
| Source et régimes | Démographie, honoraires et prescriptions viennent de la base individuelle des professionnels « Amos » inter-régimes ; la patientèle du DCIR (tous régimes). | Les montants de data.ameli sont tous régimes : rapprochement avec le modèle tous financeurs correct (tableaux 7 et 8). |
| Honoraires | Somme des rémunérations perçues (tarif conventionnel, dépassements, forfaits et aides conventionnelles), du 1er janvier au 31 décembre ; non des revenus. Seules les prestations soumises au remboursement sont connues. Les « honoraires sans dépassement » sont au tarif conventionnel, base de remboursement. | Cotisations prises en charge absentes de data.ameli (tableau 8) ; actes non remboursables absents, sauf une part en « autres types d'honoraires ». |
| Champ libéral | L'exercice libéral comprend les cabinets, les MSP et l'exercice en établissement privé. | Activité en clinique comprise : explique l'écart des spécialistes (− 23 %, tableau 8). Les professionnels des MSP sont des libéraux ; leur ACI, versé à la SISA, n'est pas dans leurs honoraires (§ 4). |
| Effectifs | Actifs au 31 décembre, au moins un euro d'honoraires ; remplaçants non décomptés ; comptés au cabinet principal ; mixte = partie libérale seule, praticiens hospitaliers en activité libérale compris. | Écarts d'effectifs avec la DREES (tableau 13). |
| Rémunérations forfaitaires | Permanence des soins (régulation, gardes, astreintes), ROSP, forfait structure, forfait patientèle médecin traitant, primes Optam, aide aux assistants médicaux, aides à l'installation. « Autres forfaits » : notamment prime Optam et permanence des soins ambulatoire. Détail publié pour les généralistes (MEP compris) et les pédiatres, en pratique aussi pour l'ensemble des spécialistes. | Comparaison à faire permanence des soins comprise : écart de 10 % à 20 % des généralistes, en partie dû aux modes versés à des structures (tableau 1). |
| Forfaits des auxiliaires, sages-femmes, dentistes | Surtout forfait d'aide à la modernisation et à l'informatisation du cabinet, contrats incitatifs à l'installation, article 51, vacations, gardes dentaires. | Faibles montants de data.ameli ; contrats des dentistes du modèle non retrouvés (tableau 3). |
| Activité payée forfaitairement | Classée dans les honoraires liés aux actes (forfaits d'IVG, d'urgence, télésurveillance). | Pas de contrepartie aux forfaits techniques du modèle dans les rémunérations forfaitaires (tableau 2). |
| Autres types d'honoraires | Cures thermales, certains actes non remboursables et, pour les médecins, les actes des professionnels auxiliaires salariés (kinésithérapeutes, infirmiers, orthoptistes). | Écart des orthoptistes (tableau 10). |
| Pédicures-podologues | Honoraires incomplets jusqu'en 2024 (dispositifs médicaux dans les remboursements d'assurés ; soins non remboursés absents) ; intégrés à partir de 2025. | Rupture de 2025 et écart de 2021-2024 (tableau 10). |
| Prescriptions | Base de remboursement des prescriptions exécutées (part remboursée, participation forfaitaire ou franchise, ticket modérateur) ; médicaments avec honoraires de dispensation ; radiologie non identifiée ; indemnités journalières hors maternité et paternité. | Montants non comparables au financement de la Sécurité sociale (tableau 14). |
| Patientèle | File active : patients uniques vus dans l'année ; patientèle « médecin traitant » : nombre moyen de patients déclarés, vus ou non, tous régimes. | Estimation du forfait par patient (tableau 6) : moyenne par professionnel, ordre de grandeur. |
| Assistants médicaux | Contrats d'aide signés avec l'Assurance Maladie au 31 décembre ; éligibilité (secteur 1 ou secteur 2 Optam, seuil de patientèle) ; objectif de 10 000 contrats en 2025. | Stock de fin d'année : montant par contrat (tableau 5). |
| Optam | Adhérents au 31 décembre ; éligibilité (taux de dépassement de l'année précédente au plus égal à 100 %) ; Optam-ACO étendue aux anesthésistes en 2024. | Baisse de 2025 non expliquée (tableau 15). |
| Cartographie des pathologies | Tous régimes, 67,6 millions de bénéficiaires en 2024 ; seules les dépenses individualisables ; tests et vaccins de la Covid-19 de 2021-2022 compris ; prestations en espèces avec maternité, invalidité, rentes ; chaque version remplace la précédente. | Hospitalisations sans dotations (+ 19 % à + 25 %), biologie de 2021-2022, versions (tableau 12). |
| Risques professionnels | Dépenses imputées aux comptes employeurs du régime général pour fixer les taux AT-MP, en trois postes ; données de dépenses non déclinées par secteur. | Borne basse, non la branche entière (tableau 16). |
| Service d'accès aux soins | Déploiement par département : ministère de la santé ; population couverte : Insee. | Incohérence de la fiche (§ 1.2) levée. |

**Non expliqué par les pages.** Baisse de l'Optam en 2025 ; saut de 2023 des frais de santé AT-MP ; contrats des chirurgiens-dentistes du modèle (91 à 195 M€) ; forfait médecin traitant de 2023 des généralistes et de 2021 à 2023 des spécialistes ; soins dentaires remboursés (+ 32 % à + 42 % dans le modèle) ; biologie de 2023 et 2024 ; rupture des sous-catégories d'actes de `honoraires-detailles` de 2021-2022 et de 2025 (§ 1.4). Les pages ne donnent pas non plus la date de rattachement d'un montant à une année.

## 7. Points à faire valider et limites

- **Pages « Méthode »** : consultées (§ 6) ; elles ne donnent ni la date retenue pour rattacher un montant à une année (date de soins ou de remboursement : les honoraires sont « mesurés du 1er janvier au 31 décembre »), ni le traitement détaillé des centres de santé. Les documents PDF qu'elles citent (composition des postes de dépenses de la cartographie, méthode détaillée d'affectation des dépenses, composition de la population, tableaux Excel) n'ont pas été consultés : ils préciseraient notamment le contenu des postes « soins infirmiers », « soins dentaires » et « biologie » du tableau 12.
- **Licences** : ODbL pour 27 jeux (réutilisation libre avec mention de la source et partage dans les mêmes conditions) ; aucune licence déclarée pour 24 jeux. Les dix extraits conservés proviennent de jeux ODbL. La licence ODbL impose le partage dans les mêmes conditions de toute base dérivée : à faire valider par un juriste avant toute reprise dans `data/`.
- **Ruptures de série** (§ 1.4) : seuls les niveaux 1 et les totaux de `honoraires-detailles` sont comparables d'une année à l'autre ; la rupture de 2025 des pédicures-podologues et des auxiliaires médicaux interdit d'utiliser ces lignes sans retraitement.
- **Montants en centres de santé** de `docs/recherche/exercice-coordonne.md` (§ 1.2) : estimés avant 2025 pour quatre professions ; les écarts du tableau 8 en héritent.
- **Périodes** : data.ameli publie des années civiles au 31 décembre ; le modèle suit les comptes de la santé (année de soins) ; les effectifs de la DREES sont au 1er janvier.
- **Soins de longue durée par profession** : seuls les montants de 2024 (infirmiers, kinésithérapeutes) sont repris de la note d'une autre session ; les autres années restent à relever.
- **Non fait** : aucun jeu n'a été repris dans `data/` ; les jeux de risques professionnels (hors dépenses), de comorbidités, d'effectifs de patients et de géographie ont été inventoriés, non analysés.

## 8. Sources conservées

Dans `sources/data-ameli/` : `LISEZMOI.md` (adresse, date de consultation, empreintes, licences) ; `catalogue.tsv` (inventaire de 51 jeux) ; `extraits/` (dix fichiers France entière) ; `rapprochements.tsv` (les tableaux de la présente note, en format tabulé) ; scripts `inventaire.py`, `telecharger.sh`, `cataloguer.py`, `extraire.py` et `rapprocher.py` (chaîne complète : catalogue, téléchargement, empreintes, extraits, rapprochements ; `rapprocher.py` lit `data/` et `sources/drees/` en lecture seule).

Raphaël Veil
