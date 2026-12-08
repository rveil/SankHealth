// Captures d'écran de la vue détaillée de la vue d'ensemble (« Affichage >
// Détails », version 0.31.2) : régimes et familles de complémentaires dans la
// colonne des financeurs, catégories des familles d'un seul type (ESPIC et
// CLCC, transports) dans celle des offreurs, sélection et zoom d'un de ces
// blocs, fiche « CHU et CHR », tableau des flux ; à 1440, 1280 et 1024 px et
// au téléphone. Échelle 2. Nécessite Playwright et Chromium (non fournis par
// le dépôt).
//
// Usage : node outils/captures-vue-detaillee.mjs [dossier=docs/captures/vue-detaillee]

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { creerServeur, PREFIXE } from './serveur.mjs';

const [dossier = 'docs/captures/vue-detaillee'] = process.argv.slice(2);
const { chromium } = createRequire(import.meta.url)('playwright');
fs.mkdirSync(dossier, { recursive: true });
const serveur = creerServeur();
await new Promise(r => serveur.listen(0, '127.0.0.1', r));
const adresse = `http://127.0.0.1:${serveur.address().port}${PREFIXE}`;
const navigateur = await chromium.launch();
const erreurs = [];

// Attend que le diagramme soit dessiné à la taille de sa zone (voir tests/navigateur.mjs).
const dessine = page => page.waitForFunction(() => {
  const svg = document.querySelector('.hf-diagramme svg'), zone = document.querySelector('.hf-diagramme');
  if (!svg || !zone) return false;
  const r = zone.getBoundingClientRect(), v = svg.viewBox.baseVal;
  return r.height > 0 && v.height > 0 && Math.abs(v.width / v.height - r.width / r.height) < 0.01;
});

async function capture(nom, requete, options, avant) {
  const page = await (await navigateur.newContext({ reducedMotion: 'reduce', ...options })).newPage();
  page.on('pageerror', e => erreurs.push(nom + ' : ' + e.message));
  page.on('console', m => { if (m.type() === 'error') erreurs.push(nom + ' : ' + m.text()); });
  await page.goto(adresse + requete);
  await page.waitForSelector('[data-noeud]');
  if (avant) await avant(page);
  await dessine(page);
  await page.mouse.move(2, 2);
  await page.waitForTimeout(400);
  const fichier = path.join(dossier, nom + '.jpg');
  await page.screenshot({ path: fichier, type: 'jpeg', quality: 82 });
  console.log(fichier);
  await page.context().close();
}

const ecran = largeur => ({ viewport: { width: largeur, height: largeur >= 1440 ? 900 : 800 }, deviceScaleFactor: 2 });
const telephone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
try {
  for (const largeur of [1440, 1280, 1024]) {
    await capture(`${largeur}-1-financeurs`, '?detail=fin', ecran(largeur));
    await capture(`${largeur}-2-offreurs`, '?detail=off', ecran(largeur));
    await capture(`${largeur}-3-tout`, '?detail=fin,off,dest', ecran(largeur));
  }
  await capture('1440-4-regime-general-selectionne', '?detail=fin&entite=amo_rg', ecran(1440));
  await capture('1440-5-zoom-regimes-agricoles', '?detail=fin&entite=amo_msa&isoler=1', ecran(1440));
  await capture('1280-6-clcc-selectionne', '?detail=off&entite=clcc', ecran(1280));
  await capture('1440-7-fiche-chu-chr', '?detail=off&entite=chu_chr', ecran(1440), p => p.locator('#hf-fiche-titre').waitFor());
  await capture('1440-8-tableau-des-flux', '?detail=fin,off&panneau=tableau', ecran(1440), p => p.locator('table').first().waitFor());
  await capture('telephone-1-financeurs', '?detail=fin', telephone);
  await capture('telephone-2-offreurs', '?detail=off', telephone);
  await capture('telephone-3-taxis', '?detail=off&entite=taxis', telephone);
} finally {
  await navigateur.close();
  serveur.close();
}
if (erreurs.length) { console.error(erreurs.join('\n')); process.exitCode = 1; }
