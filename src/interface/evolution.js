// Rubriques « Croissance annuelle moyenne » et « Prix et volume » de la fiche
// (version 0.43.0). La série et son graphique sont dans la ligne « Évolution »
// de la mise en perspective (src/interface/fiche.js, src/interface/courbe.js).
//
// Données : src/evolution.js (période, taux de croissance annuel moyen,
// limites) et src/volume-prix.js (décomposition du poste de la DREES).

import { html } from './html.js';
import { fmt, fmtEcart, pctEcart, pct } from '../format.js';
import { LIBELLES_STATUT } from '../statut.js';
import { ajusterPeriode } from '../evolution.js';
import { TitreExport } from './exporter.js';
import { col, points } from '../export-tableau.js';

const pastille = statut => statut ? html`<span class=${'hf-statut ' + statut}>${LIBELLES_STATUT[statut]}</span>` : null;
// Taux avec sa valeur exacte (deux décimales) au survol.
// Arrondi à la décimale affichée, moitié en s'éloignant de zéro (2,55 → 2,6) : la division par 100 des taux de la source laisserait des 2,5499…
const taux = v => html`<span class="hf-num" title=${(100 * v).toFixed(2).replace('.', ',') + ' %'}>${pctEcart(v + Math.sign(v) * 1e-9)}</span>`;

// ONDAM à périmètre constant (taux officiels de la Commission des comptes), à
// côté de l'évolution entre constats : la différence tient aux changements de
// périmètre de l'objectif.
function OndamConstant({ k }) {
  const annuels = k.parAnnee.map(p => `${p.annee}\u00a0: ${pctEcart(p.taux)}`).join('\u00a0; ');
  return html`<p class="hf-tcam hf-ondam-constant" data-ondam-constant=""><strong class="hf-num">${pctEcart(k.tcam)} par an</strong> à périmètre constant ${pastille(k.prov.statut)}<br />
    <span class="hf-perspective-note">Taux officiels de la Commission des comptes de la sécurité sociale, qui neutralisent les changements de périmètre de l’objectif${k.ans > 1 ? html`\u00a0: <span class="hf-num">${annuels}</span>` : ''}. L’évolution entre constats ne les neutralise pas.</span></p>`;
}

// Croissance annuelle moyenne sur la période choisie, avec ses limites.
export function Croissance({ e, app }) {
  const { annees, periode, croissance: c } = e;
  if (!periode || !c) return null;
  const regler = champ => ev => app.setState({ periode: ajusterPeriode(annees, app.state.periode, champ, +ev.target.value) });
  return html`<div class="hf-croissance" data-bloc="croissance">
    <div class="rubrique">Croissance annuelle moyenne</div>
    <div class="hf-periode">
      <label>De <select class="hf-select" data-borne="de" value=${String(periode.de)} onChange=${regler('de')}>
        ${annees.slice(0, -1).map(a => html`<option value=${String(a)} selected=${a === periode.de}>${a}</option>`)}
      </select></label>
      <label>à <select class="hf-select" data-borne="a" value=${String(periode.a)} onChange=${regler('a')}>
        ${annees.slice(1).map(a => html`<option value=${String(a)} selected=${a === periode.a}>${a}</option>`)}
      </select></label>
    </div>
    ${c.tcam != null
      ? html`<p class="hf-tcam"><strong class="hf-num" data-tcam="">${pctEcart(c.tcam)} par an</strong> de ${c.de} à ${c.a} (${c.ans} an${c.ans > 1 ? 's' : ''})${e.ondamConstant ? ', entre constats' : ''} ${pastille(c.prov.statut)}<br />
          <span class="hf-perspective-note">Variation sur la période : <span class="hf-num">${fmtEcart(c.md)}</span> (<span class="hf-num">${pctEcart(c.pct)}</span>), de ${fmt(c.depart)} à ${fmt(c.arrivee)}${c.provisoire ? `, ${c.a} provisoire` : ''}.</span></p>`
      : html`<p class="hf-perspective-note">Taux non calculable : un montant de la période est nul.</p>`}
    ${e.ondamConstant ? html`<${OndamConstant} k=${e.ondamConstant} />` : null}
    <ul class="hf-limites-evolution">${e.limites.map(l => html`<li>${l}</li>`)}</ul>
  </div>`;
}

// Partage prix et volume du poste de la DREES : taux de chaque année (source),
// puis, sur la période, le taux de la valeur, du volume et du prix, au total
// et par an (calculé à partir des valeurs et des indices chaînés publiés).
export function PrixVolume({ e, app }) {
  const pv = e.prixVolume;
  if (!pv) return null;
  const sources = app.props.donnees.sources;
  const src = sources.sources[pv.source];
  const p = pv.periode;
  const T = ['valeur', 'volume', 'prix'];
  const tableau = () => ({ id: 'prix-volume', titre: `Prix et volume, poste de la DREES « ${pv.libelle} »`, statut: pv.prov.statut, sources: [pv.source], note: pv.champ, colonnes: [col('periode', 'Période'), col('valeur', 'Valeur', '%'), col('volume', 'Volume', '%'), col('prix', 'Prix', '%')],
    lignes: [...pv.parAnnee.map(r => [String(r.annee), ...T.map(k => points(r[k]))]), ...(p ? [[`${p.de}-${p.a}`, ...T.map(k => points(p[k]))], [`${p.de}-${p.a}, par an`, ...T.map(k => points(p[k + 'ParAn']))]] : [])] });
  return html`<div class="hf-prix-volume" data-bloc="prix-volume">
    <${TitreExport} t=${tableau} nom="Prix et volume">Prix et volume<//>
    <p class="hf-perspective-note">Poste de la DREES « ${pv.libelle} » : taux de croissance annuels publiés, en euros courants. ${pastille(pv.prov.statut)}
      Le taux de la valeur se décompose en celui du volume et celui du prix.</p>
    ${pv.champ ? html`<p class="ecart hf-ecart-champ"><strong>Champ du poste.</strong> ${pv.champ}${pv.montants ? ` En ${pv.montants.annee} : ${fmt(pv.montants.poste)} pour le poste, ${fmt(pv.montants.noeud)} pour ce bloc.` : ''}
      Les taux ci-dessous sont ceux du poste, non ceux du bloc.</p>` : null}
    <table class="hf-reperes-table hf-prix-volume-table">
      <caption class="hf-invisible">Taux de croissance de la valeur, du volume et du prix, poste ${pv.libelle}</caption>
      <thead><tr><th scope="col">Année</th><th scope="col">Valeur</th><th scope="col">Volume</th><th scope="col">Prix</th></tr></thead>
      <tbody>
        ${pv.parAnnee.map(r => html`<tr class=${r.annee === e.anneeVue ? 'annee-vue' : ''} data-annee=${r.annee}>
          <th scope="row" class="hf-num">${r.annee}${r.provisoire ? html` <span class="hf-perspective-note">(prov.)</span>` : ''}</th>
          <td>${taux(r.valeur)}</td><td>${taux(r.volume)}</td><td>${taux(r.prix)}</td>
        </tr>`)}
        ${p ? html`<tr class="hf-prix-volume-periode" data-periode="">
          <th scope="row" class="hf-num">${p.de}-${p.a}</th>
          <td>${taux(p.valeur)}</td><td>${taux(p.volume)}</td><td>${taux(p.prix)}</td>
        </tr>
        <tr class="hf-prix-volume-periode" data-periode-par-an="">
          <th scope="row">par an</th>
          <td>${taux(p.valeurParAn)}</td><td>${taux(p.volumeParAn)}</td><td>${taux(p.prixParAn)}</td>
        </tr>` : null}
      </tbody>
    </table>
    ${p ? html`<p class="hf-perspective-note"><span class="hf-statut calcule">Calculé</span> Ligne « ${p.de}-${p.a} » : rapport des valeurs, des volumes chaînés et des indices de prix publiés aux deux années ; les taux de volume et de prix composés peuvent différer de celui de la valeur de quelques centièmes de point (arrondis de la source).</p>` : null}
    <p class="hf-perspective-note">Source : ${src ? html`<a href=${src.url} target="_blank" rel="noopener">↗ ${src.libelle}<span class="hf-invisible"> (nouvel onglet)</span></a>` : pv.source}. Publiée pour une partie seulement des postes : ailleurs, aucune décomposition n’est estimée.</p>
  </div>`;
}

// Structure du financement du bloc dans le temps (lot 0.79, point 2) : part de
// chaque financeur, année par année (src/structure-financement.js).
export function StructureFinancement({ s, app }) {
  if (!s) return null;
  const T = app.props.donnees.textes.structure_financement || {};
  const sources = app.props.donnees.sources.sources;
  const annee = app.state.year;
  const tableau = () => ({ id: 'structure-financement', titre: T.titre || 'Structure du financement', statut: s.statut, sources: s.sources, colonnes: [col('annee', 'Année'), ...s.lignes.map(l => col(l.id, l.libelle, '%'))], lignes: s.annees.map(a => [a, ...s.lignes.map(l => points(l.parts[a]))]) });
  // à l'écran seulement : l'impression de la fiche tient en trois pages (parts de l'année dans « Essentiel »)
  return html`<div class="hf-structure-financement hf-impression-masque" data-bloc="structure-financement">
    <${TitreExport} t=${tableau} nom=${T.titre || 'Structure du financement'}>${T.titre || 'Structure du financement'}<//>
    <table class="hf-reperes-table">
      <caption class="hf-invisible">Part de chaque financeur dans le financement du bloc, par année</caption>
      <thead><tr><th scope="col">Année</th>${s.lignes.map(l => html`<th scope="col"><span class="flux-point" style=${{ background: l.couleur }}></span> ${l.libelle}</th>`)}</tr></thead>
      <tbody>${s.annees.map(a => html`<tr class=${a === annee ? 'annee-vue' : ''} data-annee=${a}>
        <th scope="row" class="hf-num">${a}</th>
        ${s.lignes.map(l => html`<td class="hf-num" data-financeur=${l.id}>${l.parts[a] == null ? '—' : pct(l.parts[a], 1)}</td>`)}
      </tr>`)}</tbody>
    </table>
    <p class="hf-perspective-note">${pastille(s.statut)} ${T.note || ''}${s.partsDuPoste && T.note_poste ? ' ' + T.note_poste : ''}${s.statut === 'estime' && T.note_estime ? ' ' + T.note_estime : ''}
      Source : ${s.sources.map((id, i) => html`${i ? ', ' : ''}${sources[id] ? html`<a href=${sources[id].url} target="_blank" rel="noopener">↗ ${sources[id].libelle}<span class="hf-invisible"> (nouvel onglet)</span></a>` : id}`)}.</p>
  </div>`;
}
