// Section « Apparence » de la barre d'outils (version 0.70.0) : menu « Couleur des flux »
// (Neutre, Amont, Aval ; « Grand poste » en vue Pathologies) et bouton
// « Style », qui bascule Sobre ↔ Éditorial à chaque clic et affiche l'état
// courant. Ils remplacent les puces « Couleurs » et « Style » du volet
// « Affichage ».

import { html } from './html.js';
import { modesCouleur } from './volets.js';
import { MenuFiltre } from './filtres-barre.js';

export function SectionCouleurs({ app }) {
  const S = app.state;
  const options = modesCouleur(S.perimetre).map(m => ({ id: m.id, libelle: m.label, profondeur: 1 }));
  const editorial = S.theme === 'editorial';
  return html`<div class=${'hf-outils-section hf-section-apparence' + (S.reglagesOuverts ? ' ouverte' : '')} id="hf-section-apparence" role="group" aria-labelledby="hf-titre-apparence">
    <span class="hf-section-titre" id="hf-titre-apparence">Apparence</span>
    <${MenuFiltre} app=${app} cle="flux" titre="Couleur des flux" valeur=${S.colorMode} options=${options} retirable=${false}
      aide=${app.comparaison ? 'Couleur des flux (la comparaison d’années garde ses propres couleurs)' : 'Couleur des flux'}
      choisir=${id => app.setState({ colorMode: id || 'neutre' })} />
    <button type="button" class="hf-outil hf-style-bouton" data-style-bouton=${S.theme}
      aria-label=${`Style : ${editorial ? 'Éditorial' : 'Sobre'}`} title=${editorial ? 'Passer au style sobre (clair)' : 'Passer au style éditorial (sombre)'}
      onClick=${() => app.setState({ theme: editorial ? 'sobre' : 'editorial' })}>Style : ${editorial ? 'Éditorial' : 'Sobre'}</button>
  </div>`;
}
