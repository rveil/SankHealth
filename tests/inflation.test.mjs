// Repère d'inflation (version 0.64.0) : indice des prix à la consommation de
// l'Insee transcrit de l'extrait conservé, calcul du repère « si la dépense
// avait suivi l'inflation », inflation de la période dans le bandeau de
// comparaison, exports ; la dépense reste en euros courants (aucune valeur
// corrigée). Puis rendu dans un navigateur.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { chargerTout, lireJson, RACINE, ANNEES } from './aides.mjs';
import { indicesPrix, serieInflation, inflationPeriode, provenanceIpc, LIBELLE_REPERE } from '../src/inflation.js';
import { feuillesClasseur, IPC_ID, jeuDeDonnees } from '../src/export-donnees.js';
import { etatParDefaut } from '../src/etat.js';
import { grapheDeLaVue } from '../src/vue.js';
import { evolution } from '../src/perspective.js';
import { pctEcart } from '../src/format.js';
import { SAUT, demarrer, ouvrir } from './navigateur.mjs';

const { donnees, modele } = await chargerTout();
const P = lireJson('data/perspective.json');
const EXTRAIT = 'sources/insee/ipc-moyennes-annuelles-2021-2025.csv';
const empreinte = rel => crypto.createHash('sha256').update(fs.readFileSync(path.join(RACINE, rel))).digest('hex');

test('IPC : chaque valeur se lit dans l’extrait conservé, dont l’empreinte est celle du LISEZMOI', () => {
  const lisezmoi = fs.readFileSync(path.join(RACINE, 'sources/insee/LISEZMOI.md'), 'utf8');
  assert.ok(lisezmoi.includes(empreinte(EXTRAIT)), 'empreinte de l’extrait dans le LISEZMOI');
  const [entete, ...lignes] = fs.readFileSync(path.join(RACINE, EXTRAIT), 'utf8').trim().split('\n').map(l => l.split(';'));
  const iA = entete.indexOf('annee'), iV = entete.indexOf('indice');
  const parAnnee = {};
  for (const l of lignes) {
    const a = l[iA], v = +l[iV];
    if (a in parAnnee) assert.equal(parAnnee[a], v, `${a} : même valeur dans les éditions successives`);
    parAnnee[a] = v;
  }
  for (const [a, v] of Object.entries(P.ipc.par_annee)) assert.equal(v.ensemble, parAnnee[a], `IPC ${a}`);
  // années des données couvertes, à partir du début des séries
  for (const a of ANNEES) assert.ok(P.ipc.par_annee[a], `IPC ${a} présent`);
  assert.equal(P.ipc.source, 'insee_ipc');
  assert.ok(donnees.sources.sources.insee_ipc, 'source au registre');
  assert.match(donnees.sources.sources.insee_ipc.note, /Licence Ouverte/);
  assert.ok(P.ipc.reference.includes(EXTRAIT));
  assert.deepEqual(provenanceIpc(donnees).provisoires, []);
});

test('repère : montant de la première année × IPC(année) ÷ IPC(première année), mêmes années', () => {
  const I = indicesPrix(donnees);
  const serie = [{ annee: 2021, valeur: 10 }, { annee: 2023, valeur: 13 }, { annee: 2025, valeur: 14 }];
  const r = serieInflation(serie, I);
  assert.deepEqual(r.map(p => p.annee), [2021, 2023, 2025]);
  assert.equal(r[0].valeur, 10, 'la première année est le point de départ');
  assert.ok(Math.abs(r[2].valeur - 10 * I[2025] / I[2021]) < 1e-12);
  assert.equal(serieInflation([{ annee: 2021, valeur: 10 }], I), null, 'une seule année : pas de repère');
  assert.equal(serieInflation([{ annee: 1990, valeur: 10 }, { annee: 2021, valeur: 11 }], I), null, 'indice manquant la première année');
  assert.ok(Math.abs(inflationPeriode(I, 2021, 2025) - (I[2025] / I[2021] - 1)) < 1e-12);
  assert.ok(inflationPeriode(I, 2025, 2021) < 0, 'période à rebours');
  assert.equal(inflationPeriode(I, 2021, 2040), null);
  assert.match(LIBELLE_REPERE, /suivi l’inflation/);
});

test('aucune valeur corrigée : la série d’un bloc reste en euros courants', () => {
  const ev = evolution(modele, etatParDefaut(modele), 'agg_med');
  for (const p of ev.serie) assert.equal(p.valeur, modele.buildGraph(p.annee, { perimetre: 'csbm' }).nodes.agg_med.value, `${p.annee}`);
});

test('exports : ligne « Indice des prix (IPC) » de l’onglet « Séries », IPC dans le jeu JSON', () => {
  const e = { ...etatParDefaut(modele) };
  const v = grapheDeLaVue(modele, e);
  const f = feuillesClasseur({ graphe: v.graphe, modele, donnees, annee: e.year, perimetre: 'csbm', graphePourAnnee: a => grapheDeLaVue(modele, { ...e, year: a }).graphe, date: '2026-12-13' });
  const series = f.find(x => x.nom === 'Séries').lignes;
  const l = series.at(-1), entete = series[0];
  assert.equal(l[0], IPC_ID);
  assert.match(l[1], /^Indice des prix \(IPC\)/);
  for (const a of ANNEES) {
    const j = entete.findIndex(h => h.startsWith(`Montant ${a}`));
    assert.equal(l[j], P.ipc.par_annee[a].ensemble, `colonne ${a}`);
  }
  assert.ok(f.find(x => x.nom === 'Lisez-moi').lignes.some(r => r[0] === 'Indice des prix (IPC)'));
  assert.deepEqual(jeuDeDonnees(donnees, '2026-12-13').donnees.perspective.ipc, P.ipc);
});

test('navigateur : repère sur la courbe de la fiche et de l’infobulle, inflation de la période dans la comparaison', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const I = indicesPrix(donnees);
    for (const [nom, options] of [['ordinateur', { viewport: { width: 1440, height: 900 } }], ['téléphone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]]) {
      await t.test(nom, async () => {
        const { page, contexte, journal } = await ouvrir(env, { volet: 'replie', reducedMotion: 'reduce', ...options });
        await page.goto(env.adresse + '?entite=agg_med');
        const courbe = page.locator('.hf-panneau [data-ratio="evolution"] .hf-courbe');
        await courbe.waitFor({ state: 'attached' });
        assert.equal(await courbe.locator('[data-repere-inflation] polyline').count(), 1, 'ligne de repère');
        assert.match(await courbe.getAttribute('aria-label'), /si la dépense avait suivi l’inflation/);
        assert.match(await page.locator('.hf-panneau .hf-courbe-legende').textContent(), /euros courants.*si la dépense avait suivi l’inflation/);
        // valeur au survol de chaque point du repère
        assert.ok(await courbe.locator('[data-repere-inflation] circle title').count() >= 2);
        // comparaison : inflation de la période, à côté de la croissance du total
        await page.goto(env.adresse + '?comparer=2021');
        const li = page.locator('.hf-comparaison [data-inflation]');
        await li.waitFor();
        assert.ok((await li.textContent()).includes(pctEcart(I[modele.DEFAULT_YEAR] / I[2021] - 1)));
        assert.equal(await page.locator('.hf-comparaison [data-croissance-total]').count(), 1);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0);
        // fenêtres « i » de la CSBM, de l'ONDAM (réalisé) et de la DCSi : courbe du total et repère (version 0.66.0)
        for (const tuile of ['csbm', 'ondam', 'dcsi']) {
          await page.goto(env.adresse + '?panneau=info-' + tuile + '&rubrique=evolution');
          const bloc = page.locator(`[data-evolution-agregat="${tuile}"]`);
          await bloc.waitFor();
          const c = bloc.locator('.hf-courbe');
          assert.equal(await c.locator(':scope > circle').count(), ANNEES.length, `${tuile} : un point par année`);
          assert.equal(await c.locator('[data-repere-inflation] polyline').count(), 1, `${tuile} : repère`);
          assert.match(await c.getAttribute('aria-label'), new RegExp(`${ANNEES[0]} : .*si la dépense avait suivi l’inflation`));
          assert.ok(await bloc.locator('.hf-courbe-legende').isVisible());
          const d = await page.evaluate(() => { const f = document.querySelector('.hf-fenetre'); return [document.documentElement.scrollWidth - innerWidth, f.scrollWidth - f.clientWidth]; });
          assert.deepEqual(d, [0, 0], `${tuile} : pas de débordement`);
        }
        assert.deepEqual(journal.erreurs, []);
        assert.deepEqual(journal.horsOrigine, []);
        await contexte.close();
      });
    }
  } finally { await env.fermer(); }
});
