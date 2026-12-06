// Panneau « Limites » : résumé des principales limites connues de la version.
import { html } from './html.js';
import { Fenetre } from './fenetre.js';

export function Limites({ textes, fermer }) {
  const L = textes.limites;
  return html`<${Fenetre} titreId="hf-limites-titre" fermer=${fermer}>
      <div class="tete">
        <div class="tete-ligne">
          <div>
            <div class="nature"><span class="type">Prototype</span></div>
            <h2 id="hf-limites-titre">${L.titre}</h2>
          </div>
          <button type="button" class="hf-fermer" data-focus-initial onClick=${fermer} aria-label="Fermer le panneau">×</button>
        </div>
      </div>
      <div class="corps">
        <p class="texte">${L.introduction}</p>
        <p class="texte">Pour savoir d’où vient chaque chiffre : <a href="sources-et-methodes.html">Sources et méthodes</a> ; pour lire le diagramme : <a href="lisez-moi.html">Lisez-moi</a>.</p>
        <ul class="limites">
          ${L.points.map(p => html`<li><strong>${p.titre}.</strong> ${p.texte}</li>`)}
        </ul>
      </div>
  <//>`;
}
