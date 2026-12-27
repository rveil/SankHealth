# Relecture des textes à valider

Document de relecture de la version 0.89.0, produit par `node outils/relecture.mjs --ecrire` à partir des marques du site (données `a_valider`, `libelle_a_valider`, `sous_titre_a_valider`, `<champ>_a_valider` ; pages `data-a-valider` et notes « texte provisoire »). 9 passages.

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
> Financement des établissements de santé

Correction :

```correction
```

**`note`**

<!-- champ ["note"] -->
> Comment les établissements de santé sont payés ({montant} en {annee}, soit {part} de la CSBM) : qui paie, dans quel secteur tarifaire, pour quelle activité et selon quelle règle. Mêmes montants que la famille « Établissements de santé » de la CSBM. La structure du secteur ex-DG est une estimation : celle des financements 2024 de l’Assurance maladie, appliquée à toutes les années.

Correction :

```correction
```

**`sous_titre`**

<!-- champ ["sous_titre"] -->
> Comment ils sont payés : secteur tarifaire, activité et règle de paiement.

Correction :

```correction
```

**`indicateur`**

<!-- champ ["indicateur"] -->
> Financement

Correction :

```correction
```

### 2. Fenêtre « i » etablissements

<!-- relecture {"f":"data/textes.json","p":["bandeau","tuiles","etablissements"],"m":"dans_le_diagramme_a_valider"} -->
Emplacement : `data/textes.json` › `bandeau.tuiles.etablissements` (marque `dans_le_diagramme_a_valider`)

- [ ] validé

**`dans_le_diagramme`**

<!-- champ ["dans_le_diagramme"] -->
> De gauche à droite : les financeurs, le secteur tarifaire (ex-DG ou ex-OQN), l’activité et la règle de paiement. Les montants sont ceux de la famille « Établissements de santé » de la CSBM. L’activité en volumes (journées, séjours, venues, lits et places) est dans la rubrique « Activité » de cette fenêtre.

Correction :

```correction
```

### 3. Fenêtre « i » etablissements, activite

<!-- relecture {"f":"data/textes.json","p":["bandeau","tuiles","etablissements","activite"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `bandeau.tuiles.etablissements.activite` (marque `a_valider`)

- [ ] validé

**`compter`**

<!-- champ ["compter"] -->
> Compter en

Correction :

```correction
```

**`titre`**

<!-- champ ["titre"] -->
> Part du secteur ex-OQN : {part} pour « {activite} », {part_min} pour « {activite_min} »

Correction :

```correction
```

**`lecture`**

<!-- champ ["lecture"] -->
> En {annee}, répartition de chaque activité entre les catégories d’établissements ; à droite, le volume total.

Correction :

```correction
```

**`absentes`**

<!-- champ ["absentes"] -->
> {activites} : non publié pour {annee}.

Correction :

```correction
```

**`evolution_titre`**

<!-- champ ["evolution_titre"] -->
> Évolution de l’activité par secteur tarifaire, {debut}-{fin}

Correction :

```correction
```

**`evolution_lecture`**

<!-- champ ["evolution_lecture"] -->
> Chaque activité a sa propre échelle, depuis zéro. À droite, le dernier volume et son évolution depuis le premier point.

Correction :

```correction
```

**`tableaux`**

<!-- champ ["tableaux"] -->
> Tous les indicateurs de la source, par activité

Correction :

```correction
```

## Documentation

### 4. Guide d’utilisation : paragraphe n° 1 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"e77f06b6"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 1 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>Établissements.</strong> La case « Établissements », dans le groupe « Par offreurs de soins », ouvre la vue du financement des établissements de santé : qui paie, dans quel secteur tarifaire (tarifs publics, ex-DG, ou tarifs privés, ex-OQN), pour quelle activité (médecine, chirurgie, obstétrique, réadaptation, psychiatrie…) et selon quelle règle (tarifs des séjours, dotations, honoraires en plus du tarif, produits en sus…). Les montants sont ceux de la famille « Établissements de santé » de la CSBM ; la couleur des flux suit le secteur tarifaire. La structure du secteur ex-DG est estimée : celle des financements de 2024, appliquée à toutes les années. Les filtres n’ont pas d’objet dans cette vue : zoomer sur un bloc n’en garde que les flux.

Correction :

```correction
```

### 5. Guide d’utilisation : paragraphe n° 2 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"9036113d"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 2 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>Tous les établissements.</strong> Dans le zoom sur « Établissements de santé », la colonne s’appelle « Activités » : médecine, chirurgie, obstétrique (avec l’hospitalisation à domicile et la dialyse), réadaptation, psychiatrie, praticiens libéraux en clinique. Un zoom de plus, sur un type d’établissement, montre ses modes de paiement. La vue « Établissements » croise les deux avec le secteur tarifaire.

Correction :

```correction
```

## Autres textes

### 6. data/nomenclature.json › modes_communs.0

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

**`modes.0.libelle`**

<!-- champ ["modes",0,"libelle"] -->
> Médecine, chirurgie, obstétrique, HAD et dialyse

Correction :

```correction
```

**`modes.0.court`**

<!-- champ ["modes",0,"court"] -->
> MCO, HAD, dialyse

Correction :

```correction
```

**`modes.0.description`**

<!-- champ ["modes",0,"description"] -->
> Séjours, séances, consultations externes, produits en sus, dotations et forfaits de médecine, chirurgie, obstétrique, avec l’hospitalisation à domicile et la dialyse : la source ne les sépare pas pour les hôpitaux publics. L’incitation à la qualité, commune à toutes les activités, y est comptée.

Correction :

```correction
```

**`modes.1.libelle`**

<!-- champ ["modes",1,"libelle"] -->
> Soins médicaux et de réadaptation

Correction :

```correction
```

**`modes.1.court`**

<!-- champ ["modes",1,"court"] -->
> SMR

Correction :

```correction
```

**`modes.1.description`**

<!-- champ ["modes",1,"description"] -->
> Rééducation, réadaptation et suites de soins (anciennement SSR) : séjours, dotation populationnelle, plateaux techniques spécialisés et missions d’intérêt général.

Correction :

```correction
```

**`modes.2.libelle`**

<!-- champ ["modes",2,"libelle"] -->
> Psychiatrie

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
> Prise en charge hospitalière des troubles psychiques, financée par les dotations du modèle de 2022, communes aux deux secteurs tarifaires.

Correction :

```correction
```

**`modes.3.libelle`**

<!-- champ ["modes",3,"libelle"] -->
> Praticiens libéraux en clinique

Correction :

```correction
```

**`modes.3.court`**

<!-- champ ["modes",3,"court"] -->
> Praticiens en clinique

Correction :

```correction
```

**`modes.3.description`**

<!-- champ ["modes",3,"description"] -->
> Honoraires des praticiens libéraux exerçant en clinique, rémunérations contractuelles et prise en charge de leurs cotisations, toutes activités confondues : la source ne les répartit pas. À l’hôpital public, les médecins sont salariés : leur rémunération est comprise dans les autres activités.

Correction :

```correction
```

**`modes.4.libelle`**

<!-- champ ["modes",4,"libelle"] -->
> Cures thermales

Correction :

```correction
```

**`modes.4.court`**

<!-- champ ["modes",4,"court"] -->
> Cures thermales

Correction :

```correction
```

**`modes.4.description`**

<!-- champ ["modes",4,"description"] -->
> Forfaits de surveillance médicale et de soins thermaux.

Correction :

```correction
```

**`modes.5.libelle`**

<!-- champ ["modes",5,"libelle"] -->
> Patients, complémentaires et État (activité non connue)

Correction :

```correction
```

**`modes.5.court`**

<!-- champ ["modes",5,"court"] -->
> Activité non connue

Correction :

```correction
```

**`modes.5.description`**

<!-- champ ["modes",5,"description"] -->
> Part des soins des hôpitaux publics et du privé non lucratif aux tarifs publics payée par les patients, les complémentaires, l’État et les collectivités : la source ne la répartit pas entre les activités.

Correction :

```correction
```

### 7. data/nomenclature.json › modes_communs.1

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

### 8. data/nomenclature.json › activite_etablissements

<!-- relecture {"f":"data/nomenclature.json","p":["activite_etablissements"],"m":"a_valider"} -->
Emplacement : `data/nomenclature.json` › `activite_etablissements` (marque `a_valider`)

- [ ] validé

**`note`**

<!-- champ ["note"] -->
> Onglet « Activité » de la fenêtre des établissements : unités, activités et catégories des graphiques (src/activite.js). Chiffres : data/reperes.json, « activite_hospitaliere ».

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

**`unites.0.titre`**

<!-- champ ["unites",0,"titre"] -->
> Journées à temps complet et à domicile

Correction :

```correction
```

**`unites.0.description`**

<!-- champ ["unites",0,"description"] -->
> Journées d’hospitalisation à temps complet, et journées d’hospitalisation à domicile.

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

**`unites.1.titre`**

<!-- champ ["unites",1,"titre"] -->
> Séjours à temps complet et à domicile

Correction :

```correction
```

**`unites.1.description`**

<!-- champ ["unites",1,"description"] -->
> Séjours d’hospitalisation à temps complet, et séjours d’hospitalisation à domicile. Un séjour de réadaptation ou de psychiatrie dure bien plus longtemps qu’un séjour de médecine ou de chirurgie.

Correction :

```correction
```

**`unites.2.libelle`**

<!-- champ ["unites",2,"libelle"] -->
> Venues d’un jour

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
> Prises en charge sans nuit : hospitalisation partielle et chirurgie ambulatoire, séances (dialyse, chimiothérapie, radiothérapie…), journées partielles de réadaptation, hôpital de jour ou de nuit en psychiatrie. Les consultations externes n’y sont pas.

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

**`unites.3.titre`**

<!-- champ ["unites",3,"titre"] -->
> Lits et places au 31 décembre

Correction :

```correction
```

**`unites.3.description`**

<!-- champ ["unites",3,"description"] -->
> Lits d’hospitalisation à temps complet et places d’hospitalisation partielle installés, lits de soins de longue durée. Les capacités d’hospitalisation à domicile ne sont pas reprises.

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
> MCO, ambulatoire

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

**`activites.1.rupture.texte`**

<!-- champ ["activites",1,"rupture","texte"] -->
> Séances du secteur ex-OQN : dans cette source, les établissements non lucratifs, surtout des centres de dialyse, ne déclarent presque plus de séances après 2023. C’est vraisemblablement une rupture de déclaration, et non une baisse d’activité ; la part de ce secteur est sous-estimée depuis.

Correction :

```correction
```

**`activites.2.libelle`**

<!-- champ ["activites",2,"libelle"] -->
> Réadaptation (SMR)

Correction :

```correction
```

**`activites.2.court`**

<!-- champ ["activites",2,"court"] -->
> SMR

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

**`activites.5.libelle`**

<!-- champ ["activites",5,"libelle"] -->
> Soins de longue durée

Correction :

```correction
```

**`activites.5.court`**

<!-- champ ["activites",5,"court"] -->
> Longue durée

Correction :

```correction
```

**`categories.0.libelle`**

<!-- champ ["categories",0,"libelle"] -->
> Hôpitaux publics

Correction :

```correction
```

**`categories.1.libelle`**

<!-- champ ["categories",1,"libelle"] -->
> Privé non lucratif, ex-DG

Correction :

```correction
```

**`categories.2.libelle`**

<!-- champ ["categories",2,"libelle"] -->
> Privé non lucratif, ex-OQN

Correction :

```correction
```

**`categories.3.libelle`**

<!-- champ ["categories",3,"libelle"] -->
> Cliniques à but lucratif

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

### 9. data/nomenclature.json › etablissements_flux

<!-- relecture {"f":"data/nomenclature.json","p":["etablissements_flux"],"m":"a_valider"} -->
Emplacement : `data/nomenclature.json` › `etablissements_flux` (marque `a_valider`)

- [ ] validé

**`note`**

<!-- champ ["note"] -->
> Périmètre « Établissements » (version 0.90, src/etablissements-flux.js) : chaque mode de paiement (data/consommation.json, modes_remuneration) est rangé dans une activité et une règle de paiement, par secteur tarifaire.

Correction :

```correction
```

**`secteurs.0.libelle`**

<!-- champ ["secteurs",0,"libelle"] -->
> Tarifs publics (ex-DG)

Correction :

```correction
```

**`secteurs.0.definition`**

<!-- champ ["secteurs",0,"definition"] -->
> Échelle tarifaire des hôpitaux publics et de la plupart des établissements privés non lucratifs. Le tarif d’un séjour y comprend la rémunération des médecins, salariés. Le nom vient de la dotation globale, qui les finançait avant la tarification à l’activité.

Correction :

```correction
```

**`secteurs.1.libelle`**

<!-- champ ["secteurs",1,"libelle"] -->
> Tarifs privés (ex-OQN)

Correction :

```correction
```

**`secteurs.1.court`**

<!-- champ ["secteurs",1,"court"] -->
> Ex-OQN

Correction :

```correction
```

**`secteurs.1.definition`**

<!-- champ ["secteurs",1,"definition"] -->
> Échelle tarifaire des cliniques à but lucratif et des autres établissements privés non lucratifs. Les honoraires des médecins libéraux y sont facturés en plus du tarif du séjour. Le nom vient de l’objectif quantifié national, l’enveloppe qui encadrait leurs dépenses avant la tarification à l’activité.

Correction :

```correction
```

**`activites.0.libelle`**

<!-- champ ["activites",0,"libelle"] -->
> MCO, HAD et dialyse

Correction :

```correction
```

**`activites.0.court`**

<!-- champ ["activites",0,"court"] -->
> MCO, HAD, dialyse

Correction :

```correction
```

**`activites.0.definition`**

<!-- champ ["activites",0,"definition"] -->
> Médecine, chirurgie, obstétrique, avec l’hospitalisation à domicile et la dialyse : la source ne les sépare pas pour le secteur ex-DG.

Correction :

```correction
```

**`activites.1.libelle`**

<!-- champ ["activites",1,"libelle"] -->
> Réadaptation (SMR)

Correction :

```correction
```

**`activites.1.court`**

<!-- champ ["activites",1,"court"] -->
> SMR

Correction :

```correction
```

**`activites.1.definition`**

<!-- champ ["activites",1,"definition"] -->
> Soins médicaux et de réadaptation : rééducation, réadaptation et suites de soins, anciennement soins de suite et de réadaptation (SSR).

Correction :

```correction
```

**`activites.2.libelle`**

<!-- champ ["activites",2,"libelle"] -->
> Psychiatrie

Correction :

```correction
```

**`activites.2.court`**

<!-- champ ["activites",2,"court"] -->
> Psychiatrie

Correction :

```correction
```

**`activites.2.definition`**

<!-- champ ["activites",2,"definition"] -->
> Prise en charge hospitalière des troubles psychiques, à temps complet ou partiel.

Correction :

```correction
```

**`activites.3.libelle`**

<!-- champ ["activites",3,"libelle"] -->
> Praticiens libéraux

Correction :

```correction
```

**`activites.3.court`**

<!-- champ ["activites",3,"court"] -->
> Praticiens libéraux

Correction :

```correction
```

**`activites.3.definition`**

<!-- champ ["activites",3,"definition"] -->
> Praticiens libéraux exerçant en clinique, toutes activités confondues : la source ne répartit pas leurs honoraires entre les activités. Dans le secteur ex-DG, les médecins sont salariés et leur rémunération est comprise dans les autres activités.

Correction :

```correction
```

**`activites.4.libelle`**

<!-- champ ["activites",4,"libelle"] -->
> Cures thermales

Correction :

```correction
```

**`activites.4.court`**

<!-- champ ["activites",4,"court"] -->
> Cures

Correction :

```correction
```

**`activites.4.definition`**

<!-- champ ["activites",4,"definition"] -->
> Soins thermaux et leur surveillance médicale.

Correction :

```correction
```

**`activites.5.libelle`**

<!-- champ ["activites",5,"libelle"] -->
> Activité non connue

Correction :

```correction
```

**`activites.5.court`**

<!-- champ ["activites",5,"court"] -->
> Non connue

Correction :

```correction
```

**`activites.5.definition`**

<!-- champ ["activites",5,"definition"] -->
> Part des soins du secteur ex-DG payée par les patients, les complémentaires, l’État et les collectivités : la source ne la répartit ni par activité ni par règle de paiement.

Correction :

```correction
```

**`regles.0.libelle`**

<!-- champ ["regles",0,"libelle"] -->
> Tarifs des séjours

Correction :

```correction
```

**`regles.0.court`**

<!-- champ ["regles",0,"court"] -->
> Tarifs des séjours

Correction :

```correction
```

**`regles.0.definition`**

<!-- champ ["regles",0,"definition"] -->
> Prix fixé par séjour ou par séance, selon le groupe homogène du patient : la tarification à l’activité. Dans le secteur ex-OQN, ce montant comprend aussi les dotations et forfaits annuels de médecine, chirurgie, obstétrique, que la source ne sépare pas.

Correction :

```correction
```

**`regles.1.libelle`**

<!-- champ ["regles",1,"libelle"] -->
> Honoraires en plus du tarif

Correction :

```correction
```

**`regles.1.court`**

<!-- champ ["regles",1,"court"] -->
> Honoraires

Correction :

```correction
```

**`regles.1.definition`**

<!-- champ ["regles",1,"definition"] -->
> Honoraires des praticiens libéraux, dépassements compris, rémunérations contractuelles et prise en charge de leurs cotisations. Ils s’ajoutent au tarif du séjour dans le secteur ex-OQN.

Correction :

```correction
```

**`regles.2.libelle`**

<!-- champ ["regles",2,"libelle"] -->
> Produits en sus

Correction :

```correction
```

**`regles.2.court`**

<!-- champ ["regles",2,"court"] -->
> Produits en sus

Correction :

```correction
```

**`regles.2.definition`**

<!-- champ ["regles",2,"definition"] -->
> Médicaments et dispositifs médicaux coûteux, remboursés en plus du tarif du séjour, nets des remises des laboratoires.

Correction :

```correction
```

**`regles.3.libelle`**

<!-- champ ["regles",3,"libelle"] -->
> Consultations externes

Correction :

```correction
```

**`regles.3.court`**

<!-- champ ["regles",3,"court"] -->
> Consultations externes

Correction :

```correction
```

**`regles.3.definition`**

<!-- champ ["regles",3,"definition"] -->
> Consultations et actes sans hospitalisation, facturés à l’acte. Dans le secteur ex-OQN, ils sont payés aux praticiens, en honoraires.

Correction :

```correction
```

**`regles.4.libelle`**

<!-- champ ["regles",4,"libelle"] -->
> Séjours et dotations (SMR)

Correction :

```correction
```

**`regles.4.court`**

<!-- champ ["regles",4,"court"] -->
> Mixte (SMR)

Correction :

```correction
```

**`regles.4.definition`**

<!-- champ ["regles",4,"definition"] -->
> Financement propre aux soins médicaux et de réadaptation depuis juillet 2023 : une part au séjour, une part en dotations selon la population, les plateaux techniques et les missions d’intérêt général.

Correction :

```correction
```

**`regles.5.libelle`**

<!-- champ ["regles",5,"libelle"] -->
> Dotations et forfaits

Correction :

```correction
```

**`regles.5.court`**

<!-- champ ["regles",5,"court"] -->
> Dotations

Correction :

```correction
```

**`regles.5.definition`**

<!-- champ ["regles",5,"definition"] -->
> Montants versés sans lien direct avec le nombre de séjours : missions d’intérêt général, urgences, forfaits annuels, incitation à la qualité, et l’essentiel du financement de la psychiatrie.

Correction :

```correction
```

**`regles.6.libelle`**

<!-- champ ["regles",6,"libelle"] -->
> Forfaits de cure

Correction :

```correction
```

**`regles.6.court`**

<!-- champ ["regles",6,"court"] -->
> Forfaits de cure

Correction :

```correction
```

**`regles.6.definition`**

<!-- champ ["regles",6,"definition"] -->
> Forfaits de surveillance médicale et de soins thermaux.

Correction :

```correction
```

**`regles.7.libelle`**

<!-- champ ["regles",7,"libelle"] -->
> Règle non connue

Correction :

```correction
```

**`regles.7.court`**

<!-- champ ["regles",7,"court"] -->
> Non connue

Correction :

```correction
```

**`regles.7.definition`**

<!-- champ ["regles",7,"definition"] -->
> Ticket modérateur, forfait journalier, prestations aux patients non assurés et financements de l’État du secteur ex-DG : la source ne les rattache pas à une règle de paiement.

Correction :

```correction
```

