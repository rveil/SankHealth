// Lot « ergonomie » (version 0.80.0, revue docs/revue-ergonomie.md, décisions de l'auteur) : fil d'Ariane à
// la place de la consigne (B1), infobulle d'action et toucher (B2/D3), onglet « Essentiel » (M5), panneau
// latéral dès 1 024 px (M7), annonces (M3), cibles du pied (M8), retour du focus (M9), démo (M6),
// recherche (M2).

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chargerTout } from './aides.mjs';
import { SAUT, demarrer, ouvrir, dessinAJour, filtrer, playwright } from './navigateur.mjs';
import { indexDesEntites, rechercher } from '../src/index-entites.js';

const N_DEMO = JSON.parse(fs.readFileSync(new URL('../data/parcours.json', import.meta.url), 'utf8')).parcours.find(p => p.type === 'demo').etapes.length;

const { modele, donnees } = await chargerTout();
const LARGEURS = [[1024, 768], [1280, 720], [1440, 900]];

test('recherche : « cliniques privées » propose d’abord le bloc du diagramme (M2)', () => {
  const idx = indexDesEntites(modele, donnees, modele.DEFAULT_YEAR);
  for (const q of ['cliniques privées', 'hospitalisation privée', 'ex-OQN', 'clinique']) assert.equal(rechercher(idx, q, 5)[0].id, 'agg_es_priv', q);
});

test('B1 : le dessin ne bouge pas à la sélection ; le second clic au même endroit zoome (1024, 1280, 1440 px)', { skip: SAUT, timeout: 300000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [w, h] of LARGEURS) {
      const { page, contexte, journal } = await ouvrir(env, { viewport: { width: w, height: h }, volet: 'replie', reducedMotion: 'reduce' });
      for (const [q, ids] of [['', ['fam_ville', 'fam_biens', 'secu']], ['?detail=off', ['agg_med', 'agg_transport', 'agg_pharma']]]) {
        for (const id of ids) {
          await page.goto(env.adresse + q);
          await page.waitForSelector(`[data-noeud="${id}"]`);
          await dessinAJour(page);
          const bande0 = await page.locator('.hf-bandes').boundingBox();
          const r0 = await page.locator(`[data-noeud="${id}"] rect`).first().boundingBox();
          const cx = r0.x + r0.width / 2, cy = r0.y + Math.min(r0.height / 2, 20);
          await page.mouse.click(cx, cy);
          await page.waitForFunction(i => new URLSearchParams(location.search).get('entite') === i, id);
          await dessinAJour(page);
          const r1 = await page.locator(`[data-noeud="${id}"] rect`).first().boundingBox();
          const bande1 = await page.locator('.hf-bandes').boundingBox();
          assert.ok(Math.abs(r1.x + r1.width / 2 - cx) <= 1.5 && Math.abs(r1.y - r0.y) <= 1.5, `${w} ${id} : bloc immobile (${r0.x},${r0.y} → ${r1.x},${r1.y})`);
          assert.equal(Math.round(bande1.height), Math.round(bande0.height), `${w} ${id} : bande de hauteur fixe`);
          assert.ok(await page.locator('.hf-bandes .hf-ariane').isVisible(), 'le fil d’Ariane à la place de la consigne');
          assert.ok(!(await page.locator('.hf-consigne-texte').isVisible()), 'consigne masquée');
          await page.mouse.click(cx, cy);
          await page.waitForFunction(() => new URLSearchParams(location.search).get('isoler') === '1');
        }
      }
      // filtres actifs : dans la barre d'outils, à droite de la section « Filtrer » ; la bande ne change pas
      await page.goto(env.adresse);
      await page.waitForSelector('[data-noeud]');
      const b0 = await page.locator('.hf-bandes').boundingBox();
      await filtrer(page, 'fin', 'amc');
      await page.locator('.hf-outils > .hf-filtres-actifs').waitFor();
      // pourcentage explicite (retour de l'auteur) : forme longue dès 1 280 px, forme courte en deçà
      const resume = page.locator('.hf-outils > .hf-filtres-actifs .hf-filtre-resume');
      assert.match(await resume.textContent(), /Vue filtrée.*\s:\s[\d,]+\sMd€, soit\s+(·\s)?[\d,]+\s% de la CSBM/s, `${w} : forme accessible complète`);
      const visible = await resume.evaluate(el => {
        // texte réellement affiché : sans les parties masquées (display: none ou réduites à 1 px)
        const cache = n => { for (let e = n.parentElement; e && e !== el.parentElement; e = e.parentElement) { const c = getComputedStyle(e); if (c.display === 'none' || (c.position === 'absolute' && e.getBoundingClientRect().width <= 1)) return true; } return false; };
        const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let t = '', n;
        while ((n = w.nextNode())) if (!cache(n)) t += n.data;
        return t.replace(/\s+/g, ' ').trim();
      });
      assert.match(visible, w >= 1280 ? /^Vue filtrée\s:\s[\d,]+\sMd€, soit\s[\d,]+\s% de la CSBM/ : /^[\d,]+\sMd€\s·\s[\d,]+\s% de la CSBM/, `${w} : forme affichée`);
      const s = await page.locator('.hf-section-filtrer').boundingBox(), f = await page.locator('.hf-outils > .hf-filtres-actifs').boundingBox();
      assert.ok(f.x >= s.x + s.width - 8 && Math.abs(f.y + f.height / 2 - (s.y + s.height / 2)) < 12, `${w} : résumé à droite des menus`);
      const b1 = await page.locator('.hf-bandes').boundingBox();
      assert.deepEqual([Math.round(b1.y), Math.round(b1.height)], [Math.round(b0.y), Math.round(b0.height)], `${w} : barre d'outils d'une ligne, bande immobile`);
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    }
  } finally { await env.fermer(); }
});

test('B2/D3 : infobulle de l’action du prochain clic (survol, focus) ; « Revenir » sur le bloc zoomé', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie', reducedMotion: 'reduce' });
    const action = () => page.locator('[data-action-clic]').getAttribute('data-action-clic');
    const texte = () => page.locator('[data-action-clic] text').textContent();
    await page.waitForSelector('[data-noeud="fam_ville"]');
    const r = await page.locator('[data-noeud="fam_ville"] rect').first().boundingBox();
    await page.mouse.move(r.x + r.width / 2, r.y + 20);
    assert.equal(await action(), 'fiche'); assert.equal(await texte(), 'Voir la fiche');
    await page.mouse.click(r.x + r.width / 2, r.y + 20);
    await page.waitForFunction(() => new URLSearchParams(location.search).get('entite') === 'fam_ville');
    await page.mouse.move(r.x + r.width / 2, r.y + 21);
    assert.equal(await action(), 'zoom'); assert.equal(await texte(), 'Zoomer');
    assert.equal(await page.locator('.hf-infobulle-action').getAttribute('pointer-events'), 'none', 'ne capte aucun clic');
    await page.mouse.click(r.x + r.width / 2, r.y + 21);
    await page.waitForFunction(() => new URLSearchParams(location.search).get('isoler') === '1');
    await dessinAJour(page);
    // retouche de l'auteur (0.81) : bloc zoomé et dessiné (sans composantes : les pharmacies), sa fiche
    // ouverte : pas de pastille, le clic ne change rien (plus de « Revenir »)
    await page.goto(env.adresse + '?entite=agg_pharma&isoler=1');
    await page.waitForSelector('[data-noeud="agg_pharma"]');
    await dessinAJour(page);
    const z = await page.locator('[data-noeud="agg_pharma"] rect').first().boundingBox();
    await page.mouse.move(z.x + z.width / 2, z.y + 10);
    await page.waitForTimeout(200);
    assert.equal(await page.locator('[data-action-clic]').count(), 0, 'pas de pastille sur le bloc zoomé');
    const url = page.url();
    await page.mouse.click(z.x + z.width / 2, z.y + 10);
    await page.waitForTimeout(400);
    assert.equal(page.url(), url, 'le clic sur le bloc zoomé ne change rien');
    // niveau le plus fin : premier clic = sélection (fiche), second clic sur le même bloc = rien ; dessin,
    // sélection, fil d'Ariane et fiche identiques
    await page.goto(env.adresse + '?entite=chu_chr&isoler=1');
    await page.waitForSelector('[data-noeud="chu_aphp"]');
    await dessinAJour(page);
    const etat = () => page.evaluate(() => ({
      url: location.search, ariane: (document.querySelector('.hf-ariane') || {}).textContent,
      fiche: (document.querySelector('#hf-fiche-titre') || {}).textContent,
      noeuds: [...document.querySelectorAll('[data-noeud]')].map(n => n.dataset.noeud + ':' + Math.round(n.getBoundingClientRect().top)).join(' '),
    }));
    const m = await page.locator('[data-noeud="chu_aphp"] rect').first().boundingBox();
    await page.mouse.click(m.x + m.width / 2, m.y + Math.min(10, m.height / 2));
    await page.waitForFunction(() => new URLSearchParams(location.search).get('selection') === 'chu_aphp');
    await dessinAJour(page);
    const apres1 = await etat();
    assert.match(apres1.fiche, /AP-HP/);
    await page.mouse.move(m.x + m.width / 2, m.y + Math.min(10, m.height / 2) + 1);
    await page.waitForTimeout(200);
    assert.equal(await page.locator('[data-action-clic]').count(), 0, 'pas de pastille sur le bloc sélectionné non zoomable : ' + (await page.locator('[data-action-clic]').count() ? await action() : ''));
    await page.mouse.click(m.x + m.width / 2, m.y + Math.min(10, m.height / 2) + 1);
    await page.waitForTimeout(500);
    await dessinAJour(page);
    assert.deepEqual(await etat(), apres1, 'le re-clic ne change rien');
    // au clavier : Entrée sur le bloc sélectionné, rien non plus
    await page.locator('[data-noeud="chu_aphp"]').focus();
    await page.keyboard.press('Enter');
    await page.waitForTimeout(400);
    assert.equal((await etat()).url, apres1.url);
    // focus clavier : la même infobulle ; pas dans l'image exportée
    await page.goto(env.adresse);
    await page.waitForSelector('[data-noeud]');
    await page.locator('[data-noeud="secu"]').focus();
    assert.equal(await action(), 'fiche');
    // la pastille « Zoom » distingue le zoom de la sélection (M4)
    await page.goto(env.adresse + '?entite=fam_ville');
    await page.waitForSelector('.hf-ariane');
    assert.equal(await page.locator('.hf-pastille-zoom').count(), 0);
    await page.goto(env.adresse + '?entite=fam_ville&isoler=1');
    await page.waitForSelector('.hf-ariane');
    assert.equal(await page.locator('.hf-pastille-zoom').count(), 1);
    assert.deepEqual(journal.erreurs, []);
  } finally { await env.fermer(); }
});

test('M7 et M5 : panneau latéral à 1 024 px ; « Essentiel » : texte replié, financement visible sans défiler', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [w, h] of [[1024, 768], [1440, 900]]) {
      const { page, contexte, journal } = await ouvrir(env, { viewport: { width: w, height: h }, volet: 'replie', reducedMotion: 'reduce' });
      // sans sélection, la colonne garde le mode d'emploi
      await page.goto(env.adresse);
      await page.waitForSelector('[data-noeud]');
      assert.ok(await page.locator('.hf-accueil').isVisible(), `${w} : mode d’emploi dans la colonne réservée`);
      // une seule source avec la fenêtre « Aide » : les gestes essentiels, puis « Tous les raccourcis »
      const essentiels = donnees.textes.aide.gestes.filter(g => g.essentiel);
      const lignes = await page.locator('.hf-accueil-gestes li').allTextContents();
      assert.deepEqual(lignes, essentiels.map(g => `${g.geste}\u00a0: ${g.effet}`), `${w} : gestes essentiels de l’aide`);
      await page.locator('.hf-accueil-aide').click();
      await page.locator('#hf-aide-titre').waitFor();
      const aide = await page.locator('.hf-fenetre .limites li').allTextContents();
      assert.equal(aide.length, donnees.textes.aide.gestes.length, `${w} : l’aide liste tous les gestes`);
      assert.ok(lignes.every(l => aide.includes(l)), `${w} : la colonne reprend l’aide mot pour mot`);
      await page.keyboard.press('Escape');
      await page.locator('#hf-aide-titre').waitFor({ state: 'detached' });
      for (const q of ['?entite=agg_med&detail=off', '?entite=fam_ville', '?perimetre=ondam&entite=fam_ville']) {
        await page.goto(env.adresse + q);
        await page.waitForSelector('#hf-panneau-fiche .hf-financeurs');
        const m = await page.evaluate(() => {
          const f = document.getElementById('hf-panneau-fiche'), r = f.getBoundingClientRect();
          // barre empilée et sa légende (retour de l'auteur : une barre unique à 100 %)
          const barres = [...f.querySelectorAll('.hf-onglet-panneau:not([hidden]) .hf-financeurs :is(.hf-parts-barre, .hf-parts-legende)')].filter(b => b.offsetParent);
          const d = document.querySelector('.hf-diagramme').getBoundingClientRect();
          return { fixe: getComputedStyle(f).position === 'fixed', bas: r.bottom, gauche: r.left, barres: barres.map(b => b.getBoundingClientRect().bottom), dessin: d.right, texte: getComputedStyle(f.querySelector('#hf-fiche-texte')).webkitLineClamp };
        });
        assert.equal(m.fixe, false, `${w} ${q} : panneau latéral, pas de feuille basse`);
        assert.ok(m.dessin <= m.gauche + 1 && m.dessin >= 600, `${w} ${q} : dessin à gauche du panneau (${m.dessin} px)`);
        assert.ok(m.barres.length === 2 && m.barres.every(b => b <= m.bas), `${w} ${q} : financement visible sans défiler (${m.barres} ; ${m.bas})`);
        assert.equal(m.texte, '2', 'texte replié sur deux lignes');
      }
      // « Lire la suite » déplie le texte
      await page.locator('.hf-lire-suite').click();
      assert.equal(await page.locator('.hf-lire-suite').getAttribute('aria-expanded'), 'true');
      assert.equal(await page.locator('#hf-fiche-texte').evaluate(e => getComputedStyle(e).webkitLineClamp), 'none');
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    }
  } finally { await env.fermer(); }
});

test('M3, M8, M9 : annonces, cibles du pied, focus rendu au bloc à la fermeture de la fiche', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const annonce = () => page.locator('#hf-annonce-vue').textContent();
    await page.waitForSelector('[data-noeud="fam_ville"]');
    await page.getByRole('button', { name: '2023', exact: true }).click();
    await page.waitForFunction(() => document.getElementById('hf-annonce-vue').textContent.includes('Année 2023'));
    await page.getByRole('button', { name: 'ONDAM', exact: true }).click();
    await page.waitForFunction(() => /Vue ONDAM/.test(document.getElementById('hf-annonce-vue').textContent));
    await page.getByRole('button', { name: 'CSBM', exact: true }).click();
    await filtrer(page, 'fin', 'amc');
    await page.waitForFunction(() => /Filtre financeur : Organismes complémentaires/.test(document.getElementById('hf-annonce-vue').textContent));
    await page.goto(env.adresse);
    await page.waitForSelector('[data-noeud="fam_ville"]');
    // sélection (région de la sélection), puis zoom (région de la vue)
    await page.locator('[data-noeud="fam_ville"]').focus();
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => [...document.querySelectorAll('p[role="status"]')].some(p => /« Soins de ville » \([^)]+\) sélectionné.*Fiche ouverte/.test(p.textContent)));
    await page.keyboard.press('Enter');
    await page.waitForFunction(() => /Zoom sur « Soins de ville »/.test(document.getElementById('hf-annonce-vue').textContent));
    assert.match(await annonce(), /Zoom sur/);
    // arbitrages du 20 décembre : le montant du fil d'Ariane et le bandeau de comparaison ne sont plus des
    // régions d'annonce ; la comparaison est dite en une phrase courte
    assert.equal(await page.locator('.hf-ariane-montant[role], .hf-comparaison[role="status"]').count(), 0);
    const comparer = page.locator('select').filter({ has: page.locator('option', { hasText: 'aucune' }) }).first();
    await comparer.selectOption(await comparer.evaluate(e => [...e.options].find(o => /2021/.test(o.textContent)).value));
    await page.waitForFunction(() => /^Comparaison 2021 → \d{4}( \(prov\.\))? : [+−-][\d,]+\s% ; référence : l’inflation\.$/.test(document.getElementById('hf-annonce-vue').textContent.trim()));
    assert.equal(await page.locator('.hf-comparaison[role]').count(), 0);
    // M9 : la croix de la fiche rend le focus au bloc
    await page.goto(env.adresse + '?entite=fam_biens');
    await page.locator('#hf-panneau-fiche').waitFor();
    await page.locator('#hf-panneau-fiche').getByRole('button', { name: /^Fermer la fiche/ }).click();
    await page.waitForFunction(() => document.activeElement && document.activeElement.dataset.noeud === 'fam_biens');
    // M8 : liens du pied d'au moins 24 px de haut, sans chevauchement
    const cibles = await page.locator('.hf-pied a, .hf-pied button').evaluateAll(l => l.map(e => e.getBoundingClientRect()).map(r => [r.height, r.top, r.left, r.right]));
    assert.ok(cibles.length >= 5 && cibles.every(([hh]) => hh >= 24), JSON.stringify(cibles.map(c => c[0])));
    assert.deepEqual(journal.erreurs, []);
  } finally { await env.fermer(); }
});

test('B2 au téléphone et M6 : la feuille ne recouvre pas le bloc touché, le second toucher zoome ; démo sans chevauchement', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal } = await ouvrir(env, { ...playwright.devices['iPhone 13'], volet: 'replie', reducedMotion: 'reduce' });
    for (const id of ['fam_biens', 'menages']) {
      await page.goto(env.adresse);
      await page.waitForSelector(`[data-noeud="${id}"]`);
      const el = page.locator(`[data-noeud="${id}"] rect`).first();
      await el.evaluate(e => e.scrollIntoView({ block: 'end' }));
      await dessinAJour(page);
      let r = await el.boundingBox();
      await page.touchscreen.tap(r.x + r.width / 2, r.y + Math.min(r.height / 2, 20));
      await page.locator('#hf-panneau-fiche').waitFor();
      await page.waitForTimeout(300);
      r = await el.boundingBox();
      const f = await page.locator('#hf-panneau-fiche').boundingBox();
      assert.ok(Math.min(r.y + r.height, r.y + 40) <= f.y, `${id} : bloc au-dessus de la feuille (${r.y} ; ${f.y})`);
      await page.touchscreen.tap(r.x + r.width / 2, r.y + Math.min(r.height / 2, 20));
      await page.waitForFunction(() => new URLSearchParams(location.search).get('isoler') === '1');
    }
    // démo : la carte laisse voir le diagramme
    await page.goto(env.adresse + '?demo=1');
    await page.locator('.hf-carte-parcours').waitFor();
    const hauteur = await page.locator('.hf-carte-parcours').evaluate(e => e.getBoundingClientRect().height / innerHeight);
    assert.ok(hauteur <= 0.33, `carte : ${Math.round(hauteur * 100)} % de l’écran`);
    assert.deepEqual(journal.erreurs, []);
  } finally { await env.fermer(); }
});

test('M6 : à chaque étape de la démo, la pastille « À essayer », animée, ne recouvre aucune autre commande (390, 1024, 1440 px)', { skip: SAUT, timeout: 300000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    // trois écrans à la fois : treize étapes, chacune observée sur une période de l'animation
    await Promise.all([playwright.devices['iPhone 13'], { viewport: { width: 1024, height: 768 } }, { viewport: { width: 1440, height: 900 } }].map(async opt => {
      const { page, contexte, journal } = await ouvrir(env, { ...opt, volet: 'replie' });
      const nom = opt.viewport ? opt.viewport.width : 'téléphone';
      for (let i = 1; i <= N_DEMO; i++) {
        await page.goto(env.adresse + '?demo=' + i);
        await page.waitForSelector('[data-noeud]');
        await page.waitForTimeout(1800);
        // relevés sur une période de l'animation : la pastille oscille
        for (let k = 0; k < 4; k++) {
          const recouvre = await page.evaluate(() => {
            const b = document.querySelector('.hf-repere'), p = b && b.querySelector('.hf-fleche-texte');
            if (!p || b.style.display === 'none') return [];
            const h = b.getBoundingClientRect(), r = p.getBoundingClientRect();
            const touche = (a, c) => a.left < c.right && c.left < a.right && a.top < c.bottom && c.top < a.bottom;
            const out = new Set();
            for (let x = 0; x < 4; x++) for (let y = 0; y < 3; y++) {
              for (const e of document.elementsFromPoint(r.left + 2 + (r.width - 4) * x / 3, r.top + 2 + (r.height - 4) * y / 2)) {
                const c = e.closest('button, a[href], select, input, [role="button"], [role="tab"]');
                // la commande désignée (sous le halo) n'est pas comptée
                if (c && !c.closest('.hf-repere') && !touche(c.getBoundingClientRect(), h)) out.add((c.getAttribute('aria-label') || c.textContent).trim().slice(0, 40));
                if (e.matches('.hf-fenetre, .hf-page-cartes')) break; // dessous : ni visible ni atteignable
              }
            }
            return [...out];
          });
          assert.deepEqual(recouvre, [], `${nom}, étape ${i} : la pastille recouvre ${recouvre.join(', ')}`);
          await page.waitForTimeout(280);
        }
      }
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    }));
  } finally { await env.fermer(); }
});

test('Essentiel : financement en barre empilée à 100 % ; « Ce que finance ce bloc » pour un financeur ; espacement unique des sections', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, contexte, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie', reducedMotion: 'reduce' });
    const parts = cle => page.evaluate(k => {
      const s = document.querySelector(`#hf-panneau-fiche [data-parts="${k}"]`);
      if (!s) return null;
      const barre = s.querySelector('.hf-parts-barre'), segs = [...barre.querySelectorAll('.hf-parts-seg')];
      const rb = barre.getBoundingClientRect();
      return {
        n: segs.length, largeurs: segs.map(x => x.getBoundingClientRect().width), total: rb.width, ecarts: segs.length - 1,
        legende: s.querySelectorAll('.hf-parts-legende li').length, nom: barre.getAttribute('aria-label'), role: barre.getAttribute('role'),
        anciennes: s.querySelectorAll('.hf-barre-fin').length, zoom: !!s.querySelector('.hf-parts-zoom'),
      };
    }, cle);
    for (const [q, cle, min] of [['?entite=agg_med&detail=off', 'financement', 3], ['?entite=secu', 'finance', 3], ['?entite=amc', 'finance', 3], ['?entite=secu&detail=off', 'finance', 6]]) {
      await page.goto(env.adresse + q);
      await page.waitForSelector(`#hf-panneau-fiche [data-parts="${cle}"]`);
      const p = await parts(cle);
      assert.ok(p.n >= min, `${q} : ${p.n} segments`);
      assert.equal(p.legende, p.n, `${q} : une ligne de légende par segment`);
      assert.equal(p.anciennes, 0, `${q} : plus de barres séparées`);
      assert.equal(p.role, 'img');
      assert.match(p.nom, /: [\d,]+\s% \([\d,]+\s[MG]?[Md]*€?/, `${q} : nom accessible avec parts et montants`);
      // la barre entière est remplie (100 %), aux écarts de 2 px près entre segments
      const somme = p.largeurs.reduce((a, b) => a + b, 0) + 2 * p.ecarts;
      assert.ok(Math.abs(somme - p.total) < 1.5, `${q} : segments = barre (${somme} ; ${p.total})`);
      if (cle === 'finance') assert.ok(p.zoom, `${q} : lien pour zoomer`);
    }
    // le lien zoome sur le financeur
    await page.goto(env.adresse + '?entite=amc');
    await page.locator('.hf-parts-zoom').click();
    await page.waitForFunction(() => new URLSearchParams(location.search).get('isoler') === '1' && new URLSearchParams(location.search).get('entite') === 'amc');
    // composition d'une famille (onglet Détail) : même barre empilée, noms de la légende cliquables
    await page.goto(env.adresse + '?entite=fam_ville');
    await page.locator('#hf-panneau-fiche [data-onglet="detail"]').click();
    const comp = await parts('composition');
    assert.ok(comp && comp.n >= 3 && comp.legende === comp.n && comp.anciennes === 0, 'composition en barre empilée');
    await page.locator('[data-composition] .hf-parts-legende [data-bloc-famille]').first().click();
    await page.waitForFunction(() => new URLSearchParams(location.search).get('entite') !== 'fam_ville');
    // un offreur n'a pas la section des financeurs
    await page.goto(env.adresse + '?entite=agg_med&detail=off');
    await page.waitForSelector('#hf-panneau-fiche [data-parts="financement"]');
    assert.equal(await page.locator('#hf-panneau-fiche [data-parts="finance"]').count(), 0);
    // espacement : un seul jeton entre les sections, dans tous les onglets ; rien sous un titre, seul ou avec son
    // bouton « Télécharger » (version 0.98.0)
    for (const onglet of ['essentiel', 'evolution', 'detail', 'effectifs']) {
      const b = page.locator(`#hf-panneau-fiche [data-onglet="${onglet}"]`);
      if (!(await b.count())) continue;
      await b.click();
      const ecarts = await page.evaluate(o => {
        const p = document.querySelector(`[data-onglet-panneau="${o}"]`), jeton = parseFloat(getComputedStyle(p).getPropertyValue('--espace-section'));
        const enfants = [...p.children].filter(e => e.offsetParent && !e.matches('.rubrique, .a-valider, .hf-onglet-titre-impression'));
        return { jeton, marges: enfants.slice(1).filter(e => !(e.previousElementSibling && e.previousElementSibling.matches('.rubrique, .hf-titre-export, .hf-onglet-titre-impression'))).map(e => parseFloat(getComputedStyle(e).marginTop)) };
      }, onglet);
      assert.ok(ecarts.jeton >= 20, `${onglet} : jeton d’espacement`);
      assert.ok(ecarts.marges.every(m => m === ecarts.jeton), `${onglet} : marges ${ecarts.marges}`);
    }
    assert.deepEqual(journal.erreurs, []);
    await contexte.close();
  } finally { await env.fermer(); }
});
