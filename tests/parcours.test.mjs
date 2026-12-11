// Lectures guidées (démo et questions d'« Explorer ») : structure, aucun
// chiffre en dur, gabarits résolus pour chaque année, états valides (liens).

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout, ANNEES } from './aides.mjs';
import { variablesParcours, texteEtape, etatEtape } from '../src/parcours.js';
import { etatParDefaut, ecrireEtat, lireEtat, identifiantsConnus } from '../src/etat.js';
import { cibleConnue, reperePour, OUVERTURES } from '../src/interface/reperes.js';
import { grapheDeLaVue } from '../src/vue.js';
import { gabarit } from '../src/donnees.js';
import { fmt } from '../src/format.js';

const { donnees, modele } = await chargerTout();
const P = donnees.parcours.parcours;
const IDS = P.map(p => p.id);

test('une démo de dix à douze étapes, et des questions d’une étape', () => {
  assert.equal(IDS[0], 'demo');
  assert.equal(new Set(IDS).size, IDS.length, 'identifiants distincts');
  const demos = P.filter(p => p.type === 'demo'), questions = P.filter(p => p.type === 'question');
  assert.equal(demos.length, 1);
  assert.equal(demos.length + questions.length, P.length, 'chaque lecture est la démo ou une question');
  assert.ok(demos[0].etapes.length >= 10 && demos[0].etapes.length <= 12, `démo : ${demos[0].etapes.length} étapes`);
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
  for (const p of P) for (const e of [p.titre, p.resume, ...(p.formulations || []), p.reponse || '', ...p.etapes.flatMap(x => [x.titre, x.texte, x.commande || '', x.saisie || ''])]) {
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
    if (s.entite && !s.entite.startsWith('perimetre.')) assert.ok(v.base.nodes[s.entite] || v.entite, `${p.id} étape ${i + 1} : entité affichée (ou représentée par ses descendants)`);
  });
});

test('les montants cités sont ceux des données', () => {
  const y = modele.DEFAULT_YEAR, v = variablesParcours(modele, donnees, y);
  const Y = modele.YEARS[y];
  assert.equal(v.csbm, fmt(Y.csbm));
  assert.equal(v.ondam, fmt(Y.ondam));
  // indemnités journalières : montant publié, et non valeur recalculée (0.36.0)
  for (const a of Object.keys(modele.YEARS)) assert.equal(variablesParcours(modele, donnees, +a).ij, fmt(modele.YEARS[a].enr.ij.valeur), `${a} : indemnités journalières`);
  assert.match(v.menages_part, /^\d+,\d\s%$/);
});

// Étapes de la démo : commande mise en évidence (« cible »), nommée dans un texte
// (« commande »), recherche d'exemple de l'étape « Explorer » (« saisie », « puis »).
test('démo : chaque étape désigne une commande connue et la nomme dans un texte', () => {
  const demo = P.find(p => p.type === 'demo');
  const ids = identifiantsConnus(modele);
  for (const [i, e] of demo.etapes.entries()) {
    const nom = `étape ${i + 1} « ${e.titre} »`;
    assert.ok(e.cible, `${nom} : commande désignée`);
    assert.ok(cibleConnue(e.cible), `${nom} : « ${e.cible} » absente de src/interface/reperes.js`);
    if (e.cible.startsWith('noeud:')) assert.ok(ids.has(e.cible.slice(6)), `${nom} : nœud inconnu`);
    // le texte de l'étape nomme la commande (lecteurs d'écran : pas de repère par l'animation seule)
    assert.ok(e.commande && e.commande.length > 20, `${nom} : commande nommée par le texte`);
    assert.doesNotMatch(e.commande, /\{|\d/, `${nom} : pas de chiffre dans la commande`);
    const r = reperePour(e.cible);
    assert.ok(r.sel || (r.dans && r.bouton), `${nom} : description de la commande`);
    if (r.ouvre) assert.ok(r.ouvre in OUVERTURES, `${nom} : volet ou menu inconnu`);
  }
  // les questions n'ont pas de halo
  for (const q of P.filter(p => p.type === 'question')) for (const e of q.etapes) assert.equal(e.cible, undefined, q.id);
});

test('démo : l’étape « Explorer » ouvre la fenêtre, saisit un exemple puis désigne la rubrique « Questions »', () => {
  const demo = P.find(p => p.type === 'demo');
  const saisies = demo.etapes.filter(e => e.saisie);
  assert.equal(saisies.length, 1, 'une seule étape saisit une recherche');
  const e = saisies[0];
  assert.equal(e.etat.panneau, 'explorer');
  assert.equal(e.cible, 'explorer-recherche');
  assert.equal(e.puis, 'explorer-questions');
  assert.ok(cibleConnue(e.puis));
  assert.match(e.saisie, /^[a-zé]+$/);
  assert.ok(demo.etapes.some(x => x.cible === 'fiche-zoomer' && x.etat.entite && !x.etat.panneau), 'une étape montre la fiche d’un bloc sélectionné');
  assert.ok(demo.etapes.filter(x => x.etat.isoler && x.etat.detailler).length >= 2, 'zoom sur une famille, puis sur un type (niveau 2)');
  for (const c of ['fiche-zoomer', 'entete-intermediaires', 'ariane']) assert.ok(demo.etapes.some(x => x.cible === c), `commande « ${c} » désignée`);
  assert.ok(demo.etapes.some(x => x.etat.comparer), 'comparaison d’années');
  assert.ok(demo.etapes.some(x => x.cible === 'partager'), '« Partager »');
  // seules les étapes de la démo peuvent ouvrir une fenêtre (« Explorer ») ; la fiche suit la sélection
  for (const x of demo.etapes) if (x.etat.panneau) assert.equal(x.etat.panneau, 'explorer', x.titre);
});
