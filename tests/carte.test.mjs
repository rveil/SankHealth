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
import { donneesCarte, choixValides, classes, classeDe, classeTendance, tcam, messageCarte, formaterValeur, nuancier, couleurMode, melanger, CLASSES_TENDANCE } from '../src/carte.js';

const { donnees } = await chargerTout();
const carte = JSON.parse(fs.readFileSync(path.join(RACINE, 'data/carte.json'), 'utf8'));
const REGISTRE = donnees.sources.sources;
const ligne = (f, motif) => fs.readFileSync(path.join(RACINE, 'sources/drees-professions', f), 'utf8').split(/\r?\n/).find(l => motif.test(l)).split(';');

test('data/carte.json est à jour (outils/importer-carte.mjs)', () => {
  assert.equal(fs.readFileSync(path.join(RACINE, 'data/carte.json'), 'utf8'), ecrire(construire()));
});

test('enregistrements : effectifs et densités par année, unité, statut, source au registre, méthode des valeurs calculées', () => {
  const enrs = listerEnregistrements(carte, 'carte');
  assert.ok(enrs.length >= 120, `${enrs.length} enregistrements`);
  for (const { chemin, enr } of enrs) {
    assert.equal(enr.annee, null, chemin);
    assert.ok(['pour 100 000 habitants', 'personnes'].includes(enr.unite), chemin);
    assert.ok(STATUTS.includes(enr.statut), chemin);
    assert.ok(enr.source in REGISTRE, `${chemin} : ${enr.source}`);
    assert.ok(enr.reference && enr.date_controle, chemin);
    if (enr.statut === 'calcule') assert.ok((enr.methode || '').length > 20, `${chemin} : méthode`);
    const max = enr.unite === 'personnes' ? 1e6 : 5000;
    for (const [a, v] of Object.entries(enr.par_annee)) {
      assert.match(a, /^\d{4}$/);
      for (const x of Object.values(v)) assert.ok(Number.isFinite(x) && x >= 0 && x < max, `${chemin}.${a}`);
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

test('séries depuis 2012 conformes aux extraits de la DREES (publiées, sommes des modes, infirmiers calculés), ruptures signalées', () => {
  const T = 'territoires/medecins.csv', col = (l, a) => +l[ligne(T, /^indicateur;/).indexOf(String(a))];
  const med = carte.professions.find(p => p.id === 'medecins');
  assert.equal(med.annees[0], '2012');
  const fr = ligne(T, /^effectif;0-France entière;00-Ensemble;000-Ensemble;00-Ensemble;0-Ensemble;/);
  assert.equal(med.indicateurs.effectif.ensemble.france.par_annee['2012'].FR, col(fr, 2012));
  assert.equal(med.indicateurs.effectif.ensemble.france.par_annee['2026'].FR, col(fr, 2026));
  const dfr = ligne(T, /^densite;0-France entière;00-Ensemble;000-Ensemble;00-Ensemble;0-Ensemble;/);
  assert.equal(med.indicateurs.densite.ensemble.france.par_annee['2026'].FR, col(dfr, 2026));
  assert.equal(med.indicateurs.densite.ensemble.departements.statut, 'officiel');
  const lib = ligne(T, /^effectif;[^;]*;[^;]*;075 -Paris;00-Ensemble;1-Libéral;/), mix = ligne(T, /^effectif;[^;]*;[^;]*;075 -Paris;00-Ensemble;2-Mixte;/);
  assert.equal(med.indicateurs.effectif.liberal.departements.par_annee['2015']['75'], col(lib, 2015) + col(mix, 2015));
  assert.equal(med.indicateurs.effectif.liberal.departements.statut, 'calcule');
  const kin = carte.professions.find(p => p.id === 'kines');
  assert.equal(kin.annees[0], '2017');
  const K = 'territoires/kines.csv', ca = ligne(K, /^densite;[^;]*;[^;]*;02A -Corse-du-Sud;0-Ensemble;/);
  assert.equal(kin.indicateurs.densite.ensemble.departements.par_annee['2026']['2A'], +ca.at(-1));
  // infirmiers : deux modes, densité calculée, du même ordre que l'effectif national rapporté à la population
  const inf = carte.professions.find(p => p.id === 'infirmiers');
  assert.deepEqual(inf.modes, ['liberal', 'salarie']);
  const v = inf.indicateurs.densite.liberal.france.par_annee['2023'].FR;
  assert.ok(v > 100 && v < 200, `infirmières libérales : ${v}`);
  assert.equal(inf.indicateurs.densite.liberal.france.statut, 'calcule');
  for (const p of carte.professions) {
    assert.ok(p.ruptures.length && p.ruptures.every(r => r.texte && (r.annee == null || p.annees.includes(String(r.annee)))), `${p.id} : ruptures`);
    for (const ind of Object.values(p.indicateurs)) for (const m of p.modes) for (const a of p.annees) {
      if (p.id === 'infirmiers' && m === 'salarie' && a === '2012') continue; // Base Tous salariés depuis 2013
      assert.ok(Object.keys(ind[m].departements.par_annee[a] || {}).length >= 95, `${p.id} ${m} ${a} : départements`);
      assert.ok(Object.keys(ind[m].regions.par_annee[a] || {}).length >= 17, `${p.id} ${m} ${a} : régions`);
      for (const c of Object.keys(ind[m].departements.par_annee[a] || {})) assert.ok(carte.fond.departements[c], `${p.id} : ${c} hors du fond`);
    }
  }
});

test('classes, tendance, choix valides, courbe, tableau et message', () => {
  const cl = classes([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  assert.equal(cl.length, 5);
  assert.ok(cl.every((c, i) => c.min < c.max && (i === 0 || c.min === cl[i - 1].max)));
  assert.equal(classeDe(cl, 1), 0); assert.equal(classeDe(cl, 10), cl.length - 1); assert.equal(classeDe(cl, null), null);
  assert.deepEqual(classes([]), []);
  assert.equal(classes([5, 5, 5]).length, 1);
  // tendance : sept classes symétriques
  assert.deepEqual([-4, -2, -1, 0, 0.4, 1, 2, 4, null].map(classeTendance), ['moins-3', 'moins-2', 'moins-1', 'comme', 'comme', 'plus-1', 'plus-2', 'plus-3', null]);
  assert.ok(Math.abs(tcam(100, 121, 2) - 10) < 1e-9);
  assert.equal(tcam(0, 10, 2), null);
  const c = choixValides(carte, { profession: 'inconnue', mode: 'x', niveau: 'y', indicateur: 'z', fin: 1990 }, 2025);
  assert.deepEqual([c.profession, c.mode, c.niveau, c.indicateur, c.fin, c.debut], ['medecins', 'ensemble', 'departements', 'densite', 2025, 2020]);
  assert.equal(choixValides(carte, {}, 2005).fin, 2026, 'année absente : la dernière publiée');
  const d = donneesCarte(carte, { niveau: 'regions', profession: 'infirmiers' }, 2025);
  assert.equal(d.mode, 'liberal'); assert.equal(d.fin, 2023); assert.equal(d.libelleMode, 'Libéral');
  assert.equal(d.tableauCarte.length, 18);
  assert.ok(d.tableauCarte.every((t, i) => i === 0 || t.valeur == null || d.tableauCarte[i - 1].valeur >= t.valeur), 'tableau trié');
  // tableau années × modes : France entière, de la fin au début de la période
  assert.deepEqual(d.tableau.modes.map(m => m.id), ['liberal', 'salarie']);
  assert.deepEqual(d.tableau.lignes.map(l => l.annee), [2023, 2022, 2021, 2020, 2019, 2018]);
  assert.equal(d.tableau.territoire, 'France entière');
  // territoire choisi : courbe en surimpression, tableau du territoire
  const p = donneesCarte(carte, { indicateur: 'effectif', territoire: '75', debut: 2012, fin: 2026 }, 2025);
  assert.equal(p.courbe.france.length, 15); assert.equal(p.courbe.territoire.points.length, 15);
  assert.equal(p.tableau.territoire, 'Paris');
  const med = carte.professions.find(x => x.id === 'medecins');
  assert.equal(p.tableau.lignes.at(-1).valeurs[0], formaterValeur(med.indicateurs.effectif.ensemble.departements.par_annee['2012']['75'], 'effectif'));
  // tendance : évolution annuelle moyenne de la densité, absolue ou relative à la France entière
  const t = donneesCarte(carte, { indicateur: 'tendance', debut: 2016, fin: 2026 }, 2025);
  const dens = med.indicateurs.densite.ensemble;
  const attendu = tcam(dens.departements.par_annee['2016']['75'], dens.departements.par_annee['2026']['75'], 10);
  assert.ok(Math.abs(t.territoires.find(x => x.code === '75').valeur - attendu) < 1e-9);
  assert.equal(t.legende.length, 7);
  assert.ok(t.territoires.every(x => x.valeur == null || CLASSES_TENDANCE.includes(x.classe)));
  const r = donneesCarte(carte, { indicateur: 'tendance', debut: 2016, fin: 2026, reference: 'france' }, 2025);
  assert.ok(Math.abs(r.territoires.find(x => x.code === '75').valeur - (attendu - t.france)) < 1e-9);
  for (const x of [d, p, t, r]) {
    const m = messageCarte(x);
    assert.doesNotMatch(m, /NaN|undefined|null/, m);
  }
  assert.match(messageCarte(donneesCarte(carte, {}, 2025)), /^Médecins \(ensemble\) en 2025 : de .+ à .+ pour 100 000 habitants, .+ en France entière$/);
  assert.match(messageCarte(t), /^Médecins \(ensemble\), densité de 2016 à 2026 : de .+ % par an .+ ; France entière .+ % par an$/);
  // nuancier : du plus clair au plus foncé, couleur de base par mode
  const n = nuancier('#2b6e9e', 5);
  assert.equal(n.length, 5);
  const lum = h => [1, 3, 5].reduce((s, i) => s + parseInt(h.slice(i, i + 2), 16), 0);
  assert.ok(n.every((x, i) => i === 0 || lum(x) < lum(n[i - 1])), n.join(' '));
  const C = { salaires: '#2b6e9e', revenus: '#3a9b5c' };
  assert.equal(couleurMode('salarie', C), C.salaires); assert.equal(couleurMode('liberal', C), C.revenus);
  assert.equal(couleurMode('ensemble', C), melanger(C.salaires, C.revenus, 0.5));
  const T = donnees.textes.bandeau.tuiles.professions.carte;
  assert.ok(T.a_valider && T.lecture && T.mise_en_garde && T.encart && T.tendance && T.choisir);
});

test('navigateur : vues liées de la fenêtre « i » (filtres, carte, courbe, tableau, territoire choisi), à 1440 et 390 px', { skip: SAUT, timeout: 240000 }, async t => {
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
          debordCarte: [...document.querySelectorAll('.hf-carte, .hf-carte *')].some(e => e.getBoundingClientRect().right > document.documentElement.clientWidth + 1),
          chemins: document.querySelectorAll('.hf-carte-dessin svg path').length,
          lignes: document.querySelectorAll('#hf-carte-tableau tbody tr').length,
          annees: [...document.querySelectorAll('.hf-carte-modes tbody th')].map(x => x.textContent),
          colonnes: [...document.querySelectorAll('.hf-carte-modes thead th')].map(x => x.textContent),
          series: [...document.querySelectorAll('.hf-carte-courbe [data-serie]')].map(x => x.dataset.serie),
          territoire: document.querySelector('.hf-carte-territoire strong').textContent,
          titre: document.querySelector('.hf-carte figcaption').textContent,
          titres: [...document.querySelectorAll('.hf-carte-dessin svg path title')].map(x => x.textContent),
          legende: document.querySelectorAll('.hf-carte-gauche .hf-carte-legende li[data-classe]').length,
          couleurs: [...new Set([...document.querySelectorAll('.hf-carte-territoires path')].map(x => x.getAttribute('fill')))],
        }));
        let e = await etat();
        assert.equal(e.debord, 0, 'débordement horizontal');
        assert.equal(e.debordCarte, false, 'contenu de la fenêtre dans la largeur');
        assert.equal(e.chemins, 101 + 4, 'départements et encart');
        assert.equal(e.lignes, 101 + 1, 'tableau : départements et France entière');
        assert.match(e.titre, /^Médecins \(ensemble\) en 2025/);
        assert.ok(e.titres.every(x => /pour 100 000 habitants|non publié/.test(x)), 'valeur de chaque territoire');
        assert.deepEqual(e.colonnes, ['Année', 'Ensemble', 'Libéral ou mixte', 'Salarié']);
        assert.deepEqual(e.annees, ['2025', '2024', '2023', '2022', '2021', '2020']);
        assert.deepEqual(e.series, ['france']);
        assert.equal(e.territoire, 'France entière');
        // effectif, période longue, territoire choisi : courbe et tableau filtrés, retour à la France entière
        await page.locator('[data-carte-indicateur="effectif"]').click();
        await page.locator('[data-carte-choix="debut"]').selectOption('2012');
        await page.locator('.hf-carte-territoires path[data-territoire="13"]').click();
        e = await etat();
        assert.match(e.titre, /^Médecins \(ensemble\) en 2025 : de .+ à .+, .+ en France entière$/);
        assert.equal(e.territoire, 'Bouches-du-Rhône');
        assert.deepEqual(e.series, ['france', 'territoire']);
        assert.equal(e.annees.length, 14);
        assert.equal(await page.locator('.hf-carte-territoires path[data-territoire="13"]').getAttribute('aria-pressed'), 'true');
        await page.locator('[data-carte-france]').click();
        e = await etat();
        assert.equal(e.territoire, 'France entière'); assert.deepEqual(e.series, ['france']);
        // tendance : sept classes, référence France entière
        await page.locator('[data-carte-indicateur="tendance"]').click();
        e = await etat();
        assert.equal(e.legende, 7);
        assert.match(e.titre, /densité de 2012 à 2025 : de .+ % par an/);
        await page.locator('[data-carte-choix="reference"]').check();
        e = await etat();
        assert.match(e.titre, /par rapport à la France entière/);
        // couleurs par mode : salariés et libéraux de teintes différentes
        await page.locator('[data-carte-indicateur="densite"]').click();
        await page.locator('[data-carte-choix="mode"]').selectOption('salarie');
        const sal = (await etat()).couleurs;
        await page.locator('[data-carte-choix="mode"]').selectOption('liberal');
        const lib = (await etat()).couleurs;
        assert.ok(sal.every(c => !lib.includes(c) || c === '#d9d9d9'), 'teintes distinctes');
        await page.locator('[data-carte-niveau="regions"]').click();
        await page.locator('[data-carte-choix="profession"]').selectOption('kines');
        e = await etat();
        assert.equal(e.chemins, 18);
        assert.match(e.titre, /^Masseurs-kinésithérapeutes \(libéral ou mixte\) en 2025/);
        assert.equal(await page.locator('[data-carte-niveau="regions"]').getAttribute('aria-pressed'), 'true');
        assert.equal(e.debord, 0);
        if (w === 1440) {
          await page.locator('.hf-carte-details summary').click();
          await page.addScriptTag({ path: AXE });
          const fautes = await page.evaluate(async () => (await window.axe.run(document.querySelector('.hf-carte'), { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] }, resultTypes: ['violations'] })).violations.map(v => v.id + ' ' + v.nodes.slice(0, 2).map(n => n.target).join(',')));
          assert.deepEqual(fautes, []);
        }
        assert.deepEqual(journal.erreurs, []);
        await contexte.close();
      });
    }
  } finally { await env.fermer(); }
});
