// Panneau « Limites » : résumé des principales limites connues de la version.
// Un point peut porter des puces (« puces », tableau de chaînes, version 0.62.1),
// rendues en liste sous son texte. Points regroupés par chapitre (version 0.73),
// comme dans la page « Limites générales ».
import { html } from './html.js';
import { Fenetre } from './fenetre.js';
import { limitesParChapitre } from '../limites-chapitres.js';
import { avecSigles } from './sigles.js';

export function Limites({ textes, fermer }) {
  const L = textes.limites;
  return html`<${Fenetre} titreId="hf-limites-titre" fermer=${fermer}>
      <div class="tete">
        <div class="tete-ligne">
          <div>
            <div class="nature"><span class="type">Prototype</span></div>
            <h2 id="hf-limites-titre">${L.titre}</h2>
          </div>
          <button type="button" class="hf-fermer" data-focus-initial onClick=${fermer} aria-label="Fermer le panneau">×</button>
        </div>
      </div>
      <div class="corps">
        <p class="texte">${avecSigles(L.introduction)}</p>
        <p class="texte">Pour savoir d’où vient chaque chiffre\u00a0: <a href="sources-et-methodes.html">Sources et méthodes</a>\u00a0; pour les écarts que le site ne sait pas encore expliquer\u00a0: <a href="ecarts.html">Écarts et incohérences</a>\u00a0; pour lire le diagramme\u00a0: <a href="lisez-moi.html">Lisez-moi</a>.</p>
        ${limitesParChapitre(L).map(c => html`
          <h3 class="limites-chapitre">${c.titre}</h3>
          <ul class="limites">
            ${c.points.map(p => html`<li><strong>${p.titre}.</strong> ${avecSigles(p.texte)}${p.puces ? html`<ul class="limites-puces">${p.puces.map(x => html`<li>${x}</li>`)}</ul>` : null}${p.renvoi ? html` Voir aussi\u00a0: <a href=${p.renvoi.page}>${p.renvoi.libelle}</a>.` : null}</li>`)}
          </ul>`)}
      </div>
  <//>`;
}
