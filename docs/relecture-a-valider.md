# Relecture des textes à valider

Document de relecture de la version 0.82.0, produit par `node outils/relecture.mjs --ecrire` à partir des marques du site (données `a_valider`, `libelle_a_valider`, `sous_titre_a_valider`, `<champ>_a_valider` ; pages `data-a-valider` et notes « texte provisoire »). 2 passages.

Mode d’emploi :

1. Pour valider un passage tel quel, cocher sa case : `- [x] validé`.
2. Pour le corriger, écrire le texte corrigé, en entier, dans le bloc « correction » du texte concerné, et cocher la case si le passage est validé après correction. Un bloc laissé vide ne change rien.
3. Appliquer : `node outils/appliquer-relecture.mjs`. Les corrections sont écrites à l’endroit exact (si le texte du site n’a pas changé depuis le document), puis les marques des passages validés sont retirées. Un passage non coché garde sa marque.
4. Régénérer le document (`node outils/relecture.mjs --ecrire`) conserve les cases et les corrections déjà remplies.

Les commentaires `<!-- relecture … -->` et `<!-- champ … -->` repèrent chaque passage : ne pas les modifier.

## Documentation

### 1. Guide d’utilisation : paragraphe n° 1 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"5b1880ce"} -->
Emplacement : `guide.html`, élément `<dd data-a-valider>` n° 1 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <ul>
>             <li>Un clic sélectionne le bloc et ouvre sa fiche ; un clic sur un autre bloc change la sélection.</li>
>             <li>Un second clic, ou un double-clic, zoome sur le bloc s’il a une décomposition ; au niveau le plus fin, il ne fait rien.</li>
>             <li>Un clic dans le vide du diagramme remonte d’un cran : il retire la sélection, puis le zoom, niveau par niveau.</li>
>             <li>Le fil d’Ariane, dans la bande bleue, revient au niveau choisi ; la croix de la fiche, à la vue d’ensemble ; le bouton « Précédent » du navigateur, à la vue précédente.</li>
>             <li>Les titres « Modes de rémunération » et « Intermédiaires », visibles quand le bloc sélectionné s’y prête, ajoutent ou retirent leur colonne.</li>
>             <li>Le « i » d’un titre de colonne ouvre la liste de ses blocs, du plus général au plus fin ; un clic sur l’un d’eux l’ouvre dans le diagramme et retire les filtres.</li>
>           </ul>

Correction :

```correction
```

### 2. Guide d’utilisation : paragraphe n° 2 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"c47a68e7"} -->
Emplacement : `guide.html`, élément `<div data-a-valider>` n° 2 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <p><strong>À savoir.</strong></p>
>         <ul>
>           <li>La bande bleue donne le chemin du bloc, son montant et son statut (officiel, calculé ou estimé) ; sa fiche donne sa part du périmètre et le détail des filtres.</li>
>           <li>Le zoom suit la même logique dans chaque colonne : les offreurs, de la famille aux types, puis aux organismes ; les financeurs, par régime, branche ou dispositif (voir <a href="#niveaux-financeurs">niveaux de détail des financeurs</a>) ; les destinations, de la famille à ses composantes.</li>
>           <li>« Modes de rémunération » s’insère entre les financeurs et les offreurs (voir <a href="#remunerations">modes de rémunération</a>). « Intermédiaires » s’insère entre les offreurs et les destinations : grossistes-répartiteurs des pharmacies, achats de biens médicaux des établissements de santé. Sans cette colonne, leurs flux sont reportés au prorata sur les blocs qu’ils relient ; les totaux ne changent pas.</li>
>           <li>Faute de place, un petit bloc ou un petit flux peut perdre son montant ou son nom : ils restent lisibles au survol, dans la fiche et dans le <a href="#tableau">tableau des flux</a>.</li>
>           <li>La sélection et le zoom font partie de l’adresse de la page (voir <a href="#liens">liens partageables</a>).</li>
>         </ul>

Correction :

```correction
```

