# Revue du code et des tests — 11 décembre 2026

Branche `claude/revue-code-0-47`, à partir de `main` (version 0.47.0). Revue de `src/`, `outils/` et `tests/` : cas limites, écouteurs et observateurs, calculs fragiles, code mort, dépendances circulaires, performance, couverture et fragilité des tests. Aucun montant ni texte lu par le lecteur n'est modifié ; `data/site.json`, `CITATION.cff` et `JOURNAL.md` ne sont pas touchés.

Méthode (scripts hors du dépôt) : lecture du code ; balayage de 36 864 vues (4 périmètres × 3 années × 381 identifiants d'entité × zoom, détail, modes, intermédiaires, plus les combinaisons de filtres) par `grapheDeLaVue` puis `computeGraph`, à la recherche d'exceptions et de `NaN` ; 20 000 adresses tirées au hasard, vérifiant que `ecrireEtat(lireEtat(q))` est un point fixe ; 6 000 adresses aléatoires passées dans le graphe, la mise en page et la comparaison ; fiche de chaque bloc de la vue Pathologies pour 2019, 2021, 2024 et 2025 ; graphe d'import de `src/` ; mesures Playwright (Chromium, serveur local de `outils/serveur.mjs`, sans latence réseau ni compression).

Convention : **[constaté]** reproduit par un script ou une mesure ; **[lecture]** déduit du code sans reproduction ; **[proposition]** non corrigé.

## Synthèse

Le socle est sain. Le balayage des 36 864 vues et des 26 000 adresses aléatoires n'a produit aucune exception, aucun `NaN` ni aucune mise en page dégénérée ; la lecture de l'adresse est idempotente (aucun état incohérent trouvé, hors le point 1). Trois défauts certains et circonscrits sont corrigés dans des commits séparés, avec test (points 1 à 3). Le reste est en propositions : finitions de mise en forme qui changeraient du texte lu (à valider), code mort, taille de `app.js`, deux gains de chargement.

## Tableau des constats

Gravité : **M** moyenne (visible par un lecteur dans un cas atteignable), **B** basse (cas limite ou robustesse), **I** information ou amélioration.

| N° | Grav. | Fichier:ligne | Constat | Scénario qui échoue | Correction proposée |
|---|---|---|---|---|---|
| 1 | M, **corrigé** | `src/etat.js:80, 235` ; `src/interface/app.js:958` | En vue Pathologies, la cartographie s'arrête en 2024 : `annee=2025` affiche 2024. La lecture de l'adresse et les puces d'année comparaient à l'année **choisie**, non à l'année **affichée**. [constaté] | `?perimetre=pathologies&annee=2025&comparer=2024` : pastille « Comparé à 2024 » sans aucune comparaison. `?perimetre=pathologies&annee=2024&comparer=2025` : bannière « Comparaison 2025 → 2024 : 213 Md€ contre 213 Md€ (0 M€, 0,0 %) », la vue comparée à elle-même. Même effet en cliquant la puce 2025 avec une comparaison à 2024. | Règle partagée `comparaisonPossible(modele, perimetre, annee, référence)` : année publiée du périmètre et distincte de l'année affichée ; appliquée à l'adresse et aux puces d'année. Test dans `tests/revue-code.test.mjs`. |
| 2 | B, **corrigé** | `src/contexte.js:137` | `squarifier` divisait par la surface d'une rangée nulle : tuile de largeur et hauteur `NaN` (attribut SVG invalide, erreur de console) dès qu'une fonction vaut 0 ou moins. Atteignable si une année publie une fonction à 0 ; aucune donnée actuelle n'en contient. [constaté] | `squarifier([{valeur: 5}, {valeur: 0}], 100, 100)` → `w: null, h: null`. | Valeurs ≤ 0 écartées de la mise en page et renvoyées en tuile de surface nulle (le nombre d'éléments reste celui de l'entrée). Test ajouté. |
| 3 | B, **corrigé** | `src/interface/organismes.js:17` | Dépendance circulaire `fiche.js → organismes.js → fiche.js` : `organismes.js` importait `Courbe` par le réexport de `fiche.js`. Sans effet aujourd'hui (usage dans des fonctions), mais fragile pour tout usage au niveau du module. [constaté] | Utiliser `Courbe` au niveau du module dans `organismes.js` donnerait une erreur d'initialisation. | Import direct de `./courbe.js`. Un test garde `src/` sans cycle. Le réexport `export { Courbe }` de `fiche.js:532` n'a plus d'utilisateur : à retirer. |
| 4 | B, texte à valider | `src/format.js:23-27` | `fmt` d'un petit montant négatif écrit « -< 1 M€ » (signe ASCII devant « < 1 »). `fmtEcart` traite ce cas (« < 1 M€ ») ; `fmt` non. [constaté] | `fmt(-0.0004)` ; tout montant négatif inférieur à 0,5 M€ en valeur absolue. | Même règle que `fmtEcart` (pas de signe devant « < 1 »). Modifie du texte lu : à valider. |
| 5 | B, texte à valider | `src/format.js:19-27` | Arrondi à la frontière de 10 Md€ : `fmt(9,96)` écrit « 10,0 Md€ » (une décimale) alors que la règle écrit un entier dès 10. En négatif : « -10,0 Md€ », signe ASCII là où `fmtEcart` utilise « − ». [constaté] | Tout montant dans [9,95 ; 10[ Md€. | Arrondir à une décimale avant de choisir le format ; « − » partout. À valider (texte lu). |
| 6 | B, texte à valider | `src/format.js:50-52, 79-82` | `pct(v, 0)` et `pctEcart(NaN)` écrivent « NaN % » ou « Infinity % » ; `pctEcart` écrit « +0,0 % » ou « −0,0 % » pour un écart non nul arrondi à zéro. [constaté] | `pct(5, 0)`, `pctEcart(0.0004)`. Les appelants gardent en général leur diviseur ; le risque est dans les appels directs (`src/pathologies-vue.js:71, 88, 96, 109, 133`, `src/interface/app.js:1187`). | `pct` renvoie « — » si le total est nul ; `pctEcart` sans signe quand l'arrondi est nul. À valider. |
| 7 | B | `src/pathologies-vue.js:68-72` | `evolutionDe` écrit `pctEcart(f.valeur / d.valeur - 1)` sans garde, alors que `croissance` (`src/evolution.js:60-67`) refuse une valeur de départ nulle. Aucun groupe, grand poste ni poste ne vaut 0 à la première année (400 fiches balayées : aucun `NaN`) ; une édition future de la cartographie pourrait en publier un. [constaté, cas limite non atteint] | Poste à 0 en 2021 : « Infinity % » ou « NaN % » dans la fiche. | Réutiliser `croissance` (déjà testée) plutôt qu'une seconde formule. |
| 8 | I | `index.html:7` (méta `description`) | La description dit « CSBM, ONDAM et DCSi, 2021 à 2023 » alors que le site couvre 2021 à 2025. Texte lu dans les aperçus de moteurs de recherche. | Résultat de moteur de recherche ou aperçu d'un lien partagé. | Reformuler sans année, ou inscrire cette ligne dans `docs/mise-a-jour.md`. À valider (texte). |
| 9 | B | `src/interface/app.js:421-426, 452-460` | `ResizeObserver` : `refConteneur` ajoute chaque nouvel élément à l'observateur sans retirer l'ancien, et le rappel lit `es[0]`. Si l'élément du diagramme était remplacé, la mesure nulle (0 × 0) de l'ancien, notifiée à sa suppression, pourrait passer avant celle du nouveau. Aujourd'hui l'élément est monté une fois pour toutes (`app.js:1212`, sans condition) : pas de fuite constatée. [lecture] | Un futur rendu conditionnel du conteneur (mode intégrable, impression) donnerait `Wc = Hc = 0` un instant. | `unobserve` de l'ancien élément dans `refConteneur`, et lecture de l'entrée dont `target === this.conteneur`. |
| 10 | B | `src/interface/app.js:189, 383, 848` | `minuterieLien`, `minuterieCode` et le `setTimeout(fin, 700)` ne sont pas annulés au démontage (`componentWillUnmount`, l. 438-450). `App` n'est jamais démontée en production ; seul un second montage verrait un `setState` après démontage. [lecture] | Aucun en production. | `clearTimeout` des deux minuteries au démontage (deux lignes). |
| 11 | B | `src/interface/parcours.js:103-104` | `Repere` relance `requestAnimationFrame` en continu tant qu'une étape de démo propose une commande : à chaque image, `querySelector`, `getBoundingClientRect` et `getComputedStyle` (lectures de mise en page forcées). La boucle s'arrête au démontage ; un onglet masqué la suspend. [lecture] | Démo ouverte sur téléphone : travail d'image permanent (batterie), invisible dans les tests. | Remplacer la boucle par un `ResizeObserver` sur la commande plus les événements `scroll` et `resize`, ou l'espacer à 4 images par seconde. |
| 12 | I | `src/interface/app.js:670-700` | `onKey` répète deux fois le garde `!fenetre && !ctrl && !meta && !alt && !SAISIE.test(...)` (touches « / » et « p ») que `libre` (l. 681) exprime déjà. | — | Utiliser `libre` pour ces deux touches (même comportement). |
| 13 | I | `src/interface/app.js` (1 280 lignes) | Module trop long : `App` porte état, adresse, navigation, exports, clavier, gestes et un `render` de 330 lignes (l. 949-1280). Les autres fichiers de `src/interface/` font 130 à 580 lignes. | — | Extraire du `render` le bandeau (périmètres, indicateurs), les volets « Affichage » et « Filtres » et l'en-tête en composants ; les méthodes d'export (l. 757-830) dans un module à part. Sans changement de rendu : les tests navigateur existants couvrent. |
| 14 | I | `src/differentiel.js:21, 23` ; `src/filtre-montant.js:44` ; `src/pathologies-vue.js:17, 169` | Code mort : `CLASSES`, `LIBELLES_CLASSE`, `nombreDeFlux`, `COLONNES`, `patientsDe` ne sont importés par aucun fichier de `src/`, `tests/` ni `outils/`. [constaté] Une cinquantaine d'autres exports ne servent que dans leur module. | — | Supprimer les cinq ; retirer `export` des autres quand aucun test n'y touche. |
| 15 | I | `src/etat.js:175-176` ; `src/niveaux.js:64` | Une entité `constructor` ou `__proto__` passe par `resoudreAncien` : `ANCIENS` est un objet ordinaire, donc `ANCIENS['constructor']` existe. Aucun effet : l'entité est ignorée (vérifié pour `constructor`, `__proto__`, `toString`, et pour `profession`). [constaté] | — | `Object.hasOwn` ou `Object.create(null)` dans `niveaux.js`, par hygiène. |
| 16 | I | `src/etat.js:253` ; `src/vue.js:121` | Dans la vue Pathologies, les filtres financeur, destination et profession, sans effet, restent dans l'adresse (`?perimetre=pathologies&financeur=secu`). Pas de défaut visible ; ils reviennent en repassant en CSBM. [constaté] | — | À décider : conserver (retour sans perte) ou purger à la lecture. |

## Dépendances circulaires

Une seule, corrigée (point 3). Aucune autre dans `src/` ; `src/main.js` et `src/documentation/page.js` ne sont importés que par les pages HTML (normal).

## Performance

Mesures Chromium sur le serveur local, sans compression ni latence : les durées de chargement sont des planchers.

| Vue | Premier contenu | `DOMContentLoaded` | Premier nœud dessiné | Requêtes | Poids |
|---|---|---|---|---|---|
| Vue d'ensemble, 1 440 px | 64 ms | 147 ms | 397 ms | 83 | 2,8 Mo |
| Pathologies, 1 440 px | 32 ms | 119 ms | 331 ms | 83 | 2,8 Mo |
| Vue d'ensemble, 390 px | 76 ms | 186 ms | 468 ms | 83 | 2,8 Mo |
| Zoom détaillé (62 nœuds, 385 liens), 1 440 px | 32 ms | 118 ms | 436 ms | 83 | 2,8 Mo |

- **Survol.** Un balayage de 20 nœuds coûte 280 à 325 ms au total, 19 à 20 ms au pire pour une image. Le calcul n'y est pour rien : `grapheDeLaVue` prend 0,4 à 1,3 ms et `computeGraph` 0,04 à 0,3 ms, même en vue détaillée (385 liens). Pas de mémoïsation à ajouter pour le graphe ; si le survol devait être allégé, c'est le rendu Preact qu'il faudrait cibler (le survol rend toute `App`).
- **Chargement.** 83 requêtes pour 2,8 Mo non compressés : les modules ES se chargent en cascade (pas d'empaquetage) et les fichiers JSON sont lus avant le premier dessin. Les plus gros : `organismes.json` 727 Ko (44 Ko compressé), `pathologies.json` 479 Ko (53 Ko), `consommation.json` 409 Ko. **[proposition]** (a) `<link rel="modulepreload">` des modules d'entrée dans `index.html` : sans risque, réduit la cascade. (b) Charger `pathologies.json` et `organismes.json` à la demande : environ 1,2 Mo non compressés en moins au démarrage ; mais `src/donnees.js` suppose aujourd'hui tout chargé et une adresse de la vue Pathologies l'exige d'emblée : changement d'architecture, à arbitrer. GitHub Pages sert en HTTP/2 compressé : mesurer en ligne, sur réseau mobile, avant d'agir.
- **Polices.** 236 Ko au total, mais seuls les sous-ensembles latins sont téléchargés (`unicode-range`) : Public Sans latin 27 Ko, Spectral latin 15 Ko par graisse. Rien à gagner.
- **Autres actifs.** `vendor/xlsx` (864 Ko) n'est chargé qu'à l'export en classeur : correct. `assets/apercu.png` (380 Ko) n'est lu que par les aperçus de partage.

## Tests

- **Durée.** `node --test` : 140 s (581 tests après les corrections, 580 réussis, 1 sauté, 0 échec). Les fichiers qui pilotent Chromium dominent (tableau ci-dessous) ; les tests de calcul pur tiennent en quelques secondes au total.
- **Fragilité.** Aucun test ne dépend de la date ni de captures de pixels. 17 `waitForTimeout` (environ 6,5 s cumulées) dans 8 fichiers : `accessibilite.test.mjs:49, 100, 112, 126, 134`, `bandeau.test.mjs:128`, `evolution.test.mjs:489, 494, 500`, `financeurs.test.mjs:451, 475`, `navigation-gestes.test.mjs:180, 215, 307`, `navigation.test.mjs:272`, `remunerations.test.mjs:354`. Ils attendent la fin d'une transition ou l'absence d'un effet (le cas `navigation-gestes:180` : « rien ne change en 150 ms »). Sur une machine lente, un délai trop court ferait passer à tort un test d'absence ; un délai trop long coûte du temps. **[proposition]** les attentes de fin de transition deviennent `waitForFunction` sur l'état final ; les tests d'absence gardent un délai fixe, documenté.
- **Lacunes de couverture.** Exports de `src/` dont le nom n'apparaît dans aucun test : `resoudreAncien`, `estBlocPathologie`, `financeurCompose`, `estIntermediaire`, `CHAMPS_ADRESSE` (`etat.js`) ; `vueEnsemble` (`pile-navigation.js`) ; `linkPath`, `bracePath` (`mise-en-page.js`) ; `pctFourchette`, `tronquer`, `dateLongue`, `fmtEuros` (`format.js`) ; `combiner` (`statut.js`, au cœur des statuts) ; `colonneDe`, `elementsAffiches` (`export-csv.js`) ; `contraintesDeLaVue` (`filtres.js`, couverte indirectement) ; `estPerimetre` (`perspective.js`) ; `lireParHttp` (`donnees.js`) ; la plupart des `rendre*` de `src/documentation/rendu.js` et `journalEnHtml` (couverts par les tests de pages, pas isolément). Les composants de `src/interface/` sont exercés par les tests Chromium, pas isolément. **[proposition]** priorité à `combiner` (test de table), `fmtEuros`, `dateLongue` et `tronquer` (cas limites des points 4 à 6) et `resoudreAncien` (anciens liens).
- **Invariants à ajouter.** Les balayages de cette revue (36 864 vues sans `NaN`, adresse idempotente) durent quelques secondes et n'exigent pas de navigateur : ils pourraient devenir un test permanent. Non ajoutés ici, pour ne pas allonger la suite sans décision.
- **Tests ajoutés.** `tests/revue-code.test.mjs` (0,1 s, sans navigateur) : comparaison en Pathologies, `squarifier` avec valeurs nulles, absence de dépendance circulaire dans `src/`.

### Durées par fichier de test

| Fichier | Durée (s) | Résultat |
|---|---|---|
| `tests/accessibilite.test.mjs` | 44.2 | réussi |
| `tests/demo.test.mjs` | 38.2 | réussi |
| `tests/usage-en-direct.test.mjs` | 25.0 | réussi |
| `tests/documentation.test.mjs` | 23.2 | réussi |
| `tests/organismes-interface.test.mjs` | 20.5 | réussi |
| `tests/exports-lot1.test.mjs` | 18.2 | réussi |
| `tests/navigation.test.mjs` | 18.1 | réussi |
| `tests/bandeau.test.mjs` | 16.5 | réussi |
| `tests/evolution.test.mjs` | 13.0 | réussi |
| `tests/pathologies-vue.test.mjs` | 12.9 | réussi |
| `tests/navigation-gestes.test.mjs` | 8.9 | réussi |
| `tests/fumee.test.mjs` | 7.9 | réussi |
| `tests/remunerations.test.mjs` | 6.4 | réussi |
| `tests/financeurs.test.mjs` | 6.3 | réussi |
| `tests/perspective.test.mjs` | 5.5 | réussi |
| `tests/ecarts.test.mjs` | 4.6 | réussi |
| `tests/explorer.test.mjs` | 4.2 | réussi |
| `tests/arborescences.test.mjs` | 3.2 | réussi |

Les autres fichiers (moins de 3 s chacun) ne comptent pas ; somme de tous les fichiers lancés séparément : 288 s. Échecs : 0.

## Corrections apportées

Trois commits sur la branche, chacun avec son test : points 1, 2 et 3.

## À faire valider

Points 4, 5, 6 et 8 : ils changent du texte lu par le lecteur. Points 9 à 11 et 13 : finitions ou refonte sans effet visible, à décider selon l'appétit pour le chantier. Point 14 : suppression sans risque.
