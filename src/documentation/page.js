// Script commun des pages de documentation : lit les données et remplit les
// zones repérées. Les pages restent lisibles sans JavaScript, hors zones lues
// dans les données.
import '../fraicheur.js';
import { chargerDonnees, lireParHttp } from '../donnees.js';
import { fmt, dateLongue } from '../format.js';
import { assemblerSourcesMethodes, valeursDocumentation } from '../sources-methodes.js';
import { rendreDecompte, rendreRegistre, rendreDerivees, rendreNonControlees, rendreLimites, rendreVerifications, rendreEcarts } from './rendu.js';
import { assemblerEcarts } from '../ecarts.js';
import { citer } from './citation.js';
import { definirContexteExport } from '../interface/export-fichiers.js';
import { construireSommaire, reconstruireSommaire, ouvrirDetails } from './sommaire.js';
import { remplirThemes } from './themes-versions.js';
import { rendreOngletChiffres, rendreSyntheseOnglets, installerOnglets, chapitresEnOnglets, brancherRechercheOnglets } from './sources-onglets.js';
import { ONGLETS_CHIFFRES } from '../sources-methodes.js';
import { assemblerCartographie, rendreSchema, rendreTableau, rendreFlux, rendreNonUtilisees } from './cartographie.js';
import { assemblerPlan, rendrePlan } from './plan-site.js';
import { baliserSigles } from './sigles.js';
import { installerRecherche } from './recherche-glossaire.js';
import { CRAYON } from './crayon.js';

// Mode éditeur (version 0.85) : outil de l'auteur, chargé seulement sur demande. Déjà ouvert dans l'onglet
// (window.name, qui suit d'une page à l'autre), il reprend ; « ?edition » demande d'abord le mot de passe (0.88)
if (window.name.startsWith('sankhealth-edition:')) import('../edition/mode.js').then(m => m.demarrer());
else if (new URLSearchParams(location.search).has('edition')) import('../edition/acces.js').then(m => m.demander());
// bouton discret, au pied de la page
{
  const pied = document.querySelector('.doc-pied-interieur');
  if (pied) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'edition-bouton'; b.title = 'Mode éditeur (accès protégé)'; b.setAttribute('aria-label', b.title);
    b.innerHTML = CRAYON;
    b.addEventListener('click', () => import('../edition/acces.js').then(m => m.demander()));
    pied.append(b);
  }
}

// Bandeau toujours visible (0.30.2) : les ancres s'arrêtent sous lui (hauteur
// mesurée) ; au téléphone, l'onglet de la page est amené dans la ligne
// d'onglets qui défile horizontalement.
// Bande de la page (version 0.82) : titre et onglets, collée sous le bandeau.
function ajusterBandeau() {
  const entete = document.querySelector('.doc-entete');
  const bande = document.querySelector('.doc-bande');
  const hBande = bande ? bande.offsetHeight : 0;
  // aux largeurs étroites, la ligne du sommaire, figée sous la bande, s'y ajoute
  const ligne = document.querySelector('.doc-sommaire-bouton');
  const sousBandeau = ligne && ligne.offsetParent ? ligne.closest('.doc-sommaire').offsetHeight : 0;
  if (entete) {
    const racine = document.documentElement.style;
    racine.setProperty('--hauteur-entete', entete.offsetHeight + hBande + sousBandeau + 8 + 'px');
    racine.setProperty('--hauteur-entete-seule', entete.offsetHeight + 'px');
    racine.setProperty('--hauteur-bande', hBande + 'px');
    // pied et marge basse de <main> : la colonne du sommaire, plus courte d'autant, ne remonte pas sous la bande en fin de page
    const pied = document.querySelector('.doc-pied'), main = document.querySelector('main');
    racine.setProperty('--hauteur-pied', (pied ? pied.offsetHeight : 0) + (main ? parseFloat(getComputedStyle(main).paddingBottom) || 0 : 0) + 'px');
    racine.setProperty('--hauteur-pied-seul', (pied ? pied.offsetHeight : 0) + 8 + 'px');
    // recherche du glossaire, collée sous la bande (version 0.74.2) quand elle l'est : les ancres s'arrêtent sous elle
    const recherche = document.querySelector('.glossaire-recherche');
    const collee = recherche && getComputedStyle(recherche).position === 'sticky';
    racine.setProperty('--hauteur-recherche', (collee ? recherche.offsetHeight : 0) + 'px');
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

// Bande de la page (version 0.82) : le titre (h1) et la rangée d'onglets, s'il
// y en a, réunis en tête de <main> ; collée sous le bandeau, sur toute la
// largeur (documentation.css). Sans JavaScript, le titre reste à sa place.
function installerBande(main) {
  const h1 = main && main.querySelector(':scope > h1');
  if (!h1 || main.querySelector('.doc-bande')) return null;
  const bande = document.createElement('div');
  bande.className = 'doc-bande';
  const interieur = document.createElement('div');
  interieur.className = 'doc-bande-interieur';
  interieur.append(h1);
  const onglets = main.querySelector('.sm-onglets');
  if (onglets) { interieur.append(onglets); bande.classList.add('avec-onglets'); }
  bande.append(interieur);
  main.prepend(bande);
  return bande;
}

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
  // exports des tableaux de la page (version 0.98)
  definirContexteExport(() => ({ donnees, contexte: (document.querySelector('h1') || {}).textContent || '' }));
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
    try { donnees.demographie = await lireParHttp()('demographie.json'); } catch { /* registre sans la pyramide */ }
    const r = assemblerSourcesMethodes(donnees);
    remplir('decompte', rendreDecompte(r.decompte));
    remplir('registre', rendreRegistre(r.sources));
    if (document.querySelector('.sm-onglets')) {
      // page en sous-onglets (version 0.80) : synthèse dans « Principes », détail par onglet
      remplir('derivees', rendreSyntheseOnglets(r, 'derivees'));
      remplir('non-controlees', rendreSyntheseOnglets(r, 'non-controlees'));
      remplir('verifications-liste', rendreSyntheseOnglets(r, 'verifications'));
      // hypothèses et années de chaque périmètre (version 0.96) : calculées comme dans le diagramme
      const [{ creerModele }, { hypothesesDuPerimetre }] = await Promise.all([import('../modele.js'), import('../fiabilite.js')]);
      const modele = creerModele(donnees), annee = modele.DEFAULT_YEAR;
      const methode = id => { const p = id === 'professionnels' ? 'professions' : id; return modele.PERIMETRES[p] ? { hypotheses: hypothesesDuPerimetre(modele, donnees, p, annee), textes: donnees.textes.fiabilite } : null; };
      for (const id of ONGLETS_CHIFFRES) remplir('contenu-' + id, rendreOngletChiffres(id, r, methode(id)));
    } else {
      remplir('derivees', rendreDerivees(r.derivees));
      remplir('non-controlees', rendreNonControlees(r.nonControlees));
      remplir('verifications-liste', rendreVerifications(r.verifications, r.sources));
    }
  }
  // cartographie des données et plan du site (version 0.80)
  if (document.getElementById('carto-tableau')) {
    try { donnees.carte = donnees.carte || await lireParHttp()('carte.json'); } catch { /* cartographie sans la carte */ }
    try { donnees.demographie = donnees.demographie || await lireParHttp()('demographie.json'); } catch { /* cartographie sans la pyramide */ }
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
  if (document.querySelector('[data-theme-versions]')) remplirThemes(document.querySelector('main'));
  if (document.body.dataset.onglets === 'chapitres') chapitresEnOnglets(document.querySelector('main'));
  installerBande(document.querySelector('main'));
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
