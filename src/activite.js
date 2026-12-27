// Périmètre « Établissements » (version 0.90) : l'activité et les capacités des
// établissements de santé, en volumes (journées, séjours, venues d'un jour, lits
// et places), et non en euros. Une vue à part, comme « Pathologies » : son
// propre graphe, sans financeur ni destination.
//
//   activité (MCO, SMR, psychiatrie, HAD…) → secteur tarifaire (ex-DG, ex-OQN)
//   → catégorie d'établissement
//
// Les libellés, définitions et unités sont dans data/nomenclature.json
// (« activite_etablissements »), les chiffres dans data/reperes.json
// (« activite_hospitaliere », SAE, France entière). Les unités ne s'additionnent
// pas entre elles : la vue en montre une à la fois (« unite=… » dans l'adresse).
//
// Module pur, sans dépendance au navigateur.

import { combiner, provenance } from './statut.js';
import { ESPACE_INSECABLE as NB, fmtEntier } from './format.js';

export const PERIMETRE = 'etablissements';
export const PREFIXES = { activite: 'act.', tarif: 'tar.', categorie: 'eta.' };
const COLONNES = { activite: 0, tarif: 1, categorie: 2 };

// Volume court pour le dessin : « 51,2 M » au-dessus du million, l'entier en deçà.
export const fmtVolume = v => (v >= 999500 ? (v / 1e6).toFixed(1).replace('.', ',') + NB + 'M' : fmtEntier(v));

export function creerActivite(donnees) {
  const T = (donnees.nomenclature || {}).activite_etablissements, A = (donnees.reperes || {}).activite_hospitaliere;
  if (!T || !A || !A.capacites) return null;
  const UNITES = T.unites, DEFAUT = T.unite_par_defaut;
  const unite = id => UNITES.find(u => u.id === id) || UNITES.find(u => u.id === DEFAUT);
  const annees = () => A.annees.map(Number);
  const annee = a => (annees().includes(+a) ? +a : Math.max(...annees().filter(x => x <= +a), annees()[0]));

  const NOEUDS = {};
  for (const [type, liste] of [['activite', T.activites], ['tarif', T.tarifs], ['categorie', T.categories]]) {
    liste.forEach((x, i) => { NOEUDS[PREFIXES[type] + x.id] = { ...x, id: PREFIXES[type] + x.id, cle: x.id, type, rang: i }; });
  }
  const estNoeud = id => !!(id && Object.hasOwn(NOEUDS, id));
  const noeud = id => NOEUDS[id] || null;
  const libelleDe = (id, u = null) => { const n = NOEUDS[id]; return n ? (u && n.libelles && n.libelles[u]) || n.libelle : id; };
  const courtDe = (id, u = null) => { const n = NOEUDS[id]; return n ? (u && n.libelles && n.libelles[u]) || n.court : id; };
  const ids = () => Object.keys(NOEUDS);
  const chemin = id => {
    const n = NOEUDS[id];
    if (!n) return [];
    const t = n.type === 'categorie' ? PREFIXES.tarif + n.tarif : null;
    return [...(t ? [{ id: t, libelle: libelleDe(t) }] : []), { id, libelle: n.libelle }];
  };

  // Enregistrements d'une activité et d'une catégorie dans une unité (lits : lits et places, additionnés).
  function enregistrements(act, cat, u) {
    const cles = u.sources[act];
    if (!cles) return [];
    const table = (T.activites.find(x => x.id === act) || {}).table || act;
    const I = u.id === 'lits' ? A.capacites[table] : A.indicateurs[table];
    return cles.map(k => I && I[k] && I[k][cat] && I[k][cat].france).filter(Boolean);
  }
  // Volume, ou null quand la source ne le publie pas cette année-là (HAD avant 2023).
  function volume(act, cat, u, a) {
    const v = enregistrements(act, cat, u).map(e => (e.par_annee[a] ? e.par_annee[a].FR : null));
    return v.length && v.every(x => x != null) ? v.reduce((t, x) => t + x, 0) : null;
  }
  const memo = {};
  // Lignes de l'année : [{ act, cat, tarif, valeur, prov }], sans les volumes nuls.
  function lignes(anneeDemandee, uniteId) {
    const a = annee(anneeDemandee), u = unite(uniteId), cle = a + u.id;
    if (memo[cle]) return memo[cle];
    const r = [];
    for (const act of Object.keys(u.sources)) for (const c of T.categories) {
      const valeur = volume(act, c.id, u, a);
      if (valeur > 0) r.push({ act: PREFIXES.activite + act, cat: PREFIXES.categorie + c.id, tarif: PREFIXES.tarif + c.tarif, valeur, prov: combiner(...enregistrements(act, c.id, u).map(provenance)) });
    }
    return (memo[cle] = r);
  }
  // Activités de l'unité que la source ne publie pas pour l'année.
  const absentes = (anneeDemandee, uniteId) => {
    const a = annee(anneeDemandee), u = unite(uniteId);
    return Object.keys(u.sources).filter(act => T.categories.every(c => volume(act, c.id, u, a) == null)).map(act => PREFIXES.activite + act);
  };
  const touche = (l, id) => !id || l.act === id || l.cat === id || l.tarif === id;
  const total = (a, u) => lignes(a, u).reduce((t, l) => t + l.valeur, 0);
  const valeurDe = (id, a, u) => lignes(a, u).filter(l => touche(l, id)).reduce((t, l) => t + l.valeur, 0);

  function grapheNoeud(id, value, order, prov, u) {
    const n = NOEUDS[id];
    return { id, label: n.type === 'activite' ? libelleDe(id, u) : n.libelle, libelle: libelleDe(id, u), court: courtDe(id, u), kind: 'activite', genre: n.type, col: COLONNES[n.type], value, order, blockOrder: 0, prov, color: n.couleur, ...(n.type === 'categorie' ? { tarif: PREFIXES.tarif + n.tarif } : n.type === 'tarif' ? { tarif: id } : {}) };
  }

  // Graphe de la vue ; zoom : seuls les flux du bloc zoomé.
  function graphe(anneeDemandee, { zoom = null, unite: uniteId = null } = {}) {
    const a = annee(anneeDemandee), u = unite(uniteId), L = lignes(a, u.id).filter(l => touche(l, zoom));
    const nodes = {}, flux = {};
    const somme = (champ, id) => L.filter(l => l[champ] === id);
    for (const [champ, type] of [['act', 'activite'], ['tarif', 'tarif'], ['cat', 'categorie']]) {
      const presents = [...new Set(L.map(l => l[champ]))].sort((x, y) => NOEUDS[x].rang - NOEUDS[y].rang);
      presents.forEach((id, i) => {
        const ls = somme(champ, id);
        nodes[id] = grapheNoeud(id, ls.reduce((t, l) => t + l.valeur, 0), i, combiner(...ls.map(l => l.prov)), u.id);
      });
      void type;
    }
    const ajouter = (x, y, l) => {
      const f = flux[x + '>' + y] || (flux[x + '>' + y] = { a: x, b: y, value: 0, financeur: null, group: null, kind: 'activite', tarif: l.tarif, prov: l.prov });
      f.value += l.valeur;
      f.prov = combiner(f.prov, l.prov);
    };
    for (const l of L) { ajouter(l.act, l.tarif, l); ajouter(l.tarif, l.cat, l); }
    const t = total(a, u.id);
    return { nodes, links: Object.values(flux), year: a, total: L.reduce((s, l) => s + l.valeur, 0), totalPerimetre: t, filtre: !!zoom, unite: u.id, activite: true };
  }

  // Nœud d'un bloc, même absent du dessin (zoom), dans l'unité affichée ; null sans volume.
  function noeudDe(id, anneeDemandee, uniteId = null) {
    if (!estNoeud(id)) return null;
    const a = annee(anneeDemandee), u = unite(uniteId), ls = lignes(a, u.id).filter(l => touche(l, id));
    return ls.length ? grapheNoeud(id, ls.reduce((t, l) => t + l.valeur, 0), 0, combiner(...ls.map(l => l.prov)), u.id) : null;
  }
  // Répartition d'un bloc : une activité entre les catégories, un secteur ou une catégorie entre les activités.
  function repartition(id, a, uniteId) {
    const parActivite = NOEUDS[id].type !== 'activite', ls = lignes(a, uniteId).filter(l => touche(l, id)), t = ls.reduce((s, l) => s + l.valeur, 0);
    const r = {};
    for (const l of ls) { const k = parActivite ? l.act : l.cat; r[k] = (r[k] || 0) + l.valeur; }
    return Object.entries(r).sort((x, y) => NOEUDS[x[0]].rang - NOEUDS[y[0]].rang).map(([k, v]) => ({ id: k, label: courtDe(k, uniteId), valeur: v, part: v / t }));
  }

  return { donnees: T, UNITES, DEFAUT, unite, estUnite: id => UNITES.some(u => u.id === id), estNoeud, noeud, libelleDe, courtDe, chemin, ids, aEnfants: () => false, annee, annees, graphe, noeudDe, lignes, absentes, total, valeurDe, repartition };
}
