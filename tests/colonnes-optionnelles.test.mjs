// Version 0.71.0 : les colonnes optionnelles (modes de rémunération,
// intermédiaires) et leur en-tête sont masqués quand la vue ne s'y prête pas ;
// leur en-tête à chevron apparaît de lui-même dans les vues où elles sont
// disponibles. La place libérée revient aux libellés ; le titre d'une colonne
// détaillée retrouve la mention « détaillé » à côté de son chevron.

import test from 'node:test';
import assert from 'node:assert/strict';
import { SAUT, demarrer, ouvrir } from './navigateur.mjs';

test('colonnes optionnelles masquées, en-têtes à la demande, mention « détaillé »', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal, contexte } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
    const entetes = () => page.$$eval('[data-entete]', l => l.map(e => e.dataset.entete));
    const mentions = () => page.$$eval('[data-detaille]', l => l.map(e => e.dataset.detaille));
    // vue d'ensemble : ni en-tête optionnel, ni mention
    await page.goto(env.adresse);
    await page.waitForSelector('[data-noeud]');
    assert.deepEqual(await entetes(), []);
    assert.deepEqual(await mentions(), []);
    // colonnes détaillées : la mention « détaillé » à côté du chevron des trois titres
    // (version 0.80.0 : « off2 », troisième cran des offreurs, celui des types ; mesuré à 1 920 px, la colonne
    // de la fiche étant réservée dès 1 024 px)
    await page.setViewportSize({ width: 1920, height: 1000 });
    await page.goto(env.adresse + '?detail=fin,off2,dest');
    await page.waitForSelector('[data-noeud]');
    assert.deepEqual(await mentions(), ['fin', 'off', 'dest']);
    // la place des intermédiaires revient aux libellés des offreurs : un nom long tient en entier
    const libelles = await page.$$eval('.hf-diagramme svg text', l => l.map(t => t.textContent));
    assert.ok(libelles.includes('Privé non lucratif aux tarifs publics hors centres de lutte contre le cancer'), 'libellé long en entier');
    await page.setViewportSize({ width: 1440, height: 900 });
    // un offreur qui a des modes et dont les flux passent par des intermédiaires : les deux en-têtes apparaissent
    await page.goto(env.adresse + '?entite=agg_pharma');
    await page.waitForSelector('[data-entete="intermediaires"]');
    assert.deepEqual((await entetes()).sort(), ['intermediaires', 'modes']);
    // zoom sur les médecins généralistes : l'en-tête « Modes » à chevron, la colonne à la demande
    await page.goto(env.adresse + '?entite=mg&isoler=1');
    await page.waitForSelector('[data-entete="modes"][role="button"]');
    await page.locator('[data-entete="modes"]').click();
    await page.waitForSelector('[data-col="0.5"]');
    assert.equal(await page.locator('[data-entete="modes"]').getAttribute('aria-pressed'), 'true');
    assert.deepEqual(journal.erreurs, []);
    await contexte.close();
  } finally { await env.fermer(); }
});
