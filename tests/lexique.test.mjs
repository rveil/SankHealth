// Lexique unique (data/lexique.json, version 0.80) : un nom long, un nom court,
// des formes grammaticales et des synonymes par entité nommée du site. Ces tests
// refusent un ancien nom hors des écarts déclarés, vérifient que les données
// reprennent le lexique et que la recherche en profite.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chargerTout, lireJson, lireTexte, RACINE } from './aides.mjs';
import { indexDesEntites, rechercher } from '../src/index-entites.js';

const LEXIQUE = lireJson('data/lexique.json');
const ENTITES = LEXIQUE.entites;
const { donnees, modele } = await chargerTout();

// Fichiers lus : données, code, outils qui produisent les données, pages (hors historique des versions).
const parcourir = d => fs.readdirSync(path.join(RACINE, d), { withFileTypes: true })
  .flatMap(e => (e.isDirectory() ? parcourir(path.join(d, e.name)) : [path.join(d, e.name)]));
const FICHIERS = [
  ...fs.readdirSync(path.join(RACINE, 'data')).filter(f => f.endsWith('.json') && f !== 'lexique.json').map(f => 'data/' + f),
  ...parcourir('src').filter(f => f.endsWith('.js')),
  ...fs.readdirSync(path.join(RACINE, 'outils')).filter(f => f.endsWith('.mjs')).map(f => 'outils/' + f),
  ...fs.readdirSync(RACINE).filter(f => f.endsWith('.html') && f !== 'versions.html'),
].map(f => f.split(path.sep).join('/'));
const TEXTES = Object.fromEntries(FICHIERS.map(f => [f, lireTexte(f)]));
const echapper = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// champs de nom des données (comparés sans casse)
const CHAMPS_NOM = new Set(['libelle', 'court', 'titre', 'nom', 'intitule']);

test('lexique : structure, identifiants uniques, noms et formes renseignés', () => {
  assert.equal(typeof LEXIQUE.description, 'string');
  const vus = new Set();
  for (const e of ENTITES) {
    assert.ok(Array.isArray(e.ids) && e.ids.length, JSON.stringify(e));
    for (const id of e.ids) { assert.ok(!vus.has(id), `identifiant en double : ${id}`); vus.add(id); }
    assert.ok(typeof e.long === 'string' && e.long.trim() === e.long && e.long.length > 2, `${e.ids[0]} : nom long`);
    if ('court' in e) assert.ok(e.court.length < e.long.length, `${e.ids[0]} : nom court plus court que le long`);
    assert.ok(e.formes && e.formes.de && e.formes.le, `${e.ids[0]} : formes « de » et « le »`);
    for (const t of e.synonymes || []) assert.ok(typeof t === 'string' && t.trim() === t && t, `${e.ids[0]} : synonyme « ${t} »`);
    for (const a of e.anciens || []) assert.ok(![e.long, e.court].includes(a), `${e.ids[0]} : ancien nom égal au nom actuel`);
    for (const x of e.ecarts_connus || []) assert.ok(x.fichier && x.forme && x.motif, `${e.ids[0]} : écart connu incomplet`);
    if (e.formes_courtes_proposees) assert.ok(e.formes_courtes_proposees.de && e.formes_courtes_proposees.le, `${e.ids[0]} : formes courtes proposées`);
  }
});

test('lexique : les données reprennent exactement le nom long et le nom court', () => {
  const C = donnees.consommation;
  // familles d'offreurs (version 0.80) : data/nomenclature.json, « familles_offreurs »
  const sources = [...C.financeurs, ...C.regroupements_offreurs, ...C.offreurs, ...((donnees.nomenclature.familles_offreurs || {}).familles || [])];
  for (const e of ENTITES) for (const id of e.ids.filter(i => !i.includes('.'))) {
    const s = sources.find(x => x.id === id);
    assert.ok(s, `${id} absent de data/consommation.json`);
    assert.equal(s.libelle, e.long, `${id} : nom long`);
    assert.equal(s.court || s.libelle, e.court || e.long, `${id} : nom court`);
  }
  // catégories de la légende (data/nomenclature.json), sauf écart déclaré
  for (const e of ENTITES.filter(x => x.ids[0].startsWith('categorie.'))) {
    const cat = donnees.nomenclature.categories.find(c => c.id === e.ids[0].slice('categorie.'.length));
    assert.ok(cat, e.ids[0]);
    const toleree = (e.ecarts_connus || []).some(x => x.fichier === 'data/nomenclature.json' && x.forme === cat.libelle);
    if (!toleree) assert.equal(cat.libelle, e.long, e.ids[0]);
  }
});

test('lexique : aucun ancien nom hors des écarts déclarés (données, code, outils, pages)', () => {
  const fautes = [];
  for (const e of ENTITES) {
    const distincts = (e.distincts || []).map(d => d.toLowerCase());
    for (const f of FICHIERS) {
      let t = TEXTES[f];
      for (const x of (e.ecarts_connus || []).filter(x => x.fichier === f)) t = t.split(x.forme).join('');
      for (const a of e.anciens || []) {
        // nom cité : entre guillemets français, droits ou simples
        const cite = new RegExp(`«[\\s\\u00a0\\u202f]*${echapper(a)}[\\s\\u00a0\\u202f]*»|"${echapper(a)}"|'${echapper(a)}'`);
        if (cite.test(t)) fautes.push(`${f} : « ${a} » (${e.ids[0]})`);
      }
    }
    // champs de nom des données, sans casse, hors notions distinctes
    for (const f of FICHIERS.filter(x => x.startsWith('data/'))) {
      (function voir(v, cle) {
        if (Array.isArray(v)) return v.forEach(x => voir(x, cle));
        if (v && typeof v === 'object') return Object.entries(v).forEach(([k, x]) => voir(x, k));
        if (typeof v !== 'string' || !CHAMPS_NOM.has(cle)) return;
        if ((e.ecarts_connus || []).some(x => x.fichier === f && v.includes(x.forme))) return;
        let s = v.toLowerCase();
        for (const d of distincts) s = s.split(d).join('');
        for (const a of e.anciens || []) if (new RegExp(`(^|[^\\p{L}])${echapper(a.toLowerCase())}([^\\p{L}]|$)`, 'u').test(s)) fautes.push(`${f} : ${cle} « ${v} » (${e.ids[0]})`);
      })(lireJson(f), '');
    }
  }
  assert.deepEqual(fautes, [], 'ancien nom : employer le nom long ou court du lexique, ou déclarer l’écart dans data/lexique.json');
});

test('lexique : chaque écart connu est encore présent (sinon, le retirer de la liste)', () => {
  for (const e of ENTITES) for (const x of e.ecarts_connus || []) {
    assert.ok(fs.existsSync(path.join(RACINE, x.fichier)), x.fichier);
    assert.ok(lireTexte(x.fichier).includes(x.forme), `${e.ids[0]} : « ${x.forme} » n’est plus dans ${x.fichier}`);
  }
});

test('lexique : formes des questions et synonymes appliqués au chargement', () => {
  const R = donnees.recherche;
  for (const e of ENTITES) for (const id of e.ids.filter(i => !i.includes('.'))) {
    assert.deepEqual(R.noms_questions[id], e.formes, `${id} : formes`);
    for (const [per, f] of Object.entries(e.formes_par_perimetre || {})) assert.deepEqual(R.noms_questions[`${id}@${per}`], f, `${id}@${per}`);
  }
  // synonymes : portés par l'une au moins des identifiants de l'entité (bloc ou offreur jumeau)
  for (const e of ENTITES) {
    const ids = e.ids.filter(i => !i.includes('.'));
    const termes = new Set(R.synonymes.filter(s => [].concat(s.entites).some(x => ids.includes(x))).flatMap(s => s.termes));
    for (const t of e.synonymes || []) assert.ok(termes.has(t), `${ids[0]} : synonyme « ${t} »`);
  }
  // les termes ne sont pas ajoutés deux fois
  const brut = lireJson('data/recherche.json');
  assert.ok(R.synonymes.length >= brut.synonymes.length);
  for (const s of R.synonymes.filter(x => x.lexique)) for (const t of s.termes) {
    const deja = brut.synonymes.filter(b => [].concat(b.entites).some(id => s.entites.includes(id))).flatMap(b => b.termes);
    assert.ok(!deja.includes(t), `« ${t} » déjà dans data/recherche.json`);
  }
});

test('lexique : la recherche « cliniques privées » propose le bloc du diagramme en premier', () => {
  const annee = Number(donnees.agregats.annee_par_defaut);
  const index = indexDesEntites(modele, donnees, annee);
  for (const q of ['cliniques privées', 'clinique privée', 'hospitalisation privée', 'ex-OQN']) {
    const r = rechercher(index, q);
    assert.ok(r.length, q);
    assert.ok(['agg_es_priv', 'cliniques'].includes(r[0].id), `${q} : ${r.slice(0, 3).map(x => x.id).join(', ')}`);
  }
});
