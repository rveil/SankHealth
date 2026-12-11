// Contexte des tuiles du bandeau (lot 6, version 0.47.0) : ligne « part du PIB
// · par habitant » sous la CSBM, l'ONDAM et la DCSi ; contenu chiffré des
// fenêtres « i » (schéma d'emboîtement des trois agrégats, graphiques de
// contexte). Aucun montant n'est écrit ici : tout est lu dans data/ (agrégats,
// consommation, perspective, contexte) ou dans la vue ONDAM du modèle.
//
// Module sans dépendance au navigateur (testé sous Node).

import { ratios } from './perspective.js';
import { provenance, combiner } from './statut.js';
import { fmt, fmtEuros } from './format.js';
import { PANNEAUX_INFO } from './etat.js';

const ESPACE = '\u00a0';
export const PREFIXE_INFO = 'info-';
export { PANNEAUX_INFO };
// Tuile d'une fenêtre « i » (« info-csbm » → « csbm »), ou null.
export const tuileDuPanneau = p => (PANNEAUX_INFO.includes(p) ? p.slice(PREFIXE_INFO.length) : null);
export const AGREGATS = ['csbm', 'ondam', 'dcsi'];

// Part en %, une décimale (« 8,6 % ») ; valeur déjà en points.
export const points = (v, d = 1) => v.toFixed(d).replace('.', ',') + ESPACE + '%';
const signe = v => (v > 0 ? '+' : v < 0 ? '−' : '');
// Solde en Md€, une décimale, signé (« +2,6 Md€ », « −4,0 Md€ »).
export const solde = v => signe(Math.round(v * 10) / 10) + Math.abs(v).toFixed(1).replace('.', ',') + ESPACE + 'Md€';

// ---- Ligne de contexte d'une tuile d'agrégat ----------------------------------

// Part du PIB et montant par habitant de l'agrégat (CSBM, ONDAM, DCSi) pour
// l'année, avec le statut le moins bon des composantes ; null sans PIB ou
// sans population.
export function ligneContexte(modele, donnees, agregat, annee) {
  const Y = modele.YEARS[annee];
  if (!Y || !AGREGATS.includes(agregat) || !Y.enr[agregat]) return null;
  const r = ratios(donnees, agregat, { valeur: Y[agregat], prov: provenance(Y.enr[agregat]) }, annee, { agregat: true });
  if (!r.partPib || !r.parHabitant) return null;
  const provisoire = !!(r.partPib.provisoire || r.parHabitant.provisoire || Y.provisoire);
  const prov = combiner(r.partPib.prov, r.parHabitant.prov);
  const pib = 100 * r.partPib.valeur;
  return {
    partPib: pib, parHabitant: r.parHabitant.valeur, statut: prov.statut, provisoire,
    texte: `${points(pib)} du PIB · ${fmtEuros(r.parHabitant.valeur)}/hab.`,
    pib: `${points(pib)} du PIB`, habitant: `${fmtEuros(r.parHabitant.valeur)}/hab.`,
    titre: `${points(pib)} du produit intérieur brut ${annee} (Insee) et ${fmtEuros(r.parHabitant.valeur)} par habitant au 1er janvier (Insee) ; calculé${provisoire ? ', avec des données provisoires' : ''}`,
    sources: [donnees.perspective.pib.source, donnees.perspective.population.source],
  };
}

// ---- Évolution de l'ONDAM : entre constats, et taux officiel ----------------------

// Taux d'évolution de l'ONDAM pour l'année (version 0.47.2) : rapport des deux constats
// affichés (calculé) et taux officiel de la Commission des comptes, calculé sur la base
// de l'année, c'est-à-dire à périmètre constant (agregats.json, ondam_evolution). Les
// deux diffèrent des changements de périmètre de l'objectif. null sans année précédente.
const pourcent = v => signe(Math.round(v * 1000) / 10) + Math.abs(100 * v).toFixed(1).replace('.', ',') + ESPACE + '%';
export function evolutionOndam(donnees, annee) {
  const A = donnees.agregats.annees, y = A[annee], prec = A[String(+annee - 1)];
  if (!y || !prec || !y.ondam_evolution) return null;
  const constats = y.ondam.valeur / prec.ondam.valeur - 1, officiel = y.ondam_evolution.valeur;
  return {
    annee: +annee, precedente: +annee - 1, constats, officiel,
    texte: `${pourcent(constats)} entre constats`,
    officielTexte: `taux officiel (Commission des comptes, à périmètre constant) : ${pourcent(officiel)}`,
    titre: `Évolution entre les constats ${+annee - 1} et ${annee} de l’ONDAM réalisé (calculé), qui ne neutralise pas les changements de périmètre de l’objectif ; taux officiel de la Commission des comptes de la sécurité sociale, calculé sur la base de l’année (périmètre constant) : ${pourcent(officiel)}`,
    statut: 'calcule', statutOfficiel: provenance(y.ondam_evolution).statut,
    sources: [y.ondam_evolution.source],
  };
}

// ---- Schéma d'emboîtement : CSBM, ONDAM et DCSi ----------------------------------

const somme = o => Object.values(o || {}).reduce((s, v) => s + v, 0);

// Segments des trois barres, à la même échelle, alignés sur leur partie commune.
// - DCSi : CSBM, puis les postes hors CSBM (soins de longue durée, prévention,
//   gouvernance ; comptes de la santé) ;
// - CSBM : part mesurée dans l'ONDAM (postes de la vue ONDAM mesurés par la
//   CSBM), Sécurité sociale et État hors ONDAM, complémentaires, ménages ;
// - ONDAM : la même partie commune, puis sa part hors CSBM (médico-social ;
//   soins de ville et établissements hors CSBM, FIR, autres prises en charge),
//   placée sous les postes hors CSBM de la DCSi, et les indemnités
//   journalières, hors DCSi.
// Chaque barre égale son agrégat publié ; rien n'est réparti ni absorbé.
export function emboitement(modele, donnees, annee) {
  const Y = modele.YEARS[annee];
  if (!Y) return null;
  const C = donnees.consommation, A = donnees.agregats.annees[annee];
  const g = modele.buildGraph(+annee, { perimetre: 'ondam' });
  const assiette = Object.fromEntries(C.ondam.postes.map(p => [p.id, p.assiette]));
  const noeuds = Object.values(g.nodes);
  // CSBM financée par la Sécurité sociale au-delà du sous-objectif (déficit hospitalier et autres écarts)
  const depasse = noeuds.filter(n => n.col === 0 && n.kind === 'ecart').reduce((s, n) => s + n.value, 0);
  const fc = A.financement_csbm.valeurs;
  // part de l'ONDAM versée aux postes mesurés par la CSBM (plafonnés au sous-objectif).
  // Depuis la version 0.47.2, bornée à la CSBM financée par la Sécurité sociale dans le
  // sous-objectif (financement f110 moins le dépassement) : dans la vue ONDAM, le poste
  // des structures d'exercice coordonné prend les montants dus des accords des maisons
  // de santé et des CPTS, en partie hors CSBM ; cet excédent passe à la part hors CSBM.
  const postes = noeuds.filter(n => n.col === 1 && assiette[n.id] === 'regroupement').reduce((s, n) => s + n.value, 0);
  const commun = Math.min(postes, fc.amo - depasse);
  const accords = postes - commun;
  const ij = g.nodes.ij ? g.nodes.ij.value : 0;
  const mediso = g.nodes.mediso ? g.nodes.mediso.value : 0;
  const ondamHors = Y.ondam - commun - ij - mediso;
  const secuEtat = fc.amo + (fc.etat || 0);
  const horsCsbm = Object.fromEntries(C.postes_hors_csbm.filter(p => p.financement && (p.perimetres || []).includes('dcsi'))
    .map(p => [p.id, { libelle: p.libelle, valeur: somme(p.financement.par_annee[annee]), prov: provenance(p.financement) }]));
  const seg = (id, libelle, valeur, debut, classe, prov, extra = {}) => ({ id, libelle, valeur, debut, classe, prov, ...extra });
  const pAgr = provenance(A.csbm), pOndam = combiner(provenance(A.ondam), provenance(A.ondam_sous_objectifs));
  const pCalc = { statut: 'calcule', controle: null };
  let x = Y.csbm;
  const dcsi = [seg('csbm', 'CSBM', Y.csbm, 0, 'csbm', pAgr)];
  for (const [id, h] of Object.entries(horsCsbm)) { dcsi.push(seg(id, h.libelle, h.valeur, x, 'hors-csbm', h.prov)); x += h.valeur; }
  const csbm = [
    seg('commun', 'Sécurité sociale, dans l’ONDAM', commun, 0, 'commun', pCalc),
    seg('secu_hors', 'Sécurité sociale et État, hors ONDAM', secuEtat - commun, commun, 'secu-hors', pCalc, { dont: depasse > 1e-9 ? { libelle: 'dont déficit hospitalier et autres écarts', valeur: depasse } : null }),
    seg('amc', 'Organismes complémentaires', fc.amc, secuEtat, 'amc', provenance(A.financement_csbm)),
    seg('menages', 'Ménages (reste à charge)', fc.menages, secuEtat + fc.amc, 'menages', provenance(A.financement_csbm)),
  ];
  const ondam = [
    seg('commun', 'Postes mesurés par la CSBM', commun, 0, 'commun', pCalc),
    seg('mediso', 'Médico-social', mediso, Y.csbm, 'ondam-hors', pOndam),
    seg('ondam_hors', 'Ville et établissements hors CSBM, FIR, autres', ondamHors, Y.csbm + mediso, 'ondam-hors', pCalc, { dont: accords > 1e-9 ? { libelle: 'dont accords des maisons de santé et des CPTS hors CSBM', valeur: accords } : null }),
    seg('ij', 'Indemnités journalières', ij, Y.dcsi, 'ij', provenance(A.ij)),
  ];
  const barres = [
    { id: 'dcsi', libelle: 'DCSi', total: Y.dcsi, segments: dcsi },
    { id: 'csbm', libelle: 'CSBM', total: Y.csbm, segments: csbm },
    { id: 'ondam', libelle: 'ONDAM', total: Y.ondam, segments: ondam },
  ];
  const fin = Math.max(...barres.flatMap(b => b.segments.map(s => s.debut + s.valeur)));
  return {
    annee: +annee, barres, echelle: fin, commun, depasse, accords, provisoire: !!Y.provisoire,
    repere: { csbm: Y.csbm, dcsi: Y.dcsi },
    sources: ['drees_cns', A.ondam.source, A.ondam_sous_objectifs.source, A.ij.source].filter((s, i, t) => s && t.indexOf(s) === i),
  };
}

// ---- Graphique de la CSBM : financement de 2021 à la dernière année -------------

export const FINANCEURS_CSBM = [
  { id: 'amo', libelle: 'Sécurité sociale' },
  { id: 'etat', libelle: 'État et collectivités' },
  { id: 'amc', libelle: 'Organismes complémentaires' },
  { id: 'menages', libelle: 'Ménages (reste à charge)' },
];
export function serieCsbm(modele, donnees) {
  const annees = Object.keys(donnees.agregats.annees);
  return {
    financeurs: FINANCEURS_CSBM,
    lignes: annees.map(a => {
      const A = donnees.agregats.annees[a], v = A.financement_csbm.valeurs;
      return { annee: +a, valeurs: Object.fromEntries(FINANCEURS_CSBM.map(f => [f.id, v[f.id] || 0])), total: A.csbm.valeur, racPart: v.menages / A.csbm.valeur, provisoire: !!(modele.YEARS[a] && modele.YEARS[a].provisoire) };
    }),
    prov: combiner(...annees.map(a => provenance(donnees.agregats.annees[a].financement_csbm))),
    sources: ['drees_cns'],
  };
}

// ---- Treemap des dépenses publiques par fonction ------------------------------

// Mise en page « squarified » (Bruls, Huizing, van Wijk) dans un rectangle
// largeur × hauteur ; surfaces proportionnelles aux valeurs.
export function squarifier(elements, largeur, hauteur) {
  // une valeur nulle ou négative n'a pas de surface : la mise en page (division
  // par la surface d'une rangée) donnerait NaN ; sa tuile est ramenée à un point
  const surfaceNulle = elements.filter(e => !(e.valeur > 0)).map(e => ({ ...e, x: largeur, y: hauteur, w: 0, h: 0 }));
  const positifs = elements.filter(e => e.valeur > 0);
  const total = positifs.reduce((s, e) => s + e.valeur, 0);
  if (!total) return surfaceNulle;
  const k = largeur * hauteur / total;
  const sortie = [];
  let reste = positifs.sort((a, b) => b.valeur - a.valeur);
  let x = 0, y = 0, w = largeur, h = hauteur;
  const pire = (rangee, cote) => {
    const s = rangee.reduce((t, e) => t + e.valeur * k, 0);
    return Math.max(...rangee.map(e => Math.max(cote * cote * e.valeur * k / (s * s), s * s / (cote * cote * e.valeur * k))));
  };
  while (reste.length) {
    const cote = Math.min(w, h);
    const rangee = [reste[0]];
    let i = 1;
    while (i < reste.length && pire([...rangee, reste[i]], cote) <= pire(rangee, cote)) rangee.push(reste[i++]);
    reste = reste.slice(i);
    const s = rangee.reduce((t, e) => t + e.valeur * k, 0);
    if (w >= h) {
      const cw = s / h; let yy = y;
      for (const e of rangee) { const eh = e.valeur * k / cw; sortie.push({ ...e, x, y: yy, w: cw, h: eh }); yy += eh; }
      x += cw; w -= cw;
    } else {
      const ch = s / w; let xx = x;
      for (const e of rangee) { const ew = e.valeur * k / ch; sortie.push({ ...e, x: xx, y, w: ew, h: ch }); xx += ew; }
      y += ch; h -= ch;
    }
  }
  return sortie.concat(surfaceNulle);
}

export function depensesPubliques(modele, donnees, annee) {
  const X = donnees.contexte && donnees.contexte.cofog;
  if (!X) return null;
  const enr = X.depenses, ans = Object.keys(enr.par_annee);
  const a = ans.includes(String(annee)) ? String(annee) : ans[ans.length - 1];
  const v = enr.par_annee[a];
  const Y = modele.YEARS[a];
  return {
    annee: +a, decalee: a !== String(annee), total: v.total, provisoire: (enr.provisoires || []).includes(a),
    fonctions: X.fonctions.map(f => ({ ...f, valeur: v[f.id], part: v[f.id] / v.total })),
    sante: v.GF07, ondam: Y ? Y.ondam : null, prov: provenance(enr),
    sources: [enr.source, Y ? donnees.agregats.annees[a].ondam.source : null].filter(Boolean),
  };
}

// ---- Comparaison internationale de la DCSi ------------------------------------

// Pays montrés : la France, l'Union européenne et six pays de la fiche 29.
export const PAYS_RETENUS = ['US', 'DE', 'FR', 'UK', 'NL', 'UE', 'ES', 'IT'];
export function comparaisonInternationale(donnees) {
  const X = donnees.contexte && donnees.contexte.international;
  if (!X) return null;
  const enr = X.part_pib, ans = Object.keys(enr.par_annee).sort();
  const derniere = ans[ans.length - 1], precedente = ans[ans.length - 2];
  const nom = Object.fromEntries(X.pays.map(p => [p.id, p.libelle]));
  const lignes = PAYS_RETENUS.filter(id => enr.par_annee[derniere][id] != null)
    .map(id => ({ id, libelle: nom[id], valeur: enr.par_annee[derniere][id], precedente: precedente ? enr.par_annee[precedente][id] ?? null : null }))
    .sort((p, q) => q.valeur - p.valeur);
  return {
    annee: +derniere, precedente: precedente ? +precedente : null, provisoire: (enr.provisoires || []).includes(derniere),
    lignes, prov: provenance(enr), sources: [enr.source], nombrePays: Object.keys(enr.par_annee[derniere]).length,
  };
}

// ---- Reste à charge et primes par décile de niveau de vie ----------------------

export function resteAChargeDeciles(donnees) {
  const X = donnees.contexte && donnees.contexte.deciles;
  if (!X) return null;
  const cats = X.categories;
  const lib = c => (c === 'ensemble' ? 'Ensemble' : c);
  return {
    annee: X.primes_revenu.annee,
    revenu: cats.map(c => ({ id: c, libelle: lib(c), primes: X.primes_revenu.valeurs[c], rac: X.rac_amc_revenu.valeurs[c] })),
    euros: cats.map(c => ({ id: c, libelle: lib(c), avantAmc: X.rac_amo_euros.valeurs[c], apresAmc: X.rac_amc_euros.valeurs[c] })),
    dispersion: Object.entries(X.effort_total.valeurs).map(([c, v]) => ({ id: c, libelle: { ensemble: 'Ensemble', top5: '5 % les plus exposés', top1: '1 % les plus exposés' }[c] || c, valeur: v })),
    prov: { revenu: combiner(provenance(X.primes_revenu), provenance(X.rac_amc_revenu)), euros: combiner(provenance(X.rac_amo_euros), provenance(X.rac_amc_euros)), dispersion: provenance(X.effort_total) },
    sources: [X.primes_revenu.source],
  };
}

// ---- Échanges extérieurs de produits de santé ----------------------------------

export function balanceSante(donnees) {
  const X = donnees.contexte && donnees.contexte.balance;
  if (!X) return null;
  const solde = (v, id) => v[id + '_exportations'] - v[id + '_importations'];
  const ligne = (a, v, t, repere) => {
    const postes = Object.fromEntries(X.postes.map(p => [p.id, solde(v, p.id)]));
    return { annee: +a, postes, sante: somme(postes), total: t, repere };
  };
  const lignes = [
    ...Object.entries(X.reperes.par_annee).map(([a, v]) => ligne(a, v, solde(v, 'total'), true)),
    ...Object.entries(X.echanges.par_annee).map(([a, v]) => ligne(a, v, X.total.par_annee[a].exportations - X.total.par_annee[a].importations, false)),
  ].sort((p, q) => p.annee - q.annee);
  const serie = lignes.filter(l => !l.repere);
  return {
    postes: X.postes, lignes, debut: serie[0].annee, fin: serie[serie.length - 1].annee,
    pharmacieToujoursExcedentaire: lignes.every(l => l.postes.C21Z > 0),
    prov: combiner(provenance(X.echanges), provenance(X.total), provenance(X.reperes)),
    sources: [X.echanges.source, X.reperes.source],
  };
}

// ---- Pathologies : rapprochement (vue Pathologies, lot 5) ----------------------
// Le graphique de la fenêtre lit rapprochementPathologies (src/pathologies.js)
// par la vue (src/pathologies-vue.js) : rien à recalculer ici.

// Montant d'un segment, pour les étiquettes du schéma.
export const montant = v => fmt(v);
