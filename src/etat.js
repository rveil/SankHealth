// État de l'outil dans l'adresse : lecture, écriture, validation.
//
// L'état utile (année, périmètre, niveau de détail, couleurs, style, filtres,
// entité, panneau ouvert, année de comparaison, isolement, détail de l'entité
// isolée) est porté par les paramètres de l'adresse
// (« ?annee=2024&perimetre=ondam&entite=mg »). Seules les valeurs qui diffèrent
// de la vue par défaut sont écrites. Une valeur invalide est ignorée : le
// réglage retombe sur sa valeur par défaut.
//
// Niveaux de la colonne des financeurs (version 0.26.0, src/financeurs.js) :
// une composante (« entite=amo_msa ») n'existe que dans un zoom, en CSBM ;
// hors CSBM, l'adresse ouvre son financeur du diagramme.
//
// Niveaux de détail des offreurs (src/niveaux.js) : « detailler=1 » détaille
// l'entité isolée (famille → types, type → membres) ; un membre de niveau 2
// n'existe que dans la vue isolée (« isoler » est alors implicite). Les
// identifiants retirés (anciens_offreurs de consommation.json, comme « aphp »)
// renvoient au membre qui reprend l'organisme, sinon à l'offreur qui les absorbe.
//
// Modes de financement (src/remunerations.js, version 0.15.0) : « modes=1 »
// insère, dans la vue isolée d'un offreur qui en a, la colonne de ses modes de
// rémunération ; un mode (« mode.<offreur>.<mode> ») n'existe que dans cette
// vue (« isoler » et « modes » sont alors implicites). « modes » et
// « detailler » sont exclusifs (les modes l'emportent). Une valeur invalide
// est ignorée.
//
// Secteurs conventionnels des médecins (versions 0.53.0 et 0.54.0,
// src/secteurs.js). Deux chemins :
//   - par spécialité : le zoom sur un membre des médecins (spécialité,
//     généralistes hors MEP ou MEP) montre ses trois secteurs, sans réglage ;
//   - par secteur : « secteurs=1 », dans le zoom sur les médecins libéraux, les
//     généralistes ou les spécialistes (CSBM, DCSi), remplace leur découpage
//     par leurs trois secteurs ; le zoom sur un secteur (« entite=agg_med@s1 »,
//     « ms@s1 ») montre ses composantes dans ce secteur ; un membre dans un
//     secteur (« spec_orl@s1 ») est un niveau final. Une bande en entité
//     implique « secteurs » ; sans « isoler », elle est sélectionnée dans le
//     zoom de son parent. Exclusif des modes de financement (les modes
//     l'emportent). Adresses de la version 0.53.0 : elles ouvrent la vue
//     équivalente (une bande sélectionnée sous un type ouvre le zoom de son
//     parent dans le chemin par secteur).
//
// Navigation par zoom (version 0.21.0, src/navigation.js) : sans « isoler »,
// « entite » est le bloc sélectionné (mis en avant, fiche dans le panneau) ;
// avec « isoler », c'est le bloc zoomé, et « selection » désigne le bloc
// sélectionné à l'intérieur du zoom (« ?entite=chu_chr&isoler=1&detailler=1&
// selection=chu_aphp »). Depuis la version 0.22.0, un zoom décompose toujours
// le bloc qui le peut : « detailler » s'en déduit à la lecture. Il vaut aussi
// pour un financeur composé (Sécurité sociale, État et collectivités) : la
// colonne des financeurs est alors détaillée (CSBM).
//
// Dépenses par pathologie (lot 5, version 0.46.0, src/pathologies.js) :
// « perimetre=pathologies » ; ses blocs (groupes de pathologies, grands postes,
// postes) n'existent que dans ce périmètre, et les blocs des autres périmètres
// n'y existent pas : une entité d'un autre périmètre est ignorée. Ni modes, ni
// intermédiaires ; ses propres filtres (« filtres=… », version 0.91,
// src/filtres-vues.js), comme le périmètre « Établissements ».
//
// Module sans dépendance au navigateur (testable par node --test).

import { rubriqueNormalisee, rubriqueAffichee } from './rubriques-info.js';
import { videoDisponible } from './video.js';
import { lireFiltresVue, ecrireFiltresVue } from './filtres-vues.js';
import { lireChoixPyramide, ecrireChoixPyramide } from './demographie.js';

// Fenêtres de l'adresse. La fiche n'en est plus une (0.22.0) : elle suit la
// sélection ; « panneau=fiche » des liens antérieurs est ignoré. Les fenêtres
// des titres de colonnes (bouton « i », 0.24.0) : src/arborescences.js.
export const PANNEAUX_COLONNES = ['colonne-financeurs', 'colonne-modes', 'colonne-offreurs', 'colonne-intermediaires', 'colonne-destinations'];
// Fenêtres « i » des tuiles du bandeau (lot 6, version 0.47.0) : src/contexte.js.
// fenêtre « i » à onglets (version 0.72.0) : « info-agregats » ouvre l'onglet « 3 agrégats »
export const PANNEAUX_INFO = ['info-agregats', 'info-csbm', 'info-ondam', 'info-dcsi', 'info-pathologies', 'info-professions', 'info-etablissements', 'info-reste_a_charge', 'info-importations'];
export const PANNEAUX = ['tableau', 'fiche-agrandie', 'limites', 'explorer', 'parcours', 'video', 'aide', ...PANNEAUX_COLONNES, ...PANNEAUX_INFO];
// Lectures guidées : la démo générale (« parcours=demo », ou le raccourci
// « ?demo »), les parcours thématiques et les questions d'« Explorer ». Les
// parcours par profil de lecteur ont été remplacés : leurs anciens liens
// ouvrent la démo générale. « panneau=parcours » ouvre la fenêtre de choix des
// parcours (bouton « Parcours », version 0.56.0 ; elle ouvrait « Explorer »
// de la version 0.8.0 à la version 0.55.0).
export const DEMO = 'demo';
const ANCIENS_PARCOURS = ['decideur', 'professionnel', 'grand_public'];
export const COULEURS = ['neutre', 'amont', 'aval'];
// styles de dessin (version 0.72.0 : quatre styles ; libellés dans src/interface/styles-dessin.js) ;
// un style inconnu de l'adresse est ignoré (style sobre)
export const STYLES = ['sobre', 'editorial', 'contraste', 'daltonisme'];
export const PERIMETRES = ['csbm', 'ondam', 'dcsi', 'pathologies', 'professions', 'etablissements'];
// Périmètre « Établissements » (version 0.90, src/etablissements-flux.js) : comment ils sont payés
// (secteur tarifaire, activité, mode de financement). Un périmètre du même nom, la CSBM réduite aux blocs hospitaliers, a existé en versions 0.78.0
// et 0.79.0 : une adresse de ce périmètre qui désigne un bloc de la CSBM ouvre ce bloc dans la CSBM.
export const PERIMETRE_ETABLISSEMENTS = 'etablissements';
// Vues à part, avec leurs propres blocs, ni financeurs ni destinations : pathologies, établissements.
export const estVueAPart = p => p === 'pathologies' || p === PERIMETRE_ETABLISSEMENTS;
export const vueAPart = (modele, p) => (p === 'pathologies' ? modele.PATHOLOGIES : p === PERIMETRE_ETABLISSEMENTS ? modele.ETABLISSEMENTS : null) || null;
// Vue à part à laquelle appartient un bloc, ou null.
export const perimetreDuBloc = (modele, id) => (estBlocPathologie(modele, id) ? 'pathologies' : estBlocEtablissements(modele, id) ? PERIMETRE_ETABLISSEMENTS : null);
export function estBlocEtablissements(modele, id) {
  return !!(id && modele.ETABLISSEMENTS && modele.ETABLISSEMENTS.estNoeud(id));
}
// Périmètre « Professions » (version 0.75.0, src/professions.js) : la CSBM
// dont la colonne des destinations cède la place aux professions ; en amont
// (financeurs, offreurs, niveaux, secteurs, intermédiaires), il suit la CSBM.
export const PERIMETRE_PROFESSIONS = 'professions';
export const amontCsbm = p => p === 'csbm' || p === PERIMETRE_PROFESSIONS;
// Aval de la CSBM (intermédiaires et destinations) : CSBM seule.
export const avalCsbm = p => p === 'csbm';
// Bloc de la colonne des professions (« met_medecins », « met_medecins@salarie »…).
export function estBlocMetier(modele, id) {
  return !!(id && modele.METIERS && modele.METIERS.estNoeud(id));
}

// Bloc de la vue « Pathologies » (groupe, grand poste ou poste).
export function estBlocPathologie(modele, id) {
  return !!(id && modele.PATHOLOGIES && modele.PATHOLOGIES.estNoeud(id));
}
// Filtres (version 0.70.0) : un nœud par colonne, à n'importe quel niveau de
// son arborescence (« financeur=amo_rg », « offreur=ms », « destination=sal_ide »).
// Adresses antérieures : « destination=salaires » (famille de destinations)
// ouvre le filtre sur sa famille, « profession=medecins » le filtre des
// offreurs sur le nœud qui réunit la profession.
export const FILTRES_DESTINATION = ['salaires', 'revenus', 'charges', 'biens', 'prelevements'];
const DETAILS = ['fin', 'off', 'dest'];
// Colonnes détaillées (version 0.70.0 : bascule du titre de la colonne) ;
// « fin3 » (version de travail) se lit comme « fin ». Colonne des offreurs à
// un seul cran (version 0.81, src/vue.js) : sans « off », les familles
// d'offreurs ; « off », les 10 blocs (niveau d'avant la version 0.80.0, où
// « off » ouvrait les types : un ancien lien s'ouvre ainsi un niveau plus
// haut). « off2 » (troisième cran de la version 0.80.0) se lit comme « off ».
const lireNiveau = t => { const m = /^(fin|off|dest)([23]?)$/.exec(t); return m ? [m[1], true] : null; };
// Nœuds filtrables de chaque colonne (identifiants connus du modèle).
function filtreValide(modele, cle, id) {
  if (!id) return false;
  const F = modele.FINANCEURS_NIV, N = modele.NIVEAUX;
  if (cle === 'fin') return modele.FINANCEURS.some(f => f.id === id) || modele.FIN_DETAIL.some(f => f.id === id) || !!(F && F.estNoeud(id) && !F.transparent(id));
  if (cle === 'dest') return modele.AGG_DEST.some(d => d.id === id) || modele.DESTINATIONS.some(d => d.id === id) || estBlocMetier(modele, id);
  // famille d'offreurs (version 0.80.0) : niveau de choix du filtre des offreurs
  return modele.AGG_ACTEURS.some(a => a.id === id) || modele.ACTEURS.some(a => a.id === id && !a.interm) || !!(N && N.estMembre(id)) || modele.SO.some(so => so.postes.includes(id)) || !!(modele.FAMILLES_OFFREURS && modele.FAMILLES_OFFREURS.familles.some(f => f.id === id));
}
// Profession des adresses antérieures → nœud des offreurs qui la réunit.
export function offreurDeLaProfession(modele, id) {
  const p = modele.PROFESSIONS.find(x => x.id === id);
  if (!p) return null;
  if (p.actorIds.length === 1) return p.actorIds[0];
  const familles = [...new Set(p.actorIds.map(a => modele.AGG_ACTEUR_MAP[a]))];
  return familles.length === 1 && familles[0] ? familles[0] : p.actorIds[0];
}

// Année dont les montants sont affichés : l'année choisie, sauf dans la vue
// « Pathologies » quand la cartographie ne la publie pas (dernière année
// publiée qui la précède, src/pathologies.js).
export function anneeDesDonnees(modele, perimetre, annee) {
  const V = vueAPart(modele, perimetre);
  return V ? V.annee(annee) : annee;
}

// Peut-on comparer l'année affichée à cette année de référence ? Une année
// publiée du périmètre, distincte de celle dont les montants sont affichés
// (en Pathologies, 2025 s'affiche avec les montants de 2024 : comparer 2024 à
// 2025 reviendrait à comparer la vue à elle-même).
export function comparaisonPossible(modele, perimetre, annee, reference) {
  if (reference == null || !modele.YEARS[reference]) return false;
  if (perimetre === 'pathologies' && modele.PATHOLOGIES && !modele.PATHOLOGIES.annees().includes(+reference)) return false;
  return +reference !== anneeDesDonnees(modele, perimetre, +annee);
}

// Réglages des cartes (version 0.83) : fenêtres « i » Cartographie et Capacités, et page « Carte de l'offre de
// soins » (« cartes=professions » ou « cartes=etablissements »). Ils tiennent dans un seul paramètre,
// « carte=indicateur-effectif.mode-ensemble.territoire-13 », celui de la carte affichée ; les composants
// vérifient ensuite chaque valeur (src/carte.js, choixValides et choixEtablissements).
export const ONGLETS_CARTES = ['professions', 'etablissements'];
const CLES_CARTE = ['profession', 'mode', 'indicateur', 'niveau', 'debut', 'fin', 'reference', 'territoire', 'categorie', 'statut', 'activite', 'detail'];
export function lireChoixCarte(chaine) {
  const choix = {};
  for (const morceau of String(chaine || '').split('.')) {
    const m = /^([a-z]+)-([A-Za-z0-9_]{1,40})$/.exec(morceau);
    if (m && CLES_CARTE.includes(m[1])) choix[m[1]] = /^(debut|fin)$/.test(m[1]) ? +m[2] : m[2];
  }
  return Object.keys(choix).length ? choix : null;
}
export const ecrireChoixCarte = choix => CLES_CARTE.filter(k => choix && choix[k] != null && /^[A-Za-z0-9_]{1,40}$/.test(String(choix[k]))).map(k => `${k}-${choix[k]}`).join('.');
// carte affichée : l'onglet de la page des cartes, sinon la rubrique de la fenêtre « i » qui porte une carte
export function carteAffichee(e) {
  if (ONGLETS_CARTES.includes(e.cartes)) return e.cartes;
  if (e.panneau === 'info-professions' && rubriqueAffichee('professions', e.rubrique) === 'cartographie') return 'professions';
  if (e.panneau === 'info-etablissements' && rubriqueAffichee('etablissements', e.rubrique) === 'capacites') return 'etablissements';
  return null;
}
// pyramide des âges (version 0.87) : ses réglages, « pyramide=… », quand sa rubrique est affichée
export const pyramideAffichee = e => !e.cartes && e.panneau === 'info-professions' && rubriqueAffichee('professions', e.rubrique) === 'demographie';
export const champCarte = onglet => (onglet === 'professions' ? 'carteProfessions' : 'carteEtablissements');

// Vue par défaut.
export function etatParDefaut(modele) {
  return {
    year: modele.DEFAULT_YEAR, perimetre: 'csbm', detail: { fin: false, off: false, dest: false },
    colorMode: 'neutre', theme: 'sobre', activeFin: null, activeOff: null, activeGroup: null, filtresVue: {},
    entite: null, panneau: null, isoler: false, detailler: false, modes: false, secteurs: false, intermediaires: false, selection: null, comparer: null, reference: 'inflation', periode: null, parcours: null, etape: 0, integre: false, barreMasquee: false, rubrique: null,
    cartes: null, carteProfessions: null, carteEtablissements: null, pyramide: null,
  };
}

// Entité de niveau 2 (membre d'un offreur, ou « Autres »).
export function estMembre(modele, id) {
  return !!(id && modele.NIVEAUX && modele.NIVEAUX.estMembre(id));
}

// Intermédiaire (grossistes-répartiteurs, achats de biens médicaux des établissements).
export function estIntermediaire(modele, id) {
  return !!(id && modele.ACTEURS.some(a => a.id === id && a.interm));
}

// Mode de financement (colonne des modes de la vue isolée d'un offreur).
export function estMode(modele, id) {
  return !!(id && modele.MODES && modele.MODES.estMode(id));
}

// L'entité peut-elle être vue par mode de financement dans ce périmètre ?
export function modesPossibles(modele, id, perimetre) {
  return !!(id && modele.MODES && modele.MODES.modesPossibles(id, perimetre));
}

// Bande d'un secteur conventionnel (« ms@s1 », src/secteurs.js).
export function estBandeSecteur(modele, id) {
  return !!(id && modele.SECTEURS && modele.SECTEURS.estBande(id));
}

const perimetreSecteurs = p => amontCsbm(p) || p === 'dcsi';
// La case « Par secteur conventionnel » est-elle proposée dans le zoom sur ce
// bloc ? Médecins libéraux, généralistes, spécialistes, et toute bande du
// chemin par secteur (pour le quitter) ; CSBM et DCSi.
export function secteursPossibles(modele, id, perimetre) {
  const S = modele.SECTEURS;
  return !!(id && S && perimetreSecteurs(perimetre) && (S.ZOOMS.includes(id) || S.estBande(id)));
}

// La vue suit-elle le chemin par secteur (case cochée) ?
export function secteursActifs(modele, e) {
  const S = modele.SECTEURS;
  return !!(S && e.isoler && e.entite && !e.modes && perimetreSecteurs(e.perimetre)
    && (S.estBande(e.entite) || (e.secteurs && S.ZOOMS.includes(e.entite))));
}

// Le zoom porte-t-il sur un membre des médecins, montré par ses trois secteurs
// (fin du chemin par spécialité) ?
export function secteursDuMembre(modele, e) {
  const S = modele.SECTEURS;
  return !!(S && e.isoler && e.entite && !e.modes && perimetreSecteurs(e.perimetre) && S.ventilable(e.entite) && modele.NIVEAUX.estMembre(e.entite));
}

// Composante d'un financeur détaillé (version 0.26.0, src/financeurs.js) :
// groupe de régimes, régime, AME, famille de complémentaires… Elle n'existe
// que dans le zoom de son parent, en CSBM.
export function estSousFinanceur(modele, id) {
  return !!(id && modele.FINANCEURS_NIV && modele.FINANCEURS_NIV.estNoeud(id));
}

// Financeur composé de plusieurs financeurs détaillés (« secu » : AMO, État).
export function financeurCompose(modele, id) {
  return !!(id && modele.FINANCEURS.some(f => f.id === id && f.composantes.length > 1));
}

// L'entité isolée peut-elle être détaillée dans ce périmètre ? Offreur ou
// famille (src/niveaux.js) ; financeur composé, en CSBM seulement (la colonne
// des financeurs n'est détaillée qu'en CSBM).
export function detaillable(modele, id, perimetre) {
  // vue « Pathologies » : un groupe qui a des sous-groupes
  if (perimetre === 'pathologies' || estBlocPathologie(modele, id)) return perimetre === 'pathologies' && !!(modele.PATHOLOGIES && modele.PATHOLOGIES.aEnfants(id));
  // établissements : aucun bloc ne se décompose
  if (perimetre === PERIMETRE_ETABLISSEMENTS || estBlocEtablissements(modele, id)) return false;
  // vue « Professions » : une profession ou un exercice qui se décompose
  if (estBlocMetier(modele, id)) return perimetre === PERIMETRE_PROFESSIONS && modele.METIERS.decomposable(id);
  if (amontCsbm(perimetre) && financeurCompose(modele, id)) return true;

  return !!(id && modele.NIVEAUX && modele.NIVEAUX.detailDe(id, perimetre));
}

// Identifiant retiré → identifiant actuel : membre qui reprend l'organisme, ou
// offreur qui l'absorbe ; null si l'identifiant n'a jamais existé.
export function resoudreAncien(modele, id) {
  const N = modele.NIVEAUX;
  // destination retirée (« prelevements », partagée en trois destinations)
  if (modele.ANCIENNES_DEST && Object.hasOwn(modele.ANCIENNES_DEST, id)) return modele.ANCIENNES_DEST[id];
  const a = N && N.ancien(id);
  if (!a) return null;
  const m = Object.values(N.MEMBRES).find(x => x.organisme === id);
  return m ? m.id : a.vers;
}

// Identifiants de nœuds connus, toutes vues confondues (entité valide).
export function identifiantsConnus(modele) {
  if (modele._ids) return modele._ids;
  const ids = new Set([
    ...modele.FINANCEURS.map(f => f.id), ...modele.FIN_DETAIL.map(f => f.id),
    ...modele.ACTEURS.map(a => a.id), ...modele.AGG_ACTEURS.map(a => a.id),
    ...modele.DESTINATIONS.map(d => d.id), ...modele.AGG_DEST.map(d => d.id),
    ...modele.SO.flatMap(s => s.postes),
    ...PERIMETRES.map(p => 'perimetre.' + p),
    // nœuds d'écart de la vue ONDAM (ancrage dans l'adresse des étapes des parcours, version 0.45.0)
    modele.ID_ECART_ONDAM, ...modele.SO.flatMap(so => ['reste', 'depasse'].map(sens => `ecart_ondam_${so.id}_${sens}`)),
    ...(modele.NIVEAUX ? Object.keys(modele.NIVEAUX.MEMBRES) : []),
    // familles d'offreurs (version 0.80.0)
    ...(modele.FAMILLES_OFFREURS ? modele.FAMILLES_OFFREURS.familles.map(f => f.id) : []),
    ...(modele.MODES ? Object.keys(modele.MODES.MODES) : []),
    ...(modele.FINANCEURS_NIV ? Object.keys(modele.FINANCEURS_NIV.NOEUDS) : []),
    ...(modele.PATHOLOGIES ? modele.PATHOLOGIES.ids() : []),
    ...(modele.ETABLISSEMENTS ? modele.ETABLISSEMENTS.ids() : []),
    ...(modele.METIERS ? modele.METIERS.ids() : []),
  ]);
  Object.defineProperty(modele, '_ids', { value: ids, enumerable: false });
  return ids;
}

// Lit l'état depuis une chaîne de paramètres (« ?a=b&c=d » ou « a=b&c=d »).
// parcours : identifiants de parcours valides (facultatif) ; organismes :
// identifiants d'entités « org.<id> » valides (facultatif, lot 5).
export function lireEtat(chaine, modele, parcours = [], organismes = []) {
  const e = etatParDefaut(modele);
  let p;
  try { p = new URLSearchParams(chaine || ''); } catch { return e; }
  const annees = Object.keys(modele.YEARS);
  const annee = p.get('annee');
  if (annee && annees.includes(annee)) e.year = +annee;
  const perimetre = p.get('perimetre');
  if (PERIMETRES.includes(perimetre)) e.perimetre = perimetre;
  // ancien périmètre du même nom : un bloc de la CSBM s'ouvre dans la CSBM ; données absentes : la CSBM
  if (e.perimetre === PERIMETRE_ETABLISSEMENTS) {
    const x = p.get('entite');
    if (!modele.ETABLISSEMENTS || (x && !x.startsWith('perimetre.') && !estBlocEtablissements(modele, x) && (identifiantsConnus(modele).has(x) || resoudreAncien(modele, x)))) e.perimetre = 'csbm';
  }
  // vue « Pathologies » (version 0.72.1) : l'année est une année publiée par la cartographie
  // (une ancienne adresse « annee=2025 » s'ouvre sur la dernière année publiée)
  e.year = anneeDesDonnees(modele, e.perimetre, e.year);
  const detail = p.get('detail');
  if (detail) for (const d of detail.split(',')) { const k = lireNiveau(d); if (k) e.detail[k[0]] = k[1]; }
  const couleurs = p.get('couleurs');
  if (COULEURS.includes(couleurs)) e.colorMode = couleurs;
  const style = p.get('style');
  if (STYLES.includes(style)) e.theme = style;
  const fin = p.get('financeur');
  if (filtreValide(modele, 'fin', fin)) e.activeFin = fin;
  let dest = p.get('destination');
  if (FILTRES_DESTINATION.includes(dest)) dest = (modele.AGG_DEST.find(x => x.group === dest) || {}).id;
  // vue « Professions » : la colonne est celle des métiers (version 0.91 : filtre « destination=met_medecins »)
  if (filtreValide(modele, 'dest', dest) && estBlocMetier(modele, dest) === (e.perimetre === PERIMETRE_PROFESSIONS)) e.activeGroup = dest;
  const off = p.get('offreur') || offreurDeLaProfession(modele, p.get('profession'));
  if (filtreValide(modele, 'off', off)) e.activeOff = off;
  // vues à part (version 0.91) : « filtres=CAN_CAT_CAT,poste.medicaments », un bloc par colonne
  e.filtresVue = lireFiltresVue(modele, e.perimetre, p.get('filtres'));
  let entite = p.get('entite');
  // bande d'un secteur (chemin par secteur) : zoomée avec « isoler », sinon
  // sélectionnée dans le zoom de son parent
  let bandeEntite = null;
  if (estBandeSecteur(modele, entite) && perimetreSecteurs(e.perimetre)) {
    if (p.get('isoler') !== '1') { bandeEntite = entite; entite = modele.SECTEURS.parentParSecteur(entite); }
    if (estBandeSecteur(modele, entite)) { e.entite = entite; e.isoler = true; e.secteurs = true; entite = null; }
  }
  if (entite && !identifiantsConnus(modele).has(entite) && !organismes.includes(entite)) entite = resoudreAncien(modele, entite);
  if (entite && (identifiantsConnus(modele).has(entite) || organismes.includes(entite))) e.entite = entite;
  // « thematiques » : autre nom de la fenêtre des parcours (bouton « Thèmes », version 0.69.0) ;
  // « video » seulement si la vidéo existe (src/video.js)
  const panneau = p.get('panneau') === 'thematiques' ? 'parcours' : p.get('panneau');
  if (panneau === 'video' && !videoDisponible()) e.panneau = null;
  else if (PANNEAUX.includes(panneau)) e.panneau = panneau;
  // rubrique de la fenêtre « i » (version 0.79.0 : « rubrique=demographie ») ; version 0.81 : vérifiée ici, les
  // anciennes rubriques redirigées vers celle qui porte leur contenu (src/rubriques-info.js), les inconnues ignorées
  if (e.panneau && PANNEAUX_INFO.includes(e.panneau) && /^[a-z_]{2,30}$/.test(p.get('rubrique') || '')) e.rubrique = rubriqueNormalisee(e.panneau.slice(5), p.get('rubrique'));
  // vues à part (« Pathologies », « Établissements ») : seuls leurs blocs ; ailleurs, aucun des leurs
  if (e.entite && !e.entite.startsWith('perimetre.') && (estVueAPart(e.perimetre) ? e.perimetre : null) !== perimetreDuBloc(modele, e.entite)) e.entite = null;
  // vue « Professions » : ses blocs n'existent qu'en elle ; les destinations n'y existent pas
  if (e.entite && (e.perimetre === PERIMETRE_PROFESSIONS) !== estBlocMetier(modele, e.entite)
    && (estBlocMetier(modele, e.entite) || modele.DESTINATIONS.some(d => d.id === e.entite) || modele.AGG_DEST.some(d => d.id === e.entite))) e.entite = null;
  // un organisme n'est pas un nœud du diagramme : rien à isoler
  if (p.get('isoler') === '1' && e.entite && !organismes.includes(e.entite)) e.isoler = true;
  // un membre n'existe que dans la vue isolée, sauf une catégorie de la vue
  // détaillée des offreurs (CSBM, version 0.31.2) ; hors CSBM et DCSi, pas de niveau 2
  if (estMembre(modele, e.entite)) {
    if (e.perimetre === 'ondam') e.entite = modele.NIVEAUX.membre(e.entite).parent;
    else if (!(amontCsbm(e.perimetre) && modele.NIVEAUX.dansVueDetaillee(e.entite))) e.isoler = true;
  }
  // une composante de financeur n'existe que dans le zoom (CSBM), sauf un
  // régime ou une famille de complémentaires de la vue détaillée (version
  // 0.31.2) ; ailleurs, son financeur du diagramme
  if (estSousFinanceur(modele, e.entite)) {
    if (!amontCsbm(e.perimetre)) e.entite = modele.FINANCEURS_NIV.racineDe(e.entite);
    else if (!modele.FINANCEURS_NIV.dansVueDetaillee(e.entite)) e.isoler = true;
  }
  // financeur détaillé masqué de l'arborescence (« amo », version 0.29.0) :
  // c'est son financeur du diagramme (anciens liens ; depuis la version
  // 0.31.2, aucune vue ne l'affiche)
  const FN = modele.FINANCEURS_NIV;
  if (FN && FN.transparent(e.entite)) e.entite = FN.racineDe(e.entite);
  // un mode n'existe que dans la vue isolée de son offreur, par mode ; pas en ONDAM
  if (estMode(modele, e.entite)) {
    if (e.perimetre === 'ondam') e.entite = modele.MODES.mode(e.entite).parent;
    else { e.isoler = true; e.modes = true; }
  }
  if (p.get('modes') === '1' && e.isoler && modesPossibles(modele, e.entite, e.perimetre)) e.modes = true;
  if (p.get('intermediaires') === '1' && e.isoler && e.entite && amontCsbm(e.perimetre)) e.intermediaires = true;
  // secteurs conventionnels (version 0.54.0) : exclusifs des modes, qui l'emportent
  if (bandeEntite && e.entite) { e.isoler = true; e.secteurs = true; }
  if (p.get('secteurs') === '1' && e.isoler) e.secteurs = true;
  if (e.secteurs && !secteursActifs(modele, e)) e.secteurs = false;
  // un zoom décompose toujours le bloc qui a des composantes (0.22.0 : les
  // liens antérieurs sans « detailler=1 » aussi) ; les modes l'emportent
  if (e.isoler && e.entite && !e.modes && detaillable(modele, e.entite, e.perimetre)) e.detailler = true;
  // bloc sélectionné dans le zoom : identifiant connu, autre que le bloc zoomé
  const selection = bandeEntite && e.secteurs ? bandeEntite : p.get('selection');
  if (estBandeSecteur(modele, selection) && e.isoler && e.entite && selection !== e.entite && !e.modes) {
    // adresse de la version 0.53.0 : bande sélectionnée sous un bloc du
    // chemin par secteur qui n'est pas son parent (« entite=ms&secteurs=1&
    // selection=spec_orl@s2o ») : zoom sur son parent, par secteur
    const SE = modele.SECTEURS;
    const parent = SE.parentParSecteur(selection);
    const sousLeZoom = SE.cheminParSecteur(selection).some(x => x !== selection && SE.blocDe(x) === e.entite);
    if (e.secteurs && parent !== e.entite && sousLeZoom) { e.entite = parent; e.detailler = false; }
    if (e.secteurs || SE.bande(selection).base === e.entite) e.selection = selection;
  } else if (selection && e.isoler && selection !== e.entite && !(FN && FN.transparent(selection)) && (identifiantsConnus(modele).has(selection) || organismes.includes(selection))
    && (estVueAPart(e.perimetre) ? e.perimetre : null) === perimetreDuBloc(modele, selection)) e.selection = selection;
  // mode intégrable (version 0.41.0) : le seul diagramme, pour un <iframe>
  if (p.get('integre') === '1') e.integre = true;
  // commandes masquées (version 0.72.0) : bandeau des tuiles et barre d'outils repliés
  if (p.get('commandes') === 'masquees') e.barreMasquee = true;
  const comparer = p.get('comparer');
  if (comparer && annees.includes(comparer) && comparaisonPossible(modele, e.perimetre, e.year, +comparer)) e.comparer = +comparer;
  // référence de la comparaison (version 0.71.0) : inflation par défaut, « reference=total » pour l'agrégat entier
  // « reference=filtre » (version 0.72.0) : l'agrégat restreint par les filtres actifs
  if (e.comparer != null && ['total', 'filtre'].includes(p.get('reference'))) e.reference = p.get('reference');
  // période de lecture de l'évolution (fiche : taux de croissance annuel moyen), « 2022-2025 »
  const periode = /^(\d{4})-(\d{4})$/.exec(p.get('periode') || '');
  if (periode && annees.includes(periode[1]) && annees.includes(periode[2]) && +periode[1] < +periode[2]) e.periode = { de: +periode[1], a: +periode[2] };
  // page « Carte de l'offre de soins » et réglages de la carte affichée (0.83)
  if (ONGLETS_CARTES.includes(p.get('cartes'))) e.cartes = p.get('cartes');
  // liens antérieurs à la version 0.87 : la carte était dans la rubrique « Démographie »
  if (e.rubrique === 'demographie' && e.panneau === 'info-professions' && p.get('carte')) e.rubrique = 'cartographie';
  if (pyramideAffichee(e) && p.get('pyramide')) e.pyramide = lireChoixPyramide(p.get('pyramide'));
  const ca = carteAffichee(e);
  if (ca && p.get('carte')) e[champCarte(ca)] = lireChoixCarte(p.get('carte'));
  const parc = p.get('parcours');
  if ((p.has('demo') || ANCIENS_PARCOURS.includes(parc)) && parcours.includes(DEMO)) {
    e.parcours = DEMO;
    const etape = parseInt(p.get('demo'), 10);
    e.etape = etape > 0 ? etape - 1 : 0;
  } else if (parc && parcours.includes(parc)) {
    e.parcours = parc;
    const etape = parseInt(p.get('etape'), 10);
    e.etape = etape > 0 ? etape - 1 : 0;
  }
  return e;
}

// Écrit l'état en paramètres (sans « ? »), dans un ordre stable.
export function ecrireEtat(e, modele) {
  const d = etatParDefaut(modele);
  const p = new URLSearchParams();
  // vue « Pathologies » (version 0.72.1) : l'année par défaut est la dernière publiée par la cartographie
  if (e.year !== anneeDesDonnees(modele, e.perimetre, d.year)) p.set('annee', String(e.year));
  if (e.perimetre !== d.perimetre) p.set('perimetre', e.perimetre);
  const det = DETAILS.filter(k => e.detail && e.detail[k]);
  if (det.length) p.set('detail', det.join(','));
  if (e.colorMode !== d.colorMode) p.set('couleurs', e.colorMode);
  if (e.theme !== d.theme) p.set('style', e.theme);
  if (e.activeFin) p.set('financeur', e.activeFin);
  if (e.activeOff) p.set('offreur', e.activeOff);
  if (e.activeGroup && estBlocMetier(modele, e.activeGroup) === (e.perimetre === PERIMETRE_PROFESSIONS)) p.set('destination', e.activeGroup);
  const fv = ecrireFiltresVue(modele, e);
  if (fv) p.set('filtres', fv);
  if (e.entite) p.set('entite', e.entite);
  if (e.isoler && e.entite) p.set('isoler', '1');
  if (e.detailler && e.isoler && e.entite && !e.modes) p.set('detailler', '1');
  if (e.modes && e.isoler && e.entite) p.set('modes', '1');
  // une bande zoomée suffit à dire le chemin par secteur
  if (secteursActifs(modele, e) && !estBandeSecteur(modele, e.entite)) p.set('secteurs', '1');
  if (e.intermediaires && e.isoler && e.entite && amontCsbm(e.perimetre)) p.set('intermediaires', '1');
  if (e.selection && e.isoler && e.entite && e.selection !== e.entite) p.set('selection', e.selection);
  if (PANNEAUX.includes(e.panneau)) p.set('panneau', e.panneau);
  if (e.rubrique && PANNEAUX_INFO.includes(e.panneau)) p.set('rubrique', e.rubrique);
  if (e.comparer != null && e.comparer !== e.year) {
    p.set('comparer', String(e.comparer));
    // agrégat filtré sans filtre actif : retour à l'agrégat entier
    if (e.reference === 'total' || (e.reference === 'filtre' && !(e.activeFin || e.activeOff || e.activeGroup || fv))) p.set('reference', 'total');
    else if (e.reference === 'filtre') p.set('reference', 'filtre');
  }
  if (e.periode) p.set('periode', `${e.periode.de}-${e.periode.a}`);
  if (e.integre) p.set('integre', '1');
  if (e.barreMasquee) p.set('commandes', 'masquees');
  if (e.parcours) { p.set('parcours', e.parcours); p.set('etape', String((e.etape || 0) + 1)); }
  if (ONGLETS_CARTES.includes(e.cartes)) p.set('cartes', e.cartes);
  const ca = carteAffichee(e), ch = ca ? ecrireChoixCarte(e[champCarte(ca)]) : '';
  if (ch) p.set('carte', ch);
  const py = pyramideAffichee(e) ? ecrireChoixPyramide(e.pyramide) : '';
  if (py) p.set('pyramide', py);
  return p.toString();
}

// Champs de l'état portés par l'adresse.
export const CHAMPS_ADRESSE = Object.keys({
  year: 0, perimetre: 0, detail: 0, colorMode: 0, theme: 0, activeFin: 0, activeOff: 0, activeGroup: 0, filtresVue: 0,
  entite: 0, panneau: 0, isoler: 0, detailler: 0, modes: 0, secteurs: 0, intermediaires: 0, selection: 0, comparer: 0, reference: 0, periode: 0, parcours: 0, etape: 0, integre: 0, barreMasquee: 0, rubrique: 0,
  cartes: 0, carteProfessions: 0, carteEtablissements: 0, pyramide: 0,
});
