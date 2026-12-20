// Comptes de la branche maladie, tous régimes de base (lot 0.79, point 3) :
// données de data/organismes.json (CCSS), fiches de la Sécurité sociale et du
// périmètre ONDAM, encart de champ (texte à valider, sans montant), tableau
// dans l'onglet Détail.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout } from './aides.mjs';
import { SAUT, demarrer, ouvrir } from './navigateur.mjs';
import { comptesBranche } from '../src/branche-maladie.js';
import { DIMENSIONS } from '../src/champs.js';

const { donnees } = await chargerTout();
const E = donnees.organismes.ensembles.find(e => e.id === 'regimes_maladie');

test('branche maladie : lignes publiées, cohérentes avec le total ; années', () => {
  for (const d of E.decomposition_total_source) {
    const b = comptesBranche(donnees, d.annee, { id: 'secu', perimetre: 'csbm' });
    assert.equal(b.annee, d.annee);
    assert.equal(b.statut, 'officiel');
    assert.ok(donnees.sources.sources[b.source], b.source);
    const v = Object.fromEntries(b.lignes.map(l => [l.id, l.valeur]));
    assert.ok(Math.abs(v.dont_ondam + v.dont_hors_ondam - v.prestations_sociales) < 0.002, `${d.annee} prestations`);
    const somme = v.prestations_sociales + v.transferts + v.gestion_courante + v.autres_charges;
    assert.ok(Math.abs(somme - b.total) < 0.01, `${d.annee} total ${somme} ${b.total}`);
  }
  assert.equal(comptesBranche(donnees, 2030, { id: 'secu', perimetre: 'csbm' }).exacte, false);
  assert.equal(comptesBranche(donnees, 2020, { id: 'secu', perimetre: 'csbm' }), null);
});

test('branche maladie : fiches concernées et encart de champ', () => {
  assert.equal(comptesBranche(donnees, 2024, { id: 'mg', perimetre: 'csbm' }), null);
  assert.equal(comptesBranche(donnees, 2024, { id: 'secu', perimetre: 'organisme' }), null);
  assert.equal(comptesBranche(donnees, 2024, { perimetre: 'csbm', fichePerimetre: true }), null);
  const s = comptesBranche(donnees, 2024, { id: 'secu', perimetre: 'ondam' });
  const o = comptesBranche(donnees, 2024, { perimetre: 'ondam', fichePerimetre: true });
  assert.match(s.encart.texte, /indemnités journalières/);
  assert.match(o.encart.texte, /autres branches/);
  for (const e of [s.encart, o.encart]) {
    assert.ok(e.dimensions.length && e.dimensions.every(x => DIMENSIONS.includes(x)));
    assert.doesNotMatch(e.texte, /\d[\d\s ]*(,\d+)?\s*(%|€|M€|Md€)/);
  }
  assert.equal(donnees.reperes.encarts.branche_maladie.a_valider, undefined, 'validé par l’auteur (tri de la relecture, 0.81)');
  assert.ok(donnees.reperes.champs[donnees.reperes.encarts.branche_maladie.declaration]);
});

test('branche maladie : onglet Détail des fiches Sécurité sociale et ONDAM', { skip: SAUT }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  t.after(() => env.fermer());
  const { page, contexte, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
  for (const [url, motif] of [['?annee=2024&perimetre=csbm&entite=secu', /indemnités journalières/], ['?annee=2024&perimetre=ondam&entite=perimetre.ondam', /autres branches/]]) {
    await page.goto(env.adresse + url);
    await page.waitForSelector('#hf-panneau-fiche');
    const deplier = page.locator('.hf-deplier[aria-expanded="false"]');
    if (await deplier.count() && await deplier.first().isVisible()) await deplier.first().click();
    await page.locator('[data-onglet="detail"]').click();
    const r = await page.evaluate(() => {
      const b = document.querySelector('[data-onglet-panneau="detail"] [data-bloc="branche-maladie"]');
      return b ? { lignes: b.querySelectorAll('tbody tr').length, dims: (b.querySelector('.hf-encart-champ p') || { dataset: {} }).dataset.ecartChamp, texte: b.textContent } : null;
    });
    assert.ok(r, url);
    assert.equal(r.lignes, 7, url);
    assert.equal(r.dims, 'activite', url);
    assert.match(r.texte, motif, url);
    assert.match(r.texte, /Md€/);
  }
  assert.deepEqual(journal.erreurs, []);
  await contexte.close();
});
