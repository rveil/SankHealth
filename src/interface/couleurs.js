// Couleurs des nœuds : couleur de la famille (destinations) ou de la catégorie
// (offreurs, intermédiaires, modes de rémunération), déclinée en dégradé de teinte au sein de la famille.

export const NEUTRE = '#9aa3ab';
// éclaircissement des bandes des secteurs conventionnels : secteur 1, secteur 2 Optam, secteur 2 hors Optam
export const NUANCES_SECTEURS = [0, 0.3, 0.55];

export function nuancer(hex, amt) {
  const m = hex.replace('#', '');
  let r = parseInt(m.slice(0, 2), 16), g = parseInt(m.slice(2, 4), 16), b = parseInt(m.slice(4, 6), 16);
  if (amt >= 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
  else { r *= (1 + amt); g *= (1 + amt); b *= (1 + amt); }
  const hx = v => ('0' + Math.round(Math.max(0, Math.min(255, v))).toString(16)).slice(-2);
  return '#' + hx(r) + hx(g) + hx(b);
}

// Table identifiant → couleur pour les nœuds d'un graphe. transformer (version
// 0.72.0) : couleur du style de dessin (src/interface/styles-dessin.js),
// appliquée aux couleurs de base avant leur déclinaison en dégradé.
export function tableDesCouleurs(graphe, modele, transformer = c => c) {
  const T = transformer;
  const table = {};
  modele.FINANCEURS.forEach(f => { table[f.id] = T(f.color); });
  modele.FIN_DETAIL.forEach(f => { table[f.id] = T(f.color); });
  // composantes d'un financeur : nuances de sa couleur, portées par le nœud (src/financeurs.js)
  Object.values(graphe.nodes).forEach(n => { if (n.kind === 'financeur' && n.color && !table[n.id]) table[n.id] = T(n.color); });
  const familles = {};
  Object.values(graphe.nodes).forEach(n => {
    if (n.kind === 'dest') (familles['g_' + n.group] = familles['g_' + n.group] || []).push(n);
    else if (n.kind === 'acteur' || n.kind === 'interm') (familles['c_' + n.cat] = familles['c_' + n.cat] || []).push(n);
    // modes de rémunération : dégradé propre, dans la couleur de la catégorie de l'offreur
    else if (n.kind === 'mode') (familles['m_' + n.cat] = familles['m_' + n.cat] || []).push(n);
    else if (n.kind === 'ecart') table[n.id] = T(modele.GROUPS.ecart.color);
  });
  // secteurs conventionnels (version 0.54.0) : les secteurs d'un même bloc
  // affichés ensemble prennent la place de leur bloc dans le dégradé, secteur
  // 1 dans la couleur du bloc, secteur 2 Optam et secteur 2 hors Optam en
  // nuances plus claires ; les blocs d'un même secteur (zoom sur un secteur)
  // suivent le dégradé ordinaire
  const freres = {};
  Object.values(graphe.nodes).forEach(n => { if (n.secteurDe) freres[n.secteurDe] = (freres[n.secteurDe] || 0) + 1; });
  const bandes = {};
  Object.keys(familles).forEach(cle => {
    const vus = new Set();
    familles[cle] = familles[cle].filter(n => {
      if (!n.secteurDe || freres[n.secteurDe] < 2) return true;
      (bandes[n.secteurDe] = bandes[n.secteurDe] || []).push(n);
      if (vus.has(n.secteurDe)) return false;
      vus.add(n.secteurDe);
      return true;
    }).map(n => (n.secteurDe && freres[n.secteurDe] > 1 ? { id: n.secteurDe, order: n.order, color: null, bloc: true } : n));
  });
  Object.keys(familles).forEach(cle => {
    const liste = familles[cle].sort((a, b) => a.order - b.order);
    const estFamille = cle[0] === 'g';
    const base = T(estFamille ? (modele.GROUPS[cle.slice(2)] || {}).color : (modele.CATS[cle.slice(2)] || {}).color);
    const etendue = estFamille ? 0.34 : 0.30, bas = estFamille ? -0.16 : -0.14;
    liste.forEach((n, i) => {
      if (n.color) { table[n.id] = T(n.color); return; } // couleur imposée (centrales, grossistes)
      const amt = liste.length > 1 ? (bas + etendue * (i / (liste.length - 1))) : 0;
      table[n.id] = nuancer(base || '#888', amt);
    });
  });
  for (const [bloc, liste] of Object.entries(bandes)) {
    const c = table[bloc];
    liste.forEach(n => { table[n.id] = nuancer(c, NUANCES_SECTEURS[n.rangSecteur] || 0); });
  }
  return table;
}
