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

// ---------------------------------------------------------------------------
// Vue « Pathologies » du site (quatrième périmètre, version 0.46.0).
//
// creerPathologies(p) renvoie les outils dont le modèle, l'état et la
// navigation ont besoin : identifiants des nœuds (groupes : code de la
// cartographie ; grands postes : « gp.<id> » ; postes : « poste.<id> »),
// libellés, chemin (fil d'Ariane), composantes, et le graphe de la vue au
// format du modèle ({ nodes, links, year, total, totalPerimetre, filtre }).
//
// Zoom (« entite » et « isoler ») :
//   - sur un groupe qui a des sous-groupes : ses sous-groupes seuls ;
//   - sur un groupe sans sous-groupe : ce groupe seul ;
//   - sur un grand poste : les flux des groupes vers ce grand poste, et ses postes ;
//   - sur un poste : les flux des groupes vers ce poste.
// Les montants restent rapportés au total de la cartographie (totalPerimetre).

export const PERIMETRE = 'pathologies';
// Couleur neutre des groupes de pathologies (celle des flux neutres du site).
export const COULEUR_GROUPE = '#9aa3ab';

// Nuance d'une couleur (#rrggbb) : vers le blanc (amt > 0) ou le noir (amt < 0).
function nuance(hex, amt) {
  const v = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).map(c => (amt >= 0 ? c + (255 - c) * amt : c * (1 + amt)));
  return '#' + v.map(c => ('0' + Math.round(Math.max(0, Math.min(255, c))).toString(16)).slice(-2)).join('');
}
export const PREFIXE_GRAND_POSTE = 'gp.';
export const PREFIXE_POSTE = 'poste.';

export function creerPathologies(p) {
  const total = p.total.id;
  const groupes = Object.fromEntries(p.groupes.map(g => [g.id, g]));
  const grands = Object.fromEntries(p.grands_postes.map(g => [PREFIXE_GRAND_POSTE + g.id, g]));
  const postes = Object.fromEntries(p.postes.map(x => [PREFIXE_POSTE + x.id, x]));
  const estGroupe = id => !!(id && groupes[id]);
  const estGrandPoste = id => !!(id && grands[id]);
  const estPoste = id => !!(id && postes[id]);
  const estNoeud = id => estGroupe(id) || estGrandPoste(id) || estPoste(id);
  const libelleDe = id => (estGroupe(id) ? groupes[id].libelle : estGrandPoste(id) ? grands[id].libelle : estPoste(id) ? postes[id].libelle : id);
  const courtDe = id => (estGroupe(id) ? groupes[id].court || groupes[id].libelle : estGrandPoste(id) ? grands[id].libelle : estPoste(id) ? postes[id].court : id);
  const abregeDe = id => (estGroupe(id) && groupes[id].abrege) || courtDe(id);
  const aEnfants = id => estGroupe(id) && enfants(p, id).length > 0;
  const grandPosteDe = id => (estPoste(id) ? PREFIXE_GRAND_POSTE + postes[id].grand_poste : null);
  // Chemin du bloc (sans « Vue d'ensemble ») : groupe › sous-groupe ; grand poste › poste.
  function chemin(id) {
    if (estGroupe(id)) return lignee(p, id).map(x => ({ id: x, libelle: libelleDe(x) }));
    if (estGrandPoste(id)) return [{ id, libelle: libelleDe(id) }];
    if (estPoste(id)) return [{ id: grandPosteDe(id), libelle: libelleDe(grandPosteDe(id)) }, { id, libelle: libelleDe(id) }];
    return [];
  }
  const ids = () => [...Object.keys(groupes), ...Object.keys(grands), ...Object.keys(postes)];
  const annee = a => anneePathologies(p, a).annee;
  const prov = { statut: 'officiel', controle: p.total.total.date_controle };
  // couleur d'un poste : nuance de celle de son grand poste, du plus foncé au plus clair
  const couleurPoste = x => {
    const freres = p.postes.filter(y => y.grand_poste === x.grand_poste), i = freres.indexOf(x);
    const base = p.grands_postes.find(g => g.id === x.grand_poste).couleur;
    return freres.length > 1 ? nuance(base, -0.18 + 0.5 * i / (freres.length - 1)) : base;
  };

  // Graphe de la vue. zoom : bloc zoomé (null : vue d'ensemble) ; detail (version 0.80.0, titre
  // de la colonne des groupes) : hors zoom, chaque groupe de premier niveau cède la place à ses
  // enfants (sommes exactes : un groupe est la somme de ses enfants).
  // filtres (version 0.91, src/filtres-vues.js) : { patho, poste }, un groupe et un grand poste ou un poste.
  function graphe(anneeDemandee, { zoom = null, detail = false, filtres = {} } = {}) {
    const a = annee(anneeDemandee);
    const totalCarto = montantGroupe(p, total, a);
    const nodes = {}, links = [];
    const noeud = (id, col, kind, value, order, extra = {}) => {
      // libellé affiché : forme courte des groupes de niveau 1 (« Cancers », « Maternité ») ; nom complet dans « libelle »
      nodes[id] = { id, label: courtDe(id), libelle: libelleDe(id), court: abregeDe(id), kind, col, value, order, blockOrder: 0, prov, ...extra };
    };
    // groupes de la première colonne
    let lignes;
    if (estGroupe(zoom)) lignes = (aEnfants(zoom) ? enfants(p, zoom) : [groupes[zoom]]).map(g => g.id);
    else if (filtres.patho) lignes = (detail && aEnfants(filtres.patho) ? enfants(p, filtres.patho) : [groupes[filtres.patho]]).map(g => g.id);
    else lignes = groupesAffiches(p).flatMap(g => (detail && aEnfants(g.id) ? enfants(p, g.id) : [g])).map(g => g.id);
    // zoom sur un groupe et filtre sur un autre niveau du même : le plus fin des deux
    if (estGroupe(zoom) && filtres.patho) {
      const dans = lignes.filter(id => lignee(p, id).includes(filtres.patho));
      lignes = dans.length ? dans : lignee(p, filtres.patho).includes(zoom) ? [filtres.patho] : [];
    }
    // postes retenus (zoom ou filtre sur un grand poste ou un poste)
    const passe = (x, id) => (estGrandPoste(id) ? PREFIXE_GRAND_POSTE + x.grand_poste === id : estPoste(id) ? PREFIXE_POSTE + x.id === id : true);
    const garder = x => passe(x, zoom) && passe(x, filtres.poste);
    const retenus = p.postes.filter(garder);
    const parPoste = Object.fromEntries(lignes.map(id => [id, montantsParPoste(p, id, a)]));
    const valeurGroupe = id => retenus.reduce((t, x) => t + parPoste[id][x.id], 0);
    // ordre : montant décroissant, soins courants (sans effectif) en dernier
    const enFin = id => (groupes[id].patients ? 0 : 1);
    lignes.filter(id => valeurGroupe(id) > ARRONDI)
      .sort((x, y) => enFin(x) - enFin(y) || valeurGroupe(y) - valeurGroupe(x))
      .forEach((id, i) => {
        noeud(id, 0, 'pathologie', valeurGroupe(id), i, { color: COULEUR_GROUPE });
        for (const gp of p.grands_postes) {
          const v = retenus.filter(x => x.grand_poste === gp.id).reduce((t, x) => t + parPoste[id][x.id], 0);
          if (v > ARRONDI) links.push({ a: id, b: PREFIXE_GRAND_POSTE + gp.id, value: v, financeur: null, group: null, kind: 'pathologie', grand_poste: gp.id, prov });
        }
      });
    const presents = Object.keys(nodes);
    p.grands_postes.forEach((gp, i) => {
      const id = PREFIXE_GRAND_POSTE + gp.id;
      const v = links.filter(l => l.b === id).reduce((t, l) => t + l.value, 0);
      if (v > ARRONDI) noeud(id, 1, 'grand_poste', v, i, { grand_poste: gp.id, color: gp.couleur });
    });
    retenus.forEach((x, i) => {
      const id = PREFIXE_POSTE + x.id;
      const v = presents.reduce((t, g) => t + parPoste[g][x.id], 0);
      if (v <= ARRONDI) return;
      noeud(id, 2, 'poste', v, i, { grand_poste: x.grand_poste, color: couleurPoste(x) });
      links.push({ a: PREFIXE_GRAND_POSTE + x.grand_poste, b: id, value: v, financeur: null, group: null, kind: 'pathologie', grand_poste: x.grand_poste, prov });
    });
    const restreint = !!(zoom || filtres.patho || filtres.poste);
    const totalVue = presents.reduce((t, id) => t + nodes[id].value, 0);
    return { nodes, links, year: a, total: restreint ? totalVue : totalCarto, totalPerimetre: totalCarto, filtre: restreint, pathologies: true };
  }

  // Nœud d'un bloc pour la fiche et le fil d'Ariane, même s'il n'est pas dessiné
  // (groupe zoomé remplacé par ses sous-groupes) : montant de l'année affichée.
  function noeudDe(id, anneeDemandee) {
    if (!estNoeud(id)) return null;
    const a = annee(anneeDemandee);
    const value = estGroupe(id) ? montantGroupe(p, id, a)
      : estGrandPoste(id) ? montantsParGrandPoste(p, total, a)[grands[id].id]
        : montantsParPoste(p, total, a)[postes[id].id];
    const col = estGroupe(id) ? 0 : estGrandPoste(id) ? 1 : 2;
    const couleur = estGroupe(id) ? COULEUR_GROUPE : estGrandPoste(id) ? grands[id].couleur : couleurPoste(postes[id]);
    return { id, label: libelleDe(id), court: courtDe(id), kind: ['pathologie', 'grand_poste', 'poste'][col], col, value, prov, color: couleur, ...(estGroupe(id) ? {} : { grand_poste: estGrandPoste(id) ? grands[id].id : postes[id].grand_poste }) };
  }

  return {
    donnees: p, estNoeud, estGroupe, estGrandPoste, estPoste, libelleDe, courtDe, chemin, aEnfants, grandPosteDe, ids, annee,
    // filtres (src/filtres-vues.js) : groupes › sous-groupes ; grands postes › postes
    colonneDeFiltre: id => (estGroupe(id) ? 'patho' : estGrandPoste(id) || estPoste(id) ? 'poste' : null),
    racinesDeFiltre: cle => (cle === 'patho' ? groupesAffiches(p).map(g => g.id) : Object.keys(grands)),
    enfantsDeFiltre: id => (estGroupe(id) ? enfants(p, id).map(g => g.id) : estGrandPoste(id) ? p.postes.filter(x => x.grand_poste === grands[id].id).map(x => PREFIXE_POSTE + x.id) : []),
    annees: () => anneesPathologies(p), graphe, noeudDe, poste: id => postes[id] || null, grandPoste: id => grands[id] || null, groupe: id => groupes[id] || null,
  };
}
