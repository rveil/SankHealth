// Carte de la fenêtre « i » du périmètre « Professions » (version 0.75.0,
// lot 4) : données reproductibles (outils/importer-carte.mjs), enregistrements
// complets, fond embarqué sans service externe, densités conformes aux
// extraits de la DREES, classes et tableau équivalent ; dans un navigateur, à
// 1440 et 390 px : carte affichée, bascule département/région, choix de la
// profession et de l'année, aucun débordement, accessibilité (axe).

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chargerTout, RACINE } from './aides.mjs';
import { SAUT, demarrer, ouvrir } from './navigateur.mjs';
import { construire, ecrire } from '../outils/importer-carte.mjs';
import { listerEnregistrements } from '../src/donnees.js';
import { STATUTS } from '../src/statut.js';
import { donneesCarte, choixValides, classes, classeDe, messageCarte } from '../src/carte.js';

const { donnees } = await chargerTout();
const carte = JSON.parse(fs.readFileSync(path.join(RACINE, 'data/carte.json'), 'utf8'));
const REGISTRE = donnees.sources.sources;
const ligne = (f, motif) => fs.readFileSync(path.join(RACINE, 'sources/drees-professions', f), 'utf8').split(/\r?\n/).find(l => motif.test(l)).split(';');

test('data/carte.json est à jour (outils/importer-carte.mjs)', () => {
  assert.equal(fs.readFileSync(path.join(RACINE, 'data/carte.json'), 'utf8'), ecrire(construire()));
});

test('enregistrements : densités par année, unité, statut, source au registre, méthode des valeurs calculées', () => {
  const enrs = listerEnregistrements(carte, 'carte');
  assert.ok(enrs.length >= 60, `${enrs.length} enregistrements`);
  for (const { chemin, enr } of enrs) {
    assert.equal(enr.annee, null, chemin);
    assert.equal(enr.unite, 'pour 100 000 habitants', chemin);
    assert.ok(STATUTS.includes(enr.statut), chemin);
    assert.ok(enr.source in REGISTRE, `${chemin} : ${enr.source}`);
    assert.ok(enr.reference && enr.date_controle, chemin);
    if (enr.statut === 'calcule') assert.ok((enr.methode || '').length > 20, `${chemin} : méthode`);
    for (const [a, v] of Object.entries(enr.par_annee)) {
      assert.match(a, /^\d{4}$/);
      for (const x of Object.values(v)) assert.ok(Number.isFinite(x) && x >= 0 && x < 5000, `${chemin}.${a}`);
    }
  }
  assert.ok(REGISTRE[carte.fond.source], 'source du fond de carte');
  assert.ok(carte.a_valider);
});

test('fond de carte embarqué : départements, régions, encart de Paris, aucune adresse externe', () => {
  const f = carte.fond;
  assert.equal(Object.keys(f.departements).length, 101);
  assert.equal(Object.keys(f.regions).length, 18);
  assert.deepEqual(Object.keys(f.encart_paris), ['75', '92', '93', '94']);
  for (const [c, t] of Object.entries(f.departements)) {
    assert.match(t.d, /^M-?\d/, c);
    assert.ok(f.regions[t.region], `${c} : région ${t.region}`);
  }
  assert.match(f.cadre, /^-?\d+ -?\d+ \d+ \d+$/);
  for (const fichier of ['src/carte.js', 'src/interface/carte.js']) assert.doesNotMatch(fs.readFileSync(path.join(RACINE, fichier), 'utf8'), /https?:\/\//, fichier);
});

test('densités conformes aux extraits de la DREES (publiées, sommes des modes, infirmiers calculés)', () => {
  const med = carte.professions.find(p => p.id === 'medecins');
  const fr = ligne('densites-medecins-2021-2026.csv', /^0-France entière;00-Ensemble;000-Ensemble;00-Ensemble;00-Ensemble;0-Ensemble;/);
  assert.equal(med.exercices.ensemble.france.par_annee['2026'].FR, +fr.at(-1));
  assert.equal(med.exercices.ensemble.departements.statut, 'officiel');
  const lib = ligne('densites-medecins-2021-2026.csv', /;075 -Paris;00-Ensemble;00-Ensemble;1-Libéral;/), mix = ligne('densites-medecins-2021-2026.csv', /;075 -Paris;00-Ensemble;00-Ensemble;2-Mixte;/);
  assert.ok(Math.abs(med.exercices.liberal.departements.par_annee['2026']['75'] - (+lib.at(-1) + +mix.at(-1))) < 0.006);
  assert.equal(med.exercices.liberal.departements.statut, 'calcule');
  const kin = carte.professions.find(p => p.id === 'kines');
  const ca = ligne('densites-kines-2021-2026.csv', /;02A -Corse-du-Sud;0-Ensemble;/);
  assert.equal(kin.exercices.ensemble.departements.par_annee['2026']['2A'], +ca.at(-1));
  // infirmiers : densité calculée, du même ordre que l'effectif national rapporté à la population
  const inf = carte.professions.find(p => p.id === 'infirmiers');
  assert.deepEqual(Object.keys(inf.exercices), ['liberal', 'salarie']);
  const v = inf.exercices.liberal.france.par_annee['2023'].FR;
  assert.ok(v > 100 && v < 200, `infirmières libérales : ${v}`);
  for (const p of carte.professions) for (const ex of Object.values(p.exercices)) for (const a of p.annees) {
    assert.ok(Object.keys(ex.departements.par_annee[a] || {}).length >= 95, `${p.id} ${a} : départements`);
    assert.ok(Object.keys(ex.regions.par_annee[a] || {}).length >= 17, `${p.id} ${a} : régions`);
  }
});

test('classes, choix valides, tableau et message', () => {
  const cl = classes([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(cl.length, 5);
  assert.ok(cl.every((c, i) => c.min < c.max && (i === 0 || c.min === cl[i - 1].max)));
  assert.equal(classeDe(cl, 1), 0); assert.equal(classeDe(cl, 10), cl.length - 1); assert.equal(classeDe(cl, null), null);
  assert.deepEqual(classes([]), []);
  assert.equal(classes([5, 5, 5]).length, 1);
  const c = choixValides(carte, { profession: 'inconnue', exercice: 'x', niveau: 'y', annee: 1990 }, 2025);
  assert.deepEqual([c.profession, c.exercice, c.niveau, c.annee], ['medecins', 'ensemble', 'departements', 2025]);
  assert.equal(choixValides(carte, {}, 2019).annee, 2026, 'année absente : la dernière publiée');
  const d = donneesCarte(carte, { niveau: 'regions', profession: 'infirmiers' }, 2025);
  assert.equal(d.exercice, 'liberal'); assert.equal(d.annee, 2023); assert.equal(d.libelleExercice, 'Libéral');
  assert.equal(d.tableau.length, 18);
  assert.ok(d.tableau.every((t, i) => i === 0 || t.valeur == null || d.tableau[i - 1].valeur >= t.valeur), 'tableau trié');
  for (const t of d.territoires) if (t.valeur != null) assert.ok(t.valeur >= d.classes[t.classe].min && t.valeur <= d.classes[t.classe].max, t.nom);
  const m = messageCarte(donneesCarte(carte, {}, 2025));
  assert.match(m, /^Médecins \(ensemble\) en 2025 : de .+ à .+ pour 100 000 habitants, .+ en France entière$/);
  assert.doesNotMatch(m, /NaN|undefined/);
  const T = donnees.textes.bandeau.tuiles.professions.carte;
  assert.ok(T.a_valider && T.lecture && T.mise_en_garde && T.encart);
});

test('navigateur : carte de la fenêtre « i », bascule, profession, année, à 1440 et 390 px', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');
  try {
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      await t.test(`${w} px`, async () => {
        const { page, journal, contexte } = await ouvrir(env, { viewport: { width: w, height: h }, volet: 'replie', reducedMotion: 'reduce' });
        await page.goto(env.adresse + '?perimetre=professions&annee=2025&panneau=info-professions');
        await page.waitForSelector('.hf-carte svg path');
        const etat = () => page.evaluate(() => ({
          debord: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          chemins: document.querySelectorAll('.hf-carte svg path').length,
          lignes: document.querySelectorAll('.hf-carte-table tbody tr').length,
          titre: document.querySelector('.hf-carte figcaption').textContent,
          titres: [...document.querySelectorAll('.hf-carte svg path title')].map(x => x.textContent),
        }));
        let e = await etat();
        assert.equal(e.debord, 0, 'débordement horizontal');
        assert.equal(e.chemins, 101 + 4, 'départements et encart');
        assert.equal(e.lignes, 101 + 1, 'tableau : départements et France entière');
        assert.match(e.titre, /^Médecins \(ensemble\) en 2025/);
        assert.ok(e.titres.every(x => /pour 100 000 habitants|non publié/.test(x)), 'valeur de chaque territoire');
        await page.locator('[data-carte-niveau="regions"]').click();
        await page.locator('[data-carte-choix="profession"]').selectOption('kines');
        await page.locator('[data-carte-choix="annee"]').selectOption('2021');
        e = await etat();
        assert.equal(e.chemins, 18);
        assert.match(e.titre, /^Masseurs-kinésithérapeutes \(ensemble\) en 2021/);
        assert.equal(await page.locator('[data-carte-niveau="regions"]').getAttribute('aria-pressed'), 'true');
        if (w === 1440) {
          await page.locator('.hf-carte-details summary').click();
          await page.addScriptTag({ path: AXE });
          const fautes = await page.evaluate(async () => (await window.axe.run(document.querySelector('.hf-carte'), { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] }, resultTypes: ['violations'] })).violations.map(v => v.id));
          assert.deepEqual(fautes, []);
        }
        assert.deepEqual(journal.erreurs, []);
        await contexte.close();
      });
    }
  } finally { await env.fermer(); }
});
