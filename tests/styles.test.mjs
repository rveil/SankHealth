// Styles de dessin (version 0.72.0) : quatre styles (Sobre, Éditorial,
// Contraste élevé, Daltonisme) ; liste et adresse, variables
// CSS et contrastes de chaque style, couleurs du diagramme (daltonisme vérifié
// par simulation locale), menu « Style »,
// légende, exports en image, impression inchangée.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chargerTout, lireTexte } from './aides.mjs';
import { lireEtat, ecrireEtat, etatParDefaut, STYLES } from '../src/etat.js';
import { LISTE_STYLES, palette, couleurDuStyle, opaciteDuStyle, habillageDuStyle } from '../src/interface/styles-dessin.js';
import { COULEURS, OPACITE, couleurVue, legendeTexte } from '../src/differentiel.js';
import { contraste } from '../src/interface/contraste.js';
import { FORMES, distanceMinimale, simuler } from '../outils/daltonisme.mjs';
import { SAUT, demarrer, ouvrir, dessinAJour, partager, style as choisirStyle, couleurs as choisirCouleurs } from './navigateur.mjs';

const { modele } = await chargerTout();
const CSS = lireTexte('assets/styles.css');

// variables d'un style : premier bloc « .hf-root[data-style="x"] { … } » qui définit --bg
function variables(style) {
  const re = new RegExp(`\\.hf-root\\[data-style="${style}"\\] \\{([^}]*)\\}`, 'g');
  const v = {};
  for (const m of CSS.matchAll(re)) for (const [, k, x] of m[1].matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})/g)) if (!(k in v)) v[k] = x.toLowerCase();
  return v;
}

test('liste des styles : quatre styles, mêmes identifiants que l’état ; l’adresse retient chacun', () => {
  assert.deepEqual(STYLES, ['sobre', 'editorial', 'contraste', 'daltonisme']);
  assert.deepEqual(LISTE_STYLES.map(s => s.id), STYLES);
  assert.deepEqual(LISTE_STYLES.map(s => s.libelle), ['Sobre', 'Éditorial', 'Contraste élevé', 'Daltonisme']);
  const DEF = etatParDefaut(modele);
  assert.equal(DEF.theme, 'sobre');
  for (const id of STYLES) {
    const q = ecrireEtat({ ...DEF, theme: id }, modele);
    assert.equal(q, id === 'sobre' ? '' : 'style=' + id, id);
    assert.equal(lireEtat('?' + q, modele).theme, id, id);
  }
  // style inconnu, ou retiré (Sombre, Noir et blanc, essayés en 0.72) : style sobre
  for (const x of ['fluo', 'sombre', 'nb']) assert.equal(lireEtat('?style=' + x, modele).theme, 'sobre', x);
});

test('variables CSS : chaque style définit ses couleurs ; textes contrastés (7:1 en contraste élevé), statuts et accents lisibles', () => {
  for (const id of STYLES) {
    const v = variables(id);
    for (const k of ['bg', 'panel', 'ink', 'muted', 'line', 'accent', 'chip', 'chipActive', 'chipActiveInk', 'officiel', 'calcule', 'estime', 'focus']) assert.ok(v[k], `${id} : --${k}`);
    const seuil = id === 'contraste' ? 7 : 4.5;
    for (const fond of ['bg', 'panel']) {
      for (const k of ['ink', 'muted', 'accent', 'officiel', 'calcule', 'estime']) {
        // noir et blanc : les statuts sont noirs (motifs), l'accent aussi
        const r = contraste(v[k], v[fond]);
        assert.ok(r >= seuil, `${id} : --${k} ${v[k]} sur --${fond} ${v[fond]} = ${r.toFixed(2)} (au moins ${seuil})`);
      }
    }
    assert.ok(contraste(v.chipActiveInk, v.chipActive) >= seuil, `${id} : puce active`);
    assert.ok(contraste(v.focus, v.bg) >= 3, `${id} : anneau de focus`);
  }
  // contraste élevé : blanc et noir purs
  const c = variables('contraste');
  assert.equal(c.bg, '#ffffff'); assert.equal(c.panel, '#ffffff'); assert.equal(c.ink, '#000000');
  // bordures de 2 px sur les boutons, anneau de focus de 3 px
  assert.match(CSS, /\.hf-root\[data-style="contraste"\] select, \.hf-root\[data-style="contraste"\] input \{ border: 2px solid #000000; \}/);
  assert.match(CSS, /\.hf-root\[data-style="contraste"\] :focus-visible \{ outline: 3px solid #000000;/);
  // contraste élevé : lignes de séparation en gris foncé (au moins 3:1), pas en noir
  assert.ok(c.line !== '#000000' && contraste(c.line, c.bg) >= 3, 'contraste : --line ' + c.line);
  // aucun reste des styles retirés
  assert.doesNotMatch(CSS, /data-style="(sombre|nb)"/);
});

test('couleurs d’écart de chaque style : 3:1 au moins sur le fond, plus vite et moins vite distincts', () => {
  for (const id of STYLES) {
    const h = habillageDuStyle(id), fond = palette(id).bg;
    for (const classe of ['plus', 'moins', 'comme']) {
      const r = contraste(couleurVue(classe, h, fond), fond);
      assert.ok(r >= 3, `${id} ${classe} : ${r.toFixed(2)}`);
    }
    assert.ok(contraste(COULEURS[h].plus, COULEURS[h].moins) >= 1.4, `${id} : plus contre moins`);
    assert.ok(OPACITE.aval < OPACITE.plus);
  }
  assert.equal(habillageDuStyle('sobre'), 'clair');
  assert.equal(habillageDuStyle('editorial'), 'sombre');
  assert.equal(habillageDuStyle('daltonisme'), 'daltonisme');
  assert.equal(habillageDuStyle('contraste'), 'clair');
  assert.deepEqual(Object.keys(COULEURS), ['clair', 'sombre', 'daltonisme']);
  // daltonisme : orange (plus vite) et bleu (moins vite)
  assert.match(legendeTexte('daltonisme', 'inflation'), /plus vite que les prix orange foncé, moins vite bleus/);
});

test('daltonisme : palette d’Okabe et Ito, vérifiée en simulation de protanopie, deutéranopie et tritanopie (outil local)', () => {
  const OI = ['#e69f00', '#56b4e9', '#009e73', '#f0e442', '#0072b2', '#d55e00', '#cc79a7'];
  const fin = modele.FINANCEURS.map(f => couleurDuStyle(f.color, 'daltonisme'));
  for (const c of fin) assert.ok(OI.includes(c), `${c} : couleur d’Okabe et Ito`);
  const finSobre = modele.FINANCEURS.map(f => f.color);
  const ecarts = ['plus', 'moins', 'comme'].map(k => COULEURS.daltonisme[k]), ecartsSobre = ['plus', 'moins', 'comme'].map(k => COULEURS.clair[k]);
  const v = variables('daltonisme'), vs = variables('sobre');
  const statuts = [v.officiel, v.calcule, v.estime], statutsSobre = [vs.officiel, vs.calcule, vs.estime];
  for (const forme of FORMES) {
    const n = forme || 'vision normale';
    const f = distanceMinimale(fin, forme), e = distanceMinimale(ecarts, forme), s = distanceMinimale(statuts, forme);
    // ΔE*ab : au-delà de 15, deux couleurs se distinguent sans hésitation
    assert.ok(f.min >= 15, `${n} : financeurs ${f.min.toFixed(1)} (${f.paire})`);
    assert.ok(e.min >= 25, `${n} : écarts ${e.min.toFixed(1)} (${e.paire})`);
    assert.ok(s.min >= 25, `${n} : statuts ${s.min.toFixed(1)} (${s.paire})`);
    // en cas de daltonisme, jamais moins distinguables qu'en style sobre
    if (forme) assert.ok(f.min >= distanceMinimale(finSobre, forme).min - 1e-9, `${n} : financeurs au moins aussi distincts qu’en sobre`);
    if (forme) assert.ok(s.min >= distanceMinimale(statutsSobre, forme).min - 1e-9, `${n} : statuts au moins aussi distincts qu’en sobre`);
    assert.ok(e.min >= Math.min(25, distanceMinimale(ecartsSobre, forme).min), `${n} : écarts`);
  }
  // la simulation est celle de Machado et al. (2009) : un rouge et un vert de même clarté se confondent en deutéranopie
  assert.ok(distanceMinimale(['#d62728', '#2ca02c'], 'deuteranopie').min < distanceMinimale(['#d62728', '#2ca02c'], null).min / 10);
  assert.equal(simuler('#ffffff', 'tritanopie'), '#ffffff');
});

test('comparaison en sept classes (préparée pour la 0.72) : Contraste élevé et Daltonisme définissent leurs sept couleurs, distinctes', () => {
  const CLES = ['comp-moins-3', 'comp-moins-2', 'comp-moins-1', 'comp-egal', 'comp-plus-1', 'comp-plus-2', 'comp-plus-3'];
  for (const id of ['contraste', 'daltonisme']) {
    const v = variables(id);
    for (const k of CLES) assert.ok(v[k], `${id} : --${k}`);
    const cs = CLES.map(k => v[k]);
    assert.equal(new Set(cs).size, 7, `${id} : sept couleurs distinctes`);
    // intensités séparées : deux classes voisines d'un même sens diffèrent en luminance
    for (const [a, b] of [[0, 1], [1, 2], [4, 5], [5, 6]]) assert.ok(contraste(cs[a], cs[b]) >= 1.25, `${id} : --${CLES[a]} / --${CLES[b]}`);
  }
  // daltonisme : bleu et orange d'Okabe et Ito parmi les intensités moyennes
  const d = variables('daltonisme');
  assert.equal(d['comp-moins-2'], '#0072b2'); assert.equal(d['comp-plus-2'], '#e69f00');
});

test('contraste élevé : flux nettement plus opaques ; autres styles inchangés', () => {
  for (const o of [0.035, 0.3, 0.72, 0.9]) assert.ok(opaciteDuStyle(o, 'contraste') > o, String(o));
  assert.ok(opaciteDuStyle(0.72, 'contraste') >= 0.8);
  for (const id of ['sobre', 'editorial', 'daltonisme']) assert.equal(opaciteDuStyle(0.72, id), 0.72);
  // Sobre et Éditorial : couleurs et palettes d'origine
  for (const f of modele.FINANCEURS) { assert.equal(couleurDuStyle(f.color, 'sobre'), f.color); assert.equal(couleurDuStyle(f.color, 'editorial'), f.color); }
  assert.deepEqual(palette('sobre'), { ink: '#1c2530', muted: '#5c6773', halo: '#ffffff', bg: '#f4f2ec', accent: '#2f6f9f', surAccent: '#ffffff' });
  assert.deepEqual(palette('editorial'), { ink: '#f3f1ea', muted: '#9aa7b3', halo: '#11161d', bg: '#10151c', accent: '#e0843b', surAccent: '#10151c' });
});

test('navigateur : menu « Style » (quatre choix), adresse, légende, export en image, téléphone, impression', { skip: SAUT, timeout: 300000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie', reducedMotion: 'reduce' });
    await page.goto(env.adresse);
    await page.waitForSelector('[data-noeud]');
    await t.test('menu à quatre choix ; le choix change le dessin et l’adresse', async () => {
      const bouton = page.locator('[data-filtre="style"] .hf-filtre-bouton');
      assert.equal((await bouton.textContent()).replace(/\s+/g, ' ').trim(), 'Style : Sobre ▾');
      await bouton.click();
      assert.deepEqual(await page.locator('[data-filtre="style"] [role="option"]').allTextContents(), ['Sobre', 'Éditorial', 'Contraste élevé', 'Daltonisme']);
      await page.keyboard.press('Escape');
      for (const id of ['contraste', 'daltonisme', 'editorial', 'sobre']) {
        await choisirStyle(page, id);
        await dessinAJour(page);
        assert.equal(await page.locator('.hf-root').getAttribute('data-style'), id);
        assert.equal(new URL(page.url()).searchParams.get('style'), id === 'sobre' ? null : id);
        const fond = await page.locator('.hf-diagramme svg > rect').first().getAttribute('fill');
        assert.equal(fond, palette(id).bg, id + ' : fond du diagramme');
        // couleur du nœud de la Sécurité sociale : celle du style
        assert.equal(await page.locator('[data-noeud="secu"] rect').first().getAttribute('fill'), couleurDuStyle(modele.FINANCEURS.find(f => f.id === 'secu').color, id), id);
      }
      // rien n'est stocké dans le navigateur
      assert.deepEqual(await page.evaluate(() => [localStorage.length, sessionStorage.length]), [0, 0]);
    });
    await t.test('daltonisme : légende des écarts en orange et bleu ; export en image dans le style', async () => {
      await page.goto(env.adresse + '?style=daltonisme&comparer=2021');
      await page.waitForSelector('[data-noeud]');
      await dessinAJour(page);
      await page.locator('[data-bande="legende"]').click();
      const fond = async k => page.locator(`#hf-panneau-legende [data-classe="${k}"] .hf-trait-ecart`).evaluate(e => getComputedStyle(e).backgroundColor);
      assert.equal(await fond('plus'), 'rgb(122, 70, 0)');
      assert.equal(await fond('moins'), 'rgb(0, 114, 178)');
      await page.locator('[data-bande="legende"]').click();
      const [svg] = await Promise.all([page.waitForEvent('download'), partager(page, /Image SVG/)]);
      const texte = fs.readFileSync(await svg.path(), 'utf8');
      assert.ok(texte.includes(palette('daltonisme').bg), 'fond de l’image');
      assert.ok(texte.includes('#0072b2'), 'bleu d’Okabe et Ito dans l’image');
      assert.match(texte, /orange foncé/, 'légende de l’image');
    });
    await t.test('contraste élevé : contours de 2 px, flux plus opaques ; export en image', async () => {
      await page.goto(env.adresse + '?style=contraste');
      await page.waitForSelector('[data-noeud]');
      await dessinAJour(page);
      assert.equal(await page.locator('[data-noeud="secu"] rect').first().getAttribute('stroke-width'), '2');
      const op = await page.locator('.hf-diagramme path[stroke-opacity]').first().getAttribute('stroke-opacity');
      assert.ok(+op >= 0.8, 'opacité des flux ' + op);
      assert.equal(await page.locator('.hf-outil').first().evaluate(e => getComputedStyle(e).borderTopWidth), '2px');
      const [png] = await Promise.all([page.waitForEvent('download'), partager(page, /Image PNG/)]);
      assert.ok(fs.statSync(await png.path()).size > 10000);
    });
    await t.test('impression : style sobre, quel que soit le style choisi', async () => {
      await page.goto(env.adresse + '?style=daltonisme');
      await page.waitForSelector('[data-noeud]');
      await page.evaluate(() => { window.__impressions = 0; window.print = () => { window.__impressions++; }; });
      await partager(page, /Imprimer la vue/);
      await page.waitForFunction(() => window.__impressions === 1);
      assert.equal(await page.locator('.hf-root').getAttribute('data-style'), 'sobre');
      assert.equal(await page.locator('.hf-diagramme svg > rect').first().getAttribute('fill'), palette('sobre').bg);
    });
    assert.deepEqual(journal.erreurs, []);
    await t.test('téléphone : même menu dans le panneau Apparence', async () => {
      const { page: p, contexte } = await ouvrir(env, { volet: 'replie', viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true });
      await p.goto(env.adresse);
      await p.waitForSelector('[data-noeud]');
      await p.getByRole('button', { name: /^Apparence/ }).tap();
      await p.locator('[data-filtre="style"] .hf-filtre-bouton').tap();
      await p.locator('[data-filtre="style"] [data-option="contraste"]').tap();
      assert.equal(await p.locator('.hf-root').getAttribute('data-style'), 'contraste');
      assert.equal(new URL(p.url()).searchParams.get('style'), 'contraste');
      await contexte.close();
    });
    // couleurs des flux inchangées en sobre (aucune régression)
    await page.goto(env.adresse);
    await page.waitForSelector('[data-noeud]');
    await choisirCouleurs(page, 'amont');
    await dessinAJour(page);
    assert.equal(await page.locator('[data-noeud="secu"] rect').first().getAttribute('fill'), '#235e84');
  } finally {
    await env.fermer();
  }
});
