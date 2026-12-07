// Vidéo de présentation : la démo enregistrée (outils/video-demo.mjs), sans
// voix, sous-titrée. Fichiers servis par le site lui-même (assets/video/) ;
// data/video.json les décrit. Aucune lecture automatique.

import { html } from './html.js';
import { Fenetre } from './fenetre.js';
import { lancerDemo } from './parcours.js';

const TYPES = { webm: 'video/webm', mp4: 'video/mp4' };
const extension = f => f.split('.').pop().toLowerCase();

// La vidéo est proposée si data/video.json la décrit.
export const videoDisponible = donnees => !!(donnees.video && donnees.video.fichier);

function taille(octets) {
  return octets >= 1e6 ? (octets / 1e6).toFixed(1).replace('.', ',') + ' Mo' : Math.round(octets / 1e3) + ' ko';
}
function duree(s) {
  const m = Math.floor(s / 60), r = Math.round(s % 60);
  return `${m} min ${String(r).padStart(2, '0')} s`;
}

export function Video({ app, fermer }) {
  const V = app.props.donnees.video, ext = extension(V.fichier);
  return html`<${Fenetre} titreId="hf-video-titre" classe="large hf-video" fermer=${fermer}>
    <div class="tete">
      <div class="tete-ligne">
        <div>
          <div class="nature"><span class="type">Présentation de l’outil · version ${V.version}</span></div>
          <h2 id="hf-video-titre">Vidéo de présentation</h2>
        </div>
        <button type="button" class="hf-fermer" data-focus-initial onClick=${fermer} aria-label="Fermer la vidéo">×</button>
      </div>
    </div>
    <div class="corps">
      <video controls preload="metadata" playsinline poster=${V.vignette || null} aria-describedby="hf-video-note">
        <source src=${V.fichier} type=${TYPES[ext] || ''} />
        <track kind="captions" srclang="fr" label="Français" src=${V.sous_titres} default />
        <p>Votre navigateur ne lit pas cette vidéo : <a href=${V.fichier} download>la télécharger</a>.</p>
      </video>
      <p class="texte" id="hf-video-note">La démo en images, sans voix : ses étapes défilent avec leurs textes en sous-titres (la lecture se lance à la demande). La démo interactive donne les mêmes textes, et laisse cliquer soi-même. Les montants sont ceux de l’année ${V.annee} dans la version ${V.version} ; l’outil, lui, suit l’année choisie.</p>
      <p class="hf-video-actions">
        <a class="hf-outil" href=${V.fichier} download>Télécharger la vidéo (${ext.toUpperCase()}, ${taille(V.poids_octets)}, ${duree(V.duree_s)})</a>
        <button type="button" class="hf-outil" onClick=${() => { fermer(); lancerDemo(app); }}>Lancer la démo interactive</button>
      </p>
    </div>
  <//>`;
}
