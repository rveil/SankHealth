// Années (retouche de l'auteur, 0.81) : l'année provisoire s'écrit « 2025 (prov.) » dans son bouton (nom
// accessible « 2025, données provisoires ») ; plus de phrase « Données 2025 provisoires » à côté : les boutons
// ne bougent pas quand on choisit 2025. Barre d'outils sur une ligne à 1 024 px ; forme liste sous 1 280 px
// et avec des filtres actifs.

import test from 'node:test';
import assert from 'node:assert/strict';
import { SAUT, demarrer, ouvrir, dessinAJour, filtrer } from './navigateur.mjs';
import { chargerTout } from './aides.mjs';

const { modele } = await chargerTout();
const PROV = Object.keys(modele.YEARS).filter(y => modele.YEARS[y].provisoire);
const AUTRE = Object.keys(modele.YEARS).find(y => !modele.YEARS[y].provisoire);

test('années : « (prov.) » dans le bouton, boutons immobiles au choix de l’année provisoire, barre sur une ligne', { skip: SAUT || !PROV.length, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const p = PROV[PROV.length - 1];
    for (const w of [1920, 1440, 1280]) {
      const { page, contexte, journal } = await ouvrir(env, { viewport: { width: w, height: 900 }, volet: 'replie' });
      await page.goto(`${env.adresse}?annee=${AUTRE}`);
      await page.waitForSelector('[data-noeud]');
      const positions = () => page.locator('.hf-annees .hf-puce').evaluateAll(l => l.map(b => { const r = b.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top), Math.round(r.width)]; }));
      const avant = await positions();
      const bouton = page.locator('.hf-annees .hf-puce', { hasText: p });
      assert.equal(await bouton.textContent(), `${p} (prov.)`);
      assert.equal(await bouton.getAttribute('aria-label'), `${p}, données provisoires`);
      await bouton.click();
      await page.waitForFunction(y => document.querySelector('.hf-annees .hf-puce[aria-pressed="true"]').textContent.startsWith(y), p);
      await dessinAJour(page);
      assert.deepEqual(await positions(), avant, `${w} : les boutons des années ne bougent pas`);
      assert.equal(await page.locator('.hf-annees .reglage-note:not(.vide)').count(), 0, `${w} : plus de note « Données … provisoires »`);
      // barre d'outils sur une ligne
      const h = await page.locator('.hf-outils').evaluate(e => e.getBoundingClientRect().height);
      assert.ok(h <= 44, `${w} : barre d’une ligne (${h} px)`);
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    }
    // 1 024 px, et 1 280 px avec un filtre actif : l'année en liste, « 2025 (prov.) » ; barre d'une ligne
    for (const [w, filtre] of [[1024, false], [1024, true], [1280, true]]) {
      const { page, contexte, journal } = await ouvrir(env, { viewport: { width: w, height: 800 }, volet: 'replie' });
      await page.goto(`${env.adresse}?annee=${p}`);
      await page.waitForSelector('[data-noeud]');
      if (filtre) await filtrer(page, 'fin', 'amc');
      await dessinAJour(page);
      const liste = page.locator('.hf-annees .hf-annee-liste');
      assert.ok(await liste.isVisible(), `${w}${filtre ? ' filtrée' : ''} : année en liste`);
      assert.match(await liste.evaluate(s => s.options[s.selectedIndex].textContent), new RegExp(`^${p} \\(prov\\.\\)$`));
      assert.equal(await liste.evaluate(s => s.options[s.selectedIndex].getAttribute('aria-label')), `${p}, données provisoires`);
      const h = await page.locator('.hf-outils').evaluate(e => e.getBoundingClientRect().height);
      assert.ok(h <= 44, `${w}${filtre ? ' filtrée' : ''} : barre d’une ligne (${h} px)`);
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    }
  } finally { await env.fermer(); }
});
