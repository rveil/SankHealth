// Prélèvements obligatoires : la destination unique « prelevements » (jusqu'à
// la version 0.50.1) est partagée entre cotisations patronales, cotisations
// des libéraux et impôts et taxes, sans nouvelle donnée ni nouveau taux. Le
// total reste identique, profil par profil et année par année : la référence
// est figée dans tests/reference/prelevements-0.50.json.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout, lireJson, ANNEES } from './aides.mjs';
import { lireEtat } from '../src/etat.js';
import { texteDuNoeud } from '../src/fiches.js';

const { donnees, modele } = await chargerTout();
const E = donnees.emploi;
const REF = lireJson('tests/reference/prelevements-0.50.json');
const PO = ['cot_employeurs', 'cot_liberaux', 'impots_production'];
const TOL = 1e-6;

test('la famille « prelevements » compte trois destinations, et la destination unique a disparu', () => {
  const membres = E.destinations.filter(d => d.famille === 'prelevements').map(d => d.id);
  assert.deepEqual(membres, PO);
  assert.equal(E.regroupements_destinations.filter(d => d.famille === 'prelevements').map(d => d.id).join(), 'agg_prelev');
  for (const p of E.profils) for (const c of p.composantes) {
    assert.ok(!(c.valeurs && 'prelevements' in c.valeurs), `${p.id} : clé « prelevements » résiduelle`);
    assert.ok(!(c.fourchette && !Array.isArray(c.fourchette) && 'prelevements' in c.fourchette), `${p.id} : fourchette « prelevements » résiduelle`);
  }
});

test('part des prélèvements de chaque profil d’emploi inchangée', () => {
  assert.deepEqual(E.profils.map(p => p.id).sort(), Object.keys(REF.profils).sort());
  for (const p of E.profils) {
    const total = p.composantes.reduce((s, c) => s + PO.reduce((t, k) => t + ((c.valeurs || {})[k] || 0), 0), 0);
    assert.ok(Math.abs(total - REF.profils[p.id]) < 1e-9, `${p.id} : ${total} au lieu de ${REF.profils[p.id]}`);
  }
});

test('chaque composante borne ses nouvelles clés comme l’ancienne', () => {
  for (const p of E.profils) for (const c of p.composantes) {
    if (!c.fourchette || Array.isArray(c.fourchette)) continue;
    for (const k of PO) if (c.fourchette[k]) {
      const [bas, haut] = c.fourchette[k];
      assert.ok(bas <= c.valeurs[k] + 1e-9 && c.valeurs[k] <= haut + 1e-9, `${p.id}.${k}`);
    }
  }
});

test('montants des prélèvements inchangés, année par année, pour le regroupement et chaque offreur', () => {
  assert.deepEqual(ANNEES.map(String), Object.keys(REF.annees));
  for (const y of ANNEES) {
    const r = REF.annees[y];
    const ga = modele.buildGraph(y, { perimetre: 'csbm', detailFin: false, detailOff: false, detailDest: false });
    assert.ok(Math.abs(ga.nodes.agg_prelev.value - r.agg_prelev) < TOL, `${y} : regroupement`);
    const g = modele.buildGraph(y, { perimetre: 'csbm', detailFin: false, detailOff: true, detailDest: true, intermediaires: true });
    const par = {};
    for (const l of g.links) if (PO.includes(l.b)) par[l.a] = (par[l.a] || 0) + l.value;
    assert.deepEqual(Object.keys(par).sort(), Object.keys(r.par_bloc).sort(), `${y} : blocs`);
    for (const [id, v] of Object.entries(r.par_bloc)) assert.ok(Math.abs(par[id] - v) < TOL, `${y} ${id} : ${par[id]} au lieu de ${v}`);
    const somme = PO.reduce((s, k) => s + (g.nodes[k] ? g.nodes[k].value : 0), 0);
    assert.ok(Math.abs(somme - r.agg_prelev) < TOL, `${y} : somme des trois destinations`);
  }
});

test('un ancien lien vers « prelevements » ouvre le regroupement', () => {
  const e = lireEtat('?entite=prelevements', modele);
  assert.equal(e.entite, 'agg_prelev');
});

test('la fiche des prélèvements précise que les salaires restent bruts', () => {
  for (const id of [...PO, 'agg_prelev']) {
    const n = { id, kind: 'dest', group: 'prelevements' };
    const { texte } = texteDuNoeud(modele, donnees.textes, n);
    assert.match(texte, /cotisations salariales et la CSG/);
  }
});
