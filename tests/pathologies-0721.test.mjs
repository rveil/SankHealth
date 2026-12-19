// Version 0.72.1 : vue « Pathologies ». Les flux de la cartographie (pathologie
// → grand poste → poste) sont observés : la comparaison les colore. L'année est
// une année publiée par la cartographie ; les autres sont grisées.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout } from './aides.mjs';
import { SAUT, demarrer, ouvrir } from './navigateur.mjs';
import { lireEtat, ecrireEtat } from '../src/etat.js';
import { grapheDeLaVue } from '../src/vue.js';
import { comparer } from '../src/comparaison.js';
import { classeDuFlux, fluxObserve, referenceComparaison } from '../src/differentiel.js';
import { nomsReferences } from '../src/vue.js';

const { modele } = await chargerTout();
const ANNEES = modele.PATHOLOGIES.annees();
const DERNIERE = ANNEES.at(-1);
const NON_PUBLIEES = Object.keys(modele.YEARS).map(Number).filter(y => !ANNEES.includes(y));

test('pathologies : tous les flux sont publiés (aucune clé de répartition), donc observés et colorés en comparaison', () => {
  const e = lireEtat(`?perimetre=pathologies&annee=${DERNIERE}&comparer=${ANNEES[0]}`, modele);
  const g = grapheDeLaVue(modele, e).graphe, c = comparer(modele, g, e, ANNEES[0]);
  c.reference = referenceComparaison(c, 'total', null, nomsReferences(modele, e));
  assert.ok(g.links.length > 50);
  for (const l of g.links) {
    assert.equal(l.prov && l.prov.statut, 'officiel', `${l.a}>${l.b} publié par la cartographie`);
    assert.ok(fluxObserve(g, l), `${l.a}>${l.b} observé`);
    assert.notEqual(classeDuFlux(c, g, l), 'aval', `${l.a}>${l.b}`);
  }
  assert.equal(c.reference.nom.le, 'les dépenses remboursées par pathologie');
});

test('pathologies : l’année est une année publiée ; ancienne adresse réécrite', () => {
  assert.ok(NON_PUBLIEES.length >= 1, 'au moins une année non publiée');
  const e = lireEtat('?perimetre=pathologies', modele);
  assert.equal(e.year, DERNIERE, 'défaut : dernière année publiée');
  const ancienne = lireEtat(`?perimetre=pathologies&annee=${NON_PUBLIEES[0]}`, modele);
  assert.equal(ancienne.year, DERNIERE);
  // réécrite sur la dernière année publiée, implicite pour la vue « Pathologies »
  assert.doesNotMatch(ecrireEtat(ancienne, modele), /annee=/);
  assert.equal(lireEtat(ecrireEtat(ancienne, modele), modele).year, DERNIERE);
  // comparaison vers une année non publiée : tombe
  assert.equal(lireEtat(`?perimetre=pathologies&comparer=${NON_PUBLIEES[0]}`, modele).comparer, null);
  assert.equal(lireEtat(`?perimetre=pathologies&comparer=${ANNEES[0]}`, modele).comparer, ANNEES[0]);
  // les autres périmètres gardent l'année demandée
  assert.equal(lireEtat(`?annee=${NON_PUBLIEES[0]}`, modele).year, NON_PUBLIEES[0]);
});

test('pathologies dans le navigateur : année publiée, années grisées, retour à l’année d’avant, comparaison colorée', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal, contexte } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
    const p = () => new URL(page.url()).searchParams;
    await page.goto(env.adresse);
    await page.waitForSelector('[data-noeud]');
    const avant = await page.locator('.hf-annees .hf-puce[aria-pressed="true"]').textContent();
    await page.locator('.hf-famille.finalites .hf-choix').click();
    await page.waitForFunction(() => new URLSearchParams(location.search).get('perimetre') === 'pathologies');
    assert.equal(await page.locator('.hf-annees .hf-puce[aria-pressed="true"]').textContent(), String(DERNIERE));
    for (const y of NON_PUBLIEES) {
      const b = page.locator('.hf-annees .hf-puce', { hasText: String(y) });
      assert.ok(await b.isDisabled(), `${y} désactivée`);
      assert.equal(await b.getAttribute('aria-label'), `${y}\u00a0: pas encore publiée par la cartographie`);
      assert.equal(await page.locator(`#hf-annee option[value="${y}"]`).getAttribute('disabled'), '');
      assert.equal(await page.locator(`#hf-comparer option[value="${y}"]`).getAttribute('disabled'), '');
    }
    assert.equal(await page.locator('text=non publiée : la vue montre').count(), 0, 'plus de mention de décalage');
    // retour vers la CSBM : l'année d'avant
    await page.locator('.hf-famille.agregats .hf-choix').first().click();
    await page.waitForFunction(() => new URLSearchParams(location.search).get('perimetre') === null);
    assert.equal(await page.locator('.hf-annees .hf-puce[aria-pressed="true"]').textContent(), avant);
    // ancienne adresse
    await page.goto(env.adresse + `?perimetre=pathologies&annee=${NON_PUBLIEES[0]}`);
    await page.waitForSelector('[data-noeud]');
    await page.waitForFunction(() => !new URLSearchParams(location.search).has('annee'));
    assert.equal(await page.locator('.hf-annees .hf-puce[aria-pressed="true"]').textContent(), String(DERNIERE));
    // comparaison : flux colorés, aucun en aval
    await page.goto(env.adresse + `?perimetre=pathologies&annee=${DERNIERE}&comparer=${ANNEES[0]}`);
    await page.waitForSelector('.hf-comparaison');
    const classes = await page.$$eval('.hf-diagramme path[data-classe]', ps => ps.map(x => x.dataset.classe));
    assert.ok(classes.length > 50 && !classes.includes('aval'), [...new Set(classes)].join());
    assert.match(await page.locator('.hf-ref-choix[data-reference="total"]').textContent(), /^les dépenses remboursées par pathologie \(/);
    assert.equal(p().get('comparer'), String(ANNEES[0]));
    assert.deepEqual(journal.erreurs, []);
    await contexte.close();
  } finally { await env.fermer(); }
});
