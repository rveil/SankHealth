// Navigation par zoom (versions 0.21.0 et 0.22.0) : sélectionner un bloc,
// zoomer sur lui, remonter.
//
//   - sélection : un premier clic (ou Entrée) sur un bloc le met en avant avec
//     ses flux, et sa fiche s'affiche ; hors zoom, le bloc sélectionné est
//     « entite » ; dans un zoom, c'est « selection ». Un filtre (financeur,
//     offreur, destination) sélectionne aussi un bloc : sa fiche s'affiche
//     quand aucun bloc n'est choisi ;
//   - zoom : un second clic sur le bloc sélectionné, un double-clic ou
//     « Zoomer » n'affichent que ses flux (« isoler ») et, toujours, ses
//     composantes quand il en a (famille → types → membres de niveau 2 ;
//     financeur composé → financeurs détaillés → groupes de régimes, AME,
//     familles de complémentaires → régimes, depuis la version 0.26.0, en CSBM) ;
//   - colonnes optionnelles, par les en-têtes du diagramme, avec la même
//     logique depuis la version 0.23.0 : « Modes de paiement » (entre les
//     financeurs et les offreurs) quand le bloc zoomé ou sélectionné a des
//     modes ; « Intermédiaires » (entre les offreurs et les destinations)
//     quand les flux du bloc zoomé ou sélectionné passent par eux. Pour le bloc
//     zoomé, la colonne s'ajoute ou se retire sur place ; pour un bloc
//     sélectionné, l'en-tête zoome sur lui avec la colonne ;
//   - remonter : fil d'Ariane (« Vue d'ensemble › … ») ; le niveau quitté reste
//     visible et sélectionné parmi ses voisins ;
//   - sortir (version 0.45.0) : le fil d'Ariane est une pile, et chaque zoom
//     et chaque sélection y ajoutent un cran (src/pile-navigation.js).
//     Croix de la fiche : toujours la vue d'ensemble. « Retour » dans la
//     fiche : le cran précédent. Clic dans le vide du diagramme et Échap
//     (même règle) : remonter d'un cran, sans sauter de cran (etatClicVide).
//
// Chaque fonction renvoie les champs de l'état à changer. Module sans
// dépendance au navigateur (testé par node --test).

import { estFamilleOffreurs, familleOffreurs, familleDuBloc, perimetreAvecFamilles } from './familles-offreurs.js';
import { filtreDe } from './niveaux-colonnes.js';
import { estMembre, estMode, estIntermediaire, estSousFinanceur, detaillable, modesPossibles, estBandeSecteur, secteursPossibles, secteursActifs, amontCsbm, estVueAPart } from './etat.js';
import { intermediairesPossibles } from './vue.js';

// Retour à la vue d'ensemble : ni zoom ni sélection (filtres, année et
// périmètre sont gardés).
export const VUE_ENSEMBLE = { entite: null, isoler: false, detailler: false, modes: false, secteurs: false, intermediaires: false, selection: null };

// Le bloc a-t-il des composantes (affichées d'office au zoom) ? Un membre de
// niveau 2 et un mode n'en ont pas.
export const aDesComposantes = (modele, id, perimetre) => !!id && (estFamilleOffreurs(modele, id) || (!estMembre(modele, id) && !estMode(modele, id) && detaillable(modele, id, perimetre)));

// Les modes de paiement sont-ils proposés pour ce bloc ? Offreur (ou
// famille d'un seul offreur) qui a des modes, hors ONDAM ; pas un membre de
// niveau 2.
export const modesProposes = (modele, id, perimetre) => !!id && !estVueAPart(perimetre) && !estMembre(modele, id) && !estMode(modele, id) && modesPossibles(modele, id, perimetre);

// Modes affichés ou retour : zoom sur le bloc avec la colonne de ses modes ;
// à nouveau, retour à ses composantes. Pour un mode zoomé, retour à son
// offreur, sans les modes.
export function etatModes(modele, etat, id) {
  if (estMode(modele, id)) {
    const o = modele.MODES.mode(id).parent;
    return { entite: o, isoler: true, selection: null, modes: false, detailler: aDesComposantes(modele, o, etat.perimetre) };
  }
  if (etat.isoler && etat.entite === id && etat.modes) return { selection: null, modes: false, detailler: aDesComposantes(modele, id, etat.perimetre) };
  const garder = etat.isoler && etat.entite === id;
  return { entite: id, isoler: true, selection: null, modes: true, ...champSecteurs(etat, false), detailler: false, ...(garder ? {} : { intermediaires: false }) };
}

// Case « Par secteur conventionnel » (versions 0.53.0 et 0.54.0,
// src/secteurs.js). Proposée dans le zoom sur les médecins libéraux, les
// généralistes ou les spécialistes, et dans tout le chemin par secteur.
// Cochée, elle remplace le découpage du bloc zoomé par ses trois secteurs.
// Décochée au milieu du chemin par secteur, elle ramène à la vue équivalente
// du chemin par spécialité : « Secteur 2 Optam › Spécialistes » devient
// « Spécialistes », le bloc sélectionné dans le secteur restant sélectionné ;
// un membre dans un secteur devient son membre, montré par ses trois
// secteurs, ce secteur sélectionné.
export const secteursProposes = (modele, etat) => !!(etat.isoler && etat.entite && secteursPossibles(modele, etat.entite, etat.perimetre));
export function etatSecteurs(modele, etat) {
  const SE = modele.SECTEURS;
  if (secteursActifs(modele, etat)) {
    const b = SE.bande(etat.entite);
    const selBande = SE.bande(etat.selection);
    if (b) {
      if (SE.estFeuille(etat.entite)) return { entite: b.base, secteurs: false, detailler: false, selection: etat.entite };
      return { entite: b.base, secteurs: false, detailler: aDesComposantes(modele, b.base, etat.perimetre), selection: selBande && selBande.base !== b.base ? selBande.base : null };
    }
    return { secteurs: false, selection: null };
  }
  return { secteurs: true, modes: false, selection: null };
}
// Le chemin par secteur continue-t-il au zoom sur id, en venant de etat ?
// Toujours pour une bande ; pour la famille ou un type, si la case est cochée
// ou si l'on remonte depuis l'une de ses bandes.
const garderSecteurs = (modele, etat, id, enfant = null) => !!(secteursPossibles(modele, id, etat.perimetre)
  && (estBandeSecteur(modele, id) || etat.secteurs || estBandeSecteur(modele, enfant)));
// Champ « secteurs » d'un changement d'état : écrit seulement s'il change.
const champSecteurs = (etat, v) => ((etat && etat.secteurs) || v ? { secteurs: v } : {});

// En-tête « Modes de paiement » : bloc dont il affiche (ou retire) les
// modes, null s'il est grisé. Bloc zoomé qui a des modes (ou mode zoomé),
// sinon bloc sélectionné qui en a.
export function cibleModes(modele, etat) {
  if (etat.perimetre === 'ondam') return null;
  // zoom sur un groupe qui a une liste commune (établissements, hôpitaux publics), modes masqués : le bloc
  // sélectionné à l'intérieur, s'il a ses propres modes, l'emporte
  const dedans = blocSelectionne(etat), communs = (modele.MODES || {}).COMMUNS || {};
  if (etat.isoler && !etat.modes && communs[etat.entite] && dedans && modesProposes(modele, dedans, etat.perimetre)) return dedans;
  if (etat.isoler && etat.entite && (estMode(modele, etat.entite) || modesProposes(modele, etat.entite, etat.perimetre))) return etat.entite;
  const sel = blocSelectionne(etat);
  return sel && modesProposes(modele, sel, etat.perimetre) ? sel : null;
}

// Titre de la colonne pour un bloc : « Modes de paiement », ou celui de sa liste commune (« Activités »
// pour l'ensemble des établissements, version 0.90).
export function titreDesModes(modele, id) {
  const MO = modele.MODES, g = MO && id ? MO.groupe(MO.offreurDe(id)) : null;
  return { titre: (g && g.titre) || 'Modes de paiement', singulier: (g && g.singulier) || 'Mode de paiement' };
}

// Les modes sont-ils affichés ?
export const modesAffiches = etat => !!(etat.isoler && etat.entite && etat.modes);

// Intermédiaires affichés : dans un zoom qui les demande, ou quand le bloc
// choisi en est un (CSBM seulement).
export const intermediairesAffiches = (modele, etat) => amontCsbm(etat.perimetre)
  && (estIntermediaire(modele, etat.entite) || !!(etat.isoler && etat.entite && etat.intermediaires));

// En-tête « Intermédiaires » : les afficher, ou les masquer (une sélection
// d'intermédiaire est alors quittée).
export function etatIntermediaires(modele, etat) {
  if (etat.intermediaires) return { intermediaires: false, ...(estIntermediaire(modele, etat.selection) ? { selection: null } : {}) };
  return { intermediaires: true };
}

// En-tête « Intermédiaires » : bloc dont il affiche les intermédiaires, null
// s'il est grisé. Bloc zoomé dont les flux passent par eux, sinon bloc
// sélectionné dont le zoom passerait par eux (pas un intermédiaire, déjà
// affiché). graphe : graphe affiché, dont le bloc sélectionné doit être un
// nœud (un organisme sélectionné dans un zoom n'en est pas un).
export function cibleIntermediaires(modele, etat, graphe = null) {
  if (!amontCsbm(etat.perimetre)) return null;
  if (etat.isoler && etat.entite && !estIntermediaire(modele, etat.entite) && intermediairesPossibles(modele, etat)) return etat.entite;
  const sel = blocSelectionne(etat);
  if (!sel || estIntermediaire(modele, sel) || (graphe && !graphe.nodes[sel])) return null;
  return intermediairesPossibles(modele, { ...etat, ...etatZoom(modele, etat, sel) }) ? sel : null;
}

// Intermédiaires du bloc id (en-tête « Intermédiaires ») : pour le bloc
// zoomé, les afficher ou les masquer ; pour un bloc sélectionné, zoom sur lui
// avec ses intermédiaires.
export function etatIntermediairesDe(modele, etat, id) {
  if (dejaZoome(etat, id)) return etatIntermediaires(modele, etat);
  return { ...etatZoom(modele, etat, id), intermediaires: true };
}

// Bloc sélectionné (mis en avant, « cliquer à nouveau pour zoomer »), ou null.
export const blocSelectionne = etat => (etat.isoler ? etat.selection || null : etat.entite || null);

// Entité choisie dont la fiche s'affiche : bloc sélectionné dans le zoom,
// sinon l'entité.
export const idFiche = etat => (etat.isoler && etat.selection ? etat.selection : etat.entite);

// Blocs que les filtres sélectionnent (version 0.70.0) : le nœud choisi dans
// chaque colonne (financeur, offreur ou poste, destination).
export function blocsDesFiltres(modele, etat) {
  // vues à part : pas de filtre
  if (estVueAPart(etat.perimetre)) return { fin: null, off: null, dest: null };
  return { fin: filtreDe(modele, etat, 'fin'), off: filtreDe(modele, etat, 'off'), dest: filtreDe(modele, etat, 'dest') };
}

// Bloc d'un filtre dont la fiche s'affiche, faute de bloc choisi : celui du
// dernier filtre changé, sinon financeur, offreur, destination.
// { cle: 'fin' | 'off' | 'dest', id } ou null.
export function blocDesFiltres(modele, etat, dernier) {
  const b = blocsDesFiltres(modele, etat);
  if (dernier && b[dernier]) return { cle: dernier, id: b[dernier] };
  for (const cle of ['fin', 'off', 'dest']) if (b[cle]) return { cle, id: b[cle] };
  return null;
}

// Retirer le filtre d'un bloc (croix de sa fiche, étiquette du filtre).
export const RETRAIT_FILTRE = { fin: { activeFin: null }, off: { activeOff: null }, dest: { activeGroup: null } };
export const SANS_FILTRES = { activeFin: null, activeOff: null, activeGroup: null };

// Le bloc est-il celui du zoom affiché ?
export const dejaZoome = (etat, id) => !!(etat.isoler && etat.entite && etat.entite === id);

// Sélectionner un bloc : dans un zoom, le zoom est gardé ; hors zoom, le bloc
// devient l'entité de la vue.
export function etatSelection(etat, id) {
  if (etat.isoler && etat.entite) return { selection: id && id !== etat.entite ? id : null };
  return { entite: id || null, isoler: false, detailler: false, modes: false, ...champSecteurs(etat, false), intermediaires: false, selection: null };
}

// Croix de la fiche : toujours un retour à la vue d'ensemble (sélection
// retirée, zoom annulé ; année, périmètre et filtres sont gardés). Pour le bloc
// d'un filtre (aucun bloc choisi), le filtre est retiré. null si rien n'est
// choisi.
export function etatFermeture(etat, filtre = null) {
  if (etat.entite) return { ...VUE_ENSEMBLE };
  if (filtre) return { ...RETRAIT_FILTRE[filtre.cle] };
  return null;
}

// Zoomer sur un bloc : ses flux seuls, et ses composantes s'il en a ; un mode
// s'affiche dans la colonne des modes de son offreur.
export function etatZoom(modele, etat, id) {
  // financeur détaillé masqué (Sécurité sociale, version 0.29.0) : zoom sur son financeur du diagramme
  const F = modele.FINANCEURS_NIV;
  if (F && F.transparent(id)) id = F.racineDe(id);
  if (estMode(modele, id)) return { entite: id, isoler: true, selection: null, detailler: false, modes: true, ...champSecteurs(etat, false), intermediaires: false };
  // bande d'un secteur : zoom sur elle (ses composantes dans ce secteur) ;
  // un membre dans un secteur, niveau final, est sélectionné dans le zoom de son parent
  if (estBandeSecteur(modele, id)) {
    const SE = modele.SECTEURS;
    if (SE.estFeuille(id)) return { entite: SE.parentParSecteur(id), isoler: true, selection: id, detailler: false, modes: false, secteurs: true, intermediaires: false };
    return { entite: id, isoler: true, selection: null, detailler: false, modes: false, secteurs: true, intermediaires: false };
  }
  return { entite: id, isoler: true, selection: null, detailler: aDesComposantes(modele, id, etat.perimetre), modes: false, ...champSecteurs(etat, garderSecteurs(modele, etat, id)), intermediaires: false };
}

// Chemin du bloc dans la hiérarchie de sa colonne (sans « Vue d'ensemble ») :
// [{ id, libelle }]. Famille › type › membre ; offreur › mode ; financeur
// composé › financeur détaillé ; famille de destinations › destination.
export function cheminDe(modele, id, perimetre = null) {
  if (!id) return [];
  // familles d'offreurs (version 0.80.0) : famille › bloc › type › membre, dans les périmètres qui les ont
  if (estFamilleOffreurs(modele, id)) return [{ id, libelle: familleOffreurs(modele, id).libelle }];
  const ch = cheminSansFamille(modele, id);
  const fam = perimetre && perimetreAvecFamilles(modele, perimetre) && ch.length ? familleDuBloc(modele, ch[0].id) : null;
  return fam ? [{ id: fam.id, libelle: fam.libelle }, ...ch] : ch;
}
function cheminSansFamille(modele, id) {
  // bande d'un secteur (version 0.54.0) : chemin par secteur, famille ›
  // secteur › type › membre (« Médecins libéraux › Secteur 2 Optam ›
  // Médecins spécialistes › Oto-rhino-laryngologie »)
  if (estBandeSecteur(modele, id)) {
    const SE = modele.SECTEURS;
    return SE.cheminParSecteur(id).map(x => ({ id: x, libelle: SE.libelleChemin(x) }));
  }
  // vue « Pathologies » (version 0.46.0) : groupe › sous-groupe ; grand poste › poste
  if (modele.PATHOLOGIES && modele.PATHOLOGIES.estNoeud(id)) return modele.PATHOLOGIES.chemin(id);
  // établissements (version 0.90) : un seul niveau
  if (modele.ETABLISSEMENTS && modele.ETABLISSEMENTS.estNoeud(id)) return modele.ETABLISSEMENTS.chemin(id);
  // vue « Professions » (version 0.75.0) : profession › exercice › sous-profession
  if (modele.METIERS && modele.METIERS.estNoeud(id)) return modele.METIERS.chemin(id);
  if (modele.MODES) return modele.MODES.chemin(id);
  if (modele.NIVEAUX) return modele.NIVEAUX.chemin(id);
  return [{ id, libelle: id }];
}

// Remonter au niveau id du chemin du zoom : zoom sur id, décomposé de façon à
// montrer le niveau quitté, qui reste sélectionné. Les intermédiaires
// affichés le restent.
export function etatRemonter(modele, etat, id) {
  const ch = cheminDe(modele, etat.entite, etat.perimetre);
  const i = ch.findIndex(c => c.id === id);
  const enfant = i >= 0 && i < ch.length - 1 ? ch[i + 1].id : null;
  const modes = !!(enfant && estMode(modele, enfant) && modesProposes(modele, id, etat.perimetre));
  const secteurs = !modes && garderSecteurs(modele, etat, id, enfant);
  const detailler = !modes && aDesComposantes(modele, id, etat.perimetre);
  // le niveau quitté reste sélectionné s'il est un bloc de la vue : une bande
  // dans le chemin par secteur, un bloc entier hors de lui
  const visible = enfant && (secteurs ? estBandeSecteur(modele, enfant) : !estBandeSecteur(modele, enfant));
  return { entite: id, isoler: true, modes, detailler, ...champSecteurs(etat, secteurs), selection: (modes || detailler || secteurs) && visible ? enfant : null };
}

// Clic dans le vide du diagramme et Échap (version 0.45.0) : remonter le fil
// d'Ariane d'un cran.
//   - bloc sélectionné dans un zoom : il est désélectionné, le zoom est gardé
//     (on retombe sur la fiche du bloc zoomé) ;
//   - sinon, fiche du bloc zoomé lui-même : dézoom d'un niveau de sa
//     hiérarchie, avec la fiche du niveau au-dessus ; au sommet, la vue
//     d'ensemble ;
//   - bloc sélectionné hors zoom : la fiche se ferme (vue d'ensemble).
// null si rien n'est sélectionné ni zoomé (aucun changement).
export function etatClicVide(modele, etat) {
  if (etat.isoler && etat.entite) {
    if (etat.selection) return { selection: null };
    const ch = cheminDe(modele, etat.entite, etat.perimetre);
    if (ch.length > 1) {
      const parent = ch[ch.length - 2].id;
      const modes = estMode(modele, etat.entite) && modesProposes(modele, parent, etat.perimetre);
      return { entite: parent, isoler: true, modes, ...champSecteurs(etat, !modes && garderSecteurs(modele, etat, parent, etat.entite)), detailler: !modes && aDesComposantes(modele, parent, etat.perimetre), intermediaires: etat.intermediaires, selection: null };
    }
    return { ...VUE_ENSEMBLE };
  }
  if (etat.entite) return { ...VUE_ENSEMBLE };
  return null;
}

// Ouvrir une entité (« Explorer », liens des fiches) : elle est sélectionnée
// et sa fiche s'affiche (la fenêtre ouverte se ferme) ; un membre de niveau 2
// est sélectionné dans le zoom de son offreur, décomposé ; un mode, dans le
// zoom de son offreur par mode de paiement.
export function etatOuverture(modele, id) {
  // financeur détaillé masqué (« amo », assiette des parts des régimes) : aucune
  // vue ne l'affiche depuis la version 0.31.2, son financeur du diagramme
  const F = modele.FINANCEURS_NIV;
  if (F && F.transparent(id)) id = F.racineDe(id);
  // bande d'un secteur : sélectionnée dans le zoom de son parent, chemin par secteur
  if (estBandeSecteur(modele, id)) {
    const p = modele.SECTEURS.parentParSecteur(id);
    return { entite: p, isoler: true, detailler: false, modes: false, secteurs: true, intermediaires: false, selection: id, panneau: null };
  }
  if (estMembre(modele, id)) return { entite: modele.NIVEAUX.membre(id).parent, isoler: true, detailler: true, modes: false, intermediaires: false, selection: id, panneau: null };
  // composante de financeur (régime, AME, famille de complémentaires…) : dans le zoom de son parent (CSBM)
  if (estSousFinanceur(modele, id)) return { entite: modele.FINANCEURS_NIV.parentDe(id), isoler: true, detailler: true, modes: false, intermediaires: false, selection: id, panneau: null, perimetre: 'csbm' };
  if (estMode(modele, id)) return { entite: modele.MODES.mode(id).parent, isoler: true, detailler: false, modes: true, intermediaires: false, selection: id, panneau: null };
  return { entite: id, isoler: false, detailler: false, modes: false, intermediaires: false, selection: null, panneau: null };
}

// Un zoom sur ce bloc apporte-t-il quelque chose ? Pas pour le bloc déjà
// zoomé, ni pour une entité absente du diagramme (organisme, périmètre) ;
// toujours pour un bloc décomposable ou qui a des modes ; sinon, seulement si
// des flux du diagramme affiché ne passent pas par lui (un financeur unique,
// en ONDAM, porte tous les flux).
export function zoomUtile(modele, etat, graphe, id) {
  if (!id || dejaZoome(etat, id) || !graphe || !graphe.nodes[id]) return false;
  // bande d'un secteur : zoomable si elle a des composantes (pas un membre dans un secteur)
  if (estBandeSecteur(modele, id)) return !modele.SECTEURS.estFeuille(id);
  if (aDesComposantes(modele, id, etat.perimetre) || modesProposes(modele, id, etat.perimetre)) return true;
  // dans un zoom (retouche de l'auteur, 0.81) : un bloc sans décomposition est au niveau le plus fin ; sa
  // sélection met déjà ses flux en avant, un zoom sur lui n'apporterait rien (le second clic ne fait rien)
  if (etat.isoler) return false;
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

// Chemin affiché par le fil d'Ariane (version 0.48.0) : celui de cheminDe, avec
// les libellés du diagramme affiché. Un bloc d'écart de l'ONDAM n'a pas de
// libellé dans la hiérarchie (son identifiant s'affichait), et en ONDAM un bloc
// porte son nom de la vue (« Régimes obligatoires d'assurance maladie »,
// « Établissements publics et ESPIC »), comme sa fiche.
export function cheminAffiche(modele, id, graphe, perimetre) {
  const nodes = graphe && graphe.nodes;
  return cheminDe(modele, id, perimetre).map(c => {
    const n = nodes && nodes[c.id];
    return n && n.label && (perimetre === 'ondam' || n.kind === 'ecart' || c.libelle === c.id) ? { ...c, libelle: n.label } : c;
  });
}
