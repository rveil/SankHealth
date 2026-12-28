# Relecture des textes à valider

Document de relecture de la version 0.92.0, produit par `node outils/relecture.mjs --ecrire` à partir des marques du site (données `a_valider`, `libelle_a_valider`, `sous_titre_a_valider`, `<champ>_a_valider` ; pages `data-a-valider` et notes « texte provisoire »). 7 passages.

Mode d’emploi :

1. Pour valider un passage tel quel, cocher sa case : `- [x] validé`.
2. Pour le corriger, écrire le texte corrigé, en entier, dans le bloc « correction » du texte concerné, et cocher la case si le passage est validé après correction. Un bloc laissé vide ne change rien.
3. Appliquer : `node outils/appliquer-relecture.mjs`. Les corrections sont écrites à l’endroit exact (si le texte du site n’a pas changé depuis le document), puis les marques des passages validés sont retirées. Un passage non coché garde sa marque.
4. Régénérer le document (`node outils/relecture.mjs --ecrire`) conserve les cases et les corrections déjà remplies.

Les commentaires `<!-- relecture … -->` et `<!-- champ … -->` repèrent chaque passage : ne pas les modifier.

## Fiches des blocs

### 1. Fiche ecart_ondam_so_ville_reste : description

<!-- relecture {"f":"data/textes.json","p":["fiches","noeuds","ecart_ondam_so_ville_reste"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `fiches.noeuds.ecart_ondam_so_ville_reste` (marque `a_valider`)

- [ ] validé

**`texte`**

<!-- champ ["texte"] -->
> Part du sous-objectif « soins de ville » de l’ONDAM qui n’est pas une dépense de soins courante : les cotisations des praticiens que l’Assurance Maladie prend en charge, nettes de la taxe sur les complémentaires qu’elle reçoit, et les dépenses de crise sanitaire (dépistage, vaccination…), très élevées en 2021 et en 2022. Calculée : sous-objectif publié, moins les lignes publiées du détail des soins de ville (honoraires, biologie, transports, produits de santé nets, indemnités journalières).

Correction :

```correction
```

## Démo et thématiques

### 2. Pilotage de l’ONDAM, étape 3 : Les soins de ville

<!-- relecture {"f":"data/parcours.json","p":["parcours",1,"etapes",2],"m":"a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.1.etapes.2` (marque `a_valider`)

- [ ] validé

**`titre`**

<!-- champ ["titre"] -->
> Les soins de ville

Correction :

```correction
```

**`texte`**

<!-- champ ["texte"] -->
> Le sous-objectif des soins de ville représente {so_ville} ({so_ville_part} de l’ONDAM). Ses postes viennent du détail publié par la Commission des comptes de la sécurité sociale : honoraires, biologie, transports, produits de santé nets des remises, indemnités journalières. Le reste ({ecart_ville}) réunit les cotisations des praticiens prises en charge par l’Assurance Maladie et les dépenses de crise sanitaire.

Correction :

```correction
```

## Autres textes

### 3. data/textes.json › limites.points.4

<!-- relecture {"f":"data/textes.json","p":["limites","points",4],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `limites.points.4` (marque `a_valider`)

- [ ] validé

**`titre`**

<!-- champ ["titre"] -->
> ONDAM et DCSi

Correction :

```correction
```

**`texte`**

<!-- champ ["texte"] -->
> L’ONDAM affiché est le réalisé, non l’objectif voté ; 2021 et 2022 comprennent les dépenses liées à la crise sanitaire. Pour 2021 à 2023, le montant retenu est le constat publié à l’automne de l’année suivante, seul disponible par sous-objectif ; la série révisée ultérieurement par la Commission des comptes diffère de quelques dixièmes de milliard d’euros des montants affichés (les deux valeurs sont dans la note de chaque année de l’ONDAM). À l’intérieur des soins de ville, les postes prennent les montants publiés par la Commission des comptes, hors crise sanitaire (pour 2021, le constat de 2022 ramené d’un an avec les taux d’évolution publiés) ; les médicaments y sont nets des remises et de la clause de sauvegarde, à la différence de la CSBM. Seul le partage des honoraires entre médecins, autres praticiens et structures d’exercice coordonné est estimé, d’après les comptes de la santé ; les honoraires des praticiens libéraux exerçant en clinique y sont rangés avec ceux des médecins libéraux. Ce qui reste du sous-objectif est affiché à part (« Soins de ville hors CSBM » : cotisations des praticiens prises en charge par l’Assurance Maladie, nettes de la taxe sur les complémentaires, et dépenses de crise sanitaire). Le partage des établissements de santé entre publics et privés est estimé d’après les comptes de la santé. Quand les montants de la CSBM dépassent le sous-objectif (établissements de santé, depuis 2023), les postes en reçoivent leur part au prorata et le dépassement est dessiné comme un écart venu de la colonne des financeurs (« Déficit hospitalier et autres écarts ») : la CSBM compte les soins financés par le déficit des hôpitaux publics, l’ONDAM les seuls versements de l’assurance maladie ; les unités de soins de longue durée jouent en sens inverse. Quand les sous-objectifs publiés, arrondis, ne totalisent pas exactement l’ONDAM publié (2024), l’écart d’arrondi est affiché. L’objectif voté (loi de financement de l’année) et l’objectif rectifié (loi de financement suivante) sont comparés au réalisé au champ de l’année, tel que la Commission des comptes les présente : la base de l’objectif et le découpage des sous-objectifs changent d’une année à l’autre, si bien que les objectifs de deux années ne se comparent pas directement ; en 2021 et 2022, l’essentiel de l’écart à l’objectif initial tient aux dépenses de la crise sanitaire. Un poste plus fin qu’un sous-objectif n’a pas d’objectif voté propre. La DCSi comprend la CSBM, les soins de longue durée, la prévention et la gouvernance, mais pas les indemnités journalières.

Correction :

```correction
```

### 4. data/textes.json › limites.points.13

<!-- relecture {"f":"data/textes.json","p":["limites","points",13],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `limites.points.13` (marque `a_valider`)

- [ ] validé

**`titre`**

<!-- champ ["titre"] -->
> Comparaison d’années

Correction :

```correction
```

**`texte`**

<!-- champ ["texte"] -->
> Les écarts sont en euros courants, sans correction de l’inflation, entre deux années de l’édition 2026 des comptes de la santé ; la dernière année est provisoire. Les flux sont colorés selon qu’ils croissent plus vite, moins vite ou comme la référence entre les deux années. À quoi sert l’argent est estimé d’après les comptes d’entreprises et d’hôpitaux de chaque année : son évolution se lit avec réserve, et ses flux sont grisés quand une année reprend la structure de l’autre.

Correction :

```correction
```

### 5. data/textes.json › limites.points.14

<!-- relecture {"f":"data/textes.json","p":["limites","points",14],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `limites.points.14` (marque `a_valider`)

- [ ] validé

**`titre`**

<!-- champ ["titre"] -->
> Évolution des montants

Correction :

```correction
```

**`texte`**

<!-- champ ["texte"] -->
> Les séries (fiche) et le taux de croissance annuel moyen ne portent que sur les financeurs, les modes de financement, les offreurs et les agrégats : en aval, l’emploi de l’argent est une estimation, dont l’évolution n’est pas présentée. Euros courants, sans correction de l’inflation ; la période par défaut part de 2023, pour laisser de côté la crise de 2021 et 2022 ; la dernière année est provisoire et chaque édition des comptes de la santé révise les années antérieures. Le partage prix et volume est celui de la DREES, publié pour une partie seulement des postes : il vaut pour le poste de la DREES, qu’un nœud peut ne couvrir qu’en partie ; ailleurs, rien n’est estimé. Le repère « si la dépense avait suivi l’inflation », tracé en pointillés à côté des courbes, et l’inflation de la période affichée dans la comparaison d’années ne corrigent rien : la dépense reste en euros courants. L’indice retenu, celui des prix à la consommation de l’ensemble des ménages (Insee), mesure les prix de ce que consomment les ménages, pas ceux des soins ; un écart avec le repère n’est donc pas un écart de volume.

Correction :

```correction
```

### 6. data/textes.json › evolution_aval

<!-- relecture {"f":"data/textes.json","p":["evolution_aval"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `evolution_aval` (marque `a_valider`)

- [ ] validé

**`description`**

<!-- champ ["description"] -->
> Évolution de l’emploi de l’argent (destinations, intermédiaires, métiers ; version 0.93), montrée avec réserve : fiche et bannière de la comparaison. {annee}, {structure} : années calculées par le site.

Correction :

```correction
```

**`fiche`**

<!-- champ ["fiche"] -->
> Évolution estimée d’après les comptes d’entreprises et d’hôpitaux de chaque année.

Correction :

```correction
```

**`reprise`**

<!-- champ ["reprise"] -->
> {annee} reprend la structure de {structure}.

Correction :

```correction
```

**`comparaison`**

<!-- champ ["comparaison"] -->
> À quoi sert l’argent est estimé d’après les comptes d’entreprises et d’hôpitaux de chaque année : son évolution se lit avec réserve.

Correction :

```correction
```

**`comparaison_mecanique`**

<!-- champ ["comparaison_mecanique"] -->
> À quoi sert l’argent n’est pas comparé (flux grisés) : {annee} reprend la structure de {structure}.

Correction :

```correction
```

### 7. data/textes.json › fiabilite

<!-- relecture {"f":"data/textes.json","p":["fiabilite"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `fiabilite` (marque `a_valider`)

- [ ] validé

**`description`**

<!-- champ ["description"] -->
> Fiabilité des chiffres (version 0.93) : barres par année et par étape, et hypothèse principale des estimations de chaque périmètre ; panneau « Sources » de la bande de consigne et rubrique « Sources » des fenêtres « i ». Aucun pourcentage ni montant : ils sont calculés par src/fiabilite.js.

Correction :

```correction
```

**`rubrique`**

<!-- champ ["rubrique"] -->
> Fiabilité des chiffres, par année

Correction :

```correction
```

**`lecture`**

<!-- champ ["lecture"] -->
> Part des montants du diagramme complet, en euros. À droite : part publiée ou calculée.

Correction :

```correction
```

**`etapes.csbm.financement`**

<!-- champ ["etapes","csbm","financement"] -->
> Financeurs → Offreurs de soins

Correction :

```correction
```

**`etapes.csbm.emploi`**

<!-- champ ["etapes","csbm","emploi"] -->
> Offreurs de soins → Destinations

Correction :

```correction
```

**`etapes.professions.financement`**

<!-- champ ["etapes","professions","financement"] -->
> Financeurs → Lieu et mode d’exercice

Correction :

```correction
```

**`etapes.professions.emploi`**

<!-- champ ["etapes","professions","emploi"] -->
> Lieu et mode d’exercice → Métiers

Correction :

```correction
```

**`etapes.etablissements.financement`**

<!-- champ ["etapes","etablissements","financement"] -->
> Financeurs → Secteurs tarifaires

Correction :

```correction
```

**`etapes.etablissements.emploi`**

<!-- champ ["etapes","etablissements","emploi"] -->
> Secteurs → Activités → Modes de financement

Correction :

```correction
```

**`parts.publie`**

<!-- champ ["parts","publie"] -->
> publiés ou calculés

Correction :

```correction
```

**`parts.autre`**

<!-- champ ["parts","autre"] -->
> estimés, données d’une autre année

Correction :

```correction
```

**`hypothese`**

<!-- champ ["hypothese"] -->
> Hypothèse principale

Correction :

```correction
```

**`methode`**

<!-- champ ["methode"] -->
> Voir la méthode

Correction :

```correction
```

**`hypotheses.csbm.texte`**

<!-- champ ["hypotheses","csbm","texte"] -->
> Un offreur dépense l’argent de la CSBM comme l’ensemble de ses recettes, d’après les comptes de son secteur.

Correction :

```correction
```

**`hypotheses.csbm.portee`**

<!-- champ ["hypotheses","csbm","portee"] -->
> Porte sur les {montant} de la seconde étape.

Correction :

```correction
```

**`hypotheses.csbm.reprise`**

<!-- champ ["hypotheses","csbm","reprise"] -->
> En {annee_reprise}, comptes de {structure}.

Correction :

```correction
```

**`hypotheses.ondam.texte`**

<!-- champ ["hypotheses","ondam","texte"] -->
> Aucune dans la vue d’ensemble : chaque bloc est publié ou calculé à partir de montants publiés. Au zoom, le partage d’un bloc entre offreurs est estimé d’après les comptes de la santé.

Correction :

```correction
```

**`hypotheses.dcsi.texte`**

<!-- champ ["hypotheses","dcsi","texte"] -->
> Aucune : tous les montants viennent des comptes de la santé de l’année.

Correction :

```correction
```

**`hypotheses.professions.texte`**

<!-- champ ["hypotheses","professions","texte"] -->
> Dans les établissements et les pharmacies, chaque métier reçoit une part des salaires égale à son poids dans la masse salariale du secteur.

Correction :

```correction
```

**`hypotheses.professions.portee`**

<!-- champ ["hypotheses","professions","portee"] -->
> Porte sur {montant} des {total} de la seconde étape.

Correction :

```correction
```

**`hypotheses.professions.reprise`**

<!-- champ ["hypotheses","professions","reprise"] -->
> En {annee_reprise}, comptes de {structure}.

Correction :

```correction
```

**`hypotheses.pathologies.texte`**

<!-- champ ["hypotheses","pathologies","texte"] -->
> Aucune : tous les montants viennent de la cartographie des pathologies de l’Assurance Maladie, qui rattache elle-même les dépenses aux pathologies.

Correction :

```correction
```

**`hypotheses.etablissements.texte`**

<!-- champ ["hypotheses","etablissements","texte"] -->
> Les soins des hôpitaux publics se répartissent comme les versements de l’Assurance maladie au secteur ex-DG, avec la même structure pour les CHU, les centres hospitaliers et les ESPIC.

Correction :

```correction
```

**`hypotheses.etablissements.portee`**

<!-- champ ["hypotheses","etablissements","portee"] -->
> Porte sur {montant} des {total} de la seconde étape.

Correction :

```correction
```

**`hypotheses.etablissements.reprise`**

<!-- champ ["hypotheses","etablissements","reprise"] -->
> En 2022, moyenne de 2021 et de 2023.

Correction :

```correction
```

