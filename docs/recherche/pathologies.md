# Dépenses par pathologie : note de faisabilité (lot 5, phase 1)

Note de recherche, 10 décembre 2026 (phase 1), complétée le même jour après les décisions de l'auteur (phase 2, données et calcul : § 13), puis le 11 décembre 2026 après lecture de la méthode d'affectation fournie par l'auteur (§ 5 et § 14). Objet : dire si une vue « dépenses par pathologie » peut être construite à partir de la cartographie des pathologies et des dépenses de l'Assurance Maladie, avec quel champ, quelle nomenclature, quelles règles d'attribution et quel rapprochement avec l'ONDAM, et en proposer une maquette. Aucune modification de `src/`, `data/`, `tests/` ni `outils/`. Seules des statistiques agrégées publiques ont été consultées (data.ameli.fr) ; aucune donnée individuelle, aucun accès au SNDS. Cette note complète `docs/recherche/data-ameli.md` (§ 3.5, § 3.10 et § 6), dont elle reprend l'inventaire sans le refaire.

Conventions. Montants en milliards d'euros courants (Md€), sauf mention. **Officiel** : valeur publiée par la Cnam, reprise telle quelle. **Calculé** : formule explicite à partir de valeurs officielles. **Supposé** : hypothèse à vérifier, signalée comme telle. « Cartographie » désigne le jeu `depenses` de data.ameli.fr ; « modèle » désigne les données du site (`data/agregats.json`).

## En bref

- **Faisable, sans réserve bloquante.** Le jeu `depenses` (Cnam, version du 6 juillet 2026, licence ODbL) donne, pour 2015 à 2024, les dépenses remboursées tous régimes affectées à 17 groupes de pathologies, traitements chroniques ou épisodes de soins, plus les « soins courants », sur trois niveaux de détail et 27 postes de dépenses. Les montants sont **additifs** : la somme des groupes égale le total chaque année (contrôlé de 2015 à 2024), de même que la somme des niveaux 2 et 3 dans chaque groupe et la somme des postes dans chaque groupe. Un diagramme de Sankey est donc exact par construction, sans recalage.
- **Champ** : 212,6 Md€ en 2024 (officiel), dépenses individualisables seulement, prestations en espèces comprises (32,2 Md€, dont invalidité et rentes AT-MP). Ce n'est ni la CSBM ni l'ONDAM ; le champ ne se raccorde pas aux financeurs du diagramme principal.
- **Rapprochement avec l'ONDAM 2024** (calculé) : la cartographie ramenée au champ de l'ONDAM (197,2 Md€) en couvre 76,9 % ; l'écart de − 59,2 Md€ tient d'abord au médico-social, au FIR et aux autres prises en charge (41,0 Md€, absents par construction), puis aux dépenses non individualisables des soins de ville et des établissements (18,1 Md€). 15,4 Md€ de la cartographie sont hors du champ de l'ONDAM.
- **Effectifs** : les patients ne sont **pas** additifs (90,4 millions de présences dans les groupes pour 67,6 millions de personnes en 2024, calculé) : un patient peut relever de plusieurs groupes. La « dépense par patient » est la dépense affectée au groupe rapportée à ses patients, non la dépense totale de ces patients.
- **Maquette** : une vue distincte, Sankey groupes › grands postes › postes, avec bandeau de champ, zoom sur les niveaux 2 et 3, fiche par groupe (montant, patients, dépense affectée par patient, série) et rapprochement avec l'ONDAM affiché sous le diagramme (`pathologies-maquette.svg`).
- **Points d'attention** : la dernière année est 2024 (le site affiche 2025 par défaut) ; la méthode d'affectation, lue le 11 décembre 2026 (§ 5), confirme le partage exclusif des montants : affectation directe des séjours hospitaliers et des IJ maternité, proratisation de tous les autres postes, médicaments et prestations en espèces compris, ce qui donne des montants peu intuitifs (rentes AT-MP affectées au diabète : 0,40 Md€) ; la phase 2 touche aux mêmes fichiers d'interface que les lots 1 à 3.

## 1. Jeux de données

Catalogue lu le 8 décembre 2026 (`sources/data-ameli/catalogue.tsv`) ; le jeu `depenses` a été téléchargé de nouveau le 10 décembre 2026 par le même export (`https://data.ameli.fr/api/explore/v2.1/catalog/datasets/depenses/exports/csv?use_labels=false&delimiter=%3B`) : empreinte SHA-256 identique (`889770136a27442b0ca13e77d29e5e8b4ff96f8872fbea0a0a18103332a396b4`), donc même version.

| Identifiant | Titre (catalogue) | Années | Lignes | Mise à jour | Licence | Usage proposé |
|---|---|---|---:|---|---|---|
| `depenses` | Pathologies : dépenses remboursées affectées à chaque pathologie | 2015-2024 | 24 800 | 6 juillet 2026 | ODbL | Source unique de la vue : montants par groupe et par poste, effectifs de patients |
| `effectifs` | Pathologies : effectif de patients par pathologie, sexe, classe d'âge et territoire | 2015-2024 | 5 796 000 | 28 octobre 2026 | ODbL | Non nécessaire : les effectifs nationaux sont déjà dans `depenses` (colonne `ntop`) ; utile seulement pour une prévalence par âge, hors objet |
| `comorbidites` | Pathologies : comorbidités associées à chaque pathologie | 2015-2024 | 44 690 | 6 juillet 2026 | ODbL | Facultatif : une phrase de la fiche (« x % des patients diabétiques ont aussi… ») ; non proposé en phase 2 |
| `referentiel-pathologies` | [Pour visualisation] Référentiel des pathologies | — | 78 | 10 juillet 2025 | non renseignée | Non repris (pas de licence) ; l'arborescence se déduit de `depenses` |

Colonnes de `depenses` : `annee`, `patho_niv1`, `patho_niv2`, `patho_niv3`, `top` (code de la pathologie), `dep_niv_1` (grand poste), `dep_niv_2` (poste), `montant` (euros), `ntop` (patients du groupe), `n_recourant_au_poste` (patients ayant eu au moins une dépense du poste), `montant_moy`, `niveau_prioritaire` (niveaux de l'arborescence où la ligne figure), `tri`, `type_somme` (« Total » pour les lignes de total, « Partiel » pour les postes). Aucune valeur « NS » (secret statistique) dans les montants ; `ntop` est vide pour les seuls « soins courants » (calculé sur l'export complet). `montant_moy` égale `montant` / `ntop` arrondi à l'euro, y compris pour les postes (contrôlé : médicaments, 30 651 M€ / 67,61 M = 453 €) : c'est une moyenne par patient du groupe, non par recourant au poste.

Un extrait est déjà conservé dans le dépôt : `sources/data-ameli/extraits/depenses-pathologies-2021-2024.csv` (2 356 lignes, groupes de niveau 1 seulement, 19 codes × 31 libellés de poste × 4 ans). La phase 2 demanderait un extrait étendu aux niveaux 2 et 3 (§ 8).

## 2. Champ

D'après la fiche du jeu et la page « Méthode » de l'observatoire (`https://data.ameli.fr/pages/methode/`, consultée le 10 décembre 2026, SHA-256 de la page `060b2eb41198ea44a2565825ac7beb81cb1d69237cbd72208dd659921f2603cf` ; texte non repris) :

- **Population** : bénéficiaires de tous les régimes ayant eu au moins une prestation remboursée ou un séjour hospitalier dans l'année ; 67,6 millions en 2024 (officiel).
- **Dépenses** : dépenses remboursées par l'ensemble des régimes, **seules les dépenses individualisables** (rattachables à une personne). Les séjours de psychiatrie (public ; privé à partir de 2022) et de SMR (public ; privé à partir de 2024), financés par dotation, sont néanmoins valorisés à partir des dotations des établissements (coût moyen à la journée estimé par l'Assurance Maladie), avec la mise en garde « à interpréter avec précaution » (méthode d'affectation de l'Assurance Maladie (mise à jour d'avril 2026, `sources/ameli-cartographie/`), p. 4 à 6). Sont absentes, par construction : les autres dotations hospitalières non liées à un séjour (MIGAC, forfaits annuels, IFAQ…), les forfaits versés aux professionnels ou aux structures sans lien à un patient, la prise en charge des cotisations, le médico-social, le FIR. Les remises conventionnelles sur les médicaments ne sont pas déduites (supposé, d'après `docs/recherche/data-ameli.md` § 3.5 : les médicaments remboursés de la cartographie dépassent de 17,7 % le financement des officines par la Sécurité sociale).
- **Prestations en espèces** comprises : indemnités journalières maladie et AT-MP, indemnités journalières maternité « et autres prestations », pensions d'invalidité, rentes AT-MP. Elles ne couvrent pas tous les assurés de tous les régimes (fonctionnaires des sections locales mutualistes, professions libérales) ; l'invalidité des travailleurs indépendants n'est comptée qu'à partir de 2020 (même document, p. 3).
- **Exclusions et traitements** (même document, p. 2 et 6) : sont exclus de la population les bénéficiaires de l'aide médicale de l'État, les assurés de régimes étrangers soignés en France (conventions internationales) et quelques cas incohérents ; les montants extrêmes sont bornés (99,99e centile pour les soins de ville hors médicaments et pour les rentes, plafonds réglementaires pour les prestations en espèces) et les montants négatifs ramenés à zéro. Les totaux de la cartographie ne sont donc pas des totaux comptables.
- **Années** : 2015 à 2024. Chaque version remplace la précédente et recalcule toute la série (version de juillet 2026 : 2015 à 2023 actualisées, 2024 ajoutée) ; la série d'une même version est cohérente, deux versions ne sont pas comparables. L'année 2025 paraîtra vers juillet 2027 (supposé, d'après le rythme annuel annoncé par la fiche).
- **Covid-19** : tests et vaccinations de 2021 et 2022 comptés, surtout dans le groupe « pas de pathologie repérée » et les soins courants ; la population de la cartographie gonfle en 2021 (68,6 millions) et 2022 (68,8 millions), puis revient à 67,4 millions en 2023 (officiel). Groupe « Hospitalisation pour Covid-19 » à partir de 2020.

**Total de la cartographie** (officiel, ligne « Total consommants tous régimes ») : 152,7 Md€ en 2015, 186,9 Md€ en 2021, 193,8 Md€ en 2022, 202,2 Md€ en 2023, 212,6 Md€ en 2024 ; en 2024, 86,4 Md€ de soins de ville, 94,0 Md€ d'hospitalisations et 32,2 Md€ de prestations en espèces.

## 3. Nomenclature des pathologies

Trois niveaux, codés par `top` (80 codes en 2024, dont le total) :

- **Niveau 1** : 17 groupes de pathologies, traitements chroniques ou épisodes de soins, plus « Soins courants » ; avec le total, 19 codes. Neuf groupes n'ont pas de subdivision (diabète, maternité, maladies respiratoires chroniques, maladies du foie ou du pancréas, autres ALD, traitements antalgiques, hospitalisation pour Covid-19, hospitalisations hors pathologies repérées, et le groupe « pas de pathologie repérée »).
- **Niveau 2** : 38 pathologies (par exemple : cancer du sein de la femme, maladie coronaire, dialyse chronique, troubles psychotiques, traitements antihypertenseurs hors pathologies).
- **Niveau 3** : 23 subdivisions supplémentaires de phase (cancer actif ou sous surveillance, accident vasculaire cérébral aigu ou séquelle, insuffisance cardiaque aiguë ou chronique, syndrome coronaire aigu ou maladie coronaire chronique) ou de détail (maladies inflammatoires chroniques intestinales, mucoviscidose…).

Dans chaque groupe, la somme des niveaux 2 et la somme des niveaux 3 égalent le niveau 1 (contrôlé pour les 17 groupes en 2024). Une ligne du jeu peut valoir pour plusieurs niveaux (colonne `niveau_prioritaire` : « 1,2,3 » pour un groupe sans subdivision).

**Tableau 1 — Dépenses affectées par groupe de niveau 1 (Md€), patients et dépense affectée par patient**

Source : `depenses`, ligne « Total des dépenses remboursées » de chaque groupe (officiel) ; dépense par patient = montant / `ntop` (calculé, égale `montant_moy`) ; répartition entre grands postes calculée sur les lignes de total.

| Groupe (niveau 1) | 2015 | 2021 | 2024 | Patients 2024 (M) | Dépense affectée par patient 2024 (€) | Ville / hôpital / espèces 2024 (%) |
|---|---:|---:|---:|---:|---:|---|
| **Total consommants tous régimes** | 152,7 | 186,9 | 212,6 | 67,61 | 3 144 | 41 / 44 / 15 |
| Hospitalisations hors pathologies repérées (avec ou sans pathologies, traitements ou maternité) | 35,4 | 38,8 | 47,1 | 10,59 | 4 448 | 15 / 75 / 10 |
| Cancers | 15,9 | 23,2 | 29,3 | 3,58 | 8 188 | 35 / 59 / 5 |
| Maladies cardioneurovasculaires | 16,6 | 20,3 | 23,5 | 5,64 | 4 164 | 44 / 47 / 8 |
| Maladies psychiatriques | 14,6 | 17,4 | 20,3 | 2,99 | 6 802 | 19 / 65 / 16 |
| Pas de pathologie repérée, traitement, maternité, hospitalisation ou traitement antalgique ou anti-inflammatoire | 10,2 | 14,9 | 14,0 | 35,87 | 390 | 58 / 8 / 34 |
| Diabète | 7,8 | 9,8 | 11,5 | 4,47 | 2 572 | 81 / 8 / 11 |
| Maternité (avec ou sans pathologies) | 8,4 | 9,1 | 9,4 | 1,09 | 8 593 | 14 / 44 / 42 |
| Maladies neurologiques | 6,8 | 7,9 | 9,1 | 1,92 | 4 727 | 61 / 28 / 10 |
| Maladies inflammatoires ou rares ou infection VIH | 5,5 | 7,0 | 8,9 | 1,54 | 5 782 | 75 / 16 / 9 |
| Traitements psychotropes (hors pathologies) | 6,4 | 7,8 | 8,8 | 5,86 | 1 499 | 43 / 7 / 50 |
| Traitements du risque vasculaire (hors pathologies) | 6,1 | 6,5 | 7,4 | 9,03 | 825 | 70 / 4 / 25 |
| Soins courants | 5,2 | 7,4 | 6,0 | — | — | 90 / 0 / 10 |
| Insuffisance rénale chronique terminale | 3,7 | 4,3 | 4,8 | 0,10 | 46 531 | 29 / 69 / 2 |
| Maladies respiratoires chroniques (hors mucoviscidose) | 3,6 | 3,8 | 4,7 | 4,23 | 1 123 | 58 / 28 / 14 |
| Affections de longue durée (dont 31 et 32) pour d'autres causes | 3,0 | 3,7 | 4,2 | 1,72 | 2 458 | 82 / 8 / 10 |
| Maladies du foie ou du pancréas (hors mucoviscidose) | 2,1 | 1,4 | 1,5 | 0,61 | 2 514 | 45 / 43 / 12 |
| Traitements antalgiques ou anti-inflammatoires (hors pathologies, traitements, maternité ou hospitalisations) | 1,3 | 1,4 | 1,5 | 1,05 | 1 426 | 48 / 6 / 46 |
| Hospitalisation pour Covid-19 | — | 2,3 | 0,4 | 0,08 | 5 554 | 15 / 84 / 1 |

**Tableau 2 — Les dix dépenses affectées par patient les plus élevées, niveaux 2 et 3, 2024**

| Pathologie | Montant (Md€) | Patients (milliers) | Par patient (€) |
|---|---:|---:|---:|
| Mucoviscidose | 0,95 | 9,8 | 96 290 |
| Transplantation rénale (année de la greffe) | 0,29 | 3,5 | 81 701 |
| Dialyse chronique | 3,88 | 57,0 | 68 104 |
| Cancer bronchopulmonaire actif | 3,48 | 123,9 | 28 125 |
| Cancer bronchopulmonaire (actif et sous surveillance) | 3,68 | 185,1 | 19 884 |
| Cancer du sein de la femme actif | 4,33 | 264,3 | 16 379 |
| Accident vasculaire cérébral aigu | 1,94 | 121,3 | 15 989 |
| Maladies rares | 3,16 | 206,9 | 15 255 |
| Suivi de transplantation rénale | 0,62 | 42,4 | 14 554 |
| Autres cancers actifs | 14,44 | 1 015,5 | 14 217 |

Source : `depenses`, 2024 (officiel pour montants et patients, calculé pour la dépense par patient). Libellés : ceux du jeu ; les compléments entre parenthèses sont de la présente note (supposé pour « année de la greffe », d'après le code `IRT_TRE_AIG`, à confirmer dans la méthode de repérage).

## 4. Nomenclature des postes

Trois grands postes (`dep_niv_1`) et 27 postes (`dep_niv_2`), plus quatre lignes de total (31 libellés au total). La somme des postes égale le total de chaque groupe, chaque année (contrôlé : aucun écart supérieur à 1 M€ sur les 80 codes et les 10 années).

| Grand poste | Postes (libellés du jeu, abrégés) | Regroupement proposé pour la vue (18 postes) |
|---|---|---|
| Soins de ville (12) | généralistes ; autres spécialistes ; infirmiers ; kinésithérapie ; sages-femmes ; autres paramédicaux ; dentaires ; biologie ; médicaments ; autres produits de santé ; transports ; autres dépenses de soins de ville | Médecins (généralistes et spécialistes) ; soins infirmiers ; kinésithérapie, autres paramédicaux, sages-femmes ; soins dentaires ; biologie ; médicaments ; autres produits de santé ; transports ; autres soins de ville |
| Hospitalisations, tous secteurs (11) | séjours MCO public ; séjours MCO privé ; liste en sus MCO public ; liste en sus MCO privé ; actes et consultations externes MCO public ; SSR public ; SSR privé ; psychiatrie public ; psychiatrie privé ; HAD public ; HAD privé | Séjours MCO (y compris liste en sus) ; actes et consultations externes ; psychiatrie ; soins de suite et de réadaptation ; hospitalisation à domicile |
| Prestations en espèces (4) | indemnités journalières maladie et AT-MP ; indemnités journalières maternité et autres prestations ; invalidité ; rentes AT-MP | Inchangés |

Le regroupement ramène la colonne de droite à 18 nœuds lisibles à 390 px ; le détail public/privé et la séparation des médecins restent visibles dans la fiche du poste (choix à trancher, § 10). Les libellés « Soins de généralistes » et « Soins autres spécialistes » recoupent la ligne « honoraires » du modèle à 1,3 % près (`docs/recherche/data-ameli.md`, tableau 12) ; un éventuel lien entre la vue et les offreurs du diagramme principal reste hors du lot.

## 5. Règles d'attribution

**Ce qui est établi** (page « Méthode », et document « Cartographie des pathologies et des dépenses : méthode d'affectation des dépenses aux pathologies, traitements et événements de santé », Assurance Maladie, mise à jour d'avril 2026, fourni par l'auteur, `sources/ameli-cartographie/`, pages du PDF ; officiel pour la règle) : la dépense remboursée de chaque poste est partitionnée, sans double compte, entre 60 groupes et les soins courants (p. 1 et 2) : les 57 pathologies, traitements ou épisodes de soins repérés par les algorithmes médicaux (version G13), les hospitalisations hors pathologies (séjours de MCO, SMR et HAD dont le diagnostic est sans rapport avec ces 57 pathologies, que la personne ait ou non une pathologie repérée), les personnes sans pathologie repérée sous traitement antalgique ou anti-inflammatoire, et les autres personnes sans pathologie repérée. La règle diffère selon le poste (annexe 1, p. 14 et 15) :

- **Affectation directe** : séjours hospitaliers de MCO (liste en sus comprise), de psychiatrie, de SMR et de HAD, publics et privés. Chaque séjour est rattaché à une seule pathologie, d'après les informations médicales du PMSI (diagnostic principal, diagnostic relié…), et son montant lui est affecté (p. 8 et 11). Les IJ maternité sont affectées, par convention, à l'épisode « maternité » (p. 12).
- **Consommation courante de soins** (étape 3, p. 8) : avant toute affectation, on retranche à chaque personne, pour chaque poste de soins de ville sauf les transports et les sages-femmes, et pour les IJ maladie et AT-MP, un forfait par poste, âge et sexe, égal au 2e décile de la dépense du poste chez les personnes sans aucune pathologie repérée ni hospitalisation hors pathologies. La somme de ces forfaits forme le groupe « soins courants » (étape 9, p. 13).
- **Proratisation** (étape 5, p. 9 et 10) : tous les autres postes (soins de ville, médicaments compris ; actes et consultations externes des hôpitaux publics ; IJ maladie et AT-MP ; invalidité ; rentes AT-MP). Les personnes sont regroupées par combinaison de 58 indicateurs (57 pathologies et l'hospitalisation hors pathologies). Une combinaison à une seule pathologie lui affecte toute sa dépense du poste ; une combinaison à plusieurs pathologies partage sa dépense du poste au prorata des dépenses moyennes du poste des personnes n'ayant qu'une de ces pathologies (clés bornées au 99,9e centile). Exemple du document : 2 M€ d'IJ des personnes à la fois diabétiques et ayant eu un infarctus sont partagés selon 160 € et 1 295 € par an, soit 0,22 M€ au diabète et 1,78 M€ à l'infarctus (encadré 3, p. 11).
- **Personnes sans pathologie repérée** (étape 7, p. 12) : leurs dépenses, après retrait des soins courants, sont affectées directement à leur groupe.
- **Activité externe de la psychiatrie publique** (étape 8, p. 12 et 13) : estimée par différence entre les dotations et les séjours valorisés, puis répartie entre les maladies psychiatriques et les traitements psychotropes selon les motifs de consultation ; elle s'ajoute au poste de psychiatrie publique.

La règle « supposée » de la phase 1 (« affectation directe des dépenses spécifiques, modèles statistiques pour les autres ») est donc **corrigée** : aucun traitement n'est affecté directement (les médicaments sont proratisés comme les autres postes de ville), et la clé de partage n'est pas un modèle de régression mais le rapport des dépenses moyennes des personnes n'ayant qu'une pathologie. Le repérage, lui, repose sur les ALD (CIM-10), les diagnostics du PMSI (jusqu'à cinq ans en arrière), des médicaments, actes ou GHM spécifiques (page « Méthode »).

**Ce qui est constaté dans les données** (calculé, 2015 à 2024) :

- les montants sont additifs à tous les niveaux : somme des groupes = total ; somme des niveaux 2 ou 3 = niveau 1 ; somme des postes = total du groupe ;
- les patients ne le sont pas : en 2024, la somme des `ntop` des groupes de niveau 1 atteint 90,4 millions pour 67,6 millions de personnes. Un patient diabétique et coronarien compte dans les deux groupes, mais sa dépense est partagée entre eux, sans double compte ;
- les « Soins courants » n'ont pas d'effectif : ce n'est pas un groupe de personnes, mais une part de dépense prélevée sur chacun ; conformément à la méthode, ils n'ont de montant que sur les postes de soins de ville hors transports et sages-femmes et sur les IJ maladie et AT-MP (contrôlé de 2021 à 2024) ;
- les IJ maternité sont entièrement affectées au groupe « maternité » (contrôlé de 2021 à 2024).

**Conséquences pour la lecture.** « Combien coûte le diabète ? » : 11,5 Md€ en 2024, c'est la dépense **affectée** au diabète, pas la dépense totale des 4,47 millions de patients diabétiques (qui comprend aussi la part affectée à leurs autres pathologies et à leurs soins courants). La vue doit le dire dans la fiche, et parler de « dépense affectée par patient ». De même, les prestations en espèces sont réparties selon la même logique : pour le diabète, 0,46 Md€ d'invalidité et 0,40 Md€ de rentes AT-MP en 2024 (officiel), ce qui reflète la proratisation des prestations des patients qui ont plusieurs pathologies (au prorata des dépenses moyennes des patients n'ayant que l'une d'elles), non une causalité établie séjour par séjour.

**Ce qui reste à vérifier.** Le document cite une « méthodologie médicale » distincte (version G13) pour le repérage des 57 pathologies ; elle n'a pas été lue (libellé « année de la greffe » du tableau 2, par exemple). Le document ne dit rien des remises sur les médicaments.

## 6. Exemple : le diabète en 2024

**Tableau 3 — Dépenses affectées au diabète, par poste, 2024 (M€)**

| Poste | Montant | Patients recourant au poste (milliers) |
|---|---:|---:|
| Médicaments | 3 074,8 | 4 420,1 |
| Autres produits de santé | 2 263,6 | 3 631,1 |
| Soins infirmiers | 2 085,6 | 3 555,2 |
| Soins autres spécialistes | 531,0 | 3 642,7 |
| Séjours MCO, secteur public | 504,1 | 1 112,5 |
| Prestations d'invalidité | 458,3 | 132,8 |
| Soins de généralistes | 405,5 | 4 262,0 |
| Rentes AT-MP | 400,7 | 220,7 |
| Indemnités journalières maladie et AT-MP | 376,9 | 291,6 |
| Biologie | 244,5 | 4 141,8 |
| Actes et consultations externes MCO, public | 240,2 | 2 278,5 |
| Kinésithérapie | 234,4 | 1 131,0 |
| Transports | 209,7 | 1 209,3 |
| Soins dentaires | 178,0 | 1 793,4 |
| Autres postes (13) | 295,0 | — |
| **Total** | **11 502,3** | **4 471,9** (patients du groupe) |

Source : `depenses`, `top` = `DIA_CAT_CAT`, 2024 (officiel ; ligne « Autres postes » calculée par différence). Lecture : 81 % de la dépense affectée au diabète relève des soins de ville ; médicaments et autres produits de santé en font 46 % à eux seuls (dispositifs d'autosurveillance, supposé : la composition du poste « autres produits de santé » n'a pas été lue).

## 7. Rapprochement avec l'ONDAM et la CSBM

La lettre du lot demande un rapprochement global, avec l'écart affiché. Deux références sont possibles ; les valeurs du modèle sont celles de `data/agregats.json` (année 2024).

**Tableau 4 — Cartographie et ONDAM réalisé, 2024 (Md€)**

| Bloc | Cartographie | ONDAM réalisé | Écart (cartographie − ONDAM) |
|---|---:|---:|---:|
| Soins de ville, indemnités journalières maladie et AT-MP comprises | 103,1 | 109,9 | − 6,8 |
| Établissements de santé | 94,0 | 105,4 | − 11,4 |
| Établissements et services médico-sociaux | — | 31,2 | − 31,2 |
| FIR et soutien à l'investissement | — | 6,6 | − 6,6 |
| Autres prises en charge | — | 3,2 | − 3,2 |
| **Total, champ de l'ONDAM** | **197,2** | **256,4** | **− 59,2 (− 23,1 %)** |
| Hors champ de l'ONDAM : invalidité (8,6), rentes AT-MP (3,5), IJ maternité et autres (3,3) | 15,4 | — | — |
| **Total de la cartographie** | **212,6** | — | — |

Sources : cartographie, `depenses` 2024, total et postes (officiel), regroupés par la présente note (calculé) ; ONDAM, `data/agregats.json`, source `ccss_2025_10`, tableau 1, p. 73 du PDF (officiel ; les sous-objectifs arrondis totalisent 256,3 Md€, l'écart d'arrondi de 0,1 Md€ est celui déjà affiché par la vue ONDAM). Rattachement des prestations en espèces au champ de l'ONDAM : les indemnités journalières maladie et AT-MP y figurent (soins de ville) ; l'invalidité, les rentes AT-MP et les indemnités journalières maternité n'y figurent pas (définition du champ de l'ONDAM, supposé ici ; à référencer dans un rapport de la Commission des comptes en phase 2). Contrôle : les indemnités journalières de la cartographie (16,75 Md€) sont à − 2,0 % de celles du sous-objectif soins de ville (17,08 Md€, `ij` 2024, source `ccss_2025_06`).

**Lecture.** Les blocs médico-social, FIR et autres prises en charge (41,0 Md€) sont absents par construction. Le reste de l'écart (18,1 Md€ avant arrondi) tient aux dépenses non individualisables : pour les établissements, les dotations (MIGAC, forfaits annuels, IFAQ : 14,7 Md€ en 2024 pour les secteurs publics et ESPIC selon `docs/recherche/data-ameli.md` § 3.5) ; pour les soins de ville, les forfaits et rémunérations sans lien à un patient et la prise en charge des cotisations, en sens inverse les remises sur les médicaments, comptées dans la cartographie mais déduites de l'ONDAM (supposé). La répartition de l'écart entre soins de ville et établissements est indicative : la frontière n'est pas la même (les honoraires des professionnels libéraux pendant un séjour ou un passage aux urgences en clinique sont rattachés aux postes hospitaliers de la cartographie, alors qu'ils relèvent des soins de ville dans l'ONDAM ; à l'inverse, l'activité externe des cliniques, leurs forfaits techniques et l'imagerie hors séjour sont des soins de ville dans la cartographie : méthode d'affectation, p. 4). La cartographie exclut aussi les bénéficiaires de l'aide médicale de l'État et les assurés de régimes étrangers (p. 2), et ses montants extrêmes sont bornés (p. 6). Seul l'écart total est solide. **Confiance** : élevée sur le total et les blocs absents, moyenne sur la décomposition.

**Tableau 5 — Variante : part Sécurité sociale de la CSBM, 2024 (Md€)**

| | Cartographie, soins seulement (ville et hôpital) | CSBM financée par la Sécurité sociale | Écart |
|---|---:|---:|---:|
| 2024 | 180,4 | 196,6 | − 16,1 (− 8,2 %) |

Sources : cartographie, totaux soins de ville et hospitalisations 2024 (officiel, somme calculée) ; CSBM, `data/agregats.json`, `financement_csbm.amo` 2024, source `drees_cns` (officiel). Les prestations en espèces, hors CSBM, sont retirées. L'écart est plus faible, mais composite : la CSBM comprend des dotations non individualisables et exclut le médico-social, et la Sécurité sociale y est nette des remises. **Recommandation** : rapprocher de l'ONDAM, agrégat déjà présent sur le site (périmètre « ONDAM ») et qui comprend comme la cartographie les indemnités journalières ; citer la CSBM en note.

## 8. Faisabilité technique (phase 2, pour mémoire)

Esquisse de la phase 1, conservée ; ce qui a été fait est au § 13.

- **Extrait** : `sources/data-ameli/extraits/depenses-pathologies-tous-niveaux-AAAA-AAAA.csv`, lignes nationales des 80 codes, avec empreinte et LISEZMOI. 2021-2024 : 9 920 lignes ; 2015-2024 : 24 800 lignes (5,4 Mo, le fichier entier).
- **Données** : `data/pathologies.json` (onzième fichier lu par `chargerDonnees`), produit par un outil `outils/importer-pathologies.mjs` : arborescence des groupes, montants par groupe et par poste regroupé, effectifs, rapprochement ONDAM calculé. Statut « officiel » pour les montants lus, « calculé » pour les regroupements et les écarts. Volume : environ 80 codes × 18 postes × 4 ans, soit 5 760 valeurs (2021-2024).
- **Source** : nouvelle entrée `ameli_cartographie` de `data/sources.json` (Cnam, data.ameli.fr, jeu `depenses`, version du 6 juillet 2026, licence ODbL), sur le modèle d'`ameli_honoraires`.
- **Code** : un module pur `src/pathologies.js` (construction du graphe à partir de `pathologies.json`, réutilisant `mise-en-page.js`) et le branchement dans l'interface (périmètre, fiche, bandeau de champ, tableau des flux). Textes fixes dans `data/textes.json`, sans montant écrit à la main.
- **Tests** : additivité (groupes = total, niveaux 2 et 3 = niveau 1, postes = total), conservation des regroupements, rapprochement ONDAM égal à la somme de ses termes, empreinte de l'extrait, rendu sans erreur aux 4 tailles d'écran.
- **Ordonnancement** : le branchement touche `src/interface/app.js` et `diagramme.js`, comme les lots 1 à 3 (enchaînés). À faire après la fusion du lot 3, ou en limitant la phase 2 aux données, au module pur et aux tests avant cette fusion.
- **Licence** : l'ODbL impose le partage dans les mêmes conditions de toute base dérivée (`data/pathologies.json`). Le site reprend déjà des données ODbL (`ameli_honoraires`) ; la note `docs/recherche/data-ameli.md` (§ 7) recommande une validation par un juriste avant toute reprise : le point vaut ici aussi.

## 9. Maquette de la vue

![Maquette de la vue « Dépenses par pathologie », 2024](pathologies-maquette.svg)

Fichier : `docs/recherche/pathologies-maquette.svg` (valeurs de 2024 lues dans l'extrait déjà conservé ; clair et sombre). Ce n'est pas une capture du site : la mise en forme définitive suivra les composants existants (couleurs, panneau, fiche).

**Principe.** Une vue distincte, ouverte comme un quatrième périmètre de la page d'arrivée (« CSBM », « DCSi », « ONDAM », « Pathologies »), au champ annoncé en tête, sans aucun lien de flux avec les financeurs du diagramme principal.

- **Colonnes** : groupes de niveau 1 (18 nœuds, gris neutre, triés par montant) › grands postes (3, couleur propre) › postes regroupés (18). Les rubans prennent la couleur du grand poste, ce qui fait lire d'un coup d'œil la structure de chaque groupe (cancers et psychiatrie surtout hospitaliers, diabète surtout en ville).
- **Bandeau de champ** permanent : « dépenses remboursées individualisables, tous régimes ; ni CSBM, ni ONDAM ».
- **Zoom** sur un groupe (clic) : le groupe se déplie en ses niveaux 2, puis 3 (par exemple, cancers › cancer du sein › actif ou sous surveillance), les autres groupes se replient, comme les zooms actuels.
- **Fiche** d'un groupe : montant, part du total, patients, dépense affectée par patient, série 2015 (ou 2021) à 2024, avertissement « dépense affectée, non dépense totale des patients », renvoi à la méthode. Fiche d'un poste : montant, détail public/privé ou généralistes/spécialistes.
- **Rapprochement** sous le diagramme : barre de l'ONDAM réalisé, barre de la cartographie ramenée à son champ, écart affiché en montant et en pourcentage, et part hors ONDAM.
- **Année** : sélecteur limité aux années publiées ; si l'utilisateur vient de 2025, la vue s'ouvre sur 2024 avec la mention « dernière année publiée ».
- **Accessibilité** : tableau des flux (alternative textuelle existante), chaque nœud étiqueté, couleurs des trois grands postes contrôlées (palette validée en clair et en sombre ; contraste inférieur à 3:1 pour deux couleurs en clair, compensé par l'étiquetage de chaque nœud).

Variante écartée : un Sankey inversé (postes › pathologies) répond à « à quoi servent les médicaments ? », mais la question du lot part de la pathologie. Des barres empilées par groupe seraient plus lisibles sur téléphone, mais rompraient avec la grammaire du site ; elles peuvent servir de repli à 390 px (choix à trancher).

## 10. Choix à trancher par l'auteur

Décisions de l'auteur, transmises par la session principale le 10 décembre 2026 : au § 13.

1. **Emplacement** : quatrième périmètre de la page d'arrivée (recommandé) ; page séparée `pathologies.html` ; onglet dans le panneau latéral.
2. **Prestations en espèces** (32,2 Md€, dont 15,4 hors ONDAM) : incluses, avec couleur propre et part hors ONDAM affichée (recommandé) ; exclues, vue limitée aux soins (rapprochement avec la CSBM) ; incluses mais masquables par une option.
3. **Référence du rapprochement** : ONDAM réalisé (recommandé) ; part Sécurité sociale de la CSBM ; les deux.
4. **Années** : 2021-2024, comme le reste du site (recommandé) ; toute la série 2015-2024 ; 2024 seulement.
5. **Détail** : niveau 1 avec zoom sur les niveaux 2 et 3 et 18 postes regroupés (recommandé) ; niveau 1 et 3 grands postes seulement ; tous les niveaux et les 27 postes.
6. **Calendrier de la phase 2** : après la fusion du lot 3 (recommandé) ; données, module et tests tout de suite, interface après le lot 3 ; tout de suite.
7. **Licence ODbL** : reprise après validation par un juriste (recommandé) ; reprise sur le précédent d'`ameli_honoraires`, sans validation supplémentaire.

## 11. Limites et points à vérifier

- **Méthode d'affectation** : lue le 11 décembre 2026 (§ 5) ; la méthodologie médicale du repérage (version G13) reste non lue.
- **Composition des postes** (PDF « Composition des postes de dépenses de la cartographie ») non lue, pour la même raison : contenu exact des postes « autres produits de santé », « autres dépenses de soins de ville », « IJ maternité et autres prestations ».
- **Champ de l'ONDAM des prestations en espèces** (§ 7) : à référencer.
- **Frontière ville/hôpital** entre cartographie et ONDAM : différente (honoraires en clinique, activité externe des cliniques : § 7) ; d'où un rapprochement fiable seulement au total.
- **Montants estimés** : psychiatrie et SMR valorisés à partir des dotations, « à interpréter avec précaution » selon la méthode (§ 2) ; la fiche des postes concernés devra le dire.
- **Décalage d'années** : la vue s'arrête à 2024, le site va jusqu'à 2025.
- **Versions** : à chaque version annuelle (juillet), toute la série change ; la mise à jour doit remplacer l'extrait entier, non ajouter une année (à inscrire dans `docs/mise-a-jour.md` en phase 2).
- **Correction d'une note antérieure** : `docs/recherche/data-ameli.md` § 3.10 écrivait que « chaque bénéficiaire est affecté à un seul groupe » ; c'est vrai des montants, non des patients (§ 5 ci-dessus). Corrigé le 10 décembre 2026 (phase 2).

## 12. Sources

- Cnam, data.ameli.fr, jeu `depenses` « Pathologies : dépenses remboursées affectées à chaque pathologie », version du 6 juillet 2026, licence ODbL ; export CSV téléchargé le 10 décembre 2026, SHA-256 `889770136a27442b0ca13e77d29e5e8b4ff96f8872fbea0a0a18103332a396b4` (identique à celui du 8 décembre 2026, `sources/data-ameli/catalogue.tsv`) ; extrait de niveau 1 : `sources/data-ameli/extraits/depenses-pathologies-2021-2024.csv`.
- Cnam, data.ameli.fr, fiche du jeu `depenses` (description, secret statistique, mise à jour du 6 juillet 2026), lue par l'interface du catalogue le 10 décembre 2026.
- Cnam, observatoire des pathologies, page « Méthode » (`https://data.ameli.fr/pages/methode/`), consultée le 10 décembre 2026, rubriques « Champ des données », « Composition des postes de dépenses », « Affectation des dépenses par pathologie », « Données 2021 et 2022 ».
- Commission des comptes de la sécurité sociale, ONDAM réalisé 2024 et sous-objectifs, et indemnités journalières 2024 : valeurs et références de `data/agregats.json` (sources `ccss_2025_10` et `ccss_2025_06`).
- DREES, comptes de la santé, édition 2026 : CSBM financée par la Sécurité sociale, `data/agregats.json` (source `drees_cns`).
- `docs/recherche/data-ameli.md` (inventaire du catalogue, § 3.5, § 3.10, § 6, § 7).

## 13. Phase 2 : données et calcul (10 décembre 2026)

**Décisions de l'auteur** (transmises par la session principale) : quatrième périmètre, avec un bandeau de champ permanent ; prestations en espèces incluses, part hors ONDAM affichée ; rapprochement avec les deux repères, ONDAM réalisé et part Sécurité sociale de la CSBM ; années 2021 à 2024 ; niveau 1, zoom sur les niveaux 2 et 3, 18 postes regroupés ; licence ODbL : reprise avec attribution, sur le précédent des honoraires de data.ameli, clause ajoutée à celles à soumettre au juriste ; méthode d'affectation : l'auteur fournira le document, la règle reste « supposée » d'ici là. Calendrier : phase 2 limitée aux données, à l'import, au module de calcul et aux tests ; l'interface attend le signal de la session principale, après la fusion du lot 3.

**Fait.**

- **Extrait** `sources/data-ameli/extraits/depenses-pathologies-tous-niveaux-2021-2024.csv` : 9 920 lignes, les 80 codes, 2021 à 2024 ; produit par `sources/data-ameli/extraire.py` (nouveau bloc), qui régénère à l'identique l'extrait de niveau 1 existant ; empreinte dans `sources/data-ameli/LISEZMOI.md`.
- **Données** `data/pathologies.json`, écrites par `outils/importer-pathologies.mjs --ecrire` : pour chacun des 79 groupes et pour le total, trois enregistrements `par_annee` (montants par poste de la Cnam, total publié, patients ; pas de patients pour les soins courants), tous officiels, source `ameli_cartographie`, contrôlés le 10 décembre 2026 ; montants en Md€ arrondis au millier d'euros ; règles écrites dans le fichier : 27 postes de la Cnam, 18 postes affichés avec leur rattachement à l'ONDAM (`so_ville`, `so_etab`, ou hors champ) et à la CSBM ; textes de champ, de lecture, de méthode et de rapprochement, sans montant.
- **Registre** : source `ameli_cartographie` dans `data/sources.json`.
- **Module** `src/pathologies.js`, sans dépendance au navigateur ni import : années publiées et année affichée (2025 demandée → 2024, signalée), arborescence, montants par poste (27 ou 18) et par grand poste, graphe groupes › grands postes › postes (avec dépliage d'un groupe), fiche d'un groupe (dépense affectée par patient calculée), rapprochement avec l'ONDAM (par sous-objectif, hors champ, écart d'arrondi des sous-objectifs) et la CSBM.
- **Page « Sources et méthodes »** : descripteur des chiffres de `pathologies.json` dans `src/sources-methodes.js` (inerte tant que le fichier n'est pas chargé).
- **Tests** `tests/pathologies.test.mjs` (20 tests) : empreinte et couverture de l'extrait, recalcul des données servies par l'import, reprise des montants et des effectifs, validité des enregistrements, additivité (groupes = total ; enfants = parent, poste par poste ; postes = total publié ; grands postes = lignes de total publiées), non-additivité des patients, regroupement des postes, années, conservation du graphe (déplié ou non), fiche du diabète (dépense par patient égale à la moyenne publiée), rapprochement 2021 à 2024, module pur.

**Non fait, volontairement.** `data/pathologies.json` n'est pas ajouté à la liste des fichiers chargés par le site (`FICHIERS`, `src/donnees.js`) : le site ne le télécharge pas encore et n'affiche rien de nouveau. L'ajout, avec l'interface et la vérification à quatre tailles d'écran, viendra au signal de la session principale. Taille du fichier : 486 Ko (indentation comprise), à comparer aux 744 Ko de `organismes.json`.

**Tableau 6 — Rapprochement par année (Md€, calculé par `rapprochementPathologies`)**

| Année | Cartographie | Champ de l'ONDAM | ONDAM réalisé | Écart | Hors ONDAM | Soins (ville et hôpital) | CSBM, Sécurité sociale | Écart |
|---|---:|---:|---:|---:|---:|---:|---:|---:|
| 2021 | 186,9 | 173,4 | 240,1 | − 66,7 (− 27,8 %) | 13,6 | 159,6 | 173,5 | − 13,9 (− 8,0 %) |
| 2022 | 193,8 | 179,5 | 247,1 | − 67,6 (− 27,3 %) | 14,2 | 164,7 | 181,2 | − 16,5 (− 9,1 %) |
| 2023 | 202,2 | 187,6 | 247,9 | − 60,3 (− 24,3 %) | 14,7 | 172,0 | 190,7 | − 18,7 (− 9,8 %) |
| 2024 | 212,6 | 197,2 | 256,4 | − 59,2 (− 23,1 %) | 15,4 | 180,4 | 196,6 | − 16,1 (− 8,2 %) |

Sources : cartographie (`ameli_cartographie`) ; ONDAM réalisé et sous-objectifs, financement de la CSBM : `data/agregats.json` (sources de chaque année). L'écart avec l'ONDAM est plus large en 2021 et 2022 : l'ONDAM de ces années comprend les dépenses de crise sanitaire (18,3 Md€ en 2021 et 11,7 Md€ en 2022, notes de `data/agregats.json`), dont une partie seulement est individualisable (tests et vaccins, comptés dans la cartographie). À dire dans le texte du rapprochement de la vue.

**Reste à faire (interface, au signal)** : chargement du fichier (`FICHIERS`), quatrième périmètre et bandeau de champ, rendu du graphe avec la mise en page existante, fiches, tableau des flux, rapprochement sous le diagramme, textes de `data/textes.json`, `docs/architecture.md` (§ 3.1 et § 3.4) et `docs/mise-a-jour.md` (remplacement de toute la série à chaque version annuelle), vérification à quatre tailles d'écran.

## 14. Méthode d'affectation lue (11 décembre 2026)

Document fourni par l'auteur : « Cartographie des pathologies et des dépenses : méthode d'affectation des dépenses aux pathologies, traitements et événements de santé », Assurance Maladie (direction de la stratégie, des études et des statistiques), mise à jour d'avril 2026, 15 pages ; `sources/ameli-cartographie/` (empreinte et mentions dans le LISEZMOI). Aucune mention de réutilisation ni de licence dans le document.

**Ce qui change.**

- **Règle d'affectation** : corrigée et documentée au § 5 (affectation directe des séjours et des IJ maternité ; soins courants par forfait du 2e décile ; proratisation de tous les autres postes au prorata des dépenses moyennes des patients n'ayant qu'une pathologie). Elle n'est plus « supposée ».
- **Champ** : précisé au § 2 (séjours de psychiatrie et de SMR valorisés à partir des dotations ; exclusions de population ; bornage des montants extrêmes) ; frontière ville/hôpital précisée au § 7.
- **Données** : `outils/importer-pathologies.mjs` écrit désormais, pour chacun des 27 postes de la Cnam, son mode d'affectation (`affectation` : `directe` ou `proratisation`), le retrait ou non des soins courants (`soins_courants`) et, pour les postes estimés à partir des dotations, une mise en garde (`precaution`) ; le texte `methode_affectation` de `data/pathologies.json` décrit la règle confirmée, sans le mot « Cnam ». Source de méthode ajoutée au registre (`ameli_cartographie_methode`). Aucun montant ne change.
- **Tests** : la composition des soins courants et l'affectation des IJ maternité au groupe « maternité » sont contrôlées sur les données ; les textes lecteur ne contiennent ni « Cnam » ni « supposé » pour la règle d'affectation.


## 15. Interface (version 0.46.0, 11 décembre 2026)

Décisions appliquées (session principale, après la fusion du lot 3) : quatrième périmètre, avec une sixième tuile dans le bandeau du haut (total de la cartographie de l'année affichée) et un bandeau de champ toujours visible ; prestations en espèces incluses, part hors ONDAM affichée ; rapprochement avec l'ONDAM réalisé et avec la CSBM financée par la Sécurité sociale ; années 2021 à 2024, l'année 2025 signalée (la vue montre 2024) ; niveau 1, zoom sur les niveaux 2 et 3, 18 postes ; fiche de groupe avec la dépense affectée par patient ; mise en garde sur la psychiatrie et les soins de suite et de réadaptation dans la fiche du poste.

**Branchement.** `data/pathologies.json` est chargé par le site (`FICHIERS`, `src/donnees.js`) et figure dans le jeu JSON complet. Le modèle expose `PATHOLOGIES` (`creerPathologies`, `src/pathologies.js`) et construit le graphe de la vue (`buildGraph(année, { perimetre: 'pathologies', zoom })`). L'état (`src/etat.js`) n'admet dans cette vue que ses blocs, et les ignore ailleurs ; la navigation (`src/navigation.js`) suit la pile du lot 3 (sélection, zoom, « Retour », clic dans le vide, Échap) avec le chemin groupe › sous-groupe, grand poste › poste ; ni filtres, ni détail, ni colonnes optionnelles. Le diagramme a trois colonnes (groupes, grands postes, postes), sans boutons « i ». Fiches, tuile, bandeau et ligne de sources : `src/pathologies-vue.js`. Exports (CSV, classeur avec les années publiées seulement, images, impression, JSON), tableau des flux, légende, comparaison d'années et « Explorer » (périmètre, groupes de niveaux 1 et 2, flux au-dessus d'un seuil) gèrent ce périmètre. Libellés : forme courte des groupes de niveau 1, forme abrégée (`abrege`) quand la place manque, de sorte qu'aucun libellé n'est tronqué aux quatre largeurs contrôlées, zooms compris.

**Couleurs.** Par défaut (décision de l'auteur du 11 décembre 2026), chaque flux prend la couleur de son grand poste ; le réglage « Couleurs » propose aussi l'amont et l'aval, et la légende le dit. Groupes en gris neutre ; grands postes en trois teintes contrôlées ensemble (bande de luminance, saturation, séparation pour les daltonismes ; contraste inférieur à 3:1 pour deux d'entre elles, compensé par l'étiquetage de chaque bloc) ; postes en nuances de leur grand poste.

**Tests.** `tests/pathologies-vue.test.mjs` : modèle, état et adresse, navigation, graphe zoomé (groupe, grand poste, poste), tuile et bandeau, fiches (dont la mise en garde), perspective et comparaison, exports, légende, « Explorer » ; dans un navigateur, la vue à 1 440, 1 024, 768 et 390 px (ni débordement, ni libellé tronqué, ni erreur de console), puis les gestes (sélection, zoom, « Retour », clic dans le vide, fiche d'un poste estimé, exports, retour à la CSBM). Tests existants adaptés : nombre de tuiles (six), liste des périmètres de la nomenclature.

**Lisibilité des libellés (retouche du 11 décembre 2026).** Un nœud dont le libellé et le montant ne tiennent pas entre ses voisins garde son libellé seul s'il tient sur une ligne ; un montant n'est jamais dessiné sans son libellé (règle commune à toutes les vues, `src/interface/diagramme.js`), contrôlé aux quatre largeurs par `tests/pathologies-vue.test.mjs`.
