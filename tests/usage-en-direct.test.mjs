// Lot 4 — usage en direct, dans un vrai navigateur (Playwright + Chromium, si
// disponibles) : téléphone et tablette, clavier, tableau des flux, exports,
// mode présentation, légende de la vue, mouvement réduit.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SAUT, playwright, demarrer, ouvrir, debordement, gesteTactile, chevauchementsLibelles } from './navigateur.mjs';
import { lireCsv, ENTETES } from '../src/export-csv.js';

const nombre = s => Number(s.replace(',', '.'));
// Année affichée par défaut, lue dans les données (lot 1 : dernière année, provisoire).
const AGREGATS = JSON.parse(fs.readFileSync(new URL('../data/agregats.json', import.meta.url), 'utf8'));
const DEF = String(AGREGATS.annee_par_defaut);
const PROV = !!AGREGATS.annees[DEF].donnees_provisoires;
const FORMATS = playwright ? [
  ['téléphone portrait', playwright.devices['iPhone 13']],
  ['téléphone paysage', playwright.devices['iPhone 13 landscape']],
  ['petit téléphone', { viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true }],
  ['tablette portrait', { viewport: { width: 768, height: 1024 }, hasTouch: true }],
  ['tablette paysage', { viewport: { width: 1024, height: 768 }, hasTouch: true }],
] : [];

test('téléphone et tablette', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [nom, options] of FORMATS) {
      await t.test(nom, async () => {
        const { page, contexte, journal } = await ouvrir(env, options);
        const largeur = page.viewportSize().width;
        assert.equal(await debordement(page), 0, 'aucun débordement horizontal');
        const telephone = largeur < 768;

        // réglages : repliés sur téléphone, dépliables ; visibles sur tablette
        const replier = page.getByRole('button', { name: /Réglages et filtres/ });
        const ondam = page.getByRole('button', { name: 'ONDAM', exact: true });
        if (telephone) {
          assert.ok(await replier.isVisible());
          assert.equal(await replier.getAttribute('aria-expanded'), 'false');
          assert.ok(!(await ondam.isVisible()), 'réglages repliés');
          await replier.tap();
          assert.equal(await replier.getAttribute('aria-expanded'), 'true');
        } else {
          assert.ok(!(await replier.isVisible()));
        }
        await ondam.tap();
        assert.match(await page.locator('.hf-bandeau').textContent(), /ONDAM/);
        assert.equal(await debordement(page), 0, 'aucun débordement, réglages ouverts, vue ONDAM');
        await page.getByRole('button', { name: 'CSBM', exact: true }).tap();
        if (telephone) await replier.tap();

        // diagramme réduit pour tenir dans la largeur
        const boite = await page.locator('.hf-diagramme svg').boundingBox();
        assert.ok(boite.width <= largeur + 0.5 && boite.width > largeur * 0.9, `largeur du diagramme ${boite.width}`);

        // toucher un nœud : survol, puis fiche
        const noeud = page.locator('[data-noeud="agg_es_pub"]');
        await noeud.scrollIntoViewIfNeeded();
        const r = await noeud.locator('rect').first().boundingBox();
        await page.touchscreen.tap(r.x + r.width / 2, r.y + Math.min(r.height / 2, 20));
        const bulle = page.locator('.hf-infobulle');
        await bulle.waitFor();
        assert.match(await bulle.textContent(), /Hôpitaux du secteur public.*touchez à nouveau/s);
        assert.equal(await page.getByRole('dialog').count(), 0, 'pas de fiche au premier toucher');
        await page.touchscreen.tap(r.x + r.width / 2, r.y + Math.min(r.height / 2, 20));
        const fiche = page.getByRole('dialog');
        await fiche.waitFor();
        assert.match(await fiche.textContent(), /Hôpitaux du secteur public/);
        if (telephone) {
          const f = await fiche.boundingBox();
          assert.ok(Math.abs(f.width - largeur) < 1 && f.x <= 0.5, `fiche plein écran (${f.x}, ${f.width})`);
        }
        await page.getByRole('button', { name: 'Fermer la fiche' }).tap();
        await fiche.waitFor({ state: 'detached' });

        // toucher le fond : fin du survol
        const d = await page.locator('.hf-diagramme').boundingBox();
        await page.touchscreen.tap(d.x + 4, d.y + d.height - 4);
        await bulle.waitFor({ state: 'detached' });

        assert.deepEqual(journal.horsOrigine, []);
        assert.deepEqual(journal.erreurs, []);
        await contexte.close();
      });
    }

    await t.test('déplacement au doigt et zoom à deux doigts', async () => {
      const { page, contexte } = await ouvrir(env, playwright.devices['iPhone 13']);
      const vue = page.locator('.hf-diagramme svg > g');
      const lire = async () => {
        const m = (await vue.getAttribute('transform')).match(/translate\(([-\d.e]+),([-\d.e]+)\) scale\(([-\d.e]+)\)/);
        return { px: +m[1], py: +m[2], z: +m[3] };
      };
      await page.locator('.hf-diagramme').scrollIntoViewIfNeeded();
      const b = await page.locator('.hf-diagramme').boundingBox();
      const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
      // un doigt : déplacement
      await gesteTactile(page, [['pointerdown', 1, cx, cy], ['pointermove', 1, cx + 30, cy + 20], ['pointerup', 1, cx + 30, cy + 20]]);
      let v = await lire();
      assert.ok(v.px > 30 && v.py > 20 && v.z === 1, `déplacement ${JSON.stringify(v)}`);
      // deux doigts qui s'écartent : zoom avant, borné
      await gesteTactile(page, [
        ['pointerdown', 1, cx - 20, cy], ['pointerdown', 2, cx + 20, cy],
        ['pointermove', 1, cx - 40, cy], ['pointermove', 2, cx + 40, cy],
        ['pointerup', 1, cx - 40, cy], ['pointerup', 2, cx + 40, cy],
      ]);
      v = await lire();
      assert.ok(Math.abs(v.z - 2) < 0.01, `zoom ${v.z}`);
      await gesteTactile(page, [
        ['pointerdown', 1, cx - 100, cy], ['pointerdown', 2, cx + 100, cy],
        ['pointermove', 1, cx - 1, cy], ['pointermove', 2, cx + 1, cy],
        ['pointerup', 1, cx, cy], ['pointerup', 2, cx, cy],
      ]);
      assert.equal((await lire()).z, 0.4, 'zoom borné à 0,4');
      await page.getByRole('button', { name: 'Recentrer le diagramme' }).tap();
      assert.deepEqual(await lire(), { px: 0, py: 0, z: 1 });
      await page.getByRole('button', { name: 'Zoom avant' }).tap();
      assert.ok((await lire()).z > 1);
      await contexte.close();
    });
  } finally {
    await env.fermer();
  }
});

test('clavier, tableau des flux, exports, présentation, légende', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 } });
    const actif = () => page.evaluate(() => {
      const a = document.activeElement;
      return { noeud: a && a.getAttribute('data-noeud'), nom: a && (a.getAttribute('aria-label') || a.textContent.trim()), dansFenetre: !!(a && a.closest('[role="dialog"]')) };
    });

    await t.test('lien d’évitement vers le diagramme', async () => {
      await page.keyboard.press('Tab');
      const lien = page.getByRole('link', { name: 'Aller au diagramme' });
      assert.ok(await lien.evaluate(el => el === document.activeElement));
      assert.ok((await lien.boundingBox()).y >= 0, 'visible au focus');
      await page.keyboard.press('Enter');
      assert.ok((await actif()).noeud, 'focus sur le premier nœud');
      await page.keyboard.press('Shift+Tab');
    });

    await t.test('tabulation jusqu’à un nœud, Entrée, fiche, Échap, focus rendu', async () => {
      await page.locator('body').focus();
      await page.evaluate(() => document.activeElement && document.activeElement.blur());
      let a;
      for (let i = 0; i < 80; i++) { await page.keyboard.press('Tab'); a = await actif(); if (a.noeud) break; }
      assert.ok(a.noeud, 'un nœud est atteignable au clavier');
      assert.equal(a.noeud, 'secu', 'premier nœud : premier financeur');
      assert.match(a.nom, /^Sécurité sociale, État et collectivités : \d+\s*Md€, [\d,]+\s*% de la CSBM/);
      // la mise en évidence au focus équivaut au survol
      await page.locator('.hf-infobulle').waitFor();
      assert.ok(await page.locator('.hf-diagramme svg > g > g:nth-of-type(5) text').count() > 0, 'montants des flux affichés');
      // ordre logique : colonne par colonne
      const ordre = [];
      for (let i = 0; i < 6; i++) { ordre.push((await actif()).noeud); await page.keyboard.press('Tab'); }
      assert.deepEqual(ordre.slice(0, 3), ['secu', 'amc', 'menages']);
      for (let i = 0; i < 6; i++) await page.keyboard.press('Shift+Tab');
      assert.equal((await actif()).noeud, 'secu');
      // focus visible
      const contour = await page.evaluate(() => getComputedStyle(document.activeElement.querySelector('rect')).strokeWidth);
      assert.equal(contour, '3px');
      await page.keyboard.press('Enter');
      const fiche = page.getByRole('dialog');
      await fiche.waitFor();
      assert.match(await fiche.textContent(), /Sécurité sociale, État et collectivités/);
      assert.ok((await actif()).dansFenetre, 'focus dans la fiche');
      for (let i = 0; i < 12; i++) { await page.keyboard.press('Tab'); assert.ok((await actif()).dansFenetre, 'focus piégé (Tab)'); }
      for (let i = 0; i < 5; i++) { await page.keyboard.press('Shift+Tab'); assert.ok((await actif()).dansFenetre, 'focus piégé (Maj+Tab)'); }
      await page.keyboard.press('Escape');
      await fiche.waitFor({ state: 'detached' });
      await page.waitForFunction(() => document.activeElement && document.activeElement.getAttribute('data-noeud') === 'secu');
      // Espace ouvre aussi la fiche
      await page.keyboard.press(' ');
      await fiche.waitFor();
      await page.getByRole('button', { name: 'Fermer la fiche' }).press('Enter');
      await fiche.waitFor({ state: 'detached' });
      await page.waitForFunction(() => document.activeElement && document.activeElement.getAttribute('data-noeud') === 'secu');
    });

    await t.test('noms accessibles des nœuds : libellé et montant', async () => {
      const noms = await page.locator('[data-noeud]').evaluateAll(els => els.map(e => [e.getAttribute('role'), e.getAttribute('tabindex'), e.getAttribute('aria-label')]));
      assert.ok(noms.length > 15);
      for (const [role, tab, nom] of noms) {
        assert.equal(role, 'button');
        assert.equal(tab, '0');
        assert.match(nom, /^.+ : -?[\d,]+\s*(Md€|M€), [\d,]+\s*% de la CSBM, (officiel|calculé|estimation)$/);
      }
    });

    await t.test('tableau des flux', async () => {
      const bouton = page.getByRole('button', { name: 'Tableau des flux' });
      await bouton.click();
      const fenetre = page.getByRole('dialog');
      await fenetre.waitFor();
      const lignes = fenetre.locator('tbody tr');
      const nbFlux = await page.locator('.hf-diagramme svg > g > g:nth-of-type(1) path').count();
      assert.equal(await lignes.count(), nbFlux, 'une ligne par flux dessiné');
      assert.deepEqual(await fenetre.locator('thead th').allTextContents(), ['Origine', 'Destination', 'Montant', 'Statut']);
      assert.match(await lignes.first().textContent(), /Sécurité sociale, État et collectivités.*Md€.*(Officiel|Calculé|Estimation)/);
      await page.keyboard.press('Escape');
      await fenetre.waitFor({ state: 'detached' });
      await page.waitForFunction(() => document.activeElement && document.activeElement.textContent.trim() === 'Tableau des flux');
      // vue ONDAM : flux de financement seulement
      await page.getByRole('button', { name: 'ONDAM', exact: true }).click();
      await bouton.click();
      assert.match(await fenetre.locator('h2').textContent(), new RegExp('ONDAM ' + DEF + (PROV ? ' \\(données provisoires\\)' : '')));
      assert.equal(await fenetre.locator('tbody tr').count(), await page.locator('.hf-diagramme svg > g > g:nth-of-type(1) path').count());
      await page.getByRole('button', { name: 'Fermer le tableau' }).click();
      await page.getByRole('button', { name: 'CSBM', exact: true }).click();
    });

    await t.test('export CSV cohérent avec les totaux', async () => {
      const [telechargement] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Exporter les données en CSV' }).click()]);
      assert.equal(telechargement.suggestedFilename(), `sankhealth-csbm-${DEF}.csv`);
      const octets = fs.readFileSync(await telechargement.path());
      assert.deepEqual([...octets.subarray(0, 3)], [0xef, 0xbb, 0xbf], 'UTF-8 avec BOM');
      const lignes = lireCsv(octets.toString('utf8'));
      assert.deepEqual(lignes[0], ENTETES);
      const fin = lignes.filter(l => l[0] === 'Nœud' && l[3] === 'Financeurs' && !l[1].startsWith('ecart'));
      const total = fin.reduce((s, l) => s + nombre(l[6]), 0);
      const indicateur = await page.locator('.hf-indicateur', { hasText: 'CSBM ' + DEF }).locator('.valeur').textContent();
      assert.equal(Math.round(total), Number(indicateur.replace(/\D/g, '')), `total ${total} / indicateur ${indicateur}`);
      const nbFlux = await page.locator('.hf-diagramme svg > g > g:nth-of-type(1) path').count();
      assert.equal(lignes.filter(l => l[0] === 'Flux').length, nbFlux);
      if (PROV) assert.ok(lignes.slice(1).every(l => l[l.length - 1] === 'provisoires'), 'caractère provisoire dans le CSV');
      assert.equal(lignes.filter(l => l[0] === 'Nœud').length, await page.locator('[data-noeud]').count());
    });

    await t.test('export de l’image en SVG et en PNG', async () => {
      const [svg] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: "Exporter l'image en SVG" }).click()]);
      assert.equal(svg.suggestedFilename(), `sankhealth-csbm-${DEF}.svg`);
      const texte = fs.readFileSync(await svg.path(), 'utf8');
      assert.match(texte, /^<\?xml/);
      assert.match(texte, /<svg[^>]+xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
      assert.match(texte, /@font-face/);
      assert.match(texte, /Hôpitaux du secteur public/);
      assert.match(texte, /DREES, comptes de la santé, édition \d{4}/);
      if (PROV) assert.match(texte, /données provisoires/, 'caractère provisoire dans l’image exportée');
      assert.match(texte, /translate\(0,0\) scale\(1\)/);
      assert.ok(!/tabindex/.test(texte));
      const [png] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), page.getByRole('button', { name: "Exporter l'image en PNG" }).click()]);
      assert.equal(png.suggestedFilename(), `sankhealth-csbm-${DEF}.png`);
      const o = fs.readFileSync(await png.path());
      assert.deepEqual([...o.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 'signature PNG');
      const largeur = o.readUInt32BE(16), hauteur = o.readUInt32BE(20);
      const vb = (await page.locator('.hf-diagramme svg').getAttribute('viewBox')).split(' ').map(Number);
      assert.equal(largeur, vb[2] * 2);
      assert.equal(hauteur, (vb[3] + 30) * 2);
    });

    await t.test('mode présentation : bouton et raccourci', async () => {
      const racine = page.locator('.hf-root');
      const taillePolice = () => page.evaluate(() => {
        const t = [...document.querySelectorAll('.hf-diagramme svg text')].find(e => /^(Sécurité sociale|AMO \+ État)/.test(e.textContent));
        return t.getBoundingClientRect().height;
      });
      const avant = await taillePolice();
      assert.match(await page.locator('.hf-aide').textContent(), /P : mode présentation/);
      await page.keyboard.press('p');
      await page.waitForFunction(() => document.querySelector('.hf-root').classList.contains('presentation'));
      assert.ok(!(await page.locator('.hf-entete').isVisible()), 'en-tête masqué');
      assert.ok(!(await page.getByRole('button', { name: 'ONDAM', exact: true }).isVisible()), 'réglages masqués');
      assert.ok(!(await page.locator('.hf-indicateurs').isVisible()), 'indicateurs masqués');
      const apres = await taillePolice();
      assert.ok(apres > avant * 1.2, `textes agrandis : ${avant} → ${apres}`);
      const d = await page.locator('.hf-diagramme').boundingBox();
      assert.ok(d.height > 900 * 0.7, `diagramme plein écran : ${d.height}`);
      assert.equal(await debordement(page), 0);
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('.hf-root').classList.contains('presentation'));
      const bouton = page.getByRole('button', { name: 'Présentation' });
      assert.equal(await bouton.getAttribute('aria-keyshortcuts'), 'P');
      await bouton.click();
      assert.match(await racine.getAttribute('class'), /presentation/);
      await page.getByRole('button', { name: 'Quitter la présentation' }).click();
      assert.doesNotMatch(await racine.getAttribute('class'), /presentation/);
      // le raccourci est sans effet dans une liste déroulante
      await page.getByLabel('Profession', { exact: true }).focus();
      await page.keyboard.press('p');
      assert.doesNotMatch(await racine.getAttribute('class'), /presentation/);
      // la touche a choisi une profession dans la liste (« Pharmaciens ») : depuis
      // le lot 3, ce filtre change la vue ; on revient à toutes les professions
      await page.getByLabel('Profession', { exact: true }).selectOption('');
    });

    await t.test('légende de la vue affichée', async () => {
      const legende = page.locator('.hf-legende');
      const ecarts = await page.locator('[data-noeud^="ecart_"]').count();
      if (ecarts) assert.match(await legende.textContent(), /écart de répartition/);
      else assert.doesNotMatch(await legende.textContent(), /écart de répartition/, 'symbole d’écart absent quand aucun écart n’est dessiné');
      assert.match(await legende.textContent(), /Destinations :/);
      assert.doesNotMatch(await legende.textContent(), /Optique médicale/);
      await page.getByRole('button', { name: 'Offreurs de soins', exact: true }).click();
      assert.match(await legende.textContent(), /Optique médicale/);
      await page.getByRole('button', { name: 'Offreurs de soins', exact: true }).click();
      await page.getByRole('button', { name: 'ONDAM', exact: true }).click();
      const t = await legende.textContent();
      assert.doesNotMatch(t, /Destinations :|écart de répartition|Intermédiaires :/);
      assert.match(t, /Postes de dépenses :.*FIR/s);
      await page.getByRole('button', { name: 'CSBM', exact: true }).click();
    });

    await t.test('aucune requête hors origine, aucune erreur en console', () => {
      assert.deepEqual(journal.horsOrigine, []);
      assert.deepEqual(journal.erreurs, []);
    });
  } finally {
    await env.fermer();
  }
});

test('mouvement réduit respecté', { skip: SAUT, timeout: 60000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const durees = await page.evaluate(() => [
      getComputedStyle(document.querySelector('.hf-diagramme svg path')).transitionDuration,
      getComputedStyle(document.querySelector('[data-noeud]')).transitionDuration,
      getComputedStyle(document.querySelector('.hf-puce')).transitionDuration,
    ]);
    assert.deepEqual(durees, ['0s', '0s', '0s']);
    const { page: normale } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
    assert.notEqual(await normale.evaluate(() => getComputedStyle(document.querySelector('[data-noeud]')).transitionDuration), '0s');
  } finally {
    await env.fermer();
  }
});

test('mise en page : pied sous la légende, libellés sans chevauchement entre colonnes', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [w, h] of [[1440, 900], [1280, 720], [1180, 820]]) {
      await t.test(`pied et légende ne se chevauchent pas (${w} × ${h})`, async () => {
        const { page, contexte } = await ouvrir(env, { viewport: { width: w, height: h } });
        const [l, f] = await page.evaluate(() => ['.hf-legende', '.hf-pied'].map(s => {
          const r = document.querySelector(s).getBoundingClientRect();
          return { haut: r.top, bas: r.bottom };
        }));
        assert.ok(f.haut >= l.bas - 0.5 || f.bas <= l.haut + 0.5, `légende ${l.haut}–${l.bas}, pied ${f.haut}–${f.bas}`);
        await contexte.close();
      });
    }
    for (const [w, h] of [[820, 1180], [768, 1024], [1024, 768], [1180, 820], [1440, 900]]) {
      await t.test(`libellés sans chevauchement entre colonnes (${w} × ${h})`, async () => {
        const { page, contexte } = await ouvrir(env, { viewport: { width: w, height: h }, reducedMotion: 'reduce' });
        await page.evaluate(() => document.fonts.ready);
        const puce = nom => page.getByRole('button', { name: nom, exact: true });
        const fautes = [];
        for (const vue of [['CSBM'], ['Financeurs', 'Offreurs de soins', 'Destinations'], ['ONDAM'], ['DCSi']]) {
          for (const b of vue) await puce(b).click();
          await page.mouse.move(1, 1);
          for (const x of await chevauchementsLibelles(page)) fautes.push(`${vue.join('+')} : ${x}`);
          await page.getByRole('button', { name: /Réinitialiser/ }).click();
        }
        assert.deepEqual(fautes, []);
        await contexte.close();
      });
    }
  } finally {
    await env.fermer();
  }
});
