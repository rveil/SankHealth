// Pile de navigation de l'interface (calcul dans src/pile-navigation.js) :
// suivi des crans de la vue, application d'un
// cran (transition de zoom si le niveau change).

import { cran, empiler } from '../pile-navigation.js';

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

