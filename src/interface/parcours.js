// Parcours guidés : choix du profil (fenêtre) et carte d'étape (non modale,
// le diagramme reste visible et manipulable).

import { html } from './html.js';
import { Fenetre } from './fenetre.js';
import { gabarit } from '../donnees.js';
import { variablesParcours, texteEtape, etatEtape } from '../parcours.js';

// Variables des gabarits, mises en cache par année.
function variables(app) {
  const { modele, donnees } = app.props, annee = app.state.year;
  if (!app.cacheParcours || app.cacheParcours.annee !== annee) app.cacheParcours = { annee, v: variablesParcours(modele, donnees, annee) };
  return app.cacheParcours.v;
}

export function allerEtape(app, parcours, i) {
  app.setState({ ...etatEtape(app.props.modele, parcours, i, app.state), hoverNode: null, yOver: {}, z: 1, px: 0, py: 0 });
}

export function ChoixParcours({ app, fermer }) {
  const P = app.props.donnees.parcours.parcours;
  return html`<${Fenetre} titreId="hf-parcours-titre" fermer=${fermer}>
    <div class="tete">
      <div class="tete-ligne">
        <div>
          <div class="nature"><span class="type">Lectures guidées</span></div>
          <h2 id="hf-parcours-titre">Parcours</h2>
        </div>
        <button type="button" class="hf-fermer" data-focus-initial onClick=${fermer} aria-label="Fermer">×</button>
      </div>
    </div>
    <div class="corps">
      <p class="texte">Chaque parcours enchaîne quelques vues de l’outil, avec une courte lecture. Les montants cités sont ceux de l’année affichée ; chaque étape a son lien.</p>
      <ul class="hf-explorer-liste">
        ${P.map(p => html`<li key=${p.id} class="hf-explorer-ligne"><button type="button" data-parcours=${p.id} onClick=${() => allerEtape(app, p, 0)}>
          <span class="nom"><strong>${p.titre}</strong><span class="type"> · ${p.etapes.length} étapes</span><br /><span class="type">${p.resume}</span></span>
        </button></li>`)}
      </ul>
    </div>
  <//>`;
}

export function CarteParcours({ app }) {
  const S = app.state, P = app.props.donnees.parcours;
  const p = P && P.parcours.find(x => x.id === S.parcours);
  if (!p) return null;
  const i = Math.min(S.etape || 0, p.etapes.length - 1), etape = p.etapes[i], v = variables(app);
  const texte = texteEtape(etape, v);
  const quitter = () => app.setState({ parcours: null, etape: 0 });
  return html`<section class="hf-carte-parcours" aria-labelledby="hf-carte-parcours-titre" aria-live="polite">
    <div class="hf-carte-tete">
      <span class="type">Parcours · ${p.titre} · étape ${i + 1} sur ${p.etapes.length}</span>
      <button type="button" class="hf-fermer petit" onClick=${quitter} aria-label="Quitter le parcours">×</button>
    </div>
    <h2 id="hf-carte-parcours-titre">${gabarit(etape.titre, v)}</h2>
    <p>${texte || 'Les données nécessaires à cette lecture ne sont pas disponibles pour l’année affichée.'}</p>
    <div class="hf-carte-actions">
      <button type="button" class="hf-outil" disabled=${i === 0} onClick=${() => allerEtape(app, p, i - 1)}>← Précédent</button>
      ${i < p.etapes.length - 1
        ? html`<button type="button" class="hf-outil suivant" onClick=${() => allerEtape(app, p, i + 1)}>Suivant →</button>`
        : html`<button type="button" class="hf-outil suivant" onClick=${quitter}>Terminer</button>`}
    </div>
  </section>`;
}
