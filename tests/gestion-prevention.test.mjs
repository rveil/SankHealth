// Frais de gestion par type d'organisme et prévention par nature (version 0.97) : valeurs relues dans les sources, parts
// égales à celles que publie la DREES, avertissement présent, fiches et recherche dans Explorer.

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { chargerTout, lireTexte, RACINE, ANNEES } from './aides.mjs';
import { SAUT, demarrer } from './navigateur.mjs';
import { fraisDeGestion, preventionParNature } from '../src/gestion-prevention.js';

const { donnees } = await chargerTout();
const O = donnees.reperes.gestion.organismes, P = donnees.reperes.prevention;
const FICHE = 'sources/drees-fiches/cns-2025-prevention-gestion-extrait.txt';

test('frais de gestion : montants du bloc de la DCSi, somme des familles, nature des frais', () => {
  const bloc = donnees.consommation.postes_hors_csbm.find(p => p.id === 'gestion').financement.par_annee;
  for (const a of ANNEES) {
    assert.ok(Math.abs(O.secu.gestion.valeurs[a] - bloc[a].amo) < 1e-6 && Math.abs(O.complementaires.gestion.valeurs[a] - bloc[a].amc) < 1e-6, a);
    for (const k of ['gestion', 'depenses']) assert.ok(Math.abs(['mutuelles', 'assurances', 'prevoyance'].reduce((t, f) => t + O[f][k].valeurs[a], 0) - O.complementaires[k].valeurs[a]) < 1e-5, `${a} ${k}`);
  }
  const r = fraisDeGestion(donnees, 'gestion', 2025, 'dcsi');
  assert.deepEqual(r.lignes.map(l => [l.id, (100 * l.part).toFixed(1)]), [['secu', '2.9'], ['prevoyance', '14.1'], ['mutuelles', '21.9'], ['assurances', '23.5'], ['complementaires', '21.1']]);
  // graphique 2 de la fiche 24 de la DREES : 19,4 % des cotisations (mutuelles), 20,4 % (assurances), 13,7 % (prévoyance)
  assert.equal(r.natures.annee, 2024);
  assert.deepEqual(r.natures.colonnes.map((c, i) => [c.id, (100 * r.natures.lignes.at(-1).parts[i]).toFixed(1)]), [['prevoyance', '13.7'], ['mutuelles', '19.4'], ['assurances', '20.4']]);
  assert.match(lireTexte(FICHE).replace(/\s+/g, ' '), /19,4 18,8|20,4 20,7/);
  assert.match(lireTexte(FICHE), /ne sont pas/);
});

test('prévention par nature : le détail fait le total publié, proche du montant du bloc', () => {
  const { total, ...lignes } = P, bloc = donnees.consommation.postes_hors_csbm.find(p => p.id === 'prevention').financement.par_annee;
  assert.deepEqual(total.montant.valeurs, { 2021: 17.455, 2022: 13.33, 2023: 8.657, 2024: 8.731 });
  for (const a of [2021, 2022, 2023, 2024]) {
    assert.ok(Math.abs(Object.values(lignes).reduce((t, x) => t + x.montant.valeurs[a], 0) - total.montant.valeurs[a]) < 1e-6, a);
    assert.ok(Object.values(lignes).every(x => x.montant.valeurs[a] > 0), a);
    assert.ok(Math.abs(total.montant.valeurs[a] / Object.values(bloc[a]).reduce((t, v) => t + v, 0) - 1) < 0.03, a);
  }
});

test('fiches : gouvernance et complémentaires, prévention ; pas ailleurs', () => {
  assert.equal(fraisDeGestion(donnees, 'gestion', 2025, 'dcsi').encart, null);
  assert.match(fraisDeGestion(donnees, 'amc', 2025, 'csbm').encart.texte, /ne font pas partie de la consommation de soins/);
  for (const [id, p] of [['secu', 'csbm'], ['prevention', 'dcsi'], ['amc', 'ondam']]) assert.equal(fraisDeGestion(donnees, id, 2025, p), null);
  assert.equal(preventionParNature(donnees, 'gestion', 'dcsi'), null);
});

test('navigateur : comparaison et tableau dans les fiches, « FNPEIS » trouvé dans Explorer ; axe', { skip: SAUT, timeout: 90000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  const page = await env.navigateur.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  try {
    const axe = async () => {
      if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ path: path.join(RACINE, 'tests/outils/axe/axe.min.js') });
      assert.deepEqual(await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } })).violations.map(x => x.id + ' ' + x.nodes.map(n => n.target).join())), []);
    };
    await page.goto(env.adresse + '?perimetre=dcsi&entite=gestion');
    const g = page.locator('.hf-panneau [data-bloc="frais-gestion"]');
    await g.waitFor();
    assert.match(await g.locator('[data-organisme="secu"]').textContent(), /2,9\u00a0%/);
    // la comparaison ne va jamais sans l'avertissement de la DREES
    assert.match(await g.locator('.hf-gestion-reserve').textContent(), /ne juge pas ces frais directement comparables/);
    await axe();
    await page.goto(env.adresse + '?perimetre=dcsi&entite=prevention');
    await page.locator('.hf-panneau [data-bloc="prevention-nature"] [data-nature="addictions"]').waitFor();
    assert.match(await page.locator('[data-bloc="prevention-nature"] .hf-gestion-reserve').textContent(), /sur le risque.*droit commun/s);
    await axe();
    await page.locator('.hf-explorer-bouton').click();
    await page.locator('#hf-recherche-champ').fill('FNPEIS');
    await page.locator('[role="dialog"]', { hasText: 'Prévention institutionnelle' }).waitFor();
    assert.match(await page.locator('[role="dialog"]').textContent(), /À quoi sert l’argent de la prévention/);
    assert.deepEqual(erreurs, []);
  } finally { await env.fermer(); }
});
