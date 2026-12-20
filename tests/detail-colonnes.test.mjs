// Détail par colonne (titres-bascules) et filtres par nœud (version 0.70.0) :
// src/niveaux-colonnes.js et bascules de src/vue.js.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout } from './aides.mjs';
import { grapheDeLaVue, bascules } from '../src/vue.js';
import { etatParDefaut, lireEtat } from '../src/etat.js';
import { profondeurDansColonne, niveauAffiche, noeudDuPerimetre, filtreDe } from '../src/niveaux-colonnes.js';
import { etatZoom } from '../src/navigation.js';

const { modele } = await chargerTout();
const etat = (changes = {}) => ({ ...etatParDefaut(modele), ...changes });
const col = (g, c) => Object.values(g.nodes).filter(n => n.col === c).map(n => n.id).sort();
const total = g => Object.values(g.nodes).filter(n => n.col === 0).reduce((s, n) => s + n.value, 0);

test('titres-bascules : un niveau de plus que la vue, jusqu’au maximum du périmètre', () => {
  const b = bascules(modele, etat());
  const pd = x => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, { possible: v.possible, detaille: v.detaille }]));
  assert.deepEqual(pd(b), { fin: { possible: true, detaille: false }, off: { possible: true, detaille: false }, dest: { possible: true, detaille: false } });
  const d = etat({ detail: { fin: true, off: true, dest: true } });
  assert.deepEqual(Object.values(bascules(modele, d)).map(x => x.detaille), [true, true, true]);
  // vue filtrée sur un régime (niveau 2) : la bascule ouvre le niveau 3, puis plus rien
  const f = etat({ activeFin: 'amo_rg' });
  assert.equal(niveauAffiche(modele, f, 'fin'), 2);
  assert.ok(bascules(modele, f).fin.possible);
  assert.equal(niveauAffiche(modele, { ...f, detail: { fin: true, off: false, dest: false } }, 'fin'), 3);
  const g3 = grapheDeLaVue(modele, { ...f, detail: { fin: true, off: false, dest: false } }).graphe;
  assert.deepEqual(col(g3, 0), ['amo_rg_atmp', 'amo_rg_maladie']);
  assert.equal(bascules(modele, etat({ activeFin: 'amo_rg_maladie' })).fin.possible, false, 'niveau le plus fin : titre simple');
  // ONDAM (version 0.80.0) : les postes seuls, des familles aux dix blocs
  assert.deepEqual(Object.values(bascules(modele, etat({ perimetre: 'ondam' }))).map(x => x.possible), [false, true, false]);
  // Pathologies (version 0.80.0) : les groupes seuls, des groupes aux sous-groupes
  assert.deepEqual(Object.values(bascules(modele, etat({ perimetre: 'pathologies' }))).map(x => x.possible), [true, false, false]);
  // DCSi : les offreurs seuls
  assert.deepEqual(Object.values(bascules(modele, etat({ perimetre: 'dcsi' }))).map(x => x.possible), [false, true, false]);
});

test('titres-bascules dans un zoom : les composantes affichées cèdent la place aux leurs', () => {
  // zoom sur un bloc d'offreurs décomposé en types : titre inerte depuis la 0.81 (un seul cran, familles ↔
  // blocs) ; le niveau plus fin reste calculable (off: 2, interne) et s'ouvre en zoomant sur un type
  const z = { ...etat(), ...etatZoom(modele, etat(), 'agg_es_pub') };
  assert.equal(bascules(modele, z).off.possible, false);
  const g = grapheDeLaVue(modele, { ...z, detail: { fin: false, off: 2, dest: false } }).graphe;
  assert.ok(g.nodes.chu_aphp && g.nodes.ch_plus_150 && !g.nodes.chu_chr, 'membres des types');
  // zoom sur un type : ses membres, rien de plus fin
  const t = { ...etat(), ...etatZoom(modele, etat(), 'chu_chr') };
  assert.equal(bascules(modele, t).off.possible, false);
  // zoom sur un financeur décomposé
  const s = { ...etat(), ...etatZoom(modele, etat(), 'secu') };
  assert.ok(bascules(modele, s).fin.possible);
  const gs = grapheDeLaVue(modele, { ...s, detail: { fin: true, off: false, dest: false } }).graphe;
  assert.ok(gs.nodes.amo_rg_maladie && gs.nodes.etat_ame && !gs.nodes.amo_rg);
});

test('niveau 3 partout : conservation des montants et total inchangé', () => {
  const base = grapheDeLaVue(modele, etat()).graphe;
  for (const changes of [{ activeFin: 'amc_ip', detail: { fin: true, off: false, dest: false } }, { activeOff: 'ms', detail: { fin: false, off: 2, dest: false } }]) {
    const v = grapheDeLaVue(modele, etat({ ...changes, activeFin: null, activeOff: null }));
    assert.ok(Math.abs(total(v.graphe) - total(base)) < 1e-6);
  }
  // niveau interne « off: 2 » : un niveau de plus que le nœud filtré
  const tout = etat({ detail: { fin: true, off: 2, dest: true }, activeFin: 'amo_rg', activeOff: 'ms' });
  const g = grapheDeLaVue(modele, tout).graphe;
  assert.ok(g.nodes.amo_rg_maladie && g.nodes.spec_orl, 'niveau 3 des deux colonnes');
});

test('filtres par nœud : profondeur, périmètre, anciennes adresses', () => {
  assert.deepEqual(['secu', 'amo_rg', 'amo_rg_maladie', 'etat', 'etat_ame', 'amc_ip_btp'].map(id => profondeurDansColonne(modele, 'fin', id)), [1, 2, 3, 2, 3, 3]);
  assert.deepEqual(['agg_med', 'ms', 'spec_orl', 'clcc', 'taxis'].map(id => profondeurDansColonne(modele, 'off', id)), [1, 2, 3, 2, 2]);
  assert.deepEqual(['agg_salaires', 'sal_ide'].map(id => profondeurDansColonne(modele, 'dest', id)), [1, 2]);
  assert.ok(noeudDuPerimetre(modele, etat({ perimetre: 'ondam' }), 'off', 'agg_med'), 'poste de l’ONDAM');
  assert.ok(!noeudDuPerimetre(modele, etat({ perimetre: 'ondam' }), 'off', 'ide'), 'un offreur fin n’est pas un poste');
  assert.equal(filtreDe(modele, etat({ perimetre: 'dcsi', activeGroup: 'agg_salaires' }), 'dest'), null, 'destinations hors CSBM');
  assert.equal(lireEtat('?profession=exercice_coordonne', modele).activeOff, 'agg_exercice_coordonne');
  assert.equal(lireEtat('?destination=prelevements', modele).activeGroup, 'agg_prelev');
  // filtre sur un membre : la vue ne garde que lui dans sa colonne
  const g = grapheDeLaVue(modele, lireEtat('?offreur=chu_aphp', modele)).graphe;
  assert.deepEqual(col(g, 1), ['chu_aphp']);
});
