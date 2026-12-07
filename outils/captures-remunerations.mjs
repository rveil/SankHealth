// Captures d'écran des modes de rémunération (version 0.15.0), pour la revue :
// vue isolée par mode de rémunération (ordinateur et téléphone), fiche d'un
// mode, fiche d'un offreur avec la rubrique « Modes de rémunération » ;
// hôpitaux publics (version 0.16.0).
// Nécessite Playwright et Chromium (non fournis par le dépôt).
//
// Usage : node outils/captures-remunerations.mjs [dossier=docs/captures/remunerations]

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { creerServeur, PREFIXE } from './serveur.mjs';

const [dossier = 'docs/captures/remunerations'] = process.argv.slice(2);
const { chromium, devices } = createRequire(import.meta.url)('playwright');
fs.mkdirSync(dossier, { recursive: true });
const serveur = creerServeur();
await new Promise(r => serveur.listen(0, '127.0.0.1', r));
const adresse = `http://127.0.0.1:${serveur.address().port}${PREFIXE}`;
const navigateur = await chromium.launch();
const erreurs = [];

async function capture(nom, requete, options, avant) {
  const page = await (await navigateur.newContext(options)).newPage();
  page.on('pageerror', e => erreurs.push(nom + ' : ' + e.message));
  page.on('console', m => { if (m.type() === 'error') erreurs.push(nom + ' : ' + m.text()); });
  await page.goto(adresse + requete);
  await page.waitForSelector('[data-noeud]');
  if (avant) await avant(page);
  await page.mouse.move(2, 2).catch(() => {});
  await page.waitForTimeout(500);
  const fichier = path.join(dossier, nom + '.jpg');
  await page.screenshot({ path: fichier, type: 'jpeg', quality: 82 });
  console.log(fichier);
  await page.context().close();
}

const ordi = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 };
try {
  await capture('mg-par-mode', '?entite=mg&isoler=1&modes=1', ordi);
  await capture('mg-structures-fiche', '?entite=mode.mg.structures&panneau=fiche', ordi);
  await capture('cliniques-par-mode', '?entite=cliniques&isoler=1&modes=1', ordi);
  await capture('pharmacies-par-mode', '?entite=agg_pharma&isoler=1&modes=1', ordi);
  await capture('ms-par-mode', '?entite=ms&isoler=1&modes=1', ordi);
  await capture('mg-fiche', '?entite=mg&panneau=fiche', ordi);
  await capture('ch-fiche', '?entite=ch&panneau=fiche', ordi);
  await capture('chu-par-mode', '?entite=chu_chr&isoler=1&modes=1', ordi);
  await capture('chu-migac-fiche', '?entite=mode.chu_chr.migac&panneau=fiche', ordi);
  await capture('autres-ps-fiche-lacune', '?entite=autres_ps&panneau=fiche', ordi);
  await capture('mg-par-mode-telephone', '?entite=mg&isoler=1&modes=1', { ...devices['iPhone 13'] });
} finally {
  await navigateur.close();
  serveur.close();
}
if (erreurs.length) { console.error(erreurs.join('\n')); process.exitCode = 1; }
