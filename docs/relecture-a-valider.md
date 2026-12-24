# Relecture des textes à valider

Document de relecture de la version 0.82.1, produit par `node outils/relecture.mjs --ecrire` à partir des marques du site (données `a_valider`, `libelle_a_valider`, `sous_titre_a_valider`, `<champ>_a_valider` ; pages `data-a-valider` et notes « texte provisoire »). 6 passages.

Mode d’emploi :

1. Pour valider un passage tel quel, cocher sa case : `- [x] validé`.
2. Pour le corriger, écrire le texte corrigé, en entier, dans le bloc « correction » du texte concerné, et cocher la case si le passage est validé après correction. Un bloc laissé vide ne change rien.
3. Appliquer : `node outils/appliquer-relecture.mjs`. Les corrections sont écrites à l’endroit exact (si le texte du site n’a pas changé depuis le document), puis les marques des passages validés sont retirées. Un passage non coché garde sa marque.
4. Régénérer le document (`node outils/relecture.mjs --ecrire`) conserve les cases et les corrections déjà remplies.

Les commentaires `<!-- relecture … -->` et `<!-- champ … -->` repèrent chaque passage : ne pas les modifier.

## Bandeau et fenêtres « i »

### 1. Fenêtre « i » professions, carte

<!-- relecture {"f":"data/textes.json","p":["bandeau","tuiles","professions","carte"],"m":"lecture_a_valider"} -->
Emplacement : `data/textes.json` › `bandeau.tuiles.professions.carte` (marque `lecture_a_valider`)

- [ ] validé

**`lecture`**

<!-- champ ["lecture"] -->
> Effectif et densité : professionnels en activité, au premier janvier (RPPS) ou en fin d’année (infirmiers), selon le lieu de leur activité la plus récente. L’effectif se lit en cercles de surface proportionnelle au nombre de professionnels, partagés en mode « Ensemble » entre exercice libéral ou mixte et exercice salarié ; la densité, pour cent mille habitants, en dégradé continu du plus clair au plus foncé : bleu pour l’exercice salarié, vert pour l’exercice libéral ou mixte, bleu-vert pour l’ensemble. En mode « Ensemble », la courbe montre aussi chaque mode d’exercice.

Correction :

```correction
```

### 2. Fenêtre « i » professions, carte

<!-- relecture {"f":"data/textes.json","p":["bandeau","tuiles","professions","carte"],"m":"bornes_a_valider"} -->
Emplacement : `data/textes.json` › `bandeau.tuiles.professions.carte` (marque `bornes_a_valider`)

- [ ] validé

**`bornes`**

<!-- champ ["bornes"] -->
> Pour que quelques valeurs extrêmes n’écrasent pas les autres, le dégradé est borné entre le cinquième et le quatre-vingt-quinzième centile des départements (pour la tendance, symétriquement autour du centre) ; au-delà, la couleur sature. La même échelle sert aux régions : une couleur a le même sens aux deux découpages. En densité, la courbe garde le même axe quel que soit le territoire choisi ; en effectifs, elle montre les nombres du territoire choisi, sur un axe à sa mesure qui part de zéro. La valeur exacte de chaque territoire s’affiche au survol et dans le tableau.

Correction :

```correction
```

### 3. Fenêtre « i » etablissements, schema_statuts

<!-- relecture {"f":"data/textes.json","p":["bandeau","tuiles","etablissements","schema_statuts"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `bandeau.tuiles.etablissements.schema_statuts` (marque `a_valider`)

- [ ] validé

**`titre`**

<!-- champ ["titre"] -->
> Statut juridique et tarifs : deux découpages qui se croisent

Correction :

```correction
```

**`invite`**

<!-- champ ["invite"] -->
> Survolez ou touchez une zone ou un titre pour lire sa définition. Les lignes donnent le statut juridique ; les colonnes, l’échelle tarifaire ; les couleurs, le bloc du diagramme.

Correction :

```correction
```

**`vide_lucratif`**

<!-- champ ["vide_lucratif"] -->
> {dotation} établissements, comptés à droite

Correction :

```correction
```

**`note`**

<!-- champ ["note"] -->
> Nombre d’établissements fin {annee}, d’après la statistique annuelle des établissements de santé (DREES) : chaque site géographique compte pour un.

Correction :

```correction
```

**`legende.0.libelle`**

<!-- champ ["legende",0,"libelle"] -->
> Hôpitaux publics

Correction :

```correction
```

**`legende.1.libelle`**

<!-- champ ["legende",1,"libelle"] -->
> Privé non lucratif aux tarifs publics

Correction :

```correction
```

**`legende.2.libelle`**

<!-- champ ["legende",2,"libelle"] -->
> Cliniques et autres privés aux tarifs privés

Correction :

```correction
```

**`ensembles.ex_dg.libelle`**

<!-- champ ["ensembles","ex_dg","libelle"] -->
> Tarifs publics

Correction :

```correction
```

**`ensembles.ex_dg.nom`**

<!-- champ ["ensembles","ex_dg","nom"] -->
> Tarifs publics (ex-DG)

Correction :

```correction
```

**`ensembles.ex_dg.definition`**

<!-- champ ["ensembles","ex_dg","definition"] -->
> Échelle tarifaire des établissements publics et de la plupart des non lucratifs. Le tarif d’un séjour y comprend la rémunération des médecins. Le nom vient de la dotation globale, qui les finançait avant la tarification à l’activité.

Correction :

```correction
```

**`ensembles.ex_oqn.libelle`**

<!-- champ ["ensembles","ex_oqn","libelle"] -->
> Tarifs privés

Correction :

```correction
```

**`ensembles.ex_oqn.nom`**

<!-- champ ["ensembles","ex_oqn","nom"] -->
> Tarifs privés (ex-OQN)

Correction :

```correction
```

**`ensembles.ex_oqn.definition`**

<!-- champ ["ensembles","ex_oqn","definition"] -->
> Échelle tarifaire des cliniques à but lucratif et des autres non lucratifs. Les honoraires des médecins libéraux y sont facturés en plus du tarif du séjour. Le nom vient de l’objectif quantifié national, l’enveloppe qui encadrait leurs dépenses avant la tarification à l’activité.

Correction :

```correction
```

**`ensembles.public.libelle`**

<!-- champ ["ensembles","public","libelle"] -->
> Public

Correction :

```correction
```

**`ensembles.public.definition`**

<!-- champ ["ensembles","public","definition"] -->
> Établissements publics de santé : CHU et CHR, centres hospitaliers et autres hôpitaux publics. Tous suivent les tarifs publics.

Correction :

```correction
```

**`ensembles.chu_chr.libelle`**

<!-- champ ["ensembles","chu_chr","libelle"] -->
> CHU et CHR

Correction :

```correction
```

**`ensembles.chu_chr.definition`**

<!-- champ ["ensembles","chu_chr","definition"] -->
> Centres hospitaliers régionaux et universitaires. Le nombre est celui de leurs sites géographiques, et non des CHU eux-mêmes : chacun en compte plusieurs.

Correction :

```correction
```

**`ensembles.ch.libelle`**

<!-- champ ["ensembles","ch","libelle"] -->
> Centres hospitaliers et autres

Correction :

```correction
```

**`ensembles.ch.definition`**

<!-- champ ["ensembles","ch","definition"] -->
> Tous les autres établissements publics de santé : centres hospitaliers, y compris spécialisés en psychiatrie, et anciens hôpitaux locaux.

Correction :

```correction
```

**`ensembles.non_lucratif.libelle`**

<!-- champ ["ensembles","non_lucratif","libelle"] -->
> Privé non lucratif

Correction :

```correction
```

**`ensembles.non_lucratif.definition`**

<!-- champ ["ensembles","non_lucratif","definition"] -->
> Établissements privés gérés sans but lucratif, par exemple par une association, une fondation ou une mutuelle. Les uns suivent les tarifs publics, les autres les tarifs privés : le statut juridique ne suffit pas à dire l’échelle tarifaire.

Correction :

```correction
```

**`ensembles.espic.libelle`**

<!-- champ ["ensembles","espic","libelle"] -->
> ESPIC

Correction :

```correction
```

**`ensembles.espic.nom`**

<!-- champ ["ensembles","espic","nom"] -->
> ESPIC, établissements de santé privés d’intérêt collectif

Correction :

```correction
```

**`ensembles.espic.definition`**

<!-- champ ["ensembles","espic","definition"] -->
> Privés non lucratifs habilités au service public hospitalier, et centres de lutte contre le cancer (code de la santé publique, article L. 6161-5). Il y en a des deux côtés : ESPIC ne veut donc pas dire « aux tarifs publics ». Sans compter ceux des {autres} non lucratifs à un autre tarif, dont la source ne donne pas le détail ici.

Correction :

```correction
```

**`ensembles.clcc.libelle`**

<!-- champ ["ensembles","clcc","libelle"] -->
> CLCC

Correction :

```correction
```

**`ensembles.clcc.nom`**

<!-- champ ["ensembles","clcc","nom"] -->
> CLCC, centres de lutte contre le cancer

Correction :

```correction
```

**`ensembles.clcc.definition`**

<!-- champ ["ensembles","clcc","definition"] -->
> Établissements privés non lucratifs spécialisés en cancérologie. Ce sont des ESPIC, aux tarifs publics.

Correction :

```correction
```

**`ensembles.espic_dg.libelle`**

<!-- champ ["ensembles","espic_dg","libelle"] -->
> Autres ESPIC

Correction :

```correction
```

**`ensembles.espic_dg.nom`**

<!-- champ ["ensembles","espic_dg","nom"] -->
> Autres ESPIC aux tarifs publics

Correction :

```correction
```

**`ensembles.espic_dg.definition`**

<!-- champ ["ensembles","espic_dg","definition"] -->
> ESPIC financés comme les hôpitaux publics, hors centres de lutte contre le cancer.

Correction :

```correction
```

**`ensembles.espic_oqn.libelle`**

<!-- champ ["ensembles","espic_oqn","libelle"] -->
> ESPIC

Correction :

```correction
```

**`ensembles.espic_oqn.nom`**

<!-- champ ["ensembles","espic_oqn","nom"] -->
> ESPIC aux tarifs privés

Correction :

```correction
```

**`ensembles.espic_oqn.definition`**

<!-- champ ["ensembles","espic_oqn","definition"] -->
> ESPIC financés comme les cliniques : surtout des centres de dialyse et des structures d’hospitalisation à domicile. Le diagramme compte leurs dépenses avec les cliniques.

Correction :

```correction
```

**`ensembles.autres_dg.libelle`**

<!-- champ ["ensembles","autres_dg","libelle"] -->
> Autres non lucratifs

Correction :

```correction
```

**`ensembles.autres_dg.nom`**

<!-- champ ["ensembles","autres_dg","nom"] -->
> Non lucratifs hors ESPIC, aux tarifs publics

Correction :

```correction
```

**`ensembles.autres_dg.definition`**

<!-- champ ["ensembles","autres_dg","definition"] -->
> Privés non lucratifs financés comme les hôpitaux publics, sans la qualité d’ESPIC.

Correction :

```correction
```

**`ensembles.autres_oqn.libelle`**

<!-- champ ["ensembles","autres_oqn","libelle"] -->
> Autres non lucratifs

Correction :

```correction
```

**`ensembles.autres_oqn.nom`**

<!-- champ ["ensembles","autres_oqn","nom"] -->
> Autres non lucratifs, aux tarifs privés

Correction :

```correction
```

**`ensembles.autres_oqn.definition`**

<!-- champ ["ensembles","autres_oqn","definition"] -->
> Privés non lucratifs financés comme les cliniques, sans la qualité d’ESPIC ; s’y ajoutent {autres} établissements à un autre tarif (tarif d’autorité, notamment), que le site range avec eux.

Correction :

```correction
```

**`ensembles.lucratif.libelle`**

<!-- champ ["ensembles","lucratif","libelle"] -->
> Privé lucratif

Correction :

```correction
```

**`ensembles.lucratif.definition`**

<!-- champ ["ensembles","lucratif","definition"] -->
> Établissements privés à but lucratif : c’est le sens courant du mot « cliniques ». Le site les range tous aux tarifs privés, comme les comptes de la santé, y compris {dotation} établissements financés par dotation.

Correction :

```correction
```

**`ensembles.cliniques.libelle`**

<!-- champ ["ensembles","cliniques","libelle"] -->
> Cliniques

Correction :

```correction
```

**`ensembles.cliniques.nom`**

<!-- champ ["ensembles","cliniques","nom"] -->
> Cliniques à but lucratif

Correction :

```correction
```

**`ensembles.cliniques.definition`**

<!-- champ ["ensembles","cliniques","definition"] -->
> Le bloc « Cliniques et autres privés aux tarifs privés » du diagramme est plus large : il réunit toute la colonne de droite, non lucratifs compris.

Correction :

```correction
```

### 4. Fenêtre « i » etablissements, carte

<!-- relecture {"f":"data/textes.json","p":["bandeau","tuiles","etablissements","carte"],"m":"lecture_a_valider"} -->
Emplacement : `data/textes.json` › `bandeau.tuiles.etablissements.carte` (marque `lecture_a_valider`)

- [ ] validé

**`lecture`**

<!-- champ ["lecture"] -->
> Établissements au sens de la statistique annuelle des établissements de santé : chaque site géographique compte pour un, y compris les centres de dialyse, d’hospitalisation à domicile ou de santé mentale qui y répondent. Le nombre d’établissements et le nombre de lits et places se lisent en cercles de surface proportionnelle ; le réglage « Détailler par » partage les cercles et la courbe entre les trois blocs du diagramme ou entre les quatre activités, l’un ou l’autre selon les filtres posés ; les lits et places pour mille habitants, en dégradé continu (population au premier janvier de l’année suivante, celle qu’emploie la DREES pour les densités des médecins).

Correction :

```correction
```

### 5. Fenêtre « i » etablissements, carte

<!-- relecture {"f":"data/textes.json","p":["bandeau","tuiles","etablissements","carte"],"m":"bornes_a_valider"} -->
Emplacement : `data/textes.json` › `bandeau.tuiles.etablissements.carte` (marque `bornes_a_valider`)

- [ ] validé

**`bornes`**

<!-- champ ["bornes"] -->
> Pour que quelques valeurs extrêmes n’écrasent pas les autres, le dégradé est borné entre le cinquième et le quatre-vingt-quinzième centile des départements ; au-delà, la couleur sature ; la même échelle sert aux régions. La courbe garde le même axe quel que soit le territoire choisi ; en nombre d’établissements et en lits et places, elle montre les nombres du territoire choisi, sur un axe à sa mesure qui part de zéro. La valeur exacte de chaque territoire s’affiche au survol et dans le tableau.

Correction :

```correction
```

## Autres textes

### 6. data/textes.json › cartes

<!-- relecture {"f":"data/textes.json","p":["cartes"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `cartes` (marque `a_valider`)

- [ ] validé

**`titre`**

<!-- champ ["titre"] -->
> Carte de l’offre de soins

Correction :

```correction
```

**`chapeau`**

<!-- champ ["chapeau"] -->
> Où exercent les professionnels de santé et où se trouvent les établissements : des effectifs de personnes et des capacités en lits et places, pas des montants en euros.

Correction :

```correction
```

