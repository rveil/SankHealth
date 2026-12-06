// Texte descriptif d'un nœud (fiche) et sources associées, d'après
// data/textes.json. Partagé par la fiche et l'export des données.

export function texteDuNoeud(modele, textes, n) {
  const T = textes.fiches;
  const defaut = { texte: '', sources: ['drees_cns'] };
  if (n.kind === 'financeur') return T.financeurs[n.id] || T.financeurs.secu;
  if (n.kind === 'dest') return T.familles[n.group] || defaut;
  if (n.kind === 'ecart') return T.noeuds[n.id] || defaut;
  return T.noeuds[n.id] || T.categories[n.cat] || defaut;
}

// Libellés des sources d'un nœud, dans l'ordre de la fiche.
export function sourcesDuNoeud(modele, donnees, n) {
  return texteDuNoeud(modele, donnees.textes, n).sources
    .map(s => donnees.sources.sources[s])
    .filter(s => s && s.libelle)
    .map(s => s.libelle);
}
