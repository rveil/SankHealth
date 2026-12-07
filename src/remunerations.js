// Modes de rémunération des offreurs de soins (version 0.15.0).
//
// Dans la vue isolée d'un offreur (type d'offreur de niveau 1, ou famille qui
// n'en compte qu'un), la commande « Par mode de
// rémunération » insère une colonne entre les financeurs et l'offreur :
// chaque flux financeur → offreur passe par les modes qui le composent
// (honoraires, forfaits et contrats, prise en charge des cotisations, séjours,
// produits en sus…). Les modes et leur financement, par année et par financeur
// détaillé, sont dans consommation.json (modes_remuneration), écrits par
// outils/importer-remunerations.mjs ; ils totalisent l'offreur, financeur par
// financeur. Rien ne change dans les autres vues.
//
// Insertion dans un graphe (avant la ventilation des financeurs, qui lit le
// détail de chaque flux) : pour chaque flux f → t vers un nœud t qui représente
// l'offreur (l'offreur, ses membres, ou sa famille), et chaque mode m,
//   f → m  reçoit  Σ_c détail(c) × financement(m, c) / financement(offreur, c)
//   m → t  reçoit  la même quantité,
// c parcourant les financeurs détaillés du flux. Les deux colonnes se
// conservent : ce qui sort d'un financeur vers l'offreur est inchangé, ce qui
// entre dans chaque mode égale son financement, ce qui entre dans chaque nœud
// t est inchangé. Le modèle sait aussi insérer les modes devant les membres
// de niveau 2 d'un offreur (la part de chaque mode dans un membre suit alors
// la part du membre dans chaque financeur : hypothèse, statut estimé), mais la
// vue ne le propose pas : un mode et une composante (l'imagerie, par exemple)
// peuvent se recouvrir, et le prorata les mêlerait. « Par mode » et
// « Détailler » sont exclusifs (src/vue.js, src/etat.js).
//
// Les modes forment la colonne 0,5 du graphe (mise-en-page.js la place entre
// financeurs et offreurs) ; leur identifiant est « mode.<offreur>.<mode> ».
//
// Sans dépendance au navigateur.

import { provenance, combiner, HYPOTHESE } from './statut.js';

export const PREFIXE_MODE = 'mode.';
export const COLONNE_MODES = 0.5;
const SEUIL_FLUX = 1e-9;

const somme = (o, cles) => (cles || Object.keys(o || {})).reduce((s, k) => s + ((o && o[k]) || 0), 0);

// M : nomenclatures du modèle (FINANCEURS, AGG_ACTEUR_MAP, ACTEURS) ; N : niveaux.
export function creerModes(donnees, M, N) {
  const C = donnees.consommation;
  const R = C.modes_remuneration || { groupes: [], lacunes: [] };
  const offreurs = Object.fromEntries(C.offreurs.map(o => [o.id, o]));
  const GROUPES = {}, MODES = {}, LACUNES = {};
  for (const g of R.groupes) {
    if (!offreurs[g.offreur]) continue;
    GROUPES[g.offreur] = g;
    g.modes.forEach((m, i) => {
      const id = PREFIXE_MODE + g.offreur + '.' + m.id;
      MODES[id] = { ...m, id, cle: m.id, parent: g.offreur, rang: i };
    });
  }
  for (const l of R.lacunes || []) for (const o of l.offreurs) LACUNES[o] = l.motif;

  const estMode = id => typeof id === 'string' && !!MODES[id];
  const mode = id => MODES[id] || null;
  const aModes = id => !!GROUPES[id];
  const groupe = id => GROUPES[id] || null;
  const lacune = id => LACUNES[id] || null;
  const offreursDeFamille = f => Object.keys(M.AGG_ACTEUR_MAP).filter(id => M.AGG_ACTEUR_MAP[id] === f);

  // Offreur dont les modes s'appliquent à l'entité (offreur, mode, famille
  // d'un seul offreur), ou null ; pas un membre de niveau 2 (voir plus haut).
  function offreurDe(id) {
    if (!id) return null;
    if (MODES[id]) return MODES[id].parent;
    if (N && N.estMembre(id)) return null;
    if (offreurs[id]) return aModes(id) ? id : null;
    const os = offreursDeFamille(id);
    return os.length === 1 && aModes(os[0]) ? os[0] : null;
  }
  // La commande est-elle proposée pour cette entité et ce périmètre ?
  const modesPossibles = (id, perimetre = 'csbm') => perimetre !== 'ondam' && !!offreurDe(id);

  // Modes d'un offreur pour une année : [{ id, libelle, court, groupe, financement, valeur, prov, methode, … }].
  function modesAnnee(offreurId, annee) {
    const g = GROUPES[offreurId];
    if (!g) return null;
    const liste = [];
    for (const m of g.modes) {
      const f = m.financement.par_annee[annee];
      if (!f) return null;
      const id = PREFIXE_MODE + offreurId + '.' + m.id;
      liste.push({ ...MODES[id], financement: f, valeur: somme(f), prov: provenance(m.financement), methode: m.financement.methode || null, reference: m.financement.reference, source: m.financement.source });
    }
    return liste;
  }

  // Nœuds d'un graphe qui représentent l'offreur : lui-même, ses membres, ou sa
  // famille quand elle n'en compte qu'un.
  function cibles(graphe, offreurId) {
    if (graphe.nodes[offreurId]) return [offreurId];
    const membres = Object.values(graphe.nodes).filter(n => n.membreDe === offreurId).map(n => n.id);
    if (membres.length) return membres;
    const f = M.AGG_ACTEUR_MAP[offreurId];
    return f && graphe.nodes[f] && offreursDeFamille(f).length === 1 ? [f] : [];
  }

  // Insère la colonne des modes de offreurId dans le graphe (modifié en place).
  function insererModes(graphe, offreurId, annee) {
    const liste = modesAnnee(offreurId, annee);
    const o = offreurs[offreurId];
    const fo = o && o.financement.par_annee[annee];
    const ts = cibles(graphe, offreurId);
    if (!liste || !fo || !ts.length) return graphe;
    const T = new Set(ts);
    const composantes = id => { const f = M.FINANCEURS.find(x => x.id === id); return f ? f.composantes : [id]; };
    const entrants = graphe.links.filter(l => T.has(l.b) && graphe.nodes[l.a] && graphe.nodes[l.a].kind === 'financeur');
    if (!entrants.length) return graphe;
    // provenance des nœuds cibles : celle de leur financement, inchangée par l'insertion
    for (const t of ts) {
      const n = graphe.nodes[t];
      if (!n.prov) n.prov = combiner(...entrants.filter(l => l.b === t).map(l => l.prov));
    }
    const membres = ts.length > 1 || graphe.nodes[ts[0]].membreDe;
    const versModes = {}, depuisModes = {};
    const valeurs = Object.fromEntries(liste.map(m => [m.id, 0]));
    for (const l of entrants) {
      const detail = l.detail || Object.fromEntries(composantes(l.a).map(c => [c, fo[c] ? l.value * fo[c] / somme(fo, composantes(l.a)) : 0]));
      let distribue = 0;
      liste.forEach((m, i) => {
        const det = Object.fromEntries(Object.entries(detail).map(([c, x]) => [c, fo[c] ? x * (m.financement[c] || 0) / fo[c] : 0]));
        // le dernier mode reçoit le reste du flux, pour une somme exacte
        let v = i === liste.length - 1 ? l.value - distribue : somme(det);
        if (v < 0) v = 0;
        distribue += v;
        if (!(v > SEUIL_FLUX)) return;
        valeurs[m.id] += v;
        const k1 = l.a + '>' + m.id;
        const a = versModes[k1] || (versModes[k1] = { a: l.a, b: m.id, value: 0, financeur: l.financeur, group: null, kind: 'fin', prov: m.prov, detail: {} });
        a.value += v;
        for (const c in det) a.detail[c] = (a.detail[c] || 0) + det[c];
        if (l.bas != null) { a.bas = (a.bas || 0) + l.bas * v / l.value; a.haut = (a.haut || 0) + l.haut * v / l.value; }
        const k2 = m.id + '>' + l.b;
        const b = depuisModes[k2] || (depuisModes[k2] = { a: m.id, b: l.b, value: 0, _fin: {}, group: null, kind: 'fin', prov: membres ? combiner(m.prov, l.prov, HYPOTHESE) : m.prov, modeDe: offreurId });
        b.value += v;
        b._fin[l.financeur] = (b._fin[l.financeur] || 0) + v;
      });
    }
    const liensModes = Object.values(depuisModes).map(({ _fin, ...b }) => ({ ...b, financeur: Object.keys(_fin).sort((x, y) => _fin[y] - _fin[x])[0] }));
    graphe.links = [...graphe.links.filter(l => !entrants.includes(l)), ...Object.values(versModes), ...liensModes];
    const P = graphe.nodes[ts[0]];
    liste.forEach((m, i) => {
      if (!(valeurs[m.id] > SEUIL_FLUX)) return;
      graphe.nodes[m.id] = {
        id: m.id, label: m.libelle, court: m.court, kind: 'mode', col: COLONNE_MODES, cat: P.cat, groupe: m.groupe,
        value: valeurs[m.id], order: i, blockOrder: 0, modeDe: offreurId,
      };
    });
    graphe.modes = offreurId;
    return graphe;
  }

  // Fil d'Ariane d'un mode : celui de son offreur, puis le mode.
  function chemin(id) {
    if (!MODES[id]) return N ? N.chemin(id) : [];
    const m = MODES[id];
    return [...(N ? N.chemin(m.parent) : []), { id, libelle: m.court || m.libelle, niveau: 'mode' }];
  }

  return { GROUPES, MODES, LACUNES, estMode, mode, aModes, groupe, lacune, offreurDe, modesPossibles, modesAnnee, insererModes, cibles, chemin };
}
