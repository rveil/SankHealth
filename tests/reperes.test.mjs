// Repères hors champ des fiches (lot 0.79, data/reperes.json) : prescriptions
// des médecins libéraux par poste (data.ameli, base de remboursement), dans
// l'onglet Détail des fiches des médecins, avec un encart de champ ; données à
// jour du script, égales à l'extrait ; sources au registre ; ligne affichée
// dans un navigateur.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chargerTout, RACINE } from './aides.mjs';
import { SAUT, demarrer, ouvrir } from './navigateur.mjs';
import { construire, SORTIE } from '../outils/importer-reperes.mjs';
import { versTexte } from '../outils/json.mjs';
import { prescriptionsDuBloc, depassementsDuBloc } from '../src/reperes.js';
import { encartElement, elementDetail } from '../src/encarts.js';
import { DIMENSIONS } from '../src/champs.js';

const { donnees } = await chargerTout();
const P = donnees.reperes.prescriptions;

test('reperes.json : à jour du script, sources au registre', () => {
  assert.equal(fs.readFileSync(path.join(RACINE, SORTIE), 'utf8'), versTexte(construire()));
  for (const b of Object.values(P.par_bloc)) for (const e of Object.values(b.postes)) {
    const s = donnees.sources.sources[e.source];
    assert.ok(s, e.source);
    assert.ok((s.consultations || [s.date_consultation]).includes(e.date_controle));
  }
});

test('prescriptions : égales à l’extrait data.ameli, total égal à la somme des postes', () => {
  const lignes = fs.readFileSync(path.join(RACINE, 'sources/data-ameli/extraits/prescriptions-france-2021-2025.csv'), 'utf8').trim().split('\n').slice(1).map(l => l.split(';'));
  const brut = (a, cat, p) => +lignes.find(l => l[0] === String(a) && l[1] === cat && l[2] === p)[4];
  assert.equal(P.par_bloc.agg_med.postes.total.valeurs[2025], Math.round(brut(2025, 'Ensemble des médecins', 'total') / 1e3) / 1e6);
  for (const [id, b] of Object.entries(P.par_bloc)) for (const a of Object.keys(b.postes.total.valeurs)) {
    const somme = Object.entries(b.postes).filter(([p]) => p !== 'total').reduce((s, [, e]) => s + (e.valeurs[a] || 0), 0);
    assert.ok(Math.abs(somme - b.postes.total.valeurs[a]) < 0.01, `${id} ${a}`);
  }
  // médecins spécialistes : quatre fois moins de prescriptions que l'ensemble, mais pas nul
  const ms = P.par_bloc.ms.postes.total.valeurs[2025], tous = P.par_bloc.agg_med.postes.total.valeurs[2025];
  assert.ok(ms > 0 && ms < tous);
});

test('prescriptions : repère hors champ, avec encart de champ dans chaque vue, sans montant', () => {
  for (const per of ['csbm', 'dcsi', 'ondam', 'professions', 'etablissements']) for (const id of Object.keys(P.par_bloc)) {
    const d = elementDetail(donnees, 'prescriptions', id);
    const e = encartElement(donnees, id, per, d.declaration, d.encart);
    assert.ok(e, `${per} ${id}`);
    assert.deepEqual(e.dimensions, donnees.reperes.encarts.prescriptions.dimensions.defaut);
    assert.ok(e.dimensions.every(x => DIMENSIONS.includes(x)));
    assert.doesNotMatch(e.texte, /\d[\d\s ]*(,\d+)?\s*(%|€|M€|Md€)/);
  }
  // indemnités journalières : hors CSBM et hors DCSi, bloc de l'ONDAM
  const t = per => encartElement(donnees, 'mg', per, 'ameli_prescriptions', 'prescriptions').texte;
  assert.match(t('csbm'), /hors indemnités journalières, elle est déjà comptée/);
  assert.match(t('etablissements'), /hors indemnités journalières/);
  assert.match(t('dcsi'), /hors indemnités journalières/);
  assert.match(t('ondam'), /pour les indemnités journalières, dans le leur/);
  assert.deepEqual(donnees.consommation.postes_hors_csbm.find(p => p.id === 'ij').perimetres, ['ondam']);
  assert.equal(prescriptionsDuBloc(donnees, 'agg_med', 2025, 'organisme'), null);
  assert.equal(prescriptionsDuBloc(donnees, 'mk', 2025, 'csbm'), null);
  const r = prescriptionsDuBloc(donnees, 'mg', 2026, 'csbm');
  assert.equal(r.annee, 2025);
  assert.equal(r.exacte, false);
  assert.equal(r.postes.length, 8);
  assert.equal(prescriptionsDuBloc(donnees, 'mg', 2020, 'csbm'), null);
});

test('dépassements : égaux à l’extrait data.ameli ; part dans les honoraires ; encart de champ', () => {
  const lignes = fs.readFileSync(path.join(RACINE, 'sources/data-ameli/extraits/honoraires-france-2021-2025-toutes-professions.csv'), 'utf8').trim().split('\n').slice(1).map(l => l.split(';'));
  const brut = (a, cat, i) => +lignes.find(l => l[0] === String(a) && l[1] === cat && l[2] === '99')[i];
  const D = donnees.reperes.depassements.par_bloc;
  assert.equal(D.spec_anesthesie.depassements.valeurs[2025], Math.round(brut(2025, 'Anesthésistes-réanimateurs', 5) / 1e3) / 1e6);
  assert.equal(D.mg.depassements.statut, 'officiel');
  assert.equal(D.imagerie.depassements.statut, 'calcule');
  const d = depassementsDuBloc(donnees, 'spec_anesthesie', 2025, 'csbm');
  assert.ok(Math.abs(d.part - brut(2025, 'Anesthésistes-réanimateurs', 5) / (brut(2025, 'Anesthésistes-réanimateurs', 4) + brut(2025, 'Anesthésistes-réanimateurs', 5))) < 1e-6);
  assert.equal(d.serie.length, 5);
  assert.equal(depassementsDuBloc(donnees, 'mg', 2026, 'csbm').exacte, false);
  assert.equal(depassementsDuBloc(donnees, 'mg', 2025, 'organisme'), null);
  for (const per of ['csbm', 'dcsi', 'professions', 'etablissements']) for (const id of Object.keys(D)) {
    const e = encartElement(donnees, id, per, 'ameli_honoraires', 'depassements');
    assert.ok(e && e.dimensions.join() === 'population', `${per} ${id}`);
  }
  // vue ONDAM : le montant compte aussi la clinique, pas d'encart
  assert.equal(encartElement(donnees, 'spec_anesthesie', 'ondam', 'ameli_honoraires', 'depassements'), null);
});

test('prescriptions : onglet Détail de la fiche des généralistes', { skip: SAUT }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  t.after(() => env.fermer());
  const { page, contexte, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
  await page.goto(env.adresse + '?annee=2024&perimetre=csbm&entite=mg');
  await page.waitForSelector('#hf-panneau-fiche');
  const deplier = page.locator('.hf-deplier[aria-expanded="false"]');
  if (await deplier.count() && await deplier.first().isVisible()) await deplier.first().click();
  await page.locator('[data-onglet="detail"]').click();
  const l = await page.evaluate(() => { const x = document.querySelector('[data-onglet-panneau="detail"] [data-ratio="prescriptions"]'); return x ? { dims: (x.querySelector('.hf-encart-champ p') || { dataset: {} }).dataset.ecartChamp, texte: x.textContent } : null; });
  assert.ok(l, 'ligne des prescriptions');
  assert.equal(l.dims, 'population activite');
  assert.match(l.texte, /Md€ prescrits en 2024/);
  assert.match(l.texte, /médicaments/);
  assert.match(await page.locator('#hf-panneau-fiche').textContent(), /prescriptions/i);
  const dp = await page.evaluate(() => { const x = document.querySelector('[data-onglet-panneau="detail"] [data-ratio="depassements"]'); return x ? { dims: (x.querySelector('.hf-encart-champ p') || { dataset: {} }).dataset.ecartChamp, texte: x.textContent } : null; });
  assert.ok(dp, 'ligne des dépassements');
  assert.equal(dp.dims, 'population');
  assert.match(dp.texte, /en 2024, \d+,\d\s% des honoraires \(\d+,\d\s% en 2021\)/);
  assert.deepEqual(journal.erreurs, []);
  await contexte.close();
});
