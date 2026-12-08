// Vues filtrées : flux qui passent par un ensemble de nœuds (financeur,
// destination, profession, entité isolée).
//
// L'emploi des ressources n'est pas traçable par financeur : un offreur reçoit
// des euros de plusieurs financeurs et les emploie sans les distinguer. Le
// traçage applique donc le prorata (mélange proportionnel) : en chaque nœud,
// la part d'un flux sortant qui provient d'un amont donné est la part de cet
// amont dans les entrées du nœud. Hypothèse : un euro est employé de la même
// façon quel que soit son financeur.
//
// Une contrainte est un ensemble de nœuds d'une même colonne : le chemin doit
// passer par l'un d'eux. Les contraintes de colonnes différentes se cumulent.
// Le graphe filtré conserve les flux : en chaque nœud, ce qui entre sort.
//
// Calcul (exact sous l'hypothèse du prorata) :
//   - passe avant : F(n) = masse arrivant en n par des chemins qui respectent
//     les contraintes des colonnes ≤ col(n) ;
//   - passe arrière : B(n) = part de ce qui sort de n qui respecte ensuite les
//     contraintes des colonnes > col(n) ;
//   - flux filtré u → v = F(u) × (valeur / sorties(u)) × admis(v) × B(v),
//     nul si une contrainte porte sur une colonne strictement comprise entre
//     celles de u et v (le chemin l'enjambe).

import { combiner } from './statut.js';

export const PRORATA = 'Au prorata : hypothèse qu’un euro est employé de la même façon quel que soit son financeur.';

// contraintes : [Set d'identifiants de nœuds], chacune dans une seule colonne.
// Renvoie un nouveau graphe { nodes, links, year, total, filtre } ou le graphe
// d'origine s'il n'y a aucune contrainte.
export function filtrerGraphe(g, contraintes) {
  const cs = contraintes.filter(c => c && c.size);
  if (!cs.length) return g;
  // colonne de chaque contrainte ; deux contraintes sur une même colonne s'intersectent
  const parCol = new Map();
  for (const c of cs) {
    const ids = [...c].filter(id => g.nodes[id]);
    const col = ids.length ? g.nodes[ids[0]].col : null;
    if (col == null) return vide(g);
    const prec = parCol.get(col);
    parCol.set(col, prec ? new Set(ids.filter(id => prec.has(id))) : new Set(ids));
  }
  const cols = [...parCol.keys()];
  const admis = n => !parCol.has(n.col) || parCol.get(n.col).has(n.id);
  const enjambe = (u, v) => cols.some(c => c > u.col && c < v.col);

  const sorties = {}, entrees = {};
  for (const l of g.links) {
    sorties[l.a] = (sorties[l.a] || 0) + l.value;
    entrees[l.b] = (entrees[l.b] || 0) + l.value;
  }
  const noeuds = Object.values(g.nodes).sort((a, b) => a.col - b.col);
  const parSource = {};
  for (const l of g.links) (parSource[l.a] = parSource[l.a] || []).push(l);

  // passe avant
  const F = {};
  for (const n of noeuds) {
    let f;
    if (!entrees[n.id]) f = sorties[n.id] || n.value || 0;
    else f = F[n.id] || 0;
    F[n.id] = admis(n) && !cols.some(c => c < n.col && !atteint(n, c)) ? f : 0;
    if (!F[n.id]) continue;
    for (const l of parSource[n.id] || []) {
      const v = g.nodes[l.b];
      if (!v || enjambe(n, v)) continue;
      F[l.b] = (F[l.b] || 0) + F[n.id] * l.value / sorties[n.id];
    }
  }
  // Un nœud sans entrée situé après une contrainte n'est pas atteint par elle.
  function atteint(n, c) { return !!entrees[n.id] || n.col <= c; }

  // passe arrière
  const B = {};
  for (const n of noeuds.slice().reverse()) {
    const ls = parSource[n.id] || [];
    if (!ls.length || !sorties[n.id]) { B[n.id] = cols.some(c => c > n.col) ? 0 : 1; continue; }
    let s = 0;
    for (const l of ls) {
      const v = g.nodes[l.b];
      if (!v || enjambe(n, v) || !admis(v)) continue;
      s += l.value * B[l.b];
    }
    B[n.id] = s / sorties[n.id];
  }

  // graphe filtré
  const links = [];
  for (const l of g.links) {
    const u = g.nodes[l.a], v = g.nodes[l.b];
    if (!u || !v || !F[l.a] || enjambe(u, v) || !admis(v)) continue;
    const k = (F[l.a] / sorties[l.a]) * B[l.b];
    const val = l.value * k;
    if (!(val > 1e-9)) continue;
    const entier = Math.abs(k - 1) < 1e-9;
    const lien = { ...l, value: val, part: k };
    if (l.bas != null) { lien.bas = l.bas * k; lien.haut = l.haut * k; }
    if (l.detail) lien.detail = Object.fromEntries(Object.entries(l.detail).map(([c, x]) => [c, x * k]));
    // montant obtenu au prorata : statut au mieux calculé
    if (!entier) lien.prov = combiner(l.prov, { statut: 'calcule', controle: l.prov ? l.prov.controle : null });
    links.push(lien);
  }
  const nodes = {};
  const ent = {}, sor = {};
  for (const l of links) { ent[l.b] = (ent[l.b] || 0) + l.value; sor[l.a] = (sor[l.a] || 0) + l.value; }
  for (const id in g.nodes) {
    const v = ent[id] || sor[id] || 0;
    if (!(v > 1e-9)) continue;
    const n = g.nodes[id];
    const k = n.value ? v / n.value : 0;
    const entier = Math.abs(k - 1) < 1e-9;
    nodes[id] = { ...n, value: v, part: k };
    if (n.fourchette) nodes[id].fourchette = [n.fourchette[0] * k, n.fourchette[1] * k];
    if (!entier) nodes[id].prov = combiner(n.prov, { statut: 'calcule', controle: n.prov ? n.prov.controle : null });
  }
  // total de la vue filtrée : ce qui sort de la première colonne présente
  const col0 = Math.min(...Object.values(nodes).map(n => n.col));
  const total = Object.values(nodes).filter(n => n.col === col0).reduce((s, n) => s + n.value, 0);
  return { nodes, links, year: g.year, total: isFinite(total) ? total : 0, totalPerimetre: g.total, filtre: true };
}

function vide(g) {
  return { nodes: {}, links: [], year: g.year, total: 0, totalPerimetre: g.total, filtre: true };
}

// Contraintes de la vue à partir des réglages.
//   financeur : id du filtre (secu, amc, menages) — en vue détaillée des
//               financeurs, « secu » couvre ses composantes ;
//   famille   : famille de destinations (salaires, revenus…) ;
//   offreurs  : identifiants d'offreurs (profession), qui couvrent leurs membres ;
//   entite    : nœud isolé, ou liste des nœuds qui le représentent (ses
//               descendants quand il est détaillé).
export function contraintesDeLaVue(g, modele, { financeur, famille, offreurs, entite }) {
  const cs = [];
  const nodes = Object.values(g.nodes);
  if (financeur) {
    // un financeur couvre ses composantes (financeurs détaillés, niveaux de financeurs.js)
    const F = modele.FINANCEURS_NIV;
    const ok = id => id === financeur || (financeur === 'secu' && !!modele.SECU_SET[id]) || !!(F && F.racineDe(id) === financeur);
    cs.push(new Set(nodes.filter(n => n.kind === 'financeur' && ok(n.id)).map(n => n.id)));
  }
  if (famille) cs.push(new Set(nodes.filter(n => n.kind === 'dest' && n.group === famille).map(n => n.id)));
  // un offreur remplacé par ses membres (niveau 2) : ses membres
  if (offreurs && offreurs.length) cs.push(new Set(nodes.filter(n => offreurs.includes(n.id) || offreurs.includes(n.membreDe)).map(n => n.id)));
  const entites = entite ? [].concat(entite).filter(id => g.nodes[id]) : [];
  if (entites.length) cs.push(new Set(entites));
  // une contrainte vide rend la vue vide : on la garde pour le signaler
  return cs.map(c => (c.size ? c : new Set(['∅'])));
}
