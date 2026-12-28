// Bandeau enrichi (lot 6, version 0.47.0), dans un navigateur (Playwright et
// Chromium, s'ils sont disponibles) : ligne « part du PIB · par habitant »,
// boutons « i » et fenêtres explicatives, à quatre tailles d'écran ; clavier,
// Échap et retour du focus ; axe-core (WCAG 2.1 AA) dans les deux habillages ;
// adresse partagée ; mode intégrable.

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { RACINE } from './aides.mjs';
import { SAUT, demarrer, ouvrir, style as choisirStyle } from './navigateur.mjs';

const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');
const TUILES = ['csbm', 'ondam', 'dcsi', 'pathologies', 'reste_a_charge', 'importations'];
const TAILLES = [
  { nom: '1440', viewport: { width: 1440, height: 900 } },
  { nom: '1024', viewport: { width: 1024, height: 768 } },
  { nom: '768', viewport: { width: 768, height: 1024 } },
  { nom: '390 (téléphone)', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 },
];

async function axe(page) {
  await page.addScriptTag({ path: AXE });
  return page.evaluate(async () => {
    const res = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] });
    return res.violations.map(v => `${v.id} (${v.impact}) : ${v.help} — ${v.nodes.slice(0, 4).map(n => n.target.join(' ')).join(' | ')}`);
  });
}

// Débordements : page, textes des tuiles, fenêtre ouverte.
const debordements = page => page.evaluate(() => {
  const fautes = [];
  const d = document.documentElement;
  if (d.scrollWidth > d.clientWidth + 1) fautes.push(`page : ${d.scrollWidth} > ${d.clientWidth}`);
  for (const e of document.querySelectorAll('.hf-indicateur .detail, .hf-indicateur .detail > span:not(.hf-invisible), .hf-indicateur .valeur')) {
    if (e.scrollWidth > e.clientWidth + 1) fautes.push(`tuile : « ${e.textContent.trim()} » ${e.scrollWidth} > ${e.clientWidth}`);
  }
  const f = document.querySelector('.hf-indicateur-fenetre');
  if (f && f.scrollWidth > f.clientWidth + 1) fautes.push(`fenêtre : ${f.scrollWidth} > ${f.clientWidth}`);
  if (f) for (const s of f.querySelectorAll('svg.hf-svg')) {
    const r = s.getBoundingClientRect(), c = f.querySelector('.corps').getBoundingClientRect();
    if (r.right > c.right + 1) fautes.push(`graphique hors de la fenêtre : ${Math.round(r.right)} > ${Math.round(c.right)}`);
  }
  return fautes;
});

// Version 0.79.0 : la fenêtre du périmètre choisi s'ouvre par le « i » de sa case (version 0.83) ; les autres périmètres
// s'ouvrent par la colonne (ou les onglets) de la fenêtre ; le reste à charge et les importations gardent
// leur « i », étendu à toute la case. La fenêtre s'ouvre sur « Définition » : on passe à la première
// rubrique de données, qui porte les graphiques. Renvoie l'identifiant du déclencheur (focus rendu).
async function ouvrirFenetre(page, tuile) {
  const hors = tuile === 'reste_a_charge' || tuile === 'importations';
  if (hors) await page.locator(`.hf-indicateurs [data-tuile="${tuile}"]`).click();
  else await page.locator('.hf-indicateur.choix.actif .hf-tuile-info').click();
  await page.getByRole('dialog').waitFor();
  const declencheur = hors ? tuile : await page.evaluate(() => document.querySelector('.hf-indicateur.choix.actif .hf-tuile-info').dataset.tuile);
  if (!hors && tuile !== declencheur) await page.locator(`[data-info-onglet="${tuile}"]`).click();
  // rubrique du graphique principal de chaque indicateur (gabarit de la version 0.81)
  const GRAPHIQUE = { csbm: 'financement', ondam: 'depense_publique', dcsi: 'international', pathologies: 'repartition', reste_a_charge: 'distribution', importations: 'evolution' };
  const donnees = page.locator(`[data-info-rubrique="${GRAPHIQUE[tuile]}"]`);
  if (await donnees.count()) await donnees.click();
  return declencheur;
}

test('bandeau enrichi : contexte et fenêtres « i » à quatre tailles d’écran', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const taille of TAILLES) {
      await t.test(taille.nom, async () => {
        const { page, contexte, journal } = await ouvrir(env, { viewport: taille.viewport, isMobile: taille.isMobile, hasTouch: taille.hasTouch, deviceScaleFactor: taille.deviceScaleFactor, volet: 'replie' });
        // ligne de contexte sous les trois agrégats, bouton « i » sur les six tuiles
        const contextes = await page.locator('.hf-indicateur .hf-contexte').allTextContents();
        assert.equal(contextes.length, 3);
        for (const c of contextes) assert.match(c, /du PIB.*€\/hab\./);
        // version 0.79.0 : « i » du reste à charge et des importations, et celui du périmètre choisi (bande du
        // sous-titre) ; version 0.80.0 : celui de la case « Établissements »
        // version 0.83 : un « i » par case (huit), plus dans la bande du sous-titre
        assert.equal(await page.locator('.hf-indicateurs .hf-tuile-info').count(), 8);
        assert.deepEqual(await debordements(page), [], 'bandeau');
        for (const tuile of TUILES) {
          const declencheur = await ouvrirFenetre(page, tuile);
          const fenetre = page.getByRole('dialog');
          await page.waitForFunction(() => document.querySelectorAll('.hf-indicateur-fenetre svg.hf-svg').length > 0);
          assert.ok(await fenetre.locator('h2').textContent());
          assert.ok(await fenetre.locator('figure.hf-graphique').count() >= 1, `${tuile} : graphique`);
          assert.deepEqual(await debordements(page), [], `${tuile} : débordement`);
          await page.keyboard.press('Escape');
          await fenetre.waitFor({ state: 'detached' });
          // le focus revient au bouton « i » de la tuile
          await page.waitForFunction(id => document.activeElement && document.activeElement.dataset.tuile === id, declencheur, { timeout: 3000 })
            .catch(() => assert.fail(`${tuile} : focus non rendu au bouton « i »`));
        }
        assert.deepEqual(journal.erreurs, []);
        await contexte.close();
      });
    }
  } finally { await env.fermer(); }
});

test('fenêtres « i » : clavier, contenu de l’année, données accessibles, axe-core', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    await t.test('au clavier : Entrée ouvre, le focus est dans la fenêtre, Échap ferme', async () => {
      await page.locator('.hf-indicateur.choix.actif .hf-tuile-info').focus();
      await page.keyboard.press('Enter');
      await page.getByRole('dialog').waitFor();
      assert.ok(await page.evaluate(() => document.querySelector('.hf-indicateur-fenetre').contains(document.activeElement)));
      // la fenêtre ne change ni le périmètre ni l'année
      assert.equal(await page.locator('.hf-indicateur.choix.actif .hf-choix').textContent(), 'CSBM');
      await page.keyboard.press('Escape');
      await page.getByRole('dialog').waitFor({ state: 'detached' });
    });
    await t.test('chaque graphique a un titre, une description et un tableau des données', async () => {
      for (const tuile of TUILES) {
        await ouvrirFenetre(page, tuile);
        await page.waitForFunction(() => document.querySelectorAll('.hf-indicateur-fenetre svg.hf-svg').length > 0);
        const r = await page.evaluate(() => [...document.querySelectorAll('.hf-indicateur-fenetre svg.hf-svg')].map(s => {
          const ids = (s.getAttribute('aria-labelledby') || '').split(' ').filter(Boolean);
          return { role: s.getAttribute('role'), nom: ids.map(i => (document.getElementById(i) || {}).textContent || '').join(' ').trim() };
        }));
        for (const s of r) { assert.equal(s.role, 'img'); assert.ok(s.nom.length > 10, `${tuile} : nom du graphique`); }
        const tableaux = await page.locator('.hf-indicateur-fenetre .hf-graphique-donnees table').count();
        assert.ok(tableaux >= 1, `${tuile} : tableau des données`);
        await page.keyboard.press('Escape');
        await page.getByRole('dialog').waitFor({ state: 'detached' });
      }
    });
    await t.test('la fenêtre suit l’année ; le reste à charge par décile reste celui de 2023', async () => {
      await page.getByRole('button', { name: '2021', exact: true }).click();
      await page.locator('.hf-indicateur.choix.actif .hf-tuile-info').click();
      await page.getByRole('dialog').waitFor();
      // le bandeau de l'année ouvre « Chiffres clés » (« Financement » pour la CSBM, version 0.81)
      await page.locator('[data-info-rubrique="financement"]').click();
      assert.match(await page.locator('.hf-indicateur-fenetre .chiffre-libelle').first().textContent(), /^2021/);
      assert.match(await page.locator('.hf-indicateur-fenetre .hf-graphique-titre').first().textContent(), /2021/);
      await page.keyboard.press('Escape');
      await ouvrirFenetre(page, 'reste_a_charge');
      assert.match(await page.locator('.hf-indicateur-fenetre .hf-graphique-titre').first().textContent(), /2023/);
      await page.keyboard.press('Escape');
      await page.getByRole('button', { name: '2025, données provisoires', exact: true }).click();
    });
    for (const style of ['Sobre', 'Éditorial']) {
      await t.test(`axe-core, style ${style}`, async () => {
        await choisirStyle(page, style === 'Éditorial' ? 'editorial' : 'sobre');
        await page.waitForTimeout(300);
        for (const tuile of TUILES) {
          await ouvrirFenetre(page, tuile);
          await page.waitForFunction(() => document.querySelectorAll('.hf-indicateur-fenetre svg.hf-svg').length > 0);
          // tableaux des données dépliés, pour qu'ils soient contrôlés aussi
          await page.evaluate(() => document.querySelectorAll('.hf-indicateur-fenetre details').forEach(d => { d.open = true; }));
          assert.deepEqual(await axe(page), [], `fenêtre ${tuile}`);
          await page.keyboard.press('Escape');
          await page.getByRole('dialog').waitFor({ state: 'detached' });
        }
        assert.deepEqual(await axe(page), [], 'bandeau');
      });
    }
    assert.deepEqual(journal.erreurs, []);
  } finally { await env.fermer(); }
});

test('fenêtre « i » ouverte par l’adresse ; pas de bouton « i » en mode intégrable', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const contexte = await env.navigateur.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await contexte.newPage();
    await page.goto(env.adresse + '?panneau=info-importations');
    await page.getByRole('dialog').waitFor();
    assert.match(await page.locator('.hf-indicateur-fenetre h2').textContent(), /Importations/);
    await page.goto(env.adresse + '?integre=1');
    await page.waitForSelector('[data-noeud]');
    assert.equal(await page.locator('.hf-tuile-info').count(), 0);
    await contexte.close();
  } finally { await env.fermer(); }
});
