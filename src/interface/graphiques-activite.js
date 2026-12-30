// Graphiques de la rubrique « Activité » de la fenêtre des établissements (version 0.90, demande de
// l'auteur : des tableaux, peu lisibles jusque-là) : qui fait quoi (barres à 100 %, par catégorie), puis
// l'évolution de chaque activité dans les deux secteurs tarifaires. Une unité à la fois. Données :
// src/activite.js ; textes : data/textes.json, « bandeau.tuiles.etablissements.activite ».

import { Component } from 'preact';
import { html } from './html.js';
import { Figure, svgDe } from './graphiques-contexte.js';
import { Puce } from './volets.js';
import { encreSur } from './contraste.js';
import { largeurTexte } from '../contexte.js';
import { volumesHospitaliers, fmtVolume, volumeNomme } from '../activite.js';
import { fmtEntier, pctEcart } from '../format.js';
import { gabarit } from '../donnees.js';
import { col, points as pourcent } from '../export-tableau.js';

const NB = '\u00a0';
const pc = p => `${Math.round(100 * p)}${NB}%`;
const ETROIT = 560;

export class GraphiquesActivite extends Component {
  constructor(p) { super(p); this.state = { unite: null }; }
  render({ donnees, annee, textes }, { unite }) {
    const v = volumesHospitaliers(donnees, annee, unite);
    if (!v) return null;
    return html`<div class="hf-graphiques-activite" data-graphiques-activite=${v.unite.id}>
      <div class="hf-unites-ligne" role="group" aria-labelledby="hf-unites-titre">
        <span class="hf-section-titre" id="hf-unites-titre">${textes.compter}</span>
        <div class="hf-puces hf-unites">${v.unites.map(u => html`<${Puce} key=${u.id} label=${u.libelle} actif=${u.id === v.unite.id} onClick=${() => this.setState({ unite: u.id })} />`)}</div>
      </div>
      <${Parts} v=${v} textes=${textes} />
      <${Evolutions} v=${v} textes=${textes} />
    </div>`;
  }
}

// ruptures de la source : signalées sous les deux graphiques, sans taux d'évolution
const ruptures = v => v.activites.filter(a => a.rupture).map(a => ' ' + a.rupture.texte).join('');
const legende = v => html`<ul class="hf-graphique-legende" aria-hidden="true">${v.categories.map(c => html`<li key=${c.id}><span class="pastille" style=${{ background: c.couleur }}></span>${c.libelle}</li>`)}</ul>`;

// Qui fait quoi : une barre à 100 % par activité, les catégories dans l'ordre des secteurs (ex-DG à gauche, ex-OQN à droite).
function Parts({ v, textes }) {
  const id = 'hf-g-activite-parts', u = v.unite;
  const dessin = L => {
    const large = L >= ETROIT, G = large ? 198 : 0, R = large ? 74 : 0, W = L - G - R, h = 26, pas = large ? 40 : 52;
    const contenu = v.activites.map((a, i) => {
      const y = i * pas + (large ? 4 : 20);
      let x = G;
      const segs = a.parts.map(p => {
        const c = v.categories.find(k => k.id === p.id), w = p.part * W, x0 = x, t = pc(p.part);
        x += w;
        return p.valeur ? html`<g key=${p.id} data-segment=${a.id + '.' + p.id}>
          <rect x=${x0.toFixed(1)} y=${y} width=${Math.max(w - 2, 0.6).toFixed(1)} height=${h} rx="2" style=${{ fill: c.couleur }}><title>${`${a.libelle}, ${c.libelle}${NB}: ${volumeNomme(p.valeur, u.nom)} (${t})`}</title></rect>
          ${largeurTexte(t, 11.5, true) + 8 <= w ? html`<text x=${(x0 + (w - 2) / 2).toFixed(1)} y=${y + h / 2 + 4} text-anchor="middle" class="g-etiquette" style=${{ fill: encreSur(c.couleur) }} pointer-events="none">${t}</text>` : null}
        </g>` : null;
      });
      return html`<g key=${a.id} data-activite=${a.id}>
        ${large ? html`<text x=${G - 10} y=${y + h / 2 + 4} text-anchor="end" class="g-libelle g-gras">${a.libelle}</text>
          <text x=${L} y=${y + h / 2 + 4} text-anchor="end" class="g-libelle">${fmtVolume(a.total)}</text>`
        : html`<text x="0" y=${y - 6} class="g-libelle g-gras">${a.libelle}<tspan class="g-normal" font-weight="400">${NB}· ${fmtVolume(a.total)}</tspan></text>`}
        ${segs}
      </g>`;
    });
    return svgDe(id, L, v.activites.length * pas + (large ? 0 : 8), textes.lecture, contenu);
  };
  const message = { annee: v.annee, activite: v.max.libelle, part: pc(v.max.partOqn), activite_min: v.min.libelle, part_min: pc(v.min.partOqn), unite: u.nom };
  const absentes = v.absentes.length ? ' ' + gabarit(textes.absentes, { activites: v.absentes.map(a => a.libelle).join(', '), annee: v.annee }) : '';
  return html`<${Figure} id=${id} classe="hf-g-activite" titre=${gabarit(textes.titre, message)} statut=${v.statut} lecture=${gabarit(textes.lecture, message)}
    avant=${legende(v)} dessin=${dessin} note=${`${u.titre}. ${u.description}${absentes}${ruptures(v)}`}
    tableau=${{ entetes: [u.libelle, ...v.categories.map(c => c.libelle), 'Total'], lignes: v.activites.map(a => [a.libelle, ...a.parts.map(p => `${fmtEntier(p.valeur)} (${pc(p.part)})`), fmtEntier(a.total)]) }}
    donnees=${{ sources: [v.source], colonnes: [col('annee', 'Année'), col('activite', 'Activité'), col('categorie', 'Catégorie'), col('volume', u.libelle), col('part', 'Part de l’activité', '%')], lignes: v.activites.flatMap(a => [...a.parts.map(p => [v.annee, a.libelle, v.categories.find(c => c.id === p.id).libelle, p.valeur, pourcent(p.part)]), [v.annee, a.libelle, 'Total', a.total, 100]]) }} />`;
}

// Évolution : un petit graphique par activité, axe depuis zéro propre à chacun, une ligne par secteur tarifaire,
// étiquetée à ses deux bouts.
function Evolutions({ v, textes }) {
  const id = 'hf-g-activite-evolution', u = v.unite;
  const dessin = L => {
    const n = v.activites.length, cols = L >= 900 ? Math.min(4, n) : L >= ETROIT ? 2 : 1, ECART = 28, w = (L - ECART * (cols - 1)) / cols, H = 150, haut = 40, lig = Math.ceil(n / cols);
    const panneaux = v.activites.map((a, i) => {
      const X = (i % cols) * (w + ECART), Y = Math.floor(i / cols) * (H + 18);
      const max = Math.max(...a.series.flatMap(s => s.points.map(p => p.valeur))) * 1.08, g = 4, d = 4, B = H - 18;
      const x = an => X + g + (w - g - d) * (an - v.annees[0]) / (v.annees[v.annees.length - 1] - v.annees[0]);
      const y = val => Y + haut + (B - haut) * (1 - val / max);
      const hauts = a.series.map(s => s.points[s.points.length - 1]).map(p => (p ? y(p.valeur) : 0));
      return html`<g key=${a.id} data-panneau=${a.id}>
        <text x=${X} y=${Y + 13} class="g-libelle g-gras">${a.libelle}</text>
        <line x1=${X} x2=${X + w} y1=${Y + B} y2=${Y + B} class="g-axe" />
        ${a.rupture && +a.rupture.debut >= v.annees[0] && +a.rupture.fin <= v.annees[v.annees.length - 1] ? html`<g data-rupture-serie=${`${a.rupture.debut}-${a.rupture.fin}`}>
          <rect x=${x(+a.rupture.debut).toFixed(1)} y=${Y + 22} width=${(x(+a.rupture.fin) - x(+a.rupture.debut)).toFixed(1)} height=${B - 22} fill="var(--muted)" opacity=".13"><title>${a.rupture.texte}</title></rect>
          <text x=${((x(+a.rupture.debut) + x(+a.rupture.fin)) / 2).toFixed(1)} y=${Y + B - 6} text-anchor="middle" class="g-petit">rupture de déclaration</text>
        </g>` : null}
        ${a.series.map((s, k) => {
          const P = s.points, t = v.tarifs.find(q => q.id === s.id), d0 = P[0], f = P[P.length - 1];
          if (!P.length) return null;
          // l'étiquette passe sous la ligne quand l'autre secteur est juste au-dessus
          const dessous = hauts[k] > hauts[1 - k] && hauts[k] - hauts[1 - k] < 30, dy = dessous ? 18 : -8;
          return html`<g key=${s.id}>
            <path d=${P.map((p, j) => `${j ? 'L' : 'M'}${x(p.annee).toFixed(1)},${y(p.valeur).toFixed(1)}`).join('')} fill="none" stroke=${t.couleur} stroke-width="2" stroke-linejoin="round" />
            ${P.map(p => html`<circle key=${p.annee} cx=${x(p.annee).toFixed(1)} cy=${y(p.valeur).toFixed(1)} r=${p === d0 || p === f ? 4 : 3} fill=${t.couleur} stroke="var(--panel)" stroke-width="1.5"><title>${`${a.libelle}, ${t.libelle}, ${p.annee}${NB}: ${volumeNomme(p.valeur, u.nom)}`}</title></circle>`)}
            <text x=${x(d0.annee).toFixed(1)} y=${(y(d0.valeur) + dy).toFixed(1)} class="g-petit g-halo">${fmtVolume(d0.valeur)}</text>
            ${P.length > 1 ? html`<text x=${x(f.annee).toFixed(1)} y=${(y(f.valeur) + dy).toFixed(1)} text-anchor="end" class="g-petit g-halo g-gras">${fmtVolume(f.valeur)}${a.rupture && a.rupture.tarif === s.id ? '' : ` (${pctEcart(f.valeur / d0.valeur - 1)})`}</text>` : null}
          </g>`;
        })}
        ${[v.annees[0], v.annees[v.annees.length - 1]].map((an, k) => html`<text key=${an} x=${x(an).toFixed(1)} y=${Y + H - 4} text-anchor=${k ? 'end' : 'start'} class="g-petit">${an}</text>`)}
      </g>`;
    });
    return svgDe(id, L, lig * (H + 18), textes.evolution_lecture, panneaux);
  };
  const lignes = v.activites.flatMap(a => a.series.map(s => [`${a.libelle}, ${v.tarifs.find(t => t.id === s.id).libelle}`, ...v.annees.map(an => { const p = s.points.find(q => q.annee === an); return p ? fmtEntier(p.valeur) : '—'; })]));
  return html`<${Figure} id=${id} classe="hf-g-activite hf-g-courbes" titre=${gabarit(textes.evolution_titre, { debut: v.annees[0], fin: v.annees[v.annees.length - 1] })} statut=${v.statut} lecture=${textes.evolution_lecture}
    avant=${html`<ul class="hf-graphique-legende" aria-hidden="true">${v.tarifs.map(t => html`<li key=${t.id}><span class="pastille" style=${{ background: t.couleur }}></span>${t.libelle}</li>`)}</ul>`}
    dessin=${dessin} note=${ruptures(v).trim() || null} tableau=${{ entetes: [u.libelle, ...v.annees.map(String)], lignes }}
    donnees=${{ sources: [v.source], colonnes: [col('annee', 'Année'), col('activite', 'Activité'), col('secteur', 'Secteur tarifaire'), col('volume', u.libelle)], lignes: v.activites.flatMap(a => a.series.flatMap(s => s.points.map(p => [p.annee, a.libelle, v.tarifs.find(t => t.id === s.id).libelle, p.valeur]))) }} />`;
}
