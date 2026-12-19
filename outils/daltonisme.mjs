// Simulation locale du daltonisme (version 0.72.0), sans service externe :
// matrices de Machado, Oliveira et Fernandes (« A Physiologically-based Model
// for Simulation of Color Vision Deficiency », IEEE TVCG, 2009), sévérité
// maximale (dichromatie), appliquées en RVB linéaire ; distance entre deux
// couleurs : ΔE*ab (CIE 1976) dans l'espace L*a*b* (illuminant D65).
//
// Usage : node outils/daltonisme.mjs — affiche, pour chaque style, les plus
// petites distances entre les couleurs à distinguer (financeurs, classes
// d'écart de la comparaison, statuts), en vision normale et dans les trois
// simulations. tests/styles.test.mjs en vérifie les seuils.

import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const MATRICES = {
  protanopie: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]],
  deuteranopie: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
  tritanopie: [[1.255528, -0.076749, -0.178779], [-0.078411, 0.930809, 0.147602], [0.004733, 0.691367, 0.303900]],
};
const versLineaire = v => { v /= 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
const versSrvb = v => { v = Math.max(0, Math.min(1, v)); return 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055); };
const rvb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const hex = c => '#' + c.map(v => ('0' + Math.round(v).toString(16)).slice(-2)).join('');

// Couleur vue par une personne atteinte de la forme donnée (null : vision normale).
export function simuler(couleur, forme) {
  if (!forme) return couleur.toLowerCase();
  const m = MATRICES[forme], l = rvb(couleur).map(versLineaire);
  return hex(m.map(ligne => versSrvb(ligne[0] * l[0] + ligne[1] * l[1] + ligne[2] * l[2])));
}
function lab(couleur) {
  const [r, g, b] = rvb(couleur).map(versLineaire);
  const x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047, y = 0.2126 * r + 0.7152 * g + 0.0722 * b, z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883;
  const f = t => (t > 216 / 24389 ? Math.cbrt(t) : (24389 / 27 * t + 16) / 116);
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))];
}
export function deltaE(a, b) { const p = lab(a), q = lab(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); }

export const FORMES = [null, 'protanopie', 'deuteranopie', 'tritanopie'];
// Plus petite distance entre deux couleurs d'une liste, dans une forme de vision.
export function distanceMinimale(couleurs, forme) {
  let min = Infinity, paire = null;
  const vues = couleurs.map(c => simuler(c, forme));
  for (let i = 0; i < vues.length; i++) for (let j = i + 1; j < vues.length; j++) {
    const d = deltaE(vues[i], vues[j]);
    if (d < min) { min = d; paire = [couleurs[i], couleurs[j]]; }
  }
  return { min, paire };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const { couleurDuStyle } = await import('../src/interface/styles-dessin.js');
  const { COULEURS } = await import('../src/differentiel.js');
  const FIN = ['#235e84', '#d2a24c', '#4f9e7a', '#8c7a5b'];
  const STATUTS = { sobre: ['#2e7a4a', '#2f6f9f', '#9a5a12'], daltonisme: ['#0072b2', '#444444', '#7a4600'] };
  for (const [style, ecarts] of [['sobre', 'clair'], ['daltonisme', 'daltonisme']]) {
    const fin = FIN.map(c => couleurDuStyle(c, style)), e = ['plus', 'moins', 'comme'].map(k => COULEURS[ecarts][k]);
    for (const forme of FORMES) {
      const f = distanceMinimale(fin, forme), c = distanceMinimale(e, forme), s = distanceMinimale(STATUTS[style], forme);
      console.log(style.padEnd(11), (forme || 'normale').padEnd(13), `financeurs ${f.min.toFixed(1)} (${f.paire})`, `· écarts ${c.min.toFixed(1)} (${c.paire})`, `· statuts ${s.min.toFixed(1)}`);
    }
  }
}
