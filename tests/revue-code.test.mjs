// Revue du code du 11 décembre 2026 (docs/controles/2026-12-11-revue-code.md) :
// tests des corrections de la revue. Aucun navigateur, aucune dépendance au temps.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout } from './aides.mjs';
import { lireEtat, etatParDefaut, comparaisonPossible } from '../src/etat.js';

const { modele } = await chargerTout();
const DEF = etatParDefaut(modele);

test('Pathologies : l’année de comparaison ne peut pas être l’année affichée (2025 non publiée → 2024)', () => {
  // la cartographie s'arrête en 2024 : « annee=2025 » affiche 2024 ; comparer 2024 à elle-même est vide
  assert.equal(lireEtat('?perimetre=pathologies&annee=2025&comparer=2024', modele).comparer, null);
  // et réciproquement : 2025 n'est pas une année de la cartographie, 2024 s'y compare à elle-même
  assert.equal(lireEtat('?perimetre=pathologies&annee=2024&comparer=2025', modele).comparer, null);
  // une année publiée et distincte reste acceptée
  assert.equal(lireEtat('?perimetre=pathologies&annee=2025&comparer=2021', modele).comparer, 2021);
  // hors Pathologies, rien ne change : 2025 est publiée
  assert.equal(lireEtat('?annee=2024&comparer=2025', modele).comparer, 2025);
  assert.equal(lireEtat('?annee=2025&comparer=2024', modele).comparer, 2024);
  // version 0.72.1 : l'année devient la dernière publiée par la cartographie
  assert.deepEqual(lireEtat('?perimetre=pathologies&annee=2025&comparer=2024', modele), { ...DEF, perimetre: 'pathologies', year: 2024 });
});

test('comparaisonPossible : règle partagée par l’adresse et les puces d’année', () => {
  assert.equal(comparaisonPossible(modele, 'pathologies', 2025, 2024), false);
  assert.equal(comparaisonPossible(modele, 'pathologies', 2024, 2025), false);
  assert.equal(comparaisonPossible(modele, 'pathologies', 2025, 2023), true);
  assert.equal(comparaisonPossible(modele, 'csbm', 2025, 2025), false);
  assert.equal(comparaisonPossible(modele, 'csbm', 2025, 2024), true);
  assert.equal(comparaisonPossible(modele, 'csbm', 2025, 1999), false);
  assert.equal(comparaisonPossible(modele, 'csbm', 2025, null), false);
});

test('treemap : une valeur nulle ou négative donne une tuile sans surface, jamais NaN', async () => {
  const { squarifier } = await import('../src/contexte.js');
  const el = [{ id: 'a', valeur: 5 }, { id: 'b', valeur: 3 }, { id: 'c', valeur: 0 }, { id: 'd', valeur: -1 }];
  const t = squarifier(el, 100, 50);
  assert.equal(t.length, el.length);
  for (const x of t) for (const k of ['x', 'y', 'w', 'h']) assert.ok(Number.isFinite(x[k]), `${x.id}.${k} = ${x[k]}`);
  const surface = id => { const x = t.find(y => y.id === id); return x.w * x.h; };
  assert.ok(Math.abs(surface('a') + surface('b') - 100 * 50) < 1e-6, 'les valeurs positives remplissent le cadre');
  assert.equal(surface('c'), 0);
  assert.equal(surface('d'), 0);
  assert.deepEqual(squarifier([{ id: 'z', valeur: 0 }], 100, 50).map(x => [x.w, x.h]), [[0, 0]]);
});

test('modules de src/ : aucune dépendance circulaire', async () => {
  const fs = await import('node:fs'), path = await import('node:path');
  const { RACINE } = await import('./aides.mjs');
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
  const fichiers = walk(path.join(RACINE, 'src')).filter(f => f.endsWith('.js'));
  const importe = f => [...fs.readFileSync(f, 'utf8').matchAll(/(?:from|import\()\s*['"](\.[^'"]+)['"]/g)].map(m => path.resolve(path.dirname(f), m[1]));
  const etat = new Map(), cycles = [];
  const visiter = (f, pile) => {
    etat.set(f, 1); pile.push(f);
    for (const g of importe(f)) {
      if (etat.get(g) === 1) cycles.push(pile.slice(pile.indexOf(g)).concat(g).map(x => path.relative(RACINE, x)).join(' → '));
      else if (!etat.has(g)) visiter(g, pile);
    }
    pile.pop(); etat.set(f, 2);
  };
  for (const f of fichiers) if (!etat.has(f)) visiter(f, []);
  assert.deepEqual(cycles, []);
});
