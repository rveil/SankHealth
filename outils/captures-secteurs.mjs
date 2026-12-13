// Captures d'écran des médecins libéraux par secteur conventionnel (version
// 0.54.0), pour la revue : chemin par secteur (case cochée au zoom des
// médecins libéraux, zoom sur un secteur, puis sur les spécialistes de ce
// secteur) et chemin par spécialité (spécialistes, puis une spécialité et ses
// trois secteurs), à quatre largeurs d'écran. Échelle 1, JPEG.
// Nécessite Playwright et Chromium (non fournis par le dépôt).
//
// Usage : node outils/captures-secteurs.mjs [dossier=docs/captures/secteurs]

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { creerServeur, PREFIXE } from './serveur.mjs';

const [dossier = 'docs/captures/secteurs'] = process.argv.slice(2);
const { chromium } = createRequire(import.meta.url)('playwright');
fs.mkdirSync(dossier, { recursive: true });
const serveur = creerServeur();
await new Promise(r => serveur.listen(0, '127.0.0.1', r));
const adresse = `http://127.0.0.1:${serveur.address().port}${PREFIXE}`;
const navigateur = await chromium.launch();

const VUES = [
  ['secteur-1-medecins', '?entite=agg_med&isoler=1&detailler=1&secteurs=1'],
  ['secteur-2-secteur-2-optam', '?entite=agg_med%40s2o&isoler=1'],
  ['secteur-3-specialistes-du-secteur', '?entite=ms%40s2o&isoler=1'],
  ['specialite-1-specialistes', '?entite=ms&isoler=1&detailler=1'],
  ['specialite-2-ophtalmologie', '?entite=spec_ophtalmologie&isoler=1&selection=spec_ophtalmologie%40s2o'],
];
const LARGEURS = [[1440, 900], [1024, 768], [768, 1024], [390, 844]];
const erreurs = [];
for (const [w, h] of LARGEURS) {
  const contexte = await navigateur.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
  const page = await contexte.newPage();
  page.on('pageerror', e => erreurs.push(`${w} : ${e.message}`));
  page.on('console', m => { if (m.type() === 'error') erreurs.push(`${w} : ${m.text()}`); });
  for (const [nom, q] of VUES) {
    await page.goto(adresse + q);
    await page.waitForSelector('[data-noeud]');
    await page.waitForTimeout(500);
    const fichier = path.join(dossier, `${nom}-${w}.jpg`);
    await page.screenshot({ path: fichier, type: 'jpeg', quality: 80 });
    const deborde = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    console.log(fichier, deborde > 0 ? `défilement horizontal : ${deborde} px` : '');
  }
  await contexte.close();
}
await navigateur.close();
serveur.close();
if (erreurs.length) { console.error(erreurs.join('\n')); process.exitCode = 1; }
