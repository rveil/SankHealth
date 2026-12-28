// Mode éditeur (version 0.85, demande de l'auteur) : registre des composants du site. Chaque composant a un
// repère stable, cité dans les demandes d'évolution : ne jamais réattribuer un repère supprimé, numéroter à la
// suite. « sel » : premier élément visible qui le porte ; « vue » : adresse où le trouver (index) ; « code » :
// fichiers à ouvrir pour le modifier. Module sans navigateur : tests/edition.test.mjs vérifie que chaque
// repère est unique, que ses fichiers existent et que son sélecteur se trouve bien à son adresse.
import { RUBRIQUES } from '../rubriques-info.js';

const c = (id, nom, sel, code, vue = 'index.html') => ({ id, nom, sel, code: [].concat(code), vue });
const I = 'src/interface/';
const bouton = n => `.hf-entrees .hf-${n}-bouton`;
const case_ = t => `.hf-indicateurs .hf-indicateur:has([data-tuile="${t}"])`;
const FICHE = 'index.html?entite=agg_med';
const onglet = o => `.hf-panneau [data-onglet="${o}"]`;
const LIBELLES = { agregats: 'Pourquoi 3 agrégats ?', csbm: 'CSBM', ondam: 'ONDAM', dcsi: 'DCSi', pathologies: 'Pathologies', professions: 'Professionnels', etablissements: 'Établissements', reste_a_charge: 'Reste à charge', importations: 'Importations' };

export const ECRANS = [
  { titre: 'En-tête', composants: [
    c('E1', 'Titre et sous-titre', '.hf-titre', I + 'entete.js'),
    c('E2', 'Bouton Vidéo', bouton('video'), [I + 'entete.js', 'src/video.js']),
    c('E3', 'Bouton Démo', bouton('demo'), I + 'entete.js'),
    c('E4', 'Bouton Explorer', bouton('explorer'), I + 'entete.js'),
    c('E5', 'Bouton Thèmes', bouton('thematiques'), I + 'entete.js'),
    c('E6', 'Bouton Cartographie de l’offre', bouton('cartes'), I + 'entete.js'),
  ] },
  { titre: 'Bandeau', composants: [
    c('B1', 'Case CSBM', case_('csbm'), I + 'entete.js'),
    c('B2', 'Case ONDAM', case_('ondam'), I + 'entete.js'),
    c('B3', 'Case DCSi', case_('dcsi'), I + 'entete.js'),
    c('B4', 'Case Pathologies', case_('pathologies'), I + 'entete.js'),
    c('B5', 'Case Professionnels', case_('professions'), I + 'entete.js'),
    c('B6', 'Case Établissements', case_('etablissements'), I + 'entete.js'),
    c('B7', 'Case Reste à charge', case_('reste_a_charge'), I + 'entete.js'),
    c('B8', 'Case Importations', case_('importations'), I + 'entete.js'),
    c('B9', 'Lien « Pourquoi 3 agrégats ? »', '.hf-pourquoi', I + 'entete.js'),
  ] },
  { titre: 'Barre d’outils', composants: [
    c('O1', 'Bande du périmètre', '.hf-sous-titre', [I + 'zone-diagramme.js', 'data/nomenclature.json']),
    c('O2', 'Filtres', '.hf-section-filtrer', I + 'filtres-barre.js'),
    c('O3', 'Années', '.hf-annees .hf-puces', I + 'entete.js'),
    c('O4', 'Comparer à', '.hf-comparer', I + 'entete.js'),
    c('O5', 'Consigne de lecture', '.hf-consigne-texte', I + 'zone-diagramme.js'),
    c('O6', 'Couleur des flux', '[data-filtre="flux"]', I + 'reglages-dessin.js'),
    c('O7', 'Style', '[data-filtre="style"]', I + 'reglages-dessin.js'),
    c('O8', 'Légende', '[data-bande="legende"]', [I + 'zone-diagramme.js', 'src/legende.js']),
    c('O9', 'Sources et méthodes', '[data-bande="sources"]', I + 'zone-diagramme.js'),
    c('O10', 'Fil d’Ariane', '.hf-bandeau-ariane', I + 'zone-diagramme.js', FICHE + '&isoler=1'),
  ] },
  { titre: 'Diagramme', composants: [
    c('D1', 'Dessin', '#hf-diagramme svg', [I + 'diagramme.js', 'src/mise-en-page.js']),
    c('D2', 'Titre de la colonne des financeurs', '[data-bascule="fin"]', I + 'diagramme.js'),
    c('D3', 'Titre de la colonne des offreurs', '[data-bascule="off"]', I + 'diagramme.js'),
    c('D4', 'Titre de la colonne des destinations', '[data-bascule="dest"]', I + 'diagramme.js'),
    c('D5', 'Titre « Modes de financement »', '[data-entete="modes"]', I + 'diagramme.js', 'index.html?entite=mg'),
    c('D6', 'Titre « Intermédiaires »', '[data-entete="intermediaires"]', I + 'diagramme.js', 'index.html?entite=agg_pharma'),
    c('D7', 'Boutons flottants', '.hf-zoom-flottant', I + 'zone-diagramme.js'),
    c('D8', 'Vue en tableau', '#hf-tableau-vue', I + 'tableau.js', 'index.html?panneau=tableau'),
  ] },
  { titre: 'Fiche d’un bloc', composants: [
    c('F1', 'Mode d’emploi (aucun bloc choisi)', '.hf-accueil', I + 'aide.js'),
    c('F2', 'En-tête : nom, montant, part', '.hf-panneau > .tete .chiffres', I + 'fiche.js', FICHE),
    c('F3', 'Onglet Essentiel', onglet('essentiel'), [I + 'fiche.js', 'data/textes.json'], FICHE),
    c('F4', 'Onglet Évolution', onglet('evolution'), I + 'evolution.js', FICHE),
    c('F5', 'Onglet Détail', onglet('detail'), I + 'fiche.js', FICHE),
    c('F6', 'Onglet Effectifs', onglet('effectifs'), 'src/effectifs.js', FICHE),
    c('F7', 'Onglet Sources', onglet('sources'), I + 'fiche.js', FICHE),
  ] },
  { titre: 'Cartographie de l’offre', composants: [
    c('C1', 'Titre et phrase d’introduction', '.hf-page-cartes-titre', [I + 'page-cartes.js', 'data/textes.json'], 'index.html?cartes=professions'),
    c('C2', 'Onglets', '.hf-cartes-rangee', I + 'page-cartes.js', 'index.html?cartes=professions'),
    c('C3', 'Professionnels : réglages', '.hf-carte:not(.hf-carte-etab) .hf-carte-reglages', I + 'carte.js', 'index.html?cartes=professions'),
    c('C4', 'Professionnels : carte', '.hf-carte:not(.hf-carte-etab) .hf-carte-dessin', [I + 'carte.js', 'src/carte.js'], 'index.html?cartes=professions'),
    c('C5', 'Professionnels : courbe et tableau', '.hf-carte:not(.hf-carte-etab) .hf-carte-droite', [I + 'carte.js', 'src/carte.js'], 'index.html?cartes=professions'),
    c('C6', 'Établissements : réglages', '.hf-carte-etab .hf-carte-reglages', I + 'carte.js', 'index.html?cartes=etablissements'),
    c('C7', 'Établissements : carte', '.hf-carte-etab .hf-carte-dessin', [I + 'carte.js', 'src/carte.js'], 'index.html?cartes=etablissements'),
    c('C8', 'Établissements : courbe et tableau', '.hf-carte-etab .hf-carte-droite', [I + 'carte.js', 'src/carte.js'], 'index.html?cartes=etablissements'),
  ] },
  { titre: 'Fenêtres', composants: [
    c('W1', 'Explorer : onglets', '#hf-explorer-onglets', I + 'explorer.js', 'index.html?panneau=explorer'),
    c('W2', 'Explorer : contenu', '#hf-explorer-panneau', I + 'explorer.js', 'index.html?panneau=explorer'),
    c('W3', 'Thèmes : liste des parcours', '.hf-fenetre-parcours .corps', [I + 'parcours.js', 'data/parcours.json'], 'index.html?panneau=parcours'),
    c('W4', 'Carte de la démo', '.hf-carte-parcours', [I + 'parcours.js', 'data/parcours.json'], 'index.html?demo=1'),
    c('W5', 'Vidéo', '.hf-fenetre-video', I + 'video.js', 'index.html?panneau=video'),
    c('W6', 'Limites', '.hf-fenetre:has(#hf-limites-titre) .corps', [I + 'limites.js', 'data/textes.json'], 'index.html?panneau=limites'),
    c('W7', 'Aide et raccourcis', '.hf-fenetre:has(#hf-aide-titre) .corps', [I + 'aide.js', 'data/textes.json'], 'index.html?panneau=aide'),
    c('W8', 'Fenêtre « i » : liste des indicateurs', '.hf-indicateur-fenetre .hf-info-onglets', I + 'indicateur.js', 'index.html?panneau=info-csbm'),
    c('W9', 'Fenêtre « i » : rubriques', '.hf-indicateur-fenetre .hf-info-rubriques', [I + 'indicateur.js', 'src/rubriques-info.js'], 'index.html?panneau=info-csbm'),
  ] },
  // fenêtres « i » : un repère par rubrique, tiré de src/rubriques-info.js (repère parlant, stable)
  { titre: 'Contenu des fenêtres « i »', composants: Object.entries(RUBRIQUES).flatMap(([t, liste]) => liste.map(r =>
    c(`I-${t}-${r.id}`, `${LIBELLES[t] || t} : ${r.libelle}`, `.hf-indicateur-fenetre:has([data-info-onglet="${t}"][aria-selected="true"]) #hf-info-panneau[data-rubrique="${r.id}"]`,
      [I + 'indicateur.js', 'data/textes.json'], `index.html?panneau=info-${t}&rubrique=${r.id}`))) },
  { titre: 'Pages de documentation', composants: [
    c('G1', 'Bandeau des pages', '.doc-entete', 'src/documentation/pages.js', 'guide.html'),
    c('G2', 'Titre et onglets de la page', '.doc-bande', ['src/documentation/sources-onglets.js', 'assets/documentation.css'], 'guide.html'),
    c('G3', 'Menu des chapitres', '.doc-sommaire', 'src/documentation/sommaire.js', 'guide.html'),
    c('G4', 'Contenu de la page', '.doc-corps', 'guide.html', 'guide.html'),
    c('G5', 'Pied de page', '.doc-pied', 'src/documentation/pages.js', 'guide.html'),
  ] },
  { titre: 'Pied du diagramme', composants: [
    c('P1', 'Pied de page', '.hf-pied', I + 'pied.js'),
    c('P2', 'Bouton du mode éditeur', '.hf-pied .edition-bouton', [I + 'pied.js', 'src/edition/acces.js']),
  ] },
];
export const COMPOSANTS = ECRANS.flatMap(e => e.composants.map(x => ({ ...x, ecran: e.titre })));

// Texte à coller dans la conversation : une demande par composant, avec la vue exacte.
export function texteDesDemandes(demandes, version) {
  return [`Demandes d’évolution, version ${version || '?'}`, ...demandes.map((d, i) => [
    `${i + 1}. ${d.id ? `${d.id} · ${d.ecran} › ${d.nom}` : 'Hors repère'}`,
    `   Demande : ${d.texte.trim().replace(/\n+/g, '\n   ')}`,
    d.element ? `   Élément : ${d.element}` : null,
    `   Vue : ${d.vue} · ${d.fenetre} px`,
  ].filter(Boolean).join('\n'))].join('\n\n') + '\n';
}
