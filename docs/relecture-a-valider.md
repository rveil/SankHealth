# Relecture des textes à valider

Document de relecture de la version 0.82.1, produit par `node outils/relecture.mjs --ecrire` à partir des marques du site (données `a_valider`, `libelle_a_valider`, `sous_titre_a_valider`, `<champ>_a_valider` ; pages `data-a-valider` et notes « texte provisoire »). 3 passages.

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

### 2. Fenêtre « i » etablissements, carte

<!-- relecture {"f":"data/textes.json","p":["bandeau","tuiles","etablissements","carte"],"m":"lecture_a_valider"} -->
Emplacement : `data/textes.json` › `bandeau.tuiles.etablissements.carte` (marque `lecture_a_valider`)

- [ ] validé

**`lecture`**

<!-- champ ["lecture"] -->
> Établissements au sens de la statistique annuelle des établissements de santé : chaque site géographique compte pour un, y compris les centres de dialyse, d’hospitalisation à domicile ou de santé mentale qui y répondent. Le nombre d’établissements et le nombre de lits et places se lisent en cercles de surface proportionnelle ; le réglage « Détailler par » partage les cercles et la courbe entre les trois blocs du diagramme ou entre les quatre activités, l’un ou l’autre selon les filtres posés ; les lits et places pour mille habitants, en dégradé continu (population au premier janvier de l’année suivante, celle qu’emploie la DREES pour les densités des médecins).

Correction :

```correction
```

## Autres textes

### 3. data/textes.json › cartes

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

