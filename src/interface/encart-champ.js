// Encart « Champ différent du bloc » (version 0.78.0) : une phrase par écart de
// champ entre la source affichée et le bloc cliqué, en tête d'un onglet de la
// fiche. Les textes viennent des données (src/encarts.js) ; le composant sert à
// tout onglet qui en reçoit.

import { html } from './html.js';
import { LIBELLE_ENCART } from '../encarts.js';

// encarts : [{ texte, dimensions }] (dimensions de champ qui diffèrent, src/champs.js),
// ou textes seuls ; chaque phrase porte ses dimensions dans data-ecart-champ.
export function EncartChamp({ encarts }) {
  if (!encarts || !encarts.length) return null;
  const liste = encarts.map(x => (typeof x === 'string' ? { texte: x, dimensions: [] } : x));
  return html`<div class="hf-encart-champ" role="note" aria-label=${LIBELLE_ENCART}>
    ${liste.map((x, i) => html`<p key=${i} data-ecart-champ=${x.dimensions.join(' ')}><strong>${LIBELLE_ENCART} :</strong> ${x.texte}</p>`)}
  </div>`;
}
