// Commandes que la démo met en évidence : chaque étape de data/parcours.json
// désigne la sienne par un identifiant (« cible »). Ce registre dit où la
// trouver dans la page et quel volet ou menu l'ouvre.
//
// Une commande se retrouve par un sélecteur (« sel »), ou par le texte exact
// d'un bouton dans une zone (« dans » + « bouton »). L'identifiant « noeud:<id> »
// désigne un nœud du diagramme.

// Volets et menus : identifiant → champ de l'état de l'application. La fiche
// est dépliée (tablette et téléphone, où elle est sinon repliée en bas)
// quand la commande s'y trouve.
// Version 0.70.0 : plus de volet « Affichage » ; la barre des filtres n'est
// repliée qu'au téléphone (« Filtres (n) »).
export const OUVERTURES = { filtres: 'filtresOuverts', partager: 'menuPartager', fiche: 'ficheDepliee' };
// Le menu « Partager » s'ouvre sur la carte de lecture : la démo ne l'ouvre pas, elle désigne son bouton.

export const REPERES = {
  annees: { sel: '.hf-annees .hf-puces' },
  // barre des couleurs, en haut à droite du dessin (version 0.70.0)
  'couleur-amont': { sel: '.hf-segment[data-couleur="amont"]' },
  'couleur-aval': { sel: '.hf-segment[data-couleur="aval"]' },
  // menus des filtres (version 0.70.0), repliés au téléphone
  'filtre-financeurs': { sel: '[data-filtre="fin"] .hf-filtre-bouton', ouvre: 'filtres' },
  'filtre-offreurs': { sel: '[data-filtre="off"] .hf-filtre-bouton', ouvre: 'filtres' },
  // boutons − et + des titres de colonnes (version 0.70.0)
  'niveau-financeurs': { sel: '[data-niveau="fin"][data-sens="plus"]' },
  'niveau-offreurs': { sel: '[data-niveau="off"][data-sens="plus"]' },
  'perimetre-ondam': { dans: '.hf-perimetres', bouton: 'ONDAM' },
  'perimetre-pathologies': { dans: '.hf-perimetres', bouton: 'Pathologies' },
  'explorer-recherche': { sel: '#hf-recherche-champ' },
  'explorer-questions': { sel: '#hf-onglet-questions' },
  'fiche-zoomer': { dans: '.hf-panneau .hf-fiche-actions', bouton: 'Zoomer', ouvre: 'fiche' },
  'entete-intermediaires': { sel: '[data-entete="intermediaires"]' },
  'entete-modes': { sel: '[data-entete="modes"]' },
  // le bandeau entier : sur un écran étroit, le montant passe sous le fil d'Ariane
  ariane: { sel: '.hf-entite' },
  comparer: { sel: '#hf-comparer' },
  partager: { sel: '.hf-menu-bouton' },
  // parcours des fonctionnalités (version 0.56.0)
  'explorer-bouton': { sel: '.hf-explorer-bouton' },
  'demo-bouton': { sel: '.hf-demo-bouton' },
  'thematiques-bouton': { sel: '.hf-thematiques-bouton' },
  croissance: { sel: '.hf-panneau [data-bloc="croissance"] .hf-periode', ouvre: 'fiche' },
  tableau: { dans: '.hf-outils', bouton: 'Tableau des flux' },
  'info-reste': { sel: '[data-tuile="reste_a_charge"]' },
};

const PREFIXE_NOEUD = 'noeud:';

// Description d'une commande : { sel } ou { dans, bouton } et, au besoin, { ouvre }.
export function reperePour(cible) {
  if (!cible) return null;
  if (cible.startsWith(PREFIXE_NOEUD)) return { sel: `[data-noeud="${cible.slice(PREFIXE_NOEUD.length)}"]` };
  return REPERES[cible] || null;
}

export const cibleConnue = cible => !!reperePour(cible);

// Élément de la page qui porte la commande, ou null. Un élément masqué (volet
// replié, fenêtre fermée) n'est pas trouvé.
export function trouver(cible, racine = document) {
  const r = reperePour(cible);
  if (!r) return null;
  let el = null;
  if (r.sel) el = racine.querySelector(r.sel);
  else {
    const zone = racine.querySelector(r.dans);
    if (zone) el = [...zone.querySelectorAll('button')].find(b => b.textContent.replace(/\s+/g, ' ').trim() === r.bouton) || null;
  }
  return el && (el.getClientRects().length > 0) ? el : null;
}

// Champs d'état qui ouvrent, pour une étape, le volet ou le menu de sa commande
// (les autres sont refermés : l'état d'une étape ne dépend pas de la précédente).
export function ouverturesDe(cible) {
  const r = reperePour(cible), ouvre = r && r.ouvre;
  return Object.fromEntries(Object.entries(OUVERTURES).map(([id, champ]) => [champ, id === ouvre]));
}
