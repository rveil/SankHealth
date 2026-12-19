// Maquettes de l'en-tête (version 0.72.0, à soumettre à l'auteur) : trois
// façons de séparer les agrégats de dépense (CSBM, ONDAM, DCSi), la lecture
// par pathologie et les indicateurs (reste à charge, importations). Visibles
// seulement avec le paramètre d'adresse « maquette=a|b|c » ; le rendu par
// défaut n'en dépend pas. Rendu pur : les données sont calculées par
// Bandeau (interface/entete.js).
import { html } from './html.js';

// Variante demandée par l'adresse, lue une fois au chargement (l'adresse est
// ensuite réécrite par l'état, qui ignore ce paramètre).
export const MAQUETTE = (() => {
  try {
    const m = new URLSearchParams(globalThis.location ? globalThis.location.search : '').get('maquette');
    return ['a', 'b', 'c'].includes(m) ? m : null;
  } catch { return null; }
})();

export const LIBELLE_AGREGATS = 'Pourquoi 3 agrégats\u00a0?';

const lienAgregats = (app, classe = '') => html`<button type="button" class=${'hf-maq-pourquoi ' + classe} data-tuile="agregats" aria-haspopup="dialog"
  onClick=${() => app.setState({ panneau: 'info-agregats' })}>${LIBELLE_AGREGATS}</button>`;

// Tuile d'agrégat (mêmes classes que le bandeau en production).
const tuile = (app, S, k, boutonInfo) => html`<div class=${'hf-indicateur choix' + (S.perimetre === k.id ? ' actif' : '')} key=${k.id}>
  <div class="libelle"><button type="button" class="hf-puce hf-choix" aria-pressed=${S.perimetre === k.id ? 'true' : 'false'} onClick=${() => app.choisirPerimetre(k.id)}>${k.libelle}</button>${boutonInfo(k.id, k.libelle)}</div>
  <div class="valeur hf-num">${k.value}</div>
  <div class="detail">${k.sub}</div>
  ${k.ctx ? html`<div class="detail hf-contexte hf-num"><span>${k.ctx.pib}</span><span>${k.ctx.habitant}</span></div>` : null}
</div>`;
const carte = (k, boutonInfo) => html`<div class="hf-indicateur" key=${k.id}>
  <div class="libelle"><span>${k.label}</span>${boutonInfo(k.id, k.label)}</div>
  <div class="valeur hf-num">${k.value}</div>
  <div class="detail">${k.sub}</div>
</div>`;

export function BandeauMaquette({ app, variante, agregats, pathologies, kpis, annees, boutonInfo }) {
  const S = app.state;
  if (variante === 'a') {
    return html`<section class="hf-indicateurs hf-maq hf-maq-a" aria-label="Périmètre, indicateurs clés et année" data-maquette="a">
      <div class="hf-maq-groupe agregats" role="group" aria-labelledby="hf-maq-g1">
        <div class="hf-maq-intitule"><span id="hf-maq-g1">Agrégats de dépense</span> · ${lienAgregats(app)}</div>
        <div class="hf-maq-tuiles">${agregats.map(k => tuile(app, S, k, boutonInfo))}</div>
      </div>
      ${pathologies ? html`<div class="hf-maq-groupe pathos" role="group" aria-labelledby="hf-maq-g2">
        <div class="hf-maq-intitule" id="hf-maq-g2">Par pathologie</div>
        <div class="hf-maq-tuiles">${tuile(app, S, pathologies, boutonInfo)}</div>
      </div>` : null}
      <div class="hf-maq-groupe indicateurs" role="group" aria-labelledby="hf-maq-g3">
        <div class="hf-maq-intitule" id="hf-maq-g3">Indicateurs</div>
        <div class="hf-maq-tuiles">${kpis.map(k => carte(k, boutonInfo))}</div>
      </div>
      ${annees}
    </section>`;
  }
  if (variante === 'b') {
    const actif = agregats.find(k => k.id === S.perimetre);
    return html`<section class="hf-indicateurs hf-maq hf-maq-b" aria-label="Périmètre, indicateurs clés et année" data-maquette="b">
      <div class="hf-maq-perimetre">
        <div class="hf-maq-segment" role="group" aria-label="Agrégat de dépense">
          ${agregats.map(k => html`<button type="button" class="hf-maq-seg" aria-pressed=${S.perimetre === k.id ? 'true' : 'false'} onClick=${() => app.choisirPerimetre(k.id)}>
            <span class="nom">${k.libelle}</span><span class="montant hf-num">${k.value}</span></button>`)}
        </div>
        <div class="hf-maq-sous">
          ${actif && actif.ctx ? html`<span class="hf-num">${actif.ctx.pib} · ${actif.ctx.habitant}</span>` : actif ? html`<span>${actif.sub}</span>` : null}
          ${lienAgregats(app)}
        </div>
      </div>
      ${pathologies ? html`<div class="hf-maq-pathos">
        <button type="button" class="hf-maq-bascule" aria-pressed=${S.perimetre === 'pathologies' ? 'true' : 'false'}
          onClick=${() => app.choisirPerimetre(S.perimetre === 'pathologies' ? 'csbm' : 'pathologies')}>Lecture par pathologie</button>
        <span class="detail hf-num">${pathologies.value} · ${pathologies.sub}</span>
      </div>` : null}
      <div class="hf-maq-cartes">${kpis.map(k => carte(k, boutonInfo))}</div>
      ${annees}
    </section>`;
  }
  // C : en-tête allégé, chiffres clés de la vue ; le choix du périmètre passe au-dessus du diagramme (RangeeVoir)
  const vue = S.perimetre === 'pathologies' ? pathologies : agregats.find(k => k.id === S.perimetre);
  return html`<section class="hf-indicateurs hf-maq hf-maq-c" aria-label="Chiffres clés de la vue et année" data-maquette="c">
    <div class="hf-maq-chiffres">
      ${vue ? html`<div class="hf-indicateur"><div class="libelle"><span>${vue.libelle}</span>${boutonInfo(vue.id, vue.libelle)}</div><div class="valeur hf-num">${vue.value}</div><div class="detail">${vue.sub}</div></div>` : null}
      ${vue && vue.ctx ? html`<div class="hf-indicateur"><div class="libelle"><span>Part du PIB</span></div><div class="valeur hf-num">${vue.ctx.pib.replace(/ du PIB$/, '')}</div><div class="detail">${S.year}</div></div>
        <div class="hf-indicateur"><div class="libelle"><span>Par habitant</span></div><div class="valeur hf-num">${vue.ctx.habitant.replace(/\/hab\.$/, '')}</div><div class="detail">par an</div></div>` : null}
      ${kpis.map(k => carte(k, boutonInfo))}
    </div>
    ${annees}
    <${RangeeVoir} app=${app} place="telephone" />
  </section>`;
}

// Maquette C : rangée « Voir : CSBM · ONDAM · DCSi | Par pathologie » au-dessus du diagramme.
export function RangeeVoir({ app, place = 'bureau' }) {
  const S = app.state, M = app.props.modele;
  const choix = id => html`<button type="button" class="hf-maq-voir-choix" aria-pressed=${S.perimetre === id ? 'true' : 'false'} onClick=${() => app.choisirPerimetre(id)}>${id === 'pathologies' ? 'Par pathologie' : M.PERIMETRES[id].libelle}</button>`;
  return html`<div class=${'hf-maq-voir ' + place} role="group" aria-label="Voir" data-maquette="c">
    <span class="hf-maq-voir-titre">Voir\u00a0:</span>
    ${choix('csbm')}<span aria-hidden="true" class="point">·</span>${choix('ondam')}<span aria-hidden="true" class="point">·</span>${choix('dcsi')}
    ${M.PATHOLOGIES ? html`<span aria-hidden="true" class="barre"></span>${choix('pathologies')}` : null}
    ${lienAgregats(app, 'dans-voir')}
  </div>`;
}

// Onglets de la fenêtre « i » regroupés : [Pourquoi 3 agrégats ? · CSBM · ONDAM · DCSi] | [Pathologies] | [Reste à charge · Importations].
export const GROUPES_ONGLETS = [['agregats', 'csbm', 'ondam', 'dcsi'], ['pathologies'], ['reste_a_charge', 'importations']];
