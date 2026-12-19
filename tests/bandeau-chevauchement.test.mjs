// En-tête du bandeau (version 0.75.0) : avec le groupe « Par métier », aucune
// case de périmètre, aucun bouton « i », aucun libellé de tuile ni intitulé de
// groupe ne recouvre son voisin ni ne déborde de sa boîte, à 1920, 1512, 1440,
// 1366, 1280, 1240, 1200, 1101 et 1024 px, sur la page d'arrivée et dans la
// vue « Professions ».

import test from 'node:test';
import assert from 'node:assert/strict';
import { SAUT, demarrer, ouvrir } from './navigateur.mjs';

const LARGEURS = [1920, 1512, 1440, 1366, 1280, 1240, 1200, 1101, 1024];

function mesurer() {
  const els = [...document.querySelectorAll('.hf-indicateurs .hf-famille-intitule, .hf-indicateurs .hf-famille .libelle > *')]
    .filter(e => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
  // intitulé : boîte de son texte (le bloc occupe toute la largeur du groupe)
  const boite = e => {
    if (!e.classList.contains('hf-famille-intitule')) return e.getBoundingClientRect();
    const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect();
  };
  const nom = e => e.textContent.trim().slice(0, 24) || e.className;
  const fautes = [];
  for (let i = 0; i < els.length; i++) for (let j = i + 1; j < els.length; j++) {
    const a = boite(els[i]), b = boite(els[j]);
    const ox = Math.min(a.right, b.right) - Math.max(a.left, b.left), oy = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
    if (ox > 0.5 && oy > 0.5) fautes.push(`recouvrement : ${nom(els[i])} × ${nom(els[j])}`);
  }
  for (const e of els) if (e.scrollWidth > e.clientWidth + 1) fautes.push(`débordement : ${nom(e)}`);
  // intitulés de groupes voisins sur la même ligne : au moins 4 px d'écart
  const ints = [...document.querySelectorAll('.hf-indicateurs .hf-famille-intitule')].map(boite);
  for (let i = 0; i + 1 < ints.length; i++) {
    if (Math.abs(ints[i].top - ints[i + 1].top) < 10 && ints[i + 1].left - ints[i].right < 4) fautes.push(`intitulés serrés : groupe ${i + 1}`);
  }
  return fautes;
}

test('bandeau : aucun recouvrement entre cases, boutons « i » et intitulés de groupes', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const w of LARGEURS) {
      await t.test(`${w} px`, async () => {
        const { page, journal, contexte } = await ouvrir(env, { viewport: { width: w, height: 900 }, volet: 'replie', reducedMotion: 'reduce' });
        for (const q of ['', '?perimetre=professions']) {
          await page.goto(env.adresse + q);
          await page.waitForSelector('.hf-indicateurs .hf-tuile-info');
          await page.evaluate(() => document.fonts.ready);
          assert.deepEqual(await page.evaluate(mesurer), [], `${w} px ${q || 'arrivée'}`);
        }
        assert.deepEqual(journal.erreurs, []);
        await contexte.close();
      });
    }
  } finally { await env.fermer(); }
});
