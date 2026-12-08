// « Explorer » : porte d'entrée de l'outil. Questions de lecture (chacune ouvre
// la vue qui y répond, avec un court texte), index des entités par type et
// recherche au clavier. Chaque ligne d'entité sélectionne l'entité et ouvre sa
// fiche dans le panneau. Pleinement utilisable au téléphone (liste, sans diagramme).

import { Component } from 'preact';
import { html } from './html.js';
import { Fenetre } from './fenetre.js';
import { fmt, pct } from '../format.js';
import { indexDesEntites, rechercher, TYPES, SOUS_TYPES_ORGANISMES } from '../index-entites.js';
import { md } from './organismes.js';
import { dePerimetre } from './fiche.js';
import { questions, allerEtape, etapeDeLaDemo, fenetreFlottante } from './parcours.js';

export class Explorer extends Component {
  constructor(props) {
    super(props);
    this.state = { requete: '' };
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
      if (r.length) { ev.preventDefault(); this.ouvrir(r[0]); }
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
    const part = organisme ? e.champCourt : e.part != null ? `${pct(e.part, 1)} ${dePerimetre(M.PERIMETRES[e.perimetre].libelle)}` : M.PERIMETRES[e.perimetre].libelle;
    return html`<li key=${e.type + e.id} class=${'hf-explorer-ligne' + (e.niveau ? ' sous' : '') + (e.niveau === 2 ? ' sous2' : '') + (e.niveau > 2 ? ' sous3' : '')}>
      <button type="button" data-entite=${e.id} onClick=${() => this.ouvrir(e)}>
        <span class="nom">${e.libelle}${libType ? html`<span class="type"> · ${libType}</span>` : null}</span>
        <span class="hf-num montant">${e.montant != null ? (organisme ? md(e.montant) : fmt(e.montant)) : '—'}</span>
        <span class=${organisme ? 'part champ' : 'hf-num part'}>${part}</span>
      </button>
    </li>`;
  }

  render({ app, fermer }) {
    const index = this.index(), q = this.state.requete;
    const S = app.state, M = app.props.modele;
    const resultats = q ? rechercher(index, q, 20) : null;
    const provisoire = M.YEARS[S.year] && M.YEARS[S.year].provisoire;
    return html`<${Fenetre} titreId="hf-explorer-titre" classe="large hf-explorer" fermer=${fermer} flottante=${fenetreFlottante(app)}>
      <div class="tete">
        <div class="tete-ligne">
          <div>
            <div class="nature"><span class="type">Points d’entrée · ${S.year}${provisoire ? ' (données provisoires)' : ''}</span></div>
            <h2 id="hf-explorer-titre">Explorer</h2>
          </div>
          <button type="button" class="hf-fermer" onClick=${fermer} aria-label="Fermer l’explorateur">×</button>
        </div>
        <div class="hf-recherche">
          <label for="hf-recherche-champ">Rechercher un financeur, une profession, un poste, une destination, un organisme ; ou choisir une question</label>
          <input id="hf-recherche-champ" type="search" data-focus-initial autocomplete="off" spellcheck="false"
            placeholder="kiné, mutuelles, CPAM, MSA, IJ, hôpital…" value=${q}
            aria-describedby="hf-recherche-etat" ref=${el => { this.champ = el; }}
            onInput=${ev => { clearTimeout(this.minuterie); this.setState({ requete: ev.target.value }); }} onKeyDown=${this.onCle} />
          <div id="hf-recherche-etat" class="hf-invisible" aria-live="polite">${resultats ? `${resultats.length} résultat${resultats.length > 1 ? 's' : ''}` : ''}</div>
        </div>
      </div>
      <div class="corps" ref=${el => { this.liste = el; }} onKeyDown=${this.onCleListe}>
        ${resultats
          ? (resultats.length
            ? html`<ul class="hf-explorer-liste" aria-label="Résultats">${resultats.map(e => this.ligne(e, { type: true }))}</ul>`
            : html`<p class="texte">Aucune entité ne correspond à « ${q} ». Essayez un autre terme ou parcourez l’index ci-dessous en effaçant la recherche.</p>`)
          : [html`<section key="questions" class="hf-explorer-section" aria-labelledby="hf-ex-questions">
              <h3 id="hf-ex-questions">Questions</h3>
              <p class="hf-perspective-note">Chaque question ouvre la vue qui y répond, avec une courte lecture.</p>
              <ul class="hf-explorer-liste">${questions(app).map(p => html`<li key=${p.id} class="hf-explorer-ligne question">
                <button type="button" data-question=${p.id} onClick=${() => allerEtape(app, p, 0)}><span class="nom">${p.titre}</span><span class="type">${p.resume}</span></button>
              </li>`)}</ul>
            </section>`, ...TYPES.map(t => {
            const lignes = index.filter(e => e.type === t.id);
            if (!lignes.length) return null;
            return html`<section key=${t.id} class="hf-explorer-section" aria-labelledby=${'hf-ex-' + t.id}>
              <h3 id=${'hf-ex-' + t.id}>${t.libelle}</h3>
              ${t.id === 'professions' ? html`<p class="hf-perspective-note">Exercice libéral et centres de santé : les professionnels salariés des établissements figurent dans les salaires hospitaliers (destinations).</p>` : null}
              ${t.id === 'organismes' ? html`<p class="hf-perspective-note">Chaque montant est dans le champ de sa source (nommé à droite), distinct de la CSBM : il n’est pas la part d’un nœud du diagramme. Un tiret signale un montant non publié pour l’année. Les parts et l’écart de champ sont dans les fiches.</p>` : null}
              ${t.id === 'organismes'
                ? SOUS_TYPES_ORGANISMES.map(st => html`<h4 key=${st.id}>${st.libelle}</h4><ul class="hf-explorer-liste">${lignes.filter(e => e.sousType === st.id).map(e => this.ligne(e))}</ul>`)
                : html`<ul class="hf-explorer-liste">${lignes.map(e => this.ligne(e))}</ul>`}
            </section>`;
          })]}
        <p class="hf-perspective-note">Montants de l’année ${S.year}, en milliards d’euros courants ; part du périmètre de rattachement (CSBM, sauf mention). Les destinations sont estimées (profils d’emploi des offreurs).</p>
      </div>
    <//>`;
  }
}
