// Couleurs des nœuds : couleur de la famille (destinations) ou de la catégorie
// (offreurs, intermédiaires, modes de rémunération), déclinée en dégradé de teinte au sein de la famille.

export const NEUTRE = '#9aa3ab';

export function nuancer(hex, amt) {
  const m = hex.replace('#', '');
  let r = parseInt(m.slice(0, 2), 16), g = parseInt(m.slice(2, 4), 16), b = parseInt(m.slice(4, 6), 16);
  if (amt >= 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
  else { r *= (1 + amt); g *= (1 + amt); b *= (1 + amt); }
  const hx = v => ('0' + Math.round(Math.max(0, Math.min(255, v))).toString(16)).slice(-2);
  return '#' + hx(r) + hx(g) + hx(b);
}

// Table identifiant → couleur pour les nœuds d'un graphe.
export function tableDesCouleurs(graphe, modele) {
  const table = {};
  modele.FINANCEURS.forEach(f => { table[f.id] = f.color; });
  modele.FIN_DETAIL.forEach(f => { table[f.id] = f.color; });
  // composantes d'un financeur : nuances de sa couleur, portées par le nœud (src/financeurs.js)
  Object.values(graphe.nodes).forEach(n => { if (n.kind === 'financeur' && n.color && !table[n.id]) table[n.id] = n.color; });
  const familles = {};
  Object.values(graphe.nodes).forEach(n => {
    if (n.kind === 'dest') (familles['g_' + n.group] = familles['g_' + n.group] || []).push(n);
    else if (n.kind === 'acteur' || n.kind === 'interm') (familles['c_' + n.cat] = familles['c_' + n.cat] || []).push(n);
    // modes de rémunération : dégradé propre, dans la couleur de la catégorie de l'offreur
    else if (n.kind === 'mode') (familles['m_' + n.cat] = familles['m_' + n.cat] || []).push(n);
    else if (n.kind === 'ecart') table[n.id] = modele.GROUPS.ecart.color;
  });
  Object.keys(familles).forEach(cle => {
    const liste = familles[cle].sort((a, b) => a.order - b.order);
    const estFamille = cle[0] === 'g';
    const base = estFamille ? (modele.GROUPS[cle.slice(2)] || {}).color : (modele.CATS[cle.slice(2)] || {}).color;
    const etendue = estFamille ? 0.34 : 0.30, bas = estFamille ? -0.16 : -0.14;
    liste.forEach((n, i) => {
      if (n.color) { table[n.id] = n.color; return; } // couleur imposée (centrales, grossistes)
      const amt = liste.length > 1 ? (bas + etendue * (i / (liste.length - 1))) : 0;
      table[n.id] = nuancer(base || '#888', amt);
    });
  });
  return table;
}
