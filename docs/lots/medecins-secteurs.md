# Médecins libéraux par secteur conventionnel — note de méthode (étape 1)

Note du 12 décembre 2026, avant tout code ; validée par l'auteur le même jour (décisions au § 9). Demande de l'auteur : une case, décochée par défaut, qui subdivise les médecins libéraux en secteur 1, secteur 2 Optam et secteur 2 hors Optam, au zoom sur « Médecins libéraux » et en dessous, jusqu'à la spécialité. Arbitrages déjà rendus : secteur 3 cité en effectif seulement ; financeurs ventilés par secteur au statut « estimé » ; note validée avant le code.

Aucune modification de `data/`, `src/`, `tests/` ni `outils/`. Données publiques seulement ; aucune donnée du SNDS.

Conventions : **officiel** = valeur publiée reprise telle quelle ; **calculé** = opération sur des valeurs publiées ; **estimé** = calcul qui repose en plus sur une hypothèse ; **supposé** = hypothèse non vérifiée. Montants en euros courants.

## En bref

- **La DREES publie la ventilation par secteur pour 2025.** La fiche 12 de l'édition 2026 des comptes de la santé (tableau 2, p. 3 du PDF de la fiche, déjà extraite dans `sources/drees-fiches/cns-2026-fiche12-extrait.txt`) donne, pour 24 lignes de spécialité, les colonnes secteur 1, secteur 2 signataires de l'Optam, secteur 2 hors Optam et centres de santé ; la fiche 11 (tableau 4) donne secteur 1 et secteur 2 pour les généralistes. C'est la même source et le même champ que les nœuds `mg` et `ms` : **la piste data.ameli n'est donc pas nécessaire pour 2025** et elle s'en écarte nettement (§ 3).
- **Pour 2021 à 2024, aucune ventilation par spécialité n'est publiée.** La DREES donne seulement des parts globales (spécialistes 2021 et 2025, généralistes 2024 et 2025). Proposition : interpoler les parts globales entre 2021 et 2025 et les répartir par spécialité en gardant la structure de 2025 (§ 4.2, statut estimé).
- **La piste « base S2 = dépassements ÷ taux » tient arithmétiquement** (aucune part négative, aucune spécialité médicale instable en 2024 et 2025 hors médecins nucléaires) **mais pas sur le fond** : elle porte sur les honoraires perçus partout, clinique comprise, et surestime le secteur 2 hors Optam de 9 points en 2025 (jusqu'à 22 points en anesthésie) face à la DREES. Elle reste utile pour la seule imagerie, que la DREES ne ventile pas (§ 3 et 4.3).
- **Les dépassements par secteur sont publiés** (fiche 12, tableau 5 : part des dépassements dans les honoraires, par secteur et par spécialité, 2025) ; leur total recalculé retrouve les 2,1 Md€ publiés (§ 5.1).
- **Aucune donnée de la DREES dans le dépôt ne dit qui paie les dépassements.** Les comptes de la santé ne distinguent pas, dans la part des complémentaires et des ménages, ce qui relève du ticket modérateur et ce qui relève des dépassements. Décision : partage au prorata des complémentaires et des ménages du nœud, après retrait des dépassements de leur base (§ 5.2).
- **Chiffres clés (estimés)** : en 2025, médecins libéraux du diagramme (28,3 Md€) : secteur 1 18,1 Md€ (64 %), secteur 2 Optam 5,0 Md€ (18 %), secteur 2 hors Optam 5,2 Md€ (18 %). En 2024 : 17,6, 4,6 et 4,7 Md€ (66 %, 17 %, 17 %).

## 1. Ce que le site contient déjà

| Nœud | Contenu | Montant 2024 | Montant 2025 | Source |
|---|---|---:|---:|---|
| `agg_med` « Médecins libéraux » | regroupement de `mg` et `ms` | 26,869 Md€ | 28,287 Md€ | somme |
| `mg` « Médecins généralistes » | poste DREES p21110_p21411, moins la part estimée des structures d'exercice coordonné (758 M€ en 2025) ; membres `mg_hors_mep`, `mg_mep` | 10,646 Md€ | 11,314 Md€ | `data/consommation.json` |
| `ms` « Médecins spécialistes (dont imagerie) » | postes p21120_p21412 et p22200, moins la part estimée des structures (572 M€ en 2025) ; membres : dix spécialités `spec_*`, `imagerie`, reste « Autres » | 16,223 Md€ | 16,973 Md€ | idem |

Les membres `spec_*` sont des parts du nœud `ms` (DREES, fiches spécialistes des éditions 2024, 2025 et 2026) ; l'imagerie est le poste p22200 (5,528 Md€ en 2024, 5,761 Md€ en 2025) ; le reste réunit les spécialités sans nœud propre (gastro-entérologie, pneumologie, rhumatologie, neurologie, chirurgie hors orthopédie, etc.).

Point de champ : le retrait des structures d'exercice coordonné fait du nœud un équivalent des **cabinets libéraux** de la DREES (centres de santé retirés), au reste près (§ 6, écart 1). La ventilation par secteur porte donc sur les trois colonnes « cabinets libéraux » de la DREES, sans la colonne « centres de santé ».

## 2. Sources

| Source | Contenu utile | Années | Dans le dépôt |
|---|---|---|---|
| DREES, *Les dépenses de santé en 2025* (édition 2026), fiche 12, tableau 2, p. 3 du PDF de la fiche | montants des soins courants de spécialistes en ville par spécialité (24 lignes) et par secteur : cabinets secteur 1, secteur 2 Optam, secteur 2 hors Optam, centres de santé | 2025 | oui (`cns-2026-fiche12-extrait.txt`) |
| même fiche, p. 1 du PDF (texte) | « En 2021, les cabinets libéraux de médecins en secteur 1 représentaient 45 % des dépenses, les cabinets libéraux de secteur 2 signataires de l'Optam 23 % » | 2021 | non : page à ajouter à l'extrait |
| même fiche, p. 4 du PDF (texte) | part du secteur 2 : « 57 % en 2025, contre 52 % en 2021 » ; dépassements des spécialistes en ville : 2,1 Md€ en 2025 ; « la part de dépassement d'honoraires par lieu d'exécution est stable depuis 2021 » | 2021, 2025 | non : à ajouter |
| même fiche, p. 4 du PDF, graphique 3 | structure de la dépense par secteur (actes techniques, consultations, contrats et assimilés, prise en charge des cotisations, téléconsultations) | 2025 | non : à ajouter |
| même fiche, p. 6 du PDF, tableaux 5 et 6 | part des dépassements dans les honoraires par secteur et par spécialité ; financement des soins de spécialistes (Sécurité sociale 7 951 M€, administrations publiques 35, complémentaires 2 349, ménages 1 450) | 2025 | non : à ajouter |
| DREES, même édition, fiche 11, tableau 4, p. 4 du PDF de la fiche | généralistes : cabinets secteur 1, cabinets secteur 2, centres de santé, par type (hors MEP, MEP) | 2025 | oui (`cns-2026-fiche11-extrait.txt`) |
| même fiche, p. 1 du PDF (texte) | généralistes 2024 : secteur 1 91 %, centres de santé 5 %, secteur 2 4 % de la dépense | 2024 | non : à ajouter |
| data.ameli, jeux `honoraires`, `demographie-secteurs-conventionnels`, `medecins-optam-annuelle` (ODbL) | honoraires sans dépassement, dépassements, taux de dépassement du secteur 2 (ensemble, Optam, hors Optam) ; effectifs par secteur | 2021-2025 | oui (`sources/data-ameli/extraits/`) |

Les pages manquantes viennent des mêmes PDF que les extraits actuels : empreintes SHA-256 identiques à celles de `sources/drees-fiches/LISEZMOI.md` (fiche 12 : `18375d2b…0cd0c1` ; fiche 11 : `597271…edd49`), relues le 12 décembre 2026. Au code, l'extrait sera complété (pages 1, 4 et 6 de la fiche 12 ; page 1 de la fiche 11), l'empreinte de l'extrait mise à jour et le registre `data/sources.json` enrichi.

## 3. La piste data.ameli, vérifiée

**Méthode (calculé).** Pour une catégorie de médecins et une année : base du secteur 2 = dépassements ÷ taux de dépassement du secteur 2 ; part hors Optam de cette base = (taux S2 − taux Optam) ÷ (taux hors Optam − taux Optam) ; secteur 1 = base totale − base S2 ; montant de chaque secteur = base + base × taux du secteur.

**Robustesse arithmétique.** Sur toutes les catégories de médecins et toutes les années, la part hors Optam reste entre 0 et 1 et la base du secteur 2 ne dépasse jamais la base totale. Le calcul n'est sensible à l'arrondi des taux (trois décimales) que lorsque les taux Optam et hors Optam sont proches : médecins nucléaires (écart de 0,013 en 2022 : ± 5 points sur la part hors Optam) et médecins pathologistes (hors du nœud). Les professions non médicales n'ont pas de taux (« NC »).

**Confrontation à la DREES, 2025 (parts des trois secteurs dans les cabinets libéraux).**

| Spécialité | DREES (S1 / Optam / hors Optam) | Piste data.ameli | Écart (points) |
|---|---|---|---|
| Ensemble des spécialistes | 41 / 30 / 30 | 34 / 28 / 38 | −7 / −2 / +9 |
| Anesthésie-réanimation | 26 / 40 / 33 | 15 / 29 / 56 | −11 / −11 / +22 |
| Chirurgie (toutes) | 12 / 48 / 40 | 5 / 39 / 56 | −6 / −9 / +16 |
| Gynécologie | 18 / 45 / 36 | 12 / 37 / 51 | −6 / −9 / +15 |
| Néphrologie | 78 / 14 / 8 | 93 / 4 / 3 | +15 / −9 / −6 |
| Dermatologie | 41 / 19 / 40 | 32 / 18 / 50 | −9 / −1 / +10 |
| Ophtalmologie | 20 / 28 / 52 | 14 / 25 / 61 | −6 / −4 / +9 |
| ORL | 25 / 33 / 42 | 18 / 31 / 52 | −7 / −2 / +9 |
| Gastro-entérologie | 42 / 32 / 26 | 33 / 34 / 33 | −9 / +2 / +7 |
| Cardiologie et médecine vasculaire | 66 / 21 / 13 | 60 / 25 / 15 | −6 / +4 / +2 |
| Psychiatrie | 46 / 22 / 32 | 44 / 23 / 33 | −2 / +1 / +1 |
| Radiothérapie | 79 / 19 / 2 | 78 / 20 / 1 | −1 / +1 / 0 |

Sources : DREES, fiche 12, tableau 2 (officiel ; parts calculées) ; data.ameli, `honoraires`, 2025 (calculé). Les autres lignes (pédiatrie, pneumologie, rhumatologie, neurologie, endocrinologie) s'écartent de 2 à 7 points.

**Lecture.** L'écart va toujours dans le même sens : la piste surestime le secteur 2 hors Optam. Causes probables (supposées) : data.ameli compte les honoraires perçus **en clinique**, où le secteur 2 et les dépassements pèsent plus (d'où les écarts en anesthésie, chirurgie, gynécologie), alors que la DREES range ces honoraires dans l'hospitalisation privée ; le calcul attribue au secteur 2 tous les dépassements, y compris ceux du secteur 1 (« exigence particulière ») et des non-conventionnés ; la définition exacte des taux de data.ameli n'a pas pu être vérifiée. S'y ajoute en 2025 la rupture de l'Optam dans data.ameli (adhérents 17 293 puis 15 461, cause non publiée), qui fait passer la part hors Optam de la piste de 32 % à 38 % en un an.

**Conclusion.** La piste n'est retenue ni pour 2025 (la DREES publie la donnée) ni pour faire évoluer la structure de 2025 vers 2021 (elle ne retrouve pas le point de 2021 de la DREES : Optam 27 % au lieu de 24 %). Elle sert à l'**imagerie** (§ 4.3), au partage **Optam / hors Optam du secteur 2 des généralistes** (§ 4.4) et comme **vérification** affichée dans la fiche.

## 4. Montants par secteur

Principe commun : la ventilation est une **clé de parts** appliquée au montant du nœud, financeur par financeur avant l'étape du § 5. Les montants des nœuds actuels ne changent pas ; la somme des secteurs égale le nœud à l'arrondi près (conservation).

### 4.1 Spécialistes hors imagerie, 2025 : parts de la DREES (calculé)

Pour chaque membre `spec_*`, parts des trois colonnes « cabinets libéraux » de sa ligne du tableau 2 ; pour le reste « Autres », parts du total moins les dix lignes retenues ; pour le nœud `ms` hors imagerie, parts du total.

| Membre | S1 | Optam | Hors Optam |
|---|---:|---:|---:|
| Ensemble des spécialistes (hors imagerie) | 40,6 % | 29,6 % | 29,8 % |
| Ophtalmologie | 20 % | 28 % | 52 % |
| Cardiologie et médecine vasculaire | 66 % | 21 % | 13 % |
| Radiothérapie | 79 % | 19 % | 2 % |
| Gynécologie | 18 % | 45 % | 36 % |
| Psychiatrie | 46 % | 22 % | 32 % |
| ORL | 25 % | 33 % | 42 % |
| Pédiatrie | 39 % | 35 % | 26 % |
| Dermatologie | 41 % | 19 % | 40 % |
| Chirurgie orthopédique | 8 % | 47 % | 45 % |
| Anesthésie-réanimation | 26 % | 40 % | 33 % |
| Autres (reste) | 39 % | 35 % | 26 % |

Statut : calculé (rapport de valeurs officielles d'une même source et d'un même champ).

### 4.2 Spécialistes hors imagerie, 2021 à 2024 (estimé)

1. **Parts globales.** 2021 : secteur 1 45 %, Optam 23 %, secteur 2 52 % (donc hors Optam 29 %), centres de santé 3 % par différence (DREES, fiche 12, texte des p. 1 et 4 ; officiel, arrondi à l'unité) ; ramenées aux cabinets : 46,4 %, 23,7 %, 29,9 % (calculé). 2025 : § 4.1. Années intermédiaires : interpolation linéaire (estimé).
2. **Parts par spécialité.** Structure de 2025 de chaque ligne, multipliée par un coefficient par secteur commun à toutes les lignes, ajusté pour retrouver les parts globales de l'année (estimé). Exemple 2024 : ophtalmologie 21 / 27 / 52 %, psychiatrie 48 / 20 / 32 %, anesthésie 28 / 38 / 34 % ; 2021 : ophtalmologie 24 / 23 / 53 %, psychiatrie 53 / 17 / 30 %.

Parts globales obtenues : 2024, 42,1 / 28,1 / 29,8 % ; 2021, 46,4 / 23,7 / 29,9 %.

### 4.3 Imagerie (estimé, toutes années)

La DREES ne ventile pas l'imagerie (5,8 Md€ en 2025, forfaits techniques compris) par secteur. Parts tirées de la piste data.ameli sur les radiologues et les médecins nucléaires (§ 3) : 2024, 53 / 23 / 24 % ; 2025, 50 / 23 / 28 %. Hypothèse (supposée) : les forfaits techniques se répartissent comme les honoraires. Les radiologues opèrent peu en clinique, ce qui limite le biais relevé au § 3 (supposé, non vérifiable).

### 4.4 Généralistes (estimé)

- Secteur 1 et secteur 2 : DREES, part du secteur 2 dans les cabinets : 2025, 623 ÷ 11 445 = 5,4 % (calculé, fiche 11, tableau 4) ; 2024, 4 ÷ 95 = 4,2 % (calculé sur des parts arrondies, fiche 11, texte de la p. 1) ; 2021 à 2023 : part de 2024 reconduite (estimé ; la piste data.ameli est stable sur ces années, entre 6,2 % et 6,8 %).
- Optam et hors Optam au sein du secteur 2 : piste data.ameli des généralistes, 69 % d'Optam en 2024, 66 % en 2025 (estimé).
- MEP et hors MEP : en 2025, la fiche 11 (tableau 4) donne secteur 1 et secteur 2 pour chacun (MEP : 547 et 112 M€ ; hors MEP : 10 275 et 512 M€) ; même règle que ci-dessus pour les autres années, avec la piste data.ameli propre à chaque type.

### 4.5 Résultats (estimé)

| Nœud | Année | Total du nœud | Secteur 1 | Secteur 2 Optam | Secteur 2 hors Optam |
|---|---|---:|---:|---:|---:|
| Médecins spécialistes (dont imagerie) | 2024 | 16,22 | 7,45 | 4,27 | 4,51 |
| | 2025 | 16,97 | 7,41 | 4,63 | 4,94 |
| Médecins généralistes | 2024 | 10,65 | 10,20 | 0,31 | 0,14 |
| | 2025 | 11,31 | 10,70 | 0,41 | 0,21 |
| **Médecins libéraux** | **2024** | **26,87** | **17,64 (66 %)** | **4,58 (17 %)** | **4,65 (17 %)** |
| | **2025** | **28,29** | **18,11 (64 %)** | **5,04 (18 %)** | **5,15 (18 %)** |

Md€. Les chiffres définitifs sortiront du script d'import ; écarts attendus à la deuxième décimale.

### 4.6 Secteur 3

Effectif seulement, dans la fiche des médecins libéraux : 927 médecins non conventionnés au 31 décembre 2024, 939 en 2025 (data.ameli, `demographie-secteurs-conventionnels`, officiel). Leurs soins sont dans les comptes de la santé (la fiche 11 cite les soins des généralistes non conventionnés parmi les dépenses des ménages) mais aucune colonne ne les isole : ils restent dans les trois secteurs sans être identifiés (supposé : vraisemblablement dans le secteur 2 hors Optam).

## 5. Financeurs par secteur (estimé)

### 5.1 Dépassements par secteur

Dépassements d'un secteur = montant du secteur × part des honoraires dans ce montant × part des dépassements dans les honoraires.

- Part des dépassements dans les honoraires, par secteur et par spécialité : DREES, fiche 12, tableau 5 (officiel, 2025) ; ensemble des spécialistes : secteur 1 et centres de santé 1,4 %, Optam 21,3 %, hors Optam 41,3 %. Généralistes : secteur 2 30,9 %, secteur 1 0,6 % (fiche 11, texte de la p. 4, 2025). Autres années : taux de 2025 reconduits, la DREES écrivant que la part par lieu d'exécution « est stable depuis 2021 » (estimé).
- Part des honoraires dans le montant : 1 − contrats et assimilés − prise en charge des cotisations (fiche 12, graphique 3 : environ 90 % en secteur 1, 97 % en secteur 2 ; calculé à partir de valeurs lues sur le graphique).
- Contrôle : spécialistes 2025, 58 + 690 + 1 344 M€ en cabinets, plus 6 M€ en centres de santé, soit 2 098 M€, pour 2,1 Md€ publiés (calculé).

### 5.2 Partage entre financeurs

Règle proposée, qui respecte l'arbitrage (« base selon le partage actuel, dépassements entre complémentaires et ménages ») sans double compte :

1. Dépassements du nœud D (somme des secteurs) ; part α prise en charge par les complémentaires.
2. **Base** de chaque financeur = son montant actuel dans le nœud, moins sa part des dépassements : Sécurité sociale et État inchangés ; complémentaires − α D ; ménages − (1 − α) D.
3. **Prise en charge des cotisations** (Sécurité sociale) attribuée au seul secteur 1, seul à en bénéficier parmi les cabinets (fiche 12, p. 3 du PDF ; fiche 11, p. 1) ; les contrats et assimilés, de poids voisin dans les trois secteurs (graphique 3), restent dans la base.
4. Reste de la base de chaque secteur partagé selon les parts de la base du nœud ; dépassements du secteur partagés α / 1 − α.

Sans l'étape 2, appliquer le « partage actuel » à la base compterait deux fois les dépassements dans la part des complémentaires et des ménages.

**Valeur de α (décision de l'auteur : proportionnelle).** Les comptes de la santé, seule source DREES du dépôt sur le financement, ne la publient pas. Deux options ont été soumises :

- **HCAAM, rapport sur les dépassements d'honoraires (octobre 2025), annexe 4 :** les complémentaires couvriraient « 37 % à 40 % » des dépassements des spécialistes. Chiffre vu dans un résumé de moteur de recherche, **non vérifié** : le site qui héberge l'annexe (`www.strategie-plan.gouv.fr`) n'est pas autorisé par le réseau de l'environnement de travail. Champ (ville seule ou clinique comprise), année et méthode à vérifier.
- **Proportionnelle, retenue** : α = complémentaires ÷ (complémentaires + ménages) du nœud (spécialistes 2025 : 2 349 ÷ 3 799 = 62 %). Aucune source supplémentaire ; avantage : la base de chaque financeur reste positive dès que les dépassements ne dépassent pas la part des complémentaires et des ménages. Le chiffre du HCAAM reste cité dans la fiche comme piste non vérifiée, sans être utilisé.

Effet, spécialistes hors imagerie 2025 (calculé sur les valeurs de la DREES) :

| α | Base restant aux ménages | Secteur 1 : complémentaires / ménages | Optam | Hors Optam |
|---|---:|---|---|---|
| 38,5 % (HCAAM) | 160 M€ (1,6 % de la base) | 16 % / 2 % | 21 % / 14 % | 25 % / 26 % |
| 62 % (proportionnelle) | 649 M€ (6,7 % de la base) | 12 % / 7 % | 21 % / 13 % | 31 % / 19 % |

Avec α = 38,5 %, la base laissée aux ménages (participations forfaitaires, ticket modérateur des personnes sans complémentaire, actes non remboursables) paraît faible (supposé) : l'écart sera affiché, et un contrôle bloquera toute base négative, financeur par financeur, nœud par nœud et année par année.

## 6. Écarts affichés

1. **Champ des nœuds et colonnes « cabinets » de la DREES**, 2025 : spécialistes hors imagerie, nœud 11,212 Md€ contre 11,274 Md€ (−62 M€) ; généralistes, nœud 11,314 Md€ contre 11,445 Md€ (−131 M€, structures d'exercice coordonné retirées au-delà des seuls centres de santé). Les parts s'appliquent au nœud ; l'écart est montré dans la fiche, pas réparti.
2. **Piste data.ameli et DREES** (§ 3) : tableau dans la fiche « Médecins libéraux » et sur la page « Écarts et incohérences ».
3. **Rupture de l'Optam en 2025 dans data.ameli** (déjà relevée dans `docs/recherche/data-ameli.md`, § 3.8) : touche l'imagerie et le partage du secteur 2 des généralistes.
4. **Part des dépassements prise en charge par les complémentaires** : valeur retenue, source, base implicite des ménages.
5. **Dépassements recalculés et publiés** : 2 098 M€ contre 2,1 Md€ (2025).

## 7. Interface

- **Case** « Par secteur conventionnel » dans la barre du zoom, à côté de « Modes de rémunération » ; décochée par défaut. Active seulement quand le zoom porte sur `agg_med`, `mg`, `ms`, un membre `mg_*`, `spec_*` ou `imagerie` ; ailleurs, absente (hypothèse : absente plutôt que grisée, comme les autres cases contextuelles). Remonter au-dessus de « Médecins libéraux » la décoche. Incompatible avec « Modes de rémunération » : cocher l'une décoche l'autre (hypothèse).
- **Rendu** (décision 3 a) : chaque bloc d'offreur visible est subdivisé en trois bandes contiguës, en trois nuances de sa teinte (secteur 1 la plus soutenue) plutôt qu'en trois motifs, les hachures signalant déjà le statut « estimé » ; une accolade réunit les trois bandes sous le libellé de l'offreur ; les flux des financeurs arrivent sur chaque bande. Le reste « Autres » des spécialistes est subdivisé comme les autres membres.
- **Adresse** : paramètre `secteurs=1`, accepté seulement avec `isoler=1` et une entité admise, ignoré sinon (comme `modes=1`) ; identifiants des bandes de la forme `ms@s1`, `ms@s2o`, `ms@s2n` (à aligner sur la convention existante).
- **Fil d'Ariane** : inchangé, suivi de « par secteur » quand la case est cochée. Clic sur une bande : fiche du secteur (montant, statut, méthode, financeurs) ; les bandes ne sont pas zoomables.
- **Fiche** : tableau « Par secteur conventionnel » (montant, part, statut) dans les fiches de `agg_med`, `mg`, `ms` et des membres, case cochée ou non ; effectifs par secteur (data.ameli, 31 décembre), secteur 3 compris ; écarts du § 6.
- **Exports** : CSV et tableur reçoivent une ligne par bande, colonne « secteur » et statut « estimé » ; la légende de l'image exportée mentionne la ventilation et son statut.
- **Comparaison d'années** : disponible de 2021 à 2025 ; la fiche précise que seule 2025 repose sur une ventilation publiée.
- **Téléphone (390 px)** : libellés des bandes masqués (accolade et libellé de l'offreur gardés), secteur dans l'infobulle et la fiche ; légende des trois motifs sous le diagramme.

## 8. Mise en œuvre et tests prévus

Données : script `outils/importer-secteurs.mjs` (lecture des extraits DREES et data.ameli, écriture d'une clé `secteurs` par membre et par année dans `data/organismes.json` ou un nouveau `data/secteurs.json`, avec source, statut et méthode) ; code : module de ventilation (`src/secteurs.js`), branchements dans le modèle, l'état, le zoom, la fiche et les exports ; `modulepreload` de `index.html` mis à jour.

Tests :

- empreintes des extraits complétés ; valeurs du script égales aux extraits (2025, chaque ligne du tableau 2 et des tableaux 5 et 6) ;
- somme des trois secteurs égale au nœud et à chaque membre, financeur par financeur, chaque année (conservation) ;
- aucune valeur négative, base des ménages comprise ; contrôle des dépassements recalculés (2 098 M€ contre 2,1 Md€) ;
- parts globales de 2021 retrouvées (45 % et 23 % du total, centres de santé compris) ;
- statut : calculé pour les parts 2025 des spécialistes hors imagerie, estimé partout ailleurs ;
- état : `secteurs=1` ignoré hors zoom admis, conservé au va-et-vient de l'adresse, décoché en remontant ; exclusion mutuelle avec les modes ;
- exports : colonnes et lignes des bandes ; légende de l'image ;
- navigateur : zoom sur `agg_med`, `ms`, `spec_ophtalmologie`, case cochée, à 1440, 1024, 768 et 390 px, sans erreur de console ni défilement horizontal ; accessibilité (axe-core) de la case et des bandes ;
- documentation : aucun montant écrit à la main ; vocabulaire des fichiers de documentation.

## 9. Questions soumises à l'auteur et décisions

Décisions du 12 décembre 2026 : 1 a (interpolation, estimé) ; 2 b (prorata des complémentaires et des ménages du nœud, dépassements retirés d'abord de leur base ; chiffre du HCAAM cité comme piste non vérifiée) ; 3 a (bandes sous accolade) ; 4 a (libellés de la DREES). Les hypothèses par défaut sont acceptées.

1. **Spécialistes, 2021 à 2024 (pas de ventilation publiée par spécialité) :**
   - a. Interpolation des parts globales de la DREES (2021 et 2025), structure de 2025 par spécialité ajustée sur ces parts, statut estimé **(recommandé)** ;
   - b. Parts de 2025 reconduites telles quelles (surestime l'Optam de 2021 d'environ 4 points) ;
   - c. Case disponible pour 2025 seulement ;
   - d. Autre.
2. **Part des dépassements prise en charge par les complémentaires :**
   - a. Chiffre du HCAAM (37 % à 40 %, spécialistes), après vérification de l'annexe 4 du rapport d'octobre 2025 : soit tu autorises l'hôte `www.strategie-plan.gouv.fr` dans l'environnement, soit tu déposes le PDF **(recommandé)** ;
   - b. Partage proportionnel aux montants actuels des complémentaires et des ménages du nœud ;
   - c. Autre source publique que tu connais ;
   - d. Autre.
3. **Rendu au zoom :**
   - a. Chaque offreur visible subdivisé en trois bandes contiguës sous une accolade, motifs distincts **(recommandé)** ;
   - b. Trois nœuds « secteur » à la place des offreurs du niveau (on perd la spécialité dans la vue) ;
   - c. Colonne intermédiaire « secteur » entre financeurs et offreurs ;
   - d. Autre.
4. **Libellés :**
   - a. « Secteur 1 », « Secteur 2 Optam », « Secteur 2 hors Optam » (ceux de la DREES) **(recommandé)** ;
   - b. « Secteur 1 », « Secteur 2 adhérent à l'Optam », « Secteur 2 non adhérent » ;
   - c. Autre.

Hypothèses par défaut, acceptées : imagerie ventilée par la piste data.ameli (§ 4.3) ; généralistes 2021 à 2023 à la part de 2024 (§ 4.4) ; secteur 3 laissé dans les trois secteurs (§ 4.6) ; case absente hors des zooms admis et exclusive des modes de rémunération (§ 7).

## 10. Mise en œuvre (étape 2, version 0.53.0)

Code et données : `outils/importer-secteurs.mjs` → `data/secteurs.json` ; `src/secteurs.js` (option `secteurs` du modèle) ; case dans le fil d'Ariane ; rubrique « Par secteur conventionnel » de la fiche ; `tests/secteurs.test.mjs`. Les extraits des fiches 11 et 12 ont été complétés des pages utiles (même PDF, empreintes dans `sources/drees-fiches/LISEZMOI.md`) ; les données existantes ne changent pas.

**Résultats définitifs (estimé ; Md€, part du bloc).** Ventilation appliquée membre par membre (dix spécialités, imagerie, « Autres » ; généralistes hors MEP et MEP), puis sommée : les chiffres diffèrent un peu de ceux du § 4.5, calculés sur le total des spécialistes.

| Bloc | Année | Total | Secteur 1 | Secteur 2 Optam | Secteur 2 hors Optam | dont dépassements (S1 / Optam / hors Optam) |
|---|---|---:|---:|---:|---:|---|
| Médecins libéraux | 2021 | 23,79 | 16,54 (70 %) | 3,31 (14 %) | 3,94 (17 %) | 0,14 / 0,63 / 1,52 |
| | 2024 | 26,87 | 17,53 (65 %) | 4,61 (17 %) | 4,73 (18 %) | 0,14 / 0,93 / 1,88 |
| | 2025 | 28,29 | 18,03 (64 %) | 5,06 (18 %) | 5,19 (18 %) | 0,14 / 1,03 / 2,05 |
| Spécialistes (dont imagerie) | 2025 | 16,97 | 7,33 (43 %) | 4,64 (27 %) | 5,00 (29 %) | 0,10 / 0,96 / 1,96 |
| Généralistes | 2025 | 11,31 | 10,70 (95 %) | 0,42 (4 %) | 0,19 (2 %) | 0,05 / 0,07 / 0,09 |

Financement des médecins libéraux en 2025 (Sécurité sociale et État / complémentaires / ménages, estimé) : secteur 1, 81 / 13 / 6 % ; secteur 2 Optam, 69 / 19 / 11 % ; secteur 2 hors Optam, 54 / 29 / 17 %.

**Écart apparu à la mise en œuvre (affiché dans la fiche).** Le financement d'une spécialité est supposé réparti comme celui de l'ensemble des spécialistes (règle des membres, `src/niveaux.js`). Pour la gynécologie et la chirurgie orthopédique, dont les dépassements sont les plus forts, les dépassements calculés dépassent alors ce que paient complémentaires et ménages pour ce membre : ils sont plafonnés à ce montant. L'écart vaut 24 M€ en 2021, 14 M€ en 2024 et 7 M€ en 2025 ; la fiche le chiffre et nomme les spécialités concernées.

**Écarts au § 7.** Couleurs : trois nuances de la teinte du bloc au lieu de trois motifs (les hachures signalent déjà le statut « estimé »). La case est proposée en CSBM et en DCSi (pas en ONDAM, où les médecins ne sont pas détaillés). La ventilation n'entre pas dans le classement des sources de la ligne « Sources » du diagramme (vue facultative d'un zoom).

## 11. Refonte de la navigation (version 0.54.0)

Demande de l'auteur après la 0.53.0 : au niveau des spécialistes, trois bandes par spécialité rendaient la vue illisible. Méthode et données inchangées ; seuls la navigation et le rendu changent. La case ne s'ajoute plus au découpage visible : elle le remplace.

- **Chemin par spécialité** (case décochée) : Médecins libéraux › Généralistes ou Spécialistes › membre. Le zoom sur un membre (une spécialité, l'imagerie, « Autres », les généralistes hors expertise particulière ou les MEP) montre directement ses trois secteurs, sans case à ce niveau. Les MEP restent des membres des généralistes, comme avant.
- **Chemin par secteur** (case cochée au zoom des médecins libéraux) : Médecins libéraux › Secteur 1, Secteur 2 Optam, Secteur 2 hors Optam › généralistes et spécialistes de ce secteur › membres de ce secteur (niveau final, pas de zoom en dessous). Cochée au zoom des généralistes ou des spécialistes, la case remplace leurs membres par leurs trois secteurs ; le zoom sur l'un d'eux rejoint le chemin par secteur.
- **Décocher au milieu du chemin par secteur** : retour à la vue équivalente sans secteur (« Secteur 2 Optam › Spécialistes » devient « Spécialistes », le membre sélectionné le restant ; « Secteur 2 Optam » devient « Médecins libéraux » ; un membre dans un secteur devient ce membre, montré par ses trois secteurs, ce secteur sélectionné).
- **Fil d'Ariane et adresse** : « Médecins libéraux › Secteur 2 Optam › Médecins spécialistes (dont imagerie) › Ophtalmologie » ; un niveau du chemin par secteur est une bande zoomée (`entite=ms@s2o&isoler=1`), la case cochée au zoom de la famille ou d'un type s'écrit `secteurs=1`. Chemin par spécialité : `entite=spec_ophtalmologie&isoler=1`, le secteur choisi en sélection (`selection=spec_ophtalmologie@s2o`).
- **Identifiants** : les nœuds `bloc@secteur` de la 0.53.0 sont gardés ; ils désignent désormais un niveau du chemin par secteur (`agg_med@s1` pour un secteur des médecins libéraux). Les adresses de la 0.53.0 ouvrent la vue équivalente : `secteurs=1` au zoom des médecins libéraux ou d'un type, leurs trois secteurs ; une spécialité zoomée, ses trois secteurs ; une bande sélectionnée sous un type (`entite=ms&secteurs=1&selection=spec_orl@s2o`), le zoom de son parent dans le chemin par secteur ; une bande en entité sans zoom, sélectionnée dans le zoom de son parent.
- **Rendu** : plus d'accolade ni de bandes jointives. Les secteurs d'un même bloc portent le nom du secteur et trois nuances de la couleur du bloc ; les blocs d'un même secteur, leur nom et le dégradé ordinaire (le secteur est rappelé par le fil d'Ariane).
- **Tests** : à chaque niveau des deux chemins, la somme des nœuds égale le niveau au-dessus, financeur par financeur ; un membre dans un secteur a les mêmes flux entrants par les deux chemins.

## 12. Décisions du 13 décembre 2026 sur les points à valider (version 0.57.0)

- **Financement propre des spécialités** (remplace le plafonnement de la 0.53.0). Chaque membre des spécialistes et des généralistes (dix spécialités, imagerie, « Autres », généralistes hors MEP et MEP) reçoit sa propre répartition entre financeurs. Dépassements du membre : somme, sur ses trois secteurs, de la part des dépassements dans le montant du secteur × montant du secteur. Ils sont payés par les complémentaires et les ménages au prorata de leur financement de l'offreur (décision du 12 décembre). La base du membre (montant moins dépassements) suit la structure de la base de l'offreur (son financement, ses dépassements retirés). Aucun calage n'est nécessaire : la somme des bases des membres égale la base de l'offreur et la somme de leurs dépassements ses dépassements ; la somme des membres retrouve donc l'offreur, financeur par financeur, à l'arrondi machine près (test). Le plafonnement disparaît (écart nul toutes années). Le principe suppose que ticket modérateur, participations forfaitaires et exonérations (ALD, maternité) pèsent de la même façon dans la base de chaque spécialité : il sous-estime vraisemblablement la Sécurité sociale des spécialités très exonérées (radiothérapie) et la surestime ailleurs (supposé). Le point d'écart `secteurs-depassements-plafonnes` devient `secteurs-financement-specialites` (rubrique « non disponible »).
- **Effet** (part des complémentaires et des ménages dans le montant, avant → après, 2025) : ophtalmologie 28,9 → 37,8 % (+200 M€ pour complémentaires et ménages) ; gynécologie 28,9 → 38,9 % (+96 M€) ; chirurgie orthopédique 28,9 → 38,9 % (+46 M€) ; cardiologie 28,9 → 20,7 % (−134 M€) ; radiothérapie 28,9 → 14,3 % (−180 M€) ; imagerie 28,9 → 27,3 % (−92 M€) ; généralistes MEP 21,6 → 23,9 % (+14 M€), hors MEP −14 M€. Ordres de grandeur identiques en 2021 et 2024 (gynécologie +105 et +100 M€, radiothérapie −122 et −168 M€). Les montants des spécialités et les totaux par financeur des offreurs ne changent pas ; seuls changent les flux de chaque financeur vers chaque spécialité, case cochée ou non.
- **Part du secteur 2 des généralistes, 2021 à 2023** : interpolée. Point de départ : la part du secteur 2 dans les honoraires des généralistes libéraux de data.ameli en 2021 (6,7 %), recalée sur le champ de la DREES par le rapport mesuré en 2024, année publiée la plus proche (DREES 4,2 % ÷ data.ameli 6,9 % = 0,61) : 4,1 % ; 2022 et 2023 interpolés linéairement jusqu'à 2024. Écart signalé : en 2025, le même rapport vaut 0,93 (DREES 5,4 %, tableau 4, valeurs exactes ; data.ameli 5,9 %) ; la part de 2024 de la DREES vient de pourcentages arrondis du texte (4 % et 91 %). Recalé par le rapport de 2025, le point de départ serait 6,2 %.
- **Case en DCSi** : validée.
- **Ligne « Sources » du pied de diagramme** : non validé. Dans une vue qui montre la ventilation (case cochée, chemin par secteur, zoom sur une spécialité), elle entre dans le classement des sources : l'Assurance Maladie passe alors devant l'ATIH.
- **Prise en charge des cotisations et secteur 2 Optam** (vérification demandée par l'auteur) : les adhérents à l'Optam ne bénéficient pas de la prise en charge des cotisations ; ils reçoivent une « rémunération spécifique » (prime Optam) d'un montant équivalent, calculée sur leurs honoraires à tarifs opposables par un taux de cotisations propre à chaque spécialité (HCAAM, *Analyse des mécanismes juridiques applicables aux dépassements d'honoraires médicaux*, annexe 1 du rapport d'octobre 2025, p. 24 ; HCAAM, *Les dépassements d'honoraires des médecins : état des lieux*, octobre 2025, p. 18 et 20 ; Cour des comptes, RALFSS 2022, chapitre III, p. 150 ; DREES, édition 2026, fiche 12, p. 4 : prise en charge « dont ne bénéficient que les professionnels conventionnés en secteur 1 »). Le contrat d'accès aux soins (2012-2016) ouvrait, lui, une vraie participation sur la part à tarifs opposables. Décision : la prise en charge des cotisations reste au seul secteur 1 ; la prime Optam figure dans les contrats et assimilés (l'Assurance Maladie la range avec les forfaits), répartis entre secteurs au prorata de leur montant. Point relevé : la fiche 4 de l'édition 2025 de la DREES parle de « prise en charge des cotisations pour les médecins signataires de l'Optam » (424 M€ en 2024), formulation ambiguë que l'édition 2026 ne reprend pas. Textes des conventions non lus directement (Légifrance et ameli.fr refusés depuis l'environnement de travail).
- **Part des dépassements payée par les complémentaires : recherche de sources.** Source la plus solide : estimation de la DREES pour le HCAAM, à partir des comptes de la santé et des données comptables des organismes complémentaires (annexe 4 du rapport d'octobre 2025, *Reste à charge et prise en charge des dépassements d'honoraires par les complémentaires santé*, p. 11-12 et tableau 7 p. 32-33, lisible sur securite-sociale.fr) : en 2022, les complémentaires remboursent 37 à 40 % des dépassements des spécialistes (1,3 à 1,4 Md€ sur 3,5 Md€, ville et cliniques), 35 à 43 % pour l'ensemble des médecins, selon l'ordre d'imputation retenu (ticket modérateur d'abord). Autres chiffres : environ 51 % pour l'ensemble des médecins (Ines-Omar 2019, même annexe, p. 17, microsimulation) ; environ un tiers (Igas, 2007, données vers 2005). **Non appliqué** : avec un taux de 37 à 40 %, les ménages paieraient plus de dépassements des spécialistes que leur financement total des soins de spécialistes en ville dans les comptes de la santé (base des ménages négative : −0,15 à −0,07 Md€ en 2024, −0,06 à +0,03 Md€ en 2025). Le champ diffère : le chiffre du HCAAM porte sur la ville et les cliniques (dont 1,8 Md€ de dépassements en clinique, que les comptes de la santé rangent dans l'hospitalisation privée), le site sur la ville, imagerie comprise (dépassements estimés à 0,89 Md€ en 2025 d'après data.ameli). Le prorata est gardé (complémentaires 62 à 67 % des dépassements des spécialistes selon l'année) ; un rapprochement de champ serait nécessaire avant d'utiliser le chiffre du HCAAM.

## 13. Décisions du 13 décembre 2026 sur les points de la 0.57.0 (version 0.60.0)

- **Base de chaque spécialité : mesurée dans Open DAMIR.** Nouvelle passe sur les fichiers mensuels (lignes des médecins, par spécialité de l'exécutant, motif d'exonération, nature d'assurance et taux de remboursement ; `sources/open-damir/`, section « Spécialités des médecins » du LISEZMOI). Champ : exécutant sans établissement (le dictionnaire des variables ne permet d'exclure les établissements que par la catégorie de l'établissement exécutant, `ETE_CAT_SNDS` 9999), statut libéral, soins de l'année. Taux = remboursement de la Sécurité sociale (régimes de base, forfaits compris, et complémentaire santé solidaire, que la DREES compte avec la Sécurité sociale) ÷ base de remboursement. Dans le site (`financementsDesMembres`) : part de la Sécurité sociale dans le montant hors dépassements de chaque membre = taux mesuré × coefficient commun, calé pour retrouver la Sécurité sociale de l'offreur ; les autres financeurs publics suivent la base ; complémentaires et ménages reçoivent le reste, au prorata de leur base dans l'offreur. La somme des membres égale l'offreur, financeur par financeur, par construction. Membres sans mesure : radiothérapie (pas de code dans Open DAMIR) et chirurgie orthopédique (code « chirurgie » entier, dépense double de celle de la DREES : trop éloigné pour conclure) gardent la part de l'offreur. Cardiologie : dépense d'Open DAMIR égale à 71 % de celle de la DREES (médecine vasculaire, consultations en établissement), taux appliqué sous réserve, signalé dans le point d'écart. Généralistes : un seul code pour les MEP et les autres, donc pas d'effet. Années mesurées : 2021 à 2025 (2022 et 2023 ajoutées le 13 décembre 2026, en 0.60.1 et après, le serveur Open DAMIR ayant refusé de nombreux téléchargements, « trop d'utilisateurs connectés »).
- **Part du secteur 2 des généralistes, 2021 à 2024 : interpolation gardée.** Lues : édition 2025 (dépenses 2024), fiches 4 (généralistes, 6 p.) et 5 (spécialistes, 7 p.) ; édition 2024 (dépenses 2023), fiches 4 et 5 ; édition 2023 (dépenses 2022), fiche 6 (généralistes et spécialistes) ; édition 2022, ouvrage complet. Aucune ne donne la part de la dépense par secteur conventionnel une année donnée. L'édition 2025 ne distingue que « secteur 1 » et « hors secteur 1 », pour les taux de dépassement (fiche 5, tableau 5, p. 6 ; graphiques 4 et 5) ; seule mention chiffrée pour les généralistes : « 93 % des honoraires sont perçus par des médecins du secteur 1 » (fiche 4, p. 4, honoraires et non dépense ; l'édition 2026 donne 91 % de secteur 1 et 4 % de secteur 2 en 2024, centres de santé compris dans le dénominateur, soit environ 96 % hors centres). L'édition 2023 (fiche 6, p. 5) ne donne que des effectifs (part des généralistes en secteur 2 passée de 10 % à 5 % entre 2012 et 2022). Rien pour les spécialistes avant l'édition 2026 (le texte de la fiche 12 donne 2021).
- **Part des dépassements des spécialistes payée par les complémentaires : ville seule, appliquée.** L'estimation DREES-HCAAM (annexe 4 du rapport d'octobre 2025, p. 9, figure 2 : 3,5 Md€ de dépassements en 2022, « dont 2,1 en ville et 1,4 en cliniques » ; tableau 7, p. 32-33 : 37 à 40 % pris en charge par les complémentaires) ne sépare pas la part des complémentaires selon le lieu. Une part de la ville seule se construit avec la même méthode (complémentaires payant d'abord le ticket modérateur, jamais les participations forfaitaires ni les franchises) sur le champ des soins de spécialistes en ville : en 2025, (complémentaires 2 349 M€, fiche 12, tableau 6, p. 7 − ticket modérateur 1,3 Md€, fiche 4, graphique 4, p. 6) ÷ dépassements 2,1 Md€ (fiche 12, p. 5) = 49,9 % (de 47,5 à 52,3 % avec l'arrondi du ticket modérateur). Autres années : complémentaires du jeu cns_financement ; ticket modérateur (base moins Sécurité sociale) et dépassements de 2025 ramenés à l'année par leur évolution dans Open DAMIR, même champ : 54,1 % (2021), 51,4 % (2022), 50,0 % (2023), 53,7 % (2024). Dépassements reconstitués : 1,59 Md€ en 2021 et 1,99 Md€ en 2024, cohérents avec le texte de la DREES (+7,3 % par an depuis 2021, +6,4 % en 2025). Base des ménages positive chaque année (0,17 à 0,33 Md€ pour l'ensemble des spécialistes avec une part de 50 %). Appliquée aussi à l'imagerie (comptes de la santé sans partage complémentaires / ménages, hypothèse). En cliniques, les complémentaires paient 825 M€ et les ménages 1 099 M€ des rémunérations des praticiens en 2025 (comptes de la santé, édition 2026, fiche 9, tableau 4) ; le reste à charge y étant presque entièrement fait de dépassements, la part des complémentaires y serait d'environ 43 %, plus basse qu'en ville, ce qui explique que l'estimation du HCAAM (ville et cliniques) soit inférieure à la part de la ville seule.
- **Honoraires par professionnel de la chirurgie orthopédique : pas de ligne.** Aucune source publique de même définition que data.ameli (honoraires ÷ libéraux exclusifs et mixtes) : data.ameli, CARMF (revenus, « chirurgie » seulement), DREES (revenus des médecins libéraux, « spécialités chirurgicales ») ; ameli.fr refuse les requêtes automatiques (contrôle Cloudflare, refus du site, pas du proxy). Approximation écartée : dépense de ville de la DREES (481 M€ en 2025) ÷ effectif RPPS tous modes au 1er janvier (4 150) ≈ 116 000 €, champs trop différents (honoraires de clinique exclus, salariés inclus). Open DAMIR n'aide pas : code « chirurgie » seulement.
- **Effets** (part des complémentaires et des ménages dans le montant de la spécialité, 0.57.0 → 0.58.0 ; écart en M€ pour complémentaires et ménages ensemble, la Sécurité sociale prenant l'opposé) :

| Membre | 2021 | 2024 | 2025 |
|---|---|---|---|
| Ophtalmologie | 37,1 → 43,0 % (+107) | 37,5 → 43,9 % (+137) | 37,9 → 44,6 % (+151) |
| Dermatologie | 31,4 → 38,0 % (+32) | 32,1 → 38,4 % (+30) | 32,5 → 38,9 % (+31) |
| ORL | 31,1 → 34,2 % (+13) | 31,5 → 35,0 % (+18) | 31,8 → 35,3 % (+18) |
| Gynécologie | 38,4 → 40,2 % (+16) | 38,7 → 40,9 % (+21) | 38,9 → 41,3 % (+23) |
| Anesthésie | 32,3 → 32,3 % (0) | 33,0 → 33,9 % (+3) | 33,4 → 34,0 % (+2) |
| Pédiatrie | 29,3 → 29,0 % (−1) | 30,1 → 29,7 % (−2) | 30,5 → 28,2 % (−11) |
| Psychiatrie | 30,6 → 29,3 % (−9) | 31,5 → 30,1 % (−12) | 32,0 → 30,2 % (−16) |
| Imagerie | 22,7 → 22,3 % (−15) | 25,9 → 25,4 % (−27) | 27,3 → 26,9 % (−21) |
| Autres spécialités | 27,2 → 23,9 % (−57) | 27,8 → 24,6 % (−64) | 28,1 → 25,0 % (−68) |
| Cardiologie | 19,8 → 12,9 % (−85) | 20,3 → 13,3 % (−103) | 20,7 → 14,0 % (−108) |
| Radiothérapie, chirurgie orthopédique | inchangé | inchangé | inchangé |

  Le partage des dépassements (50 % au lieu de 62 à 67 % pour les complémentaires) déplace en outre, à total inchangé pour complémentaires et ménages, des montants des complémentaires vers les ménages dans les spécialités à forts dépassements et l'inverse ailleurs (2025 : radiothérapie +32 M€ pour les complémentaires ; gynécologie +21 M€ pour les ménages ; chirurgie orthopédique +8 M€ pour les ménages). Totaux par financeur des offreurs inchangés.

## 14. Décisions du 13 décembre 2026 sur les points de la 0.60.0 (version 0.61.0)

- **Cardiologie** : taux mesuré gardé, écart de champ signalé. **Imagerie** : part des complémentaires en ville validée. **2022 et 2023** : mesurées (0.60.1 et 0.60.2). **Pédiatrie 2025** : valeur observée validée.
- **Forfaits** (non validé en 0.60.0) : le taux porte désormais sur les actes seuls ; les forfaits et contrats de chaque spécialité sont comptés à part, entièrement pour la Sécurité sociale. Ils sont isolables par la nature de prestation (agrégat par nature des lignes des médecins, `sources/open-damir/natures-medecins-AAAA.tsv` ; liste des natures et chiffres : LISEZMOI Open DAMIR, « Forfaits et contrats des médecins »). Forfaits versés dans l'année, quelle que soit l'année de soins (ROSP et forfait structure sont payés l'année suivante). Part des forfaits dans la dépense en cabinet : 17 % pour les généralistes, de 0,3 % (ophtalmologie, imagerie) à 4,7 % (anesthésie) pour les spécialistes. Dans le site : Sécurité sociale d'un membre = part des forfaits × montant du membre + (montant hors dépassements et forfaits) × taux des actes × coefficient commun ; coefficient calé pour retrouver la Sécurité sociale de l'offreur (inchangé). Limites : les majorations et forfaits soumis au ticket modérateur restent avec les actes ; les natures sans libellé dans le lexique de 2021 aussi.
- **Effet** (Sécurité sociale, 0.60.2 → 0.61.0) : faible, au plus 2 M€ par membre et par an, de 2021 à 2025 ; par exemple dermatologie et pédiatrie +1 M€, imagerie −1 à −2 M€, généralistes MEP +1 M€ et hors MEP −1 M€ (leurs forfaits, proportionnels au montant, ne suivent plus les dépassements). Part des complémentaires et des ménages en 2025 : gynécologie 41,35 → 41,34 %, dermatologie 38,9 → 38,7 %, anesthésie 34,0 → 33,9 % ; ophtalmologie, cardiologie, radiothérapie et chirurgie orthopédique inchangées au dixième de point. Le calage absorbait déjà l'essentiel : les forfaits des spécialistes sont faibles, et ceux des généralistes, élevés, sont communs aux deux types.
