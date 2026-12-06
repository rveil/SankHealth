// Conservation des flux : pour chaque nœud intermédiaire du diagramme, ce qui
// entre égale ce qui sort, une fois les écarts de répartition rendus visibles.
//
// Les écarts connus (profils d'emploi qui ne totalisent pas 100 %) sont listés
// explicitement ci-dessous : ils ne sont ni absorbés ni corrigés (lot 0), leur
// correction relève des lots 1 et 2. Toute modification d'un profil doit mettre
// cette liste à jour.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout, ANNEES, DETAILS } from './aides.mjs';
import { resoudreProfil } from '../src/modele.js';

const { donnees, modele } = await chargerTout();
const { ID_NON_REPARTI, ID_EXCEDENT } = modele;

// Somme des parts de chaque profil d'emploi qui ne totalise pas 100 %.
const ECARTS_CONNUS = {
  espic: 0.93,
  cliniques: 0.8865,
  ide: 0.988,
  mk: 0.986,
  sage_femmes: 0.948,
  autres_ps: 0.986,
  dentistes: 1.024,
};

// Écart net par année (non réparti − excédent), en Md€ : ce que les profils
// d'emploi ne répartissent pas (inventaire, § 5.1 : 2,9 Md€ en 2023 avec les
// montants du prototype). Valeurs recalculées au lot 1 avec les montants de la
// DREES ; les profils eux-mêmes relèvent du lot 2.
const ECART_NET = { 2021: 2.959, 2022: 3.067, 2023: 3.256, 2024: 3.350, 2025: 3.442 };

const TOL = 1e-6;
const somme = (liste, f = x => x.value) => liste.reduce((s, x) => s + f(x), 0);

test('les profils qui ne totalisent pas 100 % sont exactement ceux de la liste des écarts connus', () => {
  const constates = {};
  for (const p of donnees.emploi.profils) {
    const total = Object.values(resoudreProfil(p, donnees.emploi.blocs)).reduce((s, x) => s + x, 0);
    if (Math.abs(total - 1) > 1e-9) for (const id of p.applique_a) constates[id] = Math.round(total * 1e4) / 1e4;
  }
  assert.deepEqual(constates, ECARTS_CONNUS);
});

for (const annee of ANNEES) {
  test(`${annee} : entrées = sorties pour chaque offreur et intermédiaire (CSBM, 8 niveaux de détail)`, () => {
    for (const d of DETAILS) {
      const g = modele.buildGraph(annee, { perimetre: 'csbm', ...d });
      for (const n of Object.values(g.nodes)) {
        if (n.col !== 1 && n.col !== 2) continue;
        const entrees = somme(g.links.filter(l => l.b === n.id));
        const sorties = somme(g.links.filter(l => l.a === n.id));
        // tolérance : les flux de moins de 1 M€ ne sont pas tracés (comme dans l'original)
        assert.ok(Math.abs(entrees - sorties) < 0.005, `${n.id} (${JSON.stringify(d)}) : entrées ${entrees}, sorties ${sorties}`);
        // la valeur affichée d'un nœud n'inclut pas l'excédent de répartition qu'il reçoit
        assert.ok(Math.abs(n.value + (n.excedent || 0) - entrees) < 0.005, `${n.id} : valeur ${n.value}, excédent ${n.excedent}, entrées ${entrees}`);
      }
    }
  });

  test(`${annee} : les écarts sont visibles dans le diagramme CSBM et égaux aux écarts des profils`, () => {
    const attendus = modele.ecartsProfils(annee);
    assert.deepEqual(attendus.map(e => e.id).sort(), Object.keys(ECARTS_CONNUS).sort());
    for (const e of attendus) {
      assert.ok(Math.abs(e.part - ECARTS_CONNUS[e.id]) < 1e-9, e.id);
      assert.ok(Math.abs(e.ecart - e.recu * (1 - e.part)) < TOL, `${e.id} : écart ${e.ecart}`);
    }
    const nonReparti = somme(attendus.filter(e => e.ecart > 0), e => e.ecart);
    const excedent = -somme(attendus.filter(e => e.ecart < 0), e => e.ecart);
    for (const d of DETAILS) {
      const g = modele.buildGraph(annee, { perimetre: 'csbm', ...d });
      const nr = g.nodes[ID_NON_REPARTI], ex = g.nodes[ID_EXCEDENT];
      assert.ok(nr && nr.col === 3 && Math.abs(nr.value - nonReparti) < TOL, `non réparti (${JSON.stringify(d)})`);
      assert.ok(ex && ex.col === 0 && Math.abs(ex.value - excedent) < TOL, `excédent (${JSON.stringify(d)})`);
      // bilan de la colonne des destinations : CSBM − non réparti + excédent
      const dest = somme(Object.values(g.nodes).filter(n => n.kind === 'dest'));
      assert.ok(Math.abs(dest - (g.total - nonReparti + excedent)) < 0.01, `destinations ${dest}`);
    }
  });

  test(`${annee} : sans écarts, le déséquilibre de chaque offreur égale l'écart de son profil`, () => {
    const g = modele.buildBase(annee, { ecarts: false });
    const parId = Object.fromEntries(modele.ecartsProfils(annee).map(e => [e.id, e]));
    for (const n of Object.values(g.nodes)) {
      if (n.kind !== 'acteur' && n.kind !== 'interm') continue;
      const desequilibre = somme(g.links.filter(l => l.b === n.id)) - somme(g.links.filter(l => l.a === n.id));
      const attendu = parId[n.id] ? parId[n.id].ecart : 0;
      assert.ok(Math.abs(desequilibre - attendu) < 0.005, `${n.id} : ${desequilibre} au lieu de ${attendu}`);
    }
  });
}

test('écart net par année (non réparti − excédent)', () => {
  assert.deepEqual(Object.keys(ECART_NET).map(Number), ANNEES);
  for (const annee of ANNEES) {
    const net = somme(modele.ecartsProfils(annee), e => e.ecart);
    assert.ok(Math.abs(net - ECART_NET[annee]) < 0.001, `${annee} : écart net ${net}`);
  }
});

test('DCSi et ONDAM : la colonne des postes somme exactement aux financeurs', () => {
  for (const annee of ANNEES) for (const perimetre of ['dcsi', 'ondam']) for (const d of DETAILS) {
    const g = modele.buildGraph(annee, { perimetre, ...d });
    const ns = Object.values(g.nodes);
    assert.ok(!g.nodes[ID_NON_REPARTI] && !g.nodes[ID_EXCEDENT], `${annee} ${perimetre} : pas de nœud d'écart attendu`);
    const fin = somme(ns.filter(n => n.kind === 'financeur'));
    const postes = somme(ns.filter(n => n.col === 1));
    assert.ok(Math.abs(fin - postes) < 0.01, `${annee} ${perimetre} : ${fin} contre ${postes}`);
  }
});
