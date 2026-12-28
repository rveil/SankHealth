// Prélèvements obligatoires : la destination unique « prelevements » (jusqu'à
// la version 0.50.1) est partagée entre cotisations patronales, cotisations
// des libéraux et impôts et taxes, sans nouvelle donnée ni nouveau taux. Le
// total reste identique, profil par profil et année par année : la référence
// est figée dans tests/reference/prelevements-0.50.json.
//
// Version 0.81 (décision de l'auteur) : revenus libéraux avant cotisations
// sociales personnelles ; la destination « Cotisations des libéraux » est
// supprimée et son flux réaffecté aux revenus libéraux de chaque offreur, sans
// nouvelle estimation (référence 0.80 : tests/reference/cotisations-liberaux-0.80.json).
//
// Seul ajout ensuite : la part d'impôts et taxes du secteur public hospitalier
// (profil « etab_public »), estimée d'après la taxe sur les salaires des
// hôpitaux publics (IGAS-IGF 2025) et prise sur « Résultat et autres
// charges » : le poste des comptes de la santé est partagé, son total inchangé.
//
// Version 0.93 : cotisations patronales du secteur public hospitalier lues dans les charges des hôpitaux publics
// (IGAS-IGF) au lieu d'une hypothèse ; ce qu'elles perdent va aux salaires, les rémunérations restant les mêmes.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout, lireJson, ANNEES } from './aides.mjs';
import { lireEtat } from '../src/etat.js';
import { texteDuNoeud } from '../src/fiches.js';
import { partsPubliques } from '../outils/profils-emploi.mjs';

const { donnees, modele } = await chargerTout();
const E = donnees.emploi;
const REF = lireJson('tests/reference/prelevements-0.50.json');
const COT = lireJson('tests/reference/cotisations-liberaux-0.80.json');
const PO = ['cot_employeurs', 'impots_production'];
// part des anciennes cotisations des libéraux, par profil (0 hors professions libérales)
const cot = id => (COT.profils[id] ? COT.profils[id].cot_liberaux : 0);
const revenus = p => p.composantes.reduce((s, c) => s + Object.entries(c.valeurs || {}).filter(([k]) => k.startsWith('rev_')).reduce((t, [, v]) => t + v, 0), 0);
const TOL = 1e-6;
// part du poste « impôts nets de subventions et autres charges » (comptes de
// la santé) dans le profil « etab_public », toute en « autres » jusqu'à la 0.51.0
const POSTE_IMPOTS_AUTRES = 0.06284;
const PUBLIC = E.profils.find(p => p.id === 'etab_public');
const TRANSFERT = PUBLIC.composantes.find(c => c.source === 'igas_igf_2025_hopitaux' && c.valeurs && 'impots_production' in c.valeurs);
// part transférée vers les prélèvements, par profil
const transfert = p => (p === PUBLIC ? TRANSFERT.valeurs.impots_production : 0);

test('la famille « prelevements » compte deux destinations ; la destination unique et les cotisations des libéraux ont disparu', () => {
  const membres = E.destinations.filter(d => d.famille === 'prelevements').map(d => d.id);
  assert.deepEqual(membres, PO);
  assert.equal(E.regroupements_destinations.filter(d => d.famille === 'prelevements').map(d => d.id).join(), 'agg_prelev');
  assert.ok(!E.destinations.some(d => d.id === 'cot_liberaux'));
  for (const p of E.profils) for (const c of p.composantes) {
    assert.ok(!(c.valeurs && 'cot_liberaux' in c.valeurs), `${p.id} : clé « cot_liberaux » résiduelle`);
    assert.ok(!(c.valeurs && 'prelevements' in c.valeurs), `${p.id} : clé « prelevements » résiduelle`);
    assert.ok(!(c.fourchette && !Array.isArray(c.fourchette) && 'prelevements' in c.fourchette), `${p.id} : fourchette « prelevements » résiduelle`);
  }
});

test('part des prélèvements de chaque profil d’emploi : inchangée, cotisations des libéraux réaffectées aux revenus', () => {
  assert.deepEqual(E.profils.map(p => p.id).sort(), Object.keys(REF.profils).sort());
  for (const p of E.profils) {
    if (p === PUBLIC) {
      // rémunérations des comptes de la santé = salaires (clés de répartition) + cotisations ; cotisations revues à la baisse
      const remu = partsPubliques(2023), cotisations = p.composantes.find(c => c.valeurs && 'cot_employeurs' in c.valeurs).valeurs.cot_employeurs;
      const salaires = p.composantes.filter(c => c.bloc).reduce((s, c) => s + c.valeur, 0);
      assert.ok(Math.abs(salaires + cotisations - remu.remu_medical - remu.remu_non_medical) < 5e-6, `${salaires} + ${cotisations}`);
      assert.ok(cotisations < REF.profils[p.id], 'cotisations sous l’ancienne hypothèse');
      continue;
    }
    const total = p.composantes.reduce((s, c) => s + PO.reduce((t, k) => t + ((c.valeurs || {})[k] || 0), 0), 0);
    assert.ok(Math.abs(total + cot(p.id) - transfert(p) - REF.profils[p.id]) < 2e-6, `${p.id} : ${total} + ${cot(p.id)} au lieu de ${REF.profils[p.id]}`);
    // revenus libéraux = revenus et cotisations de la version 0.80 (aucune nouvelle estimation)
    if (COT.profils[p.id]) assert.ok(Math.abs(revenus(p) - COT.profils[p.id].revenus - COT.profils[p.id].cot_liberaux) < 2e-6, `${p.id} : revenus ${revenus(p)}`);
  }
});

test('secteur public hospitalier : la part d’impôts et taxes est prise sur le poste des comptes de la santé, sans en changer le total', () => {
  assert.ok(TRANSFERT, 'composante IGAS-IGF absente');
  assert.equal(TRANSFERT.statut, 'estime');
  assert.deepEqual(Object.keys(TRANSFERT.valeurs).sort(), ['autres', 'impots_production']);
  assert.ok(Math.abs(TRANSFERT.valeurs.impots_production + TRANSFERT.valeurs.autres - POSTE_IMPOTS_AUTRES) < 1e-9);
  assert.ok(TRANSFERT.valeurs.impots_production > 0 && TRANSFERT.valeurs.autres >= 0);
  // aucune autre composante du profil ne porte « autres » ni « impots_production »
  const ailleurs = PUBLIC.composantes.filter(c => c !== TRANSFERT && c.valeurs && ('autres' in c.valeurs || 'impots_production' in c.valeurs));
  assert.equal(ailleurs.length, 0);
  // bornes croisées : ce qui va à l'un manque à l'autre
  const [ib, ih] = TRANSFERT.fourchette.impots_production, [ab, ah] = TRANSFERT.fourchette.autres;
  assert.ok(Math.abs(ib + ah - POSTE_IMPOTS_AUTRES) < 2e-6 && Math.abs(ih + ab - POSTE_IMPOTS_AUTRES) < 2e-6);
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

test('montants des prélèvements de l’année de référence inchangés, hors impôts et taxes du secteur public hospitalier', () => {
  assert.deepEqual(ANNEES.map(String), Object.keys(REF.annees));
  // version 0.92 : une structure par année ; seule celle de 2023, année de référence, est restée la même
  for (const y of [2023]) {
    const r = REF.annees[y];
    const ga = modele.buildGraph(y, { perimetre: 'csbm', detailFin: false, detailOff: false, detailDest: false });
    const g = modele.buildGraph(y, { perimetre: 'csbm', detailFin: false, detailOff: true, detailDest: true, intermediaires: true });
    // flux d'impôts et taxes des offreurs du secteur public hospitalier : seul ajout
    let ajout = 0;
    // cotisations du secteur public hospitalier (version 0.93), avant et après : la différence va aux salaires
    const cotPublic = g.links.filter(l => l.b === 'cot_employeurs' && PUBLIC.applique_a.includes(l.a)).reduce((s, l) => s + l.value, 0);
    const baisse = PUBLIC.applique_a.reduce((s, id) => s + r.par_bloc[id], 0) - cotPublic;
    assert.ok(baisse > 1 && baisse < 2, `${y} : ${baisse} Md€ de cotisations en moins`);
    const par = {};
    // cotisations des libéraux de la 0.80, désormais dans les revenus libéraux
    const C = COT.annees[y];
    for (const [id, v] of Object.entries(C.par_bloc)) par[id] = v;
    for (const l of g.links) if (PO.includes(l.b)) {
      if (l.b === 'impots_production' && PUBLIC.applique_a.includes(l.a)) { ajout += l.value; continue; }
      par[l.a] = (par[l.a] || 0) + l.value;
    }
    assert.ok(ajout > 0, `${y} : impôts et taxes du secteur public`);
    assert.ok(Math.abs(ga.nodes.agg_prelev.value + C.cot_liberaux - ajout + baisse - r.agg_prelev) < TOL, `${y} : regroupement`);
    // (parts arrondies au millionième : 0,1 M€ sur les hôpitaux publics)
    // revenus libéraux et total « Professionnels » augmentés exactement des cotisations réaffectées
    assert.ok(Math.abs(ga.nodes.agg_revenus.value - C.agg_revenus - C.cot_liberaux) < TOL, `${y} : revenus libéraux`);
    assert.ok(Math.abs(modele.YEARS[y].professions - C.professions - C.cot_liberaux - baisse) < 2e-4, `${y} : professionnels`);
    assert.deepEqual(Object.keys(par).sort(), Object.keys(r.par_bloc).sort(), `${y} : blocs`);
    for (const [id, v] of Object.entries(r.par_bloc)) if (!PUBLIC.applique_a.includes(id)) assert.ok(Math.abs(par[id] - v) < TOL, `${y} ${id} : ${par[id]} au lieu de ${v}`);
    const somme = PO.reduce((s, k) => s + (g.nodes[k] ? g.nodes[k].value : 0), 0);
    assert.ok(Math.abs(somme + C.cot_liberaux - ajout + baisse - r.agg_prelev) < TOL, `${y} : somme des deux destinations et des cotisations réaffectées`);
  }
});

test('un ancien lien vers « prelevements » ouvre le regroupement', () => {
  const e = lireEtat('?entite=prelevements', modele);
  assert.equal(e.entite, 'agg_prelev');
});

test('un ancien lien vers « cot_liberaux » (0.51 à 0.80) ouvre les revenus libéraux', () => {
  const e = lireEtat('?entite=cot_liberaux', modele);
  assert.equal(e.entite, 'agg_revenus');
});

test('la tuile Professionnels ne range plus les cotisations des libéraux dans les prélèvements', () => {
  const ncp = donnees.textes.bandeau.tuiles.professions.ne_comprend_pas.join(' ');
  assert.doesNotMatch(ncp, /cotisations patronales et personnelles/);
  assert.match(ncp, /celles des libéraux restent dans les salaires bruts et les revenus/);
});

test('la fiche des prélèvements précise que les salaires restent bruts', () => {
  for (const id of [...PO, 'agg_prelev']) {
    const n = { id, kind: 'dest', group: 'prelevements' };
    const { texte } = texteDuNoeud(modele, donnees.textes, n);
    assert.match(texte, /cotisations salariales et la CSG/);
  }
});

test('vue Professionnels : revenus avant cotisations ; revenus moyens publiés (nets de cotisations) avec encart de champ', async () => {
  const { ficheMetier } = await import('../src/professions-vue.js');
  assert.match(donnees.textes.professions.exercice.liberal, /avant cotisations sociales personnelles/);
  assert.match(donnees.nomenclature.perimetres.find(p => p.id === 'professions').sous_titre, /^Salaires bruts et revenus libéraux avant cotisations/);
  const f = ficheMetier(modele, donnees, 'met_medecins');
  const rev = f.lignes.filter(l => /^(revenu|rnai)-/.test(l.id));
  assert.ok(rev.length >= 2);
  for (const l of rev) assert.deepEqual(l.encart.dimensions, ['population', 'activite'], l.id);
  assert.match(rev.find(l => l.id === 'revenu-ensemble').texte, /après charges et cotisations sociales/);
});
