// Encarts « Champ différent du bloc » (version 0.78.0) : quand la source
// affichée ne correspond pas exactement au bloc cliqué (source publique au
// plus près), un encart visible en tête de l'onglet dit l'écart en une phrase.
//
// Les textes viennent des données (data/effectifs.json, « encarts ») : une clé
// par écart, un texte par périmètre (« defaut », puis « csbm », « dcsi »,
// « ondam », « professions » pour le remplacer ; null : pas d'encart dans ce
// périmètre). Composant d'affichage : src/interface/encart-champ.js. Conçu
// pour servir aussi aux autres onglets des fiches.

export const LIBELLE_ENCART = 'Champ différent du bloc';

// Texte d'un encart pour un périmètre ; null s'il n'y en a pas.
export function texteEncart(donnees, cle, perimetre) {
  const e = cle && ((donnees.effectifs || {}).encarts || {})[cle];
  if (!e || !e.textes) return null;
  const t = perimetre in e.textes ? e.textes[perimetre] : e.textes.defaut;
  return t || null;
}

// Textes distincts d'une liste de clés (dans l'ordre), pour un périmètre.
export function encartsDe(donnees, cles, perimetre) {
  return [...new Set(cles.map(c => texteEncart(donnees, c, perimetre)).filter(Boolean))];
}
