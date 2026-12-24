// Version 0.71.0 : au téléphone, le diagramme entre dans le premier écran.
// Les tuiles (périmètres, puis reste à charge et importations) forment un
// ruban d'une ligne qui défile ; l'année et « Comparer à » sont deux listes ;
// le bandeau de la vue et la consigne partagent une seule bande, pour que le premier toucher sur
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
    // ruban : une ligne, sept tuiles (case « Professions », version 0.75.0), défilement horizontal interne, sans débordement de la page
    const ruban = await page.evaluate(() => {
      const r = document.querySelector('.hf-ruban'), tuiles = [...r.querySelectorAll('.hf-indicateur')];
      return { n: tuiles.length, lignes: new Set(tuiles.map(x => Math.round(x.getBoundingClientRect().bottom))).size, defile: r.scrollWidth > r.clientWidth, dernier: tuiles.at(-1).textContent };
    });
    // huit tuiles depuis la version 0.78.0 (case « Établissements », indicateur clé depuis la version 0.80.0)
    assert.equal(ruban.n, 8);
    assert.equal(ruban.lignes, 1, 'une seule ligne');
    assert.ok(ruban.defile, 'le ruban défile');
    // version 0.83 : « Établissements » ouvre les indicateurs clés, « Importations » les ferme
    assert.match(ruban.dernier, /Importations/, 'indicateurs clés au bout du ruban');
    assert.equal(await debordement(page), 0);
    // année et comparaison : deux listes, les puces masquées
    const annee = page.locator('#hf-annee');
    assert.ok(await annee.isVisible() && await page.locator('#hf-comparer').isVisible());
    assert.ok(!(await page.locator('.hf-annees .hf-puces').isVisible()));
    await annee.selectOption('2023');
    await page.waitForFunction(() => new URLSearchParams(location.search).get('annee') === '2023');
    // le dessin commence dans la moitié haute de l'écran (environ 580 px avant la version 0.71.0, sous la ligne de flottaison)
    const d = await page.locator('.hf-diagramme').boundingBox();
    assert.ok(d.y < 844 / 2, `haut du dessin à ${d.y} px`);
    // une seule bande : la consigne à l'arrivée, avec « Légende » et « Sources »
    assert.ok(await page.locator('.hf-consigne-texte').isVisible());
    assert.ok(await page.locator('[data-bande="legende"]').isVisible() && await page.locator('[data-bande="sources"]').isVisible());
    const reserve = await page.locator('.hf-bandes').boundingBox();
    await page.locator('[data-noeud="fam_ville"]').dispatchEvent('click');
    await page.waitForFunction(() => new URLSearchParams(location.search).get('entite') === 'fam_ville');
    // le fil d'Ariane remplace la consigne dans la même bande ; les boutons restent
    const bandeau = await page.locator('.hf-bandes').boundingBox();
    assert.equal(Math.round(bandeau.height), Math.round(reserve.height));
    assert.ok(await page.locator('.hf-bandes .hf-ariane').isVisible());
    assert.ok(!(await page.locator('.hf-consigne-texte').isVisible()));
    assert.ok(await page.locator('[data-bande="legende"]').isVisible());
    const d2 = await page.locator('.hf-diagramme').boundingBox();
    assert.ok(Math.abs(d2.y - d.y) < 1, `dessin immobile (${d.y} → ${d2.y})`);
    // comparaison : limites repliées derrière « Limites ▸ »
    await page.goto(env.adresse + '?comparer=2021');
    await page.waitForSelector('.hf-comparaison');
    const limites = page.locator('#hf-comparaison-limites'), bouton = page.locator('.hf-limites-bouton');
    assert.ok(!(await limites.isVisible()), 'limites repliées');
    assert.ok(await page.locator('.hf-legende-ecart').isVisible(), 'légende des couleurs gardée');
    await bouton.click();
    assert.equal(await bouton.getAttribute('aria-expanded'), 'true');
    assert.match(await limites.textContent(), /euros courants/);
    assert.deepEqual(journal.erreurs, []);
    await contexte.close();
    // ordinateur : ni ruban visible, ni liste de l'année ; la consigne a sa propre bande
    const o = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
    await o.page.goto(env.adresse);
    await o.page.waitForSelector('[data-noeud]');
    assert.ok(!(await o.page.locator('#hf-annee').isVisible()));
    assert.ok(await o.page.locator('.hf-annees .hf-puces').isVisible());
    assert.ok(await o.page.locator('.hf-consigne-texte').isVisible(), 'bande de consigne à part, au-dessus du dessin');
    await o.page.goto(env.adresse + '?comparer=2021');
    await o.page.waitForSelector('.hf-comparaison');
    assert.ok(await o.page.locator('#hf-comparaison-limites').isVisible() && !(await o.page.locator('.hf-limites-bouton').isVisible()), 'limites dépliées à l’ordinateur');
    await o.contexte.close();
  } finally { await env.fermer(); }
});
