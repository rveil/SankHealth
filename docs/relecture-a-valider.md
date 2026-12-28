# Relecture des textes à valider

Document de relecture de la version 0.92.0, produit par `node outils/relecture.mjs --ecrire` à partir des marques du site (données `a_valider`, `libelle_a_valider`, `sous_titre_a_valider`, `<champ>_a_valider` ; pages `data-a-valider` et notes « texte provisoire »). 1 passages.

Mode d’emploi :

1. Pour valider un passage tel quel, cocher sa case : `- [x] validé`.
2. Pour le corriger, écrire le texte corrigé, en entier, dans le bloc « correction » du texte concerné, et cocher la case si le passage est validé après correction. Un bloc laissé vide ne change rien.
3. Appliquer : `node outils/appliquer-relecture.mjs`. Les corrections sont écrites à l’endroit exact (si le texte du site n’a pas changé depuis le document), puis les marques des passages validés sont retirées. Un passage non coché garde sa marque.
4. Régénérer le document (`node outils/relecture.mjs --ecrire`) conserve les cases et les corrections déjà remplies.

Les commentaires `<!-- relecture … -->` et `<!-- champ … -->` repèrent chaque passage : ne pas les modifier.

## Autres textes

### 1. data/textes.json › fiabilite

<!-- relecture {"f":"data/textes.json","p":["fiabilite"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `fiabilite` (marque `a_valider`)

- [ ] validé

**`description`**

<!-- champ ["description"] -->
> Fiabilité des chiffres d’une année (version 0.92, étape par étape) : carte au survol de l’année et tableau de la rubrique « Sources » des fenêtres « i ». Aucun pourcentage : les parts sont calculées par src/fiabilite.js.

Correction :

```correction
```

**`bouton`**

<!-- champ ["bouton"] -->
> Fiabilité des chiffres, année par année

Correction :

```correction
```

**`titre`**

<!-- champ ["titre"] -->
> Fiabilité des chiffres de {annee}

Correction :

```correction
```

**`rubrique`**

<!-- champ ["rubrique"] -->
> Fiabilité des chiffres, année par année

Correction :

```correction
```

**`lecture`**

<!-- champ ["lecture"] -->
> Part des montants du diagramme, en euros :

Correction :

```correction
```

**`etapes.csbm.financement`**

<!-- champ ["etapes","csbm","financement"] -->
> Qui paie, qui reçoit

Correction :

```correction
```

**`etapes.csbm.emploi`**

<!-- champ ["etapes","csbm","emploi"] -->
> À quoi sert l’argent

Correction :

```correction
```

**`etapes.professions.financement`**

<!-- champ ["etapes","professions","financement"] -->
> Qui paie, qui emploie

Correction :

```correction
```

**`etapes.professions.emploi`**

<!-- champ ["etapes","professions","emploi"] -->
> Quel métier

Correction :

```correction
```

**`etapes.etablissements.financement`**

<!-- champ ["etapes","etablissements","financement"] -->
> Qui paie, quel secteur tarifaire

Correction :

```correction
```

**`etapes.etablissements.emploi`**

<!-- champ ["etapes","etablissements","emploi"] -->
> Quelle activité, quel mode de financement

Correction :

```correction
```

**`parts.publie`**

<!-- champ ["parts","publie"] -->
> publiés, ou calculés à partir de chiffres publiés

Correction :

```correction
```

**`parts.autre`**

<!-- champ ["parts","autre"] -->
> estimés avec les données d’une autre année

Correction :

```correction
```

**`explications.csbm`**

<!-- champ ["explications","csbm"] -->
> Qui finance et qui reçoit l’argent : montants publiés par les comptes de la santé. À quoi il sert (salaires, achats, impôts…) : estimé chaque année d’après des comptes d’entreprises et d’hôpitaux.

Correction :

```correction
```

**`explications.ondam`**

<!-- champ ["explications","ondam"] -->
> Les grands objectifs de dépenses sont publiés. Leur partage entre établissements, soins de ville et biens médicaux est estimé d’après les comptes de la santé de la même année.

Correction :

```correction
```

**`explications.dcsi`**

<!-- champ ["explications","dcsi"] -->
> Tous les montants viennent des comptes de la santé de l’année.

Correction :

```correction
```

**`explications.professions`**

<!-- champ ["explications","professions"] -->
> La part de l’argent qui rémunère les professionnels est estimée chaque année d’après des comptes d’entreprises et d’hôpitaux. Le partage des salaires entre métiers, dans les établissements et les pharmacies, repose sur des effectifs de 2023.

Correction :

```correction
```

**`explications.pathologies`**

<!-- champ ["explications","pathologies"] -->
> Tous les montants viennent de la cartographie des pathologies de l’Assurance Maladie.

Correction :

```correction
```

**`explications.etablissements`**

<!-- champ ["explications","etablissements"] -->
> Les financeurs et les secteurs tarifaires sont publiés. L’activité et le mode de financement du secteur ex-DG sont estimés chaque année. Pour 2022, ils ne sont pas publiés : la moyenne de 2021 et de 2023 est retenue.

Correction :

```correction
```

**`reprises.csbm`**

<!-- champ ["reprises","csbm"] -->
> Les comptes d’entreprises et d’hôpitaux de {annee} ne sont pas encore publiés : ceux de {structure} sont repris.

Correction :

```correction
```

**`reprises.professions`**

<!-- champ ["reprises","professions"] -->
> Les comptes d’entreprises et d’hôpitaux de {annee} ne sont pas encore publiés : ceux de {structure} sont repris.

Correction :

```correction
```

**`provisoire`**

<!-- champ ["provisoire"] -->
> {annee} est une année provisoire, qui sera révisée.

Correction :

```correction
```

**`note`**

<!-- champ ["note"] -->
> Une estimation repose sur une hypothèse, décrite dans l’onglet « Sources » de la fiche de chaque bloc.

Correction :

```correction
```

