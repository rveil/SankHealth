// Lot 3 — vues filtrées : conservation des flux, totaux cohérents avec le
// filtre, prorata en aval d'un financeur, statut calculé.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout, ANNEES } from './aides.mjs';
import { filtrerGraphe } from '../src/filtres.js';
import { grapheDeLaVue } from '../src/vue.js';
import { etatParDefaut } from '../src/etat.js';

const { modele } = await chargerTout();
const TOL = 1e-6;
const somme = (l, f = x => x.value) => l.reduce((s, x) => s + f(x), 0);
const etat = (changes = {}) => ({ ...etatParDefaut(modele), ...changes });

// Conservation : en chaque nœud qui a des entrées et des sorties, entrées = sorties.
function verifierConservation(g, nom) {
  for (const n of Object.values(g.nodes)) {
    const e = somme(g.links.filter(l => l.b === n.id)), s = somme(g.links.filter(l => l.a === n.id));
    if (e > 0 && s > 0) assert.ok(Math.abs(e - s) < TOL * Math.max(1, e), `${nom} : ${n.id} reçoit ${e}, émet ${s}`);
    assert.ok(Math.abs(n.value - (e || s)) < TOL * Math.max(1, n.value), `${nom} : valeur de ${n.id}`);
  }
}
const colonne = (g, c) => somme(Object.values(g.nodes).filter(n => n.col === c));

const CAS = [
  ['financeur ménages', { activeFin: 'menages' }],
  ['financeur AMC', { activeFin: 'amc' }],
  ['financeur AMO + État, financeurs détaillés', { activeFin: 'secu', detail: { fin: true, off: false, dest: false } }],
  ['destination salaires', { activeGroup: 'agg_salaires' }],
  ['destination fine : IDE salariés', { activeGroup: 'sal_ide' }],
  ['destination biens', { activeGroup: 'agg_biens_dest', detail: { fin: false, off: true, dest: true } }],
  ['offreur : kinés', { activeOff: 'mk' }],
  ['offreur de niveau 3 : ORL', { activeOff: 'spec_orl' }],
  ['financeur de niveau 3 : branche maladie', { activeFin: 'amo_rg_maladie' }],
  ['niveaux 3 : financeurs et offreurs détaillés', { activeFin: 'amc_ip', detail: { fin: 3, off: 3, dest: true } }],
  ['offreur pharmacies + financeur AMC', { activeOff: 'pharmacies', activeFin: 'amc' }],
  ['AMC + revenus', { activeFin: 'amc', activeGroup: 'agg_revenus' }],
  ['entité isolée : médecins généralistes', { entite: 'mg', isoler: true }],
  ['entité isolée : intermédiaire', { entite: 'grossistes', isoler: true }],
  ['DCSi, financeur ménages', { perimetre: 'dcsi', activeFin: 'menages' }],
  ['ONDAM, entité isolée', { perimetre: 'ondam', entite: 'ij', isoler: true }],
];

for (const [nom, changes] of CAS) {
  test(`vue filtrée — ${nom} : conservation et totaux, chaque année`, () => {
    for (const y of ANNEES) {
      const v = grapheDeLaVue(modele, etat({ ...changes, year: +y }));
      assert.ok(v.filtre, 'filtre actif');
      const g = v.graphe;
      assert.ok(g.links.length > 0, `${nom} ${y} : vue non vide`);
      verifierConservation(g, `${nom} ${y}`);
      // le total affiché est celui de la vue filtrée, inférieur au périmètre
      assert.ok(g.total <= g.totalPerimetre + TOL, 'total filtré ≤ total du périmètre');
      const cols = [...new Set(Object.values(g.nodes).map(n => n.col))].sort();
      assert.ok(Math.abs(colonne(g, cols[0]) - g.total) < TOL, 'total = première colonne');
      // ce qui part des financeurs arrive aux destinations (CSBM)
      if (v.opts.perimetre === 'csbm' && cols.includes(3)) assert.ok(Math.abs(colonne(g, 3) - g.total) < TOL * 10, 'destinations = total');
      // aucun flux ne dépasse le flux d'origine
      for (const l of g.links) {
        const o = v.base.links.find(x => x.a === l.a && x.b === l.b);
        assert.ok(o && l.value <= o.value + TOL, `${l.a}>${l.b} borné par l'original`);
      }
    }
  });
}

test('filtre financeur : la colonne des financeurs égale son financement, son aval au prorata', () => {
  const y = modele.DEFAULT_YEAR;
  // au cran des dix blocs (version 0.80.0 : la vue d'ensemble montre les familles d'offreurs)
  const blocs = { detail: { fin: false, off: true, dest: false } };
  const base = grapheDeLaVue(modele, etat(blocs)).graphe;
  const g = grapheDeLaVue(modele, etat({ ...blocs, activeFin: 'menages' })).graphe;
  assert.ok(Math.abs(g.total - base.nodes.menages.value) < TOL, 'total = financement des ménages');
  // part des ménages dans les recettes d'un offreur appliquée à chacun de ses flux sortants
  const off = 'agg_pharma';
  const part = base.links.find(l => l.a === 'menages' && l.b === off).value / base.nodes[off].value;
  for (const l of base.links.filter(x => x.a === off)) {
    const f = g.links.find(x => x.a === off && x.b === l.b);
    assert.ok(Math.abs(f.value - l.value * part) < TOL, `prorata ${off} > ${l.b}`);
    assert.equal(f.prov.statut === 'officiel', false, 'un flux au prorata n’est pas officiel');
  }
  // reste à charge : cohérent avec l'agrégat publié
  const Y = modele.YEARS[y];
  assert.ok(Math.abs(g.total - Y.csbm * Y.fin.menages) < 1e-3, 'ménages = part publiée × CSBM');
});

test('filtre d’un offreur : même sous-ensemble quel que soit le niveau de détail demandé', () => {
  const a = grapheDeLaVue(modele, etat({ activeOff: 'sage_femmes' }));
  const b = grapheDeLaVue(modele, etat({ activeOff: 'sage_femmes', detail: { fin: false, off: 3, dest: false } }));
  assert.equal(a.niveaux.off, 2, 'colonne des offreurs au niveau du nœud filtré');
  assert.ok(Math.abs(a.graphe.total - b.graphe.total) < TOL);
  assert.ok(a.graphe.nodes.sage_femmes, 'le nœud des sages-femmes est affiché');
  assert.ok(!a.graphe.nodes.agg_paramed, 'pas le regroupement entier');
  assert.ok(a.graphe.total < 2, `total ${a.graphe.total} : celui des sages-femmes, pas de leur regroupement`);
});

test('filtres sans objet : destination hors CSBM, financeur en ONDAM', () => {
  const d = grapheDeLaVue(modele, etat({ perimetre: 'dcsi', activeGroup: 'agg_salaires' }));
  assert.equal(grapheDeLaVue(modele, etat({ perimetre: 'ondam', activeOff: 'ide' })).filtre, false, 'un offreur n’est pas un poste de l’ONDAM');
  assert.equal(d.filtre, false);
  const o = grapheDeLaVue(modele, etat({ perimetre: 'ondam', activeFin: 'amc' }));
  assert.equal(o.filtre, false);
});

test('contraintes incompatibles : vue vide, sans erreur', () => {
  const g = grapheDeLaVue(modele, etat({ perimetre: 'ondam' })).graphe;
  const f = filtrerGraphe(g, [new Set(['inexistant'])]);
  assert.equal(f.links.length, 0);
  assert.equal(f.total, 0);
});
