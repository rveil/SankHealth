# Chiffres et contenus utiles qui n'apparaissent nulle part

Audit en lecture seule, branche `claude/audit-contenus`, à partir de `origin/claude/integration-0780` (commit `4e37254`, version 0.78.0 en préparation). Aucun fichier de code ni de données n'est modifié ; ce document est le seul ajout.

Question de l'auteur : y a-t-il des chiffres ou des contenus qui n'apparaissent nulle part et qui seraient pourtant utiles ou pertinents ?

## 1. Synthèse

Le site affiche presque tout ce qu'il charge. Le reliquat utile se concentre en trois endroits :

- **des données présentes mais jamais montrées** :
  - le détail des comptes de la branche maladie et des organismes complémentaires (`organismes.json`, rubriques des « ensembles ») ;
  - les séries de financement par bloc, lues année par année mais jamais tracées ;
  - les « autres salariés » du RPPS ;
- **des extraits déjà versés au dépôt mais jamais exploités** :
  - prescriptions, honoraires détaillés, patientèle, Optam et assistants médicaux (data.ameli) ;
  - comparaisons internationales par habitant (DREES, fiche 29) ;
  - reste à charge après complémentaire par poste (DREES, *La complémentaire santé*, 2026) ;
  - revenus des non-salariés 2024 (Insee) ;
  - centres de santé dans le système international des comptes (`cns_sha`) ;
- **des contenus publiés absents**, dont les sources sont déjà au registre : activité hospitalière par statut (SAE), situation financière des hôpitaux et des cliniques (DREES, *Les établissements de santé*, fiches 26 et 27), pyramide des âges des professionnels (RPPS).

### Les dix propositions principales

| N° | Proposition | Intérêt | Effort | Où l'afficher | Données |
|---:|---|---|---|---|---|
| 1 | Prescriptions des médecins libéraux par poste (médicaments, indemnités journalières, dispositifs, soins infirmiers, kinésithérapie, biologie, transports) : la dépense que les médecins déclenchent, à côté de celle qu'ils perçoivent | Fort | Faible | Fiches des médecins, onglet Détail ; question de parcours | Extrait déjà versé |
| 2 | Évolution de la structure du financement de chaque bloc (Sécurité sociale, complémentaires, ménages) sur 2021-2025 | Fort | Faible | Fiches, onglet Évolution | Déjà dans `consommation.json` |
| 3 | Comparaisons internationales par habitant en parités de pouvoir d'achat santé, part publique, part des soins de longue durée | Fort | Moyen | Fenêtre « i » du périmètre DCSi, à côté de la part du PIB | Extrait de la fiche 29 ; séries OCDE ou Eurostat à reprendre |
| 4 | Comptes de la branche maladie : prestations dans et hors ONDAM, transferts, gestion courante | Moyen à fort | Faible | Fiche « Sécurité sociale » et fiche du périmètre ONDAM | Déjà dans `organismes.json` |
| 5 | Dépassements d'honoraires par spécialité et leur évolution, tous lieux d'exercice | Fort | Faible | Fiches des spécialités, Détail ; tableau des honoraires | Déjà dans l'extrait data.ameli des honoraires |
| 6 | Reste à charge après assurance maladie complémentaire, par poste de soins et par niveau de vie | Fort | Faible à moyen | Fenêtre du reste à charge (déciles), fiche « Ménages » | Extrait déjà versé |
| 7 | Activité des établissements (séjours, journées, séances de dialyse) par catégorie et par statut | Moyen à fort | Moyen | Vue « Établissements », onglet Effectifs ou Détail | SAE, bases déjà lues par `outils/extraire-sae.py` |
| 8 | Rapprochement des honoraires de l'Assurance Maladie et des comptes de la santé (spécialistes en cabinet et en clinique) | Moyen | Faible | Fiche « Médecins spécialistes », Détail | Déjà dans `organismes.json` |
| 9 | Taxe de solidarité additionnelle : ce que les contrats complémentaires reversent à l'Assurance Maladie | Moyen | Faible | Fiche « Organismes complémentaires » | Déjà dans `organismes.json` |
| 10 | Situation financière des hôpitaux publics et des cliniques (résultat, déficit, investissement) | Moyen à fort | Moyen | Fiches des hôpitaux et des cliniques, Détail ; vue « Établissements » | Fiches 26 et 27 de *Les établissements de santé* (déjà au registre) |

Viennent ensuite, à intérêt moindre ou à effort plus fort :
- patientèle et médecin traitant, taux d'adhésion à l'Optam, assistants médicaux ;
- revenus des non-salariés 2024 de l'Insee (plus récents que ceux de la DREES) ;
- âge des professionnels ;
- centres de santé par fonction dans le système international des comptes ;
- comptes des groupes d'entreprises de santé (Ésane).

## 2. Données présentes mais non affichées

### 2.1 Méthode

J'ai relevé toutes les clés des fichiers `data/*.json` et cherché leur lecture dans `src/` (fiches, fenêtres, Explorer, exports). Les lectures génériques, par itération (`Object.keys`, `Object.entries`), ont été vérifiées à la main : elles expliquent la plupart des clés absentes du code. Sont considérées comme affichées :
- les clés lues par une fonction qui alimente une fiche, une fenêtre, un tableau ou un export ;
- les clés recensées comme enregistrements sur la page « Sources et méthodes » (libellé et source, sans valeur), mais seulement pour leur existence, non pour leurs chiffres.

Les 172 sources du registre (`data/sources.json`) ont été confrontées aux données et au code. Les 375 fichiers de `sources/` l'ont été aux données et aux scripts d'import de `outils/`.

### 2.2 Données à valeur pour le lecteur

| Données | Fichier et chemin | Contenu | Où elles servent aujourd'hui | Intérêt |
|---|---|---|---|---|
| Décomposition des charges de la branche maladie | `organismes.json`, ensemble `regimes_maladie`, `decomposition_total_source` (2021-2025) | Prestations sociales, dont ONDAM et hors ONDAM, transferts, gestion courante, autres charges. 2021 : 214,0 Md€ de prestations, dont 200,4 dans l'ONDAM, 13,6 hors ONDAM ; 14,4 Md€ de transferts ; 7,0 Md€ de gestion courante (CCSS, septembre 2023, tableau 14, p. 27) | Écart de champ seulement (total) | Moyen à fort : situe l'ONDAM dans les comptes de la branche |
| Consolidation des régimes | même ensemble, `consolidation` | Dotations d'équilibrage, base consolidée, écart résiduel | Aucun affichage | Faible (technique) |
| Taxe de solidarité additionnelle | `organismes.json`, ensemble `complementaires`, `taxe_solidarite_additionnelle` (2021-2025) | 2,4 Md€ en 2021 (CCSS, septembre 2023, tableau 2, p. 181) : flux des contrats complémentaires vers l'Assurance Maladie, hors CSBM | Aucun affichage | Moyen : montre que les complémentaires financent aussi la Sécurité sociale |
| Rapprochement des honoraires des spécialistes | `organismes.json`, ensemble `medecins_specialistes`, `rapprochement_assurance_maladie` (2025) | 21,5 Md€ d'honoraires (data.ameli), dont 4,6 hors champ, soit 16,9 Md€ comparables, face à 17,4 Md€ de la DREES (11,3 en cabinet, 6,1 en clinique) ; écart de −0,45 Md€ | Aucun affichage | Moyen : explique en un tableau l'écart de champ « cabinet ou clinique » relevé par l'audit des champs |
| Raccord entre éditions des comptes (spécialistes) | même ensemble, `raccord_editions` | Total d'une édition, lignes exclues, total comparable, total de l'édition 2026 | Aucun affichage | Faible à moyen (révisions) |
| Honoraires des généralistes, avec et sans MEP | ensemble `medecins_generalistes`, `total_source_assurance_maladie` | Honoraires data.ameli par mode d'exercice | Aucun affichage (le montant du nœud vient de la DREES) | Faible |
| Poids appliqués aux hôpitaux | ensemble `hopitaux_publics`, `poids_appliques` | Parts de l'ATIH 2022 (CHU 35,9 %, CH 49,6 %, ESPIC 14,5 %) | Repris dans la méthode des offreurs (texte) | Faible (déjà dit) |
| Structure du financement de chaque bloc, année par année | `consommation.json`, `offreurs[].financement.par_annee` | Montants par financeur, 2021-2025 | Fiche : parts de l'année seulement | Fort (proposition 2) |
| Autres salariés du RPPS | `effectifs.json`, `rpps_exercices.*.autre_salarie` | Médecins, dentistes, pharmaciens, sages-femmes, kinésithérapeutes salariés hors hôpital (centres de santé, PMI, médecine du travail, industrie) ; 35 121 médecins au 1er janvier 2026 | Compris dans le total publié, jamais isolé | Moyen : dit ce que l'effectif hospitalier ne compte pas |
| Décomposition par poste des dépenses de la cartographie | `pathologies.json`, `groupes[].montants` (24 postes : `mco_public`, `mco_prive`, `ssr_*`, `had_*`, `psy_*`…) | Montants par poste fin et par secteur public / privé | Agrégés en 13 postes et 3 grands postes dans la vue Pathologies | Moyen : public / privé par pathologie |

### 2.3 Résiduel technique

Ces clés n'ont pas vocation à s'afficher :
- marqueurs `a_valider` et `libelle_a_valider`, `sous_titre_a_valider` ;
- libellés de la source (`perspective.categories_liberaux.*.libelle_source`) ;
- typologie `pathologies.natures` ;
- `consommation.offreurs[].drees.report_negatif` : dit en clair dans la méthode des sages-femmes et des autres auxiliaires.

Les extraits de travail d'Open DAMIR (fichiers `natures-*`, `mft-*`, `correspondance-natures.tsv`, scripts) et le catalogue de data.ameli servent à des contrôles et à des imports ; ils ne sont pas destinés au lecteur.

Cinq sources du registre ne sont citées par aucune donnée ni aucun texte :
- `ccsf` (revenus des dentistes et sages-femmes, CARCDSF) ;
- `drees_oc_2025` (rapport 2025 sur les organismes complémentaires) ;
- `plfss_2027_annexe6` ;
- `ccomptes_2017_chu` ;
- `anm_2024_merri`.

Les deux dernières seraient utiles à la fiche des CHU : enseignement, recherche, MERRI.

### 2.4 Extraits versés au dépôt, non exploités

| Extrait | Contenu | Intérêt | Effort |
|---|---|---|---|
| `sources/data-ameli/extraits/prescriptions-france-2021-2025.csv` | Montants prescrits par les médecins libéraux, par spécialité et par poste, en base de remboursement. 2025, ensemble des médecins : 62,1 Md€, dont médicaments 20,3, indemnités journalières 14,6, dispositifs de la LPP 7,2, soins infirmiers 5,9, kinésithérapie 5,3, biologie 3,5, transports 1,9 | Fort | Faible |
| `…/honoraires-detailles-france-2021-2025.csv` | Honoraires par nature (actes cliniques, actes techniques, forfaits, dépassements), par spécialité | Moyen | Faible |
| `…/patientele-france-2021-2025.csv` | Patients uniques et patients « médecin traitant » par spécialité | Moyen | Faible |
| `…/optam-france-2021-2025.csv` | Médecins adhérents à l'Optam et taux d'adhésion, par spécialité | Moyen (complète le tableau par secteur) | Faible |
| `…/assistants-medicaux-france-2019-2025.csv` | Contrats d'aide à l'emploi d'assistants médicaux (de 2 459 fin 2021 à 9 304 fin 2025, `docs/recherche/data-ameli.md`) | Faible à moyen | Faible |
| `sources/drees-etat/cns-2026-fiche29-extrait.txt` | DREES, édition 2026, fiche 29 : DCSi par habitant en PPA santé en 2025 (États-Unis 6 220 €, Allemagne 5 670 €, Suisse 5 320 €, France 5 140 €) ; part des administrations publiques dans l'UE (74,3 %) ; soins de longue durée | Fort | Moyen (texte seulement : les séries par pays sont à reprendre de l'OCDE ou d'Eurostat) |
| `sources/drees-complementaire/cs26-fiches-14-15-extrait.txt` | DREES, *La complémentaire santé*, édition 2026, fiches 14 et 15 : reste à charge après complémentaire (150 € par personne en moyenne, dont 120 € dus à la liberté tarifaire), décomposition par poste (graphique 6), distribution, taux d'effort | Fort | Faible à moyen (les déciles sont déjà affichés ; le détail par poste ne l'est pas) |
| `sources/insee/non-salaries-2024-sante-extrait.csv` | Revenus des non-salariés de la santé en 2024 (médecins et dentistes : 10 180 € par mois en moyenne, hors micro-entrepreneurs ; France hors Mayotte) | Moyen : plus récent que les revenus de la DREES (2021) affichés dans la vue Professionnels | Faible |
| `sources/drees/cns_sha-hp34-2021-2025.csv` | Centres de santé ambulatoires dans le système international des comptes, par fonction et par financeur | Faible à moyen | Faible |
| `sources/insee/esane-2023-cr-groupes-extrait.csv` | Comptes de résultat des groupes d'activité de la santé humaine (Ésane 2023) | Faible (contrôle des profils d'emploi) | Moyen |
| `sources/drees-fiches/cns-2026-ouvrage-centres-sante-extrait.txt`, `…-infirmiers-extrait.txt` | Pages de l'ouvrage sur les centres de santé et les soins infirmiers | Contrôle ; déjà résumé dans les méthodes | — |
| `sources/ccss/*-remunerations-forfaitaires-extrait.txt` (2022 à 2026) | Rémunérations forfaitaires des professionnels de ville (ROSP, forfaits structure, médecin traitant…) par année | Moyen : série des forfaits face aux actes | Moyen (tableaux à transcrire) |

## 3. Contenus publiés pertinents absents

Les sources ci-dessous sont déjà au registre ou dans le jeu d'une source du registre.

| Contenu | Source publique précise | Intérêt | Effort | Où |
|---|---|---|---|---|
| Structure du financement par poste dans le temps (part de la Sécurité sociale, des complémentaires, des ménages) | data.drees, jeu `cns_financement`, déjà extrait (`sources/drees/cns_financement-2021-2025.csv`) | Fort | Faible | Onglet Évolution de chaque bloc : courbes des parts |
| Reste à charge par poste, en euros et en part | même jeu (financeur f300 « ménages ») ; DREES, édition 2026, fiche sur le reste à charge | Fort | Faible | Fiche « Ménages » : classement des postes par reste à charge |
| Dépassements d'honoraires par spécialité, série 2021-2025 | data.ameli, jeu `honoraires` (dépassements totaux), extrait déjà versé | Fort | Faible | Fiches des spécialités ; tableau des honoraires |
| Comparaisons internationales : DCSi par habitant en PPA, part publique, reste à charge des ménages, soins de longue durée | DREES, édition 2026, fiche 29 ; séries : OCDE, *Statistiques de la santé* (jeu SHA) ou Eurostat, `hlth_sha11_hf` | Fort | Moyen | Fenêtre « i » de la DCSi ; tableau des pays déjà présent pour la part du PIB |
| Activité hospitalière : séjours MCO, journées de SMR et de psychiatrie, journées d'HAD, séances de dialyse, par catégorie et par statut | SAE, bases statistiques 2021-2025 (tables `MCO`, `SSR`/`SMR`, `PSY`, `HAD`, `DIALYSE`), déjà téléchargées pour l'onglet Effectifs | Moyen à fort | Moyen | Vue « Établissements » : tableau d'activité, onglet Effectifs ou Détail |
| Situation financière des établissements : résultat net, déficit, effort d'investissement, endettement | DREES, *Les établissements de santé*, édition 2026, fiches 26 (cliniques) et 27 (hôpitaux publics), déjà au registre ; ATIH, comptes financiers 2024 | Moyen à fort | Moyen | Fiches des hôpitaux et des cliniques, Détail |
| Âge des professionnels (part des 60 ans ou plus, âge moyen) | DREES, démographie des professionnels de santé (RPPS), feuilles par tranche d'âge des fichiers déjà cités | Moyen | Moyen (extraction des tranches d'âge) | Vue Professionnels, onglet Effectifs |
| Enseignement et recherche des CHU (MERRI) | Cour des comptes, 2017 ; Académie nationale de médecine, 2024 (au registre, jamais cités) | Moyen | Faible (texte) | Fiche des CHU et CHR |
| Prix et volume | Déjà affiché (onglet Évolution) | — | — | — |
| Reste à charge par décile de niveau de vie | Déjà affiché (fenêtre du reste à charge) | — | — | — |

## 4. Classement : intérêt × effort

| | Effort faible | Effort moyen | Effort fort |
|---|---|---|---|
| **Intérêt fort** | Prescriptions des médecins (1) ; financement par bloc dans le temps (2) ; dépassements par spécialité (5) ; reste à charge par poste | International par habitant (3) ; reste à charge après complémentaire par poste (6) | — |
| **Intérêt moyen** | Branche maladie (4) ; rapprochement des honoraires (8) ; taxe de solidarité additionnelle (9) ; patientèle, Optam, assistants médicaux ; revenus Insee 2024 ; autres salariés du RPPS ; MERRI | Activité hospitalière (7) ; finances des établissements (10) ; âge des professionnels ; forfaits des professionnels de ville | — |
| **Intérêt faible** | Centres de santé (système international) ; consolidation des régimes ; raccord des éditions | Comptes Ésane des groupes | — |

Points d'attention pour l'auteur :

- **Prescriptions.** Les montants sont en base de remboursement, non en dépense ; ils ne s'ajoutent pas au diagramme, puisque la dépense prescrite est déjà comptée chez l'exécutant. À afficher comme repère hors champ, avec l'encart de champ prévu par la règle de l'audit des champs.
- **International.** Les pays et années disponibles varient selon la source ; garder la règle « une donnée absente n'est pas estimée ».
- **Revenus de l'Insee.** Le champ diffère de celui de la DREES (non-salariés, micro-entrepreneurs à part, médecins et dentistes réunis) : repère, non substitut.
- **Comptes de la branche maladie.** Champ PUMa, plus large que l'ONDAM : l'écart est déjà affiché et doit le rester.

## 5. Méthode

- **Clés des données :** relevé par script de toutes les clés de `data/*.json` (années, codes et départements exclus), recherche dans `src/`, puis vérification manuelle des lectures génériques (`src/carte.js`, `src/contexte.js`, `src/effectifs.js`, `src/organismes.js`, `src/sources-methodes.js`, `src/exercice-coordonne.js`).
- **Registre :** identifiants de `data/sources.json` cherchés dans les autres fichiers de données et dans le code.
- **Extraits de `sources/` :** nom de fichier cherché dans `data/` et `outils/` ; contenu des extraits non référencés lu pour juger de leur intérêt.
- **Chiffres cités :** lus dans les fichiers du dépôt, à la référence indiquée. Les sommes de l'extrait des prescriptions sont mes calculs.
- **Limites :**
  - l'affichage n'a pas été parcouru dans le navigateur pour cette étude : une clé lue par le code est réputée affichée ;
  - l'Explorer et les exports CSV et JSON n'ont été contrôlés que par le code.
