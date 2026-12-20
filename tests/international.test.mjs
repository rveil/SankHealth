// Comparaisons internationales de la DCSi (lot 0.79, point 5) : valeurs du
// tableur « Partie 4 » de la DREES (fiche 29), recoupées avec la lecture du
// PDF ; fonction et composant autonomes (non branchés), rendus dans un
// navigateur.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chargerTout, RACINE } from './aides.mjs';
import { SAUT, demarrer, ouvrir } from './navigateur.mjs';
import { comparaisonsInternationales, COLONNES_INTERNATIONALES } from '../src/international.js';

const { donnees } = await chargerTout();
const I = donnees.reperes.international.indicateurs;

test('international : valeurs de l’extrait, recoupées avec la lecture de la fiche 29', () => {
  const csv = fs.readFileSync(path.join(RACINE, 'sources/drees-etat/cns-2026-partie4-graphiques-4-5-6.csv'), 'utf8');
  assert.match(csv, /^4;France;dcsi_par_habitant_ppa;2024;4973\.28/m);
  // lecture du graphique 4 : « 4 970 euros PPA santé par habitant en 2024 et 5 120 euros en 2025 »
  assert.equal(Math.round(I.dcsi_par_habitant_ppa.par_annee[2024].FR / 10) * 10, 4970);
  assert.equal(Math.round(I.dcsi_par_habitant_ppa.par_annee[2025].FR / 10) * 10, 5120);
  // texte de la fiche : 77,4 % en France, 74,3 % dans l'UE, 77,7 % en Allemagne ; ménages 9,8 %
  assert.equal(I.part_publique.par_annee[2024].FR.toFixed(1), '77.4');
  assert.equal(I.part_publique.par_annee[2024].UE.toFixed(1), '74.3');
  assert.equal(I.part_menages.par_annee[2024].FR.toFixed(1), '9.8');
  assert.ok(I.soins_longue_duree.par_annee[2024].FR > 0);
  // fiche 30, graphique 2 : « 490 euros PPA santé par habitant » en 2024, 470 en 2023
  assert.equal(Math.round(I.rac_par_habitant_ppa.par_annee[2024].FR / 10) * 10, 490);
  assert.equal(Math.round(I.rac_par_habitant_ppa.par_annee[2023].FR / 10) * 10, 470);
  // pays : ceux de la fenêtre de la DCSi (data/contexte.json)
  const ids = new Set(donnees.contexte.international.pays.map(p => p.id));
  for (const ind of Object.values(I)) for (const v of Object.values(ind.par_annee)) for (const p of Object.keys(v)) assert.ok(ids.has(p), p);
  for (const ind of Object.values(I)) assert.ok(donnees.sources.sources[ind.source].consultations.includes(ind.date_controle));
});

test('international : tableau par pays, dernière année publiée, tri par DCSi par habitant', () => {
  const c = comparaisonsInternationales(donnees, 2025);
  assert.deepEqual(c.colonnes.map(x => x.id), COLONNES_INTERNATIONALES);
  assert.deepEqual(c.colonnes.map(x => x.annee), [2025, 2024, 2024, 2024, 2024]);
  assert.equal(c.lignes[0].id, 'US');
  assert.ok(c.lignes.find(l => l.id === 'FR').france);
  assert.equal(c.lignes.find(l => l.id === 'RO').valeurs.dcsi_par_habitant_ppa, null, 'Roumanie : données manquantes en 2025');
  assert.equal(comparaisonsInternationales(donnees, 2024).colonnes[0].annee, 2024);
  assert.deepEqual(comparaisonsInternationales(donnees, 2023).colonnes.map(x => x.id), ['rac_par_habitant_ppa'], '2023 : seule la fiche 30 publie l’année');
  assert.equal(comparaisonsInternationales(donnees, 2022), null);
});

test('international : composant autonome rendu dans un navigateur', { skip: SAUT }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  t.after(() => env.fermer());
  const { page, contexte, journal } = await ouvrir(env, { viewport: { width: 390, height: 844 } });
  const r = await page.evaluate(async () => {
    const base = document.baseURI;
    const { render } = await import('preact');
    const { html } = await import(new URL('src/interface/html.js', base).href);
    const { ComparaisonsInternationales } = await import(new URL('src/interface/comparaisons-internationales.js', base).href);
    const { comparaisonsInternationales } = await import(new URL('src/international.js', base).href);
    const { chargerDonnees, lireParHttp } = await import(new URL('src/donnees.js', base).href);
    const donnees = await chargerDonnees(lireParHttp(new URL('data/', base)));
    const div = document.createElement('div'); document.body.appendChild(div);
    render(html`<${ComparaisonsInternationales} c=${comparaisonsInternationales(donnees, 2025)} sources=${donnees.sources} />`, div);
    const b = div.querySelector('[data-bloc="comparaisons-internationales"]');
    return { lignes: b.querySelectorAll('tbody tr').length, france: b.querySelector('tr.annee-vue').dataset.pays, texte: b.querySelector('[data-pays="FR"]').textContent };
  });
  assert.equal(r.lignes, 34);
  assert.equal(r.france, 'FR');
  assert.match(r.texte, /5\s119\s€.*77,4\s%.*9,8\s%.*486\s€.*19,5\s%/);
  assert.deepEqual(journal.erreurs, []);
  await contexte.close();
});
