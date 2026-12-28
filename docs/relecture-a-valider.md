# Relecture des textes à valider

Document de relecture de la version 0.90.0, produit par `node outils/relecture.mjs --ecrire` à partir des marques du site (données `a_valider`, `libelle_a_valider`, `sous_titre_a_valider`, `<champ>_a_valider` ; pages `data-a-valider` et notes « texte provisoire »). 3 passages.

Mode d’emploi :

1. Pour valider un passage tel quel, cocher sa case : `- [x] validé`.
2. Pour le corriger, écrire le texte corrigé, en entier, dans le bloc « correction » du texte concerné, et cocher la case si le passage est validé après correction. Un bloc laissé vide ne change rien.
3. Appliquer : `node outils/appliquer-relecture.mjs`. Les corrections sont écrites à l’endroit exact (si le texte du site n’a pas changé depuis le document), puis les marques des passages validés sont retirées. Un passage non coché garde sa marque.
4. Régénérer le document (`node outils/relecture.mjs --ecrire`) conserve les cases et les corrections déjà remplies.

Les commentaires `<!-- relecture … -->` et `<!-- champ … -->` repèrent chaque passage : ne pas les modifier.

## Bandeau et fenêtres « i »

### 1. Fenêtre « i » etablissements

<!-- relecture {"f":"data/textes.json","p":["bandeau","tuiles","etablissements"],"m":"dans_le_diagramme_a_valider"} -->
Emplacement : `data/textes.json` › `bandeau.tuiles.etablissements` (marque `dans_le_diagramme_a_valider`)

- [ ] validé

**`dans_le_diagramme`**

<!-- champ ["dans_le_diagramme"] -->
> De gauche à droite : les financeurs, le secteur tarifaire (ex-DG ou ex-OQN), l’activité et la règle de paiement. Les montants sont ceux de la famille « Établissements de santé » de la CSBM. L’activité en volumes (journées, séjours, venues, lits et places) est dans la rubrique « Activité » de cette fenêtre.

Correction :

```correction
```

## Autres textes

### 2. data/nomenclature.json › modes_communs.0

<!-- relecture {"f":"data/nomenclature.json","p":["modes_communs",0],"m":"a_valider"} -->
Emplacement : `data/nomenclature.json` › `modes_communs.0` (marque `a_valider`)

- [ ] validé

**`titre`**

<!-- champ ["titre"] -->
> Activités

Correction :

```correction
```

**`libelle`**

<!-- champ ["libelle"] -->
> par activité

Correction :

```correction
```

**`methode`**

<!-- champ ["methode"] -->
> Somme des modes de paiement de chaque type d’établissement rangés dans cette activité, financeur par financeur. Hôpitaux publics et privé non lucratif aux tarifs publics : structure des financements 2024 de l’Assurance maladie, appliquée à toutes les années et à tous ces établissements. Cliniques : montants publiés par la DREES.

Correction :

```correction
```

### 3. data/nomenclature.json › modes_communs.1

<!-- relecture {"f":"data/nomenclature.json","p":["modes_communs",1],"m":"a_valider"} -->
Emplacement : `data/nomenclature.json` › `modes_communs.1` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> par mode de paiement (structure du secteur ex-DG et dotation socle des MERRI, estimées)

Correction :

```correction
```

**`methode`**

<!-- champ ["methode"] -->
> Somme des modes des CHU et CHR et des centres hospitaliers, financeur par financeur : structure des financements 2024 de l’Assurance maladie au secteur ex-DG, appliquée à toutes les années.

Correction :

```correction
```

