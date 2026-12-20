// Encart « Champ différent du bloc » (version 0.78.0) : une phrase par écart de
// champ entre la source affichée et le bloc cliqué, en tête d'un onglet de la
// fiche. Les textes viennent des données (src/encarts.js) ; le composant sert à
// tout onglet qui en reçoit.

import { html } from './html.js';
import { LIBELLE_ENCART } from '../encarts.js';

export function EncartChamp({ encarts }) {
  if (!encarts || !encarts.length) return null;
  return html`<div class="hf-encart-champ" role="note" aria-label=${LIBELLE_ENCART}>
    ${encarts.map((t, i) => html`<p key=${i}><strong>${LIBELLE_ENCART} :</strong> ${t}</p>`)}
  </div>`;
}
