# Lot 6 — Bandeau enrichi et fenêtres « i »

Objectif : contextualiser les tuiles du bandeau (CSBM, ONDAM, DCSi, reste à charge, importations, puis pathologies). Pour les trois agrégats, une ligne permanente de contexte (part du PIB, montant par habitant). Pour chaque tuile, un bouton « i » qui ouvre une fenêtre explicative avec un graphique de contexte.

Décisions de l’auteur du 11 décembre 2026 ; note de cadrage `docs/recherche/bandeau.md` (phase 1) et maquette `docs/recherche/bandeau-maquette.html`.

Choix tranchés le 11 décembre 2026 (note, § 7 ; `docs/arbitrages.md`) :
1. Comparaison internationale : tableur de la fiche 29 de la DREES, édition 2026. France et autres pays au même millésime, moyenne de l’UE, pas de moyenne de l’OCDE.
2. Report de la comparaison internationale levé pour ce seul graphique ; raison corrigée dans `docs/arbitrages.md`.
3. Treemap de l’ONDAM : dépenses publiques par fonction (Insee, COFOG niveau 1, tableau 3.301), santé entière, ONDAM cité à côté avec la mention de champ.
4. Reste à charge par décile : primes et reste à charge après AMC en % du revenu (fiche 15, graphique 1), reste à charge avant et après AMC en euros par personne (fiche 14, graphiques 1 et 6), sans calcul du site ; dispersion (fiche 15, graphique 4) en second graphique.
5. Balance commerciale : séries A129 « brutes estimées » de lekiosque, 2011 à 2025, plus 2000 et 2010 de l’analyse annuelle 2025. C’est la même base que les tableaux de synthèse (décision de l’auteur du 11 décembre 2026, qui remplace les données détaillées en open data : celles-ci sont brutes de collecte, avec des ruptures de série depuis 2022). Le solde santé est montré à côté du solde total des biens, sans pourcentage, avec le détail entre pharmacie et dispositifs médicaux (électromédical ; instruments médicaux et optique).
6. Graphique de la CSBM : 2021 à 2025.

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
   | CSBM | Barres empilées par financeur et part du reste à charge, 2021 à 2025 |
   | ONDAM | Treemap de la COFOG, niveau 1, santé entière, ONDAM cité à côté ; mention de champ obligatoire |
   | DCSi | Barres horizontales en % du PIB, France, UE et quatre à six pays, années 2024 et 2025 (provisoire) distinguées |
   | Reste à charge | Barres par décile, en % du revenu et en euros, puis la dispersion ; données 2023, indépendantes du sélecteur d’année, mention de champ |
   | Importations | Solde santé annuel, détaillé entre pharmacie et dispositifs médicaux (électromédical ; instruments médicaux et optique), 2011 à 2025 plus 2000 et 2010, et solde total des biens à côté, sans pourcentage ; aucun rapprochement en montant avec l’estimation du site |
   | Pathologies | Rapprochement avec l’ONDAM et la part Sécurité sociale de la CSBM (`src/pathologies.js`) ; mention ODbL de data.ameli dans la fenêtre, selon `LICENCES.md` (version 0.45.2) |

6. **Données nouvelles** : `data/contexte.json`, où chaque série est un enregistrement chiffré (valeurs, unité, années, statut, source, référence au tableau et à la page, date de contrôle, licence).
   - Extraits bruts dans `sources/<organisme>/` avec un LISEZMOI et leur empreinte : Insee 3.301 ; tableur de la fiche 29 de la DREES ; XLSX des fiches 14 et 15 du panorama de la complémentaire santé ; douanes.
   - Script d’import `outils/importer-contexte.mjs`.
   - Sources au registre (note, § 8).
   - Données déjà relevées le 11 décembre 2026, avec leur LISEZMOI, empreinte et script :
     - `sources/drees-etat/cns-2026-fiche29-graphique3.csv` (fiche 29, graphique 3, lu dans la géométrie du PDF) et les extraits de l’annexe 1 et de la fiche 29 ;
     - `sources/drees-complementaire/cs26-fiches-14-15-valeurs.csv` (fiche 14, graphique 1 ; fiche 15, graphiques 1 et 4) ;
     - `sources/douanes/historique-produit-sante-2011-2025.csv` (séries annuelles A129 brutes estimées, lekiosque) ;
     - Insee, tableau 3.301 : à extraire (`https://www.insee.fr/fr/statistiques/8988847`, fichier `T_3301_fr.xlsx`, accessible depuis la session).
   - Le tableur de la fiche 29 et les XLSX des fiches 14 et 15, s’ils sont obtenus, remplacent les relevés des PDF ; les tests de transcription comparent alors les deux.
7. **6e tuile** (pathologies) : bouton de périmètre, montant total de la cartographie, bouton « i ». Pour une année hors de la cartographie (2025), la tuile est désactivée, avec la mention « non publié ».
8. **Documentation** :
   - Lisez-moi : une phrase sur le bouton « i » ;
   - Guide ;
   - Sources et méthodes ;
   - `docs/architecture.md` (nouveaux modules et fichier) ;
   - `docs/mise-a-jour.md` (mise à jour annuelle des séries de contexte, avec leurs dates de parution) ;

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
