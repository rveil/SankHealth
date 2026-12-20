# Étude : le statut juridique comme champ de référence des blocs hospitaliers

Étude de faisabilité en lecture seule, branche `claude/etude-statut-juridique`, à partir de `origin/claude/integration-078` (commit `d21ff6c`, version 0.78.0 à venir). Aucun fichier de code ni de données n'est modifié ; ce document est le seul ajout.

Question de l'auteur : faut-il prendre le statut juridique (public, privé non lucratif, privé lucratif : découpage de la SAE, donc des effectifs et du nombre d'établissements) comme champ de référence des blocs hospitaliers, dans tous les périmètres, au lieu du découpage des comptes de la santé (ex-DG / ex-OQN), où les non lucratifs ex-OQN sont comptés avec les cliniques ?

## 1. Synthèse

**Réponse courte.** Le réalignement sur le statut juridique est faisable : la DREES publie désormais le montant des soins des établissements privés non lucratifs ex-OQN, de 2,3 Md€ en 2021 à 2,8 Md€ en 2025 (§ 3.1). Je recommande pourtant l'inverse : garder le découpage ex-DG / ex-OQN pour les montants et **aligner les effectifs sur ce découpage**. La SAE donne pour chaque établissement son mode de fixation des tarifs (variable `MFT`), ce qui permet d'aligner les effectifs exactement, sans estimation. Le statut juridique deviendrait une ventilation affichée en « dont », de façon visible.

Chiffres clés :

| | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---:|---:|---:|---:|---:|
| Soins des non lucratifs ex-OQN (DREES, M€) | 2 322 | 2 497 | 2 636 | 2 741 | 2 754 |
| Soins des cliniques privées (DREES, M€) | 22 165 | 22 933 | 24 449 | 25 089 | 25 859 |
| Remises conventionnelles, non ventilées (DREES, M€) | −336 | −453 | −605 | −645 | −709 |
| Entités non lucratives ex-OQN (SAE) | 605 | 614 | 615 | 618 | 612 |
| dont ESPIC (SAE) | 415 | 449 | 449 | 453 | 450 |
| Entités non lucratives ex-DG (SAE) | 617 | 605 | 598 | 607 | 614 |
| dont non ESPIC (SAE) | 52 | 48 | 43 | 50 | 48 |

Montants : DREES, *Les dépenses de santé en 2025*, édition 2026, fiche 09, tableau 1, p. 73. Entités : SAE, bases statistiques 2021 à 2025, calcul de l'étude (§ 2.3).

Les trois constats qui fondent la recommandation :

1. **« ESPIC » ne correspond à aucun des deux découpages.** En 2024, 453 des 1 025 ESPIC de la SAE sont financés comme le privé (ex-OQN), et 50 établissements non lucratifs qui ne sont pas des ESPIC sont financés comme le public (ex-DG). Le bloc du site intitulé « ESPIC, privé non lucratif (dont CLCC) » mesure en fait les non lucratifs ex-DG. Son libellé est inexact quel que soit le choix.
2. **Les comptes de la santé et l'ONDAM découpent tous deux par secteur de financement.** Pour la DREES, le secteur hospitalier public comprend les non lucratifs ex-DG (édition 2025, annexe 2, p. 195). Pour l'annexe 6 du PLFSS 2026 (p. 6), le secteur ex-DG réunit les établissements publics et « la majeure partie » des non lucratifs, le secteur ex-OQN les lucratifs et « le reste » des non lucratifs. Passer au statut juridique dissocierait les blocs hospitaliers de ces deux référentiels.
3. **Le réalignement des montants ajouterait des estimations là où il n'y en a pas.** Le montant des non lucratifs ex-OQN est publié, mais ni son financement par financeur, ni sa part des remises, ni ses modes de rémunération, ni son emploi des ressources ne le sont. Le bloc « Cliniques privées », aujourd'hui au statut « officiel » (poste p12000 entier), deviendrait en partie estimé.

## 2. Définitions et poids

### 2.1 Définitions

| Notion | Définition | Source |
|---|---|---|
| ESPIC | Établissements privés à but non lucratif « ayant fait le choix du service public hospitalier », désormais qualifiés d'établissements de santé privés d'intérêt collectif. | DREES, *Les établissements de santé en 2024*, édition 2026, annexe 2, p. 212 (extrait `sources/drees-fiches/es-2026-annexe02-extrait.txt`). |
| Code de la santé publique, article L. 6161-5 (rédaction issue de la loi n° 2016-41 du 26 janvier 2016, art. 99) | Sont qualifiés d'ESPIC : les centres de lutte contre le cancer (article L. 6162-1) ; les établissements de santé privés gérés par des personnes morales de droit privé de l'économie sociale et solidaire (1° du II de l'article 1er de la loi n° 2014-856 du 31 juillet 2014), habilités au service public hospitalier (article L. 6112-3) et poursuivant un but non lucratif. La qualification ne résulte donc plus d'une simple déclaration à l'ARS (rédaction de 2009) mais de l'habilitation au service public hospitalier. Texte fourni par l'auteur le 20 décembre 2026 ; dispositions transitoires, article 99 de la loi n° 2016-41 (texte publié au JORF du 27 janvier 2016, transmis par l'auteur le 20 décembre 2026) : l'habilitation « de plein droit » de certains établissements privés au service public hospitalier figure dans l'article L. 6112-3 lui-même (l'article 99, III, 1°, y renvoie) ; l'article 99 prévoit la négociation des avenants aux CPOM dans les six mois (II), la fin des anciens contrats de missions de service public (III), un délai de trois ans pour mettre en conformité avec l'article L. 6161-9 les contrats des praticiens libéraux pratiquant des honoraires différents dans les établissements visés à l'article 9 de la loi n° 2011-940 (IV), et la suppression au 1er janvier 2017 du dernier alinéa de l'article L. 6112-3, ces établissements relevant alors du même régime que les ESPIC (V). Non vérifiés : la faculté d'opposition et sa date limite (décret n° 2016-1505), la rédaction de 2016 de l'article L. 6112-3, et la prolongation du délai par la loi du 24 juillet 2019 (le texte transmis est celui du JORF, sans les modifications ultérieures). | Code de la santé publique, article L. 6161-5, version en vigueur (texte transmis par l'auteur). |
| Secteurs ex-DG et ex-OQN | « le secteur dit "ex-DG", qui regroupe l'ensemble des établissements publics de santé (EPS) et la majeure partie des établissements de santé privés à but non lucratif (EBNL) ; le secteur dit "ex-OQN", qui regroupe l'ensemble des établissements privés à but lucratif (EBL) et le reste des établissements de santé privés à but non lucratif (EBNL) ». | PLFSS 2026, annexe 6, p. 6 du PDF (extrait `sources/plfss/plfss-2026-annexe6-extrait.txt`). |
| Secteur hospitalier public et secteur privé des comptes de la santé | Public : hôpitaux publics, hôpitaux militaires, non lucratifs ex-DG. Privé : lucratifs et non lucratifs ex-OQN. USLD exclues de la CSBM. | DREES, *Les dépenses de santé en 2024*, édition 2025, annexe 2, p. 195 (extrait `sources/drees-methodo/cns-2025-panorama-extraits.txt`). |
| Soins hospitaliers privés | Soins des cliniques privées et des non lucratifs « relevant de l'échelle tarifaire privée, anciennement placés sous un objectif quantifié national (ex-OQN) », cures thermales comprises, rémunérations des praticiens au titre de leur activité en clinique comprises. | DREES, *Les dépenses de santé en 2025*, édition 2026, fiche 09, p. 73 (PDF dont l'empreinte SHA-256 `f134ce22…b0329b` est déjà citée dans `sources/drees-fiches/LISEZMOI.md`). |
| Variables de la SAE | `STJR` (statut juridique regroupé : 1 public, 2 privé lucratif, 3 privé non lucratif) ; `ESPIC` (0 non concerné, privé lucratif ; 1 établissement public ; 6 ESPIC ; 7 non ESPIC, privé non lucratif ; 9 indéterminé) ; `MFT` (mode de fixation des tarifs : 0 établissement public ; 1 dotation globale ou ex-DG ; 3 tarif d'autorité ; 4 établissement sous OQN ou ex-OQN ; 5 autres ; 9 indéterminé). | SAE 2024, bases statistiques, `Nomenclatures_2024.xls`, onglets « ESPIC » et « MFT » (archive dont l'empreinte est citée dans `sources/drees-sae/LISEZMOI.md`). |

### 2.2 Qui sont les non lucratifs ex-OQN

Les non lucratifs ex-OQN sont surtout les structures de dialyse et d'hospitalisation à domicile, ainsi que des établissements de soins médicaux et de réadaptation. En 2024, d'après la SAE, ils assurent environ la moitié de l'activité du secteur privé en dialyse et en HAD, et une faible part en MCO, en SMR et en psychiatrie :

| Activité, 2024 (SAE) | Non lucratifs ex-OQN | Lucratifs | Part des non lucratifs ex-OQN dans le secteur privé |
|---|---:|---:|---:|
| Séances de dialyse | 2 838 363 | 2 878 881 | 49,4 % |
| Journées d'HAD | 2 352 906 | 1 713 437 | 57,6 % |
| Journées de SMR (complètes et partielles) | 812 923 | 14 282 880 | 5,4 % |
| Séjours de MCO (complets et partiels) | 307 722 | 7 039 791 | 4,2 % |
| Journées de psychiatrie à temps plein | 144 137 | 4 981 143 | 2,8 % |

« Secteur privé » : lucratifs, non lucratifs ex-OQN et non lucratifs à tarif d'autorité ou « autres » (36 entités). Tables `DIALYSE` (séances, hors lignes « TOT »), `HAD`, `SSR` (ligne `SSR_TOT`), `MCO`, `PSY` (ligne `TOT`).

### 2.3 Poids dans la SAE

Entités géographiques répondant à la SAE ; ETP moyens annuels rémunérés des salariés, médicaux (`Q20`, ligne `M9999`) et non médicaux (`Q23`, ligne `N9999`) ; praticiens libéraux au 31 décembre (`Q20`, `EFFLIB`).

| 2024 | Entités | dont ESPIC | ETP salariés | Praticiens libéraux |
|---|---:|---:|---:|---:|
| Public | 1 429 | — | 887 411 | 2 293 |
| Non lucratif ex-DG | 607 | 557 | 124 262 | 2 048 |
| Non lucratif ex-OQN | 618 | 453 | 18 523 | 2 861 |
| Non lucratif, tarif d'autorité ou autre | 36 | 15 | 3 270 | 713 |
| Lucratif | 1 294 | — | 149 125 | 35 119 |

Les non lucratifs ex-OQN sont presque aussi nombreux que les ex-DG en entités, mais ils emploient sept fois moins de salariés (petites unités de dialyse et d'HAD). Les ETP non médicaux de 2022 ne sont pas utilisables : le CSV de la table `Q23` est tronqué dans l'archive, comme le signale déjà `sources/drees-sae/LISEZMOI.md`.

Le classement est stable d'une année à l'autre. Entre 2023 et 2024, sur les entités non lucratives présentes les deux années, 574 restent ex-DG et 595 restent ex-OQN ; une quarantaine change de catégorie (sur 1 233). Seule exception : en 2021, un peu plus d'un million de journées d'HAD relèvent de la catégorie « autres » (`MFT` 5). C'est à vérifier avant tout usage de 2021.

## 3. Le montant des non lucratifs ex-OQN

### 3.1 Source publiée

La DREES publie la ventilation du poste « soins hospitaliers privés » par producteur (édition 2026, fiche 09, tableau 1, p. 73 ; note 1 : « Sont retenus ici uniquement les EBNL sur la grille tarifaire du privé (ex-OQN) ») : voir le tableau du § 1. La somme des deux lignes, diminuée des remises, égale le total du poste (2025 : 25 859 + 2 754 − 709 = 27 904 M€). La ventilation des remises, du financement, des activités et des rémunérations des praticiens par producteur n'est pas publiée. La structure du financement (tableau 4, p. 76) et la décomposition par activité (tableau 3, p. 75) portent sur l'ensemble du poste.

L'ATIH publie les comptes financiers du « secteur public et privé non lucratif » (comptes financiers 2024). Les pages consultées ne montrent ni montant d'activité ni ventilation par secteur de financement : non retenu. Les rapports de la Commission des comptes de la sécurité sociale n'ont pas pu être consultés (service indisponible lors de la recherche).

### 3.2 Contrôle par la SAE

Le montant publié est cohérent avec une estimation indépendante. J'applique les parts d'activité de la SAE (§ 2.2) aux lignes du tableau 3 de la fiche 09 : séjours pour le MCO, les médicaments et dispositifs en sus ; journées pour le SMR, la psychiatrie et l'HAD ; séances pour la dialyse ; cures thermales exclues. J'obtiens :

| M€ | 2021 | 2022 | 2023 | 2024 | 2025 |
|---|---:|---:|---:|---:|---:|
| Estimation, hors rémunérations des praticiens | 1 738 | 1 937 | 2 091 | 2 152 | 2 163 |
| Avec rémunérations des praticiens, au prorata des praticiens libéraux | 2 147 | 2 372 | 2 606 | 2 653 | 2 675 |
| Montant publié (DREES) | 2 322 | 2 497 | 2 636 | 2 741 | 2 754 |

L'écart résiduel est de l'ordre de 3 % en 2024 et 2025. Plusieurs raisons sont plausibles : valorisation différente de l'activité, part non lucrative des médicaments en sus, rattachement des cures thermales. Le contrôle confirme l'ordre de grandeur, pas la ventilation par activité. Ce calcul est le mien, à partir des sources citées ; il n'est publié nulle part.

## 4. Effet d'un réalignement sur le statut juridique, périmètre par périmètre

| Périmètre ou objet | Ce qui change | Données disponibles |
|---|---|---|
| CSBM et DCSi, offreurs | « Cliniques privées » (`cliniques`) perd les non lucratifs ex-OQN : −2,8 Md€ en 2025, soit −9,9 % ; le bloc des non lucratifs (`espic`) les gagne. Les remises (−709 M€ en 2025), non ventilées, doivent être réparties, par exemple au prorata des médicaments en sus (estimation). | Montants publiés ; remises à estimer. |
| Statut des montants | `cliniques` passe d'« officiel » à « estimé » (remises) ; `espic` reste estimé. Les groupes de cliniques (niveau 2) changent de dénominateur. | — |
| Financeurs | Totaux inchangés. Le financement des non lucratifs ex-OQN n'est pas publié : il faut l'estimer, par exemple au prorata de la structure par activité (tableau 4) appliquée aux parts d'activité de la SAE. | À estimer. |
| Modes de rémunération | Le bloc des non lucratifs mêle des modes ex-DG (dotations, parts de l'annexe 6 du PLFSS) et des modes ex-OQN (forfaits de dialyse, d'HAD, de SMR, tirés des modes des cliniques). | À estimer. |
| Destinations | Profil d'emploi à choisir pour la part transférée (celui des cliniques ou celui des non lucratifs) : hypothèse nouvelle, sans source à sa mesure. | À estimer. |
| ONDAM | Le poste « Établissements publics et ESPIC » s'appuie sur la part Sécurité sociale des regroupements de la CSBM ; il recevrait la part des non lucratifs ex-OQN. Or les rapports de la Commission des comptes et l'annexe 6 du PLFSS raisonnent en ex-DG / ex-OQN (par exemple « MCO ex-DG » et « MCO ex-OQN », PLACSS 2025, annexe 3) : le site s'écarterait de leurs lignes. Le transfert des honoraires des libéraux en clinique vers les médecins libéraux (vue ONDAM, `consommation.json`, `ondam.postes`, `agg_med.transferts`) n'est pas touché. | Montants à estimer pour la part Sécurité sociale. |
| Vue Professionnels | Les salaires des cliniques reposent aujourd'hui sur des effectifs du privé « qui comprennent les établissements à but non lucratif hors ESPIC » (`data/professions.json`, méthode du personnel des cliniques). Ce découpage n'est ni le statut juridique ni le secteur de financement ; il est à corriger dans les deux options. Les rémunérations des praticiens libéraux exerçant chez les non lucratifs ex-OQN (2 861 praticiens en 2024) suivraient le transfert ou resteraient avec les cliniques. | SAE (ETP par statut et par `MFT`). |
| Vue « Établissements » | Absente de la branche étudiée : les périmètres de `data/nomenclature.json` sont CSBM, ONDAM, DCSi, Pathologies et Professionnels. Une vue fondée sur la SAE se découperait naturellement par statut juridique ; c'est là que ce découpage a sa place. | SAE. |
| Lecture par organisme | Les produits d'assurance maladie de l'ATIH (ESPIC hors CLCC, CLCC) sont des comptes ex-DG ; ils restent rattachés au bloc des non lucratifs, sans couvrir la part ex-OQN. | — |

**Écarts de l'audit réparés.** L'écart « ex-OQN » des onglets Effectifs des blocs `agg_espic`, `espic_hors_clcc` (non lucratifs) et `cliniques`, `agg_es_priv` (lucratifs) disparaît. L'organisme `org.espic_hors_clcc` garde un écart, ses produits ATIH étant ex-DG.

**Écarts qui restent.** Ils sont les mêmes dans les deux options : unités de soins de longue durée dans les effectifs ; honoraires des praticiens libéraux dans le montant des cliniques et non dans les effectifs salariés ; cures thermales dans le poste des soins hospitaliers privés (371 M€ en 2025, tableau 3), hors SAE ; hôpitaux des armées.

**Écarts nouveaux.** Ils n'apparaissent que si l'on réaligne les montants :
- lignes de la Commission des comptes et de l'annexe 6 du PLFSS (ex-DG / ex-OQN) ;
- prix-volume publié pour le poste p12000 entier, plus pour aucun bloc ;
- financement, modes et emploi estimés pour la part transférée ;
- 16 entités lucratives ex-DG en 2024 (`STJR` 2, `MFT` 1), à classer.

## 5. Options et recommandation

| | A. Montants et effectifs par statut juridique | B. Montants ex-DG / ex-OQN (comptes de la santé), effectifs alignés par `MFT` | C. B, plus le statut juridique affiché en « dont » |
|---|---|---|---|
| Principe | Transférer 2,3 à 2,8 Md€ par an des cliniques vers les non lucratifs. | Ne rien changer aux montants ; calculer les effectifs SAE par mode de fixation des tarifs : non lucratifs ex-DG d'un côté, lucratifs et non lucratifs ex-OQN de l'autre. | B, et une ligne « dont non lucratifs ex-OQN » dans la fiche des cliniques (montant publié, DREES), et la ventilation par statut et par ESPIC dans l'onglet Effectifs. |
| Avantages | Libellés intuitifs ; cohérent avec la SAE et une future vue « Établissements ». | Montants officiels intacts ; même champ que la DREES et que l'ONDAM ; alignement exact, sans estimation ; données publiques déjà téléchargées par `outils/extraire-sae.py` (il suffit de lire `MFT` dans la table `ID`). | Les avantages de B, et le statut juridique visible pour qui le cherche, avec des chiffres publiés. |
| Inconvénients | Financement, remises, modes et emploi estimés ; `cliniques` cesse d'être officiel ; écart avec les lignes ex-DG / ex-OQN de l'ONDAM ; refonte des niveaux 2 et des tests de conservation. | Libellés moins parlants : « Cliniques privées » regroupe les non lucratifs ex-OQN, à dire dans le libellé. | Une ligne de plus dans deux fiches. |
| Statut | Estimé (cliniques et non lucratifs). | Montants inchangés ; effectifs officiels (SAE). | Idem ; « dont » officiel (DREES). |
| Effort | Élevé (données, modèle, ONDAM, tests). | Faible (extraction SAE, encarts, libellés). | Faible à moyen. |

**Recommandation : option C.**
- Renommer les deux blocs selon le champ réel, par exemple « Privé non lucratif ex-DG (dont CLCC) » et « Cliniques et non lucratifs ex-OQN ». En effet, « ESPIC » est inexact dans les deux sens (453 ESPIC sont ex-OQN, 50 non-ESPIC sont ex-DG).
- Calculer les effectifs SAE par `MFT`, ce qui supprime l'encart ex-OQN de l'audit.
- Afficher le montant publié des non lucratifs ex-OQN en « dont », et le statut juridique en ventilation dans l'onglet Effectifs.
- Réserver le découpage par statut juridique à une vue « Établissements » si elle voit le jour : la SAE y est la source principale, et l'écart avec les comptes de la santé y serait affiché, non réparti.

## 6. Décisions pour l'auteur

1. Garder le découpage ex-DG / ex-OQN pour les montants (options B ou C), ou réaligner sur le statut juridique (option A, montants en partie estimés) ?
2. Libellés des deux blocs : lesquels ? (proposition ci-dessus)
3. Afficher le « dont non lucratifs ex-OQN » publié par la DREES dans la fiche des cliniques ?
4. Vue Professionnels : recalculer les effectifs et salaires des cliniques sur la SAE (par `MFT`), au lieu des effectifs du privé « hors ESPIC » ?
5. Classement des non lucratifs « tarif d'autorité » ou « autres » (36 entités en 2024) et des 16 lucratifs ex-DG : avec le secteur privé, avec le public, ou en note ?
6. Article L. 6161-5 vérifié sur le texte en vigueur (voir § 2.1) ; reste à vérifier les dispositions transitoires de la loi de 2016 pour les ESPIC qualifiés avant cette date.

## 7. Méthode et reproductibilité

- **Bases SAE :** bases statistiques 2021 à 2025, pièces jointes du jeu `708_bases-statistiques-sae` de data.drees, téléchargées le 20 décembre 2026. Les empreintes SHA-256 sont identiques à celles de `sources/drees-sae/LISEZMOI.md`.
- **Tables lues :** `ID`, `Q20`, `Q23`, `MCO`, `SSR` ou `SMR` (2025), `PSY`, `HAD` (fichier « a » en 2021 et 2022), `DIALYSE`. Nomenclatures SAE 2024 (`Nomenclatures_2024.xls`).
- **Calculs :** sommes par catégorie (`STJR`, `MFT`, `ESPIC`), faites hors dépôt. Aucun extrait n'est versé, pour respecter la consigne d'un seul fichier ajouté. Si l'option B ou C est retenue, l'extraction se fera dans `outils/extraire-sae.py`, avec un extrait et un LISEZMOI, comme pour les blocs actuels.
- **Fiche 09 :** édition 2026 relue en entier, tableaux 1 à 4, p. 73 à 76.
- **Non obtenus :**
  - texte de l'article L. 6161-5 (Légifrance refuse l'accès automatisé) ;
  - suite de l'annexe 2 de l'édition 2026 des *Établissements de santé* ;
  - rapports de la Commission des comptes de la sécurité sociale ;
  - classeur d'activité 2025 de l'ATIH, non ouvert.
