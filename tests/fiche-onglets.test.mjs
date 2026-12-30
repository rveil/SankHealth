// Version 0.71.0 : la fiche se range en quatre onglets (Essentiel, Évolution,
// Détail, Sources), motif ARIA « tablist ». Un onglet n'apparaît que s'il a un
// contenu ; l'onglet choisi reste ouvert d'une fiche à l'autre ; plus de
// « Zoomer » ni de « Retour » ; l'impression est une icône à côté de la croix.

import test from 'node:test';
import assert from 'node:assert/strict';
import { SAUT, demarrer, ouvrir, dessinAJour, debordement } from './navigateur.mjs';

const ORDRE = ['essentiel', 'evolution', 'detail', 'effectifs', 'sources'];

test('fiche en onglets : clavier, onglets vides absents, onglet gardé d’une fiche à l’autre, à l’ordinateur et au téléphone', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      const { page, journal, contexte } = await ouvrir(env, { viewport: { width: w, height: h } });
      await page.goto(env.adresse + '?entite=agg_med');
      const panneau = page.locator('.hf-panneau');
      await panneau.waitFor();
      if (await page.getByRole('button', { name: 'Déplier la fiche' }).count()) await page.getByRole('button', { name: 'Déplier la fiche' }).click();
      const liste = panneau.getByRole('tablist', { name: 'Rubriques de la fiche' });
      await liste.waitFor();
      const onglets = liste.getByRole('tab');
      assert.deepEqual((await onglets.allTextContents()).map(x => x.replace(/ \(.*\)$/, '')) /* pictogrammes : « (courbe et tableau) » */, ['Essentiel', 'Évolution', 'Détail', 'Effectifs', 'Sources']);
      // un seul onglet sélectionné, un seul panneau visible, relié à son onglet
      const etat = () => page.evaluate(() => ({
        choisi: [...document.querySelectorAll('.hf-panneau [role="tab"]')].filter(o => o.getAttribute('aria-selected') === 'true').map(o => o.dataset.onglet),
        visibles: [...document.querySelectorAll('.hf-panneau [role="tabpanel"]')].filter(p => !p.hidden).map(p => p.dataset.ongletPanneau),
        tabindex: [...document.querySelectorAll('.hf-panneau [role="tab"]')].map(o => o.tabIndex),
      }));
      assert.deepEqual(await etat(), { choisi: ['essentiel'], visibles: ['essentiel'], tabindex: [0, -1, -1, -1, -1] });
      assert.equal(await panneau.locator('#hf-onglet-panneau-essentiel').getAttribute('aria-labelledby'), 'hf-onglet-essentiel');
      // « Essentiel » des médecins : description propre, financement, secteurs conventionnels
      const essentiel = panneau.locator('#hf-onglet-panneau-essentiel');
      assert.match(await essentiel.textContent(), /généralistes et spécialistes/);
      assert.ok(await essentiel.locator('.hf-financeurs').isVisible(), 'qui finance');
      assert.ok(await essentiel.locator('.hf-secteurs').isVisible(), 'secteurs conventionnels');
      // clavier : flèche droite, Fin, Début, flèche gauche (boucle)
      await onglets.first().focus();
      await page.keyboard.press('ArrowRight');
      assert.deepEqual((await etat()).choisi, ['evolution']);
      assert.equal(await page.evaluate(() => document.activeElement.dataset.onglet), 'evolution', 'le focus suit');
      await page.keyboard.press('End');
      assert.deepEqual((await etat()).visibles, ['sources']);
      await page.keyboard.press('Home');
      await page.keyboard.press('ArrowLeft');
      assert.deepEqual((await etat()).choisi, ['sources'], 'la flèche gauche boucle');
      // l'onglet reste ouvert d'une fiche à l'autre
      await panneau.locator('[data-onglet="evolution"]').click();
      await dessinAJour(page);
      await page.locator('[data-noeud="agg_pharma"]').dispatchEvent('click');
      await page.waitForFunction(() => new URLSearchParams(location.search).get('entite') === 'agg_pharma');
      if (await page.getByRole('button', { name: 'Déplier la fiche' }).count()) await page.getByRole('button', { name: 'Déplier la fiche' }).click();
      await panneau.locator('[data-onglet="evolution"][aria-selected="true"]').waitFor();
      assert.ok(await panneau.locator('[data-bloc="croissance"]').isVisible(), 'croissance dans « Évolution »');
      // ni « Zoomer » ni « Retour » ; icône d'impression nommée
      assert.equal(await panneau.getByRole('button', { name: 'Zoomer' }).count(), 0);
      assert.equal(await panneau.getByRole('button', { name: /^Retour/ }).count(), 0);
      assert.ok(await panneau.getByRole('button', { name: 'Agrandir la fiche' }).isVisible());
      // chaque onglet présent a un contenu
      const vides = await page.$$eval('.hf-panneau [role="tabpanel"]', ps => ps.filter(p => !p.textContent.trim()).map(p => p.id));
      assert.deepEqual(vides, []);
      assert.equal(await debordement(page), 0);
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    }
    // nœud d'écart : sans évolution (ce n'est pas une dépense), ses onglets se réduisent
    const { page, contexte } = await ouvrir(env, { viewport: { width: 1440, height: 900 } });
    await page.goto(env.adresse + '?perimetre=ondam&entite=ecart_ondam_so_etab_depasse');
    await page.locator('.hf-panneau').waitFor();
    const ids = await page.$$eval('.hf-panneau [data-onglet-panneau]', ps => ps.map(p => p.dataset.ongletPanneau));
    assert.ok(!ids.includes('evolution'), ids.join());
    assert.deepEqual(ids, ORDRE.filter(o => ids.includes(o)), 'ordre gardé');
    await contexte.close();
  } finally { await env.fermer(); }
});
