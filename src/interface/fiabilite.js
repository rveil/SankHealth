// Fiabilité et méthode de la vue (version 0.96, demande de l'auteur) : une colonne par étape du diagramme. Ses années,
// avec la part des montants officiels, calculés et estimés ; les parts et la réserve de l'année survolée, sinon de
// l'année affichée ; ses hypothèses, avec le montant qui en dépend. Un astérisque signale une année dont une partie des
// données vient d'une autre année ou reste provisoire. Affiché dans le panneau « Sources et méthodes » de la bande de
// consigne (vue affichée, bloc choisi) et dans la rubrique « Sources » des fenêtres « i » (périmètre entier).
// Calcul : src/fiabilite.js.

import { Component } from 'preact';
import { html } from './html.js';
import { Exporter } from './exporter.js';
import { col, MD, montant } from '../export-tableau.js';
import { avecSigles } from './sigles.js';
import { fiabilite, fiabiliteDuPerimetre, MAX_HYPOTHESES } from '../fiabilite.js';
import { gabarit } from '../donnees.js';
import { LIBELLES_STATUT } from '../statut.js';

const NB = '\u00a0';
// onglet de « Sources et méthodes » du périmètre (src/sources-methodes.js, ONGLETS_SOURCES)
export const adresseMethode = p => `sources-et-methodes.html#${['onglet', p === 'professions' ? 'professionnels' : p].join('-')}`;

const Barre = ({ parts }) => html`<span class="hf-fiabilite-barre" aria-hidden="true">${parts.filter(p => p.valeur > 0).map(p => html`<span key=${p.id} class=${'part ' + p.id} style=${{ flexGrow: p.valeur }}></span>`)}</span>`;
const enToutesLettres = a => a.parts.filter(p => p.valeur > 0).map(p => `${LIBELLES_STATUT[p.id].toLowerCase()} ${p.pourcentage}`).join(', ');

class Etape extends Component {
  constructor() { super(); this.state = { survol: null }; }
  render({ app, etape, annee, titre }, { survol }) {
    const T = app.props.donnees.textes.fiabilite;
    const lue = etape.annees.find(a => a.annee === survol) || etape.annees.find(a => a.annee === annee) || etape.annees.at(-1);
    const lire = a => () => this.setState({ survol: a }), cesser = () => this.setState({ survol: null });
    const h = etape.hypotheses.slice(0, MAX_HYPOTHESES), autres = etape.hypotheses.length - h.length;
    return html`<div class="etape" data-etape=${etape.id}>
      <${titre} class="etape-titre">${etape.titre}<//>
      <ul class="hf-fiabilite-annees" onMouseLeave=${cesser}>${etape.annees.map(a => html`<li key=${a.annee}>
        <button type="button" class=${'annee' + (a.annee === annee ? ' affichee' : '') + (a === lue ? ' lue' : '')} data-fiabilite-annee=${a.annee} aria-current=${a.annee === annee ? 'true' : null}
          aria-label=${`${a.annee}${NB}: ${enToutesLettres(a)}.${a.reserve ? ' ' + a.reserve : ''}`} onMouseEnter=${lire(a.annee)} onFocus=${lire(a.annee)} onBlur=${cesser}
          onClick=${() => { if (app.choisirAnnee) app.choisirAnnee(a.annee); }}><${Barre} parts=${a.parts} /><span class="libelle hf-num">${a.annee}${a.reserve ? html`<span class="reserve">*</span>` : null}</span></button></li>`)}</ul>
      <div class="hf-fiabilite-lue" data-annee-lue=${lue.annee}>
        <p class="parts">${lue.parts.filter(p => p.valeur > 0).map(p => html`<span class=${'hf-statut ' + p.id} key=${p.id} title=${`${LIBELLES_STATUT[p.id]}${NB}: ${T.statuts[p.id]}`}>${LIBELLES_STATUT[p.id]} <span class="hf-num">${p.pourcentage}</span></span>`)}</p>
        <p class="note"><strong>${lue.reserve ? '* ' : ''}${lue.annee}${NB}:</strong> ${avecSigles(lue.reserve || T.annee_pleine)}</p>
      </div>
      ${h.length ? html`<p class="hf-hypotheses-titre">${etape.hypotheses.length > 1 ? T.hypotheses_titre.plusieurs : T.hypotheses_titre.une}</p>
        <ul class="hf-hypotheses">${h.map(x => html`<li key=${x.id} data-hypothese=${x.id}><p class="texte">${avecSigles(x.texte)}</p><span class="montant hf-num">${x.libelleMontant}</span>
          ${x.precision || x.effet ? html`<p class="effet">${[x.precision, x.effet].filter(Boolean).join(' ')}</p>` : null}</li>`)}</ul>
        ${autres > 0 ? html`<p class="hf-hypotheses-autres"><a href=${adresseMethode(app.state.perimetre).replace('#onglet-', '#') + '-hypotheses'}>${autres > 1 ? gabarit(T.autres.plusieurs, { n: autres }) : T.autres.une}</a></p>` : null}`
      : etape.sans ? html`<p class="hf-hypotheses-titre">${avecSigles(etape.sans)}</p>` : null}
    </div>`;
  }
}

// perimetre : vue d'ensemble de ce périmètre ; sans lui, vue affichée.
export function Fiabilite({ app, perimetre = null, niveau = 3 }) {
  const { modele, donnees } = app.props, annee = +app.anneeVue();
  const f = perimetre ? fiabiliteDuPerimetre(modele, donnees, perimetre, annee) : fiabilite(modele, donnees, { ...app.state, year: annee });
  if (!f || !f.etapes.length) return null;
  return html`<section class=${'hf-fiabilite' + (f.etapes.length > 1 ? ' deux' : '')} data-fiabilite=${f.perimetre} aria-label=${donnees.textes.fiabilite.titre}>
    <${Exporter} nom=${donnees.textes.fiabilite.titre} t=${() => ({ id: 'fiabilite-' + f.perimetre, titre: donnees.textes.fiabilite.titre, statut: 'calcule', note: 'Calcul du site, d’après le statut de chaque flux : part de chaque statut dans les montants de l’étape, en euros.', colonnes: [col('etape', 'Étape'), col('annee', 'Année'), col('statut', 'Statut'), col('montant', 'Montant', MD), col('part', 'Part', '%'), col('reserve', 'À savoir')],
      lignes: f.etapes.flatMap(e => e.annees.flatMap(a => a.parts.map(p => [e.titre, a.annee, LIBELLES_STATUT[p.id], montant(p.valeur), a.total ? Math.round(1e4 * p.valeur / a.total) / 100 : null, a.reserve || '']))) })} />
    ${f.etapes.map(e => html`<${Etape} key=${e.id} app=${app} etape=${e} annee=${f.annee} titre=${'h' + niveau} />`)}
  </section>`;
}
