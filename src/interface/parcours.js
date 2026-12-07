// Lectures guidées : la démo (plusieurs étapes) et les questions d'« Explorer »
// (une étape). La carte de lecture n'est pas modale : le diagramme reste
// visible et manipulable.

import { html } from './html.js';
import { gabarit } from '../donnees.js';
import { variablesParcours, texteEtape, etatEtape } from '../parcours.js';
import { DEMO } from '../etat.js';

// Variables des gabarits, mises en cache par année.
function variables(app) {
  const { modele, donnees } = app.props, annee = app.state.year;
  if (!app.cacheParcours || app.cacheParcours.annee !== annee) app.cacheParcours = { annee, v: variablesParcours(modele, donnees, annee) };
  return app.cacheParcours.v;
}

export const lectures = app => (app.props.donnees.parcours ? app.props.donnees.parcours.parcours : []);
export const questions = app => lectures(app).filter(p => p.type === 'question');
export const lectureCourante = app => lectures(app).find(p => p.id === app.state.parcours) || null;

export function allerEtape(app, parcours, i) {
  app.setState({ ...etatEtape(app.props.modele, parcours, i, app.state), hoverNode: null, yOver: {}, z: 1, px: 0, py: 0, menuPartager: false });
}
export function lancerDemo(app) {
  const p = lectures(app).find(x => x.id === DEMO);
  if (p) allerEtape(app, p, 0);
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

export function CarteParcours({ app }) {
  const S = app.state, p = lectureCourante(app);
  if (!p) return null;
  const question = p.type === 'question';
  const i = Math.min(S.etape || 0, p.etapes.length - 1), etape = p.etapes[i], v = variables(app);
  const texte = texteEtape(etape, v);
  const quitter = () => app.setState({ parcours: null, etape: 0 });
  return html`<section class="hf-carte-parcours" aria-labelledby="hf-carte-parcours-titre" aria-live="polite">
    <div class="hf-carte-tete">
      <span class="type">${question ? 'Question' : `${p.titre} · étape ${i + 1} sur ${p.etapes.length}`}</span>
      <button type="button" class="hf-fermer petit" onClick=${quitter} aria-label=${question ? 'Fermer la question' : 'Quitter la démo'}>×</button>
    </div>
    <h2 id="hf-carte-parcours-titre">${question ? p.titre : gabarit(etape.titre, v)}</h2>
    <p>${texte || 'Les données nécessaires à cette lecture ne sont pas disponibles pour l’année affichée.'}</p>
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
