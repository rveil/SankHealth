// Version 0.70.1 : dans la section « Filtrer », le libellé d'un menu
// (« Financeurs », « Offreurs de soins », « Destinations ») ne passe jamais à
// la ligne ; un nœud au nom long se tronque avec points de suspension, son nom
// complet au survol et dans le nom accessible. La barre ne s'épaissit pas.

import test from 'node:test';
import assert from 'node:assert/strict';
import { SAUT, demarrer, ouvrir, filtrer, debordement } from './navigateur.mjs';

// nœuds aux noms les plus longs de chaque colonne
const LONGS = { off: 'espic_hors_clcc', fin: 'amo_rg_atmp', dest: 'chg_services' };

test('filtres : nom long tronqué, libellé du menu sur une ligne, barre de même hauteur, à quatre largeurs', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [w, h] of [[1440, 900], [1024, 768], [768, 1024], [390, 844]]) {
      const { page, contexte } = await ouvrir(env, { viewport: { width: w, height: h } });
      const mesure = () => page.evaluate(() => ({
        barre: document.querySelector('.hf-outils').getBoundingClientRect().height,
        boutons: [...document.querySelectorAll('.hf-section-filtrer .hf-filtre-bouton')].map(b => b.getBoundingClientRect().height),
        titres: [...document.querySelectorAll('.hf-section-filtrer .hf-filtre-titre')].map(t => t.getClientRects().length),
      }));
      const avant = await mesure();
      // un nom long à la fois : la barre garde sa hauteur (ordinateur et tablette)
      for (const [cle, id] of Object.entries(LONGS)) {
        await filtrer(page, cle, id);
        const m = await mesure();
        assert.deepEqual(m.titres, [1, 1, 1], `${w} px, ${id} : libellés des menus sur une ligne`);
        // version 0.78.0 : à 1024 px, l'année et « Comparer à » occupent la barre ; un filtre actif peut la faire passer sur deux lignes
        if (w > 1024) assert.ok(Math.abs(m.barre - avant.barre) < 1, `${w} px, ${id} : hauteur de la barre ${avant.barre} → ${m.barre}`);
        else if (w > 767) assert.ok(m.barre < 2 * avant.barre + 1, `${w} px, ${id} : hauteur de la barre ${avant.barre} → ${m.barre}`);
        await filtrer(page, cle, '');
      }
      // les trois à la fois : libellés sur une ligne, menus de même hauteur
      for (const [cle, id] of Object.entries(LONGS)) await filtrer(page, cle, id);
      const apres = await mesure();
      assert.deepEqual(apres.titres, [1, 1, 1], `${w} px : libellés des menus sur une ligne`);
      assert.deepEqual(apres.boutons.map(Math.round), avant.boutons.map(Math.round), `${w} px : hauteur des menus inchangée`);
      // version 0.72.0 : libellé court affiché (nom court des données, sinon sans la précision entre parenthèses),
      // nom complet au survol et dans le nom accessible
      const bouton = page.locator('[data-filtre="off"] .hf-filtre-bouton');
      assert.match(await bouton.getAttribute('title'), /hors centres de lutte contre le cancer$/);
      assert.match(await bouton.textContent(), /hors centres de lutte contre le cancer/, 'nom complet dans le nom accessible');
      if (w > 767) assert.equal(await bouton.locator('.hf-filtre-valeur').textContent(), 'Non lucratif hors CLCC', 'libellé court');
      const v = await page.locator('[data-filtre="dest"] .hf-filtre-valeur').evaluate(e => ({ tronque: e.scrollWidth > e.clientWidth + 1, texte: e.textContent }));
      assert.ok(!/\(/.test(v.texte), `${w} px : sans la précision entre parenthèses (${v.texte})`);
      assert.equal(await debordement(page), 0, `${w} px : aucun débordement`);
      await contexte.close();
    }
  } finally {
    await env.fermer();
  }
});

// Version 0.72.0 : sur ordinateur (dès 1024 px), la barre Filtrer / Apparence / Diffuser tient sur une
// ligne, avec trois filtres aux noms les plus longs et une comparaison active. Version 0.78.0 : l'année
// et « Comparer à » rejoignent la barre (décision de l'auteur) ; sans filtre, une ligne ; avec trois
// filtres longs, deux lignes au plus, aucun bouton coupé.
test('barre d’outils : une ligne sans filtre, deux au plus avec trois filtres longs et comparaison, à 1440, 1280 et 1024 px, dans les quatre styles', { skip: SAUT, timeout: 400000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    // quatre styles de dessin (version 0.72.0) : les bordures de 2 px du contraste élevé élargissent les boutons
    for (const style of ['sobre', 'editorial', 'contraste', 'daltonisme']) for (const w of [1440, 1280, 1024]) {
      const { page, contexte } = await ouvrir(env, { viewport: { width: w, height: 800 } });
      await page.goto(env.adresse + `?comparer=2021&detail=fin,off,dest&financeur=${LONGS.fin}&offreur=${LONGS.off}&destination=${LONGS.dest}${style === 'sobre' ? '' : '&style=' + style}`);
      await page.waitForSelector('.hf-comparaison');
      const m = await page.evaluate(() => {
        const o = document.querySelector('.hf-outils'), R = o.getBoundingClientRect();
        const enfants = [...o.querySelectorAll('.hf-filtre-menu, .hf-outils-fin .hf-outil, .hf-menu > button')].filter(x => x.getBoundingClientRect().width);
        const hauts = new Set(enfants.map(x => Math.round(x.getBoundingClientRect().top)));
        const dehors = enfants.filter(x => x.getBoundingClientRect().right > R.right + 0.5).map(x => x.textContent);
        // aucun contenu de bouton coupé : chaque bouton contient son chevron ou sa croix
        const coupes = [...o.querySelectorAll('.hf-filtre-bouton')].filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.textContent);
        return { lignes: hauts.size, h: R.height, dehors, coupes };
      });
      assert.ok(m.lignes <= 2, `${style} ${w} px : ${m.lignes} lignes`);
      assert.ok(m.h < 90, `${style} ${w} px : hauteur ${m.h}`);
      assert.deepEqual(m.dehors, [], `${style} ${w} px : rien hors de la barre`);
      assert.deepEqual(m.coupes, [], `${style} ${w} px : aucun bouton coupé`);
      // version 0.78.0 : « Plein écran » dans le groupe flottant, « Diffuser » en est le premier sous-groupe
      assert.equal(await page.locator('.hf-plein-ecran').getAttribute('aria-label'), 'Plein écran');
      assert.equal(await page.locator('.hf-flottant-diffuser').getAttribute('aria-label'), 'Diffuser', 'nom lu par les lecteurs d’écran');
      // sans filtre, avec la comparaison : une seule ligne
      await page.goto(env.adresse + `?comparer=2021${style === 'sobre' ? '' : '&style=' + style}`);
      await page.waitForSelector('.hf-comparaison');
      const n = await page.evaluate(() => {
        const o = document.querySelector('.hf-outils');
        const e = [...o.querySelectorAll('.hf-filtre-menu, .hf-annees, .hf-outils-fin .hf-outil, .hf-menu > button')].filter(x => x.getBoundingClientRect().width);
        const R = o.getBoundingClientRect();
        return { dehors: e.filter(x => x.getBoundingClientRect().bottom > R.top + 44).length, h: R.height };
      });
      // à 1024 px, avec la comparaison, deux lignes sont admises (l'année occupe la barre)
      if (w > 1024) { assert.equal(n.dehors, 0, `${style} ${w} px, sans filtre : une ligne`); assert.ok(n.h < 45, `${style} ${w} px, sans filtre : hauteur ${n.h}`); }
      else assert.ok(n.h < 90, `${style} ${w} px, sans filtre : hauteur ${n.h}`);
      assert.equal(await debordement(page), 0);
      await contexte.close();
    }
  } finally { await env.fermer(); }
});
