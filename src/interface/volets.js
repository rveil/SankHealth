// Puces (année, onglets et arbres d'« Explorer ») et modes de couleur des
// flux, partagés par la barre d'outils, la légende et les exports. Les volets
// « Affichage » et « Filtres » ont été remplacés (version 0.70.0) par les
// titres-bascules des colonnes, la barre des couleurs, « Comparer à » dans la
// tuile Année et la barre des filtres (src/interface/filtres-barre.js).

import { html } from './html.js';
import { encreSur } from './contraste.js';

const MODES_COULEUR = [
  { id: 'neutre', label: 'Neutre', desc: 'Flux de couleur neutre' },
  { id: 'amont', label: 'Amont', desc: "La couleur du flux = celle du nœud d'origine" },
  { id: 'aval', label: 'Aval', desc: 'La couleur du flux = celle du nœud de destination' },
];
// Vue « Pathologies » (version 0.46.0, décision de l'auteur) : par défaut, la
// couleur d'un flux est celle de son grand poste (soins de ville,
// hospitalisations, prestations en espèces) ; « Amont » et « Aval » restent proposés.
const MODES_COULEUR_PATHOLOGIES = [
  { id: 'neutre', label: 'Grand poste', desc: 'La couleur du flux = celle de son grand poste (soins de ville, hospitalisations, prestations en espèces)' },
  ...MODES_COULEUR.slice(1),
];
// Périmètre « Établissements » (version 0.90) : par défaut, la couleur du secteur tarifaire.
const MODES_COULEUR_ETABLISSEMENTS = [
  { id: 'neutre', label: 'Secteur', desc: 'La couleur du flux = celle de son secteur : tarifs publics (ex-DG) ou tarifs privés (ex-OQN)' },
  ...MODES_COULEUR.slice(1),
];
export const modesCouleur = perimetre => (perimetre === 'pathologies' ? MODES_COULEUR_PATHOLOGIES : perimetre === 'etablissements' ? MODES_COULEUR_ETABLISSEMENTS : MODES_COULEUR);
export function Puce({ label, actif, accent, desactive, titre, nom = null, annee = null, onClick }) {
  // encre calculée pour les accents en couleur fixe ; sinon celle de l'habillage
  const encre = accent && accent[0] === '#' ? `; --puce-encre: ${encreSur(accent)}` : '';
  return html`<button type="button" class="hf-puce" aria-pressed=${actif ? 'true' : 'false'} disabled=${!!desactive} title=${titre || null} aria-label=${titre || nom || null} data-annee=${annee}
    style=${actif && accent ? `--puce-accent: ${accent}${encre}` : ''} onClick=${onClick}>${label}</button>`;
}
