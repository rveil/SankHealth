// Captures d'écran de la démo enrichie : trois étapes (« Explorer », fiche, vue
// détaillée), la mise en évidence des commandes (deux styles, téléphone) et la
// fenêtre de la vidéo.
//
// Usage : node outils/captures-demo.mjs [dossier=docs/captures/demo] [échelle=1]
// Nécessite Playwright et Chromium (non fournis par le dépôt).

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { creerServeur, PREFIXE } from './serveur.mjs';

const [dossier = 'docs/captures/demo', echelle = '1'] = process.argv.slice(2);
const { chromium } = createRequire(import.meta.url)('playwright');
fs.mkdirSync(dossier, { recursive: true });

const serveur = creerServeur();
await new Promise(r => serveur.listen(0, '127.0.0.1', r));
const adresse = `http://127.0.0.1:${serveur.address().port}${PREFIXE}`;
const navigateur = await chromium.launch();
const demo = JSON.parse(fs.readFileSync(new URL('../data/parcours.json', import.meta.url), 'utf8')).parcours.find(p => p.type === 'demo').etapes;
const numero = cible => demo.findIndex(e => e.cible === cible) + 1;

async function ouvrir(options) {
  const contexte = await navigateur.newContext({ deviceScaleFactor: +echelle, ...options });
  const page = await contexte.newPage();
  page.on('pageerror', e => console.error('Erreur de page :', e.message));
  return page;
}
async function capturer(page, nom) {
  await page.mouse.move(2, 2).catch(() => {});
  await page.waitForTimeout(600);
  const fichier = path.join(dossier, nom + '.png');
  await page.screenshot({ path: fichier });
  console.log(fichier);
}
// Étape de la démo par son lien, halo posé.
async function etape(page, n, style = 'sobre') {
  await page.goto(`${adresse}?demo=${n}${style === 'editorial' ? '&style=editorial' : ''}`);
  await page.locator('.hf-carte-parcours').waitFor();
  await page.locator('.hf-repere .hf-halo').waitFor({ state: 'attached' });
}

try {
  const ordi = await ouvrir({ viewport: { width: 1280, height: 720 } });
  // trois étapes : « Explorer » (recherche saisie, puis rubrique « Questions »), fiche, vue détaillée
  await etape(ordi, numero('explorer-recherche'));
  await ordi.waitForFunction(() => document.querySelector('#hf-recherche-champ').value === 'kiné');
  await capturer(ordi, 'etape-explorer-recherche');
  await ordi.waitForFunction(() => document.querySelector('#hf-recherche-champ').value === '' && document.querySelector('#hf-ex-questions'));
  await capturer(ordi, 'etape-explorer-questions');
  await etape(ordi, numero('fiche-actions'));
  await capturer(ordi, 'etape-fiche');
  await etape(ordi, numero('detailler'));
  await capturer(ordi, 'etape-detailler');
  // mise en évidence : volet ouvert pour la commande, dans les deux styles
  for (const style of ['sobre', 'editorial']) {
    await etape(ordi, numero('filtre-menages'), style);
    await capturer(ordi, `halo-filtres-${style}`);
  }
  await etape(ordi, numero('couleur-amont'));
  await capturer(ordi, 'halo-affichage');
  // mouvement réduit : halo fixe
  const reduit = await ouvrir({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
  await etape(reduit, numero('perimetre-ondam'));
  await capturer(reduit, 'halo-mouvement-reduit');
  // téléphone
  const tel = await ouvrir({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await etape(tel, numero('couleur-aval'));
  await capturer(tel, 'telephone-halo');
  await etape(tel, numero('explorer-recherche'));
  await tel.waitForFunction(() => document.querySelector('#hf-recherche-champ').value === 'kiné');
  await capturer(tel, 'telephone-explorer');
  // fenêtre de la vidéo (si elle est produite)
  const video = JSON.parse(fs.readFileSync(new URL('../data/video.json', import.meta.url), 'utf8'));
  if (video.fichier) {
    for (const [nom, options, style] of [['video-sobre', { viewport: { width: 1280, height: 720 } }, 'sobre'], ['video-editorial', { viewport: { width: 1280, height: 720 } }, 'editorial'], ['video-telephone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }, 'sobre']]) {
      const p = await ouvrir(options);
      await p.goto(`${adresse}?panneau=video${style === 'editorial' ? '&style=editorial' : ''}`);
      await p.getByRole('dialog', { name: 'Vidéo de présentation' }).waitFor();
      await p.waitForFunction(() => document.querySelector('.hf-video video').readyState >= 2);
      await capturer(p, nom);
    }
  } else console.log('(vidéo non produite : fenêtre de la vidéo non capturée)');
} finally {
  await navigateur.close();
  serveur.close();
}
