// Mise en forme des nombres : virgule décimale, espace insécable avant l'unité.

const ESPACE = ' ';
export const ESPACE_INSECABLE = ESPACE;

// Sous ce montant (Md€), un montant s'écrit en millions d'euros (version
// 0.23.0) : « 810 M€ » plutôt que « 0,8 Md€ ». 0,995 et non 1 : 0,996 Md€
// arrondi à la dizaine de millions donnerait « 1 000 M€ ».
const SEUIL_MILLIONS = 0.995;

// Millions d'euros à deux chiffres significatifs (« 810 », « 35 », « 4 ») ;
// « < 1 » pour un montant non nul inférieur au million.
function millions(a) {
  const m = a * 1000;
  const r = m >= 100 ? Math.round(m / 10) * 10 : Math.round(m);
  return r === 0 && a > 0 ? '< 1' : String(r);
}

// Nombre de milliards : entier au-delà de 10, une décimale en deçà. Une valeur
// qui s'arrondit à 10,0 s'écrit « 10 » (9,96 → « 10 », non « 10,0 »).
const milliards = a => {
  const dixieme = Math.round(a * 10) / 10;
  return (dixieme >= 10 ? Math.round(a) : dixieme.toFixed(1)).toString().replace('.', ',');
};

// Montant : en milliards d'euros (entier au-delà de 10, une décimale en
// deçà), en millions sous 1 Md€.
export function fmt(v) {
  const a = Math.abs(v), signe = v < 0 ? '-' : '';
  // « < 1 M€ » ne porte pas de signe (comme fmtEcart) : « -< 1 M€ » n'existe pas
  if (a < SEUIL_MILLIONS) { const m = millions(a); return (m === '< 1' ? '' : signe) + m + ESPACE + 'M€'; }
  return signe + milliards(a) + ESPACE + 'Md€';
}

// Montant précis, pour les petits écarts : au million près sous 1 Md€, au
// centième de milliard au-delà.
export function fmtPrecis(v) {
  const a = Math.abs(v);
  if (a < SEUIL_MILLIONS) return Math.round(a * 1000).toString() + ESPACE + 'M€';
  return a.toFixed(2).replace('.', ',') + ESPACE + 'Md€';
}

// Fourchette de montants : « 12 à 15 Md€ », même précision que fmt ; en
// millions quand les deux bornes sont sous 1 Md€ (« 120 à 340 M€ »).
// Deux bornes qui s'écrivent pareil : une décimale de plus, sinon pas de fourchette (version 0.95).
export function fmtFourchette([bas, haut]) {
  if (Math.max(Math.abs(bas), Math.abs(haut)) < SEUIL_MILLIONS) return millions(bas) === millions(haut) ? null : `${millions(bas)} à ${millions(haut)}` + ESPACE + 'M€';
  if (milliards(bas) === milliards(haut)) {
    const [x, y] = [bas, haut].map(v => v.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 }));
    return x === y ? null : `${x} à ${y}` + ESPACE + 'Md€';
  }
  return `${milliards(bas)} à ${milliards(haut)}` + ESPACE + 'Md€';
}

// Fourchette de parts : « 40 à 70 % ».
export function pctFourchette([bas, haut]) {
  return `${Math.round(100 * bas)} à ${Math.round(100 * haut)}` + ESPACE + '%';
}

// Part en pourcentage, une décimale ; « — » quand le total est nul (la part
// n'a pas de sens : jamais « NaN % »).
export function pct(v, total) {
  if (!total || !Number.isFinite(v / total)) return '—';
  return (100 * v / total).toFixed(1).replace('.', ',') + ESPACE + '%';
}

export function tronquer(s, n) {
  return s.length > n ? s.slice(0, n - 1) + '…' : s;
}

// Date AAAA-MM-JJ en toutes lettres.
const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
export function dateLongue(iso) {
  const [a, m, j] = iso.split('-').map(Number);
  return `${j === 1 ? '1er' : j} ${MOIS[m - 1]} ${a}`;
}

// Montant en euros, arrondi (ratios par habitant, par professionnel) :
// séparateur de milliers insécable fine, « 3 760 € ».
export function fmtEuros(v) {
  const arrondi = v >= 100000 ? Math.round(v / 1000) * 1000 : v >= 1000 ? Math.round(v / 10) * 10 : Math.round(v);
  return arrondi.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ESPACE + '€';
}

// Variation signée : « +12 Md€ », « −0,4 Md€ » → « −400 M€ » ; « +5,3 % ».
export function fmtEcart(v) {
  const s = v > 0 ? '+' : v < 0 ? '−' : '';
  const a = Math.abs(v);
  if (a < SEUIL_MILLIONS) { const m = millions(a); return (m === '< 1' ? '' : s) + m + ESPACE + 'M€'; }
  return s + milliards(a) + ESPACE + 'Md€';
}
// Variation en pourcentage, signée ; « — » si elle n'est pas définie ; sans
// signe quand elle s'arrondit à 0,0 (jamais « +0,0 % » ni « −0,0 % »).
export function pctEcart(r) {
  if (!Number.isFinite(r)) return '—';
  const t = Math.abs(100 * r).toFixed(1).replace('.', ',');
  const s = t === '0,0' ? '' : r > 0 ? '+' : '−';
  return s + t + ESPACE + '%';
}

// Nombre entier, milliers séparés par une espace insécable (« 3 994 »).
export const fmtEntier = n => Math.round(n).toLocaleString('fr-FR').replace(/\s/g, ESPACE);
