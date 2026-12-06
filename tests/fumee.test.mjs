// Test de fumée dans un vrai navigateur (Playwright + Chromium), si disponibles :
// la page se charge depuis un serveur local, ne fait aucune requête hors de son
// origine, n'écrit aucune erreur en console, et chaque réglage et interaction
// de l'inventaire (§ 3) fonctionne.
//
// Playwright n'est pas une dépendance du dépôt : le test est sauté s'il n'est
// pas installé sur la machine.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { creerServeur, PREFIXE } from '../outils/serveur.mjs';

let chromium = null;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { /* absent */ }

test('fumée : chargement et interactions de l’inventaire § 3', { skip: chromium ? false : 'Playwright non disponible', timeout: 180000 }, async t => {
  let navigateur;
  try { navigateur = await chromium.launch(); } catch (e) { t.skip('Chromium non disponible : ' + e.message.split('\n')[0]); return; }
  const serveur = creerServeur();
  await new Promise(r => serveur.listen(0, '127.0.0.1', r));
  const origine = `http://127.0.0.1:${serveur.address().port}`;
  const horsOrigine = [], erreurs = [];
  try {
    const page = await (await navigateur.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
    page.on('request', r => { if (!r.url().startsWith(origine + '/') && !r.url().startsWith('data:')) horsOrigine.push(r.url()); });
    page.on('pageerror', e => erreurs.push('pageerror : ' + e.message));
    page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') erreurs.push(`console.${m.type()} : ${m.text()}`); });
    await page.route(url => !url.href.startsWith(origine + '/'), route => route.abort());

    const puce = nom => page.getByRole('button', { name: nom, exact: true });
    const enfonce = async nom => (await puce(nom).getAttribute('aria-pressed')) === 'true';
    const noeud = id => page.locator(`[data-noeud="${id}"]`);
    const indicateur = libelle => page.locator('.hf-indicateur', { hasText: libelle }).locator('.valeur');
    const groupeTransforme = page.locator('.hf-diagramme svg > g');
    const liens = page.locator('.hf-diagramme svg > g > g:nth-of-type(1) path');
    const montantsFlux = page.locator('.hf-diagramme svg > g > g:nth-of-type(5) text');
    const fenetre = page.getByRole('dialog');
    const attributs = (loc, nom) => loc.evaluateAll((els, a) => els.map(e => e.getAttribute(a)), nom);
    const transformation = async () => {
      const m = (await groupeTransforme.getAttribute('transform')).match(/translate\(([-\d.e]+),([-\d.e]+)\) scale\(([-\d.e]+)\)/);
      return { px: +m[1], py: +m[2], z: +m[3] };
    };

    await t.test('chargement', async () => {
      const reponse = await page.goto(origine + PREFIXE);
      assert.equal(reponse.status(), 200);
      await page.waitForSelector('[data-noeud]', { timeout: 30000 });
      assert.equal(await page.title(), 'Les flux financiers de la santé en France');
      assert.equal(await page.locator('html').getAttribute('lang'), 'fr');
      assert.ok(await liens.count() > 20);
      assert.equal(await page.locator('.hf-indicateur').count(), 5);
      assert.match(await indicateur('CSBM 2023').textContent(), /249\s*Md€/);
      assert.match(await indicateur('Importations').textContent(), /≈ 26\s*Md€/);
      assert.match(await page.locator('.hf-indicateur', { hasText: 'Importations' }).textContent(), /Estimation : 17 à 37\s*Md€/);
      const pied = await page.locator('.hf-pied').textContent();
      assert.match(pied, /Raphaël Veil/);
      assert.match(pied, /Version \d+\.\d+\.\d+/);
      assert.match(pied, /Prototype : chiffres en cours de fiabilisation/);
      // polices embarquées réellement utilisées
      assert.ok(await page.evaluate(() => document.fonts.check("12px 'Public Sans'") && document.fonts.check("700 12px 'Spectral'")));
    });

    await t.test('profils complets : aucun nœud d’écart de répartition', async () => {
      assert.equal(await noeud('ecart_non_reparti').count(), 0);
      assert.equal(await noeud('ecart_excedent').count(), 0);
    });

    await t.test('année', async () => {
      await puce('2021').click();
      assert.ok(await enfonce('2021'));
      assert.match(await indicateur('CSBM 2021').textContent(), /227\s*Md€/);
      await puce('2023').click();
      assert.match(await indicateur('CSBM 2023').textContent(), /249\s*Md€/);
    });

    await t.test('style', async () => {
      await puce('Éditorial').click();
      assert.equal(await page.locator('.hf-root').getAttribute('data-style'), 'editorial');
      await puce('Sobre').click();
      assert.equal(await page.locator('.hf-root').getAttribute('data-style'), 'sobre');
    });

    await t.test('périmètre, bandeau et filtres inactifs', async () => {
      assert.equal(await page.locator('.hf-bandeau').count(), 0);
      await puce('ONDAM').click();
      assert.match(await page.locator('.hf-bandeau').textContent(), /ONDAM/);
      assert.match(await page.locator('.hf-diagramme').textContent(), /SOUS-OBJECTIFS ONDAM/);
      assert.ok(await puce('AMC').isDisabled(), 'filtre financeur inactif en ONDAM');
      assert.ok(await puce('Salaires').isDisabled(), 'filtre destination inactif hors CSBM');
      assert.ok(await puce('Destinations').isDisabled(), 'détails inactifs hors CSBM');
      await puce('DCSi').click();
      assert.match(await page.locator('.hf-bandeau').textContent(), /325\s*Md€ en 2023/);
      assert.ok(!(await puce('AMC').isDisabled()), 'filtre financeur actif en DCSi');
      assert.ok(await puce('Salaires').isDisabled(), 'filtre destination inactif en DCSi');
      await puce('2021').click();
      assert.match(await page.locator('.hf-bandeau').textContent(), /308\s*Md€ en 2021/, 'montant du bandeau DCSi selon l’année');
      await puce('2023').click();
      await puce('CSBM').click();
      assert.equal(await page.locator('.hf-bandeau').count(), 0);
      assert.ok(!(await puce('Salaires').isDisabled()));
    });

    await t.test('couleurs des flux', async () => {
      const distinctes = async () => new Set(await attributs(liens, 'stroke')).size;
      const neutre = await distinctes();
      await puce('Amont').click();
      const amont = await distinctes();
      await puce('Aval').click();
      const aval = await distinctes();
      await puce('Neutre').click();
      assert.ok(neutre <= 2 && amont > 4 && aval > 4, `neutre ${neutre}, amont ${amont}, aval ${aval}`);
    });

    await t.test('détails', async () => {
      await puce('Financeurs').click();
      assert.equal(await noeud('amo').count(), 1);
      await puce('Offreurs de soins').click();
      assert.equal(await noeud('dentistes').count(), 1);
      await puce('Destinations').click();
      assert.equal(await noeud('sal_med_hosp').count(), 1);
      for (const n of ['Financeurs', 'Offreurs de soins', 'Destinations']) await puce(n).click();
      assert.equal(await noeud('secu').count(), 1);
      assert.equal(await noeud('agg_med').count(), 1);
    });

    await t.test('filtres financeur et destination', async () => {
      const minimum = async () => Math.min(...(await attributs(liens, 'stroke-opacity')).map(Number));
      const avant = await minimum();
      await puce('AMC').click();
      assert.ok(await minimum() < avant, 'flux des autres financeurs estompés');
      await puce('Tous').first().click();
      await puce('Revenus libéraux').click();
      assert.ok(await minimum() < avant, 'flux des autres familles estompés');
      await puce('Tous').nth(1).click();
      assert.equal(await minimum(), avant);
    });

    await t.test('profession', async () => {
      assert.equal(await montantsFlux.count(), 0);
      await page.getByLabel('Profession').selectOption({ index: 1 });
      assert.ok(await montantsFlux.count() > 0, 'montants des flux de la profession');
      await page.getByLabel('Profession').selectOption('');
      assert.equal(await montantsFlux.count(), 0);
    });

    await t.test('réinitialiser (sauf année et style)', async () => {
      await puce('2022').click(); await puce('Éditorial').click(); await puce('Amont').click();
      await puce('Offreurs de soins').click(); await puce('AMC').click(); await puce('DCSi').click();
      await page.getByRole('button', { name: /Réinitialiser/ }).click();
      assert.ok(await enfonce('CSBM') && await enfonce('Neutre') && !(await enfonce('Offreurs de soins')));
      assert.ok(await enfonce('2022') && await enfonce('Éditorial'));
      await puce('2023').click(); await puce('Sobre').click();
    });

    await t.test('survol : flux à la couleur du nœud, infobulle et montants des flux', async () => {
      const couleurNoeud = await noeud('agg_es_pub').locator('rect').first().getAttribute('fill');
      assert.ok(!(await attributs(liens, 'stroke')).includes(couleurNoeud));
      await noeud('agg_es_pub').hover();
      assert.ok((await attributs(liens, 'stroke')).filter(c => c === couleurNoeud).length > 3, 'flux du nœud survolé à sa couleur');
      const bulle = page.locator('.hf-infobulle');
      await bulle.waitFor();
      assert.match(await bulle.textContent(), /Établissements publics.*Md€.*% de la CSBM/s);
      assert.ok(await montantsFlux.count() > 0);
      await page.mouse.move(5, 5);
      await bulle.waitFor({ state: 'detached' });
    });

    await t.test('fiche : ouverture au clic, fermeture par Échap et par le bouton', async () => {
      await noeud('agg_es_pub').click();
      await fenetre.waitFor();
      const texte = await fenetre.textContent();
      assert.match(texte, /Établissements publics/);
      assert.match(texte, /Montant · CSBM 2023/);
      assert.match(texte, /Part de la CSBM/);
      assert.match(texte, /Estimation|Officiel|Calculé/);
      assert.ok(await fenetre.locator('a[href^="https://"]').count() > 0, 'liens vers les sources');
      await page.keyboard.press('Escape');
      await fenetre.waitFor({ state: 'detached' });
      await puce('ONDAM').click();
      await noeud('agg_es_pub').click();
      assert.match(await fenetre.textContent(), /Montant · ONDAM 2023.*Part de l'ONDAM/s);
      await page.getByRole('button', { name: 'Fermer la fiche' }).click();
      await fenetre.waitFor({ state: 'detached' });
      await puce('CSBM').click();
    });

    await t.test('molette : zoom borné de 0,4 à 4', async () => {
      const boite = await page.locator('.hf-diagramme').boundingBox();
      await page.mouse.move(boite.x + boite.width / 2, boite.y + boite.height / 2);
      for (let i = 0; i < 30; i++) await page.mouse.wheel(0, -100);
      await page.waitForTimeout(100);
      assert.equal((await transformation()).z, 4);
      for (let i = 0; i < 40; i++) await page.mouse.wheel(0, 100);
      await page.waitForTimeout(100);
      assert.equal((await transformation()).z, 0.4);
      await page.getByRole('button', { name: /Réinitialiser/ }).click();
      assert.equal((await transformation()).z, 1);
    });

    await t.test('glisser le fond : déplacement', async () => {
      const boite = await page.locator('.hf-diagramme').boundingBox();
      await page.mouse.move(boite.x + 30, boite.y + 40);
      await page.mouse.down();
      await page.mouse.move(boite.x + 130, boite.y + 90, { steps: 5 });
      await page.mouse.up();
      const { px, py } = await transformation();
      assert.ok(Math.abs(px - 100) < 1 && Math.abs(py - 50) < 1, `translation ${px}, ${py}`);
      await page.getByRole('button', { name: /Réinitialiser/ }).click();
    });

    await t.test('glisser un nœud : déplacement vertical, sans ouvrir la fiche', async () => {
      const rect = noeud('agg_med').locator('rect').first();
      const y0 = +(await rect.getAttribute('y'));
      const boite = await rect.boundingBox();
      await page.mouse.move(boite.x + boite.width / 2, boite.y + boite.height / 2);
      await page.mouse.down();
      await page.mouse.move(boite.x + boite.width / 2, boite.y + boite.height / 2 + 60, { steps: 6 });
      await page.mouse.up();
      const y1 = +(await rect.getAttribute('y'));
      assert.ok(Math.abs(y1 - y0 - 60) < 2, `y ${y0} → ${y1}`);
      assert.equal(await fenetre.count(), 0);
      await page.getByRole('button', { name: /Réinitialiser/ }).click();
    });

    await t.test('fiche d’une destination estimée (fourchette) et panneau « Limites »', async () => {
      await noeud('agg_prelev').click();
      assert.match(await fenetre.locator('.chiffre-fourchette').textContent(), /^Estimation : \d+ à \d+\s*Md€$/);
      await page.keyboard.press('Escape');
      await fenetre.waitFor({ state: 'detached' });
      await page.getByRole('button', { name: 'Limites', exact: true }).click();
      assert.match(await fenetre.textContent(), /Limites de cette version/);
      await page.keyboard.press('Escape');
      await fenetre.waitFor({ state: 'detached' });
    });

    await t.test('aucune requête hors origine, aucune erreur en console', () => {
      assert.deepEqual(horsOrigine, []);
      assert.deepEqual(erreurs, []);
    });
  } finally {
    await navigateur.close();
    serveur.close();
  }
});
