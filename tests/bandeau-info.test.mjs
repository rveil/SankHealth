// Bandeau (retouche de l'auteur, 0.81 ; toutes les cases depuis la 0.83) : le « i » de chaque case suit
// son nom, sur la même ligne et la même ligne de base, dans la case ; cible d'au moins 24 px (44 px au
// toucher) ; quatre styles, de 1 024 à 1 920 px et au téléphone.

import test from 'node:test';
import assert from 'node:assert/strict';
import { SAUT, demarrer, ouvrir, dessinAJour, playwright } from './navigateur.mjs';
import { STYLES } from '../src/etat.js';

test('bandeau : le « i » de chaque case juste après leur nom, cible conservée', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const w of [1920, 1440, 1280, 1150, 1101, 1024, 'telephone']) {
      const tel = w === 'telephone';
      const { page, contexte, journal } = await ouvrir(env, { ...(tel ? playwright.devices['iPhone 13'] : { viewport: { width: w, height: 800 } }), volet: 'replie' });
      for (const style of STYLES) {
        await page.goto(`${env.adresse}?style=${style}`);
        await page.waitForSelector('[data-noeud]');
        await dessinAJour(page);
        const cases = await page.evaluate(() => [...document.querySelectorAll('.hf-famille .hf-indicateur')].map(c => {
          const l = c.querySelector('.libelle > span, .libelle > .hf-choix'), b = c.querySelector('.hf-tuile-info');
          if (!b) return null;
          // ligne de base : un repère en ligne, de hauteur nulle, à la fin du nom et dans le bouton
          const base = el => { const m = document.createElement('span'); m.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline'; el.append(m); const y = m.getBoundingClientRect().top; m.remove(); return y; };
          const rl = l.getBoundingClientRect(), rb = b.getBoundingClientRect(), rc = c.getBoundingClientRect(), a = getComputedStyle(b, '::after');
          const ext = a.content === 'none' ? 0 : -parseFloat(a.left);
          // cercle visible : le bouton (la cible) moins le retrait de son pseudo-élément ::before, s'il y en a un
          const v = getComputedStyle(b, '::before'), retrait = v.content === 'none' ? 0 : parseFloat(v.left) || 0;
          return { nom: l.textContent, ecart: rb.left + retrait - rl.right, ligne: Math.abs(base(l) - base(b)), dedans: rb.left >= rc.left && rb.right <= rc.right + 0.5, cible: Math.min(rb.width, rb.height) + 2 * ext };
        }).filter(Boolean));
        assert.equal(cases.length, 8, `${w} ${style} : huit boutons « i »`);
        for (const c of cases) {
          const nom = `${w} ${style} ${c.nom}`;
          assert.ok(c.ecart >= 2 && c.ecart <= 10, `${nom} : « i » juste après le nom (${c.ecart} px)`);
          assert.ok(c.ligne <= 1.5, `${nom} : même ligne de base (${c.ligne} px)`);
          assert.ok(c.dedans, `${nom} : dans la case`);
          assert.ok(c.cible >= (tel ? 44 : 24), `${nom} : cible de ${c.cible} px`);
        }
      }
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    }
  } finally { await env.fermer(); }
});
