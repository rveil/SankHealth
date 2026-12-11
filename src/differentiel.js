// Différentiel visuel de la comparaison d'années (version 0.43.0) : sens et
// couleur de l'écart de chaque flux.
//
// Seuls les flux observés portent une couleur d'écart : financeurs, modes de
// rémunération, offreurs (ou postes). Les flux en aval (vers les
// intermédiaires et les destinations) et les nœuds d'écart de répartition sont
// grisés : le profil d'emploi d'une seule année est appliqué à toutes, leur
// écart est mécanique et ne doit pas être lu comme une évolution (version
// 0.36.0). Module sans dépendance au navigateur.

// Écart relatif (en valeur absolue) sous lequel un flux est dit stable : 1 %.
// Seuil de lecture, non une donnée : à valider par l'auteur.
export const SEUIL_STABLE = 0.01;

export const CLASSES = ['hausse', 'baisse', 'stable', 'aval'];

export const LIBELLES_CLASSE = {
  hausse: 'En hausse',
  baisse: 'En baisse',
  stable: 'Stable',
  aval: 'Aval ou écart de répartition : non comparé',
};

// Couleurs des flux (trait de 72 % d'opacité sur le fond du diagramme : le
// contraste de 3:1 des éléments graphiques, WCAG 1.4.11, est vérifié dans
// tests/differentiel.test.mjs, avec le fond de chaque habillage). Teinte chaude
// pour la hausse, bleue pour la baisse : distinguables aussi en cas de
// daltonisme ; la luminance diffère, et la légende nomme chaque classe.
export const COULEURS = {
  clair: { hausse: '#852d00', baisse: '#2468ab', stable: '#555d65', aval: '#9aa3ab' },
  sombre: { hausse: '#ff9a4d', baisse: '#4a9ae6', stable: '#a3afba', aval: '#6b7783' },
};
// Opacité du trait : celle des flux du diagramme (72 %), plus faible pour le
// grisé.
export const OPACITE = { hausse: 0.72, baisse: 0.72, stable: 0.72, aval: 0.3 };

// Flux observé : ses deux extrémités sont des financeurs, des modes de
// rémunération ou des offreurs (postes), pas un intermédiaire, une
// destination ni un nœud d'écart de répartition.
const OBSERVES = ['financeur', 'acteur', 'mode'];
export function fluxObserve(graphe, lien) {
  const a = graphe.nodes[lien.a], b = graphe.nodes[lien.b];
  return !!a && !!b && OBSERVES.includes(a.kind) && OBSERVES.includes(b.kind);
}

// Classe d'un flux : e est son écart ({ ref, ecart, pct }) tel que le calcule
// src/comparaison.js. Un flux absent de l'année de référence est en hausse.
export function classeEcart(graphe, lien, e) {
  if (!e || !fluxObserve(graphe, lien)) return 'aval';
  if (e.pct == null) return e.ecart > 1e-9 ? 'hausse' : e.ecart < -1e-9 ? 'baisse' : 'stable';
  if (Math.abs(e.pct) < SEUIL_STABLE) return 'stable';
  return e.pct > 0 ? 'hausse' : 'baisse';
}

export const classeDuFlux = (comparaison, graphe, lien) =>
  classeEcart(graphe, lien, comparaison && comparaison.liens[lien.a + '>' + lien.b]);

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
  const n = { hausse: 0, baisse: 0, stable: 0, aval: 0 };
  if (!comparaison) return n;
  for (const l of graphe.links) n[classeDuFlux(comparaison, graphe, l)]++;
  return n;
}

// Texte de la légende dans une image exportée (pas de couleur en clair : la
// teinte dépend de l'habillage).
export function legendeTexte(theme) {
  const t = habillage(theme) === 'sombre' ? 'orange clair' : 'brun-orangé';
  return `flux en hausse ${t}, en baisse bleus, stables gris foncé, aval grisé`;
}
