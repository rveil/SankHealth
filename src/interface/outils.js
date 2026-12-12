// Barre d'outils au-dessus du diagramme : boutons des volets « Affichage » et
// « Filtres » (avec le nombre de réglages modifiés), étiquettes des filtres
// actifs, « Réinitialiser », tableau des flux, menu « Partager », zoom, aide,
// sortie du mode présentation.

import { html } from './html.js';
import { MenuPartager } from './partager.js';
import { DETAILS, FILTRES_FINANCEUR, FILTRES_DESTINATION } from './volets.js';
import { RETRAIT_FILTRE } from '../navigation.js';

// filtres : filtres actifs de la vue (src/vue.js, filtresActifs), ou null.
export function BarreOutils({ app, filtres }) {
  const S = app.state, perim = app.props.modele.PERIMETRES[S.perimetre];
  // Étiquettes des filtres actifs (volet replié ou non) : un clic les retire
  const etiquettes = [];
  if (filtres && filtres.financeur) etiquettes.push({ cle: 'fin', lib: 'Financeur : ' + (FILTRES_FINANCEUR.find(f => f[0] === filtres.financeur) || [])[1], retirer: RETRAIT_FILTRE.fin });
  if (filtres && filtres.famille) etiquettes.push({ cle: 'dest', lib: 'Destination : ' + (FILTRES_DESTINATION.find(f => f[0] === filtres.famille) || [])[1], retirer: RETRAIT_FILTRE.dest });
  if (filtres && filtres.profession) etiquettes.push({ cle: 'prof', lib: 'Profession : ' + filtres.profession.label, retirer: RETRAIT_FILTRE.prof });
  if (S.comparer != null) etiquettes.push({ cle: 'comp', lib: 'Comparé à ' + S.comparer, retirer: { comparer: null } });
  // réglages de chaque volet qui diffèrent de la vue par défaut
  const nFiltres = etiquettes.filter(e => e.cle !== 'comp').length;
  const nAffichage = (S.comparer != null ? 1 : 0) + (S.colorMode !== 'neutre' ? 1 : 0) + (S.perimetre === 'csbm' ? DETAILS.filter(([k]) => S.detail[k]).length : 0);
  const pluriel = n => (n > 1 ? 's' : '');
  // bouton d'un volet : libellé, nombre de réglages modifiés
  const replier = (cle, id, libelle, n, compte) => html`<button type="button" class="hf-outil hf-replier" aria-expanded=${S[cle] ? 'true' : 'false'} aria-controls=${id}
    onClick=${() => app.setState({ [cle]: !S[cle] })}>
    <span aria-hidden="true">${S[cle] ? '▾' : '▸'}</span> ${libelle}${n ? html` <span class="hf-compte" aria-hidden="true">${n}</span><span class="hf-invisible"> (${compte})</span>` : null}
  </button>`;
  return html`<div class="hf-outils">
    <span class="hf-titre-presentation">${perim.libelle} ${S.year} · Les flux financiers de la santé en France</span>
    ${replier('voletAffichage', 'hf-affichage', 'Affichage', nAffichage, `${nAffichage} réglage${pluriel(nAffichage)} modifié${pluriel(nAffichage)}`)}
    ${replier('voletFiltres', 'hf-filtres', 'Filtres', nFiltres, `${nFiltres} filtre${pluriel(nFiltres)} actif${pluriel(nFiltres)}`)}
    ${etiquettes.map(e => html`<button type="button" class="hf-etiquette" key=${e.cle} title="Retirer" onClick=${() => app.setState({ ...e.retirer, hoverNode: null })}>
      <span class="hf-invisible">Retirer : </span>${e.lib} <span aria-hidden="true">×</span>
    </button>`)}
    <button type="button" class="hf-reinitialiser" onClick=${app.reinitialiser}>↺ Réinitialiser</button>
    <div class="hf-outils-fin">
      <button type="button" class="hf-outil" onClick=${() => app.setState({ panneau: 'tableau' })}>Tableau des flux</button>
      <${MenuPartager} app=${app} />
      <div class="hf-outils-groupe hf-zoom" role="group" aria-label="Zoom">
        <button type="button" class="hf-outil" aria-label="Zoom arrière" onClick=${() => app.zoomer(1 / 1.25)}>−</button>
        <button type="button" class="hf-outil" aria-label="Zoom avant" onClick=${() => app.zoomer(1.25)}>+</button>
        <button type="button" class="hf-outil" aria-label="Recentrer le diagramme" onClick=${app.recentrer}>⟲</button>
      </div>
      <button type="button" class="hf-outil hf-aide-bouton" aria-label="Aide : gestes et raccourcis" onClick=${() => app.setState({ panneau: 'aide' })}>?</button>
      ${S.presentation ? html`<button type="button" class="hf-outil hf-presentation" aria-pressed="true" onClick=${() => app.basculerPresentation(false)}>Quitter la présentation</button>` : null}
    </div>
  </div>`;
}
