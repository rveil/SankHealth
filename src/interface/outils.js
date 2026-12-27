// Barre d'outils au-dessus du diagramme (version 0.70.0). Version 0.78.0 :
// elle dit quelles données sont montrées, section « Filtrer » (trois menus,
// chacun avec sa croix ; src/interface/filtres-barre.js), puis l'année et
// « Comparer à ». « Apparence » (Couleur des flux, Style) passe dans la bande
// de consigne (comment lire) ; Télécharger, Partager et Plein écran dans le
// groupe flottant du diagramme (diffuser et naviguer ;
// src/interface/zone-diagramme.js). Au téléphone, « Filtres (n) » ouvre la
// section « Filtrer ». Le bouton ☰ du groupe flottant masque ou affiche la barre.

import { html } from './html.js';
import { SectionFiltrer, nombreDeFiltres } from './filtres-barre.js';
import { Annees } from './entete.js';
import { SectionCouleurs } from './reglages-dessin.js';
import { FiltresActifs } from './zone-diagramme.js';

// filtres : filtres actifs de la vue (src/vue.js, filtresActifs), ou null.
export function BarreOutils({ app, filtres, dePerim }) {
  const S = app.state, perim = app.props.modele.PERIMETRES[S.perimetre];
  const n = nombreDeFiltres(filtres);
  const bascule = (cle, id, libelle, compte, classe = cle) => html`<button type="button" class=${'hf-outil hf-bascule-panneau hf-bascule-' + classe} aria-expanded=${S[cle] ? 'true' : 'false'} aria-controls=${id}
    onClick=${() => app.setState({ [cle]: !S[cle] })}>${libelle}${compte ? html`<span class="hf-invisible">${compte}</span>` : null} <span aria-hidden="true">${S[cle] ? '▴' : '▾'}</span></button>`;
  // barre chargée (filtre actif ou comparaison) : année en liste et titres courts (version 0.78.0)
  const chargee = n > 0 || S.comparer != null;
  return html`<div class=${'hf-outils' + (chargee ? ' hf-outils-chargee' : '')} id="hf-barre-outils" hidden=${app.commandesMasquees()}>
    <span class="hf-titre-presentation">${perim.libelle} ${S.year} · Les flux financiers du système de santé français</span>
    <div class="hf-outils-telephone">
      ${bascule('filtresOuverts', 'hf-filtres', S.perimetre === 'etablissements' ? 'Unité' : `Filtres${n ? ` (${n})` : ''}`, n ? ` : ${n} filtre${n > 1 ? 's' : ''} actif${n > 1 ? 's' : ''}` : '')}
      ${app.apparenceDansBarre() ? html`<${SectionCouleurs} app=${app} />` : null}
    </div>
    <${SectionFiltrer} app=${app} filtres=${filtres} />
    <${FiltresActifs} app=${app} filtres=${filtres} dePerim=${dePerim} puces=${false} />
    <${Annees} app=${app} />
    ${S.presentation ? html`<button type="button" class="hf-outil hf-presentation" aria-pressed="true" onClick=${() => app.basculerPresentation(false)}>Quitter le plein écran</button>` : null}
  </div>`;
}
