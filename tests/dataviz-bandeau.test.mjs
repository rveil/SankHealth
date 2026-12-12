// Langage commun des graphiques des fenêtres « i » (version 0.49.0) : titres
// qui énoncent un message calculé, treemaps sans tuile muette (regroupement
// « Autres »), niveau 2 de la COFOG, treemap et bulles des pathologies.
// Tests sans navigateur.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { chargerTout, RACINE } from './aides.mjs';
import { EXTRAITS } from '../outils/importer-contexte.mjs';
import {
  surDix, rang, fois, remplir, couper, etiquetteTuile, treemapLisible, trancher, serieCsbm, messageCsbm, emboitement,
  messageEmboitement, depensesPubliques, messageCofog, comparaisonInternationale, messageInternational, resteAChargeDeciles,
  messagesDeciles, balanceSante, messageBalance, groupesPathologies, bullesPathologies,
} from '../src/contexte.js';
import { montantGroupe } from '../src/pathologies.js';
import { fmt } from '../src/format.js';

const { donnees: D, modele: M } = await chargerTout();
const ANNEES = Object.keys(M.YEARS);
const P = M.PATHOLOGIES.donnees;
const proche = (a, b, eps, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg} : ${a} contre ${b}`);
const TAILLES = [[358, 412], [358, 465], [600, 380], [830, 415], [830, 548]];

test('outils de rédaction : euros sur 10, rang, « fois », gabarits', () => {
  assert.equal(surDix(0.786), 'près de 8 euros sur 10');
  assert.equal(surDix(0.8), '8 euros sur 10');
  assert.equal(surDix(0.62), 'plus de 6 euros sur 10');
  assert.equal(rang(1), '1er');
  assert.equal(rang(3), '3e');
  assert.equal(fois(29.2 / 14.4), 'deux fois');
  assert.equal(fois(1.63), '1,6 fois');
  assert.equal(remplir('{a} et {b}', { a: 1 }), '1 et {b}');
});

test('étiquettes de tuile : nom sur une ou deux lignes, puis montant ; rien si cela ne tient pas', () => {
  assert.deepEqual(couper('Services hospitaliers', 100), ['Services', 'hospitaliers']);
  assert.equal(couper('Cardioneurovasculaires', 60), null);
  assert.deepEqual(etiquetteTuile({ w: 200, h: 40 }, ['Santé'], '268 Md€'), ['Santé', '268 Md€']);
  assert.deepEqual(etiquetteTuile({ w: 120, h: 22 }, ['Santé'], '268 Md€'), ['Santé 268 Md€']);
  assert.equal(etiquetteTuile({ w: 30, h: 30 }, ['Santé'], '268 Md€'), null);
});

test('COFOG, niveau 2 : extrait conservé ; sous-fonctions égales à leur fonction, chaque année', () => {
  const h = crypto.createHash('sha256').update(fs.readFileSync(path.join(RACINE, EXTRAITS.cofog2))).digest('hex');
  assert.equal(h, 'f6aafd5073b553612fe31b7faa4ef318cef3e7afed39e3f8f49f45930dd3f652');
  const X = D.contexte.cofog;
  assert.deepEqual([...new Set(X.sous_fonctions.map(f => f.parent))], ['GF07', 'GF10']);
  for (const a of ANNEES) {
    for (const parent of ['GF07', 'GF10']) {
      const s = X.sous_fonctions.filter(f => f.parent === parent).reduce((t, f) => t + X.depenses_niveau2.par_annee[a][f.id], 0);
      proche(s, X.depenses.par_annee[a][parent], 0.01, `${parent} ${a}`);
    }
  }
  // la maladie et l'invalidité (10.1) sont en protection sociale, pas en santé
  const m = X.sous_fonctions.find(f => f.id === 'GF1001');
  assert.equal(m.code, '10.1');
  assert.equal(m.parent, 'GF10');
});

test('treemaps : aucune tuile sans libellé, à toutes les tailles ; les montants se conservent', () => {
  for (const a of ANNEES) {
    const d = depensesPubliques(M, D, a);
    const el = d.fonctions.map(f => ({
      id: f.id, valeur: f.valeur, noms: [f.court],
      enfants: d.sousFonctions.filter(s => s.parent === f.id && s.valeur > 0).map(s => ({ id: s.id, valeur: s.valeur, noms: [s.court, s.abrege].filter(Boolean) })),
    }));
    for (const [L, H] of TAILLES) {
      const t = treemapLisible(el, L, H, { montant: fmt, autres: m => [`${m.length} autres`, 'Autres'] });
      const feuilles = t.filter(x => !x.groupe);
      for (const x of feuilles) assert.ok(x.etiquette, `COFOG ${a} ${L}×${H} : ${x.id} sans libellé`);
      // la somme des tuiles de premier niveau égale le total
      proche(t.filter(x => x.niveau === 1).reduce((s, x) => s + x.valeur, 0), d.total, 0.01, `COFOG ${a} total`);
      for (const x of t) assert.ok(x.x >= -1e-6 && x.y >= -1e-6 && x.x + x.w <= L + 1e-6 && x.y + x.h <= H + 1e-6, `${x.id} dans le cadre`);
    }
  }
  for (const a of [2021, 2024]) {
    const g = groupesPathologies(P, a);
    const el = g.groupes.map(x => ({ id: x.id, valeur: x.valeur, noms: [x.libelle, x.abrege] }));
    for (const [L, H] of TAILLES) {
      const t = treemapLisible(el, L, H, { montant: fmt, autres: m => [`${m.length} autres groupes`, 'Autres'] });
      for (const x of t) assert.ok(x.etiquette, `pathologies ${a} ${L}×${H} : ${x.id} sans libellé`);
      proche(t.reduce((s, x) => s + x.valeur, 0), g.total, 1e-4, `pathologies ${a} total`);
    }
  }
});

test('bandes d’une tuile : proportionnelles et contiguës', () => {
  const b = trancher({ x: 0, y: 0, w: 100, h: 40 }, [{ id: 'a', valeur: 3 }, { id: 'b', valeur: 1 }]);
  assert.deepEqual(b.map(x => [x.x, x.w]), [[0, 75], [75, 25]]);
  const v = trancher({ x: 0, y: 0, w: 40, h: 100 }, [{ id: 'a', valeur: 1 }, { id: 'b', valeur: 1 }]);
  assert.deepEqual(v.map(x => [x.y, x.h]), [[0, 50], [50, 50]]);
});

test('messages : calculés à partir des données, cohérents avec les séries', () => {
  const s = serieCsbm(M, D);
  for (const a of ANNEES) {
    const m = messageCsbm(s, a), A = D.agregats.annees[a];
    proche(m.part, A.financement_csbm.valeurs.amo / A.csbm.valeur, 1e-12, `CSBM ${a}`);
    assert.match(m.proportion, /^(près de |plus de )?\d+ euros sur 10$/);
    const e = emboitement(M, D, a), me = messageEmboitement(e);
    assert.equal(me.commun, fmt(e.commun));
    const d = depensesPubliques(M, D, a), mc = messageCofog(d);
    const rangSante = d.fonctions.slice().sort((x, y) => y.valeur - x.valeur).findIndex(f => f.id === 'GF07') + 1;
    assert.equal(mc.rang, rang(rangSante));
    assert.equal(mc.code_sante, '07');
    assert.equal(mc.code_maladie, '10.1');
  }
  const c = comparaisonInternationale(D), mi = messageInternational(c);
  assert.equal(mi.n, c.lignes.filter(l => l.id !== 'UE').length);
  assert.equal(mi.au_dessus, c.lignes.find(l => l.id === 'FR').valeur > c.lignes.find(l => l.id === 'UE').valeur);
  const md = messagesDeciles(resteAChargeDeciles(D));
  assert.ok(md.revenu.max && md.euros.avant && md.dispersion);
  // balance : solde santé négatif sur toute la fin de série depuis l'année annoncée, pharmacie excédentaire
  const b = balanceSante(D), mb = messageBalance(b);
  const serie = b.lignes.filter(l => !l.repere);
  if (mb.debut) {
    for (const l of serie.filter(x => x.annee >= mb.debut)) assert.ok(l.sante < 0, `solde santé ${l.annee}`);
    const avant = serie.find(x => x.annee === mb.debut - 1);
    if (avant) assert.ok(avant.sante >= 0);
    assert.ok(serie[serie.length - 1].postes.C21Z > 0);
  }
});

test('pathologies : nature des groupes ; trois plus grosses pathologies ; bulles et dépense moyenne par personne', () => {
  // chaque groupe a une nature, celle de son groupe de niveau 1 ; les groupes qui ne sont pas des pathologies sont repérés
  const NATURES = Object.keys(P.natures);
  for (const g of P.groupes) assert.ok(NATURES.includes(g.nature), `${g.id} : nature`);
  for (const id of ['HHP_CAT_INC', 'POP_TOT_ABS', 'top_SoiCour']) assert.equal(P.groupes.find(g => g.id === id).nature, 'hors_pathologie', id);
  for (const g of P.groupes.filter(x => x.parent)) assert.equal(g.nature, P.groupes.find(x => x.id === g.parent).nature, g.id);
  for (const a of [2021, 2022, 2023, 2024]) {
    const g = groupesPathologies(P, a);
    proche(g.groupes.reduce((s, x) => s + x.valeur, 0), montantGroupe(P, P.total.id, a), 1e-4, `total ${a}`);
    // les trois plus grosses pathologies, à l'exclusion des autres natures
    const patho = g.groupes.filter(x => x.nature === 'pathologie');
    assert.deepEqual(g.tete, patho.slice(0, 3).map(x => x.id));
    proche(g.partTete, patho.slice(0, 3).reduce((s, x) => s + x.valeur, 0) / g.total, 1e-12, `part ${a}`);
    const b = bullesPathologies(P, a);
    assert.ok(b.points.every(p => p.patients > 0), 'soins courants (sans effectif) exclus');
    for (const p of b.points) proche(p.parPatient, p.valeur * 1e9 / p.patients, 1e-6, p.id);
    // pathologie la plus coûteuse par patient ; moyenne : dépense totale / effectif total de la cartographie
    assert.equal(b.max.nature, 'pathologie');
    for (const p of b.points.filter(x => x.nature === 'pathologie')) assert.ok(p.parPatient <= b.max.parPatient);
    proche(b.moyenne, montantGroupe(P, P.total.id, a) * 1e9 / P.total.patients.par_annee[a].patients, 1e-6, `moyenne ${a}`);
    assert.equal(b.message.facteur, Math.round(b.max.parPatient / b.moyenne));
    assert.doesNotMatch(Object.values(b.message).join(' '), /\{/);
  }
});

test('treemap : la tuile « Autres » est posée en dernier (en bas à droite)', () => {
  const g = groupesPathologies(P, 2024);
  const el = g.groupes.map(x => ({ id: x.id, valeur: x.valeur, noms: [x.libelle, x.abrege] }));
  const t = treemapLisible(el, 830, 548, { montant: fmt, autres: m => [`${m.length} autres groupes`, 'Autres'] });
  const autres = t.find(x => x.membres);
  assert.ok(autres, 'des groupes sont regroupés à cette taille');
  assert.equal(t[t.length - 1].id, autres.id);
  proche(autres.x + autres.w, 830, 1e-6, 'bord droit');
  proche(autres.y + autres.h, 548, 1e-6, 'bord bas');
});
