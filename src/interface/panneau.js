// Panneau latéral de la fiche (version 0.21.0) : région nommée, non modale
// (ni voile, ni piège à focus) ; le diagramme reste visible et manipulable.
//
// Focus : le panneau le prend à l'ouverture quand le lecteur l'a demandé
// (« Fiche », « Explorer », lien d'une fiche : app.focusPanneau) ; ouvert par
// la sélection d'un bloc, il le laisse sur le bloc (Entrée à nouveau zoome).
// À la fermeture, le focus qui était dans le panneau revient au bloc
// sélectionné, sinon au bouton « Fiche » du bandeau.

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
    const id = this.props.retour;
    setTimeout(() => {
      const actif = document.activeElement;
      if (actif && actif !== document.body && actif.isConnected) return;
      const el = (id && document.querySelector(`[data-noeud="${CSS.escape(id)}"]`)) || document.querySelector('.hf-fiche-bouton');
      if (el) el.focus();
    }, 0);
  }

  render({ id, titreId, children }) {
    return html`<section class="hf-fenetre hf-panneau" id=${id} aria-labelledby=${titreId} ref=${el => { this.boite = el; }}>${children}</section>`;
  }
}
