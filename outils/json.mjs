// Écriture des fichiers de données : JSON indenté de deux espaces, les objets
// et tableaux courts sans sous-structure étant écrits sur une ligne, comme
// dans les fichiers rédigés à la main.

const LARGEUR = 110;

function simple(v) {
  if (Array.isArray(v)) return v.every(x => x === null || typeof x !== 'object');
  if (v && typeof v === 'object') return Object.values(v).every(x => x === null || typeof x !== 'object');
  return true;
}

export function formater(valeur, retrait = '') {
  if (valeur === null || typeof valeur !== 'object') return JSON.stringify(valeur);
  const compact = Array.isArray(valeur)
    ? '[' + valeur.map(x => JSON.stringify(x)).join(', ') + ']'
    : '{' + Object.entries(valeur).map(([k, x]) => JSON.stringify(k) + ': ' + JSON.stringify(x)).join(', ') + '}';
  if (simple(valeur) && compact.length + retrait.length <= LARGEUR) return compact;
  const r = retrait + '  ';
  if (Array.isArray(valeur)) {
    if (!valeur.length) return '[]';
    return '[\n' + valeur.map(x => r + formater(x, r)).join(',\n') + '\n' + retrait + ']';
  }
  const entrees = Object.entries(valeur);
  if (!entrees.length) return '{}';
  return '{\n' + entrees.map(([k, x]) => r + JSON.stringify(k) + ': ' + formater(x, r)).join(',\n') + '\n' + retrait + '}';
}

export const versTexte = valeur => formater(valeur) + '\n';
