// Situation financière des hôpitaux publics et des cliniques (lot 0.79,
// point 7) : valeurs relues dans les extraits des fiches 25 et 26 de la DREES
// (Les établissements de santé 2026), fiches concernées, résultat calculé,
// encart de champ, tableau de l'onglet Détail.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout } from './aides.mjs';
import { SAUT, demarrer, ouvrir } from './navigateur.mjs';
import { situationFinanciere } from '../src/situation-financiere.js';

const { donnees } = await chargerTout();
const S = donnees.reperes.situation_financiere;

test('situation financière : valeurs des fiches 25 et 26', () => {
  const C = S.hopitaux_publics.categories;
  assert.deepEqual(C.ensemble.excedent.valeurs, { 2015: -0.5, 2016: -0.1, 2017: -0.9, 2018: -0.7, 2019: -0.7, 2020: -0.1, 2021: -0.4, 2022: -1.3, 2023: -2.3, 2024: -2.7 });
  assert.equal(C.ensemble.excedent.effectif_2024, 797);
  assert.equal(C.aphp.excedent.valeurs[2024], -4.2);
  assert.equal(C.chs_psy.excedent.valeurs[2024], 1.4);
  assert.deepEqual(S.hopitaux_publics.recettes.valeurs, { 2023: 103.6, 2024: 107.1 });
  assert.equal(S.hopitaux_publics.budget_principal.produits_assurance_maladie.valeurs[2024], 78.1);
  assert.equal(S.hopitaux_publics.budget_principal.charges_amortissements.valeurs[2019], 6.9);
  assert.equal(S.cliniques.recettes.valeurs[2024], 20288);
  assert.equal(S.cliniques.resultat_net.valeurs[2021], 3.4);
  // tailles de CH : poids dans les recettes dont la somme fait 100 (classement par taille)
  assert.ok(Math.abs(['tres_grands_ch', 'grands_ch', 'moyens_ch', 'petits_ch'].reduce((s, k) => s + C[k].excedent.poids_recettes_2024, 0) - 100) < 0.05);
});

test('situation financière : fiches concernées, résultat calculé, encarts', () => {
  const h = situationFinanciere(donnees, 'agg_es_pub', 2024, 'csbm');
  assert.deepEqual(h.annees, [2019, 2020, 2021, 2022, 2023, 2024]);
  // résultat net publié (tableur, graphique 1) : proche de la part du déficit multipliée par les recettes
  const r24 = h.resultat.find(r => r.annee === 2024);
  assert.equal(r24.valeur, -2.9129);
  assert.ok(Math.abs(r24.valeur - (-0.027 * 107.1)) < 0.05);
  assert.equal(S.hopitaux_publics.resultat_net.statut, 'officiel');
  assert.deepEqual(h.encart.dimensions, ['activite']);
  assert.ok(h.budget);
  assert.deepEqual(situationFinanciere(donnees, 'chu_chr', 2024, 'csbm').lignes.map(l => l.id), ['ensemble', 'aphp', 'autres_chr']);
  const c = situationFinanciere(donnees, 'cliniques', 2025, 'csbm');
  assert.equal(c.annees.at(-1), 2024);
  assert.deepEqual(c.encart.dimensions, ['etablissements', 'activite']);
  assert.ok(Math.abs(c.resultat.at(-1).valeur - 0.1936) < 1e-9);
  assert.ok(Math.abs(c.resultat.at(-1).valeur - 0.01 * 20288 / 1000) < 0.01);
  assert.equal(situationFinanciere(donnees, 'mg', 2024, 'csbm'), null);
  assert.equal(situationFinanciere(donnees, 'agg_es_pub', 2024, 'organisme'), null);
  for (const k of ['finances_hopitaux', 'finances_cliniques']) {
    assert.equal(donnees.reperes.encarts[k].a_valider, undefined, `${k} : validé par l’auteur`);
    assert.doesNotMatch(donnees.reperes.encarts[k].textes.defaut, /\d[\d\s ]*(,\d+)?\s*(%|€|M€|Md€)/);
  }
});

test('situation financière : onglet Détail des fiches des hôpitaux publics et des cliniques', { skip: SAUT }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  t.after(() => env.fermer());
  const { page, contexte, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
  for (const [id, type, lignes] of [['agg_es_pub', 'hopitaux', 10], ['cliniques', 'cliniques', 5]]) {
    await page.goto(env.adresse + `?annee=2024&perimetre=csbm&entite=${id}`);
    await page.waitForSelector('#hf-panneau-fiche');
    const deplier = page.locator('.hf-deplier[aria-expanded="false"]');
    if (await deplier.count() && await deplier.first().isVisible()) await deplier.first().click();
    await page.locator('[data-onglet="detail"]').click();
    const r = await page.evaluate(() => { const b = document.querySelector('[data-onglet-panneau="detail"] [data-bloc="situation-financiere"]'); return b ? { type: b.dataset.type, lignes: b.querySelectorAll('tbody tr').length, texte: b.textContent, encart: !!b.querySelector('.hf-encart-champ') } : null; });
    assert.ok(r, id);
    assert.equal(r.type, type);
    assert.equal(r.lignes, lignes, id);
    assert.ok(r.encart);
    assert.match(r.texte, /−2,7\s%|\+1\s%|1\s%/);
  }
  assert.deepEqual(journal.erreurs, []);
  await contexte.close();
});
