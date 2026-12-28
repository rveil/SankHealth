// Version 0.23.0 : colonnes à place fixe, intermédiaires placés hors des flux
// directs, montants inférieurs à 1 Md€ en millions d'euros.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout } from './aides.mjs';
import { etatParDefaut, lireEtat } from '../src/etat.js';
import { grapheDeLaVue } from '../src/vue.js';
import { computeGraph, bandeA } from '../src/mise-en-page.js';
import { fmt, fmtPrecis, fmtFourchette, fmtEcart } from '../src/format.js';

const { modele: M } = await chargerTout();
const D = etatParDefaut(M);
const avec = changes => ({ ...D, ...changes });
// réglages du diagramme (src/interface/diagramme.js)
const POSITIONS = { 0: 0, 0.5: 0.25, 1: 0.5, 2: 0.75, 3: 1 };
const dims = (extra = {}) => ({ w: 1400, h: 720, padL: 24, padR: 322, padY: 26, nodeW: 13, gap: 5, groupGap: 16, positions: POSITIONS, intermediairesHorsFlux: true, ...extra });
const mettreEnPage = (e, extra) => computeGraph(grapheDeLaVue(M, e).graphe, dims(extra), {}, M.GROUPS);

test('montants : en millions d’euros sous 1 Md€, en milliards au-delà', () => {
  const nb = s => s.replace(/ /g, ' ');
  assert.equal(nb(fmt(0.813)), '810 M€', 'deux chiffres significatifs');
  assert.equal(nb(fmt(0.0347)), '35 M€');
  assert.equal(nb(fmt(0.0042)), '4 M€');
  assert.equal(nb(fmt(0.0004)), '< 1 M€');
  assert.equal(nb(fmt(0.994)), '990 M€');
  assert.equal(nb(fmt(0.996)), '1,0 Md€', 'jamais « 1 000 M€ »');
  assert.equal(nb(fmt(4.26)), '4,3 Md€');
  assert.equal(nb(fmt(12.4)), '12 Md€');
  assert.equal(nb(fmtPrecis(0.813)), '813 M€', 'au million près');
  assert.equal(nb(fmtPrecis(1.234)), '1,23 Md€');
  assert.equal(nb(fmtFourchette([0.12, 0.34])), '120 à 340 M€');
  assert.equal(nb(fmtFourchette([0.8, 1.5])), '0,8 à 1,5 Md€', 'même unité pour les deux bornes');
  assert.equal(nb(fmtEcart(-0.4)), '−400 M€');
  assert.equal(nb(fmtEcart(2.25)), '+2,3 Md€');
});

test('colonnes à place fixe : cinq positions équidistantes, colonnes affichées ou non', () => {
  const vues = [D, avec({ entite: 'mg', isoler: true, modes: true }), avec({ entite: 'agg_pharma', isoler: true, intermediaires: true }), avec({ detail: { fin: true, off: true, dest: true } })];
  const xs = vues.map(e => [0, 0.5, 1, 2, 3].map(c => mettreEnPage(e).colX(c)));
  xs.forEach(x => assert.deepEqual(x, xs[0], 'mêmes positions dans toutes les vues'));
  const pas = xs[0].slice(1).map((x, i) => x - xs[0][i]);
  pas.forEach(p => assert.ok(Math.abs(p - pas[0]) < 1e-9, 'équidistantes'));
  // les nœuds sont dessinés sur leur colonne
  const g = mettreEnPage(vues[1]);
  Object.values(g.nodes).forEach(n => assert.equal(n.x, g.colX(n.col), n.id));
  // sans dims.positions, la mise en page d'origine (contrôlée par tests/non-regression.test.mjs)
  const o = mettreEnPage(D, { positions: undefined });
  assert.ok(Math.abs(o.colX(1) - (24 + (1400 - 24 - 322 - 13) / 3)) < 1e-9);
});

test('intermédiaires placés hors des flux directs des offreurs aux destinations', () => {
  // part de la hauteur d'un intermédiaire recouverte par les flux qui traversent sa colonne
  const recouvrement = g => Object.values(g.nodes).filter(n => n.col === 2).map(n => {
    const traversants = g.links.filter(l => g.nodes[l.a].col < 2 && g.nodes[l.b].col > 2);
    let couvert = 0;
    for (let y = n.y; y < n.y + n.h; y += 0.5) {
      if (traversants.some(l => { const b = bandeA(l, n.x + n.w / 2); return b && Math.abs(y - b.y) <= b.demi; })) couvert += 0.5;
    }
    return { id: n.id, part: couvert / n.h, n };
  });
  let mieux = 0;
  for (const id of ['agg_pharma', 'agg_es_pub', 'secu', 'amc', 'menages']) {
    const e = avec({ entite: id, isoler: true, intermediaires: true, detailler: id === 'agg_es_pub' || id === 'secu' });
    const a = recouvrement(mettreEnPage(e, { intermediairesHorsFlux: false })), b = recouvrement(mettreEnPage(e));
    assert.ok(b.length, `${id} : des intermédiaires`);
    b.forEach((x, i) => {
      assert.ok(x.part <= a[i].part + 1e-9, `${id} ${x.id} : ${x.part.toFixed(2)} au lieu de ${a[i].part.toFixed(2)}`);
      assert.ok(x.n.y >= 26 - 1e-9 && x.n.y + x.n.h <= 720 - 26 + 1e-9, `${id} ${x.id} : dans le dessin`);
      if (x.part < a[i].part - 0.05) mieux++;
    });
  }
  assert.ok(mieux >= 2, `recouvrement nettement réduit dans au moins deux vues (${mieux})`);
});

// Version 0.91 : la première colonne détaillée, ou le zoom sur un bloc, dépassait le bas du dessin (hauteurs minimales des petits blocs oubliées)
test('vues « Pathologies » et « Établissements » : aucune colonne hors du dessin, détail et zoom sur chaque bloc compris', () => {
  const vues = [['pathologies', M.PATHOLOGIES, { 0: 0, 1: 0.5, 2: 1 }, 0], ['etablissements', M.ETABLISSEMENTS, { 0: 0, 1: 0.32, 2: 0.66, 3: 1 }, 30]];
  for (const [perimetre, V, positions, pasNoeuds] of vues) for (const q of ['', '&detail=fin', ...V.ids().map(id => '&isoler=1&entite=' + id)]) {
    const { graphe } = grapheDeLaVue(M, lireEtat('perimetre=' + perimetre + q, M));
    for (const h of [440, 520, 590, 770]) {
      const blocs = Object.values(computeGraph(graphe, { w: 1028, h, padY: 26, nodeW: 13, gap: 4, padL: 24, padR: 300, positions, pasNoeuds, dansLeCadre: true }, {}, M.GROUPS).nodes);
      const haut = Math.min(...blocs.map(n => n.y)), bas = Math.max(...blocs.map(n => n.y + n.h));
      assert.ok(haut >= 26 - 0.01 && bas <= h - 26 + 0.01, `${perimetre}${q}, ${h} : de ${haut.toFixed(0)} à ${bas.toFixed(0)}`);
    }
  }
});
