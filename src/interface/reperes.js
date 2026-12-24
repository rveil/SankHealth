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
// Version 0.70.0 : plus de volet « Affichage » ; au téléphone seulement, la
// section « Filtrer » est repliée derrière « Filtres (n) », la section
// « Apparence » derrière « Apparence ».
export const OUVERTURES = { filtres: 'filtresOuverts', fiche: 'ficheDepliee' };
// Le menu « Partager » s'ouvre sur la carte de lecture : la démo ne l'ouvre pas, elle désigne son bouton.

export const REPERES = {
  // puces des années ; au téléphone, la liste (version 0.71.0)
  annees: { sel: '.hf-annees .hf-puces, #hf-annee' },
  // menu « Couleur des flux » (version 0.70.0 ; bande de consigne depuis la version 0.78.0)
  'couleur-amont': { sel: '[data-filtre="flux"] .hf-filtre-bouton' },
  'couleur-aval': { sel: '[data-filtre="flux"] .hf-filtre-bouton' },
  // menus des filtres (version 0.70.0), repliés au téléphone
  'filtre-financeurs': { sel: '[data-filtre="fin"] .hf-filtre-bouton', ouvre: 'filtres' },
  'filtre-offreurs': { sel: '[data-filtre="off"] .hf-filtre-bouton', ouvre: 'filtres' },
  // titres-bascules des colonnes (version 0.70.0)
  'detail-financeurs': { sel: '[data-bascule="fin"][role="button"]' },
  'detail-offreurs': { sel: '[data-bascule="off"][role="button"]' },
  'perimetre-ondam': { dans: '.hf-indicateurs', bouton: 'ONDAM' },
  'perimetre-pathologies': { dans: '.hf-indicateurs', bouton: 'Pathologies' },
  // vue des métiers, fenêtre « i » et page des cartes (version 0.86)
  'perimetre-professions': { dans: '.hf-indicateurs', bouton: 'Professionnels' },
  'info-rubriques': { sel: '.hf-info-rubriques' },
  'cartes-onglets': { sel: '.hf-cartes-onglets' },
  'explorer-recherche': { sel: '#hf-recherche-champ' },
  'explorer-questions': { sel: '#hf-onglet-questions' },
  'fiche-onglets': { sel: '.hf-panneau .hf-fiche-onglets', ouvre: 'fiche' },
  'entete-intermediaires': { sel: '[data-entete="intermediaires"]' },
  'entete-modes': { sel: '[data-entete="modes"]' },
  // le bandeau entier : sur un écran étroit, le montant passe sous le fil d'Ariane
  ariane: { sel: '.hf-entite' },
  comparer: { sel: '#hf-comparer' },
  // menus « Télécharger » et « Partager » du groupe flottant (version 0.78.0)
  partager: { sel: '.hf-menu-bouton[data-menu-bouton="partager"]' },
  telecharger: { sel: '.hf-menu-bouton[data-menu-bouton="telecharger"]' },
  // parcours des fonctionnalités (version 0.56.0)
  'explorer-bouton': { sel: '.hf-explorer-bouton' },
  'demo-bouton': { sel: '.hf-demo-bouton' },
  'thematiques-bouton': { sel: '.hf-thematiques-bouton' },
  // onglet « Évolution » de la fiche (version 0.71.0)
  croissance: { sel: '.hf-panneau [data-bloc="croissance"] .hf-periode', ouvre: 'fiche', onglet: 'evolution' },
  // tableau des flux : entrée du menu « Partager » (version 0.71.0)
  tableau: { sel: '.hf-menu-bouton[data-menu-bouton="partager"]' },
  'info-reste': { sel: '[data-tuile="reste_a_charge"]' },
  // « i » du périmètre choisi, après son titre (version 0.83)
  'info-perimetre': { sel: '.hf-indicateur.choix.actif .hf-tuile-info' },
};

const PREFIXE_NOEUD = 'noeud:';

// Description d'une commande : { sel } ou { dans, bouton } et, au besoin, { ouvre } et { onglet }.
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
  // premier élément affiché (un sélecteur peut viser la commande de l'ordinateur et celle du téléphone)
  if (r.sel) el = [...racine.querySelectorAll(r.sel)].find(e => e.getClientRects().length > 0) || null;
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
  const o = Object.fromEntries(Object.entries(OUVERTURES).map(([id, champ]) => [champ, id === ouvre]));
  // onglet de la fiche où se trouve la commande (version 0.71.0)
  if (r && r.onglet) o.ongletFiche = r.onglet;
  return o;
}
