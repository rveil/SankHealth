// Périmètre « Professions » (version 0.75.0, lot 1) : affectation des
// destinations « Salaires » et « Revenus libéraux » du bloc d'emploi des
// ressources aux professions (data/professions.json).
//
// Chaque flux d'un offreur (ou d'un intermédiaire) vers une destination de
// salaires ou de revenus est affecté à une ou plusieurs sous-professions par la
// première règle qui s'applique : directement (« sous ») ou par une clé de
// répartition estimée (« cle »). Les montants sont ceux du diagramme de la
// CSBM : la somme des professions égale, année par année, celle des
// destinations « Salaires » et « Revenus libéraux ».

import { anneeStructure } from './annee-structure.js';

export const PERIMETRE = 'professions';
export const FAMILLES_REMUNERATION = ['salaires', 'revenus'];

export function creerProfessions(donnees) {
  const P = donnees.professions;
  if (!P) return null;
  const PROFESSIONS = [...P.professions].sort((a, b) => a.ordre - b.ordre);
  const SOUS = P.sous_professions;
  const sousParId = Object.fromEntries(SOUS.map(s => [s.id, s]));
  const professionParId = Object.fromEntries(PROFESSIONS.map(p => [p.id, p]));
  const familleDe = Object.fromEntries(donnees.emploi.destinations.map(d => [d.id, d.famille]));
  const estRemuneration = dest => FAMILLES_REMUNERATION.includes(familleDe[dest]);

  // Parts d'un flux (de → destination) par sous-profession : [{ sous, part }].
  // Clé de répartition : celle de l'année dont la structure est utilisée (version 0.93).
  const valeursCle = (cle, annee) => { const c = P.cles[cle], x = annee != null && c.autres_annees && c.autres_annees[anneeStructure(donnees, annee)]; return (x || c).valeurs; };
  function affecter(de, dest, annee = null) {
    const r = P.regles.find(x => x.destination === dest && (!x.offreurs || x.offreurs.includes(de)));
    if (!r) return null;
    if (r.sous) return [{ sous: r.sous, part: 1 }];
    return Object.entries(valeursCle(r.cle, annee)).map(([sous, part]) => ({ sous, part }));
  }

  // Flux d'un graphe du modèle (destinations détaillées) vers les
  // sous-professions : [{ de, sous, profession, statut, value }]. Les flux de
  // rémunération sans règle sont renvoyés à part (« sansRegle »).
  function flux(graphe) {
    const res = [], sansRegle = [];
    for (const l of graphe.links) {
      if (!estRemuneration(l.b)) continue;
      const parts = affecter(l.a, l.b, graphe.year);
      if (!parts) { sansRegle.push(l); continue; }
      for (const { sous, part } of parts) {
        const s = sousParId[sous];
        res.push({ de: l.a, destination: l.b, sous, profession: s.profession, exercice: s.exercice, value: l.value * part });
      }
    }
    return { flux: res, sansRegle };
  }

  // Totaux par clé (« profession », « sous », « exercice ») d'une liste de flux.
  const totaux = (liste, cle = 'profession') => liste.reduce((t, f) => ({ ...t, [f[cle]]: (t[f[cle]] || 0) + f.value }), {});

  return { PROFESSIONS, SOUS, sousParId, professionParId, affecter, flux, totaux, estRemuneration, reperes: P.reperes || {}, cles: P.cles };
}

// ---- Graphe du périmètre « Professions » (version 0.75.0, lot 2) ----
// Identifiants des nœuds de la colonne : « met_<profession> », zoom en
// « met_<profession>@salarie » / « @liberal », puis « met_<sous-profession> » ;
// vue restreinte aux rémunérations (décision de l'auteur) : les autres emplois
// des ressources ne sont pas montrés, l'amont est réduit au prorata et le total
// du diagramme est celui des professions (Salaires + Revenus libéraux de la CSBM).
export const PREFIXE = 'met_';
// Offreurs qui vendent des biens médicaux (voir transformerGraphe).
export const VENTES = ['pharmacies', 'opticiens', 'audio', 'distrib_dm'];
export const EXERCICES = ['salarie', 'liberal'];
// colonne détaillée (version 0.88) : sous l'accolade de son métier, un bloc ne répète pas le nom du métier
const DANS_METIER = { salarie: 'Salariés', liberal: 'Libéraux', as_hospitaliers: 'Hospitaliers', as_cliniques: 'Cliniques', adm_hospitaliers: 'Hospitaliers', adm_cliniques: 'Cliniques', adm_cabinets: 'Cabinets' };
const LIB_EXERCICE = { salarie: 'salariés', liberal: 'libéraux' };

export function creerMetiers(donnees, combiner) {
  const M = creerProfessions(donnees);
  if (!M) return null;
  const { PROFESSIONS, SOUS, sousParId, professionParId, affecter, estRemuneration } = M;
  const parseId = id => {
    if (typeof id !== 'string' || !id.startsWith(PREFIXE)) return null;
    const nu = id.slice(PREFIXE.length);
    const [p, ex] = nu.split('@');
    if (ex && professionParId[p] && EXERCICES.includes(ex) && SOUS.some(s => s.profession === p && s.exercice === ex)) return { type: 'exercice', profession: p, exercice: ex };
    if (professionParId[nu]) return { type: 'profession', profession: nu };
    if (sousParId[nu]) return { type: 'sous', profession: sousParId[nu].profession, exercice: sousParId[nu].exercice, sous: nu };
    return null;
  };
  const estNoeud = id => !!parseId(id);
  const libelle = id => {
    const x = parseId(id);
    if (!x) return id;
    if (x.type === 'profession') return professionParId[x.profession].libelle;
    if (x.type === 'exercice') return `${professionParId[x.profession].libelle} : ${LIB_EXERCICE[x.exercice]}`;
    return sousParId[x.sous].libelle;
  };
  const court = id => {
    const x = parseId(id);
    if (x && x.type === 'profession') return professionParId[x.profession].court;
    if (x && x.type === 'exercice') return `${professionParId[x.profession].court} : ${LIB_EXERCICE[x.exercice]}`;
    return libelle(id);
  };
  // Exercices d'une profession (salarié, libéral) qui ont des sous-professions.
  const exercicesDe = p => EXERCICES.filter(ex => SOUS.some(s => s.profession === p && s.exercice === ex));
  const sousDe = (p, ex) => SOUS.filter(s => s.profession === p && s.exercice === ex).map(s => PREFIXE + s.id);
  // Parent d'un nœud de la colonne (zoom inverse) : sous → exercice → profession ;
  // une profession d'un seul exercice n'a pas de niveau « exercice ».
  const parentDe = id => {
    const x = parseId(id);
    if (!x) return null;
    if (x.type === 'sous') return exercicesDe(x.profession).length > 1 ? `${PREFIXE}${x.profession}@${x.exercice}` : PREFIXE + x.profession;
    if (x.type === 'exercice') return PREFIXE + x.profession;
    return null;
  };
  // Enfants (zoom) : profession → ses exercices (ou, s'il n'y en a qu'un, ses
  // sous-professions) ; exercice → ses sous-professions.
  const enfantsDe = id => {
    const x = parseId(id);
    if (!x) return [];
    if (x.type === 'profession') {
      const ex = exercicesDe(x.profession);
      return ex.length > 1 ? ex.map(e => `${PREFIXE}${x.profession}@${e}`) : sousDe(x.profession, ex[0]);
    }
    if (x.type === 'exercice') return sousDe(x.profession, x.exercice);
    return [];
  };
  const decomposable = id => enfantsDe(id).length > 1;
  // Nœud affiché pour une sous-profession, selon le zoom.
  function cible(sousId, zoom) {
    const s = sousParId[sousId], z = zoom ? parseId(zoom) : null;
    if (z && z.profession === s.profession) {
      if (z.type === 'profession') return exercicesDe(s.profession).length > 1 ? `${PREFIXE}${s.profession}@${s.exercice}` : PREFIXE + s.id;
      if ((z.type === 'exercice' || z.type === 'sous') && z.exercice === s.exercice) return PREFIXE + s.id;
      return `${PREFIXE}${s.profession}@${s.exercice}`;
    }
    return PREFIXE + s.profession;
  }
  const ordreProf = Object.fromEntries(PROFESSIONS.map(p => [p.id, p.ordre]));
  const ordreSous = Object.fromEntries(SOUS.map((s, i) => [s.id, i]));
  function noeud(id) {
    const x = parseId(id);
    const base = { id, label: libelle(id), court: court(id), kind: 'dest', col: 3, value: 0, metier: x, metierCourt: professionParId[x.profession].court, metierLibelle: professionParId[x.profession].libelle, dansMetier: DANS_METIER[x.type === 'exercice' ? x.exercice : x.sous] || null };
    const o = ordreProf[x.profession] * 100;
    if (x.type === 'profession') return { ...base, group: 'metiers', order: o };
    if (x.type === 'exercice') return { ...base, group: x.exercice === 'salarie' ? 'salaires' : 'revenus', order: o + (x.exercice === 'salarie' ? 1 : 50) };
    return { ...base, group: x.exercice === 'salarie' ? 'salaires' : 'revenus', order: o + (x.exercice === 'salarie' ? 1 : 50) + ordreSous[x.sous] / 100 };
  }

  // Remplace, dans un graphe aux destinations détaillées, les destinations par
  // les nœuds de la colonne des professions. Les flux sont agrégés par couple
  // (source, nœud) ; la provenance d'un flux réparti par une clé estimée est
  // estimée ; les fourchettes des flux suivent la part affectée.
  // detail (version 0.80.0, titre de la colonne des métiers) : hors zoom, chaque métier cède la
  // place à ses enfants (modes d'exercice, ou sous-professions), comme s'il était zoomé.
  function transformerGraphe(base, { zoom = null, detail = false } = {}) {
    const z = zoom && estNoeud(zoom) ? zoom : null;
    const avant = base.links.map(l => ({ a: l.a, value: l.value }));
    const liens = new Map();
    const nodes = Object.fromEntries(Object.entries(base.nodes).filter(([, n]) => n.kind !== 'dest'));
    const ajouter = (l, vers, part, prov, provRemuneration) => {
      if (!nodes[vers]) nodes[vers] = noeud(vers);
      const k = l.a + '→' + vers;
      const v = l.value * part;
      const x = liens.get(k);
      if (x) {
        x.value += v;
        if (l.bas != null && x.bas != null) { x.bas += l.bas * part; x.haut += l.haut * part; } else { delete x.bas; delete x.haut; }
        x.prov = combiner(x.prov, prov);
        x.provRemuneration = combiner(x.provRemuneration, provRemuneration);
        if (l.estime != null) x.estime += l.estime * part;
      } else {
        const n = { ...l, b: vers, value: v, group: nodes[vers].group, prov, provRemuneration };
        delete n.detail;
        if (l.estime != null) n.estime = l.estime * part; // src/fiabilite.js
        if (l.bas != null) { n.bas = l.bas * part; n.haut = l.haut * part; }
        liens.set(k, n);
      }
    };
    const autres = [];
    for (const l of base.links) {
      const d = base.nodes[l.b];
      if (!d || d.kind !== 'dest') { autres.push(l); continue; }
      // vue restreinte (décision de l'auteur, version 0.75.0) : seules les rémunérations restent
      if (!estRemuneration(l.b)) continue;
      const parts = affecter(l.a, l.b, base.year);
      if (!parts) throw new Error(`Flux de rémunération sans règle : ${l.a} → ${l.b}`);
      const r = donnees.professions.regles.find(x => x.destination === l.b && (!x.offreurs || x.offreurs.includes(l.a)));
      let prov = r.cle ? combiner(l.prov, { statut: donnees.professions.cles[r.cle].statut, controle: donnees.professions.cles[r.cle].date_controle }) : l.prov;
      // L'argent d'un offreur est fongible : le répartir comme l'ensemble de ses dépenses est une convention, pas une
      // hypothèse (décision de l'auteur, version 0.96). Sauf pour ceux qui vendent des biens : le coût d'achat se rattache
      // à chaque produit, et la marge des produits de la CSBM n'est pas publiée à part.
      const biens = VENTES.includes(l.a) ? { statut: 'estime', controle: l.prov.controle } : null;
      prov = combiner(prov, biens);
      const provRemuneration = combiner(l.prov, biens);
      for (const { sous, part } of parts) ajouter(l, cible(sous, z || (detail ? PREFIXE + sousParId[sous].profession : null)), part, prov, provRemuneration);
    }
    base.links = [...autres, ...liens.values()];
    for (const n of Object.values(nodes)) if (n.kind === 'dest') n.value = 0;
    for (const l of liens.values()) nodes[l.b].value += l.value;
    // provenance d'un nœud : celle de ses flux
    for (const n of Object.values(nodes)) if (n.kind === 'dest') n.prov = combiner(...[...liens.values()].filter(l => l.b === n.id).map(l => l.prov));
    base.nodes = nodes;
    restreindreAmont(base, avant);
    return base;
  }

  // Amont restreint aux rémunérations : de la colonne la plus à droite vers
  // les financeurs, chaque flux entrant d'un nœud est multiplié par la part
  // de ses sorties d'origine qui reste (au prorata, comme ailleurs) ; montant,
  // bornes et détail par composante. La valeur de chaque nœud devient la somme
  // de ses sorties ; le total du graphe, celui des professions.
  function restreindreAmont(base, avant) {
    const sortiesAvant = new Map();
    for (const l of avant) sortiesAvant.set(l.a, (sortiesAvant.get(l.a) || 0) + l.value);
    const noeuds = Object.values(base.nodes).filter(n => n.kind !== 'dest').sort((a, b) => b.col - a.col);
    for (const n of noeuds) {
      const sorties = base.links.filter(l => l.a === n.id).reduce((t, l) => t + l.value, 0);
      const origine = sortiesAvant.get(n.id) || 0;
      const k = origine > 0 ? sorties / origine : 0;
      // le montant versé n'est plus celui publié, mais la part qui rémunère les professionnels : au mieux, le
      // statut des flux de rémunération (version 0.92 ; il gardait jusque-là celui du financement entier)
      const prov = combiner(...base.links.filter(l => l.a === n.id).map(l => l.provRemuneration || l.prov));
      for (const l of base.links) if (l.b === n.id) {
        l.value *= k;
        l.prov = combiner(l.prov, prov);
        if (l.bas != null) { l.bas *= k; l.haut *= k; }
        if (l.detail) l.detail = Object.fromEntries(Object.entries(l.detail).map(([c, x]) => [c, x * k]));
      }
      n.value = sorties;
      delete n.fourchette;
      delete n.prov; // recalculée d'après les flux
    }
    base.links = base.links.filter(l => l.value > 1e-12);
    for (const id of Object.keys(base.nodes)) if (!(base.nodes[id].value > 1e-12)) delete base.nodes[id];
    const total = Object.values(base.nodes).filter(n => n.kind === 'dest').reduce((t, n) => t + n.value, 0);
    base.total = total;
    if (base.totalPerimetre != null) base.totalPerimetre = total;
  }

  // Tous les blocs de la colonne (adresses valides).
  const ids = () => [...PROFESSIONS.map(p => PREFIXE + p.id), ...PROFESSIONS.filter(p => exercicesDe(p.id).length > 1).flatMap(p => exercicesDe(p.id).map(ex => `${PREFIXE}${p.id}@${ex}`)), ...SOUS.map(s => PREFIXE + s.id)];
  // Bloc affiché qui représente un bloc absent d'un graphe (zoom) : ses descendants présents.
  const descendants = (id, g) => {
    if (g.nodes[id]) return [id];
    const r = enfantsDe(id).flatMap(x => descendants(x, g));
    return r;
  };
  // Chemin dans la colonne : profession › exercice › sous-profession.
  const chemin = id => { const ch = []; for (let x = id; x; x = parentDe(x)) ch.unshift({ id: x, libelle: libelle(x) }); return ch; };
  return { ...M, PREFIXE, chemin, parseId, estNoeud, libelle, court, parentDe, enfantsDe, decomposable, transformerGraphe, ids, descendants };
}
