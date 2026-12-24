// Pictogrammes de contenu (version 0.86) : chaque onglet des fenêtres « i » et de la fiche annonce ce qu'il
// montre (carte, courbe, graphique, schéma, tableau), et rien d'autre. Le contenu dessiné fait foi.

import test from 'node:test';
import assert from 'node:assert/strict';
import { SAUT, demarrer } from './navigateur.mjs';
import { RUBRIQUES } from '../src/rubriques-info.js';

const presents = (page, sel) => page.evaluate(async sel => {
  const { visuelsPresents } = await import(new URL('src/interface/pictos.js', document.baseURI).href);
  return visuelsPresents(document.querySelector(sel)).join();
}, sel);
const pictos = l => l.locator('[data-picto]').evaluateAll(p => p.map(x => x.dataset.picto).join());

test('pictogrammes : fenêtres « i », la déclaration suit le contenu dessiné ; nom dit aux lecteurs d’écran', { skip: SAUT, timeout: 180000 }, async t => {
  const s = await demarrer(t); if (!s) return;
  try {
    const file = Object.entries(RUBRIQUES).flatMap(([tuile, l]) => l.map(r => [tuile, r])), ecarts = [];
    await Promise.all([0, 1, 2].map(async () => {
      const page = await (await s.navigateur.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
      for (let x = file.shift(); x; x = file.shift()) {
        const [tuile, r] = x, attendu = r.visuels.join();
        await page.goto(`${s.adresse}?panneau=info-${tuile}&rubrique=${r.id}`);
        await page.locator('#hf-info-panneau').waitFor();
        // cartes et graphiques mesurés : dessinés après l'ouverture
        let vu = await presents(page, '#hf-info-panneau');
        for (let i = 0; vu !== attendu && i < 25; i++) { await page.waitForTimeout(200); vu = await presents(page, '#hf-info-panneau'); }
        if (vu !== attendu) ecarts.push(`${tuile}/${r.id} : déclaré ${attendu || 'rien'}, dessiné ${vu || 'rien'}`);
        const onglet = page.locator(`[data-info-rubrique="${r.id}"]`);
        if (await pictos(onglet) !== attendu) ecarts.push(`${tuile}/${r.id} : pictogrammes`);
        if (r.id === 'cartographie') assert.equal((await onglet.textContent()).trim(), 'Cartographie (carte, courbe et tableau)');
      }
    }));
    assert.deepEqual(ecarts, []);
  } finally { await s.fermer(); }
});

test('pictogrammes : fiche, lus dans chaque onglet du bloc affiché ; les onglets tiennent dans le panneau', { skip: SAUT, timeout: 120000 }, async t => {
  const s = await demarrer(t); if (!s) return;
  try {
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      const page = await (await s.navigateur.newContext({ viewport: { width: w, height: h } })).newPage();
      for (const entite of ['mg', 'agg_es_pub', 'secu', 'agg_salaires']) {
        await page.goto(`${s.adresse}?entite=${entite}`);
        await page.locator('.hf-panneau').waitFor({ state: 'attached' });
        for (const id of await page.locator('.hf-panneau [data-onglet]').evaluateAll(l => l.map(b => b.dataset.onglet))) {
          assert.equal(await pictos(page.locator(`.hf-panneau [data-onglet="${id}"]`)), await presents(page, '#hf-onglet-panneau-' + id), `${entite}, ${id}`);
        }
        if (entite === 'mg' && w === 1440) {
          assert.equal(await pictos(page.locator('.hf-panneau [data-onglet="evolution"]')), 'courbe,tableau');
          assert.ok(await page.locator('.hf-fiche-onglets').evaluate(e => e.scrollWidth <= e.clientWidth + 1), 'onglets sans défilement');
        }
      }
      await page.context().close();
    }
  } finally { await s.fermer(); }
});
