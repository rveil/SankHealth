// Page « Plan du site » (version 0.80) : ce que contient le site et où le
// trouver, avec des liens directs. Construite depuis les déclarations du code et
// des données : périmètres et fenêtres (src/etat.js), libellés des périmètres
// (data/nomenclature.json), parcours (data/parcours.json), pages de la
// documentation (./pages.js). Les onglets des fiches, de l'Explorer et les
// rubriques des fenêtres « i » sont déclarés dans des modules qui dépendent de
// Preact : ils sont recopiés ici, et un test vérifie qu'ils concordent avec
// src/interface/fiche.js, src/interface/explorer.js et src/interface/indicateur.js.
//
// assemblerPlan est sans DOM (node --test) ; rendrePlan construit la page.

import { RUBRIQUES as RUBRIQUES_DECLAREES } from '../rubriques-info.js';
import { PERIMETRES, PANNEAUX_COLONNES, PANNEAUX_INFO, DEMO } from '../etat.js';
import { PAGES_DOC } from './pages.js';

export const ONGLETS_FICHE = [
  { id: 'essentiel', libelle: 'Essentiel' }, { id: 'evolution', libelle: 'Évolution' }, { id: 'detail', libelle: 'Détail' },
  { id: 'effectifs', libelle: 'Effectifs' }, { id: 'sources', libelle: 'Sources' },
];
export const ONGLETS_EXPLORER = [{ id: 'rechercher', libelle: 'Rechercher' }, { id: 'arborescences', libelle: 'Arborescences' }, { id: 'questions', libelle: 'Questions' }];
// rubriques des fenêtres « i » : déclaration commune (version 0.81, src/rubriques-info.js)
export const RUBRIQUES = Object.fromEntries(Object.entries(RUBRIQUES_DECLAREES).map(([k, l]) => [k, l.map(r => ({ id: r.id, libelle: r.libelle }))]));
const COLONNES = { financeurs: 'Financeurs', modes: 'Modes de financement', offreurs: 'Offreurs de soins', intermediaires: 'Intermédiaires', destinations: 'Destinations' };
// Libellés des tuiles d'indicateur clé (fenêtres « i » qui ne sont pas un périmètre ; Établissements, périmètre depuis la version 0.90, n’en fait plus partie).
const LIBELLES_TUILES = { reste_a_charge: 'Reste à charge', importations: 'Importations' };
// Exemples de fiches : un financeur, un établissement, un libéral, un organisme.
const FICHES_EXEMPLES = [['secu', 'Sécurité sociale, État et collectivités'], ['agg_es_pub', 'Hôpitaux publics'], ['agg_med', 'Médecins libéraux'], ['org.cliniques', 'Cliniques et autres privés aux tarifs privés (organisme)']];

const adresse = params => 'index.html' + (params ? '?' + params : '');

export function assemblerPlan(donnees) {
  const nomencl = Object.fromEntries((donnees.nomenclature.perimetres || []).map(p => [p.id, p]));
  const parcours = (donnees.parcours && donnees.parcours.parcours) || [];
  const perimetres = PERIMETRES.map(id => {
    const p = nomencl[id] || { libelle: id };
    return {
      id, libelle: p.libelle, nomComplet: p.nom_complet || '', resume: p.sous_titre || p.note || '',
      adresse: adresse(id === 'csbm' ? '' : `perimetre=${id}`),
      rubriques: (RUBRIQUES[id] || []).map(r => ({ ...r, adresse: adresse(`panneau=info-${id}&rubrique=${r.id}`) })),
    };
  });
  const indicateurs = [
    { id: 'agregats', libelle: 'Pourquoi 3 agrégats ?', rubriques: [{ id: 'definition', libelle: 'Comparer la CSBM, l’ONDAM et la DCSi', adresse: adresse('panneau=info-agregats') }] },
    ...PANNEAUX_INFO.map(p => p.slice(5)).filter(id => id !== 'agregats' && !PERIMETRES.includes(id))
      .map(id => ({ id, libelle: LIBELLES_TUILES[id] || id, rubriques: (RUBRIQUES[id] || []).map(r => ({ ...r, adresse: adresse(`panneau=info-${id}&rubrique=${r.id}`) })) })),
  ];
  const colonnes = PANNEAUX_COLONNES.map(p => { const id = p.replace('colonne-', ''); return { id, libelle: COLONNES[id] || id, adresse: adresse(`panneau=${p}`) }; });
  const fiches = { onglets: ONGLETS_FICHE, exemples: FICHES_EXEMPLES.map(([id, libelle]) => ({ id, libelle, adresse: adresse(`entite=${id}`) })), zoom: { libelle: 'Médecins libéraux, zoom par secteur conventionnel', adresse: adresse('entite=agg_med&isoler=1&secteurs=1') } };
  const demo = parcours.find(p => p.id === DEMO);
  // « Légende » et « Sources et méthodes » : panneaux du diagramme, sans adresse propre
  const lectures = [
    { id: 'demo', libelle: demo ? demo.titre : 'Démo générale', detail: demo ? `${(demo.etapes || []).length}\u00a0étapes` : '', adresse: adresse('demo') },
    { id: 'thematiques', libelle: 'Thèmes', detail: 'choix des parcours', adresse: adresse('panneau=parcours'), enfants: parcours.filter(p => p.type === 'parcours').map(p => ({ id: p.id, libelle: p.titre, detail: `${(p.etapes || []).length}\u00a0étapes`, adresse: adresse(`parcours=${p.id}`) })) },
    { id: 'explorer', libelle: 'Explorer', detail: ONGLETS_EXPLORER.map(o => o.libelle).join(', '), adresse: adresse('panneau=explorer'), enfants: [{ id: 'questions', libelle: `${parcours.filter(p => p.type === 'question').length}\u00a0questions prêtes`, adresse: adresse('panneau=explorer') }] },
    { id: 'cartes', libelle: 'Cartographie de l’offre de soins', detail: 'professionnels et établissements, par territoire', adresse: adresse('cartes=professions'), enfants: [
      { id: 'cartes-professions', libelle: 'Professionnels : effectifs et densités', adresse: adresse('cartes=professions') },
      { id: 'cartes-etablissements', libelle: 'Établissements : nombre, lits et places', adresse: adresse('cartes=etablissements') }] },
    { id: 'video', libelle: 'Vidéo de présentation', adresse: adresse('panneau=video') },
    { id: 'legende', libelle: 'Légende', detail: 'couleurs et statuts de la vue, au-dessus du diagramme' },
    { id: 'sources-vue', libelle: 'Sources et méthodes', detail: 'fiabilité par année, hypothèses et sources de la vue, au-dessus du diagramme' },
    { id: 'tableau', libelle: 'Tableau des flux (alternative textuelle du diagramme)', adresse: adresse('panneau=tableau') },
    { id: 'aide', libelle: 'Aide des gestes', adresse: adresse('panneau=aide') },
    { id: 'limites', libelle: 'Limites de cette version', adresse: adresse('panneau=limites') },
  ];
  return { perimetres, indicateurs, colonnes, fiches, lectures, documentation: PAGES_DOC, panneauxInfo: PANNEAUX_INFO };
}

// Toutes les adresses du plan (pour les tests).
export function adressesDuPlan(plan) {
  const a = [];
  for (const p of plan.perimetres) { a.push(p.adresse); p.rubriques.forEach(r => a.push(r.adresse)); }
  for (const i of plan.indicateurs) i.rubriques.forEach(r => a.push(r.adresse));
  plan.colonnes.forEach(c => a.push(c.adresse));
  plan.fiches.exemples.forEach(f => a.push(f.adresse)); a.push(plan.fiches.zoom.adresse);
  for (const l of plan.lectures) { if (l.adresse) a.push(l.adresse); (l.enfants || []).forEach(e => a.push(e.adresse)); }
  return a;
}

// ---------------------------------------------------------------------------
// Rendu (DOM)

function el(nom, attributs = {}, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(attributs)) if (v != null && v !== false) e.setAttribute(k, v === true ? '' : v);
  for (const c of enfants.flat(Infinity)) if (c != null && c !== false) e.append(c);
  return e;
}
const lien = (href, texte) => el('a', { href }, texte);
const puces = rubriques => el('ul', { class: 'plan-puces' }, rubriques.map(r => el('li', {}, lien(r.adresse, r.libelle))));

export function rendrePlan(plan) {
  const section = (id, titre, intro, ...contenu) => el('section', { class: 'plan-section', id, 'aria-labelledby': id + '-titre' },
    el('h2', { id: id + '-titre' }, titre), intro ? el('p', {}, intro) : null, contenu);
  return [
    el('div', { class: 'plan-schema', 'aria-hidden': 'true' },
      ['Bandeau des périmètres', 'Diagramme et colonnes', 'Fiche du bloc choisi', 'Fenêtres « i »', 'Lectures guidées', 'Documentation'].map((t, i) => el('span', { class: 'plan-case' }, el('b', {}, String(i + 1)), t))),
    section('plan-vues', 'Vues du diagramme', 'Six vues, choisies dans le bandeau en haut de la page. Chaque vue a sa fenêtre « i », ouverte sur la rubrique de son choix.',
      plan.perimetres.map(p => el('section', { class: 'plan-carte', id: 'plan-' + p.id, 'aria-labelledby': 'plan-' + p.id + '-titre' },
        el('h3', { id: 'plan-' + p.id + '-titre' }, p.libelle, p.nomComplet ? el('span', { class: 'plan-nom' }, ` — ${p.nomComplet}`) : null),
        p.resume ? el('p', {}, p.resume) : null,
        el('p', {}, lien(p.adresse, `Ouvrir la vue ${p.libelle}`)),
        el('p', { class: 'plan-sous' }, 'Fenêtre « i » :'), puces(p.rubriques)))),
    section('plan-indicateurs', 'Indicateurs clés du bandeau', 'À droite du bandeau ; un clic ouvre leur fenêtre.',
      plan.indicateurs.map(i => el('section', { class: 'plan-carte', id: 'plan-' + i.id, 'aria-labelledby': 'plan-' + i.id + '-titre' },
        el('h3', { id: 'plan-' + i.id + '-titre' }, i.libelle), puces(i.rubriques)))),
    section('plan-colonnes', 'Colonnes et niveaux de détail', 'Le diagramme se lit de gauche à droite. Le « i » d’un titre de colonne ouvre son arborescence (ou la liste des blocs qui l’activent) ; le chevron d’un titre affiche le niveau de détail suivant.',
      el('h3', { id: 'plan-colonnes-liste' }, 'Colonnes'), puces(plan.colonnes),
      el('h3', { id: 'plan-zoom' }, 'Zoom sur un bloc'), el('p', {}, 'Un second clic sur un bloc montre sa décomposition ; exemple : ', lien(plan.fiches.zoom.adresse, plan.fiches.zoom.libelle), '.')),
    section('plan-fiches', 'Fiches', 'Un clic sur un bloc ouvre sa fiche, à côté du diagramme (en bas de l’écran au téléphone). Un onglet n’apparaît que s’il a un contenu.',
      el('h3', { id: 'plan-fiches-onglets' }, 'Onglets'), el('ul', { class: 'plan-puces' }, plan.fiches.onglets.map(o => el('li', {}, o.libelle))),
      el('h3', { id: 'plan-fiches-exemples' }, 'Exemples'), puces(plan.fiches.exemples)),
    section('plan-lectures', 'Lectures guidées et outils', 'Boutons en haut à droite, et barre d’outils du diagramme.',
      el('ul', { class: 'plan-arbre' }, plan.lectures.map(l => el('li', {}, l.adresse ? lien(l.adresse, l.libelle) : l.libelle, l.detail ? ` · ${l.detail}` : '',
        l.enfants ? el('ul', {}, l.enfants.map(e => el('li', {}, lien(e.adresse, e.libelle), e.detail ? ` · ${e.detail}` : ''))) : null)))),
    section('plan-documentation', 'Documentation', 'Pages reliées par la barre en haut de chaque page de documentation et par le pied du diagramme ; entre parenthèses, le nom court de la barre.',
      el('ul', { class: 'plan-puces' }, plan.documentation.map(p => el('li', {}, lien(p.fichier, p.titre), p.court !== p.titre ? ` (${p.court})` : '')))),
  ];
}
