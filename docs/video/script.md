# Vidéo de présentation : script et consignes d’enregistrement

Version 0.72.0 : texte validé par l’auteur, neuf plans, environ deux minutes et demie. Voix de l’auteur, sous-titres tirés mot pour mot de ce texte (`docs/video/decoupage.json`). Aucun montant ni pourcentage n’est dit : les chiffres se lisent à l’écran. Débit visé : environ 140 mots par minute.

## Plan 1 : Accroche (fichier `plan-1`)

- Durée visée : 18 s ; 39 mots.
- À l’écran : Le site à l’arrivée (vue d’ensemble de la CSBM) ; le curseur passe sur la consigne de lecture, puis au centre du diagramme.

> Qui paie pour la santé en France, qui soigne, et à quoi sert l’argent ? Ce site permet de visualiser l’essentiel des flux financiers du système de santé, autour d’un diagramme interactif unique, construit à partir de chiffres publics.

## Plan 2 : Lire le diagramme (fichier `plan-2`)

- Durée visée : 20 s ; 45 mots.
- À l’écran : Survol de la Sécurité sociale, puis des hôpitaux publics, puis des salaires : leurs flux s’allument et leurs montants s’affichent.

> Le diagramme se lit de gauche à droite. À gauche, ceux qui paient : la Sécurité sociale, les complémentaires, les ménages. Au centre, ceux qui soignent. À droite, ce que devient l’argent : salaires, revenus, achats, cotisations. L’épaisseur de chaque flux correspond à son montant.

## Plan 3 : La fiche d’un bloc (fichier `plan-3`)

- Durée visée : 13 s ; 30 mots.
- À l’écran : Clic sur « Médecins libéraux » : la fiche s’ouvre sur « Essentiel », puis passe par « Évolution », « Détail » et « Sources ».

> Un clic sur un bloc ouvre sa fiche. Vous y trouverez la description du bloc, son évolution dans le temps, le détail de ce qu’il contient, et les sources utilisées.

## Plan 4 : Zoomer (fichier `plan-4`)

- Durée visée : 20 s ; 46 mots.
- À l’écran : Second clic sur les médecins libéraux (zoom : généralistes et spécialistes), clic sur les généralistes, puis sur l’en-tête « Rémunération » : la colonne des modes de rémunération apparaît.

> Un second clic sur le même bloc permet de zoomer et de le décomposer. Les médecins libéraux se décomposent en généralistes et en spécialistes. Quand la vue s’y prête, une nouvelle colonne peut apparaître : ici, le mode de rémunération des généralistes, entre actes et forfaits.

## Plan 5 : Années et inflation (fichier `plan-5`)

- Durée visée : 19 s ; 42 mots.
- À l’écran : Choix de l’année 2023, puis « Comparer à » 2021 : flux colorés selon leur croissance comparée à l’inflation ; le curseur montre la bascule « l’inflation | la vue », puis les pharmacies.

> Vous pouvez sélectionner l’année souhaitée, mais aussi comparer deux années entre elles. La couleur des flux montre ce qui augmente plus vite que les prix, ou moins vite. Les montants restent en euros courants : l’inflation sert de repère, pas de correction.

## Plan 6 : Statuts (fichier `plan-6`)

- Durée visée : 17 s ; 39 mots.
- À l’écran : Ouverture du panneau « Légende » (Officiel, Calculé, Estimé, Non contrôlé ; hachures) ; survol d’un bloc estimé, hachuré.

> Chaque chiffre est qualifié par un statut : officiel quand une source le publie explicitement, calculé quand il découle du croisement de plusieurs sources, estimé quand il repose sur une ou plusieurs hypothèses, et le bloc est alors hachuré.

## Plan 7 : Sources et écarts (fichier `plan-7`)

- Durée visée : 17 s ; 39 mots.
- À l’écran : Onglet « Sources » de la fiche des médecins libéraux, puis le panneau « Sources » (organismes, note de méthode), puis la page « Écarts et incohérences ».

> Les sources restent toujours à portée de main, via les fiches, le bouton dédié, ou la note de méthode pour plus de détails. Les écarts ou incohérences, entre plusieurs sources notamment, sont listés et explicités dans une page dédiée.

## Plan 8 : Pour commencer (fichier `plan-8`)

- Durée visée : 18 s ; 38 mots.
- À l’écran : La Démo (première étape), puis « Explorer » (recherche « kiné »), puis « Thématiques » (la liste des parcours).

> Pour une première visite, la Démo enchaîne quelques vues commentées. Le bouton Explorer permet de rechercher directement un sujet pour s’y plonger d’emblée. Enfin le bouton Thématiques permet d’explorer un sujet particulier via une succession de vues pré-établies.

## Plan 9 : Fin (fichier `plan-9`)

- Durée visée : 9 s ; 22 mots.
- À l’écran : Carton de fin sobre sur la vue d’ensemble estompée : le titre court, l’adresse du site, la signature « Raphaël Veil ».

> Les flux financiers du système de santé : un nouvel outil de data-visualisation, pour en voir plus et y voir plus clair.

Total : 340 mots, environ 151 s (deux minutes et demie).

## Consignes d’enregistrement

- **Un fichier par plan**, nommé `plan-1` à `plan-9`, au format WAV, FLAC, M4A, MP3 ou OGG (par exemple `plan-1.m4a`, celui du dictaphone d’un téléphone). Les déposer ensemble dans un dossier.
- **Texte** : lire le texte du plan tel qu’il est écrit, mot pour mot : il sert aussi de sous-titres. Une reprise vaut mieux qu’un mot changé ; recommencer le plan entier en cas d’erreur.
- **Durée** : viser la durée indiquée, à quelques secondes près, sans se presser ; la vidéo s’allonge d’elle-même si un plan est plus long. Pas de silence long au début ni à la fin du fichier.
- **Matériel** : un téléphone suffit. Le tenir à une vingtaine de centimètres de la bouche, un peu de côté, sans le toucher pendant la prise ; mode avion pour éviter les notifications.
- **Pièce** : calme et meublée (rideaux, livres, canapé), fenêtres fermées, sans ventilateur ni réfrigérateur proche ; éviter les pièces vides et carrelées, qui résonnent.
- **Ton** : posé et naturel, comme une explication à un collègue ; marquer une courte pause aux points.
- **Les enregistrements ne sont pas versionnés** : ils restent dans un dossier hors du dépôt.

## Assembler la vidéo finale

À partir d’un dossier `<voix>` qui contient `plan-1` à `plan-9` (un fichier par plan, extension WAV, FLAC, M4A, MP3, OGG ou OPUS), depuis la racine du dépôt :

```bash
node outils/enregistrer-video.mjs /tmp/video-travail <voix>
node outils/assembler-video.mjs /tmp/video-travail <voix> --essai --incruster   # contrôle : /tmp/video-travail/maquette.mp4
node outils/assembler-video.mjs /tmp/video-travail <voix>                       # publication : assets/video/
```

La première commande enregistre les images, chaque plan durant la durée de sa voix plus une marge ; la deuxième produit une maquette sonore à regarder avant de publier ; la troisième écrit dans `assets/video/` `presentation.webm`, `presentation.mp4`, `presentation.fr.vtt` et `presentation.jpg`, avec les sous-titres incrustés par défaut (petits, en bas, fond semi-transparent, calés sur la durée réelle de chaque fichier de voix ; `--sans-incrustation` les laisse au seul fichier WebVTT), puis affiche la déclaration à recopier dans `src/video.js` (avec `incrustes: true`), qui fait apparaître le bouton « Vidéo ». Nécessite Playwright et Chromium, `ffmpeg` (avec libass, libvpx-vp9, libopus, libx264) et `ffprobe`. Procédure complète : `docs/mise-a-jour.md`, « Vidéo de présentation ».
