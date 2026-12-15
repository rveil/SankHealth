// Barre d'outils au-dessus du diagramme (version 0.70.0), en trois sections
// précédées de leur intitulé : « Filtrer » (trois menus, « Retirer les
// filtres » ; src/interface/filtres-barre.js), « Couleurs » (menu « Flux »,
// bouton « Style » ; src/interface/reglages-dessin.js) et « Autres »
// (« Partager », « Tout réinitialiser »). Au téléphone, deux boutons,
// « Filtres (n) » et « Réglages », ouvrent chacun leur panneau. Le zoom et
// l'aide des gestes flottent dans le cadre du diagramme, la bascule
// « Diagramme | Tableau » est au-dessus du dessin (src/interface/zone-diagramme.js).

import { html } from './html.js';
import { MenuPartager } from './partager.js';
import { SectionFiltrer, nombreDeFiltres } from './filtres-barre.js';
import { SectionCouleurs } from './reglages-dessin.js';

// filtres : filtres actifs de la vue (src/vue.js, filtresActifs), ou null.
export function BarreOutils({ app, filtres }) {
  const S = app.state, perim = app.props.modele.PERIMETRES[S.perimetre];
  const n = nombreDeFiltres(filtres);
  const bascule = (cle, id, libelle, compte) => html`<button type="button" class=${'hf-outil hf-bascule-panneau hf-bascule-' + cle} aria-expanded=${S[cle] ? 'true' : 'false'} aria-controls=${id}
    onClick=${() => app.setState({ [cle]: !S[cle] })}>${libelle}${compte ? html`<span class="hf-invisible">${compte}</span>` : null} <span aria-hidden="true">${S[cle] ? '▴' : '▾'}</span></button>`;
  return html`<div class="hf-outils">
    <span class="hf-titre-presentation">${perim.libelle} ${S.year} · Les flux financiers de la santé en France</span>
    <div class="hf-outils-telephone">
      ${bascule('filtresOuverts', 'hf-filtres', `Filtres${n ? ` (${n})` : ''}`, n ? ` : ${n} filtre${n > 1 ? 's' : ''} actif${n > 1 ? 's' : ''}` : '')}
      ${bascule('reglagesOuverts', 'hf-reglages', 'Réglages', '')}
    </div>
    <${SectionFiltrer} app=${app} filtres=${filtres} />
    <div class=${'hf-outils-fin' + (S.reglagesOuverts ? ' ouverte' : '')} id="hf-reglages">
      <${SectionCouleurs} app=${app} />
      <div class="hf-outils-section hf-section-autres" role="group" aria-labelledby="hf-titre-autres">
        <span class="hf-section-titre" id="hf-titre-autres">Autres</span>
        <${MenuPartager} app=${app} />
        <button type="button" class="hf-outil hf-reinitialiser" title="Revenir à la vue par défaut (l’année et le style restent inchangés)" onClick=${app.reinitialiser}>Tout réinitialiser</button>
      </div>
    </div>
    ${S.presentation ? html`<button type="button" class="hf-outil hf-presentation" aria-pressed="true" onClick=${() => app.basculerPresentation(false)}>Quitter la présentation</button>` : null}
  </div>`;
}
