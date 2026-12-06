// Modèle : construction du graphe des flux à partir des données.
//
// Portage du modèle du prototype d'origine (index.html empaqueté, commit
// 3cdb023), à résultats constants : sans les écarts de répartition
// (option ecarts: false), le graphe produit est identique à celui de l'original
// (voir tests/non-regression.test.mjs). Les seules différences de logique sont :
//   - les données sont lues dans data/*.json au lieu d'être écrites dans le code ;
//   - les écarts de répartition sont rendus visibles (option ecarts, active par
//     défaut) : un offreur dont le profil d'emploi ne totalise pas 100 % envoie
//     la différence vers le nœud « Non réparti » ou la reçoit du nœud
//     « Excédent de répartition » ;
//   - chaque nœud et chaque lien portent une provenance { statut, controle }.
//
// Un graphe est { nodes: { id: nœud }, links: [lien], year, total }.
// Nœud : id, label, kind (financeur | acteur | interm | dest | ecart), col (0 à 3),
//        value (Md€), order, blockOrder, cat, group, so, finId, color, importPart,
//        excedent (Md€ reçus du nœud « Excédent de répartition »), prov.
// Lien : a (source), b (cible), value (Md€), financeur, group,
//        kind (fin | mid | dest | ecart), prov.

import { combiner, provenance, HYPOTHESE } from './statut.js';

const FIN_IDS = ['secu', 'amc', 'menages'];
export const ID_NON_REPARTI = 'ecart_non_reparti';
export const ID_EXCEDENT = 'ecart_excedent';
const ORDRE_ECART = 99;
// En deçà de cette part des recettes, un écart est un arrondi de calcul.
const SEUIL_ECART = 1e-9;

// Profil d'emploi : somme de composantes. Chaque composante est un
// enregistrement chiffré (statut, source, fourchette éventuelle) de l'une de
// trois formes :
//   - { valeurs: { destination: part } } : parts directes ;
//   - { bloc, valeur } : clé de répartition commune (emploi.blocs) × valeur ;
//   - { profil, valeur } : répartition d'un autre profil × valeur.
// L'ordre des clés est conservé : il fixe l'ordre des liens.
//
// detaillerProfil renvoie, pour chaque destination, sa part, ses bornes
// (bas, haut : égales à la part sans fourchette) et sa provenance.
export function detaillerProfil(profil, blocs, profils = {}, pile = []) {
  if (pile.includes(profil.id)) throw new Error(`Profil récursif : ${[...pile, profil.id].join(' → ')}`);
  const r = {};
  const ajouter = (dest, part, bas, haut, prov) => {
    const x = r[dest] || (r[dest] = { part: 0, bas: 0, haut: 0, prov: null });
    x.part += part; x.bas += bas; x.haut += haut;
    x.prov = combiner(x.prov, prov);
  };
  for (const c of profil.composantes) {
    const pc = provenance(c);
    if (c.valeurs) {
      for (const d in c.valeurs) {
        const v = c.valeurs[d], f = c.fourchette && c.fourchette[d];
        ajouter(d, v, f ? f[0] : v, f ? f[1] : v, pc);
      }
      continue;
    }
    const k = c.valeur, [kb, kh] = c.fourchette || [k, k];
    let sous;
    if (c.bloc) {
      const b = blocs[c.bloc];
      sous = {};
      for (const d in b.valeurs) {
        const f = b.fourchette && b.fourchette[d];
        sous[d] = { part: b.valeurs[d], bas: f ? f[0] : b.valeurs[d], haut: f ? f[1] : b.valeurs[d], prov: provenance(b) };
      }
    } else {
      sous = detaillerProfil(profils[c.profil], blocs, profils, [...pile, profil.id]);
    }
    for (const d in sous) ajouter(d, sous[d].part * k, sous[d].bas * kb, sous[d].haut * kh, combiner(sous[d].prov, pc));
  }
  return r;
}

export function resoudreProfil(profil, blocs, profils = {}) {
  const d = detaillerProfil(profil, blocs, profils);
  return Object.fromEntries(Object.entries(d).map(([k, x]) => [k, x.part]));
}

export function creerModele(donnees) {
  const { agregats, consommation: C, emploi: E, nomenclature: N } = donnees;

  // ---- Agrégats par année --------------------------------------------------
  const YEARS = {};
  for (const [y, a] of Object.entries(agregats.annees)) {
    YEARS[y] = { csbm: a.csbm.valeur, dcsi: a.dcsi.valeur, ondam: a.ondam.valeur, fin: { ...a.financement_csbm.valeurs }, enr: a };
  }
  const DEFAULT_YEAR = agregats.annee_par_defaut;
  const BASE_CSBM = agregats.base_offreurs.valeur;
  const pBase = provenance(agregats.base_offreurs);

  // ---- Nomenclatures ---------------------------------------------------------
  const FINANCEURS = C.financeurs.map(f => ({ id: f.id, label: f.libelle, short: f.court, color: f.couleur }));
  const FIN_DETAIL = C.financeurs_detail.map(f => ({ id: f.id, label: f.libelle, short: f.court, color: f.couleur }));
  const SECU_SPLIT = C.ventilation_secu.valeurs;
  const pSplit = provenance(C.ventilation_secu);
  // Financeurs compris dans le bloc « Assurance maladie + État » (filtre financeur).
  const SECU_SET = Object.fromEntries(['secu', ...FIN_DETAIL.map(f => f.id)].map(id => [id, 1]));
  const CATS = Object.fromEntries(N.categories.map(c => [c.id, { label: c.libelle, color: c.couleur, ordre: c.ordre }]));
  const GROUPS = Object.fromEntries(N.familles.map(g => [g.id, { label: g.libelle, color: g.couleur, order: g.ordre }]));
  const LIB_ECART = Object.fromEntries(N.noeuds_ecart.map(e => [e.id, e.libelle]));
  const PERIMETRES = Object.fromEntries(N.perimetres.map(p => [p.id, p]));
  const PROFESSIONS = N.professions.map(p => ({ id: p.id, label: p.libelle, actorIds: p.offreurs.slice() }));
  const IMPORTS = E.parts_importees.valeurs;
  const DESTINATIONS = E.destinations.map(d => ({ id: d.id, label: d.libelle, group: d.famille, importPart: IMPORTS[d.id] }));

  // ---- Offreurs, intermédiaires, postes hors CSBM ----------------------------
  const profilDe = {};
  const PROFILS = Object.fromEntries(E.profils.map(p => [p.id, p]));
  for (const p of E.profils) {
    const detail = detaillerProfil(p, E.blocs, PROFILS);
    const valeurs = Object.fromEntries(Object.entries(detail).map(([k, x]) => [k, x.part]));
    for (const id of p.applique_a) profilDe[id] = { valeurs, detail, profil: p };
  }
  const finDe = o => FIN_IDS.map(f => o.cle_financement.valeurs[f]);
  // Même ordre que la table ACTEURS de l'original : l'indice fixe l'ordre d'affichage.
  const ACTEURS = [
    ...C.offreurs.map(o => ({
      id: o.id, label: o.libelle, col: 1, cat: o.categorie, base: o.montant_base.valeur, fin: finDe(o),
      prof: profilDe[o.id] ? profilDe[o.id].valeurs : {}, pBase: provenance(o.montant_base),
      pFin: provenance(o.cle_financement), dProf: profilDe[o.id] ? profilDe[o.id].detail : {},
    })),
    ...E.intermediaires.map(i => ({
      id: i.id, label: i.libelle, col: 2, cat: i.categorie, interm: true, color: i.couleur, fin: null,
      prof: profilDe[i.id] ? profilDe[i.id].valeurs : {}, dProf: profilDe[i.id] ? profilDe[i.id].detail : {},
    })),
    ...C.postes_hors_csbm.map(p => ({
      id: p.id, label: p.libelle, col: 1, cat: p.categorie, base: p.montant_base.valeur, horsCSBM: p.perimetres,
      fin: finDe(p), prof: {}, pBase: provenance(p.montant_base), pFin: provenance(p.cle_financement),
    })),
  ];
  const PAR_ID = Object.fromEntries(ACTEURS.map(a => [a.id, a]));

  // ---- Regroupements (vues agrégées) -----------------------------------------
  const AGG_ACTEURS = C.regroupements_offreurs.map(a => ({ id: a.id, label: a.libelle, cat: a.categorie, order: a.ordre }));
  const AGG_ACTEUR_MAP = Object.fromEntries(C.offreurs.map(o => [o.id, o.regroupement]));
  const AGG_DEST = E.regroupements_destinations.map(d => ({ id: d.id, label: d.libelle, group: d.famille, order: d.ordre, importPart: IMPORTS[d.id] }));
  const GROUP_TO_AGG = Object.fromEntries(AGG_DEST.map(d => [d.group, d.id]));
  const AGG_DEST_MAP = {};
  DESTINATIONS.forEach(d => { AGG_DEST_MAP[d.id] = GROUP_TO_AGG[d.group]; });

  // ---- ONDAM -----------------------------------------------------------------
  const SO = C.ondam.sous_objectifs;
  const SO_ANNEE = SO[0].montant.annee;
  const ONDAM_POSTES = Object.fromEntries(C.ondam.postes.map(p => [p.id, p]));

  // ---- Construction du graphe détaillé (CSBM ou DCSi) ------------------------
  function buildDetailed(year, perimetre = 'csbm', options = {}) {
    if (perimetre !== 'csbm' && perimetre !== 'dcsi') throw new Error(`Périmètre non pris en charge : ${perimetre}`);
    const avecEcarts = options.ecarts !== false;
    const Y = YEARS[year] || YEARS[DEFAULT_YEAR];
    const k = Y.csbm / BASE_CSBM;
    const pCsbm = provenance(Y.enr.csbm);
    const inP = a => !a.horsCSBM || a.horsCSBM.indexOf(perimetre) >= 0;
    const nodes = {}, links = [];
    FINANCEURS.forEach((f, i) => { nodes[f.id] = { id: f.id, label: f.label, kind: 'financeur', col: 0, finId: f.id, value: 0, order: i }; });
    DESTINATIONS.forEach((d, i) => { nodes[d.id] = { id: d.id, label: d.label, kind: 'dest', col: 3, group: d.group, importPart: d.importPart || 0, value: 0, order: i }; });
    ACTEURS.forEach((a, i) => {
      if (!inP(a)) return;
      nodes[a.id] = { id: a.id, label: a.label, kind: a.interm ? 'interm' : 'acteur', col: a.col, cat: a.cat, color: a.color || null, value: 0, order: i, blockOrder: CATS[a.cat] && CATS[a.cat].ordre };
    });
    const domFin = a => {
      if (!a.fin) return 'secu';
      const m = Math.max(a.fin[0], a.fin[1], a.fin[2]);
      return a.fin[0] === m ? 'secu' : a.fin[1] === m ? 'amc' : 'menages';
    };

    // Financeurs → offreurs et postes
    ACTEURS.filter(a => a.col === 1 && nodes[a.id]).forEach(a => {
      const full = a.base * k;
      const prov = combiner(a.pBase, a.pFin, pCsbm, pBase);
      nodes[a.id].value = full;
      FIN_IDS.forEach((fid, j) => {
        const val = full * a.fin[j];
        if (val < 0.001) return;
        nodes[fid].value += val;
        links.push({ a: fid, b: a.id, value: val, financeur: fid, group: null, kind: 'fin', prov });
      });
    });

    // Offreurs → intermédiaires et destinations, puis intermédiaires → destinations (CSBM seulement)
    if (perimetre === 'csbm') {
      ACTEURS.filter(a => a.col === 1 && nodes[a.id]).forEach(a => {
        const v = nodes[a.id].value, dom = domFin(a);
        const pAmont = combiner(a.pBase, pCsbm, pBase);
        let emis = 0;
        for (const dest in a.prof) {
          const val = v * a.prof[dest];
          if (val < 0.001) continue;
          const d = a.dProf[dest];
          const prov = combiner(pAmont, d.prov);
          const borne = bornes(v, d);
          if (nodes[dest] && nodes[dest].kind === 'interm') {
            nodes[dest].value += val; emis += val;
            links.push({ a: a.id, b: dest, value: val, financeur: dom, group: 'biens', kind: 'mid', prov, ...borne });
          } else if (nodes[dest]) {
            nodes[dest].value += val; emis += val;
            links.push({ a: a.id, b: dest, value: val, financeur: dom, group: nodes[dest].group, kind: 'dest', prov, ...borne });
          }
        }
        if (avecEcarts) ajouterEcart(nodes, links, a.id, v, emis, dom, combiner(pAmont, ...Object.values(a.dProf).map(d => d.prov)));
      });
      ACTEURS.filter(a => a.col === 2 && nodes[a.id]).forEach(a => {
        const v = nodes[a.id].value;
        const pAmont = combiner(...links.filter(l => l.b === a.id).map(l => l.prov));
        let emis = 0;
        for (const dest in a.prof) {
          const val = v * a.prof[dest];
          if (val < 0.001 || !nodes[dest]) continue;
          const d = a.dProf[dest];
          nodes[dest].value += val; emis += val;
          links.push({ a: a.id, b: dest, value: val, financeur: 'secu', group: nodes[dest].group, kind: 'dest', prov: combiner(pAmont, d.prov), ...bornes(v, d) });
        }
        if (avecEcarts) ajouterEcart(nodes, links, a.id, v, emis, 'secu', combiner(pAmont, ...Object.values(a.dProf).map(d => d.prov)));
      });
    }

    // Calibrage : la colonne des financeurs somme exactement au total officiel du périmètre.
    const enrTarget = perimetre === 'dcsi' ? Y.enr.dcsi : Y.enr.csbm;
    const target = perimetre === 'dcsi' ? Y.dcsi : Y.csbm;
    let curTot = 0;
    Object.values(nodes).forEach(n => { if (n.kind === 'financeur') curTot += n.value; });
    if (curTot > 0.01 && Math.abs(curTot - target) > 0.01) {
      const s = target / curTot;
      Object.values(nodes).forEach(n => { n.value *= s; if (n.excedent) n.excedent *= s; });
      links.forEach(l => { l.value *= s; if (l.bas != null) { l.bas *= s; l.haut *= s; } });
    }
    const pTarget = provenance(enrTarget);
    links.forEach(l => { l.prov = combiner(l.prov, pTarget); });

    // Retirer les nœuds vides (destinations hors CSBM, intermédiaires sans flux…)
    Object.keys(nodes).forEach(id => { if (nodes[id].value < 0.01 && !links.some(l => l.a === id || l.b === id)) delete nodes[id]; });
    return { nodes, links, year, total: target };
  }

  // Bornes d'un flux (Md€) quand la part du profil porte une fourchette.
  function bornes(v, d) {
    if (!d || (d.bas === d.part && d.haut === d.part)) return {};
    return { bas: v * d.bas, haut: v * d.haut };
  }

  // Écart entre ce qu'un nœud reçoit et ce que son profil répartit.
  function ajouterEcart(nodes, links, id, recu, emis, financeur, prov) {
    const ecart = recu - emis;
    if (Math.abs(ecart) <= SEUIL_ECART * Math.max(1, recu)) return;
    if (ecart > 0) {
      const n = nodes[ID_NON_REPARTI] || (nodes[ID_NON_REPARTI] = { id: ID_NON_REPARTI, label: LIB_ECART[ID_NON_REPARTI], kind: 'ecart', col: 3, group: 'ecart', value: 0, order: ORDRE_ECART });
      n.value += ecart;
      links.push({ a: id, b: ID_NON_REPARTI, value: ecart, financeur, group: 'ecart', kind: 'ecart', prov });
    } else {
      const n = nodes[ID_EXCEDENT] || (nodes[ID_EXCEDENT] = { id: ID_EXCEDENT, label: LIB_ECART[ID_EXCEDENT], kind: 'ecart', col: 0, group: 'ecart', value: 0, order: ORDRE_ECART });
      n.value -= ecart;
      nodes[id].excedent = (nodes[id].excedent || 0) - ecart;
      links.push({ a: ID_EXCEDENT, b: id, value: -ecart, financeur: 'ecart', group: null, kind: 'ecart', prov });
    }
  }

  // ---- Agrégation -------------------------------------------------------------
  // Fusionne des liens après remappage des identifiants de nœuds.
  function applyCollapse(base, mapId, newNodes, removeFilter) {
    const nodes = {};
    Object.values(base.nodes).forEach(n => { if (!removeFilter(n)) nodes[n.id] = n; });
    newNodes.forEach(n => { nodes[n.id] = n; });
    const agg = {};
    base.links.forEach(l => {
      const a = mapId(l.a), b = mapId(l.b);
      if (a === b) return;
      const key = a + '>' + b;
      const o = agg[key] || (agg[key] = { a, b, value: 0, bas: 0, haut: 0, _borne: false, _fin: {}, _kind: l.kind, prov: l.prov });
      o.value += l.value;
      o.bas += l.bas != null ? l.bas : l.value;
      o.haut += l.haut != null ? l.haut : l.value;
      if (l.bas != null) o._borne = true;
      o._fin[l.financeur] = (o._fin[l.financeur] || 0) + l.value;
      o.prov = combiner(o.prov, l.prov);
    });
    const links = Object.values(agg).map(o => {
      const sN = nodes[o.a], tN = nodes[o.b];
      const fin = Object.keys(o._fin).sort((x, y) => o._fin[y] - o._fin[x])[0];
      const kind = sN.kind === 'financeur' ? 'fin' : (tN.kind === 'interm' ? 'mid' : (tN.kind === 'dest' ? 'dest' : o._kind));
      const group = (tN.kind === 'dest' || tN.kind === 'ecart') ? tN.group : (tN.kind === 'interm' ? 'biens' : null);
      return { a: o.a, b: o.b, value: o.value, financeur: fin, group, kind, prov: o.prov, ...(o._borne ? { bas: o.bas, haut: o.haut } : {}) };
    });
    // Valeur d'un nœud = somme de ses entrées ; sources = somme de leurs sorties.
    // L'excédent de répartition reçu n'entre pas dans la valeur du nœud.
    Object.values(nodes).forEach(n => { n.value = 0; if ('excedent' in n) n.excedent = 0; });
    links.forEach(l => {
      if (nodes[l.a].kind === 'ecart') { nodes[l.b].excedent = (nodes[l.b].excedent || 0) + l.value; return; }
      nodes[l.b].value += l.value;
    });
    Object.values(nodes).filter(n => n.kind === 'financeur' || (n.kind === 'ecart' && n.col === 0)).forEach(f => {
      f.value = links.filter(l => l.a === f.id).reduce((s, l) => s + l.value, 0);
    });
    base.nodes = nodes;
    base.links = links;
    return base;
  }

  function collapseActors(base) {
    const orig = base.nodes;
    const mapId = id => (orig[id] && orig[id].kind === 'acteur' && AGG_ACTEUR_MAP[id]) ? AGG_ACTEUR_MAP[id] : id;
    const newNodes = AGG_ACTEURS.map(a => ({ id: a.id, label: a.label, kind: 'acteur', col: 1, cat: a.cat, value: 0, order: a.order, blockOrder: a.order }));
    return applyCollapse(base, mapId, newNodes, n => n.kind === 'acteur' && AGG_ACTEUR_MAP[n.id]);
  }

  function collapseDest(base) {
    const orig = base.nodes;
    const mapId = id => (orig[id] && orig[id].kind === 'dest' && AGG_DEST_MAP[id]) ? AGG_DEST_MAP[id] : id;
    const newNodes = AGG_DEST.map(d => ({ id: d.id, label: d.label, kind: 'dest', col: 3, group: d.group, importPart: d.importPart || 0, value: 0, order: d.order }));
    return applyCollapse(base, mapId, newNodes, n => n.kind === 'dest' && AGG_DEST_MAP[n.id]);
  }

  // Ventile le nœud « Assurance maladie + État » en AMO / État / collectivités.
  function splitFinanceurs(base) {
    if (!base.nodes.secu) return base;
    delete base.nodes.secu;
    FIN_DETAIL.forEach((f, i) => { base.nodes[f.id] = { id: f.id, label: f.label, kind: 'financeur', col: 0, finId: f.id, value: 0, order: i }; });
    if (base.nodes.amc) base.nodes.amc.order = 4;
    if (base.nodes.menages) base.nodes.menages.order = 5;
    const out = [];
    base.links.forEach(l => {
      if (l.a === 'secu') {
        FIN_DETAIL.forEach(f => {
          const v = l.value * SECU_SPLIT[f.id];
          if (v < 0.0005) return;
          base.nodes[f.id].value += v;
          const k = SECU_SPLIT[f.id];
          out.push(Object.assign({}, l, { a: f.id, financeur: f.id, value: v, prov: combiner(l.prov, pSplit) }, l.bas != null ? { bas: l.bas * k, haut: l.haut * k } : {}));
        });
      } else {
        if (l.financeur === 'secu') l.financeur = 'amo';
        out.push(l);
      }
    });
    base.links = out;
    return base;
  }

  // ---- Vue ONDAM ----------------------------------------------------------------
  // Chaque sous-objectif (montant de l'année de référence, recalé sur l'ONDAM de
  // l'année) est réparti entre ses postes au prorata de leur assiette.
  function buildOndam(year) {
    const Y = YEARS[year] || YEARS[DEFAULT_YEAR];
    const k = Y.csbm / BASE_CSBM, oadj = Y.ondam / YEARS[SO_ANNEE].ondam;
    const pOndam = combiner(provenance(Y.enr.ondam), provenance(YEARS[SO_ANNEE].enr.ondam));
    const autreAnnee = String(year) !== String(SO_ANNEE);
    // Assiette « regroupement » : part AMO + État des offreurs de la CSBM.
    const amoAgg = {}, pAgg = {};
    ACTEURS.filter(a => a.col === 1 && !a.horsCSBM).forEach(a => {
      const g = AGG_ACTEUR_MAP[a.id];
      if (!g) return;
      amoAgg[g] = (amoAgg[g] || 0) + a.base * k * a.fin[0];
      pAgg[g] = combiner(pAgg[g], a.pBase, a.pFin, provenance(Y.enr.csbm), pBase);
    });
    const raw = {}, pRaw = {};
    AGG_ACTEURS.forEach(a => { raw[a.id] = amoAgg[a.id] || 0; pRaw[a.id] = pAgg[a.id]; });
    SO.forEach(so => so.postes.forEach(id => {
      const p = ONDAM_POSTES[id];
      if (!p || p.assiette === 'regroupement') return;
      if (p.assiette === 'poste_hors_csbm') { raw[id] = PAR_ID[id].base; pRaw[id] = PAR_ID[id].pBase; }
      else if (p.assiette === 'sous_objectif') { raw[id] = so.montant.valeur; pRaw[id] = null; }
    }));
    const nodes = {}, links = [];
    nodes.secu = { id: 'secu', label: FINANCEURS[0].label, kind: 'financeur', col: 0, finId: 'secu', value: 0, order: 0, prov: pOndam };
    let ord = 0;
    SO.forEach(so => {
      const sum = so.postes.reduce((s, id) => s + (raw[id] || 0), 0) || 1;
      const f = (so.montant.valeur * oadj) / sum;
      // Un poste seul dans son sous-objectif reçoit le montant du sous-objectif ;
      // sinon son montant dépend des assiettes de tous les postes.
      const prov = combiner(provenance(so.montant), pOndam, autreAnnee ? HYPOTHESE : null,
        ...(so.postes.length > 1 ? so.postes.map(id => pRaw[id] || HYPOTHESE) : []));
      so.postes.forEach(id => {
        const m = ONDAM_POSTES[id];
        if (!m) return;
        const v = (raw[id] || 0) * f;
        nodes[id] = { id, label: m.libelle, kind: 'acteur', col: 1, cat: m.categorie, so: so.id, value: v, order: ord, blockOrder: ord, prov };
        ord++;
        nodes.secu.value += v;
        links.push({ a: 'secu', b: id, value: v, financeur: 'secu', group: null, kind: 'fin', prov });
      });
    });
    return { nodes, links, year, total: Y.ondam };
  }

  // ---- Provenance des nœuds -------------------------------------------------------
  // Un nœud prend la provenance combinée de ses flux entrants (ses flux sortants
  // s'il n'en a pas), sauf s'il en a déjà une (montant ancré sur un agrégat).
  function attribuerProvenance(g) {
    const entrees = {}, sorties = {};
    g.links.forEach(l => { (entrees[l.b] = entrees[l.b] || []).push(l.prov); (sorties[l.a] = sorties[l.a] || []).push(l.prov); });
    Object.values(g.nodes).forEach(n => {
      if (n.prov) return;
      n.prov = combiner(...(entrees[n.id] || sorties[n.id] || [HYPOTHESE]));
    });
    // Fourchette d'un nœud : somme des bornes de ses flux entrants, si l'un
    // d'eux en porte (les autres comptent pour leur valeur).
    const fourchettes = {};
    g.links.forEach(l => {
      const f = fourchettes[l.b] || (fourchettes[l.b] = { bas: 0, haut: 0, borne: false });
      f.bas += l.bas != null ? l.bas : l.value;
      f.haut += l.haut != null ? l.haut : l.value;
      if (l.bas != null) f.borne = true;
    });
    Object.values(g.nodes).forEach(n => {
      const f = fourchettes[n.id];
      if (f && f.borne && n.kind !== 'ecart') n.fourchette = [f.bas, f.haut];
    });
    return g;
  }

  // ---- Point d'entrée ------------------------------------------------------------
  // opts : perimetre (csbm | ondam | dcsi), detailFin, detailOff, detailDest, ecarts.
  function buildGraph(year, opts = {}) {
    const perimetre = opts.perimetre || 'csbm';
    if (perimetre === 'ondam') return attribuerProvenance(buildOndam(year));
    const base = buildDetailed(year, perimetre, opts);
    if (!opts.detailOff) collapseActors(base);
    if (!opts.detailDest) collapseDest(base);
    if (opts.detailFin) splitFinanceurs(base);
    return attribuerProvenance(base);
  }

  // Graphe CSBM entièrement détaillé (destinations détaillées, sans agrégation).
  function buildBase(year, opts = {}) {
    return attribuerProvenance(buildDetailed(year, 'csbm', opts));
  }

  // Importations estimées : somme des destinations pondérées par leur part importée.
  function importations(year) {
    let total = 0;
    Object.values(buildBase(year, { ecarts: false }).nodes).forEach(n => { if (n.kind === 'dest' && n.importPart) total += n.value * n.importPart; });
    return total;
  }

  // Fourchette des importations : bornes des montants de chaque destination
  // combinées aux bornes de sa part importée. Renvoie null sans fourchette.
  const IMPORTS_F = E.parts_importees.fourchette || null;
  function importationsFourchette(year) {
    if (!IMPORTS_F) return null;
    let bas = 0, haut = 0;
    Object.values(buildBase(year, { ecarts: false }).nodes).forEach(n => {
      if (n.kind !== 'dest' || !n.importPart) return;
      const [vb, vh] = n.fourchette || [n.value, n.value];
      const [pb, ph] = IMPORTS_F[n.id] || [n.importPart, n.importPart];
      bas += vb * pb; haut += vh * ph;
    });
    return [bas, haut];
  }

  // Sources du profil d'emploi d'un offreur ou d'un intermédiaire (composantes,
  // blocs et profils repris), hors paramétrage du prototype.
  function sourcesEmploi(id) {
    const vues = new Set(), sources = [];
    const parcourir = p => {
      if (!p || vues.has(p.id)) return;
      vues.add(p.id);
      for (const c of p.composantes) {
        for (const s of [c.source, c.bloc && E.blocs[c.bloc].source]) if (s && s !== 'prototype' && !sources.includes(s)) sources.push(s);
        if (c.profil) parcourir(PROFILS[c.profil]);
      }
    };
    parcourir(profilDe[id] && profilDe[id].profil);
    return sources;
  }

  // Écarts de répartition par offreur et intermédiaire (CSBM, année donnée).
  // part = somme des parts du profil (1 = 100 %), ecart = recettes - emplois (Md€).
  function ecartsProfils(year) {
    const g = buildBase(year);
    const liste = [];
    Object.values(g.nodes).forEach(n => {
      if (n.kind !== 'acteur' && n.kind !== 'interm') return;
      const nonReparti = g.links.filter(l => l.a === n.id && l.b === ID_NON_REPARTI).reduce((s, l) => s + l.value, 0);
      const excedent = n.excedent || 0;
      if (!nonReparti && !excedent) return;
      const a = PAR_ID[n.id];
      const part = Object.values(a.prof).reduce((s, x) => s + x, 0);
      liste.push({ id: n.id, label: n.label, regroupement: AGG_ACTEUR_MAP[n.id] || null, recu: n.value, part, ecart: nonReparti - excedent });
    });
    return liste;
  }

  return {
    YEARS, DEFAULT_YEAR, FINANCEURS, FIN_DETAIL, SECU_SET, CATS, GROUPS, DESTINATIONS, ACTEURS, PERIMETRES, PROFESSIONS,
    AGG_ACTEURS, AGG_DEST, AGG_ACTEUR_MAP, SO, ID_NON_REPARTI, ID_EXCEDENT,
    IMPORTS, IMPORTS_F, PROFILS,
    buildGraph, buildBase, buildOndam, importations, importationsFourchette, ecartsProfils, sourcesEmploi,
  };
}
