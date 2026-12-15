// Barre d'outils au-dessus du diagramme (version 0.70.0), en trois sections
// précédées de leur intitulé : « Filtrer » (trois menus, chacun avec sa croix ;
// src/interface/filtres-barre.js), « Apparence » (menu « Flux », bouton
// « Style » ; src/interface/reglages-dessin.js) et « Partager » (menu
// « Exporter », bouton « Plein écran »). Au téléphone, trois boutons,
// « Filtres (n) », « Apparence » et « Exporter », ouvrent chacun leur panneau
// (« Exporter » ouvre directement la liste du menu). Le bouton en tête du
// groupe de zoom, dans le cadre du diagramme, masque ou affiche la barre
// (src/interface/zone-diagramme.js).

import { html } from './html.js';
import { MenuPartager } from './partager.js';
import { SectionFiltrer, nombreDeFiltres } from './filtres-barre.js';
import { SectionCouleurs } from './reglages-dessin.js';

// filtres : filtres actifs de la vue (src/vue.js, filtresActifs), ou null.
export function BarreOutils({ app, filtres }) {
  const S = app.state, perim = app.props.modele.PERIMETRES[S.perimetre];
  const n = nombreDeFiltres(filtres);
  const bascule = (cle, id, libelle, compte, classe = cle) => html`<button type="button" class=${'hf-outil hf-bascule-panneau hf-bascule-' + classe} aria-expanded=${S[cle] ? 'true' : 'false'} aria-controls=${id}
    onClick=${() => app.setState({ [cle]: !S[cle] })}>${libelle}${compte ? html`<span class="hf-invisible">${compte}</span>` : null} <span aria-hidden="true">${S[cle] ? '▴' : '▾'}</span></button>`;
  return html`<div class="hf-outils" id="hf-barre-outils" hidden=${!!S.barreMasquee && !S.presentation}>
    <span class="hf-titre-presentation">${perim.libelle} ${S.year} · Les flux financiers de la santé en France</span>
    <div class="hf-outils-telephone">
      ${bascule('filtresOuverts', 'hf-filtres', `Filtres${n ? ` (${n})` : ''}`, n ? ` : ${n} filtre${n > 1 ? 's' : ''} actif${n > 1 ? 's' : ''}` : '')}
      ${bascule('reglagesOuverts', 'hf-section-apparence', 'Apparence', '')}
      ${bascule('menuPartager', 'hf-menu-partager', 'Exporter', '', 'exporter')}
    </div>
    <${SectionFiltrer} app=${app} filtres=${filtres} />
    <div class="hf-outils-fin">
      <${SectionCouleurs} app=${app} />
      <div class="hf-outils-section hf-section-partager" role="group" aria-labelledby="hf-titre-partager">
        <span class="hf-section-titre" id="hf-titre-partager">Partager</span>
        <${MenuPartager} app=${app} />
        <button type="button" class="hf-outil hf-plein-ecran" aria-keyshortcuts="P" title="Diagramme en plein écran (touche P ; Échap pour sortir)" onClick=${() => app.basculerPresentation(true)}>Plein écran</button>
      </div>
    </div>
    ${S.presentation ? html`<button type="button" class="hf-outil hf-presentation" aria-pressed="true" onClick=${() => app.basculerPresentation(false)}>Quitter le plein écran</button>` : null}
  </div>`;
}
