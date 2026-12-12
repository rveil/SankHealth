// Corrections reportées au découpage de src/interface/app.js (12 décembre
// 2026) : mesure de la zone du diagramme (ResizeObserver), dans un navigateur
// (Playwright et Chromium, s'ils sont disponibles).

import test from 'node:test';
import assert from 'node:assert/strict';
import { SAUT, demarrer, ouvrir } from './navigateur.mjs';

test('ResizeObserver : l’ancien élément n’est plus observé, une entrée périmée est ignorée, tout est libéré au démontage', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 } });
    const r = await page.evaluate(async () => {
      const base = document.baseURI;
      const { render } = await import('preact');
      const { html } = await import(new URL('src/interface/html.js', base).href);
      const { App } = await import(new URL('src/interface/app.js', base).href);
      const { chargerDonnees, lireParHttp } = await import(new URL('src/donnees.js', base).href);
      const { creerModele } = await import(new URL('src/modele.js', base).href);
      const donnees = await chargerDonnees(lireParHttp(new URL('data/', base)));
      const modele = creerModele(donnees);
      // observateur espion : éléments observés, déconnexion
      const espions = [], Vrai = window.ResizeObserver;
      window.ResizeObserver = class {
        constructor(rappel) { this.rappel = rappel; this.cibles = new Set(); this.deconnecte = false; espions.push(this); }
        observe(el) { this.cibles.add(el); }
        unobserve(el) { this.cibles.delete(el); }
        disconnect() { this.cibles.clear(); this.deconnecte = true; }
      };
      const div = document.createElement('div');
      document.body.append(div);
      let app = null;
      try {
        render(html`<${App} modele=${modele} donnees=${donnees} ref=${x => { if (x) app = x; }} />`, div);
        const obs = espions[0], zone = app.conteneur;
        const res = { observeZone: obs.cibles.has(zone) && obs.cibles.size === 1 };
        // mesure de l'élément affiché
        obs.rappel([{ target: zone, contentRect: { width: 1200, height: 600 } }]);
        await new Promise(f => setTimeout(f, 50));
        res.mesure = [app.state.Wc, app.state.Hc];
        // remplacement de l'élément : l'ancien n'est plus observé ; sa mesure nulle est ignorée
        const autre = document.createElement('div');
        app.refConteneur(autre);
        res.apresRemplacement = { ancien: obs.cibles.has(zone), nouveau: obs.cibles.has(autre), taille: obs.cibles.size };
        obs.rappel([{ target: zone, contentRect: { width: 0, height: 0 } }]);
        await new Promise(f => setTimeout(f, 50));
        res.apresEntreePerimee = [app.state.Wc, app.state.Hc];
        app.refConteneur(zone);
        // démontage
        render(null, div);
        res.demontage = { deconnecte: obs.deconnecte, taille: obs.cibles.size, observateur: app.observateur };
        return res;
      } finally {
        window.ResizeObserver = Vrai;
        div.remove();
      }
    });
    assert.ok(r.observeZone, 'la zone du diagramme est observée, seule');
    assert.deepEqual(r.mesure, [1200, 600]);
    assert.deepEqual(r.apresRemplacement, { ancien: false, nouveau: true, taille: 1 }, 'l’ancien élément n’est plus observé');
    assert.deepEqual(r.apresEntreePerimee, [1200, 600], 'la mesure de l’ancien élément est ignorée');
    assert.deepEqual(r.demontage, { deconnecte: true, taille: 0, observateur: null }, 'observateur déconnecté au démontage');
    assert.deepEqual(journal.erreurs, []);
  } finally { await env.fermer(); }
});
