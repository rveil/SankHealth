// Couleurs et style, dans la barre d'outils, à droite, avant « Tableau des
// flux » (version 0.70.0) : couleurs des flux (« Neutre · Amont · Aval », « Grand poste » en vue
// Pathologies) et bascule du style « Éditorial ». Elle remplace les puces
// « Couleurs » et « Style » du volet « Affichage ».

import { html } from './html.js';
import { modesCouleur } from './volets.js';

export function ReglagesDessin({ app }) {
  const S = app.state;
  const modes = modesCouleur(S.perimetre);
  const comparaison = !!app.comparaison;
  return html`<div class="hf-reglages-dessin" data-reglages-dessin="">
    <div class="hf-segments" role="radiogroup" aria-labelledby="hf-couleurs-titre"
      title=${comparaison ? 'Comparaison d’années : la couleur des flux dit le sens de leur écart' : null}>
      <span class="hf-segments-titre" id="hf-couleurs-titre">Couleurs</span>
      ${modes.map((m, i) => html`<button type="button" role="radio" key=${m.id} data-couleur=${m.id} class="hf-segment"
        aria-checked=${S.colorMode === m.id ? 'true' : 'false'} tabindex=${S.colorMode === m.id ? '0' : '-1'} title=${m.desc}
        onClick=${() => app.setState({ colorMode: m.id })}
        onKeyDown=${e => {
          const d = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 0;
          if (!d) return;
          e.preventDefault();
          const suivant = modes[(i + d + modes.length) % modes.length];
          app.setState({ colorMode: suivant.id }, () => { const b = document.querySelector(`.hf-segment[data-couleur="${suivant.id}"]`); if (b) b.focus(); });
        }}>${m.label}</button>`)}
    </div>
    <button type="button" class="hf-segment hf-bascule-style" aria-pressed=${S.theme === 'editorial' ? 'true' : 'false'}
      title="Style éditorial : fond sombre" onClick=${() => app.setState({ theme: S.theme === 'editorial' ? 'sobre' : 'editorial' })}>Éditorial</button>
  </div>`;
}
