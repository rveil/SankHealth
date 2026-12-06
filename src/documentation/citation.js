// Citation du site : même texte sur la page « À propos », dans CITATION.cff
// (contrôlé par les tests) et dans le README.

import { dateLongue } from '../format.js';

export const AUTEUR = 'Raphaël Veil';
export const SIGNATURE = 'Raphaël Veil, médecin de santé publique';
export const MENTION = 'Travail réalisé à titre personnel. Il n’engage aucune institution.';
export const TITRE = 'Les flux financiers de la santé en France';
export const ADRESSE = 'https://rveil.github.io/SankHealth/';

// Citation : auteur, titre, version, date de mise à jour, adresse.
export function citer(site) {
  return `${AUTEUR}, « ${TITRE} », version ${site.version}, mise à jour le ${dateLongue(site.mise_a_jour)}, ${ADRESSE}`;
}
