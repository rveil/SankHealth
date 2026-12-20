// Point d'entrée : charge les données, construit le modèle, affiche l'application.
import { render } from 'preact';
import { html } from './interface/html.js';
import { App } from './interface/app.js';
import { chargerDonnees, lireParHttp } from './donnees.js';
import { creerModele } from './modele.js';
import { definirGlossaire } from './interface/sigles.js';

const racine = document.getElementById('app');

// Maquettes de design (temporaire, docs/maquettes-design/LISEZMOI.md) :
// « ?maquette=a », « b », « b1 », « b2 », « b3 », « c » ou « d » charge assets/maquettes.css et marque la
// racine du document ; sans ce paramètre, rien ne change. Rien n'est conservé.
const maquette = new URLSearchParams(location.search).get('maquette');
if (['a', 'b', 'b1', 'b2', 'b3', 'c', 'd'].includes(maquette)) {
  document.documentElement.dataset.maquette = maquette;
  const feuille = document.createElement('link');
  feuille.rel = 'stylesheet'; feuille.href = 'assets/maquettes.css';
  document.head.append(feuille);
}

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
