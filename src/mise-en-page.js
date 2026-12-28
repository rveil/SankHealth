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
  // Colonne des modes de financement (0,5, vue isolée d'un offreur) : par
  // défaut, elle prend une place entière entre les financeurs et les offreurs ;
  // sans elle, les quatre colonnes gardent leur position d'origine.
  // dims.positions (version 0.23.0) fixe la place de chaque colonne, en
  // fraction de la largeur utile, qu'elle soit affichée ou non : les colonnes
  // ne bougent plus d'une vue à l'autre.
  const avecModes = Object.values(nodes).some(n => n.col === 0.5);
  const maxCol = avecModes ? 4 : 3;
  const rangCol = c => (avecModes ? (c < 0.5 ? c : c === 0.5 ? 1 : c + 1) : c);

  const usableW = w - padL - padR - nodeW;
  const positions = dims.positions || null;
  const colX = positions ? (c => padL + usableW * (positions[c] != null ? positions[c] : c / 3)) : (c => padL + (usableW * rangCol(c)) / maxCol);
  const COLS = avecModes ? [0, 0.5, 1, 2, 3] : [0, 1, 2, 3];

  // ----- regrouper par colonne, ordonner -----
  const byCol = Object.fromEntries(COLS.map(c => [c, []]));
  Object.values(nodes).forEach(n => byCol[n.col].push(n));
  // colonne des métiers détaillée (version 0.88) : salariés et libéraux d'un même métier se suivent ; l'accolade
  // réunit donc un métier, et non une famille (« Salaires », « Revenus libéraux »), éparse dans toute la colonne
  const metiers = byCol[3].filter(n => n.metier).map(n => n.metier.profession);
  const parMetier = new Set(metiers).size > 1 && new Set(metiers).size < metiers.length;
  const cleAccolade = n => (parMetier && n.metier ? n.metier.profession : n.group);
  const groupKey = n => n.col === 1 ? (n.so || n.cat) : n.col === 3 ? cleAccolade(n) : n.col === 0.5 ? n.groupe : (n.kind === 'ecart' ? 'ecart' : null);
  const orderVal = n => n.col === 1 ? (n.blockOrder * 1000 + n.order) : n.order;
  COLS.forEach(c => byCol[c].sort((a, b) => orderVal(a) - orderVal(b)));
  const hauteur = n => n.value + (n.excedent || 0);

  // hauteur minimale d'un nœud (colonne des modes : celle de son libellé, voir plus bas)
  const MIN_MODE = 13;
  const minH = n => (n.col === 0.5 ? MIN_MODE : 3.5);

  // écart entre deux nœuds voisins d'une colonne : entre groupes, entre nœuds
  // (sous une accolade de métier, la place d'un libellé par bloc, même très mince)
  const ecartBrut = (a, b) => {
    const e = groupKey(a) !== groupKey(b) ? GGAP : gap;
    return parMetier && a.metier ? Math.max(e, dims.pasLibelle || 12) : e;
  };
  // dessin bas (bandeau de comparaison, petit écran) : les écarts laissent au moins un tiers de la hauteur aux blocs
  const serre = !parMetier ? 1 : Math.min(1, 0.66 * (h - 2 * padY) / byCol[3].slice(1).reduce((t, n, i) => t + ecartBrut(byCol[3][i], n), 0));
  // dims.pasNoeuds (version 0.90.1, établissements de santé) : distance minimale entre les centres de deux blocs
  // voisins, la place d'un libellé et de son montant. Dessin bas : un peu moins, pour laisser 40 % de la hauteur
  // aux blocs ; colonne trop fournie (destinations détaillées) : l'écart ordinaire
  const pasDe = c => {
    if (!dims.pasNoeuds || (c === 2 && dims.intermediairesHorsFlux)) return 0;
    const p = Math.min(dims.pasNoeuds, 0.6 * (h - 2 * padY) / Math.max(1, byCol[c].length - 1));
    return p >= 0.8 * dims.pasNoeuds ? p : 0;
  };
  const pas = Object.fromEntries(COLS.map(c => [c, pasDe(c)]));
  let ky = Infinity, placeLibelles = false;
  const demi = n => Math.max(minH(n), hauteur(n) * ky) / 2;
  // colonne très fournie (sous-groupes de pathologies) dans un dessin bas : écarts resserrés, un quart de la hauteur reste aux montants
  const resserre = Object.fromEntries(COLS.map(c => {
    const l = byCol[c], e = l.slice(1).reduce((t, n, i) => t + ecartBrut(l[i], n), 0);
    return [c, e && dims.dansLeCadre ? Math.min(1, Math.max(0.1, (0.75 * (h - 2 * padY) - l.reduce((t, n) => t + minH(n), 0)) / e)) : 1];
  }));
  const ecartEntre = (a, b) => (placeLibelles && pas[a.col] ? Math.max(ecartBrut(a, b), pas[a.col] - demi(a) - demi(b)) : ecartBrut(a, b) * (a.metier ? serre : a.col === 0 ? resserre[0] : 1));
  function colGaps(items) {
    let g = 0;
    for (let i = 1; i < items.length; i++) g += ecartEntre(items[i - 1], items[i]);
    return g;
  }

  // ----- échelle verticale commune -----
  const availH = h - 2 * padY;
  [0, 0.5, 1, 3].forEach(c => {
    const items = byCol[c];
    if (!items) return;
    if (items.length < 2) return;
    const tot = items.reduce((s, n) => s + hauteur(n), 0);
    if (tot > 0) ky = Math.min(ky, (availH - colGaps(items)) / tot);
  });
  // un seul bloc par colonne (filtres croisés, version 0.91) : un tiers de la hauteur, et non un trait
  if (!isFinite(ky)) ky = availH / 3 / Math.max(1e-9, ...Object.values(nodes).map(hauteur));
  // colonne des modes : un nœud y mesure au moins la hauteur de son libellé,
  // pour que les petits modes (contrats, forfaits) restent lisibles ;
  // l'échelle est réduite au besoin pour que la colonne tienne
  if (byCol[0.5] && byCol[0.5].length) {
    const items = byCol[0.5], dispo = availH - colGaps(items);
    for (let i = 0; i < 4; i++) {
      const petits = items.filter(n => hauteur(n) * ky < MIN_MODE);
      const grands = items.filter(n => hauteur(n) * ky >= MIN_MODE).reduce((s, n) => s + hauteur(n), 0);
      if (petits.length * MIN_MODE + grands * ky <= dispo + 1e-6 || !grands) break;
      ky = Math.max(1e-6, (dispo - petits.length * MIN_MODE) / grands);
    }
  }

  // colonne des métiers détaillée : même règle, pour que ses nombreux petits blocs tiennent dans le dessin
  if (parMetier) {
    const items = byCol[3], dispo = availH - colGaps(items);
    for (let i = 0; i < 4; i++) {
      const petits = items.filter(n => hauteur(n) * ky < minH(n)), somme = items.filter(n => hauteur(n) * ky >= minH(n)).reduce((s, n) => s + hauteur(n), 0);
      const place = dispo - petits.reduce((s, n) => s + minH(n), 0);
      if (!somme || somme * ky <= place + 1e-6) break;
      ky = Math.max(1e-6, place / somme);
    }
  }

  // hauteurs minimales et place des libellés comprises : la plus grande échelle qui fait tenir toutes les colonnes
  // (la hauteur d'une colonne croît avec elle). dims.dansLeCadre (version 0.91) : vues à part, zoom sur les
  // établissements ; ailleurs, la mise en page d'origine. La colonne 2 compte, sauf en CSBM (intermédiaires placés à part)
  if (dims.dansLeCadre) {
    placeLibelles = !!dims.pasNoeuds;
    const haute = () => Math.max(...COLS.filter(c => c !== 2 || !dims.intermediairesHorsFlux).map(c => byCol[c].reduce((s, n) => s + 2 * demi(n), 0) + colGaps(byCol[c])));
    let bas = 0, haut = ky;
    if (haute() > availH + 1e-6) {
      for (let i = 0; i < 40; i++) { ky = (bas + haut) / 2; if (haute() > availH) haut = ky; else bas = ky; }
      ky = Math.max(1e-6, bas);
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
      if (i > 0) y += ecartEntre(items[i - 1], n);
      n.h = Math.max(minH(n), hauteur(n) * ky);
      n.x = x; n.w = nodeW;
      n.y = (yOver[n.id] != null) ? yOver[n.id] : y;
      y += n.h;
    });
  });

  // ----- extrémités des liens -----
  const outBy = {}, inBy = {};
  links.forEach(l => { (outBy[l.a] = outBy[l.a] || []).push(l); (inBy[l.b] = inBy[l.b] || []).push(l); });
  const extremites = () => {
    Object.values(outBy).forEach(arr => arr.sort((p, q) => nodes[p.b].y - nodes[q.b].y));
    Object.values(inBy).forEach(arr => arr.sort((p, q) => nodes[p.a].y - nodes[q.a].y));
    for (const id in outBy) { let o = 0; const n = nodes[id]; outBy[id].forEach(l => { l.sx = n.x + n.w; l.sy = n.y + o + (l.value * ky) / 2; o += l.value * ky; }); }
    for (const id in inBy) { let o = 0; const n = nodes[id]; inBy[id].forEach(l => { l.tx = n.x; l.ty = n.y + o + (l.value * ky) / 2; o += l.value * ky; }); }
  };
  extremites();
  links.forEach(l => { l.width = Math.max(1, l.value * ky); });

  // ----- intermédiaires hors des flux directs (dims.intermediairesHorsFlux) -----
  // Un nœud de la colonne 2 centré dans sa colonne recouvre souvent les flux
  // qui vont directement des offreurs aux destinations. Chaque intermédiaire
  // est placé à la hauteur où il en recouvre le moins, au plus près du centre
  // de ses propres flux ; deux passes, les extrémités des liens dépendant des
  // positions.
  if (dims.intermediairesHorsFlux && byCol[2] && byCol[2].length) {
    for (let passe = 0; passe < 2; passe++) {
      placerIntermediaires(byCol[2].filter(n => yOver[n.id] == null), links, nodes, padY, availH, gap);
      extremites();
    }
  }

  // ----- accolades des familles de destinations (colonne 3) -----
  const seen = {};
  byCol[3].filter(n => n.kind !== 'etablissement').forEach(n => {
    const g = cleAccolade(n), f = parMetier && n.metier ? { label: n.metierCourt, color: null } : familles[g];
    if (!seen[g]) seen[g] = { group: g, label: f.label, color: f.color, x: n.x + n.w, y0: n.y, y1: n.y + n.h, total: 0, count: 0, ...(parMetier ? { metier: true } : {}) };
    seen[g].y1 = n.y + n.h; seen[g].total += n.value; seen[g].count += 1;
  });
  const groups = Object.values(seen);


  // colonne suivante (limite des libellés)
  const suivante = c => COLS.find(x => x > c);
  return { nodes, links, groups, ky, total: graphe.total, year: graphe.year, colX, maxCol, colonnes: COLS, suivante, avecModes, filtre: !!graphe.filtre, totalPerimetre: graphe.totalPerimetre != null ? graphe.totalPerimetre : graphe.total };
}

// Ordonnée et demi-épaisseur verticale, à l'abscisse x, de la bande d'un lien
// (courbe de Bézier de linkPath), ou null si x est hors du lien.
export function bandeA(l, x) {
  if (!(x > l.sx && x < l.tx)) return null;
  const mx = (l.sx + l.tx) / 2;
  const bx = t => (1 - t) ** 3 * l.sx + 3 * (1 - t) ** 2 * t * mx + 3 * (1 - t) * t * t * mx + t ** 3 * l.tx;
  let a = 0, b = 1;
  for (let i = 0; i < 30; i++) { const m = (a + b) / 2; if (bx(m) < x) a = m; else b = m; }
  const t = (a + b) / 2;
  const y = (1 - t) ** 3 * l.sy + 3 * (1 - t) ** 2 * t * l.sy + 3 * (1 - t) * t * t * l.ty + t ** 3 * l.ty;
  const dx = 3 * (1 - t) ** 2 * (mx - l.sx) + 3 * t * t * (l.tx - mx);
  const dy = 6 * (1 - t) * t * (l.ty - l.sy);
  const pente = dx > 1e-9 ? dy / dx : 0;
  return { y, demi: (l.width / 2) * Math.sqrt(1 + pente * pente) };
}

// Place les intermédiaires (colonne 2) : pour chacun, la hauteur qui recouvre
// le moins les flux qui traversent sa colonne sans s'y arrêter, puis la plus
// proche du centre de ses propres flux ; sans chevaucher un intermédiaire
// déjà placé.
function placerIntermediaires(items, links, nodes, padY, availH, gap) {
  if (!items.length) return;
  const x0 = items[0].x, x1 = items[0].x + items[0].w;
  const abscisses = [x0 - 4, (x0 + x1) / 2, x1 + 4];
  const traversants = links.filter(l => nodes[l.a].col < 2 && nodes[l.b].col > 2);
  // lignes du dessin couvertes par ces flux, au pixel
  const haut = Math.floor(padY), bas = Math.ceil(padY + availH);
  const couvert = new Uint8Array(bas - haut + 1);
  traversants.forEach(l => abscisses.forEach(x => {
    const b = bandeA(l, x);
    if (!b) return;
    const y0 = Math.max(haut, Math.floor(b.y - b.demi)), y1 = Math.min(bas, Math.ceil(b.y + b.demi));
    for (let y = y0; y <= y1; y++) couvert[y - haut] = 1;
  }));
  const cumul = new Float64Array(couvert.length + 1);
  for (let i = 0; i < couvert.length; i++) cumul[i + 1] = cumul[i] + couvert[i];
  const recouvrement = (y, h) => {
    const a = Math.max(0, Math.round(y) - haut), b = Math.min(couvert.length, Math.round(y + h) - haut);
    return b > a ? cumul[b] - cumul[a] : 0;
  };
  const centre = n => {
    let s = 0, v = 0;
    links.forEach(l => {
      if (l.b === n.id && l.ty != null) { s += l.sy * l.value; v += l.value; }
      if (l.a === n.id && l.sy != null) { s += l.ty * l.value; v += l.value; }
    });
    return v > 0 ? s / v : n.y + n.h / 2;
  };
  const places = [];
  items.slice().sort((a, b) => b.value - a.value).forEach(n => {
    const c = centre(n), yMin = padY, yMax = Math.max(padY, padY + availH - n.h);
    let meilleur = null, cout = Infinity;
    for (let y = yMin; y <= yMax + 1e-9; y += 1) {
      if (places.some(p => y < p.y1 + gap && y + n.h > p.y0 - gap)) continue;
      const k = recouvrement(y, n.h) + 0.08 * Math.abs(y + n.h / 2 - c);
      if (k < cout) { cout = k; meilleur = y; }
    }
    if (meilleur == null) return;
    n.y = meilleur;
    places.push({ y0: n.y, y1: n.y + n.h });
  });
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
