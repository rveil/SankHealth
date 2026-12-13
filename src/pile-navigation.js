// Pile de navigation (version 0.45.0) : le fil d'Ariane est une pile, et chaque
// zoom et chaque sélection y ajoutent un cran.
//
// Un cran est la partie « navigation » de l'état : bloc zoomé ou sélectionné,
// zoom, décomposition, colonnes optionnelles, bloc sélectionné dans le zoom.
// L'année, le périmètre, les filtres et la comparaison n'en font pas partie :
// « Retour » ne les change pas. La pile vit en mémoire, le temps de la page ;
// rien n'est stocké dans le navigateur. Elle est reconstruite à partir des
// changements d'état, quelle qu'en soit l'origine (clic, clavier, « Explorer »,
// historique du navigateur) :
//   - même cran : rien ;
//   - retour à un cran de la pile (remontée, « Retour », Échap, précédent du
//     navigateur) : la pile est dépilée jusqu'à lui ;
//   - vue d'ensemble : pile vidée ;
//   - bascule d'une sélection à une autre, au même niveau de zoom : rien (pas
//     de cran inutile) ;
//   - sinon, le cran quitté est empilé.
//
// Module sans dépendance au navigateur (testé par node --test).

export const CHAMPS_CRAN = ['entite', 'isoler', 'detailler', 'modes', 'secteurs', 'intermediaires', 'selection'];
export const TAILLE_MAX = 40;

// Cran d'un état : champs normalisés (sans entité, ni zoom ni décomposition ;
// une sélection intérieure n'existe que dans un zoom).
export function cran(etat) {
  const entite = etat.entite || null;
  const isoler = !!(entite && etat.isoler);
  return {
    entite, isoler,
    detailler: isoler && !!etat.detailler,
    modes: isoler && !!etat.modes,
    secteurs: isoler && !!etat.secteurs,
    intermediaires: !!(entite && etat.intermediaires),
    selection: isoler ? etat.selection || null : null,
  };
}

export const memeCran = (a, b) => CHAMPS_CRAN.every(k => a[k] === b[k]);
export const vueEnsemble = c => !c.entite;

// Un bloc est-il sélectionné dans ce cran ? (hors zoom, l'entité ; dans un zoom,
// la sélection intérieure.)
const blocChoisi = c => (c.isoler ? c.selection : c.entite);

// Passage d'une sélection à une autre au même niveau de zoom.
export function bascule(avant, apres) {
  if (!blocChoisi(avant) || !blocChoisi(apres)) return false;
  if (avant.isoler !== apres.isoler) return false;
  if (!avant.isoler) return true;
  return avant.entite === apres.entite && avant.detailler === apres.detailler && avant.modes === apres.modes && avant.intermediaires === apres.intermediaires;
}

// Pile après le passage du cran avant au cran apres (nouveau tableau, ou le
// même si rien ne change).
export function empiler(pile, avant, apres) {
  if (memeCran(avant, apres)) return pile;
  let i = -1;
  for (let j = pile.length - 1; j >= 0; j--) if (memeCran(pile[j], apres)) { i = j; break; }
  if (i >= 0) return pile.slice(0, i);
  if (vueEnsemble(apres)) return pile.length ? [] : pile;
  if (bascule(avant, apres)) return pile;
  const sommet = pile[pile.length - 1];
  if (sommet && memeCran(sommet, avant)) return pile;
  return [...pile, avant].slice(-TAILLE_MAX);
}

// Cran précédent (sommet de la pile), ou null.
export const precedent = pile => (pile.length ? pile[pile.length - 1] : null);

// Champs d'état à appliquer pour revenir au cran c (nouvel objet).
export const etatDuCran = c => ({ ...c });
