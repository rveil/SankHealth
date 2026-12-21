// Version 0.82 (demande de l'auteur) : arborescence commune des pages de
// documentation — Documentation (bandeau) → page → onglets → chapitres →
// sections. Le titre de la page et sa rangée d'onglets forment une bande
// collée sous le bandeau, sur toute la largeur ; le sommaire de gauche (les
// chapitres de l'onglet affiché) se place sous elle et reste visible ; les
// ancres s'arrêtent sous elle. Au téléphone, la bande reste lisible, les
// onglets défilent dans leur rangée, jamais la page.

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { RACINE, lireTexte } from './aides.mjs';
import { SAUT, demarrer } from './navigateur.mjs';
import { PAGES_DOC } from '../src/documentation/pages.js';

const PAGES = PAGES_DOC.map(p => p.fichier);
const TELEPHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 };
const ORDINATEUR = { viewport: { width: 1440, height: 900 } };
const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');
const rect = e => { const r = e.getBoundingClientRect(); return { haut: Math.round(r.top), bas: Math.round(r.bottom), gauche: Math.round(r.left), droite: Math.round(r.right), hauteur: Math.round(r.height) }; };

test('bande : construite par le script commun, sans rangée de lettres dans le sommaire', () => {
  const page = lireTexte('src/documentation/page.js'), sommaire = lireTexte('src/documentation/sommaire.js'), css = lireTexte('assets/documentation.css');
  assert.match(page, /function installerBande\(/);
  assert.doesNotMatch(sommaire, /parLettres|doc-sommaire-lettre/);
  assert.doesNotMatch(css, /doc-sommaire-lettre/);
  assert.match(css, /\.doc-bande \{[^}]*position: sticky/);
  assert.match(css, /scroll-margin-top/);
  // le registre des sources ne demandait plus de lettres : l'attribut a disparu
  for (const p of PAGES) assert.doesNotMatch(lireTexte(p), /data-sommaire-lettres/, p);
});

test('bande collante : titre et onglets sous le bandeau, sommaire dessous, ancres visibles (ordinateur et téléphone)', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [nom, opts] of [['ordinateur', ORDINATEUR], ['téléphone', TELEPHONE]]) {
      const contexte = await env.navigateur.newContext(opts);
      const page = await contexte.newPage();
      const erreurs = [];
      page.on('pageerror', e => erreurs.push(e.message));
      for (const p of PAGES) {
        await page.goto(env.adresse + p);
        await page.waitForSelector('html[data-charge="oui"]');
        const bande = page.locator('main > .doc-bande');
        assert.equal(await bande.count(), 1, `${nom} ${p} : bande`);
        assert.equal(await bande.locator('h1').count(), 1, `${nom} ${p} : titre dans la bande`);
        assert.equal(await bande.evaluate(e => getComputedStyle(e).position), 'sticky', `${nom} ${p}`);
        // les onglets de la page, s'il y en a, sont dans la bande
        const onglets = await page.locator('[role="tab"]').count();
        assert.equal(await bande.locator('[role="tab"]').count(), onglets, `${nom} ${p} : onglets dans la bande`);
        // fond étendu à toute la largeur de la fenêtre, sans débordement
        // version 0.82 (retour de l'auteur) : la bande prend le fond de la page, opaque ; seul le bandeau reste blanc
        const [fondBande, fondPage, fondEntete, debord] = await page.evaluate(() => [getComputedStyle(document.querySelector('.doc-bande')).backgroundColor, getComputedStyle(document.body).backgroundColor, getComputedStyle(document.querySelector('.doc-entete')).backgroundColor, getComputedStyle(document.querySelector('.doc-bande')).borderImageOutset]);
        assert.equal(fondBande, fondPage, `${nom} ${p} : fond de la page`);
        assert.equal(fondEntete, 'rgb(255, 255, 255)', `${nom} ${p} : bandeau blanc`);
        assert.match(debord, /\d{3,}px/, `${nom} ${p} : fond pleine largeur`);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, `${nom} ${p} : débordement horizontal`);
        // après défilement : bandeau en haut, bande juste dessous, sommaire sous la bande
        await page.evaluate(() => scrollTo(0, Math.min(1500, document.documentElement.scrollHeight - innerHeight - 400)));
        await page.waitForTimeout(100);
        const [entete, b, s] = await page.evaluate(f => ['.doc-entete', '.doc-bande', '.doc-sommaire'].map(x => document.querySelector(x)).map(e => e && eval(f)(e)), rect.toString());
        assert.ok(Math.abs(entete.haut) <= 1, `${nom} ${p} : bandeau figé`);
        assert.ok(Math.abs(b.haut - entete.bas) <= 1, `${nom} ${p} : bande sous le bandeau (${b.haut} / ${entete.bas})`);
        if (nom === 'téléphone') assert.ok(b.hauteur <= 100, `${nom} ${p} : bande de ${b.hauteur} px`);
        if (s) assert.ok(s.haut >= b.bas - 1, `${nom} ${p} : sommaire sous la bande (${s.haut} / ${b.bas})`);
        if (nom === 'ordinateur' && s) {
          assert.ok(s.droite <= (await page.locator('.doc-corps').evaluate(e => e.getBoundingClientRect().left)), `${p} : sommaire à gauche`);
          assert.ok(s.haut <= b.bas + 20, `${p} : sommaire collé sous la bande (${s.haut} / ${b.bas})`);
        }
        // une ancre de chapitre s'arrête sous la bande (et la ligne du sommaire au téléphone)
        const lien = page.locator('.doc-sommaire a').last();
        if (await lien.count()) {
          const h = (await lien.getAttribute('href')).slice(1);
          await page.evaluate(i => { location.hash = '#' + i; document.getElementById(i).scrollIntoView(); }, h);
          await page.waitForTimeout(100);
          const [cible, bas] = await page.evaluate(i => {
            const sommaire = document.querySelector('.doc-sommaire-bouton');
            const ligne = sommaire && sommaire.offsetParent ? sommaire.getBoundingClientRect().bottom : 0;
            return [document.getElementById(i).getBoundingClientRect().top, Math.max(document.querySelector('.doc-bande').getBoundingClientRect().bottom, ligne)];
          }, h);
          const finDePage = await page.evaluate(() => innerHeight + scrollY >= document.documentElement.scrollHeight - 2);
          assert.ok(cible >= bas - 1 || finDePage, `${nom} ${p} : ancre #${h} sous la bande (${cible} / ${bas})`);
        }
      }
      // téléphone : les onglets défilent dans leur rangée
      if (nom === 'téléphone') {
        await page.goto(env.adresse + 'guide.html');
        await page.waitForSelector('html[data-charge="oui"]');
        const rangee = page.locator('.doc-bande .sm-onglets');
        assert.equal(await rangee.evaluate(e => getComputedStyle(e).overflowX), 'auto');
        assert.ok(await rangee.evaluate(e => e.scrollWidth > e.clientWidth), 'onglets plus larges que l’écran');
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0);
        assert.equal(await page.locator('.doc-bande h1').evaluate(e => parseFloat(getComputedStyle(e).fontSize) >= 18), true, 'titre lisible');
      }
      assert.deepEqual(erreurs, []);
      await contexte.close();
    }
  } finally { await env.fermer(); }
});

test('glossaire : sommaire des sigles et termes de l’onglet, sans lettres ; Données : chapitres sous la bande ; axe-core', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [nom, opts] of [['ordinateur', ORDINATEUR], ['téléphone', TELEPHONE]]) {
      const contexte = await env.navigateur.newContext(opts);
      const page = await contexte.newPage();
      await page.goto(env.adresse + 'glossaire.html');
      await page.waitForSelector('html[data-charge="oui"]');
      for (const onglet of await page.locator('.doc-bande [role="tab"]').all()) {
        await onglet.click();
        const entrees = await page.locator('[role="tabpanel"]:not([hidden]) section.entree h3').evaluateAll(hs => hs.map(h => { const c = h.cloneNode(true); for (const x of c.querySelectorAll('.sommaire-exclu')) x.remove(); return c.textContent.replace(/\s+/g, ' ').trim(); }));
        assert.ok(entrees.length >= 20, `${nom} : entrées de l’onglet`);
        assert.deepEqual(await page.locator('.doc-sommaire-niveau1 > li > a').allTextContents(), entrees, `${nom} : sommaire = entrées de l’onglet`);
        assert.equal(await page.locator('.doc-sommaire button[data-lettre], .doc-sommaire-lettres').count(), 0, `${nom} : pas de lettres`);
        assert.ok((await page.locator('.doc-sommaire-niveau1 > li > a').allTextContents()).every(x => x.length > 1), `${nom} : pas d’initiale seule`);
      }
      // axe-core, en haut puis après défilement, sur le Glossaire et les Données
      for (const p of ['glossaire.html', 'cartographie.html']) {
        await page.goto(env.adresse + p);
        await page.waitForSelector('html[data-charge="oui"]');
        for (const y of [0, 1400]) {
          await page.evaluate(v => scrollTo(0, v), y);
          if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ path: AXE });
          const violations = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] }))
            .violations.map(v => `${v.id} : ${v.help} — ${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')}`));
          assert.deepEqual(violations, [], `${nom} ${p} (${y})`);
        }
      }
      await contexte.close();
    }
  } finally { await env.fermer(); }
});
