// Champs des montants et des éléments d'onglet (version 0.78.0 ; règle de
// l'audit, docs/audit-champs-fiches.md, § 3.4) : un champ se décrit selon cinq
// dimensions, dans un vocabulaire fermé (data/effectifs.json, « champs ») ;
// un élément d'onglet dont le champ diffère de celui du montant du bloc sur une
// dimension porte un encart qui la nomme ; s'il ne diffère sur aucune, il n'en
// porte pas. Fonctions pures, sans navigateur.

export const DIMENSIONS = ['population', 'activite', 'etablissements', 'territoire', 'temps'];

const egal = (a, b) => {
  if (Array.isArray(a) || Array.isArray(b)) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
    const x = [...a].sort(), y = [...b].sort();
    return x.every((v, i) => v === y[i]);
  }
  return (a ?? null) === (b ?? null);
};

// Dimensions sur lesquelles deux champs diffèrent (dans l'ordre de DIMENSIONS).
export function ecartDeChamp(champMontant, champElement) {
  if (!champMontant || !champElement) throw new Error('ecartDeChamp : champ non déclaré');
  return DIMENSIONS.filter(d => !egal(champMontant[d], champElement[d]));
}

// Champ nommé (data/effectifs.json, puis data/reperes.json, « champs »).
export const champNomme = (donnees, nom) => (((donnees.effectifs || {}).champs || {})[nom]) || (((donnees.reperes || {}).champs || {})[nom]) || null;

// Champ du montant d'un bloc pour un périmètre (« montants » : défaut, puis
// variante du périmètre ; « organisme » pour la fiche d'un organisme).
export function champMontant(donnees, id, perimetre) {
  const M = ((donnees.effectifs || {}).montants || {})[id];
  if (!M) return null;
  // vue des établissements : montants et champs de la CSBM (avalCsbm, src/etat.js)
  const per = perimetre === 'etablissements' ? 'csbm' : perimetre;
  return champNomme(donnees, M[per] || M.defaut);
}
