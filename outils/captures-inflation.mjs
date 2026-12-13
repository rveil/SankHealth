// Captures d'écran du repère d'inflation (version 0.64.0) : courbe de la fiche
// et de l'infobulle de survol, bandeau de la comparaison d'années, fenêtres « i »
// de la CSBM, de l'ONDAM et de la DCSi (version 0.66.0), à
// l'ordinateur (1440 × 900) et au téléphone (390 × 844).
//
// Usage : node outils/captures-inflation.mjs [dossier=docs/captures/inflation] [échelle=2]
// Nécessite Playwright et Chromium (non fournis par le dépôt).

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { creerServeur, PREFIXE } from './serveur.mjs';

const [dossier = 'docs/captures/inflation', echelle = '2'] = process.argv.slice(2);
const { chromium } = createRequire(import.meta.url)('playwright');
fs.mkdirSync(dossier, { recursive: true });

const serveur = creerServeur();
await new Promise(r => serveur.listen(0, '127.0.0.1', r));
const adresse = `http://127.0.0.1:${serveur.address().port}${PREFIXE}`;
const navigateur = await chromium.launch();

async function ouvrir(options) {
  const contexte = await navigateur.newContext({ deviceScaleFactor: +echelle, reducedMotion: 'reduce', ...options });
  const page = await contexte.newPage();
  page.on('pageerror', e => console.error('Erreur de page :', e.message));
  return page;
}
async function capturer(page, nom, cible) {
  await page.waitForTimeout(500);
  const fichier = path.join(dossier, nom + '.png');
  await (cible ? page.locator(cible).first().screenshot({ path: fichier }) : page.screenshot({ path: fichier }));
  console.log(fichier);
}

try {
  for (const [suffixe, options] of [['1440', { viewport: { width: 1440, height: 900 } }], ['390', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]]) {
    const page = await ouvrir(options);
    // fiche des médecins libéraux : ligne « Évolution », courbe et repère
    await page.goto(`${adresse}?entite=agg_med`);
    const ligne = page.locator('.hf-panneau [data-ratio="evolution"]');
    await ligne.waitFor({ state: 'attached' });
    if (suffixe === '390') await page.locator('.hf-panneau .tete').click().catch(() => {});
    await ligne.scrollIntoViewIfNeeded();
    // la ligne sous l'en-tête collant de la fiche
    await page.evaluate(() => {
      const l = document.querySelector('.hf-panneau [data-ratio="evolution"]'), p = l.closest('.hf-panneau'), t = p.querySelector(':scope > .tete');
      p.scrollTop += l.getBoundingClientRect().top - (t ? t.getBoundingClientRect().bottom : p.getBoundingClientRect().top) - 8;
    });
    await capturer(page, `fiche-evolution-${suffixe}`);
    // comparaison d'années : inflation de la période dans la légende
    await page.goto(`${adresse}?comparer=2021`);
    await page.locator('.hf-comparaison [data-inflation]').waitFor();
    await capturer(page, `comparaison-${suffixe}`, '.hf-comparaison');
    // fenêtres « i » de la CSBM, de l'ONDAM et de la DCSi (version 0.66.0)
    for (const tuile of ['csbm', 'ondam', 'dcsi']) {
      await page.goto(`${adresse}?panneau=info-${tuile}`);
      const bloc = page.locator(`[data-evolution-agregat="${tuile}"]`);
      await bloc.waitFor();
      await bloc.scrollIntoViewIfNeeded();
      await capturer(page, `fenetre-${tuile}-${suffixe}`);
    }
    // infobulle de survol (ordinateur seulement)
    if (suffixe === '1440') {
      await page.goto(adresse);
      await page.locator('[data-noeud="agg_med"]').hover();
      await page.locator('.hf-infobulle .hf-courbe').waitFor();
      await capturer(page, 'infobulle-1440', '.hf-infobulle');
    }
    await page.context().close();
  }
} finally {
  await navigateur.close();
  serveur.close();
}
