// Application : réglages, bandeaux, diagramme, légende, fiche, panneau « Limites ».
//
// Portage du composant du prototype d'origine (même état, mêmes interactions),
// avec les corrections du lot 0 : fiche (montant de la vue, part du périmètre,
// statut réel), filtre destination désactivé hors CSBM, bandeau DCSi suivant
// l'année, aide hors du diagramme, touche Échap, pied de page et limites.

import { Component } from 'preact';
import { html } from './html.js';
import { rendreDiagramme } from './diagramme.js';
import { contenuFiche, Fiche, dePerimetre } from './fiche.js';
import { Limites } from './limites.js';
import { NEUTRE } from './couleurs.js';
import { fmt, fmtFourchette, pct, dateLongue } from '../format.js';
import { gabarit } from '../donnees.js';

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

function Puce({ label, actif, accent, desactive, onClick }) {
  return html`<button type="button" class="hf-puce" aria-pressed=${actif ? 'true' : 'false'} disabled=${!!desactive}
    style=${actif && accent ? `--puce-accent: ${accent}` : ''} onClick=${onClick}>${label}</button>`;
}

export class App extends Component {
  constructor(props) {
    super(props);
    this.state = {
      W: 1400, H: 720,
      year: props.modele.DEFAULT_YEAR, theme: 'sobre', colorMode: 'neutre', detail: DETAIL_VIDE, profession: '',
      activeFin: null, activeGroup: null, perimetre: 'csbm',
      hoverNode: null, selected: null, limites: false,
      z: 1, px: 0, py: 0, yOver: {},
    };
    this.importations = {};
  }

  componentDidMount() {
    this.observateur = new ResizeObserver(es => {
      const r = es[0].contentRect;
      this.setState({ W: Math.max(900, Math.round(r.width)), H: Math.max(520, Math.round(r.height)) });
    });
    if (this.conteneur) this.observateur.observe(this.conteneur);
    window.addEventListener('pointermove', this.onMove);
    window.addEventListener('pointerup', this.onUp);
    window.addEventListener('keydown', this.onKey);
  }

  componentWillUnmount() {
    this.observateur.disconnect();
    window.removeEventListener('pointermove', this.onMove);
    window.removeEventListener('pointerup', this.onUp);
    window.removeEventListener('keydown', this.onKey);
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

  // ---- Interactions ----
  onWheel = e => {
    e.preventDefault();
    const r = this.conteneur.getBoundingClientRect();
    const cx = e.clientX - r.left, cy = e.clientY - r.top, z0 = this.state.z;
    const z = Math.min(4, Math.max(0.4, z0 * (e.deltaY < 0 ? 1.12 : 0.893))), k = z / z0;
    this.setState({ z, px: cx - (cx - this.state.px) * k, py: cy - (cy - this.state.py) * k });
  };
  onBgDown = e => { this.action = { t: 'pan', x: e.clientX, y: e.clientY, px: this.state.px, py: this.state.py }; };
  onNodeDown = id => e => {
    e.stopPropagation();
    const n = this.graph && this.graph.nodes[id];
    this.action = { t: 'node', id, y: e.clientY, oy: n ? n.y : 0 };
    this.dragged = false;
  };
  onMove = e => {
    const a = this.action;
    if (!a) return;
    if (a.t === 'pan') this.setState({ px: a.px + (e.clientX - a.x), py: a.py + (e.clientY - a.y) });
    else if (a.t === 'node') {
      if (Math.abs(e.clientY - a.y) > 3) this.dragged = true;
      const dy = (e.clientY - a.y) / this.state.z;
      this.setState({ yOver: { ...this.state.yOver, [a.id]: a.oy + dy } });
    }
  };
  onUp = () => { this.action = null; };
  onNodeClick = id => () => {
    if (this.dragged) { this.dragged = false; return; }
    this.setState({ selected: id });
  };
  onKey = e => {
    if (e.key === 'Escape' && (this.state.selected || this.state.limites)) this.setState({ selected: null, limites: false });
  };
  fermer = () => this.setState({ selected: null, limites: false });
  reinitialiser = () => this.setState({
    activeFin: null, activeGroup: null, perimetre: 'csbm', colorMode: 'neutre', detail: DETAIL_VIDE, profession: '',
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
  linkColor(l) {
    const S = this.state;
    // survol : tous les flux du nœud survolé prennent sa couleur
    if (S.hoverNode && (l.a === S.hoverNode || l.b === S.hoverNode)) return this.nodeColor(this.graph.nodes[S.hoverNode]);
    // profession : flux hors champ en neutre
    if (this.scope && !this.scope.links.has(l.a + '>' + l.b)) return NEUTRE;
    if (S.colorMode === 'amont') return this.nodeColor(this.graph.nodes[l.a]);
    if (S.colorMode === 'aval') return this.nodeColor(this.graph.nodes[l.b]);
    // neutre : une profession choisie est colorée (par nœud aval) pour ressortir
    if (this.scope) return this.nodeColor(this.graph.nodes[l.b]);
    return NEUTRE;
  }
  computeScope(g) {
    const M = this.props.modele, prof = this.state.profession;
    if (!prof) return null;
    const P = M.PROFESSIONS.find(p => p.id === prof);
    if (!P) return null;
    let ids = P.actorIds.slice();
    if (!this.state.detail.off) ids = ids.map(id => M.AGG_ACTEUR_MAP[id] || id);
    const actorSet = new Set(ids.filter(id => g.nodes[id]));
    const intermFed = new Set();
    g.links.forEach(l => { if (actorSet.has(l.a) && g.nodes[l.b] && g.nodes[l.b].kind === 'interm') intermFed.add(l.b); });
    const nodes = new Set(), links = new Set();
    g.links.forEach(l => {
      if (actorSet.has(l.a) || actorSet.has(l.b) || intermFed.has(l.a)) { links.add(l.a + '>' + l.b); nodes.add(l.a); nodes.add(l.b); }
    });
    return { nodes, links, actorSet };
  }
  finFilter() { return this.state.activeFin || (this.state.perimetre === 'ondam' ? 'secu' : null); }
  finMatch(fin, ff) { return ff === 'secu' ? !!this.props.modele.SECU_SET[fin] : fin === ff; }
  // Le filtre destination n'a d'effet qu'en CSBM (seul périmètre où l'aval est affiché).
  groupFilter() { return this.state.perimetre === 'csbm' ? this.state.activeGroup : null; }
  linkOpacity(l) {
    const { hoverNode } = this.state;
    const activeGroup = this.groupFilter();
    let op = 0.72; const dim = 0.04;
    const ff = this.finFilter();
    if (ff) op = this.finMatch(l.financeur, ff) ? (l.kind === 'fin' ? 0.82 : 0.55) : dim;
    if (activeGroup) {
      if (l.kind === 'dest' || l.kind === 'mid') op = ((l.group === activeGroup) || (l.kind === 'mid' && activeGroup === 'biens')) ? Math.min(Math.max(op, 0.7), 0.85) : dim;
      else op = Math.min(op, 0.12);
    }
    if (this.scope) op = this.scope.links.has(l.a + '>' + l.b) ? Math.max(op, 0.82) : 0.03;
    if (hoverNode) op = (l.a === hoverNode || l.b === hoverNode) ? 0.9 : 0.035;
    return op;
  }
  voisins(id) {
    if (!this.cacheVoisins || this.cacheVoisins.id !== id || this.cacheVoisins.g !== this.graph) {
      const s = new Set();
      if (this.graph) this.graph.links.forEach(l => { if (l.a === id) s.add(l.b); if (l.b === id) s.add(l.a); });
      this.cacheVoisins = { id, g: this.graph, s };
    }
    return this.cacheVoisins.s;
  }
  nodeDim(n) {
    const { hoverNode } = this.state;
    const activeGroup = this.groupFilter();
    if (hoverNode) return (n.id === hoverNode || this.voisins(hoverNode).has(n.id)) ? 1 : 0.14;
    if (this.scope) return this.scope.nodes.has(n.id) ? 1 : 0.12;
    let op = 1; const ff = this.finFilter();
    if (ff && n.kind === 'financeur') op = this.finMatch(n.id, ff) ? 1 : 0.2;
    if (activeGroup && n.kind === 'dest') op = (n.group === activeGroup) ? 1 : 0.2;
    return op;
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
    const annees = Object.keys(M.YEARS).map(y => html`<${Puce} label=${y} actif=${String(S.year) === y} onClick=${set({ year: +y, yOver: {} })} />`);
    const habillages = HABILLAGES.map(([k, l]) => html`<${Puce} label=${l} actif=${S.theme === k} onClick=${set({ theme: k })} />`);
    const perimetres = ['csbm', 'ondam', 'dcsi'].map(k => html`<${Puce} label=${M.PERIMETRES[k].libelle} actif=${S.perimetre === k} onClick=${set({ perimetre: k })} />`);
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

    // Bandeau des indicateurs
    const imports = this.importationsDe(S.year);
    const kpis = [
      { label: 'CSBM ' + S.year, value: fmt(Y.csbm), sub: 'Soins & biens médicaux' },
      { label: 'DCSi', value: fmt(Y.dcsi), sub: 'Dépense courante (large)' },
      { label: 'ONDAM', value: fmt(Y.ondam), sub: 'Objectif voté (LFSS)' },
      { label: 'Reste à charge', value: (Y.fin.menages * 100).toFixed(1).replace('.', ',') + ESPACE + '%', sub: fmt(Y.csbm * Y.fin.menages) + ' · ménages' },
      { label: 'Importations', value: '≈ ' + fmt(imports.valeur), sub: imports.fourchette ? 'Estimation : ' + fmtFourchette(imports.fourchette) : 'Sorties du territoire (estim.)', fort: true },
    ];

    // Bandeau de périmètre (hors CSBM)
    const bandeau = S.perimetre !== 'csbm'
      ? { titre: perim.libelle + ' — ' + perim.nom_complet, note: gabarit(perim.note, { montant: fmt(Y.dcsi), annee: S.year }) }
      : null;

    // Infobulle de survol
    let infobulle = null;
    if (S.hoverNode && g && g.nodes[S.hoverNode]) {
      const n = g.nodes[S.hoverNode];
      infobulle = { nom: n.label, montant: fmt(n.value), part: '· ' + pct(n.value, g.total) + ' ' + dePerimetre(perim.libelle) + ' · cliquez pour la fiche' };
    }

    // Légende
    const pastille = c => html`<span class="pastille" style=${{ background: c }}></span>`;
    const mode = MODES_COULEUR.find(m => m.id === S.colorMode);
    const legende = [
      ['AMO + État', M.FINANCEURS[0].color], ['AMC', M.FINANCEURS[1].color], ['Ménages', M.FINANCEURS[2].color],
      ['Établissements', M.CATS.hop_pub.color], ['Professions de ville', M.CATS.ville.color], ['Pharma & biens méd.', M.CATS.medicament.color],
      ['Salaires', M.GROUPS.salaires.color], ['Revenus libéraux', M.GROUPS.revenus.color], ['Charges externes', M.GROUPS.charges.color],
      ['Biens & imports', M.GROUPS.biens.color], ['Prélèvements', M.GROUPS.prelevements.color], ['Autres', M.GROUPS.autres.color],
    ];
    const ecartsVisibles = g && Object.values(g.nodes).some(n => n.kind === 'ecart');

    const fiche = S.selected ? contenuFiche(this, S.selected) : null;
    const site = D.site, pied = D.textes.pied_de_page;

    return html`<div class="hf-root" data-style=${S.theme}>
      <header class="hf-entete">
        <div style="min-width: 0">
          <div class="surtitre">Cartographie interactive · Comptes de la santé</div>
          <h1>Les flux financiers de la santé en France</h1>
          <div class="chapo">Financeurs → acteurs → intermédiaires → destinations. Survolez un nœud pour voir le montant de chaque connecteur. <strong>Source : DREES, Comptes de la santé.</strong></div>
        </div>
        <div class="reglages">
          <div class="reglage"><div class="reglage-titre">Année</div><div class="hf-puces">${annees}</div></div>
          <div class="reglage"><div class="reglage-titre">Style</div><div class="hf-puces">${habillages}</div></div>
        </div>
      </header>

      <div class="hf-indicateurs">
        ${kpis.map(k => html`<div class=${'hf-indicateur' + (k.fort ? ' fort' : '')}>
          <div class="libelle">${k.label}</div>
          <div class="valeur hf-num">${k.value}</div>
          <div class="detail">${k.sub}</div>
        </div>`)}
      </div>

      <div class="hf-barre">
        <div class="hf-groupe"><span class="hf-groupe-titre">Périmètre</span><div class="hf-puces">${perimetres}</div></div>
        <div class="hf-groupe"><span class="hf-groupe-titre">Couleurs</span><div class="hf-puces retour">${couleurs}</div></div>
        <div class="hf-groupe"><span class="hf-groupe-titre">Détails</span><div class="hf-puces">${details}</div></div>
        <button type="button" class="hf-reinitialiser" onClick=${this.reinitialiser}>↺ Réinitialiser</button>
      </div>

      <div class="hf-barre filtres">
        <div class="hf-groupe"><span class="hf-groupe-titre">Financeur</span><div class="hf-puces retour">${financeurs}</div></div>
        <div class="hf-groupe"><span class="hf-groupe-titre">Destination</span><div class="hf-puces retour">${destinations}</div></div>
        <div class="hf-groupe">
          <span class="hf-groupe-titre">Profession</span>
          <select class="hf-select" aria-label="Profession" value=${S.profession} onChange=${e => this.setState({ profession: e.target.value, hoverNode: null })}>
            <option value="">Toutes les professions</option>
            ${M.PROFESSIONS.map(p => html`<option value=${p.id}>${p.label}</option>`)}
          </select>
        </div>
      </div>

      ${bandeau ? html`<div class="hf-bandeau"><strong>${bandeau.titre}</strong> · ${bandeau.note}</div>` : null}

      <div class="hf-diagramme" ref=${this.refConteneur}>
        ${diagramme}
        ${infobulle ? html`<div class="hf-infobulle">
          <div class="nom">${infobulle.nom}</div>
          <div class="hf-num"><span class="montant">${infobulle.montant}</span> <span class="part">${infobulle.part}</span></div>
        </div>` : null}
      </div>
      <div class="hf-aide">${D.textes.aide_diagramme}</div>

      <div class="hf-legende">
        <span class="etiquette">Légende</span>
        <span class="titre">${mode ? mode.desc : 'Couleur des nœuds'} :</span>
        ${legende.map(([l, c]) => html`<span class="element">${pastille(c)}${l}</span>`)}
        <span class="element"><span class="hachures"></span>estimation</span>
        ${ecartsVisibles ? html`<span class="element"><span class="hachures ecart"></span>écart de répartition</span>` : null}
        <span class="methodo">${D.textes.note_methodologique}</span>
      </div>

      <footer class="hf-pied">
        <span class="signature">${pied.signature}</span>
        <span class="infos">
          <span>Version ${site.version}</span>
          <span>Mise à jour : ${dateLongue(site.mise_a_jour)}</span>
          <span class="prototype">${pied.prototype}</span>
          <button type="button" class="hf-lien" onClick=${set({ limites: true })}>Limites</button>
        </span>
      </footer>

      <${Fiche} fiche=${fiche} fermer=${this.fermer} />
      ${S.limites ? html`<${Limites} textes=${D.textes} fermer=${this.fermer} />` : null}
    </div>`;
  }
}
