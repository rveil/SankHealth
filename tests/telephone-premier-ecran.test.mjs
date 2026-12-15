// Version 0.71.0 : au téléphone, le diagramme entre dans le premier écran.
// Les tuiles (périmètres, puis reste à charge et importations) forment un
// ruban d'une ligne qui défile ; l'année et « Comparer à » sont deux listes ;
// la place du bandeau de la vue est réservée, pour que le premier toucher sur
// un bloc ne déplace pas le dessin. Au-delà de 767 px, rien ne change.

import test from 'node:test';
import assert from 'node:assert/strict';
import { SAUT, demarrer, ouvrir, debordement } from './navigateur.mjs';

test('téléphone : ruban des tuiles, listes de l’année, dessin dans le premier écran, bandeau réservé', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal, contexte } = await ouvrir(env, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, volet: 'replie' });
    await page.goto(env.adresse);
    await page.waitForSelector('[data-noeud]');
    // ruban : une ligne, six tuiles, défilement horizontal interne, sans débordement de la page
    const ruban = await page.evaluate(() => {
      const r = document.querySelector('.hf-ruban'), tuiles = [...r.querySelectorAll('.hf-indicateur')];
      return { n: tuiles.length, lignes: new Set(tuiles.map(x => Math.round(x.getBoundingClientRect().top))).size, defile: r.scrollWidth > r.clientWidth, dernier: tuiles.at(-1).textContent };
    });
    assert.equal(ruban.n, 6);
    assert.equal(ruban.lignes, 1, 'une seule ligne');
    assert.ok(ruban.defile, 'le ruban défile');
    assert.match(ruban.dernier, /Importations/, 'reste à charge et importations au bout du ruban');
    assert.equal(await debordement(page), 0);
    // année et comparaison : deux listes, les puces masquées
    const annee = page.locator('#hf-annee');
    assert.ok(await annee.isVisible() && await page.locator('#hf-comparer').isVisible());
    assert.ok(!(await page.locator('.hf-annees .hf-puces').isVisible()));
    await annee.selectOption('2023');
    await page.waitForFunction(() => new URLSearchParams(location.search).get('annee') === '2023');
    // le dessin commence avant 55 % de la hauteur de l'écran (environ 580 px avant la version 0.71.0, sous la ligne de flottaison)
    const d = await page.locator('.hf-diagramme').boundingBox();
    assert.ok(d.y < 844 * 0.55, `haut du dessin à ${d.y} px`);
    // place du bandeau réservée : même hauteur avant et après la sélection, dessin immobile
    const reserve = await page.locator('.hf-bandeau-reserve').boundingBox();
    await page.locator('[data-noeud="agg_med"]').dispatchEvent('click');
    await page.waitForFunction(() => new URLSearchParams(location.search).get('entite') === 'agg_med');
    const bandeau = await page.locator('.hf-bandeau-vue').boundingBox();
    assert.equal(Math.round(bandeau.height), Math.round(reserve.height));
    const d2 = await page.locator('.hf-diagramme').boundingBox();
    assert.ok(Math.abs(d2.y - d.y) < 1, `dessin immobile (${d.y} → ${d2.y})`);
    assert.deepEqual(journal.erreurs, []);
    await contexte.close();
    // ordinateur : ni ruban visible, ni liste de l'année, ni place réservée
    const o = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
    await o.page.goto(env.adresse);
    await o.page.waitForSelector('[data-noeud]');
    assert.ok(!(await o.page.locator('#hf-annee').isVisible()));
    assert.ok(await o.page.locator('.hf-annees .hf-puces').isVisible());
    assert.ok(!(await o.page.locator('.hf-bandeau-reserve').isVisible()));
    await o.contexte.close();
  } finally { await env.fermer(); }
});
