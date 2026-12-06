// Mise en forme des nombres : virgule décimale, espace insécable avant l'unité.

const ESPACE = ' ';

// Montant en milliards d'euros : entier au-delà de 10, une décimale en deçà.
export function fmt(v) {
  return (v >= 10 ? Math.round(v) : v.toFixed(1)).toString().replace('.', ',') + ESPACE + 'Md€';
}

// Montant précis, pour les petits écarts : en millions d'euros sous 0,1 Md€.
export function fmtPrecis(v) {
  const a = Math.abs(v);
  if (a < 0.1) return Math.round(a * 1000).toString() + ESPACE + 'M€';
  return a.toFixed(2).replace('.', ',') + ESPACE + 'Md€';
}

// Fourchette de montants : « 12 à 15 Md€ », même précision que fmt.
export function fmtFourchette([bas, haut]) {
  const nombre = v => (v >= 10 ? Math.round(v) : v.toFixed(1)).toString().replace('.', ',');
  return `${nombre(bas)} à ${nombre(haut)}` + ESPACE + 'Md€';
}

// Fourchette de parts : « 40 à 70 % ».
export function pctFourchette([bas, haut]) {
  return `${Math.round(100 * bas)} à ${Math.round(100 * haut)}` + ESPACE + '%';
}

// Part en pourcentage, une décimale.
export function pct(v, total) {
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

// Variation signée : « +12 Md€ », « −0,4 Md€ » ; « +5,3 % ».
export function fmtEcart(v) {
  const s = v > 0 ? '+' : v < 0 ? '−' : '';
  const a = Math.abs(v);
  return s + (a >= 10 ? Math.round(a) : a.toFixed(1)).toString().replace('.', ',') + ESPACE + 'Md€';
}
export function pctEcart(r) {
  const s = r > 0 ? '+' : r < 0 ? '−' : '';
  return s + Math.abs(100 * r).toFixed(1).replace('.', ',') + ESPACE + '%';
}
