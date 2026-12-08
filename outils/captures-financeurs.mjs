// Captures d'écran des niveaux de la colonne des financeurs (version 0.26.0),
// pour la revue : zoom sur la Sécurité sociale (groupes de régimes), sur les
// régimes spéciaux (fiche d'un régime), sur les régimes agricoles, sur l'État
// et les collectivités (AME), sur les organismes complémentaires (familles),
// fenêtre « i » des financeurs ; à 1440, 1280 et 1024 px et au téléphone.
// Échelle 2. Nécessite Playwright et Chromium (non fournis par le dépôt).
//
// Usage : node outils/captures-financeurs.mjs [dossier=docs/captures/financeurs]

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { creerServeur, PREFIXE } from './serveur.mjs';

const [dossier = 'docs/captures/financeurs'] = process.argv.slice(2);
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
    await capture(`${largeur}-1-securite-sociale`, '?entite=secu&isoler=1', ecran(largeur));
    await capture(`${largeur}-2-regimes-speciaux-fiche`, '?entite=amo_rs&isoler=1&selection=amo_rs_sncf', ecran(largeur));
    await capture(`${largeur}-3-complementaires`, '?entite=amc&isoler=1', ecran(largeur));
  }
  await capture('1440-8-regime-general-atmp', '?entite=amo_rg&isoler=1&selection=amo_rg_atmp', ecran(1440));
  await capture('1024-8-regime-general-atmp', '?entite=amo_rg&isoler=1', ecran(1024));
  await capture('telephone-4-regime-general', '?entite=amo_rg&isoler=1', telephone);
  await capture('1440-9-institutions-prevoyance', '?entite=amc_ip&isoler=1&selection=amc_ip_malakoff', ecran(1440));
  await capture('1024-9-institutions-prevoyance', '?entite=amc_ip&isoler=1', ecran(1024));
  await capture('telephone-5-mutuelles', '?entite=amc_mutuelles&isoler=1', telephone);
  await capture('1440-4-msa', '?entite=amo_msa&isoler=1&selection=amo_msa_exploitants', ecran(1440));
  await capture('1440-5-etat-ame', '?entite=etat&isoler=1&selection=etat_ame', ecran(1440));
  await capture('1440-6-fenetre-financeurs', '?panneau=colonne-financeurs', ecran(1440), p => p.locator('.hf-colonne').waitFor());
  await capture('1440-7-editorial-regimes-speciaux', '?entite=amo_rs&isoler=1&style=editorial', ecran(1440));
  await capture('telephone-1-securite-sociale', '?entite=secu&isoler=1', telephone);
  await capture('telephone-2-regimes-speciaux', '?entite=amo_rs&isoler=1', telephone);
  await capture('telephone-3-fiche-ame', '?entite=etat&isoler=1&selection=etat_ame', telephone, async p => {
    await p.locator('.hf-deplier').click();
  });
} finally {
  await navigateur.close();
  serveur.close();
}
if (erreurs.length) { console.error(erreurs.join('\n')); process.exitCode = 1; }
