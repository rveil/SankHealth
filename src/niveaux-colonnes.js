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
// (src/arborescences.js) ; la colonne est au moins au niveau du nœud choisi.
//
// Module sans dépendance au navigateur (testé par node --test).

import { contenuColonne } from './arborescences.js';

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

// Arborescence d'une colonne : { profondeur: id → 1.., descendants: id → Set, libelle: id → texte, racines }.
const memo = new WeakMap();
export function arbreColonne(modele, perimetre, cle, annee) {
  if (!memo.has(modele)) memo.set(modele, new Map());
  const m = memo.get(modele), k = [perimetre, cle, annee].join('|');
  if (m.has(k)) return m.get(k);
  const c = COLONNES_NIVEAUX.find(x => x.cle === cle);
  const contenu = c ? contenuColonne(modele, { year: annee, perimetre, detail: { fin: false, off: false, dest: false } }, c.colonne) : null;
  const a = { profondeur: {}, descendants: {}, libelle: {}, parent: {}, groupes: [] };
  const parcourir = (n, p, parent) => {
    // « Autres » sans état (reste d'un type) : pas un filtre
    if (!n.etat) return [];
    a.profondeur[n.id] = p; a.libelle[n.id] = n.libelle; a.parent[n.id] = parent;
    const d = new Set();
    for (const x of n.enfants) for (const y of [x.id, ...parcourir(x, p + 1, n.id)]) if (a.profondeur[y]) d.add(y);
    a.descendants[n.id] = d;
    return [...d];
  };
  if (contenu && contenu.groupes) for (const g of contenu.groupes) {
    a.groupes.push({ titre: g.titre, noeuds: g.noeuds.filter(n => n.etat) });
    for (const n of g.noeuds) parcourir(n, 1, null);
  }
  m.set(k, a);
  return a;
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
  return arbreColonne(modele, e.perimetre, cle, e.year).profondeur[id] || 1;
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
  return id && arbreColonne(modele, e.perimetre, cle, e.year).profondeur[id] ? id : null;
}

// Nœuds du graphe couverts par le filtre id : lui-même et ses descendants.
export function noeudsDuFiltre(modele, e, cle, g, id) {
  const a = arbreColonne(modele, e.perimetre, cle, e.year);
  const ok = new Set([id, ...(a.descendants[id] || [])]);
  // un membre d'un offreur détaillé, une bande de secteur : rattachés par membreDe / secteurDe
  return Object.values(g.nodes).filter(n => ok.has(n.id) || ok.has(n.membreDe) || ok.has(n.secteurDe)).map(n => n.id);
}
