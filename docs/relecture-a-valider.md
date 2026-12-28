# Relecture des textes à valider

Document de relecture de la version 0.93.0, produit par `node outils/relecture.mjs --ecrire` à partir des marques du site (données `a_valider`, `libelle_a_valider`, `sous_titre_a_valider`, `<champ>_a_valider` ; pages `data-a-valider` et notes « texte provisoire »). 4 passages.

Mode d’emploi :

1. Pour valider un passage tel quel, cocher sa case : `- [x] validé`.
2. Pour le corriger, écrire le texte corrigé, en entier, dans le bloc « correction » du texte concerné, et cocher la case si le passage est validé après correction. Un bloc laissé vide ne change rien.
3. Appliquer : `node outils/appliquer-relecture.mjs`. Les corrections sont écrites à l’endroit exact (si le texte du site n’a pas changé depuis le document), puis les marques des passages validés sont retirées. Un passage non coché garde sa marque.
4. Régénérer le document (`node outils/relecture.mjs --ecrire`) conserve les cases et les corrections déjà remplies.

Les commentaires `<!-- relecture … -->` et `<!-- champ … -->` repèrent chaque passage : ne pas les modifier.

## Autres textes

### 1. data/textes.json › limites.points.0

<!-- relecture {"f":"data/textes.json","p":["limites","points",0],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `limites.points.0` (marque `a_valider`)

- [ ] validé

**`titre`**

<!-- champ ["titre"] -->
> Chiffres officiels et estimations

Correction :

```correction
```

**`texte`**

<!-- champ ["texte"] -->
> Sont repris des publications, pour chaque année : la CSBM, la DCSi et leur financement par poste et par financeur (DREES, comptes de la santé, édition 2026), l’ONDAM réalisé et ses sous-objectifs (Commission des comptes de la sécurité sociale). Restent estimés : le financement propre des ESPIC, dont la part dans les soins hospitaliers publics est publiée chaque année, mais pas le détail par financeur ; le partage des hôpitaux publics entre CHU et centres hospitaliers (parts des produits d’assurance maladie de la note de l’ATIH 2022, appliquées à toutes les années, la note sur 2023 ne détaillant plus les catégories d’établissements) ; et, au niveau de détail le plus fin, le partage des centres hospitaliers par tranche de produits et des ESPIC entre CLCC et autres établissements (mêmes notes de l’ATIH, rapportées à la dépense de la CSBM), celui des CHU et CHR entre l’AP-HP et les autres CHR (poids dans les recettes des hôpitaux publics, DREES), celui des généralistes de 2021 à 2023 (honoraires recensés par l’Assurance Maladie) et la part des groupes de cliniques (chiffre d’affaires publié par chaque groupe), ainsi que, dans l’ONDAM, le partage des honoraires entre praticiens et celui des établissements de santé entre publics et privés. La répartition des recettes des offreurs (aval) est calculée à partir de comptes publiés, en partie complétés d’hypothèses.

Correction :

```correction
```

### 2. data/textes.json › limites.points.2

<!-- relecture {"f":"data/textes.json","p":["limites","points",2],"m":"a_valider"} -->
Emplacement : `data/textes.json` › `limites.points.2` (marque `a_valider`)

- [ ] validé

**`titre`**

<!-- champ ["titre"] -->
> Emploi des ressources

Correction :

```correction
```

**`texte`**

<!-- champ ["texte"] -->
> Les profils d’emploi des offreurs reposent sur des comptes publiés pour chaque année ; pour la dernière, qui ne l’est pas encore, ceux de l’année précédente sont repris. Le partage des salaires entre métiers suit les effectifs de chaque année, avec les écarts de salaire de 2023 dans les hôpitaux et les cliniques. Les comptes Ésane couvrent les entreprises du secteur et non les seules dépenses de la CSBM ; certaines branches ne sont pas isolées (infirmiers et sages-femmes, kinésithérapeutes et autres auxiliaires, audioprothésistes et autres distributeurs de dispositifs). Restent des hypothèses, affichées avec leur fourchette : coût des salariés des cabinets, taux de cotisations patronales des hôpitaux publics appliqué aussi aux ESPIC, impôts et taxes des hôpitaux publics et des ESPIC (taxe sur les salaires surtout ; poids estimé d’après les comptes de l’année 2023 des hôpitaux publics, appliqué aussi aux ESPIC), salaire des internes, application du barème de marge à toutes les ventes des grossistes, application à tous les établissements de la structure des achats de biens médicaux des hôpitaux publics, parts importées (médicaments : tableau des entrées-sorties de l’Insee ; dispositifs et consommables : avis du CESE de 2015, sur des données de la fin des années 2000). Les charges externes des officines sont probablement surestimées, faute de détail propre au secteur.

Correction :

```correction
```

### 3. data/textes.json › limites.points.13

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

### 4. data/textes.json › limites.points.14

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
> Les séries (fiche) et le taux de croissance annuel moyen portent sur tous les blocs, sauf les écarts. À quoi sert l’argent est estimé d’après les comptes d’entreprises et d’hôpitaux de chaque année ; la dernière année, dont les comptes ne sont pas publiés, reprend la structure de la précédente. Euros courants, sans correction de l’inflation ; la période par défaut part de 2023, pour laisser de côté la crise de 2021 et 2022 ; la dernière année est provisoire et chaque édition des comptes de la santé révise les années antérieures. Le partage prix et volume est celui de la DREES, publié pour une partie seulement des postes : il vaut pour le poste de la DREES, qu’un nœud peut ne couvrir qu’en partie ; ailleurs, rien n’est estimé. Le repère « si la dépense avait suivi l’inflation », tracé en pointillés à côté des courbes, et l’inflation de la période affichée dans la comparaison d’années ne corrigent rien : la dépense reste en euros courants. L’indice retenu, celui des prix à la consommation de l’ensemble des ménages (Insee), mesure les prix de ce que consomment les ménages, pas ceux des soins ; un écart avec le repère n’est donc pas un écart de volume.

Correction :

```correction
```

