// Familles d'offreurs (version 0.80.0) : premier niveau, plus macro, de la
// colonne des offreurs de soins — « Établissements de santé », « Soins de
// ville », « Biens médicaux » (data/nomenclature.json, « familles_offreurs »).
//
// Dans la vue d'ensemble des périmètres concernés (CSBM, DCSi, ONDAM, vue
// Professionnels), les blocs d'une famille cèdent la place à la famille : son
// nœud est la somme exacte des leurs, ses flux la somme de leurs flux (même
// financeur, même destination). Les blocs qui n'appartiennent à aucune famille
// (en DCSi : soins de longue durée, prévention, gouvernance ; en ONDAM :
// indemnités journalières, médico-social, FIR, autres prises en charge)
// restent des blocs propres. Un zoom sur une famille montre ses blocs, avec
// leurs seuls flux (règle des entités représentées par leurs descendants,
// src/vue.js) ; le zoom sur un bloc continue comme avant. Le titre de la
// colonne a trois crans : familles, dix blocs (« detail=off »), détail des
// blocs (« detail=off2 ») ; deux en ONDAM, dont les postes ne se décomposent
// pas. Le filtre des offreurs accepte une famille (ses blocs).
//
// Sans dépendance au navigateur.

import { combiner } from './statut.js';

const PREFIXE = 'fam_';
export const estFamilleOffreurs = (modele, id) => !!(id && modele.FAMILLES_OFFREURS && modele.FAMILLES_OFFREURS.familles.some(f => f.id === id));
export const familleOffreurs = (modele, id) => (modele.FAMILLES_OFFREURS ? modele.FAMILLES_OFFREURS.familles.find(f => f.id === id) || null : null);
export const familleDuBloc = (modele, id) => (modele.FAMILLES_OFFREURS ? modele.FAMILLES_OFFREURS.familles.find(f => f.blocs.includes(id)) || null : null);
export const perimetreAvecFamilles = (modele, perimetre) => !!(modele.FAMILLES_OFFREURS && modele.FAMILLES_OFFREURS.perimetres.includes(perimetre));
export const estIdFamille = id => typeof id === 'string' && id.startsWith(PREFIXE);

// Graphe où les blocs des familles cèdent la place aux familles (sommes exactes).
export function regrouperEnFamilles(modele, g) {
  const F = modele.FAMILLES_OFFREURS;
  if (!F) return g;
  // nœud de la colonne des offreurs → sa famille : un bloc, ou un type, un membre ou une
  // catégorie d'un bloc (colonne détaillée), par son bloc
  const vers = {};
  const blocDe = n => (modele.AGG_ACTEUR_MAP[n.id] || (n.membreDe && (modele.AGG_ACTEUR_MAP[n.membreDe] || n.membreDe)) || n.id);
  for (const n of Object.values(g.nodes)) {
    if (n.col !== 1 || n.kind === 'financeur' || n.kind === 'dest') continue;
    const f = F.familles.find(x => x.blocs.includes(n.id) || x.blocs.includes(blocDe(n)));
    if (f) vers[n.id] = f.id;
  }
  if (!Object.keys(vers).length) return g;
  const nodes = {};
  for (const [id, n] of Object.entries(g.nodes)) if (!vers[id]) nodes[id] = n;
  for (const f of F.familles) {
    const ns = Object.keys(vers).filter(id => vers[id] === f.id).map(id => g.nodes[id]);
    if (!ns.length) continue;
    const ordre = Math.min(...ns.map(n => n.order ?? 0)), bloc = Math.min(...ns.map(n => n.blockOrder ?? n.order ?? 0));
    nodes[f.id] = {
      id: f.id, label: f.libelle, court: f.court, kind: 'acteur', col: 1, cat: ns[0].cat, color: f.couleur, famille: true,
      blocs: ns.map(n => n.id), value: ns.reduce((s, n) => s + n.value, 0), order: ordre, blockOrder: bloc, prov: combiner(...ns.map(n => n.prov)),
      // sous-objectif de l'ONDAM (accolades) : celui des blocs, s'il est commun
      ...(ns.every(n => n.so && n.so === ns[0].so) ? { so: ns[0].so } : {}),
    };
  }
  // flux : même source, même cible, même financeur, même groupe → un seul flux, somme des montants
  const parCle = new Map();
  const additionner = (x, y) => { if (!x) return y; if (!y) return x; const r = { ...x }; for (const [k, v] of Object.entries(y)) r[k] = (r[k] || 0) + v; return r; };
  for (const l of g.links) {
    const a = vers[l.a] || l.a, b = vers[l.b] || l.b;
    if (a === l.a && b === l.b) { parCle.set(Symbol('flux'), l); continue; }
    // le financeur ne distingue que les flux de financement (les flux vers l'aval en portent un, sans objet)
    const cle = [a, b, l.kind === 'fin' ? l.financeur ?? '' : '', l.group ?? '', l.kind ?? ''].join('|');
    const p = parCle.get(cle);
    if (!p) { parCle.set(cle, { ...l, a, b }); continue; }
    parCle.set(cle, {
      ...p, value: p.value + l.value, prov: combiner(p.prov, l.prov), detail: additionner(p.detail, l.detail),
      ...(p.bas != null || l.bas != null ? { bas: (p.bas ?? p.value) + (l.bas ?? l.value), haut: (p.haut ?? p.value) + (l.haut ?? l.value) } : {}),
    });
  }
  return { ...g, nodes, links: [...parCle.values()] };
}
