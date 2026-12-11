// Lectures guidées (démo et questions d'« Explorer ») : structure, aucun
// chiffre en dur, gabarits résolus pour chaque année, états valides (liens).

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout, ANNEES } from './aides.mjs';
import { variablesParcours, texteEtape, etatEtape } from '../src/parcours.js';
import fs from 'node:fs';
import { etatParDefaut, ecrireEtat, lireEtat, identifiantsConnus } from '../src/etat.js';
import { cibleConnue, reperePour, OUVERTURES } from '../src/interface/reperes.js';
import { grapheDeLaVue } from '../src/vue.js';
import { gabarit } from '../src/donnees.js';
import { fmt } from '../src/format.js';

const { donnees, modele } = await chargerTout();
const P = donnees.parcours.parcours;
const IDS = P.map(p => p.id);

test('une démo de six étapes, des parcours de plusieurs étapes, des questions d’une étape', () => {
  assert.equal(IDS[0], 'demo');
  assert.equal(new Set(IDS).size, IDS.length, 'identifiants distincts');
  const demos = P.filter(p => p.type === 'demo'), parcours = P.filter(p => p.type === 'parcours'), questions = P.filter(p => p.type === 'question');
  assert.equal(demos.length, 1);
  assert.equal(demos.length + parcours.length + questions.length, P.length, 'chaque lecture est la démo, un parcours ou une question');
  assert.equal(demos[0].etapes.length, 6, `démo : ${demos[0].etapes.length} étapes`);
  assert.deepEqual(demos[0].etapes[0].etat, {}, 'la démo part de la vue par défaut');
  assert.deepEqual(demos[0].etapes[demos[0].etapes.length - 1].etat, {}, 'et y revient');
  // deux parcours ciblés pour un public interne : l'ONDAM, les médecins libéraux en négociation
  assert.deepEqual(parcours.map(p => p.id), ['parcours-ondam', 'parcours-negociation-medecins']);
  for (const p of parcours) {
    assert.ok(p.etapes.length >= 3 && p.etapes.length <= 6, `${p.id} : ${p.etapes.length} étapes`);
    assert.ok(p.formulations && p.formulations.length >= 3, `${p.id} : formulations`);
    for (const e of p.etapes) assert.equal(e.cible, undefined, `${p.id} : un parcours n’a pas de halo`);
  }
  assert.ok(questions.length >= 12, `${questions.length} questions`);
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
// (« commande »).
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
  // les questions et les parcours n'ont pas de halo
  for (const q of P.filter(p => p.type !== 'demo')) for (const e of q.etapes) assert.equal(e.cible, undefined, q.id);
});

test('démo : six vues — vue d’ensemble, qui paie (zoom sur la Sécurité sociale), qui est payé, ONDAM et écarts, comparaison, partage', () => {
  const demo = P.find(p => p.type === 'demo').etapes;
  assert.deepEqual(demo.map(e => e.cible), ['annees', 'couleur-amont', 'noeud:agg_es_pub', 'perimetre-ondam', 'comparer', 'partager']);
  // « qui paie » zoome sur la Sécurité sociale, décomposée
  assert.equal(demo[1].etat.entite, 'secu');
  assert.ok(demo[1].etat.isoler && demo[1].etat.detailler);
  // l'ONDAM vient tôt (quatrième vue), avec ses écarts et un renvoi vers la page qui les explique
  assert.equal(demo[3].etat.perimetre, 'ondam');
  assert.ok(demo[3].liens.some(l => l.href === 'ecarts.html'));
  assert.match(demo[3].texte, /Écarts et incohérences/);
  assert.ok(demo[4].etat.comparer, 'comparaison d’années');
  // dernière étape : « Partager », « Écarts et incohérences », « Sources et méthodes », Guide
  assert.deepEqual(demo[5].liens.map(l => l.href), ['ecarts.html', 'sources-et-methodes.html', 'guide.html']);
  // plus de mécanique d'interface dans la démo : elle est dans le Guide
  for (const e of demo) assert.doesNotMatch(e.texte, /Échap|fil d’Ariane|croix de/i, e.titre);
});

test('liens des étapes : pages du site qui existent', () => {
  for (const p of P) for (const e of p.etapes) for (const l of e.liens || []) {
    assert.match(l.href, /^[a-z-]+\.html$/, `${p.id} : ${l.href}`);
    assert.ok(fs.existsSync(new URL('../' + l.href, import.meta.url)), `${p.id} : ${l.href} existe`);
    assert.ok(l.texte && !/\d/.test(l.texte));
  }
});

test('parcours ciblés : textes sans chiffre écrit, gabarits résolus pour chaque année, vue valide à chaque étape', () => {
  const E = etatParDefaut(modele);
  for (const p of P.filter(x => x.type === 'parcours')) {
    for (const [i, e] of p.etapes.entries()) {
      assert.doesNotMatch(e.texte.replace(/\{\w+\}/g, ''), /\d/, `${p.id} étape ${i + 1}`);
      assert.match(e.texte, /\{\w+\}/, `${p.id} étape ${i + 1} : un montant tiré des données`);
      for (const y of ANNEES) {
        const t = texteEtape(e, variablesParcours(modele, donnees, y));
        assert.ok(t, `${y} ${p.id} « ${e.titre} » : variable manquante`);
      }
      const s = etatEtape(modele, p, i, E);
      assert.equal(s.parcours, p.id);
      assert.equal(s.etape, i);
      const v = grapheDeLaVue(modele, s);
      assert.ok(v.graphe.links.length > 0 && (!s.entite || v.base.nodes[s.entite] || v.entite), `${p.id} étape ${i + 1} : vue et bloc affichés`);
    }
  }
});

test('parcours de l’ONDAM : les montants cités sont ceux du graphe de la vue', () => {
  for (const y of ANNEES) {
    const v = variablesParcours(modele, donnees, y);
    const g = modele.buildGraph(y, { perimetre: 'ondam' });
    const Y = modele.YEARS[y];
    assert.equal(v.ondam, fmt(Y.ondam));
    const ville = Object.values(g.nodes).filter(n => n.so === 'so_ville').reduce((s, n) => s + n.value, 0);
    assert.equal(v.so_ville, fmt(ville), `${y} : sous-objectif des soins de ville = somme de ses postes dans la vue`);
    assert.equal(v.ecart_ville, fmt(g.nodes.ecart_ondam_so_ville_reste.value), `${y} : écart « soins de ville hors CSBM »`);
    assert.equal(v.ondam_debut, fmt(modele.YEARS[ANNEES[0]].ondam));
  }
  // négociation : financeurs des médecins = flux du graphe
  const y = modele.DEFAULT_YEAR, v = variablesParcours(modele, donnees, y), g = modele.buildGraph(y, { perimetre: 'csbm' });
  for (const f of ['secu', 'amc', 'menages']) assert.equal(v['med_' + f], fmt(g.links.find(l => l.a === f && l.b === 'agg_med').value), f);
});
