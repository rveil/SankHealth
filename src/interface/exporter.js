// Bouton « Télécharger » d'un graphique, d'une courbe, d'une carte ou d'un tableau (version 0.98, demande de
// l'auteur) : mêmes formats et même ordre que le menu du diagramme (src/interface/partager.js) : image PNG et SVG
// quand il y a un dessin, données en classeur Excel, CSV et JSON. Rien n'est envoyé : tout se fait dans le navigateur.
//
// t : fonction qui décrit les données de l'élément (src/export-tableau.js), appelée au clic seulement.
// L'image est celle de l'élément le plus proche marqué « data-zone-export ».

import { Component } from 'preact';
import { html } from './html.js';
import { exporterTableau } from './export-fichiers.js';
export { definirContexteExport, exporterEnsemble, signatureImage } from './export-fichiers.js';

const DANS_FICHE = '#hf-panneau-fiche, .hf-fiche-agrandie';
// Tableaux présents dans la page, par bouton : la fiche agrandie les réunit en un seul classeur.
const REGISTRE = new WeakMap();
export const tableauxDe = racine => [...racine.querySelectorAll('[data-export]')].map(e => REGISTRE.get(e)).filter(Boolean).map(f => f()).filter(t => t && t.lignes.length);

export const ICONE_TELECHARGER = html`<svg viewBox="0 0 20 20" width="15" height="15" aria-hidden="true" focusable="false"><path d="M10 3v9m-4-4 4 4 4-4M4 15h12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
export const FORMATS = {
  png: { court: 'PNG', nom: 'Image PNG' }, svg: { court: 'SVG', nom: 'Image SVG' },
  xlsx: { court: 'Excel', nom: 'Classeur Excel' }, csv: { court: 'CSV', nom: 'Données en CSV' }, json: { court: 'JSON', nom: 'Données en JSON' },
};
// Une ligne de formats : « Image  PNG  SVG ». Commune au menu du diagramme et à chaque élément.
export const LigneFormats = ({ titre, formats, choisir, enCours, noms = {}, titres = {} }) => html`<div class="hf-export-ligne" role="group" aria-label=${titre}>
  <span class="hf-export-nom" aria-hidden="true">${titre}</span>
  ${formats.map(f => html`<button type="button" key=${f} class="hf-outil hf-export-format" data-format=${f} aria-disabled=${enCours ? 'true' : null} aria-label=${noms[f] || FORMATS[f].nom} title=${titres[f] || noms[f] || FORMATS[f].nom} onClick=${() => choisir(f)}>${FORMATS[f].court}</button>`)}
</div>`;

export class Exporter extends Component {
  constructor() { super(); this.state = { ouvert: false, enCours: false, message: null }; }
  componentDidMount() { if (this.base) REGISTRE.set(this.base, () => ({ onglet: this.props.nom, ...this.props.t() })); }
  componentWillUnmount() { document.removeEventListener('pointerdown', this.dehors, true); }
  dehors = e => { if (this.base && !this.base.contains(e.target)) this.basculer(false); };
  basculer = ouvert => {
    document[ouvert ? 'addEventListener' : 'removeEventListener']('pointerdown', this.dehors, true);
    this.setState({ ouvert, message: null });
  };
  // Échap ferme le menu, pas la fenêtre qui le contient
  clavier = e => { if (e.key === 'Escape' && this.state.ouvert) { e.preventDefault(); e.stopPropagation(); this.basculer(false); this.base.querySelector('.hf-export-bouton').focus(); } };
  choisir = async format => {
    if (this.state.enCours) return;
    this.setState({ enCours: true, message: null });
    try {
      await exporterTableau(this.props.t(), format, this.base.closest('[data-zone-export]'), !!this.base.closest(DANS_FICHE));
      this.setState({ enCours: false });
    } catch (erreur) {
      console.warn('Export impossible :', erreur);
      this.setState({ enCours: false, message: 'Export impossible. Essayez un autre format.' });
    }
  };
  render({ nom, image = false }, { ouvert, enCours, message }) {
    const libelle = `Télécharger : ${nom}`;
    return html`<span class=${'hf-export' + (ouvert ? ' ouvert' : '')} data-export="" onKeyDown=${this.clavier}>
      <button type="button" class="hf-export-bouton" aria-expanded=${ouvert ? 'true' : 'false'} aria-label=${libelle} title="Télécharger (${image ? 'image, ' : ''}données)" onClick=${() => this.basculer(!ouvert)}>${ICONE_TELECHARGER}</button>
      ${ouvert ? html`<span class="hf-export-menu" role="group" aria-label=${libelle}>
        ${image ? html`<${LigneFormats} titre="Image" formats=${['png', 'svg']} choisir=${this.choisir} enCours=${enCours} />` : null}
        <${LigneFormats} titre="Données" formats=${['xlsx', 'csv', 'json']} choisir=${this.choisir} enCours=${enCours} />
        ${message ? html`<span class="hf-message-export" role="status">${message}</span>` : null}
      </span>` : null}
    </span>`;
  }
}
// Titre d'un bloc et son bouton, sur une ligne. `classe` : celle du titre (« rubrique » par défaut).
export const TitreExport = ({ t, image, nom, classe = 'rubrique', id = null, children }) => html`<div class="hf-titre-export"><div class=${classe} id=${id}>${children}</div><${Exporter} t=${t} image=${image} nom=${nom} /></div>`;

// ---- Toute la fiche (bloc, périmètre ou indicateur clé) : télécharger tous ses tableaux, ou l'imprimer ----
export class MenuEnsemble extends Component {
  constructor() { super(); this.state = { ouvert: false }; }
  componentWillUnmount() { document.removeEventListener('pointerdown', this.dehors, true); }
  dehors = e => { if (this.base && !this.base.contains(e.target)) this.basculer(false); };
  basculer = ouvert => { document[ouvert ? 'addEventListener' : 'removeEventListener']('pointerdown', this.dehors, true); this.setState({ ouvert }); };
  clavier = e => { if (e.key === 'Escape' && this.state.ouvert) { e.preventDefault(); e.stopPropagation(); this.basculer(false); this.base.querySelector('button').focus(); } };
  render({ choisir, enCours }, { ouvert }) {
    return html`<span class="hf-export hf-export-fiche" onKeyDown=${this.clavier}>
      <button type="button" class="hf-telecharger-fiche" aria-expanded=${ouvert ? 'true' : 'false'} aria-label="Télécharger les données de la fiche" title="Télécharger les données de la fiche (tous les tableaux)" onClick=${() => this.basculer(!ouvert)}>${ICONE_TELECHARGER}</button>
      ${ouvert ? html`<span class="hf-export-menu" role="group" aria-label="Télécharger la fiche"><${LigneFormats} titre="Toute la fiche" formats=${['xlsx', 'json']} choisir=${choisir} enCours=${enCours} /></span>` : null}
    </span>`;
  }
}
// Icône d'impression (imprimante), en ligne, couleur du texte.
const ICONE_IMPRIMER = html`<svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/></svg>`;
export const BoutonImprimer = ({ onClick }) => html`<button type="button" class="hf-imprimer-fiche" aria-label="Imprimer la fiche"
  title="Imprimer la fiche (tous les onglets) ; « Enregistrer en PDF » dans la fenêtre d’impression" onClick=${onClick}>${ICONE_IMPRIMER}</button>`;
