// Tableaux des repères du lot 0.79, point 4 (données : src/reperes-financeurs.js) :
// reste à charge après complémentaire par poste et dixième de niveau de vie
// (composant autonome, aussi destiné à la fenêtre « i » du reste à charge) ;
// rapprochement des honoraires des spécialistes (onglet Détail de la fiche).

import { textePublic } from '../texte-public.js';
import { html } from './html.js';
import { TitreExport } from './exporter.js';
import { col, MD, montant } from '../export-tableau.js';
import { fmt, fmtEcart } from '../format.js';
import { LIBELLES_STATUT } from '../statut.js';
import { EncartChamp } from './encart-champ.js';

const pastille = statut => statut ? html`<span class=${'hf-statut ' + statut}>${LIBELLES_STATUT[statut]}</span>` : null;
const euros = v => `${Math.round(v).toLocaleString('fr-FR')}\u00a0€`;
const lien = (sources, id) => { const s = (sources.sources || {})[id]; return s ? html`<a href=${s.url} target="_blank" rel="noopener">↗ ${s.libelle}<span class="hf-invisible"> (nouvel onglet)</span></a>` : id; };

// categories : dixièmes montrés (par défaut : ensemble, premier, cinquième et dernier dixièmes, lisible au téléphone).
export function RacParPoste({ r, sources, categories = ['ensemble', 'D1', 'D5', 'D10'] }) {
  if (!r) return null;
  const cats = categories.filter(c => r.categories.includes(c));
  const nom = c => (c === 'ensemble' ? 'Ensemble' : c);
  return html`<div class="hf-rac-par-poste" data-bloc="rac-par-poste">
    <${TitreExport} t=${() => ({ id: 'reste-a-charge-par-poste', titre: `Reste à charge après complémentaire, par poste (${r.annee})`, statut: r.statut, sources: [r.source], colonnes: [col('poste', 'Poste'), ...r.categories.map(c => col(c, nom(c), '€ par personne'))], lignes: [...r.postes.map(p => [p.libelle, ...r.categories.map(c => p.valeurs[c])]), ['Total', ...r.categories.map(c => r.total[c])]] })} nom="Reste à charge par poste">Reste à charge après complémentaire, par poste (${r.annee})<//>
    ${r.encart ? html`<${EncartChamp} encarts=${[r.encart]} />` : null}
    <div class="hf-graphique-tableau" tabindex="0" role="region" aria-label="Reste à charge après complémentaire, par poste et niveau de vie"><table class="hf-reperes-table">
      <caption class="hf-invisible">Reste à charge après complémentaire par poste de soins et dixième de niveau de vie, euros par personne, ${r.annee}</caption>
      <thead><tr><th scope="col">Poste</th>${cats.map(c => html`<th scope="col" class="hf-num">${nom(c)}</th>`)}</tr></thead>
      <tbody>
        ${r.postes.map(p => html`<tr data-poste=${p.id}><th scope="row">${p.libelle}</th>${cats.map(c => html`<td class="hf-num">${euros(p.valeurs[c])}</td>`)}</tr>`)}
        <tr data-poste="total"><th scope="row"><strong>Total</strong></th>${cats.map(c => html`<td class="hf-num"><strong>${euros(r.total[c])}</strong></td>`)}</tr>
      </tbody>
    </table></div>
    <p class="hf-perspective-note">${pastille(r.statut)} Euros par personne et par an ; D1 : dixième des personnes aux niveaux de vie les plus faibles, D10 : les plus élevés. Source : ${lien(sources, r.source)} (${textePublic(r.reference)}).</p>
  </div>`;
}

export function RapprochementSpecialistes({ r, sources }) {
  if (!r) return null;
  // à l’écran seulement : l’impression de la fiche des spécialistes tient en trois pages
  return html`<div class="hf-rapprochement hf-impression-masque" data-bloc="rapprochement-specialistes">
    <${TitreExport} t=${() => ({ id: 'rapprochement-honoraires', titre: `Honoraires de l’Assurance Maladie et comptes de la santé (${r.annee})`, statut: r.statut, sources: r.sources, note: r.methode, colonnes: [col('ligne', 'Ligne'), col('montant', 'Montant', MD)], lignes: r.lignes.map(l => [l.libelle, montant(l.valeur)]) })} nom="Rapprochement des honoraires">Honoraires de l’Assurance Maladie et comptes de la santé (${r.annee})<//>
    <table class="hf-reperes-table">
      <caption class="hf-invisible">Rapprochement des honoraires des médecins spécialistes, ${r.annee}</caption>
      <thead><tr><th scope="col">Ligne</th><th scope="col" class="hf-num">Montant</th></tr></thead>
      <tbody>${r.lignes.map(l => html`<tr data-ligne=${l.id}><th scope="row">${l.sousTotal ? html`<strong>${l.libelle}</strong>` : l.libelle}</th>
        <td class="hf-num">${l.id === 'ecart' ? fmtEcart(l.valeur) : fmt(l.valeur)}</td></tr>`)}</tbody>
    </table>
    <p class="hf-perspective-note">${pastille(r.statut)} ${r.methode} Sources : ${r.sources.map((id, i) => html`${i ? ', ' : ''}${lien(sources, id)}`)}.</p>
  </div>`;
}
