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
import { TableauFlux } from './tableau.js';
import { Explorer } from './explorer.js';
import { CarteParcours, Repere, lancerDemo, avancer, lectureCourante, etapeDeLaDemo, fenetreFlottante, ouverturesDeLEtat } from './parcours.js';
import { Video, videoDisponible } from './video.js';
import { Aide } from './aide.js';
import { NEUTRE } from './couleurs.js';
import { encreSur } from './contraste.js';
import { svgAutonome, pngDepuisSvg, telecharger } from './export-image.js';
import { fmt, fmtFourchette, pct, dateLongue, fmtEcart, pctEcart } from '../format.js';
import { gabarit } from '../donnees.js';
import { LIBELLES_STATUT } from '../statut.js';
import { construireCsv } from '../export-csv.js';
import { legendeDeLaVue } from '../legende.js';
import { lireEtat, ecrireEtat, etatParDefaut, CHAMPS_ADRESSE, estMembre, detaillable, estMode, modesPossibles } from '../etat.js';
import { etatEtape } from '../parcours.js';
import { libelleFiltres, filtresActifs } from '../vue.js';
import { PRORATA } from '../filtres.js';
import { estPerimetre } from '../perspective.js';
import { estOrganisme, idsOrganismes } from '../organismes.js';
import { limitesComparaison } from '../comparaison.js';

const DETAIL_VIDE = { fin: false, off: false, dest: false };
const MODES_COULEUR = [
  { id: 'neutre', label: 'Neutre', desc: 'Flux de couleur neutre' },
  { id: 'amont', label: 'Amont', desc: "La couleur du flux = celle du nœud d'origine" },
  { id: 'aval', label: 'Aval', desc: 'La couleur du flux = celle du nœud de destination' },
];
const HABILLAGES = [['sobre', 'Sobre'], ['editorial', 'Éditorial']];
const DETAILS = [['fin', 'Financeurs'], ['off', 'Offreurs de soins'], ['dest', 'Destinations']];
const FILTRES_FINANCEUR = [['', 'Tous'], ['secu', 'AMO + État'], ['amc', 'AMC'], ['menages', 'Ménages']];
const FILTRES_DESTINATION = [['', 'Tous'], ['salaires', 'Salaires'], ['revenus', 'Revenus libéraux'], ['charges', 'Charges externes'], ['biens', 'Biens & imports'], ['prelevements', 'Prélèvements']];
const ESPACE = ' ';
// Mode présentation : les textes du diagramme sont agrandis de ce facteur.
const AGRANDISSEMENT = 1.35;
const ZOOM_MIN = 0.4, ZOOM_MAX = 4;
const borner = z => Math.min(ZOOM_MAX, Math.max(ZOOM_MIN, z));
const SAISIE = /^(INPUT|SELECT|TEXTAREA)$/;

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
      voletAffichage: false, voletFiltres: false, menuPartager: false, ...ouverturesDeLEtat(props.donnees, adresse), legendeOuverte: false, presentation: false, exportEnCours: false, lienCopie: null,
      z: 1, px: 0, py: 0, yOver: {},
    };
    this.importations = {};
    this.pointeurs = new Map();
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
      return { ...etape, panneau: e.panneau || etape.panneau };
    }
    // la vidéo n'est ouvrable que si elle est publiée
    if (e.panneau === 'video' && !videoDisponible(this.props.donnees)) e.panneau = null;
    return e;
  }
  onAdresse = () => {
    this.restauration = true;
    const e = this.etatDeLAdresse();
    this.setState({ ...e, ...ouverturesDeLEtat(this.props.donnees, e), repereSuite: false, hoverNode: null, yOver: {}, z: 1, px: 0, py: 0 }, () => { this.restauration = false; });
  };
  componentDidUpdate(prevProps, prevState) {
    if (this.restauration || typeof history === 'undefined') return;
    if (!CHAMPS_ADRESSE.some(k => prevState[k] !== this.state[k])) return;
    const q = ecrireEtat(this.state, this.props.modele);
    if (q === location.search.replace(/^\?/, '')) return;
    history.pushState(null, '', q ? '?' + q : location.pathname);
  }
  copierLien = async () => {
    let ok = false;
    try { await navigator.clipboard.writeText(location.href); ok = true; } catch { ok = false; }
    this.setState({ lienCopie: ok ? 'ok' : 'echec' });
    clearTimeout(this.minuterieLien);
    this.minuterieLien = setTimeout(() => this.setState({ lienCopie: null }), ok ? 2500 : 15000);
  };
  // Ouvre la vue d'une entité (fiche et diagramme centré sur elle) ; un membre
  // de niveau 2 s'ouvre dans la vue isolée et détaillée de son offreur.
  // Un mode de rémunération s'ouvre dans la vue isolée de son offreur, par mode.
  ouvrirEntite = (id, changes = {}) => {
    const M = this.props.modele, membre = estMembre(M, id) ? M.NIVEAUX.membre(id) : null, mode = estMode(M, id);
    this.setState({ entite: membre ? membre.parent : id, panneau: 'fiche', isoler: !!membre || mode, detailler: !!membre, modes: mode, hoverNode: null, yOver: {}, z: 1, px: 0, py: 0, ...changes });
  };
  quitterEntite = () => this.setState({ entite: null, isoler: false, detailler: false, modes: false, panneau: this.state.panneau === 'fiche' ? null : this.state.panneau });
  // Choix d'un nœud du diagramme : sa fiche ; une autre entité n'est pas détaillée.
  // Dans la vue par mode de rémunération, les modes restent affichés tant que
  // l'entité choisie en a (un mode, l'offreur, un de ses membres).
  choisirNoeud = (id, changes = {}) => {
    const S = this.state, M = this.props.modele;
    const modes = estMode(M, id) || (S.modes && S.isoler && modesPossibles(M, id, S.perimetre));
    this.setState({ entite: id, panneau: 'fiche', modes, ...(id !== S.entite ? { detailler: false } : {}), ...changes });
  };
  // « N'afficher que ses flux » : un membre n'existe que dans la vue isolée,
  // la quitter revient à son offreur.
  basculerIsolement = () => {
    const S = this.state, M = this.props.modele;
    if (!S.isoler) { this.setState({ isoler: true, yOver: {}, hoverNode: null }); return; }
    const parent = estMembre(M, S.entite) ? M.NIVEAUX.membre(S.entite).parent : estMode(M, S.entite) ? M.MODES.mode(S.entite).parent : S.entite;
    this.setState({ isoler: false, detailler: false, modes: false, entite: parent, yOver: {}, hoverNode: null });
  };
  // « Par mode de rémunération » (vue isolée d'un offreur) : un mode choisi
  // n'existe que dans cette vue, la quitter revient à son offreur.
  basculerModes = () => {
    const S = this.state, M = this.props.modele;
    if (S.modes && S.isoler) {
      this.setState({ modes: false, entite: estMode(M, S.entite) ? M.MODES.mode(S.entite).parent : S.entite, yOver: {}, hoverNode: null });
      return;
    }
    // « Par mode » et « Détailler » sont exclusifs
    this.setState({ modes: true, isoler: true, detailler: false, yOver: {}, hoverNode: null });
  };
  // Fil d'Ariane : remonte au niveau id ; dans la vue isolée, ce niveau est
  // détaillé (l'entité quittée reste visible parmi ses voisines).
  remonter = id => {
    const S = this.state;
    this.setState({ entite: id, detailler: S.isoler && detaillable(this.props.modele, id, S.perimetre), modes: S.isoler && S.modes && modesPossibles(this.props.modele, id, S.perimetre), hoverNode: null, yOver: {} });
  };
  // Changement de périmètre : pas de niveau 2 en ONDAM.
  choisirPerimetre = p => {
    const S = this.state, M = this.props.modele;
    const entite = p === 'ondam' && estMembre(M, S.entite) ? M.NIVEAUX.membre(S.entite).parent
      : p === 'ondam' && estMode(M, S.entite) ? M.MODES.mode(S.entite).parent : S.entite;
    this.setState({ perimetre: p, entite, detailler: S.detailler && detaillable(M, entite, p), modes: S.modes && modesPossibles(M, entite, p) });
  };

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
    const f = this.state.presentation ? AGRANDISSEMENT : 1;
    const lw = this.state.Wc / f, lh = this.state.Hc / f;
    if (!(lw > 0 && lh > 0)) return { W: 900, H: 520 };
    const s = Math.min(1, lw / 900, lh / 520);
    return { W: Math.max(900, Math.round(lw / s)), H: Math.max(520, Math.round(lh / s)) };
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
    if (cx == null) { const { W, H } = this.taille(); cx = W / 2; cy = H / 2; }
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
    if (this.state.menuPartager && !(e.target instanceof Element && e.target.closest('.hf-menu'))) this.setState({ menuPartager: false });
  };
  onBgClick = () => {
    if (this.dragged) { this.dragged = false; return; }
    this.setState({ hoverNode: null });
  };

  // ---- Interactions : nœuds ----
  // Souris et stylet : survol. Clavier : le focus vaut survol. Doigt : un
  // premier toucher vaut survol, un second ouvre la fiche.
  survoler(id, tactile = false) {
    this.survolTactile = tactile;
    if (this.state.hoverNode !== id) this.setState({ hoverNode: id });
  }
  quitter(id) { if (this.state.hoverNode === id) this.setState({ hoverNode: null }); }
  onNodeEnter = id => e => { if (e.pointerType !== 'touch' && !this.action) this.survoler(id); };
  onNodeLeave = id => e => { if (e.pointerType !== 'touch' && !(this.action && this.action.t === 'node')) this.quitter(id); };
  onNodeFocus = id => () => { if (this.typeAppui !== 'touch') this.survoler(id); };
  onNodeBlur = id => () => this.quitter(id);
  onNodeKey = id => e => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); this.typeAppui = null; this.choisirNoeud(id, { hoverNode: id }); }
  };
  onNodeClick = id => () => {
    const toucher = this.typeAppui === 'touch';
    this.typeAppui = null;
    if (this.dragged) { this.dragged = false; return; }
    if (toucher && this.state.hoverNode !== id) { this.survoler(id, true); return; }
    this.choisirNoeud(id);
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
    // fenêtre modale ouverte : les raccourcis sont suspendus ; la fenêtre flottante de la démo ne les gêne pas
    const fenetre = !!S.panneau && !fenetreFlottante(this);
    if (e.key === 'Escape') {
      if (S.panneau) this.fermer();
      else if (S.menuPartager) this.setState({ menuPartager: false });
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
  // Fermer la fiche quitte la vue d'entité ; « Voir dans le diagramme » la garde.
  fermer = () => this.setState(this.state.panneau === 'fiche' ? { panneau: null, entite: null, isoler: false, detailler: false, modes: false } : { panneau: null });
  voirDansLeDiagramme = () => this.setState({ panneau: null, hoverNode: null });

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
    return `sankhealth-${S.perimetre}-${S.year}${suffixe ? '-' + suffixe : ''}.${ext}`;
  }
  exporterCsv = () => {
    const S = this.state, { modele, donnees } = this.props;
    const vue = this.vue;
    const filtre = vue && vue.filtre ? 'vue filtrée : ' + libelleFiltres(modele, filtresActifs(modele, S), vue.entite ? vue.entite.label : '') + (S.isoler && S.detailler ? ' (détaillé)' : '') + (S.perimetre === 'csbm' ? ' ; aval au prorata' : '') : '';
    const csv = construireCsv({ graphe: this.graph, modele, donnees, annee: S.year, perimetre: S.perimetre, filtre, comparaison: this.comparaison });
    telecharger(csv, this.nomFichier('csv'), 'text/csv;charset=utf-8');
  };
  exporterImage = async format => {
    const svg = this.conteneur && this.conteneur.querySelector('svg');
    if (!svg || this.state.exportEnCours) return;
    this.setState({ exportEnCours: true });
    try {
      const S = this.state, M = this.props.modele, P = this.palette(), site = this.props.donnees.site, D = this.props.donnees;
      const vue = this.vue, f = vue && vue.filtre ? ' · vue filtrée (' + libelleFiltres(M, filtresActifs(M, S), vue.entite ? vue.entite.label : '') + (S.isoler && S.detailler ? ', détaillé' : '') + ', ' + fmt(this.graph.total) + ')' : '';
      const ent = vue && vue.entite && !vue.filtres.entite ? ' · centré sur « ' + vue.entite.label + ' »' : '';
      const adresseVue = location.href;
      const legende = `Les flux financiers de la santé en France · ${M.PERIMETRES[S.perimetre].libelle} ${S.year}${M.YEARS[S.year] && M.YEARS[S.year].provisoire ? ' (données provisoires)' : ''}${f}${ent} · Agrégats : DREES, comptes de la santé, édition ${D.agregats.edition_drees} ; ONDAM réalisé : CCSS ; découpage de travail estimé (nœuds hachurés) · ${adresseVue} · version ${site.version}`;
      const signature = `${D.textes.pied_de_page.signature} · version ${site.version} · mise à jour le ${dateLongue(site.mise_a_jour)}`;
      const image = await svgAutonome(svg, { legende, signature, fond: P.bg, encre: P.muted });
      if (format === 'svg') telecharger(image.texte, this.nomFichier('svg'), 'image/svg+xml');
      else telecharger(await pngDepuisSvg(image, 2), this.nomFichier('png'), 'image/png');
    } catch (erreur) {
      console.warn('Export impossible :', erreur);
    } finally {
      this.setState({ exportEnCours: false });
    }
  };

  reinitialiser = () => this.setState({
    activeFin: null, activeGroup: null, perimetre: 'csbm', colorMode: 'neutre', detail: DETAIL_VIDE, profession: '',
    entite: null, isoler: false, detailler: false, modes: false, panneau: null, comparer: null, parcours: null, etape: 0,
    z: 1, px: 0, py: 0, yOver: {}, hoverNode: null,
  });

  // ---- Couleurs et opacités ----
  palette() {
    return this.state.theme === 'editorial'
      ? { ink: '#f3f1ea', muted: '#9aa7b3', halo: '#11161d', bg: '#10151c' }
      : { ink: '#1c2530', muted: '#5c6773', halo: '#ffffff', bg: '#f4f2ec' };
  }
  nodeColor(n) {
    if (this.couleurs && this.couleurs[n.id]) return this.couleurs[n.id];
    const M = this.props.modele;
    if (n.kind === 'financeur') { const f = M.FINANCEURS.find(x => x.id === n.id); return f ? f.color : '#888'; }
    if (n.kind === 'dest' || n.kind === 'ecart') return (M.GROUPS[n.group] || {}).color || '#888';
    return n.color || (M.CATS[n.cat] || {}).color || '#888';
  }
  // Nœud mis en avant : survolé, sinon l'entité choisie (si elle est affichée).
  enAvant() {
    const S = this.state;
    if (S.hoverNode) return S.hoverNode;
    return S.entite && this.graph && this.graph.nodes[S.entite] ? S.entite : null;
  }
  linkColor(l) {
    const S = this.state, h = this.enAvant();
    // nœud mis en avant : tous ses flux prennent sa couleur
    if (h && this.relie(l, h)) return this.nodeColor(this.graph.nodes[h]);
    if (S.colorMode === 'amont') return this.nodeColor(this.graph.nodes[l.a]);
    if (S.colorMode === 'aval') return this.nodeColor(this.graph.nodes[l.b]);
    // vue filtrée : flux colorés par nœud aval, pour ressortir
    if (this.graph && this.graph.filtre) return this.nodeColor(this.graph.nodes[l.b]);
    return NEUTRE;
  }
  // Les filtres (financeur, destination, profession) ne sont plus des
  // estompages : la vue n'affiche que les flux filtrés, avec leurs montants
  // (src/filtres.js). Seule la mise en avant d'un nœud estompe le reste.
  linkOpacity(l) {
    const h = this.enAvant();
    if (h) return this.relie(l, h) ? 0.9 : 0.035;
    return 0.72;
  }
  // Flux rattaché au nœud mis en avant : le touche, ou alimente un mode de
  // rémunération qui le touche (la colonne des modes ne coupe pas le chemin
  // des financeurs à l'offreur).
  relie(l, h) {
    if (l.a === h || l.b === h) return true;
    const G = this.graph, b = G && G.nodes[l.b];
    return !!(b && b.kind === 'mode' && G.nodes[h] && G.nodes[h].kind !== 'mode' && G.links.some(x => x.a === l.b && x.b === h));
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
    const annees = Object.keys(M.YEARS).map(y => html`<${Puce} label=${y} actif=${String(S.year) === y} onClick=${set({ year: +y, yOver: {}, comparer: S.comparer === +y ? null : S.comparer })} />`);
    const habillages = HABILLAGES.map(([k, l]) => html`<${Puce} label=${l} actif=${S.theme === k} onClick=${set({ theme: k })} />`);
    const couleurs = MODES_COULEUR.map(m => html`<${Puce} label=${m.label} actif=${S.colorMode === m.id} accent="var(--accent)" onClick=${set({ colorMode: m.id })} />`);
    const detailActif = S.perimetre === 'csbm';
    const details = DETAILS.map(([k, l]) => html`<${Puce} label=${l} actif=${detailActif && S.detail[k]} accent="var(--accent)" desactive=${!detailActif}
      onClick=${() => this.setState({ detail: { ...S.detail, [k]: !S.detail[k] }, yOver: {}, hoverNode: null })} />`);
    const finInactif = S.perimetre === 'ondam';
    const financeurs = FILTRES_FINANCEUR.map(([k, l]) => html`<${Puce} label=${l} actif=${!finInactif && S.activeFin === (k || null)}
      accent=${k ? (M.FINANCEURS.find(f => f.id === k) || {}).color : null} desactive=${finInactif} onClick=${set({ activeFin: k || null })} />`);
    const destInactif = S.perimetre !== 'csbm';
    const destinations = FILTRES_DESTINATION.map(([k, l]) => html`<${Puce} label=${l} actif=${!destInactif && S.activeGroup === (k || null)}
      accent=${k ? M.GROUPS[k].color : null} desactive=${destInactif} onClick=${set({ activeGroup: k || null })} />`);

    // Périmètres : les trois agrégats, avec leur montant, sont le sélecteur
    const choixPerimetre = ['csbm', 'ondam', 'dcsi'].map(k => ({ id: k, libelle: M.PERIMETRES[k].libelle, value: fmt(Y[k]), sub: M.PERIMETRES[k].indicateur }));
    // Indicateurs
    const imports = this.importationsDe(S.year);
    const kpis = [
      { label: 'Reste à charge', value: (Y.fin.menages * 100).toFixed(1).replace('.', ',') + ESPACE + '%', sub: fmt(Y.csbm * Y.fin.menages) + ' · ménages' },
      { label: 'Importations', value: '≈ ' + fmt(imports.valeur), sub: imports.fourchette ? 'Estimation : ' + fmtFourchette(imports.fourchette) : 'Sorties du territoire (estim.)' },
    ];

    // Bandeau de périmètre (hors CSBM)
    const bandeau = S.perimetre !== 'csbm'
      ? { titre: perim.libelle + ' — ' + perim.nom_complet, note: gabarit(perim.note, { montant: fmt(Y[S.perimetre]), annee: S.year }) }
      : null;

    // Infobulle de survol
    let infobulle = null;
    if (S.hoverNode && g && g.nodes[S.hoverNode]) {
      const n = g.nodes[S.hoverNode];
      const geste = this.survolTactile ? 'touchez à nouveau pour la fiche' : 'cliquez ou appuyez sur Entrée pour la fiche';
      infobulle = { nom: n.label, montant: fmt(n.value), part: '· ' + pct(n.value, g.totalPerimetre) + ' ' + dePerimetre(perim.libelle) + ' · ' + geste };
    }

    // Légende de la vue affichée : repliée par défaut (les nœuds sont libellés
    // sur le diagramme), le symbole des estimations restant toujours visible
    const pastille = c => html`<span class="pastille" style=${{ background: c }}></span>`;
    const mode = MODES_COULEUR.find(m => m.id === S.colorMode);
    const legende = g ? legendeDeLaVue(g, M, S.perimetre) : { sections: [], estimation: false, ecart: false };
    const legendeOuverte = !!S.legendeOuverte;

    // Entité choisie (vue d'entité) et filtres actifs
    const vue = this.vue;
    // nœud de l'entité avant filtre (ou somme de ses descendants quand elle est détaillée)
    const nEntite = S.entite && vue ? vue.entite : null;
    const fiche = S.panneau === 'fiche' && (nEntite || estPerimetre(S.entite) || estOrganisme(S.entite)) ? contenuFiche(this, S.entite) : null;
    const filtres = vue ? filtresActifs(M, S) : null;
    const libFiltre = vue && vue.filtre ? libelleFiltres(M, filtres, nEntite ? nEntite.label : S.entite) : '';
    // montants obtenus au prorata (une partie seulement d'un flux d'origine)
    const aval = vue && vue.filtre && vue.graphe.links.some(l => l.part < 1 - 1e-9);
    const forces = vue ? vue.forces : [];
    // montant de l'entité dans la vue complète (avant filtre)
    const nBase = nEntite;
    const LIB_FORCE = { off: 'offreurs', dest: 'destinations', fin: 'financeurs' };
    // vue isolée : un seul bandeau (fil d'Ariane, montant, détail, autres filtres)
    const isole = !!(nEntite && filtres && filtres.entite);
    const N = M.NIVEAUX;
    const chemin = nEntite ? (M.MODES ? M.MODES.chemin(S.entite) : N ? N.chemin(S.entite) : [{ id: S.entite, libelle: nEntite.label }]) : [];
    const detailEnt = isole && N ? N.detailDe(S.entite, S.perimetre) : null;
    // « Par mode de rémunération » : offreur qui a des modes (CSBM et DCSi)
    const modesEnt = nEntite && modesPossibles(M, S.entite, S.perimetre);
    const autresFiltres = isole ? libelleFiltres(M, { ...filtres, entite: null }) : '';
    const statutEnt = nBase && nBase.prov ? nBase.prov.statut : 'estime';
    const site = D.site, pied = D.textes.pied_de_page;

    // Étiquettes des filtres actifs (volet replié ou non) : un clic les retire
    const etiquettes = [];
    if (filtres && filtres.financeur) etiquettes.push({ cle: 'fin', lib: 'Financeur : ' + (FILTRES_FINANCEUR.find(f => f[0] === filtres.financeur) || [])[1], retirer: { activeFin: null } });
    if (filtres && filtres.famille) etiquettes.push({ cle: 'dest', lib: 'Destination : ' + (FILTRES_DESTINATION.find(f => f[0] === filtres.famille) || [])[1], retirer: { activeGroup: null } });
    if (filtres && filtres.profession) etiquettes.push({ cle: 'prof', lib: 'Profession : ' + filtres.profession.label, retirer: { profession: '' } });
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
    const classes = 'hf-root' + (S.presentation ? ' presentation' : '') + (S.parcours ? ' avec-parcours' : '');

    return html`<div class=${classes} data-style=${S.theme} ref=${this.refRacine}>
      <a class="hf-evitement" href="#hf-diagramme" onClick=${this.allerAuDiagramme}>Aller au diagramme</a>
      <header class="hf-entete">
        <div class="hf-titre">
          <h1>Les flux financiers de la santé en France</h1>
          <p class="chapo">Qui paie, qui est payé, où va l’argent. Survolez ou touchez un nœud pour ses montants, cliquez pour sa fiche. <a href="lisez-moi.html">Comment lire ce diagramme</a>.</p>
        </div>
        <div class="hf-entrees">
          <button type="button" class="hf-outil hf-explorer-bouton" aria-keyshortcuts="/" title="Explorer et rechercher (touche /)" onClick=${set({ panneau: 'explorer' })}>Explorer</button>
          <button type="button" class="hf-outil hf-demo-bouton" title="L’outil en quelques vues commentées" onClick=${() => lancerDemo(this)}>Démo</button>
          ${videoDisponible(D) ? html`<button type="button" class="hf-outil hf-video-bouton" title="La démo en vidéo, sous-titrée" onClick=${set({ panneau: 'video' })}>Vidéo</button>` : null}
        </div>
      </header>

      <section class="hf-indicateurs" aria-label="Périmètre, indicateurs clés et année">
        <div class="hf-perimetres" role="group" aria-label="Périmètre">
          ${choixPerimetre.map(k => html`<div class=${'hf-indicateur choix' + (S.perimetre === k.id ? ' actif' : '')} key=${k.id}>
            <div class="libelle"><button type="button" class="hf-puce hf-choix" aria-pressed=${S.perimetre === k.id ? 'true' : 'false'} aria-describedby=${'hf-ind-' + k.id} onClick=${() => this.choisirPerimetre(k.id)}>${k.libelle}</button></div>
            <div id=${'hf-ind-' + k.id}>
              <div class="valeur hf-num">${k.value}</div>
              <div class="detail">${k.sub}</div>
            </div>
          </div>`)}
        </div>
        ${kpis.map(k => html`<div class="hf-indicateur">
          <div class="libelle">${k.label}</div>
          <div class="valeur hf-num">${k.value}</div>
          <div class="detail">${k.sub}</div>
        </div>`)}
        <div class="hf-annees" role="group" aria-labelledby="hf-titre-annee">
          <div class="libelle" id="hf-titre-annee">Année</div>
          <div class="hf-puces">${annees}</div>
          <div class="reglage-note">${Y.provisoire ? `Données ${S.year} provisoires` : ESPACE}</div>
        </div>
      </section>

      <main class="hf-principal">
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
                ${Object.keys(M.YEARS).filter(y => +y !== +S.year).map(y => html`<option value=${y}>${y}</option>`)}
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
              <select class="hf-select" id="hf-profession" value=${S.profession} onChange=${e => this.setState({ profession: e.target.value, hoverNode: null })}>
                <option value="">Toutes les professions</option>
                ${M.PROFESSIONS.map(p => html`<option value=${p.id}>${p.label}</option>`)}
              </select>
            </div>
          </div>
        </section>

        ${bandeau ? html`<div class="hf-bandeau"><strong>${bandeau.titre}</strong> · ${bandeau.note}</div>` : null}

        ${vue && vue.filtre && !isole ? html`<div class="hf-bandeau hf-filtre" role="status">
          <strong>Vue filtrée</strong> (${libFiltre}) : <span class="hf-num">${fmt(g ? g.total : 0)}</span>, soit ${pct(g ? g.total : 0, g ? g.totalPerimetre : 1)} ${dePerimetre(perim.libelle)} ${S.year}.
          ${aval ? html` <span class="hf-statut calcule">Calculé</span> ${PRORATA}` : null}
          ${' '}Les indicateurs ci-dessus portent sur l’ensemble du périmètre.
        </div>` : null}
        ${this.comparaison ? html`<div class="hf-bandeau hf-comparaison" role="status">
          <strong>Comparaison ${this.comparaison.annee} → ${S.year}</strong> : ${fmt(this.graph.total)} contre ${fmt(this.comparaison.total.ref)}${this.comparaison.total.pct != null ? html` (<span class="hf-num">${fmtEcart(this.comparaison.total.ecart)}, ${pctEcart(this.comparaison.total.pct)}</span>)` : null} ; écart de chaque nœud entre parenthèses, dans le tableau des flux, la fiche et l’export CSV.
          <span class="hf-statut calcule">Calculé</span> ${limitesComparaison(M, D, this.comparaison, S.year)}
        </div>` : null}
        ${nEntite ? html`<div class=${'hf-bandeau hf-entite' + (isole ? ' isole' : '')}>
          <div class="hf-entite-texte">
            <nav class="hf-ariane" aria-label="Niveaux de l’entité">
              <strong>${isole ? 'Vue isolée :' : 'Vue centrée sur'}</strong>${' '}<ol>${chemin.map((c, i) => i < chemin.length - 1
                ? html`<li key=${c.id}><button type="button" class="hf-lien" title=${'Remonter à « ' + c.libelle + ' »'} onClick=${() => this.remonter(c.id)}>${c.libelle}</button></li>`
                : html`<li key=${c.id} aria-current="location">« ${c.libelle} »</li>`)}</ol>
            </nav>
            <span role="status"> : <span class="hf-num">${fmt(nBase.value)}</span>, ${pct(nBase.value, vue.base.total)} ${dePerimetre(perim.libelle)} ${S.year}${Y.provisoire ? ' (provisoire)' : ''}
              <span class=${'hf-statut ' + statutEnt}>${LIBELLES_STATUT[statutEnt]}</span>${S.detailler && detailEnt && !vue.opts.modes ? ` · détail ${detailEnt.libelle}` : ''}${vue.opts.detailMembres ? ' · emplois : profil de l’offreur (hypothèse)' : ''}${vue.opts.modes && isole ? ' · par mode de rémunération' : ''}${isole && autresFiltres ? html` · ${autresFiltres} : <span class="hf-num">${fmt(g ? g.total : 0)}</span>` : null}${isole && aval ? html` · aval au prorata <span class="hf-statut calcule">Calculé</span>` : null}${!isole && forces.length ? ` · colonne des ${forces.map(f => LIB_FORCE[f]).join(' et des ')} détaillée pour l’afficher` : ''}.</span>
          </div>
          <span class="hf-entite-actions">
            ${detailEnt ? html`<button type="button" class="hf-outil" aria-pressed=${S.detailler && !vue.opts.modes ? 'true' : 'false'} title=${'Détailler ' + detailEnt.libelle} onClick=${() => this.setState({ detailler: !S.detailler, modes: false, entite: estMode(M, S.entite) ? M.MODES.mode(S.entite).parent : S.entite, yOver: {}, hoverNode: null })}>Détailler</button>` : null}
            ${modesEnt ? html`<button type="button" class="hf-outil" aria-pressed=${S.modes && S.isoler ? 'true' : 'false'} title="Insérer la colonne des modes de rémunération entre les financeurs et l’offreur" onClick=${this.basculerModes}>Par mode de rémunération</button>` : null}
            <button type="button" class="hf-outil" onClick=${set({ panneau: 'fiche' })}>Fiche</button>
            <button type="button" class="hf-outil" aria-pressed=${S.isoler ? 'true' : 'false'} onClick=${this.basculerIsolement}>N’afficher que ses flux</button>
            <button type="button" class="hf-outil" onClick=${this.quitterEntite}>Quitter la vue</button>
          </span>
        </div>` : null}

        <div class="hf-scene">
          <div class="hf-diagramme" id="hf-diagramme" ref=${this.refConteneur} onPointerDownCapture=${this.onPointerCapture}>
            ${diagramme}
            ${infobulle ? html`<div class="hf-infobulle">
              <div class="nom">${infobulle.nom}</div>
              <div class="hf-num"><span class="montant">${infobulle.montant}</span> <span class="part">${infobulle.part}</span></div>
            </div>` : null}
          </div>
          ${S.parcours ? html`<${CarteParcours} app=${this} />` : null}
        </div>
        <p class="hf-aide hf-invisible" id="hf-diagramme-aide">${D.textes.aide_diagramme}</p>

        <section class=${'hf-legende' + (legendeOuverte ? ' ouverte' : '')} aria-label="Légende et sources">
          <div class="hf-legende-tete">
            <button type="button" class="hf-legende-bouton" aria-expanded=${legendeOuverte ? 'true' : 'false'} aria-controls="hf-legende-detail"
              onClick=${() => this.setState({ legendeOuverte: !legendeOuverte })}><span aria-hidden="true">${legendeOuverte ? '▾' : '▸'}</span> Légende et sources</button>
            <span class="titre">${mode ? mode.desc : 'Couleur des nœuds'}.</span>
            ${legende.estimation ? html`<span class="element"><span class="hachures"></span>estimation</span>` : null}
            ${legende.ecart ? html`<span class="element"><span class="hachures ecart"></span>${S.perimetre === 'ondam' ? 'écart d’arrondi' : 'écart de répartition'}</span>` : null}
            <span class="hf-sources">Sources : DREES, comptes de la santé, édition ${D.agregats.edition_drees} ; ONDAM réalisé : Commission des comptes de la sécurité sociale.</span>
          </div>
          <div class="hf-legende-detail" id="hf-legende-detail" hidden=${!legendeOuverte}>
            ${legende.sections.map(sec => html`<div class="section" key=${sec.id}>
              <span class="section-titre">${sec.titre} :</span>
              <span class="elements">${sec.elements.map(e => html`<span class="element">${pastille(e.couleur)}${e.libelle}</span>`)}</span>
            </div>`)}
            <p class="methodo">${this.noteMethodologique()}</p>
          </div>
        </section>
      </main>

      <footer class="hf-pied">
        <span class="signature">${pied.signature}</span>
        <nav class="hf-doc" aria-label="Documentation">
          <a href="lisez-moi.html">Lisez-moi</a><a href="guide.html">Guide</a><a href="sources-et-methodes.html">Sources et méthodes</a><a href="a-propos.html">À propos</a>
        </nav>
        <span class="infos">
          <span>Version ${site.version}</span>
          <span>Mise à jour : ${dateLongue(site.mise_a_jour)}</span>
          <span class="prototype">${pied.prototype}</span>
          <button type="button" class="hf-lien" onClick=${set({ panneau: 'limites' })}>Limites</button>
        </span>
      </footer>

      <${Fiche} fiche=${fiche} fermer=${this.fermer} app=${this} />
      ${S.panneau === 'limites' ? html`<${Limites} textes=${D.textes} fermer=${this.fermer} />` : null}
      ${S.panneau === 'aide' ? html`<${Aide} textes=${D.textes} fermer=${this.fermer} />` : null}
      ${S.panneau === 'tableau' ? html`<${TableauFlux} app=${this} fermer=${this.fermer} />` : null}
      ${S.panneau === 'explorer' ? html`<${Explorer} app=${this} fermer=${this.fermer} />` : null}
      ${S.panneau === 'video' && videoDisponible(D) ? html`<${Video} app=${this} fermer=${this.fermer} />` : null}
      ${repere ? html`<${Repere} cible=${repere} />` : null}
    </div>`;
  }
}
