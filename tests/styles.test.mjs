// Styles de dessin (version 0.72.0) : six styles (Sobre, Éditorial, Sombre,
// Contraste élevé, Noir et blanc, Daltonisme) ; liste et adresse, variables
// CSS et contrastes de chaque style, couleurs du diagramme (noir et blanc sans
// couleur, daltonisme vérifié par simulation locale), menu « Style »,
// légende, exports en image, impression inchangée.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chargerTout, lireTexte } from './aides.mjs';
import { lireEtat, ecrireEtat, etatParDefaut, STYLES } from '../src/etat.js';
import { LISTE_STYLES, palette, couleurDuStyle, opaciteDuStyle, habillageDuStyle, tiretsEcart } from '../src/interface/styles-dessin.js';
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
const gris = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)); return r === g && g === b; };

test('liste des styles : six styles, mêmes identifiants que l’état ; l’adresse retient chacun', () => {
  assert.deepEqual(STYLES, ['sobre', 'editorial', 'sombre', 'contraste', 'nb', 'daltonisme']);
  assert.deepEqual(LISTE_STYLES.map(s => s.id), STYLES);
  assert.deepEqual(LISTE_STYLES.map(s => s.libelle), ['Sobre', 'Éditorial', 'Sombre', 'Contraste élevé', 'Noir et blanc', 'Daltonisme']);
  const DEF = etatParDefaut(modele);
  assert.equal(DEF.theme, 'sobre');
  for (const id of STYLES) {
    const q = ecrireEtat({ ...DEF, theme: id }, modele);
    assert.equal(q, id === 'sobre' ? '' : 'style=' + id, id);
    assert.equal(lireEtat('?' + q, modele).theme, id, id);
  }
  // style inconnu : ignoré
  assert.equal(lireEtat('?style=fluo', modele).theme, 'sobre');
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
  // Sombre : fond foncé, texte clair
  const s = variables('sombre');
  assert.ok(contraste(s.bg, '#000000') < 1.5 && contraste(s.ink, '#ffffff') < 1.3, 'sombre : fond foncé, texte clair');
});

test('noir et blanc : aucune couleur ; statuts par des motifs (plein, pointillé, hachuré)', () => {
  // toutes les couleurs des règles du style sont des gris
  const regles = [...CSS.matchAll(/\.hf-root\[data-style="nb"\][^{]*\{([^}]*)\}/g)].map(m => m[1]).join(' ');
  const couleurs = [...regles.matchAll(/#[0-9a-fA-F]{6}\b/g)].map(m => m[0].toLowerCase());
  assert.ok(couleurs.length > 20);
  assert.deepEqual(couleurs.filter(c => !gris(c)), [], 'couleurs non grises');
  // couleurs du diagramme : toutes les couleurs de base deviennent des gris, financeurs nettement séparés
  const bases = [...modele.FINANCEURS, ...modele.FIN_DETAIL].map(f => f.color).concat(Object.values(modele.CATS).map(x => x.color), Object.values(modele.GROUPS).map(x => x.color));
  for (const b of bases) assert.ok(gris(couleurDuStyle(b, 'nb')), `${b} → ${couleurDuStyle(b, 'nb')}`);
  const fin = modele.FINANCEURS.map(f => couleurDuStyle(f.color, 'nb'));
  for (let i = 0; i < fin.length; i++) for (let j = i + 1; j < fin.length; j++) assert.ok(contraste(fin[i], fin[j]) >= 1.3, `${fin[i]} / ${fin[j]}`);
  for (const k of Object.keys(palette('nb'))) assert.ok(gris(palette('nb')[k]), 'palette ' + k);
  // statuts : motifs
  assert.match(CSS, /data-style="nb"\] \.hf-statut\.officiel \{ background: #000000; color: #ffffff;/);
  assert.match(CSS, /data-style="nb"\] \.hf-statut\.calcule \{[^}]*border: 2px dotted #000000;/);
  assert.match(CSS, /data-style="nb"\] \.hf-statut\.estime \{[^}]*repeating-linear-gradient\(45deg/);
  // comparaison : gris, et « moins vite » en tirets, « comme » en pointillés
  for (const c of Object.values(COULEURS.nb)) assert.ok(gris(c), c);
  assert.ok(tiretsEcart('moins', 'nb') && tiretsEcart('comme', 'nb') && tiretsEcart('moins', 'nb') !== tiretsEcart('comme', 'nb'));
  assert.equal(tiretsEcart('plus', 'nb'), null);
  assert.equal(tiretsEcart('moins', 'sobre'), null);
  assert.match(legendeTexte('nb'), /tirets.*pointillés/);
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
  assert.equal(habillageDuStyle('sombre'), 'sombre');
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

test('comparaison en sept classes (préparée pour la 0.72) : chaque nouveau style définit ses sept couleurs, ordonnées et distinctes', () => {
  const CLES = ['comp-moins-3', 'comp-moins-2', 'comp-moins-1', 'comp-egal', 'comp-plus-1', 'comp-plus-2', 'comp-plus-3'];
  const lum = c => { const [r, g, b] = [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  for (const id of ['sombre', 'contraste', 'nb', 'daltonisme']) {
    const v = variables(id);
    for (const k of CLES) assert.ok(v[k], `${id} : --${k}`);
    const cs = CLES.map(k => v[k]);
    assert.equal(new Set(cs).size, 7, `${id} : sept couleurs distinctes`);
    // intensités séparées : deux classes voisines d'un même sens diffèrent en luminance
    for (const [a, b] of [[0, 1], [1, 2], [4, 5], [5, 6]]) assert.ok(contraste(cs[a], cs[b]) >= 1.25, `${id} : --${CLES[a]} / --${CLES[b]}`);
    if (id === 'nb') {
      assert.ok(cs.every(gris), 'nb : sept gris');
      // du plus clair (moins vite, écart fort) au plus foncé (plus vite, écart fort)
      for (let i = 1; i < 7; i++) assert.ok(lum(cs[i]) < lum(cs[i - 1]), `nb : ${CLES[i]} plus foncé que ${CLES[i - 1]}`);
    }
  }
  // daltonisme : bleu et orange d'Okabe et Ito parmi les intensités moyennes
  const d = variables('daltonisme');
  assert.equal(d['comp-moins-2'], '#0072b2'); assert.equal(d['comp-plus-2'], '#e69f00');
});

test('contraste élevé : flux nettement plus opaques ; autres styles inchangés', () => {
  for (const o of [0.035, 0.3, 0.72, 0.9]) assert.ok(opaciteDuStyle(o, 'contraste') > o, String(o));
  assert.ok(opaciteDuStyle(0.72, 'contraste') >= 0.8);
  for (const id of ['sobre', 'editorial', 'sombre', 'nb', 'daltonisme']) assert.equal(opaciteDuStyle(0.72, id), 0.72);
  // Sobre et Éditorial : couleurs et palettes d'origine
  for (const f of modele.FINANCEURS) { assert.equal(couleurDuStyle(f.color, 'sobre'), f.color); assert.equal(couleurDuStyle(f.color, 'editorial'), f.color); }
  assert.deepEqual(palette('sobre'), { ink: '#1c2530', muted: '#5c6773', halo: '#ffffff', bg: '#f4f2ec', accent: '#2f6f9f', surAccent: '#ffffff' });
  assert.deepEqual(palette('editorial'), { ink: '#f3f1ea', muted: '#9aa7b3', halo: '#11161d', bg: '#10151c', accent: '#e0843b', surAccent: '#10151c' });
  // Sombre : couleurs des financeurs éclaircies
  for (const f of modele.FINANCEURS) assert.ok(contraste(couleurDuStyle(f.color, 'sombre'), palette('sombre').bg) > contraste(f.color, palette('sombre').bg), f.id);
});

test('navigateur : menu « Style » (six choix), adresse, légende, export en image, téléphone, impression', { skip: SAUT, timeout: 300000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie', reducedMotion: 'reduce' });
    await page.goto(env.adresse);
    await page.waitForSelector('[data-noeud]');
    await t.test('menu à six choix ; le choix change le dessin et l’adresse', async () => {
      const bouton = page.locator('[data-filtre="style"] .hf-filtre-bouton');
      assert.equal((await bouton.textContent()).replace(/\s+/g, ' ').trim(), 'Style : Sobre ▾');
      await bouton.click();
      assert.deepEqual(await page.locator('[data-filtre="style"] [role="option"]').allTextContents(), ['Sobre', 'Éditorial', 'Sombre', 'Contraste élevé', 'Noir et blanc', 'Daltonisme']);
      await page.keyboard.press('Escape');
      for (const id of ['sombre', 'contraste', 'nb', 'daltonisme', 'editorial', 'sobre']) {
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
    await t.test('noir et blanc : nœuds calculés en pointillés, estimés hachurés ; comparaison en tirets', async () => {
      await page.goto(env.adresse + '?style=nb&comparer=2021');
      await page.waitForSelector('[data-noeud]');
      await dessinAJour(page);
      assert.ok(await page.locator('[data-motif="calcule"]').count() > 0, 'motif du calculé');
      assert.ok(await page.locator('.hf-noeud rect[fill="url(#hf-hatch)"]').count() > 0, 'hachures de l’estimé');
      const tirets = await page.locator('.hf-diagramme path[stroke-dasharray]').count();
      assert.ok(tirets > 0, 'flux en tirets ou pointillés');
      const couleurs = await page.locator('.hf-diagramme path[stroke]').evaluateAll(ps => [...new Set(ps.map(p => p.getAttribute('stroke')))]);
      assert.deepEqual(couleurs.filter(c => /^#/.test(c) && !gris(c)), [], 'flux sans couleur');
      // légende : traits d'écart en tirets, pastilles de statut à motifs
      await page.locator('[data-bande="legende"]').click();
      const legende = page.locator('#hf-panneau-legende');
      assert.match(await legende.locator('[data-classe="moins"] .hf-trait-ecart').getAttribute('style'), /repeating-linear-gradient/);
      assert.equal(await legende.locator('.hf-statut.officiel').evaluate(e => getComputedStyle(e).backgroundColor), 'rgb(0, 0, 0)');
      assert.equal(await legende.locator('.hf-statut.calcule').evaluate(e => getComputedStyle(e).borderTopStyle), 'dotted');
      assert.match(await legende.locator('.hf-statut.estime').evaluate(e => getComputedStyle(e).backgroundImage), /repeating-linear-gradient/);
      const pastilles = await legende.locator('.pastille').evaluateAll(ps => ps.map(p => getComputedStyle(p).backgroundColor));
      assert.ok(pastilles.length > 3 && pastilles.every(c => { const [r, g, b] = c.match(/\d+/g).map(Number); return r === g && g === b; }), 'pastilles des nœuds en gris : ' + pastilles);
      await page.locator('[data-bande="legende"]').click();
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
      await page.goto(env.adresse + '?style=sombre');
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
      await p.locator('[data-filtre="style"] [data-option="sombre"]').tap();
      assert.equal(await p.locator('.hf-root').getAttribute('data-style'), 'sombre');
      assert.equal(new URL(p.url()).searchParams.get('style'), 'sombre');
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
