// Lot 3 — comparaison d'années : écarts par nœud et par flux, CSV.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout } from './aides.mjs';
import { etatParDefaut } from '../src/etat.js';
import { grapheDeLaVue } from '../src/vue.js';
import { comparer, limitesComparaison } from '../src/comparaison.js';
import { lignesCsv, ENTETES } from '../src/export-csv.js';

const { donnees, modele } = await chargerTout();
const E = etatParDefaut(modele);
const Y = modele.DEFAULT_YEAR;

test('écarts : différence des montants des deux années, pour la même vue', () => {
  for (const changes of [{}, { perimetre: 'ondam' }, { activeFin: 'menages' }, { detail: { fin: true, off: true, dest: true } }]) {
    const e = { ...E, ...changes };
    const g = grapheDeLaVue(modele, e).graphe, gr = grapheDeLaVue(modele, e, 2021).graphe;
    const c = comparer(modele, g, e, 2021);
    assert.equal(c.annee, 2021);
    assert.ok(Math.abs(c.total.ecart - (g.total - gr.total)) < 1e-6);
    for (const n of Object.values(g.nodes)) {
      const r = gr.nodes[n.id] ? gr.nodes[n.id].value : 0;
      assert.ok(Math.abs(c.noeuds[n.id].ecart - (n.value - r)) < 1e-9, n.id);
      assert.notEqual(c.noeuds[n.id].prov.statut, 'officiel', 'un écart est calculé');
    }
  }
  assert.equal(comparer(modele, grapheDeLaVue(modele, E).graphe, E, Y), null, 'une année avec elle-même : pas de comparaison');
  assert.equal(comparer(modele, grapheDeLaVue(modele, E).graphe, E, 1999), null);
});

test('limites de la comparaison : euros courants, provisoire, édition', () => {
  const g = grapheDeLaVue(modele, E).graphe;
  const t = limitesComparaison(modele, donnees, comparer(modele, g, E, 2022), Y);
  assert.match(t, /euros courants/);
  assert.match(t, new RegExp('édition ' + donnees.agregats.edition_drees));
  if (modele.YEARS[Y].provisoire) assert.match(t, new RegExp(Y + ' provisoires'));
});

test('CSV : trois colonnes de plus avec la comparaison, aucune sans', () => {
  const g = grapheDeLaVue(modele, E).graphe;
  const sans = lignesCsv({ graphe: g, modele, donnees, annee: Y, perimetre: 'csbm' });
  assert.deepEqual(sans[0], ENTETES);
  const avec = lignesCsv({ graphe: g, modele, donnees, annee: Y, perimetre: 'csbm', comparaison: comparer(modele, g, E, 2023) });
  assert.equal(avec[0].length, ENTETES.length + 3);
  assert.match(avec[0].at(-2), /Écart 2023-\d{4}/);
  assert.ok(avec.slice(1).every(l => l.length === ENTETES.length + 3));
});
