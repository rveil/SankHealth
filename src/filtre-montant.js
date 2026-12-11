// Filtre par montant d'« Explorer » (version 0.45.0) : les flux d'au moins X Md€
// dans le diagramme de l'année et du périmètre affichés.
//
// Le graphe est celui de la vue par défaut du périmètre (blocs regroupés),
// d'où chaque flux se lit dans le diagramme : un clic sur l'une de ses
// extrémités sélectionne le bloc, dont les flux (ce flux compris) sont mis en
// avant. Les montants sont ceux du graphe : aucune valeur n'est recalculée.
//
// Module sans dépendance au navigateur (testé par node --test).


// Seuil saisi (« 10 », « 2,5 », « 0,5 Md€ », « 500 M€ ») → milliards d'euros,
// ou null si la saisie n'est pas un nombre positif.
export function lireSeuil(texte) {
  const t = String(texte || '').replace(/[\s  ]/g, '').replace(',', '.').toLowerCase().replace(/€$/, '');
  const m = /^(\d+(?:\.\d+)?)(md|m|g)?$/.exec(t);
  if (!m) return null;
  const v = parseFloat(m[1]);
  if (!(v > 0)) return null;
  return m[2] === 'm' ? v / 1000 : v;
}

// Flux du graphe de l'année et du périmètre dont le montant atteint le seuil
// (milliards d'euros), du plus gros au plus petit :
// [{ a, b, libelleA, libelleB, valeur, part, etatA, etatB }]. « part » : part du
// total du périmètre ; etatA, etatB : état de l'outil qui sélectionne
// l'extrémité (« Explorer », fiche).
export function fluxAuDessus(modele, annee, perimetre, seuil) {
  const Y = modele.YEARS[annee];
  const g = modele.buildGraph(annee, { perimetre });
  // vue « Pathologies » (version 0.46.0) : part du total de la cartographie
  const total = perimetre === 'pathologies' ? g.totalPerimetre : Y[perimetre];
  const base = { year: annee, perimetre, panneau: null, isoler: false, detailler: false, modes: false, intermediaires: false, selection: null };
  return g.links
    .filter(l => l.value >= seuil && g.nodes[l.a] && g.nodes[l.b])
    .sort((p, q) => q.value - p.value || (p.a + p.b < q.a + q.b ? -1 : 1))
    .map(l => ({
      a: l.a, b: l.b, libelleA: g.nodes[l.a].label, libelleB: g.nodes[l.b].label, valeur: l.value, part: total ? l.value / total : null,
      etatA: { ...base, entite: l.a }, etatB: { ...base, entite: l.b },
    }));
}

// Nombre total de flux de la vue (pour dire « N flux sur M »).
export const nombreDeFlux = (modele, annee, perimetre) => modele.buildGraph(annee, { perimetre }).links.length;

