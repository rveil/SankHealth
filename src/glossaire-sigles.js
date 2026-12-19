// Sigles du glossaire (version 0.74) : repérage, dans un texte, de la première
// occurrence de chaque sigle par bloc de texte, d'après data/glossaire.json
// (termes de la catégorie « sigle » et variantes d'écriture). Les textes
// source ne sont pas modifiés : le texte est découpé en segments, que la page
// ou l'interface rendent sans jamais interpréter de HTML.
// Module sans dépendance au navigateur (testé par node --test).

const echapperRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Index des sigles : { motif (RegExp globale), entree(sigle) → entrée }.
export function indexSigles(glossaire) {
  const parForme = new Map();
  const entrees = (glossaire && glossaire.entrees) || [];
  const parId = new Map(entrees.map(e => [e.id, e]));
  for (const e of entrees) {
    // un sigle qui renvoie à un terme (« voir ») mène à ce terme, avec sa définition
    const cible = e.voir && parId.get(e.voir);
    const vise = cible ? { ...cible, terme: e.terme, forme: e.forme } : e;
    const formes = [...(e.categorie === 'sigle' ? [e.terme] : []), ...(e.variantes || [])];
    for (const f of formes) if (!parForme.has(f)) parForme.set(f, vise);
  }
  if (!parForme.size) return null;
  const formes = [...parForme.keys()].sort((a, b) => b.length - a.length).map(echapperRe);
  return { motif: new RegExp(`(?<![\\p{L}\\p{N}_-])(${formes.join('|')})(?![\\p{L}\\p{N}_-])`, 'gu'), entree: f => parForme.get(f) };
}

// Segments d'un texte : [{ texte } | { texte, entree }]. « vus » (Set des
// identifiants d'entrée déjà balisés dans le même bloc) limite le balisage à
// la première occurrence de chaque sigle par bloc.
export function decouperSigles(texte, index, vus = new Set()) {
  const s = String(texte);
  if (!index || !s) return [{ texte: s }];
  const r = [];
  let dernier = 0;
  for (const m of s.matchAll(index.motif)) {
    const e = index.entree(m[1]);
    if (!e || vus.has(e.id)) continue;
    vus.add(e.id);
    if (m.index > dernier) r.push({ texte: s.slice(dernier, m.index) });
    r.push({ texte: m[1], entree: e });
    dernier = m.index + m[1].length;
  }
  if (dernier < s.length) r.push({ texte: s.slice(dernier) });
  return r.length ? r : [{ texte: s }];
}

// Lien vers l'entrée du glossaire.
export const lienGlossaire = e => 'glossaire.html#' + e.id;
// Bulle : la définition courte ; le nom développé, quand il existe, en tête.
export const bulleSigle = e => (e.forme ? `${e.terme} : ${e.forme}. ${e.definition}` : e.definition).replace(/ :/g, '\u00a0:');

// Bulle gardée dans la zone visible (navigateur seulement) : décalée vers la
// gauche quand elle déborderait de l'écran ou du panneau qui la contient
// (fiche, fenêtre), au survol et au focus.
export function placerBulle(env) {
  const b = env.querySelector('.sigle-bulle');
  if (!b) return;
  b.style.left = '0px';
  const avant = b.style.display;
  b.style.display = 'block';
  const r = b.getBoundingClientRect();
  let gauche = 8, droite = window.innerWidth - 8;
  for (let p = env.parentElement; p && p !== document.body; p = p.parentElement) {
    const s = getComputedStyle(p);
    if (/(auto|scroll|hidden)/.test(s.overflowX + ' ' + s.overflowY)) {
      const q = p.getBoundingClientRect();
      gauche = Math.max(gauche, q.left + 4); droite = Math.min(droite, q.right - 4);
      break;
    }
  }
  let dx = 0;
  if (r.right > droite) dx = droite - r.right;
  if (r.left + dx < gauche) dx = gauche - r.left;
  b.style.left = Math.round(dx) + 'px';
  b.style.display = avant;
}
export function suivreBulles(doc) {
  const f = e => { const s = e.target && e.target.closest && e.target.closest('.sigle'); if (s) placerBulle(s); };
  doc.addEventListener('mouseover', f);
  doc.addEventListener('focusin', f);
}
