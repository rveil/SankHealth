// Corrections reportées au découpage de src/interface/app.js (12 décembre
// 2026) : mesure de la zone du diagramme (ResizeObserver) ; taux d'évolution
// officiel de l'ONDAM (à périmètre constant) dans la fiche du périmètre et la
// comparaison d'années. Les tests d'interface s'exécutent dans un navigateur
// (Playwright et Chromium, s'ils sont disponibles).

import test from 'node:test';
import assert from 'node:assert/strict';
import { SAUT, demarrer, ouvrir } from './navigateur.mjs';
import { chargerTout } from './aides.mjs';
import { ondamPerimetreConstant, evolutionDeLaFiche } from '../src/evolution.js';
import { ondamConstantCompare } from '../src/comparaison.js';
import { etatParDefaut } from '../src/etat.js';
import { pctEcart } from '../src/format.js';

const { donnees, modele } = await chargerTout();
const A = donnees.agregats.annees;
const taux = a => A[String(a)].ondam_evolution.valeur;
const proche = (x, y, m) => assert.ok(Math.abs(x - y) < 1e-12, `${m} : ${x} ≠ ${y}`);

test('ONDAM à périmètre constant : taux officiels composés, dans les deux sens', () => {
  // une année, dans le sens du temps : le taux publié, statut officiel
  const un = ondamPerimetreConstant(donnees, 2024, 2025);
  proche(un.pct, taux(2025), '2024 → 2025');
  proche(un.tcam, taux(2025), 'taux annuel');
  assert.equal(un.prov.statut, 'officiel');
  assert.deepEqual(un.sources, [A['2025'].ondam_evolution.source]);
  // plusieurs années : composés, statut calculé
  const p = ondamPerimetreConstant(donnees, 2021, 2025);
  const produit = [2022, 2023, 2024, 2025].reduce((x, a) => x * (1 + taux(a)), 1);
  proche(p.pct, produit - 1, '2021 → 2025');
  proche(p.tcam, Math.pow(produit, 1 / 4) - 1, 'taux annuel moyen');
  assert.deepEqual(p.parAnnee.map(x => x.annee), [2022, 2023, 2024, 2025]);
  assert.equal(p.prov.statut, 'calcule');
  // sens inverse (comparaison à une année postérieure) : l'inverse, calculé
  const r = ondamPerimetreConstant(donnees, 2025, 2021);
  proche(r.pct, 1 / produit - 1, '2025 → 2021');
  assert.equal(r.tcam, null);
  assert.equal(r.prov.statut, 'calcule');
  // aucune période, ou un taux manquant (2020 n'a pas d'enregistrement)
  assert.equal(ondamPerimetreConstant(donnees, 2024, 2024), null);
  assert.equal(ondamPerimetreConstant(donnees, 2019, 2021), null);
});

test('ONDAM à périmètre constant : fiche du périmètre ONDAM seulement, comparaison en vue ONDAM entière seulement', () => {
  const S = { ...etatParDefaut(modele), perimetre: 'ondam', year: 2025, periode: { de: 2023, a: 2025 } };
  const f = evolutionDeLaFiche(modele, donnees, S, 'perimetre.ondam', A['2025'].ondam.valeur);
  assert.ok(f.ondamConstant, 'fiche du périmètre ONDAM');
  assert.equal(f.ondamConstant.depuis, f.croissance.de);
  assert.equal(f.ondamConstant.vers, f.croissance.a);
  // l'évolution entre constats reste celle de la série : les deux diffèrent
  assert.notEqual(pctEcart(f.croissance.tcam), pctEcart(f.ondamConstant.tcam));
  const csbm = evolutionDeLaFiche(modele, donnees, { ...S, perimetre: 'csbm' }, 'perimetre.csbm', A['2025'].csbm.valeur);
  assert.equal(csbm.ondamConstant, null, 'fiche du périmètre CSBM');
  const c = { annee: 2021 };
  proche(ondamConstantCompare(donnees, c, 2025, { perimetre: 'ondam', filtre: false }).pct, ondamPerimetreConstant(donnees, 2021, 2025).pct, 'comparaison');
  assert.equal(ondamConstantCompare(donnees, c, 2025, { perimetre: 'ondam', filtre: true }), null, 'vue filtrée ou zoomée');
  assert.equal(ondamConstantCompare(donnees, c, 2025, { perimetre: 'csbm', filtre: false }), null, 'autre périmètre');
  assert.equal(ondamConstantCompare(donnees, null, 2025, { perimetre: 'ondam', filtre: false }), null, 'sans comparaison');
});

test('ONDAM à périmètre constant : affiché dans la fiche du périmètre et dans le bandeau de comparaison', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 } });
    await page.goto(env.adresse + '?perimetre=ondam&entite=perimetre.ondam&periode=2023-2025');
    await page.waitForSelector('[data-ondam-constant]');
    const fiche = await page.locator('.hf-croissance').innerText();
    assert.match(fiche, /entre constats/);
    const k = ondamPerimetreConstant(donnees, 2023, 2025);
    assert.ok(fiche.includes(`${pctEcart(k.tcam)} par an à périmètre constant`), fiche);
    for (const a of [2024, 2025]) assert.ok(fiche.includes(`${a}\u00a0: ${pctEcart(taux(a))}`), `taux ${a}`);
    await page.goto(env.adresse + '?perimetre=ondam&comparer=2021');
    const bandeau = await page.locator('.hf-comparaison').innerText();
    assert.ok(bandeau.includes(`à périmètre constant (taux officiels de la Commission des comptes)\u00a0: ${pctEcart(ondamPerimetreConstant(donnees, 2021, 2025).pct)}`), bandeau);
    assert.match(bandeau, /entre constats/);
    // vue CSBM : rien de tel
    await page.goto(env.adresse + '?comparer=2021');
    assert.doesNotMatch(await page.locator('.hf-comparaison').innerText(), /périmètre constant/);
    assert.deepEqual(journal.erreurs, []);
  } finally { await env.fermer(); }
});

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

// Libellés sans sigle (règle des textes) : puces des filtres, libellés courts
// des financeurs, famille de destination « Biens et importations ».
const SIGLE = /\b[A-ZÉ]{2,}\b|&/u;

test('libellés courts des financeurs et familles de destination : sans sigle ni « & »', () => {
  for (const f of [...modele.FINANCEURS, ...modele.FIN_DETAIL]) assert.doesNotMatch(f.short, SIGLE, `${f.id} : « ${f.short} »`);
  for (const [id, g] of Object.entries(modele.GROUPS)) assert.doesNotMatch(g.label || g.libelle || '', SIGLE, `famille ${id}`);
  assert.equal(modele.FINANCEURS.find(f => f.id === 'secu').label, 'Sécurité sociale, État et collectivités');
  assert.equal(modele.FINANCEURS.find(f => f.id === 'amc').label, 'Organismes complémentaires');
  assert.equal(modele.FIN_DETAIL.find(f => f.id === 'amo').short, 'Sécurité sociale', 'l’assurance maladie obligatoire seule');
});

test('puces des filtres, étiquette du filtre et libellé court du financeur de l’ONDAM : sans sigle', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 } });
    const puces = await page.locator('#hf-filtres .hf-puce').allInnerTexts();
    assert.deepEqual(puces, ['Tous', 'Sécurité sociale, État et collectivités', 'Organismes complémentaires', 'Ménages', 'Tous', 'Salaires', 'Revenus libéraux', 'Charges externes', 'Biens et importations', 'Prélèvements']);
    await page.getByRole('button', { name: 'Organismes complémentaires', exact: true }).click();
    assert.match(await page.locator('.hf-etiquette').innerText(), /^Retirer : Financeur : Organismes complémentaires ×$|Financeur : Organismes complémentaires/);
    // vue ONDAM, fiche ouverte (colonne étroite) : le libellé court est celui des régimes obligatoires
    await page.goto(env.adresse + '?perimetre=ondam&entite=perimetre.ondam');
    await page.waitForSelector('[data-libelle-de="secu"]');
    const libelle = await page.locator('[data-libelle-de="secu"]').textContent();
    assert.match(libelle, /^Régimes obligatoires/, libelle);
    for (const texte of await page.locator('.hf-diagramme svg text').allTextContents()) assert.doesNotMatch(texte, /\bAM[OC]\b/, texte);
    assert.deepEqual(journal.erreurs, []);
  } finally { await env.fermer(); }
});
