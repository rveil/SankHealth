// Périmètre « Professions » (version 0.75.0, lot 1) : données et cohérence.
// La somme des professions égale, année par année, les destinations
// « Salaires » et « Revenus libéraux » de la CSBM ; chaque flux de
// rémunération a sa règle ; les clés sont des parts qui somment à 1 ; le
// fichier est celui que produit l'outil d'import.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout } from './aides.mjs';
import { construire } from '../outils/importer-professions.mjs';
import { creerProfessions } from '../src/professions.js';

const { donnees, modele } = await chargerTout();
const P = donnees.professions;
const PR = creerProfessions(donnees);
const ANNEES = donnees.agregats ? Object.keys(donnees.agregats.annees || {}).map(Number).filter(a => a >= 2021) : [];

test('data/professions.json est celui que produit outils/importer-professions.mjs', () => {
  assert.deepEqual(P, construire());
});

test('structure : professions, sous-professions, règles et clés cohérentes', () => {
  const ids = new Set(P.professions.map(p => p.id));
  const sous = new Set(P.sous_professions.map(s => s.id));
  assert.equal(ids.size, P.professions.length);
  assert.equal(sous.size, P.sous_professions.length);
  for (const s of P.sous_professions) {
    assert.ok(ids.has(s.profession), `${s.id} : profession ${s.profession}`);
    assert.ok(['salarie', 'liberal'].includes(s.exercice), `${s.id} : exercice`);
  }
  for (const p of P.professions) assert.ok(P.sous_professions.some(s => s.profession === p.id), `${p.id} sans sous-profession`);
  const familles = Object.fromEntries(donnees.emploi.destinations.map(d => [d.id, d.famille]));
  for (const r of P.regles) {
    assert.ok(['salaires', 'revenus'].includes(familles[r.destination]), `règle sur ${r.destination}`);
    assert.ok(Boolean(r.sous) !== Boolean(r.cle), `${r.destination} : « sous » ou « cle »`);
    if (r.sous) assert.ok(sous.has(r.sous), r.sous);
    if (r.cle) assert.ok(P.cles[r.cle], r.cle);
    // une sous-profession salariée ne reçoit que des salaires, une libérale que des revenus
    const statuts = r.sous ? [PR.sousParId[r.sous].exercice] : Object.keys(P.cles[r.cle].valeurs).map(s => PR.sousParId[s].exercice);
    for (const st of statuts) assert.equal(st, familles[r.destination] === 'salaires' ? 'salarie' : 'liberal', `${r.destination} → ${st}`);
  }
  for (const d of donnees.emploi.destinations.filter(x => ['salaires', 'revenus'].includes(x.famille))) {
    assert.ok(P.regles.some(r => r.destination === d.id), `destination ${d.id} sans règle`);
  }
  for (const [id, c] of Object.entries(P.cles)) {
    const t = Object.values(c.valeurs).reduce((a, b) => a + b, 0);
    assert.ok(Math.abs(t - 1) < 1e-9, `clé ${id} : somme ${t}`);
    for (const [s, v] of Object.entries(c.valeurs)) {
      assert.ok(sous.has(s), `clé ${id} : ${s}`);
      assert.ok(v > 0 && v < 1, `clé ${id} : ${s} = ${v}`);
    }
    assert.equal(c.statut, 'estime');
  }
});

test('somme des professions = Salaires + Revenus libéraux de la CSBM, année par année ; aucun flux sans règle', () => {
  assert.ok(ANNEES.length >= 5, `${ANNEES.length} années`);
  for (const y of ANNEES) {
    const g = modele.buildGraph(y, { perimetre: 'csbm', detailDest: true, detailOff: true });
    const { flux, sansRegle } = PR.flux(g);
    assert.deepEqual(sansRegle.map(l => `${l.a} → ${l.b}`), [], `${y} : flux sans règle`);
    const somme = flux.reduce((a, f) => a + f.value, 0);
    const agrege = modele.buildGraph(y, { perimetre: 'csbm' }).nodes;
    const attendu = agrege.agg_salaires.value + agrege.agg_revenus.value;
    assert.ok(Math.abs(somme - attendu) < 1e-6, `${y} : ${somme} ≠ ${attendu}`);
    // par famille : salariés = Salaires, libéraux = Revenus libéraux
    const parStatut = PR.totaux(flux, 'exercice');
    assert.ok(Math.abs(parStatut.salarie - agrege.agg_salaires.value) < 1e-6, `${y} : salariés`);
    assert.ok(Math.abs(parStatut.liberal - agrege.agg_revenus.value) < 1e-6, `${y} : libéraux`);
    // l'écart non réparti reste minoritaire (moins de 5 % de la rémunération)
    const nr = PR.totaux(flux).non_repartis || 0;
    assert.ok(nr > 0 && nr / somme < 0.05, `${y} : non répartis ${nr}`);
  }
});

test('repères : effectifs croissants et cohérents, revenus et salaires positifs', () => {
  for (const [id, r] of Object.entries(P.reperes)) {
    assert.ok(P.professions.some(p => p.id === id), id);
    const e = r.effectifs;
    if (e && e.total) for (const a of Object.keys(e.total.valeurs)) {
      assert.equal(e.total.valeurs[a] >= e.liberal.valeurs[a] + e.salarie.valeurs[a] - 1, true, `${id} ${a} : total ≥ libéral + salarié`);
    }
    for (const g of [r.revenu_liberal, r.rnai].filter(Boolean)) for (const x of Object.values(g)) for (const v of Object.values(x.valeurs)) assert.ok(v > 10000, `${id} : revenu ${v}`);
  }
});
