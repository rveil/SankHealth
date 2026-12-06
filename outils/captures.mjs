// Captures d'écran de la version courante, pour comparer deux versions.
// Nécessite Playwright et Chromium (non fournis par le dépôt).
//
// Usage : node outils/captures.mjs <dossier> [échelle=1] [format=jpeg|png]

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { creerServeur, PREFIXE } from './serveur.mjs';

const [dossier = 'captures', echelle = '1', format = 'jpeg'] = process.argv.slice(2);
const { chromium } = createRequire(import.meta.url)('playwright');
fs.mkdirSync(dossier, { recursive: true });

const serveur = creerServeur();
await new Promise(r => serveur.listen(0, '127.0.0.1', r));
const navigateur = await chromium.launch();
try {
  const page = await (await navigateur.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: +echelle })).newPage();
  page.on('pageerror', e => console.error('Erreur de page :', e.message));
  await page.goto(`http://127.0.0.1:${serveur.address().port}${PREFIXE}`);
  await page.waitForSelector('[data-noeud]');
  const puce = nom => page.getByRole('button', { name: nom, exact: true });
  const noeud = id => page.locator(`[data-noeud="${id}"]`);
  const capture = async nom => {
    await page.mouse.move(2, 2);
    await page.waitForTimeout(400);
    const fichier = path.join(dossier, `${nom}.${format === 'png' ? 'png' : 'jpg'}`);
    await page.screenshot({ path: fichier, ...(format === 'png' ? {} : { type: 'jpeg', quality: 80 }) });
    console.log(fichier);
  };

  await capture('csbm');
  await puce('ONDAM').click(); await capture('ondam');
  await noeud('agg_es_pub').click(); await capture('ondam-fiche');
  await page.keyboard.press('Escape');
  await puce('DCSi').click(); await puce('2021').click(); await capture('dcsi-2021');
  await puce('CSBM').click(); await puce('2023').click();
  for (const n of ['Financeurs', 'Offreurs de soins', 'Destinations']) await puce(n).click();
  await capture('csbm-detaille');
  await puce('Éditorial').click(); await capture('editorial-detaille');
  await puce('Sobre').click();
  await noeud('dentistes').click(); await capture('fiche-dentistes');
  await page.keyboard.press('Escape');
  // nœud d'écart : présent seulement si un profil d'emploi ne totalise pas 100 %
  if (await noeud('ecart_non_reparti').count()) {
    await noeud('ecart_non_reparti').click(); await capture('fiche-non-reparti');
    await page.keyboard.press('Escape');
  }
  await noeud('prelevements').click(); await capture('fiche-prelevements');
  await page.keyboard.press('Escape');
  await noeud('centrales').click(); await capture('fiche-achats-hospitaliers');
  await page.keyboard.press('Escape');
  await noeud('audio').click(); await capture('fiche-audio');
  await page.keyboard.press('Escape');
  await page.getByRole('button', { name: 'Limites', exact: true }).click(); await capture('limites');
} finally {
  await navigateur.close();
  serveur.close();
}
