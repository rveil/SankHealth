// Export de la vue affichée en image (SVG, PNG), dans le navigateur, sans
// bibliothèque : le SVG du diagramme est cloné, recadré (zoom et déplacement
// annulés), complété d'une ligne de source et de la police embarquée.

const NS = 'http://www.w3.org/2000/svg';
const POLICE = 'assets/polices/public-sans-latin.woff2';
const HAUTEUR_PIED = 30;
const HAUTEUR_PIED_SIGNE = 48; // avec la ligne de signature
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

// Texte SVG autonome de la vue. svg : élément affiché ; legende : ligne de pied ;
// signature : seconde ligne (auteur, version, date), facultative.
export async function svgAutonome(svg, { legende, signature, fond, encre }) {
  const HAUTEUR = signature ? HAUTEUR_PIED_SIGNE : HAUTEUR_PIED;
  const [, , w, h] = svg.getAttribute('viewBox').split(/\s+/).map(Number);
  const clone = svg.cloneNode(true);
  clone.setAttribute('xmlns', NS);
  clone.setAttribute('width', w);
  clone.setAttribute('height', h + HAUTEUR);
  clone.setAttribute('viewBox', `0 0 ${w} ${h + HAUTEUR}`);
  clone.removeAttribute('style');
  clone.removeAttribute('role');
  clone.removeAttribute('aria-label');
  clone.removeAttribute('aria-describedby');
  // boutons « i » des titres de colonnes : pas dans l'image
  clone.querySelectorAll('[data-info]').forEach(el => el.remove());
  clone.querySelectorAll('[tabindex]').forEach(el => { el.removeAttribute('tabindex'); el.removeAttribute('role'); el.removeAttribute('aria-label'); });
  const vue = clone.querySelector(':scope > g[transform]');
  if (vue) vue.setAttribute('transform', 'translate(0,0) scale(1)');
  // fond et pied
  const fondRect = document.createElementNS(NS, 'rect');
  fondRect.setAttribute('x', 0); fondRect.setAttribute('y', h);
  fondRect.setAttribute('width', w); fondRect.setAttribute('height', HAUTEUR);
  fondRect.setAttribute('fill', fond);
  const pied = document.createElementNS(NS, 'text');
  pied.setAttribute('x', 12); pied.setAttribute('y', h + 19);
  pied.setAttribute('font-family', "'Public Sans',sans-serif");
  pied.setAttribute('font-size', '11');
  pied.setAttribute('fill', encre);
  pied.textContent = legende;
  clone.append(fondRect, pied);
  if (signature) {
    const ligne = pied.cloneNode(false);
    ligne.setAttribute('y', h + 37);
    ligne.setAttribute('font-weight', '600');
    ligne.textContent = signature;
    clone.append(ligne);
  }
  const police = await lirePolice().catch(() => null);
  if (police) {
    const style = document.createElementNS(NS, 'style');
    style.textContent = `@font-face { font-family: 'Public Sans'; font-weight: 100 900; src: url(data:font/woff2;base64,${police}) format('woff2'); }`;
    clone.insertBefore(style, clone.firstChild);
  }
  return { texte: '<?xml version="1.0" encoding="UTF-8"?>\n' + new XMLSerializer().serializeToString(clone), largeur: w, hauteur: h + HAUTEUR };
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
