// Texte descriptif d'un nœud (fiche) et sources associées, d'après
// data/textes.json. Partagé par la fiche et l'export des données.

export function texteDuNoeud(modele, textes, n) {
  const T = textes.fiches;
  const defaut = { texte: '', sources: ['drees_cns'] };
  // composante d'un financeur (src/financeurs.js) : description de consommation.json
  const F = modele.FINANCEURS_NIV;
  if (n.kind === 'financeur' && F && F.estNoeud(n.id)) {
    const x = F.info(n.id, modele.DEFAULT_YEAR);
    return { texte: x.description || '', sources: [...new Set([...(x.sources.length ? x.sources : []), 'drees_cns'])] };
  }
  if (n.kind === 'financeur') return T.financeurs[n.id] || T.financeurs.secu;
  if (n.kind === 'dest') return T.familles[n.group] || defaut;
  if (n.kind === 'ecart') return T.noeuds[n.id] || defaut;
  // mode de rémunération : description de consommation.json (modes_remuneration)
  if (n.kind === 'mode' && modele.MODES && modele.MODES.estMode(n.id)) {
    const m = modele.MODES.mode(n.id);
    return { texte: m.description, sources: [m.financement.source, 'drees_cns'] };
  }
  return T.noeuds[n.id] || T.categories[n.cat] || defaut;
}

// Libellés des sources d'un nœud, dans l'ordre de la fiche.
export function sourcesDuNoeud(modele, donnees, n) {
  return texteDuNoeud(modele, donnees.textes, n).sources
    .map(s => donnees.sources.sources[s])
    .filter(s => s && s.libelle)
    .map(s => s.libelle);
}
