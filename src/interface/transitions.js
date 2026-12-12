// Transitions de l'interface (version 0.29.0) : transition de zoom quand le
// niveau de zoom change, fondu enchaîné sinon. Calques décoratifs, supprimés
// si le mouvement est réduit.

const mouvementReduit = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// Calque décoratif de transition : copie du dessin affiché, sans ses rôles
// ni ses attributs d'accessibilité, qui ne capte aucun clic ; null si le
// mouvement est réduit ou le dessin absent.
function calqueDeTransition(app, { textes }) {
  if (typeof document === 'undefined' || !app.conteneur || mouvementReduit()) return null;
  const zone = app.conteneur, scene = zone.parentElement, svg = zone.querySelector('svg');
  if (!svg || !scene || typeof svg.animate !== 'function') return null;
  const rz = zone.getBoundingClientRect(), rs = scene.getBoundingClientRect();
  const copie = svg.cloneNode(true);
  if (!textes) copie.querySelectorAll('text').forEach(t => t.remove());
  copie.querySelectorAll('[data-noeud], [data-entete], [tabindex], [role], [aria-label]').forEach(el => ['data-noeud', 'data-entete', 'tabindex', 'role', 'aria-label', 'aria-describedby', 'aria-disabled', 'aria-pressed'].forEach(a => el.removeAttribute(a)));
  copie.querySelectorAll('title').forEach(t => t.remove());
  const calque = document.createElement('div');
  calque.className = 'hf-transition';
  calque.setAttribute('aria-hidden', 'true');
  calque.inert = true;
  Object.assign(calque.style, { left: rz.left - rs.left + 'px', top: rz.top - rs.top + 'px', width: rz.width + 'px', height: rz.height + 'px' });
  calque.appendChild(copie);
  scene.appendChild(calque);
  const fin = () => calque.remove();
  setTimeout(fin, 700);
  return { zone, copie, rz, fin };
}
// Transition de zoom (environ 300 ms), quand le niveau de zoom change : le
// dessin précédent, sans ses textes, s'agrandit depuis le bloc (zoom avant)
// ou se réduit (zoom arrière) en s'effaçant ; le nouveau dessin apparaît en
// fondu (opacité seule : les positions mesurées restent justes). Supprimée
// si le mouvement est réduit.
export function transitionZoom(app, id, avant) {
  const c = calqueDeTransition(app, { textes: false });
  if (!c) return;
  const bloc = id && c.zone.querySelector(`[data-noeud="${CSS.escape(id)}"] rect`);
  const rb = bloc ? bloc.getBoundingClientRect() : null;
  const ox = rb ? rb.left + rb.width / 2 - c.rz.left : c.rz.width / 2, oy = rb ? rb.top + rb.height / 2 - c.rz.top : c.rz.height / 2;
  c.copie.style.transformOrigin = `${ox}px ${oy}px`;
  const a = c.copie.animate([{ transform: 'scale(1)', opacity: 1 }, { transform: avant ? 'scale(2.4)' : 'scale(0.55)', opacity: 0 }], { duration: 300, easing: 'ease-in' });
  a.onfinish = c.fin; a.oncancel = c.fin;
  app.apparition = true;
}
// Fondu enchaîné (environ 250 ms), quand la vue change sans changer de
// niveau de zoom (colonne des modes ou des intermédiaires ajoutée ou
// retirée) : le dessin précédent, textes compris, s'efface sur place
// pendant que le nouveau apparaît.
export function transitionFondu(app) {
  const c = calqueDeTransition(app, { textes: true });
  if (!c) return;
  const a = c.copie.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, easing: 'ease-in-out' });
  a.onfinish = c.fin; a.oncancel = c.fin;
  app.apparition = true;
}
