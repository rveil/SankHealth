// Fenêtre « Aide » : gestes et raccourcis du diagramme (data/textes.json,
// aide_diagramme). Le même texte, hors écran, décrit le diagramme aux lecteurs
// d'écran (aria-describedby).
import { html } from './html.js';
import { Fenetre } from './fenetre.js';

export function Aide({ textes, fermer }) {
  return html`<${Fenetre} titreId="hf-aide-titre" fermer=${fermer}>
      <div class="tete">
        <div class="tete-ligne">
          <div>
            <div class="nature"><span class="type">Gestes et raccourcis</span></div>
            <h2 id="hf-aide-titre">Aide</h2>
          </div>
          <button type="button" class="hf-fermer" data-focus-initial onClick=${fermer} aria-label="Fermer l’aide">×</button>
        </div>
      </div>
      <div class="corps">
        <ul class="limites">
          ${textes.aide_diagramme.split(' · ').map(g => { const [geste, ...effet] = g.split(' : '); return html`<li><strong>${geste}</strong>${effet.length ? ' : ' + effet.join(' : ') : ''}</li>`; })}
        </ul>
        <p class="texte">Pour comprendre ce que montre le diagramme : <a href="lisez-moi.html">Lisez-moi</a> ; pour chaque fonctionnalité : <a href="guide.html">Guide d’utilisation</a>.</p>
      </div>
  <//>`;
}
