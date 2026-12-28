# Relecture des textes à valider

Document de relecture de la version 0.91.0, produit par `node outils/relecture.mjs --ecrire` à partir des marques du site (données `a_valider`, `libelle_a_valider`, `sous_titre_a_valider`, `<champ>_a_valider` ; pages `data-a-valider` et notes « texte provisoire »). 1 passages.

Mode d’emploi :

1. Pour valider un passage tel quel, cocher sa case : `- [x] validé`.
2. Pour le corriger, écrire le texte corrigé, en entier, dans le bloc « correction » du texte concerné, et cocher la case si le passage est validé après correction. Un bloc laissé vide ne change rien.
3. Appliquer : `node outils/appliquer-relecture.mjs`. Les corrections sont écrites à l’endroit exact (si le texte du site n’a pas changé depuis le document), puis les marques des passages validés sont retirées. Un passage non coché garde sa marque.
4. Régénérer le document (`node outils/relecture.mjs --ecrire`) conserve les cases et les corrections déjà remplies.

Les commentaires `<!-- relecture … -->` et `<!-- champ … -->` repèrent chaque passage : ne pas les modifier.

## Autres textes

### 1. data/glossaire.json › entrees.87

<!-- relecture {"f":"data/glossaire.json","p":["entrees",87],"m":"a_valider"} -->
Emplacement : `data/glossaire.json` › `entrees.87` (marque `a_valider`)

- [ ] validé

**`forme`**

<!-- champ ["forme"] -->
> projet de loi d’approbation des comptes de la sécurité sociale

Correction :

```correction
```

**`definition`**

<!-- champ ["definition"] -->
> Projet de loi examiné au printemps, qui arrête les comptes de l’année écoulée ; ses annexes détaillent les dépenses réalisées.

Correction :

```correction
```

