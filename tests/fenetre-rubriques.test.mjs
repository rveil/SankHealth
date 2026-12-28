// Bandeau et fenêtre « i » (version 0.79.0, option A retenue par l'auteur ; docs/design-079.md) :
// rubriques de chaque indicateur (accès, adresse, clavier), colonne des indicateurs dès 900 px et
// onglets horizontaux en deçà, lien de la bande du sous-titre, raccourci depuis l'onglet « Sources »
// des fiches, petites capitales lisibles (4,5:1) et focus visible sur la case entière, quatre styles,
// axe.

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { RACINE } from './aides.mjs';
import { SAUT, demarrer, ouvrir } from './navigateur.mjs';
import { RUBRIQUES as DECLAREES, GABARIT, rubriqueNormalisee } from '../src/rubriques-info.js';

const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');
// version 0.81 : rubriques déclarées une fois (src/rubriques-info.js), gabarit commun et noms parlants
const RUBRIQUES = Object.fromEntries(Object.entries(DECLAREES).map(([k, l]) => [k, l.map(r => r.id)]));
const FAMILLES = { agregats: 'Par agrégats de dépenses', csbm: 'Par agrégats de dépenses', ondam: 'Par agrégats de dépenses', dcsi: 'Par agrégats de dépenses', pathologies: 'Par finalités', professions: 'Par offreurs de soins', reste_a_charge: 'Autres indicateurs clés', importations: 'Autres indicateurs clés', etablissements: 'Par offreurs de soins' };

test('gabarit : ordre commun, première rubrique « Définition » (« Explication » pour les trois agrégats), dernière « Sources », redirections', () => {
  for (const [tuile, l] of Object.entries(DECLAREES)) {
    const places = l.map(r => GABARIT.indexOf(r.place));
    assert.ok(places.every((p, i) => p >= 0 && (!i || p >= places[i - 1])), `${tuile} : ordre du gabarit (${l.map(r => r.place)})`);
    assert.equal(l[0].place, 'definition', tuile);
    assert.equal(l[0].libelle, tuile === 'agregats' ? 'Explication' : 'Définition', tuile);
    // version 0.91 : fiabilité des chiffres dans les six périmètres (en barres depuis la version 0.93)
    const perimetre = ['csbm', 'ondam', 'dcsi', 'pathologies', 'professions', 'etablissements'].includes(tuile);
    assert.deepEqual(l.at(-1), { id: 'sources', libelle: 'Sources', place: 'sources', visuels: perimetre ? ['graphique'] : [] }, tuile);
    assert.equal(new Set(l.map(r => r.id)).size, l.length, `${tuile} : identifiants uniques`);
  }
  // anciennes adresses : la rubrique qui porte désormais leur contenu ; inconnue : ignorée
  for (const [tuile, ancien, nouveau] of [['csbm', 'donnees', 'financement'], ['ondam', 'donnees', 'evolution'], ['dcsi', 'donnees', 'evolution'], ['pathologies', 'donnees', 'repartition'],
    ['reste_a_charge', 'donnees', 'distribution'], ['importations', 'donnees', 'evolution'], ['agregats', 'definition', 'explication'], ['agregats', 'recouvrement', 'explication'], ['professions', 'demographie', 'demographie'], ['csbm', 'inconnue', null]]) {
    assert.equal(rubriqueNormalisee(tuile, ancien), nouveau, `${tuile} ${ancien}`);
  }
});

const OUTILS_COULEUR = `
  window.__rgb = c => { const n = c.match(/[\\d.]+/g).map(Number); const srgb = /color\\(srgb/.test(c); return n.slice(0, 3).map(v => srgb ? v * 255 : v); };
  window.__lum = c => { const [r, g, b] = __rgb(c).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  window.__ratio = (a, b) => { const [x, y] = [__lum(a), __lum(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
`;

test('fenêtre « i » : rubriques, colonne des indicateurs, accès, lisibilité', { skip: SAUT, timeout: 400000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    await t.test('chaque rubrique de chaque indicateur : onglet, panneau, contenu, adresse', async () => {
      const { page, contexte, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie', reducedMotion: 'reduce' });
      for (const [tuile, ids] of Object.entries(RUBRIQUES)) {
        await page.goto(`${env.adresse}?panneau=info-${tuile}`);
        await page.getByRole('dialog').waitFor();
        const liste = await page.locator('.hf-info-rubriques [role="tab"]').evaluateAll(l => l.map(b => b.dataset.infoRubrique));
        assert.deepEqual(liste, ids, `${tuile} : rubriques`);
        assert.equal(await page.locator(`[data-info-rubrique="${ids[0]}"]`).getAttribute('aria-selected'), 'true', `${tuile} : ouverture sur la première rubrique`);
        // surtitre : la famille du bandeau (décision de l'auteur, 0.81)
        assert.equal(await page.locator('[data-surtitre]').textContent(), FAMILLES[tuile], `${tuile} : surtitre`);
        for (const id of ids) {
          await page.locator(`[data-info-rubrique="${id}"]`).click();
          await page.waitForFunction(r => new URLSearchParams(location.search).get('rubrique') === r, id);
          const p = page.locator('#hf-info-panneau');
          assert.equal(await p.getAttribute('aria-labelledby'), 'hf-info-rubrique-' + id);
          assert.equal(await p.getAttribute('data-rubrique'), id);
          // les cartes lisent leurs données à la demande : on attend le contenu
          await page.waitForFunction(() => document.querySelector('#hf-info-panneau').textContent.trim().length > 40, null, { timeout: 15000 }).catch(() => {});
          assert.ok((await p.textContent()).trim().length > 40, `${tuile} › ${id} : contenu`);
          // seuil de découpage (0.81) : 1 400 px au plus, volets fermés
          const h = await p.evaluate(c => { const k = [...c.children].filter(e => e.getClientRects().length); return k.length ? Math.max(...k.map(e => e.getBoundingClientRect().bottom)) - k[0].getBoundingClientRect().top : 0; });
          assert.ok(h <= 1400, `${tuile} › ${id} : ${Math.round(h)} px`);
          // « Évolution » : courbe et tableau des chiffres
          if (id === 'evolution' && tuile !== 'importations') assert.ok(await p.locator('svg.hf-courbe').count() && await p.locator('[data-evolution-tableau] tbody tr').count() >= 3, `${tuile} : courbe et tableau`);
          if (id === 'evolution' && tuile === 'importations') assert.ok(await p.locator('details[open] table').count(), 'importations : tableau ouvert');
        }
        // « Sources » : sources (et lien de signalement)
        assert.ok(await page.locator('#hf-info-panneau .sources').count(), `${tuile} : sources`);
      }
      // adresse directe et rubrique inconnue (repli sur la première)
      await page.goto(`${env.adresse}?perimetre=professions&panneau=info-professions&rubrique=cartographie`);
      await page.waitForSelector('.hf-carte');
      assert.equal(await page.locator('[data-info-rubrique="cartographie"]').getAttribute('aria-selected'), 'true');
      await page.goto(`${env.adresse}?panneau=info-csbm&rubrique=inconnue`);
      await page.getByRole('dialog').waitFor();
      assert.equal(await page.locator('#hf-info-panneau').getAttribute('data-rubrique'), 'definition');
      // redirection d'une ancienne adresse : la rubrique et l'adresse suivent
      await page.goto(`${env.adresse}?panneau=info-ondam&rubrique=donnees`);
      await page.getByRole('dialog').waitFor();
      assert.equal(await page.locator('#hf-info-panneau').getAttribute('data-rubrique'), 'evolution');
      await page.goto(`${env.adresse}?panneau=info-agregats&rubrique=definition`);
      await page.getByRole('dialog').waitFor();
      assert.equal(await page.locator('#hf-info-panneau').getAttribute('data-rubrique'), 'explication');
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    });

    await t.test('clavier : colonne des indicateurs (flèches haut et bas), rubriques (flèches gauche et droite)', async () => {
      const { page, contexte } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie', reducedMotion: 'reduce' });
      await page.goto(`${env.adresse}?panneau=info-csbm`);
      await page.getByRole('dialog').waitFor();
      assert.equal(await page.locator('.hf-info-onglets').getAttribute('aria-orientation'), 'vertical');
      await page.locator('[data-info-onglet="csbm"]').focus();
      await page.keyboard.press('ArrowDown');
      await page.waitForFunction(() => new URLSearchParams(location.search).get('panneau') === 'info-ondam');
      assert.equal(await page.evaluate(() => document.activeElement.dataset.infoOnglet), 'ondam');
      await page.keyboard.press('ArrowUp');
      await page.waitForFunction(() => new URLSearchParams(location.search).get('panneau') === 'info-csbm');
      await page.locator('[data-info-rubrique="definition"]').focus();
      await page.keyboard.press('ArrowRight');
      assert.equal(await page.evaluate(() => document.activeElement.dataset.infoRubrique), 'financement');
      await page.keyboard.press('End');
      assert.equal(await page.evaluate(() => document.activeElement.dataset.infoRubrique), 'sources');
      // changer d'indicateur ramène à « Définition »
      await page.locator('[data-info-onglet="professions"]').click();
      assert.equal(await page.locator('#hf-info-panneau').getAttribute('data-rubrique'), 'definition');
      await contexte.close();
    });

    await t.test('dès 900 px, colonne à gauche ; en deçà, onglets horizontaux au-dessus des rubriques', async () => {
      for (const [w, vertical] of [[1440, true], [1024, true], [900, true], [899, false], [390, false]]) {
        const { page, contexte } = await ouvrir(env, { viewport: { width: w, height: 800 }, volet: 'replie', reducedMotion: 'reduce' });
        await page.goto(`${env.adresse}?panneau=info-professions`);
        await page.getByRole('dialog').waitFor();
        const m = await page.evaluate(() => {
          const r = s => document.querySelector(s).getBoundingClientRect();
          const o = [...document.querySelectorAll('.hf-info-onglets .hf-onglet')].map(b => b.getBoundingClientRect());
          return { colonne: o[1].left === o[0].left && o[1].top > o[0].top, aGauche: r('.hf-info-onglets').right <= r('.hf-info-rubriques').left + 1,
            dessus: r('.hf-info-onglets').bottom <= r('.hf-info-rubriques').top + 1, debord: document.documentElement.scrollWidth - document.documentElement.clientWidth };
        });
        if (vertical) { assert.ok(m.colonne && m.aGauche, `${w} px : colonne à gauche`); }
        else { assert.ok(!m.colonne && m.dessus, `${w} px : onglets au-dessus`); }
        assert.ok(m.debord <= 0, `${w} px : débordement`);
        await contexte.close();
      }
    });

    await t.test('bande du sous-titre et raccourci depuis l’onglet « Sources » des fiches', async () => {
      const { page, contexte } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie', reducedMotion: 'reduce' });
      await page.goto(`${env.adresse}?perimetre=professions`);
      await page.waitForSelector('[data-noeud]');
      await page.locator('.hf-sous-titre-fenetre').click();
      await page.getByRole('dialog').waitFor();
      assert.equal(await page.locator('[data-info-onglet="professions"]').getAttribute('aria-selected'), 'true');
      assert.equal(await page.locator('#hf-info-panneau').getAttribute('data-rubrique'), 'definition');
      await page.keyboard.press('Escape');
      await page.goto(`${env.adresse}?entite=mg`);
      await page.locator('.hf-panneau [data-onglet="sources"]').click();
      await page.locator('[data-fiche-perimetre="csbm"]').click();
      await page.getByRole('dialog').waitFor();
      assert.equal(await page.locator('[data-info-onglet="csbm"]').getAttribute('aria-selected'), 'true');
      assert.equal(await page.locator('#hf-info-panneau').getAttribute('data-rubrique'), 'sources');
      await contexte.close();
    });

    await t.test('quatre styles : petites capitales à 4,5:1, focus sur la case entière, axe', async () => {
      const { page, contexte } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie', reducedMotion: 'reduce' });
      for (const style of ['sobre', 'editorial', 'contraste', 'daltonisme']) {
        await page.goto(`${env.adresse}?style=${style}`);
        await page.waitForSelector('[data-noeud]');
        await page.addScriptTag({ content: OUTILS_COULEUR });
        const r = await page.evaluate(() => {
          const fond = e => { while (e && getComputedStyle(e).backgroundColor.match(/rgba\(0, 0, 0, 0\)|transparent/)) e = e.parentElement; return getComputedStyle(e).backgroundColor; };
          const inactif = document.querySelector('.hf-indicateur.choix:not(.actif) .hf-choix'), actif = document.querySelector('.hf-indicateur.choix.actif .hf-choix');
          return { inactif: __ratio(getComputedStyle(inactif).color, fond(inactif)), actif: __ratio(getComputedStyle(actif).color, fond(actif)),
            pastille: getComputedStyle(actif).backgroundColor };
        });
        assert.ok(r.inactif >= 4.5, `${style} : libellé ${r.inactif.toFixed(2)}:1`);
        assert.ok(r.actif >= 4.5, `${style} : libellé choisi ${r.actif.toFixed(2)}:1`);
        assert.match(r.pastille, /rgba\(0, 0, 0, 0\)|transparent/, `${style} : plus de pastille`);
        // focus clavier : contour sur la case entière (zone étendue du libellé)
        await page.locator('.hf-indicateur.choix:not(.actif) .hf-choix').first().focus();
        const f = await page.evaluate(() => { const b = document.activeElement, a = getComputedStyle(b, '::after'), c = b.closest('.hf-indicateur').getBoundingClientRect();
          return { style: a.outlineStyle, large: c.width }; });
        assert.notEqual(f.style, 'none', `${style} : focus visible`);
        await page.addScriptTag({ path: AXE });
        const fautes = async sel => page.evaluate(async s => (await window.axe.run(document.querySelector(s), { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] }, resultTypes: ['violations'] })).violations.map(v => s + ' : ' + v.id), sel);
        assert.deepEqual([...await fautes('.hf-indicateurs'), ...await fautes('.hf-sous-titre')], [], style);
        await page.locator('.hf-indicateur.choix.actif .hf-tuile-info').click();
        await page.getByRole('dialog').waitFor();
        await page.addScriptTag({ path: AXE });
        assert.deepEqual(await fautes('.hf-indicateur-fenetre'), [], `${style} : fenêtre`);
        await page.keyboard.press('Escape');
      }
      await contexte.close();
    });
  } finally {
    await env.fermer();
  }
});
