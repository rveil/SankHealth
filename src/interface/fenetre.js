// Fenêtre modale : voile, boîte de dialogue, focus piégé dans la fenêtre,
// rendu au déclencheur à la fermeture. Plein écran sur téléphone (styles).

import { Component } from 'preact';
import { html } from './html.js';

const FOCUSABLES = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export class Fenetre extends Component {
  componentDidMount() {
    this.declencheur = document.activeElement;
    const premier = this.boite && (this.boite.querySelector('[data-focus-initial]') || this.boite.querySelector(FOCUSABLES));
    (premier || this.boite).focus();
  }

  componentWillUnmount() {
    const d = this.declencheur;
    // le déclencheur peut avoir été remplacé (nœud redessiné) : on le retrouve par son identifiant
    const cible = d && d.isConnected ? d
      : d && d.dataset && d.dataset.noeud ? document.querySelector(`[data-noeud="${CSS.escape(d.dataset.noeud)}"]`) : null;
    if (cible && typeof cible.focus === 'function') setTimeout(() => cible.focus(), 0);
  }

  piege = e => {
    if (e.key !== 'Tab' || !this.boite) return;
    const liste = [...this.boite.querySelectorAll(FOCUSABLES)].filter(el => el.offsetParent !== null || el === document.activeElement);
    if (!liste.length) { e.preventDefault(); return; }
    const premier = liste[0], dernier = liste[liste.length - 1];
    if (e.shiftKey && (document.activeElement === premier || document.activeElement === this.boite)) { e.preventDefault(); dernier.focus(); }
    else if (!e.shiftKey && document.activeElement === dernier) { e.preventDefault(); premier.focus(); }
  };

  render({ titreId, classe, fermer, children }) {
    return html`<div class="hf-voile" onClick=${fermer}>
      <div class=${'hf-fenetre' + (classe ? ' ' + classe : '')} role="dialog" aria-modal="true" aria-labelledby=${titreId} tabindex="-1"
        ref=${el => { this.boite = el; }} onKeyDown=${this.piege} onClick=${e => e.stopPropagation()}>
        ${children}
      </div>
    </div>`;
  }
}
