// Niveaux de détail par colonne et filtres par nœud (version 0.70.0).
//
// Détail : chaque colonne (financeurs, offreurs de soins ou postes,
// destinations) a un niveau, de 1 (le plus agrégé) au maximum que permet le
// périmètre. Les boutons − et + des titres de colonnes le changent ; « + »
// décompose au niveau suivant tous les nœuds de la colonne.
//   - CSBM : financeurs 3 (financeurs › groupes de régimes, État, familles de
//     complémentaires › branches, régimes, dispositifs, organismes) ;
//     offreurs 3 (familles › types › détail de chaque type) ; destinations 2 ;
//   - DCSi : offreurs 3 ; financeurs et destinations 1 ;
//   - ONDAM, Pathologies : 1 (pas de niveau à choisir).
// Dans l'état, « detail » garde ses clés (fin, off, dest) : false = niveau 1,
// true = niveau 2, 3 = niveau 3 (les adresses antérieures, « detail=fin »,
// restent valides).
//
// Filtres : un nœud par colonne, à n'importe quel niveau de son arborescence
// (la même que src/arborescences.js, reconstruite ici depuis le modèle pour
// éviter une dépendance circulaire) ; la colonne est au moins au niveau du
// nœud choisi.
//
// Module sans dépendance au navigateur (testé par node --test).

export const COLONNES_NIVEAUX = [
  { cle: 'fin', colonne: 'financeurs', titre: 'Financeurs', objet: 'les financeurs' },
  { cle: 'off', colonne: 'offreurs', titre: 'Offreurs de soins', objet: 'les offreurs de soins', titreHorsCsbm: 'Postes', objetHorsCsbm: 'les postes' },
  { cle: 'dest', colonne: 'destinations', titre: 'Destinations', objet: 'les destinations' },
];

const MAX = {
  csbm: { fin: 3, off: 3, dest: 2 },
  dcsi: { fin: 1, off: 3, dest: 1 },
  ondam: { fin: 1, off: 1, dest: 1 },
  pathologies: { fin: 1, off: 1, dest: 1 },
};
export const niveauMax = (perimetre, cle) => (MAX[perimetre] || MAX.ondam)[cle];

// Niveau (1 à 3) d'une valeur de « detail ».
export const niveauDeValeur = v => (v === 3 ? 3 : v ? 2 : 1);
// Valeur de « detail » d'un niveau.
export const valeurDeNiveau = n => (n >= 3 ? 3 : n === 2);
// Niveau choisi d'une colonne, borné par le périmètre.
export const niveauChoisi = (e, cle) => Math.min(niveauDeValeur(e.detail && e.detail[cle]), niveauMax(e.perimetre, cle));

// Parent d'un nœud dans sa colonne (arborescence des fenêtres « i » et des
// menus de filtres), d'après les nomenclatures du modèle : financeur détaillé →
// financeur du diagramme (un financeur masqué, « amo », est sauté) ; détail
// d'un type → type → famille ; destination → famille.
export function parentDansColonne(modele, cle, id) {
  if (cle === 'fin') {
    const F = modele.FINANCEURS_NIV;
    if (F && F.estNoeud(id)) return F.parentDe(id);
    if (modele.FIN_DETAIL.some(f => f.id === id)) return F ? F.racineDe(id) : null;
    return null;
  }
  if (cle === 'dest') {
    const d = modele.DESTINATIONS.find(x => x.id === id);
    const a = d && modele.AGG_DEST.find(x => x.group === d.group);
    return a ? a.id : null;
  }
  return modele.NIVEAUX ? modele.NIVEAUX.parentDe(id, true) || null : null;
}
export function ancetresDansColonne(modele, cle, id) {
  const r = [];
  for (let x = parentDansColonne(modele, cle, id); x && !r.includes(x); x = parentDansColonne(modele, cle, x)) r.push(x);
  return r;
}
// Niveau où le nœud apparaît : 1 + ses ancêtres ; une catégorie de la vue
// détaillée des offreurs (ESPIC et CLCC, modes de transport) apparaît au niveau 2.
export function profondeurDansColonne(modele, cle, id) {
  if (cle === 'off' && modele.NIVEAUX && modele.NIVEAUX.dansVueDetaillee(id)) return 2;
  return 1 + ancetresDansColonne(modele, cle, id).length;
}

// Nœuds de premier niveau de la colonne dans le périmètre (graphe agrégé), mémorisés.
const memo = new WeakMap();
function racinesDuPerimetre(modele, perimetre, cle, annee) {
  if (!memo.has(modele)) memo.set(modele, new Map());
  const m = memo.get(modele), k = [perimetre, cle, annee].join('|');
  if (!m.has(k)) {
    const g = modele.buildGraph(annee, { perimetre });
    const dans = n => (cle === 'fin' ? n.kind === 'financeur' : cle === 'dest' ? n.kind === 'dest' : n.col === 1 && n.kind !== 'financeur' && n.kind !== 'dest');
    m.set(k, new Set(Object.values(g.nodes).filter(dans).map(n => n.id)));
  }
  return m.get(k);
}

// Le nœud existe-t-il dans la colonne de ce périmètre, à un niveau qu'il propose ?
export function noeudDuPerimetre(modele, e, cle, id) {
  if (!id || !filtrePossible(e.perimetre, cle)) return false;
  const r = racinesDuPerimetre(modele, e.perimetre, cle, e.year);
  if (!(r.has(id) || ancetresDansColonne(modele, cle, id).some(a => r.has(a)))) return false;
  return profondeurDansColonne(modele, cle, id) <= niveauMax(e.perimetre, cle);
}

// Filtres possibles par colonne dans ce périmètre.
export function filtrePossible(perimetre, cle) {
  if (perimetre === 'pathologies') return false;
  if (cle === 'fin') return perimetre !== 'ondam';
  if (cle === 'dest') return perimetre === 'csbm';
  return true;
}

// Profondeur du nœud filtré dans sa colonne (1 si inconnu).
export function niveauDuFiltre(modele, e, cle, id) {
  if (!id || !filtrePossible(e.perimetre, cle)) return 1;
  return profondeurDansColonne(modele, cle, id);
}

// Niveau affiché d'une colonne : le choix, relevé au niveau du nœud filtré.
export function niveauAffiche(modele, e, cle) {
  const f = filtreDe(modele, e, cle);
  return Math.min(niveauMax(e.perimetre, cle), Math.max(niveauChoisi(e, cle), f ? niveauDuFiltre(modele, e, cle, f) : 1));
}

// Champ d'état du filtre de chaque colonne.
export const CHAMP_FILTRE = { fin: 'activeFin', off: 'activeOff', dest: 'activeGroup' };
// Filtre actif d'une colonne : le nœud choisi, s'il existe dans l'arborescence
// du périmètre affiché (un offreur n'est pas un poste de l'ONDAM).
export function filtreDe(modele, e, cle) {
  const id = filtrePossible(e.perimetre, cle) ? e[CHAMP_FILTRE[cle]] : null;
  return id && noeudDuPerimetre(modele, e, cle, id) ? id : null;
}

// Nœuds du graphe couverts par le filtre id : lui-même et ses descendants (un
// membre d'un offreur détaillé, une bande de secteur : par leur bloc).
export function noeudsDuFiltre(modele, e, cle, g, id) {
  const couvre = x => !!x && (x === id || ancetresDansColonne(modele, cle, x).includes(id));
  return Object.values(g.nodes).filter(n => couvre(n.id) || couvre(n.membreDe) || couvre(n.secteurDe) || couvre(n.membreDeFinanceur)).map(n => n.id);
}
