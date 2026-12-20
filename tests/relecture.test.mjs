// Relecture des textes « à valider » (version 0.81) : document à jour des marques
// du site, modifications à l'endroit exact, application du document rempli.
// Le site n'a presque plus de marques une fois les passages validés : les essais
// d'application portent sur une copie du site où l'on pose des marques de chaque type.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { RACINE, lireTexte } from './aides.mjs';
import { extraireMarques, genererDocument, lireDocument, appliquerRelecture, analyserJson, noeudA, retirerPropriete, remplacerChaine, DOCUMENT } from '../outils/relecture.mjs';

const MARQUES = extraireMarques(RACINE);
const cle = id => JSON.stringify(id);

test('relecture : le document recense toutes les marques du site, avec leur texte actuel', () => {
  const doc = lireDocument(lireTexte(DOCUMENT));
  const parCle = new Map(doc.map(p => [p.cle, p]));
  for (const m of MARQUES) {
    const p = parCle.get(cle(m.id));
    assert.ok(p, `${m.fichier} › ${(m.chemin || []).join('.')} (${m.marque}) : absent du document, lancer node outils/relecture.mjs --ecrire`);
    assert.deepEqual(p.champs.map(c => [c.champ, c.original]), m.champs.map(c => [c.champ, c.texte]), `${cle(m.id)} : texte changé, régénérer le document`);
  }
  // un passage du document sans marque dans le site doit avoir été validé (et appliqué)
  const actuelles = new Set(MARQUES.map(m => cle(m.id)));
  for (const p of doc) if (!actuelles.has(p.cle)) assert.ok(p.valide, `${p.cle} : marque disparue sans validation`);
  // numérotation continue, une case par passage
  const md = lireTexte(DOCUMENT);
  const numeros = [...md.matchAll(/^### (\d+)\. /gm)].map(m => +m[1]);
  assert.deepEqual(numeros, numeros.map((_, i) => i + 1));
  assert.equal((md.match(/^- \[[ xX]\] validé$/gm) || []).length, doc.length);
});

test('relecture : chaque type de marque est recensé (données, pages, notes provisoires)', () => {
  const d = copie();
  try {
    const marques = extraireMarques(d);
    const types = new Set(marques.map(m => m.marque));
    for (const t of ['a_valider', 'libelle_a_valider', 'sous_titre_a_valider', 'data-a-valider', 'note-provisoire']) assert.ok(types.has(t), t);
    for (const m of marques) if (m.marque !== 'note-provisoire') assert.ok(m.champs.length || m.marque === 'a_valider', `${cle(m.id)} : aucun texte`);
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
});

test('JSON avec positions : retrait d’une clé et remplacement d’un texte sans toucher au reste', () => {
  const t = '{\n  "a": {"x": 1, "a_valider": true, "texte": "Avant"},\n  "b": [ {"a_valider": true, "y": "z"} ],\n  "c": {"seul": true}\n}\n';
  assert.equal(noeudA(analyserJson(t), ['a', 'texte']).valeur, 'Avant');
  assert.equal(retirerPropriete(t, ['a'], 'a_valider'), '{\n  "a": {"x": 1, "texte": "Avant"},\n  "b": [ {"a_valider": true, "y": "z"} ],\n  "c": {"seul": true}\n}\n');
  assert.equal(retirerPropriete(t, ['b', 0], 'a_valider'), '{\n  "a": {"x": 1, "a_valider": true, "texte": "Avant"},\n  "b": [ {"y": "z"} ],\n  "c": {"seul": true}\n}\n');
  assert.equal(retirerPropriete(t, ['c'], 'seul'), '{\n  "a": {"x": 1, "a_valider": true, "texte": "Avant"},\n  "b": [ {"a_valider": true, "y": "z"} ],\n  "c": {}\n}\n');
  assert.equal(remplacerChaine(t, ['a', 'texte'], 'Après « guillemets » et "droits"'), t.replace('"Avant"', '"Après « guillemets » et \\"droits\\""'));
});

// Copie du site dans un dossier temporaire (données et pages), pour appliquer un document rempli,
// avec des marques de chaque type posées sur des passages connus.
// La marque est ajoutée après le dernier membre de l'objet, sur la même ligne (mise en forme conservée).
function poser(d, fichier, chemin, cle) {
  const f = path.join(d, fichier), t = fs.readFileSync(f, 'utf8');
  const fin = noeudA(analyserJson(t), chemin).membres.at(-1).valeur.fin;
  fs.writeFileSync(f, t.slice(0, fin) + `, "${cle}": true` + t.slice(fin));
}
function copie() {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'relecture-'));
  fs.mkdirSync(path.join(d, 'data'));
  for (const f of fs.readdirSync(path.join(RACINE, 'data'))) fs.copyFileSync(path.join(RACINE, 'data', f), path.join(d, 'data', f));
  for (const f of fs.readdirSync(RACINE).filter(x => x.endsWith('.html'))) fs.copyFileSync(path.join(RACINE, f), path.join(d, f));
  for (const n of ['agg_es_priv', 'agg_espic']) poser(d, 'data/textes.json', ['fiches', 'noeuds', n], 'a_valider');
  poser(d, 'data/textes.json', ['aide', 'gestes', 0], 'a_valider');
  poser(d, 'data/consommation.json', ['regroupements_offreurs', 2], 'libelle_a_valider');
  poser(d, 'data/nomenclature.json', ['perimetres', 0], 'sous_titre_a_valider');
  const g = path.join(d, 'guide.html');
  fs.writeFileSync(g, fs.readFileSync(g, 'utf8').replace('<p><strong>', '<p data-a-valider=""><strong>'));
  const c = path.join(d, 'cartographie.html');
  fs.writeFileSync(c, fs.readFileSync(c, 'utf8').replace(/(\n\s*<h1>[^<]*<\/h1>)\n/, '$1\n    <p class="note provisoire">Texte provisoire.</p>\n'));
  return d;
}
// Remplit le passage dont l'identifiant contient « motif » : case cochée, corrections éventuelles.
function remplir(md, motif, { valide = true, corrections = {} } = {}) {
  const morceaux = md.split('<!-- relecture {');
  const i = morceaux.findIndex((b, k) => k > 0 && b.slice(0, b.indexOf(' -->')).includes(motif));
  assert.ok(i > 0, motif);
  let b = morceaux[i];
  if (valide) b = b.replace('- [ ] validé', '- [x] validé');
  for (const [champ, texte] of Object.entries(corrections)) {
    const j = b.indexOf(`<!-- champ ${champ} -->`);
    assert.ok(j >= 0, champ);
    const k = b.indexOf('```correction\n', j) + '```correction\n'.length;
    b = b.slice(0, k) + texte + '\n' + b.slice(k);
  }
  morceaux[i] = b;
  return morceaux.join('<!-- relecture {');
}

test('application : corrections à l’endroit exact, marques des seuls passages validés retirées', () => {
  const d = copie();
  const site = Object.fromEntries(['data/textes.json', 'data/consommation.json', 'guide.html', 'cartographie.html'].map(f => [f, fs.readFileSync(path.join(d, f), 'utf8')]));
  try {
    const avant = f => site[f], apres = f => fs.readFileSync(path.join(d, f), 'utf8');
    const marques = extraireMarques(d);
    let md = genererDocument(marques);
    md = remplir(md, '"f":"data/textes.json","p":["fiches","noeuds","agg_es_priv"]', { corrections: { '["texte"]': 'Texte corrigé de la fiche.' } });
    md = remplir(md, '"f":"data/consommation.json","p":["regroupements_offreurs",2]');
    md = remplir(md, '"f":"data/textes.json","p":["aide","gestes",0]', { valide: false, corrections: { '["effet"]': 'Effet corrigé, passage encore à valider.' } });
    const guide = marques.filter(m => m.fichier === 'guide.html' && m.marque === 'data-a-valider');
    md = remplir(md, `"f":"guide.html","m":"data-a-valider","e":"${guide[0].id.e}"`, { corrections: { '["html"]': '<strong>Corrigé.</strong> Nouveau paragraphe.' } });
    md = remplir(md, '"f":"cartographie.html","m":"note-provisoire"');
    const r = appliquerRelecture(d, md);
    assert.deepEqual(r.erreurs, []);
    assert.equal(r.corrections, 3);
    assert.equal(r.marquesRetirees, 4);
    assert.deepEqual(r.fichiers, ['cartographie.html', 'data/consommation.json', 'data/textes.json', 'guide.html']);
    // textes.json : seuls les endroits visés changent
    const T0 = JSON.parse(avant('data/textes.json')), T1 = JSON.parse(apres('data/textes.json'));
    delete T0.fiches.noeuds.agg_es_priv.a_valider;
    T0.fiches.noeuds.agg_es_priv.texte = 'Texte corrigé de la fiche.';
    T0.aide.gestes[0].effet = 'Effet corrigé, passage encore à valider.';
    assert.deepEqual(T1, T0);
    assert.equal(T1.aide.gestes[0].a_valider, true, 'passage non coché : marque conservée');
    // mise en forme conservée : le reste du fichier est identique, ligne à ligne
    const l0 = avant('data/textes.json').split('\n'), l1 = apres('data/textes.json').split('\n');
    assert.equal(l1.length, l0.length);
    assert.ok(l0.filter((x, i) => x !== l1[i]).length <= 3);
    // consommation.json : la seule marque retirée
    const C0 = JSON.parse(avant('data/consommation.json')), C1 = JSON.parse(apres('data/consommation.json'));
    delete C0.regroupements_offreurs[2].libelle_a_valider;
    assert.deepEqual(C1, C0);
    // guide.html : paragraphe corrigé, marque retirée, les autres intactes
    assert.equal((apres('guide.html').match(/data-a-valider/g) || []).length, (avant('guide.html').match(/data-a-valider/g) || []).length - 1);
    assert.match(apres('guide.html'), /<p><strong>Corrigé\.<\/strong> Nouveau paragraphe\.<\/p>/);
    // cartographie.html : note provisoire retirée, ligne comprise
    assert.doesNotMatch(apres('cartographie.html'), /note provisoire/);
    assert.equal(apres('cartographie.html').split('\n').length, avant('cartographie.html').split('\n').length - 1);
    // seconde application : rien à refaire, aucune erreur
    const r2 = appliquerRelecture(d, md);
    assert.equal(r2.corrections, 0);
    assert.deepEqual(r2.erreurs, []);
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
});

test('application : un texte changé depuis le document n’est ni corrigé ni validé', () => {
  const d = copie();
  try {
    let md = genererDocument(extraireMarques(d));
    md = remplir(md, '"f":"data/textes.json","p":["fiches","noeuds","agg_espic"]', { corrections: { '["texte"]': 'Correction.' } });
    // le site change entre-temps
    const f = path.join(d, 'data/textes.json');
    fs.writeFileSync(f, remplacerChaine(fs.readFileSync(f, 'utf8'), ['fiches', 'noeuds', 'agg_espic', 'texte'], 'Texte modifié ailleurs.'));
    const r = appliquerRelecture(d, md);
    assert.equal(r.corrections, 0);
    assert.equal(r.marquesRetirees, 0);
    assert.equal(r.erreurs.length, 1);
    assert.equal(JSON.parse(fs.readFileSync(f, 'utf8')).fiches.noeuds.agg_espic.a_valider, true);
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
});

test('régénération : les cases et corrections déjà remplies sont conservées', () => {
  const d = copie();
  try {
    const marques = extraireMarques(d);
    let md = genererDocument(marques);
    md = remplir(md, '"f":"data/textes.json","p":["fiches","noeuds","agg_es_priv"]', { corrections: { '["texte"]': 'Gardé.' } });
    const p = lireDocument(genererDocument(marques, md)).find(x => x.cle.includes('"agg_es_priv"'));
    assert.equal(p.valide, true);
    assert.equal(p.champs[0].correction, 'Gardé.');
  } finally { fs.rmSync(d, { recursive: true, force: true }); }
});
