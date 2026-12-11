// Captures d'écran de la démo en six étapes, des parcours ciblés et des
// nouveautés d'« Explorer » (version 0.45.0) : une capture par étape de la démo,
// la mise en évidence des commandes (deux styles, mouvement réduit, téléphone),
// deux parcours, « Explorer » (parcours, question trouvée par une phrase, flux
// d'au moins 10 Md€) et les questions proposées par une fiche.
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
const lectures = JSON.parse(fs.readFileSync(new URL('../data/parcours.json', import.meta.url), 'utf8')).parcours;
const demo = lectures.find(p => p.type === 'demo').etapes;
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
  // une capture par étape de la démo
  const noms = ['vue-ensemble', 'qui-paie', 'qui-est-paye', 'ondam-ecarts', 'comparer', 'partager'];
  for (let i = 1; i <= demo.length; i++) {
    await etape(ordi, i);
    await capturer(ordi, `demo-${i}-${noms[i - 1]}`);
  }
  // mise en évidence : volet ouvert pour la commande, style éditorial
  await etape(ordi, numero('couleur-amont'), 'editorial');
  await capturer(ordi, 'halo-affichage-editorial');
  // mouvement réduit : halo fixe
  const reduit = await ouvrir({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
  await etape(reduit, numero('perimetre-ondam'));
  await capturer(reduit, 'halo-mouvement-reduit');
  // parcours ciblés : troisième étape de chacun
  for (const [id, nom] of [['parcours-ondam', 'parcours-ondam-etape-3'], ['parcours-negociation-medecins', 'parcours-medecins-etape-3']]) {
    await ordi.goto(`${adresse}?parcours=${id}&etape=3`);
    await ordi.locator('.hf-carte-parcours').waitFor();
    await ordi.waitForTimeout(400);
    await capturer(ordi, nom);
  }
  // « Explorer » : parcours guidés et questions, phrase tapée, flux d'au moins 10 Md€
  await ordi.goto(adresse);
  await ordi.waitForSelector('[data-noeud]');
  await ordi.keyboard.press('/');
  await ordi.locator('#hf-ex-parcours').waitFor();
  await capturer(ordi, 'explorer-parcours');
  await ordi.getByRole('searchbox').fill('qui finance les hôpitaux publics ?');
  await ordi.locator('[data-question-trouvee]').waitFor();
  await capturer(ordi, 'explorer-question-trouvee');
  await ordi.getByRole('searchbox').fill('');
  await ordi.getByLabel('Flux d’au moins (Md€)').fill('10');
  await ordi.locator('.hf-explorer-flux').waitFor();
  await capturer(ordi, 'explorer-flux-montant');
  // fiche : questions proposées d'après le bloc, et « ← Retour » après un zoom
  await ordi.goto(`${adresse}?entite=agg_es_priv`);
  await ordi.locator('.hf-questions-noeud').waitFor();
  await capturer(ordi, 'fiche-questions');
  await ordi.locator('[data-noeud="agg_es_priv"]').click();
  await ordi.waitForURL(/isoler=1/);
  await ordi.locator('.hf-retour').waitFor();
  await capturer(ordi, 'fiche-retour');
  // téléphone
  const tel = await ouvrir({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  for (const [cible, nom] of [['couleur-amont', 'telephone-demo-2'], ['perimetre-ondam', 'telephone-demo-4']]) {
    await etape(tel, numero(cible));
    await capturer(tel, nom);
  }
  await tel.goto(adresse);
  await tel.waitForSelector('[data-noeud]');
  await tel.getByRole('button', { name: 'Explorer', exact: true }).click();
  await tel.locator('#hf-ex-parcours').waitFor();
  await capturer(tel, 'telephone-explorer');
} finally {
  await navigateur.close();
  serveur.close();
}
