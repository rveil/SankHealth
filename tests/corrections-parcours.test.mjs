// Corrections issues du contrôle des parcours (docs/controles/2026-12-11-parcours.md) :
// année de départ, textes de la démo et du parcours ONDAM, gouvernance de la DCSi,
// fil d'Ariane, recherche de phrases, quatre questions nouvelles.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout, ANNEES } from './aides.mjs';
import { variablesParcours, texteEtape, reponseQuestion } from '../src/parcours.js';
import { rechercherQuestions } from '../src/questions.js';
import { cheminAffiche } from '../src/navigation.js';
import { etatParDefaut } from '../src/etat.js';
import { grapheDeLaVue } from '../src/vue.js';
import { fmt, pct, fmtEuros, pctEcart } from '../src/format.js';
import { SAUT, demarrer, ouvrir } from './navigateur.mjs';

const { donnees, modele } = await chargerTout();
const LECTURES = donnees.parcours.parcours;
const lecture = id => LECTURES.find(p => p.id === id);
const DEBUT = Math.min(...ANNEES);
const vars = y => variablesParcours(modele, donnees, y);
const agr = donnees.agregats.annees;

test('année de départ : aucune comparaison de l’année avec elle-même, les autres années comparent', () => {
  const cas = [
    ['demo', e => e.cible === 'comparer'], ['parcours-ondam', e => e.titre === 'Évolution'], ['evolution', () => true],
  ];
  for (const y of ANNEES) {
    for (const [id, choix] of cas) {
      const p = lecture(id), etape = p.etapes.find(choix);
      const t = texteEtape(etape, vars(y));
      assert.ok(t, `${y} ${id}`);
      if (y === DEBUT) { assert.doesNotMatch(t, /Entre \d{4} et \d{4}/, `${id} : pas de comparaison avec soi-même`); assert.match(t, /année de départ/); }
      else assert.match(t, new RegExp(`Entre ${DEBUT} et ${y}`), `${y} ${id}`);
    }
    const r = reponseQuestion(lecture('evolution'), vars(y));
    assert.equal(/année de départ/.test(r), y === DEBUT, `${y} réponse de la question « évolution »`);
  }
});

test('démo : « Qui est payé » ne rattache pas aux trois blocs cités les totaux de la colonne des destinations', () => {
  const e = lecture('demo').etapes.find(x => x.cible === 'noeud:agg_es_pub');
  assert.doesNotMatch(e.texte, /ces montants deviennent/);
  assert.match(e.texte, /Sur l’ensemble de la CSBM/);
  // les montants cités sont bien les totaux de colonne
  for (const y of ANNEES) {
    const g = modele.buildGraph(y, { perimetre: 'csbm' }), v = vars(y);
    assert.equal(v.salaires, fmt(g.nodes.agg_salaires.value));
    assert.equal(v.revenus, fmt(g.nodes.agg_revenus.value));
    assert.equal(v.biens, fmt(g.nodes.agg_biens_dest.value));
  }
});

test('démo : les six cases qui changent de périmètre sont citées', () => {
  const e = lecture('demo').etapes.find(x => x.cible === 'perimetre-ondam');
  assert.match(e.commande, /six cases/);
  for (const p of ['CSBM', 'ONDAM', 'DCSi', 'Pathologies', 'Professionnels', 'Établissements']) assert.ok(e.commande.includes(p), p);
  // la vue Pathologies a son étape (démo générale, version 0.56.0)
  assert.ok(lecture('demo').etapes.some(x => x.etat.perimetre === 'pathologies' && /Pathologies/.test(x.commande)));
});

test('parcours ONDAM, étape 2 : écarts avec la CSBM sans nom ni sens propres à une année', () => {
  const e = lecture('parcours-ondam').etapes[1];
  assert.equal(e.titre, 'Les écarts avec la CSBM');
  assert.doesNotMatch(e.texte, /déficit hospitalier/);
  assert.match(e.texte, /sens et le nom changent selon l’année/);
});

test('DCSi : la réponse cite soins de longue durée, prévention et gouvernance, dont la somme avec la CSBM fait la DCSi', () => {
  for (const y of ANNEES) {
    const v = vars(y), r = reponseQuestion(lecture('au-dela-des-soins'), v);
    for (const k of ['sld', 'prevention', 'gouvernance']) assert.ok(r.includes(v[k]), `${y} ${k}`);
    // recalcul depuis les données : DCSi − CSBM = somme des trois postes hors CSBM
    const postes = donnees.consommation.postes_hors_csbm.filter(p => ['sld', 'prevention', 'gestion'].includes(p.id));
    const somme = postes.reduce((s, p) => s + Object.values(p.financement.par_annee[y]).reduce((a, b) => a + b, 0), 0);
    assert.ok(Math.abs(agr[y].dcsi.valeur - agr[y].csbm.valeur - somme) < 1e-6, `${y} : DCSi = CSBM + sld + prévention + gouvernance`);
    assert.equal(v.gouvernance, fmt(postes.find(p => p.id === 'gestion').financement.par_annee[y] && Object.values(postes.find(p => p.id === 'gestion').financement.par_annee[y]).reduce((a, b) => a + b, 0)));
  }
});

test('fil d’Ariane : libellé lisible d’un écart de l’ONDAM, libellés de la vue ONDAM', () => {
  for (const y of ANNEES) {
    const g = modele.buildGraph(y, { perimetre: 'ondam' });
    const ecart = Object.values(g.nodes).filter(n => n.kind === 'ecart');
    assert.ok(ecart.length >= 2);
    for (const n of ecart) {
      const c = cheminAffiche(modele, n.id, g, 'ondam');
      assert.equal(c[c.length - 1].libelle, n.label, `${y} ${n.id}`);
      assert.doesNotMatch(c[c.length - 1].libelle, /^ecart_/);
    }
    assert.equal(cheminAffiche(modele, 'secu', g, 'ondam')[0].libelle, g.nodes.secu.label);
    // familles d'offreurs (version 0.80.0) : le bloc suit sa famille
    assert.equal(cheminAffiche(modele, 'agg_es_pub', g, 'ondam').slice(-1)[0].libelle, g.nodes.agg_es_pub.label);
  }
  // CSBM : la hiérarchie garde ses libellés
  const g = modele.buildGraph(modele.DEFAULT_YEAR, { perimetre: 'csbm' });
  assert.equal(cheminAffiche(modele, 'secu', g, 'csbm')[0].libelle, 'Sécurité sociale, État et collectivités');
  assert.deepEqual(cheminAffiche(modele, null, g, 'csbm'), []);
});

test('recherche de phrases : singulier et pluriel, mot de plus, nombre ignoré ; pas de faux positif', () => {
  const Q = LECTURES.filter(p => p.type !== 'demo');
  const id = t => (rechercherQuestions(Q, t, 1)[0] || {}).question;
  const trouve = (t, attendu) => assert.equal((id(t) || {}).id, attendu, `« ${t} »`);
  trouve('dépenses de santé par habitant', 'depense-totale');
  trouve('combien coûte la santé en France', 'depense-totale');
  assert.ok(rechercherQuestions(Q, 'ONDAM 2025', 3).some(x => x.question.id === 'csbm-ondam'), 'le nombre est ignoré');
  trouve('qui paie les cliniques ?', 'cliniques-privees');
  trouve('les mutuelles remboursent combien ?', 'complementaires');
  trouve('honoraires des généralistes', 'generalistes');
  trouve('que paie la Cnam ?', 'finance-securite-sociale');
  for (const t of ['combien coûtent les dentistes', 'salaire des infirmières', 'xyzzy', '2025', 'les de qui ?']) assert.deepEqual(rechercherQuestions(Q, t), [], `« ${t} » : rien`);
  // une formulation entière garde la première place
  for (const p of Q) for (const f of p.formulations) assert.equal(rechercherQuestions(Q, f, 1)[0].question.id, p.id, f);
});

test('questions nouvelles : montants recalculés depuis les données, pour chaque année', () => {
  const pop = y => donnees.perspective.population.par_annee[y].france;
  const pib = y => donnees.perspective.pib.par_annee[y].france;
  const somme = (offreurs, y) => offreurs.reduce((s, o) => s + Object.values(o.financement.par_annee[y]).reduce((a, b) => a + b, 0), 0);
  const parRegroupement = r => donnees.consommation.offreurs.filter(o => o.regroupement === r);
  const secuEtat = (os, y) => os.reduce((s, o) => s + o.financement.par_annee[y].amo + o.financement.par_annee[y].etat, 0);
  for (const y of ANNEES) {
    const v = vars(y), A = agr[y];
    // prise en charge par offreur (somme brute des offreurs de chaque regroupement)
    for (const [nom, r] of [['hop_pub', 'agg_es_pub'], ['cliniques', 'agg_es_priv'], ['med', 'agg_med'], ['pharma', 'agg_pharma'], ['paramed', 'agg_paramed'], ['optique', 'agg_biens']]) {
      const os = parcoursRegroupement(r);
      assert.equal(v['pec_' + nom], pct(secuEtat(os, y), somme(os, y)), `${y} pec_${nom}`);
    }
    function parcoursRegroupement(r) { return parRegroupement(r); }
    // reste à charge par habitant
    const men = y2 => agr[y2].financement_csbm.valeurs.menages;
    assert.equal(v.rac_hab, fmtEuros(men(y) * 1e9 / (pop(y) * 1e6)), `${y} rac_hab`);
    assert.equal(v.rac_hab_debut, fmtEuros(men(DEBUT) * 1e9 / (pop(DEBUT) * 1e6)));
    assert.equal(v.menages_part_debut, pct(men(DEBUT), agr[DEBUT].csbm.valeur));
    // PIB
    assert.equal(v.csbm_pib, pct(A.csbm.valeur, pib(y)));
    assert.equal(v.ondam_pib, pct(A.ondam.valeur, pib(y)));
    assert.equal(v.dcsi_pib, pct(A.dcsi.valeur, pib(y)));
    // IJ
    assert.equal(v.ij_so_ville_part, pct(A.ij.valeur, A.ondam_sous_objectifs.valeurs.so_ville));
    assert.equal(v.ij_evol, pctEcart(A.ij.valeur / agr[DEBUT].ij.valeur - 1));
    for (const id of ['prise-en-charge-offreurs', 'reste-a-charge-habitant', 'poids-pib', 'ij-soins-de-ville']) {
      const q = lecture(id);
      assert.ok(q, id);
      const r = reponseQuestion(q, v);
      assert.ok(r, `${y} ${id}`);
      assert.doesNotMatch(r, /\{/);
      if (y === DEBUT && q.reponse_si_debut) assert.match(r, /année de départ/);
      if (y !== DEBUT) assert.doesNotMatch(r, /année de départ/);
      const e = q.etapes[0];
      assert.ok(texteEtape(e, v), `${y} ${id} : carte`);
    }
  }
});

test('questions nouvelles : retrouvées par leurs formulations et ouvrant une vue qui contient leur bloc', () => {
  const Q = LECTURES.filter(p => p.type !== 'demo');
  for (const id of ['prise-en-charge-offreurs', 'reste-a-charge-habitant', 'poids-pib', 'ij-soins-de-ville']) {
    const q = lecture(id);
    assert.ok(q.formulations.length >= 4);
    for (const f of q.formulations) assert.equal(rechercherQuestions(Q, f, 1)[0].question.id, id, f);
  }
});

test('navigateur : le fil d’Ariane de l’étape « écart » du parcours ONDAM nomme le bloc', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie', reducedMotion: 'reduce' });
    await page.goto(`${env.adresse}?perimetre=ondam&entite=ecart_ondam_so_ville_reste`);
    await page.locator('.hf-ariane').waitFor();
    const ariane = await page.locator('.hf-ariane').innerText();
    assert.match(ariane, /Soins de ville hors CSBM/);
    assert.doesNotMatch(ariane, /ecart_ondam/);
    await page.goto(`${env.adresse}?perimetre=ondam&entite=secu`);
    await page.locator('.hf-ariane').waitFor();
    assert.match(await page.locator('.hf-ariane').innerText(), /Régimes obligatoires d’assurance maladie/);
  } finally { await env.fermer(); }
});
