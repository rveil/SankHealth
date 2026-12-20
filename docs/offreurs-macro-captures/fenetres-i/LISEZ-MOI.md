# Fenêtres « i » : inventaire et gabarit commun des rubriques (étape 1, pour validation)

Aucun code modifié. Mesures à 1 440 × 900 px (relevé brut : `inventaire-mesures.txt`). Le panneau visible fait 636 px de haut. Hauteurs données volets fermés, puis entre parenthèses avec les volets « Voir les données » ouverts.

## 1. Inventaire : avant

| Indicateur | Rubriques actuelles (hauteur) | Contenus |
|---|---|---|
| Pourquoi 3 agrégats ? | page unique (690 ; 1 074) | Texte des trois angles ; schéma de recouvrement CSBM, ONDAM et DCSi (« 201 Md€ en commun ») avec tableau ; sources |
| CSBM | Définition (539) · Évolution et contexte (426 ; 558) · Méthode et sources (172) | Définition : bandeau de l'année (montant, part du PIB, par habitant), Dans le diagramme, Définition, À quoi sert-il, Comprend / Ne comprend pas. Évolution : courbe 2021-2025, financement par financeur et par année (barres et tableau) |
| ONDAM | Définition (713) · Évolution et contexte (1 267 ; 1 861) · Méthode et sources (272) | Évolution : courbe, tableau voté, rectifié et réalisé, « la santé, 2e fonction de la dépense publique » et « santé ou protection sociale ? » (1 319 px à eux seuls) |
| DCSi | Définition (498) · Évolution et contexte (125) · International (1 386 ; 1 581) · Méthode et sources (192) | Évolution : la courbe seule. International : rang en part du PIB (graphique et tableau), tableau par habitant, financement public et soins de longue durée (892) |
| Pathologies | Définition (646) · Données (1 682 ; 2 575) · Méthode et sources (236) | Données : dépense par grande pathologie (1 177), dépense par patient (1 004), rapprochement avec l'ONDAM (77 %, 316) |
| Professionnels | Définition (663) · Rémunération (447) · Démographie (1 025 ; 3 534) · Méthode et sources (232) | Rémunération : barres par profession, sans intertitre. Démographie : carte des densités, sélecteur, tableau des valeurs par département (replié) |
| Reste à charge | Définition (400) · Données (1 189 ; 2 005) · Par poste et niveau de vie (409) · Méthode et sources (132) | Données : primes et reste à charge par dixième de niveau de vie, effet de la complémentaire (612 → 146 €), 1 % des ménages les plus exposés. Par poste : tableau par poste et dixième |
| Importations | Définition (439) · Données (770 ; 1 154) · Méthode et sources (172) | Données : solde de la pharmacie et des dispositifs depuis 2021 (graphique et tableau), « à une autre échelle » (ensemble des biens) |
| Établissements | Définition (509) · Établissements et capacités (1 143 ; 3 638) · Activité (852) · Méthode et sources (132) | Capacités : nombre par catégorie (graphique et tableau), carte par département avec sélecteur, tableau des valeurs (replié, 2 510 px). Activité : quatre tableaux (MCO, SMR, psychiatrie, HAD) |

### Constats

- **Noms différents pour des contenus de même nature** : « Évolution et contexte » (CSBM, ONDAM, DCSi), « Données » (Pathologies, Reste à charge, Importations), noms propres ailleurs (« Rémunération », « Démographie », « Établissements et capacités », « Activité », « Par poste et niveau de vie »).
- **« Définition » mêle définition et chiffres** : le bandeau de l'année (montant, part du PIB) ouvre la rubrique ; l'ordre des intertitres varie (« Dans le diagramme » absent pour le reste à charge, les importations et les établissements).
- **Rubriques déséquilibrées** : la rubrique Évolution de la DCSi fait 125 px (une courbe), celle de l'ONDAM 1 267 px. Les rubriques « Données » des Pathologies (1 682 px) et du Reste à charge (1 189 px) réunissent trois sujets distincts.
- **Aucune rubrique ne dépasse 2 500 px volets fermés.** Seules la démographie (3 534) et les capacités (3 638) le dépassent quand le tableau des valeurs de la carte est déplié. Un seuil de 2 500 px ne découperait donc rien. Je propose plutôt **1 400 px volets fermés**, soit environ deux hauteurs de panneau : au-delà, la rubrique est découpée selon le gabarit.

## 2. Organisation proposée (version 2, avec les demandes de l'auteur)

### Règles communes

- **Surtitre** : au-dessus du titre de chaque fenêtre, le nom de sa famille du bandeau (« Par agrégats de dépenses », « Par finalités », « Par métier », « Autres indicateurs clés »). La nature actuelle (par exemple « Agrégat · comptes de la santé (DREES) ») passe en première ligne de « Définition ».
- **Gabarit** : au plus sept rubriques, toujours dans cet ordre et sous ces noms ; chaque indicateur ne garde que celles qui ont un contenu.
  1. **Définition** : ce que c'est (nature, producteur) ; comprend / ne comprend pas ; dans le diagramme ; à quoi il sert. Toujours dans cet ordre, sans chiffre de l'année.
  2. **Contexte** : ce qui situe l'indicateur dans un ensemble plus large (dépense publique, protection sociale, ensemble des biens). Toujours avant Évolution.
  3. **Chiffres clés** : bandeau de l'année (montant, statut, part du PIB, par habitant) et structure principale (financement, répartition interne). Quand il n'y aurait que le bandeau, pas de rubrique : le bandeau ouvre « Évolution ».
  4. **Évolution** : toujours une courbe et, dessous, le tableau de ses chiffres (année, montant, évolution annuelle, repère d'inflation) ; plus les séries contrastées (voté, rectifié et réalisé).
  5. **Comparaisons** : internationales, territoriales (cartes), sociales (niveau de vie), rapprochements avec d'autres sources.
  6. **Détail** : tableaux et ventilations fines.
  7. **Sources** (au lieu de « Méthode et sources ») : sources, méthode, signalement. Les notes de statut courtes restent sous la figure qu'elles qualifient.
- **Tableaux de valeurs** : ils restent repliés dans « Voir les données » sous chaque figure.
- **Cartes** :
  - Démographie : le volet de droite qui s'ouvre au clic sur un département ou une région disparaît, car il fait double emploi avec celui de l'indicateur Densité. Le clic met seulement le territoire en évidence, et l'infobulle donne sa valeur.
  - Échelle de couleurs unique entre départements et régions : les bornes sont calculées une fois pour l'indicateur, la profession, le mode et la période, sur le niveau le plus fin (les départements), puis appliquées telles quelles aux régions ; la légende est identique. Les régions, étant des moyennes, n'utilisent alors qu'une partie de l'échelle : c'est voulu, la couleur garde le même sens d'un niveau à l'autre.
- **Seuil de découpage** : 1 400 px, volets fermés (recommandé). Une rubrique plus haute est découpée selon le gabarit.

## 3. Tableau indicateur × rubrique

Avant : voir le § 1. Après, avec les hauteurs estimées volets fermés :

| Indicateur (surtitre) | Définition | Contexte | Chiffres clés | Évolution | Comparaisons | Détail | Sources |
|---|---|---|---|---|---|---|---|
| Pourquoi 3 agrégats ? (Par agrégats de dépenses) | page unique conservée (recommandé : c'est un texte explicatif) : trois angles, recouvrement des trois agrégats, sources (≈ 690) | | | | | | |
| CSBM (Par agrégats de dépenses) | ≈ 470 | — | bandeau, financement par financeur et par année (≈ 490) | courbe et tableau (≈ 260) | — | — | ≈ 170 |
| ONDAM (Par agrégats de dépenses) | ≈ 560 | la santé dans la dépense publique ; santé ou protection sociale ? (≈ 1 320) | — | bandeau, courbe et tableau, voté, rectifié et réalisé (≈ 640) | — | — | ≈ 270 |
| DCSi (Par agrégats de dépenses) | ≈ 430 | — | — | bandeau, courbe et tableau (≈ 320) | rang international en part du PIB (≈ 610) | par habitant, financement public, soins de longue durée (≈ 890) | ≈ 190 |
| Pathologies (Par finalités) | ≈ 580 | — | bandeau, dépense par grande pathologie (≈ 1 240) | — | rapprochement avec l'ONDAM, 77 % (recommandé, ≈ 320) | dépense par patient (≈ 1 000) | ≈ 240 |
| Professionnels (Par métier) | ≈ 600 | — | bandeau, rémunération par profession (≈ 510) | — | densités par territoire : carte seule, sans volet de droite, échelle unique (≈ 700) | — | ≈ 230 |
| Reste à charge (Autres indicateurs clés) | ≈ 340 | — | bandeau, effet de la complémentaire (≈ 640) | — | par niveau de vie, ménages les plus exposés (≈ 1 350) | par poste et dixième (≈ 410) | ≈ 130 |
| Importations (Autres indicateurs clés) | ≈ 380 | ensemble des biens, « à une autre échelle » (≈ 230) | fusionnée avec Évolution (recommandé) | bandeau et fourchette, solde depuis 2021, graphique et tableau (≈ 940) | — | — | ≈ 170 |
| Établissements (Autres indicateurs clés) | ≈ 450 | — | bandeau, nombre par catégorie (≈ 820) | — | carte départements et régions, échelle unique (≈ 400) | activité par discipline (≈ 850) | ≈ 130 |

Toutes les rubriques passent sous 1 400 px, volets fermés.

### Ce qui disparaît, fusionne ou change de place

- **« Évolution et contexte »** est séparée en « Contexte » (ONDAM) et « Évolution ».
- **« Données »** (Pathologies, Reste à charge, Importations) est répartie entre « Chiffres clés », « Comparaisons » et « Détail » selon la nature de chaque figure.
- **Noms propres** : « Rémunération » devient « Chiffres clés », « Démographie » et « International » deviennent « Comparaisons », « Établissements et capacités » est réparti entre « Chiffres clés » et « Comparaisons », « Activité » et « Par poste et niveau de vie » deviennent « Détail ».
- **Bandeau de l'année** : il quitte « Définition » et ouvre « Chiffres clés », ou « Évolution » quand l'indicateur n'a pas de structure à montrer.
- **Volet de droite de la carte de démographie** : supprimé.
- **Adresses** : les anciennes rubriques (`rubrique=donnees`, `demographie`, `capacites`, `activite`, `par_poste`, `international`, `remuneration`, `sources`) sont redirigées vers la rubrique qui porte désormais leur contenu (recommandé).

## 4. Maquettes

Contenus actuels réordonnés dans la fenêtre, sans texte nouveau, sauf le tableau des chiffres de la courbe, tiré de sa description accessible.

- `maquette-1-ondam-definition.png` : ONDAM, surtitre « Par agrégats de dépenses », rubriques Définition · Contexte · Évolution · Sources ; « Définition » réordonnée.
- `maquette-2-ondam-contexte.png` : ONDAM, « Contexte » (la santé dans la dépense publique, santé ou protection sociale ?).
- `maquette-3-csbm-evolution.png` : CSBM, « Évolution » : bandeau de l'année, courbe et tableau des chiffres.
- `maquette-4-rac-comparaisons.png` : Reste à charge, surtitre « Autres indicateurs clés », « Comparaisons » (niveau de vie, ménages les plus exposés).

## 5. Recommandations sur les points à arbitrer

1. **Seuil** : 1 400 px, volets fermés (2 500 px ne découperait rien).
2. **« Pourquoi 3 agrégats ? »** : page unique conservée, puisque c'est un texte explicatif.
3. **Importations** : « Chiffres clés » fusionnée avec « Évolution ».
4. **Rapprochement entre pathologies et ONDAM (77 %)** : dans « Comparaisons ».
5. **Anciennes adresses `rubrique=…`** : redirigées vers la nouvelle rubrique.

Question restante : la « Définition » de la CSBM, de la DCSi, du reste à charge, des importations et des établissements n'a pas de partie « Dans le diagramme ». Faut-il en écrire une (texte nouveau, à valider) pour que toutes les définitions aient la même structure ?
