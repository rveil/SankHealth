// Mise en perspective d'une entité (fiche) : montant et rang, part du
// périmètre, décomposition par financeur, évolution sur la série, euros par
// habitant, par professionnel, part du PIB pour les agrégats ; honoraires
// par professionnel libéral, par spécialité et par profession (lot 4).
//
// Données de contexte : data/perspective.json (population, PIB, effectifs de
// professionnels), au schéma des enregistrements. Un ratio est « calculé » ;
// son statut affiché est le moins bon de ses composantes. Une donnée absente
// pour une année n'est pas affichée (valeur null), jamais estimée.
//
// Module sans dépendance au navigateur.

import { combiner, provenance } from './statut.js';
import { filtrerGraphe } from './filtres.js';
import { estFamilleOffreurs, regrouperEnFamilles } from './familles-offreurs.js';
import { optionsDeLaVue } from './vue.js';
import { montantPerimetre, PERIMETRE as PERIMETRE_PROFESSIONS } from './professions-vue.js';

export const PREFIXE_PERIMETRE = 'perimetre.';
export const estPerimetre = id => typeof id === 'string' && id.startsWith(PREFIXE_PERIMETRE);

// Valeur d'un enregistrement par_annee pour une année et une clé.
function lire(enr, annee, cle) {
  if (!enr || !enr.par_annee) return null;
  const a = enr.par_annee[annee];
  return a && typeof a[cle] === 'number' ? a[cle] : null;
}
const PROV_CALCULE = { statut: 'calcule', controle: null };
// Provenance d'un ratio : calculé, au mieux, combiné à ses composantes.
const provRatio = (...provs) => {
  const p = combiner(...provs);
  return { statut: p.statut === 'officiel' ? 'calcule' : p.statut, controle: p.controle };
};

// Contexte d'une année : population (millions), PIB (Md€), avec provenance.
export function contexte(donnees, annee) {
  const P = donnees.perspective;
  if (!P) return { population: null, pib: null };
  const pop = lire(P.population, annee, 'france');
  const pib = lire(P.pib, annee, 'france');
  return {
    population: pop == null ? null : { valeur: pop, prov: provenance(P.population), source: P.population.source, provisoire: (P.population.provisoires || []).includes(String(annee)) },
    pib: pib == null ? null : { valeur: pib, prov: provenance(P.pib), source: P.pib.source, provisoire: (P.pib.provisoires || []).includes(String(annee)) },
  };
}

// Effectif de professionnels associé à une entité (offreur ou regroupement), ou null.
export function effectif(donnees, id, annee) {
  const P = donnees.perspective;
  if (!P || !P.effectifs || !P.correspondances_effectifs) return null;
  const c = P.correspondances_effectifs[id];
  if (!c) return null;
  const cles = Array.isArray(c.cles) ? c.cles : [c.cles];
  // situation en fin d'année (version 0.78.0, même convention que l'onglet Effectifs) : RPPS au 1er janvier N+1
  const date = +annee + 1;
  let total = 0;
  for (const k of cles) {
    const v = lire(P.effectifs, date, k);
    if (v == null) return null;
    total += v;
  }
  return { valeur: total, libelle: c.libelle, champ: c.champ || P.effectifs.champ || '', date: `au 1er janvier ${date}`, note: c.note || null, prov: provenance(P.effectifs), source: P.effectifs.source };
}

// Honoraires par professionnel libéral (lot 4) : honoraires de l'Assurance
// Maladie (data.ameli) divisés par l'effectif libéral exclusif et mixte de la
// même source, au 31 décembre. Même champ au numérateur et au dénominateur,
// différent de celui du montant du nœud (honoraires perçus aussi en clinique,
// libéraux seuls). Statut calculé. Une catégorie absente une année n'est pas
// affichée.
function honorairesDe(P, cles, annee) {
  let honoraires = 0, effectif = 0;
  for (const k of cles) {
    const h = lire(P.honoraires_liberaux, annee, k), n = lire(P.effectifs_liberaux, annee, k);
    if (h == null || n == null) return null;
    honoraires += h; effectif += n;
  }
  if (!(effectif > 0)) return null;
  const technique = cles.some(k => P.categories_liberaux && P.categories_liberaux[k] && P.categories_liberaux[k].technique);
  return { honoraires, effectif, valeur: honoraires * 1e9 / effectif, technique, prov: provRatio(provenance(P.honoraires_liberaux), provenance(P.effectifs_liberaux)) };
}
const sourcesHonoraires = P => [P.honoraires_liberaux.source, P.effectifs_liberaux.source];

// Lignes d'honoraires par professionnel d'une entité, et tableau de toutes les
// catégories d'un groupe (fiche des médecins spécialistes). null sans donnée.
export function honorairesParProfessionnel(donnees, id, annee) {
  const P = donnees.perspective;
  if (!P || !P.honoraires_liberaux || !P.effectifs_liberaux || !P.correspondances_honoraires) return null;
  const lignes = (P.correspondances_honoraires[id] || [])
    .map(c => { const h = honorairesDe(P, c.cles, annee); return h && { ...h, libelle: c.libelle }; })
    .filter(Boolean);
  const groupe = P.tableaux_honoraires && P.tableaux_honoraires[id];
  const cats = P.categories_liberaux || {};
  const tableau = groupe ? Object.keys(cats).filter(k => cats[k].groupe === groupe)
    .map(k => { const h = honorairesDe(P, [k], annee); return h && { ...h, id: k, libelle: cats[k].libelle }; })
    .filter(Boolean)
    .sort((a, b) => a.libelle.localeCompare(b.libelle, 'fr')) : null;
  if (!lignes.length && !(tableau && tableau.length)) return null;
  return { annee, lignes, tableau: tableau && tableau.length ? tableau : null, champ: P.effectifs_liberaux.champ || '', sources: sourcesHonoraires(P) };
}

// Montant d'une entité pour une année, dans la vue (réglages e).
// Renvoie { valeur, prov } ou null si l'entité est absente de la vue cette année.
export function montantEntite(modele, e, id, annee) {
  // vue « Pathologies » (version 0.46.0) : montant de l'année si elle est publiée
  const PA = modele.PATHOLOGIES;
  if (PA && (PA.estNoeud(id) || id === PREFIXE_PERIMETRE + 'pathologies')) {
    if (!PA.annees().includes(+annee)) return null;
    if (PA.estNoeud(id)) { const n = PA.noeudDe(id, +annee); return { valeur: n.value, prov: n.prov }; }
    const t = PA.graphe(+annee); return { valeur: t.totalPerimetre, prov: { statut: 'officiel', controle: PA.donnees.total.total.date_controle } };
  }
  // périmètre « Établissements » (version 0.90)
  const ET = modele.ETABLISSEMENTS;
  if (ET && (ET.estNoeud(id) || id === PREFIXE_PERIMETRE + 'etablissements')) {
    if (!ET.annees().includes(+annee)) return null;
    if (!ET.estNoeud(id)) return { valeur: ET.total(+annee), prov: { statut: 'estime', controle: null } };
    const n = ET.noeudDe(id, +annee); return n ? { valeur: n.value, prov: n.prov } : null;
  }
  if (estPerimetre(id)) {
    const p = id.slice(PREFIXE_PERIMETRE.length), Y = modele.YEARS[annee];
    if (!Y) return null;
    // vue « Professions » (version 0.75.0) : rémunération de l'année, en partie estimée
    if (p === PERIMETRE_PROFESSIONS) return modele.METIERS ? { valeur: montantPerimetre(modele, annee), prov: { statut: 'estime', controle: null } } : null;
    const enr = Y.enr[p];
    return { valeur: Y[p], prov: provenance(enr) };
  }
  // famille d'offreurs (version 0.80.0) : somme exacte de ses blocs dans la vue d'ensemble
  if (estFamilleOffreurs(modele, id)) {
    const { opts } = optionsDeLaVue(modele, { ...e, entite: null, isoler: false, detailler: false, selection: null, activeOff: null, detail: { ...e.detail, off: true } });
    let g;
    try { g = regrouperEnFamilles(modele, modele.buildGraph(annee, opts)); } catch { return null; }
    const n = g.nodes[id];
    return n ? { valeur: n.value, prov: n.prov } : null;
  }
  // vue isolée de l'entité, non détaillée : l'entité y figure comme un nœud
  // (un membre de niveau 2 parmi ceux de son offreur)
  const { opts } = optionsDeLaVue(modele, { ...e, entite: id, isoler: true, detailler: false });
  let g;
  try { g = modele.buildGraph(annee, opts); } catch { return null; }
  const n = g.nodes[id];
  return n ? { valeur: n.value, prov: n.prov } : null;
}

// Évolution montrée dans la fiche d'un nœud : pas pour l'aval (destinations,
// intermédiaires), dont les profils d'emploi d'une seule année sont appliqués à
// toutes les années : sa variation ne refléterait que celle des recettes des
// offreurs en amont (version 0.36.0). La comparaison d'années, qui le dit dans
// sa bannière, garde ses écarts. Pas non plus pour un nœud d'écart, qui n'est
// pas une dépense.
export const evolutionMontree = n => !!n && n.kind !== 'dest' && n.kind !== 'interm' && n.kind !== 'ecart';

// Série des montants sur toutes les années, et variation de la première à la
// dernière année disponible (euros courants).
export function evolution(modele, e, id) {
  const annees = Object.keys(modele.YEARS).sort();
  const serie = annees.map(a => {
    const m = montantEntite(modele, e, id, +a);
    return { annee: +a, valeur: m ? m.valeur : null, prov: m ? m.prov : null, provisoire: modele.YEARS[a].provisoire };
  }).filter(p => p.valeur != null);
  if (serie.length < 2) return { serie, variation: null };
  const a = serie[0], b = serie[serie.length - 1];
  return {
    serie,
    variation: { de: a.annee, a: b.annee, md: b.valeur - a.valeur, pct: a.valeur ? (b.valeur / a.valeur - 1) : null, prov: provRatio(a.prov, b.prov), provisoire: b.provisoire },
  };
}

// Rang de l'entité parmi les nœuds de même nature dans la vue.
export function rang(g, id) {
  const n = g.nodes[id];
  if (!n) return null;
  const pairs = Object.values(g.nodes).filter(x => x.col === n.col && x.kind === n.kind).sort((p, q) => q.value - p.value);
  return { rang: pairs.findIndex(x => x.id === id) + 1, sur: pairs.length };
}

// Décomposition par financeur d'une entité dans le graphe complet de la vue :
// financement direct pour un offreur ou un poste ; au prorata pour un
// intermédiaire ou une destination (statut calculé).
export function parFinanceur(modele, g, id) {
  const n = g.nodes[id];
  if (!n || n.kind === 'financeur' || n.col === 0) return null;
  const financeurs = Object.values(g.nodes).filter(x => x.kind === 'financeur');
  const lignes = [];
  // financement direct : offreur ou poste (s'il reçoit directement des
  // financeurs, ce qui n'est plus le cas quand les modes de financement
  // s'intercalent), ou mode de financement
  const direct = n.kind === 'mode' || (n.col === 1 && financeurs.some(f => g.links.some(x => x.a === f.id && x.b === id)));
  if (direct) {
    for (const f of financeurs) {
      const l = g.links.find(x => x.a === f.id && x.b === id);
      if (l && l.value > 1e-9) lignes.push({ id: f.id, label: f.label, valeur: l.value, prov: l.prov });
    }
    const total = lignes.reduce((s, l) => s + l.valeur, 0);
    return { lignes: lignes.map(l => ({ ...l, part: total ? l.valeur / total : 0 })), prorata: false };
  }
  for (const f of financeurs) {
    const sg = filtrerGraphe(g, [new Set([f.id]), new Set([id])]);
    const v = sg.nodes[id] ? sg.nodes[id].value : 0;
    if (v > 1e-9) lignes.push({ id: f.id, label: f.label, valeur: v, prov: sg.nodes[id].prov });
  }
  const total = lignes.reduce((s, l) => s + l.valeur, 0);
  return { lignes: lignes.map(l => ({ ...l, part: total ? l.valeur / total : 0 })), prorata: true };
}

// Décomposition par financeur d'un agrégat (CSBM, DCSi) : financement publié.
export function financementAgregat(modele, perimetre, annee) {
  const Y = modele.YEARS[annee];
  const enr = perimetre === 'dcsi' ? Y.enr.financement_dcsi : perimetre === 'csbm' ? Y.enr.financement_csbm : null;
  if (!enr || enr.unite !== 'Md€') return null;
  const total = Object.values(enr.valeurs).reduce((s, v) => s + v, 0);
  const libelles = Object.fromEntries([...modele.FIN_DETAIL, ...modele.FINANCEURS].map(f => [f.id, f.label]));
  return {
    lignes: Object.entries(enr.valeurs).filter(([, v]) => v > 1e-9)
      .map(([k, v]) => ({ id: k, label: libelles[k] || k, valeur: v, part: v / total, prov: provenance(enr) })),
    prorata: false,
  };
}

// Ratios d'une année : euros par habitant, par professionnel, part du PIB.
export function ratios(donnees, id, montant, annee, { agregat = false } = {}) {
  const ctx = contexte(donnees, annee);
  const r = { annee };
  if (ctx.population) r.parHabitant = { valeur: montant.valeur * 1e9 / (ctx.population.valeur * 1e6), prov: provRatio(montant.prov, ctx.population.prov), provisoire: ctx.population.provisoire };
  else r.parHabitant = null;
  const eff = agregat ? null : effectif(donnees, id, annee);
  if (eff && eff.valeur > 0) r.parProfessionnel = { valeur: montant.valeur * 1e9 / eff.valeur, effectif: eff.valeur, libelle: eff.libelle, champ: eff.champ, date: eff.date, note: eff.note, prov: provRatio(montant.prov, eff.prov) };
  else r.parProfessionnel = null;
  r.honoraires = agregat ? null : honorairesParProfessionnel(donnees, id, annee);
  if (agregat && ctx.pib) r.partPib = { valeur: montant.valeur / ctx.pib.valeur, pib: ctx.pib.valeur, prov: provRatio(montant.prov, ctx.pib.prov), provisoire: ctx.pib.provisoire };
  else r.partPib = null;
  r.manques = [];
  if (!ctx.population) r.manques.push('population');
  if (agregat && !ctx.pib) r.manques.push('PIB');
  return r;
}

export { PROV_CALCULE };
