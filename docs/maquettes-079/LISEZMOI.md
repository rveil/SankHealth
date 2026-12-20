# Maquettes 0.79 : bandeau des périmètres et fenêtre « i »

Options demandées par l’auteur après la publication de la 0.78.0. Elles sont sélectionnables par un paramètre d’adresse temporaire, `?maquette=a`, `b` ou `c`. Sans ce paramètre, la page reste celle de la 0.78.0. Le paramètre charge `assets/maquettes-079.css` et active quelques variantes dans le code :
- les rubriques de la fenêtre en sous-onglets (`src/interface/indicateur.js`) ;
- le « i » et le lien d’accès dans la bande du sous-titre (`src/interface/zone-diagramme.js`).

Rien n’est stocké dans le navigateur. Le paramètre et la feuille de style seront retirés avant toute fusion.

Les captures ne sont pas dans cette branche : elles sont sur la branche `claude/maquettes-079-captures`, qui ne sera pas fusionnée (dossier `docs/maquettes-079/`).

## 1. Diagnostic de la 0.78.0

- **Familles peu délimitées.** Entre deux familles, le filet a la couleur des séparateurs ordinaires (`--line`, 1,1:1 sur la teinte). Entre deux cases d’une même famille, il est en pointillé, presque pareil. Les intitulés sont gris, en 11 px. Faute de différence entre séparation interne et séparation externe, la famille ne se lit pas comme une région commune (Gestalt : région commune, similarité).
- **Pastilles.** Les pastilles inactives ont un fond et un contour très proches de la teinte. La pastille choisie est noire (`--chipActive`) : c’est l’élément le plus contrasté de l’écran, plus que le titre. Elle double, dans une autre couleur, l’onglet bleu qui dit déjà « périmètre choisi » en B3. Deux codes pour un même état brouillent la règle : en B3, le bleu signifie « état de la vue ».
- **Huit « i ».** Huit boutons identiques de 24 px, un par case, font du bruit visuel. Leur fonction n’est pas explicite (infobulle « À propos »). Ce sont de petites cibles qui ouvrent toutes la même fenêtre, sur des onglets différents.
- **Fenêtre « i » cachée et longue.** On n’y accède que par ces petits « i ». Son contenu est le plus riche du site : définition, courbes, graphiques de contexte, cartes, tableaux, sources. Il défile pourtant sur un seul panneau très long, et la carte de démographie arrive après plusieurs écrans.

## 2. Options

Chaque option est un ensemble cohérent : familles, boutons de périmètre, « i », accès, organisation de la fenêtre. Les trois options ont en commun :
- la fenêtre organisée en **rubriques** sous les onglets des indicateurs. Agrégats : Définition, Évolution et contexte, Méthode et sources. Pathologies, Reste à charge et Importations : Définition, Données, Méthode et sources. Professionnels : Définition, Rémunération, Démographie, Méthode et sources. Établissements : Définition, Établissements et capacités, Méthode et sources ;
- un **accès direct à une rubrique** depuis la bande du sous-titre.

### Option A : cases sans pastille, « i » dans la bande (recommandée)

- **Familles :** des panneaux teintés séparés par le fond de la page (6 px), angles hauts arrondis. L’intitulé est à l’encre et souligné d’un filet.
- **Périmètres :** plus de pastille. Le libellé est en petites capitales, en gris, et passe à l’accent quand le périmètre est choisi. La case entière est le bouton, et son survol souligne le libellé. L’état choisi n’est plus dit que par l’onglet bleu relié à la bande, avec le libellé à l’accent.
- **« i » :** un seul, celui du périmètre choisi, dans la bande du sous-titre, juste avant le texte en gras. À droite, le lien explicite « Tout savoir sur ce périmètre › » ouvre la fenêtre sur « Définition ». Il remplace « En savoir plus » : le texte long passe dans la fenêtre. Reste à charge et Importations n’ont pas de bande : la case entière ouvre leur fenêtre, et un petit « i » le signale.
- **Fenêtre :** les onglets des indicateurs, puis une seconde rangée de rubriques, soulignées à l’encre (deux niveaux distincts : accent, puis encre).

### Option B : pastilles discrètes, navigation verticale

- **Familles :** un filet vertical net, au contour des commandes (3:1), et des intitulés sur un bandeau plus foncé.
- **Périmètres :** pastilles à contour discret ; la pastille choisie est à l’accent, et non plus en noir, en accord avec l’onglet bleu.
- **« i » :** retirés des cases de périmètre. Dans la bande, « Données et cartes › » ouvre la fenêtre directement sur sa première rubrique de données. « En savoir plus » reste. Reste à charge et Importations gardent leur « i ».
- **Fenêtre :** dès 900 px, la navigation est verticale à gauche (familles et indicateurs, avec les mêmes groupes que le bandeau) et les rubriques sont en haut à droite. Elle est collante et tient les neuf entrées sans défilement horizontal. Au téléphone, elle reste en haut.

### Option C : cases en cartes

- **Familles :** des intitulés en titres de section soulignés à l’accent, sans filet entre familles.
- **Périmètres :** chaque case est une carte blanche à contour et à angles hauts arrondis, avec le libellé en gras sans pastille. La carte choisie devient l’onglet bleu.
- **« i » :** celui du périmètre choisi passe dans la bande, avant le texte en gras. « En savoir plus » reste. Reste à charge et Importations gardent leur « i ».
- **Fenêtre :** les rubriques forment un contrôle segmenté (comme les années).

### Autres accès possibles, non maquettés

- **Raccourci depuis les fiches.** Dans l’onglet « Sources » d’une fiche, un lien « Le périmètre en données et cartes » pourrait ouvrir la fenêtre sur la rubrique de données.
- **Explorer.** Les rubriques de la fenêtre pourraient devenir des résultats de recherche (« démographie des médecins », « lits et places »).
- **Guide.** Des liens « Essayer » pourraient pointer vers une rubrique, puisque `panneau=info-…` est déjà dans l’adresse.
- **Le bouton ☰ ne convient pas.** C’est une bascule (masquer ou afficher les commandes), pas un menu : y ajouter une entrée en ferait un menu à deux fonctions.

## 3. Avantages et inconvénients

| | A | B | C |
|---|---|---|---|
| Familles | Région commune nette (fond de page entre panneaux) | Filets nets, mais il reste une seule surface | Intitulés lisibles, mais séparation faible (espace seul) |
| Boutons | Plus de pastille ; un seul code d’état (bleu) | Pastilles gardées mais apaisées ; deux codes alignés (accent) | Cartes : affordance forte, mais bandeau plus chargé |
| « i » | Un seul, contextuel, et un lien explicite | Un lien explicite ; « i » seulement pour deux indicateurs | Un seul, contextuel ; pas de lien explicite |
| Fenêtre | Deux rangées d’onglets, familières ; défilement horizontal des indicateurs à 1 024 px | Navigation verticale, la plus extensible ; plus de largeur ; deux dispositions selon l’écran | Segments compacts ; une même forme que les années, mais pour un tout autre rôle |
| Risques | Affordance des cases sans pastille (compensée par le survol et le curseur) ; perte de « En savoir plus » | Les pastilles, que l’auteur n’aime pas, restent | Lourdeur visuelle, surtout au téléphone |

## 4. Recommandation

**Option A.**
- Elle répond aux quatre demandes avec le moins de signes.
- Elle tient la règle de B3, « le bleu dit l’état de la vue », jusqu’au bout : un seul code pour le périmètre choisi.
- Elle supprime les huit « i » au profit d’un accès contextuel et nommé (« Tout savoir sur ce périmètre »), ce qui donne une bonne information scent.
- Elle rend les familles lisibles comme régions.

Pour la fenêtre, si le nombre d’indicateurs devait encore croître, la navigation verticale de B serait la variante à reprendre.

Points à valider par l’auteur :
1. Libellés des rubriques (Définition, Évolution et contexte, Données, Rémunération, Démographie, Établissements et capacités, Méthode et sources).
2. Suppression de « En savoir plus » (A) ou maintien à côté du lien (B, C).
3. Petites capitales grises pour les libellés de périmètre (A) : lisibilité à confirmer sur écran réel.

## 5. Captures

Elles sont sur la branche `claude/maquettes-079-captures`, dans `docs/maquettes-079/`. Les images font 256 couleurs et sont prises en `deviceScaleFactor` 1.

- `actuel-`, `a-`, `b-`, `c-` :
  - `1440`, `1024` et `390` × `csbm`, `professions`, `etablissements` ;
  - `fenetre-csbm` (rubrique Définition) et `fenetre-professions` (rubrique Démographie) ;
  - `1440-fenetre-etablissements` (rubrique Établissements et capacités).
- `a-1440-style-` : `editorial`, `contraste` et `daltonisme`, bandeau (vue Professionnels) puis fenêtre (`-fenetre`).
