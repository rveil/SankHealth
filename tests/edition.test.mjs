// Mode éditeur (version 0.85) : « ?edition » pose un repère sur chaque composant et prépare des demandes
// d'évolution à copier. Registre à jour (chaque repère se trouve à son adresse), rien sans le paramètre, rien
// dans le stockage du navigateur, clavier et axe-core.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { lireTexte, RACINE } from './aides.mjs';
import { SAUT, demarrer } from './navigateur.mjs';
import { COMPOSANTS, texteDesDemandes } from '../src/edition/composants.js';
import { RUBRIQUES } from '../src/rubriques-info.js';

const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');

test('registre : repères uniques, fichiers existants, toutes les rubriques des fenêtres « i »', () => {
  const ids = COMPOSANTS.map(c => c.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const c of COMPOSANTS) {
    assert.ok(c.nom && c.sel && c.vue && c.ecran, c.id);
    for (const f of c.code) assert.ok(fs.existsSync(path.join(RACINE, f)), `${c.id} : ${f}`);
    assert.ok(fs.existsSync(path.join(RACINE, c.vue.split('?')[0])), `${c.id} : ${c.vue}`);
  }
  const attendues = Object.entries(RUBRIQUES).flatMap(([t, l]) => l.map(r => `I-${t}-${r.id}`));
  for (const id of attendues) assert.ok(ids.includes(id), id);
});

test('texte copié : repère, demande, élément, vue, fenêtre et version', () => {
  const t = texteDesDemandes([{ id: 'B2', nom: 'Case ONDAM', ecran: 'Bandeau', element: null, texte: 'Une\nautre', vue: 'index.html?annee=2024', fenetre: '1440 × 900' }], '1.2.3');
  for (const x of ['1.2.3', 'B2', 'Bandeau', 'Case ONDAM', 'autre', 'index.html?annee=2024', '1440 × 900']) assert.ok(t.includes(x), x);
});

test('code : aucun stockage, aucun envoi, chargement sur demande, aucun lien visible', () => {
  const code = lireTexte('src/edition/mode.js') + lireTexte('src/edition/composants.js');
  assert.ok(!/localStorage|sessionStorage|indexedDB|document\.cookie|https?:\/\//.test(code));
  assert.deepEqual([...code.matchAll(/fetch\('([^']+)'/g)].map(m => m[1]), ['data/site.json']);
  for (const f of fs.readdirSync(RACINE).filter(f => f.endsWith('.html'))) assert.ok(!/(?:href|src|action)="[^"]*(?:[?&]edition\b|src\/edition)/.test(lireTexte(f)), f); // le journal peut le citer, pas y conduire
});

test('chaque repère se trouve à son adresse', { skip: SAUT, timeout: 240000 }, async t => {
  const s = await demarrer(t); if (!s) return;
  try {
    const vues = [...new Set(COMPOSANTS.map(c => c.vue))], manque = [], erreurs = [];
    await Promise.all([0, 1, 2].map(async () => {
      const page = await (await s.navigateur.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
      page.on('pageerror', e => erreurs.push(e.message));
      await page.goto(s.adresse + '?edition'); await page.locator('.ed-volet').waitFor();
      for (let v = vues.shift(); v; v = vues.shift()) {
        await page.goto(s.adresse + v);
        for (const c of COMPOSANTS.filter(x => x.vue === v)) {
          const l = page.locator(c.sel).first();
          try { await l.waitFor({ state: 'attached', timeout: 10000 }); await l.scrollIntoViewIfNeeded({ timeout: 3000 }); await page.locator(`[data-repere="${c.id}"]`).waitFor({ timeout: 5000 }); } catch { manque.push(`${c.id} (${v})`); }
        }
      }
    }));
    assert.deepEqual(manque, []);
    assert.deepEqual(erreurs, []);
  } finally { await s.fermer(); }
});

test('parcours : rien sans « ?edition » ; demander, viser, changer de page, copier, index, quitter ; axe-core', { skip: SAUT, timeout: 120000 }, async t => {
  const s = await demarrer(t); if (!s) return;
  try {
    const contexte = await s.navigateur.newContext({ viewport: { width: 1440, height: 900 }, permissions: ['clipboard-read', 'clipboard-write'] });
    const page = await contexte.newPage(), demandes = [], erreurs = [];
    page.setDefaultTimeout(10000);
    page.on('request', r => demandes.push(r.url())); page.on('pageerror', e => erreurs.push(e.message)); page.on('dialog', d => d.accept());
    await page.goto(s.adresse); await page.locator('[data-noeud]').first().waitFor();
    assert.equal(await page.locator('#edition').count(), 0);
    assert.ok(!demandes.some(u => u.includes('/src/edition/')), 'rien de chargé sans le paramètre');

    await page.goto(s.adresse + '?annee=2024&edition');
    await page.locator('[data-repere="B2"]').click();
    assert.match(await page.locator('[data-choisi]').textContent(), /B2 · Bandeau › Case ONDAM/);
    // les raccourcis du site ne réagissent pas à la saisie
    await page.keyboard.type('t ? e + Première demande');
    assert.equal(await page.locator('[role="dialog"]').count(), 0);
    await page.locator('[data-action="ajouter"]').click();

    // viser : le clic ne sélectionne pas le bloc
    await page.locator('[data-action="viser"]').click();
    const avant = page.url();
    await page.locator('[data-noeud="fam_etablissements"]').first().click({ force: true });
    assert.equal(page.url(), avant);
    assert.match(await page.locator('.ed-corps').innerText(), /data-noeud="fam_etablissements"/);
    await page.locator('#edition textarea').fill('Seconde demande');
    await page.locator('[data-action="ajouter"]').click();
    await page.addScriptTag({ path: AXE });
    const fautes = () => page.evaluate(async () => (await window.axe.run('#edition .ed-volet', { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } })).violations.map(v => `${v.id} : ${v.nodes.map(n => n.target).join(' | ')}`));
    assert.deepEqual(await fautes(), []);

    // la liste suit d'une page à l'autre, sans stockage
    await page.goto(s.adresse + 'guide.html');
    await page.locator('[data-action="copier"]').click();
    await page.getByText('Copié').waitFor();
    const texte = await page.evaluate(() => navigator.clipboard.readText());
    assert.match(texte, /1\. B2[\s\S]*Première demande[\s\S]*annee=2024[\s\S]*2\. D1[\s\S]*Seconde demande/);
    assert.ok(!/edition/.test(texte), 'adresse sans le paramètre du mode éditeur');
    assert.deepEqual(await page.evaluate(() => [localStorage.length, sessionStorage.length, document.cookie]), [0, 0, '']);

    // index : « Aller » ouvre la vue et choisit le composant, même hors de l'écran
    await page.locator('[data-action="index"]').click();
    await page.locator('[data-action="aller-C2"]').click();
    await page.locator('[data-choisi]').filter({ hasText: 'C2' }).waitFor();
    await page.locator('[data-action="index"]').click();
    await page.locator('[data-action="aller-G5"]').click();
    await page.locator('[data-choisi]').filter({ hasText: 'G5' }).waitFor();

    await page.locator('[data-action="quitter"]').click();
    assert.equal(await page.locator('#edition').count(), 0);
    await page.goto(s.adresse); await page.locator('[data-noeud]').first().waitFor();
    assert.equal(await page.locator('#edition').count(), 0);
    assert.deepEqual(erreurs, []);
    assert.ok(demandes.every(u => u.startsWith(s.origine) || /^(data|blob):/.test(u)), 'aucun service extérieur');

    // téléphone : le volet tient dans la page
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(s.adresse + '?edition'); await page.locator('.ed-volet').waitFor();
    const r = await page.locator('.ed-volet').boundingBox();
    assert.ok(r.x >= 0 && r.x + r.width <= 390);
  } finally { await s.fermer(); }
});
