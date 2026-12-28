// Différentiel visuel de la comparaison d'années (version 0.43.0) : sens et
// couleur de l'écart de chaque flux.
//
// Les flux de l'aval (vers les intermédiaires, les destinations et les métiers) sont colorés comme les autres depuis
// la version 0.93, quand les deux années ont chacune leur structure d'emploi. Restent grisés (classe « aval ») : ces
// mêmes flux quand une année reprend la structure de l'autre (2025 et 2024), car leur écart est mécanique, et les
// nœuds d'écart de répartition. Module sans dépendance au navigateur.

// Lecture : la couleur d'un flux dit s'il croît plus vite ou moins vite qu'une
// référence entre les deux années : l'inflation par défaut (version 0.71.0), ou
// le total de la vue (décision de l'auteur du 11 décembre 2026, conservée en
// option), non le signe de son écart : en euros courants presque tout monte, et
// le signe ne distinguerait presque rien. Le montant de l'écart et son
// pourcentage restent affichés (bandeau, fiche, tableau des flux).
//
// Dégradé (version 0.72.0, décisions de l'auteur) : sept classes selon l'écart
// de croissance ANNUELLE MOYENNE à la référence, en points par an,
// (1 + g_flux)^(1/n) − (1 + g_réf)^(1/n), n étant le nombre d'années : une
// comparaison sur quatre ans se lit comme une comparaison sur un an. Moins de
// 1 point par an : comme la référence ; de 1 à 3, de 3 à 6, plus de 6,
// au-dessus ou en dessous. Seuils calés sur la distribution observée (1 an et
// 4 ans, inflation et total ; vue d'ensemble, détail et zooms) : chaque classe
// est peuplée sans qu'une seule domine.
export const SEUILS_POINTS = [1, 3, 6];
// Seuil de la classe « comme », en taux annuel (0,01).
export const SEUIL_COMME_ENSEMBLE = SEUILS_POINTS[0] / 100;
export const CLASSES = ['moins-3', 'moins-2', 'moins-1', 'comme', 'plus-1', 'plus-2', 'plus-3'];

// Couleurs (trait de 72 % d'opacité sur le fond du diagramme : le contraste de
// 3:1 des éléments graphiques, WCAG 1.4.11, et l'écart de luminance entre
// intensités voisines sont vérifiés dans tests/differentiel-degrade.test.mjs,
// avec le fond de chaque habillage). Bleu pour une croissance plus lente,
// brun-orangé pour une croissance plus rapide : distinguables aussi en cas de
// daltonisme. Palette saturée aux extrêmes (retour de l'auteur) : orange,
// orange vif, rouge-orangé profond ; bleu, bleu vif, bleu profond. Sur fond
// clair, l'intensité monte vers le foncé ; sur fond sombre, de la teinte pâle
// à la teinte profonde (la plus faible garde 3:1). L'interface les lit dans les variables CSS
// --comp-<classe> (assets/styles.css), qu'un style peut redéfinir ; ces
// valeurs servent de repli (impression, exports, tests).
export const COULEURS = {
  clair: { 'moins-3': '#061f58', 'moins-2': '#0f4296', 'moins-1': '#1c66b8', comme: '#555d65', 'plus-1': '#a84f06', 'plus-2': '#972a02', 'plus-3': '#640e00', aval: '#9aa3ab' },
  sombre: { 'moins-3': '#3f82ea', 'moins-2': '#5aa6f5', 'moins-1': '#a8d2ff', comme: '#a3afba', 'plus-1': '#ffc58a', 'plus-2': '#ff8a2a', 'plus-3': '#f25722', aval: '#6b7783' },
  // styles de la version 0.72.0 (assets/styles.css, mêmes valeurs) : Contraste élevé,
  // intensités bien séparées sur fond blanc ; Daltonisme, bleu et orange de type
  // Okabe et Ito en trois intensités (orange assombri : 3:1 au moins à 72 %)
  contraste: { 'moins-3': '#03204f', 'moins-2': '#0b4aa0', 'moins-1': '#1a6fd0', comme: '#4d4d4d', 'plus-1': '#ad5500', 'plus-2': '#8a2800', 'plus-3': '#550d00', aval: '#9a9a9a' },
  daltonisme: { 'moins-3': '#002a45', 'moins-2': '#004f7c', 'moins-1': '#0072b2', comme: '#555555', 'plus-1': '#9a5a00', 'plus-2': '#6e3b00', 'plus-3': '#5a1c00', aval: '#bdbdbd' },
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

// Flux comparable : aucune de ses extrémités n'est un nœud d'écart de répartition, ni, si les deux années ont la même
// structure d'emploi (« aval » faux), un intermédiaire ou une destination.
const OBSERVES = ['financeur', 'acteur', 'mode', 'pathologie', 'grand_poste', 'poste', 'etablissement'];
const AVAL = ['interm', 'dest'];
export function fluxObserve(graphe, lien, aval = false) {
  const a = graphe.nodes[lien.a], b = graphe.nodes[lien.b], ok = k => OBSERVES.includes(k) || (aval && AVAL.includes(k));
  return !!a && !!b && ok(a.kind) && ok(b.kind);
}

// Classe d'un flux : e est son écart ({ ref, ecart, pct }) tel que le calcule
// src/comparaison.js ; tauxTotal, la croissance du total de la vue entre les
// deux années (null si le total de référence est nul). Écart de croissance =
// croissance du flux − croissance du total. Un flux absent de l'année de
// référence croît plus vite que l'ensemble s'il apparaît.
export function classeEcart(graphe, lien, e, tauxTotal, n = 1, aval = false) {
  if (!e || !fluxObserve(graphe, lien, aval)) return 'aval';
  if (e.pct == null) return e.ecart > 1e-9 ? 'plus-3' : 'comme';
  if (tauxTotal == null) return 'comme';
  return classeDesPoints(ecartAnnuel(e, tauxTotal, n));
}
// Écart à la référence sur la période, en points (null si l'écart en % manque).
export const ecartEnPoints = (e, taux) => (e && e.pct != null && taux != null ? 100 * (e.pct - taux) : null);
// Écart de croissance annuelle moyenne à la référence, en points par an.
export function ecartAnnuel(e, taux, n = 1) {
  if (!e || e.pct == null || taux == null) return null;
  const an = g => Math.sign(1 + g) * Math.pow(Math.abs(1 + g), 1 / Math.max(1, n)) - 1;
  return 100 * (an(e.pct) - an(taux));
}
// Flux ou bloc nouveau : absent de l'année de référence.
export const estNouveau = e => !!e && e.pct == null && e.ecart > 1e-9;
export const nAnnees = comparaison => (comparaison && comparaison.n) || 1;

// Référence de la comparaison (version 0.71.0) : l'inflation de la période
// (indice des prix, par défaut) ou la croissance du total de la vue (adresse
// « reference=total », comportement antérieur). Sans indice pour l'une des deux
// années, la référence retombe sur le total.
export const REFERENCES = ['inflation', 'total', 'filtre'];
// noms : noms de l'agrégat entier et filtré (src/vue.js, nomsReferences) ;
// à défaut, « l'ensemble ». Types : 'inflation', 'total' (agrégat entier),
// 'filtre' (agrégat restreint par les filtres actifs, adresse « reference=filtre »).
export const NOM_PRIX = { le: 'les prix', de: 'des prix', a: 'aux prix' };
export const NOM_ENSEMBLE = { le: 'l’ensemble', de: 'de l’ensemble', a: 'à l’ensemble' };
export function referenceComparaison(comparaison, choix, inflation, noms = null) {
  if (!comparaison) return null;
  if (choix !== 'total' && choix !== 'filtre' && inflation != null) return { type: 'inflation', pct: inflation, nom: NOM_PRIX };
  // agrégat filtré : seulement si un filtre est actif ; sinon l'agrégat entier
  if (choix === 'filtre' && comparaison.agregatFiltre && noms && noms.filtre) return { type: 'filtre', pct: comparaison.agregatFiltre.pct, nom: noms.filtre };
  const t = comparaison.agregat || comparaison.total;
  return { type: 'total', pct: t.pct, nom: (noms && noms.agregat) || NOM_ENSEMBLE };
}
// Nom de la référence : celui de la comparaison, ou celui d'un type.
export function nomReference(ref) {
  if (ref && typeof ref === 'object') return ref.nom || (ref.type === 'inflation' ? NOM_PRIX : NOM_ENSEMBLE);
  return ref === 'inflation' ? NOM_PRIX : NOM_ENSEMBLE;
}
export const tauxReference = comparaison => (comparaison ? (comparaison.reference ? comparaison.reference.pct : comparaison.total.pct) : null);

// Écarts d'un flux à la référence : sur la période (points) et annuel moyen
// (points par an).
// (même clé que src/comparaison.js, cleFlux : en « Établissements », le flux porte son secteur tarifaire)
const ecartDuFlux = (comparaison, l) => comparaison && comparaison.liens[l.a + '>' + l.b + (l.tarif ? '>' + l.tarif : '')];
export function pointsDuFlux(comparaison, lien) {
  const e = ecartDuFlux(comparaison, lien), t = tauxReference(comparaison);
  return { total: ecartEnPoints(e, t), annuel: ecartAnnuel(e, t, nAnnees(comparaison)), nouveau: estNouveau(e) };
}
// Précision entre parenthèses : écart annuel, puis écart sur la période (ou « nouveau »).
function precision(comparaison, x) {
  if (x.nouveau) return ' (nouveau)';
  if (x.annuel == null) return '';
  return nAnnees(comparaison) > 1 ? ` (${pointsEcart(x.annuel, true)}, ${pointsEcart(x.total)} sur la période)` : ` (${pointsEcart(x.annuel, true)})`;
}
// Classe et écarts d'un flux, en clair (tableau, infobulle, nom accessible, exports).
export function descriptionEcart(comparaison, graphe, lien) {
  const classe = classeDuFlux(comparaison, graphe, lien), x = pointsDuFlux(comparaison, lien);
  return { classe, points: x.total, annuel: x.annuel, nouveau: x.nouveau, texte: libelleClasse(classe, comparaison.reference || typeReference(comparaison)) + (classe !== 'aval' ? precision(comparaison, x) : '') };
}
// Classe et écarts d'un bloc (nom accessible, infobulle) : croissance du bloc
// comparée à la même référence ; null hors comparaison ou sans écart.
export function descriptionEcartNoeud(comparaison, noeud) {
  const e = comparaison && noeud && noeud.kind !== 'ecart' ? comparaison.noeuds[noeud.id] : null;
  if (!e) return null;
  const t = tauxReference(comparaison);
  const x = { total: ecartEnPoints(e, t), annuel: ecartAnnuel(e, t, nAnnees(comparaison)), nouveau: estNouveau(e) };
  if (x.annuel == null && !x.nouveau) return null;
  const classe = x.nouveau ? 'plus-3' : classeDesPoints(x.annuel);
  return { classe, points: x.total, annuel: x.annuel, nouveau: x.nouveau, pct: e.pct, texte: libelleClasse(classe, comparaison.reference || typeReference(comparaison)) + precision(comparaison, x) };
}
export const classeDuFlux = (comparaison, graphe, lien) =>
  classeEcart(graphe, lien, ecartDuFlux(comparaison, lien), tauxReference(comparaison), nAnnees(comparaison), !!(comparaison && comparaison.aval));

// Libellés des classes selon la référence (type, ou référence de la
// comparaison avec son nom) : légende, tableau des flux, nom accessible.
export function libellesEcart(ref) {
  const [s1, s2, s3] = SEUILS_POINTS, N = nomReference(ref);
  return {
    'plus-3': `Plus de ${s3} points par an au-dessus ${N.de}`,
    'plus-2': `De ${s2} à ${s3} points par an au-dessus`,
    'plus-1': `De ${s1} à ${s2} points par an au-dessus`,
    comme: `Comme ${N.le} (moins de ${s1} point par an d’écart)`,
    'moins-1': `De ${s1} à ${s2} points par an en dessous`,
    'moins-2': `De ${s2} à ${s3} points par an en dessous`,
    'moins-3': `Plus de ${s3} points par an en dessous ${N.de}`,
    aval: 'Grisé : non comparé',
  };
}
// Libellé complet d'une classe (sans sous-entendu : « … au-dessus des prix »).
export function libelleClasse(classe, ref) {
  const L = libellesEcart(ref), de = nomReference(ref).de;
  if (classe === 'aval') return 'Non comparé';
  return /^(plus|moins)-[12]$/.test(classe) ? `${L[classe]} ${de}` : L[classe];
}
// Écart en points, écrit à la française : « +3,2 points », « −0,4 point »,
// « +1,5 point par an ».
export function pointsEcart(p, parAn = false) {
  const a = Math.abs(p), t = a.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  return (p > 0.05 ? '+' : p < -0.05 ? '−' : '') + t + '\u00a0point' + (a >= 2 ? 's' : '') + (parAn ? ' par an' : '');
}
// Ordre d'affichage de la légende : du plus rapide au plus lent, puis l'aval.
export const ORDRE_LEGENDE = ['plus-3', 'plus-2', 'plus-1', 'comme', 'moins-1', 'moins-2', 'moins-3', 'aval'];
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
  const n = { ...Object.fromEntries(CLASSES.map(c => [c, 0])), aval: 0 };
  if (!comparaison) return n;
  for (const l of graphe.links) n[classeDuFlux(comparaison, graphe, l)]++;
  return n;
}

// Texte de la légende dans une image exportée (pas de couleur en clair : la
// teinte dépend de l'habillage).
export function legendeTexte(theme, ref = 'total') {
  const h = habillage(theme);
  const t = h === 'sombre' ? 'orange, de pâle à rouge-orangé' : h === 'daltonisme' ? 'brun-orangé, de plus en plus foncé' : 'orange, puis rouge-orangé foncé';
  const b = h === 'sombre' ? 'bleus, de pâle à profond' : 'bleus, de plus en plus foncés';
  const N = nomReference(ref);
  const [s1, s2, s3] = SEUILS_POINTS;
  return `flux croissant plus vite que ${N.le} ${t} quand l’écart grandit (seuils ${s1}, ${s2} et ${s3} points par an), moins vite ${b}, comme ${N.le} gris foncé ; flux non comparés grisés`;
}
