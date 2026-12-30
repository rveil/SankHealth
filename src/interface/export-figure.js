// Image (SVG, PNG) d'un graphique, d'une courbe ou d'une carte du site (version 0.98). L'élément est recopié hors de
// l'écran sans ses commandes, puis redessiné en SVG autonome tel que le navigateur le met en page : textes, fonds,
// filets, dessins SVG aux styles résolus. Un pied donne les sources, l'adresse et la signature, comme sur les images
// du diagramme (src/interface/export-image.js).

import { decouper } from '../cadrage-image.js';

const NS = 'http://www.w3.org/2000/svg', MARGE = 24, LARGEUR = { min: 340, max: 1100 };
const HORS_IMAGE = '.hf-export, [data-hors-image], details, select, input, output, .hf-invisible, .hf-carte-reglages, .hf-carte-niveaux, .hf-carte-territoire button, .hf-carte-territoire .hf-graphique-note, .hf-carte-survol, .hf-pyramide-temps, .hf-unites-ligne, .hf-statuts-definition, .hf-picto, [hidden]';
const PROPS = ['fill', 'fill-opacity', 'stroke', 'stroke-width', 'stroke-opacity', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'font-family', 'font-size', 'font-weight', 'font-style', 'letter-spacing', 'text-anchor', 'paint-order', 'visibility'];

let toile = null;
const contexte = () => { if (!toile) { toile = document.createElement('canvas'); toile.width = toile.height = 1; toile = toile.getContext('2d', { willReadFrequently: true }); } return toile; };
// Couleur calculée → rgb() ou rgba() : color-mix() et oklab() ne sont pas compris partout hors du navigateur.
const couleurs = new Map();
export function couleurSimple(c) {
  if (!c || /^(none|url\(|context-)/.test(c)) return c;
  if (/^rgba?\(/.test(c)) return c;
  if (couleurs.has(c)) return couleurs.get(c);
  const x = contexte();
  x.clearRect(0, 0, 1, 1); x.fillStyle = c; x.fillRect(0, 0, 1, 1);
  const [r, g, b, a] = x.getImageData(0, 0, 1, 1).data, s = a === 255 ? `rgb(${r},${g},${b})` : `rgba(${r},${g},${b},${(a / 255).toFixed(3)})`;
  couleurs.set(c, s);
  return s;
}
const visible = c => c && c !== 'transparent' && !/^rgba\([^)]*,\s*0\)$/.test(c);
const el = (nom, attrs = {}) => { const e = document.createElementNS(NS, nom); for (const [k, v] of Object.entries(attrs)) if (v != null) e.setAttribute(k, v); return e; };
const n1 = v => Math.round(v * 100) / 100;

// Dessin SVG de la page : recopié, styles calculés écrits sur chaque élément.
function dessinAutonome(svg, x, y, w, h) {
  const copie = svg.cloneNode(true), A = [svg, ...svg.querySelectorAll('*')], B = [copie, ...copie.querySelectorAll('*')];
  A.forEach((a, i) => {
    const b = B[i], cs = getComputedStyle(a);
    if (a !== svg && !a.closest('defs') && cs.display === 'none') { b.setAttribute('display', 'none'); return; }
    if (/^(title|desc|defs|pattern|clipPath|linearGradient|stop)$/.test(a.tagName)) { b.removeAttribute('class'); return; }
    let style = '';
    for (const p of PROPS) { const v = cs.getPropertyValue(p); if (v) style += `${p}:${/^(fill|stroke)$/.test(p) ? couleurSimple(v) : v};`; }
    b.setAttribute('style', style.replace(/"/g, "'"));
    for (const n of ['class', 'tabindex', 'role', 'aria-label', 'aria-labelledby', 'aria-describedby', 'aria-pressed', 'aria-hidden', 'focusable']) b.removeAttribute(n);
  });
  for (const [k, v] of Object.entries({ x: n1(x), y: n1(y), width: n1(w), height: n1(h), overflow: 'visible' })) copie.setAttribute(k, v);
  if (!copie.getAttribute('viewBox')) copie.setAttribute('viewBox', `0 0 ${n1(w)} ${n1(h)}`);
  return copie;
}

// Dégradé CSS : bande continue (légende d'une carte) ou hachures (pastille d'une légende).
function fondDegrade(image, id, r, defs) {
  const teintes = (image.match(/(?:rgba?|oklab|oklch|color|color-mix)\((?:[^()]|\([^()]*\))*\)|#[0-9a-f]{3,8}/gi) || []).map(couleurSimple);
  if (!teintes.length) return null;
  if (/^repeating-linear-gradient/.test(image)) {
    const p = el('pattern', { id, width: 6, height: 6, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' });
    const uniques = teintes.filter(visible);
    p.append(el('rect', { width: 6, height: 6, fill: visible(teintes[teintes.length - 1]) ? teintes[teintes.length - 1] : 'none' }), el('line', { x1: 0, y1: 0, x2: 0, y2: 6, stroke: uniques[0] || '#888', 'stroke-width': 3 }));
    defs.append(p);
  } else {
    const g = el('linearGradient', { id, x1: 0, y1: 0, x2: 1, y2: 0 });
    teintes.forEach((t, i) => g.append(el('stop', { offset: teintes.length > 1 ? i / (teintes.length - 1) : 0, 'stop-color': t })));
    defs.append(g);
  }
  return `url(#${id})`;
}

function dessiner(racine, sortie, defs) {
  const o = racine.getBoundingClientRect(), X = contexte();
  let rang = 0;
  const texte = noeud => {
    const cs = getComputedStyle(noeud.parentElement), brut = noeud.data;
    if (!brut.trim() || cs.visibility === 'hidden') return;
    const police = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    X.font = police;
    const montee = X.measureText('Hg').fontBoundingBoxAscent;
    const portee = document.createRange(), lignes = [];
    for (const m of brut.matchAll(/\S+\s*/g)) {
      portee.setStart(noeud, m.index); portee.setEnd(noeud, m.index + m[0].trimEnd().length);
      for (const r of portee.getClientRects()) {
        const d = lignes[lignes.length - 1];
        if (d && Math.abs(d.y - r.top) < 2) { d.t += ' ' + m[0].trimEnd(); d.fin = r.right; } else lignes.push({ y: r.top, x: r.left, fin: r.right, t: m[0].trimEnd() });
        break;
      }
    }
    for (const l of lignes) {
      const t = el('text', { x: n1(l.x - o.left), y: n1(l.y - o.top + montee), 'font-family': cs.fontFamily.replace(/"/g, "'"), 'font-size': parseFloat(cs.fontSize), 'font-weight': cs.fontWeight === '400' ? null : cs.fontWeight, 'font-style': cs.fontStyle === 'normal' ? null : cs.fontStyle,
        'letter-spacing': cs.letterSpacing === 'normal' ? null : parseFloat(cs.letterSpacing), fill: couleurSimple(cs.color) });
      t.textContent = cs.textTransform === 'uppercase' ? l.t.toUpperCase() : l.t;
      sortie.append(t);
    }
  };
  const boite = e => {
    const cs = getComputedStyle(e), r = e.getBoundingClientRect();
    if (cs.display === 'none') return;
    if (e instanceof SVGSVGElement) { if (r.width && r.height) sortie.append(dessinAutonome(e, r.left - o.left, r.top - o.top, r.width, r.height)); return; }
    if (r.width && r.height && cs.visibility !== 'hidden') {
      const fond = couleurSimple(cs.backgroundColor), rayon = Math.min(parseFloat(cs.borderTopLeftRadius) || 0, r.height / 2);
      const degrade = /gradient/.test(cs.backgroundImage) ? fondDegrade(cs.backgroundImage, `fond-${rang++}`, r, defs) : null;
      const cadre = { x: n1(r.left - o.left), y: n1(r.top - o.top), width: n1(r.width), height: n1(r.height), rx: rayon || null };
      if (visible(fond)) sortie.append(el('rect', { ...cadre, fill: fond }));
      if (degrade) sortie.append(el('rect', { ...cadre, fill: degrade }));
      // contour dessiné par une ombre intérieure (pastille « contour épais » d'une légende)
      const ombre = /^(.*?) 0px 0px 0px (\d+)px inset$/.exec(cs.boxShadow || '');
      if (ombre) sortie.append(el('rect', { x: n1(cadre.x + ombre[2] / 2), y: n1(cadre.y + ombre[2] / 2), width: n1(r.width - ombre[2]), height: n1(r.height - ombre[2]), fill: 'none', stroke: couleurSimple(ombre[1]), 'stroke-width': ombre[2] }));
      const cotes = ['Top', 'Right', 'Bottom', 'Left'].map(c => ({ c, l: parseFloat(cs[`border${c}Width`]) || 0, s: cs[`border${c}Style`], k: couleurSimple(cs[`border${c}Color`]) })).map(b => ({ ...b, ok: b.l > 0 && b.s !== 'none' && visible(b.k) }));
      const tirets = b => (b.s === 'dashed' ? '4 3' : b.s === 'dotted' ? '1.5 2' : null);
      if (cotes.every(b => b.ok)) { const b = cotes[0]; sortie.append(el('rect', { x: n1(cadre.x + b.l / 2), y: n1(cadre.y + b.l / 2), width: n1(Math.max(r.width - b.l, 0)), height: n1(Math.max(r.height - b.l, 0)), rx: rayon || null, fill: 'none', stroke: b.k, 'stroke-width': b.l, 'stroke-dasharray': tirets(b) })); }
      else for (const b of cotes.filter(x => x.ok)) {
        const g = cadre.x, d = cadre.x + cadre.width, h = cadre.y, f = cadre.y + cadre.height;
        const [x1, y1, x2, y2] = { Top: [g, h + b.l / 2, d, h + b.l / 2], Bottom: [g, f - b.l / 2, d, f - b.l / 2], Left: [g + b.l / 2, h, g + b.l / 2, f], Right: [d - b.l / 2, h, d - b.l / 2, f] }[b.c];
        sortie.append(el('line', { x1: n1(x1), y1: n1(y1), x2: n1(x2), y2: n1(y2), stroke: b.k, 'stroke-width': b.l, 'stroke-dasharray': tirets(b) }));
      }
    }
    for (const c of e.childNodes) { if (c.nodeType === 3) texte(c); else if (c.nodeType === 1) boite(c); }
  };
  boite(racine);
}

const polices = new Map();
async function police(fichier) {
  if (!polices.has(fichier)) {
    polices.set(fichier, fetch(new URL('assets/polices/' + fichier, document.baseURI)).then(r => (r.ok ? r.arrayBuffer() : null)).then(b => {
      if (!b) return null;
      const o = new Uint8Array(b); let s = '';
      for (let i = 0; i < o.length; i += 0x8000) s += String.fromCharCode.apply(null, o.subarray(i, i + 0x8000));
      return btoa(s);
    }).catch(() => null));
  }
  return polices.get(fichier);
}

// zone : élément affiché ; surtitre : contexte (bloc, vue) ; pied, signature : dernières lignes.
export async function imageDeZone(zone, { surtitre = '', pied = '', signature = '', police: famille = "'Public Sans',sans-serif" }) {
  const L = Math.round(Math.min(Math.max(zone.getBoundingClientRect().width, LARGEUR.min), LARGEUR.max));
  const copie = zone.cloneNode(true);
  copie.querySelectorAll(HORS_IMAGE).forEach(e => e.remove());
  copie.style.cssText += `;position:absolute;left:-20000px;top:0;width:${L}px;max-width:none;margin:0;box-sizing:border-box;contain:none`;
  zone.parentNode.append(copie);
  const sortie = el('g'), defs = el('defs');
  let H, encre, sourdine, fond;
  try {
    dessiner(copie, sortie, defs);
    H = Math.ceil(copie.getBoundingClientRect().height);
    const racine = getComputedStyle(zone.closest('.hf-root') || document.body);
    const variable = (nom, repli) => { const s = document.createElement('span'); s.style.color = `var(${nom}, ${repli})`; zone.parentNode.append(s); const c = couleurSimple(getComputedStyle(s).color); s.remove(); return c; };
    encre = variable('--ink', racine.color); sourdine = variable('--muted', racine.color); fond = variable('--panel', '#ffffff');
  } finally { copie.remove(); }
  const X = contexte(), mesure = (t, p) => { X.font = `${p} ${t}px ${famille}`; const f = X.font; return s => { X.font = f; return X.measureText(s).width; }; };
  const lignes = (t, taille) => (t ? decouper(t, L, mesure(taille, 400)) : []);
  const haut = lignes(surtitre, 12), bas = lignes(pied, 10.5), sign = lignes(signature, 10.8), hh = haut.length ? haut.length * 16 + 8 : 0;
  const W = L + 2 * MARGE, HT = MARGE + hh + H + 14 + bas.length * 14 + (sign.length ? 4 + sign.length * 14 : 0) + MARGE - 6;
  const svg = el('svg', { xmlns: NS, width: W, height: HT, viewBox: `0 0 ${W} ${HT}` });
  const ligne = (t, y, taille, poids, couleur) => { const x = el('text', { x: MARGE, y, 'font-family': famille, 'font-size': taille, 'font-weight': poids, fill: couleur }); x.textContent = t; return x; };
  sortie.setAttribute('transform', `translate(${MARGE},${MARGE + hh})`);
  svg.append(defs, el('rect', { width: W, height: HT, fill: fond }), ...haut.map((t, i) => ligne(t, MARGE + 11 + i * 16, 12, 600, sourdine)), sortie);
  let y = MARGE + hh + H + 14;
  for (const t of bas) { y += 14; svg.append(ligne(t, y - 3, 10.5, 400, sourdine)); }
  sign.forEach((t, i) => svg.append(ligne(t, y + 14 + i * 14, 10.5, 600, encre)));
  const texte0 = new XMLSerializer().serializeToString(svg);
  const besoins = [["Public Sans", '100 900', 'public-sans-latin.woff2', /Public Sans/], ['Spectral', '700', 'spectral-700-latin.woff2', /Spectral/], ['Spectral', '600', 'spectral-600-latin.woff2', /Spectral[^>]*font-weight="600"/]].filter(b => b[3].test(texte0));
  const faces = (await Promise.all(besoins.map(async ([f, poids, fichier]) => { const b = await police(fichier); return b ? `@font-face{font-family:'${f}';font-weight:${poids};src:url(data:font/woff2;base64,${b}) format('woff2');}` : ''; }))).join('');
  if (faces) { const s = el('style'); s.textContent = faces; svg.insertBefore(s, svg.firstChild); }
  return { texte: '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(svg), largeur: W, hauteur: HT };
}
