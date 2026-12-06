// Totaux : pour chaque année, périmètre et niveau de détail, les colonnes du
// diagramme somment à l'agrégat publié (CSBM, DCSi, ONDAM).

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout, combinaisons, decrire, ANNEES } from './aides.mjs';

const { donnees, modele } = await chargerTout();
const A = donnees.agregats, C = donnees.consommation;
const somme = (liste, f = x => x.value) => liste.reduce((s, x) => s + f(x), 0);
const TOL = 1e-6;

// Répartition entre financeurs produite par le diagramme, différente des parts
// officielles du bandeau (inventaire, § 5.2). Écart connu, corrigé au lot 1 :
// cette liste doit alors être vidée.
const ECARTS_FINANCEMENT_CONNUS = {
  2021: { secu: 0.8002, amc: 0.1173, menages: 0.0825 },
  2022: { secu: 0.8002, amc: 0.1173, menages: 0.0825 },
  2023: { secu: 0.8002, amc: 0.1173, menages: 0.0825 },
};

test('chaque combinaison année × périmètre × détail somme à l’agrégat publié', () => {
  for (const c of combinaisons()) {
    const g = modele.buildGraph(c.annee, c.opts);
    const enr = A.annees[c.annee][c.opts.perimetre];
    assert.equal(g.total, enr.valeur, decrire(c));
    const ns = Object.values(g.nodes);
    const financeurs = somme(ns.filter(n => n.kind === 'financeur'));
    const postes = somme(ns.filter(n => n.col === 1));
    assert.ok(Math.abs(financeurs - enr.valeur) < TOL, `${decrire(c)} : financeurs ${financeurs}`);
    assert.ok(Math.abs(postes - enr.valeur) < 0.01, `${decrire(c)} : postes ${postes}`);
  }
});

test('ONDAM : chaque sous-objectif est réparti intégralement entre ses postes', () => {
  const ref = C.ondam.sous_objectifs[0].montant.annee;
  assert.ok(Math.abs(somme(C.ondam.sous_objectifs, s => s.montant.valeur) - A.annees[ref].ondam.valeur) < TOL,
    'la somme des sous-objectifs égale l’ONDAM de l’année de référence');
  for (const annee of ANNEES) {
    const g = modele.buildGraph(annee, { perimetre: 'ondam' });
    const echelle = A.annees[annee].ondam.valeur / A.annees[ref].ondam.valeur;
    for (const so of C.ondam.sous_objectifs) {
      const total = somme(Object.values(g.nodes).filter(n => n.so === so.id));
      assert.ok(Math.abs(total - so.montant.valeur * echelle) < TOL, `${annee} ${so.id} : ${total}`);
    }
  }
});

test('la base des offreurs égale la somme de leurs montants de base', () => {
  assert.ok(Math.abs(somme(C.offreurs, o => o.montant_base.valeur) - A.base_offreurs.valeur) < TOL);
});

test('les clés de financement, la ventilation AMO + État et les parts officielles somment à 1', () => {
  for (const o of [...C.offreurs, ...C.postes_hors_csbm]) {
    assert.ok(Math.abs(somme(Object.values(o.cle_financement.valeurs), x => x) - 1) < 1e-9, o.id);
  }
  assert.ok(Math.abs(somme(Object.values(C.ventilation_secu.valeurs), x => x) - 1) < 1e-9, 'ventilation_secu');
  for (const annee of ANNEES) {
    assert.ok(Math.abs(somme(Object.values(A.annees[annee].financement_csbm.valeurs), x => x) - 1) < 1e-9, `financement ${annee}`);
  }
});

test('le détail des financeurs conserve le total « Assurance maladie + État »', () => {
  for (const annee of ANNEES) for (const perimetre of ['csbm', 'dcsi']) {
    const agrege = modele.buildGraph(annee, { perimetre });
    const detaille = modele.buildGraph(annee, { perimetre, detailFin: true });
    const sd = ['amo', 'etat', 'coll'].reduce((s, id) => s + (detaille.nodes[id] ? detaille.nodes[id].value : 0), 0);
    assert.ok(Math.abs(sd - agrege.nodes.secu.value) < 0.005, `${annee} ${perimetre} : ${sd} contre ${agrege.nodes.secu.value}`);
  }
});

test('écart connu : répartition entre financeurs différente des parts officielles (lot 1)', t => {
  for (const annee of ANNEES) {
    const g = modele.buildGraph(annee, { perimetre: 'csbm' });
    const officiel = A.annees[annee].financement_csbm.valeurs;
    const connu = ECARTS_FINANCEMENT_CONNUS[annee];
    for (const f of ['secu', 'amc', 'menages']) {
      const part = g.nodes[f].value / g.total;
      if (!connu) { assert.ok(Math.abs(part - officiel[f]) < 0.0005, `${annee} ${f}`); continue; }
      assert.ok(Math.abs(part - connu[f]) < 0.0005, `${annee} ${f} : part ${part}, écart connu ${connu[f]} à mettre à jour`);
      t.diagnostic(`${annee} ${f} : diagramme ${(100 * part).toFixed(1)} %, officiel ${(100 * officiel[f]).toFixed(1)} %`);
    }
  }
});
