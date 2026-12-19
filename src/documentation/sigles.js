// Sigles balisés dans les pages de documentation (version 0.74), après leur
// remplissage : première occurrence de chaque sigle par bloc de texte (p, li,
// dd, td…), hors titres, navigation, sommaire, liens et code ; pas sur la page
// du glossaire elle-même. Nœuds créés un à un (textContent) : aucun HTML venu
// des données n'est interprété.
import { indexSigles, decouperSigles, lienGlossaire, bulleSigle, suivreBulles } from '../glossaire-sigles.js';

// les tableaux (registre, montants) n'en reçoivent pas : listes de références, déjà nommées en clair
const BLOCS = 'p, li, dd, dt, figcaption, blockquote, summary';
const EXCLUS = 'h1, h2, h3, h4, h5, h6, nav, header, footer, a, code, abbr, button, script, style, table, .sigle, .doc-sommaire, .statut, noscript';

export function baliserSigles(racine, glossaire) {
  const index = indexSigles(glossaire);
  if (!racine || !index) return 0;
  const vusParBloc = new Map();
  const marcheur = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, {
    acceptNode: t => (!t.nodeValue.trim() || t.parentElement.closest(EXCLUS) || !t.parentElement.closest(BLOCS)) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT,
  });
  const textes = [];
  for (let t = marcheur.nextNode(); t; t = marcheur.nextNode()) textes.push(t);
  let n = 0;
  for (const t of textes) {
    const bloc = t.parentElement.closest(BLOCS);
    if (!vusParBloc.has(bloc)) vusParBloc.set(bloc, new Set());
    const segs = decouperSigles(t.nodeValue, index, vusParBloc.get(bloc));
    if (!segs.some(s => s.entree)) continue;
    const frag = document.createDocumentFragment();
    for (const s of segs) {
      if (!s.entree) { frag.append(s.texte); continue; }
      const id = 'sigle-' + (++n);
      const env = document.createElement('span'); env.className = 'sigle';
      const a = document.createElement('a'); a.className = 'sigle-lien'; a.href = lienGlossaire(s.entree); a.setAttribute('aria-describedby', id);
      const abbr = document.createElement('abbr'); abbr.textContent = s.texte;
      const bulle = document.createElement('span'); bulle.className = 'sigle-bulle'; bulle.setAttribute('role', 'tooltip'); bulle.id = id; bulle.textContent = bulleSigle(s.entree);
      a.append(abbr); env.append(a, bulle); frag.append(env);
    }
    t.replaceWith(frag);
  }
  if (n) suivreBulles(document);
  return n;
}
