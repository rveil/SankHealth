// Activité hospitalière par catégorie (lot 0.79, point 6) : extrait de la SAE
// (outils/extraire-sae-activite.py, classement de outils/categorie_sae.py),
// données de data/reperes.json, fonction et composant autonomes (non branchés).

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chargerTout, RACINE, lireJson } from './aides.mjs';
import { SAUT, demarrer, ouvrir } from './navigateur.mjs';
import { activiteHospitaliere, COLONNES_ACTIVITE } from '../src/activite-hospitaliere.js';

const { donnees } = await chargerTout();
const A = donnees.reperes.activite_hospitaliere;

test('activité hospitalière : sommes de l’extrait, catégories des capacités', () => {
  const lignes = fs.readFileSync(path.join(RACINE, 'sources/drees-sae/sae-activite-departements-2021-2025.csv'), 'utf8').trim().split('\n').slice(1).map(l => l.split(';'));
  const somme = (a, act, ind, cat) => lignes.filter(l => l[0] === a && l[3] === act && l[4] === ind && l[2] === cat).reduce((s, l) => s + +l[5], 0);
  for (const cat of ['chu_chr', 'lucratif']) assert.equal(A.indicateurs.mco.sejours_hc[cat].france.par_annee['2024'].FR, somme('2024', 'mco', 'sejours_hc', cat));
  // colonnes : mêmes feuilles que la fenêtre des établissements (data/carte.json)
  const C = lireJson('data/carte.json').etablissements;
  for (const c of COLONNES_ACTIVITE) assert.deepEqual(c.feuilles, C.feuilles[c.id], c.id);
  // libellés des colonnes : noms courts du lexique (data/lexique.json), repris en dur à l'identique
  const court = id => donnees.lexique.entites.find(e => e.ids.includes(id)).court;
  const cols = activiteHospitaliere(donnees, 2024).colonnes;
  assert.equal(cols.find(c => c.id === 'pnl_tarifs_publics').libelle, court('agg_espic'));
  assert.equal(cols.find(c => c.id === 'tarifs_prives').libelle, court('agg_es_priv'));
  for (const c of COLONNES_ACTIVITE) if (c.lexique) assert.equal(c.libelle, court(c.lexique), c.id);
  // HAD : tables publiées à partir de 2023
  assert.deepEqual(Object.keys(A.indicateurs.had.journees.ch.france.par_annee), ['2023', '2024', '2025']);
  for (const act of Object.values(A.indicateurs)) for (const ind of Object.values(act)) for (const f of Object.values(ind)) {
    assert.equal(f.france.statut, 'calcule');
    assert.ok(donnees.sources.sources[f.france.source].consultations.includes(f.france.date_controle));
  }
});

test('activité hospitalière : recoupement avec la fiche 03 de la DREES (2024)', () => {
  const pub = Object.fromEntries(fs.readFileSync(path.join(RACINE, 'sources/drees-fiches/es-2026-fiche03-xlsx-extrait.csv'), 'utf8').trim().split('\n').slice(1)
    .map(l => l.split(';')).filter(l => l[2] === 'ensemble').map(l => [`${l[0]}|${l[1]}`, +l[4]]));
  const sae = (act, ind) => Object.values(A.indicateurs[act][ind]).reduce((s, f) => s + f.france.par_annee['2024'].FR, 0);
  const ecart = (a, b) => a / b - 1;
  // psychiatrie : la DREES publie la SAE
  assert.equal(sae('psy', 'sejours_htp'), pub["Séjours d'hospitalisation complète|Psychiatrie"]);
  assert.equal(sae('psy', 'journees_htp'), pub["Journées d'hospitalisation complète|Psychiatrie"]);
  assert.equal(sae('psy', 'venues_hp'), pub["Journées d'hospitalisation partielle|Psychiatrie"]);
  // SMR et journées MCO (PMSI) : à 1,5 % près
  assert.ok(Math.abs(ecart(sae('smr', 'sejours_hc'), pub["Séjours d'hospitalisation complète|SMR"])) < 0.015);
  assert.ok(Math.abs(ecart(sae('smr', 'journees_hc'), pub["Journées d'hospitalisation complète|SMR"])) < 0.015);
  assert.ok(Math.abs(ecart(sae('mco', 'journees_hc'), pub["Journées d'hospitalisation complète|MCO"])) < 0.015);
  // séjours MCO : écart documenté (SAE contre PMSI), signalé dans la note du composant
  assert.ok(ecart(sae('mco', 'sejours_hc'), pub["Séjours d'hospitalisation complète|MCO"]) > 0.1);
  assert.ok(ecart(sae('mco', 'sejours_hp'), pub["Journées d'hospitalisation partielle|MCO"]) < -0.1);
});

test('activité hospitalière : tableau par famille, parts, années', () => {
  const a = activiteHospitaliere(donnees, 2024);
  assert.equal(a.annee, 2024);
  assert.deepEqual(a.activites.map(x => x.id), ['mco', 'smr', 'psy', 'had']);
  for (const act of a.activites) for (const l of act.lignes) {
    const s = ['public', 'pnl_tarifs_publics', 'tarifs_prives'].reduce((t, c) => t + (l.valeurs[c] || 0), 0);
    assert.equal(s, l.valeurs.ensemble, `${act.id} ${l.id}`);
  }
  const mco = a.activites[0].lignes.find(l => l.id === 'sejours_hp');
  assert.ok(mco.part.tarifs_prives > 0.3, 'chirurgie ambulatoire : part importante des cliniques');
  assert.deepEqual(activiteHospitaliere(donnees, 2022).activites.map(x => x.id), ['mco', 'smr', 'psy'], 'pas de HAD avant 2023');
  assert.equal(activiteHospitaliere(donnees, 2030).exacte, false);
  assert.equal(activiteHospitaliere(donnees, 2020), null);
});

test('activité hospitalière : composant autonome rendu dans un navigateur', { skip: SAUT }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  t.after(() => env.fermer());
  const { page, contexte, journal } = await ouvrir(env, { viewport: { width: 390, height: 844 } });
  const r = await page.evaluate(async () => {
    const base = document.baseURI;
    const { render } = await import('preact');
    const { html } = await import(new URL('src/interface/html.js', base).href);
    const { ActiviteHospitaliere } = await import(new URL('src/interface/activite-hospitaliere.js', base).href);
    const { activiteHospitaliere } = await import(new URL('src/activite-hospitaliere.js', base).href);
    const { chargerDonnees, lireParHttp } = await import(new URL('src/donnees.js', base).href);
    const donnees = await chargerDonnees(lireParHttp(new URL('data/', base)));
    const div = document.createElement('div'); document.body.appendChild(div);
    render(html`<${ActiviteHospitaliere} a=${activiteHospitaliere(donnees, 2024)} sources=${donnees.sources} />`, div);
    const b = div.querySelector('[data-bloc="activite-hospitaliere"]');
    return { tableaux: b.querySelectorAll('table').length, mco: b.querySelector('[data-activite="mco"] [data-indicateur="sejours_hc"]').textContent };
  });
  assert.equal(r.tableaux, 4);
  assert.match(r.mco, /10,5\sM/);
  assert.deepEqual(journal.erreurs, []);
  await contexte.close();
});
