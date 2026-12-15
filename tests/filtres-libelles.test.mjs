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
        if (w > 767) assert.ok(Math.abs(m.barre - avant.barre) < 1, `${w} px, ${id} : hauteur de la barre ${avant.barre} → ${m.barre}`);
        await filtrer(page, cle, '');
      }
      // les trois à la fois : libellés sur une ligne, menus de même hauteur
      for (const [cle, id] of Object.entries(LONGS)) await filtrer(page, cle, id);
      const apres = await mesure();
      assert.deepEqual(apres.titres, [1, 1, 1], `${w} px : libellés des menus sur une ligne`);
      assert.deepEqual(apres.boutons.map(Math.round), avant.boutons.map(Math.round), `${w} px : hauteur des menus inchangée`);
      // valeur tronquée, nom complet au survol et dans le nom accessible
      const bouton = page.locator('[data-filtre="off"] .hf-filtre-bouton');
      const v = await bouton.locator('.hf-filtre-valeur').evaluate(e => ({ tronque: e.scrollWidth > e.clientWidth + 1, texte: e.textContent }));
      assert.ok(v.tronque, `${w} px : nom long tronqué`);
      assert.match(await bouton.getAttribute('title'), /hors centres de lutte contre le cancer$/);
      assert.match(v.texte, /hors centres de lutte contre le cancer$/, 'nom complet dans le texte du bouton (nom accessible)');
      assert.equal(await debordement(page), 0, `${w} px : aucun débordement`);
      await contexte.close();
    }
  } finally {
    await env.fermer();
  }
});
