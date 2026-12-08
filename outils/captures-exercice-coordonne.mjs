// Captures d'écran des structures d'exercice coordonné (version 0.31.0), pour
// la revue : vue d'ensemble, zoom sur la famille (cinq membres), fiches de la
// famille (totaux publiés) et des maisons de santé (repères hors champ),
// fenêtre « i » des offreurs, vue ONDAM (fiche du poste) ; à 1440, 1280 et 1024 px
// et au téléphone.
// Échelle 2. Nécessite Playwright et Chromium (non fournis par le dépôt).
//
// Usage : node outils/captures-exercice-coordonne.mjs [dossier=docs/captures/exercice-coordonne]

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { creerServeur, PREFIXE } from './serveur.mjs';

const [dossier = 'docs/captures/exercice-coordonne'] = process.argv.slice(2);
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
    await capture(`${largeur}-1-vue-ensemble`, '', ecran(largeur));
    await capture(`${largeur}-2-zoom-famille`, '?entite=agg_exercice_coordonne&isoler=1&detailler=1', ecran(largeur));
    await capture(`${largeur}-3-fiche-maisons-de-sante`, '?entite=agg_exercice_coordonne&isoler=1&detailler=1&selection=msp&annee=2022', ecran(largeur));
  }
  await capture('1440-4-fiche-famille-reperes', '?entite=agg_exercice_coordonne', ecran(1440), async p => {
    await p.locator('.hf-reperes').scrollIntoViewIfNeeded();
  });
  await capture('1440-5-fiche-centres-dentaires', '?entite=agg_exercice_coordonne&isoler=1&detailler=1&selection=cds_dentaires', ecran(1440), async p => {
    await p.locator('.hf-reperes').scrollIntoViewIfNeeded();
  });
  await capture('1440-6-filtre-profession', '?profession=exercice_coordonne', ecran(1440));
  // vue ONDAM (version 0.36.1) : accords aux montants dus, écart pris sur le poste non rapproché
  for (const largeur of [1440, 1024]) await capture(`${largeur}-11-ondam-fiche-structures`, '?perimetre=ondam&entite=agg_exercice_coordonne', ecran(largeur));
  await capture('telephone-5-ondam', '?perimetre=ondam&entite=agg_exercice_coordonne', telephone);
  await capture('1440-7-editorial-zoom', '?entite=agg_exercice_coordonne&isoler=1&detailler=1&style=editorial', ecran(1440));
  await capture('1440-8-medecins-par-mode', '?entite=mg&isoler=1&modes=1', ecran(1440));
  for (const largeur of [1440, 1024]) await capture(`${largeur}-9-centres-medicaux-par-mode`, '?entite=cds_medicaux&isoler=1&modes=1', ecran(largeur));
  await capture('1440-10-infirmiers-par-mode', '?entite=ide&isoler=1&modes=1&selection=mode.ide.contrats', ecran(1440));
  await capture('telephone-4-centres-dentaires-par-mode', '?entite=cds_dentaires&isoler=1&modes=1', telephone);
  await capture('telephone-1-vue-ensemble', '', telephone);
  await capture('telephone-2-zoom-famille', '?entite=agg_exercice_coordonne&isoler=1&detailler=1', telephone);
  await capture('telephone-3-fiche-maisons-de-sante', '?entite=msp', telephone, async p => {
    await p.locator('.hf-deplier').click();
  });
} finally {
  await navigateur.close();
  serveur.close();
}
if (erreurs.length) { console.error(erreurs.join('\n')); process.exitCode = 1; }
