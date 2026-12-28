// Export CSV, légende de la vue et contrastes : contrôles sans navigateur.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout, ANNEES, PERIMETRES } from './aides.mjs';
import { construireCsv, lireCsv, ENTETES, nombreFr } from '../src/export-csv.js';
import { legendeDeLaVue } from '../src/legende.js';
import { contraste, assurerContraste, encreSur } from '../src/interface/contraste.js';

const { donnees, modele } = await chargerTout();
const nombre = s => Number(s.replace(',', '.'));

test('CSV : format tableur français (BOM, point-virgule, virgule décimale)', () => {
  const graphe = modele.buildGraph(2023, { perimetre: 'csbm' });
  const csv = construireCsv({ graphe, modele, donnees, annee: 2023, perimetre: 'csbm' });
  assert.ok(csv.startsWith('﻿'), 'BOM UTF-8');
  assert.ok(csv.includes('\r\n'));
  const lignes = lireCsv(csv);
  assert.deepEqual(lignes[0], ENTETES);
  for (const l of lignes.slice(1)) {
    assert.equal(l.length, ENTETES.length, l.join('|'));
    assert.match(l[6], /^-?\d+,\d{3}$/, 'montant à virgule décimale');
    assert.equal(l[7], 'Md€');
    assert.equal(l[8], '2023');
    assert.match(l[10], /^(Officiel|Calculé|Estimé)$/);
    assert.ok(l[12].length > 0, 'source renseignée : ' + l[1]);
  }
  assert.equal(nombreFr(1234.5), '1234,500');
  assert.equal(nombreFr(-0.0001), '0,000');
});

test('CSV : nœuds et flux cohérents avec les totaux, pour chaque année et périmètre', () => {
  for (const annee of ANNEES) for (const perimetre of PERIMETRES) for (const detail of [false, true]) {
    const opts = { perimetre, detailFin: detail && perimetre === 'csbm', detailOff: detail && perimetre === 'csbm', detailDest: detail && perimetre === 'csbm' };
    const graphe = modele.buildGraph(annee, opts);
    const lignes = lireCsv(construireCsv({ graphe, modele, donnees, annee, perimetre })).slice(1);
    const noeuds = lignes.filter(l => l[0] === 'Nœud'), flux = lignes.filter(l => l[0] === 'Flux');
    const cas = `${annee} ${perimetre} détail=${detail}`;
    // financeurs = total du périmètre
    const fin = noeuds.filter(l => l[3] === 'Financeurs' && !l[1].startsWith('ecart')).reduce((s, l) => s + nombre(l[6]), 0);
    assert.ok(Math.abs(fin - graphe.total) < 0.01, `${cas} : financeurs ${fin} ≠ ${graphe.total}`);
    // flux issus des financeurs = total
    const idsFin = new Set(noeuds.filter(l => l[3] === 'Financeurs' && !l[1].startsWith('ecart')).map(l => l[1]));
    const fluxFin = flux.filter(l => idsFin.has(l[1].split('>')[0])).reduce((s, l) => s + nombre(l[6]), 0);
    assert.ok(Math.abs(fluxFin - graphe.total) < 0.05, `${cas} : flux de financement ${fluxFin}`);
    // chaque offreur reçoit la somme de ses flux de financement (l'excédent de
    // répartition, porté à part, n'entre pas dans son montant)
    for (const n of noeuds.filter(l => l[3] === 'Offreurs de soins')) {
      const entrees = flux.filter(l => l[1].split('>')[1] === n[1] && !l[1].startsWith('ecart_')).reduce((s, l) => s + nombre(l[6]), 0);
      assert.ok(Math.abs(entrees - nombre(n[6])) < 0.05, `${cas} : ${n[1]} ${entrees} ≠ ${n[6]}`);
    }
    // hors CSBM : aval masqué, non exporté
    if (perimetre !== 'csbm') assert.ok(!noeuds.some(l => l[3] === 'Destinations' || l[3] === 'Intermédiaires'), cas);
  }
});

test('légende : reflète la vue affichée', () => {
  const agregee = legendeDeLaVue(modele.buildGraph(2023, { perimetre: 'csbm' }), modele, 'csbm');
  const titres = agregee.sections.map(s => s.titre);
  assert.deepEqual(titres, ['Financeurs', 'Offreurs de soins', 'Intermédiaires', 'Destinations']);
  const grapheAgrege = modele.buildGraph(2023, { perimetre: 'csbm' });
  assert.equal(agregee.ecart, Object.values(grapheAgrege.nodes).some(n => n.kind === 'ecart'), 'écart de répartition seulement s’il est présent');
  assert.equal(agregee.estimation, Object.values(grapheAgrege.nodes).some(n => n.prov && n.prov.statut === 'estime'));
  assert.ok(!agregee.sections[1].elements.some(e => e.libelle === 'Optique médicale'), 'optique regroupée en vue agrégée');
  const detaillee = legendeDeLaVue(modele.buildGraph(2023, { perimetre: 'csbm', detailFin: true, detailOff: true, detailDest: true }), modele, 'csbm');
  assert.ok(detaillee.sections[0].elements.length > agregee.sections[0].elements.length, 'financeurs détaillés');
  // mêmes noms que les blocs du diagramme (version 0.94)
  for (const kind of ['financeur', 'dest']) for (const n of Object.values(grapheAgrege.nodes).filter(x => x.kind === kind)) assert.ok(agregee.sections[kind === 'dest' ? 3 : 0].elements.some(e => e.libelle === n.label), `légende : ${n.label}`);
  assert.ok(detaillee.sections[1].elements.some(e => e.libelle === 'Optique médicale'));
  const ondam = legendeDeLaVue(modele.buildGraph(2023, { perimetre: 'ondam' }), modele, 'ondam');
  assert.deepEqual(ondam.sections.map(s => s.titre), ['Financeurs', 'Postes de dépenses']);
  // depuis la version 0.36.0, la vue ONDAM affiche l'écart entre un sous-objectif et ses postes
  assert.equal(ondam.ecart, Object.values(modele.buildGraph(2023, { perimetre: 'ondam' }).nodes).some(n => n.kind === 'ecart'), 'écart non réparti en vue ONDAM, s’il est présent');
  assert.ok(ondam.ecart, 'écart non rapproché affiché en 2023');
  assert.ok(ondam.sections[1].elements.some(e => e.libelle === 'FIR'));
  assert.ok(ondam.sections[0].elements.some(e => e.libelle === modele.ONDAM_FINANCEUR.libelle), 'financeur de la vue ONDAM');
  const dcsi = legendeDeLaVue(modele.buildGraph(2023, { perimetre: 'dcsi' }), modele, 'dcsi');
  assert.ok(!dcsi.sections.some(s => s.titre === 'Destinations'), 'aval masqué en DCSi');
});

test('contrastes : calcul et ajustement', () => {
  assert.equal(Math.round(contraste('#000000', '#ffffff')), 21);
  assert.ok(Math.abs(contraste('#5c6773', '#f4f2ec') - 5.15) < 0.01);
  for (const c of ['#d98a3c', '#b8bdc4', '#6db3d9', '#3a9b5c']) {
    assert.ok(contraste(assurerContraste(c, '#f4f2ec'), '#f4f2ec') >= 4.5, c + ' sur fond clair');
    assert.ok(contraste(assurerContraste(c, '#10151c'), '#10151c') >= 4.5, c + ' sur fond sombre');
  }
  // encre des puces actives colorées
  for (const c of [...modele.FINANCEURS.map(f => f.color), ...Object.values(modele.GROUPS).map(g => g.color)]) {
    assert.ok(contraste(encreSur(c), c) >= 4.5, 'encre sur ' + c);
  }
});
