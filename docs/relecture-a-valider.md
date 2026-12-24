# Relecture des textes à valider

Document de relecture de la version 0.86.0, produit par `node outils/relecture.mjs --ecrire` à partir des marques du site (données `a_valider`, `libelle_a_valider`, `sous_titre_a_valider`, `<champ>_a_valider` ; pages `data-a-valider` et notes « texte provisoire »). 15 passages.

Mode d’emploi :

1. Pour valider un passage tel quel, cocher sa case : `- [x] validé`.
2. Pour le corriger, écrire le texte corrigé, en entier, dans le bloc « correction » du texte concerné, et cocher la case si le passage est validé après correction. Un bloc laissé vide ne change rien.
3. Appliquer : `node outils/appliquer-relecture.mjs`. Les corrections sont écrites à l’endroit exact (si le texte du site n’a pas changé depuis le document), puis les marques des passages validés sont retirées. Un passage non coché garde sa marque.
4. Régénérer le document (`node outils/relecture.mjs --ecrire`) conserve les cases et les corrections déjà remplies.

Les commentaires `<!-- relecture … -->` et `<!-- champ … -->` repèrent chaque passage : ne pas les modifier.

## Démo et thématiques

### 1. Démo générale, étape NaN : Démo générale

<!-- relecture {"f":"data/parcours.json","p":["parcours",0],"m":"resume_a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.0` (marque `resume_a_valider`)

- [ ] validé

**`resume`**

<!-- champ ["resume"] -->
> L’outil en treize vues : qui paie, qui est payé, la fiche d’un bloc, le zoom, l’ONDAM et ses écarts, la fenêtre d’un indicateur, les pathologies, les métiers, la comparaison d’années, la cartographie de l’offre, la recherche et le partage.

Correction :

```correction
```

### 2. Démo générale, étape 1 : Vue d’ensemble

<!-- relecture {"f":"data/parcours.json","p":["parcours",0,"etapes",0],"m":"texte_a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.0.etapes.0` (marque `texte_a_valider`)

- [ ] validé

**`texte`**

<!-- champ ["texte"] -->
> La consommation de soins et de biens médicaux (CSBM) atteint {csbm} en {annee}{provisoire}, soit environ {csbm_hab} par habitant et {csbm_pib} du PIB. Le diagramme se lit de gauche à droite : qui paie, qui soigne, à quoi sert l’argent. Plus un flux est épais, plus le montant est élevé ; les hachures signalent une estimation.

Correction :

```correction
```

### 3. Démo générale, étape 2 : Qui paie

<!-- relecture {"f":"data/parcours.json","p":["parcours",0,"etapes",1],"m":"texte_a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.0.etapes.1` (marque `texte_a_valider`)

- [ ] validé

**`texte`**

<!-- champ ["texte"] -->
> La Sécurité sociale, l’État et les collectivités financent {secu} de la CSBM ({secu_part}), les organismes complémentaires {amc} ({amc_part}) et les ménages {menages} ({menages_part}), c’est-à-dire le reste à charge. La Sécurité sociale est ici décomposée en régimes ; le régime général finance l’essentiel ({amo_rg}).

Correction :

```correction
```

### 4. Démo générale, étape 3 : Qui est payé, et à quoi sert l’argent

<!-- relecture {"f":"data/parcours.json","p":["parcours",0,"etapes",2],"m":"texte_a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.0.etapes.2` (marque `texte_a_valider`)

- [ ] validé

**`texte`**

<!-- champ ["texte"] -->
> Les hôpitaux publics reçoivent {hop_pub}, soit {hop_pub_part} de la CSBM ; les médecins libéraux {med} et les pharmacies {pharma}. Sur l’ensemble de la CSBM, {salaires} vont aux salaires, {revenus} aux revenus libéraux et {biens} aux achats de biens : cette colonne est estimée à partir des comptes des offreurs.

Correction :

```correction
```

### 5. Démo générale, étape 4 : La fiche d’un bloc

<!-- relecture {"f":"data/parcours.json","p":["parcours",0,"etapes",3],"m":"texte_a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.0.etapes.3` (marque `texte_a_valider`)

- [ ] validé

**`texte`**

<!-- champ ["texte"] -->
> Chaque bloc a sa fiche, rangée en onglets ; ici, les médecins libéraux ({med}). Les pictogrammes annoncent ce que chaque onglet contient : graphique, courbe ou tableau. Chaque montant porte son statut : officiel, calculé ou estimé.

Correction :

```correction
```

### 6. Démo générale, étape 5 : Zoomer sur un bloc

<!-- relecture {"f":"data/parcours.json","p":["parcours",0,"etapes",4],"m":"texte_a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.0.etapes.4` (marque `texte_a_valider`)

- [ ] validé

**`texte`**

<!-- champ ["texte"] -->
> Le zoom sur les médecins libéraux ne garde que leurs flux et les décompose : généralistes ({mg}) et spécialistes ({ms}), puis chaque spécialité. Une case les présente aussi par secteur conventionnel : secteur 1 ({med_s1}), secteur 2 avec Optam ({med_s2o}) ou sans ({med_s2n}), estimés.

Correction :

```correction
```

### 7. Démo générale, étape 6 : L’ONDAM et ses écarts

<!-- relecture {"f":"data/parcours.json","p":["parcours",0,"etapes",5],"m":"texte_a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.0.etapes.5` (marque `texte_a_valider`)

- [ ] validé

**`texte`**

<!-- champ ["texte"] -->
> L’ONDAM réalisé ({ondam}) suit les dépenses des régimes obligatoires d’assurance maladie : il comprend des postes absents de la CSBM, comme les indemnités journalières ({ij}). Chaque écart est affiché sous son nom et expliqué dans « Écarts et incohérences ». La dépense courante au sens international (DCSi, {dcsi}) est plus large encore.

Correction :

```correction
```

### 8. Démo générale, étape 7 : La fenêtre d’un indicateur

<!-- relecture {"f":"data/parcours.json","p":["parcours",0,"etapes",6],"m":"texte_a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.0.etapes.6` (marque `texte_a_valider`)

- [ ] validé

**`texte`**

<!-- champ ["texte"] -->
> Le « i » de chaque indicateur ouvre sa fenêtre : ce qu’il comprend, ses graphiques, son évolution, ses sources. Ici, l’ONDAM depuis {annee_debut}, en courbe et en tableau, jusqu’à {ondam} en {annee}. La liste des indicateurs mène aux autres, dont le reste à charge, les importations et les établissements.

Correction :

```correction
```

### 9. Démo générale, étape 8 : Les dépenses par pathologie

<!-- relecture {"f":"data/parcours.json","p":["parcours",0,"etapes",7],"m":"texte_a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.0.etapes.7` (marque `texte_a_valider`)

- [ ] validé

**`texte`**

<!-- champ ["texte"] -->
> La cartographie de l’Assurance Maladie répartit {patho_total} de dépenses remboursées en {annee_patho} entre groupes de pathologies : {patho_tete} en représentent {patho_tete_part}. Son champ diffère de celui de la CSBM et de l’ONDAM : ses montants ne s’additionnent pas aux leurs.

Correction :

```correction
```

### 10. Démo générale, étape 9 : La rémunération par métier

<!-- relecture {"f":"data/parcours.json","p":["parcours",0,"etapes",8],"m":"texte_a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.0.etapes.8` (marque `texte_a_valider`)

- [ ] validé

**`texte`**

<!-- champ ["texte"] -->
> Cette vue répartit par métier les salaires bruts et les revenus libéraux issus de la CSBM, soit {prof_total}, que le professionnel exerce à l’hôpital, en clinique ou en ville. Une partie de cette répartition est estimée.

Correction :

```correction
```

### 11. Démo générale, étape 10 : Comparer deux années

<!-- relecture {"f":"data/parcours.json","p":["parcours",0,"etapes",9],"m":"texte_a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.0.etapes.9` (marque `texte_a_valider`)

- [ ] validé

**`texte`**

<!-- champ ["texte"] -->
> Entre {annee_debut} et {annee}, la CSBM passe de {csbm_debut} à {csbm}, soit {evol_csbm_pct} en euros courants. L’écart de chaque poste s’affiche entre parenthèses, et la couleur des flux dit s’il croît plus ou moins vite que les prix.

Correction :

```correction
```

### 12. Démo générale, étape 11 : La cartographie de l’offre

<!-- relecture {"f":"data/parcours.json","p":["parcours",0,"etapes",10],"m":"texte_a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.0.etapes.10` (marque `texte_a_valider`)

- [ ] validé

**`texte`**

<!-- champ ["texte"] -->
> Cette page montre où exercent les professionnels de santé et où se trouvent les établissements, par département ou par région : effectifs, densité, lits et places, et leur évolution. Ce sont des personnes et des capacités, pas des montants.

Correction :

```correction
```

### 13. Démo générale, étape 12 : Chercher, ou suivre un thème

<!-- relecture {"f":"data/parcours.json","p":["parcours",0,"etapes",11],"m":"texte_a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.0.etapes.11` (marque `texte_a_valider`)

- [ ] validé

**`texte`**

<!-- champ ["texte"] -->
> « Explorer » cherche un financeur, une profession, un organisme ou une question, et y répond avec les données : par exemple, que reste-t-il à la charge des ménages ? {menages} en {annee}. Juste à côté, « Thèmes » propose des parcours commentés : ONDAM, médecins, hôpital, pathologies, destinations, fonctionnalités.

Correction :

```correction
```

### 14. Démo générale, étape 13 : Partager et vérifier

<!-- relecture {"f":"data/parcours.json","p":["parcours",0,"etapes",12],"m":"texte_a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.0.etapes.12` (marque `texte_a_valider`)

- [ ] validé

**`texte`**

<!-- champ ["texte"] -->
> Chaque vue a son lien, qui rouvre exactement ce que vous voyez : ici, {csbm} en {annee}. Les pages de documentation donnent les sources, les méthodes et ce qui ne se rapproche pas. À vous de jouer : « Explorer » pour une recherche, « Thèmes » pour un parcours.

Correction :

```correction
```

## Documentation

### 15. Guide d’utilisation : paragraphe n° 1 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"b0ba3e72"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 1 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>Pictogrammes des onglets.</strong> Dans la fiche et dans les fenêtres « i », de petits pictogrammes annoncent ce que chaque onglet contient : carte, courbe, graphique, schéma ou tableau ; le survol en donne le nom. Un onglet sans pictogramme ne contient que du texte. Les données repliées sous un graphique (« Voir les données ») ne sont pas signalées.

Correction :

```correction
```

