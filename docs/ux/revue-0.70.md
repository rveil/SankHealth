# Revue UX — SankHealth 0.70.0

Revue du 15 décembre 2026, sur la version 0.70.0 servie en local (`python3 -m http.server`), navigateur Chromium piloté par Playwright, à 1440 × 900 px (ordinateur) et en émulation iPhone 13 (390 × 844 px). Huit parcours joués réellement, actions comptées ; revue heuristique (Nielsen, lisibilité de la dataviz, accessibilité). Le code du site n'est pas modifié. Captures des constats et maquettes dans `docs/ux/captures/` ; les maquettes (`maquette-*.png`) sont des captures du site réel retouchées par injection dans la page, marquées d'un bandeau rouge « MAQUETTE », et se régénèrent avec `node docs/ux/maquettes.cjs` (serveur local sur le port 8765).

Les montants cités ci-dessous sont ceux qu'affiche le site pendant les parcours (constats), pas des chiffres de référence.

## Synthèse : les cinq changements à plus fort impact

1. **Téléphone : rendre le zoom fiable et le diagramme visible d'emblée.** Le premier toucher sur un bloc ajoute une ligne au fil d'Ariane et fait descendre le dessin ; le second toucher, au même endroit, tombe sur un autre bloc (constat B1, bloquant). Le bandeau de six tuiles et les années occupent tout le premier écran : le diagramme commence sous la ligne de flottaison (B2). Réserver la hauteur du fil d'Ariane, ne pas doubler infobulle et fiche, et passer les tuiles en ruban défilant (maquette 2). Coût faible à moyen.
2. **Premier écran lisible en 30 secondes.** Flux gris par défaut, deux colonnes optionnelles vides qui prennent près de 40 % de la largeur, consigne de lecture en petit sous-titre : on voit des masses, pas « qui paie qui ». Couleur par financeur (« Amont ») par défaut, colonnes optionnelles réduites à deux boutons, consigne au-dessus du dessin (maquette 1). Coût faible.
3. **Comparaison d'années rapportée à l'inflation.** Les couleurs comparent chaque flux à la croissance du total de la vue, alors que la question naturelle est « plus vite que les prix ? » ; l'inflation n'apparaît qu'en texte, et le menu « Couleur des flux » affiche « Neutre » pendant que les flux sont colorés (maquette 3). Coût moyen.
4. **Fiches « réponse d'abord ».** La fiche des médecins libéraux fait environ 13 écrans ; la répartition par financeur en pourcentage arrive après neuf revalorisations tarifaires détaillées (≈ 10 écrans de défilement). Mettre « Qui finance » et les secteurs en tête, un sommaire, replier les rubriques longues (maquette 4). Coût faible à moyen.
5. **États et menus explicites.** Sélection et zoom produisent le même fil d'Ariane ; la sortie du zoom se fait par « ← Retour », la croix, Échap ou un clic dans le vide, avec des effets différents. Le menu « Exporter » mêle téléchargements et partage (copier le lien, code d'intégration). Fil « Zoom : … » avec « Sortir du zoom », menu scindé « Télécharger / Partager » (maquette 5). Coût faible.

## Parcours joués

| Parcours | Écran | Actions | Résultat | Captures |
|---|---|---|---|---|
| (a) Premier contact, 30 s | 1440 | 0 | Titre et tuiles clairs ; diagramme gris, deux colonnes vides au milieu, consigne de lecture en sous-titre. On repère les trois financeurs et les dix offreurs, pas les liens entre eux. Objectif non atteint sans la démo. | `01-premier-ecran-1440.png` |
| (b) Qui paie les médecins libéraux, part des complémentaires | 1440 | 1 clic + calcul, ou 1 clic + ≈ 10 écrans de défilement | Le clic affiche les trois flux (21, 4,8 et 2,6 Md€). La part (16,8 %) n'est que dans la rubrique « Financement », très bas dans la fiche. | `03-fiche-medecins.png` |
| (c) Hôpital public et salaires | 1440 | 1 clic (2 pour le détail CHU / CH) | Bon : le flux vers « Salaires » porte son montant (36 Md€). Le zoom ne se distingue pas de la sélection. | `04-…`, `05-hopitaux-publics-zoom.png` |
| (d) 2021 contre 2025, au-delà de l'inflation | 1440 | 1 (« Comparer à ») | Couleurs relatives au total (+16,0 %), inflation (+13,6 %) en texte : il faut comparer de tête chaque pourcentage à 13,6. Menu couleur sur « Neutre ». | `06-comparaison-2021-2025.png` |
| (e) Part du secteur 2 chez les spécialistes | 1440 | 3 + addition | Chevron « Offreurs de soins », clic sur les spécialistes, défilement jusqu'au tableau des secteurs (27,3 % + 29,5 %). L'Explorer ne mène pas là : « secteur 2 » renvoie aux médecins dans leur ensemble, « spécialistes » ne propose pas les secteurs. | `13-…`, `14-…`, `15-…`, `16-fiche-specialistes.png` |
| (f) ONDAM voté de 2024 | 1440 | 1 (année) | Très bon : la tuile ONDAM affiche « Réalisé · voté » ; la fenêtre « i » donne la série. | `08-ondam-2024.png`, `09-ondam-fenetre-i.png` |
| (g) Vue filtrée en image et en Excel | 1440 | 2 (filtre) + 2 par export | Fonctionne ; le classeur a six onglets propres, l'image porte titre, filtre, sources et adresse. Défauts mineurs de l'image (C5). Filtrer ouvre d'office la fiche du financeur. | `11-…`, `12-menu-exporter.png` |
| (h) Téléphone : filtrer un financeur puis zoomer sur un offreur | 390 | 3 (filtre) + 2 touchers, échec | Le filtre marche ; une feuille basse de fiche s'ouvre d'office. Premier toucher : infobulle et feuille basse (double information, 40 % de l'écran couvert) et décalage du dessin ; le second toucher sélectionne « Hôpitaux publics » au lieu de « Médecins libéraux ». | `20-…`, `21-…`, `22-…`, `24-…`, `25-tel-second-toucher.png` |

## Constats par gravité

Fréquence : **toujours** (tout visiteur du parcours), **souvent** (usage courant), **parfois**.

| N° | Gravité | Constat | Fréquence | Preuve | Recommandation | Coût |
|---|---|---|---|---|---|---|
| B1 | Bloquant | Téléphone : le premier toucher ajoute une ligne au fil d'Ariane et descend le dessin ; le « second toucher pour zoomer » sélectionne un autre bloc. | Toujours (zoom au doigt) | `24-…`, `25-tel-second-toucher.png` | Réserver la hauteur du fil d'Ariane (ou le superposer) ; ne rien insérer au-dessus du dessin entre deux touchers ; bouton « Zoomer » dans la feuille basse comme voie principale. | Faible |
| B2 | Gênant (bloquant pour le premier contact au téléphone) | Téléphone : en-tête, six tuiles, années et outils remplissent le premier écran ; le dessin commence vers 580 px sur 844. | Toujours | `20-tel-premier-ecran.png`, `20b-…` | Périmètres en ruban défilant d'une ligne, année et comparaison en deux listes, reste à charge et importations au bout du ruban. | Moyen |
| G1 | Gênant | Flux gris par défaut : on ne suit pas l'argent d'un financeur sans survol. Le réglage « Amont » existe et répond seul au parcours (b). | Toujours | `01-…` contre `maquette-1-premier-ecran.png` | « Amont » par défaut (le réglage reste) ; légende de couleur visible sans déplier « Légende et sources ». | Faible |
| G2 | Gênant | En vue d'ensemble, « Modes de rémunération » et « Intermédiaires » sont des colonnes vides d'un cinquième de la largeur chacune ; ailleurs, des libellés sont tronqués faute de place (« Établissements publi… » en vue ONDAM). | Toujours | `01-…`, `08-ondam-2024.png` | Colonnes vides réduites à une étroite bande ou à deux boutons « ＋ Afficher … » au-dessus du dessin ; la largeur revient aux libellés. Rouvre en partie l'arbitrage du 8 décembre (bouton « ? » des colonnes grisées) : le bouton reste, seule la largeur change. | Moyen |
| G3 | Gênant | Comparaison d'années : couleur par rapport au total de la vue ; inflation en texte seulement ; menu « Couleur des flux » sur « Neutre » alors que les flux sont colorés ; trois lignes de méthode avant le dessin. | Souvent | `06-comparaison-2021-2025.png` | Bascule « comparé à : l'inflation / la vue », inflation par défaut ; état « Croissance » dans le menu ; méthode repliée derrière « méthode ▸ ». | Moyen |
| G4 | Gênant | Fiches très longues (≈ 7 700 px pour les médecins libéraux, 602 px visibles) ; « Financement » en % après les revalorisations (≈ 12 300 caractères sur 14 200). Chaque revalorisation répète deux fois la référence du texte. | Souvent | `03-fiche-medecins.png`, mesure DOM | Ordre : chiffres clés, qui finance (barres en %), secteurs, sommaire d'ancres ; revalorisations, questions et sources repliées ; référence citée une fois. | Faible à moyen |
| G5 | Gênant | Sélection et zoom indiscernables (même fil d'Ariane) ; quatre sorties aux effets différents (« ← Retour », croix, Échap, clic dans le vide). | Souvent | `04-…`, `05-…` | Fil « Zoom : Hôpitaux publics » distinct, bouton « Sortir du zoom » ; « ← Retour » renommé selon l'effet. | Faible |
| G6 | Gênant | Filtrer ouvre d'office la fiche du bloc filtré : à l'ordinateur elle masque la droite du dessin ; au téléphone, une feuille basse couvre le bas. | Toujours (filtre) | `12-…`, `22-tel-apres-filtre.png` | Ne pas ouvrir la fiche sur un filtre ; proposer « Voir la fiche » dans la puce du filtre. | Faible |
| G7 | Gênant | Menus de filtre : liste plate d'une quarantaine de lignes, sans recherche ni repli ; « Organismes complémentaires » n'apparaît qu'après défilement. | Souvent | `10-menu-filtre-financeurs.png` | Arborescence repliée au premier niveau, champ de recherche en tête de menu. | Moyen |
| G8 | Gênant | Découvrabilité du détail : la seule voie vers « Médecins spécialistes » est le chevron du titre de colonne ; la part du secteur 2 n'est jamais totalisée ; l'Explorer ne relie pas « spécialistes » aux secteurs. | Parfois | `13-…` à `16-…` | Ligne « dont secteur 2 » dans le tableau des secteurs ; synonymes de recherche (« spécialistes secteur 2 ») ; une question du catalogue. | Faible |
| C1 | Cosmétique | Menu « Exporter » : « Copier le lien », « Copier le code d'intégration » et « Voir le tableau des flux » ne sont pas des exports ; le menu ouvert recouvre la puce de filtre. | Souvent | `12-menu-exporter.png` | Deux groupes titrés « Télécharger cette vue » et « Partager » (maquette 5) ; tableau des flux sous « Apparence » ou bouton propre. | Faible |
| C2 | Cosmétique (exactitude) | La description de la fiche « Médecins libéraux » est le texte générique des libéraux (« médecins, infirmiers, kinésithérapeutes… »). | Toujours (fiche) | `03-fiche-medecins.png` | Texte propre aux médecins ; vérifier les autres postes partageant ce texte. | Faible |
| C3 | Cosmétique | Libellé de colonne variable : « Modes de rémunération », « Rémunération » (fiche ouverte), « Modes » (téléphone). | Souvent | `01-…`, `03-…`, `20-…` | Forme unique, abrégée seulement par manque de place, nom complet au survol. | Faible |
| C4 | Cosmétique | Téléphone : boutons « i » de 24 × 24 px et années de 30 px de haut (minimum AA de 24 px respecté, cible recommandée de 44 px non). | Toujours | mesure DOM | Zone de toucher élargie à 44 px sans changer le dessin. | Faible |
| C5 | Cosmétique | Image exportée : étiquettes de flux dans une police à empattements de repli ; titres des colonnes vides imprimés ; libellés tronqués malgré la largeur disponible. | Parcours (g) | image exportée de la vue filtrée | Police embarquée ou inscrite dans le SVG ; colonnes vides omises ; troncature calculée sur la largeur d'export. | Faible |
| C6 | Cosmétique | Clavier : lien d'évitement présent, nœuds atteignables avec un nom accessible complet ; les titres de colonnes à chevron ne viennent qu'après les vingt-cinq nœuds. | Parfois | parcours au clavier (Tab) | Placer les titres de colonnes avant les nœuds dans l'ordre de tabulation. | Faible |
| C7 | Cosmétique | Aide des gestes : douze gestes dans un seul paragraphe ; consigne de lecture absente du premier écran au téléphone. | Parfois | texte du bouton « ? » | Aide en tableau court (geste, effet), trois gestes essentiels d'abord. | Faible |

Points forts à conserver : réponses en un geste pour les parcours (c) et (f) ; noms accessibles des nœuds complets (montant, part, statut) ; alternative textuelle par le tableau des flux ; adresses qui reflètent l'état (`?financeur=amc`) ; exports complets et sourcés ; statuts « estimation » et « calculé » visibles partout ; aucune erreur dans la console pendant les parcours.

## Recommandations détaillées

### R1 — Téléphone (B1, B2, G6, C4)

- **Décalage au premier toucher** : la ligne du fil d'Ariane qui apparaît à la sélection doit avoir sa place réservée dès la vue d'ensemble (hauteur fixe) ou s'afficher en surimpression. Supprimer l'infobulle quand la feuille basse s'ouvre (même nom, même montant, même courbe). Rendre le bouton « Zoomer » de la feuille basse visible sans la déplier.
- **Premier écran** : ruban défilant des périmètres (étiquette, « i », montant), sans les lignes de contexte (PIB, par habitant), qui restent dans la fenêtre « i » ; année et « comparer à » en deux listes sur une ligne. Gain mesuré sur la maquette : le dessin commence vers 300 px au lieu de 580 px.
- Voir `maquette-2-telephone.png` et `maquette-2-telephone-avant-apres.png`.

### R2 — Premier écran (G1, G2, C7)

- Couleur « Amont » par défaut ; « Neutre » reste un choix. Pour la DCSi et les pathologies, garder la règle propre à chaque vue si elle diffère.
- Colonnes optionnelles vides : retirées de la mise en page en vue d'ensemble, remplacées par deux boutons « ＋ Afficher les modes de rémunération » et « ＋ Afficher les intermédiaires » qui ouvrent la fenêtre actuelle (liste des blocs qui les activent).
- Une ligne de lecture au-dessus du dessin : « qui paie → qui soigne → à quoi sert l'argent », avec le lien « Comment lire ce diagramme ».
- Voir `maquette-1-premier-ecran.png`.

### R3 — Comparaison d'années (G3)

- Bascule « Colorer selon la croissance comparée à : l'inflation / la vue », inflation par défaut ; la légende donne les deux taux.
- Le menu « Couleur des flux » affiche « Croissance » pendant une comparaison.
- La méthode (euros courants, édition, profils d'emploi) passe derrière « méthode ▸ » ; la ligne visible garde les totaux, l'écart et l'inflation.
- Garde-fou du repère d'inflation inchangé : la couleur situe, elle ne corrige pas ; le dire dans la légende.
- Voir `maquette-3-comparaison.png` (les couleurs de la capture restent celles du site).

### R4 — Fiches (G4, G8, C2)

- En tête, sous le montant : « Qui finance » en barres et pourcentages, puis, pour les médecins, « secteur 1 / secteur 2 (dont Optam) » avec le total du secteur 2.
- Sommaire d'ancres (Définition, Évolution, Secteurs, Revalorisations (n), Questions, Sources) ; rubriques de plus de dix lignes repliées.
- Revalorisations : une ligne par mesure (date, acte, ancien → nouveau tarif), référence du texte une fois, détail au dépli.
- Voir `maquette-4-fiche.png`.

### R5 — États et menus (G5, G7, C1)

- Fil d'Ariane : pastille « Zoom : <bloc> » distincte de la simple sélection, bouton « Sortir du zoom (Échap) » ; dans la fiche, « Zoomer » devient « Sortir du zoom » au lieu de « ← Retour ».
- Menu « Exporter » en deux groupes : « Télécharger cette vue » (PNG, SVG, classeur, CSV, JSON) et « Partager » (copier le lien, code d'intégration, imprimer).
- Menus de filtre : premier niveau seul, chevrons pour déplier, champ de recherche.
- Voir `maquette-5-zoom-exporter.png`.

## Questions à l'auteur

Pour chacune, l'option recommandée vient en premier.

1. Téléphone : comment ramener le diagramme dans le premier écran ? (a) ruban défilant des périmètres et listes pour l'année ; (b) bandeau replié derrière un bouton « Indicateurs » ; (c) garder la grille avec des tuiles d'une ligne.
2. Couleur par défaut des flux ? (a) « Amont » et colonnes optionnelles vides réduites à deux boutons ; (b) « Amont » seul, colonnes inchangées ; (c) statu quo (« Neutre »).
3. Référence de couleur en comparaison d'années ? (a) bascule, inflation par défaut ; (b) bascule, total de la vue par défaut ; (c) statu quo.
4. Ordre des fiches ? (a) qui finance et secteurs en tête, sommaire, rubriques longues repliées ; (b) sommaire d'ancres seulement ; (c) statu quo.
5. Zoom et menu « Exporter » ? (a) fil « Zoom : … » avec « Sortir du zoom » et menu scindé « Télécharger / Partager » ; (b) seulement renommer « ← Retour » ; (c) statu quo.
