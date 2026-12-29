// Modèle : construction du graphe des flux à partir des données.
//
// Portage du modèle du prototype d'origine (index.html empaqueté, commit
// 3cdb023). Différences de logique avec l'original :
//   - les données sont lues dans data/*.json au lieu d'être écrites dans le code ;
//   - les écarts de répartition sont rendus visibles (option ecarts, active par
//     défaut) : un offreur dont le profil d'emploi ne totalise pas 100 % envoie
//     la différence vers le nœud « Non réparti » ou la reçoit du nœud
//     « Excédent de répartition » ;
//   - chaque nœud et chaque lien portent une provenance { statut, controle } ;
//   - lot 1 : le financement de chaque offreur et de chaque poste est une série
//     par année et par financeur détaillé (Md€), lue dans les données. Il n'y a
//     plus de projection « montant de base × CSBM de l'année / base », ni de
//     ventilation unique du financeur « Assurance maladie + État », ni de calage
//     final de la colonne des financeurs : les totaux sont ceux des données, et
//     les tests vérifient qu'ils égalent les agrégats publiés. Les sous-objectifs
//     de l'ONDAM sont eux aussi des séries par année.
// Sur des données qui reproduisent celles du prototype (copie de référence
// migrée, tests/reference/donnees), le graphe des vues CSBM et ONDAM reste
// identique à l'original (tests/non-regression.test.mjs).
//
// Un graphe est { nodes: { id: nœud }, links: [lien], year, total }.
// Nœud : id, label, kind (financeur | acteur | interm | dest | ecart), col (0 à 3),
//        value (Md€), order, blockOrder, cat, group, so, finId, color, importPart,
//        excedent (Md€ reçus du nœud « Excédent de répartition »), prov.
// Lien : a (source), b (cible), value (Md€), financeur, group,
//        kind (fin | mid | dest | ecart), prov ; lien de financement : detail
//        (montant par financeur détaillé, pour la vue détaillée des financeurs).

import { combiner, provenance, HYPOTHESE } from './statut.js';
import { anneeStructure as anneeDeStructure } from './annee-structure.js';
import { creerNiveaux } from './niveaux.js';
import { creerModes } from './remunerations.js';
import { creerSecteurs } from './secteurs.js';
import { creerNiveauxFinanceurs } from './financeurs.js';
import { creerPathologies, PERIMETRE as PERIMETRE_PATHOLOGIES } from './pathologies.js';
import { creerEtablissements, PERIMETRE as PERIMETRE_ETABLISSEMENTS } from './etablissements-flux.js';
import { creerMetiers, PERIMETRE as PERIMETRE_PROFESSIONS } from './professions.js';

export const ID_NON_REPARTI = 'ecart_non_reparti';
export const ID_EXCEDENT = 'ecart_excedent';
export const ID_ECART_ONDAM = 'ecart_arrondi_ondam';
// En deçà de ce montant (Md€), l'écart entre l'ONDAM et la somme de ses
// sous-objectifs n'est pas affiché.
const SEUIL_ARRONDI_ONDAM = 0.0005;
const ID_EXERCICE_COORDONNE = 'agg_exercice_coordonne';
const ORDRE_ECART = 99;
// En deçà de cette part des recettes, un écart est un arrondi de calcul.
const SEUIL_ECART = 1e-9;
// Flux de financement non tracés (Md€) : en deçà, un montant est nul aux
// arrondis de publication près.
const SEUIL_FINANCEMENT = 1e-6;
// Part du profil d'emploi au-delà de laquelle un flux est tracé même sous 1 M€ (version 0.35.1).
const PART_TOUJOURS_TRACEE = 0.05;

// Montants d'un enregistrement de financement pour une année :
// { financeur détaillé: Md€ }, ou null si l'année n'est pas couverte.
export function financementAnnee(enr, annee) {
  if (!enr) return null;
  if (enr.par_annee) return enr.par_annee[annee] || null;
  return null;
}
const sommeValeurs = o => Object.values(o || {}).reduce((s, x) => s + x, 0);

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
  // estime : ce qui, dans la part, vient de composantes estimées (le statut, lui, est celui de la plus faible)
  const ajouter = (dest, part, bas, haut, prov, estime = prov.statut === 'estime' ? part : 0) => {
    const x = r[dest] || (r[dest] = { part: 0, bas: 0, haut: 0, prov: null, estime: 0 });
    x.part += part; x.bas += bas; x.haut += haut; x.estime += estime;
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
    for (const d in sous) ajouter(d, sous[d].part * k, sous[d].bas * kb, sous[d].haut * kh, combiner(sous[d].prov, pc), pc.statut === 'estime' ? sous[d].part * k : (sous[d].estime ?? (sous[d].prov.statut === 'estime' ? sous[d].part : 0)) * k);
  }
  return r;
}

// Profil d'une année (version 0.92) : chaque composante porte ses valeurs de l'année de référence (2023) et,
// dans « autres_annees », celles des autres années ; sans elles (enquête d'une seule année), la référence vaut.
export function profilAnnee(profil, annee) {
  return { ...profil, composantes: profil.composantes.map(c => { const { autres_annees: autres, ...reference } = c, x = autres && autres[annee]; return x ? { ...reference, ...x } : c; }) };
}

// Même règle pour une clé de répartition commune (emploi.blocs, version 0.93).
export const blocsAnnee = (blocs, annee) => Object.fromEntries(Object.entries(blocs).map(([k, b]) => { const { autres_annees: autres, ...reference } = b, x = autres && autres[annee]; return [k, x ? { ...reference, ...x } : b]; }));

export function resoudreProfil(profil, blocs, profils = {}) {
  const d = detaillerProfil(profil, blocs, profils);
  return Object.fromEntries(Object.entries(d).map(([k, x]) => [k, x.part]));
}

export function creerModele(donnees) {
  const { agregats, consommation: C, emploi: E, nomenclature: N } = donnees;

  // ---- Agrégats par année --------------------------------------------------
  // ---- Nomenclatures ---------------------------------------------------------
  const FINANCEURS = C.financeurs.map(f => ({ id: f.id, label: f.libelle, short: f.court, color: f.couleur, composantes: f.composantes || [f.id] }));
  const FIN_IDS = FINANCEURS.map(f => f.id);
  const FIN_DETAIL = C.financeurs_detail.map(f => ({ id: f.id, label: f.libelle, short: f.court, color: f.couleur }));
  // Financeurs compris dans le bloc « Assurance maladie + État » (filtre financeur).
  const SECU_SET = Object.fromEntries(['secu', ...FIN_DETAIL.map(f => f.id)].map(id => [id, 1]));
  // Regroupe des montants par financeur détaillé en montants par financeur du diagramme.
  const agreger = m => Object.fromEntries(FINANCEURS.map(f => [f.id, f.composantes.reduce((s, c) => s + ((m && m[c]) || 0), 0)]));

  // ---- Agrégats par année ----------------------------------------------------
  // fin : parts de financement de la CSBM par financeur du diagramme.
  const YEARS = {};
  for (const [y, a] of Object.entries(agregats.annees)) {
    const f = a.financement_csbm;
    const fin = f.unite === 'part' ? { ...f.valeurs } : Object.fromEntries(Object.entries(agreger(f.valeurs)).map(([k, v]) => [k, v / a.csbm.valeur]));
    // « professions » (version 0.75.0) : total du diagramme de la vue, rémunérations
    // de la CSBM (Salaires + Revenus libéraux), calculé une fois le modèle construit
    YEARS[y] = { csbm: a.csbm.valeur, dcsi: a.dcsi.valeur, ondam: a.ondam.valeur, professions: null, fin, provisoire: !!a.donnees_provisoires, enr: a };
  }
  const DEFAULT_YEAR = agregats.annee_par_defaut;
  const CATS = Object.fromEntries(N.categories.map(c => [c.id, { label: c.libelle, color: c.couleur, ordre: c.ordre }]));
  const GROUPS = Object.fromEntries(N.familles.map(g => [g.id, { label: g.libelle, color: g.couleur, order: g.ordre }]));
  const LIB_ECART = Object.fromEntries(N.noeuds_ecart.map(e => [e.id, e.libelle]));
  // forme courte d'un nœud d'écart, quand la place manque (version 0.38.0)
  const COURT_ECART = Object.fromEntries(N.noeuds_ecart.filter(e => e.court).map(e => [e.id, e.court]));
  const PERIMETRES = Object.fromEntries(N.perimetres.map(p => [p.id, p]));
  // familles d'offreurs (version 0.80.0) : premier niveau de la colonne des offreurs (src/familles-offreurs.js)
  const FAMILLES_OFFREURS = N.familles_offreurs || null;
  const PROFESSIONS = N.professions.map(p => ({ id: p.id, label: p.libelle, actorIds: p.offreurs.slice() }));
  const IMPORTS = E.parts_importees.valeurs;
  const DESTINATIONS = E.destinations.map(d => ({ id: d.id, label: d.libelle, group: d.famille, importPart: IMPORTS[d.id] }));

  // ---- Offreurs, intermédiaires, postes hors CSBM ----------------------------
  // profilDe[id].annee(y) : parts et détail de l'année ; une année que les sources ne couvrent pas
  // encore reprend la structure d'une autre (emploi.json, « annees_structure » : 2025 → 2024).
  const profilDe = {};
  const PROFILS = Object.fromEntries(E.profils.map(p => [p.id, p]));
  const anneeStructure = y => anneeDeStructure(donnees, y);
  const profilsAnnee = {};
  // Structure d'une autre année : une hypothèse, même quand cette structure est publiée (version 0.96).
  const reprise = d => Object.fromEntries(Object.entries(d).map(([k, x]) => [k, { ...x, prov: { ...x.prov, statut: 'estime' } }]));
  const detailAnnee = (id, y) => {
    const a = anneeStructure(y), cle = a === +y ? id : id + '@' + y;
    if (!profilsAnnee[a]) profilsAnnee[a] = { profils: Object.fromEntries(E.profils.map(p => [p.id, profilAnnee(p, a)])), blocs: blocsAnnee(E.blocs, a), memo: {} };
    const { profils, blocs, memo } = profilsAnnee[a];
    if (!memo[cle]) { const d = detaillerProfil(profils[id], blocs, profils), detail = a === +y ? d : reprise(d); memo[cle] = { detail, valeurs: Object.fromEntries(Object.entries(detail).map(([k, x]) => [k, x.part])) }; }
    return memo[cle];
  };
  for (const p of E.profils) for (const id of p.applique_a) profilDe[id] = { profil: p, annee: y => detailAnnee(p.id, y) };
  const SANS_PROFIL = { valeurs: {}, detail: {} };
  // Même ordre que la table ACTEURS de l'original : l'indice fixe l'ordre d'affichage.
  // finAn(année) : montants par financeur détaillé ; montant(année) : total (Md€).
  const ACTEURS = [
    ...C.offreurs.map(o => ({
      id: o.id, label: o.libelle, court: o.court || null, col: 1, cat: o.categorie,
      finAn: y => financementAnnee(o.financement, y),
      profAn: y => (profilDe[o.id] ? profilDe[o.id].annee(y) : SANS_PROFIL),
      pFin: provenance(o.financement),
      methodeFin: o.financement.methode || null,
      // fourchette du montant de l'offreur, par année (Md€) : structures d'exercice coordonné
      fourchetteAn: y => (o.financement.fourchette_par_annee && o.financement.fourchette_par_annee[y]) || null,
    })),
    ...E.intermediaires.map(i => ({
      id: i.id, label: i.libelle, col: 2, cat: i.categorie, interm: true, color: i.couleur, finAn: () => null,
      profAn: y => (profilDe[i.id] ? profilDe[i.id].annee(y) : SANS_PROFIL),
    })),
    ...C.postes_hors_csbm.map(p => ({
      id: p.id, label: p.libelle, col: 1, cat: p.categorie, horsCSBM: p.perimetres,
      finAn: y => financementAnnee(p.financement, y),
      // montant lu dans un agrégat de l'année (indemnités journalières de l'ONDAM)
      montantAn: p.montant_agregat ? (y => (agregats.annees[y] && agregats.annees[y][p.montant_agregat] ? agregats.annees[y][p.montant_agregat].valeur : null)) : null,
      provAn: p.montant_agregat ? (y => provenance(agregats.annees[y][p.montant_agregat])) : null,
      profAn: () => SANS_PROFIL, pFin: p.financement ? provenance(p.financement) : null,
      methodeFin: p.financement ? p.financement.methode || null : null,
    })),
  ];
  ACTEURS.forEach(a => { if (!a.provAn) a.provAn = () => a.pFin; });
  ACTEURS.forEach(a => { if (!a.montantAn) a.montantAn = y => { const m = a.finAn(y); return m ? sommeValeurs(m) : null; }; });
  const PAR_ID = Object.fromEntries(ACTEURS.map(a => [a.id, a]));

  // ---- Regroupements (vues agrégées) -----------------------------------------
  const AGG_ACTEURS = C.regroupements_offreurs.map(a => ({ id: a.id, label: a.libelle, court: a.court || null, cat: a.categorie, order: a.ordre }));
  const AGG_ACTEUR_MAP = Object.fromEntries(C.offreurs.map(o => [o.id, o.regroupement]));
  // Provenance d'un regroupement d'offreurs : un offreur estimé comme part d'un
  // poste (champ drees.poids) ne rend pas le regroupement estimé si tous les
  // offreurs qui se partagent ce poste y figurent : la somme est le poste publié.
  const PROV_REGROUPEMENT = {};
  for (const r of C.regroupements_offreurs) {
    const membres = C.offreurs.filter(o => o.regroupement === r.id);
    PROV_REGROUPEMENT[r.id] = combiner(...membres.map(o => {
      const d = o.drees;
      if (!d || !d.poids) return provenance(o.financement);
      const cle = d.postes.join('+');
      const groupe = C.offreurs.filter(x => x.drees && x.drees.poids && x.drees.postes.join('+') === cle);
      if (!groupe.every(x => x.regroupement === r.id)) return provenance(o.financement);
      return { statut: d.postes.length > 1 ? 'calcule' : 'officiel', controle: o.financement.date_controle || null };
    }));
  }
  // Regroupement dont le total est publié (structures d'exercice coordonné :
  // poste p21400 et lignes « Structures territoriales » de la DREES) alors que
  // le partage entre ses offreurs et par financeur est estimé : le nœud prend
  // la provenance du total, ses flux restent estimés et sans fourchette.
  const TOTAL_REGROUPEMENT = {};
  for (const r of C.regroupements_offreurs) if (r.total) TOTAL_REGROUPEMENT[r.id] = provenance(r.total);
  const AGG_DEST = E.regroupements_destinations.map(d => ({ id: d.id, label: d.libelle, group: d.famille, order: d.ordre, importPart: IMPORTS[d.id] }));
  const GROUP_TO_AGG = Object.fromEntries(AGG_DEST.map(d => [d.group, d.id]));
  const AGG_DEST_MAP = {};
  DESTINATIONS.forEach(d => { AGG_DEST_MAP[d.id] = GROUP_TO_AGG[d.group]; });
  // destinations retirées (anciens liens) : identifiant → nœud qui les reprend
  const ANCIENNES_DEST = Object.fromEntries((E.anciennes_destinations || []).map(d => [d.id, d.vers]));

  // ---- ONDAM -----------------------------------------------------------------
  const SO = C.ondam.sous_objectifs;
  const ONDAM_POSTES = Object.fromEntries(C.ondam.postes.map(p => [p.id, p]));
  // Financeurs détaillés dont la part forme l'assiette « regroupement ».
  const ONDAM_ASSIETTE = C.ondam.assiette_financeurs;
  const ONDAM_FINANCEUR = C.ondam.financeur || { libelle: FINANCEURS[0].label };
  const montantSO = (so, y) => YEARS[y].enr.ondam_sous_objectifs.valeurs[so.id];

  // ---- Construction du graphe détaillé (CSBM ou DCSi) ------------------------
  function buildDetailed(year, perimetre = 'csbm', options = {}) {
    if (perimetre !== 'csbm' && perimetre !== 'dcsi') throw new Error(`Périmètre non pris en charge : ${perimetre}`);
    const avecEcarts = options.ecarts !== false;
    if (!YEARS[year]) year = DEFAULT_YEAR;
    const Y = YEARS[year];
    const inP = a => (!a.horsCSBM || a.horsCSBM.indexOf(perimetre) >= 0);
    const nodes = {}, links = [];
    FINANCEURS.forEach((f, i) => { nodes[f.id] = { id: f.id, label: f.label, kind: 'financeur', col: 0, finId: f.id, value: 0, order: i }; });
    DESTINATIONS.forEach((d, i) => { nodes[d.id] = { id: d.id, label: d.label, kind: 'dest', col: 3, group: d.group, importPart: d.importPart || 0, value: 0, order: i }; });
    ACTEURS.forEach((a, i) => {
      if (!inP(a)) return;
      nodes[a.id] = { id: a.id, label: a.label, ...(a.court ? { court: a.court } : {}), kind: a.interm ? 'interm' : 'acteur', col: a.col, cat: a.cat, color: a.color || null, value: 0, order: i, blockOrder: CATS[a.cat] && CATS[a.cat].ordre };
    });
    // Financeur majoritaire d'un offreur (attribution des flux en aval).
    const finAgr = {};
    const domFin = a => {
      const f = finAgr[a.id];
      if (!f) return 'secu';
      let dom = FIN_IDS[0];
      FIN_IDS.forEach(id => { if (f[id] > f[dom]) dom = id; });
      return dom;
    };

    // Financeurs → offreurs et postes
    ACTEURS.filter(a => a.col === 1 && nodes[a.id]).forEach(a => {
      const m = a.finAn(year);
      if (!m) throw new Error(`${a.id} : financement absent pour ${year}`);
      const prov = a.pFin;
      const agr = finAgr[a.id] = agreger(m);
      const total = nodes[a.id].value = sommeValeurs(m);
      // fourchette du montant de l'offreur : bornes réparties au prorata des financeurs
      const fo = a.fourchetteAn ? a.fourchetteAn(year) : null;
      FINANCEURS.forEach(f => {
        const val = agr[f.id];
        if (val < SEUIL_FINANCEMENT) return;
        nodes[f.id].value += val;
        const detail = Object.fromEntries(f.composantes.map(c => [c, m[c] || 0]));
        links.push({ a: f.id, b: a.id, value: val, financeur: f.id, group: null, kind: 'fin', prov, detail, ...(fo && total ? { bas: val * fo[0] / total, haut: val * fo[1] / total } : {}) });
      });
    });

    // Offreurs → intermédiaires et destinations, puis intermédiaires → destinations (CSBM seulement)
    if (perimetre === 'csbm') {
      ACTEURS.filter(a => a.col === 1 && nodes[a.id]).forEach(a => {
        const v = nodes[a.id].value, dom = domFin(a), { valeurs: prof, detail: dProf } = a.profAn(year);
        // « statutPropre » : statut de l'emploi seul, sans celui du montant reçu (src/fiabilite.js)
        const pAmont = options.statutPropre ? null : a.pFin;
        let emis = 0;
        for (const dest in prof) {
          const val = v * prof[dest];
          // flux de moins de 1 M€ non tracé, sauf s'il porte au moins 5 % du nœud (petits nœuds : CPTS en 2021, version 0.35.1)
          if (val < 0.001 && prof[dest] < PART_TOUJOURS_TRACEE) continue;
          const d = dProf[dest];
          const prov = combiner(pAmont, d.prov);
          const borne = { ...bornes(v, d), ...(options.statutPropre ? { estime: d.part ? val * d.estime / d.part : 0 } : {}) };
          if (nodes[dest] && nodes[dest].kind === 'interm') {
            nodes[dest].value += val; emis += val;
            links.push({ a: a.id, b: dest, value: val, financeur: dom, group: 'biens', kind: 'mid', prov, ...borne });
          } else if (nodes[dest]) {
            nodes[dest].value += val; emis += val;
            links.push({ a: a.id, b: dest, value: val, financeur: dom, group: nodes[dest].group, kind: 'dest', prov, ...borne });
          }
        }
        if (avecEcarts) ajouterEcart(nodes, links, a.id, v, emis, dom, combiner(pAmont, ...Object.values(dProf).map(d => d.prov)));
      });
      ACTEURS.filter(a => a.col === 2 && nodes[a.id]).forEach(a => {
        const v = nodes[a.id].value, { valeurs: prof, detail: dProf } = a.profAn(year);
        const pAmont = combiner(...links.filter(l => l.b === a.id).map(l => l.prov));
        let emis = 0;
        for (const dest in prof) {
          const val = v * prof[dest];
          if ((val < 0.001 && prof[dest] < PART_TOUJOURS_TRACEE) || !nodes[dest]) continue;
          const d = dProf[dest];
          nodes[dest].value += val; emis += val;
          links.push({ a: a.id, b: dest, value: val, financeur: 'secu', group: nodes[dest].group, kind: 'dest', prov: combiner(pAmont, d.prov), ...bornes(v, d), ...(options.statutPropre ? { estime: d.part ? val * d.estime / d.part : 0 } : {}) });
        }
        if (avecEcarts) ajouterEcart(nodes, links, a.id, v, emis, 'secu', combiner(pAmont, ...Object.values(dProf).map(d => d.prov)));
      });
    }

    // Pas de calage : la colonne des financeurs est la somme des financements
    // des postes. Les tests vérifient qu'elle égale l'agrégat publié (total) et
    // son financement publié : les financeurs portent la provenance de ce dernier.
    const target = perimetre === 'dcsi' ? Y.dcsi : Y.csbm;
    const enrFin = perimetre === 'dcsi' ? Y.enr.financement_dcsi : Y.enr.financement_csbm;
    if (enrFin) FIN_IDS.forEach(id => { if (nodes[id]) nodes[id].prov = provenance(enrFin); });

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
      if (l.detail) { o.detail = o.detail || {}; for (const c in l.detail) o.detail[c] = (o.detail[c] || 0) + l.detail[c]; }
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
      const lien = { a: o.a, b: o.b, value: o.value, financeur: fin, group, kind, prov: o.prov, ...(o._borne ? { bas: o.bas, haut: o.haut } : {}) };
      if (o.detail) lien.detail = o.detail;
      return lien;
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

  // publie : les montants sont ceux du financement ; faux dans la vue « Professionnels », réduite aux rémunérations (estimées)
  function collapseActors(base, publie = true) {
    const orig = base.nodes;
    const mapId = id => (orig[id] && orig[id].kind === 'acteur' && AGG_ACTEUR_MAP[id]) ? AGG_ACTEUR_MAP[id] : id;
    const newNodes = AGG_ACTEURS.map(a => ({ id: a.id, label: a.label, ...(a.court ? { court: a.court } : {}), kind: 'acteur', col: 1, cat: a.cat, value: 0, order: a.order, blockOrder: a.order }));
    applyCollapse(base, mapId, newNodes, n => n.kind === 'acteur' && AGG_ACTEUR_MAP[n.id]);
    // financement d'un regroupement : provenance du regroupement (voir PROV_REGROUPEMENT)
    if (publie) base.links.forEach(l => { if (l.kind === 'fin' && PROV_REGROUPEMENT[l.b]) l.prov = PROV_REGROUPEMENT[l.b]; });
    if (publie) AGG_ACTEURS.forEach(a => { if (base.nodes[a.id] && PROV_REGROUPEMENT[a.id]) base.nodes[a.id].prov = PROV_REGROUPEMENT[a.id]; });
    for (const [id, prov] of Object.entries(TOTAL_REGROUPEMENT)) {
      if (!base.nodes[id]) continue;
      if (publie) base.nodes[id].prov = prov;
      base.links.forEach(l => { if (l.b === id || l.a === id) { delete l.bas; delete l.haut; } });
    }
    return base;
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
    const provSecu = base.nodes.secu.prov;
    delete base.nodes.secu;
    FIN_DETAIL.forEach((f, i) => { base.nodes[f.id] = { id: f.id, label: f.label, kind: 'financeur', col: 0, finId: f.id, value: 0, order: i, ...(provSecu ? { prov: provSecu } : {}) }; });
    // les autres financeurs suivent, dans leur ordre, après une place libre
    FIN_IDS.slice(1).forEach((id, i) => { if (base.nodes[id]) base.nodes[id].order = FIN_DETAIL.length + 1 + i; });
    const out = [];
    base.links.forEach(l => {
      if (l.a === 'secu') {
        FIN_DETAIL.forEach(f => {
          const v = l.detail ? l.detail[f.id] || 0 : 0;
          if (v < SEUIL_FINANCEMENT) return;
          base.nodes[f.id].value += v;
          const k = l.value ? v / l.value : 0;
          out.push(Object.assign({}, l, { a: f.id, financeur: f.id, value: v }, l.bas != null ? { bas: l.bas * k, haut: l.haut * k } : {}));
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
  // Chaque sous-objectif (montant de l'année) est réparti entre ses postes.
  // Depuis la version 0.36.0, un poste dont le montant est publié (indemnités
  // journalières) prend ce montant ; un poste mesuré par la CSBM prend son
  // assiette (financement par la Sécurité sociale de ses offreurs). Le reste du
  // sous-objectif n'est pas réparti : s'il est positif, il forme un poste « non
  // rapproché » (colonne des postes) ; s'il est négatif (assiettes de la CSBM
  // au-delà du sous-objectif), les postes reçoivent le sous-objectif au prorata
  // de leur assiette et le dépassement vient d'un nœud d'écart de la colonne
  // des financeurs, compté dans leur hauteur et non dans leur montant (comme
  // l'« Excédent de répartition »). Écart affiché, jamais absorbé.
  // Version 0.93 : les soins de ville prennent les lignes publiées par la Commission des comptes
  // (data/consommation.json, ondam.postes_publies ; voir buildOndam) ; leur reste réunit les
  // cotisations prises en charge et les dépenses de crise.
  // Option ecarts: false : répartition au prorata de l'original, sans écart
  // (non-régression). Version 0.38.0 : les honoraires des praticiens libéraux
  // en clinique passent des établissements privés aux médecins libéraux (voir
  // buildOndam) ; libellés des écarts : « Soins de ville hors CSBM »,
  // « Déficit hospitalier et autres écarts ».
  // Sous-objectif de plusieurs postes, écarts affichés (voir ci-dessus).
  // Renvoie le rang d'affichage suivant.
  function ondamAvecEcarts(so, year, raw, pRaw, nodes, links, ord, publies = new Set()) {
    const Y = YEARS[year];
    const total = montantSO(so, year);
    const pSO = combiner(provenance(Y.enr.ondam_sous_objectifs), provenance(Y.enr.ondam));
    const fixe = id => ONDAM_POSTES[id] && (ONDAM_POSTES[id].assiette === 'poste_hors_csbm' || publies.has(id));
    const fixes = so.postes.filter(id => ONDAM_POSTES[id] && fixe(id));
    const variables = so.postes.filter(id => ONDAM_POSTES[id] && !fixe(id));
    const sFixe = fixes.reduce((s, id) => s + (raw[id] || 0), 0);
    const sVar = variables.reduce((s, id) => s + (raw[id] || 0), 0);
    const reste = total - sFixe - sVar;
    if (total - sFixe < -SEUIL_ARRONDI_ONDAM) throw new Error(`ONDAM ${year} : les postes publiés dépassent le sous-objectif ${so.id}`);
    // facteur des postes mesurés par la CSBM : 1, sauf si leurs assiettes dépassent le sous-objectif
    const f = reste < 0 && sVar > 0 ? (total - sFixe) / sVar : 1;
    // Le reste est une différence de montants publiés (sous-objectif, financement
    // de la CSBM par la Sécurité sociale pour l'ensemble des offreurs du
    // sous-objectif, postes publiés) : statut « calculé » au plus.
    const pEcart = combiner(pSO, ...fixes.map(id => pRaw[id]), ...variables.map(id => pRaw[id] || HYPOTHESE));
    const provReste = { statut: pEcart.statut === 'officiel' ? 'officiel' : 'calcule', controle: pEcart.controle };
    const poste = (id, v, prov) => {
      const m = ONDAM_POSTES[id];
      nodes[id] = { id, label: m.libelle, kind: 'acteur', col: 1, cat: m.categorie, so: so.id, value: v, order: ord, blockOrder: ord, prov };
      ord++;
      nodes.secu.value += v;
      links.push({ a: 'secu', b: id, value: v, financeur: 'secu', group: null, kind: 'fin', prov });
    };
    so.postes.forEach(id => {
      if (!ONDAM_POSTES[id]) return;
      // poste publié : son montant et sa provenance ; poste mesuré par la
      // CSBM : hypothèse que l'ONDAM le finance comme la CSBM (estimé)
      if (fixe(id)) poste(id, raw[id] || 0, combiner(pRaw[id] || HYPOTHESE));
      else poste(id, (raw[id] || 0) * f, combiner(pSO, pRaw[id] || HYPOTHESE, HYPOTHESE));
    });
    if (reste > SEUIL_ARRONDI_ONDAM) {
      const id = idEcartOndam(so, 'reste');
      nodes[id] = { id, label: LIB_ECART[id] || `${so.libelle} : hors CSBM`, ...(COURT_ECART[id] ? { court: COURT_ECART[id] } : {}), kind: 'ecart', col: 1, group: 'ecart', so: so.id, value: reste, order: ord, blockOrder: ord, prov: provReste };
      ord++;
      nodes.secu.value += reste;
      links.push({ a: 'secu', b: id, value: reste, financeur: 'secu', group: 'ecart', kind: 'ecart', prov: provReste });
    } else if (reste < -SEUIL_ARRONDI_ONDAM) {
      const id = idEcartOndam(so, 'depasse');
      nodes[id] = { id, label: LIB_ECART[id] || `${so.libelle} : au-delà du sous-objectif`, ...(COURT_ECART[id] ? { court: COURT_ECART[id] } : {}), kind: 'ecart', col: 0, group: 'ecart', value: -reste, order: ORDRE_ECART, prov: provReste };
      variables.forEach(v => {
        const n = nodes[v];
        const x = (raw[v] || 0) - n.value;
        if (x <= SEUIL_FINANCEMENT) return;
        n.excedent = (n.excedent || 0) + x;
        links.push({ a: id, b: v, value: x, financeur: 'ecart', group: null, kind: 'ecart', prov: provReste });
      });
    }
    return ord;
  }

  const idEcartOndam = (so, sens) => `ecart_ondam_${so.id}_${sens}`;
  // Nœud d'écart de la vue ONDAM entre un sous-objectif et ses postes.
  const estEcartOndam = id => typeof id === 'string' && id.startsWith('ecart_ondam_');
  function buildOndam(year, opts = {}) {
    const avecEcarts = opts.ecarts !== false;
    if (!YEARS[year]) year = DEFAULT_YEAR;
    const Y = YEARS[year];
    const pOndam = provenance(Y.enr.ondam);
    // Assiette « regroupement » : part des offreurs de la CSBM financée par les
    // financeurs détaillés de l'assiette (data : ondam.assiette_financeurs).
    const amoAgg = {}, pAgg = {};
    ACTEURS.filter(a => a.col === 1 && !a.horsCSBM).forEach(a => {
      const g = AGG_ACTEUR_MAP[a.id];
      if (!g) return;
      const m = a.finAn(year) || {};
      amoAgg[g] = (amoAgg[g] || 0) + ONDAM_ASSIETTE.reduce((s, c) => s + (m[c] || 0), 0);
      pAgg[g] = combiner(pAgg[g], a.pFin);
    });
    const raw = {}, pRaw = {};
    AGG_ACTEURS.forEach(a => { raw[a.id] = amoAgg[a.id] || 0; pRaw[a.id] = pAgg[a.id]; });
    SO.forEach(so => so.postes.forEach(id => {
      const p = ONDAM_POSTES[id];
      if (p && p.assiette === 'regroupement' && p.regroupements) {
        // poste ONDAM qui réunit plusieurs familles du diagramme (établissements publics et ESPIC)
        raw[id] = p.regroupements.reduce((s, r) => s + (amoAgg[r] || 0), 0);
        pRaw[id] = combiner(...p.regroupements.map(r => pAgg[r]));
      }
      if (!p || p.assiette === 'regroupement') return;
      if (p.assiette === 'poste_hors_csbm') { raw[id] = PAR_ID[id].montantAn(year) || 0; pRaw[id] = PAR_ID[id].provAn(year); }
      else if (p.assiette === 'sous_objectif') { raw[id] = montantSO(so, year); pRaw[id] = null; }
    }));
    // Accords des maisons de santé et des CPTS (version 0.37.0) : dans la vue
    // avec écarts, l'assiette du poste prend les montants dus au titre de
    // l'exercice (dernier exercice estimé) au lieu de la part de ces offreurs
    // dans la CSBM ; la différence diminue le reste non rapproché du
    // sous-objectif.
    const methodesOndam = {};
    if (avecEcarts) SO.forEach(so => so.postes.forEach(id => {
      const p = ONDAM_POSTES[id];
      if (!p || !p.accords) return;
      let remplace = false;
      for (const [o, rec] of Object.entries(p.accords)) {
        if (!rec || !rec.par_annee) continue;
        const v = rec.par_annee[year];
        if (!PAR_ID[o]) continue;
        if (v == null) throw new Error(`ONDAM ${year} : montant de l’accord ${o} manquant`);
        const m = PAR_ID[o].finAn(year) || {};
        raw[id] = (raw[id] || 0) + v - ONDAM_ASSIETTE.reduce((s, c) => s + (m[c] || 0), 0);
        const st = (rec.statut_par_annee && rec.statut_par_annee[year]) || rec.statut;
        pRaw[id] = combiner(pRaw[id], { statut: st, controle: rec.date_controle || null });
        remplace = true;
      }
      if (remplace && p.accords.methode) methodesOndam[id] = p.accords.methode;
    }));
    // Honoraires des praticiens libéraux en clinique (version 0.38.0) : comptés
    // dans la CSBM avec les cliniques, mais dans le sous-objectif « soins de
    // ville » de l'ONDAM. Dans la vue avec écarts, leur part Sécurité sociale
    // (mode de financement de l'offreur, data : ondam.postes[].transferts)
    // passe de l'assiette du poste d'origine à celle du poste d'accueil
    // (statut estimé : classement déduit de deux indices concordants).
    if (avecEcarts) SO.forEach(so => so.postes.forEach(id => {
      const p = ONDAM_POSTES[id];
      if (!p || !p.transferts) return;
      for (const t of p.transferts) {
        const groupe = (C.modes_remuneration && C.modes_remuneration.groupes || []).find(g => g.offreur === t.offreur);
        const mode = groupe && groupe.modes.find(m => m.id === t.mode);
        if (!mode) throw new Error(`ONDAM : mode ${t.offreur}.${t.mode} introuvable`);
        const m = mode.financement.par_annee[year] || {};
        const v = ONDAM_ASSIETTE.reduce((s, c) => s + (m[c] || 0), 0);
        raw[id] = (raw[id] || 0) + v;
        raw[t.de] = (raw[t.de] || 0) - v;
        // estimation (classement déduit d'indices) dont la valeur d'entrée, le
        // mode publié, est contrôlée : la date de contrôle est celle du mode
        const prov = combiner(provenance(mode.financement), { statut: 'estime', controle: mode.financement.date_controle || null });
        pRaw[id] = combiner(pRaw[id], prov);
        pRaw[t.de] = combiner(pRaw[t.de], prov);
        if (t.methode) methodesOndam[id] = methodesOndam[id] ? methodesOndam[id] + ' ' + t.methode : t.methode;
        if (t.methode_origine) methodesOndam[t.de] = methodesOndam[t.de] ? methodesOndam[t.de] + ' ' + t.methode_origine : t.methode_origine;
      }
    }));
    // Soins de ville ligne à ligne (version 0.93) : montants publiés par la Commission des comptes, au lieu de
    // l'assiette de la CSBM. Une ligne partagée entre des postes l'est selon le financement de leurs offreurs par la
    // Sécurité sociale (estimé) ; l'exercice coordonné garde son montant, déduit des honoraires médicaux.
    const publies = new Set(), PP = avecEcarts ? C.ondam.postes_publies : null;
    if (PP && PP.par_annee[year]) {
      const lignes = PP.par_annee[year], statut = (PP.statut_par_annee && PP.statut_par_annee[year]) || PP.statut;
      const amo = id => { const m = PAR_ID[id].finAn(year) || {}; return ONDAM_ASSIETTE.reduce((s, c) => s + (m[c] || 0), 0); };
      const recu = {}, pRecu = {};
      const ajouter = (id, v, st) => { recu[id] = (recu[id] || 0) + v; pRecu[id] = combiner(pRecu[id], { statut: st, controle: PP.date_controle }); };
      for (const [k, vers] of Object.entries(PP.repartition)) {
        if (typeof vers === 'string') { ajouter(vers, lignes[k], PP.calcules.includes(k) ? 'calcule' : statut); continue; }
        // les honoraires des praticiens en clinique (transferts) sont dans l'assiette du poste, pas dans ses offreurs
        const poids = Object.fromEntries(Object.entries(vers).map(([id, o]) => [id, o.reduce((s, x) => s + amo(x), 0) + ((ONDAM_POSTES[id].transferts || []).length ? raw[id] - (amoAgg[id] || 0) : 0)]));
        const t = Object.values(poids).reduce((s, v) => s + v, 0), reste = lignes[k] - (raw[ID_EXERCICE_COORDONNE] || 0);
        for (const [id, w] of Object.entries(poids)) ajouter(id, reste * w / t, 'estime');
      }
      if (raw[ID_EXERCICE_COORDONNE]) { recu[ID_EXERCICE_COORDONNE] = raw[ID_EXERCICE_COORDONNE]; pRecu[ID_EXERCICE_COORDONNE] = combiner(pRaw[ID_EXERCICE_COORDONNE], HYPOTHESE); }
      for (const [id, v] of Object.entries(recu)) {
        raw[id] = v; pRaw[id] = pRecu[id]; publies.add(id);
        if (PP.methodes[id]) methodesOndam[id] = methodesOndam[id] ? PP.methodes[id] + ' ' + methodesOndam[id] : PP.methodes[id];
      }
    }
    const nodes = {}, links = [];
    nodes.secu = { id: 'secu', label: ONDAM_FINANCEUR.libelle, kind: 'financeur', col: 0, finId: 'secu', value: 0, order: 0, prov: pOndam };
    let ord = 0;
    SO.forEach(so => {
      if (avecEcarts && so.postes.length > 1) { ord = ondamAvecEcarts(so, year, raw, pRaw, nodes, links, ord, publies); return; }
      const sum = so.postes.reduce((s, id) => s + (raw[id] || 0), 0) || 1;
      const f = montantSO(so, year) / sum;
      // Un poste seul dans son sous-objectif reçoit le montant du sous-objectif ;
      // sinon son montant dépend des assiettes de tous les postes.
      const prov = combiner(provenance(Y.enr.ondam_sous_objectifs), pOndam,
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
    for (const [id, m] of Object.entries(methodesOndam)) if (nodes[id]) nodes[id].methodeOndam = m;
    // Écart d'arrondi de publication : les sous-objectifs publiés, arrondis à
    // 0,1 Md€, peuvent ne pas totaliser exactement l'ONDAM publié. L'écart est
    // affiché comme un poste à part, sans être réparti.
    const ecart = Y.ondam - nodes.secu.value;
    if (ecart > SEUIL_ARRONDI_ONDAM) {
      nodes[ID_ECART_ONDAM] = { id: ID_ECART_ONDAM, label: LIB_ECART[ID_ECART_ONDAM], kind: 'ecart', col: 1, group: 'ecart', so: ID_ECART_ONDAM, value: ecart, order: ord, blockOrder: ord, prov: pOndam };
      nodes.secu.value += ecart;
      links.push({ a: 'secu', b: ID_ECART_ONDAM, value: ecart, financeur: 'secu', group: 'ecart', kind: 'ecart', prov: pOndam });
    } else if (ecart < -SEUIL_ARRONDI_ONDAM) {
      throw new Error(`ONDAM ${year} : les sous-objectifs dépassent l'ONDAM de ${-ecart} Md€`);
    }
    // familles d'offreurs : sommes de montants publiés (src/familles-offreurs.js)
    return { nodes, links, year, total: Y.ondam, ...(publies.size ? { totauxPublies: true } : {}) };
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

  // ---- Intermédiaires masqués ------------------------------------------------------
  // Chaque intermédiaire (grossistes, achats des établissements) cède la place
  // à des flux directs de ses sources vers ses destinations, au prorata : le
  // flux a → I → x devient a → x, de montant (a → I) × (I → x) / (entrées de I).
  // Les totaux des offreurs et des destinations sont inchangés. Les flux
  // nouveaux s'ajoutent à un flux a → x déjà présent. Graphe modifié en place.
  function contournerIntermediaires(graphe) {
    const inter = Object.values(graphe.nodes).filter(n => n.kind === 'interm').map(n => n.id);
    if (!inter.length) return graphe;
    const estInter = new Set(inter);
    const gardes = graphe.links.filter(l => !estInter.has(l.a) && !estInter.has(l.b));
    const parCle = new Map(gardes.map(l => [l.a + '>' + l.b, l]));
    const ajouter = lien => {
      const cle = lien.a + '>' + lien.b, l = parCle.get(cle);
      if (!l) { parCle.set(cle, lien); gardes.push(lien); return; }
      const borne = l.bas != null || lien.bas != null;
      if (borne) {
        l.bas = (l.bas != null ? l.bas : l.value) + (lien.bas != null ? lien.bas : lien.value);
        l.haut = (l.haut != null ? l.haut : l.value) + (lien.haut != null ? lien.haut : lien.value);
      }
      if (lien.value > l.value) l.financeur = lien.financeur;
      l.value += lien.value;
      if (lien.estime != null) l.estime += lien.estime;
      l.prov = combiner(l.prov, lien.prov);
    };
    for (const id of inter) {
      const entrees = graphe.links.filter(l => l.b === id), sorties = graphe.links.filter(l => l.a === id);
      const total = entrees.reduce((s, l) => s + l.value, 0);
      if (!(total > 0)) continue;
      for (const e of entrees) {
        const k = e.value / total;
        for (const s of sorties) {
          const lien = { a: e.a, b: s.b, value: s.value * k, financeur: e.financeur, group: s.group, kind: s.kind, prov: combiner(e.prov, s.prov) };
          if (s.bas != null) { lien.bas = s.bas * k; lien.haut = s.haut * k; }
          if (s.estime != null) lien.estime = lien.value * (1 - (1 - e.estime / e.value) * (1 - s.estime / s.value));
          ajouter(lien);
        }
      }
      delete graphe.nodes[id];
    }
    graphe.links = gardes;
    return graphe;
  }

  // ---- Point d'entrée ------------------------------------------------------------
  // opts : perimetre (csbm | ondam | dcsi), detailFin, detailOff, detailDest, ecarts,
  // detailMembres (offreur, ou liste d'offreurs, remplacé par ses membres de
  // niveau 2, voir niveaux.js),
  // detailFinanceur (financeur, ou liste de financeurs, remplacé par ses
  // composantes, CSBM, voir financeurs.js),
  // modes (offreur dont les modes de financement forment la colonne 0,5),
  // intermediaires (false : intermédiaires masqués, flux directs au prorata),
  // secteurs (vrai : blocs de médecins subdivisés par secteur conventionnel,
  // voir secteurs.js ; CSBM et DCSi).
  function buildGraph(year, opts = {}) {
    const perimetre = opts.perimetre || 'csbm';
    if (perimetre === 'ondam') return attribuerProvenance(buildOndam(year, opts));
    // dépenses par pathologie (lot 5, version 0.46.0) : graphe propre, hors des financeurs
    if (perimetre === PERIMETRE_PATHOLOGIES) {
      if (!PATHOLOGIES) throw new Error('Données des pathologies absentes');
      return PATHOLOGIES.graphe(year, { zoom: opts.zoom || null, detail: !!opts.detailGroupes, filtres: opts.filtres || {} });
    }
    // établissements (version 0.90) : graphe propre, leurs financements
    if (perimetre === PERIMETRE_ETABLISSEMENTS) {
      if (!ETABLISSEMENTS) throw new Error('Financement des établissements : données absentes');
      return ETABLISSEMENTS.graphe(year, { zoom: opts.zoom || null, filtres: opts.filtres || {} });
    }
    // professions (version 0.75.0) : graphe de la CSBM dont la colonne des
    // destinations cède la place aux professions (src/professions.js), avant
    // le contournement des intermédiaires et le regroupement des offreurs
    const metiers = perimetre === PERIMETRE_PROFESSIONS;
    if (metiers && !METIERS) throw new Error('Données des professions absentes');
    const base = buildDetailed(year, metiers ? 'csbm' : perimetre, opts);
    // montants des familles d'offreurs : sommes de postes publiés (src/familles-offreurs.js)
    if (!metiers) base.totauxPublies = true;
    if (metiers) METIERS.transformerGraphe(base, { zoom: opts.zoomMetier || null, detail: !!opts.detailMetiers });
    if (opts.intermediaires === false) contournerIntermediaires(base);
    if (!opts.detailOff && !opts.detailMembres) collapseActors(base, !metiers);
    if (!opts.detailDest && !metiers) collapseDest(base);
    // niveau 2 : l'offreur detailMembres cède la place à ses membres (avant la
    // ventilation des financeurs, qui lit le détail de chaque flux)
    if (opts.detailMembres) for (const o of [].concat(opts.detailMembres)) NIVEAUX.detaillerGraphe(base, o, year);
    // modes de financement : colonne entre les financeurs et l'offreur
    // (vue isolée d'un offreur, voir remunerations.js)
    if (opts.modes) MODES.insererModes(base, opts.modes, year);
    // secteurs conventionnels des médecins : chaque bloc ventilable cède la
    // place à trois bandes (avant la ventilation des financeurs)
    if (opts.secteurs && SECTEURS && !opts.modes) SECTEURS.ventilerGraphe(base, year);
    if (opts.detailFin) splitFinanceurs(base);
    // niveaux des financeurs (CSBM) : le financeur detailFinanceur cède la
    // place à ses composantes, ses ancêtres aussi (voir financeurs.js)
    if (opts.detailFinanceur && (perimetre === 'csbm' || metiers)) for (const c of [].concat(opts.detailFinanceur)) FINANCEURS_NIV.detaillerGraphe(base, c, year);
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
  // annee : les sources de sa structure (par défaut, celles de l'année de référence des profils)
  function sourcesEmploi(id, annee = null) {
    const de = p => (p && annee ? profilAnnee(p, anneeStructure(annee)) : p);
    const vues = new Set(), sources = [];
    const parcourir = p => {
      if (!p || vues.has(p.id)) return;
      vues.add(p.id);
      for (const c of p.composantes) {
        for (const s of [c.source, c.bloc && E.blocs[c.bloc].source]) if (s && s !== 'prototype' && !sources.includes(s)) sources.push(s);
        if (c.profil) parcourir(de(PROFILS[c.profil]));
      }
    };
    parcourir(de(profilDe[id] && profilDe[id].profil));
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
      const part = Object.values(a.profAn(year).valeurs).reduce((s, x) => s + x, 0);
      liste.push({ id: n.id, label: n.label, regroupement: AGG_ACTEUR_MAP[n.id] || null, recu: n.value, part, ecart: nonReparti - excedent });
    });
    return liste;
  }

  // ---- Niveaux de détail des financeurs (CSBM, version 0.26.0) -----------------
  const FINANCEURS_NIV = creerNiveauxFinanceurs(donnees, { FINANCEURS, FIN_DETAIL, AGG_ACTEUR_MAP, ANNEES: Object.keys(YEARS).map(Number) });
  // ---- Niveaux de détail des offreurs (familles, types, membres) ----------------
  const NIVEAUX = creerNiveaux(donnees, { FINANCEURS, FIN_DETAIL, AGG_ACTEURS, AGG_ACTEUR_MAP, ACTEURS, DESTINATIONS, AGG_DEST, AGG_DEST_MAP, FIN: FINANCEURS_NIV });
  // ---- Modes de financement (vue isolée d'un offreur) ---------------------------
  const MODES = creerModes(donnees, { FINANCEURS, AGG_ACTEUR_MAP, ACTEURS }, NIVEAUX);
  // ---- Secteurs conventionnels des médecins (version 0.53.0) --------------------
  const SECTEURS = creerSecteurs(donnees, { NIVEAUX, FINANCEURS, AGG_ACTEUR_MAP });
  // financement propre des membres des médecins, tiré de leurs dépassements (version 0.57.0)
  if (SECTEURS) NIVEAUX.lierFinancements(SECTEURS.financementsDesMembres);
  // cible d'un flux de financement → offreur (membre de niveau 2, mode, bande d'un secteur)
  const versOffreur = id => (NIVEAUX.estMembre(id) ? NIVEAUX.membre(id).parent : MODES.estMode(id) ? MODES.mode(id).parent : null);
  FINANCEURS_NIV.lier(id => {
    const b = SECTEURS && SECTEURS.bande(id);
    return b ? (versOffreur(b.base) || b.base) : versOffreur(id);
  });

  // Dépenses par pathologie (lot 5) : vue à part, si les données sont chargées.
  const PATHOLOGIES = donnees.pathologies ? creerPathologies(donnees.pathologies) : null;
  // Financement des établissements (version 0.90) : vue à part.
  const ETABLISSEMENTS = creerEtablissements(donnees, { FINANCEURS, FIN_DETAIL });
  const METIERS = donnees.professions ? creerMetiers(donnees, combiner) : null;
  // calcul à la demande : un jeu de données sans règle pour un flux ne bloque que cette vue
  if (METIERS) for (const y of Object.keys(YEARS)) {
    let total;
    Object.defineProperty(YEARS[y], 'professions', { enumerable: true, configurable: true, get: () => (total !== undefined ? total : (total = buildGraph(+y, { perimetre: PERIMETRE_PROFESSIONS }).total)) });
  }

  return {
    YEARS, DEFAULT_YEAR, PATHOLOGIES, ETABLISSEMENTS, METIERS, NIVEAUX, MODES, SECTEURS, FINANCEURS_NIV, FINANCEURS, FIN_IDS, FIN_DETAIL, SECU_SET, CATS, GROUPS, DESTINATIONS, ACTEURS, PERIMETRES, PROFESSIONS, FAMILLES_OFFREURS,
    AGG_ACTEURS, AGG_DEST, AGG_ACTEUR_MAP, ANCIENNES_DEST, SO, ID_NON_REPARTI, ID_EXCEDENT, ID_ECART_ONDAM, estEcartOndam,
    IMPORTS, IMPORTS_F, PROFILS, ONDAM_FINANCEUR, TOTAL_REGROUPEMENT,
    buildGraph, buildBase, buildOndam, importations, importationsFourchette, ecartsProfils, sourcesEmploi, anneeStructure,
  };
}
