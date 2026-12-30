// ONDAM voté en regard du réalisé (version 0.65.0) : bloc de la fiche (total
// et sous-objectifs de la vue ONDAM), série de la fenêtre « i » de la tuile
// ONDAM ; ligne « voté » des accolades du diagramme (src/interface/diagramme.js). Calculs : src/ondam-vote.js.

import { html } from './html.js';
import { TitreExport } from './exporter.js';
import { col, MD, montant, points } from '../export-tableau.js';
import { LIBELLES_STATUT } from '../statut.js';
import { ondamVote, sousObjectifDe, posteEgalSousObjectif, md1, ecartMd, ecartPct } from '../ondam-vote.js';

const pastille = s => s ? html`<span class=${'hf-statut ' + s}>${LIBELLES_STATUT[s]}</span>` : null;

// Contenu du bloc pour un nœud de la vue ONDAM (ou le périmètre), ou null.
// Le financeur de la vue (régimes obligatoires) porte l'ONDAM total ; un poste
// plus fin qu'un sous-objectif renvoie à son sous-objectif.
export function voteDuNoeud(donnees, n, annee) {
  if (!n) return null;
  if (n.kind === 'financeur') return { v: ondamVote(donnees, annee), renvoi: null };
  const so = n.so ? donnees.consommation.ondam.sous_objectifs.find(s => s.id === n.so) : sousObjectifDe(donnees, n.id);
  if (!so) return null;
  const v = ondamVote(donnees, annee, so.id);
  return v ? { v, renvoi: posteEgalSousObjectif(donnees, n.id) ? null : so.libelle } : null;
}

const lignesVote = v => [['Voté', v.initial, v.ecartInitial], ['Rectifié', v.rectifie, v.ecartRectifie], ['Réalisé', v.realise, null]].map(([n, x, e]) => [v.annee, v.libelle, n, x.loi || '', montant(x.valeur), e ? montant(e.md) : null, e ? points(e.part) : null]);
const COLONNES_VOTE = [col('annee', 'Année'), col('champ', 'Champ'), col('objectif', 'Montant de l’ONDAM'), col('loi', 'Loi'), col('montant', 'Montant', MD), col('ecart', 'Écart du réalisé', MD), col('ecart_pct', 'Écart du réalisé', '%')];
export function OndamVote({ b, textes }) {
  if (!b || !b.v) return null;
  const v = b.v, T = textes || {};
  const ligne = (libelle, x, ecart) => html`<tr>
    <th scope="row">${libelle}</th>
    <td class="hf-num">${md1(x.valeur)}</td>
    <td class="hf-num">${ecart ? ecartMd(ecart.md) : '—'}</td>
    <td class="hf-num">${ecart ? ecartPct(ecart.part) : '—'}</td>
  </tr>`;
  return html`<div class="hf-ondam-vote" data-ondam-vote=${v.cle}>
    <${TitreExport} t=${() => ({ id: 'ondam-vote', titre: `ONDAM voté, rectifié et réalisé, ${v.libelle}, ${v.annee}`, statut: v.statutEcarts, sources: v.sources, note: T.champ, colonnes: COLONNES_VOTE, lignes: lignesVote(v) })} nom="ONDAM voté et réalisé">${v.cle === 'ondam' ? 'ONDAM voté et réalisé' : `Sous-objectif « ${v.libelle} » : voté et réalisé`} · ${v.annee}<//>
    ${b.renvoi ? html`<p class="hf-perspective-note">${T.renvoi || ''} « ${b.renvoi} ».</p>` : null}
    <table class="hf-table-secteurs hf-tableau-vote">
      <caption class="hf-invisible">${`ONDAM voté, rectifié et réalisé, ${v.libelle}, ${v.annee} ; écarts du réalisé à chaque objectif`}</caption>
      <thead><tr><td></td><th scope="col">Montant</th><th scope="col">Écart du réalisé</th><th scope="col">en %</th></tr></thead>
      <tbody>
        ${ligne(`Voté (${v.initial.loi})`, v.initial, v.ecartInitial)}
        ${ligne(`Rectifié (${v.rectifie.loi})`, v.rectifie, v.ecartRectifie)}
        ${ligne('Réalisé (constat)', v.realise, null)}
      </tbody>
    </table>
    <p class="hf-perspective-note">${pastille('officiel')} montants ; ${pastille(v.statutEcarts)} écarts. ${T.champ || ''}</p>
    ${v.delicate ? html`<p class="hf-perspective-note hf-ondam-vote-delicat"><strong>${v.annee} :</strong> ${v.delicate}</p>` : null}
  </div>`;
}

// Série de la fenêtre « i » de la tuile ONDAM : voté, rectifié, réalisé et
// écarts du réalisé, chaque année ; l'année affichée mise en avant.
export function SerieOndamVote({ serie, annee, textes }) {
  const T = textes || {};
  return html`<div class="hf-ondam-vote-serie">
    <${TitreExport} t=${() => ({ id: 'ondam-vote-serie', titre: T.serie_titre || 'ONDAM voté, rectifié et réalisé', statut: serie[0].statutEcarts, sources: [...new Set(serie.flatMap(v => v.sources))], note: T.champ, colonnes: COLONNES_VOTE, lignes: serie.flatMap(lignesVote) })} nom="ONDAM voté, rectifié et réalisé">${T.serie_titre || 'ONDAM voté, rectifié et réalisé'}<//>
    <div class="hf-defile" tabindex="0" role="region" aria-label=${T.serie_titre || 'ONDAM voté, rectifié et réalisé'}>
    <table class="hf-table-secteurs hf-tableau-vote">
      <caption class="hf-invisible">${T.serie_titre || ''}, par année ; écarts du réalisé à l’objectif voté et à l’objectif rectifié</caption>
      <thead><tr><th scope="col">Année</th><th scope="col">Voté</th><th scope="col">Rectifié</th><th scope="col">Réalisé</th><th scope="col">Écart au voté</th><th scope="col">Écart au rectifié</th></tr></thead>
      <tbody>${serie.map(v => html`<tr key=${v.annee} class=${String(v.annee) === String(annee) ? 'courante' : null}>
        <th scope="row">${v.annee}${v.delicate ? html`<sup aria-hidden="true">*</sup>` : null}</th>
        <td class="hf-num">${md1(v.initial.valeur)}</td><td class="hf-num">${md1(v.rectifie.valeur)}</td><td class="hf-num">${md1(v.realise.valeur)}</td>
        <td class="hf-num">${ecartMd(v.ecartInitial.md)} (${ecartPct(v.ecartInitial.part)})</td><td class="hf-num">${ecartMd(v.ecartRectifie.md)} (${ecartPct(v.ecartRectifie.part)})</td>
      </tr>`)}</tbody>
    </table></div>
    <p class="hf-graphique-note">${T.serie_note || ''} ${T.champ || ''}</p>
    ${serie.filter(v => v.delicate).length ? html`<ul class="hf-graphique-note">${serie.filter(v => v.delicate).map(v => html`<li key=${v.annee}>* <strong>${v.annee} :</strong> ${v.delicate}</li>`)}</ul>` : null}
  </div>`;
}
