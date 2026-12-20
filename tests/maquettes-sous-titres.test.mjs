// Maquettes b1 et b2 (temporaire, docs/maquettes-design/LISEZMOI.md) : le
// sous-titre du périmètre, entre le bandeau et la barre d'outils, tient sur une
// seule ligne de 1024 à 1920 px pour chaque périmètre, sans débordement ni
// points de suspension ; deux lignes au plus au téléphone. « En savoir plus »
// déplie le texte complet. Sans le paramètre « maquette », rien ne change.

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { RACINE } from './aides.mjs';
import { SAUT, demarrer } from './navigateur.mjs';

const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');
const PERIMETRES = ['csbm', 'ondam', 'dcsi', 'pathologies', 'professions', 'etablissements'];

const mesure = page => page.evaluate(() => {
  const t = document.querySelector('.hf-sous-titre-texte');
  const lh = parseFloat(getComputedStyle(t).lineHeight);
  return { lignes: Math.round(t.getBoundingClientRect().height / lh), deborde: t.scrollWidth - t.clientWidth, ellipse: getComputedStyle(t).textOverflow };
});

async function page(env, options) {
  const contexte = await env.navigateur.newContext({ reducedMotion: 'reduce', ...options });
  return { contexte, page: await contexte.newPage() };
}

test('maquettes b1 et b2 : sous-titre du périmètre sur une ligne, deux au téléphone', { skip: SAUT, timeout: 300000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const m of ['b1', 'b2']) {
      for (const largeur of [1024, 1280, 1440, 1920]) {
        await t.test(`${m}, ${largeur} px`, async () => {
          const { contexte, page: p } = await page(env, { viewport: { width: largeur, height: 900 } });
          for (const per of PERIMETRES) {
            await p.goto(`${env.adresse}?maquette=${m}&perimetre=${per}`);
            await p.waitForSelector('.hf-sous-titre');
            const r = await mesure(p);
            assert.equal(r.lignes, 1, `${per} : une ligne`);
            assert.ok(r.deborde <= 0, `${per} : sans débordement`);
            assert.notEqual(r.ellipse, 'ellipsis', `${per} : sans points de suspension`);
            // entre le bandeau des périmètres et la barre d'outils
            const ordre = await p.evaluate(() => {
              const y = s => document.querySelector(s).getBoundingClientRect().top;
              return y('.hf-indicateurs') < y('.hf-sous-titre') && y('.hf-sous-titre') < y('#hf-barre-outils');
            });
            assert.ok(ordre, `${per} : entre le bandeau et la barre d'outils`);
          }
          await contexte.close();
        });
      }
      await t.test(`${m}, téléphone`, async () => {
        const { contexte, page: p } = await page(env, { viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
        for (const per of PERIMETRES) {
          await p.goto(`${env.adresse}?maquette=${m}&perimetre=${per}`);
          await p.waitForSelector('.hf-sous-titre');
          const r = await mesure(p);
          assert.ok(r.lignes <= 2, `${per} : ${r.lignes} lignes`);
          assert.ok(r.deborde <= 0, `${per} : sans débordement`);
        }
        await contexte.close();
      });
    }

    await t.test('« En savoir plus » déplie le texte complet ; accessibilité', async () => {
      const { contexte, page: p } = await page(env, { viewport: { width: 1440, height: 900 } });
      await p.goto(`${env.adresse}?maquette=b1&perimetre=professions`);
      const bouton = p.locator('.hf-sous-titre-plus');
      assert.equal(await bouton.getAttribute('aria-expanded'), 'false');
      assert.ok(!(await p.locator('#hf-sous-titre-long').isVisible()));
      await bouton.click();
      assert.equal(await bouton.getAttribute('aria-expanded'), 'true');
      assert.match(await p.locator('#hf-sous-titre-long').textContent(), /Salaires et revenus libéraux versés par les offreurs de la CSBM/);
      await p.addScriptTag({ path: AXE });
      const fautes = await p.evaluate(async () => (await window.axe.run(document.querySelector('.hf-sous-titre'), { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] }, resultTypes: ['violations'] })).violations.map(v => v.id));
      assert.deepEqual(fautes, []);
      await contexte.close();
    });

    await t.test('sans le paramètre : pas de sous-titre, bandeau de périmètre inchangé', async () => {
      const { contexte, page: p } = await page(env, { viewport: { width: 1440, height: 900 } });
      for (const q of ['', '?perimetre=ondam']) {
        await p.goto(env.adresse + q);
        await p.waitForSelector('[data-noeud]');
        assert.equal(await p.locator('.hf-sous-titre').count(), 0);
        assert.equal(await p.locator('html[data-maquette]').count(), 0);
      }
      assert.equal(await p.locator('.hf-principal > .hf-bandeau').count(), 1, 'bandeau ONDAM');
      await contexte.close();
    });
  } finally {
    await env.fermer();
  }
});
