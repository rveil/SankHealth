// Dépenses par pathologie (lot 5) : calculs sur data/pathologies.json
// (cartographie des pathologies et des dépenses de l'Assurance Maladie).
//
// Module pur, sans dépendance au navigateur : arborescence des groupes,
// montants par poste affiché, graphe « groupes › grands postes › postes »,
// fiche d'un groupe, rapprochement avec l'ONDAM et la CSBM. Les montants sont en
// Md€. Les règles (regroupement des postes, rattachement à l'ONDAM et à la CSBM)
// sont dans les données ; ce module les applique sans valeur écrite à la main.

const ARRONDI = 1e-9;

// Années publiées (clés de la série du total), en ordre croissant.
export function anneesPathologies(p) {
  return Object.keys(p.total.total.par_annee).map(Number).sort((a, b) => a - b);
}

// Année à afficher pour une année demandée : elle-même si elle est publiée,
// sinon la dernière année publiée qui la précède (à défaut, la première).
// `decalee` signale que l'année affichée n'est pas l'année demandée.
export function anneePathologies(p, annee) {
  const annees = anneesPathologies(p);
  if (annees.includes(annee)) return { annee, decalee: false };
  const avant = annees.filter(a => a < annee);
  return { annee: avant.length ? avant[avant.length - 1] : annees[0], decalee: true };
}

// Un groupe par son code (le total compris).
export function groupe(p, id) {
  if (id === p.total.id) return p.total;
  const g = p.groupes.find(x => x.id === id);
  if (!g) throw new Error(`Groupe inconnu : ${id}`);
  return g;
}

// Groupes de niveau 1 (soins courants compris) et enfants d'un groupe, dans l'ordre de la Cnam.
export const racines = p => p.groupes.filter(g => g.parent === null);
export const enfants = (p, id) => p.groupes.filter(g => g.parent === id);

// Ascendants d'un groupe, du niveau 1 au groupe lui-même.
export function lignee(p, id) {
  const chaine = [];
  for (let g = groupe(p, id); g; g = g.parent ? groupe(p, g.parent) : null) chaine.unshift(g.id);
  return chaine;
}

// Niveau d'un groupe dans l'arborescence (1, 2 ou 3).
export const niveau = (p, id) => lignee(p, id).length;

function verifierAnnee(p, annee) {
  if (!(String(annee) in p.total.total.par_annee)) throw new Error(`Année non publiée : ${annee}`);
}

// Montants d'un groupe par poste de la Cnam (27 postes), pour une année.
export function montantsCnam(p, id, annee) {
  verifierAnnee(p, annee);
  return { ...groupe(p, id).montants.par_annee[annee] };
}

// Montants d'un groupe par poste affiché (18 postes), somme des composantes.
export function montantsParPoste(p, id, annee) {
  const cnam = montantsCnam(p, id, annee);
  return Object.fromEntries(p.postes.map(x => [x.id, x.composantes.reduce((t, c) => t + cnam[c], 0)]));
}

// Montants d'un groupe par grand poste (soins de ville, hospitalisations, prestations en espèces).
export function montantsParGrandPoste(p, id, annee) {
  const cnam = montantsCnam(p, id, annee);
  const r = Object.fromEntries(p.grands_postes.map(g => [g.id, 0]));
  for (const x of p.postes_cnam) r[x.grand_poste] += cnam[x.id];
  return r;
}

// Montant total d'un groupe (somme de ses postes).
export function montantGroupe(p, id, annee) {
  return Object.values(montantsCnam(p, id, annee)).reduce((t, v) => t + v, 0);
}

// Patients d'un groupe (null pour les soins courants, sans effectif).
export function patientsGroupe(p, id, annee) {
  const g = groupe(p, id);
  const a = g.patients && g.patients.par_annee[annee];
  return a ? a.patients : null;
}

// Groupes affichés dans la première colonne : les groupes de niveau 1, où le
// groupe déplié et ses ascendants sont remplacés par leurs enfants.
export function groupesAffiches(p, deplie = null) {
  const ouverts = new Set(deplie ? lignee(p, deplie) : []);
  const developper = g => (ouverts.has(g.id) && enfants(p, g.id).length ? enfants(p, g.id).flatMap(developper) : [g]);
  return racines(p).flatMap(developper);
}

// Graphe de la vue : groupes (colonne 0) › grands postes (colonne 1) › postes (colonne 2).
// Les groupes sont classés par montant décroissant, soins courants (sans effectif) en dernier ;
// les postes suivent l'ordre des données, grand poste par grand poste. Un flux nul est omis.
// Renvoie { annee, total, nodes, links }, avec nodes : [{ id, libelle, court, colonne, type, ref, valeur }]
// et links : [{ a, b, value, grand_poste }].
export function grapheParPathologie(p, annee, { deplie = null } = {}) {
  verifierAnnee(p, annee);
  const nodes = [], links = [];
  // les soins courants (part de dépense de toute la population, sans effectif de patients) en dernier
  const enFin = g => (g.patients ? 0 : 1);
  const groupes = groupesAffiches(p, deplie)
    .map(g => ({ g, v: montantGroupe(p, g.id, annee) }))
    .sort((x, y) => enFin(x.g) - enFin(y.g) || y.v - x.v);
  for (const { g, v } of groupes) {
    nodes.push({ id: `pat.${g.id}`, libelle: g.libelle, court: g.court || g.libelle, colonne: 0, type: 'groupe', ref: g.id, valeur: v });
    const parGrand = montantsParGrandPoste(p, g.id, annee);
    for (const gp of p.grands_postes) if (parGrand[gp.id] > ARRONDI) links.push({ a: `pat.${g.id}`, b: `gp.${gp.id}`, value: parGrand[gp.id], grand_poste: gp.id });
  }
  const parPosteTotal = montantsParPoste(p, p.total.id, annee);
  for (const gp of p.grands_postes) {
    const postes = p.postes.filter(x => x.grand_poste === gp.id);
    const v = postes.reduce((t, x) => t + parPosteTotal[x.id], 0);
    nodes.push({ id: `gp.${gp.id}`, libelle: gp.libelle, court: gp.libelle, colonne: 1, type: 'grand_poste', ref: gp.id, valeur: v });
    for (const x of postes) if (parPosteTotal[x.id] > ARRONDI) links.push({ a: `gp.${gp.id}`, b: `poste.${x.id}`, value: parPosteTotal[x.id], grand_poste: gp.id });
  }
  for (const x of p.postes) nodes.push({ id: `poste.${x.id}`, libelle: x.libelle, court: x.court, colonne: 2, type: 'poste', ref: x.id, valeur: parPosteTotal[x.id] });
  return { annee, total: montantGroupe(p, p.total.id, annee), nodes, links };
}

// Fiche d'un groupe : montant, part du total, patients, dépense affectée par
// patient (calculée), répartition par grand poste et par poste, série des années publiées.
export function fichePathologie(p, id, annee) {
  const g = groupe(p, id);
  const montant = montantGroupe(p, id, annee);
  const patients = patientsGroupe(p, id, annee);
  return {
    id, libelle: g.libelle, court: g.court || g.libelle, niveau: id === p.total.id ? 0 : niveau(p, id),
    annee, montant,
    part: montant / montantGroupe(p, p.total.id, annee),
    patients,
    parPatient: patients ? montant * 1e9 / patients : null,
    grandsPostes: montantsParGrandPoste(p, id, annee),
    postes: montantsParPoste(p, id, annee),
    serie: Object.fromEntries(anneesPathologies(p).map(a => [a, montantGroupe(p, id, a)])),
    enfants: enfants(p, id).map(e => e.id),
  };
}

// Rapprochement du total de la cartographie avec l'ONDAM réalisé et avec la
// part Sécurité sociale (financeur amo, f110) de la CSBM, pour une année
// publiée par les deux sources (agregats : contenu de data/agregats.json).
// Tous les montants rendus sont calculés (statut « calculé »).
export function rapprochementPathologies(p, agregats, annee) {
  const A = agregats.annees[annee];
  if (!A) throw new Error(`Année absente des agrégats : ${annee}`);
  const postes = montantsParPoste(p, p.total.id, annee);
  const total = montantGroupe(p, p.total.id, annee);
  const somme = filtre => p.postes.filter(filtre).reduce((t, x) => t + postes[x.id], 0);

  const sousObjectifs = A.ondam_sous_objectifs.valeurs;
  const blocs = Object.entries(sousObjectifs).map(([so, ondam]) => {
    const cartographie = somme(x => x.ondam === so);
    return { id: so, cartographie, ondam, ecart: cartographie - ondam };
  });
  const champ = somme(x => x.ondam !== null);
  const ondam = A.ondam.valeur;
  const horsPostes = p.postes.filter(x => x.ondam === null).map(x => ({ id: x.id, montant: postes[x.id] }));

  const soins = somme(x => x.csbm);
  const csbmSecu = A.financement_csbm.valeurs.amo;
  return {
    annee, total,
    ondam: {
      cartographie: champ, ondam, ecart: champ - ondam, ecart_part: champ / ondam - 1,
      hors_champ: { total: total - champ, postes: horsPostes },
      blocs,
      // écart d'arrondi des sous-objectifs publiés (somme ≠ total publié), affiché à part
      arrondi_sous_objectifs: ondam - Object.values(sousObjectifs).reduce((t, v) => t + v, 0),
      sources: [A.ondam.source, A.ondam_sous_objectifs.source],
    },
    csbm: {
      cartographie: soins, csbm_secu: csbmSecu, ecart: soins - csbmSecu, ecart_part: soins / csbmSecu - 1,
      hors_champ: total - soins,
      sources: [A.financement_csbm.source],
    },
  };
}
