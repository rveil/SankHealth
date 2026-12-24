// Point d'entrée : charge les données, construit le modèle, affiche l'application.
import { render } from 'preact';
import { html } from './interface/html.js';
import { App } from './interface/app.js';
import { chargerDonnees, lireParHttp } from './donnees.js';
import { creerModele } from './modele.js';
import { definirGlossaire } from './interface/sigles.js';

// Mode éditeur (version 0.85) : outil de l'auteur, chargé seulement sur demande (« ?edition ») ou s'il est déjà
// ouvert dans l'onglet (window.name, qui suit d'une page à l'autre)
if (new URLSearchParams(location.search).has('edition') || window.name.startsWith('sankhealth-edition:')) import('./edition/mode.js').then(m => m.demarrer());

const racine = document.getElementById('app');

try {
  const donnees = await chargerDonnees(lireParHttp());
  const modele = creerModele(donnees);
  definirGlossaire(donnees.glossaire); // infobulles des sigles (version 0.74)
  racine.textContent = '';
  render(html`<${App} modele=${modele} donnees=${donnees} />`, racine);
} catch (erreur) {
  console.error(erreur);
  racine.innerHTML = '';
  const p = document.createElement('div');
  p.className = 'hf-erreur';
  p.textContent = 'Les données du diagramme n\'ont pas pu être chargées. Rechargez la page ; si le problème persiste, le site est peut-être en cours de mise à jour.';
  racine.append(p);
}
