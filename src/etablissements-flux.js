// Périmètre « Établissements » (version 0.90) : comment les établissements de
// santé sont payés, en euros. Une vue à part, comme « Pathologies » : son propre
// graphe, sans offreurs ni destinations.
//
//   financeur → secteur tarifaire (ex-DG, ex-OQN) → activité (MCO, SMR,
//   psychiatrie…) → mode de financement (tarifs des séjours, dotations…)
//
// Mêmes montants que la famille « Établissements de santé » de la CSBM : chaque
// mode de financement de chaque type d'établissement (data/consommation.json,
// modes_remuneration), financeur par financeur, est rangé dans un secteur, une
// activité et un mode plus large, « regle » (data/nomenclature.json, « etablissements_flux »).
//
// Module pur, sans dépendance au navigateur.

import { combiner, provenance } from './statut.js';

export const PERIMETRE = 'etablissements';
export const PREFIXES = { financeur: 'hfin.', tarif: 'tar.', activite: 'act.', regle: 'reg.' };
export const GENRES = ['financeur', 'tarif', 'activite', 'regle'];
const SEUIL = 1e-9;

// FIN_DETAIL, FINANCEURS : nomenclatures du modèle (libellés et couleurs des financeurs).
export function creerEtablissements(donnees, { FINANCEURS, FIN_DETAIL }) {
  const T = (donnees.nomenclature || {}).etablissements_flux, R = (donnees.consommation || {}).modes_remuneration;
  if (!T || !R) return null;
  const groupes = Object.fromEntries(R.groupes.map(g => [g.offreur, g]));
  if (T.secteurs.some(s => s.offreurs.some(o => !groupes[o]))) return null;

  const NOEUDS = {};
  const ajouter = (genre, liste) => liste.forEach((x, i) => { const id = PREFIXES[genre] + x.id; NOEUDS[id] = { ...x, id, cle: x.id, genre, rang: i }; });
  ajouter('financeur', T.financeurs.map(f => { const x = [...FIN_DETAIL, ...FINANCEURS].find(y => y.id === f.id); return { ...f, libelle: f.libelle || x.label, court: f.court || x.short, couleur: x.color }; }));
  ajouter('tarif', T.secteurs);
  ajouter('activite', T.activites);
  ajouter('regle', T.regles);
  const estNoeud = id => !!(id && Object.hasOwn(NOEUDS, id));
  const annees = () => Object.keys(groupes[T.secteurs[0].offreurs[0]].modes[0].financement.par_annee).map(Number).sort((a, b) => a - b);
  const annee = a => (annees().includes(+a) ? +a : annees()[annees().length - 1]);

  // Lignes de l'année : [{ financeur, tarif, activite, regle, valeur, prov, source, offreur, mode }].
  const memo = {};
  function lignes(anneeDemandee) {
    const a = annee(anneeDemandee);
    if (memo[a]) return memo[a];
    const r = [];
    for (const s of T.secteurs) for (const o of s.offreurs) for (const m of groupes[o].modes) {
      const range = s.modes[m.id];
      if (!range) throw new Error(`Établissements : mode ${o}.${m.id} sans activité ni règle`);
      const [activite, regle] = range;
      for (const [f, valeur] of Object.entries(m.financement.par_annee[a] || {})) {
        if (valeur > SEUIL) r.push({ financeur: PREFIXES.financeur + f, tarif: PREFIXES.tarif + s.id, activite: PREFIXES.activite + activite, regle: PREFIXES.regle + regle, valeur, prov: provenance(m.financement), poste: m.regle === 'poste', source: m.financement.source, offreur: o, mode: m.id });
      }
    }
    return (memo[a] = r);
  }
  const touche = (l, id) => !id || GENRES.some(g => l[g] === id);
  const somme = L => L.reduce((t, l) => t + l.valeur, 0);
  // modes des cliniques publiés par la DREES (« poste ») : seul leur partage entre complémentaires et ménages est estimé
  // (version 0.96) ; tous financeurs confondus, ou pour un autre financeur, le montant est celui de la source
  const PARTAGES = [PREFIXES.financeur + 'amc', PREFIXES.financeur + 'menages'];
  const provLigne = (l, financeur) => (l.poste && l.prov.statut === 'estime' && !PARTAGES.includes(financeur) ? { ...l.prov, statut: 'calcule' } : l.prov);
  const prov = (L, financeur = null) => combiner(...L.map(l => provLigne(l, financeur)));
  // un financeur, un secteur, ou les deux ensemble : montants publiés par la DREES (soins hospitaliers publics et
  // privés, par financeur), sommes « calculées » ; seul le partage entre activités et règles est estimé
  const publie = (...choisis) => choisis.every(id => !id || ['financeur', 'tarif'].includes(NOEUDS[id].genre));
  const provTotal = L => ({ ...prov(L), statut: 'calcule' });
  const total = a => somme(lignes(a));
  const valeurDe = (id, a) => somme(lignes(a).filter(l => touche(l, id)));

  function noeud(id, value, order, p) {
    const n = NOEUDS[id];
    return { id, label: n.libelle, court: n.court, kind: 'etablissement', genre: n.genre, col: GENRES.indexOf(n.genre), value, order, blockOrder: 0, prov: p, color: n.couleur };
  }
  // Graphe de la vue ; zoom, filtres ({ genre: bloc }, version 0.91, src/filtres-vues.js) : seuls les flux qui
  // passent par tous les blocs choisis.
  function graphe(anneeDemandee, { zoom = null, filtres = {} } = {}) {
    const choisis = [zoom, ...Object.values(filtres)].filter(Boolean);
    const a = annee(anneeDemandee), L = lignes(a).filter(l => choisis.every(id => touche(l, id))), publies = publie(...choisis), fin = choisis.find(id => NOEUDS[id].genre === 'financeur') || null;
    const nodes = {}, flux = new Map();
    for (const g of GENRES) {
      [...new Set(L.map(l => l[g]))].sort((x, y) => NOEUDS[x].rang - NOEUDS[y].rang).forEach((id, i) => {
        const ls = L.filter(l => l[g] === id);
        nodes[id] = noeud(id, somme(ls), i, publies && (g === 'financeur' || g === 'tarif') ? provTotal(ls) : prov(ls, g === 'financeur' ? id : fin));
      });
    }
    // un flux par secteur : la couleur du secteur se suit jusqu'au mode de financement
    for (const l of L) for (let i = 0; i < GENRES.length - 1; i++) {
      const x = l[GENRES[i]], y = l[GENRES[i + 1]], cle = [x, y, l.tarif].join('>');
      const f = flux.get(cle) || { a: x, b: y, value: 0, financeur: null, group: null, kind: 'etablissement', tarif: l.tarif, prov: i === 0 && publies ? provTotal([l]) : provLigne(l, i === 0 ? l.financeur : fin) };
      f.value += l.valeur;
      f.prov = i === 0 && publies ? provTotal([l]) : combiner(f.prov, provLigne(l, i === 0 ? l.financeur : fin));
      flux.set(cle, f);
    }
    return { nodes, links: [...flux.values()], year: a, total: somme(L), totalPerimetre: total(a), filtre: choisis.length > 0, etablissements: true };
  }
  // Nœud d'un bloc, même absent du dessin ; null sans montant cette année-là.
  function noeudDe(id, anneeDemandee) {
    if (!estNoeud(id)) return null;
    const ls = lignes(anneeDemandee).filter(l => touche(l, id));
    return ls.length ? noeud(id, somme(ls), 0, publie(id) ? provTotal(ls) : prov(ls, NOEUDS[id].genre === 'financeur' ? id : null)) : null;
  }
  // Répartition d'un bloc entre les blocs d'une autre colonne : [{ id, label, valeur, part }].
  function repartition(id, a, genre) {
    const ls = lignes(a).filter(l => touche(l, id)), t = somme(ls), r = {};
    for (const l of ls) r[l[genre]] = (r[l[genre]] || 0) + l.valeur;
    return Object.entries(r).sort((x, y) => NOEUDS[x[0]].rang - NOEUDS[y[0]].rang).map(([k, v]) => ({ id: k, label: NOEUDS[k].court, valeur: v, part: v / t }));
  }

  return {
    donnees: T, estNoeud, noeud: id => NOEUDS[id] || null, ids: () => Object.keys(NOEUDS), aEnfants: () => false,
    libelleDe: id => (NOEUDS[id] || {}).libelle || id, courtDe: id => (NOEUDS[id] || {}).court || id, chemin: id => (NOEUDS[id] ? [{ id, libelle: NOEUDS[id].libelle }] : []),
    // filtres (src/filtres-vues.js) : une colonne par genre, sans niveaux
    colonneDeFiltre: id => (NOEUDS[id] || {}).genre || null, racinesDeFiltre: genre => Object.keys(NOEUDS).filter(id => NOEUDS[id].genre === genre), enfantsDeFiltre: () => [],
    annee, annees, lignes, graphe, noeudDe, repartition, total, valeurDe,
  };
}
