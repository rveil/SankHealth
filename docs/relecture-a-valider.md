# Relecture des textes à valider

Document de relecture de la version 0.89.0, produit par `node outils/relecture.mjs --ecrire` à partir des marques du site (données `a_valider`, `libelle_a_valider`, `sous_titre_a_valider`, `<champ>_a_valider` ; pages `data-a-valider` et notes « texte provisoire »). 7 passages.

Mode d’emploi :

1. Pour valider un passage tel quel, cocher sa case : `- [x] validé`.
2. Pour le corriger, écrire le texte corrigé, en entier, dans le bloc « correction » du texte concerné, et cocher la case si le passage est validé après correction. Un bloc laissé vide ne change rien.
3. Appliquer : `node outils/appliquer-relecture.mjs`. Les corrections sont écrites à l’endroit exact (si le texte du site n’a pas changé depuis le document), puis les marques des passages validés sont retirées. Un passage non coché garde sa marque.
4. Régénérer le document (`node outils/relecture.mjs --ecrire`) conserve les cases et les corrections déjà remplies.

Les commentaires `<!-- relecture … -->` et `<!-- champ … -->` repèrent chaque passage : ne pas les modifier.

## Bandeau et fenêtres « i »

### 1. Périmètre Établissements : textes

<!-- relecture {"f":"data/nomenclature.json","p":["perimetres",5],"m":"a_valider"} -->
Emplacement : `data/nomenclature.json` › `perimetres.5` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Établissements

Correction :

```correction
```

**`nom_complet`**

<!-- champ ["nom_complet"] -->
> Activité et capacités des établissements de santé

Correction :

```correction
```

**`note`**

<!-- champ ["note"] -->
> Activité des établissements de santé en {annee} ({montant}), par activité, par secteur tarifaire et par catégorie d’établissement, d’après la statistique annuelle des établissements de santé (DREES). Ce périmètre compte des volumes, pas des euros : les dépenses des établissements se lisent dans la CSBM.

Correction :

```correction
```

**`sous_titre`**

<!-- champ ["sous_titre"] -->
> Qui soigne quoi : l’activité, en volumes, par secteur tarifaire et par catégorie d’établissement.

Correction :

```correction
```

**`indicateur`**

<!-- champ ["indicateur"] -->
> Activité et capacités

Correction :

```correction
```

### 2. Fenêtre « i » etablissements

<!-- relecture {"f":"data/textes.json","p":["bandeau","tuiles","etablissements"],"m":"dans_le_diagramme_a_valider"} -->
Emplacement : `data/textes.json` › `bandeau.tuiles.etablissements` (marque `dans_le_diagramme_a_valider`)

- [ ] validé

**`dans_le_diagramme`**

<!-- champ ["dans_le_diagramme"] -->
> De gauche à droite : l’activité, le secteur tarifaire (ex-DG ou ex-OQN), la catégorie d’établissements. La vue compte des volumes, au choix : journées, séjours, venues d’un jour, lits et places. Les dépenses des établissements se lisent dans la CSBM, en zoomant sur la famille « Établissements de santé » ; sa colonne « Modes de paiement » montre comment chaque secteur est payé.

Correction :

```correction
```

## Documentation

### 3. Guide d’utilisation : paragraphe n° 1 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"7c0c8646"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 1 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>Établissements.</strong> La case « Établissements », dans le groupe « Par offreurs de soins », donne le nombre d’établissements de santé et leurs lits et places de l’année (statistique annuelle des établissements de santé de la DREES, France entière). Elle ouvre la vue de leur activité, qui dit qui soigne quoi : à gauche l’activité (médecine, chirurgie, obstétrique, soins médicaux et de réadaptation, psychiatrie, hospitalisation à domicile), au milieu le secteur tarifaire (tarifs publics, ex-DG, ou tarifs privés, ex-OQN), à droite les catégories d’établissements. Cette vue compte des volumes, pas des euros : « Compter en », à la place des filtres, propose les journées, les séjours, les venues d’un jour (ambulatoire, séances, hôpital de jour) ou les lits et places. Ces unités ne s’additionnent pas ; la fiche d’un bloc donne son volume et sa part dans chacune. L’hospitalisation à domicile n’est publiée qu’à partir de 2023. Les filtres et la comparaison d’années n’ont pas d’objet dans cette vue. Pour les dépenses, zoomer sur « Établissements de santé » dans la CSBM et ouvrir la colonne « Modes de paiement ».

Correction :

```correction
```

### 4. Guide d’utilisation : paragraphe n° 2 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"3ab8bfa4"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 2 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>Tous les établissements.</strong> La colonne s’ouvre aussi dans le zoom sur « Établissements de santé » et sur « Hôpitaux publics ». Pour l’ensemble des établissements, une liste commune réunit les modes des deux secteurs tarifaires, et montre ce qui les sépare : les honoraires des praticiens sont payés en plus du tarif dans les cliniques, et compris dans le tarif des hôpitaux publics. Zoomer sur une catégorie rend le détail de ses propres modes.

Correction :

```correction
```

## Autres textes

### 5. data/nomenclature.json › modes_communs.0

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
> Somme des modes de chaque type d’établissement rangés sous ce mode commun, financeur par financeur. Secteur ex-DG (hôpitaux publics et privé non lucratif aux tarifs publics) : structure des financements 2024 de l’Assurance maladie, appliquée à toutes les années et à tous ses établissements. Secteur ex-OQN (cliniques) : montants publiés par la DREES.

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
> Financement de la psychiatrie : dotations du modèle de 2022, communes aux deux secteurs.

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
> Financement mixte des soins médicaux et de réadaptation depuis juillet 2023 : séjours, dotation populationnelle, plateaux techniques spécialisés et missions d’intérêt général.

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
> Honoraires des praticiens libéraux exerçant en clinique, rémunérations contractuelles et prise en charge de leurs cotisations. Les tarifs ex-OQN ne les comprennent pas ; les tarifs ex-DG couvrent les médecins, salariés de l’établissement.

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
> Part des soins des hôpitaux publics et du privé non lucratif aux tarifs publics payée par les patients, les complémentaires, l’État et les collectivités : la source ne la répartit pas entre les modes de paiement.

Correction :

```correction
```

### 6. data/nomenclature.json › modes_communs.1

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

### 7. data/nomenclature.json › activite_etablissements

<!-- relecture {"f":"data/nomenclature.json","p":["activite_etablissements"],"m":"a_valider"} -->
Emplacement : `data/nomenclature.json` › `activite_etablissements` (marque `a_valider`)

- [ ] validé

**`note`**

<!-- champ ["note"] -->
> Périmètre « Établissements » (version 0.90) : l’activité et les capacités des établissements de santé, en volumes, par activité, secteur tarifaire et catégorie (src/activite.js). Chiffres : data/reperes.json, « activite_hospitaliere ».

Correction :

```correction
```

**`unites.0.libelle`**

<!-- champ ["unites",0,"libelle"] -->
> Journées

Correction :

```correction
```

**`unites.0.nom`**

<!-- champ ["unites",0,"nom"] -->
> journées

Correction :

```correction
```

**`unites.0.de`**

<!-- champ ["unites",0,"de"] -->
> des journées

Correction :

```correction
```

**`unites.0.titre`**

<!-- champ ["unites",0,"titre"] -->
> Journées à temps complet et à domicile

Correction :

```correction
```

**`unites.0.description`**

<!-- champ ["unites",0,"description"] -->
> Journées d’hospitalisation à temps complet en médecine, chirurgie, obstétrique, en soins médicaux et de réadaptation et en psychiatrie, et journées d’hospitalisation à domicile. L’hospitalisation à domicile n’est publiée dans cette source qu’à partir de 2023.

Correction :

```correction
```

**`unites.1.libelle`**

<!-- champ ["unites",1,"libelle"] -->
> Séjours

Correction :

```correction
```

**`unites.1.nom`**

<!-- champ ["unites",1,"nom"] -->
> séjours

Correction :

```correction
```

**`unites.1.de`**

<!-- champ ["unites",1,"de"] -->
> des séjours

Correction :

```correction
```

**`unites.1.titre`**

<!-- champ ["unites",1,"titre"] -->
> Séjours à temps complet et à domicile

Correction :

```correction
```

**`unites.1.description`**

<!-- champ ["unites",1,"description"] -->
> Séjours d’hospitalisation à temps complet, y compris ceux de moins d’une nuit déclarés comme tels en médecine, chirurgie, obstétrique, et séjours d’hospitalisation à domicile. Un séjour de réadaptation ou de psychiatrie dure bien plus longtemps qu’un séjour de médecine ou de chirurgie : comparer aussi avec les journées.

Correction :

```correction
```

**`unites.2.libelle`**

<!-- champ ["unites",2,"libelle"] -->
> Venues d’un jour

Correction :

```correction
```

**`unites.2.de`**

<!-- champ ["unites",2,"de"] -->
> des venues d’un jour

Correction :

```correction
```

**`unites.2.titre`**

<!-- champ ["unites",2,"titre"] -->
> Venues d’un jour : ambulatoire, séances, hôpital de jour

Correction :

```correction
```

**`unites.2.description`**

<!-- champ ["unites",2,"description"] -->
> Prises en charge sans nuit : hospitalisation partielle et chirurgie ambulatoire en médecine, chirurgie, obstétrique, séances (dialyse, chimiothérapie, radiothérapie…), journées partielles de réadaptation, venues en hôpital de jour ou de nuit en psychiatrie. Les consultations externes n’y sont pas.

Correction :

```correction
```

**`unites.3.libelle`**

<!-- champ ["unites",3,"libelle"] -->
> Lits et places

Correction :

```correction
```

**`unites.3.nom`**

<!-- champ ["unites",3,"nom"] -->
> lits et places

Correction :

```correction
```

**`unites.3.de`**

<!-- champ ["unites",3,"de"] -->
> des lits et places

Correction :

```correction
```

**`unites.3.titre`**

<!-- champ ["unites",3,"titre"] -->
> Lits et places au 31 décembre

Correction :

```correction
```

**`unites.3.description`**

<!-- champ ["unites",3,"description"] -->
> Capacités installées au 31 décembre : lits d’hospitalisation à temps complet et places d’hospitalisation partielle, lits de soins de longue durée. Les capacités d’hospitalisation à domicile ne sont pas reprises.

Correction :

```correction
```

**`activites.0.libelle`**

<!-- champ ["activites",0,"libelle"] -->
> Médecine, chirurgie, obstétrique

Correction :

```correction
```

**`activites.0.court`**

<!-- champ ["activites",0,"court"] -->
> MCO

Correction :

```correction
```

**`activites.0.libelles.venues`**

<!-- champ ["activites",0,"libelles","venues"] -->
> MCO en ambulatoire

Correction :

```correction
```

**`activites.0.definition`**

<!-- champ ["activites",0,"definition"] -->
> Soins de courte durée : séjours de médecine, de chirurgie, d’obstétrique et d’odontologie.

Correction :

```correction
```

**`activites.1.libelle`**

<!-- champ ["activites",1,"libelle"] -->
> Séances

Correction :

```correction
```

**`activites.1.court`**

<!-- champ ["activites",1,"court"] -->
> Séances

Correction :

```correction
```

**`activites.1.definition`**

<!-- champ ["activites",1,"definition"] -->
> Traitements répétés, sans nuit, comptés chacun pour une séance : dialyse, chimiothérapie, radiothérapie, transfusion.

Correction :

```correction
```

**`activites.2.libelle`**

<!-- champ ["activites",2,"libelle"] -->
> Soins médicaux et de réadaptation

Correction :

```correction
```

**`activites.2.court`**

<!-- champ ["activites",2,"court"] -->
> SMR

Correction :

```correction
```

**`activites.2.definition`**

<!-- champ ["activites",2,"definition"] -->
> Rééducation, réadaptation et suites de soins après une maladie ou une intervention ; anciennement soins de suite et de réadaptation (SSR).

Correction :

```correction
```

**`activites.3.libelle`**

<!-- champ ["activites",3,"libelle"] -->
> Psychiatrie

Correction :

```correction
```

**`activites.3.court`**

<!-- champ ["activites",3,"court"] -->
> Psychiatrie

Correction :

```correction
```

**`activites.3.definition`**

<!-- champ ["activites",3,"definition"] -->
> Prise en charge hospitalière des troubles psychiques, à temps complet ou partiel. Les soins ambulatoires des centres médico-psychologiques n’y sont pas.

Correction :

```correction
```

**`activites.4.libelle`**

<!-- champ ["activites",4,"libelle"] -->
> Hospitalisation à domicile

Correction :

```correction
```

**`activites.4.court`**

<!-- champ ["activites",4,"court"] -->
> HAD

Correction :

```correction
```

**`activites.4.definition`**

<!-- champ ["activites",4,"definition"] -->
> Soins hospitaliers donnés au domicile du patient ou dans son établissement d’hébergement.

Correction :

```correction
```

**`activites.5.libelle`**

<!-- champ ["activites",5,"libelle"] -->
> Soins de longue durée

Correction :

```correction
```

**`activites.5.court`**

<!-- champ ["activites",5,"court"] -->
> USLD

Correction :

```correction
```

**`activites.5.definition`**

<!-- champ ["activites",5,"definition"] -->
> Unités de soins de longue durée, pour des personnes âgées très dépendantes dont l’état demande une surveillance médicale constante. Leurs dépenses sont hors de la CSBM.

Correction :

```correction
```

**`tarifs.0.libelle`**

<!-- champ ["tarifs",0,"libelle"] -->
> Tarifs publics (ex-DG)

Correction :

```correction
```

**`tarifs.1.libelle`**

<!-- champ ["tarifs",1,"libelle"] -->
> Tarifs privés (ex-OQN)

Correction :

```correction
```

**`tarifs.1.court`**

<!-- champ ["tarifs",1,"court"] -->
> Ex-OQN

Correction :

```correction
```

**`categories.0.libelle`**

<!-- champ ["categories",0,"libelle"] -->
> Centres hospitaliers

Correction :

```correction
```

**`categories.0.court`**

<!-- champ ["categories",0,"court"] -->
> Centres hospitaliers

Correction :

```correction
```

**`categories.0.texte`**

<!-- champ ["categories",0,"texte"] -->
> Établissements publics de santé autres que les CHU et CHR : centres hospitaliers, y compris spécialisés en psychiatrie, et anciens hôpitaux locaux.

Correction :

```correction
```

**`categories.1.libelle`**

<!-- champ ["categories",1,"libelle"] -->
> CHU et CHR

Correction :

```correction
```

**`categories.1.court`**

<!-- champ ["categories",1,"court"] -->
> CHU et CHR

Correction :

```correction
```

**`categories.1.texte`**

<!-- champ ["categories",1,"texte"] -->
> Centres hospitaliers régionaux et universitaires : hôpitaux publics de recours, d’enseignement et de recherche.

Correction :

```correction
```

**`categories.2.libelle`**

<!-- champ ["categories",2,"libelle"] -->
> Non lucratif aux tarifs publics

Correction :

```correction
```

**`categories.2.court`**

<!-- champ ["categories",2,"court"] -->
> Non lucratif, ex-DG

Correction :

```correction
```

**`categories.2.texte`**

<!-- champ ["categories",2,"texte"] -->
> Privés non lucratifs financés comme les hôpitaux publics, surtout des ESPIC, hors centres de lutte contre le cancer.

Correction :

```correction
```

**`categories.3.libelle`**

<!-- champ ["categories",3,"libelle"] -->
> Centres de lutte contre le cancer

Correction :

```correction
```

**`categories.3.court`**

<!-- champ ["categories",3,"court"] -->
> CLCC

Correction :

```correction
```

**`categories.4.libelle`**

<!-- champ ["categories",4,"libelle"] -->
> Non lucratif aux tarifs privés

Correction :

```correction
```

**`categories.4.court`**

<!-- champ ["categories",4,"court"] -->
> Non lucratif, ex-OQN

Correction :

```correction
```

**`categories.4.texte`**

<!-- champ ["categories",4,"texte"] -->
> Privés non lucratifs financés comme les cliniques : surtout des centres de dialyse et des structures d’hospitalisation à domicile.

Correction :

```correction
```

**`categories.5.libelle`**

<!-- champ ["categories",5,"libelle"] -->
> Cliniques à but lucratif

Correction :

```correction
```

**`categories.5.court`**

<!-- champ ["categories",5,"court"] -->
> Cliniques

Correction :

```correction
```

**`categories.5.texte`**

<!-- champ ["categories",5,"texte"] -->
> Établissements privés à but lucratif : c’est le sens courant du mot « cliniques ». Le site les range tous aux tarifs privés, comme les comptes de la santé, y compris les quelques établissements financés par dotation.

Correction :

```correction
```

