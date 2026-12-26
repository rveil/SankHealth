// Page « Cartographie de l'offre de soins » (version 0.83) : vue pleine largeur de index.html, en deux onglets
// (Professionnels, Établissements), qui reprend les composants des fenêtres « i » Cartographie et Capacités
// (src/interface/carte.js) avec les mêmes propriétés (proprietesCarte, src/interface/indicateur.js). Une vue
// plutôt qu'une page HTML à part : l'état, l'adresse, les couleurs du diagramme, les sources et la lecture
// des données restent ceux de l'application, sans second démarrage. Tous les réglages sont dans l'adresse
// (« cartes=professions&carte=… », src/etat.js). « Cartes » (en-tête) l'ouvre ; « Agrandir » (fenêtres « i »)
// l'ouvre avec les réglages en cours ; « Retour au diagramme » rouvre la vue, et la fenêtre d'où l'on venait.

import { Component, createRef } from 'preact';
import { html } from './html.js';
import { CarteProfessions, CarteEtablissements } from './carte.js';
import { proprietesCarte } from './indicateur.js';
import { ONGLETS_CARTES } from '../etat.js';

const LIBELLES = { professions: 'Professionnels', etablissements: 'Établissements' };

export class PageCartes extends Component {
  constructor(props) { super(props); this.ref = createRef(); this.freres = []; }
  // le diagramme reste monté sous la page (ses mesures ne bougent pas) mais sort de la lecture et du clavier
  componentDidMount() {
    const page = this.ref.current;
    this.freres = [...page.parentNode.children].filter(x => x !== page && !x.hasAttribute('inert') && !x.classList.contains('hf-voile') && !x.matches('.hf-carte-parcours, .hf-repere'));
    this.freres.forEach(x => { x.setAttribute('inert', ''); x.setAttribute('aria-hidden', 'true'); });
    const titre = page.querySelector('h1');
    if (titre) { titre.setAttribute('tabindex', '-1'); titre.focus({ preventScroll: true }); }
  }
  componentWillUnmount() { this.freres.forEach(x => { x.removeAttribute('inert'); x.removeAttribute('aria-hidden'); }); }
  render({ app }) {
    const S = app.state, T = app.props.donnees.textes.cartes || {};
    const onglet = ONGLETS_CARTES.includes(S.cartes) ? S.cartes : 'professions';
    app.dernierOngletCartes = onglet; // « Cartographie de l'offre » y revient (version 0.89)
    const retour = () => app.setState(s => ({ cartes: null, ...(s.retourCartes || {}), retourCartes: null }));
    const choisir = id => app.setState({ cartes: id });
    // flèches gauche et droite entre les onglets (motif des onglets de l'ARIA)
    const clavier = e => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      e.preventDefault();
      const i = (ONGLETS_CARTES.indexOf(onglet) + (e.key === 'ArrowRight' ? 1 : -1) + ONGLETS_CARTES.length) % ONGLETS_CARTES.length;
      choisir(ONGLETS_CARTES[i]);
      requestAnimationFrame(() => { const b = document.getElementById('hf-cartes-onglet-' + ONGLETS_CARTES[i]); if (b) b.focus(); });
    };
    const Carte = onglet === 'professions' ? CarteProfessions : CarteEtablissements;
    return html`<div class="hf-page-cartes" data-cartes=${onglet} ref=${this.ref}>
      <header class="hf-page-cartes-tete">
        <div class="hf-page-cartes-titre">
          <h1 id="hf-cartes-titre">${T.titre || 'Cartographie de l’offre de soins'}</h1>
          ${T.chapeau ? html`<p class="chapo" data-cartes-chapeau>${T.chapeau}</p>` : null}
        </div>
        ${/* à droite (0.86), sous la souris : à la place du bouton « Cartographie de l’offre » qui ouvre la page */''}
        <button type="button" class="hf-outil hf-retour-diagramme" data-retour-diagramme onClick=${retour}><span aria-hidden="true">←\u00a0</span>Retour au diagramme</button>
      </header>
      <section class="hf-page-cartes-corps" aria-labelledby="hf-cartes-titre">
        <div class="hf-cartes-rangee">
        <div class="hf-onglets hf-cartes-onglets" role="tablist" aria-label="Offre de soins" onKeyDown=${clavier}>
          ${ONGLETS_CARTES.map(id => html`<button type="button" role="tab" key=${id} id=${'hf-cartes-onglet-' + id} class="hf-onglet" data-cartes-onglet=${id}
            aria-selected=${onglet === id ? 'true' : 'false'} aria-controls="hf-cartes-panneau" tabindex=${onglet === id ? '0' : '-1'} onClick=${() => choisir(id)}>${LIBELLES[id]}</button>`)}
        </div>
        ${/* « i » après chaque titre (0.84) : hors de la liste d'onglets, qui n'admet que des onglets ; une copie invisible du titre cale le bouton */''}
        <div class="hf-cartes-infos">${ONGLETS_CARTES.map(id => html`<span key=${id}><span class="titre" aria-hidden="true">${LIBELLES[id]}</span><button type="button" class="hf-tuile-info" data-cartes-info=${id} aria-haspopup="dialog"
          aria-label=${`À propos : ${LIBELLES[id]}`} title=${`À propos : ${LIBELLES[id]} (définition, données, sources)`} onClick=${() => app.setState({ panneau: 'info-' + id, rubrique: null })}>i</button></span>`)}</div>
        </div>
        <div class="hf-cartes-panneau" id="hf-cartes-panneau" role="tabpanel" aria-labelledby=${'hf-cartes-onglet-' + onglet}>
          <${Carte} key=${onglet} ...${proprietesCarte(app, onglet)} />
        </div>
      </section>
    </div>`;
  }
}
