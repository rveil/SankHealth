// Script commun des pages de documentation : lit les données et remplit les
// zones repérées. Les pages restent lisibles sans JavaScript, hors zones lues
// dans les données.
import { chargerDonnees, lireParHttp } from '../donnees.js';
import { fmt, dateLongue } from '../format.js';
import { assemblerSourcesMethodes, valeursDocumentation } from '../sources-methodes.js';
import { rendreDecompte, rendreRegistre, rendreDerivees, rendreNonControlees, rendreLimites, rendreVerifications, rendreEcarts } from './rendu.js';
import { assemblerEcarts } from '../ecarts.js';
import { citer } from './citation.js';
import { construireSommaire, reconstruireSommaire, ouvrirDetails } from './sommaire.js';
import { rendreOngletChiffres, rendreSyntheseOnglets, installerOnglets, chapitresEnOnglets, brancherRechercheOnglets } from './sources-onglets.js';
import { ONGLETS_CHIFFRES } from '../sources-methodes.js';
import { assemblerCartographie, rendreSchema, rendreTableau, rendreFlux, rendreNonUtilisees } from './cartographie.js';
import { assemblerPlan, rendrePlan } from './plan-site.js';
import { baliserSigles } from './sigles.js';
import { installerRecherche } from './recherche-glossaire.js';

// Bandeau toujours visible (0.30.2) : les ancres s'arrêtent sous lui (hauteur
// mesurée) ; au téléphone, l'onglet de la page est amené dans la ligne
// d'onglets qui défile horizontalement.
function ajusterBandeau() {
  const entete = document.querySelector('.doc-entete');
  // au téléphone, la ligne du sommaire, figée sous le bandeau, s'y ajoute
  const ligne = document.querySelector('.doc-sommaire-bouton');
  const sousBandeau = ligne && ligne.offsetParent ? ligne.closest('.doc-sommaire').offsetHeight : 0;
  if (entete) {
    document.documentElement.style.setProperty('--hauteur-entete', entete.offsetHeight + sousBandeau + 8 + 'px');
    document.documentElement.style.setProperty('--hauteur-entete-seule', entete.offsetHeight + 'px');
    // recherche du glossaire, collée sous le bandeau (version 0.74.2) : les ancres s'arrêtent sous elle
    const recherche = document.querySelector('.glossaire-recherche');
    document.documentElement.style.setProperty('--hauteur-recherche', (recherche ? recherche.offsetHeight : 0) + 'px');
  }
  const liste = document.querySelector('.doc-nav ul'), courant = document.querySelector('.doc-nav [aria-current="page"]');
  if (liste && courant && liste.scrollWidth > liste.clientWidth) {
    // position de l'onglet mesurée dans la ligne qui défile (libellés plus longs depuis la 0.72)
    const decalage = courant.getBoundingClientRect().left - liste.getBoundingClientRect().left;
    liste.scrollLeft += decalage - (liste.clientWidth - courant.offsetWidth) / 2;
  }
}
ajusterBandeau();
addEventListener('resize', ajusterBandeau);

// Espaces insécables de la typographie française (version 0.80) dans les
// textes générés des pages nouvelles : avant « : ; ? ! » et à l'intérieur des guillemets.
function insecables(zone) {
  const marche = document.createTreeWalker(zone, NodeFilter.SHOW_TEXT);
  for (let n = marche.nextNode(); n; n = marche.nextNode()) {
    const t = n.nodeValue.replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
    if (t !== n.nodeValue) n.nodeValue = t;
  }
}
const ZONES_TYPOGRAPHIE = /^(plan|carto-|contenu-|derivees|non-controlees|verifications-liste)/;

function remplir(id, contenu) {
  const zone = document.getElementById(id);
  if (!zone) return;
  zone.textContent = '';
  zone.append(...[contenu].flat().filter(Boolean));
  zone.removeAttribute('aria-busy');
  if (ZONES_TYPOGRAPHIE.test(id)) insecables(zone);
}

let rechercheGlossaire = null;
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
    // carte de la fenêtre « i » (version 0.75.0) : lue à la demande par le site, ici pour le registre
    try { donnees.carte = await lireParHttp()('carte.json'); } catch { /* registre sans la carte */ }
    const r = assemblerSourcesMethodes(donnees);
    remplir('decompte', rendreDecompte(r.decompte));
    remplir('registre', rendreRegistre(r.sources));
    if (document.querySelector('.sm-onglets')) {
      // page en sous-onglets (version 0.80) : synthèse dans « Principes », détail par onglet
      remplir('derivees', rendreSyntheseOnglets(r, 'derivees'));
      remplir('non-controlees', rendreSyntheseOnglets(r, 'non-controlees'));
      remplir('verifications-liste', rendreSyntheseOnglets(r, 'verifications'));
      for (const id of ONGLETS_CHIFFRES) remplir('contenu-' + id, rendreOngletChiffres(id, r));
    } else {
      remplir('derivees', rendreDerivees(r.derivees));
      remplir('non-controlees', rendreNonControlees(r.nonControlees));
      remplir('verifications-liste', rendreVerifications(r.verifications, r.sources));
    }
  }
  // cartographie des données et plan du site (version 0.80)
  if (document.getElementById('carto-tableau')) {
    try { donnees.carte = donnees.carte || await lireParHttp()('carte.json'); } catch { /* cartographie sans la carte */ }
    const c = assemblerCartographie(donnees);
    remplir('carto-schema', rendreSchema(c));
    remplir('carto-tableau', rendreTableau(c));
    remplir('carto-flux', rendreFlux(c));
    remplir('carto-non-utilisees', rendreNonUtilisees(c));
  }
  if (document.getElementById('plan')) remplir('plan', rendrePlan(assemblerPlan(donnees)));
  if (document.getElementById('ecarts-texte')) {
    const e = assemblerEcarts(donnees);
    remplir('ecarts-texte', rendreEcarts(e));
  }
  if (document.getElementById('limites-texte')) remplir('limites-texte', rendreLimites(donnees.textes));
  // sigles balisés (version 0.74) ; recherche dans la page du glossaire
  const glossaire = document.getElementById('glossaire');
  if (glossaire) rechercheGlossaire = installerRecherche(document.getElementById('glossaire-recherche'), donnees.glossaire);
  else baliserSigles(document.querySelector('main'), donnees.glossaire);
  document.documentElement.dataset.charge = 'oui';
} catch (erreur) {
  console.error(erreur);
  for (const z of document.querySelectorAll('[aria-busy="true"]')) {
    z.textContent = 'Ces données n’ont pas pu être chargées. Rechargez la page.';
    z.removeAttribute('aria-busy');
  }
  document.documentElement.dataset.charge = 'erreur';
}

// Sommaire de la page (version 0.72), construit une fois la page remplie
// (les titres des écarts et des limites viennent des données). L'ancre de
// l'adresse est ensuite atteinte (lien d'une fiche du diagramme, version
// repliée de la page « Versions »).
try {
  // onglets de « Sources et méthodes » (version 0.80) : le sommaire suit l'onglet affiché
  // pages longues en onglets par chapitre (version 0.81)
  if (document.body.dataset.onglets === 'chapitres') chapitresEnOnglets(document.querySelector('main'));
  const liste = document.querySelector('.sm-onglets');
  if (liste) {
    liste.hidden = false;
    const onglets = installerOnglets({ surChangement: () => { reconstruireSommaire(); ajusterBandeau(); } });
    // Glossaire en onglets (version 0.81) : pendant la saisie, vue « toutes les entrées »
    // (résultats de tous les onglets, compteur annoncé) ; champ vidé : retour à l'onglet courant.
    if (rechercheGlossaire && onglets) brancherRechercheOnglets(rechercheGlossaire, onglets, liste);
  }
  construireSommaire();
  ajusterBandeau();
} catch (erreur) { console.error(erreur); }
if (location.hash) {
  const cible = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (cible) { ouvrirDetails(cible); cible.scrollIntoView(); }
}
