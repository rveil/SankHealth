// Barre d'outils au-dessus du diagramme (version 0.70.0), en trois sections
// (version 0.78.0 : l'année et « Comparer à » au centre, entre « Filtrer » et « Apparence »)
// précédées de leur intitulé : « Filtrer » (trois menus, chacun avec sa croix ;
// src/interface/filtres-barre.js), « Apparence » (menu « Couleur des flux »,
// bouton « Style » ; src/interface/reglages-dessin.js) et « Diffuser »
// (version 0.71.0 : menus « Télécharger » et « Partager », bouton « Plein
// écran »). Au téléphone, trois boutons, « Filtres (n) », « Apparence » et
// « Diffuser », ouvrent chacun leur panneau. Le bouton en tête du
// groupe de zoom, dans le cadre du diagramme, masque ou affiche la barre
// (src/interface/zone-diagramme.js).

import { html } from './html.js';
import { MenuTelecharger, MenuPartager } from './partager.js';
import { SectionFiltrer, nombreDeFiltres } from './filtres-barre.js';
import { SectionCouleurs } from './reglages-dessin.js';
import { Annees } from './entete.js';

// filtres : filtres actifs de la vue (src/vue.js, filtresActifs), ou null.
export function BarreOutils({ app, filtres }) {
  const S = app.state, perim = app.props.modele.PERIMETRES[S.perimetre];
  const n = nombreDeFiltres(filtres);
  const bascule = (cle, id, libelle, compte, classe = cle) => html`<button type="button" class=${'hf-outil hf-bascule-panneau hf-bascule-' + classe} aria-expanded=${S[cle] ? 'true' : 'false'} aria-controls=${id}
    onClick=${() => app.setState({ [cle]: !S[cle] })}>${libelle}${compte ? html`<span class="hf-invisible">${compte}</span>` : null} <span aria-hidden="true">${S[cle] ? '▴' : '▾'}</span></button>`;
  // barre chargée (filtre actif ou comparaison) : année en liste et titres courts (version 0.78.0)
  const chargee = n > 0 || S.comparer != null;
  return html`<div class=${'hf-outils' + (chargee ? ' hf-outils-chargee' : '')} id="hf-barre-outils" hidden=${app.commandesMasquees()}>
    <span class="hf-titre-presentation">${perim.libelle} ${S.year} · Les flux financiers du système de santé français</span>
    <div class="hf-outils-telephone">
      ${bascule('filtresOuverts', 'hf-filtres', `Filtres${n ? ` (${n})` : ''}`, n ? ` : ${n} filtre${n > 1 ? 's' : ''} actif${n > 1 ? 's' : ''}` : '')}
      ${bascule('reglagesOuverts', 'hf-section-apparence', 'Apparence', '')}
      ${bascule('diffuserOuvert', 'hf-section-diffuser', 'Diffuser', '', 'diffuser')}
    </div>
    <${SectionFiltrer} app=${app} filtres=${filtres} />
    <${Annees} app=${app} />
    <div class="hf-outils-fin">
      <${SectionCouleurs} app=${app} />
      <div class=${'hf-outils-section hf-section-diffuser' + (S.diffuserOuvert ? ' ouverte' : '')} id="hf-section-diffuser" role="group" aria-labelledby="hf-titre-diffuser">
        <span class="hf-section-titre" id="hf-titre-diffuser">Diffuser</span>
        <${MenuTelecharger} app=${app} />
        <${MenuPartager} app=${app} />
        <button type="button" class="hf-outil hf-plein-ecran" aria-keyshortcuts="P" aria-label="Plein écran" title="Diagramme en plein écran (touche P ; Échap pour sortir)" onClick=${() => app.basculerPresentation(true)}><span class="hf-plein-ecran-texte">Plein écran</span><span class="hf-plein-ecran-signe" aria-hidden="true">⤢</span></button>
      </div>
    </div>
    ${S.presentation ? html`<button type="button" class="hf-outil hf-presentation" aria-pressed="true" onClick=${() => app.basculerPresentation(false)}>Quitter le plein écran</button>` : null}
  </div>`;
}
