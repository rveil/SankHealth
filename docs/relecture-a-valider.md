# Relecture des textes à valider

Document de relecture de la version 0.80.0, produit par `node outils/relecture.mjs --ecrire` à partir des marques du site (données `a_valider`, `libelle_a_valider`, `sous_titre_a_valider` ; pages `data-a-valider` et notes « texte provisoire »). 171 passages.

Mode d’emploi :

1. Pour valider un passage tel quel, cocher sa case : `- [x] validé`.
2. Pour le corriger, écrire le texte corrigé, en entier, dans le bloc « correction » du texte concerné, et cocher la case si le passage est validé après correction. Un bloc laissé vide ne change rien.
3. Appliquer : `node outils/appliquer-relecture.mjs`. Les corrections sont écrites à l’endroit exact (si le texte du site n’a pas changé depuis le document), puis les marques des passages validés sont retirées. Un passage non coché garde sa marque.
4. Régénérer le document (`node outils/relecture.mjs --ecrire`) conserve les cases et les corrections déjà remplies.

Les commentaires `<!-- relecture … -->` et `<!-- champ … -->` repèrent chaque passage : ne pas les modifier.

## Bandeau et fenêtres « i »

### 1. Cartes des fenêtres « i » : textes du fichier

<!-- relecture {"f":"data/carte.json","p":[],"m":"a_valider"} -->
Emplacement : `data/carte.json` › `(racine)` (marque `a_valider`)

- [ ] validé

**`description`**

<!-- champ ["description"] -->
> Fenêtre « i » du périmètre « Professions » (version 0.75.0 ; séries depuis 2012 en 0.78.0) : fond de carte IGN embarqué, effectifs et densités pour 100 000 habitants par profession, mode d’exercice, département, région et France entière (DREES, RPPS au 1er janvier ; infirmières : SNDS et Base Tous salariés). Produit par outils/importer-carte.mjs.

Correction :

```correction
```

**`exercices.liberal`**

<!-- champ ["exercices","liberal"] -->
> Libéral ou mixte

Correction :

```correction
```

### 2. Cartes des fenêtres « i » : etablissements

<!-- relecture {"f":"data/carte.json","p":["etablissements"],"m":"a_valider"} -->
Emplacement : `data/carte.json` › `etablissements` (marque `a_valider`)

- [ ] validé

**`categories.0.libelle`**

<!-- champ ["categories",0,"libelle"] -->
> Tous les établissements

Correction :

```correction
```

**`categories.1.libelle`**

<!-- champ ["categories",1,"libelle"] -->
> Publics

Correction :

```correction
```

**`categories.2.libelle`**

<!-- champ ["categories",2,"libelle"] -->
> CHU et CHR

Correction :

```correction
```

**`categories.3.libelle`**

<!-- champ ["categories",3,"libelle"] -->
> Centres hospitaliers et autres publics

Correction :

```correction
```

**`categories.4.libelle`**

<!-- champ ["categories",4,"libelle"] -->
> Privé non lucratif aux tarifs publics (surtout ESPIC, dont CLCC)

Correction :

```correction
```

**`categories.4.court`**

<!-- champ ["categories",4,"court"] -->
> Privé non lucratif aux tarifs publics

Correction :

```correction
```

**`categories.5.libelle`**

<!-- champ ["categories",5,"libelle"] -->
> Centres de lutte contre le cancer

Correction :

```correction
```

**`categories.6.libelle`**

<!-- champ ["categories",6,"libelle"] -->
> Autres privés non lucratifs aux tarifs publics

Correction :

```correction
```

**`categories.7.libelle`**

<!-- champ ["categories",7,"libelle"] -->
> Cliniques et autres privés aux tarifs privés

Correction :

```correction
```

**`categories.7.court`**

<!-- champ ["categories",7,"court"] -->
> Privés aux tarifs privés

Correction :

```correction
```

**`statuts.0.libelle`**

<!-- champ ["statuts",0,"libelle"] -->
> Public

Correction :

```correction
```

**`statuts.1.libelle`**

<!-- champ ["statuts",1,"libelle"] -->
> Privé non lucratif

Correction :

```correction
```

**`statuts.2.libelle`**

<!-- champ ["statuts",2,"libelle"] -->
> Privé lucratif

Correction :

```correction
```

**`capacites.activites.0.libelle`**

<!-- champ ["capacites","activites",0,"libelle"] -->
> Médecine, chirurgie, obstétrique (MCO)

Correction :

```correction
```

**`capacites.activites.0.court`**

<!-- champ ["capacites","activites",0,"court"] -->
> MCO

Correction :

```correction
```

**`capacites.activites.1.libelle`**

<!-- champ ["capacites","activites",1,"libelle"] -->
> Soins médicaux et de réadaptation (SMR)

Correction :

```correction
```

**`capacites.activites.1.court`**

<!-- champ ["capacites","activites",1,"court"] -->
> SMR

Correction :

```correction
```

**`capacites.activites.1.variables.table`**

<!-- champ ["capacites","activites",1,"variables","table"] -->
> SSR (SMR en 2025), ligne SSR_TOT

Correction :

```correction
```

**`capacites.activites.2.libelle`**

<!-- champ ["capacites","activites",2,"libelle"] -->
> Psychiatrie

Correction :

```correction
```

**`capacites.activites.2.variables.table`**

<!-- champ ["capacites","activites",2,"variables","table"] -->
> PSY, ligne TOT

Correction :

```correction
```

**`capacites.activites.2.variables.places`**

<!-- champ ["capacites","activites",2,"variables","places"] -->
> CAP_HDJ + CAP_HDN

Correction :

```correction
```

**`capacites.activites.3.libelle`**

<!-- champ ["capacites","activites",3,"libelle"] -->
> Soins de longue durée (USLD)

Correction :

```correction
```

**`capacites.activites.3.court`**

<!-- champ ["capacites","activites",3,"court"] -->
> USLD

Correction :

```correction
```

### 3. Cartes des fenêtres « i » : Médecins

<!-- relecture {"f":"data/carte.json","p":["professions",0],"m":"a_valider"} -->
Emplacement : `data/carte.json` › `professions.0` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Médecins

Correction :

```correction
```

**`ruptures.0.texte`**

<!-- champ ["ruptures",0,"texte"] -->
> En 2024, le RPPS a été extrait au 30 septembre ; la DREES a reconstitué l’activité au 1er janvier.

Correction :

```correction
```

### 4. Cartes des fenêtres « i » : Médecins généralistes

<!-- relecture {"f":"data/carte.json","p":["professions",1],"m":"a_valider"} -->
Emplacement : `data/carte.json` › `professions.1` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Médecins généralistes

Correction :

```correction
```

**`ruptures.0.texte`**

<!-- champ ["ruptures",0,"texte"] -->
> En 2024, le RPPS a été extrait au 30 septembre ; la DREES a reconstitué l’activité au 1er janvier.

Correction :

```correction
```

### 5. Cartes des fenêtres « i » : Médecins spécialistes (hors médecine générale)

<!-- relecture {"f":"data/carte.json","p":["professions",2],"m":"a_valider"} -->
Emplacement : `data/carte.json` › `professions.2` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Médecins spécialistes (hors médecine générale)

Correction :

```correction
```

**`ruptures.0.texte`**

<!-- champ ["ruptures",0,"texte"] -->
> En 2024, le RPPS a été extrait au 30 septembre ; la DREES a reconstitué l’activité au 1er janvier.

Correction :

```correction
```

### 6. Cartes des fenêtres « i » : Chirurgiens-dentistes

<!-- relecture {"f":"data/carte.json","p":["professions",3],"m":"a_valider"} -->
Emplacement : `data/carte.json` › `professions.3` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Chirurgiens-dentistes

Correction :

```correction
```

**`ruptures.0.texte`**

<!-- champ ["ruptures",0,"texte"] -->
> En 2024, le RPPS a été extrait au 30 septembre ; la DREES a reconstitué l’activité au 1er janvier.

Correction :

```correction
```

### 7. Cartes des fenêtres « i » : Pharmaciens

<!-- relecture {"f":"data/carte.json","p":["professions",4],"m":"a_valider"} -->
Emplacement : `data/carte.json` › `professions.4` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Pharmaciens

Correction :

```correction
```

**`ruptures.0.texte`**

<!-- champ ["ruptures",0,"texte"] -->
> En 2024, le RPPS a été extrait au 30 septembre ; la DREES a reconstitué l’activité au 1er janvier.

Correction :

```correction
```

### 8. Cartes des fenêtres « i » : Sages-femmes

<!-- relecture {"f":"data/carte.json","p":["professions",5],"m":"a_valider"} -->
Emplacement : `data/carte.json` › `professions.5` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Sages-femmes

Correction :

```correction
```

**`ruptures.0.texte`**

<!-- champ ["ruptures",0,"texte"] -->
> En 2024, le RPPS a été extrait au 30 septembre ; la DREES a reconstitué l’activité au 1er janvier.

Correction :

```correction
```

### 9. Cartes des fenêtres « i » : Masseurs-kinésithérapeutes

<!-- relecture {"f":"data/carte.json","p":["professions",6],"m":"a_valider"} -->
Emplacement : `data/carte.json` › `professions.6` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Masseurs-kinésithérapeutes

Correction :

```correction
```

**`ruptures.0.texte`**

<!-- champ ["ruptures",0,"texte"] -->
> Série du RPPS à partir de 2017 : les années antérieures, recensées dans ADELI, ne sont pas reprises.

Correction :

```correction
```

**`ruptures.1.texte`**

<!-- champ ["ruptures",1,"texte"] -->
> Salariés du RPPS redressés par la DREES avec la SAE.

Correction :

```correction
```

**`ruptures.2.texte`**

<!-- champ ["ruptures",2,"texte"] -->
> En 2024, le RPPS a été extrait au 30 septembre ; la DREES a reconstitué l’activité au 1er janvier.

Correction :

```correction
```

### 10. Cartes des fenêtres « i » : Infirmiers

<!-- relecture {"f":"data/carte.json","p":["professions",7],"m":"a_valider"} -->
Emplacement : `data/carte.json` › `professions.7` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Infirmiers

Correction :

```correction
```

**`ruptures.0.texte`**

<!-- champ ["ruptures",0,"texte"] -->
> Deux sources, sans mode « ensemble » : libérales actives dans l’année (SNDS agrégé, situation de décembre, depuis 2012) et salariées (Base Tous salariés, hors Mayotte, depuis 2013), jusqu’en 2023. Une infirmière à la fois libérale et salariée compte dans les deux.

Correction :

```correction
```

**`ruptures.1.texte`**

<!-- champ ["ruptures",1,"texte"] -->
> Densités calculées : effectifs rapportés à la population qu’emploie la DREES pour les densités des médecins.

Correction :

```correction
```

### 11. Périmètre CSBM : sous-titre

<!-- relecture {"f":"data/nomenclature.json","p":["perimetres",0],"m":"sous_titre_a_valider"} -->
Emplacement : `data/nomenclature.json` › `perimetres.0` (marque `sous_titre_a_valider`)

- [ ] validé

**`sous_titre`**

<!-- champ ["sous_titre"] -->
> Soins hospitaliers et de ville, médicaments, dispositifs médicaux et transports.

Correction :

```correction
```

### 12. Périmètre ONDAM : sous-titre

<!-- relecture {"f":"data/nomenclature.json","p":["perimetres",1],"m":"sous_titre_a_valider"} -->
Emplacement : `data/nomenclature.json` › `perimetres.1` (marque `sous_titre_a_valider`)

- [ ] validé

**`sous_titre`**

<!-- champ ["sous_titre"] -->
> Dépenses réalisées des régimes obligatoires d’assurance maladie, par sous-objectif.

Correction :

```correction
```

### 13. Périmètre DCSi : sous-titre

<!-- relecture {"f":"data/nomenclature.json","p":["perimetres",2],"m":"sous_titre_a_valider"} -->
Emplacement : `data/nomenclature.json` › `perimetres.2` (marque `sous_titre_a_valider`)

- [ ] validé

**`sous_titre`**

<!-- champ ["sous_titre"] -->
> Le périmètre le plus large : CSBM, soins de longue durée, prévention et gouvernance.

Correction :

```correction
```

### 14. Périmètre Pathologies : sous-titre

<!-- relecture {"f":"data/nomenclature.json","p":["perimetres",3],"m":"sous_titre_a_valider"} -->
Emplacement : `data/nomenclature.json` › `perimetres.3` (marque `sous_titre_a_valider`)

- [ ] validé

**`sous_titre`**

<!-- champ ["sous_titre"] -->
> Dépenses remboursées par l’assurance maladie, réparties par pathologie.

Correction :

```correction
```

### 15. Périmètre Professionnels : sous-titre

<!-- relecture {"f":"data/nomenclature.json","p":["perimetres",4],"m":"sous_titre_a_valider"} -->
Emplacement : `data/nomenclature.json` › `perimetres.4` (marque `sous_titre_a_valider`)

- [ ] validé

**`sous_titre`**

<!-- champ ["sous_titre"] -->
> Salaires bruts et revenus libéraux avant cotisations, tous lieux et modes d’exercice.

Correction :

```correction
```

### 16. Périmètre Professionnels : textes

<!-- relecture {"f":"data/nomenclature.json","p":["perimetres",4],"m":"a_valider"} -->
Emplacement : `data/nomenclature.json` › `perimetres.4` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Professionnels

Correction :

```correction
```

**`nom_complet`**

<!-- champ ["nom_complet"] -->
> Rémunération des professionnels de la CSBM, par métier

Correction :

```correction
```

**`note`**

<!-- champ ["note"] -->
> Salaires versés et revenus libéraux tirés des honoraires des professionnels de la CSBM ({montant} en {annee}, soit {part} de la CSBM), par métier : mêmes montants que les destinations « Salaires » et « Revenus libéraux », quels que soient le statut, le lieu et le mode d’exercice, en partie par estimation. Le diagramme ne montre que cette rémunération : à gauche, la part de chaque financeur et de chaque offreur qui y va, au prorata.

Correction :

```correction
```

**`sous_titre`**

<!-- champ ["sous_titre"] -->
> Salaires bruts et revenus libéraux avant cotisations, tous lieux et modes d’exercice.

Correction :

```correction
```

**`indicateur`**

<!-- champ ["indicateur"] -->
> Rémunération par métier

Correction :

```correction
```

### 17. Fenêtre « i » professions

<!-- relecture {"f":"data/textes.json","p":["bandeau","tuiles","professions"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `bandeau.tuiles.professions` (marque `a_valider`)

- [ ] validé

**`nature`**

<!-- champ ["nature"] -->
> Rémunération par métier · consommation de soins et de biens médicaux

Correction :

```correction
```

**`definition`**

<!-- champ ["definition"] -->
> Rémunération des professionnels de la consommation de soins et de biens médicaux (CSBM) : salaires bruts versés aux salariés des offreurs, et revenus que les libéraux tirent de leurs honoraires après charges professionnelles, avant cotisations sociales personnelles, regroupés par métier, quels que soient le statut, le lieu et le mode d’exercice. Ce sont les destinations « Salaires » et « Revenus libéraux » du diagramme.

Correction :

```correction
```

**`usages`**

<!-- champ ["usages"] -->
> Voir à quels métiers va l’argent des soins, et sous quelle forme (salaire ou revenu libéral) ; comparer le poids des métiers et suivre leur évolution ; situer une profession entre l’hôpital, les cliniques et la ville.

Correction :

```correction
```

**`comprend.0`**

<!-- champ ["comprend",0] -->
> les salaires des établissements de santé, des cliniques, des officines, des laboratoires, des transports sanitaires, de la distribution et des cabinets libéraux

Correction :

```correction
```

**`comprend.1`**

<!-- champ ["comprend",1] -->
> les revenus des médecins, chirurgiens-dentistes, pharmaciens titulaires, infirmiers, masseurs-kinésithérapeutes, sages-femmes et autres professionnels libéraux, au titre de la CSBM

Correction :

```correction
```

**`comprend.2`**

<!-- champ ["comprend",2] -->
> une part estimée : la répartition par profession des salaires du privé et du personnel médical hospitalier (hachures)

Correction :

```correction
```

**`ne_comprend_pas.0`**

<!-- champ ["ne_comprend_pas",0] -->
> les cotisations patronales et personnelles, comptées dans « Prélèvements obligatoires »

Correction :

```correction
```

**`ne_comprend_pas.1`**

<!-- champ ["ne_comprend_pas",1] -->
> le médico-social (EHPAD, services de soins infirmiers à domicile) et les autres dépenses hors CSBM

Correction :

```correction
```

**`ne_comprend_pas.2`**

<!-- champ ["ne_comprend_pas",2] -->
> les salariés des centres de santé, que les sources ne répartissent pas par profession : ils restent « non répartis »

Correction :

```correction
```

**`graphique.titre`**

<!-- champ ["graphique","titre"] -->
> {groupe} : {part} de la rémunération en {annee}

Correction :

```correction
```

**`graphique.lecture`**

<!-- champ ["graphique","lecture"] -->
> Chaque barre est une profession, de longueur proportionnelle à sa rémunération dans la consommation de soins et de biens médicaux : salaires, puis revenus libéraux.

Correction :

```correction
```

**`graphique.mise_en_garde`**

<!-- champ ["graphique","mise_en_garde"] -->
> Une part est estimée : la répartition par profession des salaires des cliniques, des officines, des laboratoires et du personnel médical hospitalier. Les salariés des centres de santé restent « non répartis ». Les montants sont ceux du diagramme : même année, mêmes offreurs.

Correction :

```correction
```

### 18. Fenêtre « i » professions, carte

<!-- relecture {"f":"data/textes.json","p":["bandeau","tuiles","professions","carte"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `bandeau.tuiles.professions.carte` (marque `a_valider`)

- [ ] validé

**`encart`**

<!-- champ ["encart"] -->
> Paris et la petite couronne (Hauts-de-Seine, Seine-Saint-Denis, Val-de-Marne) sont repris en encart agrandi, en haut à gauche ; les départements et régions d’outre-mer, en encarts à gauche (la Guyane au quart de son échelle).

Correction :

```correction
```

**`lecture`**

<!-- champ ["lecture"] -->
> Effectif et densité : professionnels en activité, au premier janvier (RPPS) ou en fin d’année (infirmières), selon le lieu de leur activité la plus récente. L’effectif se lit en cercles de surface proportionnelle au nombre de professionnels ; la densité, pour cent mille habitants, en dégradé continu du plus clair au plus foncé : bleu pour l’exercice salarié, vert pour l’exercice libéral ou mixte, bleu-vert pour l’ensemble.

Correction :

```correction
```

**`tendance`**

<!-- champ ["tendance"] -->
> Tendance : évolution annuelle moyenne de la densité sur la période choisie, en dégradé continu centré sur zéro (ou sur l’évolution de la France entière), du bleu (baisse) à l’orange-brun (hausse), comme la comparaison du diagramme. Par rapport à la France entière, l’écart est compté en points d’évolution annuelle.

Correction :

```correction
```

**`bornes`**

<!-- champ ["bornes"] -->
> Pour que quelques valeurs extrêmes n’écrasent pas les autres, le dégradé est borné entre le cinquième et le quatre-vingt-quinzième centile des territoires affichés (pour la tendance, symétriquement autour du centre) ; au-delà, la couleur sature. La valeur exacte de chaque territoire s’affiche au survol et dans le tableau.

Correction :

```correction
```

**`choisir`**

<!-- champ ["choisir"] -->
> Cliquez un territoire de la carte pour afficher sa courbe et son tableau.

Correction :

```correction
```

**`choisir_tendance`**

<!-- champ ["choisir_tendance"] -->
> Cliquez un territoire de la carte : sa courbe d’évolution s’affiche, superposée à celle de la France entière.

Correction :

```correction
```

**`mise_en_garde`**

<!-- champ ["mise_en_garde"] -->
> La densité dit où exercent les professionnels, non l’accès aux soins : elle ne tient compte ni du temps de travail, ni de l’âge de la population, ni des déplacements entre départements. Les infirmiers sont comptés à part, libéraux et salariés, sur une période plus courte.

Correction :

```correction
```

### 19. Fenêtre « i » etablissements

<!-- relecture {"f":"data/textes.json","p":["bandeau","tuiles","etablissements"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `bandeau.tuiles.etablissements` (marque `a_valider`)

- [ ] validé

**`titre`**

<!-- champ ["titre"] -->
> Établissements — établissements de santé, lits et places

Correction :

```correction
```

**`nature`**

<!-- champ ["nature"] -->
> Établissements de santé · nombre, capacités et activité (statistique annuelle des établissements de santé)

Correction :

```correction
```

**`definition`**

<!-- champ ["definition"] -->
> Établissements de santé de France entière, au sens de la statistique annuelle des établissements de santé (SAE) de la DREES : chaque site géographique compte pour un. La case donne leur nombre et leurs lits et places au trente et un décembre de l’année : lits d’hospitalisation complète et places d’hospitalisation partielle en médecine, chirurgie et obstétrique, en soins médicaux et de réadaptation et en psychiatrie, lits de soins de longue durée. Les catégories suivent les trois blocs hospitaliers du diagramme : hôpitaux publics (CHU et CHR, centres hospitaliers) ; privé non lucratif aux tarifs publics, surtout des ESPIC, dont les centres de lutte contre le cancer ; cliniques et autres privés aux tarifs privés. Leurs dépenses se lisent dans le diagramme, en zoomant sur « Établissements de santé ».

Correction :

```correction
```

**`usages`**

<!-- champ ["usages"] -->
> Situer les établissements sur le territoire ; comparer leurs capacités et leur activité par catégorie ; rapprocher ces volumes des montants du bloc « Établissements de santé » du diagramme.

Correction :

```correction
```

**`comprend.0`**

<!-- champ ["comprend",0] -->
> les établissements publics, privés non lucratifs et privés lucratifs qui répondent à la SAE, y compris les centres de dialyse, d’hospitalisation à domicile ou de santé mentale

Correction :

```correction
```

**`comprend.1`**

<!-- champ ["comprend",1] -->
> les lits d’hospitalisation complète et les places d’hospitalisation partielle, au trente et un décembre

Correction :

```correction
```

**`ne_comprend_pas.0`**

<!-- champ ["ne_comprend_pas",0] -->
> les capacités d’hospitalisation à domicile, publiées par la SAE seulement depuis la base de l’année deux mille vingt-trois

Correction :

```correction
```

**`ne_comprend_pas.1`**

<!-- champ ["ne_comprend_pas",1] -->
> le médico-social (EHPAD, établissements pour personnes handicapées)

Correction :

```correction
```

**`graphique.titre`**

<!-- champ ["graphique","titre"] -->
> Établissements de santé par catégorie et par territoire

Correction :

```correction
```

**`graphique.lecture`**

<!-- champ ["graphique","lecture"] -->
> La carte, la courbe et le tableau comptent les établissements de santé, publics, privés non lucratifs et privés lucratifs, d’après la statistique annuelle des établissements de santé.

Correction :

```correction
```

**`graphique.mise_en_garde`**

<!-- champ ["graphique","mise_en_garde"] -->
> Un nombre d’établissements ne dit ni leur taille ni leur activité ; les montants du diagramme, eux, sont ceux des comptes de la santé.

Correction :

```correction
```

### 20. Fenêtre « i » etablissements, carte

<!-- relecture {"f":"data/textes.json","p":["bandeau","tuiles","etablissements","carte"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `bandeau.tuiles.etablissements.carte` (marque `a_valider`)

- [ ] validé

**`encart`**

<!-- champ ["encart"] -->
> Paris et la petite couronne (Hauts-de-Seine, Seine-Saint-Denis, Val-de-Marne) sont repris en encart agrandi, en haut à gauche ; les départements et régions d’outre-mer, en encarts à gauche (la Guyane au quart de son échelle).

Correction :

```correction
```

**`lecture`**

<!-- champ ["lecture"] -->
> Établissements au sens de la statistique annuelle des établissements de santé : chaque site géographique compte pour un, y compris les centres de dialyse, d’hospitalisation à domicile ou de santé mentale qui y répondent. Le nombre d’établissements et le nombre de lits et places se lisent en cercles de surface proportionnelle, partagés entre les trois blocs du diagramme quand toutes les catégories sont affichées ; les lits et places pour mille habitants, en dégradé continu (population au premier janvier de l’année suivante, celle qu’emploie la DREES pour les densités des médecins).

Correction :

```correction
```

**`categories`**

<!-- champ ["categories"] -->
> Les catégories sont celles des blocs du diagramme, par secteur de financement des comptes de la santé : établissements publics ; privés non lucratifs aux tarifs publics (dotation, ex-DG), surtout des ESPIC, dont les centres de lutte contre le cancer ; cliniques et autres privés aux tarifs privés (ex-OQN), y compris les non lucratifs qui en relèvent (dialyse, hospitalisation à domicile, soins de réadaptation) et les rares lucratifs sous dotation. Le filtre « Statut juridique » découpe ces catégories en public, privé non lucratif et privé lucratif.

Correction :

```correction
```

**`capacites`**

<!-- champ ["capacites"] -->
> Lits et places au trente et un décembre, par activité : médecine, chirurgie et obstétrique, lits d’hospitalisation complète et places d’hospitalisation partielle ; soins médicaux et de réadaptation, lits et places de l’ensemble de l’établissement ; psychiatrie, toutes disciplines, lits d’hospitalisation à temps plein et places d’hospitalisation de jour et de nuit ; soins de longue durée, lits. L’hospitalisation à domicile n’est pas comptée : sa table n’est publiée qu’à partir de la base de l’année deux mille vingt-trois. La table des soins de suite et de réadaptation a pris le nom de soins médicaux et de réadaptation dans la dernière base, sans changement des variables reprises (tables et variables : page Sources et méthodes et dossier des sources).

Correction :

```correction
```

**`bornes`**

<!-- champ ["bornes"] -->
> Pour que quelques valeurs extrêmes n’écrasent pas les autres, le dégradé est borné entre le cinquième et le quatre-vingt-quinzième centile des territoires affichés ; au-delà, la couleur sature. La valeur exacte de chaque territoire s’affiche au survol et dans le tableau.

Correction :

```correction
```

**`choisir`**

<!-- champ ["choisir"] -->
> Cliquez un territoire de la carte pour afficher sa courbe et son tableau.

Correction :

```correction
```

**`mise_en_garde`**

<!-- champ ["mise_en_garde"] -->
> Un nombre d’établissements ne dit ni leur taille ni leur activité : un centre hospitalier universitaire et un petit centre de dialyse comptent chacun pour un. La population rapportée est celle qu’emploie la DREES pour les densités des médecins.

Correction :

```correction
```

## Diagramme : libellés et familles d’offreurs

### 21. Libellé du bloc agg_espic

<!-- relecture {"f":"data/consommation.json","p":["regroupements_offreurs",1],"m":"libelle_a_valider"} -->
Emplacement : `data/consommation.json` › `regroupements_offreurs.1` (marque `libelle_a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Privé non lucratif aux tarifs publics (surtout ESPIC, dont CLCC)

Correction :

```correction
```

**`court`**

<!-- champ ["court"] -->
> Non lucratif, tarifs publics

Correction :

```correction
```

### 22. Libellé du bloc agg_es_priv

<!-- relecture {"f":"data/consommation.json","p":["regroupements_offreurs",2],"m":"libelle_a_valider"} -->
Emplacement : `data/consommation.json` › `regroupements_offreurs.2` (marque `libelle_a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Cliniques et autres privés aux tarifs privés

Correction :

```correction
```

**`court`**

<!-- champ ["court"] -->
> Cliniques, tarifs privés

Correction :

```correction
```

### 23. Libellé du bloc espic

<!-- relecture {"f":"data/consommation.json","p":["offreurs",2],"m":"libelle_a_valider"} -->
Emplacement : `data/consommation.json` › `offreurs.2` (marque `libelle_a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Privé non lucratif aux tarifs publics (surtout ESPIC, dont CLCC)

Correction :

```correction
```

**`court`**

<!-- champ ["court"] -->
> Non lucratif, tarifs publics

Correction :

```correction
```

### 24. Libellé du bloc cliniques

<!-- relecture {"f":"data/consommation.json","p":["offreurs",3],"m":"libelle_a_valider"} -->
Emplacement : `data/consommation.json` › `offreurs.3` (marque `libelle_a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Cliniques et autres privés aux tarifs privés

Correction :

```correction
```

**`court`**

<!-- champ ["court"] -->
> Cliniques, tarifs privés

Correction :

```correction
```

### 25. Familles d’offreurs (nomenclature.json)

<!-- relecture {"f":"data/nomenclature.json","p":["familles_offreurs"],"m":"a_valider"} -->
Emplacement : `data/nomenclature.json` › `familles_offreurs` (marque `a_valider`)

- [ ] validé

**`note`**

<!-- champ ["note"] -->
> Premier niveau de la colonne des offreurs de soins (version 0.80.0) : trois familles, sommes exactes des blocs qu’elles regroupent. Les transports sanitaires sont rangés en soins de ville, comme dans l’ONDAM.

Correction :

```correction
```

**`familles.0.libelle`**

<!-- champ ["familles",0,"libelle"] -->
> Établissements de santé

Correction :

```correction
```

**`familles.0.court`**

<!-- champ ["familles",0,"court"] -->
> Établissements

Correction :

```correction
```

**`familles.1.libelle`**

<!-- champ ["familles",1,"libelle"] -->
> Soins de ville

Correction :

```correction
```

**`familles.1.court`**

<!-- champ ["familles",1,"court"] -->
> Ville

Correction :

```correction
```

**`familles.2.libelle`**

<!-- champ ["familles",2,"libelle"] -->
> Biens médicaux

Correction :

```correction
```

**`familles.2.court`**

<!-- champ ["familles",2,"court"] -->
> Biens médicaux

Correction :

```correction
```

### 26. Familles d’offreurs (textes.json)

<!-- relecture {"f":"data/textes.json","p":["familles_offreurs"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `familles_offreurs` (marque `a_valider`)

- [ ] validé

**`note_ondam_ville`**

<!-- champ ["note_ondam_ville"] -->
> En vue ONDAM, cette famille n’est pas le sous-objectif « Soins de ville » : elle ne comprend ni les médicaments et dispositifs médicaux (famille « Biens médicaux ») ni les indemnités journalières (bloc propre), que le sous-objectif inclut ; l’accolade du sous-objectif, à droite, les réunit.

Correction :

```correction
```

## Fiches des blocs

### 27. Fiches, onglet « Effectifs » : textes du fichier

<!-- relecture {"f":"data/effectifs.json","p":[],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `(racine)` (marque `a_valider`)

- [ ] validé

**`description`**

<!-- champ ["description"] -->
> Onglet « Effectifs » des fiches, extension de la version 0.78.0 (outils/importer-effectifs.mjs) : effectifs par mode d’exercice et spécialité détaillée (RPPS, ADELI), Ésane, groupes de cliniques, nombre de structures, et textes des encarts « Champ différent du bloc » par périmètre. Les repères de la version 0.76.1 sont dans data/professions.json.

Correction :

```correction
```

**`groupes.ramsay_sante.titre`**

<!-- champ ["groupes","ramsay_sante","titre"] -->
> Ramsay Santé (France)

Correction :

```correction
```

**`groupes.ramsay_sante.libelle_salaries`**

<!-- champ ["groupes","ramsay_sante","libelle_salaries"] -->
> Collaborateurs (salariés)

Correction :

```correction
```

**`groupes.ramsay_sante.champ`**

<!-- champ ["groupes","ramsay_sante","champ"] -->
> Effectifs publiés par le groupe pour la France, au 30 juin (fin de son exercice, rattaché à l’année de sa clôture), en personnes ; praticiens libéraux exerçant dans ses établissements de France métropolitaine, nombre arrondi, à la date du document.

Correction :

```correction
```

**`groupes.elsan.titre`**

<!-- champ ["groupes","elsan","titre"] -->
> Elsan

Correction :

```correction
```

**`groupes.elsan.champ`**

<!-- champ ["groupes","elsan","champ"] -->
> Chiffres clés publiés par le groupe pour l’année, arrondis (« près de », « plus de ») ; établissements : établissements de santé, puis, à partir de 2023, « établissements de santé et centres dédiés à la prise en charge des patients ».

Correction :

```correction
```

**`groupes.vivalto_sante.titre`**

<!-- champ ["groupes","vivalto_sante","titre"] -->
> Vivalto Santé (France)

Correction :

```correction
```

**`groupes.vivalto_sante.champ`**

<!-- champ ["groupes","vivalto_sante","champ"] -->
> Chiffres publiés par le groupe pour ses sites français : salariés en personnes (2023, nombre arrondi), puis en équivalent temps plein (2024) ; établissements : sites en France. Les praticiens ne sont publiés que pour le groupe européen.

Correction :

```correction
```

**`groupes.almaviva_sante.titre`**

<!-- champ ["groupes","almaviva_sante","titre"] -->
> Almaviva Santé

Correction :

```correction
```

**`groupes.almaviva_sante.champ`**

<!-- champ ["groupes","almaviva_sante","champ"] -->
> Chiffres publiés par le groupe : en 2023, groupe entier, Canada compris, nombres arrondis ; en 2024, périmètre de la déclaration de performance extra-financière (établissements acquis avant 2024, hors Canada, Guadeloupe, Lyon et Gap).

Correction :

```correction
```

**`structures.msp.champ`**

<!-- champ ["structures","msp","champ"] -->
> Maisons de santé pluriprofessionnelles sous accord conventionnel interprofessionnel (ACI), d’après l’Assurance Maladie : signataires au 31 décembre (2022, 2023), financées au titre de l’année (2024), conventionnées (2025, nombre arrondi cité par la Cour des comptes).

Correction :

```correction
```

**`structures.msp.lignes.0.libelle`**

<!-- champ ["structures","msp","lignes",0,"libelle"] -->
> Maisons de santé sous ACI

Correction :

```correction
```

**`structures.cpts.champ`**

<!-- champ ["structures","cpts","champ"] -->
> Communautés professionnelles territoriales de santé signataires de l’accord conventionnel interprofessionnel (ACI) : Assurance Maladie (fin de 2022), puis ministère de la santé (CPTS en fonctionnement, contrat ACI signé, en janvier 2024 et en décembre 2025).

Correction :

```correction
```

**`structures.cpts.lignes.0.libelle`**

<!-- champ ["structures","cpts","lignes",0,"libelle"] -->
> CPTS sous ACI

Correction :

```correction
```

**`structures.cds_medicaux.champ`**

<!-- champ ["structures","cds_medicaux","champ"] -->
> Centres de santé ayant validé leur dossier sur la plateforme de l’observatoire des centres de santé au titre de l’exercice, adhérents ou non à l’accord national (ministère de la santé, ATIH ; chiffres relayés par la Fédération nationale des centres de santé).

Correction :

```correction
```

**`structures.cds_dentaires.champ`**

<!-- champ ["structures","cds_dentaires","champ"] -->
> Centres de santé ayant validé leur dossier sur la plateforme de l’observatoire des centres de santé au titre de l’exercice, adhérents ou non à l’accord national (ministère de la santé, ATIH ; chiffres relayés par la Fédération nationale des centres de santé).

Correction :

```correction
```

**`structures.cds_infirmiers.champ`**

<!-- champ ["structures","cds_infirmiers","champ"] -->
> Centres de santé ayant validé leur dossier sur la plateforme de l’observatoire des centres de santé au titre de l’exercice, adhérents ou non à l’accord national (ministère de la santé, ATIH ; chiffres relayés par la Fédération nationale des centres de santé).

Correction :

```correction
```

**`structures.centres_sante.champ`**

<!-- champ ["structures","centres_sante","champ"] -->
> Centres de santé ayant validé leur dossier sur la plateforme de l’observatoire des centres de santé au titre de l’exercice, adhérents ou non à l’accord national (ministère de la santé, ATIH ; chiffres relayés par la Fédération nationale des centres de santé).

Correction :

```correction
```

**`structures.taxis_conventionnes.champ`**

<!-- champ ["structures","taxis_conventionnes","champ"] -->
> Taxis conventionnés par l’Assurance Maladie, en véhicules (Cour des comptes, d’après le fichier national des professions de santé).

Correction :

```correction
```

**`structures.grossistes.champ`**

<!-- champ ["structures","grossistes","champ"] -->
> Grossistes-répartiteurs autorisés par l’ANSM, ordre de grandeur donné par l’agence à la commission d’enquête du Sénat en 2023.

Correction :

```correction
```

**`structures.ipa.champ`**

<!-- champ ["structures","ipa","champ"] -->
> Infirmiers en pratique avancée : libéraux en exercice (Cour des comptes, fin août 2022), puis libéraux et mixtes inscrits au tableau de l’Ordre national des infirmiers, et ensemble des IPA inscrites (chiffres de l’Ordre cités par le Sénat en avril 2025).

Correction :

```correction
```

**`structures.ipa.lignes.0.libelle`**

<!-- champ ["structures","ipa","lignes",0,"libelle"] -->
> IPA libérales ou mixtes

Correction :

```correction
```

**`structures.usld.champ`**

<!-- champ ["structures","usld","champ"] -->
> Unités de soins de longue durée des établissements de santé (SAE, DREES), France entière, service de santé des armées compris : lits installés au 31 décembre (publiés) ; unités : entités répondant au bordereau avec au moins un lit (calcul du site).

Correction :

```correction
```

**`structures.usld.lignes.0.libelle`**

<!-- champ ["structures","usld","lignes",0,"libelle"] -->
> Lits

Correction :

```correction
```

### 28. Fiches, onglet « Effectifs » : etablissements_france

<!-- relecture {"f":"data/effectifs.json","p":["etablissements_france"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `etablissements_france` (marque `a_valider`)

- [ ] validé

### 29. Fiches, onglet « Effectifs » : clinique

<!-- relecture {"f":"data/effectifs.json","p":["clinique"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `clinique` (marque `a_valider`)

- [ ] validé

### 30. Fiches, onglet « Effectifs » : encarts.hopitaux_publics

<!-- relecture {"f":"data/effectifs.json","p":["encarts","hopitaux_publics"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.hopitaux_publics` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> les effectifs comprennent les unités de soins de longue durée, dont les soins sont comptés hors de la CSBM.

Correction :

```correction
```

**`textes.dcsi`**

<!-- champ ["textes","dcsi"] -->
> les effectifs comprennent les unités de soins de longue durée, dont les soins sont comptés dans le bloc « Soins de longue durée ».

Correction :

```correction
```

**`textes.professions`**

<!-- champ ["textes","professions"] -->
> les effectifs comprennent le personnel des unités de soins de longue durée, dont les salaires ne sont pas dans le bloc.

Correction :

```correction
```

### 31. Fiches, onglet « Effectifs » : encarts.hopitaux_chu

<!-- relecture {"f":"data/effectifs.json","p":["encarts","hopitaux_chu"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.hopitaux_chu` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> les effectifs comprennent les unités de soins de longue durée, dont les soins sont comptés hors de la CSBM ; le montant comprend en outre une part estimée des hôpitaux des armées, que ces effectifs ne comptent pas.

Correction :

```correction
```

**`textes.dcsi`**

<!-- champ ["textes","dcsi"] -->
> les effectifs comprennent les unités de soins de longue durée, dont les soins sont comptés dans le bloc « Soins de longue durée » ; le montant comprend en outre une part estimée des hôpitaux des armées, que ces effectifs ne comptent pas.

Correction :

```correction
```

**`textes.professions`**

<!-- champ ["textes","professions"] -->
> les effectifs comprennent le personnel des unités de soins de longue durée, dont les salaires ne sont pas dans le bloc ; le montant comprend en outre une part estimée des salaires des hôpitaux des armées, que ces effectifs ne comptent pas.

Correction :

```correction
```

### 32. Fiches, onglet « Effectifs » : encarts.hopitaux_publics_ondam

<!-- relecture {"f":"data/effectifs.json","p":["encarts","hopitaux_publics_ondam"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.hopitaux_publics_ondam` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> les effectifs comprennent les unités de soins de longue durée, hors de l’assiette du bloc.

Correction :

```correction
```

### 33. Fiches, onglet « Effectifs » : encarts.non_lucratifs

<!-- relecture {"f":"data/effectifs.json","p":["encarts","non_lucratifs"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.non_lucratifs` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> les effectifs comprennent les unités de soins de longue durée, comptées hors de la CSBM ; le montant comprend en outre une part estimée des hôpitaux des armées, que ces effectifs ne comptent pas.

Correction :

```correction
```

**`textes.dcsi`**

<!-- champ ["textes","dcsi"] -->
> les effectifs comprennent les unités de soins de longue durée, comptées dans le bloc « Soins de longue durée » ; le montant comprend en outre une part estimée des hôpitaux des armées, que ces effectifs ne comptent pas.

Correction :

```correction
```

**`textes.professions`**

<!-- champ ["textes","professions"] -->
> les effectifs comprennent le personnel des unités de soins de longue durée, dont les salaires ne sont pas dans le bloc ; le montant comprend en outre une part estimée des salaires des hôpitaux des armées.

Correction :

```correction
```

### 34. Fiches, onglet « Effectifs » : encarts.cliniques

<!-- relecture {"f":"data/effectifs.json","p":["encarts","cliniques"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.cliniques` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> le montant comprend les honoraires des praticiens libéraux, que les effectifs salariés ne comptent pas : ces praticiens sont comptés à part.

Correction :

```correction
```

**`textes.professions`**

<!-- champ ["textes","professions"] -->
> le montant comprend les honoraires des praticiens libéraux, que les effectifs salariés ne comptent pas : ces praticiens sont comptés à part.

Correction :

```correction
```

### 35. Fiches, onglet « Effectifs » : encarts.groupes_cliniques

<!-- relecture {"f":"data/effectifs.json","p":["encarts","groupes_cliniques"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.groupes_cliniques` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> chiffres publiés par le groupe pour toutes ses activités ; le montant du bloc est une part estimée des soins hospitaliers privés.

Correction :

```correction
```

**`textes.professions`**

<!-- champ ["textes","professions"] -->
> chiffres publiés par le groupe pour toutes ses activités ; le montant du bloc est une part estimée des rémunérations versées par les cliniques.

Correction :

```correction
```

### 36. Fiches, onglet « Effectifs » : encarts.groupe_almaviva

<!-- relecture {"f":"data/effectifs.json","p":["encarts","groupe_almaviva"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.groupe_almaviva` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> chiffres publiés par le groupe pour toutes ses activités, Canada compris certaines années et non d’autres, alors que le montant du bloc rapporte au groupe entier une part estimée des soins hospitaliers privés.

Correction :

```correction
```

**`textes.professions`**

<!-- champ ["textes","professions"] -->
> chiffres publiés par le groupe pour toutes ses activités, Canada compris certaines années et non d’autres, alors que le montant du bloc rapporte au groupe entier une part estimée des rémunérations versées par les cliniques.

Correction :

```correction
```

### 37. Fiches, onglet « Effectifs » : encarts.medecins_cliniques

<!-- relecture {"f":"data/effectifs.json","p":["encarts","medecins_cliniques"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.medecins_cliniques` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> l’effectif compte tous les libéraux, y compris pour leur activité en clinique, dont les honoraires sont comptés avec les cliniques privées.

Correction :

```correction
```

**`textes.professions`**

<!-- champ ["textes","professions"] -->
> l’effectif compte tous les libéraux, y compris pour leur activité en clinique, dont les honoraires sont rattachés au bloc des cliniques ; le montant comprend les salaires du personnel des cabinets, qui ne sont pas comptés.

Correction :

```correction
```

**`textes.organisme`**

<!-- champ ["textes","organisme"] -->
> l’effectif compte les libéraux, y compris pour leur activité en clinique ; le montant retient les soins en cabinet et en centre de santé.

Correction :

```correction
```

### 38. Fiches, onglet « Effectifs » : encarts.medecins_cliniques_detail

<!-- relecture {"f":"data/effectifs.json","p":["encarts","medecins_cliniques_detail"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.medecins_cliniques_detail` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> l’effectif compte tous les libéraux, y compris pour leur activité en clinique, dont les honoraires sont comptés avec les cliniques privées (voir l’onglet Détail).

Correction :

```correction
```

**`textes.professions`**

<!-- champ ["textes","professions"] -->
> l’effectif compte tous les libéraux, y compris pour leur activité en clinique, dont les honoraires sont rattachés au bloc des cliniques (voir l’onglet Détail) ; le montant comprend les salaires du personnel des cabinets, qui ne sont pas comptés.

Correction :

```correction
```

**`textes.organisme`**

<!-- champ ["textes","organisme"] -->
> l’effectif compte les libéraux, y compris pour leur activité en clinique ; le montant retient les soins en cabinet et en centre de santé.

Correction :

```correction
```

### 39. Fiches, onglet « Effectifs » : encarts.specialite_tous_modes

<!-- relecture {"f":"data/effectifs.json","p":["encarts","specialite_tous_modes"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.specialite_tous_modes` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> l’effectif compte tous les médecins de la spécialité, libéraux et salariés, le RPPS ne publiant pas le mode d’exercice par spécialité détaillée ; le montant ne retient que l’activité libérale.

Correction :

```correction
```

### 40. Fiches, onglet « Effectifs » : encarts.imagerie

<!-- relecture {"f":"data/effectifs.json","p":["encarts","imagerie"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.imagerie` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> le montant couvre les actes et forfaits techniques d’imagerie libérale de toutes les spécialités ; l’effectif compte les radiologues et les médecins nucléaires, libéraux et salariés, le RPPS ne publiant pas le mode d’exercice par spécialité détaillée.

Correction :

```correction
```

### 41. Fiches, onglet « Effectifs » : encarts.kines

<!-- relecture {"f":"data/effectifs.json","p":["encarts","kines"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.kines` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> l’effectif comprend l’activité en clinique, comptée avec les cliniques privées, et la kinésithérapie à domicile classée hors CSBM.

Correction :

```correction
```

**`textes.dcsi`**

<!-- champ ["textes","dcsi"] -->
> l’effectif comprend l’activité en clinique, comptée avec les cliniques privées, et la kinésithérapie à domicile classée en soins de longue durée.

Correction :

```correction
```

### 42. Fiches, onglet « Effectifs » : encarts.dentistes

<!-- relecture {"f":"data/effectifs.json","p":["encarts","dentistes"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.dentistes` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> l’effectif comprend l’activité en clinique et les examens de prévention, comptés hors de ce bloc.

Correction :

```correction
```

### 43. Fiches, onglet « Effectifs » : encarts.paramed_clinique

<!-- relecture {"f":"data/effectifs.json","p":["encarts","paramed_clinique"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.paramed_clinique` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> l’effectif comprend l’activité en clinique, comptée avec les cliniques privées.

Correction :

```correction
```

### 44. Fiches, onglet « Effectifs » : encarts.paramed

<!-- relecture {"f":"data/effectifs.json","p":["encarts","paramed"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.paramed` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> les effectifs sont ceux des professions publiées une à une ; ils comprennent aussi l’activité en clinique et les soins classés hors CSBM.

Correction :

```correction
```

**`textes.dcsi`**

<!-- champ ["textes","dcsi"] -->
> les effectifs sont ceux des professions publiées une à une ; ils comprennent aussi l’activité en clinique et les soins classés en soins de longue durée.

Correction :

```correction
```

### 45. Fiches, onglet « Effectifs » : encarts.infirmiers

<!-- relecture {"f":"data/effectifs.json","p":["encarts","infirmiers"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.infirmiers` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> l’effectif comprend l’activité de ces infirmiers auprès des personnes dépendantes, que les comptes de la santé classent en soins de longue durée, hors CSBM.

Correction :

```correction
```

**`textes.dcsi`**

<!-- champ ["textes","dcsi"] -->
> l’effectif comprend l’activité de ces infirmiers auprès des personnes dépendantes, comptée dans le bloc « Soins de longue durée ».

Correction :

```correction
```

### 46. Fiches, onglet « Effectifs » : encarts.ipa

<!-- relecture {"f":"data/effectifs.json","p":["encarts","ipa"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.ipa` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> le bloc ne couvre que les IPA libérales, en année de traitement des remboursements ; l’Ordre publie aussi l’ensemble des IPA inscrites, et la date de ses chiffres n’est pas précisée.

Correction :

```correction
```

### 47. Fiches, onglet « Effectifs » : encarts.auxiliaires

<!-- relecture {"f":"data/effectifs.json","p":["encarts","auxiliaires"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.auxiliaires` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> l’effectif compte les libéraux inscrits au répertoire, y compris pour leur activité en clinique ; le montant retient les soins en cabinet et en centre de santé.

Correction :

```correction
```

### 48. Fiches, onglet « Effectifs » : encarts.autres_auxiliaires

<!-- relecture {"f":"data/effectifs.json","p":["encarts","autres_auxiliaires"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.autres_auxiliaires` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> le poste réunit des professions que les comptes de la santé détaillent dans leur fiche des auxiliaires médicaux (psychologues, ergothérapeutes, psychomotriciens, diététiciens) ; l’effectif compte leurs libéraux inscrits au répertoire, y compris pour leur activité en clinique.

Correction :

```correction
```

### 49. Fiches, onglet « Effectifs » : encarts.pharmacies

<!-- relecture {"f":"data/effectifs.json","p":["encarts","pharmacies"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.pharmacies` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> les officines, leurs pharmaciens et leurs salariés vendent aussi des dispositifs médicaux et des produits hors CSBM ; le montant ne retient que les médicaments.

Correction :

```correction
```

**`textes.professions`**

<!-- champ ["textes","professions"] -->
> les officines et leurs pharmaciens vendent aussi des dispositifs médicaux et des produits hors CSBM, alors que le bloc ne retient que les rémunérations au titre des médicaments.

Correction :

```correction
```

### 50. Fiches, onglet « Effectifs » : encarts.laboratoires

<!-- relecture {"f":"data/effectifs.json","p":["encarts","laboratoires"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.laboratoires` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> les médecins biologistes ne sont pas comptés, le RPPS ne les isolant pas par mode d’exercice, et les entreprises comptent toute leur activité, y compris les analyses facturées en clinique et les dépistages, comptés hors de ce bloc.

Correction :

```correction
```

### 51. Fiches, onglet « Effectifs » : encarts.esane_activite

<!-- relecture {"f":"data/effectifs.json","p":["encarts","esane_activite"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.esane_activite` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> les entreprises et leurs salariés couvrent toute l’activité de la sous-classe, au-delà de la consommation de soins et de biens médicaux.

Correction :

```correction
```

### 52. Fiches, onglet « Effectifs » : encarts.distrib_dm

<!-- relecture {"f":"data/effectifs.json","p":["encarts","distrib_dm"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.distrib_dm` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> les entreprises et leurs salariés couvrent toute l’activité de la sous-classe, au-delà de la consommation de soins et de biens médicaux, y compris la vente de prothèses auditives, comptée dans le bloc des audioprothésistes.

Correction :

```correction
```

### 53. Fiches, onglet « Effectifs » : encarts.taxis_esane

<!-- relecture {"f":"data/effectifs.json","p":["encarts","taxis_esane"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.taxis_esane` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> Ésane compte toutes les entreprises de taxi, conventionnées ou non, et toute leur activité.

Correction :

```correction
```

### 54. Fiches, onglet « Effectifs » : encarts.grossistes_esane

<!-- relecture {"f":"data/effectifs.json","p":["encarts","grossistes_esane"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.grossistes_esane` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> Ésane compte tout le commerce de gros de produits pharmaceutiques, dépositaires et autres grossistes compris, et toute son activité.

Correction :

```correction
```

### 55. Fiches, onglet « Effectifs » : encarts.usld

<!-- relecture {"f":"data/effectifs.json","p":["encarts","usld"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.usld` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> le bloc couvre aussi les soins aux personnes âgées et handicapées des établissements et services médico-sociaux ; les chiffres ne comptent que les unités de soins de longue durée des établissements de santé.

Correction :

```correction
```

### 56. Fiches, onglet « Effectifs » : encarts.metier_rpps

<!-- relecture {"f":"data/effectifs.json","p":["encarts","metier_rpps"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.metier_rpps` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> le RPPS ne compte pas les internes, dont la rémunération est dans le bloc, et compte toute l’activité des libéraux et des salariés hospitaliers, y compris hors CSBM ; les autres salariés ne sont pas retenus.

Correction :

```correction
```

### 57. Fiches, onglet « Effectifs » : encarts.metier_liberal

<!-- relecture {"f":"data/effectifs.json","p":["encarts","metier_liberal"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.metier_liberal` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> l’effectif compte tous les libéraux et mixtes inscrits, pour toute leur activité, y compris hors CSBM.

Correction :

```correction
```

### 58. Fiches, onglet « Effectifs » : encarts.metier_salarie

<!-- relecture {"f":"data/effectifs.json","p":["encarts","metier_salarie"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.metier_salarie` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> le RPPS ne compte que les salariés exclusivement hospitaliers, sans les internes, et pour toute leur activité.

Correction :

```correction
```

### 59. Fiches, onglet « Effectifs » : encarts.metier_infirmiers

<!-- relecture {"f":"data/effectifs.json","p":["encarts","metier_infirmiers"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.metier_infirmiers` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> le bloc réunit les infirmiers libéraux et les salariés des établissements de santé ; chaque tableau n’en compte qu’une partie : les libéraux pour toute leur activité, y compris auprès des personnes dépendantes hors CSBM, et les salariées des hôpitaux publics et privés, en France hors Mayotte, unités de soins de longue durée comprises.

Correction :

```correction
```

### 60. Fiches, onglet « Effectifs » : encarts.metier_sae

<!-- relecture {"f":"data/effectifs.json","p":["encarts","metier_sae"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.metier_sae` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> les ETP de la SAE comprennent le personnel des unités de soins de longue durée, dont les salaires ne sont pas dans le bloc.

Correction :

```correction
```

### 61. Fiches, onglet « Effectifs » : encarts.metier_autres_ps

<!-- relecture {"f":"data/effectifs.json","p":["encarts","metier_autres_ps"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.metier_autres_ps` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> les salariés des officines et des laboratoires (préparateurs, techniciens) ne sont pas comptés ; les libéraux sont ceux des professions publiées une à une, pour toute leur activité ; les ETP hospitaliers comprennent les unités de soins de longue durée.

Correction :

```correction
```

### 62. Fiches, onglet « Effectifs » : encarts.metier_esane

<!-- relecture {"f":"data/effectifs.json","p":["encarts","metier_esane"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.metier_esane` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> les entreprises et leurs salariés couvrent toute l’activité des sous-classes, au-delà de la consommation de soins et de biens médicaux.

Correction :

```correction
```

### 63. Fiches, onglet « Effectifs » : encarts.metier_administratifs

<!-- relecture {"f":"data/effectifs.json","p":["encarts","metier_administratifs"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.metier_administratifs` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> les secrétaires et assistants des cabinets libéraux, compris dans le bloc, ne sont pas comptés ; les ETP comprennent le personnel des unités de soins de longue durée.

Correction :

```correction
```

### 64. Fiches, onglet « Effectifs » : encarts.sous_sae

<!-- relecture {"f":"data/effectifs.json","p":["encarts","sous_sae"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.sous_sae` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> les ETP de la SAE comprennent le personnel des unités de soins de longue durée ; pour le personnel médical, ils comprennent aussi les pharmaciens et les chirurgiens-dentistes salariés ; les établissements non lucratifs y comprennent ceux financés comme les cliniques, les cliniques n’y comprennent pas ces derniers.

Correction :

```correction
```

### 65. Fiches, onglet « Effectifs » : encarts.clinique_detail

<!-- relecture {"f":"data/effectifs.json","p":["encarts","clinique_detail"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.clinique_detail` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> rémunérations perçues en clinique par les praticiens de la catégorie de la DREES qui comprend ce bloc, comptées avec les cliniques privées et non dans ce montant.

Correction :

```correction
```

### 66. Fiches, onglet « Effectifs » : encarts.metier_total_publie

<!-- relecture {"f":"data/effectifs.json","p":["encarts","metier_total_publie"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.metier_total_publie` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> le total publié comprend aussi les salariés hors hôpital (centres de santé, médico-social, industrie, enseignement…), dont les salaires ne sont pas dans le montant du bloc.

Correction :

```correction
```

### 67. Fiches, onglet « Effectifs » : encarts.metier_total_publie_kines

<!-- relecture {"f":"data/effectifs.json","p":["encarts","metier_total_publie_kines"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.metier_total_publie_kines` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> le total publié comprend aussi tous les kinésithérapeutes salariés, dont les salaires ne sont pas dans le montant du bloc, qui ne retient que les libéraux.

Correction :

```correction
```

### 68. Fiches, onglet « Effectifs » : encarts.honoraires_ameli

<!-- relecture {"f":"data/effectifs.json","p":["encarts","honoraires_ameli"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.honoraires_ameli` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> les honoraires et l’effectif de l’Assurance Maladie comprennent l’activité en clinique, que le montant du bloc ne retient pas.

Correction :

```correction
```

### 69. Fiches, onglet « Effectifs » : encarts.metier_officines

<!-- relecture {"f":"data/effectifs.json","p":["encarts","metier_officines"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `encarts.metier_officines` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> les pharmaciens d’officine exercent aussi pour des produits hors CSBM.

Correction :

```correction
```

### 70. Fiches, onglet « Effectifs » : notes_champ

<!-- relecture {"f":"data/effectifs.json","p":["notes_champ"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `notes_champ` (marque `a_valider`)

- [ ] validé

**`textes.meme_entite`**

<!-- champ ["textes","meme_entite"] -->
> Même entité juridique que le montant de cette fiche, toutes activités comprises.

Correction :

```correction
```

### 71. Fiches, repères : textes du fichier

<!-- relecture {"f":"data/reperes.json","p":[],"m":"a_valider"} -->
Emplacement : `data/reperes.json` › `(racine)` (marque `a_valider`)

- [ ] validé

**`description`**

<!-- champ ["description"] -->
> Repères hors champ du lot 0.79 (outils/importer-reperes.mjs, docs/contenus-non-affiches.md) : prescriptions des médecins libéraux par poste et dépassements d’honoraires par spécialité (data.ameli) ; reste à charge après complémentaire par poste et dixième de niveau de vie (DREES) ; comparaisons internationales de la DCSi (DREES, fiche 29) ; activité hospitalière par catégorie (SAE) ; situation financière des hôpitaux publics et des cliniques (DREES) ; champs et encarts de ces éléments (règle de l’audit des champs).

Correction :

```correction
```

**`prescriptions.postes.2`**

<!-- champ ["prescriptions","postes","2"] -->
> dispositifs médicaux (liste des produits et prestations)

Correction :

```correction
```

**`prescriptions.postes.4`**

<!-- champ ["prescriptions","postes","4"] -->
> soins infirmiers

Correction :

```correction
```

**`prescriptions.postes.6`**

<!-- champ ["prescriptions","postes","6"] -->
> transports des malades

Correction :

```correction
```

**`prescriptions.postes.7`**

<!-- champ ["prescriptions","postes","7"] -->
> indemnités journalières

Correction :

```correction
```

**`prescriptions.par_bloc.agg_med.categories.0`**

<!-- champ ["prescriptions","par_bloc","agg_med","categories",0] -->
> Ensemble des médecins

Correction :

```correction
```

**`prescriptions.par_bloc.mg.categories.0`**

<!-- champ ["prescriptions","par_bloc","mg","categories",0] -->
> Médecins généralistes (hors médecins à expertise particulière - MEP)

Correction :

```correction
```

**`prescriptions.par_bloc.mg.categories.1`**

<!-- champ ["prescriptions","par_bloc","mg","categories",1] -->
> Médecins généralistes à expertise particulière (MEP)

Correction :

```correction
```

**`prescriptions.par_bloc.ms.categories.0`**

<!-- champ ["prescriptions","par_bloc","ms","categories",0] -->
> Ensemble des médecins spécialistes (hors généralistes)

Correction :

```correction
```

**`prescriptions.par_bloc.spec_anesthesie.categories.0`**

<!-- champ ["prescriptions","par_bloc","spec_anesthesie","categories",0] -->
> Anesthésistes-réanimateurs

Correction :

```correction
```

**`prescriptions.par_bloc.spec_gynecologie.categories.0`**

<!-- champ ["prescriptions","par_bloc","spec_gynecologie","categories",0] -->
> Gynécologues médicaux et obstétriciens

Correction :

```correction
```

**`prescriptions.par_bloc.imagerie.categories.1`**

<!-- champ ["prescriptions","par_bloc","imagerie","categories",1] -->
> Médecins nucléaires

Correction :

```correction
```

**`depassements.par_bloc.agg_med.categories.0`**

<!-- champ ["depassements","par_bloc","agg_med","categories",0] -->
> Ensemble des médecins

Correction :

```correction
```

**`depassements.par_bloc.mg.categories.0`**

<!-- champ ["depassements","par_bloc","mg","categories",0] -->
> Ensemble des médecins généralistes

Correction :

```correction
```

**`depassements.par_bloc.ms.categories.0`**

<!-- champ ["depassements","par_bloc","ms","categories",0] -->
> Ensemble des médecins spécialistes (hors généralistes)

Correction :

```correction
```

**`depassements.par_bloc.spec_anesthesie.categories.0`**

<!-- champ ["depassements","par_bloc","spec_anesthesie","categories",0] -->
> Anesthésistes-réanimateurs

Correction :

```correction
```

**`depassements.par_bloc.spec_gynecologie.categories.0`**

<!-- champ ["depassements","par_bloc","spec_gynecologie","categories",0] -->
> Gynécologues médicaux et obstétriciens

Correction :

```correction
```

**`depassements.par_bloc.imagerie.categories.1`**

<!-- champ ["depassements","par_bloc","imagerie","categories",1] -->
> Médecins nucléaires

Correction :

```correction
```

**`activite_hospitaliere.activites.0.libelle`**

<!-- champ ["activite_hospitaliere","activites",0,"libelle"] -->
> Médecine, chirurgie, obstétrique (MCO)

Correction :

```correction
```

**`activite_hospitaliere.activites.0.court`**

<!-- champ ["activite_hospitaliere","activites",0,"court"] -->
> MCO

Correction :

```correction
```

**`activite_hospitaliere.activites.0.indicateurs.0.libelle`**

<!-- champ ["activite_hospitaliere","activites",0,"indicateurs",0,"libelle"] -->
> Séjours en hospitalisation complète

Correction :

```correction
```

**`activite_hospitaliere.activites.0.indicateurs.1.libelle`**

<!-- champ ["activite_hospitaliere","activites",0,"indicateurs",1,"libelle"] -->
> dont séjours de 0 jour

Correction :

```correction
```

**`activite_hospitaliere.activites.0.indicateurs.2.libelle`**

<!-- champ ["activite_hospitaliere","activites",0,"indicateurs",2,"libelle"] -->
> Journées en hospitalisation complète

Correction :

```correction
```

**`activite_hospitaliere.activites.0.indicateurs.3.libelle`**

<!-- champ ["activite_hospitaliere","activites",0,"indicateurs",3,"libelle"] -->
> Séjours en hospitalisation partielle ou chirurgie ambulatoire

Correction :

```correction
```

**`activite_hospitaliere.activites.0.indicateurs.4.libelle`**

<!-- champ ["activite_hospitaliere","activites",0,"indicateurs",4,"libelle"] -->
> Séances (dialyse, chimiothérapie, radiothérapie…)

Correction :

```correction
```

**`activite_hospitaliere.activites.1.libelle`**

<!-- champ ["activite_hospitaliere","activites",1,"libelle"] -->
> Soins médicaux et de réadaptation (SMR)

Correction :

```correction
```

**`activite_hospitaliere.activites.1.court`**

<!-- champ ["activite_hospitaliere","activites",1,"court"] -->
> SMR

Correction :

```correction
```

**`activite_hospitaliere.activites.1.table`**

<!-- champ ["activite_hospitaliere","activites",1,"table"] -->
> SSR (SMR en 2025), ligne SSR_TOT

Correction :

```correction
```

**`activite_hospitaliere.activites.1.indicateurs.0.libelle`**

<!-- champ ["activite_hospitaliere","activites",1,"indicateurs",0,"libelle"] -->
> Séjours en hospitalisation complète

Correction :

```correction
```

**`activite_hospitaliere.activites.1.indicateurs.1.libelle`**

<!-- champ ["activite_hospitaliere","activites",1,"indicateurs",1,"libelle"] -->
> Journées en hospitalisation complète

Correction :

```correction
```

**`activite_hospitaliere.activites.1.indicateurs.2.libelle`**

<!-- champ ["activite_hospitaliere","activites",1,"indicateurs",2,"libelle"] -->
> Journées en hospitalisation partielle

Correction :

```correction
```

**`activite_hospitaliere.activites.2.libelle`**

<!-- champ ["activite_hospitaliere","activites",2,"libelle"] -->
> Psychiatrie

Correction :

```correction
```

**`activite_hospitaliere.activites.2.table`**

<!-- champ ["activite_hospitaliere","activites",2,"table"] -->
> PSY, ligne TOT

Correction :

```correction
```

**`activite_hospitaliere.activites.2.indicateurs.0.libelle`**

<!-- champ ["activite_hospitaliere","activites",2,"indicateurs",0,"libelle"] -->
> Séjours à temps plein

Correction :

```correction
```

**`activite_hospitaliere.activites.2.indicateurs.1.libelle`**

<!-- champ ["activite_hospitaliere","activites",2,"indicateurs",1,"libelle"] -->
> Journées à temps plein

Correction :

```correction
```

**`activite_hospitaliere.activites.2.indicateurs.2.libelle`**

<!-- champ ["activite_hospitaliere","activites",2,"indicateurs",2,"libelle"] -->
> Venues en hospitalisation de jour ou de nuit

Correction :

```correction
```

**`activite_hospitaliere.activites.2.indicateurs.2.variables`**

<!-- champ ["activite_hospitaliere","activites",2,"indicateurs",2,"variables"] -->
> VEN_HDJ + VEN_HDN

Correction :

```correction
```

**`activite_hospitaliere.activites.3.libelle`**

<!-- champ ["activite_hospitaliere","activites",3,"libelle"] -->
> Hospitalisation à domicile (HAD)

Correction :

```correction
```

**`activite_hospitaliere.activites.3.court`**

<!-- champ ["activite_hospitaliere","activites",3,"court"] -->
> HAD

Correction :

```correction
```

**`activite_hospitaliere.activites.3.table`**

<!-- champ ["activite_hospitaliere","activites",3,"table"] -->
> HAD (publiée à partir de 2023)

Correction :

```correction
```

**`activite_hospitaliere.activites.3.indicateurs.0.libelle`**

<!-- champ ["activite_hospitaliere","activites",3,"indicateurs",0,"libelle"] -->
> Séjours

Correction :

```correction
```

**`activite_hospitaliere.activites.3.indicateurs.1.libelle`**

<!-- champ ["activite_hospitaliere","activites",3,"indicateurs",1,"libelle"] -->
> Journées

Correction :

```correction
```

**`situation_financiere.hopitaux_publics.categories.ensemble.libelle`**

<!-- champ ["situation_financiere","hopitaux_publics","categories","ensemble","libelle"] -->
> Ensemble des hôpitaux publics

Correction :

```correction
```

**`situation_financiere.hopitaux_publics.categories.autres_chr.libelle`**

<!-- champ ["situation_financiere","hopitaux_publics","categories","autres_chr","libelle"] -->
> Autres CHR

Correction :

```correction
```

**`situation_financiere.hopitaux_publics.categories.chs_psy.libelle`**

<!-- champ ["situation_financiere","hopitaux_publics","categories","chs_psy","libelle"] -->
> CH spécialisés en psychiatrie

Correction :

```correction
```

**`situation_financiere.hopitaux_publics.categories.ex_hopitaux_locaux.libelle`**

<!-- champ ["situation_financiere","hopitaux_publics","categories","ex_hopitaux_locaux","libelle"] -->
> CH ex-hôpitaux locaux

Correction :

```correction
```

**`situation_financiere.hopitaux_publics.categories.tres_grands_ch.libelle`**

<!-- champ ["situation_financiere","hopitaux_publics","categories","tres_grands_ch","libelle"] -->
> Très grands CH

Correction :

```correction
```

**`situation_financiere.hopitaux_publics.categories.grands_ch.libelle`**

<!-- champ ["situation_financiere","hopitaux_publics","categories","grands_ch","libelle"] -->
> Grands CH

Correction :

```correction
```

**`situation_financiere.hopitaux_publics.categories.moyens_ch.libelle`**

<!-- champ ["situation_financiere","hopitaux_publics","categories","moyens_ch","libelle"] -->
> Moyens CH

Correction :

```correction
```

**`situation_financiere.hopitaux_publics.categories.petits_ch.libelle`**

<!-- champ ["situation_financiere","hopitaux_publics","categories","petits_ch","libelle"] -->
> Petits CH

Correction :

```correction
```

### 72. Fiches, repères : encarts.prescriptions

<!-- relecture {"f":"data/reperes.json","p":["encarts","prescriptions"],"m":"a_valider"} -->
Emplacement : `data/reperes.json` › `encarts.prescriptions` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> repère hors champ : dépense prescrite par ces médecins et exécutée par d’autres (pharmacies, infirmiers, kinésithérapeutes, laboratoires, transporteurs…), en base de remboursement ; hors indemnités journalières, elle est déjà comptée dans les blocs de ces exécutants ; elle ne s’ajoute pas au montant de ce bloc.

Correction :

```correction
```

**`textes.ondam`**

<!-- champ ["textes","ondam"] -->
> repère hors champ : dépense prescrite par ces médecins et exécutée par d’autres (pharmacies, infirmiers, kinésithérapeutes, laboratoires, transporteurs…), en base de remboursement ; elle est déjà comptée dans les blocs de ces exécutants et, pour les indemnités journalières, dans le leur ; elle ne s’ajoute pas au montant de ce bloc.

Correction :

```correction
```

### 73. Fiches, repères : encarts.branche_maladie

<!-- relecture {"f":"data/reperes.json","p":["encarts","branche_maladie"],"m":"a_valider"} -->
Emplacement : `data/reperes.json` › `encarts.branche_maladie` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> comptes de la branche maladie de tous les régimes de base : outre les soins, ils comprennent les indemnités journalières, les pensions d’invalidité, les transferts à d’autres organismes et les frais de gestion ; ils ne s’ajoutent pas au diagramme.

Correction :

```correction
```

**`textes.ondam`**

<!-- champ ["textes","ondam"] -->
> comptes de la branche maladie seulement : l’ONDAM comprend aussi des dépenses financées par d’autres branches (autonomie, accidents du travail et maladies professionnelles) ; les prestations dans le champ de l’ONDAM n’en sont qu’une partie.

Correction :

```correction
```

### 74. Fiches, repères : encarts.rac_par_poste

<!-- relecture {"f":"data/reperes.json","p":["encarts","rac_par_poste"],"m":"a_valider"} -->
Emplacement : `data/reperes.json` › `encarts.rac_par_poste` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> repère : reste à charge moyen par personne en 2023, estimé par microsimulation sur les ménages ordinaires de métropole et la seule dépense individualisable présentée au remboursement ; il ne se rapporte pas au montant de l’année affichée.

Correction :

```correction
```

### 75. Fiches, repères : encarts.tsa

<!-- relecture {"f":"data/reperes.json","p":["encarts","tsa"],"m":"a_valider"} -->
Emplacement : `data/reperes.json` › `encarts.tsa` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> repère hors champ : taxe sur les cotisations des contrats de complémentaire santé, versée à l’assurance maladie ; ce n’est pas une dépense de soins et elle ne s’ajoute pas au montant.

Correction :

```correction
```

### 76. Fiches, repères : encarts.finances_hopitaux

<!-- relecture {"f":"data/reperes.json","p":["encarts","finances_hopitaux"],"m":"a_valider"} -->
Emplacement : `data/reperes.json` › `encarts.finances_hopitaux` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> repère : comptes des hôpitaux publics (budget global, y compris les budgets annexes : soins de longue durée, Ehpad, instituts de formation), hors service de santé des armées ; ces résultats ne se rapportent pas au montant du bloc.

Correction :

```correction
```

### 77. Fiches, repères : encarts.finances_cliniques

<!-- relecture {"f":"data/reperes.json","p":["encarts","finances_cliniques"],"m":"a_valider"} -->
Emplacement : `data/reperes.json` › `encarts.finances_cliniques` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> repère : comptes des seules cliniques privées à but lucratif (le bloc compte aussi des établissements non lucratifs aux tarifs privés), toutes activités ; ces résultats ne se rapportent pas au montant du bloc.

Correction :

```correction
```

### 78. Fiches, repères : encarts.revenu_liberal_moyen

<!-- relecture {"f":"data/reperes.json","p":["encarts","revenu_liberal_moyen"],"m":"a_valider"} -->
Emplacement : `data/reperes.json` › `encarts.revenu_liberal_moyen` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> repère : revenu moyen par professionnel conventionné, après charges et cotisations sociales personnelles, avant impôt sur le revenu (DREES) ; le montant du bloc compte les revenus avant cotisations personnelles.

Correction :

```correction
```

### 79. Fiches, repères : encarts.rnai

<!-- relecture {"f":"data/reperes.json","p":["encarts","rnai"],"m":"a_valider"} -->
Emplacement : `data/reperes.json` › `encarts.rnai` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> repère : revenu déclaré à la caisse de retraite des médecins (bénéfices, revenus de gérance, primes Madelin), par cotisant ; il ne se rapporte pas au montant du bloc, compté avant cotisations personnelles.

Correction :

```correction
```

### 80. Fiches, repères : encarts.depassements

<!-- relecture {"f":"data/reperes.json","p":["encarts","depassements"],"m":"a_valider"} -->
Emplacement : `data/reperes.json` › `encarts.depassements` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> repère : les dépassements recensés par l’Assurance Maladie comprennent ceux perçus en clinique, que le montant du bloc ne retient pas.

Correction :

```correction
```

### 81. Fiche fam_etablissements : description

<!-- relecture {"f":"data/textes.json","p":["fiches","noeuds","fam_etablissements"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `fiches.noeuds.fam_etablissements` (marque `a_valider`)

- [ ] validé

**`texte`**

<!-- champ ["texte"] -->
> Famille des établissements de santé : hôpitaux publics (CHU et CHR, centres hospitaliers), privé non lucratif aux tarifs publics (surtout des ESPIC, dont les centres de lutte contre le cancer), cliniques et autres privés aux tarifs privés. Son montant est la somme exacte de ces trois blocs : soins hospitaliers de court séjour, de soins médicaux et de réadaptation et de psychiatrie, y compris les honoraires des praticiens libéraux exerçant en clinique. Financée surtout par l’assurance maladie, par dotations et par tarification à l’activité. Cliquer à nouveau pour zoomer sur ses trois blocs.

Correction :

```correction
```

### 82. Fiche fam_ville : description

<!-- relecture {"f":"data/textes.json","p":["fiches","noeuds","fam_ville"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `fiches.noeuds.fam_ville` (marque `a_valider`)

- [ ] validé

**`texte`**

<!-- champ ["texte"] -->
> Famille des soins de ville : médecins, auxiliaires médicaux et dentistes libéraux, structures d’exercice coordonné et centres de santé, laboratoires de biologie, transports sanitaires. Son montant est la somme exacte de ces blocs. Elle ne comprend ni les médicaments ni les dispositifs médicaux délivrés en ville, rangés dans la famille « Biens médicaux ». Les transports sanitaires y sont rangés, comme dans l’ONDAM. Cliquer à nouveau pour zoomer sur ses blocs.

Correction :

```correction
```

### 83. Fiche fam_biens : description

<!-- relecture {"f":"data/textes.json","p":["fiches","noeuds","fam_biens"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `fiches.noeuds.fam_biens` (marque `a_valider`)

- [ ] validé

**`texte`**

<!-- champ ["texte"] -->
> Famille des biens médicaux délivrés en ville : médicaments des pharmacies d’officine, optique, audioprothèses et autres dispositifs médicaux. Son montant est la somme exacte de ces deux blocs ; les médicaments et dispositifs consommés à l’hôpital restent dans les établissements de santé. Cliquer à nouveau pour zoomer sur ses blocs.

Correction :

```correction
```

### 84. Fiche agg_espic : description

<!-- relecture {"f":"data/textes.json","p":["fiches","noeuds","agg_espic"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `fiches.noeuds.agg_espic` (marque `a_valider`)

- [ ] validé

**`texte`**

<!-- champ ["texte"] -->
> Établissements de santé privés à but non lucratif financés comme le secteur public : dotation globale puis tarification à l’activité de l’échelle publique (secteur dit « ex-DG », pour ex-dotation globale). Ce sont surtout des ESPIC (établissements de santé privés d’intérêt collectif), dont les centres de lutte contre le cancer. Le découpage est celui des comptes de la santé et de l’ONDAM, par mode de financement, et non par statut juridique : les non lucratifs financés comme les cliniques (secteur « ex-OQN », surtout dialyse et hospitalisation à domicile), même ESPIC, sont comptés avec les cliniques.

Correction :

```correction
```

### 85. Fiche agg_es_priv : description

<!-- relecture {"f":"data/textes.json","p":["fiches","noeuds","agg_es_priv"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `fiches.noeuds.agg_es_priv` (marque `a_valider`)

- [ ] validé

**`texte`**

<!-- champ ["texte"] -->
> Établissements privés financés sur l’échelle tarifaire du privé (secteur dit « ex-OQN », pour ex-objectif quantifié national) : cliniques à but lucratif, et établissements privés à but non lucratif sur cette grille, surtout de dialyse, d’hospitalisation à domicile et de soins médicaux et de réadaptation, dont des ESPIC. Le découpage est celui des comptes de la santé et de l’ONDAM, par mode de financement. Le montant comprend les honoraires des médecins libéraux qui y exercent, facturés en sus. La part des non lucratifs, publiée par la DREES, figure dans l’onglet Détail.

Correction :

```correction
```

### 86. Fiche espic : description

<!-- relecture {"f":"data/textes.json","p":["fiches","noeuds","espic"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `fiches.noeuds.espic` (marque `a_valider`)

- [ ] validé

**`texte`**

<!-- champ ["texte"] -->
> Établissements de santé privés à but non lucratif financés comme le secteur public : dotation globale puis tarification à l’activité de l’échelle publique (secteur dit « ex-DG », pour ex-dotation globale). Ce sont surtout des ESPIC (établissements de santé privés d’intérêt collectif), dont les centres de lutte contre le cancer. Le découpage est celui des comptes de la santé et de l’ONDAM, par mode de financement, et non par statut juridique : les non lucratifs financés comme les cliniques (secteur « ex-OQN », surtout dialyse et hospitalisation à domicile), même ESPIC, sont comptés avec les cliniques.

Correction :

```correction
```

### 87. Fiche cliniques : description

<!-- relecture {"f":"data/textes.json","p":["fiches","noeuds","cliniques"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `fiches.noeuds.cliniques` (marque `a_valider`)

- [ ] validé

**`texte`**

<!-- champ ["texte"] -->
> Établissements privés financés sur l’échelle tarifaire du privé (secteur dit « ex-OQN », pour ex-objectif quantifié national) : cliniques à but lucratif, et établissements privés à but non lucratif sur cette grille, surtout de dialyse, d’hospitalisation à domicile et de soins médicaux et de réadaptation, dont des ESPIC. Le découpage est celui des comptes de la santé et de l’ONDAM, par mode de financement. Le montant comprend les honoraires des médecins libéraux qui y exercent, facturés en sus. La part des non lucratifs, publiée par la DREES, figure dans l’onglet Détail.

Correction :

```correction
```

### 88. Fiches, onglet « Évolution » : structure du financement

<!-- relecture {"f":"data/textes.json","p":["structure_financement"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `structure_financement` (marque `a_valider`)

- [ ] validé

**`description`**

<!-- champ ["description"] -->
> Structure du financement d’un bloc dans le temps (lot 0.79) : textes de la rubrique de l’onglet Évolution. Aucun montant : les parts sont calculées à partir de data/consommation.json (offreurs[].financement.par_annee).

Correction :

```correction
```

**`titre`**

<!-- champ ["titre"] -->
> Structure du financement

Correction :

```correction
```

**`note`**

<!-- champ ["note"] -->
> Part de chaque financeur dans la consommation de soins et de biens médicaux du bloc, en euros courants : comptes de la santé de la DREES. La Sécurité sociale comprend ici l’État et les collectivités locales ; les ménages financent le reste à charge après complémentaire.

Correction :

```correction
```

**`note_poste`**

<!-- champ ["note_poste"] -->
> Pour les offreurs qui reçoivent une part fixe d’un poste de la DREES, les parts sont celles du poste : elles ne distinguent pas ces offreurs entre eux.

Correction :

```correction
```

**`note_estime`**

<!-- champ ["note_estime"] -->
> Ventilation entre financeurs en partie estimée (voir la méthode des sources) : à lire comme un ordre de grandeur.

Correction :

```correction
```

## Vue Professionnels

### 89. Métier : Médecins

<!-- relecture {"f":"data/professions.json","p":["professions",0],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `professions.0` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Médecins

Correction :

```correction
```

**`court`**

<!-- champ ["court"] -->
> Médecins

Correction :

```correction
```

### 90. Métier : Chirurgiens-dentistes

<!-- relecture {"f":"data/professions.json","p":["professions",1],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `professions.1` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Chirurgiens-dentistes

Correction :

```correction
```

**`court`**

<!-- champ ["court"] -->
> Chirurgiens-dentistes

Correction :

```correction
```

### 91. Métier : Pharmaciens et biologistes

<!-- relecture {"f":"data/professions.json","p":["professions",2],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `professions.2` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Pharmaciens et biologistes

Correction :

```correction
```

**`court`**

<!-- champ ["court"] -->
> Pharmaciens

Correction :

```correction
```

### 92. Métier : Sages-femmes

<!-- relecture {"f":"data/professions.json","p":["professions",3],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `professions.3` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Sages-femmes

Correction :

```correction
```

**`court`**

<!-- champ ["court"] -->
> Sages-femmes

Correction :

```correction
```

### 93. Métier : Infirmiers

<!-- relecture {"f":"data/professions.json","p":["professions",4],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `professions.4` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Infirmiers

Correction :

```correction
```

**`court`**

<!-- champ ["court"] -->
> Infirmiers

Correction :

```correction
```

### 94. Métier : Masseurs-kinésithérapeutes

<!-- relecture {"f":"data/professions.json","p":["professions",5],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `professions.5` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Masseurs-kinésithérapeutes

Correction :

```correction
```

**`court`**

<!-- champ ["court"] -->
> Masseurs-kinés

Correction :

```correction
```

### 95. Métier : Aides-soignants

<!-- relecture {"f":"data/professions.json","p":["professions",6],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `professions.6` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Aides-soignants

Correction :

```correction
```

**`court`**

<!-- champ ["court"] -->
> Aides-soignants

Correction :

```correction
```

### 96. Métier : Autres professions de santé

<!-- relecture {"f":"data/professions.json","p":["professions",7],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `professions.7` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Autres professions de santé

Correction :

```correction
```

**`court`**

<!-- champ ["court"] -->
> Autres prof. de santé

Correction :

```correction
```

### 97. Métier : Transports sanitaires

<!-- relecture {"f":"data/professions.json","p":["professions",8],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `professions.8` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Transports sanitaires

Correction :

```correction
```

**`court`**

<!-- champ ["court"] -->
> Transports sanitaires

Correction :

```correction
```

### 98. Métier : Optique, audition et distribution

<!-- relecture {"f":"data/professions.json","p":["professions",9],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `professions.9` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Optique, audition et distribution

Correction :

```correction
```

**`court`**

<!-- champ ["court"] -->
> Optique, distribution

Correction :

```correction
```

### 99. Métier : Personnels administratifs, techniques et ouvriers

<!-- relecture {"f":"data/professions.json","p":["professions",10],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `professions.10` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Personnels administratifs, techniques et ouvriers

Correction :

```correction
```

**`court`**

<!-- champ ["court"] -->
> Pers. administratifs

Correction :

```correction
```

### 100. Métier : Salariés non répartis

<!-- relecture {"f":"data/professions.json","p":["professions",11],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `professions.11` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Salariés non répartis

Correction :

```correction
```

**`court`**

<!-- champ ["court"] -->
> Non répartis

Correction :

```correction
```

### 101. Métier : Médecins généralistes libéraux

<!-- relecture {"f":"data/professions.json","p":["sous_professions",0],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.0` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Médecins généralistes libéraux

Correction :

```correction
```

### 102. Métier : Médecins spécialistes libéraux

<!-- relecture {"f":"data/professions.json","p":["sous_professions",1],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.1` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Médecins spécialistes libéraux

Correction :

```correction
```

### 103. Métier : Médecins hospitaliers

<!-- relecture {"f":"data/professions.json","p":["sous_professions",2],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.2` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Médecins hospitaliers

Correction :

```correction
```

### 104. Métier : Internes et faisant fonction

<!-- relecture {"f":"data/professions.json","p":["sous_professions",3],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.3` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Internes et faisant fonction

Correction :

```correction
```

### 105. Métier : Médecins salariés des cliniques

<!-- relecture {"f":"data/professions.json","p":["sous_professions",4],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.4` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Médecins salariés des cliniques

Correction :

```correction
```

### 106. Métier : Chirurgiens-dentistes libéraux

<!-- relecture {"f":"data/professions.json","p":["sous_professions",5],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.5` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Chirurgiens-dentistes libéraux

Correction :

```correction
```

### 107. Métier : Chirurgiens-dentistes hospitaliers

<!-- relecture {"f":"data/professions.json","p":["sous_professions",6],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.6` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Chirurgiens-dentistes hospitaliers

Correction :

```correction
```

### 108. Métier : Pharmaciens titulaires d’officine

<!-- relecture {"f":"data/professions.json","p":["sous_professions",7],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.7` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Pharmaciens titulaires d’officine

Correction :

```correction
```

### 109. Métier : Biologistes libéraux

<!-- relecture {"f":"data/professions.json","p":["sous_professions",8],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.8` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Biologistes libéraux

Correction :

```correction
```

### 110. Métier : Pharmaciens hospitaliers

<!-- relecture {"f":"data/professions.json","p":["sous_professions",9],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.9` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Pharmaciens hospitaliers

Correction :

```correction
```

### 111. Métier : Pharmaciens salariés d’officine

<!-- relecture {"f":"data/professions.json","p":["sous_professions",10],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.10` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Pharmaciens salariés d’officine

Correction :

```correction
```

### 112. Métier : Pharmaciens biologistes salariés

<!-- relecture {"f":"data/professions.json","p":["sous_professions",11],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.11` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Pharmaciens biologistes salariés

Correction :

```correction
```

### 113. Métier : Sages-femmes libérales

<!-- relecture {"f":"data/professions.json","p":["sous_professions",12],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.12` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Sages-femmes libérales

Correction :

```correction
```

### 114. Métier : Sages-femmes hospitalières

<!-- relecture {"f":"data/professions.json","p":["sous_professions",13],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.13` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Sages-femmes hospitalières

Correction :

```correction
```

### 115. Métier : Sages-femmes des cliniques

<!-- relecture {"f":"data/professions.json","p":["sous_professions",14],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.14` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Sages-femmes des cliniques

Correction :

```correction
```

### 116. Métier : Infirmiers libéraux

<!-- relecture {"f":"data/professions.json","p":["sous_professions",15],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.15` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Infirmiers libéraux

Correction :

```correction
```

### 117. Métier : Infirmiers hospitaliers

<!-- relecture {"f":"data/professions.json","p":["sous_professions",16],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.16` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Infirmiers hospitaliers

Correction :

```correction
```

### 118. Métier : Infirmiers des cliniques

<!-- relecture {"f":"data/professions.json","p":["sous_professions",17],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.17` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Infirmiers des cliniques

Correction :

```correction
```

### 119. Métier : Masseurs-kinésithérapeutes libéraux

<!-- relecture {"f":"data/professions.json","p":["sous_professions",18],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.18` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Masseurs-kinésithérapeutes libéraux

Correction :

```correction
```

### 120. Métier : Aides-soignants hospitaliers

<!-- relecture {"f":"data/professions.json","p":["sous_professions",19],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.19` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Aides-soignants hospitaliers

Correction :

```correction
```

### 121. Métier : Aides-soignants des cliniques

<!-- relecture {"f":"data/professions.json","p":["sous_professions",20],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.20` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Aides-soignants des cliniques

Correction :

```correction
```

### 122. Métier : Orthophonistes, orthoptistes, pédicures-podologues et autres libéraux

<!-- relecture {"f":"data/professions.json","p":["sous_professions",21],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.21` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Orthophonistes, orthoptistes, pédicures-podologues et autres libéraux

Correction :

```correction
```

### 123. Métier : Rééducateurs, médico-techniques et autres soignants hospitaliers

<!-- relecture {"f":"data/professions.json","p":["sous_professions",22],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.22` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Rééducateurs, médico-techniques et autres soignants hospitaliers

Correction :

```correction
```

### 124. Métier : Autres soignants des cliniques

<!-- relecture {"f":"data/professions.json","p":["sous_professions",23],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.23` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Autres soignants des cliniques

Correction :

```correction
```

### 125. Métier : Préparateurs et autres salariés des officines

<!-- relecture {"f":"data/professions.json","p":["sous_professions",24],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.24` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Préparateurs et autres salariés des officines

Correction :

```correction
```

### 126. Métier : Techniciens et autres salariés des laboratoires

<!-- relecture {"f":"data/professions.json","p":["sous_professions",25],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.25` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Techniciens et autres salariés des laboratoires

Correction :

```correction
```

### 127. Métier : Entrepreneurs de transport sanitaire

<!-- relecture {"f":"data/professions.json","p":["sous_professions",26],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.26` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Entrepreneurs de transport sanitaire

Correction :

```correction
```

### 128. Métier : Ambulanciers et autres salariés des transports

<!-- relecture {"f":"data/professions.json","p":["sous_professions",27],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.27` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Ambulanciers et autres salariés des transports

Correction :

```correction
```

### 129. Métier : Opticiens, audioprothésistes et distributeurs indépendants

<!-- relecture {"f":"data/professions.json","p":["sous_professions",28],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.28` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Opticiens, audioprothésistes et distributeurs indépendants

Correction :

```correction
```

### 130. Métier : Salariés de l’optique, de l’audition et de la distribution

<!-- relecture {"f":"data/professions.json","p":["sous_professions",29],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.29` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Salariés de l’optique, de l’audition et de la distribution

Correction :

```correction
```

### 131. Métier : Personnels administratifs, techniques et ouvriers hospitaliers

<!-- relecture {"f":"data/professions.json","p":["sous_professions",30],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.30` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Personnels administratifs, techniques et ouvriers hospitaliers

Correction :

```correction
```

### 132. Métier : Personnels administratifs, techniques et ouvriers des cliniques

<!-- relecture {"f":"data/professions.json","p":["sous_professions",31],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.31` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Personnels administratifs, techniques et ouvriers des cliniques

Correction :

```correction
```

### 133. Métier : Secrétaires et assistants des cabinets libéraux

<!-- relecture {"f":"data/professions.json","p":["sous_professions",32],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.32` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Secrétaires et assistants des cabinets libéraux

Correction :

```correction
```

### 134. Métier : Salariés des centres de santé

<!-- relecture {"f":"data/professions.json","p":["sous_professions",33],"m":"a_valider"} -->
Emplacement : `data/professions.json` › `sous_professions.33` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Salariés des centres de santé

Correction :

```correction
```

### 135. Vue Professionnels : textes

<!-- relecture {"f":"data/textes.json","p":["professions"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `professions` (marque `a_valider`)

- [ ] validé

**`description`**

<!-- champ ["description"] -->
> Fiches du périmètre « Professions » (version 0.75.0) : rôle de chaque profession, de ses salariés et de ses libéraux, et mise en garde sur l’évolution. Aucun montant : les chiffres viennent de data/professions.json et du modèle.

Correction :

```correction
```

**`roles.medecins`**

<!-- champ ["roles","medecins"] -->
> Médecins généralistes et spécialistes : revenus des libéraux (cabinets et honoraires perçus en clinique) et salaires des médecins hospitaliers, des internes et des médecins salariés des cliniques. Les médecins salariés des centres de santé sont dans « Salariés non répartis ».

Correction :

```correction
```

**`roles.dentistes`**

<!-- champ ["roles","dentistes"] -->
> Chirurgiens-dentistes : revenus des libéraux et salaires des praticiens hospitaliers. Ceux des centres de santé dentaires sont dans « Salariés non répartis ».

Correction :

```correction
```

**`roles.pharmaciens`**

<!-- champ ["roles","pharmaciens"] -->
> Pharmaciens et biologistes : revenus des pharmaciens titulaires d’officine, salaires des pharmaciens hospitaliers, des pharmaciens salariés d’officine et des pharmaciens biologistes salariés des laboratoires. Les médecins biologistes salariés sont comptés avec les autres salariés des laboratoires.

Correction :

```correction
```

**`roles.sages_femmes`**

<!-- champ ["roles","sages_femmes"] -->
> Sages-femmes : revenus des libérales et salaires des sages-femmes des hôpitaux et des cliniques.

Correction :

```correction
```

**`roles.infirmiers`**

<!-- champ ["roles","infirmiers"] -->
> Infirmiers : revenus des libéraux au titre de la CSBM et salaires des infirmiers des hôpitaux et des cliniques. Les soins infirmiers comptés en soins de longue durée, hors CSBM, et les infirmiers des centres de santé n’y sont pas.

Correction :

```correction
```

**`roles.kines`**

<!-- champ ["roles","kines"] -->
> Masseurs-kinésithérapeutes libéraux. Les kinésithérapeutes salariés des hôpitaux sont comptés avec les autres rééducateurs, dans « Autres professions de santé ».

Correction :

```correction
```

**`roles.aides_soignants`**

<!-- champ ["roles","aides_soignants"] -->
> Aides-soignants et agents de service hospitalier des hôpitaux et des cliniques.

Correction :

```correction
```

**`roles.autres_ps`**

<!-- champ ["roles","autres_ps"] -->
> Autres professions de santé : orthophonistes, orthoptistes, pédicures-podologues et autres libéraux ; rééducateurs, personnels médico-techniques, psychologues et autres soignants des hôpitaux et des cliniques ; préparateurs et autres salariés des officines ; techniciens et autres salariés des laboratoires.

Correction :

```correction
```

**`roles.transports`**

<!-- champ ["roles","transports"] -->
> Transports sanitaires : revenus des entrepreneurs (ambulances, véhicules sanitaires légers, taxis conventionnés) et salaires des ambulanciers et des autres salariés des entreprises.

Correction :

```correction
```

**`roles.distribution`**

<!-- champ ["roles","distribution"] -->
> Optique, audition et distribution de produits de santé : revenus des opticiens, audioprothésistes et distributeurs indépendants, salaires de leurs employés et de ceux de la distribution en gros des médicaments.

Correction :

```correction
```

**`roles.administratifs`**

<!-- champ ["roles","administratifs"] -->
> Personnels administratifs, techniques et ouvriers des hôpitaux et des cliniques, et salariés des cabinets libéraux (secrétaires, assistants médicaux et dentaires).

Correction :

```correction
```

**`roles.non_repartis`**

<!-- champ ["roles","non_repartis"] -->
> Salariés des centres de santé (dentaires, médicaux, infirmiers) : les sources publiques ne répartissent pas leurs salaires par profession. C’est l’écart restant de la répartition.

Correction :

```correction
```

**`exercice.salarie`**

<!-- champ ["exercice","salarie"] -->
> Salaires bruts versés par les offreurs de la CSBM, cotisations salariales comprises ; les cotisations patronales sont comptées en prélèvements obligatoires.

Correction :

```correction
```

**`exercice.liberal`**

<!-- champ ["exercice","liberal"] -->
> Revenus libéraux au titre de la CSBM : recettes moins charges professionnelles, avant cotisations sociales personnelles (comme les salaires, comptés bruts).

Correction :

```correction
```

**`evolution`**

<!-- champ ["evolution"] -->
> Les parts par profession sont celles de {annee}, appliquées à chaque année : la série suit les ressources des offreurs, non les effectifs ou les salaires de la profession.

Correction :

```correction
```

## Démo et thématiques

### 136. Démo générale, étape 1 : Vue d’ensemble

<!-- relecture {"f":"data/parcours.json","p":["parcours",0,"etapes",0],"m":"a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.0.etapes.0` (marque `a_valider`)

- [ ] validé

**`titre`**

<!-- champ ["titre"] -->
> Vue d’ensemble

Correction :

```correction
```

**`texte`**

<!-- champ ["texte"] -->
> La consommation de soins et de biens médicaux (CSBM) atteint {csbm} en {annee}{provisoire}, soit environ {csbm_hab} par habitant et {csbm_pib} du PIB. Le diagramme se lit de gauche à droite : qui paie, qui est payé, puis ce que deviennent ces sommes. L’épaisseur d’un flux est proportionnelle à son montant ; les nœuds hachurés sont des estimations. Les offreurs de soins sont d’abord réunis en trois familles : établissements de santé, soins de ville et biens médicaux ; cliquer sur le titre de leur colonne affiche les dix blocs, puis leur détail.

Correction :

```correction
```

### 137. Démo générale, étape 4 : Zoomer sur un bloc

<!-- relecture {"f":"data/parcours.json","p":["parcours",0,"etapes",3],"m":"a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.0.etapes.3` (marque `a_valider`)

- [ ] validé

**`titre`**

<!-- champ ["titre"] -->
> Zoomer sur un bloc

Correction :

```correction
```

**`texte`**

<!-- champ ["texte"] -->
> Le zoom sur les médecins libéraux ({med}) ne garde que leurs flux et les décompose : généralistes ({mg}) et spécialistes ({ms}), puis chaque spécialité. Une case propose le même bloc par secteur conventionnel : secteur 1 ({med_s1}), secteur 2 avec Optam ({med_s2o}) et sans Optam ({med_s2n}), estimés.

Correction :

```correction
```

### 138. Démo générale, étape 6 : Les dépenses par pathologie

<!-- relecture {"f":"data/parcours.json","p":["parcours",0,"etapes",5],"m":"a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.0.etapes.5` (marque `a_valider`)

- [ ] validé

**`titre`**

<!-- champ ["titre"] -->
> Les dépenses par pathologie

Correction :

```correction
```

**`texte`**

<!-- champ ["texte"] -->
> La cartographie de l’Assurance Maladie répartit {patho_total} de dépenses remboursées en {annee_patho} entre groupes de pathologies : {patho_tete} en représentent {patho_tete_part}. Elle ne se raccorde ni aux financeurs, ni à la CSBM, ni à l’ONDAM ; « En savoir plus », dans la ligne bleue du périmètre, rappelle l’écart, qui n’est jamais réparti.

Correction :

```correction
```

### 139. Démo générale, étape 8 : Partager, vérifier, aller plus loin

<!-- relecture {"f":"data/parcours.json","p":["parcours",0,"etapes",7],"m":"a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.0.etapes.7` (marque `a_valider`)

- [ ] validé

**`titre`**

<!-- champ ["titre"] -->
> Partager, vérifier, aller plus loin

Correction :

```correction
```

**`liens.0.texte`**

<!-- champ ["liens",0,"texte"] -->
> Écarts et incohérences

Correction :

```correction
```

**`liens.1.texte`**

<!-- champ ["liens",1,"texte"] -->
> Sources et méthodes

Correction :

```correction
```

**`liens.2.texte`**

<!-- champ ["liens",2,"texte"] -->
> Guide d’utilisation

Correction :

```correction
```

**`texte`**

<!-- champ ["texte"] -->
> Retour à la vue d’ensemble : {csbm} en {annee}. Chaque vue a son lien, que le menu « Partager » copie. La fiche d’un bloc donne sa source et son statut ; « Écarts et incohérences » recense ce qui ne se rapproche pas. Pour aller plus loin, « Explorer » cherche un bloc ou une question, et « Thématiques » propose des parcours : ONDAM, médecins, hôpital, pathologies, destinations, fonctionnalités.

Correction :

```correction
```

### 140. Les dépenses hospitalières, étape 1 : L’hôpital dans la CSBM

<!-- relecture {"f":"data/parcours.json","p":["parcours",3,"etapes",0],"m":"a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.3.etapes.0` (marque `a_valider`)

- [ ] validé

**`titre`**

<!-- champ ["titre"] -->
> L’hôpital dans la CSBM

Correction :

```correction
```

**`texte`**

<!-- champ ["texte"] -->
> Les établissements de santé reçoivent {hop_total}, soit {hop_total_part} de la CSBM : hôpitaux publics {hop_pub}, privé non lucratif aux tarifs publics (surtout ESPIC) {espic}, cliniques et autres privés aux tarifs privés {hop_priv}. Colorés par financeur, les flux montrent que la Sécurité sociale, l’État et les collectivités financent {pec_hop_pub} des hôpitaux publics et {pec_cliniques} des cliniques et autres privés aux tarifs privés.

Correction :

```correction
```

### 141. Les dépenses par pathologie, étape 1 : La vue Pathologies

<!-- relecture {"f":"data/parcours.json","p":["parcours",4,"etapes",0],"m":"a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.4.etapes.0` (marque `a_valider`)

- [ ] validé

**`titre`**

<!-- champ ["titre"] -->
> La vue Pathologies

Correction :

```correction
```

**`texte`**

<!-- champ ["texte"] -->
> La cartographie de l’Assurance Maladie répartit {patho_total} de dépenses remboursées en {annee_patho} entre groupes de pathologies, traitements et épisodes de soins. Elle ne couvre que les dépenses rattachables à une personne : elle ne se raccorde ni à la CSBM ni à l’ONDAM, et la ligne du périmètre, sous « En savoir plus », affiche l’écart sans le répartir.

Correction :

```correction
```

### 142. Où va l’argent, étape 3 : Les revenus libéraux

<!-- relecture {"f":"data/parcours.json","p":["parcours",5,"etapes",2],"m":"a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.5.etapes.2` (marque `a_valider`)

- [ ] validé

**`titre`**

<!-- champ ["titre"] -->
> Les revenus libéraux

Correction :

```correction
```

**`texte`**

<!-- champ ["texte"] -->
> Les revenus libéraux ({revenus}) sont les recettes des professionnels moins leurs charges professionnelles, avant cotisations sociales personnelles et impôt sur le revenu, comme les salaires sont comptés bruts : ce n’est pas une dépense de soins par professionnel. Le zoom les décompose par profession.

Correction :

```correction
```

### 143. Où va l’argent, étape 4 : Les prélèvements obligatoires

<!-- relecture {"f":"data/parcours.json","p":["parcours",5,"etapes",3],"m":"a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.5.etapes.3` (marque `a_valider`)

- [ ] validé

**`titre`**

<!-- champ ["titre"] -->
> Les prélèvements obligatoires

Correction :

```correction
```

**`texte`**

<!-- champ ["texte"] -->
> Les prélèvements obligatoires ({prelev}) se décomposent en cotisations patronales ({cot_employeurs}) et impôts et taxes ({impots}), dont environ {hop_impots} versés par les hôpitaux publics et les ESPIC, surtout au titre de la taxe sur les salaires. Les cotisations personnelles des libéraux restent dans leurs revenus, comme les cotisations salariales dans les salaires bruts.

Correction :

```correction
```

### 144. Les fonctionnalités, étape 2 : Zoomer et remonter

<!-- relecture {"f":"data/parcours.json","p":["parcours",6,"etapes",1],"m":"a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.6.etapes.1` (marque `a_valider`)

- [ ] validé

**`titre`**

<!-- champ ["titre"] -->
> Zoomer et remonter

Correction :

```correction
```

**`texte`**

<!-- champ ["texte"] -->
> Chaque zoom décompose le bloc : ici, les médecins spécialistes ({ms}), par spécialité. Le fil d’Ariane rappelle le chemin et le montant du bloc, et chacun de ses éléments y remonte ; un clic dans le vide du diagramme remonte d’un cran.

Correction :

```correction
```

### 145. Les fonctionnalités, étape 7 : Les fenêtres « i » des indicateurs

<!-- relecture {"f":"data/parcours.json","p":["parcours",6,"etapes",6],"m":"a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.6.etapes.6` (marque `a_valider`)

- [ ] validé

**`titre`**

<!-- champ ["titre"] -->
> Les fenêtres « i » des indicateurs

Correction :

```correction
```

**`texte`**

<!-- champ ["texte"] -->
> Chaque indicateur a sa fenêtre, rangée en rubriques : la CSBM pèse {csbm_pib} du PIB ; le reste à charge, après remboursements, atteint en moyenne {rac_apres_amc} par personne selon la DREES ({annee_deciles}), avec un effort plus lourd pour les ménages modestes ; les importations de produits de santé sont estimées à {imports}.

Correction :

```correction
```

### 146. Que reversent les offreurs en cotisations et en impôts ?, étape 1 : Les prélèvements obligatoires

<!-- relecture {"f":"data/parcours.json","p":["parcours",32,"etapes",0],"m":"a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.32.etapes.0` (marque `a_valider`)

- [ ] validé

**`titre`**

<!-- champ ["titre"] -->
> Les prélèvements obligatoires

Correction :

```correction
```

**`texte`**

<!-- champ ["texte"] -->
> Le zoom sur les prélèvements obligatoires ({prelev}) les décompose : cotisations patronales ({cot_employeurs}), impôts et taxes ({impots}). Les salaires restent bruts : les cotisations salariales et la CSG sont comptées avec eux ; de même, les revenus libéraux sont comptés avant cotisations sociales personnelles.

Correction :

```correction
```

### 147. Quelles pathologies coûtent le plus à l’assurance maladie, tous régimes ?, étape 1 : Les dépenses par pathologie

<!-- relecture {"f":"data/parcours.json","p":["parcours",36,"etapes",0],"m":"a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.36.etapes.0` (marque `a_valider`)

- [ ] validé

**`titre`**

<!-- champ ["titre"] -->
> Les dépenses par pathologie

Correction :

```correction
```

**`texte`**

<!-- champ ["texte"] -->
> La vue Pathologies répartit {patho_total} de dépenses remboursées en {annee_patho} entre groupes, grands postes et postes : les cancers comptent {patho_cancers}. Elle ne se raccorde ni à la CSBM ni à l’ONDAM, car son champ est différent : elle ne compte que les dépenses remboursées par l’assurance maladie, tous régimes, qui peuvent être rattachées à une personne, prestations en espèces comprises (indemnités journalières notamment), sans la part des complémentaires ni celle des ménages, et sa dernière année publiée est {annee_patho}. La ligne du périmètre, sous « En savoir plus », affiche l’écart.

Correction :

```correction
```

## Aide des gestes

### 148. Geste : Survol ou Tab

<!-- relecture {"f":"data/textes.json","p":["aide","gestes",0],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `aide.gestes.0` (marque `a_valider`)

- [ ] validé

**`geste`**

<!-- champ ["geste"] -->
> Survol ou Tab

Correction :

```correction
```

**`effet`**

<!-- champ ["effet"] -->
> les flux du bloc et leurs montants

Correction :

```correction
```

### 149. Geste : Titre d’une colonne marqué d’un chevron

<!-- relecture {"f":"data/textes.json","p":["aide","gestes",4],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `aide.gestes.4` (marque `a_valider`)

- [ ] validé

**`geste`**

<!-- champ ["geste"] -->
> Titre d’une colonne marqué d’un chevron

Correction :

```correction
```

**`effet`**

<!-- champ ["effet"] -->
> la détailler, sans zoomer

Correction :

```correction
```

## Documentation

### 150. Cartographie des données : page entière (note « texte provisoire »)

<!-- relecture {"f":"cartographie.html","m":"note-provisoire"} -->
Emplacement : `cartographie.html`, note `<p class="note provisoire">` (« Ce texte est provisoire : il attend la validation de l’auteur. ») : la valider retire la note de la page.

- [ ] validé

### 151. Guide d’utilisation : paragraphe n° 1 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"8d437d73"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 1 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>À savoir.</strong> La bande bleue du fil d’Ariane donne le chemin du bloc, son montant et son statut (officiel, calculé ou estimé) ; sa part du périmètre, les filtres et le prorata sont détaillés dans sa fiche. Un zoom montre toujours la décomposition du bloc qui en a une : une famille par type, un type par organisme ou composante, la Sécurité sociale, l’État et les collectivités par groupe de régimes (et État et collectivités), puis par branche, régime ou dispositif, les organismes complémentaires par famille (voir <a href="#niveaux-financeurs">niveaux de détail des financeurs</a>), une famille de destinations (salaires, revenus libéraux, charges externes, biens et importations, prélèvements obligatoires, amortissements et résultat) par destination, chacune avec son montant quand la place le permet. Deux en-têtes du diagramme ajoutent une colonne sur demande, jamais d’office, selon la même logique : « Modes de rémunération », entre les financeurs et les offreurs, pour un offreur qui a des modes (voir <a href="#remunerations">modes de rémunération</a>) ; « Intermédiaires », entre les offreurs et les destinations, pour un bloc dont les flux passent par eux, c’est-à-dire les grossistes-répartiteurs des pharmacies et les achats de biens médicaux des établissements de santé (pharmacies, établissements, mais aussi financeurs). Ils n’apparaissent que dans les vues où leur colonne est disponible, c’est-à-dire dès qu’un tel bloc est sélectionné, qu’il soit zoomé ou non ; sur un bloc sélectionné hors zoom, ils zooment sur lui avec la colonne ; un second clic retire la colonne. Ailleurs, l’en-tête et la colonne sont masqués (version 0.71.0) : leur place revient aux libellés des autres colonnes, et le titre d’une colonne détaillée retrouve la mention « détaillé » à côté de son chevron. Les cinq colonnes (financeurs, modes de rémunération, offreurs de soins, intermédiaires, destinations) gardent leur place, à égale distance, qu’elles soient affichées ou non : d’une vue à l’autre, le diagramme ne se décale pas. Chaque intermédiaire est placé à la hauteur où il recouvre le moins les flux qui vont directement des offreurs aux destinations. Sans la colonne des intermédiaires, chaque flux qui passe par l’un d’eux est reporté sur les blocs qu’il relie, au prorata, sans changer les totaux. Un bloc sans décomposition (financeur simple, destination, composante de niveau 2) ne garde que ses flux : un second clic ne zoome pas quand le zoom n’apporterait rien. En remontant, le niveau quitté reste sélectionné parmi ses voisins. Après un changement de niveau de zoom, le bloc sur lequel la souris se retrouve n’est pas mis en avant tant qu’elle y reste : le survol reprend dès qu’elle en sort. Le passage d’un niveau de zoom à l’autre est animé (environ 0,3 seconde : agrandissement depuis le bloc en zoomant, réduction en remontant) ; l’ajout ou le retrait d’une colonne, sans changement de niveau, se fait en fondu enchaîné ; si le système demande de réduire les animations, tout est immédiat. Les montants posés sur les flux (bloc mis en avant, vue filtrée, survol) ne s’affichent que s’ils ne recouvrent ni libellé, ni nœud, ni autre montant ; de même, un petit bloc serré entre ses voisins perd son montant, voire son libellé, plutôt que de les superposer ; tout reste lisible au survol, dans la fiche et le <a href="#tableau">tableau des flux</a>. Les montants inférieurs au milliard d’euros s’écrivent en millions d’euros (M€), plutôt qu’en fractions de milliard. Un bloc qui n’existe qu’en vue détaillée détaille d’office sa colonne. Sélection et zoom font partie de l’adresse de la vue ; précédent et suivant du navigateur parcourent les niveaux (voir <a href="#liens">liens partageables</a>).

Correction :

```correction
```

### 152. Guide d’utilisation : paragraphe n° 2 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"64c7dfd8"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 2 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>Version 0.80.0 : ce que fera le clic.</strong> Au survol d’un bloc, ou quand il a le focus, une petite étiquette dit ce que fera le clic : « Voir la fiche » sur un bloc non sélectionné, « Zoomer » sur le bloc sélectionné qui a une décomposition, « Revenir » sur le bloc déjà zoomé. Dans un zoom, une pastille « Zoom » précède le fil d’Ariane. Le fil d’Ariane prend la place de la consigne de lecture, dans une bande de hauteur fixe : sélectionner un bloc ne déplace pas le dessin, et le second clic, au même endroit, zoome. Au téléphone, la page défile pour que le bloc touché reste visible au-dessus de la fiche repliée. Les lecteurs d’écran entendent une annonce courte à chaque changement : bloc sélectionné et son montant, zoom, filtre, année, périmètre, comparaison (par exemple « Comparaison 2021 → 2025 : », suivi de la croissance du total et de la référence choisie).

Correction :

```correction
```

### 153. Guide d’utilisation : paragraphe n° 3 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"ae75b1e9"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 3 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>À savoir.</strong> La fiche affiche « Non contrôlé » tant que le chiffre n’a pas été confronté à sa source. Sous les sources, « Vérifié avec » nomme les autres sources qui ont servi à contrôler ou à rapprocher ses chiffres, avec la nature du contrôle (voir <a href="sources-et-methodes.html#verifications">Sources et méthodes</a>) ; « Écarts signalés » renvoie aux points de la page <a href="ecarts.html">Écarts et incohérences</a> qui le concernent. Un texte de fiche marqué provisoire attend la validation de l’auteur. Le panneau n’est pas une fenêtre modale : ni voile ni piège de focus. Dès 1 024 pixels de large, il occupe une colonne réservée à droite du diagramme, présente même sans fiche ouverte : le dessin ne se redessine pas à l’ouverture d’une fiche ; en deçà, il forme une barre repliée au bas de l’écran. Dans une fiche étroite, chaque ligne d’un tableau s’empile, ses colonnes nommées, sans défilement horizontal. Un filtre sélectionne aussi le bloc filtré (financeur, offreur ou poste, destination) ; faute d’autre bloc choisi, sa fiche s’affiche, celle du dernier filtre choisi, et sa croix retire le filtre. Depuis la version 0.71.0, la fiche se range en quatre onglets : « Essentiel » (texte, financement en parts, secteurs conventionnels des médecins, questions), « Évolution » (courbe et repère d’inflation, croissance annuelle moyenne, prix et volume, revalorisations), « Détail » (modes de rémunération, mise en perspective, par professionnel, organismes, flux) et « Sources » (méthode, statut détaillé, sources, écarts). Un onglet n’apparaît que s’il a un contenu ; l’onglet choisi reste ouvert d’une fiche à l’autre ; l’en-tête de la fiche (catégorie, statut, nom, montant) et la rangée d’onglets restent en haut du panneau, seul le contenu de l’onglet défile (au téléphone, un en-tête compact : nom, montant, part, onglets) ; les flèches gauche et droite, Début et Fin passent d’un onglet à l’autre au clavier. L’icône d’impression, à côté de la croix, imprime la fiche avec tous ses onglets. Un second clic sur le bloc zoome (voir <a href="#entite">sélection et zoom</a>). En bas de l’onglet « Sources », le lien « Signaler un problème » prépare un courriel à l’auteur, prérempli avec le nom et l’identifiant du bloc, l’année, le périmètre, le montant affiché, son statut et le lien de la vue, puis, pour un problème d’affichage, le navigateur, la taille de la fenêtre et le style ; les fenêtres « i » des indicateurs ont le même lien. Rien n’est envoyé par le site : c’est votre messagerie qui envoie, et vous voyez tout le texte avant l’envoi (voir <a href="retours.html#signaler-un-probleme">Contacter l’auteur</a>).

Correction :

```correction
```

### 154. Guide d’utilisation : paragraphe n° 4 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"9333c7b7"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 4 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>Version 0.80.0 : colonne réservée et onglet « Essentiel ».</strong> Sans fiche ouverte, la colonne réservée rappelle le périmètre, l’année et le montant, puis le mode d’emploi : les gestes essentiels, tirés de la même liste que l’aide du diagramme (« ? »), et le lien « Tous les raccourcis », qui ouvre cette aide. Dans l’onglet « Essentiel », le texte de la fiche est replié sur deux lignes (« Lire la suite » le déplie) ; le financement du bloc est une barre unique, à 100 %, dont chaque segment a la couleur d’un financeur, sa part inscrite quand la place le permet, et une légende dessous (part et montant de chaque financeur). Pour un financeur, la section « Ce que finance ce bloc » donne, sous la même forme, sa répartition entre les offreurs du niveau affiché dans le diagramme (familles, ou blocs selon le niveau de détail de la colonne), avec un lien pour zoomer sur ses flux. Les sections de tous les onglets sont séparées par un même espace.

Correction :

```correction
```

### 155. Guide d’utilisation : paragraphe n° 5 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"1b6309f4"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 5 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>Bandeau et barre d’outils en plein écran.</strong> Le bouton ☰ affiche aussi, en plein écran, le bandeau des périmètres et la barre d’outils ; la ligne bleue du périmètre reste alors entre les deux, comme hors plein écran. Sans eux, elle suit le titre de la vue.

Correction :

```correction
```

### 156. Guide d’utilisation : paragraphe n° 6 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"886939ad"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 6 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>Une seule liste de gestes.</strong> L’aide du diagramme (« ? »), le mode d’emploi de la colonne réservée et la description du diagramme lue par les lecteurs d’écran viennent d’une même liste de gestes et de raccourcis : la colonne n’en montre que l’essentiel.

Correction :

```correction
```

### 157. Guide d’utilisation : paragraphe n° 7 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"d0559d65"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 7 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>À savoir.</strong> Seule la CSBM détaille l’aval (intermédiaires et destinations). En vue ONDAM ou DCSi, les réglages qui n’ont pas d’effet sont grisés. Une ligne bleue, entre le bandeau et la barre d’outils, nomme le périmètre choisi et le résume en une phrase ; son « i », avant le nom du périmètre, et le lien « Tout savoir sur ce périmètre », à droite, ouvrent la fenêtre du périmètre sur sa rubrique « Définition » (montant de l’année, ce que la vue montre, définition, champ, rapprochement pour les pathologies). La case du périmètre choisi prend le même bleu et s’y raccorde, comme un onglet à son panneau.

Correction :

```correction
```

### 158. Guide d’utilisation : paragraphe n° 8 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"a3d62700"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 8 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>Les bandes bleues.</strong> Le bleu clair signale l’état de la vue : la ligne du périmètre choisi, sous le bandeau ; sous la barre d’outils, quand il y en a, le fil d’Ariane d’un zoom, les filtres actifs et la comparaison d’années. La consigne de lecture reste sur fond blanc. En style Daltonisme et Contraste élevé, un contour et un trait bleus, à gauche, les distinguent du fond. Le bandeau des périmètres et la barre d’outils, qui choisissent les données, sont sur un fond légèrement teinté ; leurs boutons ont un contour d’un contraste d’au moins 3:1.

Correction :

```correction
```

### 159. Guide d’utilisation : paragraphe n° 9 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"788899e5"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 9 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>Le bandeau du haut.</strong> Sous la CSBM, l’ONDAM et la DCSi, deux lignes donnent la part du produit intérieur brut et le montant par habitant de l’année choisie (calculés avec le PIB et la population de l’Insee). En deçà de 1 280 pixels de large, ou sur une fenêtre basse, chaque case ne garde que son libellé, son montant et une ligne de détail : la part du PIB et le montant par habitant restent dans la fenêtre « i ». Depuis la version 0.79.0, le bandeau range ses cases en quatre familles, en panneaux séparés : « Par agrégats de dépenses » (CSBM, ONDAM, DCSi), « Par finalités » (Pathologies), « Par métier » (Professionnels) et « Autres indicateurs clés » (reste à charge, importations, établissements), huit cases de même largeur. Le nom d’un périmètre s’écrit en petites capitales, à l’accent quand il est choisi ; toute la case est le bouton, et le périmètre choisi se reconnaît à sa case bleue, ouverte sur la ligne du périmètre. Les cases du reste à charge, des importations et des établissements ouvrent leur fenêtre, signalée par un petit « i », sans changer le diagramme. La fenêtre du périmètre choisi s’ouvre par le « i » de la ligne du périmètre, ou par le lien « Tout savoir sur ce périmètre ». Les fenêtres n’en font qu’une : à gauche, la liste des indicateurs, groupés comme le bandeau (« Pourquoi 3 agrégats ? », CSBM, ONDAM, DCSi | Pathologies | Professionnels | Reste à charge, Importations, Établissements) ; en haut, les rubriques de l’indicateur : « Définition » (montant, ce que la vue montre, définition, usages, champ), puis ses données (« Évolution et contexte » pour les agrégats ; « Rémunération » et « Démographie » pour les professionnels ; « Établissements et capacités » pour les établissements ; « Données » pour les autres), enfin « Méthode et sources ». Sous 900 pixels de large, les indicateurs passent en onglets au-dessus des rubriques. Au clavier, les flèches passent d’un indicateur à l’autre, ou d’une rubrique à l’autre ; l’adresse retient la rubrique (« rubrique=demographie »). L’onglet « Sources » d’une fiche renvoie à la rubrique « Méthode et sources » du périmètre. Le lien « Pourquoi 3 agrégats ? », dans l’intitulé du premier groupe, ouvre l’onglet du même nom : le schéma qui montre, à la même échelle, comment les trois agrégats s’emboîtent et se recoupent, et ce qui les distingue. Graphiques de contexte : qui finance la CSBM ; la place de la santé dans les dépenses publiques (Insee) ; la dépense courante de santé de la France parmi d’autres pays (DREES, d’après l’OCDE, Eurostat et l’OMS) ; les primes et le reste à charge selon le niveau de vie (DREES, une seule année publiée) ; le solde des échanges de produits de santé (douanes) ; le rapprochement de la cartographie des pathologies. Chaque graphique a son tableau de données (« Voir les données »). La fenêtre suit l’année choisie, sauf quand la source n’en publie qu’une ; elle se ferme par la croix ou Échap, et le focus revient au « i ».

Correction :

```correction
```

### 160. Guide d’utilisation : paragraphe n° 10 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"ae8ec936"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 10 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>Masquer les commandes.</strong> Le bouton ☰, à côté de « Plein écran » dans le groupe de boutons du diagramme, masque le bandeau des cases et la barre d’outils (filtres, années, comparaison) : le diagramme gagne leur hauteur. La ligne du périmètre et la ligne de consigne restent affichées, celle-ci avec « Couleur des flux », « Style », « Légende » et « Sources », comme les boutons « Télécharger », « Partager » et « Plein écran » du groupe flottant. Le fil d’Ariane, ou à défaut la ligne de consigne, rappelle alors le périmètre et l’année (par exemple « CSBM 2025 comparée à 2021 »). Le même bouton les affiche à nouveau ; l’adresse retient ce choix (« commandes=masquees »). En plein écran, les commandes sont masquées au départ : le même bouton les affiche au-dessus du dessin, puis les masque, sans quitter le plein écran ; Échap quitte le plein écran.

Correction :

```correction
```

### 161. Guide d’utilisation : paragraphe n° 11 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"cc1e64be"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 11 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>Pathologies.</strong> La case « Pathologies » ouvre la vue des dépenses remboursées par pathologie (cartographie de l’Assurance Maladie) : groupes de pathologies, puis soins de ville, hospitalisations et prestations en espèces, puis dix-huit postes. La ligne du périmètre reste affichée ; la rubrique « Définition » de sa fenêtre dit ce que la vue couvre, l’année montrée et le rapprochement avec l’ONDAM et la CSBM. Zoomer sur un groupe montre ses sous-groupes (par exemple les cancers, puis le cancer du sein actif ou sous surveillance) ; sur un grand poste ou un poste, les groupes qui y contribuent. La fiche d’un groupe donne ses patients et la dépense affectée par patient (dépense affectée au groupe, et non dépense totale de ses patients) ; celle d’un poste, son mode d’affectation et, pour la psychiatrie et les soins de suite et de réadaptation, la mise en garde sur leurs montants estimés. Par défaut, chaque flux y prend la couleur de son grand poste (soins de ville, hospitalisations, prestations en espèces) ; le réglage « Couleurs » propose aussi l’amont et l’aval. Les filtres, le détail et les colonnes optionnelles n’ont pas d’objet dans cette vue ; la comparaison d’années, le tableau des flux et les exports la suivent. L’année y est une année publiée par la cartographie : en passant à cette vue, l’année devient la dernière publiée si celle choisie ne l’est pas encore, et les années non publiées sont grisées ; en revenant à la CSBM, à l’ONDAM ou à la DCSi, l’année choisie avant revient. En comparaison, ses flux, publiés par la cartographie, sont colorés selon leur croissance.

Correction :

```correction
```

### 162. Guide d’utilisation : paragraphe n° 12 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"a9ccb046"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 12 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>Professionnels.</strong> La case « Professionnels », dans le groupe « Par métier », ouvre la vue de la rémunération par métier : les salaires bruts versés et les revenus libéraux tirés des honoraires dans la CSBM, avant cotisations sociales personnelles, regroupés par métier, quels que soient le statut, le lieu et le mode d’exercice. Elle se lit de gauche à droite : qui paie, puis où et comment les professionnels exercent (colonne « Lieu et mode d’exercice » : hôpitaux, cliniques, cabinets libéraux, officines…), puis quel métier (colonne « Métiers (tous modes d’exercice) »). La fenêtre « i » « Professionnels » relie une carte des départements ou des régions, une courbe et un tableau : choisir une profession, un mode d’exercice (ensemble, libéral ou mixte, salarié), un indicateur (effectif, densité pour cent mille habitants ou tendance de la densité) et une période ; cliquer un territoire affiche sa courbe et son tableau, « France entière » revient à l’ensemble. Les ruptures de série sont signalées sous la carte.

Correction :

```correction
```

### 163. Guide d’utilisation : paragraphe n° 13 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"e7813422"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 13 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>Établissements.</strong> La case « Établissements », dans « Autres indicateurs clés », donne le nombre d’établissements de santé et leurs lits et places de l’année (statistique annuelle des établissements de santé de la DREES, France entière ; à défaut, la dernière année publiée). Elle ouvre sa fenêtre sans changer le diagramme : « Définition », « Établissements et capacités », « Activité », « Méthode et sources ». Dans « Établissements et capacités », choisir une catégorie (celles des blocs du diagramme, par secteur de financement : publics, privé non lucratif aux tarifs publics, cliniques et autres privés aux tarifs privés), au besoin un statut juridique (public, privé non lucratif, privé lucratif), l’indicateur (nombre d’établissements, lits et places, ou lits et places pour mille habitants), l’activité pour les lits et places (médecine, chirurgie et obstétrique, soins médicaux et de réadaptation, psychiatrie, soins de longue durée) et une période ; la carte montre des cercles proportionnels (partagés entre les trois blocs quand toutes les catégories sont affichées) ou un dégradé ; cliquer un territoire affiche sa courbe et son tableau par catégorie. Les dépenses des établissements se lisent dans le diagramme, en zoomant sur la famille « Établissements de santé » ; sa fiche et celles des trois blocs hospitaliers renvoient à cette fenêtre (« Établissements, lits et activité »). La vue « Établissements » des versions 0.78.0 et 0.79.0, doublon de ce zoom, est supprimée : ses anciens liens ouvrent la vue CSBM avec cette fenêtre.

Correction :

```correction
```

### 164. Guide d’utilisation : paragraphe n° 14 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"006e1479"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 14 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>À savoir.</strong> Le détail se fait d’un niveau par rapport à la vue affichée : vue d’ensemble, vue filtrée (le niveau du bloc filtré) ou zoom (les composantes du bloc zoomé cèdent la place aux leurs). Un titre grisé signale qu’il n’existe pas de niveau plus fin dans la vue : pour aller plus loin, zoomer ou filtrer. Le détail des financeurs sépare le régime général et les régimes intégrés, les régimes agricoles, les régimes spéciaux, l’État et les collectivités, et les organismes complémentaires par famille (mutuelles, institutions de prévoyance, entreprises d’assurance) ; les ménages restent un seul bloc. Le détail des offreurs distingue les types d’offreurs, par exemple les catégories d’établissements hospitaliers (CHU et CHR, centres hospitaliers, cliniques privées) ; une famille d’un seul type détaillé en catégories montre ces catégories : ESPIC hors CLCC et CLCC, ambulances et VSL, taxis conventionnés. Le détail des destinations sépare chaque famille en ses destinations, par exemple les prélèvements obligatoires en cotisations patronales et impôts et taxes (les cotisations personnelles des libéraux restent dans leurs revenus, comptés avant cotisations, comme les salaires sont comptés bruts). Les niveaux plus fins (organismes, régimes, spécialités) s’ouvrent en zoomant ou en filtrant (voir <a href="#niveaux">niveaux de détail des offreurs</a> et <a href="#niveaux-financeurs">des financeurs</a>). Les totaux restent identiques à tous les niveaux. Le détail porte sur la CSBM, et sur les offreurs en DCSi. Dans l’image exportée, les titres redeviennent de simples titres.

Correction :

```correction
```

### 165. Guide d’utilisation : paragraphe n° 15 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"e223c8a4"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 15 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>Trois crans pour les offreurs.</strong> Depuis la version 0.80.0, chaque vue (CSBM, DCSi, ONDAM, Professionnels) s’ouvre au niveau le plus élevé de chaque colonne, et changer de vue y revient. La colonne des offreurs part de trois familles : établissements de santé, soins de ville, biens médicaux ; en DCSi et en ONDAM, les postes hors CSBM (soins de longue durée, prévention, gouvernance ; indemnités journalières, médico-social, fonds d’intervention régional, autres prises en charge) restent des blocs propres. Le titre « Offreurs de soins » (« Postes de dépenses » en DCSi et en ONDAM) a trois crans : un clic affiche les dix blocs, un deuxième leur détail (types d’offreurs), un troisième revient aux familles ; le chevron reste « › » tant qu’un niveau plus fin existe et devient « ⌄ » au dernier cran. En ONDAM, les postes ne se décomposent pas : deux crans seulement, et les accolades des sous-objectifs se recalculent à chaque cran. L’adresse le retient : « detail=off » pour les dix blocs, « detail=off2 » pour leur détail. Un lien partagé avant la version 0.80.0 avec « detail=off » ouvre désormais les dix blocs, un niveau plus haut qu’alors. Les autres titres suivent la même règle : « Groupes de pathologies » affiche les sous-groupes en vue Pathologies, « Métiers (tous modes d’exercice) » sépare chaque métier par mode d’exercice en vue Professionnels ; un titre sans niveau plus fin (« Financeurs » en ONDAM, « Sous-objectifs ONDAM », « Grands postes », « Postes ») reste un simple titre, sans chevron.

Correction :

```correction
```

### 166. Guide d’utilisation : paragraphe n° 16 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"6deecc7f"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 16 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>À quoi ça sert.</strong> Descendre, pour les offreurs de soins, du plus large au plus fin sans surcharger le diagramme : trois familles (« Établissements de santé », « Soins de ville », « Biens médicaux », sommes exactes de leurs blocs, chacune de sa couleur), puis dix blocs (par exemple « Hôpitaux publics » ou « ESPIC, privé non lucratif »), puis les types d’organismes et les professions (« CHU et CHR », « Centres hospitaliers »), puis, pour certains, leurs composantes (centres hospitaliers par tranche de produits, CLCC et autres ESPIC, imagerie et autres soins de spécialistes, orthophonistes, taxis…).

Correction :

```correction
```

### 167. Guide d’utilisation : paragraphe n° 17 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"a6e3a1f1"} -->
Emplacement : `guide.html`, élément `<dd data-a-valider>` n° 17 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> Dans la barre d’outils, section « Filtrer », ouvrir le menu « Financeurs », « Offreurs de soins » (« Postes » hors CSBM, « Lieu et mode d’exercice » en vue Professionnels) ou « Destinations » : il présente l’arborescence complète de la colonne, avec les montants ; choisir un bloc, ou « Tous ». La croix à côté d’un menu retire son filtre. Les filtres actifs sont résumés dans la barre d’outils, juste après les menus : « Vue filtrée », son montant, puis « soit » et sa part du périmètre, dénominateur en toutes lettres (« de la CSBM », « de la DCSi »…) ; sous 1 280 pixels, en forme courte (montant · part), puis le montant seul si la place manque. Quand la barre d’outils est masquée, ils sont rappelés à droite de la bande bleue, en puces qui ont chacune leur croix. Pour revenir à la vue par défaut, ouvrir l’adresse du site sans paramètre.

Correction :

```correction
```

### 168. Guide d’utilisation : paragraphe n° 18 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"2b3c1fcc"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 18 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>Version 0.80.0.</strong> L’étiquette « À essayer » se place là où elle ne recouvre aucune autre commande : de l’autre côté de la commande désignée, décalée sur le côté, ou un peu plus loin, toujours reliée à elle par sa pointe ; elle se replace si la page change autour d’elle. Au téléphone, la carte de lecture occupe au plus le tiers de l’écran.

Correction :

```correction
```

### 169. Plan du site : page entière (note « texte provisoire »)

<!-- relecture {"f":"plan-du-site.html","m":"note-provisoire"} -->
Emplacement : `plan-du-site.html`, note `<p class="note provisoire">` (« Ce texte est provisoire : il attend la validation de l’auteur. ») : la valider retire la note de la page.

- [ ] validé

## Autres textes

### 170. data/textes.json › fiches.familles.revenus

<!-- relecture {"f":"data/textes.json","p":["fiches","familles","revenus"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `fiches.familles.revenus` (marque `a_valider`)

- [ ] validé

**`texte`**

<!-- champ ["texte"] -->
> Revenus des professionnels libéraux : recettes moins charges professionnelles, avant cotisations sociales personnelles et impôt sur le revenu, comme le revenu mixte de la comptabilité nationale et comme les salaires, comptés bruts ; pour les sociétés (laboratoires, transporteurs, opticiens, distributeurs), résultat courant avant impôts. Calculés à partir des comptes Ésane de l’Insee. Les revenus moyens publiés (DREES, caisses de retraite) sont, eux, nets des cotisations sociales : ils ne se comparent pas directement à ces montants.

Correction :

```correction
```

### 171. data/textes.json › fiches.familles.prelevements

<!-- relecture {"f":"data/textes.json","p":["fiches","familles","prelevements"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `fiches.familles.prelevements` (marque `a_valider`)

- [ ] validé

**`texte`**

<!-- champ ["texte"] -->
> Cotisations patronales sur les salaires versés, impôts et taxes nets de subventions (taxe sur les salaires, cotisation foncière des entreprises…) ; pour les cliniques, les impôts sur les bénéfices sont rangés avec les impôts et taxes. Les salaires sont comptés bruts : les cotisations salariales et la CSG des salariés sont comprises dans les salaires, et non ici ; de même, les cotisations sociales personnelles des libéraux sont comprises dans leurs revenus. Pour les hôpitaux publics et les ESPIC, les comptes de la santé ne publient les impôts et taxes (taxe sur les salaires surtout) qu’avec les autres charges : leur part est estimée d’après les comptes des hôpitaux publics. Flux qui retourne en partie au financement du système.

Correction :

```correction
```

