// Navigation par zoom (version 0.21.0) : sélectionner un bloc, zoomer sur lui,
// remonter.
//
//   - sélection : un premier clic (ou Entrée) sur un bloc le met en avant avec
//     ses flux et ouvre sa fiche dans le panneau latéral ; hors zoom, le bloc
//     sélectionné est « entite » ; dans un zoom, c'est « selection » ;
//   - zoom : un second clic sur le bloc sélectionné, un double-clic ou
//     « Zoomer » n'affichent que ses flux (« isoler ») et, d'office, sa
//     décomposition quand elle existe : composantes (famille → types → membres
//     de niveau 2 ; financeur composé → financeurs détaillés), sinon modes de
//     rémunération ; le sélecteur « Décomposer » du bandeau en change ;
//   - remonter : fil d'Ariane (« Vue d'ensemble › … ») et Échap ; le niveau
//     quitté reste visible et sélectionné parmi ses voisins.
//
// Chaque fonction renvoie les champs de l'état à changer. Module sans
// dépendance au navigateur (testé par node --test).

import { estMembre, estMode, detaillable, modesPossibles } from './etat.js';

// Décompositions d'un bloc zoomé, dans l'ordre du sélecteur.
export const DECOMPOSITIONS = [
  { id: 'aucune', libelle: 'aucune (flux seuls)' },
  { id: 'composantes', libelle: 'composantes' },
  { id: 'modes', libelle: 'modes de rémunération' },
];

// Retour à la vue d'ensemble : ni zoom ni sélection (filtres, année et
// périmètre sont gardés).
export const VUE_ENSEMBLE = { entite: null, isoler: false, detailler: false, modes: false, selection: null };

const champs = d => ({ detailler: d === 'composantes', modes: d === 'modes' });

// Décompositions possibles d'un bloc zoomé dans le périmètre : [« aucune »,
// « composantes » ?, « modes » ?]. Un membre de niveau 2 et un mode n'en ont pas.
export function decompositions(modele, id, perimetre) {
  if (!id || estMembre(modele, id) || estMode(modele, id)) return ['aucune'];
  const liste = ['aucune'];
  if (detaillable(modele, id, perimetre)) liste.push('composantes');
  if (modesPossibles(modele, id, perimetre)) liste.push('modes');
  return liste;
}

// Décomposition affichée d'office au zoom : composantes, sinon modes, sinon aucune.
export function decompositionParDefaut(modele, id, perimetre) {
  const l = decompositions(modele, id, perimetre);
  return l.includes('composantes') ? 'composantes' : l.includes('modes') ? 'modes' : 'aucune';
}

// Décomposition de l'état affiché.
export const decompositionDe = etat => (etat.modes ? 'modes' : etat.detailler ? 'composantes' : 'aucune');

// Changer de décomposition (sélecteur du bandeau) : la sélection intérieure
// au zoom est quittée (elle peut disparaître avec la décomposition).
export const etatDecomposition = d => ({ ...champs(d), selection: null });

// Bloc sélectionné (mis en avant, « cliquer à nouveau pour zoomer »), ou null.
export const blocSelectionne = etat => (etat.isoler ? etat.selection || null : etat.entite || null);

// Entité dont la fiche s'affiche dans le panneau.
export const idFiche = etat => (etat.isoler && etat.selection ? etat.selection : etat.entite);

// Le bloc est-il celui du zoom affiché ?
export const dejaZoome = (etat, id) => !!(etat.isoler && etat.entite && etat.entite === id);

// Sélectionner un bloc : dans un zoom, le zoom est gardé ; hors zoom, le bloc
// devient l'entité de la vue.
export function etatSelection(etat, id) {
  if (etat.isoler && etat.entite) return { selection: id && id !== etat.entite ? id : null };
  return { entite: id || null, isoler: false, detailler: false, modes: false, selection: null };
}

// Zoomer sur un bloc : ses flux seuls, et sa décomposition par défaut ; un
// mode s'affiche dans la colonne des modes de son offreur.
export function etatZoom(modele, etat, id) {
  const d = estMode(modele, id) ? 'modes' : decompositionParDefaut(modele, id, etat.perimetre);
  return { entite: id, isoler: true, selection: null, ...champs(d) };
}

// Chemin du bloc dans la hiérarchie de sa colonne (sans « Vue d'ensemble ») :
// [{ id, libelle }]. Famille › type › membre ; offreur › mode ; financeur
// composé › financeur détaillé ; famille de destinations › destination.
export function cheminDe(modele, id) {
  if (!id) return [];
  if (modele.MODES) return modele.MODES.chemin(id);
  if (modele.NIVEAUX) return modele.NIVEAUX.chemin(id);
  return [{ id, libelle: id }];
}

// Remonter au niveau id du chemin du zoom : zoom sur id, décomposé de façon à
// montrer le niveau quitté, qui reste sélectionné.
export function etatRemonter(modele, etat, id) {
  const ch = cheminDe(modele, etat.entite);
  const i = ch.findIndex(c => c.id === id);
  const enfant = i >= 0 && i < ch.length - 1 ? ch[i + 1].id : null;
  const possibles = decompositions(modele, id, etat.perimetre);
  const d = enfant && estMode(modele, enfant) && possibles.includes('modes') ? 'modes'
    : possibles.includes('composantes') ? 'composantes' : 'aucune';
  return { entite: id, isoler: true, ...champs(d), selection: d === 'aucune' ? null : enfant };
}

// Échap dans un zoom : remonter d'un niveau ; au sommet, quitter le zoom en
// gardant le bloc sélectionné. null hors zoom.
export function etatNiveauSuperieur(modele, etat) {
  if (!etat.isoler || !etat.entite) return null;
  const ch = cheminDe(modele, etat.entite);
  if (ch.length > 1) return etatRemonter(modele, etat, ch[ch.length - 2].id);
  return { entite: etat.entite, isoler: false, detailler: false, modes: false, selection: null };
}

// Ouvrir une entité (« Explorer », liens des fiches) : sa fiche dans le
// panneau ; un membre de niveau 2 est sélectionné dans le zoom de son offreur,
// décomposé ; un mode, dans le zoom de son offreur par mode de rémunération.
export function etatOuverture(modele, id) {
  if (estMembre(modele, id)) return { entite: modele.NIVEAUX.membre(id).parent, isoler: true, detailler: true, modes: false, selection: id, panneau: 'fiche' };
  if (estMode(modele, id)) return { entite: modele.MODES.mode(id).parent, isoler: true, detailler: false, modes: true, selection: id, panneau: 'fiche' };
  return { entite: id, isoler: false, detailler: false, modes: false, selection: null, panneau: 'fiche' };
}

// Un zoom sur ce bloc apporte-t-il quelque chose ? Pas pour le bloc déjà
// zoomé, ni pour une entité absente du diagramme (organisme, périmètre) ;
// toujours pour un bloc décomposable ; sinon, seulement si des flux du
// diagramme affiché ne passent pas par lui (un financeur unique, en ONDAM,
// porte tous les flux).
export function zoomUtile(modele, etat, graphe, id) {
  if (!id || dejaZoome(etat, id) || !graphe || !graphe.nodes[id]) return false;
  if (etat.isoler) return true;
  if (decompositions(modele, id, etat.perimetre).length > 1) return true;
  const amont = new Set([id]), aval = new Set([id]);
  for (let change = true; change;) {
    change = false;
    for (const l of graphe.links) {
      if (amont.has(l.b) && !amont.has(l.a)) { amont.add(l.a); change = true; }
      if (aval.has(l.a) && !aval.has(l.b)) { aval.add(l.b); change = true; }
    }
  }
  return graphe.links.some(l => !(amont.has(l.b) || aval.has(l.a)));
}
