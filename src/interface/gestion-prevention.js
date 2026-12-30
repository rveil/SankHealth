// Frais de gestion par type d'organisme (fiches « Gouvernance du système de santé » et « Organismes complémentaires »)
// et prévention par programme (fiche « Prévention institutionnelle »), version 0.97. Données : src/gestion-prevention.js.

import { html } from './html.js';
import { TitreExport, Exporter } from './exporter.js';
import { col, MD, montant, points } from '../export-tableau.js';
import { fmt } from '../format.js';
import { avecSigles } from './sigles.js';
import { LIBELLES_STATUT } from '../statut.js';
import { EncartChamp } from './encart-champ.js';

const NB = '\u00a0';
const pct = (v, unite = true) => (100 * v).toFixed(1).replace('.', ',') + (unite ? NB + '%' : '');
const Statut = ({ s }) => html`<span class=${'hf-statut ' + s}>${LIBELLES_STATUT[s]}</span>`;

export function FraisDeGestion({ r }) {
  if (!r) return null;
  const max = Math.max(...r.lignes.map(l => l.part));
  const prudence = 'La DREES ne juge pas ces frais directement comparables : les rôles de la Sécurité sociale et des complémentaires diffèrent.';
  const barres = () => ({ id: 'frais-de-gestion', titre: `Frais de gestion, par type d’organisme (${r.annee})`, statut: 'calcule', sources: r.sources, note: prudence, colonnes: [col('annee', 'Année'), col('organisme', 'Organisme'), col('part', 'Part des dépenses de santé financées, gestion comprise', '%'), col('montant', 'Frais de gestion', MD)], lignes: r.lignes.map(l => [r.annee, l.libelle, points(l.part), montant(l.montant)]) });
  const natures = () => ({ id: 'frais-de-gestion-natures', titre: `Frais des complémentaires, en % de leurs cotisations (${r.natures.annee})`, statut: 'calcule', sources: r.sources, colonnes: [col('nature', 'Nature'), ...r.natures.colonnes.map(c => col(c.id, c.libelle, '%'))], lignes: r.natures.lignes.map(l => [l.libelle, ...l.parts.map(points)]) });
  return html`<div class="hf-gestion" data-bloc="frais-gestion" data-zone-export="">
    <${TitreExport} t=${barres} image=${true} nom="Frais de gestion">Frais de gestion, par type d’organisme (${r.annee})<//>
    ${r.encart ? html`<${EncartChamp} encarts=${[r.encart]} />` : null}
    <p class="hf-gestion-lecture">Part des dépenses de santé que chacun finance, gestion comprise${NB}:</p>
    <ul class="hf-gestion-barres">${r.lignes.map(l => html`<li key=${l.id} data-organisme=${l.id} class=${l.ensemble ? 'ensemble' : null}>
      <span class="libelle">${l.libelle}</span><span class="part hf-num">${pct(l.part)}</span>
      <span class="piste" aria-hidden="true"><span class="barre" style=${{ width: `${100 * l.part / max}%` }}></span></span>
      <span class="montant hf-num">${fmt(l.montant)}</span></li>`)}</ul>
    <p class="hf-gestion-reserve"><strong>À comparer avec prudence.</strong> ${avecSigles(`La DREES ne juge pas ces frais directement comparables, car les rôles diffèrent. La Sécurité sociale traite souvent la première les demandes de remboursement et gère des droits (ALD, complémentaire santé solidaire)${NB}; les complémentaires ont des frais de publicité et de recherche de clients.`)}</p>
    <div class="hf-graphique-tableau" tabindex="0" role="region" aria-label="Frais des complémentaires par nature"><${Exporter} t=${natures} nom="Frais des complémentaires par nature" /><table class="hf-reperes-table">
      <caption>Frais des complémentaires, en % de leurs cotisations (${r.natures.annee})</caption>
      <thead><tr><th scope="col"><span class="hf-invisible">Nature</span></th>${r.natures.colonnes.map(c => html`<th scope="col" key=${c.id} class="hf-num">${{ prevoyance: 'Prévoyance', assurances: 'Assurances' }[c.id] || c.libelle}</th>`)}</tr></thead>
      <tbody>${r.natures.lignes.map(l => html`<tr key=${l.id} data-nature=${l.id}><th scope="row">${l.total ? html`<strong>${l.libelle}</strong>` : l.libelle}</th>${l.parts.map(v => html`<td class="hf-num">${l.total ? html`<strong>${pct(v, false)}</strong>` : pct(v, false)}</td>`)}</tr>`)}</tbody>
    </table></div>
    <p class="hf-perspective-note"><${Statut} s="calcule" /> Parts calculées à partir de montants de la DREES. Les indemnités journalières et leur gestion ne sont pas comptées.</p>
  </div>`;
}

export function PreventionParNature({ r, annee }) {
  if (!r) return null;
  return html`<div class="hf-prevention" data-bloc="prevention-nature">
    <${TitreExport} t=${() => ({ id: 'prevention', titre: 'Dépenses de prévention, par nature', statut: 'officiel', sources: r.sources, note: 'Une partie de la prévention est comptée ailleurs : une baisse peut tenir à un changement d’affectation comptable d’une action, et non à un recul de la prévention.', colonnes: [col('nature', 'Nature'), ...r.annees.map(a => col(String(a), String(a), MD))], lignes: r.lignes.map(l => [l.libelle, ...r.annees.map(a => montant(l.valeurs[a]))]) })} nom="Prévention par nature">Dépenses de prévention, par nature<//>
    <div class="hf-graphique-tableau" tabindex="0" role="region" aria-label="Dépenses de prévention, par nature"><table class="hf-reperes-table">
      <caption class="hf-invisible">Dépenses de prévention par nature, en millions d’euros, de ${r.annees[0]} à ${r.annees[r.annees.length - 1]}</caption>
      <thead><tr><th scope="col">M€</th>${r.annees.map(a => html`<th scope="col" key=${a} class=${'hf-num' + (a === +annee ? ' annee-vue' : '')}>${a}</th>`)}</tr></thead>
      <tbody>${r.lignes.map(l => { const v = a => Math.round(1000 * l.valeurs[a]).toLocaleString('fr-FR'); return html`<tr key=${l.id} data-nature=${l.id}><th scope="row">${l.total ? html`<strong>${l.libelle}</strong>` : l.libelle}</th>
        ${r.annees.map(a => html`<td class="hf-num">${l.total ? html`<strong>${v(a)}</strong>` : v(a)}</td>`)}</tr>`; })}</tbody>
    </table></div>
    <p class="hf-gestion-reserve"><strong>Une partie de la prévention est comptée ailleurs.</strong> ${avecSigles(`Une action lancée sur un fonds de prévention passe régulièrement « sur le risque », c’est-à-dire dans les remboursements ordinaires de l’Assurance Maladie, quand elle entre dans le droit commun (par exemple en 2024, pour les vaccins contre la grippe et la rougeole). La DREES garde ici les vaccins et les examens qu’elle repère dans les remboursements${NB}; le reste est compté dans les soins. Une baisse peut donc tenir à un simple changement d’affectation comptable d’une action de prévention, et non à un véritable recul de la prévention.`)}</p>
    <p class="hf-perspective-note"><${Statut} s="officiel" /> ${avecSigles(`Édition 2025 des comptes de la santé, tous financeurs${NB}: le total peut différer un peu du montant du bloc, révisé depuis. 2021 et 2022 comprennent la crise sanitaire. Les dépenses des fonds de prévention de l’Assurance Maladie (FNPEIS, FLCA…) sont comprises dans ces lignes${NB}; la DREES ne les isole pas.`)}</p>
  </div>`;
}
