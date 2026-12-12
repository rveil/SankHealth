// Volets repliables « Affichage » (détails, couleurs, comparaison d'années,
// style) et « Filtres » (financeur, destination, profession), avec leurs
// puces et les listes de réglages partagées avec la barre d'outils et les
// exports.

import { html } from './html.js';
import { encreSur } from './contraste.js';

const MODES_COULEUR = [
  { id: 'neutre', label: 'Neutre', desc: 'Flux de couleur neutre' },
  { id: 'amont', label: 'Amont', desc: "La couleur du flux = celle du nœud d'origine" },
  { id: 'aval', label: 'Aval', desc: 'La couleur du flux = celle du nœud de destination' },
];
// Vue « Pathologies » (version 0.46.0, décision de l'auteur) : par défaut, la
// couleur d'un flux est celle de son grand poste (soins de ville,
// hospitalisations, prestations en espèces) ; « Amont » et « Aval » restent proposés.
const MODES_COULEUR_PATHOLOGIES = [
  { id: 'neutre', label: 'Grand poste', desc: 'La couleur du flux = celle de son grand poste (soins de ville, hospitalisations, prestations en espèces)' },
  ...MODES_COULEUR.slice(1),
];
export const modesCouleur = perimetre => (perimetre === 'pathologies' ? MODES_COULEUR_PATHOLOGIES : MODES_COULEUR);
const HABILLAGES = [['sobre', 'Sobre'], ['editorial', 'Éditorial']];
export const DETAILS = [['fin', 'Financeurs'], ['off', 'Offreurs de soins'], ['dest', 'Destinations']];
// Libellés en toutes lettres (aucun sigle) : le financeur « secu » réunit la
// Sécurité sociale, l'État et les collectivités (data/consommation.json).
export const FILTRES_FINANCEUR = [['', 'Tous'], ['secu', 'Sécurité sociale, État et collectivités'], ['amc', 'Organismes complémentaires'], ['menages', 'Ménages']];
export const FILTRES_DESTINATION = [['', 'Tous'], ['salaires', 'Salaires'], ['revenus', 'Revenus libéraux'], ['charges', 'Charges externes'], ['biens', 'Biens et importations'], ['prelevements', 'Prélèvements']];

export function Puce({ label, actif, accent, desactive, onClick }) {
  // encre calculée pour les accents en couleur fixe ; sinon celle de l'habillage
  const encre = accent && accent[0] === '#' ? `; --puce-encre: ${encreSur(accent)}` : '';
  return html`<button type="button" class="hf-puce" aria-pressed=${actif ? 'true' : 'false'} disabled=${!!desactive}
    style=${actif && accent ? `--puce-accent: ${accent}${encre}` : ''} onClick=${onClick}>${label}</button>`;
}

// Groupe de réglages : titre et puces, annoncés ensemble.
function Groupe({ id, titre, classe, children }) {
  return html`<div class="hf-groupe" role="group" aria-labelledby=${id}>
    <span class="hf-groupe-titre" id=${id}>${titre}</span><div class=${'hf-puces' + (classe ? ' ' + classe : '')}>${children}</div>
  </div>`;
}

// Volet « Affichage » : détails (CSBM seulement), couleurs, comparaison d'années, style.
export function VoletAffichage({ app }) {
  const S = app.state, M = app.props.modele;
  const set = changes => () => app.setState(changes);
  const pathos = S.perimetre === 'pathologies';
  const habillages = HABILLAGES.map(([k, l]) => html`<${Puce} label=${l} actif=${S.theme === k} onClick=${set({ theme: k })} />`);
  const couleurs = modesCouleur(S.perimetre).map(m => html`<${Puce} label=${m.label} actif=${S.colorMode === m.id} accent="var(--accent)" onClick=${set({ colorMode: m.id })} />`);
  const detailActif = S.perimetre === 'csbm';
  const details = DETAILS.map(([k, l]) => html`<${Puce} label=${l} actif=${detailActif && S.detail[k]} accent="var(--accent)" desactive=${!detailActif}
    onClick=${() => app.setState({ detail: { ...S.detail, [k]: !S.detail[k] }, yOver: {}, hoverNode: null })} />`);
  return html`<section class="hf-reglages" id="hf-affichage" aria-label="Affichage" hidden=${!S.voletAffichage}>
    <div class="hf-barre">
      <${Groupe} id="hf-g-details" titre="Détails">${details}<//>
      <${Groupe} id="hf-g-couleurs" titre="Couleurs" classe="retour">${couleurs}<//>
      <div class="hf-groupe">
        <label class="hf-groupe-titre" for="hf-comparer">Comparer à</label>
        <select class="hf-select" id="hf-comparer" value=${S.comparer == null ? '' : String(S.comparer)} onChange=${e => app.setState({ comparer: e.target.value ? +e.target.value : null })}>
          <option value="">aucune année</option>
          ${(pathos ? M.PATHOLOGIES.annees().map(String) : Object.keys(M.YEARS)).filter(y => +y !== +app.anneeVue()).map(y => html`<option value=${y}>${y}</option>`)}
        </select>
      </div>
      <${Groupe} id="hf-g-style" titre="Style">${habillages}<//>
    </div>
  </section>`;
}

// Volet « Filtres » : financeur (CSBM et DCSi), destination (CSBM), profession (hors vue « Pathologies »).
export function VoletFiltres({ app }) {
  const S = app.state, M = app.props.modele;
  const pathos = S.perimetre === 'pathologies';
  const finInactif = S.perimetre === 'ondam' || pathos;
  const financeurs = FILTRES_FINANCEUR.map(([k, l]) => html`<${Puce} label=${l} actif=${!finInactif && S.activeFin === (k || null)}
    accent=${k ? (M.FINANCEURS.find(f => f.id === k) || {}).color : null} desactive=${finInactif} onClick=${() => app.filtrer('fin', { activeFin: k || null })} />`);
  const destInactif = S.perimetre !== 'csbm';
  const destinations = FILTRES_DESTINATION.map(([k, l]) => html`<${Puce} label=${l} actif=${!destInactif && S.activeGroup === (k || null)}
    accent=${k ? M.GROUPS[k].color : null} desactive=${destInactif} onClick=${() => app.filtrer('dest', { activeGroup: k || null })} />`);
  return html`<section class="hf-reglages" id="hf-filtres" aria-label="Filtres" hidden=${!S.voletFiltres}>
    <div class="hf-barre filtres">
      <${Groupe} id="hf-g-financeur" titre="Financeur" classe="retour">${financeurs}<//>
      <${Groupe} id="hf-g-destination" titre="Destination" classe="retour">${destinations}<//>
      <div class="hf-groupe">
        <label class="hf-groupe-titre" for="hf-profession">Profession</label>
        <select class="hf-select" id="hf-profession" value=${S.profession} disabled=${pathos} onChange=${e => app.filtrer('prof', { profession: e.target.value })}>
          <option value="">Toutes les professions</option>
          ${M.PROFESSIONS.map(p => html`<option value=${p.id}>${p.label}</option>`)}
        </select>
      </div>
    </div>
  </section>`;
}
