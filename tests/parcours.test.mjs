// Lectures guidées (démo et questions d'« Explorer ») : structure, aucun
// chiffre en dur, gabarits résolus pour chaque année, états valides (liens).

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout, ANNEES, sansGabarit } from './aides.mjs';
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

test('une démo générale de huit étapes, des parcours thématiques, des questions d’une étape rangées par thème', () => {
  assert.equal(IDS[0], 'demo');
  assert.equal(new Set(IDS).size, IDS.length, 'identifiants distincts');
  const demos = P.filter(p => p.type === 'demo'), parcours = P.filter(p => p.type === 'parcours'), questions = P.filter(p => p.type === 'question');
  assert.equal(demos.length, 1);
  assert.equal(demos.length + parcours.length + questions.length, P.length, 'chaque lecture est la démo, un parcours ou une question');
  assert.equal(demos[0].etapes.length, 13, `démo : ${demos[0].etapes.length} étapes`);
  assert.equal(demos[0].titre, 'Démo générale');
  assert.deepEqual(demos[0].etapes[0].etat, {}, 'la démo part de la vue par défaut');
  assert.deepEqual(demos[0].etapes[demos[0].etapes.length - 1].etat, {}, 'et y revient');
  // parcours thématiques (version 0.56.0) : les deux parcours existants gardent leur identifiant (anciens liens)
  assert.deepEqual(parcours.map(p => p.id), ['parcours-ondam', 'parcours-negociation-medecins', 'parcours-hopital', 'parcours-pathologies', 'parcours-destinations', 'parcours-fonctionnalites']);
  for (const p of parcours) {
    assert.ok(p.etapes.length >= 3 && p.etapes.length <= 8, `${p.id} : ${p.etapes.length} étapes`);
    assert.ok(p.formulations && p.formulations.length >= 3, `${p.id} : formulations`);
  }
  // seul le parcours des fonctionnalités désigne des commandes (halo), comme la démo
  for (const p of parcours) for (const e of p.etapes) assert.equal(!!e.cible, p.id === 'parcours-fonctionnalites', `${p.id} « ${e.titre} » : halo`);
  // thèmes des questions
  const themes = donnees.parcours.themes.map(t => t.id);
  assert.equal(new Set(themes).size, themes.length);
  for (const q of questions) assert.ok(themes.includes(q.theme), `${q.id} : thème « ${q.theme} »`);
  for (const t of themes) assert.ok(questions.some(q => q.theme === t), `thème « ${t} » sans question`);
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
  // seuls les noms des secteurs et la T2A comportent un chiffre
  assert.doesNotMatch(sansGabarit('secteur 1, secteur 2 Optam, T2A : {csbm}'), /\d/);
  assert.match(sansGabarit('secteur 12 ou 3 Md€'), /\d/);
  for (const p of P) for (const e of [p.titre, p.resume, ...(p.formulations || []), p.reponse || '', ...p.etapes.flatMap(x => [x.titre, x.texte, x.commande || '', x.saisie || ''])]) {
    assert.doesNotMatch(sansGabarit(e), /\d/, `${p.id} : « ${e.slice(0, 60)}… »`);
  }
});

test('chaque gabarit est résolu, pour chaque année', () => {
  for (const y of ANNEES) {
    const v = variablesParcours(modele, donnees, y);
    for (const p of P) for (const e of p.etapes) {
      const t = texteEtape(e, v);
      assert.ok(t, `${y} ${p.id} « ${e.titre} » : variable manquante (${(e.texte.match(/\{\w+\}/g) || []).filter(x => !(x.slice(1, -1) in v))})`);
      assert.doesNotMatch(gabarit(e.titre, v), /\{\w+\}/);
      // la page des cartes montre des personnes et des capacités, pas des montants (0.86)
      if (!e.etat.cartes) assert.match(t, /Md€|€|%/, 'un ordre de grandeur est cité');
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

// Étapes de la démo et du parcours des fonctionnalités : commande mise en
// évidence (« cible »), nommée dans un texte (« commande »).
test('démo et fonctionnalités : chaque étape désigne une commande connue et la nomme dans un texte', () => {
  const ids = identifiantsConnus(modele);
  for (const demo of P.filter(p => p.type === 'demo' || p.id === 'parcours-fonctionnalites')) for (const [i, e] of demo.etapes.entries()) {
    const nom = `${demo.id} étape ${i + 1} « ${e.titre} »`;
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

test('démo générale : treize vues (version 0.86) — du diagramme à la fiche, au zoom, aux périmètres, aux fenêtres « i », à la cartographie, à la recherche et au partage', () => {
  const demo = P.find(p => p.type === 'demo').etapes;
  assert.deepEqual(demo.map(e => e.cible), ['annees', 'couleur-amont', 'noeud:agg_es_pub', 'fiche-onglets', 'ariane', 'perimetre-ondam', 'info-rubriques', 'perimetre-pathologies', 'perimetre-professions', 'comparer', 'cartes-onglets', 'explorer-bouton', 'partager']);
  // « qui paie » zoome sur la Sécurité sociale, décomposée
  assert.equal(demo[1].etat.entite, 'secu');
  assert.ok(demo[1].etat.isoler && demo[1].etat.detailler);
  // l'ONDAM vient tôt (quatrième vue), avec ses écarts et un renvoi vers la page qui les explique
  // zoom sur les médecins libéraux, décomposés
  assert.equal(demo[4].etat.entite, 'agg_med');
  assert.ok(demo[4].etat.isoler && demo[4].etat.detailler);
  assert.equal(demo[5].etat.perimetre, 'ondam');
  assert.ok(demo[5].liens.some(l => l.href === 'ecarts.html'));
  assert.match(demo[5].texte, /Écarts et incohérences/);
  assert.equal(demo[6].etat.panneau, 'info-ondam');
  assert.equal(demo[7].etat.perimetre, 'pathologies');
  assert.equal(demo[8].etat.perimetre, 'professions');
  assert.ok(demo[9].etat.comparer, 'comparaison d’années');
  assert.equal(demo[10].etat.cartes, 'professions');
  // dernière étape : « Partager », « Écarts et incohérences », « Sources et méthodes », Guide ; renvoi vers « Explorer » et « Parcours »
  assert.deepEqual(demo[12].liens.map(l => l.href), ['ecarts.html', 'sources-et-methodes.html', 'guide.html']);
  assert.match(demo[12].texte, /«\sExplorer\s»/);
  assert.match(demo[12].texte, /«\sThèmes\s»/); // bouton des parcours thématiques (« Thématiques » jusqu'à la version 0.83)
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
      assert.doesNotMatch(sansGabarit(e.texte), /\d/, `${p.id} étape ${i + 1}`);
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

// Compatibilité (version 0.56.0) : les adresses de la démo et des parcours
// existants ouvrent toujours l'équivalent ; « panneau=parcours » ouvre le choix.
test('compatibilité des adresses : ?demo, ?demo=N, parcours=demo, anciens profils, parcours existants', () => {
  const D = etatParDefaut(modele);
  const nDemo = P.find(p => p.id === 'demo').etapes.length;
  assert.deepEqual(lireEtat('?demo', modele, IDS), { ...D, parcours: 'demo', etape: 0 });
  assert.deepEqual(lireEtat('?parcours=demo', modele, IDS), { ...D, parcours: 'demo', etape: 0 });
  for (let n = 1; n <= nDemo; n++) {
    assert.deepEqual(lireEtat(`?demo=${n}`, modele, IDS), { ...D, parcours: 'demo', etape: n - 1 }, `?demo=${n}`);
    assert.deepEqual(lireEtat(`?parcours=demo&etape=${n}`, modele, IDS), { ...D, parcours: 'demo', etape: n - 1 });
  }
  for (const ancien of ['decideur', 'professionnel', 'grand_public']) assert.equal(lireEtat(`?parcours=${ancien}&etape=2`, modele, IDS).parcours, 'demo', ancien);
  for (const id of ['parcours-ondam', 'parcours-negociation-medecins']) {
    const p = P.find(x => x.id === id);
    assert.ok(p && p.type === 'parcours', `${id} existe toujours`);
    for (let n = 1; n <= p.etapes.length; n++) assert.deepEqual(lireEtat(`?parcours=${id}&etape=${n}`, modele, IDS), { ...D, parcours: id, etape: n - 1 });
  }
  assert.equal(lireEtat('?panneau=parcours', modele, IDS).panneau, 'parcours');
});
