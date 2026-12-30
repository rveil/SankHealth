// Petit graphique de la série d'un montant (sparkline), version 0.43.0 : série
// complète, année provisoire distinguée (point creux, dernier segment en
// pointillés, mention sous le point), années aux extrémités et statut dans le
// nom accessible. Utilisé dans les fiches, la lecture par organisme et
// l'infobulle de survol.

import { html } from './html.js';
import { fmt } from '../format.js';
import { LIBELLES_STATUT } from '../statut.js';
import { serieInflation, LIBELLE_REPERE } from '../inflation.js';
import { libelleMesure, dateCourte } from '../revalorisations.js';

// serie : [{ annee, valeur, provisoire }] ; statut : statut de la série
// (affiché dans le nom accessible) ; etiquettes : années sous les extrémités ;
// indices : indices des prix par année (src/inflation.js) : s'ils sont donnés,
// une ligne de repère grise en pointillés, « si la dépense avait suivi
// l'inflation », est tracée sur la même échelle (version 0.64.0), avec sa
// légende courte ; la valeur de chaque point est donnée au survol.
// reperes : revalorisations tarifaires regroupées par année d'effet
// (src/revalorisations.js, version 0.67.0) : une petite marque sous le point
// de l'année, détail au survol, et dans le nom accessible.
// haut : pixels de hauteur en plus (fiche agrandie, version 0.98) ; le montant est alors écrit au-dessus de chaque point.
// ruptures : ruptures de série connues (src/ruptures.js, version 0.91) : trait vertical entre l'année de la
// rupture et la précédente, texte au survol et dans le nom accessible.
export function Courbe({ serie, statut = null, etiquettes = true, large = 168, indices = null, reperes = null, ruptures = null, haut = 0 }) {
  const repere = indices ? serieInflation(serie, indices) : null;
  // bande de 7 px sous le tracé pour les marques des revalorisations
  const mr = (reperes || []).some(g => serie.some(p => +p.annee === +g.annee)) ? 7 : 0;
  const W = large, H = (etiquettes ? 54 : 40) + mr + haut, m = haut ? 18 : 6, bas = (etiquettes ? 14 : 0) + mr;
  const vals = [...serie.map(p => p.valeur), ...(repere ? repere.map(p => p.valeur) : [])];
  const min = Math.min(...vals), max = Math.max(...vals), e = max - min || 1;
  const x = i => m + (W - 2 * m) * (serie.length > 1 ? i / (serie.length - 1) : 0.5);
  const y = v => (H - bas) - m - (H - bas - 2 * m) * (v - min) / e;
  const pt = (p, i) => `${x(i).toFixed(1)},${y(p.valeur).toFixed(1)}`;
  const dernier = serie.length - 1;
  // dernier segment en pointillés quand la dernière année est provisoire
  const provisoireFin = dernier > 0 && serie[dernier].provisoire;
  const pleine = provisoireFin ? serie.slice(0, dernier) : serie;
  const desc = serie.map(p => `${p.annee} : ${fmt(p.valeur)}${p.provisoire ? ' (provisoire)' : ''}`).join(', ');
  const nom = 'Série, euros courants : ' + desc + (statut ? ' ; statut : ' + LIBELLES_STATUT[statut].toLowerCase() : '')
    + (repere ? ` ; repère en pointillés gris, ${LIBELLE_REPERE} (indice des prix à la consommation, Insee) : ${repere.map(p => `${p.annee} : ${fmt(p.valeur)}`).join(', ')}` : '');
  const xr = p => x(serie.findIndex(q => q.annee === p.annee));
  const marques = (reperes || []).filter(g => serie.some(p => +p.annee === +g.annee));
  const texteMarque = g => `${g.annee}, revalorisation${g.mesures.length > 1 ? 's' : ''} : ${g.mesures.map(m => `${libelleMesure(m)} (${dateCourte(m.date_effet)})`).join(' ; ')}`;
  const coupures = (ruptures || []).map(r => ({ ...r, i: serie.findIndex(p => +p.annee === +r.annee) })).filter(r => r.i > 0);
  const nomComplet = nom + (coupures.length ? ' ; ' + coupures.map(r => `rupture de série entre ${serie[r.i - 1].annee} et ${r.annee} : ${r.texte}`).join(' ') : '') + (marques.length ? ' ; ' + marques.map(texteMarque).join(' ; ') : '');
  const svg = html`<svg class="hf-courbe" width=${W} height=${H} viewBox=${`0 0 ${W} ${H}`} role="img" aria-label=${nomComplet}>
    ${coupures.map(r => html`<g class="hf-courbe-rupture" data-rupture-serie=${r.annee}><line x1=${x(r.i - 0.5)} x2=${x(r.i - 0.5)} y1="1" y2=${H - bas} stroke="var(--ink)" stroke-width="1.2" stroke-dasharray="1.5 2.5" />
      <rect x=${x(r.i - 0.5) - 6} y="0" width="12" height=${H - bas} fill="transparent"><title>${r.texte}</title></rect></g>`)}
    ${repere ? html`<g class="hf-courbe-repere" data-repere-inflation="">
      <polyline points=${repere.map(p => `${xr(p).toFixed(1)},${y(p.valeur).toFixed(1)}`).join(' ')} fill="none" stroke="var(--muted)" stroke-width="1.3" stroke-dasharray="2 2.5" />
      ${repere.map(p => html`<circle cx=${xr(p)} cy=${y(p.valeur)} r="3" fill="transparent" stroke="none"><title>${p.annee}, ${LIBELLE_REPERE} : ${fmt(p.valeur)}</title></circle>`)}
    </g>` : null}
    ${pleine.length > 1 ? html`<polyline points=${pleine.map(pt).join(' ')} fill="none" stroke="currentColor" stroke-width="1.6" />` : null}
    ${provisoireFin ? html`<polyline class="hf-courbe-provisoire" points=${[serie[dernier - 1], serie[dernier]].map((p, k) => pt(p, dernier - 1 + k)).join(' ')} fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="3 3" />` : null}
    ${serie.map((p, i) => html`<circle cx=${x(i)} cy=${y(p.valeur)} r="2.6" fill=${p.provisoire ? 'var(--panel)' : 'currentColor'} stroke="currentColor" stroke-width="1.2"><title>${p.annee} : ${fmt(p.valeur)}${p.provisoire ? ' (provisoire)' : ''}</title></circle>`)}
    ${haut ? serie.map((p, i) => html`<text class="hf-courbe-valeur" x=${i === 0 ? x(i) - 4 : i === dernier ? x(i) + 4 : x(i)} y=${y(p.valeur) - 7} text-anchor=${i === 0 ? 'start' : i === dernier ? 'end' : 'middle'} font-size="11" fill="currentColor" stroke="var(--panel)" stroke-width="3" paint-order="stroke">${fmt(p.valeur)}</text>`) : null}
    ${marques.map(g => html`<g class="hf-courbe-revalorisation" data-revalorisation=${g.annee}>
      <path d=${`M ${xr(g).toFixed(1)} ${(H - bas + 1).toFixed(1)} l 3.5 5 h -7 z`} fill="var(--accent)" />
      <rect x=${xr(g) - 6} y=${H - bas} width="12" height=${mr} fill="transparent"><title>${texteMarque(g)}</title></rect>
    </g>`)}
    ${etiquettes ? html`<text class="hf-courbe-annee" x=${x(0)} y=${H - 3} text-anchor="start" font-size="10" fill="currentColor">${serie[0].annee}</text>` : null}
    ${etiquettes && serie.length > 1 ? html`<text class="hf-courbe-annee" x=${x(dernier)} y=${H - 3} text-anchor="end" font-size="10" fill="currentColor">${serie[dernier].annee}${provisoireFin ? ' (prov.)' : ''}</text>` : null}
  </svg>`;
  if (!repere) return svg;
  // légende courte, masquée aux lecteurs d'écran (le nom accessible du graphique la contient)
  return html`<span class="hf-courbe-bloc">${svg}<span class="hf-courbe-legende" aria-hidden="true"><span class="cle"><span class="trait plein"></span>euros courants</span><span class="cle"><span class="trait repere"></span>${LIBELLE_REPERE}</span></span></span>`;
}
