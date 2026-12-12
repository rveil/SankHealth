// Conservation des flux : pour chaque nœud intermédiaire du diagramme, ce qui
// entre égale ce qui sort, et la colonne des destinations égale la CSBM.
//
// Depuis le lot 2, tous les profils d'emploi totalisent 100 % : la liste des
// écarts connus est vide. Le mécanisme qui rend un écart visible (nœuds « Non
// réparti » et « Excédent de répartition ») est conservé ; il est vérifié
// ci-dessous sur des données modifiées. Toute modification d'un profil qui
// recréerait un écart doit l'inscrire dans ECARTS_CONNUS.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout, ANNEES, DETAILS } from './aides.mjs';
import { creerModele, resoudreProfil } from '../src/modele.js';

const { donnees, modele } = await chargerTout();
const { ID_NON_REPARTI, ID_EXCEDENT } = modele;
const E = donnees.emploi;
const PROFILS = Object.fromEntries(E.profils.map(p => [p.id, p]));

// Somme des parts de chaque profil d'emploi qui ne totalise pas 100 %.
const ECARTS_CONNUS = {};

// Écart net par année (non réparti − excédent), en Md€, recalculé au lot 1
// avec les montants de la DREES par année et les profils du lot 2 : nul,
// tous les profils totalisant 100 %.
const ECART_NET = { 2021: 0, 2022: 0, 2023: 0, 2024: 0, 2025: 0 };

const TOL = 1e-6;
const somme = (liste, f = x => x.value) => liste.reduce((s, x) => s + f(x), 0);
const totalProfil = p => Object.values(resoudreProfil(p, E.blocs, PROFILS)).reduce((s, x) => s + x, 0);

test('chaque profil d’emploi totalise 100 % ; la liste des écarts connus est vide', () => {
  const constates = {};
  for (const p of E.profils) {
    const total = totalProfil(p);
    if (Math.abs(total - 1) > 1e-9) for (const id of p.applique_a) constates[id] = Math.round(total * 1e4) / 1e4;
  }
  assert.deepEqual(constates, ECARTS_CONNUS);
});

test('les clés de répartition communes (blocs) totalisent 100 %', () => {
  for (const [id, b] of Object.entries(E.blocs)) {
    assert.ok(Math.abs(somme(Object.values(b.valeurs), x => x) - 1) < 1e-9, id);
  }
});

test('les fourchettes des profils encadrent leur valeur', () => {
  const verifier = (chemin, v, f) => {
    assert.ok(Array.isArray(f) && f.length === 2 && f.every(Number.isFinite), `${chemin} : fourchette [bas, haut]`);
    assert.ok(f[0] <= v + 1e-12 && v <= f[1] + 1e-12, `${chemin} : ${v} hors de [${f}]`);
    assert.ok(f[0] >= 0, `${chemin} : borne basse négative`);
  };
  for (const p of E.profils) for (const [i, c] of p.composantes.entries()) {
    if (!c.fourchette) continue;
    if (c.valeurs) {
      for (const k of Object.keys(c.fourchette)) assert.ok(k in c.valeurs, `${p.id}[${i}] : fourchette pour ${k} absente des valeurs`);
      for (const [k, f] of Object.entries(c.fourchette)) verifier(`${p.id}[${i}].${k}`, c.valeurs[k], f);
    } else verifier(`${p.id}[${i}]`, c.valeur, c.fourchette);
  }
  for (const [id, b] of Object.entries(E.blocs)) if (b.fourchette) for (const [k, f] of Object.entries(b.fourchette)) verifier(`blocs.${id}.${k}`, b.valeurs[k], f);
  if (E.parts_importees.fourchette) for (const [k, f] of Object.entries(E.parts_importees.fourchette)) verifier(`parts_importees.${k}`, E.parts_importees.valeurs[k], f);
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
        assert.ok(Math.abs(n.value + (n.excedent || 0) - entrees) < 0.005, `${n.id} : valeur ${n.value}, excédent ${n.excedent}, entrées ${entrees}`);
      }
    }
  });

  test(`${annee} : aucun écart de répartition ; destinations = CSBM`, () => {
    assert.deepEqual(modele.ecartsProfils(annee), []);
    for (const d of DETAILS) {
      const g = modele.buildGraph(annee, { perimetre: 'csbm', ...d });
      assert.ok(!g.nodes[ID_NON_REPARTI] && !g.nodes[ID_EXCEDENT], `${annee} ${JSON.stringify(d)} : nœud d'écart inattendu`);
      const dest = somme(Object.values(g.nodes).filter(n => n.kind === 'dest'));
      // tolérance : flux de moins de 1 M€ non tracés
      assert.ok(Math.abs(dest - g.total) < 0.05, `${annee} ${JSON.stringify(d)} : destinations ${dest}, CSBM ${g.total}`);
    }
  });

  test(`${annee} : la fourchette d’un nœud encadre sa valeur`, () => {
    for (const d of DETAILS) {
      const g = modele.buildGraph(annee, { perimetre: 'csbm', ...d });
      for (const n of Object.values(g.nodes)) {
        if (!n.fourchette) continue;
        assert.ok(n.fourchette[0] <= n.value + 1e-9 && n.value <= n.fourchette[1] + 1e-9, `${n.id} : ${n.value} hors de [${n.fourchette}]`);
      }
      for (const l of g.links) if (l.bas != null) assert.ok(l.bas <= l.value + 1e-9 && l.value <= l.haut + 1e-9, `${l.a}→${l.b}`);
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

test('importations : la fourchette encadre la valeur centrale', () => {
  for (const annee of ANNEES) {
    const v = modele.importations(annee), f = modele.importationsFourchette(annee);
    assert.ok(f && f[0] < v && v < f[1], `${annee} : ${v} hors de [${f}]`);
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

// Le mécanisme des écarts reste en place : un profil qui ne totalise plus
// 100 % produit un nœud d'écart, sans rompre la conservation.
test('mécanisme des écarts : un profil incomplet ou excédentaire est rendu visible', () => {
  const copie = JSON.parse(JSON.stringify(donnees));
  const mg = copie.emploi.profils.find(p => p.id === 'mg');
  const dent = copie.emploi.profils.find(p => p.id === 'dentistes');
  mg.composantes[0].valeurs.impots_production -= 0.05; // 95 %
  dent.composantes[0].valeurs.impots_production += 0.03; // 103 %
  const m = creerModele(copie);
  const ecarts = Object.fromEntries(m.ecartsProfils(2023).map(e => [e.id, e]));
  assert.deepEqual(Object.keys(ecarts).sort(), ['dentistes', 'mg']);
  assert.ok(Math.abs(ecarts.mg.part - 0.95) < 1e-9 && ecarts.mg.ecart > 0);
  assert.ok(Math.abs(ecarts.dentistes.part - 1.03) < 1e-9 && ecarts.dentistes.ecart < 0);
  for (const d of DETAILS) {
    const g = m.buildGraph(2023, { perimetre: 'csbm', ...d });
    const nr = g.nodes[ID_NON_REPARTI], ex = g.nodes[ID_EXCEDENT];
    assert.ok(nr && nr.col === 3 && Math.abs(nr.value - ecarts.mg.ecart) < TOL, `non réparti (${JSON.stringify(d)})`);
    assert.ok(ex && ex.col === 0 && Math.abs(ex.value + ecarts.dentistes.ecart) < TOL, `excédent (${JSON.stringify(d)})`);
    const dest = somme(Object.values(g.nodes).filter(n => n.kind === 'dest'));
    assert.ok(Math.abs(dest - (g.total - nr.value + ex.value)) < 0.05, `destinations ${dest}`);
    for (const n of Object.values(g.nodes)) {
      if (n.col !== 1 && n.col !== 2) continue;
      const entrees = somme(g.links.filter(l => l.b === n.id));
      const sorties = somme(g.links.filter(l => l.a === n.id));
      assert.ok(Math.abs(entrees - sorties) < 0.005, `${n.id} : entrées ${entrees}, sorties ${sorties}`);
    }
  }
});
