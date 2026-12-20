# Design des rangées du haut et du groupe flottant (version 0.78.0)

> Suite (version 0.79.0) : bandeau sans pastilles, « i » unique dans la bande, dépliant « En savoir plus » remplacé par la rubrique « Définition » de la fenêtre « i » ; voir `docs/design-079.md`.

Décision de l’auteur (décembre 2026) : option **B3**, après des maquettes comparées (fonds alternés, deux plans, barre en trois sections, fonds alternés inversés, puis trois variantes de B). Les maquettes et leurs captures sont restées hors de l’historique de la branche principale (branche `claude/design-rangees`). Code : `assets/styles.css` (section « Rangées du haut »), `src/interface/zone-diagramme.js` (`SousTitrePerimetre`, groupe flottant), `src/interface/app.js` ; tests : `tests/design-rangees.test.mjs`.

## 1. Diagnostic (0.78.0 en préparation, comparée à la 0.77.0)

- **Fonds sans logique.** En 0.77.0, une seule surface teintée, celle des commandes. Ensuite : blanc, blanc, teinté (barre), bleu (information), teinté (fil d’Ariane), blanc (consigne), fond du diagramme. Le fil d’Ariane prenait la teinte de la barre d’outils et s’y soudait, alors qu’il décrit la vue (Gestalt : similarité, région commune).
- **Barre d’outils déséquilibrée** (Filtrer à gauche, Année au centre, rien à droite) ; **aucun intitulé de groupe visible** de 768 à 1 699 px.
- **Même composant, deux fonds** : Couleur des flux et Style, de la famille des filtres, sur la rangée blanche ; les filtres sur la teinte.
- **Années** : pastilles `#efebe0` sur `#efece3` (1,01:1), presque invisibles.
- **Cinq hauteurs de commandes** (24, 26, 30, 31, 40 px) ; pas d’état de survol sur les boutons de commande.
- **Bandeau des périmètres** de 768 à 1 279 px : le « i » passait sous le libellé, les montants se décalaient.
- **Groupe flottant** : icônes grises sans surface au-dessus des flux ; Plein écran et Masquer les commandes de part et d’autre du filet.
- **Rangée de lecture à 1 024 px** : « Comment lire ce diagramme » se coupait et passait sous la ligne.
- Contrastes du texte conformes AA partout : le problème tenait au rythme et à l’hétérogénéité, non au contraste.

## 2. Décision : B3

- **Deux plans.** Le bandeau des périmètres et la barre d’outils, qui choisissent les données, sont sur la teinte (`--bg2`) ; la consigne de lecture est sur blanc. Le titre reste blanc.
- **Le bleu clair dit l’état de la vue** : la ligne du périmètre (sous-titre), le fil d’Ariane, les filtres actifs et la comparaison, en bandes conditionnelles. La case du périmètre choisi prend le même bleu et se raccorde au sous-titre, sans filet ni interstice (onglet ouvert sur son panneau) ; son libellé reste en plein.
- **Sous-titre du périmètre**, entre le bandeau et la barre d’outils, pour chaque périmètre qui change le diagramme (CSBM, ONDAM, DCSi, Pathologies, Professionnels, Établissements) : nom en gras et phrase courte (`data/nomenclature.json`, champ `sous_titre`, marqué `sous_titre_a_valider`), sur une ligne de 1 024 à 1 920 px, deux au plus au téléphone ; « En savoir plus » déplie le texte complet du bandeau de périmètre (montants, rapprochement, année affichée). L’ancienne rangée d’information disparaît ; l’impression garde le bandeau de périmètre.
- **Une famille de commandes de niveau 2** (filtres, menus, listes, Légende, Sources) : 30 px de haut, fond blanc, contour à 3:1 au moins, survol visible ; années en contrôle segmenté ; intitulés « Filtrer », « Année », « Comparer à » visibles dès 1 024 px ; Année et Comparer à à droite de la barre.
- **Bandeau allégé** sous 1 280 px et sur une fenêtre basse (800 px de haut au plus) : chaque case garde libellé, montant et une ligne de détail ; la part du PIB et le montant par habitant restent dans la fenêtre « i ». Le « i » passe sur la ligne du montant de 768 à 1 279 px.
- **Rangée de lecture** de 768 à 1 279 px : « Couleurs » au lieu de « Couleur des flux », « Lire de gauche à droite : » lu seulement par les lecteurs d’écran ; le lien ne se coupe jamais.
- **Groupe flottant** : carte blanche à contour et ombre légère (sans carte quand il passe en bande sous le dessin), trois sous-groupes séparés par un filet : Diffuser (Télécharger, Partager), Affichage (Plein écran, Masquer les commandes), Naviguer (+, −, ⟲, ?).
- **Plein écran** : ligne du titre, sous-titre, consigne, diagramme. **Commandes masquées** : titre, sous-titre, consigne. **Téléphone** : cibles de 44 px ; quand le fil d’Ariane remplace la consigne dans la bande unique, toute la bande prend le bleu.

## 3. Jetons

| Jeton | Rôle | Valeur |
|---|---|---|
| `--bord-commande` | contour des commandes de niveau 2 | 58 % de l’encre sur le fond des panneaux : Sobre `#7b8187` (3,94:1 sur blanc, 3,33:1 sur la teinte), Daltonisme 3,94 et 3,42:1, Éditorial 5,72 et 5,98:1 ; noir en Contraste élevé |
| `--bord-commande-survol` | contour au survol | encre |
| `--survol` | fond au survol | 6 % de l’encre sur le fond des panneaux |
| `--h-commande` | hauteur des commandes | 30 px (44 px au téléphone) |
| `--etat` | fond des bandes d’état et de la case active | `--accentSoft` ; blanc en Contraste élevé |
| `--etat-bord` | contour haut et bas des bandes, côtés de la case active | accent à 28 % ; accent en Daltonisme et Contraste élevé |
| `--etat-trait` | trait de 4 px à gauche des bandes | aucun ; accent en Daltonisme et Contraste élevé |

En Daltonisme, le bleu clair a la luminance de la teinte (1,0:1) : un fond plus soutenu aurait fait passer le titre en accent sous 4,5:1 ; le contour et le trait, à l’accent, portent donc la distinction. En Contraste élevé, un aplat presque blanc ne se verrait pas : fond blanc, contour et trait à l’accent (10,4:1).

## 4. Textes à valider

Sous-titres (`data/nomenclature.json`) : CSBM « Soins hospitaliers et de ville, médicaments, dispositifs médicaux et transports. » ; ONDAM « Dépenses réalisées des régimes obligatoires d’assurance maladie, par sous-objectif. » ; DCSi « Le périmètre le plus large : CSBM, soins de longue durée, prévention et gouvernance. » ; Pathologies « Dépenses remboursées par l’assurance maladie, réparties par pathologie. » ; Professionnels « Salaires et honoraires libéraux nets de charges, tous lieux et modes d’exercice. » ; Établissements « Hôpitaux publics, privés non lucratifs et cliniques, avec leurs financeurs. » Étapes de la démo et des parcours qui citaient le bandeau (`data/parcours.json`, `a_valider`) ; paragraphes du Guide d’utilisation modifiés (`data-a-valider`).
