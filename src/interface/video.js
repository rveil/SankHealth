// Fenêtre « Vidéo » (version 0.69.0) : lecteur natif, sans lecture
// automatique, sous-titres en français (WebVTT) affichés par défaut ; depuis la
// version 0.71.1, incrustés dans l'image (VIDEO.incrustes) : la piste WebVTT
// n'est alors pas proposée au lecteur (pas de doublon), le texte reste en lien.
// Fichiers : src/video.js.

import { html } from './html.js';
import { Fenetre } from './fenetre.js';
import { VIDEO, videoDisponible } from '../video.js';

export function FenetreVideo({ fermer }) {
  if (!videoDisponible()) return null;
  return html`<${Fenetre} titreId="hf-video-titre" classe="large hf-fenetre-video" fermer=${fermer}>
    <div class="tete">
      <div class="tete-ligne">
        <div>
          <div class="nature"><span class="type">Présentation${VIDEO.duree ? ' · ' + VIDEO.duree : ''}</span></div>
          <h2 id="hf-video-titre">Vidéo de présentation</h2>
        </div>
        <button type="button" class="hf-fermer" data-focus-initial onClick=${fermer} aria-label="Fermer la vidéo">×</button>
      </div>
    </div>
    <div class="corps">
      <video class="hf-video" controls preload="metadata" playsinline poster=${VIDEO.affiche || undefined}>
        ${VIDEO.webm ? html`<source src=${VIDEO.webm} type="video/webm" />` : null}
        ${VIDEO.mp4 ? html`<source src=${VIDEO.mp4} type="video/mp4" />` : null}
        ${VIDEO.soustitres && !VIDEO.incrustes ? html`<track kind="captions" srclang="fr" label="Français" src=${VIDEO.soustitres} default />` : null}
        <p>Votre navigateur ne lit pas cette vidéo : ${VIDEO.mp4 ? html`<a href=${VIDEO.mp4}>télécharger le fichier MP4</a>` : 'format non pris en charge'}.</p>
      </video>
      ${VIDEO.soustitres ? html`<p class="hf-perspective-note">Sous-titres en français${VIDEO.incrustes ? ', dans l’image' : ''}\u00a0; <a href=${VIDEO.soustitres}>texte de la voix off</a>.</p>` : null}
    </div>
  <//>`;
}
