// Navigation (version 0.45.0), dans un vrai navigateur : le fil d'Ariane est une
// pile. Croix de la fiche (vue d'ensemble), « Retour » (cran précédent), clic
// sur un autre nœud (bascule), clic dans le vide (un cran), Échap (même règle),
// adresse et historique, téléphone.

import test from 'node:test';
import assert from 'node:assert/strict';
import { SAUT, demarrer, ouvrir, dessinAJour, playwright } from './navigateur.mjs';

const FERMER = 'Fermer la fiche et revenir à la vue d’ensemble';

test('navigation : gestes de la pile (croix, Retour, bascule, clic dans le vide, Échap)', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie', reducedMotion: 'reduce' });
    const p = () => new URL(page.url()).searchParams;
    const panneau = page.locator('.hf-panneau');
    const titre = () => panneau.locator('#hf-fiche-titre').textContent();
    const retour = panneau.getByRole('button', { name: /^Retour à la vue précédente/ });
    const noeud = id => page.locator(`[data-noeud="${id}"]`);
    // point du fond du diagramme (hors blocs, flux, libellés, titres), en coordonnées de l'écran
    const vide = async () => {
      const pt = await page.evaluate(() => {
        const svg = document.querySelector('.hf-diagramme svg'), fond = svg.querySelector('rect'), r = svg.getBoundingClientRect();
        for (let y = r.bottom - 6; y > r.top + 30; y -= 9) for (let x = r.right - 6; x > r.left + 6; x -= 9) if (document.elementFromPoint(x, y) === fond) return { x, y };
        return null;
      });
      assert.ok(pt, 'un point du fond existe');
      return pt;
    };
    const clicVide = async () => { const c = await vide(); await page.mouse.click(c.x, c.y); };
    const attendre = fn => page.waitForFunction(fn);
    const sans = cle => attendre(`!new URLSearchParams(location.search).has('${cle}')`);
    const ariane = () => page.locator('.hf-ariane li').allTextContents();

    await t.test('« Retour » : absent sans cran précédent, nom explicite, restaure le zoom et la fiche', async () => {
      await page.goto(env.adresse + '?entite=agg_es_pub');
      await panneau.waitFor();
      assert.equal(await retour.count(), 0, 'lien partagé : aucun cran précédent');
      await noeud('agg_pharma').click();
      await sans('isoler');
      assert.match(await titre(), /Pharmacies/);
      assert.equal(await retour.count(), 0, 'bascule de la sélection : toujours aucun cran précédent');
      // zoom : le cran sélectionné est empilé
      await dessinAJour(page);
      await noeud('agg_pharma').click();
      await page.waitForURL(/isoler=1/);
      await dessinAJour(page);
      assert.equal(await retour.count(), 1);
      assert.equal(await retour.getAttribute('aria-label'), 'Retour à la vue précédente (Pharmacies / médicaments)');
      assert.equal((await retour.textContent()).trim(), '← Retour');
      // année, périmètre et filtres ne changent pas avec « Retour »
      await page.getByRole('button', { name: '2022', exact: true }).click();
      await retour.click();
      await sans('isoler');
      assert.equal(p().get('entite'), 'agg_pharma');
      assert.equal(p().get('annee'), '2022', 'l’année est gardée');
      assert.match(await titre(), /Pharmacies/);
      assert.equal(await page.evaluate(() => document.activeElement.id), 'hf-fiche-titre', 'le focus passe au titre de la fiche');
      await page.getByRole('button', { name: /^20\d\d$/ }).last().click();
      await sans('annee');
    });

    await t.test('« Retour » au clavier et par l’historique du navigateur', async () => {
      await page.goto(env.adresse);
      await page.waitForSelector('[data-noeud]');
      await noeud('agg_es_pub').click();
      await noeud('agg_es_pub').click();
      await page.waitForURL(/isoler=1/);
      await noeud('ch').click();
      await page.waitForURL(/selection=ch/);
      await retour.focus();
      await page.keyboard.press('Enter');
      await sans('selection');
      assert.match(await titre(), /^Hôpitaux publics$/);
      await retour.click();
      await sans('isoler');
      assert.equal(p().get('entite'), 'agg_es_pub');
      // le précédent du navigateur parcourt aussi ces vues
      await page.goBack();
      await page.waitForURL(/isoler=1/);
      assert.equal(p().get('selection'), null);
      await page.goBack();
      await page.waitForURL(/selection=ch/);
      assert.equal(await retour.count(), 1, 'la pile suit l’historique');
      await page.goForward();
      await page.goForward();
      await sans('isoler');
      // cran précédent = vue d'ensemble : pas de « Retour », doublon de la croix (décision de l'auteur, 0.45.2)
      assert.equal(await retour.count(), 0);
    });

    await t.test('croix de la fiche : toujours la vue d’ensemble (sélection retirée, zoom annulé)', async () => {
      await page.goto(env.adresse);
      await page.waitForSelector('[data-noeud]');
      await noeud('agg_es_pub').click();
      await noeud('agg_es_pub').click();
      await page.waitForURL(/isoler=1/);
      await noeud('ch').click();
      await page.waitForURL(/selection=ch/);
      assert.equal(await panneau.getByRole('button', { name: FERMER }).getAttribute('title'), FERMER);
      await panneau.getByRole('button', { name: FERMER }).click();
      await panneau.waitFor({ state: 'detached' });
      for (const cle of ['entite', 'isoler', 'selection', 'detailler']) assert.equal(p().get(cle), null, cle);
      assert.equal(await page.locator('.hf-ariane').count(), 0);
      // seule la croix d'une fiche de filtre retire le filtre
      await page.goto(env.adresse + '?financeur=amc');
      await panneau.waitFor();
      await panneau.getByRole('button', { name: 'Fermer la fiche et retirer le filtre' }).click();
      await panneau.waitFor({ state: 'detached' });
      assert.equal(p().get('financeur'), null);
    });

    await t.test('clic sur un autre nœud : bascule de la sélection, sans cran inutile', async () => {
      await page.goto(env.adresse);
      await page.waitForSelector('[data-noeud]');
      await noeud('agg_es_pub').click();
      await noeud('agg_pharma').click();
      await noeud('agg_med').click();
      await page.waitForURL(/entite=agg_med/);
      assert.equal(p().get('isoler'), null);
      // un seul cran, la vue d'ensemble : pas de « Retour », doublon de la croix (0.45.2)
      assert.equal(await retour.count(), 0, 'un seul cran, la vue d’ensemble');
    });

    await t.test('clic dans le vide : un cran du fil d’Ariane à chaque clic', async () => {
      await page.goto(env.adresse);
      await page.waitForSelector('[data-noeud]');
      // sélection : la fiche se ferme
      await noeud('agg_pharma').click();
      await panneau.waitFor();
      await dessinAJour(page);
      await clicVide();
      await panneau.waitFor({ state: 'detached' });
      assert.equal(p().get('entite'), null);
      // zoom, famille › type, bloc sélectionné dans le zoom
      await noeud('agg_es_pub').click();
      await noeud('agg_es_pub').click();
      await page.waitForURL(/isoler=1/);
      await noeud('ch').click();
      await noeud('ch').click();
      await page.waitForURL(/entite=ch&/);
      await dessinAJour(page);
      await noeud('ch_70_150').click();
      await page.waitForURL(/selection=ch_70_150/);
      assert.deepEqual((await ariane()).slice(0, 3), ['Vue d’ensemble', 'Hôpitaux publics', 'Centres hospitaliers']);
      // 1. le bloc sélectionné est désélectionné : on retombe sur la fiche du bloc zoomé, sans dézoomer
      await dessinAJour(page);
      await clicVide();
      await sans('selection');
      assert.equal(p().get('entite'), 'ch');
      assert.match(await titre(), /^Centres hospitaliers$/);
      // 2. fiche du bloc zoomé : dézoom d'un niveau, avec la fiche du niveau au-dessus
      await dessinAJour(page);
      await clicVide();
      await page.waitForURL(/entite=agg_es_pub&/);
      assert.equal(p().get('selection'), null);
      assert.match(await titre(), /^Hôpitaux publics$/);
      // 3. au sommet : la vue d'ensemble
      await dessinAJour(page);
      await clicVide();
      await sans('entite');
      assert.equal(await panneau.count(), 0);
      // 4. plus rien à remonter : rien ne change
      await dessinAJour(page);
      const avant = page.url();
      await clicVide();
      assert.equal(page.url(), avant);
      // chaque cran est une entrée d'historique : précédent le restaure
      await page.goBack();
      await page.waitForURL(/entite=agg_es_pub&isoler=1/);
    });

    await t.test('ne comptent pas comme un clic dans le vide : glisser, libellé, bouton, « i », panneau, double-clic', async () => {
      await page.goto(env.adresse + '?entite=agg_pharma');
      await panneau.waitFor();
      await dessinAJour(page);
      const url = page.url();
      const reste = async nom => { await page.waitForTimeout(150); assert.equal(page.url(), url, nom); assert.equal(await panneau.count(), 1, nom); };
      // glisser le fond pour déplacer la vue
      const c = await vide();
      await page.mouse.move(c.x, c.y);
      await page.mouse.down();
      await page.mouse.move(c.x - 40, c.y - 25, { steps: 5 });
      await page.mouse.up();
      await reste('glisser le fond');
      const decale = await page.evaluate(() => document.querySelector('.hf-diagramme svg > g').getAttribute('transform'));
      assert.notEqual(decale, 'translate(0,0) scale(1)', 'la vue a bien été déplacée');
      await page.getByRole('button', { name: 'Recentrer le diagramme' }).click();
      await dessinAJour(page);
      // libellé d'un bloc : il se clique comme le bloc (sélection), sans remonter
      const lib = page.locator('.hf-diagramme svg text[data-col="1"]', { hasText: /^Hôpitaux publics/ }).first();
      await lib.click();
      await page.waitForURL(/entite=agg_es_pub/);
      assert.match(await titre(), /^Hôpitaux publics$/);
      await dessinAJour(page);
      // bouton « i » d'un titre de colonne : sa fenêtre s'ouvre, la vue ne remonte pas
      await page.locator('[data-info="financeurs"]').click();
      await page.getByRole('dialog').waitFor();
      assert.equal(p().get('entite'), 'agg_es_pub');
      await page.keyboard.press('Escape');
      await page.getByRole('dialog').waitFor({ state: 'detached' });
      assert.equal(p().get('entite'), 'agg_es_pub', 'Échap ferme la fenêtre d’abord, sans remonter');
      // clic dans le panneau et sur un bouton de la barre d'outils
      await panneau.locator('.texte').first().click();
      await page.locator('.hf-vue-bouton[data-vue="tableau"]').click();
      await page.locator('#hf-tableau-vue').waitFor();
      await page.keyboard.press('Escape');
      assert.equal(p().get('entite'), 'agg_es_pub');
      await dessinAJour(page);
      // double-clic sur un bloc : zoom, sans que le second clic remonte
      await noeud('agg_pharma').dblclick();
      await page.waitForURL(/entite=agg_pharma&isoler=1/);
      await page.waitForTimeout(500);
      assert.equal(p().get('entite'), 'agg_pharma');
      assert.equal(p().get('isoler'), '1');
    });

    await t.test('Échap : même règle que le clic dans le vide ; une fenêtre ouverte d’abord', async () => {
      await page.goto(env.adresse);
      await page.waitForSelector('[data-noeud]');
      await noeud('agg_es_pub').click();
      await noeud('agg_es_pub').click();
      await page.waitForURL(/isoler=1/);
      await noeud('chu_chr').click();
      await page.waitForURL(/selection=chu_chr/);
      await page.keyboard.press('Escape');
      await sans('selection');
      assert.equal(p().get('entite'), 'agg_es_pub');
      await page.keyboard.press('Escape');
      await sans('entite');
      assert.equal(await panneau.count(), 0);
      // menu « Partager » : un clic dans le vide le referme sans remonter
      await noeud('agg_pharma').click();
      await panneau.waitFor();
      await page.getByRole('button', { name: 'Partager', exact: true }).click();
      await dessinAJour(page);
      await clicVide();
      assert.equal(await page.getByRole('button', { name: 'Partager', exact: true }).getAttribute('aria-expanded'), 'false');
      assert.equal(p().get('entite'), 'agg_pharma', 'le clic ne fait que refermer le menu');
      await clicVide();
      await sans('entite');
    });

    assert.deepEqual(journal.horsOrigine, []);
    assert.deepEqual(journal.erreurs, []);
  } finally { await env.fermer(); }
});

test('navigation : gestes au doigt (téléphone)', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, contexte, journal } = await ouvrir(env, { ...playwright.devices['iPhone 13'], volet: 'replie' });
    const p = () => new URL(page.url()).searchParams;
    const fiche = page.locator('.hf-panneau');
    // le dessin garde une largeur utile de 700 px (version 0.48.0) : on le fait défiler jusqu'en haut de l'écran, comme le lecteur, avant de toucher
    const voirDiagramme = () => page.evaluate(() => document.querySelector('.hf-diagramme').scrollIntoView({ block: 'start' }));
    const toucher = async id => { await voirDiagramme(); const r = await page.locator(`[data-noeud="${id}"] rect`).first().boundingBox(); await page.touchscreen.tap(r.x + r.width / 2, r.y + Math.min(r.height / 2, 20)); };
    const toucherVide = async () => {
      await voirDiagramme();
      const pt = await page.evaluate(() => {
        const svg = document.querySelector('.hf-diagramme svg'), fond = svg.querySelector('rect'), r = svg.getBoundingClientRect();
        const bas = Math.min(r.bottom, document.querySelector('.hf-panneau') ? document.querySelector('.hf-panneau').getBoundingClientRect().top : r.bottom) - 4;
        for (let y = bas; y > r.top + 30; y -= 7) for (let x = r.right - 4; x > r.left + 4; x -= 7) if (document.elementFromPoint(x, y) === fond) return { x, y };
        return null;
      });
      assert.ok(pt, 'un point du fond existe');
      await page.touchscreen.tap(pt.x, pt.y);
    };
    await page.goto(env.adresse);
    await page.waitForSelector('[data-noeud]');
    await toucher('agg_es_pub');
    await fiche.waitFor();
    await dessinAJour(page);
    await toucher('agg_es_pub');
    await page.waitForURL(/isoler=1/);
    await dessinAJour(page);
    // « Retour » dans la fiche dépliée, au doigt
    if (await fiche.locator('.corps').isHidden()) await page.getByRole('button', { name: 'Déplier la fiche' }).tap();
    await fiche.locator('.corps').waitFor();
    const retour = fiche.getByRole('button', { name: /^Retour à la vue précédente/ });
    await retour.waitFor();
    const r = await retour.boundingBox();
    assert.ok(r.width >= 40 && r.height >= 30, `cible tactile (${r.width} × ${r.height})`);
    assert.ok(r.x >= 0 && r.x + r.width <= page.viewportSize().width, 'dans l’écran');
    await retour.tap();
    await page.waitForFunction(() => !location.search.includes('isoler'));
    assert.equal(p().get('entite'), 'agg_es_pub');
    // toucher le fond (fiche repliée) : un cran de moins, la fiche se ferme
    await page.getByRole('button', { name: 'Replier la fiche' }).tap();
    await fiche.locator('.corps').waitFor({ state: 'hidden' });
    await dessinAJour(page);
    await toucherVide();
    await page.waitForFunction(() => !location.search.includes('entite'));
    // glisser au doigt ne compte pas
    await dessinAJour(page);
    await toucher('agg_es_pub');
    await fiche.waitFor();
    await dessinAJour(page);
    const url = page.url();
    const d = await page.locator('.hf-diagramme').boundingBox();
    const cdp = await contexte.newCDPSession(page);
    const y = d.y + d.height / 2;
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: d.x + d.width - 10, y }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: d.x + d.width - 40, y: y - 20 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: d.x + d.width - 80, y: y - 40 }] });
    await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await page.waitForTimeout(250);
    assert.equal(page.url(), url, 'un glisser ne remonte pas');
    assert.deepEqual(journal.horsOrigine, []);
    assert.deepEqual(journal.erreurs, []);
    await contexte.close();
  } finally { await env.fermer(); }
});
