// Version 0.78.0 : Télécharger, Partager et Plein écran quittent la barre
// d'outils pour le groupe flottant du diagramme (sous-groupe « Diffuser » en
// haut, navigation dessous, séparés par un filet) ; Couleur des flux et Style
// passent dans la bande de consigne, entre Légende et Sources. Vérifie : ordre
// des commandes, libellés accessibles et infobulles, menus ouverts vers la
// gauche sans sortir de la fenêtre, clavier (Entrée, Échap, focus rendu),
// commandes masquées, plein écran, groupe horizontal sur fenêtre basse et au
// téléphone, bande de consigne sans recouvrement de 1024 à 1920 px et au
// téléphone, accessibilité (axe).

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { RACINE } from './aides.mjs';
import { SAUT, demarrer, ouvrir } from './navigateur.mjs';

const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');

const mesures = page => page.evaluate(() => {
  const g = document.querySelector('.hf-zoom-flottant');
  const r = e => e.getBoundingClientRect();
  const boutons = [...g.querySelectorAll('button')].filter(b => b.offsetParent).map(b => ({ nom: b.getAttribute('aria-label'), titre: b.title, x: Math.round(r(b).x), y: Math.round(r(b).y) }));
  const consigne = [...document.querySelectorAll('.hf-consigne-boutons > .hf-outil, .hf-consigne-boutons .hf-filtre-bouton')].filter(e => e.offsetParent).map(e => ({ texte: e.textContent.replace(/\s+/g, ' ').trim(), b: r(e) }));
  const recouvrements = [];
  for (let i = 0; i < consigne.length; i++) for (let j = i + 1; j < consigne.length; j++) {
    const a = consigne[i].b, b = consigne[j].b;
    if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 0.5 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 0.5) recouvrements.push(consigne[i].texte + ' × ' + consigne[j].texte);
  }
  const texte = document.querySelector('.hf-consigne-texte');
  if (texte && texte.offsetParent) for (const c of consigne) {
    const a = r(texte), b = c.b;
    const t = document.createRange(); t.selectNodeContents(texte); const tb = t.getBoundingClientRect();
    if (Math.min(tb.right, b.right) - Math.max(tb.left, b.left) > 0.5 && Math.min(tb.bottom, b.bottom) - Math.max(tb.top, b.top) > 0.5 && a.width) recouvrements.push('consigne × ' + c.texte);
  }
  const outils = document.querySelector('#hf-barre-outils');
  return {
    boutons, recouvrements, ordreConsigne: consigne.map(c => c.texte.split(' ')[0]),
    horsFenetre: consigne.filter(c => c.b.right > innerWidth + 1 || c.b.left < -1).map(c => c.texte),
    debord: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    barreSansDiffuser: !!outils && !outils.querySelector('.hf-menu-bouton, .hf-plein-ecran, [data-filtre="flux"], [data-filtre="style"]'),
    filet: (() => { const d = g.querySelector('.hf-flottant-diffuser'), s = getComputedStyle(d); return s.borderBottomWidth !== '0px' || s.borderRightWidth !== '0px'; })(),
    horizontal: (() => { const [a, b] = [...g.querySelectorAll('.hf-icone')].filter(x => x.offsetParent); return Math.abs(r(a).y - r(b).y) < 2; })(),
  };
});

test('groupe flottant : diffuser puis naviguer, menus vers la gauche, clavier, commandes masquées, plein écran', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    await t.test('1440 px : ordre, libellés, menus, clavier, axe', async () => {
      const { page, journal, contexte } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie', reducedMotion: 'reduce' });
      await page.goto(env.adresse);
      await page.waitForSelector('[data-noeud]');
      const m = await mesures(page);
      assert.deepEqual(m.boutons.map(b => b.nom), ['Télécharger', 'Partager', 'Plein écran', 'Masquer les commandes', 'Zoom avant', 'Zoom arrière', 'Recentrer le diagramme', 'Aide : gestes et raccourcis']);
      assert.ok(m.boutons.every(b => b.titre), 'infobulle sur chaque icône');
      assert.ok(m.boutons.every((b, i) => i === 0 || b.y > m.boutons[i - 1].y), 'groupe vertical');
      // en haut à droite du cadre (version 0.99.1, demande de l'auteur)
      const place = await page.evaluate(() => { const g = document.querySelector('.hf-zoom-flottant').getBoundingClientRect(), d = document.querySelector('.hf-dessin').getBoundingClientRect(); return { haut: g.top - d.top, droite: d.right - g.right }; });
      assert.ok(place.haut >= 0 && place.haut <= 12 && place.droite >= 0 && place.droite <= 12, 'en haut à droite : ' + JSON.stringify(place));
      assert.ok(m.filet, 'filet entre les sous-groupes');
      assert.ok(m.barreSansDiffuser, 'barre d’outils sans Diffuser ni Apparence');
      assert.deepEqual(m.ordreConsigne, ['Couleur', 'Style', 'Légende', 'Sources']);
      // menu « Télécharger » : à gauche du groupe, dans la fenêtre
      const bouton = page.locator('.hf-menu-bouton[data-menu-bouton="telecharger"]');
      await bouton.focus();
      await page.keyboard.press('Enter');
      const liste = page.locator('#hf-menu-telecharger');
      await liste.waitFor();
      const [lb, bb] = [await liste.boundingBox(), await bouton.boundingBox()];
      assert.ok(lb.x + lb.width <= bb.x, 'liste à gauche du bouton');
      assert.ok(lb.y >= 0 && lb.y + lb.height <= 900, 'liste dans la fenêtre');
      assert.ok(await liste.getByRole('button', { name: 'Image PNG' }).isVisible());
      await page.addScriptTag({ path: AXE });
      const fautes = await page.evaluate(async () => (await window.axe.run(document.querySelector('.hf-zoom-flottant'), { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] }, resultTypes: ['violations'] })).violations.map(v => v.id));
      assert.deepEqual(fautes, []);
      const fautesConsigne = await page.evaluate(async () => (await window.axe.run(document.querySelector('.hf-consigne'), { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] }, resultTypes: ['violations'] })).violations.map(v => v.id));
      assert.deepEqual(fautesConsigne, []);
      await page.keyboard.press('Escape');
      assert.equal(await bouton.getAttribute('aria-expanded'), 'false');
      assert.equal(await page.evaluate(() => document.activeElement.dataset.menuBouton), 'telecharger', 'focus rendu au bouton');
      // les menus et panneaux de la bande s'ouvrent devant le groupe, sans rien de couvert (version 0.99.1)
      for (const [ouvrir, zone] of [['[data-filtre="flux"] .hf-filtre-bouton', '[data-filtre="flux"] [role="option"]'], ['[data-filtre="style"] .hf-filtre-bouton', '[data-filtre="style"] [role="option"]'], ['.hf-bande-bouton >> nth=0', '.hf-bande-panneau:not([hidden])'], ['.hf-bande-bouton >> nth=1', '.hf-bande-panneau:not([hidden])']]) {
        await page.locator(ouvrir).click();
        await page.locator(zone).first().waitFor();
        const couverts = await page.evaluate(z => [...document.querySelectorAll(z)].filter(e => e.offsetParent).flatMap(e => {
          const b = e.getBoundingClientRect(), r = [];
          for (const x of [b.left + 4, b.left + b.width / 2, b.right - 30]) for (const y of [b.top + 4, b.top + b.height / 2]) { const v = document.elementFromPoint(x, Math.min(y, innerHeight - 2)); if (!v || !e.contains(v)) r.push(z + ' : ' + (v ? v.outerHTML.slice(0, 60) : 'rien')); }
          return r;
        }), zone);
        assert.deepEqual(couverts, []);
        await page.keyboard.press('Escape');
      }
      // commandes masquées : la barre disparaît, le groupe flottant et la bande de consigne (Apparence) restent
      await page.locator('.hf-bascule-barre').click();
      assert.equal(await page.locator('#hf-barre-outils').isVisible(), false);
      for (const sel of ['.hf-menu-bouton[data-menu-bouton="partager"]', '.hf-plein-ecran', '[data-filtre="flux"] .hf-filtre-bouton', '[data-filtre="style"] .hf-filtre-bouton']) assert.ok(await page.locator(sel).isVisible(), sel);
      await page.locator('.hf-bascule-barre').click();
      // plein écran : le bouton devient « Quitter le plein écran » ; Diffuser reste accessible
      await page.locator('.hf-plein-ecran').click();
      await page.waitForSelector('.hf-root.presentation');
      assert.equal(await page.locator('.hf-zoom-flottant .hf-plein-ecran').getAttribute('aria-label'), 'Quitter le plein écran');
      assert.ok(await page.locator('.hf-menu-bouton[data-menu-bouton="telecharger"]').isVisible());
      await page.locator('.hf-menu-bouton[data-menu-bouton="partager"]').click();
      assert.ok(await page.locator('#hf-menu-partager').getByRole('button', { name: 'Copier le lien' }).isVisible());
      await page.keyboard.press('Escape');
      await page.locator('.hf-zoom-flottant .hf-plein-ecran').click();
      await page.waitForSelector('.hf-root:not(.presentation)');
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    });
    for (const [w, h, horizontal] of [[1366, 560, true], [1024, 768, true], [390, 844, true]]) {
      await t.test(`${w} × ${h} : groupe horizontal, menus dans la fenêtre`, async () => {
        const { page, journal, contexte } = await ouvrir(env, { viewport: { width: w, height: h }, volet: 'replie', reducedMotion: 'reduce' });
        await page.goto(env.adresse);
        await page.waitForSelector('[data-noeud]');
        const m = await mesures(page);
        assert.equal(m.horizontal, horizontal);
        assert.equal(m.debord, 0);
        for (const menu of ['telecharger', 'partager']) {
          await page.locator(`.hf-menu-bouton[data-menu-bouton="${menu}"]`).click();
          const lb = await page.locator('#hf-menu-' + menu).boundingBox();
          assert.ok(lb.x >= 0 && lb.x + lb.width <= w + 1 && lb.y >= 0, `${menu} dans la fenêtre`);
          await page.keyboard.press('Escape');
        }
        assert.deepEqual(journal.erreurs, []);
        await contexte.close();
      });
    }
  } finally { await env.fermer(); }
});

test('bande de consigne : Couleur des flux, Style, Légende, Sources sans recouvrement, de 1920 à 1024 px et au téléphone', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal, contexte } = await ouvrir(env, { viewport: { width: 1920, height: 1000 }, volet: 'replie', reducedMotion: 'reduce' });
    for (const q of ['', '?perimetre=professions', '?perimetre=pathologies', '?comparer=2021']) {
      await page.goto(env.adresse + q);
      await page.waitForSelector('[data-noeud]');
      for (const [w, h] of [[1920, 1000], [1440, 900], [1280, 720], [1100, 800], [1024, 768], [390, 844]]) {
        await page.setViewportSize({ width: w, height: h });
        await page.waitForTimeout(150);
        const m = await mesures(page);
        assert.deepEqual(m.recouvrements, [], `${q || 'csbm'} ${w}`);
        assert.deepEqual(m.horsFenetre, [], `${q || 'csbm'} ${w}`);
        assert.equal(m.debord, 0, `${q || 'csbm'} ${w}`);
        // au téléphone (commandes affichées), « Couleurs » et « Style » sont dans la rangée du bouton « Filtres »
        if (w > 767) assert.deepEqual(m.ordreConsigne, ['Couleur', 'Style', 'Légende', 'Sources'], `${q || 'csbm'} ${w}`);
        else {
          assert.deepEqual(m.ordreConsigne, ['Légende', 'Sources'], `${q || 'csbm'} ${w}`);
          assert.equal(await page.locator('.hf-outils-telephone [data-filtre="flux"]').isVisible(), true);
          assert.equal(await page.locator('.hf-outils-telephone [data-filtre="style"]').isVisible(), true);
        }
      }
    }
    // téléphone, commandes masquées : les quatre boutons sous la consigne, seconde ligne de la bande
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(env.adresse + '?commandes=masquees');
    await page.waitForSelector('[data-noeud]');
    const m = await mesures(page);
    assert.deepEqual(m.ordreConsigne, ['Couleur', 'Style', 'Légende', 'Sources']);
    assert.deepEqual(m.recouvrements, []);
    assert.equal(m.debord, 0);
    assert.deepEqual(journal.erreurs, []);
    await contexte.close();
  } finally { await env.fermer(); }
});
