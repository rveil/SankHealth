// Captures d'écran des IPA libérales et du repère Asalée (décembre 2026), pour
// la revue : zoom sur « Infirmiers (IDE) » (sous-bloc « IPA libérales » et
// « Autres soins infirmiers ») à 1440, 1024, 768 et 390 px ; fiche du
// sous-bloc (onglets « Essentiel » et « Évolution ») ; point Asalée de la
// page « Écarts et incohérences » ; renvoi depuis la fiche des infirmiers.
// Nécessite Playwright et Chromium (non fournis par le dépôt).
//
// Usage : node outils/captures-ipa.mjs [dossier=docs/captures/ipa-asalee]

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { creerServeur, PREFIXE } from './serveur.mjs';

const [dossier = 'docs/captures/ipa-asalee'] = process.argv.slice(2);
const { chromium } = createRequire(import.meta.url)('playwright');
fs.mkdirSync(dossier, { recursive: true });
const serveur = creerServeur();
await new Promise(r => serveur.listen(0, '127.0.0.1', r));
const adresse = `http://127.0.0.1:${serveur.address().port}${PREFIXE}`;
const navigateur = await chromium.launch();
const erreurs = [];

const dessine = page => page.waitForFunction(() => {
  const svg = document.querySelector('.hf-diagramme svg'), zone = document.querySelector('.hf-diagramme');
  if (!svg || !zone) return false;
  const r = zone.getBoundingClientRect(), v = svg.viewBox.baseVal;
  return r.height > 0 && v.height > 0 && Math.abs(v.width / v.height - r.width / r.height) < 0.01;
});

async function capture(nom, requete, options, avant, { diagramme = true, pleine = false } = {}) {
  const page = await (await navigateur.newContext({ reducedMotion: 'reduce', ...options })).newPage();
  page.on('pageerror', e => erreurs.push(nom + ' : ' + e.message));
  page.on('console', m => { if (m.type() === 'error') erreurs.push(nom + ' : ' + m.text()); });
  await page.goto(adresse + requete);
  if (diagramme) await page.waitForSelector('[data-noeud]');
  if (avant) await avant(page);
  if (diagramme) await dessine(page);
  await page.waitForTimeout(400);
  const fichier = path.join(dossier, nom + '.jpg');
  await page.screenshot({ path: fichier, type: 'jpeg', quality: 82, fullPage: pleine });
  console.log(fichier);
  await page.context().close();
}

const ecran = largeur => ({ viewport: { width: largeur, height: largeur >= 1024 ? 900 : 1024 }, deviceScaleFactor: 2 });
const telephone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const ZOOM = '?entite=ide&isoler=1&detailler=1';
try {
  for (const l of [1440, 1024, 768]) await capture(`1-zoom-infirmiers-${l}`, ZOOM, ecran(l), page => page.mouse.move(2, 2));
  await capture('1-zoom-infirmiers-390', ZOOM, telephone, page => page.locator('.hf-panneau').waitFor());
  // fiche du sous-bloc : texte à valider, méthode, sources
  await capture('2a-fiche-ipa', ZOOM + '&selection=ipa', ecran(1440), async page => {
    await page.locator('.hf-panneau').waitFor();
    await page.mouse.move(2, 2);
  });
  await capture('2b-fiche-ipa-evolution', ZOOM + '&selection=ipa', ecran(1440), async page => {
    await page.locator('.hf-panneau').waitFor();
    await page.getByRole('tab', { name: /Évolution/ }).click();
    await page.mouse.move(2, 2);
  });
  await capture('2c-fiche-ipa-detail', ZOOM + '&selection=ipa', ecran(1440), async page => {
    await page.locator('.hf-panneau').waitFor();
    await page.getByRole('tab', { name: /Détail/ }).click();
    await page.mouse.move(2, 2);
  });
  await capture('2d-fiche-ipa-390', ZOOM + '&selection=ipa', telephone, async page => {
    const p = page.locator('.hf-panneau');
    await p.waitFor();
    const deplier = page.locator('.hf-panneau .hf-deplier, .hf-panneau [aria-expanded="false"]').first();
    if (await deplier.count()) await deplier.click();
  });
  // fiche des infirmiers : renvoi vers le point Asalée
  await capture('3-fiche-infirmiers-renvoi', '?entite=ide&selection=ide', ecran(1440), async page => {
    await page.locator('.hf-panneau').waitFor();
    // les écarts signalés sont dans l'onglet « Sources »
    await page.getByRole('tab', { name: /Sources/ }).click();
    await page.locator('.hf-panneau a[href*="asalee-financement"]').first().scrollIntoViewIfNeeded();
    await page.mouse.move(2, 2);
  });
  // point Asalée de la page « Écarts et incohérences »
  for (const [nom, opts] of [['4-ecarts-asalee-1440', ecran(1440)], ['4-ecarts-asalee-390', telephone]]) {
    await capture(nom, 'ecarts.html#asalee-financement', opts, async page => {
      const p = page.locator('#asalee-financement');
      await p.waitFor();
      await p.scrollIntoViewIfNeeded();
      await page.evaluate(() => document.getElementById('asalee-financement').scrollIntoView({ block: 'start' }));
    }, { diagramme: false });
  }
} finally {
  await navigateur.close();
  serveur.close();
}
if (erreurs.length) { console.error(erreurs.join('\n')); process.exit(1); }
