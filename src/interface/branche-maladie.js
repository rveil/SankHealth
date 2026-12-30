// Comptes de la branche maladie, tous régimes de base (lot 0.79, point 3) :
// tableau de l'onglet Détail des fiches de la Sécurité sociale et du périmètre
// ONDAM (données : src/branche-maladie.js).

import { html } from './html.js';
import { TitreExport } from './exporter.js';
import { col, MD, montant } from '../export-tableau.js';
import { fmt } from '../format.js';
import { LIBELLES_STATUT } from '../statut.js';
import { EncartChamp } from './encart-champ.js';

const pastille = statut => statut ? html`<span class=${'hf-statut ' + statut}>${LIBELLES_STATUT[statut]}</span>` : null;

export function ComptesBranche({ b, sources }) {
  if (!b) return null;
  const src = (sources.sources || {})[b.source];
  return html`<div class="hf-branche-maladie" data-bloc="branche-maladie">
    <${TitreExport} t=${() => ({ id: 'branche-maladie', titre: `Comptes de la branche maladie (tous régimes de base), ${b.annee}`, statut: b.statut, sources: [b.source], note: b.note, colonnes: [col('charge', 'Charges'), col('montant', 'Montant', MD)], lignes: [...b.lignes.map(l => [l.libelle, montant(l.valeur)]), ...(b.total != null ? [['Charges nettes', montant(b.total)]] : [])] })} nom="Comptes de la branche maladie">Comptes de la branche maladie (tous régimes de base), ${b.annee}${b.exacte ? '' : ' (dernière année publiée)'}<//>
    ${b.encart ? html`<${EncartChamp} encarts=${[b.encart]} />` : null}
    <table class="hf-reperes-table">
      <caption class="hf-invisible">Charges nettes de la branche maladie, ${b.annee}</caption>
      <thead><tr><th scope="col">Charges</th><th scope="col">Montant</th></tr></thead>
      <tbody>
        ${b.lignes.map(l => html`<tr data-ligne=${l.id}><th scope="row">${l.dont ? html`<span class="hf-perspective-note">${l.libelle}</span>` : l.libelle}</th><td class="hf-num">${fmt(l.valeur)}</td></tr>`)}
        ${b.total != null ? html`<tr data-ligne="total"><th scope="row"><strong>Charges nettes</strong></th><td class="hf-num"><strong>${fmt(b.total)}</strong></td></tr>` : null}
      </tbody>
    </table>
    <p class="hf-perspective-note">${pastille(b.statut)} ${b.note ? b.note + ' ' : ''}Source : ${src ? html`<a href=${src.url} target="_blank" rel="noopener">↗ ${src.libelle}<span class="hf-invisible"> (nouvel onglet)</span></a>` : b.source} (${b.reference}).</p>
  </div>`;
}
