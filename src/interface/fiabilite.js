// Fiabilité des chiffres d'une année (version 0.91) : carte affichée au survol ou au focus de l'année
// (barre d'outils) et tableau de toutes les années, dans la rubrique « Sources » des fenêtres « i »
// (bouton « i » à côté des années : clavier, téléphone). Calcul : src/fiabilite.js.

import { Component } from 'preact';
import { html } from './html.js';
import { fiabilite, fiabiliteParAnnee, textesFiabilite } from '../fiabilite.js';

const Barre = ({ parts }) => html`<span class="hf-fiabilite-barre" aria-hidden="true">${parts.filter(p => p.valeur > 0).map(p => html`<span key=${p.id} class=${'part ' + p.id} style=${{ flexGrow: p.part }}></span>`)}</span>`;
const Carre = ({ id }) => html`<span class=${'hf-fiabilite-carre ' + id} aria-hidden="true"></span>`;

// Contenu de la carte d'une année.
export function CarteFiabilite({ app, annee, dePerim, id }) {
  const { modele, donnees } = app.props, f = fiabilite(modele, donnees, app.state.perimetre, annee);
  if (!f) return null;
  const t = textesFiabilite(donnees, f, dePerim);
  return html`<span class="hf-fiabilite-carte" role="tooltip" id=${id} data-fiabilite=${annee}>
    <strong class="titre">${t.titre}</strong>
    <span class="lecture">${t.lecture}</span>
    <${Barre} parts=${f.parts} />
    <span class="parts">${t.parts.filter(p => p.valeur > 0).map(p => html`<span key=${p.id} class="ligne"><${Carre} id=${p.id} /><b class="hf-num">${p.pourcentage}</b><span>${p.libelle}</span></span>`)}</span>
    <span class="explication">${t.explication}${t.provisoire ? ' ' + t.provisoire : ''}</span>
  </span>`;
}

// Enveloppe des boutons d'année : la carte de l'année survolée ou focalisée ; Échap la ferme.
export class SurvolAnnees extends Component {
  constructor(p) { super(p); this.state = { annee: null }; this.minuterie = null; }
  componentWillUnmount() { clearTimeout(this.minuterie); }
  montrer(annee, delai = 0) { clearTimeout(this.minuterie); this.minuterie = setTimeout(() => this.setState({ annee }), delai); }
  render({ app, dePerim, children }, { annee }) {
    const de = e => { const b = e.target.closest && e.target.closest('[data-annee]'); return b && !b.disabled ? b.dataset.annee : null; };
    return html`<div class="hf-annees-survol"
      onPointerOver=${e => { if (e.pointerType === 'touch') return; const a = de(e); if (a) this.montrer(a, annee ? 0 : 150); }}
      onPointerLeave=${() => this.montrer(null, 120)}
      onFocusIn=${e => { const a = de(e); if (a && e.target.matches(':focus-visible')) this.montrer(a); }}
      onFocusOut=${() => this.montrer(null)}
      onKeyDown=${e => { if (e.key === 'Escape' && annee) { e.stopPropagation(); this.montrer(null); } }}>
      ${children}
      ${annee ? html`<${CarteFiabilite} app=${app} annee=${annee} dePerim=${dePerim} id="hf-fiabilite-carte" />` : null}
    </div>`;
  }
}

// Toutes les années du périmètre : tableau, explication et note (rubrique « Sources »).
export function TableauFiabilite({ app, perimetre, dePerim }) {
  const { modele, donnees } = app.props, l = fiabiliteParAnnee(modele, donnees, perimetre);
  if (!l.length) return null;
  const T = donnees.textes.fiabilite, t = l.map(f => textesFiabilite(donnees, f, dePerim)), dernier = t.at(-1);
  const ids = l[0].parts.map(p => p.id).filter(id => l.some(f => f.parts.find(p => p.id === id).valeur > 0));
  return html`<section class="hf-fiabilite" data-fiabilite-tableau=${perimetre} aria-labelledby="hf-fiabilite-titre">
    <h3 class="rubrique" id="hf-fiabilite-titre">${T.rubrique}</h3>
    <p class="texte">${dernier.explication}</p>
    <table class="hf-reperes-table hf-fiabilite-table">
      <caption>${dernier.lecture.replace(/\s*:$/, '')}</caption>
      <thead><tr><th scope="col">Année</th>${ids.map(id => html`<th scope="col" key=${id}><${Carre} id=${id} />${dernier.parts.find(p => p.id === id).libelle.replace(/^./, c => c.toUpperCase())}</th>`)}</tr></thead>
      <tbody>${l.map((f, i) => html`<tr key=${f.annee} class=${String(f.annee) === String(app.state.year) ? 'annee-vue' : ''}><th scope="row">${f.annee}${f.provisoire ? ' (prov.)' : ''}</th>
        ${ids.map(id => html`<td class="hf-num" key=${id}>${t[i].parts.find(p => p.id === id).pourcentage}</td>`)}</tr>`)}</tbody>
    </table>
    <p class="hf-graphique-note">${dernier.note}${dernier.provisoire ? ' ' + dernier.provisoire : ''}</p>
  </section>`;
}
