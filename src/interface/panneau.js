// Panneau latéral de la fiche (version 0.21.0) : région nommée, non modale
// (ni voile, ni piège à focus) ; le diagramme reste visible et manipulable.
// Depuis la version 0.22.0, il suit la sélection ; en deçà de 1 100 px, il
// s'affiche replié en barre au bas de l'écran (« repliee »).
//
// Focus : le panneau le prend à l'ouverture quand le lecteur l'a demandé
// (« Explorer », lien d'une fiche : app.focusPanneau) ; ouvert par
// la sélection d'un bloc, il le laisse sur le bloc (Entrée à nouveau zoome).
// À la fermeture (qui quitte la sélection), le focus qui était dans le
// panneau revient au diagramme.

import { Component } from 'preact';
import { html } from './html.js';

export class Panneau extends Component {
  componentDidMount() { this.prendreFocus(); }
  componentDidUpdate() { this.prendreFocus(); }
  prendreFocus() {
    const app = this.props.app;
    if (!app || !app.focusPanneau || !this.boite) return;
    app.focusPanneau = false;
    this.boite.scrollTop = 0;
    const titre = this.boite.querySelector('h2');
    (titre || this.boite).focus({ preventScroll: true });
  }

  componentWillUnmount() {
    const a = document.activeElement;
    if (a && a !== document.body && !(this.boite && this.boite.contains(a))) return;
    // fermer la fiche quitte la sélection : le focus revient au diagramme
    // (Tab atteint ses blocs), sans mettre un bloc en avant
    setTimeout(() => {
      const actif = document.activeElement;
      if (actif && actif !== document.body && actif.isConnected) return;
      const el = document.getElementById('hf-diagramme');
      if (el) el.focus({ preventScroll: true });
    }, 0);
  }

  render({ id, titreId, repliee, children }) {
    return html`<section class=${'hf-fenetre hf-panneau' + (repliee ? ' repliee' : '')} id=${id} aria-labelledby=${titreId} ref=${el => { this.boite = el; }}>${children}</section>`;
  }
}
