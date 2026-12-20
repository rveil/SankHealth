# Maquettes de design — rangées du haut et groupe flottant

Proposition de design (décembre 2026, base : branche `claude/base-design`, 0.78.0 en préparation et lot « Établissements »). Quatre options (D ajoutée à la demande de l’auteur après examen de A, B et C), sélectionnables par un paramètre d’adresse temporaire, sans changement de contenu, de données ni de libellé :

- `index.html?maquette=a` : fonds alternés ;
- `index.html?maquette=b` : deux plans, commandes teintées et lecture sur blanc (**recommandée**) ;
- `index.html?maquette=c` : une barre en trois sections, rythme de la 0.77.0 ;
- `index.html?maquette=d` : fonds alternés inversés par rapport à A, contour des commandes à 3:1 ;
- `index.html?maquette=b3` : B2 retenue par l’auteur, le bleu clair signifiant « état de la vue » (section 4, B3) ;
- `index.html?maquette=b1` et `?maquette=b2` : B retenue par l’auteur, contour à 3:1, avec un sous-titre du périmètre entre le bandeau et la barre d’outils (section 4).

Sans le paramètre, la page est identique à l’actuelle : `src/main.js` ne charge `assets/maquettes.css` et ne marque la racine (`data-maquette`) que si le paramètre vaut `a`, `b`, `b1`, `b2`, `b3`, `c` ou `d`. Le paramètre est lu une fois au chargement, puis disparaît de l’adresse (comme tout champ non retenu par `src/etat.js`) ; rien n’est conservé dans le navigateur. Seule autre modification du code : `apparenceDansBarre()` (`src/interface/app.js`) et la barre d’outils (`src/interface/outils.js`) placent Couleur des flux et Style dans la barre d’outils pour l’option C.

Captures : Chromium, `deviceScaleFactor` 1, fenêtre de 900 px de haut ; téléphone : iPhone 13 (390 × 664 utiles). Images réduites à 256 couleurs pour limiter le poids.

## 1. Diagnostic : état actuel comparé à la 0.77.0

Captures : `077-*` (branche `main`, 0.77.0) et `actuel-*` (base de travail), à 1440, 1280 et 1024 px, vue CSBM, zoom (CHU et CHR), plein écran ; téléphone 390 px.

| Rangée | 0.77.0 | Actuel | Règle |
|---|---|---|---|
| Fonds | blanc (titre) · blanc (périmètres + année) · teinté (barre : Filtrer, Apparence, Diffuser) · blanc (lecture) · fond du diagramme. Une seule surface teintée, celle des commandes. | blanc · blanc · teinté (barre) · bleu (information) · **teinté** (fil d’Ariane) · **blanc** (consigne) · fond. Le fil d’Ariane prend la teinte de la barre d’outils et s’y soude, alors qu’il décrit la vue ; la consigne blanche se trouve prise en sandwich entre deux teintes. | Gestalt (similarité, région commune) : la même teinte doit signaler la même fonction. |
| Barre d’outils | trois sections réparties : Filtrer à gauche, Apparence au centre, Diffuser à droite. | Filtrer à gauche, Année au centre, droite vide. Déséquilibre, le regard ne trouve pas de fin de ligne. | Équilibre et alignement sur la grille. |
| Intitulés de groupes | visibles au-delà de 1500 px seulement (« Filtrer », « Apparence », « Diffuser ») ; à 1440 px, aucun. | « Filtrer » et « Année » masqués de 768 à 1699 px : à toutes les largeurs courantes, aucun groupe n’est nommé. | Libellés de groupes visibles. |
| Même composant, deux fonds | — | Couleur des flux et Style (menus de la même famille que les filtres) sont dans la rangée blanche de lecture, les filtres dans la barre teintée. | Une famille de commandes par niveau, au même endroit. |
| Années | puces dans le bandeau, à droite. | puces dans la barre : fond `#efebe0` sur `#efece3` (contraste 1,01:1), contour `#e4ddcf` (1,14:1) : les années non choisies ne se distinguent presque pas du fond. | Affordance ; WCAG 1.4.11 (non bloquant pour un bouton texte, mais la commande ne se voit pas). |
| Hauteurs | 31, 24, 26 px. | cinq hauteurs : 31 (titre), 24 (cases, années), 26 (filtres, Légende, Sources), 30 (icônes), 40 (rangée de lecture de 768 à 1100 px : à 1024 px, Légende est 54 % plus haute que Financeurs). | Une famille de boutons par niveau. |
| États | — | aucun état de survol sur les boutons de commande (`.hf-outil`), hors listes des menus ; le focus est visible (contour de 2 px). | États survol, actif, focus visibles. |
| Bandeau des périmètres | 6 cases. | 8 cases de même largeur ; de 768 à 1279 px, le bouton « i » passe sous le libellé dans Professionnels, Établissements et Reste à charge : leur montant descend d’une ligne. | Alignement sur la grille, stabilité. |
| Groupe flottant | navigation seule (☰, +, −, ⟲, ?). | Diffuser (Télécharger, Partager, Plein écran), filet, Naviguer (☰, +, −, ⟲, ?) : icônes seules en gris moyen, sans surface, au-dessus des flux. Plein écran et Masquer les commandes, deux réglages d’affichage, sont de part et d’autre du filet. | Proximité (Gestalt) ; lisibilité. |
| Téléphone | — | correct dans l’ensemble ; Légende et Sources font 40 px de haut, les icônes du groupe 44 × 40 px. | Cibles tactiles ≥ 44 px. |
| Plein écran, commandes masquées | — | sain : le titre de la vue, la rangée de lecture et le dessin. | — |

Contrastes du texte : conformes AA partout (gris des intitulés `#5c6773` sur la teinte : 4,88:1 ; accent sur blanc : 5,39:1). Ce qui ne va pas tient au rythme des fonds, à la barre d’outils et à l’hétérogénéité des commandes, plus qu’à une faute de contraste.

## 2. Socle commun aux options

Valable quelle que soit l’option retenue :

- **une famille de commandes de niveau 2** (filtres, menus, listes, Légende, Sources) : hauteur de 30 px à partir de 768 px, fond blanc, contour `--m-bord` (30 % de l’encre sur le fond des panneaux, 1,87:1 en style Sobre ; noir en Contraste élevé), survol visible (fond `--m-survol`, contour renforcé) ; filtre actif en bleu clair, menu ouvert à contour d’encre ;
- **années en contrôle segmenté** : un contour, des cases jointives, l’année choisie en plein ;
- **intitulés de groupes visibles** dès 1024 px : « Filtrer », « Année », « Comparer à » (déjà présents dans le document, masqués à l’écran jusqu’ici) ;
- **bandeau des périmètres** : de 768 à 1279 px, le bouton « i » passe à droite de la ligne du montant ; les libellés ne passent plus à la ligne et les montants restent alignés ;
- **groupe flottant en trois sous-groupes visuels**, sans changer l’ordre des boutons ni l’ordre de tabulation : Diffuser (Télécharger, Partager) · Affichage (Plein écran, Masquer les commandes) · Naviguer (+, −, ⟲, ?), icônes à l’encre du texte ;
- **téléphone** : Légende, Sources et icônes du groupe à 44 px ; zone tactile du « i » étendue à 44 px.

## 3. Les options

### Option A — fonds alternés

blanc (titre) · teinté (périmètres) · blanc (barre d’outils) · teinté (lecture : information en bleu, fil d’Ariane, consigne) · fond du diagramme. Année au centre de la barre. Groupe flottant sans surface.

- Avantages : répond littéralement à l’idée d’alternance ; chaque rangée se détache de sa voisine.
- Inconvénients : l’alternance dépend du nombre de rangées, qui varie (information, fil d’Ariane, comparaison, filtres actifs, plein écran, commandes masquées) : selon la vue, la même rangée change de fond (la barre d’outils blanche disparaît en plein écran, la rangée d’information s’insère ou non) ; la lecture teintée se confond avec le fond du diagramme (deux beiges voisins, en plein écran surtout) ; le bandeau teinté éteint le bleu clair de la case active. La couleur ne dit plus la fonction, seulement la position.

Captures : `a-1440-*`, `a-1024-*`, `a-390-*`.

### Option B — deux plans (recommandée)

blanc (titre) · **plan des commandes teinté et continu** (périmètres et barre d’outils, séparés par un pointillé : ce qui choisit les données) · **plan de lecture blanc** (information, fil d’Ariane, comparaison, consigne avec Légende, Couleur des flux, Style, Sources : ce qui explique la vue) · fond du diagramme.

- Rangée d’information : encadré blanc à filet d’accent de 4 px plutôt qu’une bande bleue (le titre reste en bleu).
- Barre d’outils : Filtrer à gauche ; Année et Comparer à à droite (la place de l’année en 0.77.0, en fin de ligne).
- Case active du bandeau : blanche, soulignée de l’accent, « ouverte » sur la teinte, comme un onglet.
- Groupe flottant : carte blanche (contour, ombre légère), lisible au-dessus des flux ; le dessin lui réserve sa colonne.

- Avantages : la teinte signifie « commande », le blanc « lecture », quelles que soient les rangées affichées ; en plein écran et commandes masquées, le plan teinté disparaît d’un bloc et il reste le titre et la lecture blanche, sans rupture ; au téléphone, même logique (cases et filtres teintés, bande de lecture blanche) ; fonctionne dans les quatre styles (`b-1440-style-*`).
- Inconvénients : en style Éditorial, la teinte et le blanc sont très proches (le plan des commandes se voit surtout par les pointillés) ; Couleur des flux et Style restent dans la rangée de lecture (décision de la 0.78.0), ce qui est cohérent avec « comment lire » mais les éloigne des filtres.

Captures : `b-1440-*`, `b-1024-*`, `b-390-*`, `b-1440-style-editorial`, `b-1440-style-contraste`, `b-1440-style-daltonisme`.

### Option C — une barre, trois sections (rythme de la 0.77.0)

blanc (titre, périmètres) · teinté (barre : Filtrer à gauche, Année et Comparer à au centre, Apparence à droite) · blanc (lecture : information en bleu, fil d’Ariane, consigne avec Légende et Sources). Groupe flottant en carte.

- Avantages : le plus proche de la 0.77.0 que l’auteur jugeait correcte ; barre équilibrée en trois sections nommées ; rangée de lecture allégée.
- Inconvénients : revient sur la décision de la 0.78.0 (Apparence dans la consigne) ; à 1024 px avec un filtre actif et une comparaison, la barre passe sur deux lignes (`c-1024-filtre-comparaison`) ; les intitulés de section restent masqués sous 1280 px faute de place ; en plein écran, la ligne du titre reste teintée et Couleur et Style repassent dans la rangée de lecture : ils changent de place selon le mode.

Captures : `c-1440-*`, `c-1024-*`, `c-390-*`.

### Option D — fonds alternés inversés (demande de l’auteur)

teinté (titre) · blanc (périmètres) · teinté (barre d’outils) · blanc (lecture : information, fil d’Ariane, comparaison, consigne) · fond du diagramme. Socle commun ; année et « Comparer à » à droite de la barre ; rangée d’information en encadré blanc à filet d’accent ; groupe flottant en carte à trois sous-groupes.

- **Case active du bandeau** : fond bleu très clair (`--accentSoft`) et filet bas de 3 px à l’accent. Sur blanc, le fond seul ne suffirait pas (1,14:1) ; le filet porte le repère (5,39:1, au-delà du 3:1 de WCAG 1.4.11) et le libellé passe en plein (encre), soit trois repères redondants, dont un qui ne dépend pas de la couleur (le plein du libellé). Le survol d’une autre case prend la teinte, sans filet : il ne se confond pas avec la sélection. Le filet bas relie visuellement la case choisie à la barre d’outils teintée juste dessous.
- **Contour des commandes à 3:1** (WCAG 1.4.11) : jeton `--m-bord-aa` (58 % de l’encre sur le fond des panneaux) : `#7b8187` en Sobre, 3,94:1 sur blanc et 3,33:1 sur la teinte ; Daltonisme 3,94 et 3,42:1 ; Éditorial 5,72 et 5,98:1 ; noir en Contraste élevé. Bascule en une ligne dans `assets/maquettes.css` : `--m-bord: var(--m-bord-aa)` ou `var(--m-bord-discret)` (1,87:1), pour n’importe quelle option.
- **Plein écran** : bandeau et barre masqués ; la ligne du titre de la vue reste teintée, puis la lecture blanche, puis le diagramme (`d-1440-plein-ecran`, `d-1024-plein-ecran`). **Commandes masquées** : titre teinté, puis lecture blanche (`d-1440-commandes-masquees`). Le rythme est le même dans les deux cas.
- **Téléphone** : titre teinté, ruban des cases blanc, filtres et année teintés, bande de lecture blanche ; cibles de 44 px (`d-390-*`).

- Avantages : le bandeau blanc de la 0.77.0 est conservé et la case active s’y lit mieux que sur une teinte ; la lecture reste blanche et d’un seul tenant, comme en B ; l’alternance se lit dès le haut de page et ne se rompt pas en plein écran (titre teinté, lecture blanche).
- Inconvénients : la teinte désigne deux choses différentes, l’identité (titre) et les commandes (barre) ; les deux rangées de choix des données (cases, barre) sont sur deux fonds différents ; le contour à 3:1 alourdit un peu la barre et les cases, surtout en Contraste élevé où il était déjà noir.

Captures : `d-1440-*`, `d-1024-*`, `d-390-*`, `d-1440-commandes-masquees`, `d-1440-style-editorial`, `d-1440-style-contraste`, `d-1440-style-daltonisme`.

## 4. Suite retenue : B, variantes B1 et B2 (sous-titre du périmètre)

Retour de l’auteur : B retenue, contour à 3:1, fil d’Ariane sur blanc validé ; mais le bandeau des périmètres et la barre d’outils ne se distinguent pas assez. B1 et B2 reprennent B (avec le contour `--m-bord-aa`) et placent **entre les deux zones de commandes** une ligne de sous-titre du périmètre actif, pour chaque périmètre qui change le diagramme (CSBM, ONDAM, DCSi, Pathologies, Professionnels, Établissements ; Reste à charge et Importations ne changent pas le diagramme : pas de sous-titre).

- **Modèle** : nom du périmètre en gras, en couleur d’accent (« Professionnels — Rémunération des professionnels de la CSBM, par métier »), point médian, phrase courte ; à droite, « En savoir plus ▾ », qui déplie sous la ligne le texte complet du bandeau de périmètre actuel (montants, rapprochement des pathologies, année affichée). En vue Pathologies, quand l’année choisie n’est pas publiée, la ligne ajoute « · données 2024 » (valeur calculée).
- **Une ligne de 1024 à 1920 px**, sans troncature : vérifié par `tests/maquettes-sous-titres.test.mjs` (six périmètres, 1024, 1280, 1440 et 1920 px, B1 et B2 ; hauteur d’une ligne, aucun débordement, pas de points de suspension). Marge restante la plus faible : 60 px (DCSi, 1024 px).
- **Téléphone** : sans le nom complet (la case du ruban le porte), le texte passe à la ligne : deux lignes au plus, vérifié pour les six périmètres ; « En savoir plus » devient un bouton ▾ de 44 px (son libellé reste lu par les lecteurs d’écran).
- **B1** : encadré blanc à filet bleu de 4 px à gauche, entre les deux plans teintés : la coupure est nette, et le blanc annonce la lecture qui suit.
- **B2** : bande bleu clair (`--accentSoft`), comme la rangée d’information actuelle : la ligne se lit davantage comme un titre de vue, mais, d’après les jetons de couleur (non capturé), le bleu clair est proche de la teinte en style Daltonisme et presque indiscernable du blanc en Contraste élevé (1,1:1).
- Dans les deux, la rangée d’information disparaît (son contenu est dans « En savoir plus »), la consigne et le fil d’Ariane restent sur blanc sous la barre d’outils ; en plein écran, le sous-titre suit la ligne du titre de la vue.
- Code : `SousTitrePerimetre` (`src/interface/zone-diagramme.js`), appelé par `src/interface/app.js` seulement avec `maquette=b1` ou `b2` ; styles en fin de `assets/maquettes.css`.

Préférence : **B1**. Le blanc sépare mieux deux plans teintés qu’un bleu clair, il reste lisible dans les quatre styles et prolonge la logique de B (le blanc pour la lecture).

### Sous-titres courts proposés (à valider)

Dans `data/nomenclature.json`, champ `sous_titre` de chaque périmètre, marqué `sous_titre_a_valider: true`. Sans montant ni pourcentage écrits en dur.

| Périmètre | Ligne affichée |
|---|---|
| CSBM | **CSBM — Consommation de soins et de biens médicaux** · Soins hospitaliers et de ville, médicaments, dispositifs médicaux et transports. |
| ONDAM | **ONDAM — Objectif national de dépenses d’assurance maladie** · Dépenses réalisées des régimes obligatoires d’assurance maladie, par sous-objectif. |
| DCSi | **DCSi — Dépense courante de santé au sens international** · Le périmètre le plus large : CSBM, soins de longue durée, prévention et gouvernance. |
| Pathologies | **Pathologies — Dépenses remboursées par pathologie** · Dépenses remboursées par l’assurance maladie, réparties par pathologie. (+ « · données 2024 » si l’année choisie n’est pas publiée) |
| Professionnels | **Professionnels — Rémunération des professionnels de la CSBM, par métier** · Salaires et revenus libéraux versés par les offreurs de la CSBM, par métier. |
| Établissements | **Établissements — Soins des établissements de santé dans la CSBM** · Hôpitaux publics, privés non lucratifs et cliniques, avec leurs financeurs. |

Textes d’ONDAM, Pathologies et Professionnels : formulations de l’auteur (retour sur B1 et B2), toujours marquées à valider. Les captures `b1-` et `b2-` montrent les premières formulations.

Captures : `b1-` et `b2-` × `1440` et `1024` × `csbm`, `professions`, `etablissements`, `zoom`, `plein-ecran` ; `390-csbm`, `390-professions`.

### B3 : à partir de B2, le bleu clair dit « l’état de la vue »

Retour de l’auteur : B2 préférée (fond bleu). B3 en part et donne au bleu clair un sens unique, l’état de la vue : périmètre actif, zoom, filtre, comparaison. La consigne de lecture reste sur blanc.

- **Case active reliée au sous-titre** (motif onglet puis panneau) : la case prend le même bleu que la bande du sous-titre, sans filet bas ni interstice ; elle recouvre le contour haut de la bande sur sa largeur, comme un onglet ouvert sur son panneau. Son libellé reste en plein (encre), repère indépendant de la couleur.
- **Fil d’Ariane, vue filtrée, comparaison** : bandes conditionnelles dans le même bleu, sous la barre d’outils (`b3-1440-zoom`, `b3-1440-filtre-comparaison`). Au téléphone, quand le fil d’Ariane remplace la consigne dans la bande unique, toute la bande passe au bleu.
- **Jetons par style** (`--m-etat` fond, `--m-etat-bord` contour haut et bas des bandes et côtés de la case active, `--m-etat-trait` trait de 4 px à gauche) :

| Style | Fond | Contour | Trait | Pourquoi |
|---|---|---|---|---|
| Sobre | `--accentSoft` | accent à 28 % | aucun | la teinte se distingue par la couleur ; aplat validé par l’auteur |
| Éditorial | `--accentSoft` (brun orangé sombre) | accent à 28 % | aucun | teinte nettement différente du fond bleu nuit |
| Daltonisme | `--accentSoft` | accent (5,1:1 sur blanc) | accent | le bleu clair a la luminance de la teinte (1,0:1) : le contour et le trait portent la distinction (≥ 3:1) |
| Contraste élevé | blanc | accent (10,4:1) | accent | un aplat presque blanc ne se verrait pas : contour et trait à l’accent, comme un encadré |

Un bleu plus soutenu en Daltonisme aurait fait passer le titre en accent sous 4,5:1 (4,0:1 à 18 % d’accent) : d’où le contour plutôt qu’un fond plus foncé.
- **Rangée de lecture à 1024 px** (défaut relevé : « Comment lire ce diagramme » se coupait et passait sous la ligne) : de 768 à 1279 px, « Couleurs » remplace « Couleur des flux » (titre court déjà prévu) et « Lire de gauche à droite : » n’est plus affiché (il reste lu par les lecteurs d’écran) ; le lien ne se coupe plus. La consigne tient sur une ligne de 1024 à 1920 px pour les six périmètres, une vue zoomée et une vue filtrée et comparée : vérifié par `tests/maquettes-sous-titres.test.mjs`.
- **Sous-titres** : textes de l’auteur pour ONDAM, Pathologies et Professionnels ; corps de 12 px de 768 à 1279 px. Une ligne de 1024 à 1920 px (marge la plus faible : 43 px, Professionnels à 1024 px), deux au plus au téléphone : vérifié par le même test.

Captures : `b3-` × `1440` et `1024` × `csbm`, `professions`, `etablissements`, `zoom`, `filtre-comparaison`, `plein-ecran` ; `390-csbm`, `390-professions`, `390-zoom` ; `1440-style-editorial`, `1440-style-contraste`, `1440-style-daltonisme`.

## 5. Recommandation

Dernier état (après les retours de l’auteur) : **B3**, soit B avec le contour à 3:1, le sous-titre du périmètre entre le bandeau et la barre d’outils, et le bleu clair réservé à l’état de la vue. Les paragraphes suivants retracent le choix initial entre A, B, C et D.

**Option B.** C’est la seule où la couleur de fond porte une fonction stable (commandes ou lecture) au lieu d’une position : elle reste juste quand des rangées apparaissent ou disparaissent, en plein écran, commandes masquées et au téléphone. Elle garde les choix de la 0.78.0 (Apparence dans la lecture, Diffuser dans le groupe flottant) tout en rendant les groupes nommés et les commandes homogènes.

Après l’ajout de D : **B et D se valent sur l’essentiel** (lecture blanche d’un seul tenant, socle commun, même comportement en plein écran). B donne à la teinte un sens unique (commandes) ; D garde le bandeau blanc de la 0.77.0, qui rend la case active plus lisible. Si l’auteur tient au bandeau blanc, D est la bonne option ; le contour à 3:1 est recommandé dans les deux cas.

Points à valider par l’auteur :

1. Fond des cases du bandeau : teinté (B) ou blanc (C) ? La case active blanche « en onglet » est l’élément le plus visible de B.
2. Rangée d’information : encadré blanc à filet bleu (B) ou bande bleue (actuel) ?
3. Contour des commandes à 1,87:1 (discret) ou à 3:1 (jeton `--m-bord-aa`, appliqué en D) ?
4. Pour la version définitive : déplacer dans le document le bouton Plein écran vers un groupe « Affichage » avec Masquer les commandes (aujourd’hui le regroupement n’est que visuel), et intégrer les règles de `assets/maquettes.css` dans `assets/styles.css` en supprimant les règles qu’elles remplacent, puis retirer le paramètre `maquette`.

## 6. Liste des captures

| Préfixe | Contenu |
|---|---|
| `077-` | 0.77.0 : `1440`, `1280`, `1024` × `csbm`, `zoom`, `plein-ecran` ; `390-csbm`, `390-professions`, `390-zoom` |
| `actuel-` | base de travail : `1440`, `1280`, `1024` × `csbm`, `professions`, `zoom`, `plein-ecran` ; `390-csbm`, `390-professions`, `390-zoom` |
| `a-`, `b-`, `c-` | chaque option : `1440` et `1024` × `csbm`, `professions` (rangée d’information), `zoom` (fil d’Ariane et fiche), `plein-ecran`, `filtre-comparaison` (filtre Complémentaires et comparaison avec 2021) ; `390-csbm`, `390-professions`, `390-zoom` |
| `b-1440-style-` | option B, vue zoomée, styles `editorial`, `contraste`, `daltonisme` |
| `b3-` | variante B3 : `1440` et `1024` × `csbm`, `professions`, `etablissements`, `zoom`, `filtre-comparaison`, `plein-ecran` ; `390-csbm`, `390-professions`, `390-zoom` ; `1440-style-editorial`, `1440-style-contraste`, `1440-style-daltonisme` |
| `b1-`, `b2-` | variantes B1 et B2 : `1440` et `1024` × `csbm`, `professions`, `etablissements`, `zoom`, `plein-ecran` ; `390-csbm`, `390-professions` |
| `d-` | option D : `1440` et `1024` × `csbm`, `professions`, `zoom`, `plein-ecran`, `filtre-comparaison` ; `390-csbm`, `390-professions`, `390-zoom` ; `1440-commandes-masquees` ; `1440-style-editorial`, `1440-style-contraste`, `1440-style-daltonisme` |

Pour refaire les captures : serveur local (`node outils/serveur.mjs`), puis ouvrir `http://localhost:8000/SankHealth/?maquette=b` (ajouter `&perimetre=professions`, `&entite=chu_chr&isoler=1`, `&style=editorial`…).
