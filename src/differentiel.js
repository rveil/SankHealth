// Différentiel visuel de la comparaison d'années (version 0.43.0) : sens et
// couleur de l'écart de chaque flux.
//
// Seuls les flux observés portent une couleur d'écart : financeurs, modes de
// rémunération, offreurs (ou postes). Les flux en aval (vers les
// intermédiaires et les destinations) et les nœuds d'écart de répartition sont
// grisés : le profil d'emploi d'une seule année est appliqué à toutes, leur
// écart est mécanique et ne doit pas être lu comme une évolution (version
// 0.36.0). Module sans dépendance au navigateur.

// Lecture : la couleur d'un flux dit s'il croît plus vite ou moins vite qu'une
// référence entre les deux années : l'inflation par défaut (version 0.71.0), ou
// le total de la vue (décision de l'auteur du 11 décembre 2026, conservée en
// option), non le signe de son écart : en euros courants presque tout monte, et
// le signe ne distinguerait presque rien. Le montant de l'écart et son
// pourcentage restent affichés (bandeau, fiche, tableau des flux).
//
// Écart de croissance, en points, sous lequel un flux croît « comme
// l'ensemble » : 1 point (0,01).
export const SEUIL_COMME_ENSEMBLE = 0.01;

// Couleurs des flux (trait de 72 % d'opacité sur le fond du diagramme : le
// contraste de 3:1 des éléments graphiques, WCAG 1.4.11, est vérifié dans
// tests/differentiel.test.mjs, avec le fond de chaque habillage). Teinte chaude
// pour une croissance plus rapide, bleue pour une croissance plus lente : distinguables aussi en cas de
// daltonisme ; la luminance diffère, et la légende nomme chaque classe.
export const COULEURS = {
  clair: { plus: '#852d00', moins: '#2468ab', comme: '#555d65', aval: '#9aa3ab' },
  sombre: { plus: '#ff9a4d', moins: '#4a9ae6', comme: '#a3afba', aval: '#6b7783' },
  // styles de la version 0.72.0 : Daltonisme (orange et bleu d'Okabe et Ito,
  // gris) ; Noir et blanc (noir, gris foncé en tirets, gris en pointillés :
  // src/interface/styles-dessin.js, tiretsEcart)
  // (orange d'Okabe et Ito assombri : 3:1 au moins sur le fond clair, à 72 % d'opacité)
  daltonisme: { plus: '#7a4600', moins: '#0072b2', comme: '#555555', aval: '#bdbdbd' },
  nb: { plus: '#000000', moins: '#3a3a3a', comme: '#5c5c5c', aval: '#cfcfcf' },
};
// Opacité du trait : celle des flux du diagramme (72 %), plus faible pour le
// grisé.
export const OPACITE = { plus: 0.72, moins: 0.72, comme: 0.72, aval: 0.3 };

// Flux observé : ses deux extrémités sont des financeurs, des modes de
// rémunération ou des offreurs (postes), pas un intermédiaire, une
// destination ni un nœud d'écart de répartition.
const OBSERVES = ['financeur', 'acteur', 'mode'];
export function fluxObserve(graphe, lien) {
  const a = graphe.nodes[lien.a], b = graphe.nodes[lien.b];
  return !!a && !!b && OBSERVES.includes(a.kind) && OBSERVES.includes(b.kind);
}

// Classe d'un flux : e est son écart ({ ref, ecart, pct }) tel que le calcule
// src/comparaison.js ; tauxTotal, la croissance du total de la vue entre les
// deux années (null si le total de référence est nul). Écart de croissance =
// croissance du flux − croissance du total. Un flux absent de l'année de
// référence croît plus vite que l'ensemble s'il apparaît.
export function classeEcart(graphe, lien, e, tauxTotal) {
  if (!e || !fluxObserve(graphe, lien)) return 'aval';
  if (e.pct == null) return e.ecart > 1e-9 ? 'plus' : 'comme';
  if (tauxTotal == null) return 'comme';
  const d = e.pct - tauxTotal;
  if (Math.abs(d) < SEUIL_COMME_ENSEMBLE) return 'comme';
  return d > 0 ? 'plus' : 'moins';
}

// Référence de la comparaison (version 0.71.0) : l'inflation de la période
// (indice des prix, par défaut) ou la croissance du total de la vue (adresse
// « reference=total », comportement antérieur). Sans indice pour l'une des deux
// années, la référence retombe sur le total.
export const REFERENCES = ['inflation', 'total'];
export function referenceComparaison(comparaison, choix, inflation) {
  if (!comparaison) return null;
  if (choix !== 'total' && inflation != null) return { type: 'inflation', pct: inflation };
  return { type: 'total', pct: comparaison.total.pct };
}
export const tauxReference = comparaison => (comparaison ? (comparaison.reference ? comparaison.reference.pct : comparaison.total.pct) : null);

export const classeDuFlux = (comparaison, graphe, lien) =>
  classeEcart(graphe, lien, comparaison && comparaison.liens[lien.a + '>' + lien.b], tauxReference(comparaison));

// Libellés des classes selon la référence (légende, tableau des flux).
export function libellesEcart(type) {
  const point = `à moins de ${(100 * SEUIL_COMME_ENSEMBLE).toFixed(0)} point près`;
  return type === 'total'
    ? { plus: 'Croît plus vite que l’ensemble', moins: 'Croît moins vite que l’ensemble', comme: `Comme l’ensemble (${point})`, aval: 'Aval grisé : écart mécanique' }
    : { plus: 'Croît plus vite que les prix', moins: 'Croît moins vite que les prix', comme: `Comme les prix (${point})`, aval: 'Aval grisé : écart mécanique' };
}
export const typeReference = comparaison => (comparaison && comparaison.reference ? comparaison.reference.type : 'total');

export const habillage = theme => (COULEURS[theme] ? theme : 'clair');
export const couleurClasse = (classe, theme) => COULEURS[habillage(theme)][classe];

// Fusion d'une couleur et du fond à une opacité : couleur vue à l'écran.
function vue(couleur, fond, opacite) {
  const rvb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const c = rvb(couleur), f = rvb(fond);
  return '#' + c.map((v, i) => ('0' + Math.round(v * opacite + f[i] * (1 - opacite)).toString(16)).slice(-2)).join('');
}
export const couleurVue = (classe, theme, fond) => vue(couleurClasse(classe, theme), fond, OPACITE[classe]);

// Comptes par classe, pour la légende et le texte alternatif.
export function compterClasses(comparaison, graphe) {
  const n = { plus: 0, moins: 0, comme: 0, aval: 0 };
  if (!comparaison) return n;
  for (const l of graphe.links) n[classeDuFlux(comparaison, graphe, l)]++;
  return n;
}

// Texte de la légende dans une image exportée (pas de couleur en clair : la
// teinte dépend de l'habillage).
export function legendeTexte(theme, type = 'total') {
  const h = habillage(theme), ref = type === 'inflation' ? 'les prix' : 'l’ensemble';
  if (h === 'nb') return `flux croissant plus vite que ${ref} noirs, moins vite gris foncé en tirets, comme ${ref} gris en pointillés, aval grisé`;
  const t = h === 'sombre' ? 'orange clair' : h === 'daltonisme' ? 'orange foncé' : 'brun-orangé';
  return `flux croissant plus vite que ${ref} ${t}, moins vite bleus, comme ${ref} gris${h === 'daltonisme' ? '' : ' foncé'}, aval grisé`;
}
