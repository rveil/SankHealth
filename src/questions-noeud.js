// Questions proposées par la fiche d'un bloc (version 0.45.0) : de deux à quatre
// questions pertinentes, générées à partir de la nature du bloc et de ses
// voisins dans le graphe de la vue (« D'où vient l'argent des médecins
// libéraux ? », « Que deviennent les recettes des laboratoires de biologie ? »).
// Chaque question est un état de l'outil (donc un lien) : l'ouvrir affiche la
// vue qui y répond.
//
// Les accords (« de », « le ») viennent de data/recherche.json
// (« noms_questions ») ; un bloc sans entrée est cité entre guillemets, ce qui
// reste correct pour tout libellé. Aucun chiffre : les textes sont générés à
// partir des libellés.
//
// Module sans dépendance au navigateur (testé par node --test).

import { etatZoom, etatOuverture, etatModes, titreDesModes, modesProposes } from './navigation.js';
import { estMembre, estMode } from './etat.js';

const NBSP = ' ';
export const MIN_QUESTIONS = 2, MAX_QUESTIONS = 4;

// Complément du nom (« des médecins libéraux ») et sujet ou objet (« les
// médecins libéraux ») du bloc, selon le périmètre ; formes du lexique
// (data/lexique.json), appliquées au chargement (src/donnees.js).
export function nomsDuBloc(donnees, id, libelle, perimetre) {
  const t = (donnees.recherche && donnees.recherche.noms_questions) || {};
  const n = t[id + '@' + perimetre] || t[id] || {};
  return { de: n.de || `de «${NBSP}${libelle}${NBSP}»`, le: n.le || `«${NBSP}${libelle}${NBSP}»` };
}

// Voisin le plus important (flux le plus gros) d'un côté du bloc, ou null.
const premier = (liens, cle) => { const m = liens.reduce((a, l) => (!a || l.value > a.value ? l : a), null); return m ? m[cle] : null; };

// Questions du bloc id dans le graphe g (celui où il figure comme un nœud) :
// [{ id, texte, etat }], etat étant la partie de l'état de l'outil à appliquer
// (ou { id, texte, href }, lien vers une page de documentation, en dernier recours).
// Aucune pour un bloc absent du graphe.
export function questionsDuNoeud(modele, donnees, g, etat, id) {
  const n = g && g.nodes[id];
  if (!n) return [];
  const { de, le } = nomsDuBloc(donnees, id, n.label, etat.perimetre);
  const amont = g.links.filter(l => l.b === id && g.nodes[l.a]), aval = g.links.filter(l => l.a === id && g.nodes[l.b]);
  const debut = +Object.keys(modele.YEARS).sort()[0];
  const zoom = couleur => ({ ...etatZoom(modele, etat, id), colorMode: couleur });
  if (!amont.length && !aval.length) return []; // bloc sans flux dans la vue : rien à demander
  const c = [];
  const evolution = debut !== etat.year ? { id: 'evolution', texte: `Comment ont évolué les montants ${de}${NBSP}?`, etat: { ...etatOuverture(modele, id), comparer: debut } } : null;
  if (n.kind === 'ecart') {
    // un écart : les flux qui le composent, et son évolution
    c.push({ id: 'zoom', texte: `Quels flux composent ${le}${NBSP}?`, etat: zoom('amont') });
    if (evolution) c.push(evolution);
  } else if (amont.length) {
    c.push(n.kind === 'dest'
      ? { id: 'amont', texte: `Quels offreurs alimentent ${le}${NBSP}?`, etat: zoom('amont') }
      : { id: 'amont', texte: `D’où vient l’argent ${de}${NBSP}?`, etat: zoom('amont') });
  }
  if (n.kind !== 'ecart' && aval.length) {
    c.push(amont.length
      ? { id: 'aval', texte: `Que deviennent les recettes ${de}${NBSP}?`, etat: zoom('aval') }
      : { id: 'aval', texte: `Où va l’argent ${de}${NBSP}?`, etat: zoom('aval') });
  }
  if (n.kind !== 'ecart' && !estMembre(modele, id) && !estMode(modele, id) && modesProposes(modele, id, etat.perimetre)) {
    c.push({ id: 'modes', texte: titreDesModes(modele, id).titre === 'Activités' ? `Entre quelles activités se partagent les recettes ${de}${NBSP}?` : `Par quels modes de paiement passent les recettes ${de}${NBSP}?`, etat: etatModes(modele, { ...etat, isoler: false, entite: null }, id) });
  }
  if (n.kind !== 'ecart' && evolution) c.push(evolution);
  if (n.kind !== 'ecart' && amont.length > 1) { const p = premier(amont, 'a'); c.push({ id: 'premier-amont', texte: `Qui alimente le plus ${le}${NBSP}?`, etat: { ...etatOuverture(modele, p) } }); }
  if (n.kind !== 'ecart' && aval.length > 1) { const p = premier(aval, 'b'); c.push({ id: 'premier-aval', texte: `Qui reçoit le plus de l’argent ${de}${NBSP}?`, etat: { ...etatOuverture(modele, p) } }); }
  // dernier recours (année de départ de la série, bloc d'un seul voisin) : renvoi vers la méthode
  if (c.length < MIN_QUESTIONS) c.push({ id: 'methode', texte: `Quelles sont les sources et la méthode ${de}${NBSP}?`, href: 'sources-et-methodes.html' });
  return c.slice(0, MAX_QUESTIONS);
}
