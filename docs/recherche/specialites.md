# Montants par spécialité : note de faisabilité (lot 4, phase 1)

Note de recherche, 10 décembre 2026. Objet : dire si l'on peut rapporter les montants du site aux effectifs par spécialité (généralistes, spécialistes par grande spécialité, autres professions), au-delà du ratio « par professionnel » actuel (`src/perspective.js`, `data/perspective.json`), avec quelles sources, quel champ, quelles années et quel statut. Cadre : `docs/lots/lot-4-specialites.md`. Aucune modification de `data/`, `src/`, `tests/`, `outils/` ni `sources/`. Seules des statistiques agrégées publiques ont été consultées ; aucune donnée du SNDS. Le revenu net et la dimension territoriale sont hors champ (écartés par le cadrage).

Conventions : « officiel » = valeur publiée reprise telle quelle ; « calculé » = opération sur des valeurs publiées ; « supposé » = hypothèse non vérifiée. Montants en euros courants ; k€ = milliers d'euros.

## En bref

- **Faisable, avec une réserve de champ majeure.** Les deux termes du ratio existent en source publique, par spécialité, pour toutes les années du site (2021 à 2025).
- **Couple cohérent : data.ameli seul.** Le jeu `honoraires` (montants) et le jeu `demographie-exercices-liberaux` (effectifs) portent sur le même champ : professionnels libéraux ayant perçu au moins un euro d'honoraires, honoraires perçus partout (cabinet et clinique), 38 catégories dont 23 spécialités médicales, 2010 à 2025. Les extraits France entière sont déjà dans le dépôt (`sources/data-ameli/extraits/`).
- **Couple « modèle ÷ RPPS » : trompeur pour les spécialités qui opèrent en clinique.** Les montants par spécialité du modèle sont les « soins courants de ville » des comptes de la santé ; les honoraires perçus en clinique (7,1 Md€ en 2025) sont rangés par la DREES dans l'hospitalisation privée, sans détail par spécialité. Conséquence (calculé, 2025) : 68 k€ par anesthésiste libéral selon le modèle, contre 476 k€ d'honoraires par anesthésiste selon data.ameli. Le ratio actuel des « Médecins spécialistes » porte le même biais, en plus petit (§ 4.1).
- **Le RPPS de la DREES ne croise le mode d'exercice qu'avec 14 groupes de spécialités** : pas d'effectif libéral public pour la chirurgie orthopédique, la radiothérapie, la radiologie ni la médecine vasculaire (§ 2.1).
- **Ce sont des honoraires, pas des revenus** : pour les plateaux techniques (radiothérapie : 2,26 M€ d'honoraires par radiothérapeute libéral en 2025), le ratio reflète surtout l'équipement. Il faut une mention fixe, ou ne pas l'afficher (question 2).
- **Proposition** : en phase 2, un repère « honoraires par professionnel libéral » tiré de data.ameli dans la fiche de chaque spécialité et profession, distinct du montant du nœud, au statut « calculé » ; une mention sur le ratio actuel des spécialistes. Cinq choix à trancher (§ 8).

## 1. Ce que le site contient déjà

| Élément | Contenu | Années | Source |
|---|---|---|---|
| Offreur « Médecins spécialistes » (`ms`), détaillé | 10 spécialités et l'imagerie (`spec_ophtalmologie`, `spec_cardiologie`, `spec_radiotherapie`, `spec_gynecologie`, `spec_psychiatrie`, `spec_orl`, `spec_pediatrie`, `spec_dermatologie`, `spec_orthopedie`, `spec_anesthesie`, `imagerie`), en parts du montant de `ms` | 2021 à 2025 ; orthopédie absente en 2024 (lacune `ms_specialites_2021_2024`) | DREES, comptes de la santé, éditions 2024 et 2026 (`data/organismes.json`, `data/consommation.json`, `detail_offreurs`) |
| Offreur « Médecins généralistes » (`mg`), détaillé | hors MEP et MEP | 2021 à 2025 | data.ameli (2021-2023), DREES (2024-2025) |
| Offreur « Autres professionnels » (`autres_ps`), détaillé | orthophonistes, orthoptistes, pédicures-podologues… | 2021 à 2025 | DREES, `cns_financement` |
| Ratio « par professionnel » (fiches) | montant du nœud ÷ effectif libéral exclusif + mixte au 1er janvier, pour `mg`, `ms`, `agg_med`, `mk`, `sage_femmes`, `dentistes` ; aucun pour les infirmiers ni les pharmacies | 2021 à 2025 | DREES, RPPS (`data/perspective.json`, `effectifs`, `correspondances_effectifs`) |

Le lot 4 consiste donc surtout à **ajouter un dénominateur** aux membres déjà détaillés (`spec_*`, `mg_hors_mep`, `mg_mep`, membres de `autres_ps`), et un ratio pour les infirmiers.

## 2. Sources d'effectifs

### 2.1 DREES, répertoire RPPS (déjà utilisé par le site)

DREES, « La démographie des professionnels de santé depuis 2012 », pièce jointe « Médecins RPPS 2012-2026.xlsx », publication du 2 juillet 2026 (`data.drees.solidarites-sante.gouv.fr`, jeu `la-demographie-des-professionnels-de-sante-depuis-2012`), téléchargée le 10 décembre 2026, SHA-256 `16481f22ab583c6426fe3dc8d76b30021b32e2ec8f024a66d275b11999269a08`. Champ (onglet « Lisez-moi ») : médecins inscrits à l'Ordre, actifs au 1er janvier, France entière ; en 2024, extraction au 30 septembre et activité reconstruite au 1er janvier.

- **Onglet « Effectifs »** : croise `specialites` (14 groupes) et `exercice` (libéral, mixte, salarié hospitalier, autre salarié), par âge, sexe et territoire. Les 14 groupes : médecine générale, chirurgie, ophtalmologie, ORL, anesthésie-réanimation, cardiologie, dermatologie, gastro-entérologie, gynécologie, pédiatrie, pneumologie, psychiatrie, plateaux techniques, autre spécialité.
- **Onglet « Effectifs par spécialités »** : 90 spécialités détaillées (codes SM), **sans mode d'exercice**. Exemple : chirurgie orthopédique (SM08) 4 150 en 2025, tous modes.
- Conséquence : un effectif libéral par spécialité n'existe que pour les 14 groupes. Il manque pour l'orthopédie (fondue dans « chirurgie »), la radiothérapie et la radiologie (fondues dans « plateaux techniques » avec la biologie et l'anatomopathologie, que les comptes de la santé rangent dans les laboratoires) et la médecine vasculaire (dans « autre spécialité », alors que la DREES la compte avec la cardiologie dans les montants).
- Unité : personnes physiques. Le mixte compte pour un, quelle que soit sa part libérale. **Aucun équivalent temps plein public** dans ce fichier.
- Autres professions : séries RPPS pour les chirurgiens-dentistes (2012-2026), les sages-femmes (2012-2026), les kinésithérapeutes (2017-2026) et les pédicures-podologues (2018-2026). Pour les orthophonistes et les orthoptistes, le RPPS ne commence qu'en 2025 (2012-2024 dans ADELI) : **rupture de série en 2025**. Pour les infirmiers, seule une pièce « Infirmières libérales SNDS 2012-2023 » existe, sans 2024 ni 2025 (liste des pièces jointes lue par l'API le 10 décembre 2026).

### 2.2 data.ameli, `demographie-exercices-liberaux`

Cnam, data.ameli.fr, jeu `demographie-exercices-liberaux` (mise à jour du catalogue le 12 octobre 2026, licence ODbL), extrait France entière 2020-2025 déjà conservé : `sources/data-ameli/extraits/effectifs-exercices-liberaux-france-2020-2025.csv` (SHA-256 de l'extrait dans `sources/data-ameli/LISEZMOI.md`).

- 38 catégories : 23 spécialités médicales (dont cardiologues et médecins vasculaires séparés, radiologues, radiothérapeutes, médecins nucléaires, pathologistes ; « chirurgiens » non détaillés), généralistes hors MEP et MEP, dentistes omnipraticiens et spécialistes d'orthopédie dento-faciale (ODF), infirmiers, kinésithérapeutes, sages-femmes, orthophonistes, orthoptistes, pédicures-podologues, et les agrégats.
- Champ (page « Méthode », résumé au § 6 de `docs/recherche/data-ameli.md`) : actifs au 31 décembre, au moins un euro d'honoraires dans l'année, remplaçants non comptés, comptés au cabinet principal ; pour le mixte, seule la partie libérale est prise en compte, et les praticiens hospitaliers exerçant en libéral à l'hôpital y sont comptés.
- Niveaux : la Cnam compte 11 % à 15 % de médecins libéraux de moins que la DREES (tableau 13 de `docs/recherche/data-ameli.md`). Ce n'est pas une erreur : la Cnam ne retient que les praticiens qui ont facturé.

### 2.3 Moyennes publiées par data.ameli (`honoraires-detailles`)

Le jeu publie aussi un **montant moyen par professionnel** (`montant_honoraires_moyens`). Le dénominateur qu'il implique (total ÷ moyenne, calculé) est inférieur de 10 % à 20 % à l'effectif libéral du jeu `demographie-exercices-liberaux` (en 2025 : cardiologues 4 179 contre 5 089, calculé). La définition de ce dénominateur n'a pas pu être vérifiée : la page « Méthode » est servie par un script et son texte n'a pas pu être lu le 10 décembre 2026. Hypothèse (supposée) : les moyennes ne portent que sur les praticiens actifs toute l'année. À ne pas utiliser tant que la définition n'est pas établie.

## 3. Sources de montants

| Source | Maille | Champ | Années |
|---|---|---|---|
| DREES, comptes de la santé, édition 2026, fiche 12, tableau 2 (p. 3 du PDF de la fiche ; p. 96 de l'ouvrage), déjà dans le modèle | 24 lignes de spécialité, avec colonnes secteur 1, secteur 2 Optam, secteur 2 hors Optam, **centres de santé** | soins courants de spécialistes **en ville** (cabinets et centres de santé), tous financeurs, hors radiologues (imagerie à part), anatomopathologistes, stomatologues, prévention | 2025 ; 2021-2024 par les éditions 2024 et 2025, nomenclatures différentes |
| DREES, comptes de la santé, édition 2026, fiche 9, tableau 2 (p. 77 du PDF de l'ouvrage, extrait `sources/drees-fiches/cns-2026-ouvrage-remunerations-extrait.txt`) | 8 grandes catégories (spécialités de médecine, de chirurgie, médico-chirurgicales, plateaux techniques, généralistes, biologie, kinésithérapeutes, autres) | rémunérations des praticiens **en clinique** : 6 775 M€ en 2024, 7 090 M€ en 2025 | 2024 et 2025 |
| data.ameli, `honoraires` (déjà dans le dépôt) | 38 catégories (§ 2.2) | honoraires sans dépassement + dépassements des libéraux, **tous lieux d'exercice**, tous régimes ; hors forfaits techniques d'imagerie (supposé : les honoraires des radiologues, 3,4 Md€ en 2025, sont inférieurs de 34 % au poste « imagerie » du modèle, forfaits techniques compris) | 2010 à 2025 |
| data.ameli, `honoraires-detailles` (déjà dans le dépôt) | mêmes catégories, par type d'honoraires (actes, forfaits, déplacements, dépassements) | idem | 2010 à 2025 |
| Open DAMIR, `sources/open-damir/ventilation-2024.tsv` | spécialité administrative du médecin (`PSE_SPE_SNDS`) | remboursé et dépense, tous lieux | 2024 seulement ; contrôle possible, pas une série |

## 4. Concordance de champ entre montants et effectifs

### 4.1 Ville et clinique : l'écart principal

Les comptes de la santé rangent les honoraires perçus en clinique dans les « soins hospitaliers privés » (offreur `cliniques` du modèle), sans les ventiler par spécialité fine. Un spécialiste libéral qui opère ou endort en clinique a donc l'essentiel de son activité hors du montant `spec_*` du modèle, mais il est compté dans l'effectif libéral.

**Tableau 1 — Montant par professionnel libéral en 2025 : modèle ÷ RPPS et data.ameli ÷ data.ameli (k€ par personne ; calculé)**

| Spécialité (modèle) | Montant du modèle (Md€) | Effectif RPPS libéral + mixte, 1er janvier | Modèle ÷ RPPS | Honoraires data.ameli (M€) | Effectif data.ameli, 31 décembre | data.ameli ÷ data.ameli | Écart des montants (data.ameli ÷ modèle − 1) |
|---|---:|---:|---:|---:|---:|---:|---:|
| Ophtalmologie | 2,307 | 4 777 | 483 | 2 586 | 4 323 | 598 | +12,1 % |
| Cardiologie et médecine vasculaire | 1,674 | 5 379 (cardiologie seule) | 311 | 2 013 (cardiologues + médecins vasculaires) | 6 125 | 329 | +20,3 % |
| Gynécologie | 0,992 | 4 681 | 212 | 1 178 | 4 352 | 271 | +18,7 % |
| Psychiatrie | 0,927 | 6 660 | 139 | 1 007 | 6 349 | 159 | +8,6 % |
| ORL | 0,521 | 2 100 | 248 | 590 | 1 948 | 303 | +13,3 % |
| Pédiatrie | 0,512 | 3 268 | 157 | 498 | 2 768 | 180 | −2,8 % |
| Dermatologie | 0,493 | 2 787 | 177 | 537 | 2 434 | 221 | +8,9 % |
| **Anesthésie-réanimation** | **0,342** | 5 025 | **68** | **1 905** | 4 004 | **476** | **+456,9 %** |
| **Chirurgie orthopédique** | **0,481** | non publié | — | 3 290 (tous chirurgiens) | 8 134 | 405 (tous chirurgiens) | non comparable |
| Radiothérapie | 1,278 | non publié | — | 1 259 | 557 | 2 261 | −1,5 % |
| Imagerie (forfaits techniques compris) | 5,761 | non publié | — | 3 800 (radiologues + médecins nucléaires) | 6 262 | 607 | −34,0 % |

Sources : montants du modèle, `data/organismes.json` (DREES, comptes de la santé, édition 2026, fiche 12, tableau 2, colonne « Total » ; imagerie : membre `imagerie` de l'offreur `ms`, même fichier) ; RPPS, onglet « Effectifs », France entière, tous âges et sexes, colonne `effectif_2025` ; data.ameli, extraits `honoraires-france-2021-2025-toutes-professions.csv` (sans dépassement + dépassements) et `effectifs-exercices-liberaux-france-2020-2025.csv` (exclusif + mixte), année 2025. Les mêmes calculs pour 2021 et 2024 donnent les mêmes ordres de grandeur (anesthésie : +451 % et +443 %).

Lecture :

- Pour les spécialités surtout exercées en cabinet (psychiatrie, pédiatrie, dermatologie), les deux couples concordent à 10 % près sur les montants ; l'écart restant tient aux honoraires de clinique, aux centres de santé (§ 4.2) et à la nomenclature (§ 4.5).
- Pour l'anesthésie et la chirurgie, le montant du modèle n'est qu'une petite part de l'activité : le ratio « modèle ÷ effectif » (68 k€ par anesthésiste) serait faux pour le lecteur, qui le lirait comme une dépense par praticien.
- **Le ratio actuel des spécialistes est touché aussi.** En 2025, les rémunérations des spécialistes en clinique (médecine 2 774, chirurgie 2 178, médico-chirurgicales 834, plateaux techniques 298 : 6 084 M€, fiche 9, tableau 2) ne sont pas dans `ms` ; rapportées aux 64 961 spécialistes libéraux et mixtes du RPPS, elles représentent environ 94 k€ par praticien (calculé) absents du ratio affiché aujourd'hui.

### 4.2 Centres de santé

Les montants `spec_*` comprennent les centres de santé (510 M€ en 2025, dont 281 M€ en ophtalmologie, soit 12 % de la ligne ; fiche 12, tableau 2), dont les médecins sont salariés et donc hors de l'effectif libéral. La colonne « centres de santé » n'existe que dans l'édition 2026 (année 2025). data.ameli ne compte que les libéraux, au numérateur comme au dénominateur.

### 4.3 Honoraires, forfaits techniques et revenus

data.ameli publie des honoraires, charges comprises. Pour les plateaux techniques, l'écart avec un revenu est considérable : radiothérapeutes 2 261 k€, médecins nucléaires 723 k€, pathologistes 778 k€, ODF 701 k€ par praticien en 2025 (calculé). Les forfaits techniques d'imagerie (rémunération des équipements) sont dans le poste « imagerie » du modèle mais vraisemblablement pas dans les honoraires des radiologues (supposé, d'après l'écart de −34 %).

### 4.4 Mode d'exercice et unité de compte

- Libéral exclusif + mixte, en têtes, comme le ratio actuel. La part de mixtes varie beaucoup : 2 % des kinésithérapeutes, 7 % des généralistes hors MEP, 31 % à 35 % des psychiatres, cardiologues, radiothérapeutes, 48 % des médecins nucléaires (data.ameli, 2025, calculé). Plus la part de mixtes est forte, plus le ratio par tête sous-estime l'activité d'un libéral exclusif.
- Exclusifs seuls au dénominateur : impossible proprement, les honoraires des mixtes étant inclus au numérateur.
- Équivalents temps plein : aucune source publique par spécialité.

### 4.5 Dates et nomenclatures

- Le RPPS donne l'effectif au 1er janvier N, data.ameli au 31 décembre N ; le site rapporte aujourd'hui le montant de N à l'effectif du 1er janvier N.
- Pédopsychiatrie : comptée avec la pédiatrie dans l'édition 2026 des comptes de la santé, avec la psychiatrie dans le RPPS (SM43, SM92 : 595 en 2025, tous modes) et, vraisemblablement, dans data.ameli (supposé).
- Génétique médicale : dans le groupe « pédiatrie » du RPPS (363 en 2025, tous modes).
- Cardiologie : la ligne DREES comprend la médecine vasculaire, le groupe RPPS non (SM61 est dans « autre spécialité ») ; data.ameli sépare les deux, qu'on peut additionner.
- Pédicures-podologues : rupture en 2025 dans data.ameli (honoraires 91 M€ en 2024, 575 M€ en 2025, dont 376 M€ de dépassements) ; cause non établie : à exclure ou à signaler.

## 5. Années disponibles

| Série | Années | Remarque |
|---|---|---|
| Montants `spec_*` du modèle | 2021-2025 | orthopédie absente en 2024 ; trois éditions et trois nomenclatures |
| Honoraires data.ameli | 2010-2025 | une seule source, même nomenclature ; 2021-2025 suffisent pour le site |
| Effectifs data.ameli | 2010-2025 | idem |
| Effectifs RPPS, 14 groupes × mode | 2012-2026 | |
| Rémunérations en clinique (fiche 9) | 2024-2025 | 8 catégories |

## 6. Maille proposée

Une ligne par catégorie de data.ameli, rattachée au nœud du modèle qui lui correspond, sans changer le diagramme :

- **Spécialistes** : ophtalmologues, cardiologues + médecins vasculaires, gynécologues, psychiatres, ORL, pédiatres, dermatologues, anesthésistes-réanimateurs (membres `spec_*`) ; radiothérapeutes et radiologues selon la question 2 ; pas de ratio pour la chirurgie orthopédique (« chirurgiens » non détaillés) ; les autres spécialités de data.ameli (gastro-entérologues, pneumologues, rhumatologues, neurologues…) n'ont pas de nœud propre : elles pourraient figurer dans un tableau de la fiche « Médecins spécialistes » (question 5).
- **Généralistes** : hors MEP et MEP (membres de `mg`).
- **Autres professions** : infirmiers (aucun ratio aujourd'hui), kinésithérapeutes, sages-femmes, dentistes omnipraticiens et ODF, orthophonistes, orthoptistes ; pédicures-podologues selon la question 2.

**Tableau 2 — Honoraires par professionnel libéral, data.ameli (k€ par personne ; calculé)**

| Catégorie data.ameli | 2021 | 2025 | Part des mixtes en 2025 | Part des dépassements en 2025 |
|---|---:|---:|---:|---:|
| Généralistes hors MEP | 173 | 189 | 7 % | 1 % |
| Généralistes à expertise particulière (MEP) | 164 | 178 | 13 % | 7 % |
| Ensemble des spécialistes | 320 | 375 | 28 % | 22 % |
| Infirmiers | 98 | 106 | 3 % | 0 % |
| Masseurs-kinésithérapeutes | 81 | 87 | 2 % | 3 % |
| Sages-femmes | 67 | 78 | 18 % | 1 % |
| Chirurgiens-dentistes hors ODF | 283 | 291 | 6 % | 46 % |
| Orthophonistes | 53 | 59 | 7 % | 0 % |
| Orthoptistes | 62 | 69 | 14 % | 1 % |

Les spécialités sont au tableau 1 (2025). Source et méthode : celles du tableau 1 ; honoraires sans dépassement + dépassements, divisés par l'effectif libéral exclusif + mixte au 31 décembre de la même année.

## 7. Statut des ratios

- Ratio data.ameli ÷ data.ameli : **calculé**, à partir de deux valeurs officielles d'une même source ; c'est le statut que `perspective.js` donne déjà à tout ratio (le moins bon des composantes, plafonné à « calculé »).
- Le repère porte son propre montant (honoraires data.ameli), différent de celui du nœud : la fiche doit le dire en une ligne (champ : libéraux ayant facturé, honoraires perçus en cabinet et en clinique, tous régimes ; ce n'est ni la dépense du nœud ni un revenu).
- Écart affiché, jamais absorbé : l'écart entre les honoraires data.ameli et le montant du nœud (tableau 1, dernière colonne) peut figurer dans la fiche, comme les autres rapprochements du site.
- Implémentation (phase 2, pour mémoire) : un nouvel enregistrement dans `data/perspective.json` (par exemple `honoraires_liberaux`, `par_annee` × catégorie, montant et effectif) avec sa source dans `data/sources.json`, des correspondances vers les nœuds, une fonction dans `src/perspective.js` et ses tests ; les extraits data.ameli existent déjà.

## 8. Choix à trancher par l'auteur

1. **Source du ratio par spécialité.** (a) data.ameli seul, honoraires ÷ effectif libéral, même champ, toutes catégories *(recommandé)* ; (b) montant du modèle ÷ RPPS libéral + mixte, comme aujourd'hui, en se limitant aux spécialités surtout exercées en cabinet (7 lignes) ; (c) les deux côte à côte.
2. **Plateaux techniques et cas particuliers** (radiothérapeutes, radiologues, ODF, pédicures-podologues). (a) Afficher avec une mention fixe : « honoraires, charges et équipements compris ; ce n'est pas un revenu » ; pédicures-podologues exclus pour rupture de série *(recommandé)* ; (b) ne pas afficher ces quatre catégories ; (c) tout afficher sans distinction.
3. **Ratio actuel des « Médecins spécialistes »** (sans les ~6,1 Md€ perçus en clinique). (a) Ajouter une mention dans la fiche et dans « Sources et méthodes » *(recommandé)* ; (b) le remplacer par le ratio data.ameli ; (c) le laisser tel quel.
4. **Dénominateur.** (a) Libéraux exclusifs + mixtes, en têtes, au 31 décembre (data.ameli) *(recommandé)* ; (b) moyenne publiée par data.ameli (statut officiel, mais dénominateur non documenté, plus petit de 10 % à 20 %).
5. **Où afficher.** (a) Dans la fiche de chaque membre (`spec_*`, généralistes, professions) *(recommandé)* ; (b) en plus, un tableau de toutes les spécialités data.ameli dans la fiche « Médecins spécialistes », y compris celles sans nœud propre ; (c) seulement ce tableau.

## 9. Limites et points non faits

- La page « Méthode » de data.ameli n'a pas pu être relue (servie par un script) : la définition des moyennes publiées reste à établir (§ 2.3), et le classement de la pédopsychiatrie dans data.ameli n'est pas vérifié.
- L'absence de forfaits techniques dans les honoraires des radiologues est déduite de l'écart, non lue dans une documentation.
- La rupture de 2025 des pédicures-podologues n'est pas expliquée.
- Les éditions 2024 et 2025 des comptes de la santé n'ont pas été relues pour savoir si elles ventilent aussi les centres de santé par spécialité.
- Open DAMIR (2024) n'a pas été rapproché spécialité par spécialité ; il ne donne qu'une année.
- Aucun effectif en équivalent temps plein public n'a été trouvé.

## 10. Sources consultées

- DREES, « La démographie des professionnels de santé depuis 2012 », pièce jointe « Médecins RPPS 2012-2026.xlsx » (publication du 2 juillet 2026), onglets « Lisez-moi », « Effectifs » et « Effectifs par spécialités » ; liste des pièces jointes par l'API du jeu ; téléchargement du 10 décembre 2026, SHA-256 du classeur `16481f22ab583c6426fe3dc8d76b30021b32e2ec8f024a66d275b11999269a08`. Non versé au dépôt (73 Mo) ; un extrait France entière, 14 groupes × mode d'exercice, 2012-2026 (85 lignes), serait à verser dans `sources/drees/` en phase 2 si l'option 1 (b) ou (c) est retenue.
- Cnam, data.ameli.fr, jeux `honoraires`, `honoraires-detailles` et `demographie-exercices-liberaux` : extraits déjà conservés dans `sources/data-ameli/extraits/` (empreintes et licence ODbL dans `sources/data-ameli/LISEZMOI.md`).
- DREES, Les dépenses de santé en 2025, édition 2026 : fiche 12, tableau 2 (`sources/drees-fiches/cns-2026-fiche12-extrait.txt`, page 3 du PDF de la fiche) ; fiche 9, tableaux 2 et 3 (`sources/drees-fiches/cns-2026-ouvrage-remunerations-extrait.txt`, page 77 du PDF de l'ouvrage).
- Notes antérieures : `docs/recherche/data-ameli.md` (§ 3.4, § 3.6, § 6) ; `docs/recherche/verification-open-damir.md` (§ 2.2).

## 11. Suite : décisions et implémentation (phase 2)

L'auteur a retenu, le 10 décembre 2026, les options recommandées au § 8 : (1) data.ameli seul ; (2) plateaux techniques et orthopédie dento-faciale affichés avec une mention, pédicures-podologues exclus tant que la rupture de 2025 n'est pas expliquée ; (3) ratio actuel des spécialistes gardé, avec une mention dans la fiche et dans « Sources et méthodes » ; (4) libéraux exclusifs et mixtes, en têtes, au 31 décembre ; (5) une ligne dans la fiche de chaque membre et un tableau de toutes les spécialités dans la fiche « Médecins spécialistes ».

Implémentation : `data/perspective.json` (`honoraires_liberaux`, `effectifs_liberaux`, `categories_liberaux`, `correspondances_honoraires`, `tableaux_honoraires` ; note sur le ratio des spécialistes et de l'ensemble des médecins), `data/sources.json` (`ameli_honoraires` complété, `ameli_demographie_liberaux` ajouté), `src/perspective.js` (`honorairesParProfessionnel`), `src/interface/fiche.js`, `src/sources-methodes.js`, `assets/styles.css`, tests dans `tests/perspective.test.mjs`. Les médecins nucléaires et les pathologistes portent aussi la mention « plateau technique » dans le tableau. La chirurgie orthopédique n'a pas de ligne (catégorie « chirurgiens » non détaillée dans la source) ; le tableau donne l'ensemble des chirurgiens.
