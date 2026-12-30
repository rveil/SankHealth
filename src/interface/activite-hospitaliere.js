// Tableau « Activité hospitalière » (lot 0.79, point 6) : composant autonome
// (données : src/activite-hospitaliere.js), destiné à la fenêtre « i » du
// périmètre « Établissements » ; branché à l'intégration de la version 0.79.

import { textePublic } from '../texte-public.js';
import { html } from './html.js';
import { Exporter } from './exporter.js';
import { col, points } from '../export-tableau.js';
import { LIBELLES_STATUT } from '../statut.js';

const ESPACE = '\u00a0';
const pastille = statut => statut ? html`<span class=${'hf-statut ' + statut}>${LIBELLES_STATUT[statut]}</span>` : null;
// millions au-delà de 10 millions, milliers sinon
const nombre = v => v == null ? '—' : v >= 1e7
  ? `${(v / 1e6).toFixed(1).replace('.', ',')}${ESPACE}M`
  : Math.round(v).toLocaleString('fr-FR');
const part = p => p == null ? '' : `${Math.round(100 * p)}${ESPACE}%`;

export function ActiviteHospitaliere({ a, sources }) {
  if (!a) return null;
  const S = (sources && sources.sources) || {}, src = S[a.source];
  return html`<div class="hf-activite-hospitaliere" data-bloc="activite-hospitaliere">
    ${a.activites.map(act => html`<div class="hf-graphique-tableau" tabindex="0" role="region" aria-label=${'Activité hospitalière : ' + act.libelle} data-activite=${act.id}>
      <${Exporter} nom=${act.libelle} t=${() => ({ id: 'activite-' + act.id, titre: `${act.libelle}, ${a.annee}`, statut: a.statut, sources: [a.source], note: a.methode, colonnes: [col('indicateur', 'Activité'), ...a.colonnes.flatMap(c => [col(c.id, c.libelle), ...(c.id === 'ensemble' ? [] : [col(c.id + '_part', c.libelle + ', part', '%')])])], lignes: act.lignes.map(l => [l.libelle, ...a.colonnes.flatMap(c => [l.valeurs[c.id], ...(c.id === 'ensemble' ? [] : [points(l.part[c.id])])])]) })} /><table class="hf-reperes-table">
      <caption>${act.libelle}, ${a.annee}${a.exacte ? '' : ' (dernière année publiée)'}</caption>
      <thead><tr><th scope="col">Activité</th>${a.colonnes.map(c => html`<th scope="col" class="hf-num" data-colonne=${c.id}>${c.libelle}</th>`)}</tr></thead>
      <tbody>${act.lignes.map(l => html`<tr data-indicateur=${l.id}>
        <th scope="row">${l.dont ? html`<span class="hf-perspective-note">${l.libelle}</span>` : l.libelle}</th>
        ${a.colonnes.map(c => html`<td class="hf-num">${nombre(l.valeurs[c.id])}${c.id !== 'ensemble' && l.part[c.id] != null ? html`<br /><span class="hf-perspective-note">${part(l.part[c.id])}</span>` : null}</td>`)}
      </tr>`)}</tbody>
    </table></div>`)}
    <p class="hf-perspective-note">${pastille(a.statut)} Déclarations annuelles des établissements à la Statistique annuelle des établissements de santé (SAE), France entière ; pourcentage : part de l’ensemble des établissements. Recoupement avec la DREES (Les établissements de santé, fiche 03) : la psychiatrie est identique et le SMR concorde à 1 % près ; en MCO, la DREES publie le PMSI, qui compte nettement moins de séjours en hospitalisation complète et davantage en hospitalisation partielle que la SAE (classement des séjours de 0 jour notamment), les journées concordant. ${textePublic(a.methode)}
      Source : ${src ? html`<a href=${src.url} target="_blank" rel="noopener">↗ ${src.libelle}<span class="hf-invisible"> (nouvel onglet)</span></a>` : a.source}.</p>
  </div>`;
}
