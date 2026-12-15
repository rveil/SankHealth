// Captures des fenêtres « i » du bandeau, à 1440 et 390 px, pour comparer deux
// versions (avant et après une reprise des graphiques). Chaque fenêtre est
// capturée en entier : la hauteur de l'écran est portée à celle de son contenu.
// Nécessite Playwright et Chromium (non fournis par le dépôt).
//
// Usage : node outils/captures-bandeau.mjs <dossier> [préfixe=apres] [racine] [style=sobre|editorial]
// « racine » : dossier du site à servir (par défaut, ce dépôt), par exemple une
// copie de travail d'une version antérieure pour les captures « avant ».

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { creerServeur, PREFIXE } from './serveur.mjs';

const [dossier = 'captures', prefixe = 'apres', racine, style = 'sobre'] = process.argv.slice(2);
const { chromium } = createRequire(import.meta.url)('playwright');
fs.mkdirSync(dossier, { recursive: true });

const serveur = racine ? creerServeur(path.resolve(racine)) : creerServeur();
await new Promise(r => serveur.listen(0, '127.0.0.1', r));
const adresse = `http://127.0.0.1:${serveur.address().port}${PREFIXE}`;
const navigateur = await chromium.launch();
const TUILES = ['csbm', 'ondam', 'dcsi', 'pathologies', 'reste_a_charge', 'importations'];
const TAILLES = [
  { nom: '1440', viewport: { width: 1440, height: 900 } },
  { nom: '390', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
];

try {
  for (const taille of TAILLES) {
    const contexte = await navigateur.newContext({ viewport: taille.viewport, isMobile: taille.isMobile, hasTouch: taille.hasTouch, deviceScaleFactor: 1 });
    const page = await contexte.newPage();
    page.on('pageerror', e => console.error('Erreur de page :', e.message));
    page.on('console', m => { if (m.type() === 'error') console.error('Console :', m.text()); });
    await page.goto(adresse);
    await page.waitForSelector('[data-noeud]');
    if (style === 'editorial') {
      // volet « Affichage » jusqu'à la version 0.69.0 (absent ensuite)
      await page.getByRole('button', { name: /^Affichage/ }).click({ timeout: 2000 }).catch(() => {});
      await page.getByRole('button', { name: 'Éditorial', exact: true }).click();
    }
    for (const tuile of TUILES) {
      await page.setViewportSize(taille.viewport);
      await page.locator(`[data-tuile="${tuile}"]`).click();
      await page.getByRole('dialog').waitFor();
      await page.waitForFunction(() => document.querySelectorAll('.hf-indicateur-fenetre svg.hf-svg').length > 0);
      await page.waitForTimeout(300);
      // fenêtre dépliée : hauteur de l'écran = hauteur du contenu
      const h = await page.evaluate(() => {
        const f = document.querySelector('.hf-indicateur-fenetre');
        f.style.maxHeight = 'none'; f.style.height = 'auto';
        return Math.ceil(f.scrollHeight + 60);
      });
      await page.setViewportSize({ width: taille.viewport.width, height: Math.max(taille.viewport.height, h) });
      await page.waitForTimeout(400);
      const fichier = path.join(dossier, `${prefixe}-${tuile}-${taille.nom}.jpg`);
      await page.locator('.hf-indicateur-fenetre').screenshot({ path: fichier, type: 'jpeg', quality: 82 });
      console.log(fichier);
      await page.keyboard.press('Escape');
      await page.getByRole('dialog').waitFor({ state: 'detached' });
    }
    await contexte.close();
  }
} finally {
  await navigateur.close();
  serveur.close();
}
