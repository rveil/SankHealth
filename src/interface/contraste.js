// Contrastes (WCAG 2.x) : luminance relative, rapport de contraste, et
// ajustement d'une couleur jusqu'au rapport voulu sur un fond donné.

function rvb(hex) {
  const m = hex.replace('#', '');
  const p = m.length === 3 ? m.split('').map(c => c + c) : [m.slice(0, 2), m.slice(2, 4), m.slice(4, 6)];
  return p.map(x => parseInt(x, 16));
}

export function luminance(hex) {
  const [r, g, b] = rvb(hex).map(v => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contraste(a, b) {
  const la = luminance(a), lb = luminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

function melanger(a, b, t) {
  const x = rvb(a), y = rvb(b);
  return '#' + x.map((v, i) => ('0' + Math.round(v + (y[i] - v) * t).toString(16)).slice(-2)).join('');
}

// Couleur la plus proche de « couleur » (mélange progressif vers le noir sur
// fond clair, vers le blanc sur fond sombre) qui atteint le rapport « cible ».
export function assurerContraste(couleur, fond, cible = 4.5) {
  if (contraste(couleur, fond) >= cible) return couleur;
  const vers = luminance(fond) > 0.18 ? '#000000' : '#ffffff';
  for (let t = 0.05; t <= 1.0001; t += 0.05) {
    const c = melanger(couleur, vers, t);
    if (contraste(c, fond) >= cible) return c;
  }
  return vers;
}

// Encre lisible (claire ou foncée) sur un fond coloré.
export function encreSur(fond, claire = '#ffffff', foncee = '#1c2530') {
  const choix = contraste(claire, fond) >= contraste(foncee, fond) ? claire : foncee;
  if (contraste(choix, fond) >= 4.5) return choix;
  return contraste('#ffffff', fond) >= contraste('#000000', fond) ? '#ffffff' : '#000000';
}
