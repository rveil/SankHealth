// Export de la vue affichée en image (SVG, PNG), dans le navigateur, sans
// bibliothèque : le SVG du diagramme est cloné, recadré sur son emprise (zoom et
// déplacement annulés), complété d'un titre, des sources et de la police embarquée.

import { decouper } from '../cadrage-image.js';

const NS = 'http://www.w3.org/2000/svg';
const POLICE = 'assets/polices/public-sans-latin.woff2';
let policeBase64 = null;

async function lirePolice() {
  if (policeBase64) return policeBase64;
  const reponse = await fetch(new URL(POLICE, document.baseURI));
  if (!reponse.ok) return null;
  const octets = new Uint8Array(await reponse.arrayBuffer());
  let binaire = '';
  for (let i = 0; i < octets.length; i += 0x8000) binaire += String.fromCharCode.apply(null, octets.subarray(i, i + 0x8000));
  policeBase64 = btoa(binaire);
  return policeBase64;
}

// Marge régulière autour du dessin, des titres et du pied (pixels de l'image).
const MARGE = 24;
const LARGEUR_MIN = 560; // sous cette largeur, le titre et le pied se répartissent mal
const POLICE_TEXTE = "'Public Sans',sans-serif";

let toile = null;
function mesurer(taille, poids) {
  if (!toile) toile = document.createElement('canvas').getContext('2d');
  toile.font = `${poids} ${taille}px ${POLICE_TEXTE}`;
  return t => toile.measureText(t).width;
}

// Boîte englobante du dessin (nœuds, flux, libellés, titres de colonnes, accolades)
// dans les unités du dessin, hors zoom et déplacement : le clone est mesuré à
// l'écart, hors de la page visible.
function emprise(clone, w, h) {
  const hote = document.createElement('div');
  hote.setAttribute('aria-hidden', 'true');
  hote.style.cssText = `position:absolute;left:-100000px;top:0;width:${w}px;height:${h}px;visibility:hidden;pointer-events:none`;
  hote.append(clone);
  document.body.append(hote);
  try {
    const vue = clone.querySelector(':scope > g[transform]');
    const b = vue.getBBox();
    return { x: b.x, y: b.y, w: b.width, h: b.height };
  } finally {
    hote.remove();
  }
}

function texteSvg(x, y, taille, poids, fill, contenu) {
  const t = document.createElementNS(NS, 'text');
  t.setAttribute('x', x); t.setAttribute('y', y);
  t.setAttribute('font-family', POLICE_TEXTE);
  t.setAttribute('font-size', taille);
  if (poids !== 400) t.setAttribute('font-weight', poids);
  t.setAttribute('fill', fill);
  t.textContent = contenu;
  return t;
}

// Texte SVG autonome de la vue, recadré sur l'emprise réelle du dessin, avec
// une marge régulière, un titre en haut et, en bas, la ligne de sources et la
// signature, renvoyées à la ligne dans la largeur de l'image.
// svg : élément affiché ; titre, sousTitre : en-tête ; legende : pied ;
// signature : dernière ligne (auteur, version, date), facultative.
export async function svgAutonome(svg, { titre, sousTitre, legende, signature, fond, encre, encreTitre }) {
  const [, , w, h] = svg.getAttribute('viewBox').split(/\s+/).map(Number);
  const clone = svg.cloneNode(true);
  clone.setAttribute('xmlns', NS);
  clone.setAttribute('width', w);
  clone.setAttribute('height', h);
  clone.removeAttribute('style');
  clone.removeAttribute('role');
  clone.removeAttribute('aria-label');
  clone.removeAttribute('aria-describedby');
  // boutons « i » des titres de colonnes : pas dans l'image
  clone.querySelectorAll('[data-info], .hf-infobulle-action').forEach(el => el.remove());
  // titres-bascules des colonnes (version 0.70.0) : titres simples dans l'image, sans cadre ni chevron
  // couleur d'un titre simple (en-tête grisé, ou titre de colonne), sinon celle d'un titre au repos
  const modele = clone.querySelector('.hf-entete-col.grise text') || clone.querySelector('[data-bascule][aria-pressed="false"] text');
  const muet = modele ? modele.getAttribute('fill') : '#5c6773';
  clone.querySelectorAll('[data-bascule]').forEach(el => {
    const enfonce = el.getAttribute('aria-pressed') === 'true';
    el.querySelectorAll('rect, title').forEach(r => r.remove());
    const t = el.querySelector('text');
    if (t) { t.textContent = t.textContent.replace(/\s[\u203a\u2304]$/, ''); if (enfonce && muet) t.setAttribute('fill', muet); }
    for (const a of ['aria-pressed', 'aria-disabled', 'class', 'style']) el.removeAttribute(a);
  });
  clone.querySelectorAll('[tabindex]').forEach(el => { el.removeAttribute('tabindex'); el.removeAttribute('role'); el.removeAttribute('aria-label'); });
  // fond d'origine (taille de la fenêtre) : remplacé par un fond à la taille de l'image
  const fondOrigine = clone.querySelector(':scope > rect');
  if (fondOrigine) fondOrigine.remove();
  const vue = clone.querySelector(':scope > g[transform]');
  if (vue) vue.setAttribute('transform', 'translate(0,0) scale(1)');
  const boite = vue ? emprise(clone, w, h) : { x: 0, y: 0, w, h };

  // largeur de l'image : celle du dessin (jamais celle de la fenêtre), avec ses marges
  const largeur = Math.ceil(Math.max(boite.w, LARGEUR_MIN)) + 2 * MARGE;
  const utile = largeur - 2 * MARGE;
  const lignesTitre = decouper(sousTitre || '', utile, mesurer(12.5, 400));
  const lignesPied = decouper(legende || '', utile, mesurer(11, 400));
  const interTitre = 16, interPied = 15;
  const hautTitre = 20 + lignesTitre.length * interTitre + 8; // titre, sous-titre, respiration
  const hautPied = 12 + lignesPied.length * interPied + (signature ? 6 + interPied : 0);
  const hauteurDessin = Math.ceil(boite.h);
  const hauteur = MARGE + hautTitre + hauteurDessin + hautPied + MARGE;

  clone.setAttribute('width', largeur);
  clone.setAttribute('height', hauteur);
  clone.setAttribute('viewBox', `0 0 ${largeur} ${hauteur}`);
  if (vue) vue.setAttribute('transform', `translate(${MARGE - boite.x},${MARGE + hautTitre - boite.y}) scale(1)`);

  const fondImage = document.createElementNS(NS, 'rect');
  fondImage.setAttribute('x', 0); fondImage.setAttribute('y', 0);
  fondImage.setAttribute('width', largeur); fondImage.setAttribute('height', hauteur);
  fondImage.setAttribute('fill', fond);
  clone.insertBefore(fondImage, clone.firstChild);

  const ajouts = [];
  let y = MARGE + 16;
  ajouts.push(texteSvg(MARGE, y, 16, 700, encreTitre || encre, titre));
  y += 4;
  for (const l of lignesTitre) { y += interTitre; ajouts.push(texteSvg(MARGE, y, 12.5, 400, encre, l)); }
  y = MARGE + hautTitre + hauteurDessin + 12;
  for (const l of lignesPied) { y += interPied; ajouts.push(texteSvg(MARGE, y - 3, 11, 400, encre, l)); }
  if (signature) { y += 6 + interPied; ajouts.push(texteSvg(MARGE, y - 3, 11, 600, encre, signature)); }
  clone.append(...ajouts);

  const police = await lirePolice().catch(() => null);
  if (police) {
    const style = document.createElementNS(NS, 'style');
    style.textContent = `@font-face { font-family: 'Public Sans'; font-weight: 100 900; src: url(data:font/woff2;base64,${police}) format('woff2'); }`;
    clone.insertBefore(style, clone.firstChild);
  }
  return { texte: '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(clone), largeur, hauteur };
}

export async function pngDepuisSvg({ texte, largeur, hauteur }, echelle = 2) {
  const url = URL.createObjectURL(new Blob([texte], { type: 'image/svg+xml' }));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const toile = document.createElement('canvas');
    toile.width = Math.round(largeur * echelle);
    toile.height = Math.round(hauteur * echelle);
    const ctx = toile.getContext('2d');
    ctx.scale(echelle, echelle);
    ctx.drawImage(image, 0, 0, largeur, hauteur);
    return await new Promise((ok, ko) => toile.toBlob(b => (b ? ok(b) : ko(new Error('PNG impossible'))), 'image/png'));
  } finally {
    URL.revokeObjectURL(url);
  }
}

export function telecharger(contenu, nom, type) {
  const blob = contenu instanceof Blob ? contenu : new Blob([contenu], { type });
  const url = URL.createObjectURL(blob);
  const lien = document.createElement('a');
  lien.href = url;
  lien.download = nom;
  lien.style.display = 'none';
  document.body.append(lien);
  lien.click();
  lien.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}
