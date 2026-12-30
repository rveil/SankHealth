// Rubrique « Revalorisations » de la fiche d'un offreur (version 0.67.0) :
// liste datée des principales revalorisations tarifaires, avec leur texte
// source ; garde-fous lus dans data/textes.json (« revalorisations »).

import { html } from './html.js';
import { TitreExport } from './exporter.js';
import { col, statutLisible } from '../export-tableau.js';
import { tarifs, dateCourte } from '../revalorisations.js';

export function Revalorisations({ mesures, textes, sources }) {
  if (!mesures || !mesures.length) return null;
  const T = textes || {};
  const S = (sources && sources.sources) || {};
  return html`<section class="hf-revalorisations" aria-labelledby="hf-revalorisations-titre">
    <${TitreExport} id="hf-revalorisations-titre" nom="Revalorisations tarifaires" t=${() => ({ id: 'revalorisations', titre: 'Revalorisations tarifaires', sources: mesures.map(m => m.tarif.source), note: T.garde_fou, colonnes: [col('date_effet', 'Date d’effet'), col('acte', 'Acte ou forfait'), col('profession', 'Profession'), col('ancien', 'Ancien tarif'), col('nouveau', 'Nouveau tarif'), col('unite', 'Unité'), col('texte', 'Texte'), col('statut', 'Statut')], lignes: mesures.map(m => [m.date_effet, m.acte, m.profession || '', (m.tarif.valeurs || {}).ancien, (m.tarif.valeurs || {}).nouveau, m.tarif.unite, m.texte, statutLisible(m.tarif.statut)]) })}>Revalorisations tarifaires<//>
    <ul class="hf-revalorisations-liste">
      ${mesures.map(m => {
        const src = S[m.tarif.source] || {};
        return html`<li key=${m.id} data-revalorisation-mesure=${m.id}>
          <span class="hf-revalorisation-date">${dateCourte(m.date_effet)}${m.au_plus_tot ? ' au plus tôt' : ''}</span>
          <span class="hf-revalorisation-acte"><strong>${m.acte}</strong>${m.profession ? html` <span class="hf-perspective-note">(${m.profession})</span>` : null}</span>
          <span class="hf-num hf-revalorisation-tarif">${tarifs(m)}</span>
          <span class="hf-perspective-note hf-revalorisation-source">${m.texte}${m.date_calculee ? ` ; date calculée (${m.date_regle})` : ''}${m.note ? ` ; ${m.note}` : ''}${src.url ? html` · <a href=${src.url} target="_blank" rel="noopener">${src.libelle || 'source'}<span class="hf-invisible"> (nouvel onglet)</span></a>` : ''}${m.drom ? ` · ${m.drom}` : ''}</span>
          ${m.cout ? html`<span class="hf-perspective-note">${T.cout || 'Coût publié'} : ${m.cout.texte}</span>` : null}
        </li>`;
      })}
    </ul>
    <p class="hf-perspective-note">${T.garde_fou || ''}</p>
  </section>`;
}
