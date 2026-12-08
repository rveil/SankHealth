// Script commun des pages de documentation : lit les données et remplit les
// zones repérées. Les pages restent lisibles sans JavaScript, hors zones lues
// dans les données.
import { chargerDonnees, lireParHttp } from '../donnees.js';
import { fmt, dateLongue } from '../format.js';
import { assemblerSourcesMethodes, valeursDocumentation } from '../sources-methodes.js';
import { rendreDecompte, rendreRegistre, rendreDerivees, rendreNonControlees, rendreLimites, rendreJournal } from './rendu.js';
import { analyserJournal } from './journal.js';
import { citer } from './citation.js';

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
  }
  if (document.getElementById('limites-texte')) remplir('limites-texte', rendreLimites(donnees.textes));
  // page « Versions » : le journal, lu tel quel
  if (document.getElementById('journal')) {
    const reponse = await fetch('JOURNAL.md', { cache: 'no-cache' });
    if (!reponse.ok) throw new Error('JOURNAL.md : ' + reponse.status);
    const { sommaire, sections } = rendreJournal(analyserJournal(await reponse.text()), donnees.site.version);
    remplir('versions-sommaire', sommaire);
    remplir('journal', sections);
  }
  document.documentElement.dataset.charge = 'oui';
} catch (erreur) {
  console.error(erreur);
  for (const z of document.querySelectorAll('[aria-busy="true"]')) {
    z.textContent = 'Ces données n’ont pas pu être chargées. Rechargez la page.';
    z.removeAttribute('aria-busy');
  }
  document.documentElement.dataset.charge = 'erreur';
}
