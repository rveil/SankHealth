// Pile de navigation de l'interface (calcul dans src/pile-navigation.js) :
// suivi des crans de la vue, bouton « Retour » de la fiche, application d'un
// cran (transition de zoom si le niveau change).

import { cran, empiler, precedent, etatDuCran, vueEnsemble } from '../pile-navigation.js';
import { cheminDe } from '../navigation.js';

// Avant chaque rendu : la pile suit les changements de cran, d'où qu'ils
// viennent (clic, clavier, « Explorer », historique du navigateur). Un autre
// périmètre, une lecture guidée ou le mode intégrable la vident. La pile est
// en mémoire seulement.
export function suivreLaPile(app, suivant) {
  const S = app.state;
  if (suivant.perimetre !== S.perimetre || suivant.parcours !== S.parcours || suivant.etape !== S.etape || suivant.integre !== S.integre) { app.pile = []; return; }
  app.pile = empiler(app.pile, cran(S), cran(suivant));
}

// Applique un changement de cran : transition de zoom si le niveau change,
// simple changement de sélection sinon.
export function appliquerCran(app, e) {
  const S = app.state;
  const memeNiveau = ['entite', 'isoler', 'detailler', 'modes', 'intermediaires'].every(k => e[k] === undefined || e[k] === S[k]);
  if (memeNiveau) app.setState({ ...e, hoverNode: null });
  else app.allerVers(e, null);
}

// « Retour » de la fiche : le cran précédent de la pile, zoom et sélection
// compris ; année, périmètre et filtres ne changent pas.
export function retour(app) {
  const c = precedent(app.pile);
  if (!c) return;
  app.focusPanneau = true; // le bouton peut disparaître : le focus passe au titre de la fiche
  appliquerCran(app, etatDuCran(c));
}

// Libellé du cran précédent (bouton « Retour » de la fiche).
function libelleCran(modele, c) {
  if (!c || !c.entite) return 'vue d’ensemble';
  const id = c.isoler && c.selection ? c.selection : c.entite;
  const ch = cheminDe(modele, id);
  const l = ch.length ? ch[ch.length - 1].libelle : null;
  return l && l !== id ? l : 'vue précédente';
}

// Bouton « Retour » de la fiche : libellé et action, ou null (pile vide, ou
// cran précédent égal à la vue d'ensemble).
export function retourDeLaFiche(app) {
  const c = precedent(app.pile);
  return c && !vueEnsemble(c) ? { libelle: libelleCran(app.props.modele, c), action: app.retour } : null;
}
