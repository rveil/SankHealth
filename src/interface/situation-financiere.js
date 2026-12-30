// Tableau « Situation financière » de l'onglet Détail des fiches hospitalières
// (lot 0.79, point 7 ; données : src/situation-financiere.js).

import { html } from './html.js';
import { TitreExport } from './exporter.js';
import { col, MD, montant } from '../export-tableau.js';
import { fmtEcart } from '../format.js';
import { LIBELLES_STATUT } from '../statut.js';
import { EncartChamp } from './encart-champ.js';

const ESPACE = '\u00a0';
const pastille = statut => statut ? html`<span class=${'hf-statut ' + statut}>${LIBELLES_STATUT[statut]}</span>` : null;
const valeur = (v, unite) => v == null ? '—' : unite === 'M€'
  ? `${Math.round(v).toLocaleString('fr-FR')}${ESPACE}M€`
  : `${v > 0 ? '+' : ''}${String(v).replace('.', ',').replace('-', '−')}${ESPACE}%`;

export function SituationFinanciere({ s, sources }) {
  if (!s) return null;
  const S = (sources && sources.sources) || {};
  const lien = id => S[id] ? html`<a href=${S[id].url} target="_blank" rel="noopener">↗ ${S[id].libelle}<span class="hf-invisible"> (nouvel onglet)</span></a>` : id;
  const hop = s.type === 'hopitaux';
  const res = s.resultat.filter(r => s.annees.includes(r.annee));
  // à l’écran seulement : l’impression des fiches hospitalières tient en trois pages
  return html`<div class="hf-situation-financiere hf-impression-masque" data-bloc="situation-financiere" data-type=${s.type}>
    <${TitreExport} t=${() => ({ id: 'situation-financiere', titre: `Situation financière ${hop ? 'des hôpitaux publics' : 'des cliniques privées à but lucratif'}`, statut: s.statut, sources: s.sources, note: s.note, colonnes: [col('ligne', 'Ligne'), col('unite', 'Unité'), ...s.annees.map(a => col(String(a), String(a)))],
      lignes: [...s.lignes.map(l => [l.libelle, l.unite === 'M€' ? 'M€' : '% des recettes', ...s.annees.map(a => l.valeurs[a])]), ...(res.length ? [['Résultat net', MD, ...s.annees.map(a => { const x = res.find(q => q.annee === a); return x ? montant(x.valeur) : null; })]] : [])] })} nom="Situation financière">Situation financière ${hop ? 'des hôpitaux publics' : 'des cliniques privées à but lucratif'}<//>
    ${s.encart ? html`<${EncartChamp} encarts=${[s.encart]} />` : null}
    <div class="hf-graphique-tableau" tabindex="0" role="region" aria-label="Situation financière"><table class="hf-reperes-table">
      <caption class="hf-invisible">${hop ? 'Excédent ou déficit en % des recettes, par catégorie d’hôpital' : 'Compte de résultat des cliniques privées'}</caption>
      <thead><tr><th scope="col">${hop ? 'Excédent ou déficit (% des recettes)' : 'Compte de résultat'}</th>${s.annees.map(a => html`<th scope="col" class=${'hf-num' + (a === s.anneeVue ? ' annee-vue' : '')}>${a}</th>`)}</tr></thead>
      <tbody>${s.lignes.map(l => html`<tr data-ligne=${l.id}>
        <th scope="row">${l.dont ? html`<span class="hf-perspective-note">${l.libelle}${l.poids != null ? ` (${String(l.poids).replace('.', ',')}${ESPACE}% des recettes)` : ''}</span>` : l.libelle}</th>
        ${s.annees.map(a => html`<td class="hf-num">${valeur(l.valeurs[a], l.unite)}</td>`)}
      </tr>`)}
      ${res.length ? html`<tr data-ligne="resultat"><th scope="row">${hop ? 'Résultat net de l’ensemble (Md€)' : 'Résultat net (Md€)'}</th>
        ${s.annees.map(a => { const r = res.find(x => x.annee === a); return html`<td class="hf-num">${r ? fmtEcart(r.valeur) : ''}</td>`; })}</tr>` : null}
      </tbody>
    </table></div>
    <p class="hf-perspective-note">${pastille(s.statut)} ${hop
      ? 'Excédent ou déficit du budget global rapporté aux recettes ; résultat net de l’ensemble publié en millions d’euros (graphique 1 de la fiche). Catégories de taille d’après les produits du budget global ; AP-HP et autres CHR, CH spécialisés en psychiatrie et ex-hôpitaux locaux isolés.'
      : `Recettes de toutes activités ; ratios en % des recettes ; résultat net publié en millions d’euros (graphique 1 de la fiche). ${s.note || ''} Dividendes non compris.`}
      Source : ${s.sources.map((id, i) => html`${i ? ', ' : ''}${lien(id)}`)}.</p>
  </div>`;
}
