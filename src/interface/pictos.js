// Pictogrammes de contenu (version 0.86, demande de l'auteur) : ce qu'un onglet montre, avant de l'ouvrir —
// carte, courbe, graphique, schéma, tableau. Toujours dans cet ordre. Le dessin est décoratif ; son nom est dit
// aux lecteurs d'écran après le nom de l'onglet, et au survol. Un tableau replié sous « Données du graphique »
// n'est pas signalé : il accompagne tous les graphiques.
import { Component } from 'preact';
import { html } from './html.js';

const T = {
  // silhouette pleine de la France (choix de l'auteur) : la seule pleine, elle se distingue des autres
  carte: ['carte', html`<path fill="currentColor" stroke="none" d="M8.0 0.7 9.8 2.3 11.6 3.0 14.0 3.8 13.4 5.9 11.9 7.8 12.8 8.5 12.6 9.9 13.3 11.7 12.0 12.8 10.3 12.3 8.7 12.6 8.8 13.7 6.2 13.3 3.6 12.3 4.3 8.9 3.1 6.5 0.6 5.4 0.6 4.4 2.4 4.0 3.9 4.3 3.5 2.7 4.3 2.8 4.4 3.3 5.6 3.1 7.1 2.1 7.2 1.0zM15.3 12.9 15.4 14.2 15.1 15.3 14.5 14.1z"/>`],
  courbe: ['courbe', html`<path d="M1.5 1.5v13h13"/><path d="M4 11l3-4 3 2 4-6"/>`],
  graphique: ['graphique', html`<path d="M1.5 14.5h13"/><path d="M4 12V8M8 12V3M12 12V6" stroke-width="2.6"/>`],
  schema: ['schéma', html`<rect x="5" y="1.5" width="6" height="4" rx="1"/><rect x="1" y="10.5" width="6" height="4" rx="1"/><rect x="9" y="10.5" width="6" height="4" rx="1"/><path d="M8 5.5V8M4 10.5V8h8v2.5"/>`],
  tableau: ['tableau', html`<rect x="1.5" y="2.5" width="13" height="11" rx="1"/><path d="M1.5 6.2h13M1.5 9.8h13M6 2.5v11"/>`],
};
export const VISUELS = Object.keys(T);
export const nomVisuel = v => T[v][0];
const phrase = l => { const n = l.map(nomVisuel); return n.length > 1 ? n.slice(0, -1).join(', ') + ' et ' + n.at(-1) : n[0]; };

export const Picto = ({ v }) => html`<svg class="hf-picto" data-picto=${v} aria-hidden="true" focusable="false" width=${v === 'carte' ? 17 : 14} height=${v === 'carte' ? 17 : 14} viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">${T[v][1]}</svg>`;

// Pictogrammes d'un onglet ; rien s'il n'a que du texte
export function Pictos({ visuels }) {
  const l = VISUELS.filter(v => (visuels || []).includes(v));
  if (!l.length) return null;
  return html`<span class="hf-pictos" title=${phrase(l).charAt(0).toUpperCase() + phrase(l).slice(1)}>${l.map(v => html`<${Picto} key=${v} v=${v} />`)}<span class="hf-invisible"> (${phrase(l)})</span></span>`;
}

// Contenus présents dans un onglet dessiné : règle commune à la fiche, dont les onglets dépendent du bloc, et au
// test qui vérifie la déclaration des fenêtres « i » (src/rubriques-info.js, « visuels »)
const REGLES = {
  carte: '.hf-carte-dessin',
  courbe: 'svg.hf-courbe, .hf-carte-courbe svg, .hf-g-courbes svg',
  graphique: 'svg.hf-svg:not([data-schema] svg), .hf-barres-professions, .hf-parts-barre, .hf-fiabilite-barre',
  schema: '[data-schema] svg, [data-schema-statuts]',
  tableau: 'table:not(details:not([open]) table):not(.hf-impression-seulement):not(.hf-invisible)',
};
export const visuelsPresents = zone => VISUELS.filter(v => zone.querySelector(REGLES[v]));

// Pictogrammes d'un onglet de la fiche, lus dans son panneau (« cible » : son identifiant) après chaque dessin
export class PictosDuPanneau extends Component {
  constructor(props) { super(props); this.state = { v: '' }; }
  lire = () => { const z = document.getElementById(this.props.cible), v = z ? visuelsPresents(z).join() : ''; if (v !== this.state.v) this.setState({ v }); };
  componentDidMount() { this.lire(); }
  componentDidUpdate() { this.lire(); }
  render() { return html`<${Pictos} visuels=${this.state.v.split(',')} />`; }
}
