// Captures d'écran de la version courante, pour comparer deux versions.
// Nécessite Playwright et Chromium (non fournis par le dépôt).
//
// Usage : node outils/captures.mjs <dossier> [échelle=1] [format=jpeg|png] [racine]
// « racine » : dossier du site à servir (par défaut, ce dépôt), par exemple une
// copie de travail d'une version antérieure pour les captures « avant ».

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { creerServeur, PREFIXE } from './serveur.mjs';

const [dossier = 'captures', echelle = '1', format = 'jpeg', racine] = process.argv.slice(2);
const { chromium, devices } = createRequire(import.meta.url)('playwright');
fs.mkdirSync(dossier, { recursive: true });

const serveur = racine ? creerServeur(path.resolve(racine)) : creerServeur();
await new Promise(r => serveur.listen(0, '127.0.0.1', r));
const adresse = `http://127.0.0.1:${serveur.address().port}${PREFIXE}`;
const navigateur = await chromium.launch();

async function ouvrir(options) {
  const page = await (await navigateur.newContext({ deviceScaleFactor: +echelle, ...options })).newPage();
  page.on('pageerror', e => console.error('Erreur de page :', e.message));
  await page.goto(adresse);
  await page.waitForSelector('[data-noeud]');
  const capture = async (nom, { pleinePage = false, souris = true } = {}) => {
    if (souris) await page.mouse.move(2, 2).catch(() => {});
    await page.waitForTimeout(400);
    const fichier = path.join(dossier, `${nom}.${format === 'png' ? 'png' : 'jpg'}`);
    await page.screenshot({ path: fichier, fullPage: pleinePage, ...(format === 'png' ? {} : { type: 'jpeg', quality: 80 }) });
    console.log(fichier);
  };
  return { page, capture };
}

// Étape facultative : absente d'une version antérieure, elle est sautée.
async function siPossible(nom, etape) {
  try { await etape(); } catch (e) { console.log(`(${nom} : sans objet dans cette version)`); }
}

try {
  // ---- Ordinateur (1440 × 900) ----
  {
    const { page, capture } = await ouvrir({ viewport: { width: 1440, height: 900 } });
    const puce = nom => page.getByRole('button', { name: nom, exact: true });
    const noeud = id => page.locator(`[data-noeud="${id}"]`);
    await capture('csbm');
    // depuis la version 0.8.0, détail, couleurs et style d'une part, filtres d'autre part, sont dans deux volets repliés à l'arrivée
    await siPossible('volets « Affichage » et « Filtres »', async () => {
      await page.getByRole('button', { name: /^Affichage/ }).click({ timeout: 2000 });
      await page.getByRole('button', { name: /^Filtres/ }).click({ timeout: 2000 });
      await capture('csbm-volet');
    });
    await puce('ONDAM').click(); await capture('ondam');
    await noeud('agg_es_pub').click(); await capture('ondam-fiche');
    await page.keyboard.press('Escape');
    await puce('DCSi').click(); await puce('2021').click(); await capture('dcsi-2021');
    await puce('CSBM').click(); await puce('2023').click();
    // titres-bascules des colonnes depuis la version 0.70.0 ; puces « Détails » auparavant
    const bascules = page.locator('[data-bascule][role="button"]');
    if (await bascules.count()) for (const cle of ['fin', 'off', 'dest']) await page.locator(`[data-bascule="${cle}"][role="button"]`).click();
    else for (const n of ['Financeurs', 'Offreurs de soins', 'Destinations']) await puce(n).click();
    await capture('csbm-detaille');
    await puce('Éditorial').click(); await capture('editorial-detaille');
    // retour au style clair : bascule « Éditorial » depuis la version 0.70.0, puce « Sobre » auparavant
    if (await puce('Sobre').count()) await puce('Sobre').click(); else await puce('Éditorial').click();
    await noeud('dentistes').click(); await capture('fiche-dentistes');
    await page.keyboard.press('Escape');
    // nœud d'écart : présent seulement si un profil d'emploi ne totalise pas 100 %
    if (await noeud('ecart_non_reparti').count()) {
      await noeud('ecart_non_reparti').click(); await capture('fiche-non-reparti');
      await page.keyboard.press('Escape');
    }
    await siPossible('fiche prélèvements', async () => {
      await noeud('cot_employeurs').click({ timeout: 2000 }); await capture('fiche-prelevements');
      await page.keyboard.press('Escape');
    });
    await siPossible('fiche achats hospitaliers', async () => {
      await noeud('centrales').click({ timeout: 2000 }); await capture('fiche-achats-hospitaliers');
      await page.keyboard.press('Escape');
    });
    await noeud('audio').click(); await capture('fiche-audio');
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: 'Limites', exact: true }).click(); await capture('limites');
    await page.keyboard.press('Escape');
    await page.getByRole('button', { name: /Réinitialiser/ }).click();
    await siPossible('tableau des flux', async () => {
      await page.getByRole('button', { name: 'Tableau des flux' }).click({ timeout: 2000 });
      await capture('tableau-flux');
      await page.keyboard.press('Escape');
    });
    await siPossible('démo', async () => {
      await page.getByRole('button', { name: 'Démo', exact: true }).click({ timeout: 2000 });
      await page.getByRole('button', { name: 'Suivant →' }).click();
      await capture('demo');
      await page.getByRole('button', { name: 'Quitter la démo' }).click();
    });
    await siPossible('mode présentation', async () => {
      await page.keyboard.press('p');
      await page.waitForSelector('.hf-root.presentation', { timeout: 2000 });
      await capture('presentation');
      await page.keyboard.press('Escape');
    });
    await siPossible('focus clavier', async () => {
      await page.getByRole('link', { name: 'Aller au diagramme' }).focus({ timeout: 2000 });
      await page.keyboard.press('Enter');
      for (let i = 0; i < 4; i++) await page.keyboard.press('Tab');
      await capture('clavier-focus', { souris: false });
    });
  }

  // ---- Téléphone et tablette ----
  const formats = [
    ['telephone', devices['iPhone 13']],
    ['telephone-paysage', devices['iPhone 13 landscape']],
    ['tablette', { viewport: { width: 768, height: 1024 }, hasTouch: true }],
    ['tablette-paysage', { viewport: { width: 1024, height: 768 }, hasTouch: true }],
  ];
  for (const [nom, options] of formats) {
    const { page, capture } = await ouvrir({ ...options, deviceScaleFactor: +echelle });
    await capture(nom, { pleinePage: true, souris: false });
    if (nom !== 'telephone') continue;
    await siPossible('réglages dépliés', async () => {
      // « Réglages et filtres » avant la version 0.8.0, puis deux volets : « Affichage » et « Filtres » ;
      // depuis la version 0.70.0, la seule barre des filtres, repliée au téléphone
      const affichage = page.getByRole('button', { name: /^(Réglages et filtres|Affichage)/ });
      const avecAffichage = await affichage.count();
      if (avecAffichage) await affichage.tap({ timeout: 2000 });
      const filtres = page.getByRole('button', { name: /^Filtres/ });
      if (await filtres.count()) await filtres.tap();
      await capture('telephone-reglages', { pleinePage: true, souris: false });
      if (avecAffichage) await affichage.tap();
      if (await filtres.count()) await filtres.tap();
    });
    const noeud = page.locator('[data-noeud="agg_es_pub"]');
    await noeud.scrollIntoViewIfNeeded();
    const r = await noeud.locator('rect').first().boundingBox();
    await page.touchscreen.tap(r.x + r.width / 2, r.y + Math.min(r.height / 2, 20));
    await capture('telephone-toucher', { souris: false });
    // depuis la version 0.21.0, un second toucher zoome ; depuis la version 0.22.0,
    // la fiche du bloc sélectionné est repliée au bas de l'écran : on la déplie
    const deplier = page.getByRole('button', { name: 'Déplier la fiche' });
    const boutonFiche = page.locator('.hf-fiche-bouton');
    if (await deplier.count()) await deplier.tap();
    else if (await boutonFiche.count()) await boutonFiche.tap();
    else if (!(await page.getByRole('dialog').count())) await page.touchscreen.tap(r.x + r.width / 2, r.y + Math.min(r.height / 2, 20));
    await capture('telephone-fiche', { souris: false });
  }
} finally {
  await navigateur.close();
  serveur.close();
}
