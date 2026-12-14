// Vidéo de présentation (version 0.69.0) : fichiers servis par le site, dans
// assets/video/ (aucun service externe). Tant que VIDEO vaut null, le bouton
// « Vidéo » de l'en-tête n'est pas affiché et « panneau=video » est ignoré ;
// quand la vidéo est produite (outils/assembler-video.mjs, docs/mise-a-jour.md),
// renseigner ici les chemins, relatifs à la racine du site :
//   { webm: 'assets/video/presentation.webm', mp4: 'assets/video/presentation.mp4',
//     soustitres: 'assets/video/presentation.fr.vtt', affiche: 'assets/video/presentation.jpg', duree: 'environ 2 minutes' }
// Un test vérifie que chaque fichier déclaré existe.
//
// Module sans dépendance au navigateur.

export const VIDEO = null;

export const videoDisponible = () => !!(VIDEO && (VIDEO.webm || VIDEO.mp4));
