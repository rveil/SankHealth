// Fiabilité et méthode de la vue affichée (version 0.96, demande de l'auteur ; versions 0.91 à 0.93 : trois parts
// et une hypothèse par périmètre). Pour chaque étape du diagramme :
//   - la part, en euros, des montants officiels, calculés et estimés, année par année (mêmes statuts que les fiches) ;
//   - la réserve propre à une année : données reprises d'une autre année, compte provisoire ;
//   - les hypothèses des estimations, avec le montant qui en dépend, de la plus lourde à la moins lourde.
// Tout suit la vue : zoom, filtres, année, et bloc choisi (seuls comptent alors les flux qui y entrent et en sortent).
//
// Emploi de l'argent : un flux affiché regroupe des flux fins, dont une partie seulement est estimée ; les parts sont
// donc lues dans le graphe entièrement détaillé de la même année, alors que le bloc est hachuré dès qu'une de ses
// composantes est estimée. Portée d'une hypothèse (data/textes.json, « fiabilite ») : des offreurs, des destinations ou
// un secteur tarifaire, à ce niveau le plus fin. L'argent d'un offreur est fongible : le répartir comme l'ensemble de
// ses dépenses est une convention, dite à part, et non une hypothèse (décision de l'auteur).
//
// Module sans dépendance au navigateur.

import { etatParDefaut } from './etat.js';
import { grapheDeLaVue, noeudsDeLEntite } from './vue.js';
import { gabarit } from './donnees.js';
import { fmt } from './format.js';
import { STATUTS } from './statut.js';
import { anneeStructure } from './annee-structure.js';

// Périmètres lus en deux étapes : la première va de la colonne des financeurs à la suivante.
export const ETAPES = { csbm: ['financement', 'emploi'], professions: ['financement', 'emploi'], etablissements: ['financement', 'emploi'] };
// Hypothèses écrites dans le panneau ; les autres sont comptées et se lisent dans « Sources et méthodes ».
export const MAX_HYPOTHESES = 3;
const SEUIL = 1e-6;

// Pourcentages entiers de somme 100 (plus forts restes).
export function pourcentagesEntiers(valeurs) {
  const t = valeurs.reduce((s, v) => s + v, 0);
  if (!(t > 0)) return valeurs.map(() => 0);
  const x = valeurs.map(v => 100 * v / t), r = x.map(Math.floor);
  const ordre = x.map((v, i) => [v - r[i], i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0, reste = 100 - r.reduce((s, v) => s + v, 0); k < reste; k++) r[ordre[k][1]]++;
  return r;
}

const NB = '\u00a0', somme = (l, f) => l.reduce((t, x) => t + f(x), 0);
const pourcentage = p => (p.valeur > 0 && p.pourcent === 0 ? `<${NB}1${NB}%` : p.pourcent + NB + '%');

// ----- flux de la vue, par étape -------------------------------------------------------

// Flux affichés d'une année ; null si le périmètre ne la publie pas ou si le bloc choisi n'y figure pas.
function vueDeLAnnee(modele, e, annee) {
  const v = grapheDeLaVue(modele, { ...e, year: +annee }), g = v.graphe;
  if (g.year != null && +g.year !== +annee) return null;
  let links = g.links, choisis = null;
  if (e.entite) {
    const ids = noeudsDeLEntite(modele, g, e.entite).filter(id => g.nodes[id]);
    if (ids.length) choisis = new Set(ids);
    if (choisis && !e.isoler) links = links.filter(l => choisis.has(l.a) || choisis.has(l.b));
  }
  if (!links.length) return null;
  return { g, links, choisis, entite: v.entite, filtres: v.filtres || {} };
}
const etapeDe = (perimetre, g, l) => (ETAPES[perimetre] && g.nodes[l.a].col >= 1 ? 1 : 0);
// Un euro peut traverser une étape en plusieurs flux (activité, puis mode) : on le compte à son entrée.
function entrees(g, links) { const c = Math.min(...links.map(l => g.nodes[l.a].col)); return links.filter(l => g.nodes[l.a].col === c); }

// ----- graphe le plus fin --------------------------------------------------------------

const memoFin = new WeakMap();
function grapheFin(modele, perimetre, annee) {
  if (!memoFin.has(modele)) memoFin.set(modele, new Map());
  const m = memoFin.get(modele), cle = perimetre + annee;
  if (!m.has(cle)) {
    const g = modele.buildGraph(+annee, { perimetre, detailOff: true, detailDest: true, detailMetiers: true, intermediaires: false, statutPropre: true });
    m.set(cle, { g, aval: g.links.filter(l => g.nodes[l.a].col === 1 && g.nodes[l.b].col === 3), offreurs: Object.values(g.nodes).filter(n => n.col === 1).map(n => n.id) });
  }
  return m.get(cle);
}
// Intermédiaires (affichés dans quelques zooms) : offreurs qui leur achètent.
const ACHETEURS = { centrales: ['chu_chr', 'ch', 'espic', 'cliniques'], grossistes: ['pharmacies'] };

// Blocs fins que représente un nœud affiché ; null : tous.
function finsDe(modele, F, n) {
  if (n.kind === 'interm') return ACHETEURS[n.id] || [];
  const presents = id => noeudsDeLEntite(modele, F.g, id).filter(x => F.g.nodes[x]);
  for (const id of [n.id, n.secteurDe, n.membreDe]) { const l = id ? presents(id) : []; if (l.length) return l; }
  // métier plus fin que le graphe : son métier et son mode d'exercice
  for (let id = modele.METIERS && modele.METIERS.parentDe(n.id); id; id = modele.METIERS.parentDe(id)) if (F.g.nodes[id]) return [id];
  return [];
}

// L'étape se lit-elle au niveau le plus fin ? Emploi de l'argent ; dans « Professionnels », la part qui rémunère aussi ;
// financement d'une destination, au prorata. Ailleurs, les statuts sont ceux des flux affichés.
const auFin = (ctx, etape) => ctx.perimetre === 'professions' || (ctx.perimetre === 'csbm' && (etape === 1 || ctx.prorataAval));

// Flux fins que regroupe un flux affiché.
const BIENS = ['bien_medicaments', 'bien_dm', 'bien_consommables'];
function finsDuFlux(ctx, etape, l) {
  if (!ctx.fins.has(l)) {
    const { modele, g, perimetre, annee } = ctx, a = g.nodes[l.a], b = g.nodes[l.b], F = grapheFin(modele, perimetre, annee), offreur = etape ? a : b;
    const A = offreur.col === 1 || offreur.kind === 'interm' ? finsDe(modele, F, offreur) : ctx.offreurs(F);
    const B = !etape ? ctx.destinations(F) : b.kind === 'interm' ? BIENS : finsDe(modele, F, b);
    ctx.fins.set(l, F.aval.filter(x => A.includes(x.a) && (!B.length || B.includes(x.b))));
  }
  return ctx.fins.get(l);
}
const vise = (ctx, r, x) => {
  if (r.offreurs && !r.offreurs.includes(x.a)) return false;
  if (r.destinations && !r.destinations.includes(x.b)) return false;
  if (r.exercice) { const m = ctx.modele.METIERS.parseId(x.b); return !!m && m.exercice === r.exercice; }
  return true;
};
// Le détail que règle une hypothèse « detail » est-il montré, destination par destination ?
const montre = (ctx, r) => Object.values(ctx.g.nodes).some(n => r.destinations.includes(n.id));

// L'offreur vend-il des biens (hypothèse « tout ») ? La convention de fongibilité ne s'y applique pas.
const horsConvention = (ctx, etape, x) => ctx.hypotheses.some(h => h.tout && h.etape === ctx.idEtape(etape) && vise(ctx, h, x));

// Part estimée d'un flux fin, à cette étape, hors reprise d'une autre année. Un bloc qui réunit plusieurs destinations ne
// dépend pas de leur partage : ce que seule une hypothèse de détail non montrée rend estimé est calculé à ce niveau.
function estimeFin(ctx, etape, l, x) {
  if (l.profilParent) return x.value;
  const H = ctx.hypotheses.filter(h => h.etape === ctx.idEtape(etape) && vise(ctx, h, x));
  // métiers : le partage d'une rémunération n'est estimé que là où une hypothèse le dit
  if (H.some(h => h.tout) || (ctx.perimetre === 'professions' && etape)) return H.length ? x.value : 0;
  return x.estime > 0 && H.length && H.every(h => h.detail && !montre(ctx, h)) ? 0 : x.estime;
}

// Montants d'un flux affiché, par statut.
function parStatut(ctx, etape, l) {
  const r = { officiel: 0, calcule: 0, estime: 0 }, fins = auFin(ctx, etape) ? finsDuFlux(ctx, etape, l) : [], t = somme(fins, x => x.value);
  if (!(t > 0)) { r[l.prov ? l.prov.statut : 'estime'] = l.value; return r; }
  // structure d'une autre année : tout est estimé
  r.estime = ctx.reprise ? l.value : l.value * somme(fins, x => estimeFin(ctx, etape, l, x)) / t;
  r.calcule = l.value - r.estime;
  return r;
}

// Montant d'un flux affiché qui dépend de la règle r (hypothèse ou réserve).
function montantConcerne(ctx, etape, l, r, estime = true) {
  if (r.tarif) return l.tarif === r.tarif && (!estime || l.prov.statut === 'estime') ? l.value : 0;
  if (r.profilParent) return l.profilParent ? l.value : 0;
  // une famille d'offreurs est une somme de postes publiés : le partage entre ses types n'y compte pas
  if (r.hors_famille && ctx.g.nodes[l.b].famille) return 0;
  if (auFin(ctx, etape)) {
    const fins = finsDuFlux(ctx, etape, l), t = somme(fins, x => x.value);
    return t > 0 ? l.value * somme(fins.filter(x => vise(ctx, r, x)), x => (estime ? estimeFin(ctx, etape, l, x) : x.value)) / t : 0;
  }
  if (estime && !(l.prov && l.prov.statut === 'estime')) return 0;
  if (!r.offreurs) return l.value;
  const n = [ctx.g.nodes[l.a], ctx.g.nodes[l.b]].find(x => x.col === 1), F = grapheFin(ctx.modele, 'csbm', ctx.annee), ids = n ? finsDe(ctx.modele, F, n) : [];
  return ids.length ? l.value * ids.filter(x => r.offreurs.includes(x)).length / ids.length : 0;
}

// Contexte de calcul : graphe affiché et, à la demande, les blocs fins de ses colonnes.
function contexte(modele, donnees, e, annee, v) {
  const memo = {}, uniques = (F, col, cle) => memo[cle] || (memo[cle] = [...new Set(Object.values(v.g.nodes).filter(n => n.col === col).flatMap(n => finsDe(modele, F, n)))]);
  // une destination choisie ne garde qu'une part du financement : il est calculé au prorata
  const col = v.choisis && e.isoler ? v.g.nodes[[...v.choisis][0]].col : null;
  return { modele, g: v.g, perimetre: e.perimetre, annee, fins: new Map(), offreurs: F => uniques(F, 1, 'a'), destinations: F => uniques(F, 3, 'b'),
    prorataAval: e.perimetre === 'csbm' && (col === 3 || !!v.filtres.destination), reprise: ['csbm', 'professions'].includes(e.perimetre) && anneeStructure(donnees, annee) !== +annee,
    hypotheses: donnees.textes.fiabilite.hypotheses[e.perimetre] || [], idEtape: i => (ETAPES[e.perimetre] || ['financement'])[i] };
}

// ----- hypothèses et réserves ----------------------------------------------------------

function hypothesesDe(ctx, etape, id, links) {
  if (!etape && ctx.prorataAval) return [];
  const { modele, g } = ctx, l = entrees(g, links), total = somme(l, x => parStatut(ctx, etape, x).estime);
  if (!(total > SEUIL)) return [];
  const avecModes = links.some(x => g.nodes[x.a].col === 0.5 || g.nodes[x.b].col === 0.5), r = [];
  for (const h of ctx.hypotheses) {
    if (h.defaut || (h.etape && h.etape !== id) || (h.detail && !montre(ctx, h)) || (h.modes && !avecModes)) continue;
    const montant = somme(l, x => montantConcerne(ctx, etape, x, h));
    if (montant > SEUIL) r.push({ ...h, montant });
  }
  const defaut = ctx.hypotheses.find(h => h.defaut && h.etape === id), reste = total - somme(r, h => h.montant);
  if (defaut && reste > total * 1e-3) r.push({ ...defaut, montant: reste });
  r.sort((x, y) => y.montant - x.montant);
  return r.map(h => ({ id: h.id, texte: h.texte, precision: h.precision || null, montant: h.montant, libelleMontant: fmt(h.montant), effet: effetDe(modele, ctx, links, h) }));
}

// Fourchette des destinations sur lesquelles l'hypothèse a été testée, dans la vue.
function effetDe(modele, ctx, links, h) {
  if (!h.effet) return null;
  const F = grapheFin(modele, 'csbm', ctx.annee);
  const l = entrees(ctx.g, links).filter(x => { const d = finsDe(modele, F, ctx.g.nodes[x.b]); return d.length && d.every(y => y.startsWith(h.effet.destinations)); });
  const bas = somme(l, x => x.bas ?? x.value), haut = somme(l, x => x.haut ?? x.value);
  return fmt(bas) === fmt(haut) ? null : gabarit(h.effet.texte, { bas: fmt(bas).replace(/\s*(Md|M)€$/, u => (u === fmt(haut).slice(-u.length) ? '' : u)), haut: fmt(haut) });
}

function reserveDe(donnees, ctx, e, etape, id, links, provisoire) {
  const T = donnees.textes.fiabilite, annee = ctx.annee, structure = anneeStructure(donnees, annee), textes = [];
  if (provisoire && etape === 0 && e.perimetre !== 'pathologies' && e.perimetre !== 'professions') textes.push(T.provisoire[e.perimetre] || T.provisoire.defaut);
  for (const r of T.reserves[e.perimetre] || []) {
    if (r.etape !== id) continue;
    const texte = r.structure ? (structure !== +annee ? r.texte : null) : r.annees[annee];
    if (texte && entrees(ctx.g, links).some(l => montantConcerne(ctx, etape, l, r, false) > SEUIL)) textes.push(gabarit(texte, { structure }));
  }
  return textes.length ? textes.join(' ') : null;
}

// ----- assemblage ----------------------------------------------------------------------

const cleEtat = e => JSON.stringify([e.perimetre, e.entite, e.isoler, e.detailler, e.detail, e.modes, e.intermediaires, e.secteurs, e.sansSecteurs, e.activeFin, e.activeOff, e.activeGroup, e.activeMetier, e.filtres, e.selection]);
const memo = new WeakMap();

// { etapes: [{ id, colonnes (libellés des colonnes traversées), annees: [{ annee, total, parts, reserve }], hypotheses }] } ;
// les hypothèses sont celles de l'année affichée (ou de la dernière publiée).
export function fiabilite(modele, donnees, e) {
  if (!memo.has(modele)) memo.set(modele, new Map());
  const m = memo.get(modele), cle = cleEtat(e) + e.year;
  if (m.has(cle)) return m.get(cle);
  const T = donnees.textes.fiabilite, ids = ETAPES[e.perimetre] || ['financement'];
  const vues = Object.keys(modele.YEARS).map(a => ({ annee: +a, v: vueDeLAnnee(modele, e, a) })).filter(x => x.v);
  if (!vues.length) return null;
  const affichee = vues.find(x => x.annee === +e.year) || vues[vues.length - 1];
  const etapes = ids.map((id, i) => {
    const dans = v => v.links.filter(l => etapeDe(e.perimetre, v.g, l) === i);
    const annees = vues.map(({ annee, v }) => {
      const links = dans(v);
      if (!links.length) return null;
      const ctx = contexte(modele, donnees, e, annee, v), statuts = links.map(l => parStatut(ctx, i, l)), valeurs = STATUTS.map(s => somme(statuts, x => x[s])), total = somme(valeurs, x => x), pc = pourcentagesEntiers(valeurs);
      return { annee, total, parts: STATUTS.map((s, k) => { const p = { id: s, valeur: valeurs[k], pourcent: pc[k] }; return { ...p, pourcentage: pourcentage(p) }; }),
        reserve: reserveDe(donnees, ctx, e, i, id, links, !!(modele.YEARS[annee] || {}).provisoire) };
    }).filter(Boolean);
    const links = dans(affichee.v);
    if (!annees.length || !links.length) return null;
    const { g, choisis, entite } = affichee.v, colonnes = [...new Set(links.flatMap(l => [g.nodes[l.a].col, g.nodes[l.b].col]))].sort((a, b) => a - b);
    const col = choisis ? g.nodes[[...choisis][0]].col : null, nom = choisis && (entite || g.nodes[[...choisis][0]]);
    const libelles = T.colonnes[e.perimetre], ctx = contexte(modele, donnees, e, affichee.annee, affichee.v);
    return { id, titre: colonnes.map(c => (c === col ? nom.court || nom.label : libelles[c] || null)).filter(Boolean).join(' → '), annees, total: somme(entrees(g, links), l => l.value),
      convention: (T.conventions[e.perimetre] || {}).etape === id && links.some(l => !finsDuFlux(ctx, i, l).every(x => horsConvention(ctx, i, x))) ? T.conventions.texte : null,
      hypotheses: hypothesesDe(ctx, i, id, links), sans: !i && ctx.prorataAval ? T.prorata : ctx.reprise && auFin(ctx, i) ? gabarit(T.seule_reprise, { structure: anneeStructure(donnees, affichee.annee) }) : T.sans_hypothese[e.perimetre] || null };
  }).filter(Boolean);
  const r = { perimetre: e.perimetre, annee: affichee.annee, etapes };
  if (m.size > 60) m.clear();
  m.set(cle, r);
  return r;
}

// Vue d'ensemble d'un périmètre : ni zoom, ni filtre (fenêtres « i », page « Sources et méthodes »).
export const fiabiliteDuPerimetre = (modele, donnees, perimetre, annee) => fiabilite(modele, donnees, { ...etatParDefaut(modele), perimetre, year: +annee });

// Toutes les hypothèses d'un périmètre, y compris celles qui n'apparaissent qu'au zoom (page « Sources et méthodes ») :
// { ...celles de la vue d'ensemble, avec leur montant }, puis les autres, sans montant.
export function hypothesesDuPerimetre(modele, donnees, perimetre, annee) {
  const f = fiabiliteDuPerimetre(modele, donnees, perimetre, annee), T = donnees.textes.fiabilite;
  const vues = f.etapes.flatMap(x => x.hypotheses.map(h => ({ ...h, etape: x.titre })));
  const zoom = T.hypotheses[perimetre].filter(h => !vues.some(v => v.texte === h.texte));
  return { ...f, vues, zoom };
}
