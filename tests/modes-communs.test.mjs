// Modes de financement communs (version 0.90) : la colonne « Modes de financement » vaut pour toute la famille des
// établissements et pour les hôpitaux publics. Sommes exactes, conservation, chaque bloc avec ses modes, adresse.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout } from './aides.mjs';
import { SAUT, demarrer } from './navigateur.mjs';
import { grapheDeLaVue } from '../src/vue.js';
import { lireEtat, ecrireEtat } from '../src/etat.js';
import { modesProposes, etatModes, cibleModes } from '../src/navigation.js';

const { modele, donnees } = await chargerTout();
const MO = modele.MODES;
const proche = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps * Math.max(1, Math.abs(a), Math.abs(b));
const vue = q => grapheDeLaVue(modele, lireEtat(q, modele));
const somme = o => Object.values(o).reduce((t, v) => t + v, 0);

test('chaque mode de chaque offreur est rangé une fois, et une seule, dans la liste commune', () => {
  for (const g of donnees.nomenclature.modes_communs) {
    if (!g.modes) continue;
    const de = g.modes.flatMap(m => m.de);
    assert.equal(new Set(de).size, de.length, 'pas de mode rangé deux fois');
    for (const o of g.offreurs) for (const m of MO.groupe(o).modes) assert.ok(de.includes(m.id), `${o} : ${m.id} rangé`);
  }
});

test('montants : un groupe commun totalise ses offreurs, financeur par financeur, chaque année', () => {
  for (const [id, c] of Object.entries(MO.COMMUNS)) for (const y of Object.keys(modele.YEARS)) {
    const commun = MO.modesAnnee(id, y);
    for (const f of ['amo', 'etat', 'amc', 'menages']) {
      const a = commun.reduce((t, m) => t + (m.financement[f] || 0), 0);
      const b = c.offreurs.reduce((t, o) => t + MO.modesAnnee(o, y).reduce((s, m) => s + (m.financement[f] || 0), 0), 0);
      assert.ok(proche(a, b), `${id} ${y} ${f} : ${a} ≠ ${b}`);
    }
  }
});

test('zoom sur la famille et sur les hôpitaux publics : conservation, blocs inchangés, chacun avec ses modes', () => {
  for (const p of ['csbm', 'dcsi', 'professions']) for (const [id, blocs] of [['fam_etablissements', ['agg_es_pub', 'agg_espic', 'agg_es_priv']], ['agg_es_pub', ['chu_chr', 'ch']]]) {
    for (const y of Object.keys(modele.YEARS)) for (const d of ['', '&detail=fin']) {
      const q = `perimetre=${p}${d}&annee=${y}&entite=${id}&isoler=1`;
      const g = vue(q + '&modes=1').graphe, s = vue(q).graphe;
      const col = Object.values(g.nodes).filter(n => n.kind === 'mode');
      assert.ok(col.length >= (id === 'agg_es_pub' ? 9 : 6), `${q} : ${col.length} modes`);
      assert.ok(proche(g.total, s.total), `${q} : total`);
      for (const b of blocs) assert.ok(g.nodes[b] && proche(g.nodes[b].value, s.nodes[b].value), `${q} : ${b}`);
      for (const m of col) {
        const e = g.links.filter(l => l.b === m.id).reduce((t, l) => t + l.value, 0), r = g.links.filter(l => l.a === m.id).reduce((t, l) => t + l.value, 0);
        assert.ok(proche(e, r) && proche(e, m.value), `${q} : ${m.id}, entrées ${e}, sorties ${r}, nœud ${m.value}`);
        if (p !== 'professions') assert.ok(proche(m.value, MO.modesAnnee(id, y).find(x => x.id === m.id).valeur, 1e-5), `${q} : ${m.id} vaut son financement`);
      }
      assert.ok(!g.links.some(l => g.nodes[l.a].kind === 'financeur' && blocs.includes(l.b)), 'plus de flux direct');
    }
  }
  // les honoraires en plus du tarif, propres aux cliniques ; les consultations externes, au secteur ex-DG ; les autres, communs
  const g = vue('entite=fam_etablissements&isoler=1&modes=1').graphe;
  const vers = m => g.links.filter(l => l.a === `mode.fam_etablissements.${m}`).map(l => l.b).sort();
  assert.deepEqual(vers('honoraires'), ['agg_es_priv']);
  for (const m of ['externes', 'non_connue']) assert.deepEqual(vers(m), ['agg_es_pub', 'agg_espic'], m);
  for (const m of ['sejours', 'en_sus', 'mixte', 'dotations']) assert.deepEqual(vers(m), ['agg_es_priv', 'agg_es_pub', 'agg_espic'], m);
  // mêmes noms, mêmes définitions et mêmes montants dans la CSBM et dans le périmètre « Établissements » (version 0.91)
  const E = modele.ETABLISSEMENTS;
  for (const id of E.ids().filter(x => E.noeud(x).genre === 'regle')) {
    const x = MO.mode('mode.fam_etablissements.' + E.noeud(id).cle), y = E.noeud(id);
    assert.deepEqual([x.libelle, x.court, x.description], [y.libelle, y.court, y.definition], id);
    for (const an of Object.keys(modele.YEARS)) assert.ok(proche(MO.modesAnnee('fam_etablissements', an).find(m => m.id === x.id).valeur, E.valeurDe(id, +an)), `${id}, ${an}`);
  }
});

test('navigation et adresse : proposés sur la famille et les hôpitaux publics, un mode s’ouvre dans leur zoom', () => {
  const e = lireEtat('entite=fam_etablissements', modele);
  assert.ok(modesProposes(modele, 'fam_etablissements', 'csbm') && modesProposes(modele, 'agg_es_pub', 'csbm'));
  assert.ok(!modesProposes(modele, 'fam_ville', 'csbm') && !modesProposes(modele, 'fam_etablissements', 'ondam'));
  assert.equal(cibleModes(modele, e), 'fam_etablissements');
  const z = { ...e, ...etatModes(modele, e, 'fam_etablissements') };
  assert.equal(ecrireEtat(z, modele), 'entite=fam_etablissements&isoler=1&modes=1');
  const m = lireEtat('entite=mode.fam_etablissements.dotations', modele);
  assert.ok(m.isoler && m.modes);
  const g = vue('entite=mode.fam_etablissements.dotations').graphe;
  assert.ok(proche(g.total, somme(MO.modesAnnee('fam_etablissements', modele.DEFAULT_YEAR).find(x => x.cle === 'dotations').financement), 1e-5));
});
