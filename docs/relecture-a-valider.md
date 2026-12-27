# Relecture des textes à valider

Document de relecture de la version 0.89.0, produit par `node outils/relecture.mjs --ecrire` à partir des marques du site (données `a_valider`, `libelle_a_valider`, `sous_titre_a_valider`, `<champ>_a_valider` ; pages `data-a-valider` et notes « texte provisoire »). 2 passages.

Mode d’emploi :

1. Pour valider un passage tel quel, cocher sa case : `- [x] validé`.
2. Pour le corriger, écrire le texte corrigé, en entier, dans le bloc « correction » du texte concerné, et cocher la case si le passage est validé après correction. Un bloc laissé vide ne change rien.
3. Appliquer : `node outils/appliquer-relecture.mjs`. Les corrections sont écrites à l’endroit exact (si le texte du site n’a pas changé depuis le document), puis les marques des passages validés sont retirées. Un passage non coché garde sa marque.
4. Régénérer le document (`node outils/relecture.mjs --ecrire`) conserve les cases et les corrections déjà remplies.

Les commentaires `<!-- relecture … -->` et `<!-- champ … -->` repèrent chaque passage : ne pas les modifier.

## Autres textes

### 1. data/nomenclature.json › modes_communs.0

<!-- relecture {"f":"data/nomenclature.json","p":["modes_communs",0],"m":"a_valider"} -->
Emplacement : `data/nomenclature.json` › `modes_communs.0` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> par mode de paiement (liste commune aux secteurs ex-DG et ex-OQN)

Correction :

```correction
```

**`methode`**

<!-- champ ["methode"] -->
> Somme des modes de chaque type d’établissement rangés sous ce mode commun, financeur par financeur. Secteur ex-DG (hôpitaux publics et privé non lucratif aux tarifs publics) : structure des financements 2024 de l’Assurance maladie, appliquée à toutes les années et à tous ses établissements. Secteur ex-OQN (cliniques) : montants publiés par la DREES.

Correction :

```correction
```

**`modes.0.libelle`**

<!-- champ ["modes",0,"libelle"] -->
> Séjours et séances (MCO, HAD, dialyse)

Correction :

```correction
```

**`modes.0.court`**

<!-- champ ["modes",0,"court"] -->
> Séjours et séances

Correction :

```correction
```

**`modes.0.description`**

<!-- champ ["modes",0,"description"] -->
> Tarifs des séjours et des séances de médecine, chirurgie, obstétrique, de l’hospitalisation à domicile et de la dialyse. Pour les cliniques, ce montant comprend aussi les dotations et forfaits annuels de médecine, chirurgie, obstétrique, que la source ne sépare pas.

Correction :

```correction
```

**`modes.1.libelle`**

<!-- champ ["modes",1,"libelle"] -->
> Dotations et forfaits

Correction :

```correction
```

**`modes.1.court`**

<!-- champ ["modes",1,"court"] -->
> Dotations et forfaits

Correction :

```correction
```

**`modes.1.description`**

<!-- champ ["modes",1,"description"] -->
> Missions d’intérêt général et aide à la contractualisation, dotations des urgences, forfaits annuels et incitation financière à la qualité des hôpitaux publics et du privé non lucratif aux tarifs publics. Ceux des cliniques sont comptés avec leurs séjours.

Correction :

```correction
```

**`modes.2.libelle`**

<!-- champ ["modes",2,"libelle"] -->
> Psychiatrie (dotations)

Correction :

```correction
```

**`modes.2.court`**

<!-- champ ["modes",2,"court"] -->
> Psychiatrie

Correction :

```correction
```

**`modes.2.description`**

<!-- champ ["modes",2,"description"] -->
> Financement de la psychiatrie : dotations du modèle de 2022, communes aux deux secteurs.

Correction :

```correction
```

**`modes.3.libelle`**

<!-- champ ["modes",3,"libelle"] -->
> Soins médicaux et de réadaptation (séjours et dotations)

Correction :

```correction
```

**`modes.3.court`**

<!-- champ ["modes",3,"court"] -->
> SMR

Correction :

```correction
```

**`modes.3.description`**

<!-- champ ["modes",3,"description"] -->
> Financement mixte des soins médicaux et de réadaptation depuis juillet 2023 : séjours, dotation populationnelle, plateaux techniques spécialisés et missions d’intérêt général.

Correction :

```correction
```

**`modes.4.libelle`**

<!-- champ ["modes",4,"libelle"] -->
> Médicaments et dispositifs en sus

Correction :

```correction
```

**`modes.4.court`**

<!-- champ ["modes",4,"court"] -->
> Produits en sus

Correction :

```correction
```

**`modes.4.description`**

<!-- champ ["modes",4,"description"] -->
> Médicaments et dispositifs médicaux des listes en sus, remboursés en plus du tarif du séjour.

Correction :

```correction
```

**`modes.5.libelle`**

<!-- champ ["modes",5,"libelle"] -->
> Actes et consultations externes

Correction :

```correction
```

**`modes.5.court`**

<!-- champ ["modes",5,"court"] -->
> Consultations externes

Correction :

```correction
```

**`modes.5.description`**

<!-- champ ["modes",5,"description"] -->
> Consultations et actes réalisés à l’hôpital sans hospitalisation. En clinique, ils sont payés aux praticiens, sous forme d’honoraires.

Correction :

```correction
```

**`modes.6.libelle`**

<!-- champ ["modes",6,"libelle"] -->
> Honoraires des praticiens libéraux

Correction :

```correction
```

**`modes.6.court`**

<!-- champ ["modes",6,"court"] -->
> Honoraires

Correction :

```correction
```

**`modes.6.description`**

<!-- champ ["modes",6,"description"] -->
> Honoraires des praticiens libéraux exerçant en clinique, rémunérations contractuelles et prise en charge de leurs cotisations. Les tarifs ex-OQN ne les comprennent pas ; les tarifs ex-DG couvrent les médecins, salariés de l’établissement.

Correction :

```correction
```

**`modes.7.libelle`**

<!-- champ ["modes",7,"libelle"] -->
> Cures thermales (forfaits)

Correction :

```correction
```

**`modes.7.court`**

<!-- champ ["modes",7,"court"] -->
> Cures thermales

Correction :

```correction
```

**`modes.7.description`**

<!-- champ ["modes",7,"description"] -->
> Forfaits de surveillance médicale et de soins thermaux.

Correction :

```correction
```

**`modes.8.libelle`**

<!-- champ ["modes",8,"libelle"] -->
> Patients, complémentaires et État (non ventilé)

Correction :

```correction
```

**`modes.8.court`**

<!-- champ ["modes",8,"court"] -->
> Non ventilé

Correction :

```correction
```

**`modes.8.description`**

<!-- champ ["modes",8,"description"] -->
> Part des soins des hôpitaux publics et du privé non lucratif aux tarifs publics payée par les patients, les complémentaires, l’État et les collectivités : la source ne la répartit pas entre les modes de paiement.

Correction :

```correction
```

### 2. data/nomenclature.json › modes_communs.1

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
> Somme des modes des CHU et CHR et des centres hospitaliers, financeur par financeur : structure des financements 2024 de l’Assurance maladie au secteur ex-DG, appliquée à toutes les années.

Correction :

```correction
```

