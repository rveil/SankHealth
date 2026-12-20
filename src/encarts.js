// Encarts « Champ différent du bloc » (version 0.78.0) : quand la source
// affichée ne correspond pas exactement au bloc cliqué (source publique au
// plus près), un encart visible en tête de l'onglet dit l'écart en une phrase.
//
// Les textes viennent des données (data/effectifs.json, « encarts ») : une clé
// par écart, un texte par périmètre (« defaut », puis « csbm », « dcsi »,
// « ondam », « professions », « organisme » pour le remplacer ; null : pas
// d'encart dans ce périmètre), et les dimensions de champ qu'il nomme. Un
// encart n'est affiché que si le champ de l'élément diffère de celui du
// montant (src/champs.js, ecartDeChamp). Composant d'affichage : src/interface/encart-champ.js. Conçu
// pour servir aussi aux autres onglets des fiches.

import { ecartDeChamp, champMontant, champNomme } from './champs.js';

export const LIBELLE_ENCART = 'Champ différent du bloc';

// Texte d'un encart pour un périmètre ; null s'il n'y en a pas.
// Encart nommé : data/effectifs.json, puis data/reperes.json (repères du lot 0.79).
const encartNomme = (donnees, cle) => cle && ((((donnees.effectifs || {}).encarts || {})[cle]) || (((donnees.reperes || {}).encarts || {})[cle]));
// La vue des établissements reprend les textes de la CSBM (mêmes blocs, mêmes montants).
const perimetreTexte = p => (p === 'etablissements' ? 'csbm' : p);
export function texteEncart(donnees, cle, perimetre) {
  perimetre = perimetreTexte(perimetre);
  const e = encartNomme(donnees, cle);
  if (!e || !e.textes) return null;
  const t = perimetre in e.textes ? e.textes[perimetre] : e.textes.defaut;
  return t || null;
}

// Dimensions de champ que nomme un encart (src/champs.js), pour un périmètre.
export function dimensionsEncart(donnees, cle, perimetre) {
  perimetre = perimetreTexte(perimetre);
  const e = encartNomme(donnees, cle);
  if (!e || !e.dimensions) return [];
  return e.dimensions[perimetre] || e.dimensions.defaut || [];
}

// Textes distincts d'une liste de clés (dans l'ordre), pour un périmètre.
export function encartsDe(donnees, cles, perimetre) {
  return [...new Set(cles.map(c => texteEncart(donnees, c, perimetre)).filter(Boolean))];
}

// Encart d'un élément d'onglet (hors onglet Effectifs, par exemple le ratio par professionnel de
// l'onglet Détail) : champ déclaré de l'élément comparé à celui du montant du bloc ; { texte,
// dimensions } si une dimension diffère, null sinon (ou si l'un des champs n'est pas déclaré).
export function encartElement(donnees, idMontant, perimetre, declaration, cle) {
  const m = champMontant(donnees, idMontant, perimetre), e = champNomme(donnees, declaration);
  if (!m || !e) return null;
  const dimensions = ecartDeChamp(m, e);
  if (!dimensions.length) return null;
  const texte = texteEncart(donnees, cle, perimetre);
  return texte ? { texte, dimensions } : null;
}

// Éléments de l'onglet Détail qui déclarent leur champ (data/effectifs.json, « elements_detail ») :
// { declaration, encart } pour le ratio par professionnel ou les honoraires d'un bloc.
export function elementDetail(donnees, rubrique, id) {
  const r = (((donnees.effectifs || {}).elements_detail || {})[rubrique]) || (((donnees.reperes || {}).elements_detail || {})[rubrique]) || {};
  return r[id] || r['*'] || null;
}
