// Structure du financement d'un bloc dans le temps (lot 0.79, point 2) : parts
// des financeurs de 2021 à 2025, calculées à partir de data/consommation.json ;
// vues de la CSBM seulement (même champ que le montant) ; statut ; textes à
// valider ; rubrique de l'onglet Évolution dans un navigateur.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout } from './aides.mjs';
import { SAUT, demarrer, ouvrir } from './navigateur.mjs';
import { structureFinancement } from '../src/structure-financement.js';

const { donnees } = await chargerTout();
const C = donnees.consommation;

test('structure du financement : parts de chaque année égales aux montants publiés, somme à 100 %', () => {
  for (const id of [...C.offreurs.map(o => o.id), ...C.regroupements_offreurs.map(r => r.id)]) {
    const s = structureFinancement(donnees, id, 'csbm');
    assert.ok(s, id);
    assert.deepEqual(s.annees, [2021, 2022, 2023, 2024, 2025], id);
    for (const a of s.annees) assert.ok(Math.abs(s.lignes.reduce((t, l) => t + (l.parts[a] || 0), 0) - 1) < 1e-9, `${id} ${a}`);
    for (const src of s.sources) assert.ok(donnees.sources.sources[src], src);
  }
  // médecins libéraux : somme des généralistes et des spécialistes
  const f = (o, a, ks) => ks.reduce((t, k) => t + (o.financement.par_annee[a][k] || 0), 0);
  const mg = C.offreurs.find(o => o.id === 'mg'), ms = C.offreurs.find(o => o.id === 'ms');
  const tout = ['amo', 'etat', 'amc', 'menages'];
  const attendu = (f(mg, 2025, ['amc']) + f(ms, 2025, ['amc'])) / (f(mg, 2025, tout) + f(ms, 2025, tout));
  assert.ok(Math.abs(structureFinancement(donnees, 'agg_med', 'csbm').lignes.find(l => l.id === 'amc').parts[2025] - attendu) < 1e-12);
});

test('structure du financement : vues de la CSBM seulement ; statut ; textes à valider', () => {
  // l'ancien périmètre « Établissements » (supprimé en version 0.80.0) n'a plus de série
  for (const per of ['ondam', 'professions', 'organisme', 'etablissements']) assert.equal(structureFinancement(donnees, 'mg', per), null, per);
  assert.ok(structureFinancement(donnees, 'mg', 'dcsi'));
  // famille d'offreurs (version 0.80.0) : ses offreurs réunis
  assert.ok(structureFinancement(donnees, 'fam_etablissements', 'csbm'));
  assert.equal(structureFinancement(donnees, 'spec_cardiologie', 'csbm'), null);
  const chu = structureFinancement(donnees, 'chu_chr', 'csbm');
  assert.equal(chu.statut, 'calcule');
  assert.equal(chu.partsDuPoste, true);
  assert.equal(structureFinancement(donnees, 'mg', 'csbm').statut, 'estime');
  const T = donnees.textes.structure_financement;
  assert.equal(T.a_valider, undefined, 'validé par l’auteur (tri de la relecture, 0.81)');
  for (const k of ['note', 'note_poste', 'note_estime']) assert.doesNotMatch(T[k], /\d[\d\s ]*(,\d+)?\s*(%|€|M€|Md€)/);
});

test('structure du financement : onglet Évolution de la fiche des généralistes', { skip: SAUT }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  t.after(() => env.fermer());
  const { page, contexte, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
  await page.goto(env.adresse + '?annee=2024&perimetre=csbm&entite=mg');
  await page.waitForSelector('#hf-panneau-fiche');
  const deplier = page.locator('.hf-deplier[aria-expanded="false"]');
  if (await deplier.count() && await deplier.first().isVisible()) await deplier.first().click();
  await page.locator('[data-onglet="evolution"]').click();
  const r = await page.evaluate(() => {
    const b = document.querySelector('[data-onglet-panneau="evolution"] [data-bloc="structure-financement"]');
    return b ? { lignes: b.querySelectorAll('tbody tr').length, vue: (b.querySelector('tr.annee-vue') || { dataset: {} }).dataset.annee, texte: b.textContent } : null;
  });
  assert.ok(r, 'rubrique présente');
  assert.equal(r.lignes, 5);
  assert.equal(r.vue, '2024');
  assert.match(r.texte, /Complémentaires/);
  assert.match(r.texte, /\d,\d\s%/);
  assert.deepEqual(journal.erreurs, []);
  await contexte.close();
});
