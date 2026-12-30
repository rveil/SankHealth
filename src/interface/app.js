// Application : état, interactions (pointeurs, molette, clavier), navigation
// par zoom, couleurs, et assemblage des parties de la page : en-tête et
// bandeau (entete.js), barre d'outils et « Partager » (outils.js,
// partager.js), filtres (filtres-barre.js), zone du diagramme (zone-diagramme.js),
// pied (pied.js), fenêtres. L'adresse et l'historique (adresse.js), la pile
// de navigation (pile.js) et les transitions (transitions.js) ont leur module.
//
// Trois niveaux de commandes : toujours visibles (périmètre, année, Vidéo,
// Démo, Thèmes, Explorer), volet replié (détail, couleurs, filtres, comparaison, style), menu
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
import { contenuFiche, dePerimetre, agrandie, Fiche } from './fiche.js';
import { definirContexteExport } from './exporter.js';
import { Limites } from './limites.js';
import { FenetreIndicateur, ONGLETS_INFO } from './indicateur.js';
import { PageCartes } from './page-cartes.js';
import { tuileDuPanneau } from '../contexte.js';
import { Explorer } from './explorer.js';
import { Repere, CarteParcours, finDeLecture, quitterLecture, avancer, lectureCourante, etapeDeLaDemo, fenetreFlottante, ouverturesDeLEtat, FenetreParcours } from './parcours.js';
import { FenetreVideo } from './video.js';
import { Aide } from './aide.js';
import { Entete, Bandeau } from './entete.js';
import { descriptionVue } from './partager.js';
import { BarreOutils } from './outils.js';
import { Pied } from './pied.js';
import { transitionZoom, transitionFondu } from './transitions.js';
import { BandeauPerimetre, SousTitrePerimetre, BandeauVue, BandeauComparaison, BandeConsigne, Scene, Legende } from './zone-diagramme.js';
import { suivreLaPile, appliquerCran } from './pile.js';
import { etatDeLAdresse, restaurerLAdresse, completerLAdresse, suivreLAdresse } from './adresse.js';
import { FenetreColonne } from './arborescence.js';
import { NEUTRE } from './couleurs.js';
import { palette as paletteDuStyle, couleurDuStyle, neutreDuStyle, opaciteDuStyle, habillageDuStyle } from './styles-dessin.js';
import { fmt, pctEcart } from '../format.js';
import { gabarit } from '../donnees.js';
import { comparaisonPossible, estVueAPart, perimetreDuBloc, anneeDesDonnees, estMembre, detaillable, estMode, modesPossibles, estIntermediaire, secteursPossibles, estBandeSecteur } from '../etat.js';
import {
  VUE_ENSEMBLE, blocSelectionne, dejaZoome, idFiche, etatSelection, etatModes, cibleModes, modesAffiches, intermediairesAffiches, etatIntermediaires,
  cibleIntermediaires, etatIntermediairesDe, etatZoom, cheminDe, etatRemonter, etatClicVide, etatOuverture, etatFermeture, blocDesFiltres, zoomUtile, etatSecteurs,
} from '../navigation.js';
import { filtresActifs, bascules, libelleNoeudFiltre } from '../vue.js';
import { listeFiltresVue } from '../filtres-vues.js';
import { estPerimetre } from '../perspective.js';
import { estOrganisme } from '../organismes.js';
import { colonneDuPanneau } from '../arborescences.js';
import { classeDuFlux, couleurClasse, OPACITE as OPACITE_ECART } from '../differentiel.js';
import { TITRE as TITRE_SITE } from '../documentation/citation.js';
import { bandeauPathologies, PART_DE as PART_PATHOLOGIES } from '../pathologies-vue.js';
import { bandeauEtablissements, PART_DE as PART_ETABLISSEMENTS } from '../etablissements-vue.js';
import { bandeauProfessions } from '../professions-vue.js';

const DETAIL_VIDE = { fin: false, off: false, dest: false };
// Mode présentation : les textes du diagramme sont agrandis de ce facteur.
const AGRANDISSEMENT = 1.35;
const ECHELLE_MIN = 700 / 900; // largeur utile minimale du dessin : 700 px (900 unités)
const ZOOM_MIN = 0.4, ZOOM_MAX = 4;
const borner = z => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));
const SAISIE = /^(INPUT|SELECT|TEXTAREA)$/;

export class App extends Component {
  constructor(props) {
    super(props);
    // exports de chaque graphique et tableau (version 0.98) : données du site, vue affichée, fiche ouverte
    definirContexteExport(() => ({ donnees: this.props.donnees, contexte: this.contexteExport(), fiche: this.ficheCourante ? { titre: this.ficheCourante.titre, vue: this.ficheCourante.vueExport || this.vueCourte(), sources: (this.ficheCourante.sources || []).map(s => s.id) } : null }));
    // État initial : celui de l'adresse (lot 3), vue par défaut sinon.
    const adresse = etatDeLAdresse(this);
    this.state = {
      Wc: 1400, Hc: 720, marge: 24,
      ...adresse,
      hoverNode: null,
      filtresOuverts: false, commandesPresentation: false, menuPartager: false, telephone: typeof matchMedia === 'function' && matchMedia('(max-width: 767px)').matches, ficheDepliee: false, ongletFiche: 'essentiel', ...ouverturesDeLEtat(props.donnees, adresse), panneauBande: null, presentation: false, exportEnCours: false, lienCopie: null, codeCopie: null, impression: null, infoEntiere: false,
      z: 1, px: 0, py: 0, yOver: {},
    };
    this.importations = {};
    this.pointeurs = new Map();
    // pile de navigation (src/interface/pile.js), en mémoire seulement
    this.pile = [];
  }
  // Avant chaque rendu : la pile suit les changements de cran (src/interface/pile.js).
  componentWillUpdate(props, suivant) { suivreLaPile(this, suivant); }

  // ---- État dans l'adresse (src/interface/adresse.js) ----
  onAdresse = () => restaurerLAdresse(this);
  componentDidUpdate(prevProps, prevState) {
    this.apresRendu();
    this.annoncerVue(prevState);
    if (this.ancrage) this.garderVisible(this.ancrage);
    // couleurs d'écart rendues avec la palette de repli : relues dans le style affiché
    if (this.ecartProvisoire) { this.ecartProvisoire = false; this.forceUpdate(); }
    // changement de niveau de zoom : survol suspendu sur le bloc où le pointeur a atterri
    const niveau = s => (s.isoler && s.entite ? s.entite : null);
    if (niveau(prevState) !== niveau(this.state)) this.suspendreSurvol();
    suivreLAdresse(this, prevState);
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
    // (de même pour le périmètre « Établissements », version 0.90)
    const aPart = perimetreDuBloc(this.props.modele, id);
    const perimetre = aPart ? { perimetre: aPart } : estVueAPart(changes.perimetre || S.perimetre) ? { perimetre: 'csbm' } : {};
    // la case des secteurs ne reste cochée que pour une bande (zoom de son bloc, par secteur)
    this.setState({ secteurs: false, ...etatOuverture(this.props.modele, id), ficheDepliee: true, hoverNode: null, yOver: {}, z: 1, px: 0, py: 0, ...changes, ...perimetre });
  };
  // État d'une entrée d'« Explorer » (entité, question de profession…).
  ouvrirEtat = etat => {
    this.focusPanneau = !!etat.entite;
    if (etat.activeOff) this.dernierFiltre = 'off';
    this.setState({ activeFin: null, activeOff: null, activeGroup: null, filtresVue: {}, ...etat, ...(etat.entite ? { ficheDepliee: true } : {}), hoverNode: null, yOver: {}, z: 1, px: 0, py: 0 });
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
    if (sortie) transitionZoom(this, null, false);
    // version 0.80.0 (revue d'ergonomie, M9) : le focus revient au bloc de la fiche, s'il est dessiné ;
    // sinon au diagramme (jamais à un élément sans rôle)
    const id = idFiche(S);
    const focusApres = () => requestAnimationFrame(() => {
      if (!this.conteneur || (document.activeElement && document.activeElement !== document.body && !document.activeElement.closest('#hf-panneau-fiche') && document.contains(document.activeElement))) return;
      const n = id && this.conteneur.querySelector(`[data-noeud="${CSS.escape(id)}"]`);
      (n || this.conteneur).focus({ preventScroll: true });
    });
    this.setState({ ...e, hoverNode: null, ...(sortie ? { yOver: {}, z: 1, px: 0, py: 0 } : {}) }, focusApres);
  };
  // Zoomer sur un bloc : ses flux seuls et sa décomposition par défaut.
  zoomerSur = (id, { clavier = false } = {}) => {
    const S = this.state, M = this.props.modele;
    if (!zoomUtile(M, S, this.graph, id)) return;
    const n = this.graph && this.graph.nodes[id];
    transitionZoom(this, id, true);
    if (clavier) this.focusApresZoom = { col: n ? n.col : 1 };
    this.dernierZoom = Date.now();
    this.setState({ ...etatZoom(M, S, id), hoverNode: null, yOver: {}, z: 1, px: 0, py: 0 });
  };
  // Fil d'Ariane : remonter au niveau id ; le niveau quitté reste sélectionné.
  remonter = id => {
    transitionZoom(this, null, false);
    this.setState({ ...etatRemonter(this.props.modele, this.state, id), hoverNode: null, yOver: {}, z: 1, px: 0, py: 0 });
  };
  // Clic dans le vide du diagramme et Échap : remonter le fil d'Ariane d'un
  // cran (src/navigation.js, etatClicVide). Faux si rien n'est à remonter.
  remonterUnCran = () => {
    const S = this.state, e = etatClicVide(this.props.modele, S);
    if (!e || S.integre) return false;
    appliquerCran(this, e);
    return true;
  };
  // « Retour » de la fiche : le cran précédent de la pile (src/interface/pile.js).
  // « Vue d'ensemble » : ni zoom ni sélection.
  vueEnsemble = () => {
    if (this.state.isoler) transitionZoom(this, null, false);
    this.setState({ ...VUE_ENSEMBLE, hoverNode: null, yOver: {}, z: 1, px: 0, py: 0 });
  };
  // En-têtes des colonnes optionnelles (version 0.23.0, même logique pour les
  // deux) : pour le bloc zoomé, la colonne s'ajoute ou se retire sur place, en
  // fondu enchaîné ; pour un bloc sélectionné, zoom sur lui avec la colonne.
  basculerModes = id => this.allerVers(etatModes(this.props.modele, this.state, id), id);
  // Case « Par secteur conventionnel » (version 0.53.0) : sur place, en fondu enchaîné.
  basculerSecteurs = () => this.allerVers(etatSecteurs(this.props.modele, this.state), null);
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
    if (!change) transitionFondu(this);
    else if (apres && !(avant && cheminDe(M, avant, S.perimetre).some(c => c.id === apres))) transitionZoom(this, id || apres, true);
    else transitionZoom(this, null, false);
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
      ? { etat: 'enfonce', titre: 'Masquer les modes de financement', activer: () => this.basculerModes(S.entite) }
      : cible ? { etat: 'actif', titre: zoome(cible) ? `Afficher les modes de financement de « ${nom(cible)} »` : `Zoomer sur « ${nom(cible)} » avec ses modes de financement`, activer: () => this.basculerModes(cible) }
        : { etat: 'grise', titre: 'Modes de financement : sélectionnez un offreur qui en a (médecins, centres de santé, établissements…)', activer: null };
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
    // (de même pour le périmètre « Établissements », version 0.90)
    if (p !== S.perimetre && (estVueAPart(p) || estVueAPart(S.perimetre))) {
      if (S.isoler) transitionZoom(this, null, false);
      // année (version 0.72.1) : en vue « Pathologies », une année publiée par la cartographie ;
      // en revenant vers un agrégat, l'année choisie avant, si elle avait été forcée (mémoire de page)
      let year = S.year;
      if (p === 'pathologies') {
        year = anneeDesDonnees(M, p, S.year);
        this.anneeAvantPathologies = year !== S.year ? { avant: S.year, forcee: year } : null;
      } else if (this.anneeAvantPathologies) {
        if (S.year === this.anneeAvantPathologies.forcee) year = this.anneeAvantPathologies.avant;
        this.anneeAvantPathologies = null;
      }
      this.setState({ perimetre: p, year, detail: DETAIL_VIDE, ...VUE_ENSEMBLE, comparer: null, hoverNode: null, yOver: {}, z: 1, px: 0, py: 0 });
      return;
    }
    // bande d'un secteur (chemin par secteur) : en ONDAM, son bloc
    const e0 = p === 'ondam' && estBandeSecteur(M, S.entite) ? M.SECTEURS.bande(S.entite).base : S.entite;
    const entite = p === 'ondam' && estMembre(M, e0) ? M.NIVEAUX.membre(e0).parent
      : p === 'ondam' && estMode(M, e0) ? M.MODES.mode(e0).parent : e0;
    const secteurs = S.secteurs && secteursPossibles(M, entite, p);
    const selection = (p === 'ondam' && (estMembre(M, S.selection) || estMode(M, S.selection))) || (p === 'ondam' && estBandeSecteur(M, S.selection)) ? null : S.selection;
    // version 0.80.0 : on arrive dans une vue au niveau le plus élevé de chaque colonne
    this.setState({ perimetre: p, detail: DETAIL_VIDE, entite, selection, detailler: S.detailler && detaillable(M, entite, p), modes: S.modes && modesPossibles(M, entite, p), secteurs, intermediaires: S.intermediaires && p === 'csbm' });
  };

  componentDidMount() {
    if (this.ecartProvisoire) { this.ecartProvisoire = false; this.forceUpdate(); }
    window.addEventListener('popstate', this.onAdresse);
    completerLAdresse(this);
    // mesure de la zone du diagramme : seule compte l'entrée de l'élément
    // affiché (un élément retiré est notifié à 0 × 0)
    this.observateur = new ResizeObserver(es => {
      const entree = es.find(x => x.target === this.conteneur);
      if (!entree) return;
      const r = entree.contentRect;
      this.setState({ Wc: Math.round(r.width), Hc: Math.round(r.height), marge: matchMedia('(max-width: 1100px)').matches ? 16 : 24, telephone: matchMedia('(max-width: 767px)').matches });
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
    this.observateur = null;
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
    if (this.conteneur) {
      this.conteneur.removeEventListener('wheel', this.onWheel);
      if (this.observateur) this.observateur.unobserve(this.conteneur);
    }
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
    // panneaux « Légende » et « Sources » de la bande de consigne (version 0.71.0)
    if (this.state.panneauBande && !(e.target instanceof Element && e.target.closest('.hf-consigne'))) { this.appuiFermeMenu = true; this.setState({ panneauBande: null }); }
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
  // Annonce aux lecteurs d'écran (version 0.80.0, revue d'ergonomie, M3) : zoom, retour, filtres, année,
  // périmètre et comparaison, dans une région « status » ; la sélection a la sienne (src/interface/zone-diagramme.js).
  // Le texte est écrit directement dans la région, que le rendu laisse vide.
  annoncerVue(avant) {
    const S = this.state, M = this.props.modele;
    const el = typeof document !== 'undefined' && document.getElementById('hf-annonce-vue');
    if (!el || S.integre) return;
    const nom = id => { const n = (this.graph && this.graph.nodes[id]) || (this.vue && this.vue.entite && this.vue.entite.id === id && this.vue.entite); return n ? n.label : libelleNoeudFiltre(M, id); };
    const msgs = [];
    if (avant.perimetre !== S.perimetre) msgs.push(`Vue ${M.PERIMETRES[S.perimetre].libelle}, ${this.anneeVue()}.`);
    else if (avant.year !== S.year) msgs.push(`Année ${S.year}.`);
    const zoom = s => (s.isoler && s.entite ? s.entite : null);
    if (zoom(avant) !== zoom(S)) msgs.push(zoom(S) ? `Zoom sur « ${nom(zoom(S))} ».` : 'Vue d’ensemble, sans zoom.');
    for (const [champ, titre] of [['activeFin', 'financeur'], ['activeOff', 'offreur'], ['activeGroup', S.perimetre === 'professions' ? 'métier' : 'destination']]) {
      if (avant[champ] !== S[champ]) msgs.push(S[champ] ? `Filtre ${titre} : ${libelleNoeudFiltre(M, S[champ])}.` : `Filtre ${titre} retiré.`);
    }
    // filtres des vues à part (version 0.91)
    const fa = listeFiltresVue(M, avant), fs = listeFiltresVue(M, S);
    if (avant.perimetre === S.perimetre) {
      for (const f of fs) if (!fa.some(x => x.id === f.id)) msgs.push(`Filtre ${f.nom} : ${libelleNoeudFiltre(M, f.id)}.`);
      for (const f of fa) if (!fs.some(x => x.cle === f.cle)) msgs.push(`Filtre ${f.nom} retiré.`);
    }
    // comparaison (arbitrage du 20 décembre) : une annonce courte ; le détail du bandeau reste lisible au parcours
    const C = this.comparaison;
    if (avant.comparer !== S.comparer && !S.comparer) msgs.push('Comparaison retirée.');
    else if (S.comparer && C && (avant.comparer !== S.comparer || avant.reference !== S.reference || avant.year !== S.year)) {
      msgs.push(`Comparaison ${C.annee} → ${this.anneeVue()}${C.total && C.total.pct != null ? ` : ${pctEcart(C.total.pct)}` : ''}${C.reference ? ` ; référence : ${C.reference.type === 'inflation' ? 'l’inflation' : C.reference.nom.le}` : ''}.`);
    }
    if (msgs.length) el.textContent = msgs.join(' ');
  }
  // Feuille basse (en deçà de 1 024 px, version 0.80.0, revue d'ergonomie B2) : la page défile pour que le
  // bloc sélectionné reste au-dessus de la feuille (le second toucher l'atteint et zoome).
  garderVisible(id) {
    this.ancrage = null;
    if (typeof window === 'undefined' || !this.conteneur) return;
    requestAnimationFrame(() => {
      const n = this.conteneur.querySelector(`[data-noeud="${CSS.escape(id)}"] rect`), f = document.getElementById('hf-panneau-fiche');
      if (!n || !f || getComputedStyle(f).position !== 'fixed') return;
      const r = n.getBoundingClientRect(), haut = f.getBoundingClientRect().top;
      const bas = Math.min(r.bottom, r.top + 40);
      if (bas > haut - 12) window.scrollBy({ top: bas - haut + 24, behavior: 'instant' });
    });
  }
  // Effet du prochain clic sur un bloc (version 0.80.0, revue d'ergonomie, B2) : « fiche » (sélection),
  // « zoom » (bloc sélectionné qui se décompose), « revenir » (bloc zoomé : un cran du fil d'Ariane),
  // null (bloc sélectionné sans zoom possible : le clic ne change rien).
  actionDuClic(id) {
    const S = this.state, M = this.props.modele;
    if (S.integre || !id) return null;
    // retouche de l'auteur (0.81) : plus de « Revenir » au clic sur le bloc zoomé (sa fiche est déjà
    // ouverte) ; un bloc déjà sélectionné qu'on ne peut plus zoomer : rien (remonter : fil d'Ariane, Échap,
    // clic dans le vide)
    if (dejaZoome(S, id) && !S.selection) return null;
    if (blocSelectionne(S) === id) return zoomUtile(M, S, this.graph, id) ? 'zoom' : null;
    return 'fiche';
  }
  activer(id, { clavier = false, toucher = false } = {}) {
    const S = this.state;
    // mode intégrable : le survol et l'infobulle seulement, ni fiche ni zoom
    if (S.integre) { this.setState({ hoverNode: id }); return; }
    const action = this.actionDuClic(id);
    if (action === 'zoom') { this.zoomerSur(id, { clavier }); return; }
    // bloc zoomé (sa fiche est ouverte) ou bloc déjà sélectionné sans zoom possible : le clic ne change rien
    if (!action) return;
    this.survolTactile = toucher;
    this.derniereSelection = { id, t: Date.now() };
    // au toucher, la feuille basse ne doit pas recouvrir le bloc : le second toucher, au même endroit, zoome
    if (toucher) this.ancrage = id;
    // au toucher (version 0.71.0), pas d'infobulle : la fiche s'ouvre et porte l'indice du zoom
    this.selectionner(id, { hoverNode: clavier ? id : toucher ? null : S.hoverNode });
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
    // page des cartes (0.83) : les raccourcis du diagramme sont suspendus ; Échap revient au diagramme
    if (S.cartes && !S.integre) {
      // fenêtre « i » ouverte depuis la page (0.84) : Échap la ferme et laisse la page
      if (e.key === 'Escape' && S.panneau) this.fermer();
      else if (e.key === 'Escape') this.setState(s => ({ cartes: null, ...(s.retourCartes || {}), retourCartes: null }));
      // étape de la démo sur cette page (0.86) : les flèches changent d'étape, sauf dans un réglage ou un onglet
      else if ((e.key === 'ArrowRight' || e.key === 'ArrowLeft') && S.parcours && !S.panneau && !e.ctrlKey && !e.metaKey && !e.altKey
        && !SAISIE.test((e.target && e.target.tagName) || '') && !(e.target instanceof Element && e.target.closest('[role="tab"]')) && avancer(this, e.key === 'ArrowRight' ? 1 : -1)) e.preventDefault();
      return;
    }
    // fenêtre modale ouverte : les raccourcis sont suspendus ; le panneau de la
    // fiche et la fenêtre flottante de la démo ne les gênent pas
    const fenetre = !!S.panneau && !fenetreFlottante(this);
    // Échap, par ordre : fenêtre, menu « Partager », un cran du fil d'Ariane
    // (comme un clic dans le vide), la présentation
    if (e.key === 'Escape') {
      if (S.panneau) this.fermer();
      else if (S.menuPartager) this.fermerMenuPartager();
      else if (S.panneauBande) { const b = S.panneauBande; this.setState({ panneauBande: null }, () => { const el = document.querySelector(`.hf-bande-bouton[data-bande="${b}"]`); if (el) el.focus(); }); }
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
      this.setState({ ...finDeLecture(this), panneau: 'explorer', ongletExplorer: null });
      return;
    }
    if ((e.key === 'p' || e.key === 'P') && !fenetre && !e.ctrlKey && !e.metaKey && !e.altKey && !SAISIE.test((e.target && e.target.tagName) || '')) {
      e.preventDefault();
      this.basculerPresentation();
    }
  };
  // Échap dans « Partager » : le menu se ferme et le focus revient à son bouton
  // (version 0.48.0) ; il n'y revient que s'il était dans le menu ou perdu.
  fermerMenuPartager = () => {
    const ouvert = this.state.menuPartager;
    this.setState({ menuPartager: false }, () => {
      const a = document.activeElement, bouton = this.racine && this.racine.querySelector(`.hf-menu-bouton[data-menu-bouton="${ouvert}"]`);
      if (bouton && (!a || a === document.body || !a.isConnected || a.closest('.hf-menu-liste'))) bouton.focus();
    });
  };
  // Fermer une fenêtre (tableau, limites, aide, « Explorer ») garde la vue.
  // Tableau des flux (menu « Exporter », version 0.70.0) : à la place du dessin ;
  // le fermer (Échap, « Revenir au diagramme ») rend le focus au diagramme.
  voirTableau = () => this.setState({ panneau: 'tableau', menuPartager: false, hoverNode: null }, () => { const el = document.getElementById('hf-tableau-vue'); if (el) el.focus(); });
  fermer = () => {
    const tableau = this.state.panneau === 'tableau';
    this.setState({ panneau: null }, () => { if (tableau) { const d = document.getElementById('hf-diagramme'); if (d) d.focus(); } });
  };

  // ---- Mode présentation ----
  basculerPresentation = (actif = !this.state.presentation) => {
    if (actif === this.state.presentation) return;
    this.setState({ presentation: actif, commandesPresentation: false, menuPartager: false, z: 1, px: 0, py: 0, hoverNode: null });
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
  // Contexte d'un export : l'indicateur de la fenêtre « i » ouverte, sinon la vue affichée.
  contexteExport() {
    const o = ONGLETS_INFO.find(x => 'info-' + x.id === this.state.panneau);
    return o ? o.libelle : this.state.cartes ? 'Cartographie de l’offre de soins' : descriptionVue(this);
  }
  vueCourte() {
    const S = this.state, M = this.props.modele, a = this.anneeVue();
    return `${M.PERIMETRES[S.perimetre].libelle} ${a}${M.YEARS[a] && M.YEARS[a].provisoire ? ' (données provisoires)' : ''}${this.vue && this.vue.filtre && filtresActifs(M, S) && this.vue.filtres && (this.vue.filtres.financeur || this.vue.filtres.offreur || this.vue.filtres.destination) ? ', vue filtrée' : ''}`;
  }
  // Année des données affichées : celle choisie, sauf dans la vue « Pathologies »
  // quand elle n'est pas publiée (dernière année de la cartographie).
  anneeVue() {
    const S = this.state, M = this.props.modele;
    return anneeDesDonnees(M, S.perimetre, S.year);
  }
  // Année choisie dans la barre d'outils ou dans « Sources et méthodes » ; la comparaison tombe si elle n'a plus de sens.
  choisirAnnee(y) {
    const S = this.state, M = this.props.modele;
    this.setState({ year: +y, yOver: {}, comparer: comparaisonPossible(M, S.perimetre, +y, S.comparer) ? S.comparer : null });
  }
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
  apresImpression = () => { this.imprimeParBouton = false; if (this.state.impression) this.setState({ impression: null, infoEntiere: false }); };

  reinitialiser = () => this.setState({
    activeFin: null, activeOff: null, activeGroup: null, filtresVue: {}, perimetre: 'csbm', colorMode: 'neutre', detail: DETAIL_VIDE,
    entite: null, isoler: false, detailler: false, modes: false, secteurs: false, intermediaires: false, selection: null, panneau: null, comparer: null, periode: null, parcours: null, etape: 0,
    z: 1, px: 0, py: 0, yOver: {}, hoverNode: null, ficheDepliee: false,
  });

  // ---- Détail des colonnes (version 0.70.0) : titres-bascules ----
  // Pour chaque colonne : { possible, detaille } (src/vue.js, bascules), mémorisé par état.
  basculesColonnes() {
    const S = this.state, M = this.props.modele;
    const cle = JSON.stringify([S.year, S.perimetre, S.detail, S.entite, S.isoler, S.detailler, S.modes, S.secteurs, S.activeFin, S.activeOff, S.activeGroup, S.filtresVue]);
    if (!this.cacheBascules || this.cacheBascules.cle !== cle) this.cacheBascules = { cle, r: bascules(M, S) };
    return this.cacheBascules.r;
  }
  basculerColonne = cle => {
    const b = this.basculesColonnes();
    if (!b || !b[cle] || !b[cle].possible) return;
    this.setState({ detail: { ...this.state.detail, [cle]: b[cle].suivant }, yOver: {}, hoverNode: null });
  };

  // ---- Couleurs et opacités ----
  // Style de dessin (version 0.72.0, src/interface/styles-dessin.js) : celui
  // de l'adresse ; l'impression garde le style sobre.
  styleDessin() { return this.state.impression ? 'sobre' : this.state.theme; }
  palette() { return paletteDuStyle(this.styleDessin()); }
  nodeColor(n) {
    if (this.couleurs && this.couleurs[n.id]) return this.couleurs[n.id];
    const M = this.props.modele, st = this.styleDessin();
    if (n.kind === 'financeur') { const f = M.FINANCEURS.find(x => x.id === n.id); return couleurDuStyle(f ? f.color : n.color || '#888888', st); }
    if (n.kind === 'dest' || n.kind === 'ecart') return couleurDuStyle((M.GROUPS[n.group] || {}).color || '#888888', st);
    return couleurDuStyle(n.color || (M.CATS[n.cat] || {}).color || '#888888', st);
  }
  // Nœud mis en avant : survolé, sinon le bloc sélectionné, s'il est affiché.
  // Dans un zoom sans sélection, aucun : la vue ne montre que ses flux.
  enAvant() {
    const S = this.state;
    if (S.hoverNode) return S.hoverNode;
    const id = S.isoler ? S.selection : S.entite;
    return id && this.graph && this.graph.nodes[id] ? id : null;
  }
  // Commandes masquées (bouton ☰ du groupe de zoom, version 0.72.0) : bandeau
  // des tuiles et barre d'outils repliés ; le diagramme gagne leur hauteur.
  commandesMasquees() { const S = this.state; return !!S.barreMasquee && !S.presentation && !S.integre; }
  // Couleur des flux et Style (version 0.78.0) : dans la bande de consigne ; au téléphone, commandes affichées,
  // dans la rangée du bouton « Filtres » (la bande garde une seule ligne et le dessin reste dans le premier écran)
  apparenceDansBarre() { const S = this.state; return !!S.telephone && !S.presentation && !this.commandesMasquees(); }
  // Habillage des couleurs d'écart : celui de la palette du diagramme.
  habillageEcart() { return habillageDuStyle(this.styleDessin()); }
  // Comparaison d'années : la couleur d'un flux dit le sens de son écart, y
  // compris au survol ; l'aval est grisé (src/differentiel.js).
  classeEcart(l) { return this.comparaison && this.graph ? classeDuFlux(this.comparaison, this.graph, l) : null; }
  // Couleur d'une classe d'écart : variable CSS --comp-<classe> du style
  // affiché (assets/styles.css), lue une fois par style ; repli sur la palette
  // de src/differentiel.js (impression, rendu sans document). Valeur concrète :
  // l'image exportée garde la couleur.
  couleurEcart(classe) {
    const h = this.habillageEcart(), style = this.state.impression ? 'sobre' : this.state.theme;
    const r = this.racine;
    // racine pas encore rendue avec le style voulu (premier rendu, changement
    // de style) : palette de repli, relue après la mise à jour (componentDidUpdate)
    if (!r || this.state.impression || typeof getComputedStyle !== 'function' || r.getAttribute('data-style') !== style) {
      if (r && !this.state.impression) this.ecartProvisoire = true;
      return couleurClasse(classe, h);
    }
    if (!this.cacheEcart || this.cacheEcart.cle !== style) this.cacheEcart = { cle: style, c: {} };
    const C = this.cacheEcart.c;
    if (!(classe in C)) {
      const v = getComputedStyle(r).getPropertyValue('--comp-' + classe).trim();
      C[classe] = /^#[0-9a-f]{6}$/i.test(v) ? v.toLowerCase() : couleurClasse(classe, h);
    }
    return C[classe];
  }
  linkColor(l) {
    const S = this.state, h = this.enAvant();
    const classe = this.classeEcart(l);
    if (classe) return this.couleurEcart(classe);
    // nœud SURVOLÉ : ses flux prennent sa couleur, le temps du survol (version
    // 0.70.0 : la sélection et le zoom n'agissent que sur l'opacité ; le
    // réglage Neutre, Amont, Aval s'applique toujours). Vue « Pathologies »,
    // couleur par grand poste : le flux garde la sienne, l'opacité suffit.
    const survol = S.hoverNode && this.graph && this.graph.nodes[S.hoverNode] ? S.hoverNode : null;
    if (survol && h === survol && this.relie(l, survol) && !(estVueAPart(S.perimetre) && S.colorMode === 'neutre')) return this.nodeColor(this.graph.nodes[survol]);
    if (S.colorMode === 'amont') return this.nodeColor(this.graph.nodes[l.a]);
    if (S.colorMode === 'aval') return this.nodeColor(this.graph.nodes[l.b]);
    // vue « Pathologies » : couleur du grand poste du flux (réglage par défaut)
    if (S.perimetre === 'pathologies' && l.grand_poste && this.graph && this.graph.nodes['gp.' + l.grand_poste]) return this.nodeColor(this.graph.nodes['gp.' + l.grand_poste]);
    // périmètre « Établissements » : couleur du secteur tarifaire du flux (réglage par défaut)
    if (l.tarif) return couleurDuStyle(this.props.modele.ETABLISSEMENTS.noeud(l.tarif).couleur, this.styleDessin());
    return neutreDuStyle(NEUTRE, this.styleDessin());
  }
  // Les filtres (financeur, destination, profession) ne sont plus des
  // estompages : la vue n'affiche que les flux filtrés, avec leurs montants
  // (src/filtres.js). Seule la mise en avant d'un nœud estompe le reste.
  linkOpacity(l) { return opaciteDuStyle(this.opaciteFlux(l), this.styleDessin()); }
  opaciteFlux(l) {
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
    const diagramme = rendreDiagramme(this);
    const Y = M.YEARS[S.year];
    const perim = M.PERIMETRES[S.perimetre];
    const pathos = S.perimetre === 'pathologies';

    // Bandeau de périmètre (hors CSBM) ; vue « Pathologies » : champ, année affichée et rapprochement, toujours visibles
    const bandeau = pathos ? bandeauPathologies(M, D, S.year)
      : S.perimetre === 'etablissements' ? bandeauEtablissements(M, S.year)
      : S.perimetre === 'professions' ? bandeauProfessions(M, S.year)
      : S.perimetre !== 'csbm'
        ? { titre: perim.libelle + ' — ' + perim.nom_complet, note: gabarit(perim.note, { montant: fmt(Y[S.perimetre]), annee: S.year }) }
        : null;
    const dePerim = pathos ? PART_PATHOLOGIES : S.perimetre === 'etablissements' ? PART_ETABLISSEMENTS : dePerimetre(perim.libelle);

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
    this.ficheCourante = fiche; // contexte et sources des exports (src/interface/exporter.js)
    const ficheAgrandie = !!fiche && agrandie(this);
    const ficheRepliee = !!fiche && !S.ficheDepliee && !S.impression;

    // commande mise en évidence par l'étape de la démo (puis, à « Explorer », par sa suite)
    const etapeDemo = etapeDeLaDemo(this);
    const repere = etapeDemo ? (S.repereSuite && etapeDemo.puis ? etapeDemo.puis : etapeDemo.cible) || null : null;
    const classes = 'hf-root' + (S.presentation ? ' presentation' + (S.commandesPresentation ? ' commandes-visibles' : '') : '') + (S.parcours && !S.integre ? ' avec-parcours' : '') + (fiche ? ' avec-fiche' : '') + (ficheRepliee ? ' fiche-repliee' : '') + (S.integre ? ' integre' : '') + (S.impression ? ' impression impression-' + S.impression : '');

    return html`<div class=${classes} data-style=${S.impression ? 'sobre' : S.theme} ref=${this.refRacine}>
      <a class="hf-evitement" href="#hf-diagramme" onClick=${this.allerAuDiagramme}>Aller au diagramme</a>
      <${Entete} app=${this} />

      ${this.commandesMasquees() ? null : html`<${Bandeau} app=${this} bandeau=${bandeau} />`}

      <main class="hf-principal">
        <div class="hf-impression-entete" aria-hidden="true">
          <h2>${TITRE_SITE}</h2>
          <p>${S.impression === 'indicateur' ? `${this.contexteExport()} · ${S.year}` : descriptionVue(this)}${S.impression === 'fiche' ? ' · fiche d’un bloc' : ''}</p>
        </div>
        ${/* bande du périmètre : entre le bandeau et la barre d'outils ; en présentation sans les commandes,
            sous la barre, qui ne porte plus que le titre de la vue */ ''}
        ${!S.impression && !S.integre && (!S.presentation || S.commandesPresentation) ? html`<${SousTitrePerimetre} app=${this} bandeau=${bandeau} />` : null}
        <${BarreOutils} app=${this} filtres=${filtres} dePerim=${dePerim} />
        ${!S.impression && !S.integre && S.presentation && !S.commandesPresentation ? html`<${SousTitrePerimetre} app=${this} bandeau=${bandeau} />` : null}

        ${S.impression ? html`<${BandeauPerimetre} bandeau=${bandeau} pathos=${pathos} />` : null}

        <${BandeauComparaison} app=${this} />
        <div class="hf-bandes">
          <${BandeauVue} app=${this} filtres=${filtres} fiche=${fiche} dePerim=${dePerim} />
          <${BandeConsigne} app=${this} />
        </div>

        <${Scene} app=${this} diagramme=${diagramme} fiche=${fiche} filtreFiche=${filtreFiche} ficheRepliee=${ficheRepliee} dePerim=${dePerim} agrandie=${ficheAgrandie} />

        <${Legende} app=${this} />
      </main>

      <${Pied} app=${this} />

      ${!S.integre && S.panneau === 'limites' ? html`<${Limites} textes=${D.textes} fermer=${this.fermer} />` : null}
      ${!S.integre && tuileDuPanneau(S.panneau) ? html`<${FenetreIndicateur} app=${this} fermer=${this.fermer} />` : null}
      ${!S.integre && ficheAgrandie ? html`<${Fiche} key="agrandie" fiche=${fiche} fermer=${this.fermer} app=${this} />` : null}
      ${!S.integre && S.panneau === 'aide' ? html`<${Aide} textes=${D.textes} fermer=${this.fermer} />` : null}
      ${!S.integre && S.panneau === 'explorer' ? html`<${Explorer} app=${this} fermer=${this.fermer} onglet=${S.ongletExplorer} />` : null}
      ${!S.integre && S.panneau === 'parcours' ? html`<${FenetreParcours} app=${this} fermer=${this.fermer} />` : null}
      ${!S.integre && S.panneau === 'video' ? html`<${FenetreVideo} fermer=${this.fermer} />` : null}
      ${!S.integre && colonneDuPanneau(S.panneau) ? html`<${FenetreColonne} app=${this} fermer=${this.fermer} />` : null}
      ${repere && !S.integre ? html`<${Repere} cible=${repere} />` : null}
      ${S.cartes && !S.integre ? html`<${PageCartes} app=${this} />` : null}
      ${/* étape de la démo sur la page des cartes : la carte de lecture passe au-dessus d'elle */''}
      ${S.cartes && S.parcours && !S.integre ? html`<${CarteParcours} app=${this} />` : null}
    </div>`;
  }
}
