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
// Dégradé (version 0.72.0, décision de l'auteur) : sept classes selon l'écart
// de croissance à la référence, en points : moins de 1 point (comme la
// référence), de 1 à 5, de 5 à 15, plus de 15, au-dessus ou en dessous. Seuils
// calés sur la distribution des écarts de 2021 → 2025 et de 2024 → 2025 (vue
// d'ensemble et zooms) : chaque classe est peuplée.
export const SEUILS_POINTS = [1, 5, 15];
export const CLASSES = ['moins-3', 'moins-2', 'moins-1', 'comme', 'plus-1', 'plus-2', 'plus-3'];

// Couleurs (trait de 72 % d'opacité sur le fond du diagramme : le contraste de
// 3:1 des éléments graphiques, WCAG 1.4.11, et l'écart de luminance entre
// intensités voisines sont vérifiés dans tests/differentiel-degrade.test.mjs,
// avec le fond de chaque habillage). Bleu pour une croissance plus lente,
// brun-orangé pour une croissance plus rapide : distinguables aussi en cas de
// daltonisme ; plus l'écart est grand, plus le trait est foncé (clair) ou
// lumineux (sombre). L'interface les lit dans les variables CSS
// --comp-<classe> (assets/styles.css), qu'un style peut redéfinir ; ces
// valeurs servent de repli (impression, exports, tests).
export const COULEURS = {
  clair: { 'moins-3': '#07234a', 'moins-2': '#144581', 'moins-1': '#2c65a3', comme: '#555d65', 'plus-1': '#9a4a12', 'plus-2': '#6c2c05', 'plus-3': '#3a1400', aval: '#9aa3ab' },
  sombre: { 'moins-3': '#b8dcff', 'moins-2': '#6aaef0', 'moins-1': '#4a8ccc', comme: '#a3afba', 'plus-1': '#c0702f', 'plus-2': '#f59346', 'plus-3': '#ffcb95', aval: '#6b7783' },
};
// Opacité du trait : celle des flux du diagramme (72 %), plus faible pour le
// grisé.
export const OPACITE = { ...Object.fromEntries(CLASSES.map(c => [c, 0.72])), aval: 0.3 };

// Classe d'un écart de croissance exprimé en points (écart à la référence × 100).
export function classeDesPoints(p) {
  const [s1, s2, s3] = SEUILS_POINTS, a = Math.abs(p);
  if (a < s1) return 'comme';
  const n = a < s2 ? 1 : a < s3 ? 2 : 3;
  return (p > 0 ? 'plus-' : 'moins-') + n;
}
// Sens d'une classe (plus, moins, comme, aval).
export const sensDe = classe => (classe ? classe.replace(/-\d$/, '') : null);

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
  if (e.pct == null) return e.ecart > 1e-9 ? 'plus-3' : 'comme';
  if (tauxTotal == null) return 'comme';
  return classeDesPoints(100 * (e.pct - tauxTotal));
}
// Écart à la référence, en points (null si l'écart en % manque).
export const ecartEnPoints = (e, taux) => (e && e.pct != null && taux != null ? 100 * (e.pct - taux) : null);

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

// Écart d'un flux à la référence de la comparaison, en points.
export const pointsDuFlux = (comparaison, lien) =>
  ecartEnPoints(comparaison && comparaison.liens[lien.a + '>' + lien.b], tauxReference(comparaison));
// Classe et écart d'un flux, en clair (tableau, infobulle, nom accessible, exports).
export function descriptionEcart(comparaison, graphe, lien) {
  const classe = classeDuFlux(comparaison, graphe, lien), p = pointsDuFlux(comparaison, lien);
  return { classe, points: p, texte: libelleClasse(classe, typeReference(comparaison)) + (classe !== 'aval' && p != null ? ` (${pointsEcart(p)})` : '') };
}
// Classe et écart d'un bloc (nom accessible, infobulle) : croissance du bloc
// comparée à la même référence ; null hors comparaison ou sans écart en %.
export function descriptionEcartNoeud(comparaison, noeud) {
  const e = comparaison && noeud && noeud.kind !== 'ecart' ? comparaison.noeuds[noeud.id] : null;
  const p = ecartEnPoints(e, tauxReference(comparaison));
  if (p == null) return null;
  const classe = classeDesPoints(p);
  return { classe, points: p, pct: e.pct, texte: `${libelleClasse(classe, typeReference(comparaison))} (${pointsEcart(p)})` };
}
export const classeDuFlux = (comparaison, graphe, lien) =>
  classeEcart(graphe, lien, comparaison && comparaison.liens[lien.a + '>' + lien.b], tauxReference(comparaison));

// Libellés des classes selon la référence (légende, tableau des flux, nom accessible).
export function libellesEcart(type) {
  const [s1, s2, s3] = SEUILS_POINTS, ref = type === 'total' ? 'l’ensemble' : 'les prix';
  return {
    'plus-3': `Plus de ${s3} points au-dessus ${type === 'total' ? 'de l’ensemble' : 'des prix'}`,
    'plus-2': `De ${s2} à ${s3} points au-dessus`,
    'plus-1': `De ${s1} à ${s2} points au-dessus`,
    comme: `Comme ${ref} (à moins de ${s1} point près)`,
    'moins-1': `De ${s1} à ${s2} points en dessous`,
    'moins-2': `De ${s2} à ${s3} points en dessous`,
    'moins-3': `Plus de ${s3} points en dessous ${type === 'total' ? 'de l’ensemble' : 'des prix'}`,
    aval: 'Aval grisé : écart mécanique',
  };
}
// Libellé complet d'une classe (sans sous-entendu : « … au-dessus des prix »).
export function libelleClasse(classe, type) {
  const L = libellesEcart(type), ref = type === 'total' ? 'de l’ensemble' : 'des prix';
  if (classe === 'aval') return 'Aval : écart mécanique';
  return /^(plus|moins)-[12]$/.test(classe) ? `${L[classe]} ${ref}` : L[classe];
}
// Écart en points, écrit à la française : « +3,2 points », « −0,4 point ».
export function pointsEcart(p) {
  const a = Math.abs(p), t = a.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return (p > 0.05 ? '+' : p < -0.05 ? '−' : '') + t + '\u00a0point' + (a >= 2 ? 's' : '');
}
// Ordre d'affichage de la légende : du plus rapide au plus lent, puis l'aval.
export const ORDRE_LEGENDE = ['plus-3', 'plus-2', 'plus-1', 'comme', 'moins-1', 'moins-2', 'moins-3', 'aval'];
export const typeReference = comparaison => (comparaison && comparaison.reference ? comparaison.reference.type : 'total');

export const habillage = theme => (theme === 'sombre' ? 'sombre' : 'clair');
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
  const n = { ...Object.fromEntries(CLASSES.map(c => [c, 0])), aval: 0 };
  if (!comparaison) return n;
  for (const l of graphe.links) n[classeDuFlux(comparaison, graphe, l)]++;
  return n;
}

// Texte de la légende dans une image exportée (pas de couleur en clair : la
// teinte dépend de l'habillage).
export function legendeTexte(theme, type = 'total') {
  const t = habillage(theme) === 'sombre' ? 'orange, plus lumineux' : 'brun-orangé, plus foncé';
  const b = habillage(theme) === 'sombre' ? 'bleus, plus lumineux' : 'bleus, plus foncés';
  const ref = type === 'inflation' ? 'les prix' : 'l’ensemble';
  const [s1, s2, s3] = SEUILS_POINTS;
  return `flux croissant plus vite que ${ref} ${t} quand l’écart grandit (seuils ${s1}, ${s2} et ${s3} points), moins vite ${b}, comme ${ref} gris foncé, aval grisé`;
}
