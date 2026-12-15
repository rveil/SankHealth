// Barre d'outils au-dessus du diagramme : barre des filtres (version 0.70.0,
// src/interface/filtres-barre.js), « Réinitialiser », couleurs et style
// (src/interface/reglages-dessin.js), tableau des flux, menu
// « Partager », zoom, aide, sortie du mode présentation.

import { html } from './html.js';
import { MenuPartager } from './partager.js';
import { BarreFiltres } from './filtres-barre.js';
import { ReglagesDessin } from './reglages-dessin.js';

// filtres : filtres actifs de la vue (src/vue.js, filtresActifs), ou null.
export function BarreOutils({ app, filtres }) {
  const S = app.state, perim = app.props.modele.PERIMETRES[S.perimetre];
  return html`<div class="hf-outils">
    <span class="hf-titre-presentation">${perim.libelle} ${S.year} · Les flux financiers de la santé en France</span>
    <${BarreFiltres} app=${app} filtres=${filtres} />
    <button type="button" class="hf-reinitialiser" onClick=${app.reinitialiser}>↺ Réinitialiser</button>
    <div class="hf-outils-fin">
      <${ReglagesDessin} app=${app} />
      <button type="button" class="hf-outil" onClick=${() => app.setState({ panneau: 'tableau' })}>Tableau des flux</button>
      <${MenuPartager} app=${app} />
      <div class="hf-outils-groupe hf-zoom" role="group" aria-label="Zoom">
        <button type="button" class="hf-outil" aria-label="Zoom arrière" onClick=${() => app.zoomer(1 / 1.25)}>−</button>
        <button type="button" class="hf-outil" aria-label="Zoom avant" onClick=${() => app.zoomer(1.25)}>+</button>
        <button type="button" class="hf-outil" aria-label="Recentrer le diagramme" onClick=${app.recentrer}>⟲</button>
      </div>
      <button type="button" class="hf-outil hf-aide-bouton" aria-label="Aide : gestes et raccourcis" onClick=${() => app.setState({ panneau: 'aide' })}>?</button>
      ${S.presentation ? html`<button type="button" class="hf-outil hf-presentation" aria-pressed="true" onClick=${() => app.basculerPresentation(false)}>Quitter la présentation</button>` : null}
    </div>
  </div>`;
}
