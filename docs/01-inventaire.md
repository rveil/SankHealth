# SankHealth — Inventaire de l'existant

État des lieux de l'outil tel que publié sur `main` (commit `3cdb023`, fichier unique `index.html`, 359 Ko).
Établi le 6 décembre 2026 par lecture intégrale du code déballé, exécution du modèle de données et test dans un navigateur.

Convention de lecture :

- **[code]** : constaté dans le code ;
- **[calcul]** : vérifié en exécutant le modèle ;
- **[test]** : vérifié dans un navigateur ;
- **[à vérifier]** : doute de fond à lever sur la source officielle (non vérifié ici).

---

## 1. Ce qu'est l'outil

Un diagramme de Sankey interactif, « Les flux financiers de la santé en France », qui suit l'argent sur quatre colonnes : **financeurs → offreurs de soins → intermédiaires → destinations**. L'unité est le milliard d'euros. Trois années (2021, 2022, 2023) et trois périmètres (CSBM, ONDAM, DCSi) sont proposés.

L'originalité est la moitié droite : au-delà de « qui paie quoi à qui » (comptes de la santé), l'outil estime **ce que les offreurs font de l'argent reçu** (salaires, revenus libéraux, charges externes, biens et importations, prélèvements, autres).

## 2. Contenu : nœuds et flux

### 2.1 Colonnes [code]

| Colonne | Vue agrégée (défaut) | Vue détaillée |
|---|---|---|
| Financeurs | 3 : Assurance maladie + État, organismes complémentaires, ménages | 5 : AMO, État, collectivités locales, AMC, ménages |
| Offreurs de soins | 8 : établissements publics, établissements privés, médecins libéraux, autres PS libéraux, biologie, transports, pharmacies, optique et DM | 19 : AP-HP, autres CHU/CHR, CH, autres publics, ESPIC, cliniques, MG, spécialistes, IDE, MK, sages-femmes, autres auxiliaires, dentistes, laboratoires, transporteurs, officines, opticiens, audioprothésistes, distributeurs de DM |
| Intermédiaires | 2 : centrales d'achat hospitalières, grossistes-répartiteurs | idem |
| Destinations | 6 familles : salaires, revenus libéraux, charges externes, biens et imports, prélèvements obligatoires, autres | 33 postes (8 salaires, 11 revenus libéraux, 7 charges, 5 biens, prélèvements, autres) |

Le graphe compte 74 liens en vue agrégée et 294 en vue entièrement détaillée [calcul].

Six postes hors CSBM existent pour les périmètres élargis : médico-social (ESMS), soins de longue durée, indemnités journalières, prévention institutionnelle, coûts de gestion, « subventions, recherche, formation ». S'y ajoutent, en vue ONDAM seulement, le FIR et les « autres prises en charge ».

### 2.2 Périmètres [code]

- **CSBM** : vue complète sur quatre colonnes, seul périmètre où le détail et l'aval sont disponibles.
- **ONDAM** : un seul financeur, douze postes regroupés par accolades en cinq sous-objectifs ; l'aval est masqué.
- **DCSi** : trois financeurs, treize postes (les huit de la CSBM et cinq hors CSBM) ; l'aval est masqué.

### 2.3 Valeurs 2023 en vue agrégée [calcul]

| Financeurs | Md€ | Offreurs | Md€ | Destinations | Md€ |
|---|---:|---|---:|---|---:|
| AMO + État | 199,3 | Établissements publics | 93,9 | Salaires | 85,5 |
| AMC | 29,2 | Établissements privés | 28,5 | Revenus libéraux | 41,4 |
| Ménages | 20,6 | Médecins libéraux | 25,0 | Charges externes | 33,7 |
| | | Autres PS libéraux | 35,5 | Biens et imports | 57,8 |
| | | Biologie | 4,8 | Prélèvements | 22,3 |
| | | Transports | 6,8 | Autres | 5,6 |
| | | Pharmacies | 33,5 | | |
| | | Optique et DM | 21,1 | | |
| **Total** | **249,0** | | **249,0** | | **246,1** |

Intermédiaires : centrales d'achat 18,4 Md€, grossistes-répartiteurs 24,1 Md€.

## 3. Fonctionnalités

### 3.1 Réglages [code, test]

| Réglage | Options | Effet |
|---|---|---|
| Année | 2021, 2022, 2023 | Recalcule tous les montants |
| Style | Sobre (clair), Éditorial (sombre) | Habillage |
| Périmètre | CSBM, ONDAM, DCSi | Change le graphe ; bandeau explicatif hors CSBM |
| Couleurs | Neutre, Amont, Aval | Flux gris, ou de la couleur du nœud d'origine, ou de destination |
| Détails | Financeurs, Offreurs de soins, Destinations | Déplie chaque colonne indépendamment (CSBM seulement) |
| Filtre financeur | Tous, AMO + État, AMC, Ménages | Estompe les flux des autres financeurs (inactif en ONDAM) |
| Filtre destination | Tous et 5 familles | Estompe les flux vers les autres familles |
| Filtre profession | 12 professions | Isole les flux d'une profession et affiche leurs montants |
| Réinitialiser | — | Remet tout à zéro, sauf l'année et le style |

### 3.2 Interactions sur le diagramme [code, test]

- Survol d'un nœud : ses flux prennent sa couleur, leurs montants s'affichent, une infobulle donne le montant et la part de la CSBM.
- Clic sur un nœud : fiche avec type, montant, part de la CSBM, texte descriptif, principaux flux amont et aval, liens vers les sources.
- Molette : zoom de 0,4 à 4. Glisser le fond : déplacer. Glisser un nœud : le déplacer verticalement.

### 3.3 Éléments fixes [code]

- Bandeau de cinq indicateurs : CSBM, DCSi, ONDAM, reste à charge (en % et en Md€), importations estimées (32 Md€ en 2023).
- Légende de douze familles de couleurs et symbole « estimation » (hachures).
- Note méthodologique d'une phrase en pied de page.

### 3.4 Contenus éditoriaux [code]

- 29 textes descriptifs : 12 par catégorie d'offreur, 4 par nœud particulier, 6 par famille de destination, 7 par financeur.
- 15 sources référencées : DREES (deux liens), Cnam, CARMF, CARPIMKO, CARCDSF, URSSAF, INSEE, FHF, FHP, ATIH, LEEM, SNITEM, Douanes, OCDE.

## 4. Les données : ce qui est officiel, ce qui est estimé

### 4.1 Ce qui vient d'une source officielle [code]

Par année, cinq grandeurs seulement : CSBM, DCSi, ONDAM, et les trois parts de financement de la CSBM. En vue ONDAM s'y ajoutent les cinq montants de sous-objectifs 2023.

| | CSBM | DCSi | ONDAM | Parts AMO+État / AMC / ménages |
|---|---:|---:|---:|---|
| 2021 | 226,7 | 307,8 | 219,6 | 80,3 / 12,5 / 7,2 % |
| 2022 | 235,8 | 314,3 | 247,6 | 80,2 / 12,6 / 7,2 % |
| 2023 | 249,0 | 325,0 | 247,8 | 80,1 / 12,4 / 7,5 % |

### 4.2 Ce qui est paramétré à la main [code]

Tout le reste est codé en dur, sans référence de tableau, de page ni de millésime :

- le montant de base 2023 de chacun des 19 offreurs (total 248,6 Md€) ;
- la clé de financement de chaque offreur (trois parts AMO+État / AMC / ménages) ;
- le « profil d'emploi » de chaque offreur, c'est-à-dire la répartition de ses recettes entre les destinations (par exemple, hôpital public : 66 % de salaires, 16 % d'achats via centrales, 13 % de charges, 5 % de prélèvements) ;
- la répartition des salaires hospitaliers par métier, identique pour tous les établissements ;
- les profils des deux intermédiaires ;
- les parts importées par type de bien (45 à 85 %) ;
- la ventilation du bloc AMO + État (94,8 / 4,0 / 1,2 %) ;
- les six postes hors CSBM.

Le code le reconnaît (« estimations raisonnées, à raffiner »), mais l'interface ne le dit qu'en pied de page.

### 4.3 Mécanique de calcul [code]

1. Chaque offreur reçoit son montant de base, multiplié par le rapport CSBM de l'année / 248,6.
2. Ce montant est réparti entre financeurs selon sa clé, puis entre destinations selon son profil.
3. Les intermédiaires redistribuent ce qu'ils reçoivent selon leur propre profil.
4. L'ensemble est recalé pour que la colonne des financeurs égale le total officiel du périmètre.
5. Les vues agrégées sont obtenues par fusion des nœuds détaillés.

## 5. Anomalies constatées

### 5.1 Cohérence des chiffres

1. **Les flux ne se conservent pas** [calcul]. Sept profils d'emploi ne totalisent pas 100 % : cliniques 89 %, ESPIC 93 %, sages-femmes 95 %, IDE, MK et autres auxiliaires 99 %, dentistes 102 %. La colonne des destinations totalise 246,1 Md€ pour 249,0 Md€ entrés : 2,9 Md€ disparaissent sans être signalés.
2. **Le financement affiché contredit le bandeau** [calcul]. Les parts officielles sont stockées mais non utilisées par le diagramme, qui produit 80,0 / 11,7 / 8,3 % pour les trois années. En 2023, le bandeau annonce un reste à charge de 7,5 % (19 Md€) et le diagramme montre 21 Md€ pour les ménages ; l'AMC ressort à 29 Md€ au lieu d'environ 31.
3. **Les années ne diffèrent que par un facteur d'échelle** [code]. 2021 et 2022 sont la structure 2023 multipliée par un coefficient : aucune évolution de structure n'est visible.
4. **Le filtre financeur est faux en aval** [code]. Au-delà de la première colonne, chaque flux est attribué en bloc au financeur majoritaire de l'offreur. Filtrer sur « AMC » ne fait donc ressortir que l'aval des opticiens en vue détaillée, et aucun aval en vue agrégée.
5. **La fiche affiche toujours le montant CSBM** [code]. En vue ONDAM, cliquer sur « Établissements publics » (78 Md€ à l'écran) ouvre une fiche à 94 Md€. La « part de la CSBM » est aussi calculée pour des postes hors CSBM.
6. **Le filtre profession change de sens selon le niveau de détail** [code]. En vue agrégée, « sages-femmes » (0,6 Md€) sélectionne tout le nœud « autres PS libéraux » (35 Md€).
7. **Le filtre profession ne couvre que l'exercice libéral** [code]. Les professions hospitalières ne sont pas sélectionnables, et les honoraires perçus en clinique ne sont pas rattachés à la profession.

### 5.2 Points de fond à vérifier sur les sources

Ces doutes reposent sur ma connaissance des publications et n'ont pas été contrôlés ici.

1. **ONDAM 2021 à 219,6 Md€** [à vérifier] : valeur plus proche de l'ONDAM 2020 ; le constaté 2021, dépenses Covid incluses, est de l'ordre de 240 Md€.
2. **Composition de la DCSi** [à vérifier] : l'outil y range les indemnités journalières (16,5 Md€) et un poste « subventions, recherche, formation » (9 Md€), avec des soins de longue durée à 26 Md€. La DCSi au sens international exclut en principe les indemnités journalières, et les soins de longue durée y pèsent environ le double. Le total est juste, la décomposition est probablement inexacte.
3. **Sous-objectifs de l'ONDAM 2023** [à vérifier] : le total est juste (247,8 Md€), la ventilation (établissements 100,6 ; FIR 4,0 ; autres 6,8) est à contrôler sur l'annexe de la LFSS. La répartition à l'intérieur des sous-objectifs est déduite de la CSBM et non des données de l'Assurance Maladie.
4. **Libellé du financeur de l'ONDAM** [à vérifier] : « Assurance maladie + État », alors que l'ONDAM porte sur les seuls régimes obligatoires.
5. **Millésimes mélangés** [à vérifier] : les valeurs 2021 et 2022 semblent issues d'éditions antérieures des comptes de la santé, non révisées. Au moins une édition plus récente (données 2024) est parue depuis.
6. **Liens de sources** [code] : la plupart pointent vers une page d'accueil d'organisme et non vers le document ou le tableau utilisé.

### 5.3 Affichage et ergonomie

1. La fiche porte le libellé « Montant constaté » et la pastille « ESTIMATION » sur tous les nœuds, agrégats officiels compris [code, test].
2. Les hachures « estimation » ne couvrent que les destinations, alors que les montants des offreurs et tous les flux sont aussi estimés [code].
3. La fiche des audioprothésistes n'a pas de texte [code].
4. Le bandeau DCSi écrit « 325 Md€ en 2023 » quelle que soit l'année choisie [code].
5. Hors CSBM, le filtre destination reste cliquable sans effet [test].
6. L'encart d'aide recouvre les derniers nœuds en bas du diagramme [test].
7. La touche Échap ne ferme pas la fiche [test].
8. Sur téléphone, la page est inutilisable (largeur minimale de 900 px, en-tête écrasé) [test].
9. Le survol n'a pas d'équivalent tactile ni clavier ; le diagramme n'a pas d'alternative textuelle [code].
10. Aucun état dans l'adresse : une vue ne peut être ni partagée ni retrouvée [code].
11. Pas d'export (image, données), pas de recherche, pas de comparaison entre années [code].
12. La légende est fixe et ne reflète pas la vue affichée [code].

## 6. Technique

### 6.1 Constitution du fichier [code]

`index.html` est un export empaqueté d'un outil de conception. Il contient :

| Élément | Taille déballée | Rôle |
|---|---:|---|
| Chargeur | ≈ 8 Ko | Déballe le reste au chargement |
| Runtime `dc-runtime` | 52 Ko | Moteur de gabarit propriétaire, généré (« do not edit ») |
| Modèle de données | 46 Ko, 522 lignes | Données, construction et agrégation du graphe |
| Mise en page | 4,5 Ko | Calcul du Sankey (positions, courbes, accolades) |
| Gabarit et composant | 49 Ko | Interface (dont 341 lignes de logique) |
| 18 fichiers de police | 194 Ko | Public Sans et Spectral, soit environ 70 % du poids |

### 6.2 Dépendances externes [test]

Au chargement, la page télécharge **React et ReactDOM depuis `unpkg.com`**. Si ce domaine est filtré ou indisponible, le diagramme ne s'affiche pas : c'est le cas dans l'environnement de test, et c'est un risque sur un réseau d'administration. Aucun autre appel externe n'a été observé : pas de mesure d'audience, pas de cookie.

### 6.3 Qualité et maintenabilité [code]

- Code réutilisable en l'état : le modèle de données et la mise en page (JavaScript simple, sans dépendance).
- Code à réécrire : la couche d'affichage, liée au runtime de l'outil de conception.
- Code mort : quatre palettes de couleurs, un second mécanisme d'agrégation, des tables ONDAM inutilisées, des attributs de flux calculés mais jamais affichés (part importée, reste à charge par flux).
- Absents : tests, fichier Lisez-moi, licence, numéro de version, date des données, mention d'auteur.
- Page : titre « Bundled Page », pas de langue déclarée, pas de description ni d'aperçu de partage.
- Historique : trois dépôts manuels de fichier le 15 juin 2026.

## 7. Synthèse

**Atouts.** Un parti pris clair et rare (suivre l'argent jusqu'à sa destination économique), une lecture en trois niveaux de détail, un graphisme soigné, des textes de fiche justes dans l'ensemble, un moteur de calcul simple et réutilisable.

**Limites.** Cinq chiffres officiels par an et tout le reste paramétré à la main ; des incohérences internes visibles par un lecteur averti ; aucune traçabilité chiffre par chiffre ; un seul axe de lecture ; un usage limité à un poste de travail connecté à un CDN tiers ; ni documentation ni signature.
