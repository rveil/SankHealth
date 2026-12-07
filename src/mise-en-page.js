// Mise en page du diagramme de Sankey : positions des nœuds, extrémités des
// liens, accolades des familles de destinations.
//
// Portage de la mise en page du prototype d'origine. Deux ajouts pour les écarts
// de répartition : les nœuds d'écart forment un groupe séparé dans leur colonne,
// et un nœud qui reçoit un excédent de répartition est dessiné à la hauteur de
// ce qu'il émet (valeur + excédent), pour que ses flux sortants y tiennent.

// graphe : { nodes, links, year, total } produit par le modèle.
// dims : { w, h, padY, nodeW, gap, padL, padR, groupGap }.
// yOver : positions verticales imposées par l'utilisateur (glisser un nœud).
// familles : { id: { label, color } } pour les accolades des destinations.
export function computeGraph(graphe, dims, yOver, familles) {
  yOver = yOver || {};
  const nodes = graphe.nodes, links = graphe.links;
  const { w, h, padY, nodeW, gap } = dims;
  const padL = dims.padL != null ? dims.padL : 120;
  const padR = dims.padR != null ? dims.padR : 240;
  const GGAP = dims.groupGap != null ? dims.groupGap : 16;
  // Colonne des modes de rémunération (0,5, vue isolée d'un offreur) : elle
  // prend une place entière entre les financeurs et les offreurs ; sans elle,
  // les quatre colonnes gardent leur position d'origine.
  const avecModes = Object.values(nodes).some(n => n.col === 0.5);
  const maxCol = avecModes ? 4 : 3;
  const rangCol = c => (avecModes ? (c < 0.5 ? c : c === 0.5 ? 1 : c + 1) : c);

  const usableW = w - padL - padR - nodeW;
  const colX = c => padL + (usableW * rangCol(c)) / maxCol;
  const COLS = avecModes ? [0, 0.5, 1, 2, 3] : [0, 1, 2, 3];

  // ----- regrouper par colonne, ordonner -----
  const byCol = Object.fromEntries(COLS.map(c => [c, []]));
  Object.values(nodes).forEach(n => byCol[n.col].push(n));
  const groupKey = n => n.col === 1 ? (n.so || n.cat) : n.col === 3 ? n.group : n.col === 0.5 ? n.groupe : (n.kind === 'ecart' ? 'ecart' : null);
  const orderVal = n => n.col === 1 ? (n.blockOrder * 1000 + n.order) : n.order;
  COLS.forEach(c => byCol[c].sort((a, b) => orderVal(a) - orderVal(b)));
  const hauteur = n => n.value + (n.excedent || 0);

  // écarts cumulés entre nœuds d'une colonne
  function colGaps(items) {
    let g = 0;
    for (let i = 1; i < items.length; i++) g += (groupKey(items[i]) !== groupKey(items[i - 1]) ? GGAP : gap);
    return g;
  }

  // ----- échelle verticale commune -----
  const availH = h - 2 * padY;
  let ky = Infinity;
  [0, 0.5, 1, 3].forEach(c => {
    const items = byCol[c];
    if (!items) return;
    if (items.length < 2) return;
    const tot = items.reduce((s, n) => s + hauteur(n), 0);
    if (tot > 0) ky = Math.min(ky, (availH - colGaps(items)) / tot);
  });
  if (!isFinite(ky)) ky = 1;
  // colonne des modes : un nœud y mesure au moins la hauteur de son libellé,
  // pour que les petits modes (contrats, forfaits) restent lisibles ;
  // l'échelle est réduite au besoin pour que la colonne tienne
  const MIN_MODE = 13;
  const minH = n => (n.col === 0.5 ? MIN_MODE : 3.5);
  if (byCol[0.5] && byCol[0.5].length) {
    const items = byCol[0.5], dispo = availH - colGaps(items);
    for (let i = 0; i < 4; i++) {
      const petits = items.filter(n => hauteur(n) * ky < MIN_MODE);
      const grands = items.filter(n => hauteur(n) * ky >= MIN_MODE).reduce((s, n) => s + hauteur(n), 0);
      if (petits.length * MIN_MODE + grands * ky <= dispo + 1e-6 || !grands) break;
      ky = Math.max(1e-6, (dispo - petits.length * MIN_MODE) / grands);
    }
  }

  // ----- positionner -----
  COLS.forEach(c => {
    const items = byCol[c];
    if (!items.length) return;
    const x = colX(c);
    const stackH = items.reduce((s, n) => s + Math.max(minH(n), hauteur(n) * ky), 0) + colGaps(items);
    let y = padY + Math.max(0, (availH - stackH) / 2);
    items.forEach((n, i) => {
      if (i > 0) y += (groupKey(n) !== groupKey(items[i - 1]) ? GGAP : gap);
      n.h = Math.max(minH(n), hauteur(n) * ky);
      n.x = x; n.w = nodeW;
      n.y = (yOver[n.id] != null) ? yOver[n.id] : y;
      y += n.h;
    });
  });

  // ----- extrémités des liens -----
  const outBy = {}, inBy = {};
  links.forEach(l => { (outBy[l.a] = outBy[l.a] || []).push(l); (inBy[l.b] = inBy[l.b] || []).push(l); });
  Object.values(outBy).forEach(arr => arr.sort((p, q) => nodes[p.b].y - nodes[q.b].y));
  Object.values(inBy).forEach(arr => arr.sort((p, q) => nodes[p.a].y - nodes[q.a].y));
  for (const id in outBy) { let o = 0; const n = nodes[id]; outBy[id].forEach(l => { l.sx = n.x + n.w; l.sy = n.y + o + (l.value * ky) / 2; o += l.value * ky; }); }
  for (const id in inBy) { let o = 0; const n = nodes[id]; inBy[id].forEach(l => { l.tx = n.x; l.ty = n.y + o + (l.value * ky) / 2; o += l.value * ky; }); }
  links.forEach(l => { l.width = Math.max(1, l.value * ky); });

  // ----- accolades des familles de destinations (colonne 3) -----
  const seen = {};
  byCol[3].forEach(n => {
    const g = n.group;
    if (!seen[g]) seen[g] = { group: g, label: familles[g].label, color: familles[g].color, x: n.x + n.w, y0: n.y, y1: n.y + n.h, total: 0, count: 0 };
    seen[g].y1 = n.y + n.h; seen[g].total += n.value; seen[g].count += 1;
  });
  const groups = Object.values(seen);

  // colonne suivante (limite des libellés)
  const suivante = c => COLS.find(x => x > c);
  return { nodes, links, groups, ky, total: graphe.total, year: graphe.year, colX, maxCol, colonnes: COLS, suivante, avecModes, filtre: !!graphe.filtre, totalPerimetre: graphe.totalPerimetre != null ? graphe.totalPerimetre : graphe.total };
}

export function linkPath(l) {
  const mx = (l.sx + l.tx) / 2;
  return 'M' + l.sx + ',' + l.sy + ' C' + mx + ',' + l.sy + ' ' + mx + ',' + l.ty + ' ' + l.tx + ',' + l.ty;
}

// accolade verticale ouverte à droite
export function bracePath(x, y0, y1, depth) {
  const ym = (y0 + y1) / 2; const d = depth || 10;
  return 'M' + x + ',' + y0 +
    ' C' + (x + d) + ',' + y0 + ' ' + (x + d) + ',' + (ym - 2) + ' ' + (x + d * 1.6) + ',' + ym +
    ' C' + (x + d) + ',' + (ym + 2) + ' ' + (x + d) + ',' + y1 + ' ' + x + ',' + y1;
}
