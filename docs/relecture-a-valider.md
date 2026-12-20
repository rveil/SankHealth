# Relecture des textes à valider

Document de relecture de la version 0.80.0, produit par `node outils/relecture.mjs --ecrire` à partir des marques du site (données `a_valider`, `libelle_a_valider`, `sous_titre_a_valider` ; pages `data-a-valider` et notes « texte provisoire »). 5 passages.

Mode d’emploi :

1. Pour valider un passage tel quel, cocher sa case : `- [x] validé`.
2. Pour le corriger, écrire le texte corrigé, en entier, dans le bloc « correction » du texte concerné, et cocher la case si le passage est validé après correction. Un bloc laissé vide ne change rien.
3. Appliquer : `node outils/appliquer-relecture.mjs`. Les corrections sont écrites à l’endroit exact (si le texte du site n’a pas changé depuis le document), puis les marques des passages validés sont retirées. Un passage non coché garde sa marque.
4. Régénérer le document (`node outils/relecture.mjs --ecrire`) conserve les cases et les corrections déjà remplies.

Les commentaires `<!-- relecture … -->` et `<!-- champ … -->` repèrent chaque passage : ne pas les modifier.

## Bandeau et fenêtres « i »

### 1. Périmètre Professionnels : sous-titre

<!-- relecture {"f":"data/nomenclature.json","p":["perimetres",4],"m":"sous_titre_a_valider"} -->
Emplacement : `data/nomenclature.json` › `perimetres.4` (marque `sous_titre_a_valider`)

- [ ] validé

**`sous_titre`**

<!-- champ ["sous_titre"] -->
> Salaires et honoraires libéraux nets de charges, tous lieux et modes d’exercice.

Correction :

```correction
```

### 2. Périmètre Professionnels : textes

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
> Salaires et honoraires libéraux nets de charges, tous lieux et modes d’exercice.

Correction :

```correction
```

**`indicateur`**

<!-- champ ["indicateur"] -->
> Rémunération par métier

Correction :

```correction
```

### 3. Fenêtre « i » professions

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
> Rémunération des professionnels de la consommation de soins et de biens médicaux (CSBM) : salaires bruts versés aux salariés des offreurs, et revenus que les libéraux tirent de leurs honoraires après charges professionnelles, avant cotisations personnelles, regroupés par métier, quels que soient le statut, le lieu et le mode d’exercice. Ce sont les destinations « Salaires » et « Revenus libéraux » du diagramme.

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

**`carte.encart`**

<!-- champ ["carte","encart"] -->
> Paris et la petite couronne (Hauts-de-Seine, Seine-Saint-Denis, Val-de-Marne) sont repris en encart agrandi, en haut à gauche ; les départements et régions d’outre-mer, en encarts à gauche (la Guyane au quart de son échelle).

Correction :

```correction
```

**`carte.lecture`**

<!-- champ ["carte","lecture"] -->
> Effectif et densité : professionnels en activité, au premier janvier (RPPS) ou en fin d’année (infirmiers), selon le lieu de leur activité la plus récente. L’effectif se lit en cercles de surface proportionnelle au nombre de professionnels ; la densité, pour cent mille habitants, en dégradé continu du plus clair au plus foncé : bleu pour l’exercice salarié, vert pour l’exercice libéral ou mixte, bleu-vert pour l’ensemble.

Correction :

```correction
```

**`carte.tendance`**

<!-- champ ["carte","tendance"] -->
> Tendance : évolution annuelle moyenne de la densité sur la période choisie, en dégradé continu centré sur zéro (ou sur l’évolution de la France entière), du bleu (baisse) à l’orange-brun (hausse), comme la comparaison du diagramme. Par rapport à la France entière, l’écart est compté en points d’évolution annuelle.

Correction :

```correction
```

**`carte.bornes`**

<!-- champ ["carte","bornes"] -->
> Pour que quelques valeurs extrêmes n’écrasent pas les autres, le dégradé est borné entre le cinquième et le quatre-vingt-quinzième centile des territoires affichés (pour la tendance, symétriquement autour du centre) ; au-delà, la couleur sature. La valeur exacte de chaque territoire s’affiche au survol et dans le tableau.

Correction :

```correction
```

**`carte.choisir`**

<!-- champ ["carte","choisir"] -->
> Cliquez un territoire de la carte pour afficher sa courbe et son tableau.

Correction :

```correction
```

**`carte.choisir_tendance`**

<!-- champ ["carte","choisir_tendance"] -->
> Cliquez un territoire de la carte : sa courbe d’évolution s’affiche, superposée à celle de la France entière.

Correction :

```correction
```

**`carte.mise_en_garde`**

<!-- champ ["carte","mise_en_garde"] -->
> La densité dit où exercent les professionnels, non l’accès aux soins : elle ne tient compte ni du temps de travail, ni de l’âge de la population, ni des déplacements entre départements. Les infirmiers sont comptés à part, libéraux et salariés, sur une période plus courte.

Correction :

```correction
```

## Fiches des blocs

### 4. Fiches, onglet « Effectifs » : champs_repertoires

<!-- relecture {"f":"data/effectifs.json","p":["champs_repertoires"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `champs_repertoires` (marque `a_valider`)

- [ ] validé

**`adeli`**

<!-- champ ["adeli"] -->
> L’ADELI ne retient que les professionnels de moins de 62 ans, pour limiter l’effet des cessations d’activité non déclarées.

Correction :

```correction
```

**`rpps_paramedicaux`**

<!-- champ ["rpps_paramedicaux"] -->
> Pour les professions paramédicales passées de l’ADELI au RPPS, le RPPS compte les professionnels en exercice, et non plus en activité : l’effectif est plus élevé.

Correction :

```correction
```

**`rpps_ordres`**

<!-- champ ["rpps_ordres"] -->
> Remplaçants compris ; hors bénévoles, étudiants, internes et docteurs juniors, et praticiens du seul service de santé des armées.

Correction :

```correction
```

**`rupture`**

<!-- champ ["rupture"] -->
> Rupture de série : à cette date, le RPPS remplace le répertoire ADELI pour cette profession et compte les professionnels en exercice, et non plus en activité ; l’écart avec l’année précédente n’est pas une évolution.

Correction :

```correction
```

## Vue Professionnels

### 5. Vue Professionnels : textes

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
> Salariés des centres de santé (dentaires, médicaux, infirmiers) : les sources publiques ne répartissent pas leurs salaires par profession ; ils forment le reste, non attribué à une profession.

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
> Revenus libéraux au titre de la CSBM : recettes moins charges, avant cotisations personnelles, comptées en prélèvements obligatoires.

Correction :

```correction
```

**`evolution`**

<!-- champ ["evolution"] -->
> Les parts par profession sont celles de {annee}, appliquées à chaque année : la série suit les ressources des offreurs, non les effectifs ou les salaires de la profession.

Correction :

```correction
```

