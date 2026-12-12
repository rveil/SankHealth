// Zoom sur une famille de destinations (Salaires, Revenus libéraux, Charges
// externes, Biens et importations, Prélèvements obligatoires, Amortissements
// et résultat) : comme une famille d'offreurs, elle se décompose en ses
// destinations (« detailler », CSBM seulement). Adresse, fil d'Ariane,
// comparaison d'années et export suivent.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout, lireJson, ANNEES } from './aides.mjs';
import { lireEtat, ecrireEtat, detaillable } from '../src/etat.js';
import { grapheDeLaVue } from '../src/vue.js';
import { comparer } from '../src/comparaison.js';
import { lignesCsv } from '../src/export-csv.js';
import { cheminDe } from '../src/navigation.js';
import { SAUT, demarrer, ouvrir, dessinAJour } from './navigateur.mjs';

const { donnees, modele: M } = await chargerTout();
const TOL = 1e-9;
const membresDe = agg => M.DESTINATIONS.filter(d => M.AGG_DEST.find(a => a.id === agg).group === d.group).map(d => d.id);

test('toutes les familles de destinations se décomposent au zoom, en CSBM seulement', () => {
  assert.equal(M.AGG_DEST.length, 6);
  for (const a of M.AGG_DEST) {
    assert.ok(membresDe(a.id).length > 1, `${a.id} : plusieurs destinations`);
    assert.equal(detaillable(M, a.id, 'csbm'), true, a.id);
    for (const p of ['ondam', 'dcsi']) assert.equal(detaillable(M, a.id, p), false, `${a.id} ${p}`);
  }
});

test('zoom : la famille cède la place à ses destinations, dont la somme égale la famille, chaque année', () => {
  for (const y of ANNEES) for (const a of M.AGG_DEST) {
    const e = lireEtat(`?annee=${y}&entite=${a.id}&isoler=1`, M);
    assert.equal(e.detailler, true, `${y} ${a.id} : décomposée d'office`);
    const v = grapheDeLaVue(M, e);
    const dest = Object.values(v.graphe.nodes).filter(n => n.col === 3);
    assert.ok(dest.length > 1, `${y} ${a.id} : plusieurs destinations`);
    assert.ok(dest.every(n => membresDe(a.id).includes(n.id)), `${y} ${a.id} : seulement les siennes`);
    assert.equal(v.graphe.nodes[a.id], undefined, 'la famille n’est plus un bloc');
    const ensemble = grapheDeLaVue(M, lireEtat(`?annee=${y}`, M)).graphe.nodes[a.id];
    const somme = dest.reduce((s, n) => s + n.value, 0);
    assert.ok(Math.abs(somme - ensemble.value) < 1e-6, `${y} ${a.id} : ${somme} au lieu de ${ensemble.value}`);
    // nœud de l'entité (fiche, fil d'Ariane) : la famille, avec son montant
    assert.equal(v.entite.label, a.label);
    assert.ok(Math.abs(v.entite.value - ensemble.value) < 1e-6);
    // entrées = sorties pour les offreurs du zoom
    const entre = {}, sort = {};
    for (const l of v.graphe.links) { sort[l.a] = (sort[l.a] || 0) + l.value; entre[l.b] = (entre[l.b] || 0) + l.value; }
    for (const n of dest) assert.ok(Math.abs(entre[n.id] - n.value) < 1e-6, `${y} ${n.id} : flux entrants`);
  }
});

test('hors CSBM, l’ancien comportement : pas de décomposition', () => {
  for (const p of ['ondam', 'dcsi']) {
    const e = lireEtat(`?perimetre=${p}&entite=agg_prelev&isoler=1`, M);
    assert.equal(e.detailler, false, p);
  }
});

test('adresse : le zoom se relit à l’identique, avec une destination sélectionnée', () => {
  const q = 'entite=agg_prelev&isoler=1&selection=cot_liberaux';
  const e = lireEtat('?' + q, M);
  assert.equal(e.detailler, true);
  assert.equal(e.selection, 'cot_liberaux');
  assert.deepEqual(lireEtat('?' + ecrireEtat(e, M), M), e, 'aller-retour de l’adresse');
  const v = grapheDeLaVue(M, e);
  assert.ok(v.graphe.nodes.cot_liberaux, 'la destination sélectionnée est un bloc du zoom');
  // vue « Détails » déjà active : même graphe
  const d = grapheDeLaVue(M, lireEtat('?detail=dest&' + q, M));
  assert.deepEqual(Object.keys(d.graphe.nodes).sort(), Object.keys(v.graphe.nodes).sort());
});

test('fil d’Ariane : famille › destination', () => {
  for (const a of M.AGG_DEST) for (const d of membresDe(a.id)) assert.deepEqual(cheminDe(M, d).map(c => c.id), [a.id, d]);
});

test('comparaison d’années et export : les destinations du zoom y figurent', () => {
  const e = lireEtat('?annee=2024&entite=agg_prelev&isoler=1&comparer=2021', M);
  assert.equal(e.comparer, 2021);
  const g = grapheDeLaVue(M, e).graphe;
  const c = comparer(M, g, e, e.comparer);
  for (const id of ['cot_employeurs', 'cot_liberaux', 'impots_production']) {
    assert.ok(c.noeuds[id], `comparaison : ${id}`);
    assert.ok(c.noeuds[id].ref > 0, `${id} : montant de référence`);
  }
  const lignes = lignesCsv({ graphe: g, modele: M, donnees, annee: 2024, perimetre: 'csbm', comparaison: c });
  const ids = lignes.filter(l => l[0] === 'Nœud').map(l => l[1]);
  for (const id of ['cot_employeurs', 'cot_liberaux', 'impots_production']) assert.ok(ids.includes(id), `export : ${id}`);
  assert.ok(!ids.includes('agg_prelev'));
});

// Montants des destinations au zoom d'une famille : affichés sous leur libellé
// quand la place le permet, sans déborder sur l'accolade de la famille.
test('navigateur : au zoom d’une famille, montant des destinations sous leur libellé, avant l’accolade', { skip: SAUT, timeout: 300000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [w, h] of [[1440, 900], [1024, 768], [768, 1024], [390, 844]]) {
      const { page, journal, contexte } = await ouvrir(env, { viewport: { width: w, height: h }, volet: 'replie', reducedMotion: 'reduce' });
      for (const agg of ['agg_prelev', 'agg_salaires', 'agg_autres']) {
        await page.goto(env.adresse + `?entite=${agg}&isoler=1`);
        await page.waitForSelector('[data-noeud]');
        await dessinAJour(page);
        const m = await page.evaluate(() => {
          const libelles = new Set([...document.querySelectorAll('[data-libelle-de]')].map(x => x.getAttribute('data-libelle-de')));
          // accolade de la famille : tracé sans remplissage, d'épaisseur 1,6
          const accolades = [...document.querySelectorAll('.hf-diagramme svg path[fill="none"][stroke-width="1.6"]')];
          const xAcc = Math.min(...accolades.map(x => x.getBBox().x), Infinity);
          const montants = [...document.querySelectorAll('[data-montant-de][data-col="3"]')];
          return {
            orphelins: [...document.querySelectorAll('[data-montant-de]')].map(x => x.getAttribute('data-montant-de')).filter(id => !libelles.has(id)),
            montants: montants.map(x => x.getAttribute('data-montant-de')),
            debord: montants.filter(x => { const b = x.getBBox(); return b.x + b.width > xAcc; }).map(x => x.getAttribute('data-montant-de')),
          };
        });
        assert.deepEqual(m.orphelins, [], `${w} px ${agg} : montant sans libellé`);
        assert.deepEqual(m.debord, [], `${w} px ${agg} : montant sur l’accolade`);
        if (w === 1440 && agg === 'agg_prelev') assert.deepEqual(m.montants.sort(), ['cot_employeurs', 'cot_liberaux', 'impots_production'], '1440 px : les trois montants');
      }
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    }
  } finally {
    await env.fermer();
  }
});
