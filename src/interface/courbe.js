// Petit graphique de la série d'un montant (sparkline), version 0.43.0 : série
// complète, année provisoire distinguée (point creux, dernier segment en
// pointillés, mention sous le point), années aux extrémités et statut dans le
// nom accessible. Utilisé dans les fiches, la lecture par organisme et
// l'infobulle de survol.

import { html } from './html.js';
import { fmt } from '../format.js';
import { LIBELLES_STATUT } from '../statut.js';

// serie : [{ annee, valeur, provisoire }] ; statut : statut de la série
// (affiché dans le nom accessible) ; etiquettes : années sous les extrémités.
export function Courbe({ serie, statut = null, etiquettes = true, large = 168 }) {
  const W = large, H = etiquettes ? 54 : 40, m = 6, bas = etiquettes ? 14 : 0;
  const vals = serie.map(p => p.valeur);
  const min = Math.min(...vals), max = Math.max(...vals), e = max - min || 1;
  const x = i => m + (W - 2 * m) * (serie.length > 1 ? i / (serie.length - 1) : 0.5);
  const y = v => (H - bas) - m - (H - bas - 2 * m) * (v - min) / e;
  const pt = (p, i) => `${x(i).toFixed(1)},${y(p.valeur).toFixed(1)}`;
  const dernier = serie.length - 1;
  // dernier segment en pointillés quand la dernière année est provisoire
  const provisoireFin = dernier > 0 && serie[dernier].provisoire;
  const pleine = provisoireFin ? serie.slice(0, dernier) : serie;
  const desc = serie.map(p => `${p.annee} : ${fmt(p.valeur)}${p.provisoire ? ' (provisoire)' : ''}`).join(', ');
  const nom = 'Série, euros courants : ' + desc + (statut ? ' ; statut : ' + LIBELLES_STATUT[statut].toLowerCase() : '');
  return html`<svg class="hf-courbe" width=${W} height=${H} viewBox=${`0 0 ${W} ${H}`} role="img" aria-label=${nom}>
    ${pleine.length > 1 ? html`<polyline points=${pleine.map(pt).join(' ')} fill="none" stroke="currentColor" stroke-width="1.6" />` : null}
    ${provisoireFin ? html`<polyline class="hf-courbe-provisoire" points=${[serie[dernier - 1], serie[dernier]].map((p, k) => pt(p, dernier - 1 + k)).join(' ')} fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 3" />` : null}
    ${serie.map((p, i) => html`<circle cx=${x(i)} cy=${y(p.valeur)} r="2.6" fill=${p.provisoire ? 'var(--panel)' : 'currentColor'} stroke="currentColor" stroke-width="1.2"><title>${p.annee} : ${fmt(p.valeur)}${p.provisoire ? ' (provisoire)' : ''}</title></circle>`)}
    ${etiquettes ? html`<text class="hf-courbe-annee" x=${x(0)} y=${H - 3} text-anchor="start" font-size="10" fill="currentColor">${serie[0].annee}</text>` : null}
    ${etiquettes && serie.length > 1 ? html`<text class="hf-courbe-annee" x=${x(dernier)} y=${H - 3} text-anchor="end" font-size="10" fill="currentColor">${serie[dernier].annee}${provisoireFin ? ' (prov.)' : ''}</text>` : null}
  </svg>`;
}
