# Relecture des textes à valider

Document de relecture de la version 0.83.0, produit par `node outils/relecture.mjs --ecrire` à partir des marques du site (données `a_valider`, `libelle_a_valider`, `sous_titre_a_valider`, `<champ>_a_valider` ; pages `data-a-valider` et notes « texte provisoire »). 5 passages.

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

### 3. Fenêtre « i » etablissements, carte

<!-- relecture {"f":"data/textes.json","p":["bandeau","tuiles","etablissements","carte"],"m":"lecture_a_valider"} -->
Emplacement : `data/textes.json` › `bandeau.tuiles.etablissements.carte` (marque `lecture_a_valider`)

- [ ] validé

**`lecture`**

<!-- champ ["lecture"] -->
> Établissements au sens de la statistique annuelle des établissements de santé : chaque site géographique compte pour un, y compris les centres de dialyse, d’hospitalisation à domicile ou de santé mentale qui y répondent. Le nombre d’établissements et le nombre de lits et places se lisent en cercles de surface proportionnelle ; le réglage « Détailler par » partage les cercles et la courbe entre les trois blocs du diagramme ou entre les quatre activités, l’un ou l’autre selon les filtres posés ; les lits et places pour mille habitants, en dégradé continu (population au premier janvier de l’année suivante, celle qu’emploie la DREES pour les densités des médecins).

Correction :

```correction
```

### 4. Fenêtre « i » etablissements, carte

<!-- relecture {"f":"data/textes.json","p":["bandeau","tuiles","etablissements","carte"],"m":"bornes_a_valider"} -->
Emplacement : `data/textes.json` › `bandeau.tuiles.etablissements.carte` (marque `bornes_a_valider`)

- [ ] validé

**`bornes`**

<!-- champ ["bornes"] -->
> Pour que quelques valeurs extrêmes n’écrasent pas les autres, le dégradé est borné entre le cinquième et le quatre-vingt-quinzième centile des départements ; au-delà, la couleur sature ; la même échelle sert aux régions. En lits et places pour mille habitants, la courbe garde le même axe quel que soit le territoire choisi ; en nombre d’établissements et en lits et places, elle montre les nombres du territoire choisi, sur un axe à sa mesure qui part de zéro. La valeur exacte de chaque territoire s’affiche au survol et dans le tableau.

Correction :

```correction
```

## Documentation

### 5. Guide d’utilisation : paragraphe n° 1 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"08589b5d"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 1 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>Carte de l’offre de soins.</strong> Le bouton « Cartes », en haut de la page, ouvre les deux cartes en pleine largeur, Professionnels et Établissements ; « Agrandir », dans leurs fenêtres « i », fait de même avec les réglages en cours. Tous les ensembles se décomposent : les cercles deviennent des camemberts et chaque part a sa courbe. Les professionnels se partagent entre exercice libéral ou mixte et exercice salarié ; les lits et places, par type d’établissement ou par activité, selon le réglage « Détailler par ». Cliquer un territoire affiche sa courbe et son tableau : ses propres nombres pour les effectifs, les établissements et les lits ; pour les densités, le même axe partout et la France entière en pointillé. En « Tendance », la valeur du territoire s’affiche sous la carte. Les couleurs gardent le même sens aux départements et aux régions. Les réglages font partie de l’adresse de la page.

Correction :

```correction
```

