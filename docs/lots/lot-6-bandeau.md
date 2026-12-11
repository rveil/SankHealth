# Lot 6 — Bandeau enrichi et fenêtres « i »

Objectif : contextualiser les tuiles du bandeau (CSBM, ONDAM, DCSi, reste à charge, importations, puis pathologies). Pour les trois agrégats, une ligne permanente de contexte (part du PIB, montant par habitant). Pour chaque tuile, un bouton « i » qui ouvre une fenêtre explicative avec un graphique de contexte.

Décisions de l’auteur du 11 décembre 2026 ; note de cadrage `docs/recherche/bandeau.md` (phase 1) et maquette `docs/recherche/bandeau-maquette.html`. Les choix du § 7 de la note sont à reporter ici quand l’auteur les aura tranchés.

Calendrier : après la fusion de l’interface des pathologies (lot 5), qui ajoute le 4e périmètre et donc la 6e tuile. Branche `claude/lot-bandeau`, repartie de `main` à ce moment.

## Existant

- Bandeau : `src/interface/app.js`, `render()`, `choixPerimetre` et `kpis` ; styles `.hf-indicateurs`, `.hf-indicateur` (`assets/styles.css`, l. 67 à 79 et règles d’écran l. 541 à 564).
- Fenêtre : `src/interface/fenetre.js` (focus piégé, retour au déclencheur par `data-info`) ; modèle à suivre : `src/interface/limites.js` et `S.panneau === 'limites'`.
- Ratios : `ratios()` et `contexte()` de `src/perspective.js` (part du PIB, euros par habitant, statut le moins bon des composantes, années provisoires).
- Données : `data/agregats.json` (CSBM, DCSi, financements, ONDAM et sous-objectifs, IJ) ; `data/perspective.json` (PIB, population) ; extrait `sources/drees/cns_financement-2021-2025.csv` (postes q10000 à q30000) ; vue ONDAM du modèle (`buildGraph(annee, { perimetre: 'ondam' })`, nœuds d’écart).
- Petits graphiques existants : `src/interface/courbe.js`.

## À faire

1. **Ligne de contexte** sous la CSBM, l’ONDAM et la DCSi : « {part_pib} du PIB · {par_habitant} €/hab. », par `ratios()`, statut et année provisoire signalés (info-bulle). Aucune ligne pour le reste à charge et les importations.
2. **Bouton « i »** sur chaque tuile, à côté du bouton de périmètre, jamais imbriqué. Nom accessible « À propos : {libellé} ». Il ouvre `S.panneau = 'info-<tuile>'` par `Fenetre` et ne change ni le périmètre ni l’année.
3. **Fenêtre** (`src/interface/info-indicateur.js`, à créer) :
   - nature ;
   - définition ;
   - usages ;
   - ce que l’indicateur comprend et ne comprend pas ;
   - schéma commun (agrégats seulement) ;
   - graphique de contexte, avec sa source, son édition, son année et son statut.

   Les textes sont dans `data/textes.json`, clé `bandeau`, repris de la note (§ 3), sans montant ni pourcentage écrit à la main : gabarits `{montant}`, `{annee}`, `{part_pib}`, `{par_habitant}`, `{rac_part}`.
4. **Schéma d’emboîtement** CSBM, ONDAM et DCSi (note, § 4) : module pur `src/emboitement.js`, qui calcule les segments de l’année à partir des agrégats et de la vue ONDAM, plus un rendu SVG. Chaque barre égale son agrégat ; la partie commune est celle de la vue ONDAM ; aucun écart n’est créé ni absorbé.
5. **Graphiques de contexte** : un module de rendu SVG (`src/interface/graphiques-contexte.js`), chacun avec un tableau de données accessible (bouton « Voir les données ») et une palette au contraste vérifié dans les deux habillages.

   | Fenêtre | Graphique |
   |---|---|
   | CSBM | Barres empilées par financeur et part du reste à charge, années du site |
   | ONDAM | Treemap de la COFOG, niveau 1 ; mention de champ obligatoire |
   | DCSi | Barres horizontales en % du PIB, France, UE et pays retenus, année et statut affichés |
   | Reste à charge | Barres par décile ; données 2023, indépendantes du sélecteur d’année, mention de champ |
   | Importations | Soldes par catégorie et part dans le solde total CAF/FAB ; aucun rapprochement en montant avec l’estimation du site |
   | Pathologies | Rapprochement avec l’ONDAM et la part Sécurité sociale de la CSBM (`src/pathologies.js`) |

6. **Données nouvelles** : `data/contexte.json`, où chaque série est un enregistrement chiffré (valeurs, unité, années, statut, source, référence au tableau et à la page, date de contrôle, licence).
   - Extraits bruts dans `sources/<organisme>/` avec un LISEZMOI et leur empreinte : Insee 3.301 ; tableur de la fiche 29 de la DREES ; XLSX des fiches 14 et 15 du panorama de la complémentaire santé ; douanes.
   - Script d’import `outils/importer-contexte.mjs`.
   - Sources au registre (note, § 8).
   - Le site de la DREES refuse le téléchargement automatique des XLSX : téléchargement manuel par l’auteur ou par la session principale.
7. **6e tuile** (pathologies) : bouton de périmètre, montant total de la cartographie, bouton « i ». Pour une année hors de la cartographie (2025), la tuile est désactivée, avec la mention « non publié ».
8. **Documentation** :
   - Lisez-moi : une phrase sur le bouton « i » ;
   - Guide ;
   - Sources et méthodes ;
   - `docs/architecture.md` (nouveaux modules et fichier) ;
   - `docs/mise-a-jour.md` (mise à jour annuelle des séries de contexte, avec leurs dates de parution) ;
   - `docs/arbitrages.md`, selon le choix 2 de la note.

## Tests

- **Ratios** : la ligne de contexte égale le montant divisé par le PIB et par la population de l’année, pour chaque agrégat et chaque année. Statut « provisoire » quand le PIB ou la population l’est.
- **Emboîtement** : pour chaque année, les segments de chaque barre totalisent l’agrégat publié (au millier d’euros) ; la partie commune est égale dans les barres CSBM et ONDAM ; aucun segment n’est négatif. Une année où l’écart change de sens (2021, 2022) est testée.
- **Données de contexte** :
  - valeurs égales aux extraits ;
  - somme des fonctions COFOG égale au total ;
  - pour la France, la valeur de la fiche 29 est égale à la DCSi divisée par le PIB du site, à 0,1 point près ; sinon, l’écart est affiché et documenté.
- **Textes** : aucun nombre écrit à la main dans `textes.bandeau`. Étendre le test existant des textes fixes.
- **Interface** :
  - bouton « i » focalisable, sans bouton imbriqué ;
  - Échap ferme la fenêtre et rend le focus au bouton ;
  - le périmètre ne change pas ;
  - axe-core sans violation ;
  - chaque graphique a un titre et des données accessibles.
- **Écrans** (1440, 1024, 768, 390 px, avec six tuiles et l’année) : ni défilement horizontal, ni libellé tronqué, ni erreur de console. Point délicat : 1024 à 1100 px.

## Hors champ

- Aucune comparaison internationale dans le diagramme ni ailleurs que dans la fenêtre de la DCSi.
- Pas de série de reste à charge par décile tant que la DREES n’en publie pas une raccordée.
- Pas de révision de la méthode d’estimation des importations du site dans ce lot.
