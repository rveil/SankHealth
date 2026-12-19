// Citation du site : même texte sur la page « À propos », dans CITATION.cff
// (contrôlé par les tests) et dans le README.

import { dateLongue } from '../format.js';

export const AUTEUR = 'Raphaël Veil';
export const SIGNATURE = 'Raphaël Veil';
export const TITRE = 'Les flux financiers du système de santé français';
export const ADRESSE = 'https://rveil.github.io/SankHealth/';

// Citation : auteur, titre, version, date de mise à jour, adresse.
export function citer(site) {
  return `${AUTEUR}, « ${TITRE} », version ${site.version}, mise à jour le ${dateLongue(site.mise_a_jour)}, ${ADRESSE}`;
}

// Licences (version 0.44.0, décision de l'auteur du 11 décembre 2026) : code
// sous EUPL 1.2, textes et visuels sous CC BY-SA 4.0, données sous ODbL 1.0.
// Textes complets : LICENSE et dossier LICENSES/ du dépôt.
export const LICENCES = {
  code: 'EUPL 1.2',
  contenus: 'CC BY-SA 4.0',
  donnees: 'ODbL 1.0',
};
export const MENTION_LICENCES = `Code sous licence ${LICENCES.code} ; textes et visuels sous licence ${LICENCES.contenus} ; données sous licence ${LICENCES.donnees}. Réutilisation libre en citant l’auteur et la source, et en diffusant les œuvres et bases dérivées sous la même licence. Les chiffres publiés par les organismes sources restent soumis à leurs propres conditions (onglet ou champ des sources ; fichier LICENCES.md du dépôt). Contient des informations de data.ameli.fr (Assurance Maladie), disponibles sous licence ODbL.`;
