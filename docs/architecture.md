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
sources/drees/          extrait brut des comptes de la santé de la DREES (jeu « cns_financement ») et son LISEZMOI
src/
  main.js               point d'entrée : charge les données, crée le modèle, monte l'interface
  donnees.js            chargement des fichiers de données, parcours des enregistrements
  statut.js             statuts et provenance des chiffres
  modele.js             construction du graphe des flux
  mise-en-page.js       position des nœuds et tracé des flux
  format.js             mise en forme des nombres et des dates
  interface/            composants : app, diagramme, fiche, limites, couleurs
vendor/                 Preact et htm, copiés de leurs paquets npm (voir vendor/LISEZMOI.md)
outils/
  serveur.mjs           serveur local qui reproduit l'adresse GitHub Pages
  extraire-origine.mjs  extrait du prototype d'origine les scripts de référence des tests
  importer-drees.mjs    dérive de l'extrait DREES les financements des offreurs et les agrégats CSBM et DCSi
  json.mjs              écriture des fichiers de données (mise en forme stable)
  captures.mjs          captures d'écran de la version courante (Playwright)
tests/                  tests node --test (§ 7) et fichiers de référence
docs/                   cadrage, architecture, captures avant/après
```

## 3. Données

### 3.1 Les fichiers

| Fichier | Contenu |
|---|---|
| `sources.json` | Registre des sources : chaque chiffre y renvoie par un identifiant. |
| `agregats.json` | Agrégats publiés par année : CSBM, DCSi et leur financement par financeur (DREES), ONDAM réalisé et ses sous-objectifs, indemnités journalières des soins de ville de l'ONDAM. |
| `consommation.json` | **Bloc consommation** (financeur → poste → offreur) : financeurs, offreurs avec leur règle de correspondance aux postes de la DREES et leur financement par année et par financeur, postes hors CSBM, sous-objectifs et postes de l'ONDAM. |
| `emploi.json` | **Bloc emploi des ressources** : destinations, profils d'emploi des offreurs, intermédiaires, clés de répartition communes (« blocs »), parts importées. |
| `nomenclature.json` | Catégories d'offreurs, familles de destinations, nœuds d'écart, périmètres, professions. Pas de chiffre. |
| `textes.json` | Textes des fiches, note méthodologique, aide, pied de page, panneau « Limites ». |
| `site.json` | Version et date de mise à jour du site. |

Les deux blocs sont séparés parce qu'ils n'ont pas la même origine : la consommation pourra être alimentée par un système décisionnel (lot 7) ; l'emploi des ressources relève des comptes des offreurs (lot 2).

### 3.2 L'enregistrement chiffré

Tout chiffre est porté par un **enregistrement** : un objet qui contient un champ `statut`. Aucun nombre ne figure hors d'un enregistrement, à l'exception des rangs d'affichage (`ordre`, `colonne`) et des années (`annee`, `annee_par_defaut`) ; un test le vérifie.

| Champ | Obligatoire | Contenu |
|---|---|---|
| `valeur`, `valeurs` ou `par_annee` | oui | Un nombre ; une série `{ clé: nombre }` ; ou une série par année `{ "AAAA": { clé: nombre } }`. Tous les éléments partagent les métadonnées de l'enregistrement. |
| `unite` | oui | `Md€` ou `part` (fraction de 1 : 0,948 = 94,8 %). |
| `annee` | oui | Année à laquelle se rapporte la valeur ; `null` pour une série `par_annee`, dont les clés sont les années. |
| `statut` | oui | `officiel` (repris tel quel d'une publication), `calcule` (dérivé de chiffres officiels par une règle explicite, décrite dans `methode`) ou `estime` (hypothèse de l'auteur). |
| `source` | oui | Identifiant dans `sources.json`. `prototype` désigne les valeurs reprises du prototype d'origine sans source documentée. |
| `reference` | oui | Localisation précise dans la source (tableau, fiche, page). Chaîne vide tant qu'elle n'est pas établie. |
| `date_controle` | oui | Date (AAAA-MM-JJ) à laquelle la valeur a été confrontée à sa source ; `null` tant que ce n'est pas fait. |
| `methode` | si `estime` ou `calcule` | Comment la valeur a été obtenue. Un chiffre estimé sans méthode doit au moins porter une `note`. |
| `note` | non | Réserve ou point à vérifier. |
| `fourchette` | non | `[bas, haut]` pour une estimation, dans l'unité de la valeur (prévu pour le lot 2). |

Exemples :

```json
"csbm": {
  "valeur": 256.451579, "unite": "Md€", "annee": 2025, "statut": "officiel", "source": "drees_cns",
  "reference": "data.drees, jeu « cns_financement » (comptes de la santé, édition 2026), poste p00000 …, financeur f000, année 2025.",
  "date_controle": "2026-12-06"
}
```

```json
"financement": {
  "par_annee": { "2024": { "amo": 8.900691, "etat": 0.046606, "amc": 1.695503, "menages": 0.748449 }, "…": {} },
  "unite": "Md€", "annee": null, "statut": "officiel", "source": "drees_cns", "reference": "…", "date_controle": "2026-12-06"
}
```

Un **profil d'emploi** est un enregistrement particulier : au lieu de `valeurs`, il porte des `composantes` dont la somme donne la part de chaque destination dans les recettes de l'offreur.

```json
{
  "id": "espic", "libelle": "ESPIC", "applique_a": ["espic"],
  "composantes": [
    { "bloc": "salaires_hospitaliers", "facteur": 0.5 },
    { "parts": { "sal_prive": 0.1, "rev_ms": 0.04, "centrales": 0.11 } },
    { "bloc": "charges_hospitalieres" },
    { "parts": { "prelevements": 0.05 } }
  ],
  "unite": "part", "annee": 2023, "statut": "estime", "source": "prototype",
  "reference": "", "date_controle": null, "methode": "…"
}
```

Une composante `bloc` reprend une clé de répartition commune de `emploi.json` (`blocs`), multipliée par `facteur` s'il est donné ; une composante `parts` donne directement des parts. L'ordre des clés fixe l'ordre des flux. Un profil n'est pas tenu de totaliser 100 % : l'écart est affiché (§ 4.3), jamais absorbé.

### 3.3 Le registre des sources

```json
"drees_cns": {
  "libelle": "DREES — Comptes de la santé, édition 2026 (jeu « cns_financement »)",
  "organisme": "DREES", "titre": "Les comptes de la santé — répartition par financeur …",
  "edition": "Édition 2026 (données 2010 à 2025) …", "url": "https://data.drees.solidarites-sante.gouv.fr/…",
  "date_consultation": "2026-12-06", "note": "…"
}
```

`libelle` est le texte affiché dans les fiches ; `url` pointe vers le document ou le jeu de données utilisé, et vaut `null` quand aucun lien n'est disponible (le libellé est alors affiché sans lien). Une source consultée renseigne `edition` et `date_consultation` ; un chiffre n'a de `date_controle` que si sa source a été consultée ce jour-là (test).

### 3.4 Forme des autres fichiers

**`agregats.json`** : `edition_drees` (édition des comptes de la santé, affichée dans la note méthodologique) ; `annee_par_defaut` ; `annees.{AAAA}` avec `donnees_provisoires` (facultatif) et les enregistrements `csbm`, `dcsi`, `ondam` (ONDAM réalisé), `financement_csbm` et `financement_dcsi` (séries par financeur détaillé, Md€), `ondam_sous_objectifs` (série par sous-objectif, Md€) et `ij` (indemnités journalières des soins de ville de l'ONDAM, assiette de la vue ONDAM). Le financement de la CSBM peut aussi être donné en parts (`unite: "part"`, par financeur du diagramme), forme de la copie de référence.

**`consommation.json`** :

- `financeurs` : `{ id, libelle, court, couleur, composantes }`, où `composantes` liste les financeurs détaillés qu'il regroupe (« secu » = `amo` + `etat`) ; `financeurs_detail` : `{ id, libelle, court, couleur }`. Financeurs détaillés et codes de la DREES : `amo` = Sécurité sociale (f110), `etat` = administrations publiques centrales et locales (f120), `amc` = organismes complémentaires (f200), `menages` (f300), `entreprises` (f400, hors CSBM) ;
- `regroupements_offreurs` : `{ id, libelle, categorie, ordre }` (vue agrégée) ;
- `offreurs` : `{ id, libelle, categorie, regroupement, drees, financement }`. `drees` est la règle de correspondance : `postes` (codes de postes de la DREES dont l'offreur est la somme), `poids` (enregistrement facultatif : poids relatif quand plusieurs offreurs se partagent les mêmes postes), `report_negatif` (facultatif : report d'un montant négatif publié sur un autre offreur). `financement` est l'enregistrement `par_annee` (Md€ par financeur détaillé) que `outils/importer-drees.mjs` en dérive ; son statut est `officiel` (un poste repris tel quel), `calcule` (somme de postes, poste obtenu par différence, report) ou `estime` (part d'un poste) ;
- `postes_hors_csbm` : `{ id, libelle, categorie, perimetres, drees, financement }` pour les postes de la DCSi (soins de longue durée, prévention, gouvernance) ; un poste propre à l'ONDAM (indemnités journalières) porte à la place `montant_agregat`, clé de l'agrégat annuel qui donne son montant ;
- `ondam` : `financeur` (libellé du financeur de la vue), `assiette_financeurs` (financeurs détaillés de l'assiette « regroupement »), `sous_objectifs` : `{ id, libelle, postes }` (montants dans `agregats.json`), `postes` : `{ id, libelle, categorie, assiette }`, où `assiette` vaut `regroupement` (financement par la Sécurité sociale des offreurs d'un regroupement, l'année affichée), `poste_hors_csbm` (montant du poste hors CSBM) ou `sous_objectif` (poste seul dans son sous-objectif).

**`emploi.json`** :

- `destinations` : `{ id, libelle, famille }` ; `regroupements_destinations` : `{ id, libelle, famille, ordre }` ;
- `parts_importees` : série, par destination ou regroupement, de la part supposée importée ;
- `intermediaires` : `{ id, libelle, categorie, couleur }` ;
- `blocs` : clés de répartition communes, en séries ;
- `profils` : voir § 3.2 ; chaque offreur et chaque intermédiaire relève d'un seul profil.

**`nomenclature.json`** : `categories` et `familles` (`{ id, libelle, couleur, ordre }`), `noeuds_ecart` (`{ id, libelle, colonne }`), `perimetres` (`{ id, libelle, nom_complet, note, indicateur }` ; la note peut contenir `{montant}` (agrégat du périmètre) et `{annee}` ; `indicateur` est le sous-titre du bandeau), `professions` (`{ id, libelle, offreurs }`).

**`textes.json`** : `fiches.categories`, `fiches.noeuds`, `fiches.familles`, `fiches.financeurs`, chacun `{ id: { texte, sources, a_valider? } }` ; `note_methodologique` (peut contenir `{annee}`, `{edition}` et `{provisoire}`), `aide_diagramme` ; `pied_de_page` (`signature`, `prototype`) ; `limites` (`titre`, `introduction`, `points: [{ titre, texte }]`). `a_valider: true` signale un texte provisoire : la fiche l'indique au lecteur.

## 4. Modèle de calcul

### 4.1 Construction du graphe

Le graphe a quatre colonnes : financeurs (0), offreurs ou postes (1), intermédiaires (2), destinations (3).

- **Financeurs → offreurs** : pour l'année affichée, montant de chaque financeur détaillé lu dans `financement.par_annee`, regroupé par financeur du diagramme ; le lien garde le détail (`detail`). Le montant de l'offreur est la somme de ses financements.
- **Offreurs → intermédiaires et destinations** (CSBM seulement) : montant × profil d'emploi ; puis intermédiaires → destinations selon leur propre profil.
- **Pas de calage** : les colonnes sont la somme des montants des données. Les tests vérifient qu'elles égalent l'agrégat publié du périmètre et son financement, chaque année.
- **DCSi** : offreurs de la CSBM et postes hors CSBM dont `perimetres` contient `dcsi` (soins de longue durée, prévention, gouvernance) ; pas de colonne aval.
- **ONDAM** : chaque sous-objectif (montant réalisé de l'année) est réparti entre ses postes au prorata de leur assiette. Si les sous-objectifs publiés, arrondis, totalisent moins que l'ONDAM publié, l'écart est affiché dans un poste « Écart d'arrondi des sous-objectifs ».
- **Vues** : les colonnes peuvent être agrégées (regroupements) ou détaillées ; le financeur « Assurance maladie + État » peut être ventilé en Sécurité sociale et État et collectivités, selon le détail porté par chaque lien.

Le format du graphe (nœuds, liens) est documenté en tête de `src/modele.js`.

### 4.2 Statut affiché et provenance

Chaque lien porte la **provenance** des enregistrements dont il dépend : leur statut le plus faible (`officiel` < `calcule` < `estime`) et leur date de contrôle la plus ancienne, ou aucune si l'un d'eux n'a pas été contrôlé (`src/statut.js`). Un nœud prend la provenance de ses flux entrants (sortants s'il n'en a pas), sauf s'il est ancré sur un agrégat : les financeurs (CSBM, DCSi : financement publié ; ONDAM : ONDAM publié), les postes seuls dans leur sous-objectif, et les regroupements qui contiennent tous les offreurs se partageant un poste de la DREES (le secteur hospitalier public, somme des cinq catégories estimées, est officiel).

À l'écran : un nœud estimé est hachuré ; la fiche affiche la pastille du statut réel et « Non contrôlé » tant qu'il n'y a pas de date de contrôle.

### 4.3 Écarts de répartition

Quand un profil d'emploi ne totalise pas 100 %, l'écart est rendu visible, sans être absorbé :

- profil inférieur à 100 % : la part non répartie va vers le nœud **« Non réparti »** (colonne des destinations) ;
- profil supérieur à 100 % : la part répartie en trop vient du nœud **« Excédent de répartition »** (colonne des financeurs). Elle n'est pas comptée dans le montant de l'offreur, mais l'est dans la hauteur de son nœud, pour que les flux restent jointifs.

Ainsi, ce qui entre dans un nœud en sort. La fiche d'un offreur concerné et celle des nœuds d'écart détaillent les écarts. L'option `ecarts: false` du modèle les masque (utilisée pour le bandeau des importations et la comparaison à l'original).

## 5. Code

| Module | Rôle |
|---|---|
| `donnees.js` | `chargerDonnees(lire)` lit les sept fichiers ; dans le navigateur par HTTP (`lireParHttp`), dans les tests sur le disque. |
| `modele.js` | `creerModele(donnees)` renvoie les nomenclatures et `buildGraph(année, options)`, `importations(année)`, `ecartsProfils(année)`. |
| `mise-en-page.js` | `computeGraph(graphe, dimensions, déplacements, familles)` : positions, épaisseurs, tracés. |
| `interface/app.js` | Composant principal : état, réglages, filtres, interactions (molette, glisser, Échap). |
| `interface/diagramme.js` | Rendu SVG du diagramme. |
| `interface/fiche.js`, `limites.js` | Fenêtres de la fiche et du panneau « Limites ». |

Le modèle et la mise en page sont des portages du prototype d'origine ; sur la copie de référence, leur résultat est identique à l'original, aux arrondis de calcul près (de l'ordre de 1e-13 Md€), pour les vues CSBM et ONDAM (test de non-régression).

## 6. Faire évoluer les données

**Ajouter une source.** Ajouter une entrée à `data/sources.json` avec un identifiant court ; renseigner `organisme`, `titre`, `edition`, `url` et `date_consultation`.

**Nouvelle édition des comptes de la santé.** Télécharger le jeu « cns_financement » de data.drees, refaire l'extrait de `sources/drees/` (voir son LISEZMOI), mettre à jour son empreinte dans `tests/drees.test.mjs`, l'édition (`edition_drees`, constante d'édition de `outils/importer-drees.mjs`, registre des sources), puis lancer `node outils/importer-drees.mjs` et `node --test`. Une nouvelle année demande aussi son ONDAM réalisé, ses sous-objectifs et ses indemnités journalières dans `agregats.json`. Les correspondances entre offreurs et postes de la DREES sont dans le champ `drees` de `consommation.json`.

**Corriger ou ajouter un chiffre.**

1. Modifier l'enregistrement : `valeur`, `statut`, `source`, `reference` ; `methode` s'il est calculé ou estimé.
2. Une fois la valeur confrontée à sa source, renseigner `date_controle`.
3. Lancer `node --test`. Les tests de conservation et de totaux signalent tout flux qui ne se conserve plus ou tout total qui s'écarte de l'agrégat ; mettre à jour, s'il y a lieu, les listes d'écarts connus qu'ils contiennent (`ECARTS_CONNUS`, `ECARTS_FINANCEMENT_CONNUS`).
4. Le test de non-régression porte sur la copie de référence `tests/reference/donnees/` (valeurs du prototype, migrée au schéma du lot 1 par `tests/reference/migrer-lot1.mjs`) : il garantit la logique de calcul indépendamment des valeurs servies.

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
| `non-regression` | Sur la copie de référence : 3 années × 2 périmètres (CSBM, ONDAM) × 8 niveaux de détail, graphe et mise en page identiques à l'original (commit `3cdb023`). La vue DCSi n'est plus comparée : sa logique a changé au lot 1 (plus de projection ni de calage). |
| `conservation` | Entrées = sorties pour chaque offreur et intermédiaire ; liste explicite des profils qui ne totalisent pas 100 % et écart net par année. |
| `totaux` | Chaque colonne égale l'agrégat publié, pour chaque année, périmètre et niveau de détail ; montants et parts de financement égaux aux officiels (et au bandeau) ; somme des offreurs = CSBM ; sous-objectifs ONDAM = ONDAM, à l'écart d'arrondi affiché près. |
| `drees` | Extrait DREES intact (empreinte) ; données servies identiques à ce que l'import recalcule ; additivité de la nomenclature ; statut des offreurs et des nœuds. |
| `donnees` | Forme des enregistrements, statut, source connue du registre, date de contrôle cohérente avec la consultation de la source, références croisées, textes à valider. |
| `domaines` | Aucune adresse de domaine tiers dans les fichiers servis, hors liens de sources ; ressources relatives et présentes. |
| `fumee` | Si Playwright est installé : chargement depuis un serveur local, aucune requête hors origine, aucune erreur en console, réglages et interactions de l'inventaire (§ 3), toutes les années des données proposées, valeurs du bandeau conformes aux données. Sinon, le test est sauté. |

Captures d'écran de la version courante (Playwright requis) : `node outils/captures.mjs <dossier>`. Les captures avant/après du lot 0 sont dans `docs/captures/`.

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

**Écarts rendus visibles plutôt qu'absorbés.** Normaliser les profils à 100 % aurait modifié des valeurs, ce que le lot 0 exclut ; les écarts sont donc portés par deux nœuds dédiés, jusqu'à la révision des profils (lot 2).
