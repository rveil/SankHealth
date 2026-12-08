// Non-régression du modèle : pour 3 années × 2 périmètres (CSBM, ONDAM) × 8
// combinaisons de détail, le graphe produit par le modèle (nœuds, liens,
// valeurs) est identique à celui du modèle d'origine, extrait du fichier
// empaqueté au commit 3cdb023.
//
// Lot 1 : la logique de la vue DCSi a changé volontairement. L'original
// projetait les postes hors CSBM avec la CSBM de l'année, puis recalait toute la
// colonne des financeurs sur la DCSi publiée, ce qui modifiait aussi les montants
// des offreurs de la CSBM ; le modèle lit désormais des montants par année et ne
// recale plus rien (un écart doit être affiché, pas absorbé). La vue DCSi n'est
// donc plus comparée à l'original ; les tests de totaux vérifient qu'elle égale
// la DCSi publiée sur les données servies. Les vues CSBM et ONDAM, dont la
// logique est inchangée, restent comparées.
//
// Version 0.36.0 : la vue ONDAM n'absorbe plus l'écart entre un sous-objectif et
// ses postes (indemnités journalières à leur montant publié, reste affiché à
// part). Sans les écarts (ecarts: false), elle reste identique à l'original ;
// avec les écarts, les montants des postes changent volontairement : la seconde
// comparaison ne porte plus que sur la CSBM (les tests de totaux vérifient la
// vue ONDAM sur les données servies).
//
// Deux comparaisons :
//   1. modèle sans les écarts de répartition (ecarts: false) = original ;
//   2. modèle complet, une fois retirés les nœuds et liens d'écart = original
//      (la correction des écarts ne fait qu'ajouter).
// Tolérance : 1e-9 Md€ (en pratique, les valeurs sont identiques au bit près).
//
// Le modèle est alimenté par les données de référence (tests/reference/donnees),
// copie figée des valeurs du prototype : ce test vérifie la logique de calcul,
// indépendamment de la correction des valeurs. Les lots 1 et 2 ont migré
// cette copie au nouveau schéma (séries par année, composantes sourcées)
// sans changer ses valeurs effectives (lot 1 : au nouveau schéma de données sans changer ses valeurs effectives
// (tests/reference/migrer-lot1.mjs).

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerReference, chargerOrigine, combinaisons, decrire, ANNEES_REFERENCE as ANNEES, DETAILS } from './aides.mjs';
import { computeGraph } from '../src/mise-en-page.js';
import { resoudreProfil } from '../src/modele.js';
import { extraireScripts, lireOrigineDepuisGit, COMMIT_ORIGINE } from '../outils/extraire-origine.mjs';
import { lireTexte } from './aides.mjs';

const TOL = 1e-9;
const { donnees, modele } = await chargerReference();
const { HF_DATA, HF_LAYOUT } = chargerOrigine();

const CHAMPS_NOEUD = ['id', 'label', 'kind', 'col', 'order', 'blockOrder', 'cat', 'group', 'so', 'finId', 'color', 'importPart'];
const CHAMPS_LIEN = ['a', 'b', 'financeur', 'group', 'kind'];

function sansEcarts(g) {
  const nodes = Object.fromEntries(Object.entries(g.nodes).filter(([, n]) => n.kind !== 'ecart'));
  return { ...g, nodes, links: g.links.filter(l => l.kind !== 'ecart') };
}

let ecartMax = 0;
function comparer(attendu, obtenu, contexte) {
  assert.equal(obtenu.total, attendu.total, `${contexte} : total`);
  assert.deepEqual(Object.keys(obtenu.nodes), Object.keys(attendu.nodes), `${contexte} : identifiants et ordre des nœuds`);
  for (const id of Object.keys(attendu.nodes)) {
    const a = attendu.nodes[id], o = obtenu.nodes[id];
    for (const c of CHAMPS_NOEUD) assert.equal(o[c], a[c], `${contexte} : nœud ${id}, champ ${c}`);
    const d = Math.abs(o.value - a.value);
    ecartMax = Math.max(ecartMax, d);
    assert.ok(d <= TOL, `${contexte} : nœud ${id}, valeur ${o.value} ≠ ${a.value}`);
  }
  assert.equal(obtenu.links.length, attendu.links.length, `${contexte} : nombre de liens`);
  attendu.links.forEach((a, i) => {
    const o = obtenu.links[i];
    for (const c of CHAMPS_LIEN) assert.equal(o[c], a[c], `${contexte} : lien ${i} (${a.a}>${a.b}), champ ${c}`);
    const d = Math.abs(o.value - a.value);
    ecartMax = Math.max(ecartMax, d);
    assert.ok(d <= TOL, `${contexte} : lien ${a.a}>${a.b}, valeur ${o.value} ≠ ${a.value}`);
  });
}

test('les fichiers de référence sont ceux du fichier empaqueté au commit ' + COMMIT_ORIGINE, t => {
  let html;
  try { html = lireOrigineDepuisGit(); } catch { t.skip(`commit ${COMMIT_ORIGINE} absent de l'historique local (clone partiel ?)`); return; }
  const { modele, miseEnPage } = extraireScripts(html);
  assert.equal(lireTexte('tests/reference/modele-origine.js'), modele);
  assert.equal(lireTexte('tests/reference/mise-en-page-origine.js'), miseEnPage);
});

test('le modèle d\'origine est bien chargé (74 liens en vue agrégée, 294 en vue détaillée)', () => {
  assert.equal(HF_DATA.buildGraph(2023, {}).links.length, 74);
  assert.equal(HF_DATA.buildGraph(2023, { detailFin: true, detailOff: true, detailDest: true }).links.length, 294);
});

test('profils d\'emploi recomposés identiques à ceux du code d\'origine', () => {
  const parId = {};
  for (const p of donnees.emploi.profils) for (const id of p.applique_a) parId[id] = resoudreProfil(p, donnees.emploi.blocs);
  for (const a of HF_DATA.ACTEURS) {
    const attendu = Object.entries(a.prof).filter(([, v]) => v !== 0);
    assert.deepEqual(Object.entries(parId[a.id] || {}), attendu, `profil de ${a.id}`);
  }
});

// Vues comparées à l'original : CSBM et ONDAM (voir l'en-tête).
const PERIMETRES_COMPARES = ['csbm', 'ondam'];

test('graphe sans écarts identique à l\'original (48 combinaisons)', () => {
  let n = 0;
  for (const c of combinaisons(ANNEES, PERIMETRES_COMPARES)) {
    comparer(HF_DATA.buildGraph(c.annee, c.opts), modele.buildGraph(c.annee, { ...c.opts, ecarts: false }), decrire(c));
    n++;
  }
  assert.equal(n, 48);
});

test('graphe avec écarts identique à l\'original, nœuds et liens d\'écart retirés (CSBM, 24 combinaisons)', () => {
  for (const c of combinaisons(ANNEES, ['csbm'])) comparer(HF_DATA.buildGraph(c.annee, c.opts), sansEcarts(modele.buildGraph(c.annee, c.opts)), decrire(c));
});

test('graphe détaillé de la CSBM (bandeau des importations) identique à l\'original', () => {
  for (const annee of ANNEES) {
    comparer(HF_DATA.buildBase(annee), modele.buildBase(annee, { ecarts: false }), `${annee} base`);
    let imports = 0;
    Object.values(HF_DATA.buildBase(annee).nodes).forEach(n => { if (n.kind === 'dest' && n.importPart) imports += n.value * n.importPart; });
    assert.ok(Math.abs(modele.importations(annee) - imports) <= TOL, `${annee} importations`);
  }
});

test('mise en page sans écarts identique à l\'original (positions, épaisseurs, accolades)', () => {
  const familles = modele.GROUPS;
  for (const [w, h] of [[1400, 720], [900, 520], [1920, 1000]]) {
    for (const perimetre of PERIMETRES_COMPARES) for (const d of DETAILS) {
      const opts = { perimetre, ...d };
      const dims = { w, h, padL: 118, padR: 322, padY: 26, nodeW: 13, gap: 5, groupGap: perimetre === 'ondam' ? 44 : 16 };
      const yOver = { secu: 40 };
      const a = HF_LAYOUT.computeGraph(2023, dims, yOver, opts);
      const o = computeGraph(modele.buildGraph(2023, { ...opts, ecarts: false }), dims, yOver, familles);
      const ctx = `${w}×${h} ${perimetre} ${JSON.stringify(d)}`;
      assert.equal(o.ky, a.ky, `${ctx} : échelle`);
      for (const id in a.nodes) for (const c of ['x', 'y', 'h', 'w']) assert.ok(Math.abs(o.nodes[id][c] - a.nodes[id][c]) <= TOL, `${ctx} : nœud ${id}.${c}`);
      a.links.forEach((l, i) => { for (const c of ['sx', 'sy', 'tx', 'ty', 'width']) assert.ok(Math.abs(o.links[i][c] - l[c]) <= TOL, `${ctx} : lien ${i}.${c}`); });
      // (copie JSON : les tableaux de l'original appartiennent à un autre contexte d'exécution)
      const acc = gs => JSON.parse(JSON.stringify(gs.map(g => [g.group, g.label, g.color, g.count])));
      assert.deepEqual(acc(o.groups), acc(a.groups), `${ctx} : accolades`);
      // positions des accolades : à l'arrondi de calcul près (les montants sont
      // désormais lus par année au lieu d'être projetés : écarts de l'ordre de 1e-13)
      a.groups.forEach((g, i) => { for (const c of ['y0', 'y1']) assert.ok(Math.abs(o.groups[i][c] - g[c]) <= TOL, `${ctx} : accolade ${i}.${c}`); });
    }
  }
});

test('écart maximal constaté', () => {
  assert.ok(ecartMax <= TOL);
  console.log(`  écart maximal entre le modèle et l'original : ${ecartMax} Md€`);
});
