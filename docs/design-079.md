# Bandeau des périmètres et fenêtre « i » (version 0.79.0)

Décision de l’auteur, après des maquettes comparées sur la branche `claude/maquettes-079`, captures sur `claude/maquettes-079-captures`, non fusionnées :
- le **bandeau** de l’option A ;
- la **fenêtre** à navigation verticale de l’option B ;
- la suppression du **dépliant** « En savoir plus ».

Fichiers :
- code : `assets/styles.css` (section « Bandeau des périmètres et fenêtre « i » ») ; `src/interface/indicateur.js` (rubriques) ; `src/interface/zone-diagramme.js` (bande du sous-titre) ; `src/interface/entete.js` (cases) ; `src/interface/fiche.js` (raccourci) ; `src/etat.js` (`rubrique=` dans l’adresse) ;
- tests : `tests/fenetre-rubriques.test.mjs`.

## 1. Diagnostic de la 0.78.0

- **Familles mal délimitées.** Le filet entre deux familles ressemblait aux pointillés entre deux cases, et les intitulés étaient gris : pas de région commune.
- **Deux codes pour un même état.** La pastille du périmètre choisi était noire : c’était l’élément le plus contrasté de l’écran, et elle doublait l’onglet bleu de B3.
- **Huit « i » identiques de 24 px.** Bruit visuel, fonction peu explicite, petites cibles.
- **Fenêtre peu accessible et longue.** Le contenu le plus riche du site n’était accessible que par ces petits boutons, sur un seul panneau très long.

## 2. Décision

### Bandeau

- **Familles :** des panneaux teintés aux angles hauts arrondis, séparés par 6 px du fond de la page (3 px sous 1 280 px, aucun sur une fenêtre basse). L’intitulé est à l’encre, souligné d’un filet.
- **Libellés de périmètre :** plus de pastille.
  - Ils sont en petites capitales grises (`--muted`, au moins 4,5:1 sur la teinte dans les quatre styles), à l’accent quand le périmètre est choisi (au moins 4,5:1 sur le bleu d’état).
  - La case entière est le bouton, par la zone étendue du libellé, et le contour de focus entoure la case.
  - L’état choisi n’est dit que par l’onglet bleu relié à la bande du sous-titre, avec le libellé à l’accent.
- **Un seul « i »,** celui du périmètre choisi, dans la bande du sous-titre, avant le texte en gras. À droite, le lien « Tout savoir sur ce périmètre › » (« Tout savoir › » de 768 à 1 279 px, le nom complet reste lu) ouvre la fenêtre sur la rubrique « Définition ». Celle-ci reprend l’ancien dépliant « En savoir plus » (paragraphe « Dans le diagramme »).
- **Reste à charge et Importations :** un clic sur la case ouvre leur fenêtre. Le petit « i » (18 px, 24 px au toucher) reste la commande accessible.

### Fenêtre

- **À partir de 900 px :** les indicateurs sont en colonne à gauche, groupés comme le bandeau, avec des flèches haut, bas, gauche et droite, Début et Fin. Les rubriques sont en haut à droite. Seul le contenu de la rubrique défile, et la fenêtre garde sa hauteur d’un onglet à l’autre.
- **En deçà de 900 px :** les indicateurs passent en onglets horizontaux au-dessus des rubriques.
- **Rubriques :**
  - Agrégats : Définition, Évolution et contexte, Méthode et sources ;
  - Pathologies, Reste à charge, Importations : Définition, Données, Méthode et sources ;
  - Professionnels : Définition, Rémunération, Démographie, Méthode et sources ;
  - Établissements : Définition, Établissements et capacités, Méthode et sources.
- **Adresse :** elle retient la rubrique (`rubrique=demographie`). Une rubrique inconnue retombe sur la première ; changer d’indicateur ramène à « Définition ».

### Autres accès

- L’onglet « Sources » d’une fiche renvoie à la rubrique « Méthode et sources » du périmètre affiché.
- Le Guide donne des liens « Essayer » vers une rubrique.
- Le bouton ☰ reste une bascule (masquer ou afficher les commandes), sans entrée de menu.

## 3. Brancher une nouvelle rubrique

Les rubriques sont déclaratives : `RUBRIQUES_INFO`, dans `src/interface/indicateur.js`, associe à chaque tuile la liste ordonnée de ses rubriques `{ id, libelle, rendu }`.

1. **Écrire le composant.** Il reçoit `{ app, c, tuile }` :
   - `app` : l’application (état, modèle, données, couleurs) ;
   - `c` : le résultat de `contenuIndicateur(app, tuile)` (textes, titre, montant, statut, année, graphique, sources…) ;
   - `tuile` : l’identifiant (`dcsi`, `etablissements`…).

   Il peut lire ses propres données, comme `CarteProfessions` et `CarteEtablissements`, qui les chargent à la demande. Il rend son titre de rubrique (`<div class="rubrique">…</div>`) et ses graphiques (`figure.hf-graphique`, avec titre, description et tableau des données, comme les autres).
2. **L’insérer dans la déclaration, avant « Méthode et sources ».** Par exemple, pour l’international en DCSi :

   ```js
   dcsi: [DEFINITION, { id: 'donnees', libelle: 'Évolution et contexte', rendu: RubriqueEvolution },
     { id: 'international', libelle: 'International', rendu: RubriqueInternational }, SOURCES_RUBRIQUE],
   ```

   Pour l’activité hospitalière, de la même façon, insérer `{ id: 'activite', libelle: 'Activité hospitalière', rendu: RubriqueActivite }` dans `etablissements`. Depuis un autre module, on peut aussi écrire `RUBRIQUES_INFO.dcsi.splice(-1, 0, { … })`.
3. **Ajouter ses sources** à `c.sources`, dans la branche de la tuile de `contenuIndicateur`, pour qu’elles figurent dans « Méthode et sources ».
4. **Ce qui suit automatiquement :**
   - l’identifiant devient un onglet (`data-info-rubrique`, `id="hf-info-rubrique-<id>"`) et une valeur d’adresse (`rubrique=<id>`) ;
   - le clavier et le motif ARIA suivent ;
   - le test `tests/fenetre-rubriques.test.mjs` vérifie chaque rubrique déclarée dans son objet `RUBRIQUES` : y ajouter l’identifiant.
   - Un graphique trop large pour la colonne de droite (environ 760 px de large à 1 440 px) doit se replier, comme la carte des professions.
5. **Si la nouvelle rubrique déplace l’ancien contenu** (par exemple le graphique international, aujourd’hui dans « Évolution et contexte » de la DCSi), retirer celui-ci de `RubriqueEvolution`.

## 4. Textes à valider

- Rubriques et liens : « Tout savoir sur ce périmètre », « Dans le diagramme », « Méthode et sources du périmètre … », et les libellés des rubriques.
- Démo et parcours (`data/parcours.json`, `a_valider`) : l’étape « Les fenêtres « i » des indicateurs », avec une nouvelle cible `info-perimetre` (le « i » de la bande).
- Guide d’utilisation (`data-a-valider`) : la ligne du périmètre, le bandeau du haut et la fenêtre, et les liens « Essayer » vers une rubrique.
