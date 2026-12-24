# Relecture des textes à valider

Document de relecture de la version 0.87.0, produit par `node outils/relecture.mjs --ecrire` à partir des marques du site (données `a_valider`, `libelle_a_valider`, `sous_titre_a_valider`, `<champ>_a_valider` ; pages `data-a-valider` et notes « texte provisoire »). 2 passages.

Mode d’emploi :

1. Pour valider un passage tel quel, cocher sa case : `- [x] validé`.
2. Pour le corriger, écrire le texte corrigé, en entier, dans le bloc « correction » du texte concerné, et cocher la case si le passage est validé après correction. Un bloc laissé vide ne change rien.
3. Appliquer : `node outils/appliquer-relecture.mjs`. Les corrections sont écrites à l’endroit exact (si le texte du site n’a pas changé depuis le document), puis les marques des passages validés sont retirées. Un passage non coché garde sa marque.
4. Régénérer le document (`node outils/relecture.mjs --ecrire`) conserve les cases et les corrections déjà remplies.

Les commentaires `<!-- relecture … -->` et `<!-- champ … -->` repèrent chaque passage : ne pas les modifier.

## Bandeau et fenêtres « i »

### 1. Fenêtre « i » professions, pyramide

<!-- relecture {"f":"data/textes.json","p":["bandeau","tuiles","professions","pyramide"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `bandeau.tuiles.professions.pyramide` (marque `a_valider`)

- [ ] validé

**`lecture`**

<!-- champ ["lecture"] -->
> {champ}{mode}, {territoire}, par tranche d’âge.{comparaison}

Correction :

```correction
```

**`comparaison`**

<!-- champ ["comparaison"] -->
>  Contour en pointillés : {annee}.

Correction :

```correction
```

**`note`**

<!-- champ ["note"] -->
> Les barres ont la même échelle toutes les années, pour les hommes et pour les femmes ; elle change avec la profession, la spécialité et le mode d’exercice.

Correction :

```correction
```

**`tranches_medecins`**

<!-- champ ["tranches_medecins"] -->
> Les tranches d’âge des médecins diffèrent de celles des autres professions : elles vont jusqu’à soixante-quinze ans ou plus.

Correction :

```correction
```

**`non_renseigne`**

<!-- champ ["non_renseigne"] -->
> Mode d’exercice non renseigné pour {part} des professionnels, qui ne figurent que dans « Ensemble ».

Correction :

```correction
```

**`une_annee`**

<!-- champ ["une_annee"] -->
> Une seule année est publiée : pas de comparaison.

Correction :

```correction
```

## Documentation

### 2. Guide d’utilisation : paragraphe n° 1 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"7920294c"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 1 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>Pyramide des âges.</strong> La rubrique « Démographie » de la même fenêtre montre les professionnels par âge et par sexe, France entière : hommes à gauche, femmes à droite, les plus âgés en haut. Choisir une profession, un mode d’exercice et, pour les médecins, une spécialité ; le curseur change l’année, « Faire défiler les années » les enchaîne, et le contour en pointillés garde l’année de comparaison. Au-dessus, la part des femmes, celle des 60 ans ou plus, l’effectif et, quand la DREES le publie, l’âge moyen. Les années publiées dépendent de la profession.

Correction :

```correction
```

