// Lectures guidées : la démo (plusieurs étapes), les parcours ciblés
// (plusieurs étapes, proposés dans « Explorer », version 0.45.0) et les
// questions d'« Explorer » (une étape). La carte de lecture n'est pas modale :
// le diagramme reste visible et manipulable.

import { Component } from 'preact';
import { html } from './html.js';
import { trouver, ouverturesDe } from './reperes.js';
import { gabarit } from '../donnees.js';
import { variablesParcours, texteEtape, etatEtape } from '../parcours.js';
import { DEMO } from '../etat.js';

// Variables des gabarits, mises en cache par année.
export function variables(app) {
  const { modele, donnees } = app.props, annee = app.state.year;
  if (!app.cacheParcours || app.cacheParcours.annee !== annee) app.cacheParcours = { annee, v: variablesParcours(modele, donnees, annee) };
  return app.cacheParcours.v;
}

export const lectures = app => (app.props.donnees.parcours ? app.props.donnees.parcours.parcours : []);
export const questions = app => lectures(app).filter(p => p.type === 'question');
export const parcoursGuides = app => lectures(app).filter(p => p.type === 'parcours');
export const lectureCourante = app => lectures(app).find(p => p.id === app.state.parcours) || null;

// Étape en cours de la démo (null pour une question ou hors lecture).
export function etapeDeLaDemo(app) {
  const p = lectureCourante(app);
  return p && p.type === 'demo' ? p.etapes[Math.min(app.state.etape || 0, p.etapes.length - 1)] : null;
}
// Fenêtre de la démo (« Explorer ») : elle ne masque pas la carte de lecture.
// La fiche, panneau non modal, cohabite avec la carte (sous elle, à droite).
export const fenetreFlottante = app => !!(etapeDeLaDemo(app) && app.state.panneau === 'explorer');

// Volets et menu que l'étape d'un état ouvre pour montrer sa commande ; les
// autres sont refermés. Vide hors de la démo.
export function ouverturesDeLEtat(donnees, etat) {
  const p = etat.parcours && donnees.parcours && donnees.parcours.parcours.find(x => x.id === etat.parcours);
  if (!p || p.type !== 'demo') return {};
  return ouverturesDe(p.etapes[Math.min(etat.etape || 0, p.etapes.length - 1)].cible);
}

export function allerEtape(app, parcours, i) {
  const e = etatEtape(app.props.modele, parcours, i, app.state);
  app.setState({ ...e, ...(parcours.type === 'demo' ? ouverturesDeLEtat(app.props.donnees, e) : { menuPartager: false }), repereSuite: false, hoverNode: null, yOver: {}, z: 1, px: 0, py: 0 });
}
export function lancerDemo(app) {
  const p = lectures(app).find(x => x.id === DEMO);
  if (!p) return;
  // volets dans l'état où le lecteur les avait laissés : la démo les ouvre et les referme, puis les rend
  if (!app.state.parcours) app.voletsAvantDemo = { voletAffichage: app.state.voletAffichage, voletFiltres: app.state.voletFiltres };
  allerEtape(app, p, 0);
}
// Étape précédente ou suivante de la lecture en cours (flèches du clavier).
export function avancer(app, pas) {
  const p = lectureCourante(app);
  if (!p) return false;
  const i = Math.min(app.state.etape || 0, p.etapes.length - 1) + pas;
  if (i < 0 || i >= p.etapes.length) return false;
  allerEtape(app, p, i);
  return true;
}

// Quitter la lecture en cours (bouton « × », « Terminer », Échap). Quitter la
// démo referme ce qu'elle a ouvert (fenêtre, menu) et rend les volets comme ils
// étaient ; une question ou un parcours laisse la vue affichée. Le focus
// revient au bouton qui a lancé la démo (version 0.48.0).
export function quitterLecture(app) {
  const p = lectureCourante(app);
  const demo = !!p && p.type === 'demo';
  app.setState({ parcours: null, etape: 0, ...(!demo ? {} : { panneau: null, menuPartager: false, ...(app.voletsAvantDemo || { voletAffichage: false, voletFiltres: false }) }) },
    () => {
      const ou = demo ? '.hf-demo-bouton' : null;
      const bouton = ou && document.querySelector(ou);
      const actif = document.activeElement;
      if (bouton && (!actif || actif === document.body || actif.closest('.hf-carte-parcours') || !actif.isConnected)) bouton.focus();
    });
}

export function CarteParcours({ app }) {
  const S = app.state, p = lectureCourante(app);
  if (!p) return null;
  const question = p.type === 'question', demo = p.type === 'demo';
  const i = Math.min(S.etape || 0, p.etapes.length - 1), etape = p.etapes[i], v = variables(app);
  const texte = texteEtape(etape, v);
  const quitter = () => quitterLecture(app);
  const etiquette = question ? 'Question' : `${demo ? p.titre : 'Parcours · ' + p.titre} · étape ${i + 1} sur ${p.etapes.length}`;
  return html`<section class="hf-carte-parcours" aria-labelledby="hf-carte-parcours-titre" aria-live="polite">
    <div class="hf-carte-tete">
      <span class="type">${etiquette}</span>
      <button type="button" class="hf-fermer petit" onClick=${quitter} aria-label=${question ? 'Fermer la question' : demo ? 'Quitter la démo' : 'Quitter le parcours'}>×</button>
    </div>
    <h2 id="hf-carte-parcours-titre">${question ? p.titre : gabarit(etape.titre, v)}</h2>
    <p>${texte || 'Les données nécessaires à cette lecture ne sont pas disponibles pour l’année affichée.'}</p>
    ${etape.liens ? html`<p class="hf-liens-etape">${etape.liens.map((l, k) => html`${k ? ' · ' : ''}<a href=${l.href}>${l.texte}</a>`)}</p>` : null}
    ${etape.commande ? html`<p class="hf-commande"><strong>À essayer :</strong> ${gabarit(etape.commande, v)}</p>` : null}
    ${question
      ? html`<div class="hf-carte-actions">
          <button type="button" class="hf-outil" onClick=${() => app.setState({ parcours: null, etape: 0, panneau: 'explorer' })}>Autres questions</button>
          <button type="button" class="hf-outil suivant" onClick=${quitter}>Fermer</button>
        </div>`
      : html`<div class="hf-carte-actions">
          <button type="button" class="hf-outil" disabled=${i === 0} onClick=${() => allerEtape(app, p, i - 1)}>← Précédent</button>
          ${i < p.etapes.length - 1
            ? html`<button type="button" class="hf-outil suivant" onClick=${() => allerEtape(app, p, i + 1)}>Suivant →</button>`
            : html`<button type="button" class="hf-outil suivant" onClick=${quitter}>Terminer</button>`}
        </div>`}
  </section>`;
}

// Halo animé autour de la commande de l'étape, et flèche qui la désigne. Calque
// décoratif (masqué aux lecteurs d'écran : la commande est dite par le texte de
// l'étape) qui ne capte aucun clic : la commande reste utilisable. Il suit la
// commande à chaque image (redessin du diagramme, ouverture d'un volet,
// fenêtre déplacée) et disparaît si elle n'est pas affichée.
export class Repere extends Component {
  componentDidMount() { this.boucle(); }
  componentWillUnmount() { cancelAnimationFrame(this.image); }
  boucle = () => { this.placer(); this.image = requestAnimationFrame(this.boucle); };
  placer() {
    const b = this.boite, el = trouver(this.props.cible);
    if (!b) return;
    if (!el) { b.style.display = 'none'; this.vue = null; this.cle = null; return; }
    const carte = document.querySelector('.hf-carte-parcours');
    const bas = carte && getComputedStyle(carte).position === 'fixed' ? carte.getBoundingClientRect().top : innerHeight;
    let r = el.getBoundingClientRect();
    // Une commande hors de l'écran (page qui défile, téléphone) est ramenée dans
    // la partie visible, pendant la seconde et demie qui suit son apparition : le
    // temps que la mise en page se stabilise (diagramme redessiné, bandeau ajouté).
    // Ensuite, le lecteur reste maître du défilement.
    if (this.vue !== el) { this.vue = el; this.depuis = performance.now(); }
    if (performance.now() - this.depuis < 1500 && !el.closest('.hf-fenetre') && (r.bottom > bas - 8 || r.top < 0)) {
      scrollBy({ top: r.top - Math.min(120, bas / 3), behavior: 'auto' });
      r = el.getBoundingClientRect();
    }
    const x = Math.round(r.left) - 5, y = Math.round(r.top) - 5, w = Math.round(r.width) + 10, h = Math.round(r.height) + 10;
    const cle = [x, y, w, h, bas].join();
    if (cle === this.cle) return;
    this.cle = cle;
    b.style.display = 'block';
    b.style.transform = `translate(${x}px, ${y}px)`;
    b.style.width = w + 'px'; b.style.height = h + 'px';
    // flèche sous la commande, ou au-dessus s'il n'y a pas la place
    const haut = y + h + 54 > bas && y > 54;
    b.classList.toggle('haut', haut);
    const cx = x + w / 2;
    b.style.setProperty('--decalage', Math.min(Math.max(cx, 56), innerWidth - 56) - cx + 'px');
  }
  render() {
    return html`<div class="hf-repere" aria-hidden="true" ref=${el => { this.boite = el; }}>
      <span class="hf-halo"></span><span class="hf-fleche"><span class="hf-fleche-texte">À essayer</span></span>
    </div>`;
  }
}
