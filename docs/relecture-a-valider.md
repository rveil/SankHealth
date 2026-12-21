# Relecture des textes à valider

Document de relecture de la version 0.81.0, produit par `node outils/relecture.mjs --ecrire` à partir des marques du site (données `a_valider`, `libelle_a_valider`, `sous_titre_a_valider`, `<champ>_a_valider` ; pages `data-a-valider` et notes « texte provisoire »). 25 passages.

Mode d’emploi :

1. Pour valider un passage tel quel, cocher sa case : `- [x] validé`.
2. Pour le corriger, écrire le texte corrigé, en entier, dans le bloc « correction » du texte concerné, et cocher la case si le passage est validé après correction. Un bloc laissé vide ne change rien.
3. Appliquer : `node outils/appliquer-relecture.mjs`. Les corrections sont écrites à l’endroit exact (si le texte du site n’a pas changé depuis le document), puis les marques des passages validés sont retirées. Un passage non coché garde sa marque.
4. Régénérer le document (`node outils/relecture.mjs --ecrire`) conserve les cases et les corrections déjà remplies.

Les commentaires `<!-- relecture … -->` et `<!-- champ … -->` repèrent chaque passage : ne pas les modifier.

## Bandeau et fenêtres « i »

### 1. Périmètre Professionnels : sous-titre

<!-- relecture {"f":"data/nomenclature.json","p":["perimetres",4],"m":"sous_titre_a_valider"} -->
Emplacement : `data/nomenclature.json` › `perimetres.4` (marque `sous_titre_a_valider`)

- [ ] validé

**`sous_titre`**

<!-- champ ["sous_titre"] -->
> Salaires bruts et revenus libéraux avant cotisations, par métier.

Correction :

```correction
```

### 2. Périmètre Professionnels : textes

<!-- relecture {"f":"data/nomenclature.json","p":["perimetres",4],"m":"a_valider"} -->
Emplacement : `data/nomenclature.json` › `perimetres.4` (marque `a_valider`)

- [ ] validé

**`libelle`**

<!-- champ ["libelle"] -->
> Professionnels

Correction :

```correction
```

**`nom_complet`**

<!-- champ ["nom_complet"] -->
> Rémunération des professionnels de la CSBM, par métier

Correction :

```correction
```

**`note`**

<!-- champ ["note"] -->
> Salaires versés et revenus libéraux tirés des honoraires des professionnels de la CSBM ({montant} en {annee}, soit {part} de la CSBM), par métier : mêmes montants que les destinations « Salaires » et « Revenus libéraux », quels que soient le statut, le lieu et le mode d’exercice, en partie par estimation. Le diagramme ne montre que cette rémunération : à gauche, la part de chaque financeur et de chaque offreur qui y va, au prorata.

Correction :

```correction
```

**`sous_titre`**

<!-- champ ["sous_titre"] -->
> Salaires bruts et revenus libéraux avant cotisations, par métier.

Correction :

```correction
```

**`indicateur`**

<!-- champ ["indicateur"] -->
> Rémunération par métier

Correction :

```correction
```

### 3. Fenêtre « i » csbm

<!-- relecture {"f":"data/textes.json","p":["bandeau","tuiles","csbm"],"m":"dans_le_diagramme_a_valider"} -->
Emplacement : `data/textes.json` › `bandeau.tuiles.csbm` (marque `dans_le_diagramme_a_valider`)

- [ ] validé

**`dans_le_diagramme`**

<!-- champ ["dans_le_diagramme"] -->
> Vue par défaut du diagramme ({montant} en {annee}). À gauche, les financeurs (Sécurité sociale, État et collectivités ; organismes complémentaires ; ménages) ; au centre, les offreurs de soins, réunis en trois familles (établissements de santé, soins de ville, biens médicaux) ; à droite, l’emploi des ressources (salaires, revenus libéraux, charges externes, biens et importations, prélèvements obligatoires, amortissements). Seule vue qui détaille cet aval.

Correction :

```correction
```

### 4. Fenêtre « i » dcsi

<!-- relecture {"f":"data/textes.json","p":["bandeau","tuiles","dcsi"],"m":"dans_le_diagramme_a_valider"} -->
Emplacement : `data/textes.json` › `bandeau.tuiles.dcsi` (marque `dans_le_diagramme_a_valider`)

- [ ] validé

**`dans_le_diagramme`**

<!-- champ ["dans_le_diagramme"] -->
> Vue « DCSi » du diagramme ({montant} en {annee}). Les financeurs à gauche et les postes de la dépense au centre : aux trois familles de la CSBM s’ajoutent, en blocs propres, les soins de longue durée, la prévention et la gouvernance. L’aval (emploi des ressources) n’est pas détaillé.

Correction :

```correction
```

### 5. Fenêtre « i » professions

<!-- relecture {"f":"data/textes.json","p":["bandeau","tuiles","professions"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `bandeau.tuiles.professions` (marque `a_valider`)

- [ ] validé

**`nature`**

<!-- champ ["nature"] -->
> Rémunération par métier · consommation de soins et de biens médicaux

Correction :

```correction
```

**`definition`**

<!-- champ ["definition"] -->
> Rémunération des professionnels de la consommation de soins et de biens médicaux (CSBM) : salaires bruts versés aux salariés des offreurs, et revenus que les libéraux tirent de leurs honoraires après charges professionnelles, avant cotisations sociales personnelles, regroupés par métier, quels que soient le statut, le lieu et le mode d’exercice. Ce sont les destinations « Salaires » et « Revenus libéraux » du diagramme.

Correction :

```correction
```

**`usages`**

<!-- champ ["usages"] -->
> Voir à quels métiers va l’argent des soins, et sous quelle forme (salaire ou revenu libéral) ; comparer le poids des métiers et suivre leur évolution ; situer une profession entre l’hôpital, les cliniques et la ville.

Correction :

```correction
```

**`comprend.0`**

<!-- champ ["comprend",0] -->
> les salaires des établissements de santé, des cliniques, des officines, des laboratoires, des transports sanitaires, de la distribution et des cabinets libéraux

Correction :

```correction
```

**`comprend.1`**

<!-- champ ["comprend",1] -->
> les revenus des médecins, chirurgiens-dentistes, pharmaciens titulaires, infirmiers, masseurs-kinésithérapeutes, sages-femmes et autres professionnels libéraux, au titre de la CSBM

Correction :

```correction
```

**`comprend.2`**

<!-- champ ["comprend",2] -->
> une part estimée : la répartition par profession des salaires du privé et du personnel médical hospitalier (hachures)

Correction :

```correction
```

**`ne_comprend_pas.0`**

<!-- champ ["ne_comprend_pas",0] -->
> les cotisations patronales des employeurs, comptées dans « Prélèvements obligatoires » (les cotisations salariales et celles des libéraux restent dans les salaires bruts et les revenus)

Correction :

```correction
```

**`ne_comprend_pas.1`**

<!-- champ ["ne_comprend_pas",1] -->
> le médico-social (EHPAD, services de soins infirmiers à domicile) et les autres dépenses hors CSBM

Correction :

```correction
```

**`ne_comprend_pas.2`**

<!-- champ ["ne_comprend_pas",2] -->
> les salariés des centres de santé, que les sources ne répartissent pas par profession : ils restent « non répartis »

Correction :

```correction
```

**`graphique.titre`**

<!-- champ ["graphique","titre"] -->
> {groupe} : {part} de la rémunération en {annee}

Correction :

```correction
```

**`graphique.lecture`**

<!-- champ ["graphique","lecture"] -->
> Chaque barre est une profession, de longueur proportionnelle à sa rémunération dans la consommation de soins et de biens médicaux : salaires, puis revenus libéraux.

Correction :

```correction
```

**`graphique.mise_en_garde`**

<!-- champ ["graphique","mise_en_garde"] -->
> Une part est estimée : la répartition par profession des salaires des cliniques, des officines, des laboratoires et du personnel médical hospitalier. Les salariés des centres de santé restent « non répartis ». Les montants sont ceux du diagramme : même année, mêmes offreurs.

Correction :

```correction
```

**`carte.encart`**

<!-- champ ["carte","encart"] -->
> Paris et la petite couronne (Hauts-de-Seine, Seine-Saint-Denis, Val-de-Marne) sont repris en encart agrandi, en haut à gauche ; les départements et régions d’outre-mer, en encarts à gauche (la Guyane au quart de son échelle).

Correction :

```correction
```

**`carte.lecture`**

<!-- champ ["carte","lecture"] -->
> Effectif et densité : professionnels en activité, au premier janvier (RPPS) ou en fin d’année (infirmiers), selon le lieu de leur activité la plus récente. L’effectif se lit en cercles de surface proportionnelle au nombre de professionnels ; la densité, pour cent mille habitants, en dégradé continu du plus clair au plus foncé : bleu pour l’exercice salarié, vert pour l’exercice libéral ou mixte, bleu-vert pour l’ensemble.

Correction :

```correction
```

**`carte.tendance`**

<!-- champ ["carte","tendance"] -->
> Tendance : évolution annuelle moyenne de la densité sur la période choisie, en dégradé continu centré sur zéro (ou sur l’évolution de la France entière), du bleu (baisse) à l’orange-brun (hausse), comme la comparaison du diagramme. Par rapport à la France entière, l’écart est compté en points d’évolution annuelle.

Correction :

```correction
```

**`carte.bornes`**

<!-- champ ["carte","bornes"] -->
> Pour que quelques valeurs extrêmes n’écrasent pas les autres, le dégradé est borné entre le cinquième et le quatre-vingt-quinzième centile des départements (pour la tendance, symétriquement autour du centre) ; au-delà, la couleur sature. La même échelle sert aux régions : une couleur a le même sens aux deux découpages. La courbe garde le même axe quel que soit le territoire choisi. La valeur exacte de chaque territoire s’affiche au survol et dans le tableau.

Correction :

```correction
```

**`carte.choisir`**

<!-- champ ["carte","choisir"] -->
> Cliquez un territoire de la carte pour afficher sa courbe et son tableau.

Correction :

```correction
```

**`carte.choisir_tendance`**

<!-- champ ["carte","choisir_tendance"] -->
> Survolez ou cliquez un territoire : il est mis en évidence et sa valeur s’affiche sous la carte.

Correction :

```correction
```

**`carte.mise_en_garde`**

<!-- champ ["carte","mise_en_garde"] -->
> La densité dit où exercent les professionnels, non l’accès aux soins : elle ne tient compte ni du temps de travail, ni de l’âge de la population, ni des déplacements entre départements. Les infirmiers sont comptés à part, libéraux et salariés, sur une période plus courte.

Correction :

```correction
```

### 6. Fenêtre « i » etablissements

<!-- relecture {"f":"data/textes.json","p":["bandeau","tuiles","etablissements"],"m":"dans_le_diagramme_a_valider"} -->
Emplacement : `data/textes.json` › `bandeau.tuiles.etablissements` (marque `dans_le_diagramme_a_valider`)

- [ ] validé

**`dans_le_diagramme`**

<!-- champ ["dans_le_diagramme"] -->
> La famille « Établissements de santé » de la colonne des offreurs (hôpitaux publics, privé non lucratif aux tarifs publics, cliniques et autres privés) porte leurs dépenses ; la fiche de chacun de ses blocs donne, dans son onglet « Effectifs », le nombre d’établissements et leurs capacités.

Correction :

```correction
```

### 7. Fenêtre « i » reste_a_charge

<!-- relecture {"f":"data/textes.json","p":["bandeau","tuiles","reste_a_charge"],"m":"dans_le_diagramme_a_valider"} -->
Emplacement : `data/textes.json` › `bandeau.tuiles.reste_a_charge` (marque `dans_le_diagramme_a_valider`)

- [ ] validé

**`dans_le_diagramme`**

<!-- champ ["dans_le_diagramme"] -->
> Le bloc « Ménages (reste à charge) », en bas de la colonne des financeurs des vues CSBM et DCSi : sa hauteur est la part de la dépense payée directement par les ménages, et ses flux montrent à quels offreurs elle va. Sa fiche détaille le reste à charge par poste.

Correction :

```correction
```

### 8. Fenêtre « i » importations

<!-- relecture {"f":"data/textes.json","p":["bandeau","tuiles","importations"],"m":"dans_le_diagramme_a_valider"} -->
Emplacement : `data/textes.json` › `bandeau.tuiles.importations` (marque `dans_le_diagramme_a_valider`)

- [ ] validé

**`dans_le_diagramme`**

<!-- champ ["dans_le_diagramme"] -->
> Pas de bloc propre : les importations sont comprises dans la destination « Biens et importations » de la vue CSBM, achats de biens médicaux par les offreurs. L’estimation applique à ces achats les parts importées des comptes nationaux.

Correction :

```correction
```

## Fiches des blocs

### 9. Fiches, onglet « Effectifs » : champs_repertoires

<!-- relecture {"f":"data/effectifs.json","p":["champs_repertoires"],"m":"a_valider"} -->
Emplacement : `data/effectifs.json` › `champs_repertoires` (marque `a_valider`)

- [ ] validé

**`adeli`**

<!-- champ ["adeli"] -->
> L’ADELI ne retient que les professionnels de moins de 62 ans, pour limiter l’effet des cessations d’activité non déclarées.

Correction :

```correction
```

**`rpps_sans_ordre`**

<!-- champ ["rpps_sans_ordre"] -->
> Pour les professions paramédicales sans ordre professionnel, passées de l’ADELI au RPPS en octobre 2024, le RPPS compte les professionnels en exercice, et non plus en activité : l’effectif est plus élevé. Les professions à ordre (pédicures-podologues, masseurs-kinésithérapeutes…) restent comptées en activité.

Correction :

```correction
```

**`rpps_ordres`**

<!-- champ ["rpps_ordres"] -->
> Remplaçants compris ; hors bénévoles, étudiants, internes et docteurs juniors, et praticiens du seul service de santé des armées.

Correction :

```correction
```

**`rupture`**

<!-- champ ["rupture"] -->
> Rupture de série : à cette date, le RPPS remplace le répertoire ADELI pour cette profession ; l’écart avec l’année précédente n’est pas une évolution.

Correction :

```correction
```

**`rupture_sans_ordre`**

<!-- champ ["rupture_sans_ordre"] -->
> Rupture de série : à cette date, le RPPS remplace le répertoire ADELI pour cette profession, sans ordre professionnel, et compte les professionnels en exercice, et non plus en activité ; l’écart avec l’année précédente n’est pas une évolution.

Correction :

```correction
```

### 10. Fiches, repères : encarts.revenu_liberal_moyen

<!-- relecture {"f":"data/reperes.json","p":["encarts","revenu_liberal_moyen"],"m":"a_valider"} -->
Emplacement : `data/reperes.json` › `encarts.revenu_liberal_moyen` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> repère : revenu moyen par professionnel conventionné, après charges et cotisations sociales personnelles, avant impôt sur le revenu (DREES) ; le montant du bloc compte les revenus avant cotisations personnelles.

Correction :

```correction
```

### 11. Fiches, repères : encarts.rnai

<!-- relecture {"f":"data/reperes.json","p":["encarts","rnai"],"m":"a_valider"} -->
Emplacement : `data/reperes.json` › `encarts.rnai` (marque `a_valider`)

- [ ] validé

**`textes.defaut`**

<!-- champ ["textes","defaut"] -->
> repère : revenu déclaré à la caisse de retraite des médecins (bénéfices, revenus de gérance, primes Madelin), par cotisant ; il ne se rapporte pas au montant du bloc, compté avant cotisations personnelles.

Correction :

```correction
```

## Vue Professionnels

### 12. Vue Professionnels : textes

<!-- relecture {"f":"data/textes.json","p":["professions"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `professions` (marque `a_valider`)

- [ ] validé

**`description`**

<!-- champ ["description"] -->
> Fiches du périmètre « Professions » (version 0.75.0) : rôle de chaque profession, de ses salariés et de ses libéraux, et mise en garde sur l’évolution. Aucun montant : les chiffres viennent de data/professions.json et du modèle.

Correction :

```correction
```

**`roles.medecins`**

<!-- champ ["roles","medecins"] -->
> Médecins généralistes et spécialistes : revenus des libéraux (cabinets et honoraires perçus en clinique) et salaires des médecins hospitaliers, des internes et des médecins salariés des cliniques. Les médecins salariés des centres de santé sont dans « Salariés non répartis ».

Correction :

```correction
```

**`roles.dentistes`**

<!-- champ ["roles","dentistes"] -->
> Chirurgiens-dentistes : revenus des libéraux et salaires des praticiens hospitaliers. Ceux des centres de santé dentaires sont dans « Salariés non répartis ».

Correction :

```correction
```

**`roles.pharmaciens`**

<!-- champ ["roles","pharmaciens"] -->
> Pharmaciens et biologistes : revenus des pharmaciens titulaires d’officine, salaires des pharmaciens hospitaliers, des pharmaciens salariés d’officine et des pharmaciens biologistes salariés des laboratoires. Les médecins biologistes salariés sont comptés avec les autres salariés des laboratoires.

Correction :

```correction
```

**`roles.sages_femmes`**

<!-- champ ["roles","sages_femmes"] -->
> Sages-femmes : revenus des libérales et salaires des sages-femmes des hôpitaux et des cliniques.

Correction :

```correction
```

**`roles.infirmiers`**

<!-- champ ["roles","infirmiers"] -->
> Infirmiers : revenus des libéraux au titre de la CSBM et salaires des infirmiers des hôpitaux et des cliniques. Les soins infirmiers comptés en soins de longue durée, hors CSBM, et les infirmiers des centres de santé n’y sont pas.

Correction :

```correction
```

**`roles.kines`**

<!-- champ ["roles","kines"] -->
> Masseurs-kinésithérapeutes libéraux. Les kinésithérapeutes salariés des hôpitaux sont comptés avec les autres rééducateurs, dans « Autres professions de santé ».

Correction :

```correction
```

**`roles.aides_soignants`**

<!-- champ ["roles","aides_soignants"] -->
> Aides-soignants et agents de service hospitalier des hôpitaux et des cliniques.

Correction :

```correction
```

**`roles.autres_ps`**

<!-- champ ["roles","autres_ps"] -->
> Autres professions de santé : orthophonistes, orthoptistes, pédicures-podologues et autres libéraux ; rééducateurs, personnels médico-techniques, psychologues et autres soignants des hôpitaux et des cliniques ; préparateurs et autres salariés des officines ; techniciens et autres salariés des laboratoires.

Correction :

```correction
```

**`roles.transports`**

<!-- champ ["roles","transports"] -->
> Transports sanitaires : revenus des entrepreneurs (ambulances, véhicules sanitaires légers, taxis conventionnés) et salaires des ambulanciers et des autres salariés des entreprises.

Correction :

```correction
```

**`roles.distribution`**

<!-- champ ["roles","distribution"] -->
> Optique, audition et distribution de produits de santé : revenus des opticiens, audioprothésistes et distributeurs indépendants, salaires de leurs employés et de ceux de la distribution en gros des médicaments.

Correction :

```correction
```

**`roles.administratifs`**

<!-- champ ["roles","administratifs"] -->
> Personnels administratifs, techniques et ouvriers des hôpitaux et des cliniques, et salariés des cabinets libéraux (secrétaires, assistants médicaux et dentaires).

Correction :

```correction
```

**`roles.non_repartis`**

<!-- champ ["roles","non_repartis"] -->
> Salariés des centres de santé (dentaires, médicaux, infirmiers) : les sources publiques ne répartissent pas leurs salaires par profession ; ils forment le reste, non attribué à une profession.

Correction :

```correction
```

**`exercice.salarie`**

<!-- champ ["exercice","salarie"] -->
> Salaires bruts versés par les offreurs de la CSBM, cotisations salariales comprises ; les cotisations patronales sont comptées en prélèvements obligatoires.

Correction :

```correction
```

**`exercice.liberal`**

<!-- champ ["exercice","liberal"] -->
> Revenus libéraux au titre de la CSBM : recettes moins charges professionnelles, avant cotisations sociales personnelles (comme les salaires, comptés bruts).

Correction :

```correction
```

**`evolution`**

<!-- champ ["evolution"] -->
> Les parts par profession sont celles de {annee}, appliquées à chaque année : la série suit les ressources des offreurs, non les effectifs ou les salaires de la profession.

Correction :

```correction
```

## Démo et thématiques

### 13. Où va l’argent, étape 3 : Les revenus libéraux

<!-- relecture {"f":"data/parcours.json","p":["parcours",5,"etapes",2],"m":"a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.5.etapes.2` (marque `a_valider`)

- [ ] validé

**`titre`**

<!-- champ ["titre"] -->
> Les revenus libéraux

Correction :

```correction
```

**`texte`**

<!-- champ ["texte"] -->
> Les revenus libéraux ({revenus}) sont les recettes des professionnels moins leurs charges professionnelles, avant cotisations sociales personnelles et impôt sur le revenu, comme les salaires sont comptés bruts : ce n’est pas une dépense de soins par professionnel. Le zoom les décompose par profession.

Correction :

```correction
```

### 14. Où va l’argent, étape 4 : Les prélèvements obligatoires

<!-- relecture {"f":"data/parcours.json","p":["parcours",5,"etapes",3],"m":"a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.5.etapes.3` (marque `a_valider`)

- [ ] validé

**`titre`**

<!-- champ ["titre"] -->
> Les prélèvements obligatoires

Correction :

```correction
```

**`texte`**

<!-- champ ["texte"] -->
> Les prélèvements obligatoires ({prelev}) se décomposent en cotisations patronales ({cot_employeurs}) et impôts et taxes ({impots}), dont environ {hop_impots} versés par les hôpitaux publics et les ESPIC, surtout au titre de la taxe sur les salaires. Les cotisations personnelles des libéraux restent dans leurs revenus, comme les cotisations salariales dans les salaires bruts.

Correction :

```correction
```

### 15. Que reversent les offreurs en cotisations et en impôts ?, étape 1 : Les prélèvements obligatoires

<!-- relecture {"f":"data/parcours.json","p":["parcours",32,"etapes",0],"m":"a_valider"} -->
Emplacement : `data/parcours.json` › `parcours.32.etapes.0` (marque `a_valider`)

- [ ] validé

**`titre`**

<!-- champ ["titre"] -->
> Les prélèvements obligatoires

Correction :

```correction
```

**`texte`**

<!-- champ ["texte"] -->
> Le zoom sur les prélèvements obligatoires ({prelev}) les décompose : cotisations patronales ({cot_employeurs}), impôts et taxes ({impots}). Les salaires restent bruts : les cotisations salariales et la CSG sont comptées avec eux ; de même, les revenus libéraux sont comptés avant cotisations sociales personnelles.

Correction :

```correction
```

## Aide des gestes

### 16. Geste : Second clic, double-clic ou Entrée à nouveau

<!-- relecture {"f":"data/textes.json","p":["aide","gestes",2],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `aide.gestes.2` (marque `a_valider`)

- [ ] validé

**`geste`**

<!-- champ ["geste"] -->
> Second clic, double-clic ou Entrée à nouveau

Correction :

```correction
```

**`effet`**

<!-- champ ["effet"] -->
> zoomer sur le bloc, ses flux et sa décomposition (au niveau le plus fin, rien de plus)

Correction :

```correction
```

## Documentation

### 17. Guide d’utilisation : paragraphe n° 1 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"6d6521f1"} -->
Emplacement : `guide.html`, élément `<dd data-a-valider>` n° 1 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> Un clic sélectionne le bloc ; un second clic sur le bloc sélectionné ou un double-clic zoome. Dans un zoom, un clic sélectionne un bloc sans quitter le zoom, un second clic zoome sur lui s’il a une décomposition ; au niveau le plus fin, le second clic ne fait rien. Le fil d’Ariane, dans la bande bleue au-dessus du diagramme (« Vue d’ensemble › Hôpitaux publics › CHU et CHR ») remonte d’un niveau, ou revient au diagramme complet. Le fil d’Ariane est une pile : chaque sélection et chaque zoom y ajoutent un cran. La croix de la fiche revient toujours à la vue d’ensemble (sélection retirée, zoom annulé). Le bouton « Précédent » du navigateur revient à la vue précédente (le bouton « ← Retour » de la fiche a disparu en version 0.71.0). Un clic sur un autre bloc bascule la sélection, sans cran de plus. Un clic dans le vide du diagramme remonte d’un cran : un bloc sélectionné dans un zoom est désélectionné (on retombe sur la fiche du bloc zoomé) ; avec la fiche du bloc zoomé, on dézoome d’un niveau (fiche du niveau au-dessus, ou vue d’ensemble au sommet) ; un bloc sélectionné hors zoom ferme sa fiche. Ni glisser la vue, ni cliquer un libellé, un bouton, un « i » ou le panneau ne comptent comme un clic dans le vide. Échap fait la même chose au clavier. Les en-têtes « Modes de rémunération » et « Intermédiaires », en haut du diagramme, sont actifs dès qu’un bloc concerné est sélectionné, zoomé ou non : sur le bloc zoomé, ils ajoutent ou retirent leur colonne sur place ; sur un bloc simplement sélectionné, ils zooment sur lui avec la colonne. Le petit « i » à droite du titre des financeurs, des offreurs de soins (postes de dépenses en DCSi et en ONDAM) et des destinations ouvre l’arborescence de la colonne, avec autant de niveaux que le zoom en traverse (par exemple Hôpitaux publics › CHU et CHR › AP-HP) ; le « ? » à droite des titres « Modes de rémunération » et « Intermédiaires » ouvre une fenêtre qui dit comment afficher ces colonnes : les blocs qui rendent leur titre actif. Un clic sur un bloc de la fenêtre l’ouvre dans le diagramme, sa fiche ouverte : zoomé s’il est au premier niveau, sinon sélectionné dans le zoom du niveau au-dessus ; dans les fenêtres des modes et des intermédiaires, zoomé avec la colonne. Les filtres sont alors retirés.

Correction :

```correction
```

### 18. Guide d’utilisation : paragraphe n° 2 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"8d437d73"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 2 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>À savoir.</strong> La bande bleue du fil d’Ariane donne le chemin du bloc, son montant et son statut (officiel, calculé ou estimé) ; sa part du périmètre, les filtres et le prorata sont détaillés dans sa fiche. Un zoom montre toujours la décomposition du bloc qui en a une : une famille par type, un type par organisme ou composante, la Sécurité sociale, l’État et les collectivités par groupe de régimes (et État et collectivités), puis par branche, régime ou dispositif, les organismes complémentaires par famille (voir <a href="#niveaux-financeurs">niveaux de détail des financeurs</a>), une famille de destinations (salaires, revenus libéraux, charges externes, biens et importations, prélèvements obligatoires, amortissements et résultat) par destination, chacune avec son montant quand la place le permet. Deux en-têtes du diagramme ajoutent une colonne sur demande, jamais d’office, selon la même logique : « Modes de rémunération », entre les financeurs et les offreurs, pour un offreur qui a des modes (voir <a href="#remunerations">modes de rémunération</a>) ; « Intermédiaires », entre les offreurs et les destinations, pour un bloc dont les flux passent par eux, c’est-à-dire les grossistes-répartiteurs des pharmacies et les achats de biens médicaux des établissements de santé (pharmacies, établissements, mais aussi financeurs). Ils n’apparaissent que dans les vues où leur colonne est disponible, c’est-à-dire dès qu’un tel bloc est sélectionné, qu’il soit zoomé ou non ; sur un bloc sélectionné hors zoom, ils zooment sur lui avec la colonne ; un second clic retire la colonne. Ailleurs, l’en-tête et la colonne sont masqués (version 0.71.0) : leur place revient aux libellés des autres colonnes, et le titre d’une colonne détaillée retrouve la mention « détaillé » à côté de son chevron. Les cinq colonnes (financeurs, modes de rémunération, offreurs de soins, intermédiaires, destinations) gardent leur place, à égale distance, qu’elles soient affichées ou non : d’une vue à l’autre, le diagramme ne se décale pas. Chaque intermédiaire est placé à la hauteur où il recouvre le moins les flux qui vont directement des offreurs aux destinations. Sans la colonne des intermédiaires, chaque flux qui passe par l’un d’eux est reporté sur les blocs qu’il relie, au prorata, sans changer les totaux. Un bloc sans décomposition (financeur simple, destination, composante de niveau 2) ne garde que ses flux : un second clic ne zoome pas quand le zoom n’apporterait rien. En remontant, le niveau quitté reste sélectionné parmi ses voisins. Après un changement de niveau de zoom, le bloc sur lequel la souris se retrouve n’est pas mis en avant tant qu’elle y reste : le survol reprend dès qu’elle en sort. Le passage d’un niveau de zoom à l’autre est animé (environ 0,3 seconde : agrandissement depuis le bloc en zoomant, réduction en remontant) ; l’ajout ou le retrait d’une colonne, sans changement de niveau, se fait en fondu enchaîné ; si le système demande de réduire les animations, tout est immédiat. Les montants posés sur les flux (bloc mis en avant, vue filtrée, survol) ne s’affichent que s’ils ne recouvrent ni libellé, ni nœud, ni autre montant ; de même, un petit bloc serré entre ses voisins perd son montant, voire son libellé, plutôt que de les superposer ; tout reste lisible au survol, dans la fiche et le <a href="#tableau">tableau des flux</a>. Les montants inférieurs au milliard d’euros s’écrivent en millions d’euros (M€), plutôt qu’en fractions de milliard. Un bloc qui n’existe qu’en vue détaillée détaille d’office sa colonne. Sélection et zoom font partie de l’adresse de la vue ; précédent et suivant du navigateur parcourent les niveaux (voir <a href="#liens">liens partageables</a>).

Correction :

```correction
```

### 19. Guide d’utilisation : paragraphe n° 3 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"bee72c83"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 3 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>Ce que fera le clic.</strong> Au survol d’un bloc, ou quand il a le focus, une petite étiquette dit ce que fera le clic : « Voir la fiche » sur un bloc non sélectionné, « Zoomer » sur le bloc sélectionné qui a une décomposition ; rien sur un bloc au niveau le plus fin, ni sur le bloc zoomé, dont la fiche est ouverte (version 0.81 : un clic sur eux ne change rien ; pour remonter, le fil d’Ariane, Échap ou un clic dans le vide). Dans un zoom, une pastille « Zoom » précède le fil d’Ariane. Le fil d’Ariane prend la place de la consigne de lecture, dans une bande de hauteur fixe : sélectionner un bloc ne déplace pas le dessin, et le second clic, au même endroit, zoome. Au téléphone, la page défile pour que le bloc touché reste visible au-dessus de la fiche repliée. Les lecteurs d’écran entendent une annonce courte à chaque changement : bloc sélectionné et son montant, zoom, filtre, année, périmètre, comparaison (par exemple « Comparaison 2021 → 2025 : », suivi de la croissance du total et de la référence choisie).

Correction :

```correction
```

### 20. Guide d’utilisation : paragraphe n° 4 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"8b2fb548"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 4 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>Rubriques des fenêtres « i » (version 0.82).</strong> « Pourquoi 3 agrégats ? » : Explication (texte, puis schéma de recouvrement des trois agrégats), Sources. CSBM : Définition, Financement, Évolution, Sources. ONDAM : Définition, Dépense publique, Évolution, Voté et réalisé, Sources. DCSi : Définition, Évolution, International, Par habitant, Sources. Pathologies : Définition, Répartition, Rapprochement ONDAM, Coûts par patient, Sources. Professionnels : Définition, Rémunération, Démographie, Sources. Reste à charge : Définition, Part des complémentaires, Distribution, Par poste, Sources. Importations : Définition, Ensemble des biens, Évolution, Sources. Établissements : Définition, Capacités, Activité, Sources. Le bandeau de l’année (montant, statut, part du PIB) ouvre la rubrique des chiffres clés, ou celle de l’évolution quand il n’y en a pas. « Évolution » montre la courbe et, dessous, le tableau de ses chiffres (année, montant, évolution annuelle, repère d’inflation). Les adresses des versions précédentes (« rubrique=donnees », « rubrique=definition » et « rubrique=recouvrement » pour les trois agrégats) ouvrent la rubrique qui porte désormais leur contenu. Démographie des professionnels : en « Effectif » et « Densité », le volet de droite (courbe et tableau, France entière et territoire cliqué) garde le même axe quel que soit le territoire ; en « Tendance », pas de volet : un clic met le territoire en évidence et affiche sa valeur sous la carte. Les cartes gardent la même échelle de couleurs aux départements et aux régions (bornes calculées sur les départements).

Correction :

```correction
```

### 21. Guide d’utilisation : paragraphe n° 5 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"a9ccb046"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 5 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>Professionnels.</strong> La case « Professionnels », dans le groupe « Par métier », ouvre la vue de la rémunération par métier : les salaires bruts versés et les revenus libéraux tirés des honoraires dans la CSBM, avant cotisations sociales personnelles, regroupés par métier, quels que soient le statut, le lieu et le mode d’exercice. Elle se lit de gauche à droite : qui paie, puis où et comment les professionnels exercent (colonne « Lieu et mode d’exercice » : hôpitaux, cliniques, cabinets libéraux, officines…), puis quel métier (colonne « Métiers (tous modes d’exercice) »). La fenêtre « i » « Professionnels » relie une carte des départements ou des régions, une courbe et un tableau : choisir une profession, un mode d’exercice (ensemble, libéral ou mixte, salarié), un indicateur (effectif, densité pour cent mille habitants ou tendance de la densité) et une période ; cliquer un territoire affiche sa courbe et son tableau, « France entière » revient à l’ensemble. Les ruptures de série sont signalées sous la carte.

Correction :

```correction
```

### 22. Guide d’utilisation : paragraphe n° 6 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"8d4d51b0"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 6 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>À savoir.</strong> Une année provisoire porte la mention « (prov.) » dans son bouton même (« 2025 (prov.) », lu « 2025, données provisoires » par les lecteurs d’écran) et dans la liste des années ; les boutons ne bougent pas quand on la choisit. Elle est aussi signalée dans les exports. Les données de chaque année viennent de la même édition des comptes de la santé (voir <a href="lisez-moi.html#millesime">Lisez-moi</a>).

Correction :

```correction
```

### 23. Guide d’utilisation : paragraphe n° 7 à valider

<!-- relecture {"f":"guide.html","m":"data-a-valider","e":"09cf8300"} -->
Emplacement : `guide.html`, élément `<p data-a-valider>` n° 7 de la page

- [ ] validé

**`html`**

<!-- champ ["html"] -->
> <strong>Un cran pour les offreurs.</strong> Chaque vue (CSBM, DCSi, ONDAM, Professionnels) s’ouvre au niveau le plus élevé de chaque colonne, et changer de vue y revient. La colonne des offreurs part de trois familles : établissements de santé, soins de ville, biens médicaux ; en DCSi et en ONDAM, les postes hors CSBM (soins de longue durée, prévention, gouvernance ; indemnités journalières, médico-social, fonds d’intervention régional, autres prises en charge) restent des blocs propres. Le titre « Offreurs de soins » (« Postes de dépenses » en DCSi et en ONDAM) n’a qu’un cran (version 0.81) : un clic affiche les dix blocs (le titre s’enfonce, son chevron s’ouvre « ⌄ » et la mention « détaillé » le suit), un second revient aux familles (« › »). Le détail d’un bloc (types d’offreurs, catégories) s’ouvre en zoomant sur lui. Dans un zoom sur une famille, déjà au niveau de ses blocs, ou quand un bloc est choisi ou filtré, le titre reste un simple titre. En ONDAM, les accolades des sous-objectifs se recalculent à chaque cran. L’adresse le retient : « detail=off » pour les dix blocs ; un lien « detail=off2 » (troisième cran de la version 0.80.0) ouvre aussi les dix blocs. Un lien partagé avant la version 0.80.0 avec « detail=off » ouvre désormais les dix blocs, un niveau plus haut qu’alors. Les autres titres suivent la même règle : « Groupes de pathologies » affiche les sous-groupes en vue Pathologies, « Métiers (tous modes d’exercice) » sépare chaque métier par mode d’exercice en vue Professionnels ; un titre sans niveau plus fin (« Financeurs » en ONDAM, « Sous-objectifs ONDAM », « Grands postes », « Postes ») reste un simple titre, sans chevron.

Correction :

```correction
```

## Autres textes

### 24. data/textes.json › fiches.familles.revenus

<!-- relecture {"f":"data/textes.json","p":["fiches","familles","revenus"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `fiches.familles.revenus` (marque `a_valider`)

- [ ] validé

**`texte`**

<!-- champ ["texte"] -->
> Revenus des professionnels libéraux : recettes moins charges professionnelles, avant cotisations sociales personnelles et impôt sur le revenu, comme le revenu mixte de la comptabilité nationale et comme les salaires, comptés bruts ; pour les sociétés (laboratoires, transporteurs, opticiens, distributeurs), résultat courant avant impôts. Calculés à partir des comptes Ésane de l’Insee. Les revenus moyens publiés (DREES, caisses de retraite) sont, eux, nets des cotisations sociales : ils ne se comparent pas directement à ces montants.

Correction :

```correction
```

### 25. data/textes.json › fiches.familles.prelevements

<!-- relecture {"f":"data/textes.json","p":["fiches","familles","prelevements"],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `fiches.familles.prelevements` (marque `a_valider`)

- [ ] validé

**`texte`**

<!-- champ ["texte"] -->
> Cotisations patronales sur les salaires versés, impôts et taxes nets de subventions (taxe sur les salaires, cotisation foncière des entreprises…) ; pour les cliniques, les impôts sur les bénéfices sont rangés avec les impôts et taxes. Les salaires sont comptés bruts : les cotisations salariales et la CSG des salariés sont comprises dans les salaires, et non ici ; de même, les cotisations sociales personnelles des libéraux sont comprises dans leurs revenus. Pour les hôpitaux publics et les ESPIC, les comptes de la santé ne publient les impôts et taxes (taxe sur les salaires surtout) qu’avec les autres charges : leur part est estimée d’après les comptes des hôpitaux publics. Flux qui retourne en partie au financement du système.

Correction :

```correction
```

