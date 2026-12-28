// Fiabilité des chiffres d'une année (version 0.91) : carte affichée au survol ou au focus de l'année
// (barre d'outils) et tableau de toutes les années, dans la rubrique « Sources » des fenêtres « i »
// (bouton « i » à côté des années : clavier, téléphone). Calcul : src/fiabilite.js.

import { Component } from 'preact';
import { html } from './html.js';
import { fiabilite, fiabiliteParAnnee, textesFiabilite } from '../fiabilite.js';

const Barre = ({ parts }) => html`<span class="hf-fiabilite-barre" aria-hidden="true">${parts.filter(p => p.valeur > 0).map(p => html`<span key=${p.id} class=${'part ' + p.id} style=${{ flexGrow: p.part }}></span>`)}</span>`;
const Carre = ({ id }) => html`<span class=${'hf-fiabilite-carre ' + id} aria-hidden="true"></span>`;

// Contenu de la carte d'une année : une barre par étape du diagramme (version 0.92).
export function CarteFiabilite({ app, annee, id }) {
  const { modele, donnees } = app.props, f = fiabilite(modele, donnees, app.state.perimetre, annee);
  if (!f) return null;
  const t = textesFiabilite(donnees, f);
  return html`<span class="hf-fiabilite-carte" role="tooltip" id=${id} data-fiabilite=${annee}>
    <strong class="titre">${t.titre}</strong>
    <span class="lecture">${t.lecture}</span>
    ${t.etapes.map(e => html`<span class="etape" key=${e.id} data-etape=${e.id}>
      ${e.titre ? html`<b class="etape-titre">${e.titre}</b>` : null}
      <${Barre} parts=${e.parts} />
      <span class="parts">${e.parts.filter(p => p.valeur > 0).map(p => html`<span key=${p.id} class="ligne"><${Carre} id=${p.id} /><b class="hf-num">${p.pourcentage}</b><span>${p.libelle}</span></span>`)}</span>
    </span>`)}
    <span class="explication">${[t.explication, t.reprise, t.provisoire].filter(Boolean).join(' ')}</span>
  </span>`;
}

// Enveloppe des boutons d'année : la carte de l'année survolée ou focalisée ; Échap la ferme.
export class SurvolAnnees extends Component {
  constructor(p) { super(p); this.state = { annee: null }; this.minuterie = null; }
  componentWillUnmount() { clearTimeout(this.minuterie); }
  montrer(annee, delai = 0) { clearTimeout(this.minuterie); this.minuterie = setTimeout(() => this.setState({ annee }), delai); }
  render({ app, children }, { annee }) {
    const de = e => { const b = e.target.closest && e.target.closest('[data-annee]'); return b && !b.disabled ? b.dataset.annee : null; };
    return html`<div class="hf-annees-survol"
      onPointerOver=${e => { if (e.pointerType === 'touch') return; const a = de(e); if (a) this.montrer(a, annee ? 0 : 150); }}
      onPointerLeave=${() => this.montrer(null, 120)}
      onFocusIn=${e => { const a = de(e); if (a && e.target.matches(':focus-visible')) this.montrer(a); }}
      onFocusOut=${() => this.montrer(null)}
      onKeyDown=${e => { if (e.key === 'Escape' && annee) { e.stopPropagation(); this.montrer(null); } }}>
      ${children}
      ${annee ? html`<${CarteFiabilite} app=${app} annee=${annee} id="hf-fiabilite-carte" />` : null}
    </div>`;
  }
}

// Toutes les années du périmètre : tableau, une colonne par part de chaque étape, explication et note
// (rubrique « Sources »).
export function TableauFiabilite({ app, perimetre }) {
  const { modele, donnees } = app.props, l = fiabiliteParAnnee(modele, donnees, perimetre);
  if (!l.length) return null;
  const T = donnees.textes.fiabilite, t = l.map(f => textesFiabilite(donnees, f)), dernier = t.at(-1);
  // colonnes : les parts non nulles d'au moins une année, étape par étape
  const etapes = dernier.etapes.map((e, i) => ({ ...e, i, ids: e.parts.map((p, k) => k).filter(k => l.some(f => f.etapes[i].parts[k].valeur > 0)) }));
  const libelle = p => p.libelle.replace(/^./, c => c.toUpperCase());
  return html`<section class="hf-fiabilite" data-fiabilite-tableau=${perimetre} aria-labelledby="hf-fiabilite-titre">
    <h3 class="rubrique" id="hf-fiabilite-titre">${T.rubrique}</h3>
    <p class="texte">${[dernier.explication, dernier.reprise].filter(Boolean).join(' ')}</p>
    <table class="hf-reperes-table hf-fiabilite-table">
      <caption>${dernier.lecture.replace(/\s*:$/, '')}</caption>
      <thead>
        ${etapes.length > 1 ? html`<tr class="etapes"><td></td>${etapes.map(e => html`<th scope="colgroup" key=${e.id} colspan=${e.ids.length}>${e.titre}</th>`)}</tr>` : null}
        <tr><th scope="col">Année</th>${etapes.map(e => e.ids.map(k => html`<th scope="col" key=${e.id + k}><${Carre} id=${e.parts[k].id} />${libelle(e.parts[k])}</th>`))}</tr>
      </thead>
      <tbody>${l.map((f, n) => html`<tr key=${f.annee} class=${String(f.annee) === String(app.state.year) ? 'annee-vue' : ''}><th scope="row">${f.annee}${f.provisoire ? ' (prov.)' : ''}</th>
        ${etapes.map(e => e.ids.map(k => html`<td class="hf-num" key=${e.id + k}>${t[n].etapes[e.i].parts[k].pourcentage}</td>`))}</tr>`)}</tbody>
    </table>
    <p class="hf-graphique-note">${dernier.note}${dernier.provisoire ? ' ' + dernier.provisoire : ''}</p>
  </section>`;
}
