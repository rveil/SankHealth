// Section « Apparence » de la barre d'outils (version 0.70.0) : menu « Couleur des flux »
// (Neutre, Amont, Aval ; « Grand poste » en vue Pathologies ; « Comparaison »
// pendant une comparaison d'années) et menu « Style » (version 0.72.0 : six
// styles de dessin, src/interface/styles-dessin.js ; il remplace le bouton qui
// basculait Sobre ↔ Éditorial). Au téléphone, la même section forme le panneau
// « Apparence ». L'adresse retient le style (« style= »), rien n'est stocké dans
// le navigateur.

import { html } from './html.js';
import { modesCouleur } from './volets.js';
import { MenuFiltre } from './filtres-barre.js';
import { LISTE_STYLES } from './styles-dessin.js';

export function SectionCouleurs({ app }) {
  const S = app.state;
  // comparaison d'années (version 0.71.0) : le menu affiche « Comparaison », ses
  // couleurs étant celles de l'écart ; choisir un autre mode met fin à la comparaison
  const comparaison = !!app.comparaison;
  const options = [
    ...(comparaison ? [{ id: 'comparaison', libelle: 'Comparaison', profondeur: 1 }] : []),
    ...modesCouleur(S.perimetre).map(m => ({ id: m.id, libelle: m.label, profondeur: 1 })),
  ];
  // forme courte dans la barre d'outils (« Contraste » pour « Contraste élevé »), nom complet au survol et pour les lecteurs d'écran
  const styles = LISTE_STYLES.map(x => ({ id: x.id, libelle: x.libelle, court: x.court, profondeur: 1 }));
  return html`<div class=${'hf-outils-section hf-section-apparence' + (S.reglagesOuverts ? ' ouverte' : '')} id="hf-section-apparence" role="group" aria-labelledby="hf-titre-apparence">
    <span class="hf-section-titre" id="hf-titre-apparence">Apparence</span>
    <${MenuFiltre} app=${app} cle="flux" titre="Couleur des flux" valeur=${comparaison ? 'comparaison' : S.colorMode} options=${options} retirable=${false}
      aide=${comparaison ? 'Couleur des flux (choisir un autre mode met fin à la comparaison d’années)' : 'Couleur des flux'}
      choisir=${id => (id === 'comparaison' ? null : app.setState({ colorMode: id || 'neutre', ...(comparaison ? { comparer: null } : {}) }))} />
    <${MenuFiltre} app=${app} cle="style" titre="Style" valeur=${S.theme} options=${styles} retirable=${false}
      aide="Style de dessin"
      choisir=${id => app.setState({ theme: id || 'sobre' })} />
  </div>`;
}
