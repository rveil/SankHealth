// « Explorer » : porte d'entrée de l'outil, en trois onglets (version 0.56.0) :
// « Rechercher » (recherche au clavier des entités, des questions et des
// parcours ; flux d'au moins un montant), « Arborescences » (arbres des
// colonnes, comme les fenêtres « i », et des autres entités) et
// « Questions » (questions de lecture par thème, chacune ouvrant la vue qui y
// répond, avec un court texte). Chaque ligne d'entité sélectionne l'entité et ouvre sa
// fiche dans le panneau. Pleinement utilisable au téléphone (liste, sans diagramme).

import { Component } from 'preact';
import { html } from './html.js';
import { Fenetre } from './fenetre.js';
import { Puce } from './volets.js';
import { fmt, pct } from '../format.js';
import { indexDesEntites, rechercher, TYPES, SOUS_TYPES_ORGANISMES } from '../index-entites.js';
import { COLONNES, contenuColonne } from '../arborescences.js';
import { Arbre, titreColonne, phraseNiveaux, estArbre } from './arborescence.js';
import { md } from './organismes.js';
import { dePerimetre } from './fiche.js';
import { questions, parcoursGuides, allerEtape, etapeDeLaDemo, fenetreFlottante, variables } from './parcours.js';
import { reponseQuestion } from '../parcours.js';
import { rechercherQuestions } from '../questions.js';
import { lireSeuil, fluxAuDessus } from '../filtre-montant.js';

// Aide au survol du champ « Lister les flux d'au moins … Md€ » (version 0.58.0).
const AIDE_SEUIL = 'Liste les flux qui atteignent ce montant : le diagramme et les montants des nœuds ne changent pas.';

// Arbres de l'onglet « Arborescences » (version 0.59.0), dans l'ordre des
// puces : colonnes du diagramme (colonne: true), puis arbres de l'index.
export const ARBRES = [
  { id: 'perimetres', libelle: 'Périmètres' },
  { id: 'financeurs', libelle: 'Financeurs', colonne: true },
  { id: 'modes', libelle: 'Modes', colonne: true },
  { id: 'offreurs', libelle: 'Offreurs', colonne: true },
  { id: 'intermediaires', libelle: 'Intermédiaires', colonne: true },
  { id: 'destinations', libelle: 'Destinations', colonne: true },
  { id: 'pathologies', libelle: 'Pathologies' },
  { id: 'professions', libelle: 'Professions' },
  { id: 'organismes', libelle: 'Organismes' },
];

// Onglets d'« Explorer » (version 0.56.0).
export const ONGLETS = [
  { id: 'rechercher', libelle: 'Rechercher' },
  { id: 'arborescences', libelle: 'Arborescences' },
  { id: 'questions', libelle: 'Questions' },
];

// Arbre tiré des lignes de l'index (rangées parent d'abord, avec leur niveau) :
// nœuds au format de l'arbre des colonnes (src/interface/arborescence.js).
// Arbre des organismes (version 0.58.0) : chaque organisme sous son
// organisme de rattachement (« parent », data/organismes.json : caisse sous
// son régime, organisme complémentaire sous sa famille, établissement sous sa
// catégorie, groupe de cliniques sous « Cliniques privées ») ; les organismes
// sans parent sont rangés par sous-type, dans l'ordre des intertitres.
// [{ id, libelle, noeuds }], un groupe par sous-type qui a des racines.
export function arbreOrganismes(lignes) {
  const ids = new Set(lignes.map(e => e.id));
  const enfants = id => lignes.filter(e => e.parent === id);
  const ranger = (e, niveau, acc) => { acc.push({ ...e, niveau }); for (const c of enfants(e.id)) ranger(c, niveau + 1, acc); return acc; };
  return SOUS_TYPES_ORGANISMES.map(st => {
    const racines = lignes.filter(e => e.sousType === st.id && !(e.parent && ids.has(e.parent)));
    return { id: st.id, libelle: st.libelle, noeuds: arbreDepuisIndex(racines.flatMap(e => ranger(e, 0, []))) };
  }).filter(g => g.noeuds.length);
}

export function arbreDepuisIndex(lignes) {
  const racines = [], pile = [];
  for (const e of lignes) {
    const organisme = e.type === 'organismes';
    const n = { id: e.id, libelle: e.libelle, montant: e.montant, etat: e.etat || null, enfants: [], niveaux: 1, attr: 'data-entite',
      texteMontant: e.montant == null ? '—' : organisme ? md(e.montant) : fmt(e.montant), info: organisme ? e.champCourt : null };
    const niveau = e.niveau || 0;
    while (pile.length > niveau) pile.pop();
    (pile.length ? pile[pile.length - 1].enfants : racines).push(n);
    pile.push(n);
  }
  const profondeur = n => (n.niveaux = 1 + Math.max(0, ...n.enfants.map(profondeur)));
  racines.forEach(profondeur);
  return racines;
}

export class Explorer extends Component {
  constructor(props) {
    super(props);
    this.state = { requete: '', seuil: '', onglet: props.onglet || 'rechercher' };
  }

  componentDidMount() { this.saisieDemo(); }
  componentWillUnmount() { clearTimeout(this.minuterie); }

  // Étape de la démo qui zoome sur « Explorer » : une recherche d'exemple est
  // saisie lettre à lettre, puis effacée, et la mise en évidence passe de la
  // recherche à la rubrique « Questions ». Un utilisateur qui tape lui-même
  // interrompt la séquence. Mouvement réduit : texte saisi d'un coup, sans suite.
  saisieDemo() {
    const { app } = this.props, etape = etapeDeLaDemo(app);
    if (!etape || !etape.saisie) return;
    const texte = etape.saisie;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { this.setState({ requete: texte }); return; }
    let i = 0;
    const frapper = () => {
      i += 1;
      this.setState({ requete: texte.slice(0, i) });
      if (i < texte.length) this.minuterie = setTimeout(frapper, 230);
      else if (etape.puis) {
        this.minuterie = setTimeout(() => {
          if (etapeDeLaDemo(app) !== etape) return;
          this.setState({ requete: '' });
          app.setState({ repereSuite: true });
        }, 3200);
      }
    };
    this.minuterie = setTimeout(frapper, 900);
  }

  index() {
    const { app } = this.props, { modele, donnees } = app.props, annee = app.state.year;
    if (!this.cache || this.cache.annee !== annee) this.cache = { annee, index: indexDesEntites(modele, donnees, annee) };
    return this.cache.index;
  }

  // Choisir une entité ferme « Explorer », la sélectionne et ouvre sa fiche
  // dans le panneau (un membre de niveau 2 ou un mode : dans le zoom de son
  // offreur) ; fermer la fiche garde la vue.
  ouvrir = e => this.props.app.ouvrirEtat(e.etat);

  onCle = ev => {
    if (ev.key === 'ArrowDown') {
      ev.preventDefault();
      const premier = this.liste && this.liste.querySelector('button');
      if (premier) premier.focus();
    } else if (ev.key === 'Enter') {
      const r = rechercher(this.index(), this.state.requete, 1);
      if (r.length) { ev.preventDefault(); this.ouvrir(r[0]); return; }
      const qs = rechercherQuestions([...parcoursGuides(this.props.app), ...questions(this.props.app)], this.state.requete, 1);
      if (qs.length) { ev.preventDefault(); allerEtape(this.props.app, qs[0].question, 0); }
    }
  };
  onCleListe = ev => {
    if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') return;
    const boutons = [...this.liste.querySelectorAll('button')];
    const i = boutons.indexOf(document.activeElement);
    if (i < 0) return;
    ev.preventDefault();
    if (ev.key === 'ArrowUp' && i === 0) { this.champ && this.champ.focus(); return; }
    const j = Math.max(0, Math.min(boutons.length - 1, i + (ev.key === 'ArrowDown' ? 1 : -1)));
    boutons[j].focus();
  };

  ligne(e, { type = false } = {}) {
    const { app } = this.props, M = app.props.modele;
    const libType = type ? (TYPES.find(t => t.id === e.type) || {}).libelle : null;
    const organisme = e.type === 'organismes';
    const part = organisme ? e.champCourt : e.part != null ? `${pct(e.part, 1)} ${e.partLibelle || dePerimetre(M.PERIMETRES[e.perimetre].libelle)}` : M.PERIMETRES[e.perimetre].libelle;
    return html`<li key=${e.type + e.id} class=${'hf-explorer-ligne' + (e.niveau ? ' sous' : '') + (e.niveau === 2 ? ' sous2' : '') + (e.niveau > 2 ? ' sous3' : '')}>
      <button type="button" data-entite=${e.id} onClick=${() => this.ouvrir(e)}>
        <span class="nom">${e.libelle}${libType ? html`<span class="type"> · ${libType}</span>` : null}</span>
        <span class="hf-num montant">${e.montant != null ? (organisme ? md(e.montant) : fmt(e.montant)) : '—'}</span>
        <span class=${organisme ? 'part champ' : 'hf-num part'}>${part}</span>
      </button>
    </li>`;
  }

  // Flux d'au moins le seuil saisi (milliards d'euros), pour l'année et le
  // périmètre affichés : chaque extrémité sélectionne son bloc.
  fluxSection(seuil) {
    const { app } = this.props, S = app.state, M = app.props.modele;
    const flux = fluxAuDessus(M, S.year, S.perimetre, seuil), MAX = 40;
    const lib = M.PERIMETRES[S.perimetre].libelle;
    return html`<section key="flux" class="hf-explorer-section" aria-labelledby="hf-ex-flux">
      <h3 id="hf-ex-flux">Flux d’au moins ${fmt(seuil)}</h3>
      <p class="hf-perspective-note" role="status">${flux.length
        ? `${flux.length} flux ${flux.length > 1 ? 'atteignent' : 'atteint'} ce montant en ${S.year}, périmètre ${lib}${flux.length > MAX ? ` ; les ${MAX} plus gros sont listés` : ''}. Choisissez un bloc pour le sélectionner : ses flux, celui-ci compris, sont mis en avant.`
        : `Aucun flux n’atteint ce montant en ${S.year}, périmètre ${lib}.`}</p>
      <ul class="hf-explorer-liste hf-explorer-flux">${flux.slice(0, MAX).map(f => html`<li key=${f.a + '>' + f.b} class="hf-explorer-ligne flux" data-flux=${f.a + '>' + f.b}>
        <span class="nom"><button type="button" data-flux-bloc=${f.a} onClick=${() => app.ouvrirEtat(f.etatA)}>${f.libelleA}</button>
          <span aria-hidden="true"> → </span><span class="hf-invisible"> vers </span>
          <button type="button" data-flux-bloc=${f.b} onClick=${() => app.ouvrirEtat(f.etatB)}>${f.libelleB}</button></span>
        <span class="hf-num montant">${fmt(f.valeur)}</span>
        <span class="hf-num part">${f.part != null ? `${pct(f.part, 1)} ${S.perimetre === 'pathologies' ? 'du total de la cartographie' : dePerimetre(lib)}` : ''}</span>
      </li>`)}</ul>
    </section>`;
  }

  // Onglets (version 0.56.0) : rechercher, arborescences, questions. Motif « onglets »
  // de l'ARIA : flèches gauche et droite, Origine et Fin, activation
  // automatique ; seul l'onglet actif est dans l'ordre de tabulation.
  choisirOnglet = (id, focus = false) => {
    clearTimeout(this.minuterie);
    this.setState({ onglet: id }, () => {
      if (focus) { const b = document.getElementById('hf-onglet-' + id); if (b) b.focus(); }
      if (id === 'rechercher' && !focus && this.champ) this.champ.focus();
    });
  };
  onCleOnglets = ev => {
    const ids = ONGLETS.map(o => o.id), i = ids.indexOf(this.onglet());
    const j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: ids.length - 1 }[ev.key];
    if (j == null) return;
    ev.preventDefault();
    this.choisirOnglet(ids[(j + ids.length) % ids.length], true);
  };
  onglet() { return this.state.onglet || 'rechercher'; }

  // Onglet « Questions » : questions rangées par thème (data/parcours.json, « themes »).
  questionsSection() {
    const { app } = this.props, qs = questions(app);
    const themes = (app.props.donnees.parcours && app.props.donnees.parcours.themes) || [];
    const groupes = themes.map(t => ({ ...t, qs: qs.filter(q => q.theme === t.id) })).filter(g => g.qs.length);
    const sans = qs.filter(q => !themes.some(t => t.id === q.theme));
    if (sans.length) groupes.push({ id: 'autres', libelle: 'Autres questions', qs: sans });
    const ligne = p => html`<li key=${p.id} class="hf-explorer-ligne question">
      <button type="button" data-question=${p.id} onClick=${() => allerEtape(app, p, 0)}><span class="nom">${p.titre}</span><span class="type">${p.resume}</span></button>
    </li>`;
    return [html`<p key="note" class="hf-perspective-note" id="hf-ex-questions">Chaque question ouvre la vue qui y répond, avec une courte lecture. Une phrase tapée dans l’onglet « Rechercher » (« qui finance les hôpitaux publics ? ») retrouve la question et sa réponse. Les parcours de plusieurs vues sont proposés par le bouton « Parcours ».</p>`,
      ...groupes.map(g => html`<section key=${g.id} class="hf-explorer-section" aria-labelledby=${'hf-ex-theme-' + g.id}>
        <h3 id=${'hf-ex-theme-' + g.id}>${g.libelle}</h3>
        <ul class="hf-explorer-liste">${g.qs.map(ligne)}</ul>
      </section>`)];
  }

  // Onglet « Arborescences » (version 0.56.0 ; une rangée de puces et un seul
  // arbre à la fois depuis la version 0.59.0) : les arbres des fenêtres « i »
  // des colonnes (même code, src/arborescences.js), pour l'année et le
  // périmètre affichés, et ceux des périmètres, des pathologies, des
  // professions et des organismes, tirés de l'index des entités. Le choix de
  // l'arbre tient tant qu'« Explorer » est ouvert (état du composant).
  arbreChoisi() {
    return this.state.arbre || (this.props.app.state.perimetre === 'pathologies' ? 'pathologies' : 'financeurs');
  }
  onCleArbres = ev => {
    if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp'].includes(ev.key)) return;
    const boutons = [...ev.currentTarget.querySelectorAll('button')], i = boutons.indexOf(document.activeElement);
    if (i < 0) return;
    ev.preventDefault();
    const j = (i + (ev.key === 'ArrowRight' || ev.key === 'ArrowDown' ? 1 : -1) + boutons.length) % boutons.length;
    boutons[j].focus();
  };
  arborescencesSection(index) {
    const { app } = this.props, S = app.state, M = app.props.modele;
    const parIndex = n => app.ouvrirEtat(n.etat);
    const parType = id => index.filter(e => e.type === id);
    const choisi = this.arbreChoisi();
    const libellePuce = a => (a.id === 'offreurs' && S.perimetre !== 'csbm' ? 'Postes' : a.libelle);
    const titre = a => (a.colonne ? titreColonne(COLONNES.find(c => c.id === a.id), S.perimetre) : (TYPES.find(t => t.id === a.id) || {}).libelle);
    const a = ARBRES.find(x => x.id === choisi) || ARBRES[1];
    let corps;
    if (a.colonne) {
      const c = COLONNES.find(x => x.id === a.id);
      const contenu = S.perimetre === 'pathologies' ? { vide: 'La vue Pathologies n’a pas cette colonne : son arbre est sous la puce « Pathologies ».', groupes: [], niveaux: [] } : contenuColonne(M, S, c.id);
      const arbre = estArbre(c), niveaux = arbre && !contenu.vide ? phraseNiveaux(contenu) : null;
      corps = [
        niveaux ? html`<p class="hf-colonne-niveaux">${niveaux}</p>` : null,
        contenu.intro && !contenu.vide ? html`<p class="hf-perspective-note">${contenu.intro}</p>` : null,
        contenu.vide ? html`<p class="texte">${contenu.vide}</p>` : null,
        ...contenu.groupes.filter(g => g.noeuds.length).map((g, i) => html`<div key=${i}>
          ${g.titre ? html`<h4>${g.titre}</h4>` : null}
          ${g.note ? html`<p class="hf-perspective-note">${g.note}</p>` : null}
          <${Arbre} noeuds=${g.noeuds} ouvrir=${n => app.ouvrirBloc(n.etat, n.id)} libelle=${g.titre || titre(a)} arbre=${arbre} />
        </div>`)];
    } else if (a.id === 'organismes') {
      corps = [html`<p class="hf-perspective-note">Chaque montant est dans le champ de sa source (nommé avec l’organisme), distinct de la CSBM : il n’est pas la part d’un nœud du diagramme ; un organisme peut ainsi dépasser celui auquel il est rattaché. Un tiret signale un montant non publié pour l’année. Les parts et l’écart de champ sont dans les fiches.</p>`,
        ...arbreOrganismes(parType('organismes')).map(g => html`<div key=${g.id}><h4>${g.libelle}</h4><${Arbre} noeuds=${g.noeuds} ouvrir=${parIndex} libelle=${g.libelle} /></div>`)];
    } else {
      corps = [
        a.id === 'professions' ? html`<p class="hf-perspective-note">Exercice libéral et centres de santé : les professionnels salariés des établissements figurent dans les salaires hospitaliers (destinations).</p>` : null,
        html`<${Arbre} noeuds=${arbreDepuisIndex(parType(a.id))} ouvrir=${parIndex} libelle=${titre(a)} />`];
    }
    return [
      html`<div key="puces" class="hf-puces hf-choix-arbre" role="group" aria-label="Arbre affiché" onKeyDown=${this.onCleArbres}>
        ${ARBRES.map(x => html`<${Puce} key=${x.id} label=${libellePuce(x)} actif=${x.id === a.id} onClick=${() => this.setState({ arbre: x.id })} />`)}
      </div>`,
      html`<p key="note" class="hf-perspective-note">Montants de l’année ${S.year}, périmètre ${M.PERIMETRES[S.perimetre].libelle}, comme dans les fenêtres « i » des titres de colonnes. Un clic ouvre le bloc dans le diagramme, sa fiche ouverte. La recherche couvre toutes les entités.</p>`,
      html`<section key=${'arbre-' + a.id} class="hf-explorer-section" aria-labelledby="hf-ex-arbre">
        <h3 id="hf-ex-arbre">${titre(a)}</h3>${corps}</section>`,
    ];
  }

  // Onglet « Rechercher » : résultats de la recherche (entités, questions et
  // parcours), ou flux d'au moins le seuil saisi, ou une aide.
  rechercheSection(index) {
    const { app } = this.props, q = this.state.requete, seuil = lireSeuil(this.state.seuil);
    if (!q) return seuil != null ? [this.fluxSection(seuil)] : [html`<p key="aide" class="hf-perspective-note">Tapez un nom (« kiné », « CPAM », « Optam »), une phrase (« qui paie les dépassements ? ») ou un montant de flux. L’onglet « Arborescences » montre les arbres des colonnes et des autres entités, l’onglet « Questions » les questions par thème.</p>`];
    const trouvees = rechercherQuestions([...parcoursGuides(app), ...questions(app)], q, 3);
    const resultats = rechercher(index, q, 20);
    return [resultats.length
        ? html`<ul key="res" class="hf-explorer-liste" aria-label="Résultats">${resultats.map(e => this.ligne(e, { type: true }))}</ul>`
        : trouvees.length ? null : html`<p key="vide" class="texte">Aucune entité ne correspond à « ${q} ». Essayez un autre terme, ou parcourez l’onglet « Arborescences ».</p>`,
      trouvees.length ? html`<section key="trouvees" class="hf-explorer-section" aria-labelledby="hf-ex-questions-trouvees">
        <h3 id="hf-ex-questions-trouvees">${trouvees.some(t => t.question.type === 'parcours') ? 'Questions et parcours qui correspondent' : trouvees.length > 1 ? 'Questions qui correspondent' : 'Question qui correspond'}</h3>
        <ul class="hf-explorer-liste">${trouvees.map(({ question: p }) => {
          const parcours = p.type === 'parcours';
          const reponse = parcours ? p.resume : reponseQuestion(p, variables(app));
          return html`<li key=${p.id} class="hf-explorer-ligne question" data-question-trouvee=${p.id}>
            <button type="button" data-question=${p.id} onClick=${() => allerEtape(app, p, 0)}><span class="nom">${p.titre}</span>
              ${reponse ? html`<span class="reponse">${reponse}</span>` : null}<span class="type">${parcours ? `Parcours en ${p.etapes.length} étapes` : 'Voir la vue qui répond'}</span></button>
          </li>`;
        })}</ul>
      </section>` : null];
  }

  render({ app, fermer }) {
    const index = this.index(), q = this.state.requete, onglet = this.onglet();
    const seuil = lireSeuil(this.state.seuil);
    const S = app.state, M = app.props.modele;
    const nb = q ? rechercher(index, q, 20).length + rechercherQuestions([...parcoursGuides(app), ...questions(app)], q, 3).length : null;
    const provisoire = M.YEARS[S.year] && M.YEARS[S.year].provisoire;
    const contenu = onglet === 'arborescences' ? this.arborescencesSection(index) : onglet === 'questions' ? this.questionsSection() : this.rechercheSection(index);
    return html`<${Fenetre} titreId="hf-explorer-titre" classe="large hf-explorer" fermer=${fermer} flottante=${fenetreFlottante(app)}>
      <div class="tete">
        <div class="tete-ligne">
          <div>
            <div class="nature"><span class="type">Points d’entrée · ${S.year}${provisoire ? ' (données provisoires)' : ''}</span></div>
            <h2 id="hf-explorer-titre">Explorer</h2>
          </div>
          <button type="button" class="hf-fermer" onClick=${fermer} aria-label="Fermer l’explorateur">×</button>
        </div>
        <div class="hf-onglets" role="tablist" aria-label="Explorer" id="hf-explorer-onglets" onKeyDown=${this.onCleOnglets}>
          ${ONGLETS.map(o => html`<button key=${o.id} type="button" role="tab" id=${'hf-onglet-' + o.id} aria-controls="hf-explorer-panneau"
            aria-selected=${onglet === o.id ? 'true' : 'false'} tabindex=${onglet === o.id ? '0' : '-1'} data-focus-initial=${onglet === o.id && onglet !== 'rechercher' ? '' : undefined} onClick=${() => this.choisirOnglet(o.id)}>${o.libelle}</button>`)}
        </div>
        ${onglet === 'rechercher' ? html`<div class="hf-recherche">
          <label for="hf-recherche-champ">Rechercher un financeur, une profession, un poste, une destination, un organisme, ou une question</label>
          <input id="hf-recherche-champ" type="search" data-focus-initial autocomplete="off" spellcheck="false"
            placeholder="kiné, mutuelles, CPAM, Optam, IJ, hôpital…" value=${q}
            aria-describedby="hf-recherche-etat" ref=${el => { this.champ = el; }}
            onInput=${ev => { clearTimeout(this.minuterie); this.setState({ requete: ev.target.value }); }} onKeyDown=${this.onCle} />
          <div id="hf-recherche-etat" class="hf-invisible" aria-live="polite">${nb != null ? `${nb} résultat${nb > 1 ? 's' : ''}` : ''}</div>
        </div>
        <div class="hf-seuil">
          <label for="hf-seuil-champ" title=${AIDE_SEUIL}>Lister les flux d’au moins</label>
          <input id="hf-seuil-champ" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="10" value=${this.state.seuil}
            aria-label="Lister les flux d’au moins (Md€)" title=${AIDE_SEUIL} aria-describedby="hf-seuil-aide" aria-invalid=${this.state.seuil && seuil == null ? 'true' : 'false'}
            onInput=${ev => { clearTimeout(this.minuterie); this.setState({ seuil: ev.target.value }); }} />
          <span id="hf-seuil-unite" class="hf-seuil-unite" title=${AIDE_SEUIL}>Md€</span>
          <span id="hf-seuil-aide" class="hf-perspective-note">${this.state.seuil && seuil == null ? 'Saisissez un nombre, par exemple 10 ou 2,5.' : `Année ${S.year}, périmètre ${M.PERIMETRES[S.perimetre].libelle} ; le diagramme et les montants des nœuds ne changent pas.`}</span>
        </div>` : null}
      </div>
      <div class="corps" id="hf-explorer-panneau" role="tabpanel" aria-labelledby=${'hf-onglet-' + onglet} tabindex="-1"
        ref=${el => { this.liste = el; }} onKeyDown=${this.onCleListe}>
        ${contenu}
        <p class="hf-perspective-note">Montants de l’année ${S.year}, en milliards d’euros courants ; part du périmètre de rattachement (CSBM, sauf mention). Les destinations sont estimées (profils d’emploi des offreurs).</p>
      </div>
    <//>`;
  }
}
