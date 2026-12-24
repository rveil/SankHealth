// Version 0.73.1 : bouton « Vidéo de présentation », à gauche de Démo, fond plein
// de la couleur d'accent ; contraste d'au moins 4,5:1 dans les quatre styles ;
// forme courte « Vidéo » sur les écrans moyens et au téléphone (nom accessible complet).

import test from 'node:test';
import assert from 'node:assert/strict';
import { SAUT, demarrer, ouvrir, debordement } from './navigateur.mjs';
import { videoDisponible } from '../src/video.js';
import { contraste } from '../src/interface/contraste.js';

const hex = c => '#' + c.match(/\d+/g).slice(0, 3).map(v => (+v).toString(16).padStart(2, '0')).join('');

test('bouton « Vidéo de présentation » : contraste, position, forme courte, fenêtre sans piste doublée', { skip: SAUT || !videoDisponible(), timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const style of ['sobre', 'editorial', 'contraste', 'daltonisme']) {
      const { page, contexte } = await ouvrir(env, { viewport: { width: 1440, height: 900 } });
      await page.goto(env.adresse + `?style=${style}`);
      await page.waitForSelector('[data-noeud]');
      const [encre, fond] = await page.locator('.hf-video-bouton').evaluate(e => [getComputedStyle(e).color, getComputedStyle(e).backgroundColor]);
      assert.ok(contraste(hex(encre), hex(fond)) >= 4.5, `${style} : ${hex(encre)} sur ${hex(fond)}`);
      await contexte.close();
    }
    for (const [w, h, visible] of [[1600, 900, 'Vidéo de présentation'], [1440, 900, 'Vidéo'], [1280, 720, 'Vidéo'], [1024, 768, 'Vidéo'], [390, 844, 'Vidéo']]) {
      const { page, journal, contexte } = await ouvrir(env, { viewport: { width: w, height: h } });
      await page.goto(env.adresse);
      await page.waitForSelector('[data-noeud]');
      const boutons = page.locator('.hf-entrees button');
      assert.equal(await boutons.first().getAttribute('aria-label'), 'Vidéo de présentation', `${w} px : nom accessible complet, en tête`);
      assert.equal((await boutons.first().innerText()).trim(), visible, `${w} px : libellé affiché`);
      const hauts = await boutons.evaluateAll(l => l.map(b => Math.round(b.getBoundingClientRect().top)));
      assert.equal(new Set(hauts).size, 1, `${w} px : boutons sur une ligne`);
      if (w >= 1280) assert.equal(await page.locator('.hf-entete h1').evaluate(e => Math.round(e.getBoundingClientRect().height) < 35), true, `${w} px : titre sur une ligne`);
      assert.equal(await debordement(page), 0);
      if (w === 1440) {
        await boutons.first().click();
        const video = page.locator('video.hf-video');
        await video.waitFor();
        assert.equal(await video.locator('track').count(), 0, 'sous-titres incrustés : pas de piste WebVTT en plus');
        assert.deepEqual(await video.locator('source').evaluateAll(l => l.map(s => s.getAttribute('type'))), ['video/webm', 'video/mp4']);
        assert.ok(await page.evaluate(async () => { const v = document.querySelector('video.hf-video'); v.muted = true; await v.play(); await new Promise(r => setTimeout(r, 800)); return v.currentTime > 0.2; }), 'la vidéo joue');
        assert.match(await page.locator('.hf-fenetre-video a', { hasText: 'texte de la voix off' }).getAttribute('href'), /presentation\.fr\.vtt$/);
      }
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    }
  } finally { await env.fermer(); }
});
