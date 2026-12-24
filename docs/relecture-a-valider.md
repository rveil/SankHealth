# Relecture des textes à valider

Document de relecture de la version 0.84.0, produit par `node outils/relecture.mjs --ecrire` à partir des marques du site (données `a_valider`, `libelle_a_valider`, `sous_titre_a_valider`, `<champ>_a_valider` ; pages `data-a-valider` et notes « texte provisoire »). 3 passages.

Mode d’emploi :

1. Pour valider un passage tel quel, cocher sa case : `- [x] validé`.
2. Pour le corriger, écrire le texte corrigé, en entier, dans le bloc « correction » du texte concerné, et cocher la case si le passage est validé après correction. Un bloc laissé vide ne change rien.
3. Appliquer : `node outils/appliquer-relecture.mjs`. Les corrections sont écrites à l’endroit exact (si le texte du site n’a pas changé depuis le document), puis les marques des passages validés sont retirées. Un passage non coché garde sa marque.
4. Régénérer le document (`node outils/relecture.mjs --ecrire`) conserve les cases et les corrections déjà remplies.

Les commentaires `<!-- relecture … -->` et `<!-- champ … -->` repèrent chaque passage : ne pas les modifier.

## Bandeau et fenêtres « i »

### 1. Fenêtre « i » etablissements, carte

<!-- relecture {"f":"data/textes.json","p":["bandeau","tuiles","etablissements","carte"],"m":"lecture_a_valider"} -->
Emplacement : `data/textes.json` › `bandeau.tuiles.etablissements.carte` (marque `lecture_a_valider`)

- [ ] validé

**`lecture`**

<!-- champ ["lecture"] -->
> Établissements au sens de la statistique annuelle des établissements de santé : chaque site géographique compte pour un, y compris les centres de dialyse, d’hospitalisation à domicile ou de santé mentale. Nombres : la surface du cercle est proportionnelle au nombre d’établissements ou de lits et places, partagé entre les sous-types du type choisi. Pour les lits et places, « Détailler par » permet de le partager par activité ; quand un seul détail est possible, il s’applique d’office. Densité : plus la couleur est foncée, plus il y a de lits et places pour mille habitants (population au premier janvier de l’année suivante).

Correction :

```correction
```

### 2. Fenêtre « i » etablissements, carte

<!-- relecture {"f":"data/textes.json","p":["bandeau","tuiles","etablissements","carte"],"m":"categories_a_valider"} -->
Emplacement : `data/textes.json` › `bandeau.tuiles.etablissements.carte` (marque `categories_a_valider`)

- [ ] validé

**`categories`**

<!-- champ ["categories"] -->
> Les types sont rangés par statut juridique (public, privé non lucratif, privé lucratif), avec l’échelle tarifaire pour les non lucratifs : tarifs publics (ex-DG), surtout des ESPIC, dont les centres de lutte contre le cancer ; tarifs privés (ex-OQN), surtout la dialyse, l’hospitalisation à domicile et les soins médicaux et de réadaptation. « Tous les privés aux tarifs privés » réunit ces derniers et les cliniques : c’est le bloc du diagramme, d’après les comptes de la santé. Les rares établissements lucratifs financés par dotation sont comptés avec les autres lucratifs.

Correction :

```correction
```

## Documentation

### 3. Guide d’utilisation : paragraphe n° 1 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"8ffc21da"} -->
Emplacement : `guide.html`, élément `<div data-a-valider>` n° 1 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <p><strong>Cartographie de l’offre de soins.</strong></p>
>         <ul>
>           <li>Accès : le bouton « Cartographie de l’offre », ou « Cartes » sur un petit écran, en haut de la page ; ou « Agrandir », dans les fenêtres « i » Professionnels et Établissements, avec les réglages en cours.</li>
>           <li>Camemberts et courbes : les professionnels se partagent entre exercice libéral ou mixte et exercice salarié ; les lits et places, par type d’établissement ou par activité, selon « Détailler par » ; choisir un type montre ses sous-types.</li>
>           <li>Un clic sur un territoire affiche sa courbe et son tableau : ses propres nombres ; pour les densités, la France entière s’ajoute en pointillé. En « Tendance », le tableau donne, année par année, l’évolution sur un an et l’évolution cumulée depuis le début de la période.</li>
>           <li>Les réglages font partie de l’adresse de la page.</li>
>         </ul>

Correction :

```correction
```

