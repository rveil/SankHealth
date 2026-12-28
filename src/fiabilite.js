// Fiabilité et méthode de la vue affichée (version 0.96, demande de l'auteur ; versions 0.91 à 0.93 : trois parts
// et une hypothèse par périmètre). Pour chaque étape du diagramme :
//   - la part, en euros, des montants officiels, calculés et estimés, année par année (mêmes statuts que les fiches) ;
//   - la réserve propre à une année : données reprises d'une autre année, compte provisoire ;
//   - les hypothèses des estimations, avec le montant qui en dépend, de la plus lourde à la moins lourde.
// Tout suit la vue : zoom, filtres, année, et bloc choisi (seuls comptent alors les flux qui y entrent et en sortent).
//
// Portée d'une hypothèse (data/textes.json, « fiabilite ») : des offreurs, des destinations ou un secteur tarifaire,
// au niveau le plus fin. Un flux affiché regroupe des flux fins : le montant qui dépend de l'hypothèse est la part de
// ces flux fins, lue dans le graphe entièrement détaillé de la même année, appliquée au montant affiché.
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
    const g = modele.buildGraph(+annee, { perimetre, detailOff: true, detailDest: true, detailMetiers: true, intermediaires: false });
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

// Part d'un flux affiché (0 à 1) qui dépend de la règle r (hypothèse ou réserve).
function partConcernee(ctx, etape, l, r) {
  if (r.tarif) return l.tarif === r.tarif ? 1 : 0;
  // une famille d'offreurs est une somme de postes publiés : le partage entre ses types n'y compte pas
  if (r.hors_famille && ctx.g.nodes[l.b].famille) return 0;
  if (!r.offreurs && !r.destinations && !r.exercice) return 1;
  const { modele, g, perimetre, annee } = ctx, a = g.nodes[l.a], b = g.nodes[l.b];
  if (perimetre !== 'csbm' && perimetre !== 'professions') { // sans aval : la colonne des postes suffit
    const n = [a, b].find(x => x.col === 1);
    const F = grapheFin(modele, 'csbm', annee), ids = n ? finsDe(modele, F, n) : [];
    return ids.length ? ids.filter(x => r.offreurs.includes(x)).length / ids.length : 0;
  }
  const F = grapheFin(modele, perimetre, annee), offreur = etape ? a : b;
  const A = offreur.col === 1 || offreur.kind === 'interm' ? finsDe(modele, F, offreur) : ctx.offreurs(F);
  const B = etape && b.kind !== 'interm' ? finsDe(modele, F, b) : ctx.destinations(F);
  const fins = F.aval.filter(x => A.includes(x.a) && (!B.length || B.includes(x.b)));
  const exercice = id => { const m = modele.METIERS.parseId(id); return m && m.exercice; };
  const oui = x => (!r.offreurs || r.offreurs.includes(x.a)) && (!r.destinations || r.destinations.includes(x.b)) && (!r.exercice || exercice(x.b) === r.exercice);
  const t = somme(fins, x => x.value);
  return t > 0 ? somme(fins.filter(oui), x => x.value) / t : 0;
}

// Contexte de calcul : graphe affiché et, à la demande, les blocs fins de ses colonnes.
function contexte(modele, e, annee, v) {
  const memo = {}, uniques = (F, col, cle) => memo[cle] || (memo[cle] = [...new Set(Object.values(v.g.nodes).filter(n => n.col === col && !v.g.nodes[n.id].ecart).flatMap(n => finsDe(modele, F, n)))]);
  return { modele, g: v.g, perimetre: e.perimetre, annee, offreurs: F => uniques(F, 1, 'a'), destinations: F => uniques(F, 3, 'b') };
}

// ----- hypothèses et réserves ----------------------------------------------------------

function hypothesesDe(donnees, ctx, e, v, etape, id, links) {
  const T = donnees.textes.fiabilite, { modele, g } = ctx;
  const estimes = entrees(g, links).filter(l => l.prov && l.prov.statut === 'estime'), total = somme(estimes, l => l.value);
  if (!(total > SEUIL)) return [];
  const portee = r => somme(estimes, l => l.value * partConcernee(ctx, etape, l, r));
  // un financeur, ou une destination, isole une part des flux : l'autre étape est calculée au prorata
  const col = v.choisis && e.isoler ? g.nodes[[...v.choisis][0]].col : null;
  const auProrata = etape ? (col === 0 || !!v.filtres.financeur) : ETAPES[e.perimetre] && (col === 3 || !!v.filtres.destination);
  const montre = r => Object.values(g.nodes).some(n => r.destinations.includes(n.id));
  const avecModes = links.some(l => g.nodes[l.a].col === 0.5 || g.nodes[l.b].col === 0.5), r = [];
  for (const h of T.hypotheses[e.perimetre] || []) {
    if (h.defaut || (h.etape && h.etape !== id) || (h.prorata && !auProrata) || (h.detail && !montre(h)) || (h.modes && !avecModes)) continue;
    const montant = portee(h);
    if (montant > SEUIL) r.push({ ...h, montant });
  }
  const defaut = (T.hypotheses[e.perimetre] || []).find(h => h.defaut && h.etape === id);
  const reste = total - (r.some(h => h.prorata) ? total : somme(r, h => h.montant));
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
    if (texte && entrees(ctx.g, links).some(l => partConcernee(ctx, etape, l, r) > SEUIL)) textes.push(gabarit(texte, { structure }));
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
      const valeurs = STATUTS.map(s => somme(links.filter(l => (l.prov ? l.prov.statut : 'estime') === s), l => l.value)), total = somme(valeurs, x => x), pc = pourcentagesEntiers(valeurs);
      return { annee, total, parts: STATUTS.map((s, k) => { const p = { id: s, valeur: valeurs[k], pourcent: pc[k] }; return { ...p, pourcentage: pourcentage(p) }; }),
        reserve: reserveDe(donnees, contexte(modele, e, annee, v), e, i, id, links, !!(modele.YEARS[annee] || {}).provisoire) };
    }).filter(Boolean);
    const links = dans(affichee.v);
    if (!annees.length || !links.length) return null;
    const { g, choisis, entite } = affichee.v, colonnes = [...new Set(links.flatMap(l => [g.nodes[l.a].col, g.nodes[l.b].col]))].sort((a, b) => a - b);
    const col = choisis ? g.nodes[[...choisis][0]].col : null, nom = choisis && (entite || g.nodes[[...choisis][0]]);
    const libelles = T.colonnes[e.perimetre];
    return { id, titre: colonnes.map(c => (c === col ? nom.court || nom.label : libelles[c] || null)).filter(Boolean).join(' → '), annees, total: somme(entrees(g, links), l => l.value),
      hypotheses: hypothesesDe(donnees, contexte(modele, e, affichee.annee, affichee.v), e, affichee.v, i, id, links), sans: T.sans_hypothese[e.perimetre] || null };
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
