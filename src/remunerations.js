// Modes de paiement des offreurs de soins (version 0.15.0).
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
// Groupes communs (version 0.90) : la commande vaut aussi pour la famille des
// établissements et pour les hôpitaux publics, blocs de plusieurs offreurs. Une
// liste commune (data/nomenclature.json, « modes_communs ») range les modes de
// chaque offreur ; le montant d'un mode commun est la somme des leurs, offreur
// par offreur et financeur par financeur. Dans le zoom, les flux des modes
// vont aux blocs affichés, chacun avec les siens.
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

  // Groupes communs : { entite, offreurs, modes: [{ id, libelle, court, groupe, description, de: [modes des offreurs] }] },
  // ou, sans liste (« modes » absent), les modes que ses offreurs ont en commun.
  const COMMUNS = {};
  const statutLePlusFaible = l => (['estime', 'calcule', 'officiel'].find(s => l.some(x => x === s)) || 'estime');
  const additionner = l => l.reduce((t, f) => { for (const [k, v] of Object.entries(f || {})) t[k] = (t[k] || 0) + v; return t; }, {});
  for (const g of (donnees.nomenclature && donnees.nomenclature.modes_communs) || []) {
    const membres = g.offreurs.filter(o => GROUPES[o]);
    if (membres.length !== g.offreurs.length) continue;
    const gabarits = g.modes || GROUPES[membres[0]].modes.map(m => ({ id: m.id, libelle: m.libelle, court: m.court, groupe: m.groupe, description: m.description, de: [m.id] }));
    const parOffreur = {};
    // un mode qui est une activité (établissements) prend son nom et sa définition au périmètre « Établissements » :
    // un seul texte pour les deux vues (décision de l'auteur, 0.90)
    const activites = ((donnees.nomenclature.etablissements_flux || {}).activites) || [];
    const modes = gabarits.map(({ de, activite, ...g0 }) => {
      const x = activite ? activites.find(y => y.id === activite) : null, m = x ? { ...g0, libelle: x.libelle, court: x.court, description: x.definition } : g0;
      const sources = membres.flatMap(o => GROUPES[o].modes.filter(x => de.includes(x.id)).map(x => ({ o, x })));
      for (const { o, x } of sources) (parOffreur[o] = parOffreur[o] || {})[x.id] = m.id;
      const annees = Object.keys(sources[0].x.financement.par_annee);
      const f0 = sources[0].x.financement;
      return { ...m, financement: {
        par_annee: Object.fromEntries(annees.map(a => [a, additionner(sources.map(({ x }) => x.financement.par_annee[a]))])),
        unite: f0.unite, statut: statutLePlusFaible(sources.map(({ x }) => x.financement.statut)), source: f0.source,
        reference: [...new Set(sources.map(({ x }) => x.financement.reference))].join(' ; '),
        date_controle: sources.map(({ x }) => x.financement.date_controle).sort()[0] || null,
        methode: g.methode,
      } };
    });
    GROUPES[g.entite] = { offreur: g.entite, libelle: g.libelle, titre: g.titre || null, singulier: g.singulier || null, reference: modes[0].financement.reference, modes, commun: true, ecart_champ: (GROUPES[membres[0]] || {}).ecart_champ };
    COMMUNS[g.entite] = { offreurs: membres, parOffreur };
    modes.forEach((m, i) => { const id = PREFIXE_MODE + g.entite + '.' + m.id; MODES[id] = { ...m, id, cle: m.id, parent: g.entite, rang: i }; });
  }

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
    if (COMMUNS[id]) return id;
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

  // Parts à ventiler : { ts, liste, fo } pour chaque groupe de nœuds du graphe et ses modes (id, financement
  // de l'année, prov, rang). Un offreur : une part. Un groupe commun : une par offreur affiché, ou par bloc
  // qui en réunit plusieurs (sommes).
  function partsDuGraphe(graphe, offreurId, annee) {
    const finDe = o => offreurs[o] && offreurs[o].financement.par_annee[annee];
    if (!COMMUNS[offreurId]) {
      const liste = modesAnnee(offreurId, annee), fo = finDe(offreurId), ts = cibles(graphe, offreurId);
      return liste && fo && ts.length ? [{ ts, liste, fo }] : [];
    }
    const { offreurs: os, parOffreur } = COMMUNS[offreurId];
    const commun = (o, m) => PREFIXE_MODE + offreurId + '.' + parOffreur[o][m.cle];
    const listeDe = groupe => {
      const r = {};
      for (const o of groupe) for (const m of modesAnnee(o, annee) || []) {
        const id = commun(o, m), x = r[id] || (r[id] = { ...MODES[id], financement: {}, provs: [] });
        x.financement = additionner([x.financement, m.financement]);
        x.provs.push(m.prov);
      }
      return Object.values(r).sort((x, y) => x.rang - y.rang).map(({ provs, ...x }) => ({ ...x, prov: combiner(...provs), valeur: somme(x.financement) }));
    };
    const blocDe = o => M.AGG_ACTEUR_MAP[o];
    const parts = [], vus = new Set();
    for (const o of os) {
      if (vus.has(o)) continue;
      // bloc affiché à la place de ses offreurs : somme de ceux du groupe
      const bloc = !graphe.nodes[o] && graphe.nodes[blocDe(o)] ? blocDe(o) : null;
      const groupe = bloc ? os.filter(x => blocDe(x) === bloc) : [o];
      groupe.forEach(x => vus.add(x));
      const ts = bloc ? [bloc] : cibles(graphe, o);
      const fins = groupe.map(finDe);
      if (ts.length && fins.every(Boolean)) parts.push({ ts, liste: listeDe(groupe), fo: additionner(fins) });
    }
    return parts;
  }

  // Insère la colonne des modes de offreurId dans le graphe (modifié en place).
  function insererModes(graphe, offreurId, annee) {
    const parts = partsDuGraphe(graphe, offreurId, annee);
    const composantes = id => { const f = M.FINANCEURS.find(x => x.id === id); return f ? f.composantes : [id]; };
    const versModes = {}, depuisModes = {}, valeurs = {}, info = {};
    const remplaces = new Set();
    let P = null;
    for (const { ts, liste, fo } of parts) {
      const T = new Set(ts);
      const entrants = graphe.links.filter(l => T.has(l.b) && graphe.nodes[l.a] && graphe.nodes[l.a].kind === 'financeur');
      if (!entrants.length) continue;
      P = P || graphe.nodes[ts[0]];
      // provenance des nœuds cibles : celle de leur financement, inchangée par l'insertion
      for (const t of ts) {
        const n = graphe.nodes[t];
        if (!n.prov) n.prov = combiner(...entrants.filter(l => l.b === t).map(l => l.prov));
      }
      const membres = ts.length > 1 || graphe.nodes[ts[0]].membreDe;
      liste.forEach(m => { info[m.id] = info[m.id] || m; });
      for (const l of entrants) {
        remplaces.add(l);
        const detail = l.detail || Object.fromEntries(composantes(l.a).map(c => [c, fo[c] ? l.value * fo[c] / somme(fo, composantes(l.a)) : 0]));
        let distribue = 0;
        liste.forEach((m, i) => {
          const det = Object.fromEntries(Object.entries(detail).map(([c, x]) => [c, fo[c] ? x * (m.financement[c] || 0) / fo[c] : 0]));
          // le dernier mode reçoit le reste du flux, pour une somme exacte
          let v = i === liste.length - 1 ? l.value - distribue : somme(det);
          if (v < 0) v = 0;
          distribue += v;
          if (!(v > SEUIL_FLUX)) return;
          valeurs[m.id] = (valeurs[m.id] || 0) + v;
          const k1 = l.a + '>' + m.id;
          const a = versModes[k1] || (versModes[k1] = { a: l.a, b: m.id, value: 0, financeur: l.financeur, group: null, kind: 'fin', prov: m.prov, detail: {} });
          a.value += v;
          if (a.prov !== m.prov) a.prov = combiner(a.prov, m.prov);
          for (const c in det) a.detail[c] = (a.detail[c] || 0) + det[c];
          if (l.bas != null) { a.bas = (a.bas || 0) + l.bas * v / l.value; a.haut = (a.haut || 0) + l.haut * v / l.value; }
          const k2 = m.id + '>' + l.b;
          const b = depuisModes[k2] || (depuisModes[k2] = { a: m.id, b: l.b, value: 0, _fin: {}, group: null, kind: 'fin', prov: membres ? combiner(m.prov, l.prov, HYPOTHESE) : m.prov, modeDe: offreurId });
          b.value += v;
          b._fin[l.financeur] = (b._fin[l.financeur] || 0) + v;
        });
      }
    }
    if (!remplaces.size) return graphe;
    const liensModes = Object.values(depuisModes).map(({ _fin, ...b }) => ({ ...b, financeur: Object.keys(_fin).sort((x, y) => _fin[y] - _fin[x])[0] }));
    graphe.links = [...graphe.links.filter(l => !remplaces.has(l)), ...Object.values(versModes), ...liensModes];
    Object.values(info).sort((x, y) => x.rang - y.rang).forEach((m, i) => {
      if (!(valeurs[m.id] > SEUIL_FLUX)) return;
      graphe.nodes[m.id] = {
        id: m.id, label: m.libelle, court: m.court, kind: 'mode', col: COLONNE_MODES, cat: P.cat, groupe: m.groupe,
        value: valeurs[m.id], order: i, blockOrder: 0, modeDe: offreurId,
      };
    });
    graphe.modes = offreurId;
    if (GROUPES[offreurId].titre) graphe.titreModes = GROUPES[offreurId].titre;
    return graphe;
  }

  // Fil d'Ariane d'un mode : celui de son offreur, puis le mode.
  function chemin(id) {
    if (!MODES[id]) return N ? N.chemin(id) : [];
    const m = MODES[id];
    return [...(N ? N.chemin(m.parent) : []), { id, libelle: m.court || m.libelle, niveau: 'mode' }];
  }

  return { GROUPES, MODES, LACUNES, COMMUNS, estMode, mode, aModes, groupe, lacune, offreurDe, modesPossibles, modesAnnee, insererModes, cibles, chemin };
}
