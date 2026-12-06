(function () {
// =============================================================================
//  Layout Sankey généralisé (multi-colonnes, intermédiaires, groupes/accolades).
//  Consomme HF_DATA.buildBase(year) -> { nodes(map), links[] }.
// =============================================================================

function computeGraph(year, dims, yOver, opts) {
  yOver = yOver || {};
  const HF = window.HF_DATA;
  const base = HF.buildGraph(year, opts || {});
  const nodes = base.nodes, links = base.links;
  const { w, h, padY, nodeW, gap } = dims;
  const padL = dims.padL != null ? dims.padL : 120;
  const padR = dims.padR != null ? dims.padR : 240;
  const GGAP = dims.groupGap != null ? dims.groupGap : 16;
  const maxCol = 3;

  const usableW = w - padL - padR - nodeW;
  const colX = c => padL + (usableW * c) / maxCol;

  // ----- regrouper par colonne, ordonner -----
  const byCol = { 0: [], 1: [], 2: [], 3: [] };
  Object.values(nodes).forEach(n => byCol[n.col].push(n));
  const groupKey = n => n.col === 1 ? (n.so || n.cat) : n.col === 3 ? n.group : null;
  const orderVal = n => n.col === 1 ? (n.blockOrder * 1000 + n.order) : n.order;
  [0, 1, 2, 3].forEach(c => byCol[c].sort((a, b) => orderVal(a) - orderVal(b)));

  // gaps cumulés par colonne
  function colGaps(items) {
    let g = 0;
    for (let i = 1; i < items.length; i++) g += (groupKey(items[i]) !== groupKey(items[i - 1]) ? GGAP : gap);
    return g;
  }

  // ----- échelle verticale commune -----
  const availH = h - 2 * padY;
  let ky = Infinity;
  [0, 1, 3].forEach(c => {
    const items = byCol[c]; if (items.length < 2) return;
    const tot = items.reduce((s, n) => s + n.value, 0);
    if (tot > 0) ky = Math.min(ky, (availH - colGaps(items)) / tot);
  });
  if (!isFinite(ky)) ky = 1;

  // ----- positionner -----
  [0, 1, 2, 3].forEach(c => {
    const items = byCol[c]; if (!items.length) return;
    const x = colX(c);
    const stackH = items.reduce((s, n) => s + Math.max(3.5, n.value * ky), 0) + colGaps(items);
    let y = padY + Math.max(0, (availH - stackH) / 2);
    items.forEach((n, i) => {
      if (i > 0) y += (groupKey(n) !== groupKey(items[i - 1]) ? GGAP : gap);
      n.h = Math.max(3.5, n.value * ky);
      n.x = x; n.w = nodeW;
      n.y = (yOver[n.id] != null) ? yOver[n.id] : y;
      y += n.h;
    });
  });

  // ----- endpoints des liens -----
  const outBy = {}, inBy = {};
  links.forEach(l => { (outBy[l.a] = outBy[l.a] || []).push(l); (inBy[l.b] = inBy[l.b] || []).push(l); });
  Object.values(outBy).forEach(arr => arr.sort((p, q) => nodes[p.b].y - nodes[q.b].y));
  Object.values(inBy).forEach(arr => arr.sort((p, q) => nodes[p.a].y - nodes[q.a].y));
  for (const id in outBy) { let o = 0; const n = nodes[id]; outBy[id].forEach(l => { l.sx = n.x + n.w; l.sy = n.y + o + (l.value * ky) / 2; o += l.value * ky; }); }
  for (const id in inBy) { let o = 0; const n = nodes[id]; inBy[id].forEach(l => { l.tx = n.x; l.ty = n.y + o + (l.value * ky) / 2; o += l.value * ky; }); }
  links.forEach(l => { l.width = Math.max(1, l.value * ky); });

  // ----- accolades de groupes (col 3) -----
  const groups = [];
  const seen = {};
  byCol[3].forEach(n => {
    const g = n.group;
    if (!seen[g]) seen[g] = { group: g, label: HF.GROUPS[g].label, color: HF.GROUPS[g].color, x: n.x + n.w, y0: n.y, y1: n.y + n.h, total: 0, count: 0 };
    seen[g].y1 = n.y + n.h; seen[g].total += n.value; seen[g].count += 1;
  });
  Object.values(seen).forEach(s => groups.push(s));

  // accolades de blocs (col 1)
  const blocks = [];
  const bseen = {};
  byCol[1].forEach(n => {
    const c = n.cat;
    if (!bseen[c]) bseen[c] = { cat: c, label: HF.CATS[c].label, color: HF.CATS[c].color, x: n.x, y0: n.y, y1: n.y + n.h };
    bseen[c].y1 = n.y + n.h;
  });
  Object.values(bseen).forEach(s => blocks.push(s));

  return { nodes, links, groups, blocks, ky, total: base.total, year, colX, maxCol };
}

function linkPath(l) {
  const mx = (l.sx + l.tx) / 2;
  return 'M' + l.sx + ',' + l.sy + ' C' + mx + ',' + l.sy + ' ' + mx + ',' + l.ty + ' ' + l.tx + ',' + l.ty;
}

// accolade verticale { ouverte à droite (côté destinations)
function bracePath(x, y0, y1, depth) {
  const ym = (y0 + y1) / 2; const d = depth || 10;
  return 'M' + x + ',' + y0 +
    ' C' + (x + d) + ',' + y0 + ' ' + (x + d) + ',' + (ym - 2) + ' ' + (x + d * 1.6) + ',' + ym +
    ' C' + (x + d) + ',' + (ym + 2) + ' ' + (x + d) + ',' + y1 + ' ' + x + ',' + y1;
}

window.HF_LAYOUT = { computeGraph, linkPath, bracePath };
})();
