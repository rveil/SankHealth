// Script commun des pages de documentation : lit les données et remplit les
// zones repérées. Les pages restent lisibles sans JavaScript, hors zones lues
// dans les données.
import { chargerDonnees, lireParHttp } from '../donnees.js';
import { fmt, dateLongue } from '../format.js';
import { assemblerSourcesMethodes, valeursDocumentation } from '../sources-methodes.js';
import { rendreDecompte, rendreRegistre, rendreDerivees, rendreNonControlees, rendreLimites, rendreVerifications, rendreEcarts, rendreSommaireEcarts } from './rendu.js';
import { assemblerEcarts } from '../ecarts.js';
import { citer } from './citation.js';

// Bandeau toujours visible (0.30.2) : les ancres s'arrêtent sous lui (hauteur
// mesurée) ; au téléphone, l'onglet de la page est amené dans la ligne
// d'onglets qui défile horizontalement.
function ajusterBandeau() {
  const entete = document.querySelector('.doc-entete');
  if (entete) document.documentElement.style.setProperty('--hauteur-entete', entete.offsetHeight + 8 + 'px');
  const liste = document.querySelector('.doc-nav ul'), courant = document.querySelector('.doc-nav [aria-current="page"]');
  if (liste && courant && liste.scrollWidth > liste.clientWidth) liste.scrollLeft = courant.offsetLeft - (liste.clientWidth - courant.offsetWidth) / 2;
}
ajusterBandeau();
addEventListener('resize', ajusterBandeau);

function remplir(id, contenu) {
  const zone = document.getElementById(id);
  if (!zone) return;
  zone.textContent = '';
  zone.append(...[contenu].flat().filter(Boolean));
  zone.removeAttribute('aria-busy');
}

try {
  const donnees = await chargerDonnees(lireParHttp());
  const valeurs = valeursDocumentation(donnees, fmt);
  valeurs['mise-a-jour-longue'] = dateLongue(donnees.site.mise_a_jour);
  valeurs.citation = citer(donnees.site);
  for (const e of document.querySelectorAll('[data-donnee]')) {
    const v = valeurs[e.dataset.donnee];
    if (v != null) e.textContent = v;
  }
  if (document.getElementById('registre')) {
    const r = assemblerSourcesMethodes(donnees);
    remplir('decompte', rendreDecompte(r.decompte));
    remplir('registre', rendreRegistre(r.sources));
    remplir('derivees', rendreDerivees(r.derivees));
    remplir('non-controlees', rendreNonControlees(r.nonControlees));
    remplir('verifications-liste', rendreVerifications(r.verifications, r.sources));
  }
  if (document.getElementById('ecarts-texte')) {
    const e = assemblerEcarts(donnees);
    remplir('ecarts-sommaire', rendreSommaireEcarts(e));
    remplir('ecarts-texte', rendreEcarts(e));
    // ancre demandée par l'adresse (lien d'une fiche du diagramme) : la page est remplie après le chargement
    if (location.hash) { const cible = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (cible) cible.scrollIntoView(); }
  }
  if (document.getElementById('limites-texte')) remplir('limites-texte', rendreLimites(donnees.textes));
  document.documentElement.dataset.charge = 'oui';
} catch (erreur) {
  console.error(erreur);
  for (const z of document.querySelectorAll('[aria-busy="true"]')) {
    z.textContent = 'Ces données n’ont pas pu être chargées. Rechargez la page.';
    z.removeAttribute('aria-busy');
  }
  document.documentElement.dataset.charge = 'erreur';
}
