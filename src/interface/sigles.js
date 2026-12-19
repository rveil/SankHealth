// Sigles balisés dans l'interface (version 0.74) : fiches, fenêtres « i »,
// panneaux Légende, Sources et Limites (pas le dessin). Première occurrence
// de chaque sigle par bloc de texte : abbr dans un lien vers le glossaire,
// définition courte en bulle au survol et au focus, reliée par
// aria-describedby. Le texte reste du texte (aucun HTML interprété).
import { html } from './html.js';
import { indexSigles, decouperSigles, lienGlossaire, bulleSigle, suivreBulles } from '../glossaire-sigles.js';

let INDEX = null, n = 0;
export function definirGlossaire(glossaire) {
  INDEX = indexSigles(glossaire);
  if (typeof document !== 'undefined') suivreBulles(document);
}

// Un bloc de texte (chaîne) → chaîne ou tableau de chaînes et d'éléments.
export function avecSigles(texte, vus = new Set()) {
  if (typeof texte !== 'string' || !INDEX) return texte;
  const segs = decouperSigles(texte, INDEX, vus);
  if (segs.length === 1 && !segs[0].entree) return texte;
  return segs.map(s => {
    if (!s.entree) return s.texte;
    const id = 'hf-sigle-' + (++n);
    return html`<span class="sigle"><a class="sigle-lien" href=${lienGlossaire(s.entree)} aria-describedby=${id}><abbr>${s.texte}</abbr></a><span class="sigle-bulle" role="tooltip" id=${id}>${bulleSigle(s.entree)}</span></span>`;
  });
}
