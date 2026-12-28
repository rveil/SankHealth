// Lisibilité aux petits écrans (version 0.48.0), dans un navigateur (Playwright
// et Chromium, s'ils sont disponibles) : plancher de police du dessin (10 px) et
// du HTML (11 px), largeur utile du dessin au téléphone (700 px) et déplacement
// de la vue, cibles de 24 px (44 px au toucher), Échap dans « Partager » et dans
// la démo, onglets de la documentation, impression.

import test from 'node:test';
import assert from 'node:assert/strict';
import { SAUT, demarrer, ouvrir, dessinAJour, gesteTactile, debordement } from './navigateur.mjs';
import { PAGES_DOC } from '../src/documentation/pages.js';

const TELEPHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 };
const TAILLES = [
  ['1440', { viewport: { width: 1440, height: 900 } }],
  ['1280', { viewport: { width: 1280, height: 720 } }],
  ['1024', { viewport: { width: 1024, height: 768 }, hasTouch: true }],
  ['768', { viewport: { width: 768, height: 1024 }, hasTouch: true }],
  ['390', TELEPHONE],
];

// Plus petit texte du dessin tel qu'affiché (taille × échelle du dessin).
const plusPetitTexteDuDessin = page => page.evaluate(() => {
  const svg = document.querySelector('.hf-diagramme svg'), m = svg.getScreenCTM();
  let min = Infinity, qui = '';
  for (const t of svg.querySelectorAll('text')) {
    if (!t.textContent.trim() || t.closest('[opacity="0"]')) continue;
    const r = t.getBoundingClientRect();
    if (!(r.width > 0)) continue;
    let k = m.a;
    const z = t.closest('g[transform^="translate"]');
    if (z) { const s = /scale\(([\d.]+)\)/.exec(z.getAttribute('transform')); if (s) k *= +s[1]; }
    const px = parseFloat(getComputedStyle(t).fontSize) * k;
    if (px < min) { min = px; qui = t.textContent.trim().slice(0, 30); }
  }
  return { min, qui, echelle: m.a };
});

test('lisibilité : aucun texte du dessin sous 10 px, à cinq tailles d’écran', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [nom, opts] of TAILLES) {
      await t.test(nom, async () => {
        const { page, contexte, journal } = await ouvrir(env, { ...opts, volet: 'replie', reducedMotion: 'reduce' });
        for (const vue of ['', '?perimetre=ondam', '?perimetre=dcsi', '?perimetre=pathologies', '?entite=agg_med&isoler=1']) {
          await page.goto(env.adresse + vue);
          await page.waitForSelector('[data-noeud]');
          await dessinAJour(page);
          const { min, qui, echelle } = await plusPetitTexteDuDessin(page);
          assert.ok(min >= 9.9, `${nom} ${vue || 'CSBM'} : « ${qui} » à ${min.toFixed(1)} px`);
          assert.ok(echelle >= 0.77, `${nom} ${vue || 'CSBM'} : le dessin est réduit à l’échelle ${echelle.toFixed(2)} (largeur utile < 700 px)`);
          assert.equal(await debordement(page), 0, 'défilement horizontal de la page');
        }
        assert.deepEqual(journal.erreurs, []);
        await contexte.close();
      });
    }
  } finally { await env.fermer(); }
});

test('téléphone : le glisser déplace la vue, le clic dans le vide et le zoom restent cohérents', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, contexte } = await ouvrir(env, { ...TELEPHONE, volet: 'replie', reducedMotion: 'reduce' });
    const x = () => page.locator('[data-noeud="agg_salaires"]').evaluate(g => g.getBoundingClientRect().x);
    await page.locator('.hf-diagramme').scrollIntoViewIfNeeded();
    assert.equal(await page.locator('.hf-indice-glisser').count(), 1, 'indice de glissement affiché à l’arrivée');
    const avant = await x();
    assert.ok(avant > 390, 'les destinations sont hors de l’écran à l’arrivée (' + avant + ')');
    const r = await page.locator('.hf-diagramme').boundingBox();
    const y = Math.round(r.y + 60);
    await gesteTactile(page, [['pointerdown', 1, 300, y], ['pointermove', 1, 200, y], ['pointermove', 1, 100, y], ['pointermove', 1, 20, y], ['pointerup', 1, 20, y]]);
    const apres = await x();
    assert.ok(Math.abs(avant - apres - 280) < 8, `déplacement de 280 px attendu, obtenu ${avant - apres}`);
    assert.equal(await page.locator('.hf-indice-glisser').count(), 0, 'indice retiré après un déplacement');
    // un glisser n'est pas un clic dans le vide : la vue reste celle de l'arrivée (aucun cran remonté, aucune fenêtre)
    assert.equal(await page.locator('.hf-ariane').count(), 0);
    // zoom du bouton « + » : l'échelle augmente, « Recentrer » rend la vue d'origine
    const echelle = () => page.evaluate(() => document.querySelector('.hf-diagramme svg').getScreenCTM().a);
    const e0 = await echelle();
    await page.getByRole('button', { name: 'Zoom avant' }).click();
    assert.ok(await page.evaluate(() => /scale\(1\.2/.test(document.querySelector('.hf-diagramme svg > g').getAttribute('transform'))));
    await page.getByRole('button', { name: 'Recentrer le diagramme' }).click();
    assert.ok(Math.abs(await x() - avant) < 2);
    assert.ok(Math.abs(await echelle() - e0) < 0.001);
    await contexte.close();
  } finally { await env.fermer(); }
});

test('cibles : 24 px au moins, 44 px au toucher', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    // souris : 24 px
    let o = await ouvrir(env, { viewport: { width: 1280, height: 720 }, volet: 'replie' });
    // version 0.79.0 : la case entière est la cible du périmètre (zone étendue du libellé) et, pour le reste à charge et les
    // importations, de la fenêtre (clic sur la case) : on mesure alors la case
    const mesures = page => page.evaluate(() => [...document.querySelectorAll('.hf-puce, .hf-tuile-info')].filter(e => e.offsetParent).map(e => { const zone = e.matches('.hf-indicateurs .hf-choix, .hf-famille.indicateurs .hf-tuile-info') ? e.closest('.hf-indicateur') : e; const r = zone.getBoundingClientRect(); return [e.className.split(' ')[0] + ' ' + (e.getAttribute('aria-label') || e.textContent.trim()), r.width, r.height]; }));
    for (const [nom, w, h] of await mesures(o.page)) assert.ok(w >= 24 && h >= 24, `${nom} : ${w} × ${h}`);
    await o.contexte.close();
    // toucher : 44 px (zone cliquable des boutons « i » étendue, vérifiée à 20 px de leur centre)
    o = await ouvrir(env, { ...TELEPHONE, volet: 'replie' });
    for (const [nom, , h] of await mesures(o.page)) if (nom.startsWith('hf-puce')) assert.ok(h >= 43.5, `${nom} : hauteur ${h}`);
    // au téléphone, les tuiles forment un ruban défilant (version 0.71.0) : chaque bouton est amené à l'écran
    const ok = await o.page.evaluate(() => [...document.querySelectorAll('.hf-tuile-info')].map(b => {
      b.scrollIntoView({ block: 'nearest', inline: 'center' });
      const r = b.getBoundingClientRect(), cx = r.x + r.width / 2, cy = r.y + r.height / 2;
      return [[-20, 0], [20, 0], [0, -20], [0, 20]].every(([dx, dy]) => { const e = document.elementFromPoint(cx + dx, cy + dy); return e === b; });
    }));
    // version 0.79.0 : reste à charge, importations, et le « i » du périmètre choisi (bande du sous-titre) ;
    // version 0.80.0 : établissements
    // version 0.83 : un « i » par case (huit), plus dans la bande du sous-titre
    // version 0.93 : la fiabilité des chiffres est dans le panneau « Sources », plus à côté des années
    assert.equal(ok.length, 8);
    assert.ok(ok.every(Boolean), 'zone cliquable des boutons « i » : ' + ok);
    // boutons « i » des titres de colonnes du diagramme : zone d'au moins 44 px au toucher
    const hauteur = await o.page.evaluate(() => [...document.querySelectorAll('[data-info] rect')].map(r => r.getBoundingClientRect()).map(r => [r.width, r.height]));
    assert.ok(hauteur.length >= 3 && hauteur.every(([w, h]) => w >= 40 && h >= 40), JSON.stringify(hauteur));
    await o.contexte.close();
  } finally { await env.fermer(); }
});

test('clavier : Échap dans « Partager » rend le focus au bouton, Échap quitte la démo', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, contexte } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
    const partager = page.getByRole('button', { name: 'Partager', exact: true });
    await partager.focus(); await page.keyboard.press('Enter');
    await page.keyboard.press('Tab');
    assert.equal(await partager.getAttribute('aria-expanded'), 'true');
    await page.keyboard.press('Escape');
    assert.equal(await partager.getAttribute('aria-expanded'), 'false');
    assert.equal(await page.evaluate(() => document.activeElement.classList.contains('hf-menu-bouton')), true, 'focus rendu à « Partager »');
    // « Thèmes » : Échap ferme le choix et rend le focus au bouton ; Échap
    // quitte un parcours, le focus revient à « Thèmes » ; Échap quitte la
    // démo, le focus revient à « Démo » (version 0.69.0)
    const thematiques = page.getByRole('button', { name: 'Thèmes', exact: true });
    const demo = page.getByRole('button', { name: 'Démo', exact: true });
    const focusSur = classe => page.evaluate(c => document.activeElement.classList.contains(c), classe);
    await thematiques.focus(); await page.keyboard.press('Enter');
    await page.getByRole('dialog').waitFor();
    await page.keyboard.press('Escape');
    await page.getByRole('dialog').waitFor({ state: 'detached' });
    await page.waitForFunction(() => document.activeElement.classList.contains('hf-thematiques-bouton'));
    await page.keyboard.press('Enter');
    await page.locator('[data-parcours="parcours-ondam"]').focus(); await page.keyboard.press('Enter');
    await page.locator('.hf-carte-parcours').waitFor();
    await page.getByRole('button', { name: /Suivant/ }).focus();
    await page.keyboard.press('Escape');
    await page.locator('.hf-carte-parcours').waitFor({ state: 'detached' });
    assert.equal(await focusSur('hf-thematiques-bouton'), true, 'focus rendu à « Thèmes »');
    await demo.focus(); await page.keyboard.press('Enter');
    await page.locator('.hf-carte-parcours').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('.hf-carte-parcours').waitFor({ state: 'detached' });
    assert.equal(await focusSur('hf-demo-bouton'), true, 'focus rendu à « Démo »');
    // depuis la carte (focus à l'intérieur) : même résultat
    await demo.click();
    await page.getByRole('button', { name: /Suivant/ }).focus();
    await page.keyboard.press('Escape');
    await page.locator('.hf-carte-parcours').waitFor({ state: 'detached' });
    assert.equal(await focusSur('hf-demo-bouton'), true);
    await contexte.close();
  } finally { await env.fermer(); }
});

test('HTML : aucun texte sous 11 px (page, fenêtres « i », fiche)', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [nom, opts] of [['1280', TAILLES[1][1]], ['390', TELEPHONE]]) {
      const { page, contexte } = await ouvrir(env, { ...opts, volet: 'replie' });
      for (const vue of ['', '?panneau=info-csbm', '?entite=agg_med', '?panneau=tableau']) {
        await page.goto(env.adresse + vue); await page.waitForSelector('[data-noeud]');
        const petits = await page.evaluate(() => {
          const r = new Set();
          for (const e of document.querySelectorAll('body *')) {
            if (e.closest('svg') || e.closest('.hf-invisible') || !e.offsetParent) continue;
            if (![...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim())) continue;
            const px = parseFloat(getComputedStyle(e).fontSize);
            if (px < 10.95) r.add(`${e.tagName.toLowerCase()}.${String(e.className).split(' ')[0]} ${px}px « ${e.textContent.trim().slice(0, 20)} »`);
          }
          return [...r];
        });
        assert.deepEqual(petits, [], `${nom} ${vue || 'arrivée'}`);
      }
      await contexte.close();
    }
  } finally { await env.fermer(); }
});

// Version 0.63.0 (décision de l'auteur) : au téléphone, bandeau compact figé
// sur une ligne ; les onglets défilent horizontalement dans leur ligne, celui
// de la page est amené à l'écran ; la page elle-même ne défile pas en largeur.
test('documentation à 390 px : bandeau figé sur une ligne, onglet de la page visible, pas de défilement horizontal', { skip: SAUT, timeout: 60000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const contexte = await env.navigateur.newContext(TELEPHONE);
    const page = await contexte.newPage();
    for (const doc of PAGES_DOC.map(p => p.fichier.replace('.html', ''))) {
      await page.goto(`${env.adresse}${doc}.html`);
      const liens = await page.evaluate(() => [...document.querySelectorAll('.doc-nav a')].map(a => { const r = a.getBoundingClientRect(); return [a.textContent.trim(), r.left, r.right, a.getAttribute('aria-current')]; }));
      assert.equal(liens.length, PAGES_DOC.length); // onze pages depuis la version 0.80
      const courant = liens.find(l => l[3] === 'page');
      assert.ok(courant && courant[1] >= 0 && courant[2] <= 390, `${doc} : onglet de la page visible (${courant && courant[1]}–${courant && courant[2]})`);
      // une seule ligne d'onglets, que l'on fait défiler
      const hauts = await page.evaluate(() => new Set([...document.querySelectorAll('.doc-nav a')].map(a => Math.round(a.getBoundingClientRect().top))).size);
      assert.equal(hauts, 1, `${doc} : onglets sur une ligne`);
      assert.equal(await page.evaluate(() => getComputedStyle(document.querySelector('.doc-nav ul')).overflowX), 'auto', `${doc} : ligne d'onglets défilante`);
      // bandeau figé et compact après défilement de la page
      await page.evaluate(() => window.scrollTo(0, 1200));
      const entete = await page.evaluate(() => { const r = document.querySelector('.doc-entete').getBoundingClientRect(); return [r.top, r.height]; });
      assert.ok(Math.abs(entete[0]) < 1 && entete[1] <= 64, `${doc} : bandeau figé (${entete[0]}, ${entete[1]} px)`);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true, doc);
    }
    await contexte.close();
  } finally { await env.fermer(); }
});

test('impression de la vue : textes de 6,5 pt au moins (7,9 pt dans le PDF)', { skip: SAUT, timeout: 60000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const opts of [TAILLES[0][1], TELEPHONE]) {
      const { page, contexte } = await ouvrir(env, { ...opts, volet: 'replie' });
      await page.evaluate(() => { window.print = () => {}; });
      const diffuser = page.locator('.hf-bascule-diffuser');
      if (await diffuser.isVisible()) await diffuser.click();
      await page.getByRole('button', { name: 'Télécharger', exact: true }).click();
      await page.getByRole('button', { name: 'Imprimer la vue' }).click();
      // largeur de la zone imprimable (A4 paysage, marges de 12 mm : 273 mm)
      await page.setViewportSize({ width: 1032, height: 900 });
      await page.emulateMedia({ media: 'print' });
      await page.waitForTimeout(500);
      const { min } = await plusPetitTexteDuDessin(page);
      // émulation à l'écran (la zone imprimable réelle donne 7,9 pt dans le PDF) : plancher de 6,5 pt ; avant la version 0.48.0, 4,5 pt
      assert.ok(min * 0.75 >= 6.5, `texte imprimé à ${(min * 0.75).toFixed(1)} pt`);
      await contexte.close();
    }
  } finally { await env.fermer(); }
});
