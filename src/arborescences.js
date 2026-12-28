// Fenêtres des titres de colonnes (version 0.24.0) : le bouton « i » à droite
// du titre d'une colonne ouvre son contenu.
//
//   - Financeurs, Offreurs de soins (ou postes de dépenses), Destinations :
//     l'arborescence de la colonne, autant de niveaux que le zoom en
//     traverse (financeur › composante ; famille › type d'offreur › détail ;
//     famille de destinations › destination). En ONDAM, les postes sont rangés
//     par sous-objectif ;
//   - Modes de financement, Intermédiaires : les blocs pour lesquels le titre
//     de la colonne est actif (offreurs qui ont des modes ; blocs dont les flux
//     passent par les intermédiaires), rangés par colonne et par famille.
//
// Chaque bloc porte l'état qui l'ouvre (champs à changer) : un bloc du premier
// niveau est zoomé ; un bloc plus profond est sélectionné dans le zoom de son
// parent, décomposé (le niveau où il se trouve), ou zoomé si le zoom du parent
// ne le montre pas. Dans les fenêtres des colonnes optionnelles, le bloc est
// zoomé avec la colonne. Les montants sont ceux du diagramme de l'année et du
// périmètre affichés, sans filtre.
//
// Module sans dépendance au navigateur (testé par node --test).

import { estIntermediaire, PANNEAUX_COLONNES } from './etat.js';
import { etatZoom, aDesComposantes, modesProposes } from './navigation.js';
import { amontCsbm, avalCsbm } from './etat.js';
import { intermediairesPossibles, grapheDeLaVue } from './vue.js';
import { perimetreAvecFamilles, familleDuBloc, familleOffreurs } from './familles-offreurs.js';

// Colonnes qui ont un bouton « i » : identifiant de la fenêtre (panneau,
// dans l'adresse), titre, nature.
export const COLONNES = [
  { id: 'financeurs', titre: 'Financeurs', nature: 'Arborescence de la colonne', libelle: 'Arborescence des financeurs' },
  { id: 'modes', titre: 'Modes de financement', nature: 'Colonne optionnelle', libelle: 'Comment afficher les modes de financement' },
  { id: 'offreurs', titre: 'Offreurs de soins', nature: 'Arborescence de la colonne', libelle: 'Arborescence des offreurs de soins' },
  { id: 'intermediaires', titre: 'Intermédiaires', nature: 'Colonne optionnelle', libelle: 'Comment afficher les intermédiaires' },
  { id: 'destinations', titre: 'Destinations', nature: 'Arborescence de la colonne', libelle: 'Arborescence des destinations' },
].map(c => ({ ...c, panneau: PANNEAUX_COLONNES.find(p => p === 'colonne-' + c.id) }));
export const colonneDuPanneau = panneau => COLONNES.find(c => c.panneau === panneau) || null;

// Champs d'état remis à zéro à l'ouverture d'un bloc : filtres, sélection.
const SANS_FILTRE = { activeFin: null, activeOff: null, activeGroup: null, filtresVue: {} };

// Nœud de la fenêtre : { id, libelle, montant, etat (null : non cliquable),
// enfants, decoupage (libellé du détail des enfants), info, niveaux, membre
// (détail d'un type d'offreur, ou son reste « Autres ») }.
const noeud = (id, libelle, montant, etat, enfants = [], extra = {}) => {
  const niveaux = 1 + Math.max(0, ...enfants.filter(e => e.etat).map(e => e.niveaux));
  return { id, libelle, montant, etat, enfants, decoupage: null, info: null, niveaux, ...extra };
};

// État qui ouvre le bloc id, enfant de parent (null au premier niveau).
function etatBloc(modele, base, id, parent) {
  if (parent && aDesComposantes(modele, parent, base.perimetre)) return { ...SANS_FILTRE, ...etatZoom(modele, base, parent), selection: id };
  return { ...SANS_FILTRE, ...etatZoom(modele, base, id) };
}

const memo = new WeakMap();
function memorise(modele, cle, calcul) {
  if (!memo.has(modele)) memo.set(modele, new Map());
  const m = memo.get(modele);
  if (!m.has(cle)) { if (m.size > 40) m.clear(); m.set(cle, calcul()); }
  return m.get(cle);
}

// Contenu de la fenêtre d'une colonne : { colonne, niveaux (noms des niveaux),
// intro, groupes: [{ titre, note, noeuds }], vide (texte si rien à montrer) }.
export function contenuColonne(modele, etat, colonne) {
  const base = { year: etat.year, perimetre: etat.perimetre, detail: etat.detail || { fin: false, off: false, dest: false }, ...SANS_FILTRE, entite: null, isoler: false, detailler: false, modes: false, intermediaires: false, selection: null };
  const cle = JSON.stringify([colonne, base.year, base.perimetre, base.detail]);
  return memorise(modele, cle, () => {
    if (colonne === 'financeurs') return financeurs(modele, base);
    if (colonne === 'offreurs') return offreurs(modele, base);
    if (colonne === 'destinations') return destinations(modele, base);
    if (colonne === 'modes') return modes(modele, base);
    if (colonne === 'intermediaires') return intermediaires(modele, base);
    return null;
  });
}

const grapheAgrege = (modele, b) => modele.buildGraph(b.year, { perimetre: b.perimetre });
const grapheDetaille = (modele, b) => modele.buildGraph(b.year, { perimetre: b.perimetre, detailFin: amontCsbm(b.perimetre), detailOff: b.perimetre !== 'ondam', detailDest: avalCsbm(b.perimetre) });

// ----- Financeurs : financeur › composante › … (CSBM) -----
// Depuis la version 0.26.0, les composantes des financeurs détaillés
// (src/financeurs.js) : groupes de régimes et régimes, AME, familles
// d'organismes complémentaires ; autant de niveaux que les données en ont
// pour l'année. Un reste (« Autres », par différence) n'est pas cliquable
// s'il n'a pas de fiche propre.
function financeurs(modele, b) {
  const agr = grapheAgrege(modele, b), det = grapheDetaille(modele, b);
  const F = amontCsbm(b.perimetre) ? modele.FINANCEURS_NIV : null;
  const sousNiveaux = id => {
    const d = F && F.membresAnnee(id, b.year);
    if (!d) return { enfants: [], decoupage: null };
    const enfants = d.tous.map(m => {
      const s = sousNiveaux(m.id);
      // vue « Professionnels » : part de ce financeur dans les rémunérations, et non dans la CSBM (version 0.91)
      const montant = b.perimetre === 'professions' ? grapheDeLaVue(modele, { ...b, activeFin: m.id }).graphe.total : F.montantAnnee(m.id, b.year);
      return noeud(m.id, m.libelle, montant, etatBloc(modele, b, m.id, F.parentDe(m.id)), s.enfants, { decoupage: s.decoupage });
    }).filter(n => n.montant > 1e-9);
    return { enfants, decoupage: d.groupe.libelle };
  };
  const noeuds = [];
  for (const f of modele.FINANCEURS) {
    const n = agr.nodes[f.id];
    if (!n) continue;
    let enfants = [], decoupage = null;
    if (amontCsbm(b.perimetre) && f.composantes.length > 1) {
      // un financeur détaillé masqué (Sécurité sociale, version 0.29.0) cède la place à ses composantes
      enfants = f.composantes.filter(c => det.nodes[c]).flatMap(c => {
        const s = sousNiveaux(c);
        if (F && F.transparent(c)) { decoupage = s.decoupage; return s.enfants; }
        return [noeud(c, det.nodes[c].label, det.nodes[c].value, etatBloc(modele, b, c, f.id), s.enfants, { decoupage: s.decoupage })];
      });
    } else ({ enfants, decoupage } = sousNiveaux(f.id));
    noeuds.push(noeud(f.id, n.label, n.value, etatBloc(modele, b, f.id, null), enfants, { decoupage }));
  }
  const attendus = F ? F.attendus().filter(x => x.attendus) : [];
  return {
    colonne: 'financeurs', niveaux: F ? F.nomsNiveaux(b.year) : ['financeur'],
    intro: b.perimetre === 'ondam' ? 'En ONDAM, un seul financeur : les régimes obligatoires d’assurance maladie.'
      : amontCsbm(b.perimetre) ? 'Un financeur qui a des composantes se décompose au zoom : Sécurité sociale, État et collectivités en groupes de régimes (puis branches ou régimes) et en État et collectivités (aide médicale de l’État, hôpitaux militaires et autres), organismes complémentaires par famille.'
        : 'En DCSi, les financeurs ne se décomposent pas.',
    groupes: [{ titre: null, note: attendus.length ? `Niveaux en attente de données : ${attendus.map(x => x.attendus).join(' ; ')}.` : null, noeuds }], vide: null,
  };
}

// ----- Offreurs : famille › type d'offreur › détail du type -----
function membres(modele, b, parent, cache) {
  const N = modele.NIVEAUX;
  const d = N && b.perimetre !== 'ondam' && N.aMembres(parent) ? N.membresAnnee(parent, b.year) : null;
  if (!d) return { enfants: [], decoupage: null };
  if (!cache[parent]) cache[parent] = modele.buildGraph(b.year, { perimetre: b.perimetre, detailOff: true, detailMembres: parent });
  const g = cache[parent];
  const enfants = d.membres.filter(m => g.nodes[m.id]).map(m => noeud(m.id, m.libelle, g.nodes[m.id].value, etatBloc(modele, b, m.id, parent), [], { membre: true }));
  if (d.autres && g.nodes[d.autres.id]) enfants.push(noeud(d.autres.id, d.autres.libelle, g.nodes[d.autres.id].value, null, [], { membre: true }));
  return { enfants, decoupage: d.libelle };
}

function arbreOffreurs(modele, b) {
  const agr = grapheAgrege(modele, b), det = grapheDetaille(modele, b), cache = {};
  const racines = [];
  for (const n of Object.values(agr.nodes).filter(x => x.col === 1 && x.kind !== 'ecart')) {
    const famille = modele.AGG_ACTEURS.find(r => r.id === n.id);
    if (!famille || b.perimetre === 'ondam') { racines.push(noeud(n.id, n.label, n.value, etatBloc(modele, b, n.id, null), [], { so: n.so || null })); continue; }
    const types = modele.ACTEURS.filter(a => modele.AGG_ACTEUR_MAP[a.id] === n.id && det.nodes[a.id] && !a.interm);
    let enfants = [], decoupage = null;
    if (types.length > 1) {
      enfants = types.map(a => {
        const m = membres(modele, b, a.id, cache);
        return noeud(a.id, det.nodes[a.id].label, det.nodes[a.id].value, etatBloc(modele, b, a.id, n.id), m.enfants, { decoupage: m.decoupage });
      });
      decoupage = 'par type';
    } else if (types.length === 1) {
      ({ enfants, decoupage } = membres(modele, b, types[0].id, cache));
    }
    racines.push(noeud(n.id, n.label, n.value, etatBloc(modele, b, n.id, null), enfants, { decoupage }));
  }
  return racines;
}

// Familles d'offreurs (version 0.80.0) : premier niveau de l'arbre ; leurs blocs, enfants, s'ouvrent
// dans le zoom de la famille. Un bloc hors famille (postes hors CSBM, indemnités journalières…) reste racine.
function enFamilles(modele, b, racines) {
  if (!perimetreAvecFamilles(modele, b.perimetre === 'professions' ? 'professions' : b.perimetre)) return racines;
  const r = [];
  for (const x of racines) {
    const f = familleDuBloc(modele, x.id);
    if (!f) { r.push(x); continue; }
    if (r.some(y => y.id === f.id)) continue;
    const enfants = racines.filter(y => f.blocs.includes(y.id)).map(y => ({ ...y, etat: y.etat ? etatBloc(modele, b, y.id, f.id) : null }));
    const so = enfants.every(y => y.so && y.so === enfants[0].so) ? enfants[0].so : null;
    // en ONDAM, le bloc du diagramme comprend le reste du sous-objectif que la CSBM ne mesure pas
    const n = b.perimetre === 'ondam' ? grapheDeLaVue(modele, b).graphe.nodes[f.id] : null;
    r.push(noeud(f.id, f.libelle, n ? n.value : enfants.reduce((t, y) => t + y.montant, 0), etatBloc(modele, b, f.id, null), enfants, { decoupage: 'par bloc', so }));
  }
  return r;
}

function offreurs(modele, b) {
  const racines = enFamilles(modele, b, arbreOffreurs(modele, b));
  if (b.perimetre === 'ondam') {
    const groupes = modele.SO.map(so => ({ titre: so.libelle, note: null, noeuds: racines.filter(r => r.so === so.id) })).filter(g => g.noeuds.length);
    return {
      colonne: 'offreurs', niveaux: ['famille d’offreurs', 'poste'], groupes, vide: null,
      intro: 'En ONDAM, les postes sont rangés par sous-objectif ; les familles d’offreurs réunissent ceux qui en relèvent, les postes ne se décomposent pas.',
    };
  }
  const horsCSBM = racines.filter(r => !modele.AGG_ACTEURS.some(a => a.id === r.id) && !familleOffreurs(modele, r.id));
  return {
    colonne: 'offreurs', niveaux: ['famille d’offreurs', 'bloc', 'type d’offreur', 'détail du type (catégories d’établissements, spécialités, professions…)'],
    intro: null,
    groupes: horsCSBM.length
      ? [{ titre: 'Offreurs de soins (CSBM)', note: null, noeuds: racines.filter(r => !horsCSBM.includes(r)) },
        { titre: 'Postes hors CSBM', note: 'Ils ne se décomposent pas.', noeuds: horsCSBM }]
      : [{ titre: null, note: null, noeuds: racines }],
    vide: null,
  };
}

// ----- Destinations : famille › destination (CSBM) -----
function destinations(modele, b) {
  // vue « Professions » (version 0.75.0) : professions › exercice (salariés, libéraux) › sous-professions
  if (b.perimetre === 'professions' && modele.METIERS) return professions(modele, b);
  if (!avalCsbm(b.perimetre)) {
    return { colonne: 'destinations', niveaux: [], intro: null, groupes: [], vide: 'Les destinations (emploi des ressources des offreurs) ne sont estimées que pour la CSBM.' };
  }
  const agr = grapheAgrege(modele, b), det = grapheDetaille(modele, b);
  const noeuds = [];
  for (const d of modele.AGG_DEST) {
    const n = agr.nodes[d.id];
    if (!n) continue;
    const dests = modele.DESTINATIONS.filter(z => z.group === d.group && det.nodes[z.id]);
    const enfants = dests.length > 1 ? dests.map(z => noeud(z.id, det.nodes[z.id].label, det.nodes[z.id].value, etatBloc(modele, b, z.id, d.id))) : [];
    noeuds.push(noeud(d.id, n.label, n.value, etatBloc(modele, b, d.id, null), enfants));
  }
  return {
    colonne: 'destinations', niveaux: ['famille', 'destination'],
    intro: 'Estimées à partir des profils d’emploi des offreurs.',
    groupes: [{ titre: null, note: null, noeuds }], vide: null,
  };
}

// ----- Professions (version 0.75.0) : la colonne de la vue « Professions » -----
function professions(modele, b) {
  const M = modele.METIERS;
  const g = id => modele.buildGraph(b.year, { perimetre: 'professions', zoomMetier: id });
  const racine = modele.buildGraph(b.year, { perimetre: 'professions' });
  const noeuds = [];
  for (const p of M.PROFESSIONS) {
    const id = M.PREFIXE + p.id, n = racine.nodes[id];
    if (!n) continue;
    const zp = g(id);
    const enfants = M.enfantsDe(id).filter(x => zp.nodes[x]).map(x => {
      const ze = g(x);
      const sous = M.enfantsDe(x).filter(y => ze.nodes[y]).map(y => noeud(y, M.libelle(y), ze.nodes[y].value, etatBloc(modele, b, y, x)));
      return noeud(x, M.libelle(x), zp.nodes[x].value, etatBloc(modele, b, x, id), sous.length > 1 ? sous : []);
    });
    // une profession d'un seul exercice : ses sous-professions directement
    const directs = enfants.length === 1 ? enfants[0].enfants : enfants;
    noeuds.push(noeud(id, n.label, n.value, etatBloc(modele, b, id, null), directs));
  }
  return {
    colonne: 'destinations', niveaux: ['profession', 'exercice', 'sous-profession'],
    intro: 'Salaires et revenus libéraux de la CSBM, par profession ; une part est estimée (hachures).',
    groupes: [{ titre: null, note: null, noeuds }], vide: null,
  };
}

// ----- Modes de financement : offreurs qui en ont, par famille -----
function modes(modele, b) {
  if (b.perimetre === 'ondam' || !modele.MODES) {
    return { colonne: 'modes', niveaux: [], intro: null, groupes: [], vide: 'Les modes de financement ne sont pas proposés en ONDAM : choisissez la CSBM ou la DCSi.' };
  }
  const agr = grapheAgrege(modele, b), det = grapheDetaille(modele, b);
  const etatModes = id => ({ ...SANS_FILTRE, entite: id, isoler: true, selection: null, modes: true, secteurs: false, detailler: false, intermediaires: false });
  const offreurDe = id => modele.MODES.offreurDe(id) || id;
  const info = id => {
    const l = modele.MODES.modesAnnee(offreurDe(id), b.year);
    const k = l ? l.filter(m => m.valeur > 1e-9).length : 0;
    return k ? `${k} mode${k > 1 ? 's' : ''}` : null;
  };
  const noeuds = [];
  for (const r of modele.AGG_ACTEURS) {
    const n = agr.nodes[r.id];
    if (!n) continue;
    const commun = !!modele.MODES.COMMUNS[r.id];
    if (!commun && modesProposes(modele, r.id, b.perimetre)) { noeuds.push(noeud(r.id, n.label, n.value, etatModes(r.id), [], { info: info(r.id) })); continue; }
    const types = modele.ACTEURS.filter(a => modele.AGG_ACTEUR_MAP[a.id] === r.id && det.nodes[a.id] && modesProposes(modele, a.id, b.perimetre));
    if (!types.length) continue;
    const enfants = types.map(a => noeud(a.id, det.nodes[a.id].label, det.nodes[a.id].value, etatModes(a.id), [], { info: info(a.id) }));
    // hôpitaux publics (version 0.90) : leurs modes communs, et ceux de chaque type
    noeuds.push(noeud(r.id, n.label, n.value, commun ? etatModes(r.id) : null, enfants, commun ? { info: info(r.id) } : {}));
  }
  // famille qui a une liste commune de modes (établissements, version 0.90) : en tête de ses blocs
  for (const f of (modele.FAMILLES_OFFREURS || { familles: [] }).familles) {
    if (!modele.MODES.COMMUNS[f.id]) continue;
    const enfants = noeuds.filter(x => f.blocs.includes(x.id));
    if (!enfants.length) continue;
    noeuds.splice(noeuds.indexOf(enfants[0]), 0, noeud(f.id, f.libelle, enfants.reduce((t, x) => t + x.montant, 0), etatModes(f.id), enfants, { info: info(f.id) }));
    for (const x of enfants) noeuds.splice(noeuds.lastIndexOf(x), 1);
  }
  const sans = modele.AGG_ACTEURS.filter(r => agr.nodes[r.id] && !noeuds.some(x => x.id === r.id || (x.enfants || []).some(y => y.id === r.id))).map(r => agr.nodes[r.id].label);
  return {
    colonne: 'modes', niveaux: [],
    intro: 'Le titre « Modes de financement » devient actif quand l’un de ces offreurs est sélectionné ou zoomé. Cliquer sur un offreur ouvre son zoom par mode de financement.',
    groupes: [{ titre: null, note: sans.length ? `Sans modes détaillés : ${sans.join(', ')}.` : null, noeuds }], vide: null,
  };
}

// ----- Intermédiaires : blocs dont les flux passent par eux, par colonne -----
function intermediaires(modele, b) {
  if (!amontCsbm(b.perimetre)) {
    return { colonne: 'intermediaires', niveaux: [], intro: null, groupes: [], vide: 'Les intermédiaires ne figurent que dans la CSBM.' };
  }
  const agr = grapheAgrege(modele, b), det = grapheDetaille(modele, b);
  const passe = id => intermediairesPossibles(modele, { ...b, ...etatZoom(modele, b, id) });
  const etatInterm = id => ({ ...SANS_FILTRE, ...etatZoom(modele, b, id), intermediaires: !estIntermediaire(modele, id) });
  const bloc = (id, libelle, montant, enfants = []) => noeud(id, libelle, montant, etatInterm(id), enfants);
  // financeurs, et leurs composantes
  const fins = [];
  for (const f of modele.FINANCEURS) {
    const n = agr.nodes[f.id];
    if (!n || !passe(f.id)) continue;
    const enfants = f.composantes.length > 1 ? f.composantes.filter(c => det.nodes[c] && passe(c) && !(modele.FINANCEURS_NIV && modele.FINANCEURS_NIV.transparent(c))).map(c => bloc(c, det.nodes[c].label, det.nodes[c].value)) : [];
    fins.push(bloc(f.id, n.label, n.value, enfants));
  }
  // offreurs : familles et types (le détail d'un type suit son type)
  const offs = [];
  for (const r of modele.AGG_ACTEURS) {
    const n = agr.nodes[r.id];
    if (!n || !passe(r.id)) continue;
    const types = modele.ACTEURS.filter(a => modele.AGG_ACTEUR_MAP[a.id] === r.id && det.nodes[a.id] && !a.interm);
    const enfants = types.length > 1 ? types.filter(a => passe(a.id)).map(a => bloc(a.id, det.nodes[a.id].label, det.nodes[a.id].value)) : [];
    offs.push(bloc(r.id, n.label, n.value, enfants));
  }
  // destinations : familles, et celles de leurs destinations qui passent par eux
  const dests = [];
  for (const d of modele.AGG_DEST) {
    const n = agr.nodes[d.id];
    if (!n) continue;
    const ds = modele.DESTINATIONS.filter(z => z.group === d.group && det.nodes[z.id]);
    const enfants = ds.length > 1 ? ds.filter(z => passe(z.id)).map(z => bloc(z.id, det.nodes[z.id].label, det.nodes[z.id].value)) : [];
    if (passe(d.id)) dests.push(bloc(d.id, n.label, n.value, enfants));
    else if (enfants.length) dests.push(noeud(d.id, n.label, n.value, null, enfants));
  }
  // les intermédiaires eux-mêmes (présents dans le graphe du modèle, masqués par la vue)
  const inters = Object.values(agr.nodes).filter(n => n.kind === 'interm').map(n => bloc(n.id, n.label, n.value));
  return {
    colonne: 'intermediaires', niveaux: [],
    intro: 'Les intermédiaires sont masqués par défaut : leurs flux passent alors directement des offreurs aux destinations. Le titre « Intermédiaires » devient actif quand l’un de ces blocs est sélectionné ou zoomé. Cliquer sur un bloc ouvre son zoom avec les intermédiaires.',
    groupes: [
      { titre: 'Intermédiaires', note: null, noeuds: inters },
      { titre: 'Financeurs', note: null, noeuds: fins },
      { titre: 'Offreurs de soins', note: 'Le détail d’un type d’offreur (établissements, catégories) passe par les intermédiaires comme son type.', noeuds: offs },
      { titre: 'Destinations', note: null, noeuds: dests },
    ].filter(g => g.noeuds.length),
    vide: null,
  };
}
