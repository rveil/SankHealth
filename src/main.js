// Point d'entrée : charge les données, construit le modèle, affiche l'application.
import { render } from 'preact';
import { html } from './interface/html.js';
import { App } from './interface/app.js';
import { chargerDonnees, lireParHttp } from './donnees.js';
import { creerModele } from './modele.js';

const racine = document.getElementById('app');

try {
  const lire = lireParHttp();
  const donnees = await chargerDonnees(lire);
  // description de la vidéo de présentation (facultative, hors données chiffrées)
  donnees.video = await lire('video.json').catch(() => null);
  const modele = creerModele(donnees);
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
