# SankHealth — Architecture

Ce document fixe la structure du site, la forme exacte des données et la façon de les faire évoluer. Il complète la feuille de route (`docs/02-feuille-de-route.md`, § 4 et 6), dont il applique les principes.

## 1. Principes

- **Site statique.** Ce qui est dans `main` est ce que GitHub Pages sert, sous `/SankHealth/`. Aucune étape de compilation : modules JavaScript natifs, chargés tels quels par le navigateur.
- **Aucun domaine tiers.** Bibliothèques et polices sont copiées dans le dépôt ; aucune mesure d'audience. Les seules adresses externes sont les liens vers les sources citées, ouverts par le lecteur.
- **Adresses relatives.** Le site fonctionne sous n'importe quel sous-chemin. Seules les balises d'aperçu de partage (`og:url`, `og:image`) portent l'adresse absolue du site, comme l'exige ce format.
- **Données séparées du code.** Tous les chiffres et les textes sont dans `data/*.json` ; le code ne contient aucune valeur.
- **Tests sans installation.** `node --test` suffit (Node 18 ou plus récent).

## 2. Arborescence

```
index.html              page unique : métadonnées, carte d'import, écran de chargement
.nojekyll               GitHub Pages sert les fichiers tels quels
assets/
  styles.css            styles (thèmes clair « Sobre » et sombre « Éditorial »)
  polices.css           déclarations @font-face
  polices/              Public Sans et Spectral (woff2), licence OFL
  icone.svg, apercu.png icône de l'onglet, image d'aperçu de partage (1200 × 630)
data/                   données (§ 3)
src/
  main.js               point d'entrée : charge les données, crée le modèle, monte l'interface
  donnees.js            chargement des fichiers de données, parcours des enregistrements
  statut.js             statuts et provenance des chiffres
  modele.js             construction du graphe des flux
  mise-en-page.js       position des nœuds et tracé des flux
  format.js             mise en forme des nombres et des dates
  fiches.js             texte et sources de la fiche d'un nœud
  export-csv.js         export des données de la vue (CSV pour tableur français)
  legende.js            légende de la vue affichée
  interface/            composants : app, diagramme, fiche, limites, tableau des flux,
                        fenêtre modale, export d'image, couleurs, contrastes
vendor/                 Preact et htm, copiés de leurs paquets npm (voir vendor/LISEZMOI.md)
outils/
  serveur.mjs           serveur local qui reproduit l'adresse GitHub Pages
  extraire-origine.mjs  extrait du prototype d'origine les scripts de référence des tests
  captures.mjs          captures d'écran de la version courante (Playwright)
  profils-emploi.mjs    calcul des profils d'emploi (data/emploi.json) à partir des comptes publiés
tests/                  tests node --test (§ 7), fichiers de référence, outils de test
                        (tests/outils/axe : axe-core, injecté par le test d'accessibilité)
docs/                   cadrage, architecture, captures avant/après
```

## 3. Données

### 3.1 Les fichiers

| Fichier | Contenu |
|---|---|
| `sources.json` | Registre des sources : chaque chiffre y renvoie par un identifiant. |
| `agregats.json` | Agrégats publiés par année : CSBM, DCSi, ONDAM, parts de financement de la CSBM ; base de projection des offreurs. |
| `consommation.json` | **Bloc consommation** (financeur → poste → offreur) : financeurs, offreurs et leurs montants de base, clés de financement, postes hors CSBM, sous-objectifs et postes de l'ONDAM. |
| `emploi.json` | **Bloc emploi des ressources** : destinations, profils d'emploi des offreurs, intermédiaires, clés de répartition communes (« blocs »), parts importées. |
| `nomenclature.json` | Catégories d'offreurs, familles de destinations, nœuds d'écart, périmètres, professions. Pas de chiffre. |
| `textes.json` | Textes des fiches, note méthodologique, aide, pied de page, panneau « Limites ». |
| `site.json` | Version et date de mise à jour du site. |

Les deux blocs sont séparés parce qu'ils n'ont pas la même origine : la consommation pourra être alimentée par un système décisionnel (lot 7) ; l'emploi des ressources relève des comptes des offreurs (lot 2).

### 3.2 L'enregistrement chiffré

Tout chiffre est porté par un **enregistrement** : un objet qui contient un champ `statut`. Aucun nombre ne figure hors d'un enregistrement, à l'exception des rangs d'affichage (`ordre`, `colonne`) et des années (`annee`, `annee_par_defaut`) ; un test le vérifie.

| Champ | Obligatoire | Contenu |
|---|---|---|
| `valeur` ou `valeurs` | oui | Un nombre, ou une série `{ clé: nombre }` dont tous les éléments partagent les métadonnées de l'enregistrement. |
| `unite` | oui | `Md€` ou `part` (fraction de 1 : 0,948 = 94,8 %). |
| `annee` | oui | Année à laquelle se rapporte la valeur. |
| `statut` | oui | `officiel` (repris tel quel d'une publication), `calcule` (dérivé de chiffres officiels par une règle explicite, décrite dans `methode`) ou `estime` (hypothèse de l'auteur). |
| `source` | oui | Identifiant dans `sources.json`. `prototype` désigne les valeurs reprises du prototype d'origine sans source documentée. |
| `reference` | oui | Localisation précise dans la source (tableau, fiche, page). Chaîne vide tant qu'elle n'est pas établie. |
| `date_controle` | oui | Date (AAAA-MM-JJ) à laquelle la valeur a été confrontée à sa source ; `null` tant que ce n'est pas fait. |
| `methode` | si `estime` ou `calcule` | Comment la valeur a été obtenue. Un chiffre estimé sans méthode doit au moins porter une `note`. |
| `note` | non | Réserve ou point à vérifier. |
| `fourchette` | non | Bornes d'une estimation (statut `estime`), dans l'unité de la valeur : `[bas, haut]` pour une `valeur`, `{ clé: [bas, haut] }` pour une série `valeurs` (toutes les clés n'ont pas à être bornées). |

Exemple :

```json
"csbm": {
  "valeur": 249, "unite": "Md€", "annee": 2023,
  "statut": "officiel", "source": "drees", "reference": "", "date_controle": null
}
```

Un **profil d'emploi** répartit les recettes d'un offreur ou d'un intermédiaire entre les destinations. Ce n'est pas lui-même un enregistrement : il porte des `composantes`, dont chacune est un enregistrement avec son propre statut, sa source et, s'il s'agit d'une estimation, sa fourchette. Une composante prend l'une de trois formes :

- `valeurs` : parts directes, par destination ou intermédiaire ;
- `bloc` et `valeur` : une clé de répartition commune de `emploi.json` (`blocs`), multipliée par `valeur` ;
- `profil` et `valeur` : la répartition d'un autre profil, multipliée par `valeur` (par exemple, les honoraires perçus en clinique répartis comme les recettes des médecins spécialistes).

```json
{
  "id": "mg", "libelle": "Médecins généralistes", "applique_a": ["mg"], "annee": 2023,
  "description": "Insee, Ésane 2023, sous-classe 8621Z.",
  "composantes": [
    { "valeurs": { "prelevements": 0.036, "amortissements": 0.038 }, "unite": "part", "annee": 2023,
      "statut": "calcule", "source": "insee_esane_2023", "reference": "…", "date_controle": "2026-12-06", "methode": "…" },
    { "valeurs": { "rev_mg": 0.448, "prelevements": 0.192 }, "unite": "part", "annee": 2023,
      "statut": "estime", "source": "insee_esane_2023", "reference": "…", "date_controle": null, "methode": "…",
      "fourchette": { "rev_mg": [0.405, 0.493], "prelevements": [0.156, 0.230] } }
  ]
}
```

Une même destination peut apparaître dans plusieurs composantes : ses parts s'additionnent, ses bornes aussi. L'ordre des clés fixe l'ordre des flux. Chaque profil totalise 100 % (test de conservation) ; si un profil s'en écartait, l'écart serait affiché (§ 4.3), jamais absorbé.

Les profils et les blocs sont produits par `outils/profils-emploi.mjs`, qui contient les valeurs lues dans les sources (avec leur localisation) et les règles de calcul, puis réécrit `blocs` et `profils` dans `emploi.json` (`node outils/profils-emploi.mjs --ecrire`). Pour modifier un profil, modifier ce script plutôt que le fichier de données.

### 3.3 Le registre des sources

```json
"drees": {
  "libelle": "DREES — Comptes de la santé 2023",
  "organisme": "DREES", "titre": "Comptes de la santé 2023",
  "edition": null, "url": "https://…", "date_consultation": null,
  "note": "…"
}
```

`libelle` est le texte affiché dans les fiches ; `url` vaut `null` quand aucun lien n'est disponible (le libellé est alors affiché sans lien). `edition` et `date_consultation` sont à renseigner au lot 1.

### 3.4 Forme des autres fichiers

**`agregats.json`** : `annee_par_defaut` ; `annees.{AAAA}` avec quatre enregistrements `csbm`, `dcsi`, `ondam` (Md€) et `financement_csbm` (série `secu`, `amc`, `menages`, en parts) ; `base_offreurs` (Md€), somme des montants de base des offreurs.

**`consommation.json`** :

- `financeurs`, `financeurs_detail` : `{ id, libelle, court, couleur }` ; `ventilation_secu` : enregistrement qui ventile « Assurance maladie + État » en `amo`, `etat`, `coll` ;
- `regroupements_offreurs` : `{ id, libelle, categorie, ordre }` (vue agrégée) ;
- `offreurs` : `{ id, libelle, categorie, regroupement, montant_base, cle_financement }`, où `montant_base` (Md€, 2023) et `cle_financement` (série `secu`, `amc`, `menages`) sont des enregistrements ;
- `postes_hors_csbm` : même forme, sans regroupement, avec `perimetres` (liste des périmètres où le poste apparaît : `dcsi`, `ondam`) ;
- `ondam.sous_objectifs` : `{ id, libelle, montant, postes }` ; `ondam.postes` : `{ id, libelle, categorie, assiette }`, où `assiette` vaut `regroupement` (part AMO + État d'un regroupement d'offreurs), `poste_hors_csbm` (montant de base d'un poste hors CSBM) ou `sous_objectif` (poste seul dans son sous-objectif).

**`emploi.json`** :

- `destinations` : `{ id, libelle, famille }` ; `regroupements_destinations` : `{ id, libelle, famille, ordre }` ;
- `parts_importees` : série, par destination ou regroupement, de la part supposée importée, avec sa fourchette ;
- `intermediaires` : `{ id, libelle, categorie, couleur }` ;
- `blocs` : clés de répartition communes, en séries totalisant 100 % (répartition des salaires hospitaliers médicaux et non médicaux par métier) ;
- `profils` : voir § 3.2 ; chaque offreur et chaque intermédiaire relève d'un seul profil.

**`nomenclature.json`** : `categories` et `familles` (`{ id, libelle, couleur, ordre }`), `noeuds_ecart` (`{ id, libelle, colonne }`), `perimetres` (`{ id, libelle, nom_complet, note }` ; la note peut contenir `{montant}` et `{annee}`), `professions` (`{ id, libelle, offreurs }`).

**`textes.json`** : `fiches.categories`, `fiches.noeuds`, `fiches.familles`, `fiches.financeurs`, chacun `{ id: { texte, sources, a_valider? } }` ; `note_methodologique`, `aide_diagramme` ; `pied_de_page` (`signature`, `prototype`) ; `limites` (`titre`, `introduction`, `points: [{ titre, texte }]`). `a_valider: true` signale un texte provisoire : la fiche l'indique au lecteur.

## 4. Modèle de calcul

### 4.1 Construction du graphe

Le graphe a quatre colonnes : financeurs (0), offreurs ou postes (1), intermédiaires (2), destinations (3).

- **Montant d'un offreur** pour l'année affichée : `montant_base × CSBM(année) / base_offreurs`.
- **Financeurs → offreurs** : montant de l'offreur × clé de financement.
- **Offreurs → intermédiaires et destinations** (CSBM seulement) : montant × profil d'emploi ; puis intermédiaires → destinations selon leur propre profil. Le profil est appliqué à toutes les années (structure 2023).
- **Calage** : la colonne des financeurs est ramenée exactement au total publié du périmètre.
- **DCSi** : offreurs de la CSBM et postes hors CSBM dont `perimetres` contient `dcsi` ; pas de colonne aval.
- **ONDAM** : chaque sous-objectif (montant de son année, recalé sur l'ONDAM de l'année affichée) est réparti entre ses postes au prorata de leur assiette.
- **Vues** : les colonnes peuvent être agrégées (regroupements) ou détaillées ; le financeur « Assurance maladie + État » peut être ventilé.

Le format du graphe (nœuds, liens) est documenté en tête de `src/modele.js`.

### 4.2 Statut affiché et provenance

Chaque lien porte la **provenance** des enregistrements dont il dépend : leur statut le plus faible (`officiel` < `calcule` < `estime`) et leur date de contrôle la plus ancienne, ou aucune si l'un d'eux n'a pas été contrôlé (`src/statut.js`). Un nœud prend la provenance de ses flux entrants (sortants s'il n'en a pas), sauf s'il est ancré sur un agrégat : le financeur de la vue ONDAM et les postes seuls dans leur sous-objectif sont officiels.

La provenance d'un flux d'un offreur vers une destination combine celle des seules composantes du profil qui alimentent cette destination.

**Fourchettes.** Un flux dont la part porte une fourchette reçoit des bornes `bas` et `haut` (Md€), recalées et agrégées comme sa valeur. Un nœud dont un flux entrant est borné reçoit une `fourchette` : somme des bornes de ses flux entrants, les flux non bornés comptant pour leur valeur. Les importations (`importationsFourchette`) combinent les bornes des destinations et celles des parts importées.

À l'écran : un nœud estimé est hachuré ; la fiche affiche la pastille du statut réel, « Non contrôlé » tant qu'il n'y a pas de date de contrôle, et la fourchette quand elle existe (« Estimation : 37 à 47 Md€ ») ; le bandeau « Importations » affiche la sienne.

### 4.3 Écarts de répartition

Depuis le lot 2, tous les profils totalisent 100 % et ces nœuds n'apparaissent plus. Le mécanisme est conservé et testé : quand un profil d'emploi ne totalise pas 100 %, l'écart est rendu visible, sans être absorbé :

- profil inférieur à 100 % : la part non répartie va vers le nœud **« Non réparti »** (colonne des destinations) ;
- profil supérieur à 100 % : la part répartie en trop vient du nœud **« Excédent de répartition »** (colonne des financeurs). Elle n'est pas comptée dans le montant de l'offreur, mais l'est dans la hauteur de son nœud, pour que les flux restent jointifs.

Ainsi, ce qui entre dans un nœud en sort. La fiche d'un offreur concerné et celle des nœuds d'écart détaillent les écarts. L'option `ecarts: false` du modèle les masque (utilisée pour le bandeau des importations et la comparaison à l'original).

## 5. Code

| Module | Rôle |
|---|---|
| `donnees.js` | `chargerDonnees(lire)` lit les sept fichiers ; dans le navigateur par HTTP (`lireParHttp`), dans les tests sur le disque. |
| `modele.js` | `creerModele(donnees)` renvoie les nomenclatures et `buildGraph(année, options)`, `importations(année)`, `importationsFourchette(année)`, `ecartsProfils(année)` ; `detaillerProfil` et `resoudreProfil` résolvent un profil d'emploi. |
| `mise-en-page.js` | `computeGraph(graphe, dimensions, déplacements, familles)` : positions, épaisseurs, tracés. |
| `interface/app.js` | Composant principal : état, réglages, filtres, interactions (molette, glisser, Échap). |
| `interface/diagramme.js` | Rendu SVG du diagramme. |
| `interface/fiche.js`, `limites.js`, `tableau.js` | Fenêtres de la fiche, du panneau « Limites » et du tableau des flux (alternative textuelle du diagramme). |
| `interface/fenetre.js` | Fenêtre modale commune : focus piégé, rendu au déclencheur à la fermeture, plein écran sur téléphone. |
| `interface/export-image.js` | Export de la vue en SVG (police embarquée, ligne de source) et en PNG (dessin du SVG sur un canevas), dans le navigateur. |
| `interface/contraste.js` | Rapport de contraste WCAG ; ajustement des textes colorés et de l'encre des puces au niveau AA. |
| `export-csv.js`, `legende.js` | Données de la vue en CSV ; légende des couleurs effectivement dessinées. Sans dépendance au navigateur, testés sous Node. |

**Tailles d'écran.** La mise en page exige une surface d'au moins 900 × 520 unités. Sur un écran plus petit, le diagramme est dessiné à cette surface minimale, aux proportions de l'écran, puis réduit (`App.taille()`) ; le mode présentation réduit de même la surface pour agrandir les textes. Les déplacements et le zoom (molette, doigts) convertissent les coordonnées de l'écran en unités du diagramme (`App.versVue()`).

**Gestes.** Souris et stylet : survol, clic, glisser. Doigt : un premier toucher vaut survol, un second ouvre la fiche ; glisser déplace le diagramme, deux doigts zooment. Clavier : chaque nœud est un bouton (Tab, Entrée ou Espace), le focus vaut survol ; un lien d'évitement mène au diagramme ; P bascule le mode présentation, Échap ferme la fenêtre ouverte puis quitte la présentation.

Le modèle et la mise en page sont des portages du prototype d'origine ; leur résultat est identique à l'original au bit près (test de non-régression).

## 6. Faire évoluer les données

**Ajouter une source.** Ajouter une entrée à `data/sources.json` avec un identifiant court ; renseigner `organisme`, `titre`, `edition`, `url` et `date_consultation`.

**Corriger ou ajouter un chiffre.**

1. Modifier l'enregistrement : `valeur`, `statut`, `source`, `reference` ; `methode` s'il est calculé ou estimé.
2. Une fois la valeur confrontée à sa source, renseigner `date_controle`.
3. Lancer `node --test`. Les tests de conservation et de totaux signalent tout flux qui ne se conserve plus ou tout total qui s'écarte de l'agrégat ; mettre à jour, s'il y a lieu, les listes d'écarts connus qu'ils contiennent (`ECARTS_CONNUS`, `ECARTS_FINANCEMENT_CONNUS`).
4. Le contrôle « les données servies sont identiques aux données de référence » a été retiré au lot 2 ; le test de non-régression, qui porte sur `tests/reference/donnees/`, continue de garantir la logique de calcul. Cette copie a été migrée au schéma des composantes sourcées sans changement de valeur.

**Modifier un profil d'emploi.** Modifier `outils/profils-emploi.mjs` (valeurs d'entrée et règles), lancer `node outils/profils-emploi.mjs` pour contrôler les totaux, puis `node outils/profils-emploi.mjs --ecrire`.

**Ajouter un offreur ou une destination.** L'ajouter dans `consommation.json` ou `emploi.json` avec sa catégorie ou sa famille, l'inclure dans un profil d'emploi, lui donner un texte de fiche dans `textes.json`. Le test de validité des données contrôle les références croisées.

**Changer un texte.** Modifier `textes.json` ; ajouter `a_valider: true` tant que l'auteur ne l'a pas validé.

**Publier une version.** Mettre à jour `data/site.json` (`version`, `mise_a_jour`).

## 7. Lancer et tester

```bash
node outils/serveur.mjs
```

Puis ouvrir `http://localhost:8000/SankHealth/`. Un serveur est nécessaire : les navigateurs n'exécutent pas les modules JavaScript ouverts directement depuis le disque.

```bash
node --test
```

| Test | Vérifie |
|---|---|
| `non-regression` | 3 années × 3 périmètres × 8 niveaux de détail : graphe et mise en page identiques à l'original (commit `3cdb023`). |
| `conservation` | Profils et blocs à 100 % (liste des écarts connus vide) ; entrées = sorties pour chaque offreur et intermédiaire ; destinations = CSBM ; fourchettes bien formées et encadrant leur valeur ; mécanisme des écarts vérifié sur des données modifiées. |
| `totaux` | Chaque colonne somme à l'agrégat publié, pour chaque année, périmètre et niveau de détail ; sous-objectifs ONDAM ; clés de financement. |
| `donnees` | Forme des enregistrements, statut, source connue du registre, références croisées, textes à valider. |
| `domaines` | Aucune adresse de domaine tiers dans les fichiers servis, hors liens de sources ; ressources relatives et présentes. |
| `fumee` | Si Playwright est installé : chargement depuis un serveur local, aucune requête hors origine, aucune erreur en console, réglages et interactions de l'inventaire (§ 3). Sinon, le test est sauté. |
| `exports` | Export CSV (format tableur français, cohérence avec les totaux pour chaque année, périmètre et niveau de détail), légende de la vue, calcul des contrastes. |
| `usage-en-direct` | Si Playwright est installé : téléphone et tablette (aucun débordement horizontal, réglages, toucher d'un nœud, déplacement et zoom à deux doigts), parcours au clavier, tableau des flux, exports CSV, SVG et PNG, mode présentation, légende, mouvement réduit. |
| `accessibilite` | Si Playwright est installé : règles WCAG 2.1 A et AA d'axe-core sur la page et les fenêtres, dans les deux styles et sur téléphone ; contrastes calculés des textes du diagramme et des puces actives. |

Captures d'écran de la version courante (Playwright requis) : `node outils/captures.mjs <dossier> [échelle] [format] [racine]`, sur ordinateur, téléphone et tablette ; `racine` sert une autre copie du site (version antérieure). Les captures avant/après du lot 0 sont dans `docs/captures/`, celles des lots 2 et 4 dans `docs/captures/lot-2/` et `docs/captures/lot-4/`.

## 8. Choix techniques

**Preact et htm plutôt que JavaScript sans cadriciel.** Le prototype était un composant React, compilé dans le navigateur par Babel, avec React et Babel chargés depuis unpkg.com. Deux options respectaient la consigne (aucune dépendance externe, aucune compilation) :

| Option | Pour | Contre |
|---|---|---|
| JavaScript sans cadriciel | Aucune bibliothèque. | Réécrire la gestion de l'état et le rendu ; risque de régression sur chaque interaction ; code plus long à faire évoluer (lots 3 et 4 : parcours, fiches enrichies, accessibilité). |
| **Preact + htm (retenu)** | Même modèle de composants que React : la logique d'origine se reprend presque ligne à ligne, d'où une parité vérifiable. Gabarits en JavaScript standard (htm), sans JSX ni compilation. 16 ko au total, trois fichiers copiés tels quels. | Une bibliothèque à mettre à jour de loin en loin (procédure dans `vendor/LISEZMOI.md`). |

Le composant principal est une classe : c'est la forme la plus proche de l'original, et elle évite les accroches (hooks) là où elles n'apportent rien.

**Carte d'import.** `index.html` déclare une carte d'import qui fait correspondre le module nu `preact` au fichier de `vendor/` : les fichiers des paquets npm restent intacts.

**Polices.** Public Sans et Spectral, sous licence SIL Open Font, sont servies depuis `assets/polices/` avec les mêmes découpages par alphabet que Google Fonts, pour un rendu identique.

**Données en JSON, lues par HTTP.** Le JSON se relit et se compare facilement (revue des demandes de fusion), se valide par les tests et peut être produit demain par un autre outil. Les sept fichiers sont lus en parallèle au chargement (≈ 75 ko).

**Écarts rendus visibles plutôt qu'absorbés.** Normaliser les profils à 100 % aurait modifié des valeurs, ce que le lot 0 exclut ; les écarts ont donc été portés par deux nœuds dédiés jusqu'à la révision des profils (lot 2), qui les a fait disparaître en re-sourçant les profils. Un reliquat non documenté par une source (cliniques : 0,6 % des recettes) est montré comme une composante estimée vers la destination « Autres », jamais réparti en silence.

**Profils calculés par un script.** Les profils combinent des dizaines de valeurs lues dans les sources ; les écrire à la main dans le JSON aurait rendu les règles invisibles. Le script `outils/profils-emploi.mjs` garde ensemble les valeurs lues, leur localisation et les règles, et le JSON reste la seule chose que le site lit.
