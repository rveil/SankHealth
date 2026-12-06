// Panneau « Limites » : résumé des principales limites connues de la version.
import { html } from './html.js';

export function Limites({ textes, fermer }) {
  const L = textes.limites;
  return html`<div class="hf-voile" onClick=${fermer}>
    <div class="hf-fenetre" role="dialog" aria-modal="true" aria-labelledby="hf-limites-titre" onClick=${e => e.stopPropagation()}>
      <div class="tete">
        <div class="tete-ligne">
          <div>
            <div class="nature"><span class="type">Prototype</span></div>
            <h2 id="hf-limites-titre">${L.titre}</h2>
          </div>
          <button class="hf-fermer" onClick=${fermer} aria-label="Fermer le panneau">×</button>
        </div>
      </div>
      <div class="corps">
        <p class="texte">${L.introduction}</p>
        <ul class="limites">
          ${L.points.map(p => html`<li><strong>${p.titre}.</strong> ${p.texte}</li>`)}
        </ul>
      </div>
    </div>
  </div>`;
}
