// Lot 3 — comparaison d'années : écarts par nœud et par flux, CSV.

import test from 'node:test';
import assert from 'node:assert/strict';
import { nomsReferences } from '../src/vue.js';
import { chargerTout } from './aides.mjs';
import { etatParDefaut } from '../src/etat.js';
import { grapheDeLaVue, ARTICLES_PERIMETRES } from '../src/vue.js';
import { comparer, limitesComparaison } from '../src/comparaison.js';
import { lignesCsv, ENTETES } from '../src/export-csv.js';
import { classeDuFlux, pointsDuFlux, libelleClasse, classeDesPoints, referenceComparaison } from '../src/differentiel.js';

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

test('CSV : six colonnes de plus avec la comparaison (écart en points, écart annuel, classe), aucune sans', () => {
  const g = grapheDeLaVue(modele, E).graphe;
  const sans = lignesCsv({ graphe: g, modele, donnees, annee: Y, perimetre: 'csbm' });
  assert.deepEqual(sans[0], ENTETES);
  const c = comparer(modele, g, E, 2021);
  c.reference = referenceComparaison(c, 'total', null, { agregat: ARTICLES_PERIMETRES.csbm });
  const avec = lignesCsv({ graphe: g, modele, donnees, annee: Y, perimetre: 'csbm', comparaison: c });
  assert.equal(avec[0].length, ENTETES.length + 6);
  assert.match(avec[0].at(-5), /Écart 2021-\d{4}/);
  assert.equal(avec[0].at(-3), 'Écart à la référence (points, croissance de la CSBM)');
  assert.equal(avec[0].at(-2), 'Écart annuel moyen à la référence (points par an)');
  assert.equal(avec[0].at(-1), 'Classe de couleur');
  assert.ok(avec.slice(1).every(l => l.length === ENTETES.length + 6));
  // chaque flux : écarts (sauf l'aval) et classe, cohérents avec le diagramme
  for (const l of g.links.filter(x => avec.some(r => r[1] === x.a + '>' + x.b))) {
    const r = avec.find(x => x[1] === l.a + '>' + l.b), classe = classeDuFlux(c, g, l), x = pointsDuFlux(c, l);
    assert.equal(r.at(-1).replace(/ \(nouveau\)$/, ''), libelleClasse(classe, c.reference), r[1]);
    if (classe === 'aval' || x.annuel == null) assert.equal(r.at(-3), '', r[1]);
    else {
      assert.equal(r.at(-3), x.total.toFixed(1).replace('.', ','), r[1]);
      assert.equal(r.at(-2), x.annuel.toFixed(1).replace('.', ','), r[1]);
      assert.equal(classeDesPoints(x.annuel), classe, r[1]);
    }
  }
  // version 0.93 : l'aval est comparé (2021 a sa propre structure) ; entre 2024 et 2025, il ne l'est pas
  assert.ok(avec.every(r => r.at(-1) !== 'Non comparé'), 'aval comparé');
  const c24 = comparer(modele, g, E, 2024); c24.reference = c.reference;
  assert.ok(lignesCsv({ graphe: g, modele, donnees, annee: Y, perimetre: 'csbm', comparaison: c24 }).some(r => r[0] === 'Flux' && r.at(-1) === 'Non comparé'), 'aval non comparé');
  assert.ok(avec.some(r => r[0] === 'Flux' && /au-dessus/.test(r.at(-1))) && avec.some(r => r[0] === 'Flux' && /en dessous/.test(r.at(-1))));
  // référence inflation : en-tête explicite
  c.reference = { type: 'inflation', pct: 0.03 };
  const infl = lignesCsv({ graphe: g, modele, donnees, annee: Y, perimetre: 'csbm', comparaison: c });
  assert.equal(infl[0].at(-3), `Écart à la référence (points, inflation 2021-${Y})`);
  assert.ok(infl.some(r => /des prix$/.test(r.at(-1))));
});

test('comparaison (version 0.94) : dans chaque périmètre, des flux colorés, et une référence qui porte la croissance de son propre total', () => {
  for (const [perimetre, nom] of [['csbm', 'la CSBM'], ['ondam', 'l’ONDAM'], ['dcsi', 'la DCSi'], ['pathologies', 'les dépenses remboursées par pathologie'], ['professions', 'les rémunérations'], ['etablissements', 'le financement des établissements']]) {
    const e = { ...E, perimetre, year: 2024 }, g = grapheDeLaVue(modele, e).graphe, c = comparer(modele, g, e, 2021), noms = nomsReferences(modele, e);
    c.reference = referenceComparaison(c, 'total', null, noms);
    assert.equal(c.reference.nom.le, nom);
    assert.ok(Math.abs(c.reference.pct - (g.total / grapheDeLaVue(modele, e, 2021).graphe.total - 1)) < 1e-9, perimetre);
    const classes = g.links.map(l => classeDuFlux(c, g, l));
    assert.ok(classes.filter(k => k !== 'aval').length >= 0.8 * classes.length, `${perimetre} : ${classes}`);
  }
});
