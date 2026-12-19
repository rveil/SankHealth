// Captures d'écran des six styles de dessin (version 0.72.0), pour la revue :
// vue d'ensemble à 1440 px dans chaque style, une fiche ouverte en Sombre,
// une comparaison d'années (2021) en Daltonisme et en Noir et blanc.
// Échelle 1, JPEG. Nécessite Playwright et Chromium (non fournis par le dépôt).
//
// Usage : node outils/captures-styles.mjs [dossier=docs/captures/styles]

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { creerServeur, PREFIXE } from './serveur.mjs';

const [dossier = 'docs/captures/styles'] = process.argv.slice(2);
const { chromium } = createRequire(import.meta.url)('playwright');
fs.mkdirSync(dossier, { recursive: true });
const serveur = creerServeur();
await new Promise(r => serveur.listen(0, '127.0.0.1', r));
const adresse = `http://127.0.0.1:${serveur.address().port}${PREFIXE}`;
const navigateur = await chromium.launch();

const VUES = [
  ['ensemble-sobre', '?style=sobre'],
  ['ensemble-editorial', '?style=editorial'],
  ['ensemble-sombre', '?style=sombre'],
  ['ensemble-contraste', '?style=contraste'],
  ['ensemble-nb', '?style=nb'],
  ['ensemble-daltonisme', '?style=daltonisme'],
  ['fiche-sombre', '?style=sombre', 'agg_med'],
  ['comparaison-daltonisme', '?style=daltonisme&comparer=2021', null, true],
  ['comparaison-nb', '?style=nb&comparer=2021', null, true],
];
const erreurs = [];
const contexte = await navigateur.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
const page = await contexte.newPage();
page.on('pageerror', e => erreurs.push(e.message));
page.on('console', m => { if (m.type() === 'error') erreurs.push(m.text()); });
for (const [nom, q, fiche, legende] of VUES) {
  await page.goto(adresse + q);
  await page.waitForSelector('[data-noeud]');
  if (fiche) {
    await page.locator(`[data-noeud="${fiche}"]`).click();
    await page.locator('.hf-panneau').waitFor();
  }
  // comparaison : légende ouverte (couleurs et motifs des écarts)
  if (legende) await page.locator('[data-bande="legende"]').click();
  await page.mouse.move(2, 2);
  await page.waitForTimeout(600);
  const fichier = path.join(dossier, `${nom}-1440.jpg`);
  await page.screenshot({ path: fichier, type: 'jpeg', quality: 82 });
  const deborde = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  console.log(fichier, deborde > 0 ? `défilement horizontal : ${deborde} px` : '');
}
await contexte.close();
await navigateur.close();
serveur.close();
if (erreurs.length) { console.error(erreurs.join('\n')); process.exitCode = 1; }
