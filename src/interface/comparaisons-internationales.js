// Tableau « Comparaisons internationales » de la DCSi (lot 0.79, point 5) :
// composant autonome (données : src/international.js), destiné à la rubrique
// « Comparaisons internationales » de la fenêtre « i » de la DCSi ; branché
// à l'intégration de la version 0.79.

import { html } from './html.js';
import { Exporter } from './exporter.js';
import { col } from '../export-tableau.js';
import { LIBELLES_STATUT } from '../statut.js';

const ESPACE = '\u00a0';
const pastille = statut => statut ? html`<span class=${'hf-statut ' + statut}>${LIBELLES_STATUT[statut]}</span>` : null;
const valeur = (v, unite) => v == null ? '—' : unite.startsWith('€')
  ? `${Math.round(v).toLocaleString('fr-FR')}${ESPACE}€`
  : `${v.toFixed(1).replace('.', ',')}${ESPACE}%`;
const ENTETES = { dcsi_par_habitant_ppa: 'Par habitant (€ PPA santé)', part_publique: 'Financement public', part_menages: 'Ménages', rac_par_habitant_ppa: 'Reste à charge par habitant (€ PPA santé)', soins_longue_duree: 'Soins de longue durée' };

export function ComparaisonsInternationales({ c, sources }) {
  if (!c) return null;
  const S = (sources && sources.sources) || {};
  const ids = [...new Set(c.colonnes.map(x => x.source))];
  return html`<div class="hf-comparaisons-internationales" data-bloc="comparaisons-internationales">
    <div class="hf-graphique-tableau" tabindex="0" role="region" aria-label="Comparaisons internationales de la dépense courante de santé"><${Exporter} nom="Comparaisons internationales" t=${() => ({ id: 'dcsi-par-pays', titre: 'Dépense courante de santé par habitant, financement et soins de longue durée, par pays', statut: c.colonnes[0].statut, sources: ids, note: c.colonnes[0].note, colonnes: [col('pays', 'Pays'), ...c.colonnes.map(x => col(x.id, `${ENTETES[x.id] || x.libelle}, ${x.annee}`.replace(' (€ PPA santé)', ''), x.unite))], lignes: c.lignes.map(l => [l.libelle, ...c.colonnes.map(x => l.valeurs[x.id])]) })} /><table class="hf-reperes-table">
      <caption class="hf-invisible">DCSi par habitant, part financée par les administrations publiques et par les ménages, part des soins de longue durée, par pays</caption>
      <thead><tr><th scope="col">Pays</th>${c.colonnes.map(x => html`<th scope="col" class="hf-num" data-colonne=${x.id}>${ENTETES[x.id] || x.libelle} <span class="hf-perspective-note">${x.annee}</span></th>`)}</tr></thead>
      <tbody>${c.lignes.map(l => html`<tr data-pays=${l.id} class=${l.france ? 'annee-vue' : ''}>
        <th scope="row">${l.france || l.ue ? html`<strong>${l.libelle}</strong>` : l.libelle}</th>
        ${c.colonnes.map(x => html`<td class="hf-num">${valeur(l.valeurs[x.id], x.unite)}</td>`)}
      </tr>`)}</tbody>
    </table></div>
    <p class="hf-perspective-note">${pastille(c.colonnes[0].statut)} Dépense courante de santé au sens international (DCSi). Par habitant : euros en parité de pouvoir d’achat santé, France = 1. Financement public : État et assurance maladie ; ménages : reste à charge ; parts en % de la DCSi ; reste à charge par habitant : fiche 30. ${c.colonnes[0].note}
      Source : ${ids.map((id, i) => html`${i ? ', ' : ''}${S[id] ? html`<a href=${S[id].url} target="_blank" rel="noopener">↗ ${S[id].libelle}<span class="hf-invisible"> (nouvel onglet)</span></a>` : id}`)}.</p>
  </div>`;
}
