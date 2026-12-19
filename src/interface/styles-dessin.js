// Styles de dessin (version 0.72.0) : six styles, choisis dans le menu
// « Style » de la section Apparence (src/interface/reglages-dessin.js) et
// retenus par l'adresse (« style= », src/etat.js). Les couleurs des pages, des
// fiches, des menus et des fenêtres sont des variables CSS propres à chaque
// style (assets/styles.css, attribut data-style de la racine) ; ce module donne
// celles que le diagramme dessine lui-même (SVG) et que les exports en image
// reprennent :
//   - palette : encre, texte secondaire, halo des libellés, fond, accent ;
//   - couleur des nœuds : chaque couleur de base (financeurs, catégories,
//     familles) passe par la transformation du style avant d'être déclinée en
//     dégradé (src/interface/couleurs.js) ;
//   - opacité des flux, contour des nœuds, motifs des statuts.
//
// Sobre et Éditorial sont inchangés. Sombre : fond foncé, couleurs éclaircies.
// Contraste élevé : blanc et noir purs, textes d'au moins 7:1, contours de
// 2 px, flux plus opaques. Noir et blanc : niveaux de gris, statuts et écarts
// par des motifs. Daltonisme : palette d'Okabe et Ito (Color Universal Design,
// 2008), sans opposition rouge-vert.

import { nuancer } from './couleurs.js';

export const LISTE_STYLES = [
  { id: 'sobre', libelle: 'Sobre' },
  { id: 'editorial', libelle: 'Éditorial' },
  { id: 'sombre', libelle: 'Sombre' },
  { id: 'contraste', libelle: 'Contraste élevé' },
  { id: 'nb', libelle: 'Noir et blanc' },
  { id: 'daltonisme', libelle: 'Daltonisme' },
];
export const libelleStyle = id => (LISTE_STYLES.find(s => s.id === id) || LISTE_STYLES[0]).libelle;

// Palette du diagramme : encre, texte secondaire, halo des libellés, fond, accent, texte sur l'accent.
const PALETTES = {
  sobre: { ink: '#1c2530', muted: '#5c6773', halo: '#ffffff', bg: '#f4f2ec', accent: '#2f6f9f', surAccent: '#ffffff' },
  editorial: { ink: '#f3f1ea', muted: '#9aa7b3', halo: '#11161d', bg: '#10151c', accent: '#e0843b', surAccent: '#10151c' },
  sombre: { ink: '#eceff3', muted: '#aeb7c1', halo: '#14171c', bg: '#121418', accent: '#8cc0ea', surAccent: '#121418' },
  contraste: { ink: '#000000', muted: '#1a1a1a', halo: '#ffffff', bg: '#ffffff', accent: '#003f7f', surAccent: '#ffffff' },
  nb: { ink: '#000000', muted: '#3d3d3d', halo: '#ffffff', bg: '#ffffff', accent: '#000000', surAccent: '#ffffff' },
  daltonisme: { ink: '#1c2530', muted: '#4f5862', halo: '#ffffff', bg: '#f7f7f5', accent: '#0072b2', surAccent: '#ffffff' },
};
export const palette = style => PALETTES[style] || PALETTES.sobre;
// Les styles à fond foncé (couleurs d'écart et halos adaptés).
export const estSombre = style => style === 'editorial' || style === 'sombre';

// Okabe et Ito : orange, bleu ciel, vert bleuté, jaune, bleu, vermillon, pourpre, noir.
export const OKABE_ITO = { orange: '#e69f00', ciel: '#56b4e9', vert: '#009e73', jaune: '#f0e442', bleu: '#0072b2', vermillon: '#d55e00', pourpre: '#cc79a7', noir: '#000000' };
const O = OKABE_ITO;
// Correspondance des couleurs de base des données (financeurs, catégories
// d'offreurs, familles de destinations) : chaque teinte d'origine reçoit une
// couleur d'Okabe et Ito. Financeurs : bleu (Sécurité sociale), pourpre (État),
// orange (complémentaires), vermillon (ménages), bleu ciel (entreprises) ; ce
// jeu maximise la plus petite distance entre financeurs dans les trois
// simulations (outils/daltonisme.mjs ; le vert bleuté des ménages se
// confondait avec le bleu en tritanopie).
const DALTONISME = {
  '#235e84': O.bleu, '#5a7d96': O.pourpre, '#d2a24c': O.orange, '#4f9e7a': O.vermillon, '#8c7a5b': O.ciel,
  '#15807c': O.vert, '#2f9d96': O.ciel, '#7d5aa0': O.pourpre, '#5d5aa8': '#a85c8a', '#8763a8': O.pourpre, '#9a78bb': '#dba2c3',
  '#d98a3c': O.orange, '#e0a657': O.jaune, '#e8924a': O.orange, '#c77633': O.vermillon, '#c97a9a': O.pourpre, '#6db3d9': O.ciel,
  '#c0533f': O.vermillon, '#2f8f86': O.vert, '#9aa0a6': '#999999',
  '#2b6e9e': O.bleu, '#3a9b5c': O.vert, '#c44a3f': O.vermillon, '#6b7480': '#7a7a7a', '#b8bdc4': '#bbbbbb', '#8d8f93': '#8d8d8d',
};
// Noir et blanc : financeurs en gris nettement séparés ; ailleurs, la luminance.
const NOIR_ET_BLANC = { '#235e84': '#2b2b2b', '#5a7d96': '#555555', '#d2a24c': '#c4c4c4', '#4f9e7a': '#8a8a8a', '#8c7a5b': '#a6a6a6' };

const rvb = h => { const m = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(m.slice(i, i + 2), 16)); };
const hex = c => '#' + c.map(v => ('0' + Math.round(Math.max(0, Math.min(255, v))).toString(16)).slice(-2)).join('');
function versTsl([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min, s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [h * 60, s, l];
}
function depuisTsl([h, s, l]) {
  const k = n => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, 9 - k(n), 1));
  return [f(0), f(8), f(4)].map(v => v * 255);
}
const luminance = c => { const [r, g, b] = rvb(c).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
// gris de même luminance (perçue), resserré entre 20 et 85 % pour rester visible sur fond blanc
function gris(c) {
  const y = Math.pow(luminance(c), 1 / 2.2);
  const v = 255 * (0.2 + 0.65 * y);
  return hex([v, v, v]);
}
// couleur d'Okabe et Ito de teinte la plus proche, à la luminosité d'origine (nuances d'un dégradé)
function procheOkabeIto(c) {
  const [h, s, l] = versTsl(rvb(c));
  if (s < 0.12) return gris(c);
  const candidats = [O.orange, O.ciel, O.vert, O.bleu, O.vermillon, O.pourpre];
  let meilleur = candidats[0], dmin = Infinity;
  for (const x of candidats) { const [hx] = versTsl(rvb(x)); const d = Math.min(Math.abs(hx - h), 360 - Math.abs(hx - h)); if (d < dmin) { dmin = d; meilleur = x; } }
  const [hm, sm] = versTsl(rvb(meilleur));
  return hex(depuisTsl([hm, sm, Math.max(0.3, Math.min(0.78, l))]));
}

// Couleur d'un nœud (ou d'une couleur de base) dans le style.
export function couleurDuStyle(c, style) {
  if (!c || c[0] !== '#' || c.length !== 7) return c;
  const k = c.toLowerCase();
  switch (style) {
    case 'sombre': return nuancer(k, 0.22);
    case 'nb': return NOIR_ET_BLANC[k] || gris(k);
    case 'daltonisme': return DALTONISME[k] || procheOkabeIto(k);
    default: return c;
  }
}
// Couleur neutre des flux.
export const neutreDuStyle = (neutre, style) => (style === 'sombre' ? '#5e6873' : style === 'contraste' ? '#6e7780' : style === 'nb' ? '#9a9a9a' : neutre);

// Opacité d'un flux : celle du réglage, nettement renforcée en contraste élevé.
export const opaciteDuStyle = (o, style) => (style === 'contraste' ? Math.min(1, o < 0.1 ? o * 2 : 0.35 + 0.65 * o) : o);
// Contour des nœuds : 2 px noirs en contraste élevé, 1 px en noir et blanc.
export function contourNoeud(style, entite, P) {
  if (style === 'contraste') return { stroke: '#000000', width: entite ? 3 : 2 };
  if (style === 'nb') return { stroke: entite ? '#000000' : '#000000', width: entite ? 2.5 : 1 };
  return { stroke: entite ? P.ink : P.halo, width: entite ? 2 : 0.7 };
}
// Motif d'un statut dans le diagramme : hachures (estimé, tous les styles) ;
// en noir et blanc, pointillés pour le calculé (officiel : plein).
export const motifCalcule = style => style === 'nb';
// Trait d'écart (comparaison d'années) : en noir et blanc, « moins vite » en
// tirets, « comme » en pointillés (les gris seuls ne suffisent pas).
export const tiretsEcart = (classe, style) => (style !== 'nb' ? null : classe === 'moins' ? '9 5' : classe === 'comme' ? '2 4' : null);
// Habillage des couleurs d'écart (src/differentiel.js).
export const habillageDuStyle = style => (estSombre(style) ? 'sombre' : style === 'nb' || style === 'daltonisme' ? style : 'clair');
