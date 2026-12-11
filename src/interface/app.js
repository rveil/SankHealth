// Application : en-tête, périmètres et indicateurs, barre d'outils, volet
// « Affichage » et « Filtres », bandeaux, diagramme, légende, fenêtres.
//
// Trois niveaux de commandes : toujours visibles (périmètre, année, Explorer,
// Démo), volet replié (détail, couleurs, filtres, comparaison, style), menu
// « Partager » (lien, exports, présentation).
//
// Portage du composant du prototype d'origine (même état, mêmes interactions),
// avec les corrections du lot 0 : fiche (montant de la vue, part du périmètre,
// statut réel), filtre destination désactivé hors CSBM, bandeau DCSi suivant
// l'année, aide hors du diagramme, touche Échap, pied de page et limites ; et
// celles du lot 4 : tablette et téléphone (toucher, pincement, réglages
// repliables), clavier et accessibilité, tableau des flux, exports, mode
// présentation, légende de la vue.

import { Component } from 'preact';
import { html } from './html.js';
import { rendreDiagramme } from './diagramme.js';
import { contenuFiche, Fiche, dePerimetre } from './fiche.js';
import { Limites } from './limites.js';
import { FenetreIndicateur } from './indicateur.js';
import { ligneContexte, tuileDuPanneau } from '../contexte.js';
import { TableauFlux } from './tableau.js';
import { Explorer } from './explorer.js';
import { CarteParcours, Repere, lancerDemo, quitterLecture, avancer, lectureCourante, etapeDeLaDemo, fenetreFlottante, ouverturesDeLEtat } from './parcours.js';
import { Aide } from './aide.js';
import { FenetreColonne } from './arborescence.js';
import { NEUTRE } from './couleurs.js';
import { encreSur } from './contraste.js';
import { svgAutonome, pngDepuisSvg, telecharger } from './export-image.js';
import { fmt, fmtFourchette, pct, dateLongue, fmtEcart, pctEcart } from '../format.js';
import { gabarit } from '../donnees.js';
import { LIBELLES_STATUT } from '../statut.js';
import { construireCsv } from '../export-csv.js';
import { feuillesClasseur, construireJson } from '../export-donnees.js';
import { construireClasseur } from './export-classeur.js';
import { legendeDeLaVue } from '../legende.js';
import { cran, empiler, precedent, etatDuCran, vueEnsemble } from '../pile-navigation.js';
import { lireEtat, ecrireEtat, etatParDefaut, CHAMPS_ADRESSE, estMembre, detaillable, estMode, modesPossibles, estIntermediaire, comparaisonPossible } from '../etat.js';
import {
  VUE_ENSEMBLE, blocSelectionne, idFiche, etatSelection, etatModes, cibleModes, modesAffiches, intermediairesAffiches, etatIntermediaires,
  cibleIntermediaires, etatIntermediairesDe, etatZoom, cheminDe, cheminAffiche, etatRemonter, etatClicVide, etatOuverture, etatFermeture, blocDesFiltres, RETRAIT_FILTRE, zoomUtile,
} from '../navigation.js';
import { etatEtape } from '../parcours.js';
import { libelleFiltres, filtresActifs, grapheDeLaVue } from '../vue.js';
import { PRORATA } from '../filtres.js';
import { estPerimetre, evolution, evolutionMontree } from '../perspective.js';
import { statutDeLaSerie } from '../evolution.js';
import { Courbe } from './courbe.js';
import { estOrganisme, idsOrganismes } from '../organismes.js';
import { colonneDuPanneau } from '../arborescences.js';
import { limitesComparaison } from '../comparaison.js';
import { classeDuFlux, couleurClasse, OPACITE as OPACITE_ECART, SEUIL_COMME_ENSEMBLE, legendeTexte } from '../differentiel.js';
import { ligneSources } from '../sources-methodes.js';
import { TITRE as TITRE_SITE, citer } from '../documentation/citation.js';
import { tuilePathologies, bandeauPathologies, anneeAffichee, ligneSourcesPathologies, PART_DE as PART_PATHOLOGIES } from '../pathologies-vue.js';

const DETAIL_VIDE = { fin: false, off: false, dest: false };
const MODES_COULEUR = [
  { id: 'neutre', label: 'Neutre', desc: 'Flux de couleur neutre' },
  { id: 'amont', label: 'Amont', desc: "La couleur du flux = celle du nœud d'origine" },
  { id: 'aval', label: 'Aval', desc: 'La couleur du flux = celle du nœud de destination' },
];
// Légende des couleurs d'écart (comparaison d'années). Le seuil de stabilité est lu dans src/differentiel.js.
const LIBELLES_ECART = {
  plus: 'Croît plus vite que l’ensemble',
  moins: 'Croît moins vite que l’ensemble',
  comme: `Comme l’ensemble (à moins de ${(100 * SEUIL_COMME_ENSEMBLE).toFixed(0)} point près)`,
  aval: 'Aval grisé : écart mécanique',
};
// Vue « Pathologies » (version 0.46.0, décision de l'auteur) : par défaut, la
// couleur d'un flux est celle de son grand poste (soins de ville,
// hospitalisations, prestations en espèces) ; « Amont » et « Aval » restent proposés.
const MODES_COULEUR_PATHOLOGIES = [
  { id: 'neutre', label: 'Grand poste', desc: 'La couleur du flux = celle de son grand poste (soins de ville, hospitalisations, prestations en espèces)' },
  ...MODES_COULEUR.slice(1),
];
const modesCouleur = perimetre => (perimetre === 'pathologies' ? MODES_COULEUR_PATHOLOGIES : MODES_COULEUR);
const HABILLAGES = [['sobre', 'Sobre'], ['editorial', 'Éditorial']];
const DETAILS = [['fin', 'Financeurs'], ['off', 'Offreurs de soins'], ['dest', 'Destinations']];
const FILTRES_FINANCEUR = [['', 'Tous'], ['secu', 'AMO + État'], ['amc', 'AMC'], ['menages', 'Ménages']];
const FILTRES_DESTINATION = [['', 'Tous'], ['salaires', 'Salaires'], ['revenus', 'Revenus libéraux'], ['charges', 'Charges externes'], ['biens', 'Biens & imports'], ['prelevements', 'Prélèvements']];
const ESPACE = ' ';
// Mode présentation : les textes du diagramme sont agrandis de ce facteur.
const AGRANDISSEMENT = 1.35;
const ECHELLE_MIN = 700 / 900; // largeur utile minimale du dessin : 700 px (900 unités)
const ZOOM_MIN = 0.4, ZOOM_MAX = 4;
const borner = z => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));
const SAISIE = /^(INPUT|SELECT|TEXTAREA)$/;
const mouvementReduit = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

function Puce({ label, actif, accent, desactive, onClick }) {
  // encre calculée pour les accents en couleur fixe ; sinon celle de l'habillage
  const encre = accent && accent[0] === '#' ? `; --puce-encre: ${encreSur(accent)}` : '';
  return html`<button type="button" class="hf-puce" aria-pressed=${actif ? 'true' : 'false'} disabled=${!!desactive}
    style=${actif && accent ? `--puce-accent: ${accent}${encre}` : ''} onClick=${onClick}>${label}</button>`;
}

// Groupe de réglages : titre et puces, annoncés ensemble.
function Groupe({ id, titre, classe, children }) {
  return html`<div class="hf-groupe" role="group" aria-labelledby=${id}>
    <span class="hf-groupe-titre" id=${id}>${titre}</span><div class=${'hf-puces' + (classe ? ' ' + classe : '')}>${children}</div>
  </div>`;
}

export class App extends Component {
  constructor(props) {
    super(props);
    // État initial : celui de l'adresse (lot 3), vue par défaut sinon.
    const adresse = this.etatDeLAdresse();
    this.state = {
      Wc: 1400, Hc: 720, marge: 24,
      ...adresse,
      hoverNode: null,
      voletAffichage: false, voletFiltres: false, menuPartager: false, ficheDepliee: false, ...ouverturesDeLEtat(props.donnees, adresse), legendeOuverte: false, presentation: false, exportEnCours: false, lienCopie: null, codeCopie: null, impression: null,
      z: 1, px: 0, py: 0, yOver: {},
    };
    this.importations = {};
    this.pointeurs = new Map();
    // pile de navigation (src/pile-navigation.js), en mémoire seulement
    this.pile = [];
  }
  // Avant chaque rendu : la pile suit les changements de cran, d'où qu'ils
  // viennent (clic, clavier, « Explorer », historique du navigateur). Un autre
  // périmètre, une lecture guidée ou le mode intégrable la vident.
  componentWillUpdate(props, suivant) {
    const S = this.state;
    if (suivant.perimetre !== S.perimetre || suivant.parcours !== S.parcours || suivant.etape !== S.etape || suivant.integre !== S.integre) { this.pile = []; return; }
    this.pile = empiler(this.pile, cran(S), cran(suivant));
  }

  // ---- État dans l'adresse ----
  idsParcours() { const P = this.props.donnees.parcours; return P ? P.parcours.map(p => p.id) : []; }
  etatDeLAdresse() {
    const M = this.props.modele;
    if (typeof location === 'undefined') return etatParDefaut(M);
    const e = lireEtat(location.search, M, this.idsParcours(), idsOrganismes(this.props.donnees));
    // parcours : l'état de l'étape affichée est toujours appliqué, y compris
    // à l'ouverture d'un lien qui ne porte que « parcours » (et « etape »)
    if (e.parcours) {
      const p = this.props.donnees.parcours.parcours.find(x => x.id === e.parcours);
      const etape = etatEtape(M, p, Math.min(e.etape, p.etapes.length - 1), e);
      return { ...etape, panneau: e.panneau || etape.panneau, integre: e.integre };
    }
    return e;
  }
  onAdresse = () => {
    this.restauration = true;
    const e = this.etatDeLAdresse();
    this.setState({ ...e, ...ouverturesDeLEtat(this.props.donnees, e), repereSuite: false, hoverNode: null, yOver: {}, z: 1, px: 0, py: 0 }, () => { this.restauration = false; });
  };
  componentDidUpdate(prevProps, prevState) {
    this.apresRendu();
    // changement de niveau de zoom : survol suspendu sur le bloc où le pointeur a atterri
    const niveau = s => (s.isoler && s.entite ? s.entite : null);
    if (niveau(prevState) !== niveau(this.state)) this.suspendreSurvol();
    if (this.restauration || typeof history === 'undefined') return;
    const changes = CHAMPS_ADRESSE.filter(k => prevState[k] !== this.state[k]);
    if (!changes.length) return;
    const q = ecrireEtat(this.state, this.props.modele);
    if (q === location.search.replace(/^\?/, '')) return;
    // ouvrir ou fermer un panneau, ou régler la période d'une évolution, ne
    // crée pas d'entrée d'historique : précédent et suivant parcourent les
    // vues (sélection, niveaux de zoom)
    if (changes.length === 1 && (changes[0] === 'panneau' || changes[0] === 'periode')) history.replaceState(null, '', q ? '?' + q : location.pathname);
    else history.pushState(null, '', q ? '?' + q : location.pathname);
  }
  // Après un zoom : nouveau dessin en fondu ; au clavier, le focus passe au
  // bloc zoomé, sinon au premier bloc de sa colonne (le bloc décomposé a cédé
  // la place à ses composantes).
  apresRendu() {
    if (this.apparition) {
      this.apparition = false;
      const svg = this.conteneur && this.conteneur.querySelector('svg');
      if (svg && typeof svg.animate === 'function') svg.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, easing: 'ease-out' });
    }
    const f = this.focusApresZoom;
    if (f && this.conteneur) {
      this.focusApresZoom = null;
      const S = this.state, z = this.conteneur;
      const el = (S.entite && z.querySelector(`[data-noeud="${CSS.escape(S.entite)}"]`)) || z.querySelector(`[data-noeud][data-col="${f.col}"]`) || z.querySelector('[data-noeud]');
      if (el) el.focus();
    }
  }
  copierLien = async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(location.href); ok = true; } catch { ok = false; }
    this.setState({ lienCopie: ok ? 'ok' : 'echec' });
    clearTimeout(this.minuterieLien);
    this.minuterieLien = setTimeout(() => this.setState({ lienCopie: null }), ok ? 2500 : 15000);
  };
  // ---- Navigation par zoom (src/navigation.js) ----
  // Ouvre une entité (« Explorer », liens des fiches) : elle est sélectionnée,
  // sa fiche s'affiche (dépliée sur tablette et téléphone) et le focus y
  // passe ; un membre de niveau 2 est sélectionné dans le zoom de son offreur,
  // un mode dans celui de son offreur par mode. Un organisme (absent du
  // diagramme) s'ouvre sans quitter le zoom en cours.
  ouvrirEntite = (id, changes = {}) => {
    const S = this.state;
    this.focusPanneau = true;
    if (estOrganisme(id) && S.isoler && S.entite && (changes.perimetre || S.perimetre) === S.perimetre) { this.setState({ selection: id, panneau: null, ficheDepliee: true, hoverNode: null }); return; }
    // vue « Pathologies » : un de ses blocs l'ouvre ; un bloc d'un autre périmètre la quitte
    const patho = !!(this.props.modele.PATHOLOGIES && this.props.modele.PATHOLOGIES.estNoeud(id));
    const perimetre = patho ? { perimetre: 'pathologies' } : (changes.perimetre || S.perimetre) === 'pathologies' ? { perimetre: 'csbm' } : {};
    this.setState({ ...etatOuverture(this.props.modele, id), ficheDepliee: true, hoverNode: null, yOver: {}, z: 1, px: 0, py: 0, ...changes, ...perimetre });
  };
  // État d'une entrée d'« Explorer » (entité, question de profession…).
  ouvrirEtat = etat => {
    this.focusPanneau = !!etat.entite;
    if (etat.profession) this.dernierFiltre = 'prof';
    this.setState({ activeFin: null, activeGroup: null, profession: '', ...etat, ...(etat.entite ? { ficheDepliee: true } : {}), hoverNode: null, yOver: {}, z: 1, px: 0, py: 0 });
  };
  // Question proposée par une fiche (version 0.45.0) : la vue qui y répond, fiche
  // ouverte ; les filtres sont retirés, comme pour une entrée d'« Explorer ».
  ouvrirQuestion = etat => this.ouvrirEtat({ panneau: null, ...etat });
  // Bouton « i » d'un titre de colonne (version 0.24.0) : sa fenêtre.
  ouvrirColonne = colonne => this.setState({ panneau: 'colonne-' + colonne, hoverNode: null });
  // Bloc choisi dans la fenêtre d'un titre de colonne : zoomé (ou sélectionné
  // dans le zoom du niveau au-dessus), sa fiche ouverte (dépliée sur tablette
  // et téléphone) et le focus y passe ; les filtres sont retirés.
  ouvrirBloc = (e, id) => {
    this.focusPanneau = true;
    this.allerVers({ ...e, panneau: null, ficheDepliee: true }, id);
  };
  // Sélectionner un bloc : mis en avant avec ses flux, sa fiche s'affiche (à
  // droite sur écran large, en barre repliée en bas en deçà de 1100 px). Le
  // focus reste sur le bloc : Entrée à nouveau zoome.
  selectionner = (id, changes = {}) => this.setState({ ...etatSelection(this.state, id), ...changes });
  // Quitter la sélection (dans un zoom : la sélection intérieure seulement).
  deselectionner = () => {
    const S = this.state;
    if (S.isoler && S.entite) this.setState({ selection: null, hoverNode: null });
    else this.setState({ ...VUE_ENSEMBLE, hoverNode: null });
  };
  // Filtre choisi : son bloc est sélectionné (sa fiche s'affiche faute
  // d'autre bloc choisi) ; le dernier filtre changé l'emporte.
  filtrer = (cle, changes) => {
    this.dernierFiltre = cle;
    this.setState({ ...changes, hoverNode: null });
  };
  // Bloc d'un filtre dont la fiche s'affiche, faute de bloc choisi.
  filtreDeLaFiche() {
    const S = this.state;
    return idFiche(S) ? null : blocDesFiltres(this.props.modele, S, this.dernierFiltre);
  }
  // Croix de la fiche : toujours la vue d'ensemble (sélection retirée, zoom
  // annulé) ; pour le bloc d'un filtre, le filtre est retiré.
  fermerFiche = () => {
    const S = this.state, e = etatFermeture(S, this.filtreDeLaFiche());
    if (!e) return;
    const sortie = S.isoler && e.isoler === false;
    if (sortie) this.transitionZoom(null, false);
    this.setState({ ...e, hoverNode: null, ...(sortie ? { yOver: {}, z: 1, px: 0, py: 0 } : {}) });
  };
  // Zoomer sur un bloc : ses flux seuls et sa décomposition par défaut.
  zoomerSur = (id, { clavier = false } = {}) => {
    const S = this.state, M = this.props.modele;
    if (!zoomUtile(M, S, this.graph, id)) return;
    const n = this.graph && this.graph.nodes[id];
    this.transitionZoom(id, true);
    if (clavier) this.focusApresZoom = { col: n ? n.col : 1 };
    this.dernierZoom = Date.now();
    this.setState({ ...etatZoom(M, S, id), hoverNode: null, yOver: {}, z: 1, px: 0, py: 0 });
  };
  // Fil d'Ariane : remonter au niveau id ; le niveau quitté reste sélectionné.
  remonter = id => {
    this.transitionZoom(null, false);
    this.setState({ ...etatRemonter(this.props.modele, this.state, id), hoverNode: null, yOver: {}, z: 1, px: 0, py: 0 });
  };
  // Clic dans le vide du diagramme et Échap : remonter le fil d'Ariane d'un
  // cran (src/navigation.js, etatClicVide). Faux si rien n'est à remonter.
  remonterUnCran = () => {
    const S = this.state, e = etatClicVide(this.props.modele, S);
    if (!e || S.integre) return false;
    this.appliquerCran(e);
    return true;
  };
  // « Retour » de la fiche : le cran précédent de la pile, zoom et sélection
  // compris ; année, périmètre et filtres ne changent pas.
  retour = () => {
    const c = precedent(this.pile);
    if (!c) return;
    this.focusPanneau = true; // le bouton peut disparaître : le focus passe au titre de la fiche
    this.appliquerCran(etatDuCran(c));
  };
  // Applique un changement de cran : transition de zoom si le niveau change,
  // simple changement de sélection sinon.
  appliquerCran(e) {
    const S = this.state;
    const memeNiveau = ['entite', 'isoler', 'detailler', 'modes', 'intermediaires'].every(k => e[k] === undefined || e[k] === S[k]);
    if (memeNiveau) this.setState({ ...e, hoverNode: null });
    else this.allerVers(e, null);
  }
  // Libellé du cran précédent (bouton « Retour » de la fiche).
  libelleCran(c) {
    if (!c || !c.entite) return 'vue d’ensemble';
    const id = c.isoler && c.selection ? c.selection : c.entite;
    const ch = cheminDe(this.props.modele, id);
    const l = ch.length ? ch[ch.length - 1].libelle : null;
    return l && l !== id ? l : 'vue précédente';
  }
  // « Vue d'ensemble » : ni zoom ni sélection.
  vueEnsemble = () => {
    if (this.state.isoler) this.transitionZoom(null, false);
    this.setState({ ...VUE_ENSEMBLE, hoverNode: null, yOver: {}, z: 1, px: 0, py: 0 });
  };
  // En-têtes des colonnes optionnelles (version 0.23.0, même logique pour les
  // deux) : pour le bloc zoomé, la colonne s'ajoute ou se retire sur place, en
  // fondu enchaîné ; pour un bloc sélectionné, zoom sur lui avec la colonne.
  basculerModes = id => this.allerVers(etatModes(this.props.modele, this.state, id), id);
  basculerIntermediaires = id => {
    const S = this.state, M = this.props.modele;
    this.allerVers(id ? etatIntermediairesDe(M, S, id) : etatIntermediaires(M, S), id);
  };
  // Nouvelle vue e, depuis le bloc id : transition de zoom si le niveau de
  // zoom change (avant en entrant ou en approfondissant, arrière en
  // remontant), fondu enchaîné sinon.
  allerVers(e, id) {
    const S = this.state, M = this.props.modele;
    const avant = S.isoler && S.entite ? S.entite : null;
    const isoler = e.isoler != null ? e.isoler : S.isoler, entite = e.entite !== undefined ? e.entite : S.entite;
    const apres = isoler && entite ? entite : null;
    const change = avant !== apres;
    if (!change) this.transitionFondu();
    else if (apres && !(avant && cheminDe(M, avant).some(c => c.id === apres))) this.transitionZoom(id || apres, true);
    else this.transitionZoom(null, false);
    this.setState({ ...e, hoverNode: null, yOver: {}, ...(change ? { z: 1, px: 0, py: 0 } : {}) });
  }
  // État des en-têtes des colonnes optionnelles du diagramme : grisé (la vue
  // ne s'y prête pas), actif, enfoncé (colonne affichée).
  colonnesOptionnelles() {
    const S = this.state, M = this.props.modele;
    const nom = id => (cheminDe(M, id).slice(-1)[0] || {}).libelle || id;
    const zoome = id => !!(S.isoler && S.entite === id);
    const cible = cibleModes(M, S);
    const modes = modesAffiches(S)
      ? { etat: 'enfonce', titre: 'Masquer les modes de rémunération', activer: () => this.basculerModes(S.entite) }
      : cible ? { etat: 'actif', titre: zoome(cible) ? `Afficher les modes de rémunération de « ${nom(cible)} »` : `Zoomer sur « ${nom(cible)} » avec ses modes de rémunération`, activer: () => this.basculerModes(cible) }
        : { etat: 'grise', titre: 'Modes de rémunération : sélectionnez un offreur qui en a (médecins, centres de santé, établissements…)', activer: null };
    const fixe = estIntermediaire(M, S.entite);
    const ci = fixe ? null : cibleIntermediaires(M, S, this.graph);
    const intermediaires = fixe ? { etat: 'grise', titre: 'Intermédiaires affichés (bloc choisi)', activer: null }
      : intermediairesAffiches(M, S) && ci === S.entite ? { etat: 'enfonce', titre: 'Masquer les intermédiaires', activer: () => this.basculerIntermediaires(null) }
        : ci ? { etat: 'actif', titre: zoome(ci) ? 'Afficher les intermédiaires (grossistes-répartiteurs, achats de biens médicaux des établissements)' : `Zoomer sur « ${nom(ci)} » avec ses intermédiaires (grossistes-répartiteurs, achats de biens médicaux des établissements)`, activer: () => this.basculerIntermediaires(ci) }
          : { etat: 'grise', titre: 'Intermédiaires : sélectionnez un bloc dont les flux passent par eux (pharmacies, établissements de santé, médicaments…)', activer: null };
    return { modes, intermediaires };
  }
  // Changement de périmètre : pas de niveau 2 ni de modes en ONDAM.
  choisirPerimetre = p => {
    const S = this.state, M = this.props.modele;
    // vue « Pathologies » (version 0.46.0) : ses blocs n'existent pas ailleurs, ni ceux des autres périmètres chez elle
    if ((p === 'pathologies') !== (S.perimetre === 'pathologies')) {
      if (p === S.perimetre) return;
      if (S.isoler) this.transitionZoom(null, false);
      this.setState({ perimetre: p, ...VUE_ENSEMBLE, comparer: null, hoverNode: null, yOver: {}, z: 1, px: 0, py: 0 });
      return;
    }
    const entite = p === 'ondam' && estMembre(M, S.entite) ? M.NIVEAUX.membre(S.entite).parent
      : p === 'ondam' && estMode(M, S.entite) ? M.MODES.mode(S.entite).parent : S.entite;
    const selection = p === 'ondam' && (estMembre(M, S.selection) || estMode(M, S.selection)) ? null : S.selection;
    this.setState({ perimetre: p, entite, selection, detailler: S.detailler && detaillable(M, entite, p), modes: S.modes && modesPossibles(M, entite, p), intermediaires: S.intermediaires && p === 'csbm' });
  };

  // Calque décoratif de transition : copie du dessin affiché, sans ses rôles
  // ni ses attributs d'accessibilité, qui ne capte aucun clic ; null si le
  // mouvement est réduit ou le dessin absent.
  calqueDeTransition({ textes }) {
    if (typeof document === 'undefined' || !this.conteneur || mouvementReduit()) return null;
    const zone = this.conteneur, scene = zone.parentElement, svg = zone.querySelector('svg');
    if (!svg || !scene || typeof svg.animate !== 'function') return null;
    const rz = zone.getBoundingClientRect(), rs = scene.getBoundingClientRect();
    const copie = svg.cloneNode(true);
    if (!textes) copie.querySelectorAll('text').forEach(t => t.remove());
    copie.querySelectorAll('[data-noeud], [data-entete], [tabindex], [role], [aria-label]').forEach(el => ['data-noeud', 'data-entete', 'tabindex', 'role', 'aria-label', 'aria-describedby', 'aria-disabled', 'aria-pressed'].forEach(a => el.removeAttribute(a)));
    copie.querySelectorAll('title').forEach(t => t.remove());
    const calque = document.createElement('div');
    calque.className = 'hf-transition';
    calque.setAttribute('aria-hidden', 'true');
    calque.inert = true;
    Object.assign(calque.style, { left: rz.left - rs.left + 'px', top: rz.top - rs.top + 'px', width: rz.width + 'px', height: rz.height + 'px' });
    calque.appendChild(copie);
    scene.appendChild(calque);
    const fin = () => calque.remove();
    setTimeout(fin, 700);
    return { zone, copie, rz, fin };
  }
  // Transition de zoom (environ 300 ms), quand le niveau de zoom change : le
  // dessin précédent, sans ses textes, s'agrandit depuis le bloc (zoom avant)
  // ou se réduit (zoom arrière) en s'effaçant ; le nouveau dessin apparaît en
  // fondu (opacité seule : les positions mesurées restent justes). Supprimée
  // si le mouvement est réduit.
  transitionZoom(id, avant) {
    const c = this.calqueDeTransition({ textes: false });
    if (!c) return;
    const bloc = id && c.zone.querySelector(`[data-noeud="${CSS.escape(id)}"] rect`);
    const rb = bloc ? bloc.getBoundingClientRect() : null;
    const ox = rb ? rb.left + rb.width / 2 - c.rz.left : c.rz.width / 2, oy = rb ? rb.top + rb.height / 2 - c.rz.top : c.rz.height / 2;
    c.copie.style.transformOrigin = `${ox}px ${oy}px`;
    const a = c.copie.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: avant ? 'scale(2.4)' : 'scale(0.55)', opacity: 0 }], { duration: 300, easing: 'ease-in' });
    a.onfinish = c.fin; a.oncancel = c.fin;
    this.apparition = true;
  }
  // Fondu enchaîné (environ 250 ms), quand la vue change sans changer de
  // niveau de zoom (colonne des modes ou des intermédiaires ajoutée ou
  // retirée) : le dessin précédent, textes compris, s'efface sur place
  // pendant que le nouveau apparaît.
  transitionFondu() {
    const c = this.calqueDeTransition({ textes: true });
    if (!c) return;
    const a = c.copie.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, easing: 'ease-in-out' });
    a.onfinish = c.fin; a.oncancel = c.fin;
    this.apparition = true;
  }

  componentDidMount() {
    window.addEventListener('popstate', this.onAdresse);
    // adresse complétée (état d'une étape de parcours), sans nouvelle entrée d'historique
    if (typeof history !== 'undefined') {
      const q = ecrireEtat(this.state, this.props.modele);
      if (q !== location.search.replace(/^\?/, '')) history.replaceState(null, '', q ? '?' + q : location.pathname);
    }
    this.observateur = new ResizeObserver(es => {
      const r = es[0].contentRect;
      this.setState({ Wc: Math.round(r.width), Hc: Math.round(r.height), marge: matchMedia('(max-width: 1100px)').matches ? 16 : 24 });
    });
    if (this.conteneur) this.observateur.observe(this.conteneur);
    window.addEventListener('pointermove', this.onMove);
    window.addEventListener('pointerup', this.onUp);
    window.addEventListener('pointercancel', this.onUp);
    window.addEventListener('keydown', this.onKey);
    window.addEventListener('beforeprint', this.avantImpression);
    window.addEventListener('afterprint', this.apresImpression);
    document.addEventListener('pointerdown', this.onDehors);
    document.addEventListener('fullscreenchange', this.onPleinEcran);
    // les libellés sont ajustés à la place disponible : nouvelle mesure une fois les polices chargées
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => this.forceUpdate());
  }

  componentWillUnmount() {
    this.observateur.disconnect();
    window.removeEventListener('popstate', this.onAdresse);
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('pointerup', this.onUp);
    window.removeEventListener('pointercancel', this.onUp);
    window.removeEventListener('keydown', this.onKey);
    window.removeEventListener('beforeprint', this.avantImpression);
    window.removeEventListener('afterprint', this.apresImpression);
    document.removeEventListener('pointerdown', this.onDehors);
    document.removeEventListener('fullscreenchange', this.onPleinEcran);
    if (this.conteneur) this.conteneur.removeEventListener('wheel', this.onWheel);
  }

  refConteneur = el => {
    if (el === this.conteneur) return;
    if (this.conteneur) this.conteneur.removeEventListener('wheel', this.onWheel);
    this.conteneur = el;
    if (el) {
      if (this.observateur) this.observateur.observe(el);
      el.addEventListener('wheel', this.onWheel, { passive: false });
    }
  };
  refRacine = el => { this.racine = el; };

  // Dimensions logiques du diagramme (unités du viewBox). La mise en page exige
  // au moins 900 × 520 : sur un écran plus petit, le diagramme est dessiné à
  // cette taille minimale puis réduit d'un même facteur dans les deux sens, aux
  // proportions de l'écran. En mode présentation, la surface logique est
  // réduite pour agrandir les textes.
  taille() {
    // impression de la vue : dessin à la taille de la zone imprimable (A4 paysage,
    // 273 × 100 mm), pour des textes de 7 pt au moins quelle que soit la taille de l'écran
    if (this.state.impression === 'vue') return { W: 1030, H: 380, Vw: 1030, Vh: 380, e: 1 };
    const f = this.state.presentation ? AGRANDISSEMENT : 1;
    const lw = this.state.Wc / f, lh = this.state.Hc / f;
    if (!(lw > 0 && lh > 0)) return { W: 900, H: 520, Vw: 900, Vh: 520, e: 1 };
    // e : pixels de l'écran par unité du dessin. Plancher ECHELLE_MIN (version
    // 0.48.0) : sur un petit écran le dessin garde une largeur utile d'environ
    // 700 px, et la vue (viewBox, Vw × Vh) n'en montre qu'une partie, que le
    // doigt (ou la souris) déplace comme le reste du diagramme.
    const e0 = f * Math.min(1, lw / 900, lh / 520), e = Math.max(e0, ECHELLE_MIN);
    const Vw = Math.round(this.state.Wc / e), Vh = Math.round(this.state.Hc / e);
    // dessin réduit au plancher : mise en page un peu plus large (1 000 unités), pour que les textes agrandis gardent la place de leurs libellés
    return { W: Math.max(e0 < ECHELLE_MIN ? 1000 : 900, Vw), H: Math.max(520, Vh), Vw, Vh, e };
  }

  // Point de l'écran → coordonnées du viewBox, et facteur écran / viewBox.
  versVue(x, y) {
    const svg = this.conteneur && this.conteneur.querySelector('svg');
    const m = svg && svg.getScreenCTM();
    if (!m) return { x, y, k: 1 };
    const p = new DOMPoint(x, y).matrixTransform(m.inverse());
    return { x: p.x, y: p.y, k: m.a || 1 };
  }

  // ---- Interactions : zoom ----
  zoomer(facteur, cx, cy) {
    const z0 = this.state.z, z = borner(z0 * facteur), k = z / z0;
    if (cx == null) { const { Vw, Vh } = this.taille(); cx = Vw / 2; cy = Vh / 2; }
    this.setState({ z, px: cx - (cx - this.state.px) * k, py: cy - (cy - this.state.py) * k });
  }
  onWheel = e => {
    e.preventDefault();
    const p = this.versVue(e.clientX, e.clientY);
    this.zoomer(e.deltaY < 0 ? 1.12 : 0.893, p.x, p.y);
  };
  recentrer = () => this.setState({ z: 1, px: 0, py: 0 });

  // ---- Interactions : pointeurs (souris, stylet, doigts) ----
  // Tous les pointeurs posés sur le diagramme sont suivis : deux doigts
  // déclenchent le pincement (zoom et déplacement).
  onPointerCapture = e => {
    this.pointeurs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (this.pointeurs.size === 2) {
      const [p, q] = [...this.pointeurs.values()];
      const m = this.versVue((p.x + q.x) / 2, (p.y + q.y) / 2);
      const { z, px, py } = this.state;
      this.action = { t: 'pinch', d0: Math.hypot(p.x - q.x, p.y - q.y) || 1, z0: z, cx: (m.x - px) / z, cy: (m.y - py) / z };
      this.dragged = true;
    }
  };
  onBgDown = e => {
    if (this.pointeurs.size > 1) return;
    this.typeAppui = e.pointerType;
    const { k } = this.versVue(e.clientX, e.clientY);
    this.action = { t: 'pan', x: e.clientX, y: e.clientY, px: this.state.px, py: this.state.py, k };
    this.dragged = false;
  };
  onNodeDown = id => e => {
    e.stopPropagation();
    if (this.pointeurs.size > 1) return;
    // au doigt, glisser depuis un nœud déplace le diagramme (nœuds trop fins pour être saisis)
    if (e.pointerType === 'touch') { this.onBgDown(e); return; }
    this.typeAppui = e.pointerType;
    this.dragged = false;
    const n = this.graph && this.graph.nodes[id];
    const { k } = this.versVue(e.clientX, e.clientY);
    this.action = { t: 'node', id, y: e.clientY, oy: n ? n.y : 0, k };
  };
  onMove = e => {
    this.noterPointeur(e);
    if (this.pointeurs.has(e.pointerId)) this.pointeurs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const a = this.action;
    if (!a) return;
    if (a.t === 'pinch') {
      if (this.pointeurs.size < 2) return;
      const [p, q] = [...this.pointeurs.values()];
      const z = borner(a.z0 * Math.hypot(p.x - q.x, p.y - q.y) / a.d0);
      const m = this.versVue((p.x + q.x) / 2, (p.y + q.y) / 2);
      this.setState({ z, px: m.x - a.cx * z, py: m.y - a.cy * z });
    } else if (a.t === 'pan') {
      if (Math.abs(e.clientX - a.x) + Math.abs(e.clientY - a.y) > 6) this.dragged = true;
      this.setState({ px: a.px + (e.clientX - a.x) / a.k, py: a.py + (e.clientY - a.y) / a.k });
    } else if (a.t === 'node') {
      if (Math.abs(e.clientY - a.y) > 3) this.dragged = true;
      const dy = (e.clientY - a.y) / (this.state.z * a.k);
      this.setState({ yOver: { ...this.state.yOver, [a.id]: a.oy + dy } });
    }
  };
  onUp = e => {
    if (e && e.pointerId != null) this.pointeurs.delete(e.pointerId);
    if (!this.action || this.action.t !== 'pinch' || this.pointeurs.size < 2) this.action = null;
  };
  // Menu « Partager » : un appui en dehors le referme.
  onDehors = e => {
    this.noterPointeur(e);
    this.appuiFermeMenu = false;
    if (this.state.menuPartager && !(e.target instanceof Element && e.target.closest('.hf-menu'))) { this.appuiFermeMenu = true; this.setState({ menuPartager: false }); }
  };
  // Clic dans le vide du cadre du diagramme : remonte d'un cran le fil
  // d'Ariane. Ne comptent pas : un glisser (déplacement de la vue, pincement),
  // le second clic d'un double-clic (le panneau a pu déplacer le dessin sous le
  // pointeur) ; un clic sur un libellé, un bouton, un flux, un bloc ou le
  // panneau n'atteint pas le fond du dessin.
  onBgClick = e => {
    if (this.dragged) { this.dragged = false; return; }
    this.setState({ hoverNode: null });
    if ((e && e.detail > 1) || this.appuiFermeMenu) return; // second clic d'un double-clic ; clic qui referme le menu « Partager »
    this.remonterUnCran();
  };

  // ---- Survol après un changement de niveau de zoom (version 0.29.0) ----
  // Un clic de zoom laisse souvent le pointeur sur un bloc du nouveau dessin :
  // son survol donnerait l'impression que le zoom n'a pas eu lieu. Le survol
  // est donc suspendu tant que le pointeur reste sur ce bloc (celui sous le
  // pointeur après le nouveau dessin ; position inconnue : celui où arrive le
  // premier mouvement) ; il reprend dès que le pointeur en sort, y compris
  // pour ce bloc. Pointeur sur le fond : survol normal. Clavier et toucher
  // inchangés.
  suspendreSurvol() {
    const p = this.pointeur;
    if (!p) { this.survolSuspendu = { id: null }; return; }
    const id = this.blocSousPointeur(p);
    this.survolSuspendu = id ? { id } : null;
  }
  // Bloc du diagramme sous le point (x, y), hors calque de transition, ou null.
  blocSousPointeur({ x, y }) {
    if (typeof document.elementsFromPoint !== 'function') return null;
    for (const el of document.elementsFromPoint(x, y)) {
      if (el.closest('.hf-transition')) continue;
      const g = el.closest('[data-noeud]');
      return g && this.conteneur && this.conteneur.contains(g) ? g.dataset.noeud : null;
    }
    return null;
  }
  // Position du dernier pointeur souris ou stylet (le toucher n'a pas de survol).
  noterPointeur = e => { if (e.pointerType !== 'touch') this.pointeur = { x: e.clientX, y: e.clientY }; };

  // ---- Interactions : nœuds ----
  // Souris et stylet : survol. Clavier : le focus vaut survol. Un premier clic
  // (toucher, Entrée) sélectionne le bloc ; un second clic sur le bloc
  // sélectionné (toucher, Entrée), ou un double-clic, zoome.
  survoler(id, tactile = false) {
    this.survolTactile = tactile;
    if (this.state.hoverNode !== id) this.setState({ hoverNode: id });
  }
  quitter(id) { if (this.state.hoverNode === id) this.setState({ hoverNode: null }); }
  onNodeEnter = id => e => {
    if (e.pointerType === 'touch' || this.action) return;
    const s = this.survolSuspendu;
    if (s) {
      // position inconnue au changement de niveau : le premier bloc atteint est suspendu
      if (s.id === null) { this.survolSuspendu = { id }; return; }
      if (s.id === id) return;
      this.survolSuspendu = null;
    }
    this.survoler(id);
  };
  onNodeLeave = id => e => {
    if (e.pointerType === 'touch') return;
    // sortir du bloc suspendu rétablit le survol
    if (this.survolSuspendu && this.survolSuspendu.id === id) { this.survolSuspendu = null; return; }
    if (!(this.action && this.action.t === 'node')) this.quitter(id);
  };
  onNodeFocus = id => () => { if (this.typeAppui !== 'touch') this.survoler(id); };
  onNodeBlur = id => () => this.quitter(id);
  // Clic, toucher ou Entrée sur un bloc : le sélectionner, ou zoomer s'il l'est déjà.
  activer(id, { clavier = false, toucher = false } = {}) {
    const S = this.state;
    // mode intégrable : le survol et l'infobulle seulement, ni fiche ni zoom
    if (S.integre) { this.setState({ hoverNode: id }); return; }
    if (blocSelectionne(S) === id && zoomUtile(this.props.modele, S, this.graph, id)) { this.zoomerSur(id, { clavier }); return; }
    this.survolTactile = toucher;
    this.derniereSelection = { id, t: Date.now() };
    this.selectionner(id, { hoverNode: clavier || toucher ? id : S.hoverNode });
  }
  onNodeKey = id => e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.typeAppui = null; this.activer(id, { clavier: true }); }
  };
  // Le second clic d'un double-clic est laissé au double-clic : sinon, après un
  // zoom, il tomberait sur le bloc apparu sous le pointeur.
  onNodeClick = id => e => {
    const toucher = this.typeAppui === 'touch';
    this.typeAppui = null;
    if (this.dragged) { this.dragged = false; return; }
    if (e && e.detail > 1 && !toucher) return;
    this.activer(id, { toucher });
  };
  // Double-clic (sur la scène) : zoom sur le bloc que le premier clic vient de
  // sélectionner (l'ouverture du panneau a pu déplacer le dessin sous le
  // pointeur), sinon sur le bloc double-cliqué ; rien si le premier clic a
  // déjà zoomé.
  onDblClick = e => {
    if (this.state.integre) return;
    if (this.dragged || Date.now() - (this.dernierZoom || 0) < 600) return;
    const r = this.derniereSelection, recent = r && Date.now() - r.t < 700 ? r.id : null;
    const g = e.target instanceof Element ? e.target.closest('[data-noeud]') : null;
    const id = recent || (g && this.conteneur && this.conteneur.contains(g) ? g.dataset.noeud : null);
    if (!id) return;
    e.preventDefault();
    this.zoomerSur(id);
  };

  // ---- Clavier ----
  // Lien d'évitement : le focus va au premier nœud du diagramme.
  allerAuDiagramme = e => {
    e.preventDefault();
    const premier = this.conteneur && this.conteneur.querySelector('[data-noeud]');
    if (premier) premier.focus();
  };
  onKey = e => {
    const S = this.state;
    // fenêtre modale ouverte : les raccourcis sont suspendus ; le panneau de la
    // fiche et la fenêtre flottante de la démo ne les gênent pas
    const fenetre = !!S.panneau && !fenetreFlottante(this);
    // Échap, par ordre : fenêtre, menu « Partager », un cran du fil d'Ariane
    // (comme un clic dans le vide), la présentation
    if (e.key === 'Escape') {
      if (S.panneau) this.fermer();
      else if (S.menuPartager) this.fermerMenuPartager();
      else if (this.remonterUnCran()) return;
      else if (S.parcours && !S.integre) quitterLecture(this);
      else if (S.presentation) this.basculerPresentation(false);
      return;
    }
    const libre = !fenetre && !e.ctrlKey && !e.metaKey && !e.altKey && !SAISIE.test((e.target && e.target.tagName) || '');
    // démo : flèches gauche et droite pour changer d'étape
    if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && libre && S.parcours) {
      const p = lectureCourante(this);
      if (p && p.etapes.length > 1 && avancer(this, e.key === 'ArrowRight' ? 1 : -1)) e.preventDefault();
      return;
    }
    if (e.key === '/' && !fenetre && !e.ctrlKey && !e.metaKey && !e.altKey && !SAISIE.test((e.target && e.target.tagName) || '')) {
      e.preventDefault();
      this.setState({ panneau: 'explorer' });
      return;
    }
    if ((e.key === 'p' || e.key === 'P') && !fenetre && !e.ctrlKey && !e.metaKey && !e.altKey && !SAISIE.test((e.target && e.target.tagName) || '')) {
      e.preventDefault();
      this.basculerPresentation();
    }
  };
  // Échap dans « Partager » : le menu se ferme et le focus revient à son bouton
  // (version 0.48.0) ; il n'y revient que s'il était dans le menu ou perdu.
  fermerMenuPartager = () => this.setState({ menuPartager: false }, () => {
    const a = document.activeElement, bouton = this.racine && this.racine.querySelector('.hf-menu-bouton');
    if (bouton && (!a || a === document.body || !a.isConnected || a.closest('.hf-menu-liste'))) bouton.focus();
  });
  // Fermer une fenêtre (tableau, limites, aide, « Explorer ») garde la vue.
  fermer = () => this.setState({ panneau: null });

  // ---- Mode présentation ----
  basculerPresentation = (actif = !this.state.presentation) => {
    if (actif === this.state.presentation) return;
    this.setState({ presentation: actif, menuPartager: false, z: 1, px: 0, py: 0, hoverNode: null });
    const racine = this.racine;
    if (actif && racine && racine.requestFullscreen && !document.fullscreenElement) {
      racine.requestFullscreen().catch(() => { /* plein écran refusé : la page seule passe en présentation */ });
    } else if (!actif && document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  };
  onPleinEcran = () => {
    if (!document.fullscreenElement && this.state.presentation) this.setState({ presentation: false, z: 1, px: 0, py: 0 });
  };

  // ---- Exports ----
  // Note méthodologique de l'année et de l'édition affichées.
  noteMethodologique() {
    const D = this.props.donnees, Y = this.props.modele.YEARS[this.state.year];
    if (this.state.perimetre === 'pathologies' && D.pathologies) return `${D.pathologies.champ} ${D.pathologies.lecture} ${D.pathologies.methode_affectation}`;
    const anneesProfils = [...new Set(D.emploi.profils.map(p => p.annee))].sort();
    const ap = anneesProfils.join(', ');
    const profils = anneesProfils.length === 1 && String(anneesProfils[0]) === String(this.state.year)
      ? `profils d'emploi établis sur les comptes ${ap}`
      : `profils d'emploi établis sur les comptes ${ap}, appliqués à ${this.state.year}`;
    return gabarit(D.textes.note_methodologique, {
      annee: this.state.year, edition: D.agregats.edition_drees, provisoire: Y && Y.provisoire ? ' (provisoires)' : '', profils,
    });
  }
  nomFichier(ext) {
    const S = this.state, suffixe = [S.activeFin, S.perimetre === 'csbm' && S.activeGroup, S.profession, S.isoler && S.entite, S.isoler && S.detailler && 'detail'].filter(Boolean).join('-');
    return `sankhealth-${S.perimetre}-${this.anneeVue()}${suffixe ? '-' + suffixe : ''}.${ext}`;
  }
  // Filtres actifs de la vue, en clair (vide hors vue filtrée).
  libelleFiltreVue() {
    const S = this.state, M = this.props.modele, vue = this.vue;
    if (S.perimetre === 'pathologies') return vue && vue.filtre && vue.entite ? 'zoom sur « ' + vue.entite.label + ' »' : '';
    return vue && vue.filtre ? 'vue filtrée : ' + libelleFiltres(M, filtresActifs(M, S), vue.entite ? vue.entite.label : '') + (S.isoler && S.detailler ? ' (détaillé)' : '') + (S.perimetre === 'csbm' ? ' ; aval au prorata' : '') : '';
  }
  // Périmètre, année, comparaison et filtres : sous-titre des images et en-tête de l'impression.
  descriptionVue() {
    const S = this.state, M = this.props.modele, vue = this.vue;
    const f = vue && vue.filtre ? ' · vue filtrée (' + libelleFiltres(M, filtresActifs(M, S), vue.entite ? vue.entite.label : '') + (S.isoler && S.detailler ? ', détaillé' : '') + ', ' + fmt(this.graph.total) + ')' : '';
    const ent = vue && vue.entite && !vue.filtres.entite ? ' · centré sur « ' + vue.entite.label + ' »' : '';
    const comp = this.comparaison ? ` · comparé à ${this.comparaison.annee} (${legendeTexte(this.habillageEcart())})` : '';
    if (S.perimetre === 'pathologies') return `${M.PERIMETRES.pathologies.nom_complet} ${this.anneeVue()}${comp}${f}${ent}`;
    return `${M.PERIMETRES[S.perimetre].libelle} ${S.year}${M.YEARS[S.year] && M.YEARS[S.year].provisoire ? ' (données provisoires)' : ''}${comp}${f}${ent}`;
  }
  // Année des données affichées : celle choisie, sauf dans la vue « Pathologies »
  // quand elle n'est pas publiée (dernière année de la cartographie).
  anneeVue() {
    const S = this.state, M = this.props.modele;
    return S.perimetre === 'pathologies' && M.PATHOLOGIES ? anneeAffichee(M, S.year).annee : S.year;
  }
  // Réglages de la vue pour l'onglet « Lisez-moi » du classeur.
  reglagesLisibles() {
    const S = this.state, M = this.props.modele;
    const details = DETAILS.filter(([k]) => S.detail[k]).map(([, l]) => l.toLowerCase());
    const mode = modesCouleur(S.perimetre).find(m => m.id === S.colorMode);
    const lignes = [['Niveau de détail', details.length ? 'détaillé : ' + details.join(', ') : 'agrégé'], ['Couleurs', this.comparaison ? `croissance comparée à celle du total depuis ${this.comparaison.annee} (${legendeTexte(this.habillageEcart())})` : mode ? mode.desc : S.colorMode]];
    if (S.entite) {
      const n = this.graph && this.graph.nodes[S.entite];
      lignes.push([S.isoler ? 'Zoom sur' : 'Bloc sélectionné', n ? n.label : S.entite]);
    }
    if (S.profession) { const pr = M.PROFESSIONS.find(x => x.id === S.profession); lignes.push(['Profession', pr ? pr.label : S.profession]); }
    return lignes;
  }
  exporterCsv = () => {
    const S = this.state, { modele, donnees } = this.props;
    const csv = construireCsv({ graphe: this.graph, modele, donnees, annee: this.anneeVue(), perimetre: S.perimetre, filtre: this.libelleFiltreVue(), comparaison: this.comparaison });
    telecharger(csv, this.nomFichier('csv'), 'text/csv;charset=utf-8');
  };
  // Classeur Excel : la bibliothèque est chargée au clic (src/interface/export-classeur.js).
  exporterClasseur = async () => {
    if (this.state.exportEnCours) return;
    this.setState({ exportEnCours: true, messageExport: 'Préparation du classeur…' });
    try {
      const S = this.state, M = this.props.modele, D = this.props.donnees;
      const feuilles = feuillesClasseur({
        graphe: this.graph, modele: M, donnees: D, annee: this.anneeVue(), perimetre: S.perimetre, filtre: this.libelleFiltreVue(), comparaison: this.comparaison,
        reglages: this.reglagesLisibles(), adresse: location.href, graphePourAnnee: a => grapheDeLaVue(M, S, a).graphe, date: new Date().toISOString().slice(0, 10),
      });
      const classeur = await construireClasseur(feuilles);
      telecharger(classeur, this.nomFichier('xlsx'), classeur.type);
      this.setState({ messageExport: null });
    } catch (erreur) {
      console.warn('Export du classeur impossible :', erreur);
      this.setState({ messageExport: 'Classeur impossible : la bibliothèque n’a pas pu être chargée (connexion nécessaire). Le CSV et le JSON restent disponibles.' });
    } finally {
      this.setState({ exportEnCours: false });
    }
  };
  // Jeu de données complet (JSON), indépendant de la vue : schéma dans docs/schema-export-json.md.
  exporterJson = () => {
    const D = this.props.donnees;
    telecharger(construireJson(D, new Date().toISOString().slice(0, 10)), `sankhealth-donnees-${D.site.version}.json`, 'application/json;charset=utf-8');
  };
  exporterImage = async format => {
    const svg = this.conteneur && this.conteneur.querySelector('svg');
    if (!svg || this.state.exportEnCours) return;
    this.setState({ exportEnCours: true });
    try {
      const S = this.state, P = this.palette(), site = this.props.donnees.site, D = this.props.donnees;
      const legende = S.perimetre === 'pathologies'
        ? `${ligneSourcesPathologies(D, this.anneeVue())} · ${location.href}`
        : `${ligneSources(D, 4).texte} (voir «\u00a0Sources et méthodes\u00a0»)\u00a0; découpage de travail estimé (nœuds hachurés) · ${location.href}`;
      const signature = `© ${D.textes.pied_de_page.signature} · version ${site.version} · mise à jour le ${dateLongue(site.mise_a_jour)} · licence CC BY-SA 4.0`;
      const image = await svgAutonome(svg, { titre: TITRE_SITE, sousTitre: this.descriptionVue(), legende, signature, fond: P.bg, encre: P.muted, encreTitre: P.ink });
      if (format === 'svg') telecharger(image.texte, this.nomFichier('svg'), 'image/svg+xml');
      else telecharger(await pngDepuisSvg(image, 2), this.nomFichier('png'), 'image/png');
    } catch (erreur) {
      console.warn('Export impossible :', erreur);
    } finally {
      this.setState({ exportEnCours: false });
    }
  };

  // ---- Impression (version 0.41.0) ----
  // « Enregistrer en PDF » passe par l'impression du navigateur. Pendant
  // l'impression, la page prend la palette claire (la feuille de style
  // d'impression masque les commandes) ; mode : « vue » (diagramme, bandeaux,
  // légende, sources) ou « fiche » (fiche du bloc sélectionné).
  imprimer = mode => {
    this.imprimeParBouton = true;
    this.setState({ impression: mode, menuPartager: false }, () => requestAnimationFrame(() => window.print()));
  };
  avantImpression = () => { if (!this.state.impression) this.setState({ impression: 'vue' }); };
  apresImpression = () => { this.imprimeParBouton = false; if (this.state.impression) this.setState({ impression: null }); };

  // ---- Intégration (version 0.41.0) ----
  // Adresse de la vue en mode intégrable, et sans (site complet).
  adresseVue(integre) {
    const q = ecrireEtat({ ...this.state, integre, panneau: null, parcours: null, etape: 0, selection: null }, this.props.modele);
    return location.origin + location.pathname + (q ? '?' + q : '');
  }
  codeIntegration() {
    const S = this.state, M = this.props.modele;
    const titre = `${TITRE_SITE} — ${M.PERIMETRES[S.perimetre].libelle} ${this.anneeVue()}`.replace(/"/g, '&quot;');
    return `<iframe src="${this.adresseVue(true)}" title="${titre}" width="100%" height="640" style="border:0" loading="lazy"></iframe>`;
  }
  copierCode = async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(this.codeIntegration()); ok = true; } catch { ok = false; }
    this.setState({ codeCopie: ok ? 'ok' : 'echec' });
    clearTimeout(this.minuterieCode);
    this.minuterieCode = setTimeout(() => this.setState({ codeCopie: null }), ok ? 2500 : 15000);
  };

  reinitialiser = () => this.setState({
    activeFin: null, activeGroup: null, perimetre: 'csbm', colorMode: 'neutre', detail: DETAIL_VIDE, profession: '',
    entite: null, isoler: false, detailler: false, modes: false, intermediaires: false, selection: null, panneau: null, comparer: null, periode: null, parcours: null, etape: 0,
    z: 1, px: 0, py: 0, yOver: {}, hoverNode: null, ficheDepliee: false,
  });

  // ---- Couleurs et opacités ----
  palette() {
    return this.state.theme === 'editorial' && !this.state.impression
      ? { ink: '#f3f1ea', muted: '#9aa7b3', halo: '#11161d', bg: '#10151c', accent: '#e0843b', surAccent: '#10151c' }
      : { ink: '#1c2530', muted: '#5c6773', halo: '#ffffff', bg: '#f4f2ec', accent: '#2f6f9f', surAccent: '#ffffff' };
  }
  nodeColor(n) {
    if (this.couleurs && this.couleurs[n.id]) return this.couleurs[n.id];
    const M = this.props.modele;
    if (n.kind === 'financeur') { const f = M.FINANCEURS.find(x => x.id === n.id); return f ? f.color : n.color || '#888'; }
    if (n.kind === 'dest' || n.kind === 'ecart') return (M.GROUPS[n.group] || {}).color || '#888';
    return n.color || (M.CATS[n.cat] || {}).color || '#888';
  }
  // Nœud mis en avant : survolé, sinon le bloc sélectionné, s'il est affiché.
  // Dans un zoom sans sélection, aucun : la vue ne montre que ses flux.
  enAvant() {
    const S = this.state;
    if (S.hoverNode) return S.hoverNode;
    const id = S.isoler ? S.selection : S.entite;
    return id && this.graph && this.graph.nodes[id] ? id : null;
  }
  // Série du montant d'un nœud pour l'infobulle de survol, mémorisée par
  // nœud tant que la vue (graphe, périmètre, détail, filtres) ne change pas.
  evolutionSurvol(id) {
    const cle = this.graph;
    if (!this.cacheSurvol || this.cacheSurvol.cle !== cle) this.cacheSurvol = { cle, par: {} };
    if (!(id in this.cacheSurvol.par)) {
      const ev = evolution(this.props.modele, this.state, id);
      this.cacheSurvol.par[id] = { serie: ev.serie, statut: ev.serie.length ? statutDeLaSerie(ev.serie) : null };
    }
    return this.cacheSurvol.par[id];
  }
  // Habillage des couleurs d'écart : celui de la palette du diagramme.
  habillageEcart() { return this.state.theme === 'editorial' && !this.state.impression ? 'sombre' : 'clair'; }
  // Comparaison d'années : la couleur d'un flux dit le sens de son écart, y
  // compris au survol ; l'aval est grisé (src/differentiel.js).
  classeEcart(l) { return this.comparaison && this.graph ? classeDuFlux(this.comparaison, this.graph, l) : null; }
  linkColor(l) {
    const S = this.state, h = this.enAvant();
    const classe = this.classeEcart(l);
    if (classe) return couleurClasse(classe, this.habillageEcart());
    // nœud mis en avant : tous ses flux prennent sa couleur
    // (vue « Pathologies », couleur par grand poste : le flux garde la sienne, l'opacité suffit)
    if (h && this.relie(l, h) && !(S.perimetre === 'pathologies' && S.colorMode === 'neutre')) return this.nodeColor(this.graph.nodes[h]);
    if (S.colorMode === 'amont') return this.nodeColor(this.graph.nodes[l.a]);
    if (S.colorMode === 'aval') return this.nodeColor(this.graph.nodes[l.b]);
    // vue « Pathologies » : couleur du grand poste du flux (réglage par défaut)
    if (S.perimetre === 'pathologies' && l.grand_poste && this.graph && this.graph.nodes['gp.' + l.grand_poste]) return this.nodeColor(this.graph.nodes['gp.' + l.grand_poste]);
    // vue filtrée : flux colorés par nœud aval, pour ressortir
    if (this.graph && this.graph.filtre) return this.nodeColor(this.graph.nodes[l.b]);
    return NEUTRE;
  }
  // Les filtres (financeur, destination, profession) ne sont plus des
  // estompages : la vue n'affiche que les flux filtrés, avec leurs montants
  // (src/filtres.js). Seule la mise en avant d'un nœud estompe le reste.
  linkOpacity(l) {
    const h = this.enAvant();
    const classe = this.classeEcart(l);
    if (classe) return h ? (this.relie(l, h) ? (classe === 'aval' ? 0.5 : 0.9) : 0.035) : OPACITE_ECART[classe];
    if (h) return this.relie(l, h) ? 0.9 : 0.035;
    return 0.72;
  }
  // Flux rattaché au nœud mis en avant : le touche, alimente un mode de
  // rémunération qui le touche (la colonne des modes ne coupe pas le chemin
  // des financeurs à l'offreur), ou part d'un intermédiaire qu'il alimente.
  relie(l, h) {
    if (l.a === h || l.b === h) return true;
    const G = this.graph, a = G && G.nodes[l.a], b = G && G.nodes[l.b];
    if (b && b.kind === 'mode' && G.nodes[h] && G.nodes[h].kind !== 'mode' && G.links.some(x => x.a === l.b && x.b === h)) return true;
    return !!(a && a.kind === 'interm' && G.links.some(x => x.a === h && x.b === l.a));
  }
  voisins(id) {
    if (!this.cacheVoisins || this.cacheVoisins.id !== id || this.cacheVoisins.g !== this.graph) {
      const s = new Set();
      if (this.graph) this.graph.links.forEach(l => { if (this.relie(l, id)) { s.add(l.a); s.add(l.b); } });
      this.cacheVoisins = { id, g: this.graph, s };
    }
    return this.cacheVoisins.s;
  }
  nodeDim(n) {
    const h = this.enAvant();
    if (h) return (n.id === h || this.voisins(h).has(n.id)) ? 1 : 0.14;
    return 1;
  }

  importationsDe(annee) {
    const M = this.props.modele;
    if (!(annee in this.importations)) this.importations[annee] = { valeur: M.importations(annee), fourchette: M.importationsFourchette(annee) };
    return this.importations[annee];
  }

  // ---- Rendu ----
  render() {
    const S = this.state, M = this.props.modele, D = this.props.donnees;
    const set = changes => () => this.setState(changes);
    const diagramme = rendreDiagramme(this);
    const g = this.graph;
    const Y = M.YEARS[S.year];
    const perim = M.PERIMETRES[S.perimetre];

    // Réglages
    const annees = Object.keys(M.YEARS).map(y => html`<${Puce} label=${y} actif=${String(S.year) === y} onClick=${set({ year: +y, yOver: {}, comparer: comparaisonPossible(M, S.perimetre, +y, S.comparer) ? S.comparer : null })} />`);
    const habillages = HABILLAGES.map(([k, l]) => html`<${Puce} label=${l} actif=${S.theme === k} onClick=${set({ theme: k })} />`);
    const couleurs = modesCouleur(S.perimetre).map(m => html`<${Puce} label=${m.label} actif=${S.colorMode === m.id} accent="var(--accent)" onClick=${set({ colorMode: m.id })} />`);
    const detailActif = S.perimetre === 'csbm';
    const details = DETAILS.map(([k, l]) => html`<${Puce} label=${l} actif=${detailActif && S.detail[k]} accent="var(--accent)" desactive=${!detailActif}
      onClick=${() => this.setState({ detail: { ...S.detail, [k]: !S.detail[k] }, yOver: {}, hoverNode: null })} />`);
    const pathos = S.perimetre === 'pathologies';
    const finInactif = S.perimetre === 'ondam' || pathos;
    const financeurs = FILTRES_FINANCEUR.map(([k, l]) => html`<${Puce} label=${l} actif=${!finInactif && S.activeFin === (k || null)}
      accent=${k ? (M.FINANCEURS.find(f => f.id === k) || {}).color : null} desactive=${finInactif} onClick=${() => this.filtrer('fin', { activeFin: k || null })} />`);
    const destInactif = S.perimetre !== 'csbm';
    const destinations = FILTRES_DESTINATION.map(([k, l]) => html`<${Puce} label=${l} actif=${!destInactif && S.activeGroup === (k || null)}
      accent=${k ? M.GROUPS[k].color : null} desactive=${destInactif} onClick=${() => this.filtrer('dest', { activeGroup: k || null })} />`);

    // Périmètres : les trois agrégats, avec leur montant, sont le sélecteur ;
    // depuis la version 0.46.0, une quatrième tuile ouvre la vue « Pathologies »
    // (total de la cartographie de l'année affichée)
    // Sous les trois agrégats : part du PIB et montant par habitant (lot 6,
    // version 0.47.0) ; chaque tuile a son bouton « i » (fenêtre explicative).
    const choixPerimetre = ['csbm', 'ondam', 'dcsi'].map(k => ({ id: k, libelle: M.PERIMETRES[k].libelle, value: fmt(Y[k]), sub: M.PERIMETRES[k].indicateur, ctx: ligneContexte(M, D, k, S.year) }));
    if (M.PATHOLOGIES) {
      const t = tuilePathologies(M, S.year);
      choixPerimetre.push({ id: 'pathologies', libelle: M.PERIMETRES.pathologies.libelle, value: fmt(t.valeur), sub: t.sous });
    }
    // Indicateurs
    const imports = this.importationsDe(S.year);
    const kpis = [
      { id: 'reste_a_charge', label: 'Reste à charge', value: (Y.fin.menages * 100).toFixed(1).replace('.', ',') + ESPACE + '%', sub: fmt(Y.csbm * Y.fin.menages) + ' · ménages' },
      { id: 'importations', label: 'Importations', value: '≈ ' + fmt(imports.valeur), sub: imports.fourchette ? 'Estimation : ' + fmtFourchette(imports.fourchette) : 'Sorties du territoire (estim.)' },
    ];

    // Bouton « i » d'une tuile : fenêtre explicative (src/interface/indicateur.js)
    const boutonInfo = (id, libelle) => S.integre ? null : html`<button type="button" class="hf-tuile-info" data-tuile=${id}
      aria-haspopup="dialog" aria-label=${`À propos : ${libelle}`} title=${`À propos : ${libelle} (définition, usages, champ, contexte)`}
      onClick=${() => this.setState({ panneau: 'info-' + id })}>i</button>`;

    // Bandeau de périmètre (hors CSBM) ; vue « Pathologies » : champ, année affichée et rapprochement, toujours visibles
    const bandeau = pathos ? bandeauPathologies(M, D, S.year)
      : S.perimetre !== 'csbm'
        ? { titre: perim.libelle + ' — ' + perim.nom_complet, note: gabarit(perim.note, { montant: fmt(Y[S.perimetre]), annee: S.year }) }
        : null;
    const dePerim = pathos ? PART_PATHOLOGIES : dePerimetre(perim.libelle);

    // Infobulle de survol
    let infobulle = null;
    if (S.hoverNode && g && g.nodes[S.hoverNode]) {
      const n = g.nodes[S.hoverNode];
      const selectionne = blocSelectionne(S) === n.id, zoom = zoomUtile(M, S, g, n.id);
      const geste = selectionne
        ? (zoom ? (this.survolTactile ? 'touchez à nouveau pour zoomer' : 'cliquez à nouveau pour zoomer') : 'sélectionné')
        : (this.survolTactile ? 'touchez pour sélectionner' : 'cliquez pour sélectionner' + (zoom ? ', double-cliquez pour zoomer' : ''));
      // série du montant au survol (financeurs, modes et offreurs seulement : jamais l'aval)
      const ev = evolutionMontree(n) ? this.evolutionSurvol(n.id) : null;
      infobulle = {
        nom: n.label, montant: fmt(n.value), part: '· ' + pct(n.value, g.totalPerimetre) + ' ' + dePerim + ' · ' + geste,
        serie: ev && ev.serie.length > 1 ? ev : null,
      };
    }

    // Légende de la vue affichée : repliée par défaut (les nœuds sont libellés
    // sur le diagramme), le symbole des estimations restant toujours visible
    const pastille = c => html`<span class="pastille" style=${{ background: c }}></span>`;
    const mode = modesCouleur(S.perimetre).find(m => m.id === S.colorMode);
    const legende = g ? legendeDeLaVue(g, M, S.perimetre) : { sections: [], estimation: false, ecart: false };
    const legendeOuverte = !!S.legendeOuverte;

    // Entité choisie (vue d'entité) et filtres actifs
    const vue = this.vue;
    // nœud de l'entité avant filtre (ou somme de ses descendants quand elle est détaillée)
    const nEntite = S.entite && vue ? vue.entite : null;
    // fiche : celle du bloc sélectionné (dans le zoom, sinon l'entité), à
    // défaut celle du bloc du dernier filtre choisi ; elle suit la sélection
    const idSel = idFiche(S);
    const filtreFiche = vue ? this.filtreDeLaFiche() : null;
    const idF = idSel || (filtreFiche ? filtreFiche.id : null);
    const fiche = !S.integre && idF && (nEntite || estPerimetre(idF) || estOrganisme(idF) || filtreFiche) ? contenuFiche(this, idF) : null;
    const filtres = vue ? filtresActifs(M, S) : null;
    const libFiltre = vue && vue.filtre ? libelleFiltres(M, filtres, nEntite ? nEntite.label : S.entite) : '';
    // montants obtenus au prorata (une partie seulement d'un flux d'origine)
    const aval = vue && vue.filtre && vue.graphe.links.some(l => l.part < 1 - 1e-9);
    // zoom : le fil d'Ariane tient lieu de bandeau de filtre
    const isole = !!(nEntite && filtres && filtres.entite);
    // fil d'Ariane : chemin du bloc choisi (du bloc zoomé, puis la sélection
    // intérieure), suivi du seul montant et du statut de la fiche
    const chemin = nEntite ? cheminAffiche(M, S.entite, g, S.perimetre) : [];
    const interieure = isole && S.selection && fiche ? { id: S.selection, libelle: fiche.titre } : null;
    const selId = blocSelectionne(S);
    const nSel = selId && g ? g.nodes[selId] || null : null;
    const zoomSel = !!selId && zoomUtile(M, S, g, selId);
    // annonce aux lecteurs d'écran : le focus reste sur le bloc sélectionné
    const annonce = nSel ? `« ${nSel.label} » sélectionné${zoomSel ? ' ; Entrée à nouveau pour zoomer' : ''}.` : '';
    const montantAriane = fiche ? fiche.montant : nEntite ? fmt(nEntite.value) : '';
    const statutAriane = fiche ? fiche.statut : nEntite && nEntite.prov ? nEntite.prov.statut : 'estime';
    const ficheRepliee = !!fiche && !S.ficheDepliee && !S.impression;
    const site = D.site, pied = D.textes.pied_de_page;

    // Étiquettes des filtres actifs (volet replié ou non) : un clic les retire
    const etiquettes = [];
    if (filtres && filtres.financeur) etiquettes.push({ cle: 'fin', lib: 'Financeur : ' + (FILTRES_FINANCEUR.find(f => f[0] === filtres.financeur) || [])[1], retirer: RETRAIT_FILTRE.fin });
    if (filtres && filtres.famille) etiquettes.push({ cle: 'dest', lib: 'Destination : ' + (FILTRES_DESTINATION.find(f => f[0] === filtres.famille) || [])[1], retirer: RETRAIT_FILTRE.dest });
    if (filtres && filtres.profession) etiquettes.push({ cle: 'prof', lib: 'Profession : ' + filtres.profession.label, retirer: RETRAIT_FILTRE.prof });
    if (S.comparer != null) etiquettes.push({ cle: 'comp', lib: 'Comparé à ' + S.comparer, retirer: { comparer: null } });
    // réglages de chaque volet qui diffèrent de la vue par défaut
    const nFiltres = etiquettes.filter(e => e.cle !== 'comp').length;
    const nAffichage = (S.comparer != null ? 1 : 0) + (S.colorMode !== 'neutre' ? 1 : 0) + (detailActif ? DETAILS.filter(([k]) => S.detail[k]).length : 0);
    const pluriel = n => (n > 1 ? 's' : '');
    // bouton d'un volet : libellé, nombre de réglages modifiés
    const replier = (cle, id, libelle, n, compte) => html`<button type="button" class="hf-outil hf-replier" aria-expanded=${S[cle] ? 'true' : 'false'} aria-controls=${id}
      onClick=${() => this.setState({ [cle]: !S[cle] })}>
      <span aria-hidden="true">${S[cle] ? '▾' : '▸'}</span> ${libelle}${n ? html` <span class="hf-compte" aria-hidden="true">${n}</span><span class="hf-invisible"> (${compte})</span>` : null}
    </button>`;
    // commande mise en évidence par l'étape de la démo (puis, à « Explorer », par sa suite)
    const etapeDemo = etapeDeLaDemo(this);
    const repere = etapeDemo ? (S.repereSuite && etapeDemo.puis ? etapeDemo.puis : etapeDemo.cible) || null : null;
    const classes = 'hf-root' + (S.presentation ? ' presentation' : '') + (S.parcours && !S.integre ? ' avec-parcours' : '') + (fiche ? ' avec-fiche' : '') + (ficheRepliee ? ' fiche-repliee' : '') + (S.integre ? ' integre' : '') + (S.impression ? ' impression impression-' + S.impression : '');
    const adresseComplete = S.integre ? this.adresseVue(false) : null;

    return html`<div class=${classes} data-style=${S.impression ? 'sobre' : S.theme} ref=${this.refRacine}>
      <a class="hf-evitement" href="#hf-diagramme" onClick=${this.allerAuDiagramme}>Aller au diagramme</a>
      <header class="hf-entete">
        <div class="hf-titre">
          <h1>Les flux financiers de la santé en France</h1>
          <p class="chapo">Qui paie, qui est payé, où va l’argent. Survolez un nœud pour ses montants ; cliquez pour sa fiche, à nouveau pour zoomer. <a href="lisez-moi.html">Comment lire ce diagramme</a>.</p>
        </div>
        <div class="hf-entrees">
          <button type="button" class="hf-outil hf-explorer-bouton" aria-keyshortcuts="/" title="Explorer et rechercher (touche /)" onClick=${set({ panneau: 'explorer' })}>Explorer</button>
          <button type="button" class="hf-outil hf-demo-bouton" title="L’outil en quelques vues commentées" onClick=${() => lancerDemo(this)}>Démo</button>
        </div>
      </header>

      <section class="hf-indicateurs" aria-label="Périmètre, indicateurs clés et année">
        <div class="hf-perimetres" role="group" aria-label="Périmètre">
          ${choixPerimetre.map(k => html`<div class=${'hf-indicateur choix' + (S.perimetre === k.id ? ' actif' : '') + (k.ctx ? ' avec-contexte' : '')} key=${k.id}>
            <div class="libelle"><button type="button" class="hf-puce hf-choix" aria-pressed=${S.perimetre === k.id ? 'true' : 'false'} aria-describedby=${'hf-ind-' + k.id} onClick=${() => this.choisirPerimetre(k.id)}>${k.libelle}</button>${boutonInfo(k.id, k.libelle)}</div>
            <div id=${'hf-ind-' + k.id}>
              <div class="valeur hf-num">${k.value}</div>
              <div class="detail">${k.sub}</div>
              ${k.ctx ? html`<div class="detail hf-contexte hf-num" title=${k.ctx.titre}><span>${k.ctx.pib}</span><span>${k.ctx.habitant}</span><span class="hf-invisible"> (calculé${k.ctx.provisoire ? ', données provisoires' : ''})</span></div>` : null}
            </div>
          </div>`)}
        </div>
        ${kpis.map(k => html`<div class="hf-indicateur" key=${k.id}>
          <div class="libelle"><span>${k.label}</span>${boutonInfo(k.id, k.label)}</div>
          <div class="valeur hf-num">${k.value}</div>
          <div class="detail">${k.sub}</div>
        </div>`)}
        <div class="hf-annees" role="group" aria-labelledby="hf-titre-annee">
          <div class="libelle" id="hf-titre-annee">Année</div>
          <div class="hf-puces">${annees}</div>
          <div class="reglage-note">${pathos && bandeau.decalee ? `Pathologies : ${bandeau.annee}` : Y.provisoire ? `Données ${S.year} provisoires` : ESPACE}</div>
        </div>
      </section>

      <main class="hf-principal">
        <div class="hf-impression-entete" aria-hidden="true">
          <h2>${TITRE_SITE}</h2>
          <p>${this.descriptionVue()}${S.impression === 'fiche' ? ' · fiche d’un bloc' : ''}</p>
        </div>
        <div class="hf-outils">
          <span class="hf-titre-presentation">${perim.libelle} ${S.year} · Les flux financiers de la santé en France</span>
          ${replier('voletAffichage', 'hf-affichage', 'Affichage', nAffichage, `${nAffichage} réglage${pluriel(nAffichage)} modifié${pluriel(nAffichage)}`)}
          ${replier('voletFiltres', 'hf-filtres', 'Filtres', nFiltres, `${nFiltres} filtre${pluriel(nFiltres)} actif${pluriel(nFiltres)}`)}
          ${etiquettes.map(e => html`<button type="button" class="hf-etiquette" key=${e.cle} title="Retirer" onClick=${() => this.setState({ ...e.retirer, hoverNode: null })}>
            <span class="hf-invisible">Retirer : </span>${e.lib} <span aria-hidden="true">×</span>
          </button>`)}
          <button type="button" class="hf-reinitialiser" onClick=${this.reinitialiser}>↺ Réinitialiser</button>
          <div class="hf-outils-fin">
            <button type="button" class="hf-outil" onClick=${set({ panneau: 'tableau' })}>Tableau des flux</button>
            <div class="hf-menu">
              <button type="button" class="hf-outil hf-menu-bouton" aria-expanded=${S.menuPartager ? 'true' : 'false'} aria-controls="hf-menu-partager"
                onClick=${() => this.setState({ menuPartager: !S.menuPartager })}>Partager <span aria-hidden="true">▾</span></button>
              <div class="hf-menu-liste" id="hf-menu-partager" role="group" aria-label="Partager, exporter, présenter" hidden=${!S.menuPartager}>
                <button type="button" class="hf-outil" onClick=${this.copierLien} title="Copier l’adresse de la vue affichée">${S.lienCopie === 'ok' ? 'Lien copié' : 'Copier le lien'}</button>
                ${S.lienCopie === 'echec' ? html`<input class="hf-lien-copie" readonly value=${location.href} aria-label="Adresse de la vue à copier" onFocus=${e => e.target.select()} />` : null}
                <button type="button" class="hf-outil" disabled=${S.exportEnCours} onClick=${() => this.exporterImage('svg')}>Exporter l’image en SVG</button>
                <button type="button" class="hf-outil" disabled=${S.exportEnCours} onClick=${() => this.exporterImage('png')}>Exporter l’image en PNG</button>
                <button type="button" class="hf-outil" onClick=${this.exporterCsv}>Exporter les données en CSV</button>
                <button type="button" class="hf-outil" disabled=${S.exportEnCours} onClick=${this.exporterClasseur} title="Classeur à onglets : flux, nœuds, séries, sources, écarts, Lisez-moi">Exporter la vue en classeur Excel</button>
                <button type="button" class="hf-outil" onClick=${this.exporterJson} title="Jeu de données complet, avec statut, source et date de contrôle de chaque chiffre">Exporter le jeu de données en JSON</button>
                <button type="button" class="hf-outil" onClick=${() => this.imprimer('vue')} title="Diagramme, bandeaux, légende et sources ; « Enregistrer en PDF » dans la fenêtre d’impression">Imprimer la vue</button>
                <button type="button" class="hf-outil" onClick=${this.copierCode} title="Code <iframe> du diagramme seul, dans la vue affichée">${S.codeCopie === 'ok' ? 'Code copié' : 'Copier le code d’intégration'}</button>
                ${S.codeCopie === 'echec' ? html`<textarea class="hf-lien-copie" readonly rows="4" aria-label="Code d’intégration à copier" onFocus=${e => e.target.select()}>${this.codeIntegration()}</textarea>` : null}
                ${S.messageExport ? html`<p class="hf-message-export" role="status">${S.messageExport}</p>` : null}
                <button type="button" class="hf-outil" aria-keyshortcuts="P" title="Touche P ; Échap pour sortir" onClick=${() => this.basculerPresentation(true)}>Mode présentation</button>
              </div>
            </div>
            <div class="hf-outils-groupe hf-zoom" role="group" aria-label="Zoom">
              <button type="button" class="hf-outil" aria-label="Zoom arrière" onClick=${() => this.zoomer(1 / 1.25)}>−</button>
              <button type="button" class="hf-outil" aria-label="Zoom avant" onClick=${() => this.zoomer(1.25)}>+</button>
              <button type="button" class="hf-outil" aria-label="Recentrer le diagramme" onClick=${this.recentrer}>⟲</button>
            </div>
            <button type="button" class="hf-outil hf-aide-bouton" aria-label="Aide : gestes et raccourcis" onClick=${set({ panneau: 'aide' })}>?</button>
            ${S.presentation ? html`<button type="button" class="hf-outil hf-presentation" aria-pressed="true" onClick=${() => this.basculerPresentation(false)}>Quitter la présentation</button>` : null}
          </div>
        </div>

        <section class="hf-reglages" id="hf-affichage" aria-label="Affichage" hidden=${!S.voletAffichage}>
          <div class="hf-barre">
            <${Groupe} id="hf-g-details" titre="Détails">${details}<//>
            <${Groupe} id="hf-g-couleurs" titre="Couleurs" classe="retour">${couleurs}<//>
            <div class="hf-groupe">
              <label class="hf-groupe-titre" for="hf-comparer">Comparer à</label>
              <select class="hf-select" id="hf-comparer" value=${S.comparer == null ? '' : String(S.comparer)} onChange=${e => this.setState({ comparer: e.target.value ? +e.target.value : null })}>
                <option value="">aucune année</option>
                ${(pathos ? M.PATHOLOGIES.annees().map(String) : Object.keys(M.YEARS)).filter(y => +y !== +this.anneeVue()).map(y => html`<option value=${y}>${y}</option>`)}
              </select>
            </div>
            <${Groupe} id="hf-g-style" titre="Style">${habillages}<//>
          </div>
        </section>
        <section class="hf-reglages" id="hf-filtres" aria-label="Filtres" hidden=${!S.voletFiltres}>
          <div class="hf-barre filtres">
            <${Groupe} id="hf-g-financeur" titre="Financeur" classe="retour">${financeurs}<//>
            <${Groupe} id="hf-g-destination" titre="Destination" classe="retour">${destinations}<//>
            <div class="hf-groupe">
              <label class="hf-groupe-titre" for="hf-profession">Profession</label>
              <select class="hf-select" id="hf-profession" value=${S.profession} disabled=${pathos} onChange=${e => this.filtrer('prof', { profession: e.target.value })}>
                <option value="">Toutes les professions</option>
                ${M.PROFESSIONS.map(p => html`<option value=${p.id}>${p.label}</option>`)}
              </select>
            </div>
          </div>
        </section>

        ${bandeau ? html`<div class=${'hf-bandeau' + (pathos ? ' hf-champ' : '')} data-bandeau=${pathos ? 'pathologies' : null}><strong>${bandeau.titre}</strong> · ${bandeau.note}
          ${bandeau.decalage ? html` <strong class="hf-decalage" role="status">${bandeau.decalage}</strong>` : null}
          ${bandeau.rapprochement ? html`<span class="hf-rapprochement"> ${bandeau.rapprochement} <span class="hf-statut calcule">Calculé</span></span>` : null}</div>` : null}

        ${vue && vue.filtre && !isole ? html`<div class="hf-bandeau hf-filtre" role="status">
          <strong>Vue filtrée</strong> (${libFiltre}) : <span class="hf-num">${fmt(g ? g.total : 0)}</span>, soit ${pct(g ? g.total : 0, g ? g.totalPerimetre : 1)} ${dePerim} ${this.anneeVue()}${aval ? html` <span class="hf-statut calcule" title=${PRORATA}>Calculé</span>` : null}.
        </div>` : null}
        ${this.comparaison ? html`<div class="hf-bandeau hf-comparaison" role="status">
          <strong>Comparaison ${this.comparaison.annee} → ${this.anneeVue()}</strong> : ${fmt(this.graph.total)} contre ${fmt(this.comparaison.total.ref)}${this.comparaison.total.pct != null ? html` (<span class="hf-num">${fmtEcart(this.comparaison.total.ecart)}, ${pctEcart(this.comparaison.total.pct)}</span>)` : null} ; écart de chaque nœud entre parenthèses, dans le tableau des flux, la fiche et l’export CSV.
          <span class="hf-statut calcule">Calculé</span> ${pathos ? `Écarts en euros courants (sans correction de l’inflation) entre ${this.comparaison.annee} et ${this.anneeVue()}, série d’une même version de la cartographie des pathologies.` : limitesComparaison(M, D, this.comparaison, S.year)}
          <ul class="hf-legende-ecart" aria-label=${`Couleur des flux : écart avec ${this.comparaison.annee}`}>
            ${['plus', 'moins', 'comme', 'aval'].map(c => html`<li data-classe=${c}><span class="hf-trait-ecart" aria-hidden="true" style=${{ background: couleurClasse(c, this.habillageEcart()), opacity: OPACITE_ECART[c] }}></span>${LIBELLES_ECART[c]}</li>`)}
          </ul>
        </div>` : null}
        ${nEntite ? html`<div class=${'hf-bandeau hf-entite' + (isole ? ' isole' : '')}>
          <nav class="hf-ariane" aria-label=${isole ? 'Niveaux de zoom' : 'Bloc sélectionné'}>
            <ol>
              <li><button type="button" class="hf-lien" title="Revenir au diagramme complet, sans sélection" onClick=${this.vueEnsemble}>Vue d’ensemble</button></li>
              ${chemin.map((c, i) => i < chemin.length - 1
                ? html`<li key=${c.id}><button type="button" class="hf-lien" title=${(isole ? 'Remonter à « ' : 'Sélectionner « ') + c.libelle + ' »'} onClick=${() => (isole ? this.remonter(c.id) : this.selectionner(c.id))}>${c.libelle}</button></li>`
                : interieure
                  ? html`<li key=${c.id}><button type="button" class="hf-lien" title=${'Revenir au zoom sur « ' + c.libelle + ' », sans sélection'} onClick=${this.deselectionner}>${c.libelle}</button></li>`
                  : html`<li key=${c.id} aria-current="location">${c.libelle}</li>`)}
              ${interieure ? html`<li key=${'sel-' + interieure.id} aria-current="location">${interieure.libelle}</li>` : null}
            </ol>
          </nav>
          <span class="hf-ariane-montant" role="status"> : <span class="hf-num">${montantAriane}</span> <span class=${'hf-statut ' + statutAriane}>${LIBELLES_STATUT[statutAriane]}</span></span>
        </div>` : null}

        <div class="hf-scene" onDblClick=${this.onDblClick}>
          <div class="hf-diagramme" id="hf-diagramme" tabindex="-1" ref=${this.refConteneur} onPointerDownCapture=${this.onPointerCapture} style=${{ '--rapport': `${this.taille().W} / ${this.taille().H}` }}>
            ${diagramme}
            ${(() => { const t = this.taille(); return t.Vw < t.W - 1 && S.px === 0 && S.py === 0 && S.z === 1 && !S.integre && !S.impression ? html`<p class="hf-indice-glisser" aria-hidden="true">Faites glisser pour voir la suite du diagramme →</p>` : null; })()}
            ${infobulle ? html`<div class="hf-infobulle">
              <div class="nom">${infobulle.nom}</div>
              <div class="hf-num"><span class="montant">${infobulle.montant}</span> <span class="part">${infobulle.part}</span></div>
              ${infobulle.serie ? html`<${Courbe} serie=${infobulle.serie.serie} statut=${infobulle.serie.statut} />
                <div class="part" data-evolution-survol="">Évolution ${infobulle.serie.serie[0].annee}-${infobulle.serie.serie.at(-1).annee}, euros courants · ${LIBELLES_STATUT[infobulle.serie.statut]}</div>` : null}
            </div>` : null}
          </div>
          ${S.parcours || fiche ? html`<div class=${'hf-cote' + (S.parcours && fiche ? ' double' : '')}>
            ${S.parcours ? html`<${CarteParcours} app=${this} />` : null}
            <${Fiche} fiche=${fiche} fermer=${this.fermerFiche} app=${this} retour=${precedent(this.pile) && !vueEnsemble(precedent(this.pile)) ? { libelle: this.libelleCran(precedent(this.pile)), action: this.retour } : null}
              filtre=${filtreFiche ? filtreFiche.cle : null} repliee=${ficheRepliee} deplier=${() => this.setState({ ficheDepliee: !S.ficheDepliee })} />
          </div>` : null}
        </div>
        <p class="hf-aide hf-invisible" id="hf-diagramme-aide">${D.textes.aide_diagramme}</p>
        <p class="hf-invisible" role="status">${annonce}</p>

        <section class=${'hf-legende' + (legendeOuverte ? ' ouverte' : '')} aria-label="Légende et sources">
          <div class="hf-legende-tete">
            <button type="button" class="hf-legende-bouton" aria-expanded=${legendeOuverte ? 'true' : 'false'} aria-controls="hf-legende-detail"
              onClick=${() => this.setState({ legendeOuverte: !legendeOuverte })}><span aria-hidden="true">${legendeOuverte ? '▾' : '▸'}</span> Légende et sources</button>
            <span class="titre">${this.comparaison ? `Couleur des flux = croissance du flux comparée à celle du total depuis ${this.comparaison.annee} (plus vite, moins vite, comme l’ensemble ; aval grisé)` : mode ? mode.desc : 'Couleur des nœuds'}.</span>
            ${legende.estimation ? html`<span class="element"><span class="hachures"></span>estimation</span>` : null}
            ${legende.ecart ? html`<span class="element"><span class="hachures ecart"></span>${S.perimetre === 'ondam' ? 'écart non réparti' : 'écart de répartition'}</span>` : null}
            <span class="hf-sources">${pathos ? ligneSourcesPathologies(D, this.anneeVue()) : this.ligneDesSources || (this.ligneDesSources = ligneSources(D).texte)}\u00a0; détail\u00a0: <a href="sources-et-methodes.html">Sources et méthodes</a>.</span>
          </div>
          <div class="hf-legende-detail" id="hf-legende-detail" hidden=${!legendeOuverte && !S.impression}>
            ${legende.sections.map(sec => html`<div class="section" key=${sec.id}>
              <span class="section-titre">${sec.titre} :</span>
              <span class="elements">${sec.elements.map(e => html`<span class="element">${pastille(e.couleur)}${e.libelle}</span>`)}</span>
            </div>`)}
            <p class="methodo">${this.noteMethodologique()}</p>
          </div>
        </section>
      </main>

      <div class="hf-impression-pied" aria-hidden="true">
        <p>${S.perimetre === 'pathologies' ? ligneSourcesPathologies(D, this.anneeVue()) + ' (voir «\u00a0Sources et méthodes\u00a0»).' : `${ligneSources(D, 4).texte} (voir «\u00a0Sources et méthodes\u00a0»)\u00a0; découpage de travail estimé (nœuds hachurés).`}</p>
        <p>${citer(site)} · adresse de la vue : ${location.href}</p>
      </div>
      ${S.integre ? html`<footer class="hf-integre-pied">
        <span class="titre">${TITRE_SITE} · ${perim.libelle} ${S.year}</span>
        <a href=${adresseComplete} target="_blank" rel="noopener">Voir le site complet</a>
        <span class="citation">Citation : ${citer(site)}.</span>
      </footer>` : null}

      <footer class="hf-pied">
        <span class="signature">${pied.signature}</span>
        <nav class="hf-doc" aria-label="Documentation">
          <a href="lisez-moi.html">Lisez-moi</a><a href="guide.html">Guide</a><a href="sources-et-methodes.html">Sources et méthodes</a><a href="limites.html">Limites</a><a href="ecarts.html">Écarts et incohérences</a><a href="versions.html">Versions</a><a href=${'retours.html' + (ecrireEtat(S, M) ? '?depuis=' + encodeURIComponent(ecrireEtat(S, M)) : '')}>Retours</a><a href="a-propos.html">À propos</a>
        </nav>
        <span class="infos">
          <span>Version ${site.version}</span>
          <span>Mise à jour : ${dateLongue(site.mise_a_jour)}</span>
          <button type="button" class="hf-lien prototype" title="Limites de cette version" onClick=${set({ panneau: 'limites' })}>${pied.prototype}</button>
        </span>
      </footer>

      ${!S.integre && S.panneau === 'limites' ? html`<${Limites} textes=${D.textes} fermer=${this.fermer} />` : null}
      ${!S.integre && tuileDuPanneau(S.panneau) ? html`<${FenetreIndicateur} app=${this} fermer=${this.fermer} />` : null}
      ${!S.integre && S.panneau === 'aide' ? html`<${Aide} textes=${D.textes} fermer=${this.fermer} />` : null}
      ${!S.integre && S.panneau === 'tableau' ? html`<${TableauFlux} app=${this} fermer=${this.fermer} />` : null}
      ${!S.integre && S.panneau === 'explorer' ? html`<${Explorer} app=${this} fermer=${this.fermer} />` : null}
      ${!S.integre && colonneDuPanneau(S.panneau) ? html`<${FenetreColonne} app=${this} fermer=${this.fermer} />` : null}
      ${repere && !S.integre ? html`<${Repere} cible=${repere} />` : null}
    </div>`;
  }
}
