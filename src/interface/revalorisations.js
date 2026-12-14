// Rubrique « Revalorisations » de la fiche d'un offreur (version 0.67.0) :
// liste datée des principales revalorisations tarifaires, avec leur texte
// source ; garde-fous lus dans data/textes.json (« revalorisations »).

import { html } from './html.js';
import { euros, dateCourte } from '../revalorisations.js';

export function Revalorisations({ mesures, textes, sources }) {
  if (!mesures || !mesures.length) return null;
  const T = textes || {};
  const S = (sources && sources.sources) || {};
  return html`<section class="hf-revalorisations" aria-labelledby="hf-revalorisations-titre">
    <div class="rubrique" id="hf-revalorisations-titre">Revalorisations tarifaires</div>
    <ul class="hf-revalorisations-liste">
      ${mesures.map(m => {
        const v = m.tarif.valeurs, src = S[m.tarif.source] || {};
        return html`<li key=${m.id} data-revalorisation-mesure=${m.id}>
          <span class="hf-revalorisation-date">${dateCourte(m.date_effet)}</span>
          <span class="hf-revalorisation-acte"><strong>${m.acte}</strong>${m.profession ? html` <span class="hf-perspective-note">(${m.profession})</span>` : null}</span>
          <span class="hf-num hf-revalorisation-tarif">${euros(v.ancien)} → ${euros(v.nouveau)}</span>
          <span class="hf-perspective-note hf-revalorisation-source">${m.texte}${src.url ? html` · <a href=${src.url} target="_blank" rel="noopener">${src.libelle || 'source'}<span class="hf-invisible"> (nouvel onglet)</span></a>` : ''}${m.drom ? ` · ${m.drom}` : ''}</span>
          ${m.cout ? html`<span class="hf-perspective-note">${T.cout || 'Coût publié'} : ${m.cout.texte}</span>` : null}
        </li>`;
      })}
    </ul>
    <p class="hf-perspective-note">${T.garde_fou || ''}</p>
  </section>`;
}
