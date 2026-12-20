// Fenêtre « Aide » : gestes et raccourcis du diagramme. Source unique
// (data/textes.json, aide.gestes) pour trois usages : cette fenêtre (la liste
// entière), le mode d'emploi de la colonne réservée (les gestes « essentiel »)
// et la description du diagramme aux lecteurs d'écran (aria-describedby).
import { html } from './html.js';
import { Fenetre } from './fenetre.js';

// gestes de l'aide, tous ou les seuls essentiels
export const gestesAide = (textes, essentiels = false) =>
  ((textes.aide && textes.aide.gestes) || []).filter(g => !essentiels || g.essentiel);

// texte continu, hors écran, qui décrit le diagramme aux lecteurs d'écran
export const texteAide = textes => gestesAide(textes).map(g => `${g.geste}\u00a0: ${g.effet}`).join(' · ');

// liste « geste : effet », commune à la fenêtre et à la colonne
export function ListeGestes({ gestes, classe }) {
  return html`<ul class=${classe}>
    ${gestes.map(g => html`<li data-a-valider=${g.a_valider ? '' : null}><strong>${g.geste}</strong>\u00a0: ${g.effet}</li>`)}
  </ul>
  ${gestes.some(g => g.a_valider) ? html`<p class="a-valider">Texte provisoire, en attente de validation.</p>` : null}`;
}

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
        <${ListeGestes} gestes=${gestesAide(textes)} classe="limites" />
        <p class="texte">Pour comprendre ce que montre le diagramme : <a href="lisez-moi.html">Lisez-moi</a> ; pour chaque fonctionnalité : <a href="guide.html">Guide d’utilisation</a>.</p>
      </div>
  <//>`;
}
