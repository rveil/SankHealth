# Vidéo de présentation : script et consignes d’enregistrement

Version 0.71.1. Voix de l’auteur, sous-titres tirés mot pour mot de ce texte (`docs/video/decoupage.json`). Aucun montant ni pourcentage n’est dit : les chiffres se lisent à l’écran. Débit visé : environ 140 mots par minute.

## Plan 1 : Accroche (fichier `plan-1`)

- Durée visée : 13 s ; 27 mots.
- À l’écran : Le site à l’arrivée (vue d’ensemble de la CSBM) ; le curseur passe sur la consigne de lecture, puis au centre du diagramme.

> Qui paie la santé en France, qui soigne, et à quoi sert l’argent ? Ce site le montre sur une seule image, à partir des chiffres publics.

## Plan 2 : Lire le diagramme (fichier `plan-2`)

- Durée visée : 20 s ; 44 mots.
- À l’écran : Survol de la Sécurité sociale, puis des hôpitaux publics, puis des salaires : leurs flux s’allument et leurs montants s’affichent.

> Le diagramme se lit de gauche à droite. À gauche, ceux qui paient : la Sécurité sociale, les complémentaires, les ménages. Au centre, ceux qui soignent. À droite, ce que devient l’argent : salaires, revenus, achats, cotisations. L’épaisseur de chaque flux suit son montant.

## Plan 3 : La fiche d’un bloc (fichier `plan-3`)

- Durée visée : 15 s ; 31 mots.
- À l’écran : Clic sur « Médecins libéraux » : la fiche s’ouvre sur l’onglet « Essentiel » (texte, financement, secteurs) ; puis onglets « Évolution » et « Détail ».

> Un clic sur un bloc ouvre sa fiche. L’essentiel d’abord : ce qu’il représente, sa part et qui le finance. Ses onglets donnent ensuite son évolution, son détail et ses sources.

## Plan 4 : Zoomer sur un offreur (fichier `plan-4`)

- Durée visée : 16 s ; 33 mots.
- À l’écran : Second clic sur les médecins libéraux (zoom : généralistes et spécialistes), clic sur les généralistes, puis sur l’en-tête « Rémunération » : la colonne des modes de rémunération apparaît.

> Un second clic zoome. Les médecins libéraux se décomposent en généralistes et en spécialistes. Quand la vue s’y prête, une colonne apparaît d’elle-même : ici, la rémunération des généralistes, entre actes et forfaits.

## Plan 5 : Évolution et inflation (fichier `plan-5`)

- Durée visée : 19 s ; 40 mots.
- À l’écran : Comparaison 2021 → dernière année : flux colorés selon leur croissance comparée à l’inflation ; le curseur montre « Comparer à », la bascule « l’inflation | la vue », puis les pharmacies.

> Pour voir ce qui change, on compare deux années. La couleur des flux dit ce qui augmente plus vite que les prix, ou moins vite. Les montants restent en euros courants : l’inflation sert de repère, pas de correction.

## Plan 6 : Officiel, calculé, estimé (fichier `plan-6`)

- Durée visée : 16 s ; 34 mots.
- À l’écran : Ouverture du panneau « Légende » (Officiel, Calculé, Estimé, Non contrôlé ; hachures) ; survol d’un bloc estimé.

> Chaque chiffre porte son statut : officiel quand la source le publie, calculé quand il en découle, estimé quand il repose sur une hypothèse, et le bloc est alors hachuré. La légende les rappelle.

## Plan 7 : Sources et écarts (fichier `plan-7`)

- Durée visée : 16 s ; 33 mots.
- À l’écran : Ouverture du panneau « Sources » (organismes, note de méthode), puis la page « Écarts et incohérences ».

> Les sources restent à portée de main : les organismes de chaque vue et la note de méthode. Ce qui ne se raccorde pas est recensé sur une page dédiée, plutôt que caché.

## Plan 8 : Fin (fichier `plan-8`)

- Durée visée : 10 s ; 20 mots.
- À l’écran : Retour à la vue d’ensemble ; le curseur montre le bouton « Démo ».

> Pour une première visite, la Démo enchaîne quelques vues commentées. Les flux financiers de la santé : à explorer librement.

Total : 261 mots, environ 125 s (deux minutes et quelques secondes).

## Consignes d’enregistrement

- **Un fichier par plan**, nommé `plan-1` à `plan-8`, au format WAV, FLAC, M4A, MP3 ou OGG (par exemple `plan-1.m4a`, celui du dictaphone d’un téléphone). Les déposer ensemble dans un dossier.
- **Texte** : lire le texte du plan tel qu’il est écrit, mot pour mot : il sert aussi de sous-titres. Une reprise vaut mieux qu’un mot changé ; recommencer le plan entier en cas d’erreur.
- **Durée** : viser la durée indiquée, à quelques secondes près, sans se presser ; la vidéo s’allonge d’elle-même si un plan est plus long. Pas de silence long au début ni à la fin du fichier.
- **Matériel** : un téléphone suffit. Le tenir à une vingtaine de centimètres de la bouche, un peu de côté, sans le toucher pendant la prise ; mode avion pour éviter les notifications.
- **Pièce** : calme et meublée (rideaux, livres, canapé), fenêtres fermées, sans ventilateur ni réfrigérateur proche ; éviter les pièces vides et carrelées, qui résonnent.
- **Ton** : posé et naturel, comme une explication à un collègue ; marquer une courte pause aux points.
- **Les enregistrements ne sont pas versionnés** : ils restent dans un dossier hors du dépôt.

## Assembler la vidéo finale

À partir d’un dossier `<voix>` qui contient `plan-1` à `plan-8` (un fichier par plan, extension WAV, FLAC, M4A, MP3, OGG ou OPUS), depuis la racine du dépôt :

```bash
node outils/enregistrer-video.mjs /tmp/video-travail <voix>
node outils/assembler-video.mjs /tmp/video-travail <voix> --essai --incruster   # contrôle : /tmp/video-travail/maquette.mp4
node outils/assembler-video.mjs /tmp/video-travail <voix>                       # publication : assets/video/
```

La première commande enregistre les images, chaque plan durant la durée de sa voix plus une marge ; la deuxième produit une maquette sonore à regarder avant de publier ; la troisième écrit dans `assets/video/` `presentation.webm`, `presentation.mp4`, `presentation.fr.vtt` et `presentation.jpg`, avec les sous-titres incrustés par défaut (petits, en bas, fond semi-transparent, calés sur la durée réelle de chaque fichier de voix ; `--sans-incrustation` les laisse au seul fichier WebVTT), puis affiche la déclaration à recopier dans `src/video.js` (avec `incrustes: true`), qui fait apparaître le bouton « Vidéo ». Nécessite Playwright et Chromium, `ffmpeg` (avec libass, libvpx-vp9, libopus, libx264) et `ffprobe`. Procédure complète : `docs/mise-a-jour.md`, « Vidéo de présentation ».
