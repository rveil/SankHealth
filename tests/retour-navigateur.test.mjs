// Bouton Retour du navigateur et fenêtres (version 0.95, décision de l'auteur) : Retour ferme la fenêtre ouverte et garde
// la vue ; la refermer par sa croix ou par Échap ne laisse pas d'entrée d'historique en trop.

import test from 'node:test';
import assert from 'node:assert/strict';
import { SAUT, demarrer } from './navigateur.mjs';

test('Retour ferme la fenêtre, puis remonte aux vues ; Échap et les liens d’une fenêtre laissent un historique juste ; démo : année d’avant rendue', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const page = await (await env.navigateur.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' })).newPage();
    const erreurs = [];
    page.on('pageerror', e => erreurs.push(e.message));
    const adresse = q => page.waitForFunction(x => location.search === x, q, { timeout: 5000 });
    const explorer = async () => { await page.getByRole('button', { name: 'Explorer', exact: true }).click(); await page.waitForFunction(() => /panneau=explorer/.test(location.search)); };
    await page.goto(env.adresse); await page.locator('[data-noeud]').first().waitFor();
    await page.goto(env.adresse + '?entite=agg_med'); await page.locator('#hf-panneau-fiche').waitFor();
    await explorer(); await page.goBack(); await adresse('?entite=agg_med');
    assert.equal(await page.getByRole('dialog').count(), 0, 'fenêtre fermée');
    assert.equal(await page.locator('#hf-panneau-fiche').count(), 1, 'vue gardée');
    // fermée par Échap : l'entrée de la fenêtre est retirée, Retour va à la vue précédente
    await explorer(); await page.keyboard.press('Escape'); await adresse('?entite=agg_med');
    await page.goBack(); await adresse('');
    // d'une fenêtre à un bloc : Retour revient à la vue d'avant, sans rouvrir la fenêtre
    await page.goForward(); await adresse('?entite=agg_med');
    await explorer();
    await page.locator('#hf-explorer-champ, .hf-fenetre input[type="search"], .hf-fenetre input[type="text"]').first().fill('dentistes');
    await page.locator('.hf-explorer-ligne [data-entite="dentistes"]').first().click();
    await page.waitForFunction(() => /entite=dentistes/.test(location.search) && !/panneau/.test(location.search));
    await page.goBack(); await adresse('?entite=agg_med');
    // démo : « Pathologies » impose 2024 ; l'étape suivante retrouve 2025
    await page.goto(env.adresse + '?parcours=demo&etape=7'); await page.locator('[data-noeud]').first().waitFor();
    await page.keyboard.press('ArrowRight'); await page.waitForFunction(() => /pathologies/.test(location.search));
    await page.keyboard.press('ArrowRight'); await page.waitForFunction(() => /professions/.test(location.search));
    assert.doesNotMatch(await page.evaluate(() => location.search), /annee=/);
    assert.deepEqual(erreurs, []);
  } finally { await env.fermer(); }
});
