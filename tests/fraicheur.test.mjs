// Version 0.99.3 (défaut signalé par l'auteur) : après une publication, une page gardée par le navigateur mélangeait
// l'ancienne mise en forme et le nouveau numéro de version. Chaque page demande ses fichiers sous sa version, et se
// recharge une fois si une version plus récente est en ligne.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { RACINE, lireTexte, lireJson } from './aides.mjs';
import { PAGES, versionner, modulesDe } from '../outils/versionner-pages.mjs';
import { aRecharger } from '../src/fraicheur.js';
import { SAUT, playwright } from './navigateur.mjs';

const VERSION = lireJson('data/site.json').version;

test('chaque page porte la version du site, sur ses styles, ses modules et sa carte d’import', () => {
  assert.equal(PAGES.length, 12);
  for (const p of PAGES) {
    const html = lireTexte(p);
    assert.equal(versionner(html, VERSION), html, `${p} : lancer node outils/versionner-pages.mjs`);
    for (const [, u] of html.matchAll(/(?:src|href)="((?:src|assets|vendor)\/[^"]+\.(?:js|css)[^"]*)"/g)) assert.ok(u.endsWith('?v=' + VERSION), `${p} : ${u}`);
    const imports = JSON.parse(/<script type="importmap">([\s\S]*?)<\/script>/.exec(html)[1]).imports;
    for (const m of modulesDe(p === 'index.html' ? 'src/main.js' : 'src/documentation/page.js')) if (!/\/(main|page)\.js$/.test(m)) assert.equal(imports['./' + m], `./${m}?v=${VERSION}`, p);
    assert.ok(html.indexOf('importmap') < html.indexOf('<script type="module"'), `${p} : carte d’import avant les modules`);
  }
  assert.equal(versionner(versionner(lireTexte('guide.html'), '9.9.9'), VERSION), lireTexte('guide.html'), 'une version remplace l’autre');
});

test('rechargement : seulement si une autre version est en ligne, une seule fois', () => {
  assert.equal(aRecharger('1.0', '1.1', null), true);
  assert.equal(aRecharger('1.1', '1.1', null), false);
  assert.equal(aRecharger('1.0', '1.1', '1.1'), false, 'déjà tenté');
  assert.equal(aRecharger('1.0', '1.2', '1.1'), true, 'version suivante');
  assert.equal(aRecharger(undefined, '1.1', null), false);
});

// Serveur qui garde ses fichiers dix minutes, comme GitHub Pages, et dont on change la version.
function serveurAvecCache() {
  const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
  const etat = { version: '1.0.0', html: null, pages: 0 };
  const serveur = http.createServer((req, res) => {
    const f = new URL(req.url, 'http://x').pathname.slice(1) || 'index.html', ext = path.extname(f), v = etat.version;
    let corps;
    try { corps = fs.readFileSync(path.join(RACINE, f)); } catch { res.writeHead(404); return res.end(); }
    if (ext === '.html') { etat.pages++; corps = String(corps).replaceAll(VERSION, etat.html || v); }
    if (f === 'data/site.json') corps = String(corps).replaceAll(VERSION, v);
    if (f === 'assets/documentation.css' || f === 'assets/styles.css') corps = corps + `\n:root { --essai: "${v}"; }`;
    res.writeHead(200, { 'Content-Type': TYPES[ext] || 'application/octet-stream', 'Cache-Control': 'max-age=600' });
    res.end(corps);
  });
  return { etat, serveur };
}

test('après une publication : page, mise en forme et numéro de la même version, sans rechargement en boucle', { skip: SAUT, timeout: 120000 }, async t => {
  let navigateur;
  try { navigateur = await playwright.chromium.launch(); } catch (e) { t.skip('Chromium non disponible : ' + e.message.split('\n')[0]); return; }
  const { etat, serveur } = serveurAvecCache();
  await new Promise(r => serveur.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${serveur.address().port}/`;
  try {
    const contexte = await navigateur.newContext(), page = await contexte.newPage();
    const lire = () => page.evaluate(() => [document.querySelector('meta[name="version-site"]').content, getComputedStyle(document.documentElement).getPropertyValue('--essai').trim().replace(/"/g, ''), (document.querySelector('.doc-pied, .hf-pied') || {}).textContent.match(/ersion (\d+\.\d+\.\d+)/)?.[1]]);
    const pret = v => page.waitForFunction(x => document.querySelector('meta[name="version-site"]').content === x && (document.documentElement.dataset.charge === 'oui' || document.querySelector('.hf-diagramme [data-noeud]')), v, { timeout: 30000 });
    for (const adresse of ['guide.html', 'versions.html#versions-contenu', '?entite=agg_med']) {
      etat.version = '1.0.0'; etat.html = null;
      await contexte.clearCookies();
      const avant = '1.0.' + adresse.length;
      etat.version = avant;
      await page.goto(base + adresse);
      await pret(avant);
      assert.deepEqual(await lire(), [avant, avant, avant], adresse);
      // publication, puis nouvelle visite : la page gardée se remplace d'elle-même, à la même adresse
      etat.version = '2.0.' + adresse.length;
      await page.goto('about:blank');
      await page.goto(base + adresse);
      await pret(etat.version);
      assert.deepEqual(await lire(), [etat.version, etat.version, etat.version], adresse);
      assert.equal(page.url(), base + adresse, 'adresse gardée');
    }
    // page restée en retard sur le serveur (publication en cours) : un seul rechargement, la page reste utilisable
    etat.version = '3.0.0'; etat.html = '2.9.0'; etat.pages = 0;
    const autre = await (await navigateur.newContext()).newPage();
    await autre.goto(base + 'lisez-moi.html');
    await autre.waitForTimeout(2500);
    assert.equal(etat.pages, 2, 'une demande, un rechargement');
    assert.equal(await autre.locator('.doc-bande h1').isVisible(), true);
  } finally { await navigateur.close(); serveur.close(); }
});
