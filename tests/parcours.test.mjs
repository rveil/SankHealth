// Lectures guidées (démo et questions d'« Explorer ») : structure, aucun
// chiffre en dur, gabarits résolus pour chaque année, états valides (liens).

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout, ANNEES } from './aides.mjs';
import { variablesParcours, texteEtape, etatEtape } from '../src/parcours.js';
import { etatParDefaut, ecrireEtat, lireEtat } from '../src/etat.js';
import { grapheDeLaVue } from '../src/vue.js';
import { gabarit } from '../src/donnees.js';
import { fmt } from '../src/format.js';

const { donnees, modele } = await chargerTout();
const P = donnees.parcours.parcours;
const IDS = P.map(p => p.id);

test('une démo de six à huit étapes, et des questions d’une étape', () => {
  assert.equal(IDS[0], 'demo');
  assert.equal(new Set(IDS).size, IDS.length, 'identifiants distincts');
  const demos = P.filter(p => p.type === 'demo'), questions = P.filter(p => p.type === 'question');
  assert.equal(demos.length, 1);
  assert.equal(demos.length + questions.length, P.length, 'chaque lecture est la démo ou une question');
  assert.ok(demos[0].etapes.length >= 6 && demos[0].etapes.length <= 8, `démo : ${demos[0].etapes.length} étapes`);
  assert.deepEqual(demos[0].etapes[0].etat, {}, 'la démo part de la vue par défaut');
  assert.deepEqual(demos[0].etapes[demos[0].etapes.length - 1].etat, {}, 'et y revient');
  assert.ok(questions.length >= 6, `${questions.length} questions`);
  for (const p of P) assert.ok(p.titre && p.resume, p.id);
  for (const q of questions) {
    assert.equal(q.etapes.length, 1, q.id);
    assert.match(q.id, /^[a-z-]+$/, q.id);
    assert.match(q.titre, /\?$/, `${q.id} : une question`);
    assert.notDeepEqual(q.etapes[0].etat, {}, `${q.id} : la question ouvre une vue qui lui est propre`);
  }
  // les anciens parcours par profil de lecteur ne sont plus des lectures
  for (const ancien of ['decideur', 'professionnel', 'grand_public']) assert.ok(!IDS.includes(ancien), ancien);
});

test('aucun chiffre en dur dans les textes des parcours', () => {
  for (const p of P) for (const e of [p.titre, p.resume, ...p.etapes.flatMap(x => [x.titre, x.texte])]) {
    assert.doesNotMatch(e.replace(/\{\w+\}/g, ''), /\d/, `${p.id} : « ${e.slice(0, 60)}… »`);
  }
});

test('chaque gabarit est résolu, pour chaque année', () => {
  for (const y of ANNEES) {
    const v = variablesParcours(modele, donnees, y);
    for (const p of P) for (const e of p.etapes) {
      const t = texteEtape(e, v);
      assert.ok(t, `${y} ${p.id} « ${e.titre} » : variable manquante (${(e.texte.match(/\{\w+\}/g) || []).filter(x => !(x.slice(1, -1) in v))})`);
      assert.doesNotMatch(gabarit(e.titre, v), /\{\w+\}/);
      assert.match(t, /Md€|€|%/, 'un ordre de grandeur est cité');
    }
  }
});

test('chaque étape est un état valide de l’outil : lien restauré à l’identique, vue non vide', () => {
  const E = etatParDefaut(modele);
  for (const p of P) p.etapes.forEach((e, i) => {
    const s = etatEtape(modele, p, i, E);
    const relu = lireEtat(ecrireEtat(s, modele), modele, IDS);
    assert.deepEqual(relu, s, `${p.id} étape ${i + 1}`);
    const v = grapheDeLaVue(modele, s);
    assert.ok(v.graphe.links.length > 0, `${p.id} étape ${i + 1} : vue non vide`);
    if (s.entite && !s.entite.startsWith('perimetre.')) assert.ok(v.base.nodes[s.entite], `${p.id} étape ${i + 1} : entité affichée`);
  });
});

test('les montants cités sont ceux des données', () => {
  const y = modele.DEFAULT_YEAR, v = variablesParcours(modele, donnees, y);
  const Y = modele.YEARS[y];
  assert.equal(v.csbm, fmt(Y.csbm));
  assert.equal(v.ondam, fmt(Y.ondam));
  assert.match(v.menages_part, /^\d+,\d\s%$/);
});
