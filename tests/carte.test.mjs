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
import { donneesCarte, choixValides, centile, position, tcam, messageCarte, formaterValeur, couleurMode, melanger, interpoler, arretsSequentiels, arretsDivergents, centreDuChemin, rayon, dateSituation, INDICATEURS, INDICATEURS_ETAB } from '../src/carte.js';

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
    assert.ok(['pour 100 000 habitants', 'personnes', 'établissements', 'lits', 'places'].includes(enr.unite), chemin);
    assert.ok(STATUTS.includes(enr.statut), chemin);
    assert.ok(enr.source in REGISTRE, `${chemin} : ${enr.source}`);
    assert.ok(enr.reference && enr.date_controle, chemin);
    if (enr.statut === 'calcule') assert.ok((enr.methode || '').length > 20, `${chemin} : méthode`);
    const max = ['personnes', 'lits', 'places'].includes(enr.unite) ? 1e6 : 5000;
    for (const [a, v] of Object.entries(enr.par_annee)) {
      assert.match(a, /^\d{4}$/);
      for (const x of Object.values(v)) assert.ok(Number.isFinite(x) && x >= 0 && x < max, `${chemin}.${a}`);
    }
  }
  assert.ok(REGISTRE[carte.fond.source], 'source du fond de carte');
  assert.equal(carte.a_valider, undefined, 'validé par l’auteur (tri de la relecture, 0.81)');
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

test('dégradés continus bornés aux centiles, cercles, période par défaut, dates de situation, courbe, tableau et message', () => {
  // centiles et position saturée (version 0.78.0 : plus de classes)
  assert.equal(centile([1, 2, 3, 4, 5], 0.5), 3);
  assert.ok(Math.abs(centile([0, 10], 0.95) - 9.5) < 1e-9);
  assert.equal(centile([], 0.5), null);
  assert.deepEqual([-5, 0, 5, 10, 20, null].map(v => position(v, 0, 10)), [0, 0, 0.5, 1, 1, null]);
  assert.ok(Math.abs(tcam(100, 121, 2) - 10) < 1e-9);
  assert.equal(tcam(0, 10, 2), null);
  // dates de situation : RPPS au 1er janvier ; infirmières en fin d'année
  assert.equal(dateSituation(2026, 'premier_janvier'), '1er janvier 2026');
  assert.equal(dateSituation(2026, 'premier_janvier', true), '1er janv. 2026');
  assert.equal(dateSituation(2023, 'fin_annee'), 'fin 2023');
  // période par défaut : toute la série, jusqu'au 1er janvier N+1 de la vue N
  const c = choixValides(carte, { profession: 'inconnue', mode: 'x', niveau: 'y', indicateur: 'z', fin: 1990 }, 2024);
  assert.deepEqual([c.profession, c.mode, c.niveau, c.indicateur, c.fin, c.debut], ['medecins', 'ensemble', 'departements', 'effectif' /* premier bouton (0.89) */, 2025, 2012]);
  assert.equal(choixValides(carte, {}, 2025).fin, 2026, 'vue 2025 : situation au 1er janvier 2026');
  assert.equal(choixValides(carte, {}, 2005).fin, 2026, 'année absente : la dernière publiée');
  assert.equal(choixValides(carte, { profession: 'kines' }, 2025).debut, 2017, 'kinésithérapeutes : depuis 2017');
  const d = donneesCarte(carte, { niveau: 'regions', profession: 'infirmiers' }, 2022);
  assert.equal(d.mode, 'liberal'); assert.equal(d.fin, 2022, 'infirmières : fin de l’année de la vue'); assert.equal(d.debut, 2012); assert.equal(d.libelleMode, 'Libéral');
  assert.equal(d.tableauCarte.length, 18);
  assert.ok(d.tableauCarte.every((t, i) => i === 0 || t.valeur == null || d.tableauCarte[i - 1].valeur >= t.valeur), 'tableau trié');
  // tableau années × modes : France entière, de la fin au début de la période, dates explicites
  assert.deepEqual(d.tableau.modes.map(m => m.id), ['liberal', 'salarie']);
  assert.deepEqual(d.tableau.lignes.map(l => l.annee), [2022, 2021, 2020, 2019, 2018, 2017, 2016, 2015, 2014, 2013, 2012]);
  assert.equal(d.tableau.lignes[0].date, 'fin 2022');
  assert.equal(d.tableau.territoire, 'France entière');
  // densité : dégradé séquentiel borné aux 5e et 95e centiles, positions saturées au-delà
  const dens0 = donneesCarte(carte, { indicateur: 'densite' }, 2025);
  assert.equal(dens0.echelle.type, 'sequentiel');
  const vals = dens0.territoires.map(t => t.valeur);
  assert.ok(Math.abs(dens0.echelle.min - centile(vals, 0.05)) < 1e-9 && Math.abs(dens0.echelle.max - centile(vals, 0.95)) < 1e-9);
  assert.ok(dens0.territoires.filter(t => t.valeur != null).every(t => t.position >= 0 && t.position <= 1));
  assert.ok(dens0.territoires.some(t => t.sature), 'des valeurs saturées');
  assert.equal(dens0.echelle.graduations.length, 3);
  // territoire choisi : courbe en surimpression, tableau du territoire ; effectif en cercles
  const p = donneesCarte(carte, { indicateur: 'effectif', territoire: '75', debut: 2012, fin: 2026 }, 2025);
  assert.equal(p.echelle.type, 'cercles');
  assert.ok(p.echelle.reperes.length >= 2 && p.echelle.reperes[0] <= p.echelle.max * 1.1);
  assert.equal(p.courbe.france.length, 15); assert.equal(p.courbe.territoire.points.length, 15);
  assert.equal(p.tableau.territoire, 'Paris');
  const med = carte.professions.find(x => x.id === 'medecins');
  assert.equal(p.tableau.lignes.at(-1).valeurs[0], formaterValeur(med.indicateurs.effectif.ensemble.departements.par_annee['2012']['75'], 'effectif'));
  assert.ok(Math.abs(rayon(25, 100, 40) - 20) < 1e-9, 'surface proportionnelle');
  // tendance : évolution annuelle moyenne de la densité, échelle divergente symétrique
  const t = donneesCarte(carte, { indicateur: 'tendance', debut: 2016, fin: 2026 }, 2025);
  const dens = med.indicateurs.densite.ensemble;
  const attendu = tcam(dens.departements.par_annee['2016']['75'], dens.departements.par_annee['2026']['75'], 10);
  assert.ok(Math.abs(t.territoires.find(x => x.code === '75').valeur - attendu) < 1e-9);
  assert.equal(t.echelle.type, 'divergent');
  assert.equal(t.echelle.min, -t.echelle.max);
  const tv = t.territoires.map(x => x.valeur);
  assert.ok(Math.abs(t.echelle.max - Math.max(Math.abs(centile(tv, 0.05)), Math.abs(centile(tv, 0.95)))) < 1e-9);
  const r = donneesCarte(carte, { indicateur: 'tendance', debut: 2016, fin: 2026, reference: 'france' }, 2025);
  assert.ok(Math.abs(r.territoires.find(x => x.code === '75').valeur - (attendu - t.france)) < 1e-9);
  for (const x of [d, p, t, r]) {
    const m = messageCarte(x);
    assert.doesNotMatch(m, /NaN|undefined|null/, m);
  }
  assert.match(messageCarte(dens0), /^Médecins \(ensemble\) au 1er janvier 2026 : de .+ à .+ pour 100 000 habitants, .+ en France entière$/);
  assert.match(messageCarte(t), /^Médecins \(ensemble\), densité du 1er janvier 2016 au 1er janvier 2026 : de .+ % par an .+ ; France entière .+ % par an$/);
  // couleurs : dégradés continus, du clair au foncé ; divergent bleu → gris clair → orange-brun
  const lum = h => [1, 3, 5].reduce((s, i) => s + parseInt(h.slice(i, i + 2), 16), 0);
  const seq = arretsSequentiels('#2b6e9e');
  assert.ok(lum(seq[0]) > lum(seq[1]) && lum(seq[1]) > lum(seq[2]), seq.join(' '));
  assert.equal(interpoler(seq, 0), seq[0]); assert.equal(interpoler(seq, 1), seq[2]); assert.equal(interpoler(seq, 0.5), seq[1]);
  const div = arretsDivergents(k => ({ 'moins-3': '#061f58', 'moins-1': '#1c66b8', comme: '#555d65', 'plus-1': '#a84f06', 'plus-3': '#640e00' })[k]);
  assert.equal(div.length, 5);
  assert.ok(lum(div[2]) > lum(div[1]) && lum(div[2]) > lum(div[3]), 'centre plus clair que les deux côtés');
  assert.ok(lum(div[2]) < 3 * 0xf0, 'centre distinct d’un fond clair');
  const C = { salaires: '#2b6e9e', revenus: '#3a9b5c' };
  assert.equal(couleurMode('salarie', C), C.salaires); assert.equal(couleurMode('liberal', C), C.revenus);
  assert.equal(couleurMode('ensemble', C), melanger(C.salaires, C.revenus, 0.5));
  // centre d'un chemin : centroïde du plus grand anneau
  const ctr = centreDuChemin('M0,0 10,0 10,10 0,10Z M100,100 101,100 101,101Z');
  assert.ok(Math.abs(ctr.x - 5) < 1e-9 && Math.abs(ctr.y - 5) < 1e-9);
  for (const [code, x] of Object.entries(carte.fond.departements)) assert.ok(centreDuChemin(x.d), code);
  const T = donnees.textes.bandeau.tuiles.professions.carte;
  assert.equal(T.a_valider, undefined, 'validé par l’auteur (tri de la relecture, 0.81)');
  assert.ok(T.lecture && T.mise_en_garde && T.encart && T.tendance && T.choisir && T.bornes);
});

test('navigateur : vues liées de la fenêtre « i » (filtres, carte, courbe, tableau, territoire choisi), à 1440 et 390 px', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');
  try {
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      await t.test(`${w} px`, async () => {
        const { page, journal, contexte } = await ouvrir(env, { viewport: { width: w, height: h }, volet: 'replie', reducedMotion: 'reduce' });
        await page.goto(env.adresse + '?perimetre=professions&annee=2025&panneau=info-professions&rubrique=cartographie');
        // premier bouton par défaut (version 0.89) : effectifs, en cercles
        await page.locator('[data-carte-indicateur="effectif"][aria-pressed="true"]').waitFor();
        await page.locator('[data-carte-indicateur="densite"]').click();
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
          legende: (document.querySelector('.hf-carte-legende-continue') || {}).dataset?.echelle || (document.querySelector('.hf-carte-legende-cercles') ? 'cercles' : ''),
          cercles: document.querySelectorAll('.hf-carte-cercles circle').length,
          couleurs: [...new Set([...document.querySelectorAll('.hf-carte-territoires path')].map(x => x.getAttribute('fill')))],
        }));
        let e = await etat();
        assert.equal(e.debord, 0, 'débordement horizontal');
        assert.equal(e.debordCarte, false, 'contenu de la fenêtre dans la largeur');
        assert.equal(e.chemins, 101 + 4, 'départements et encart');
        assert.equal(e.lignes, 101 + 1, 'tableau : départements et France entière');
        assert.match(e.titre, /^Médecins \(ensemble\) au 1er janvier 2026/);
        assert.equal(e.legende, 'sequentiel');
        assert.ok(e.titres.every(x => /pour 100 000 habitants|non publié/.test(x)), 'valeur de chaque territoire');
        assert.deepEqual(e.colonnes, ['Au', 'Ensemble', 'Libéral ou mixte', 'Salarié']);
        assert.equal(e.annees.length, 15, 'toute la série publiée');
        assert.deepEqual([e.annees[0], e.annees.at(-1)], ['1er janv. 2026', '1er janv. 2012']);
        // mode « Ensemble » (0.83) : courbe noire de l'ensemble et une courbe par mode
        assert.deepEqual(e.series, ['france', 'liberal', 'salarie']);
        assert.equal(e.territoire, 'France entière');
        // effectif, période longue, territoire choisi : courbe et tableau filtrés, retour à la France entière
        await page.locator('[data-carte-indicateur="effectif"]').click();
        await page.locator('[data-carte-choix="debut"]').selectOption('2013');
        await page.locator('.hf-carte-territoires path[data-territoire="13"]').click();
        e = await etat();
        assert.match(e.titre, /^Médecins \(ensemble\) au 1er janvier 2026 : de .+ à .+, .+ en France entière$/);
        assert.equal(e.legende, 'cercles');
        assert.ok(e.cercles >= 100, `cercles proportionnels (${e.cercles})`);
        assert.equal(e.territoire, 'Bouches-du-Rhône');
        assert.deepEqual(e.series, ['territoire', 'liberal', 'salarie']);
        assert.equal(e.annees.length, 14, "du 1er janvier 2013 au 1er janvier 2026");
        assert.equal(await page.locator('.hf-carte-territoires path[data-territoire="13"]').getAttribute('aria-pressed'), 'true');
        await page.locator('[data-carte-france]').click();
        e = await etat();
        assert.equal(e.territoire, 'France entière'); assert.deepEqual(e.series, ['france', 'liberal', 'salarie']);
        // tendance : dégradé divergent continu, référence France entière
        await page.locator('[data-carte-indicateur="tendance"]').click();
        e = await etat();
        assert.equal(e.legende, 'divergent');
        assert.equal(e.cercles, 0);
        assert.match(e.titre, /densité du 1er janvier 2013 au 1er janvier 2026 : de .+ % par an/);
        await page.locator('[data-carte-choix="reference"]').check();
        e = await etat();
        assert.match(e.titre, /par rapport à la France entière/);
        // demande de l'auteur (0.84) : en tendance, le tableau des évolutions à droite, sans courbe ; il suit le territoire
        const evo = () => page.locator('[data-carte-evolutions]').evaluate(t => ({ titre: t.caption.textContent, n: t.tBodies[0].rows.length, bas: [...t.tBodies[0].rows].at(-1).textContent }));
        assert.equal(await page.locator('.hf-carte-courbe').count(), 0, 'pas de courbe');
        const avant = await evo();
        assert.match(avant.titre, /France entière/); assert.equal(avant.n, 14); assert.match(avant.bas, /2013.*——$/);
        await page.locator('.hf-carte-territoires path[data-territoire="13"]').click();
        await page.mouse.move(2, 2);
        assert.match((await evo()).titre, /Bouches-du-Rhône/, 'tableau du territoire choisi');
        assert.equal(await page.locator('.hf-carte-territoires path[data-territoire="13"]').getAttribute('aria-pressed'), 'true', 'territoire mis en évidence');
        assert.match(await page.locator('.hf-carte-survol').first().textContent(), /^Bouches-du-Rhône : [+−]?[\d,]+ (% par an|pt par an)/, 'valeur sous la carte');
        await page.locator('.hf-carte-territoires path[data-territoire="13"]').click();
        // couleurs par mode : salariés et libéraux de teintes différentes
        await page.locator('[data-carte-indicateur="densite"]').click();
        await page.locator('[data-carte-choix="mode"]').selectOption('salarie');
        const sal = (await etat()).couleurs;
        await page.locator('[data-carte-choix="mode"]').selectOption('liberal');
        const lib = (await etat()).couleurs;
        assert.ok(sal.filter(c => lib.includes(c) && !c.startsWith('url')).length <= 2, 'teintes distinctes');
        await page.locator('[data-carte-niveau="regions"]').click();
        await page.locator('[data-carte-choix="profession"]').selectOption('kines');
        e = await etat();
        assert.equal(e.chemins, 18);
        assert.match(e.titre, /^Masseurs-kinésithérapeutes \(libéral ou mixte\) au 1er janvier 2026/);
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

test('courbe : graduations rondes (pas 1, 2, 2,5 ou 5 × 10^n, trois à cinq), bornes englobantes, séparateur français', async () => {
  const { graduationsRondes, formaterGraduation } = await import('../src/carte.js');
  const rond = p => { const e = 10 ** Math.floor(Math.log10(p)); return [1, 2, 2.5, 5, 10].some(k => Math.abs(p - k * e) < 1e-9 * p); };
  const cas = [[213305, 244811], [329, 353], [98, 127], [0, 3998], [0.03, 0.05], [5.8, 5.9], [100, 100], [0, 27], [1.2, 1.25]];
  for (const [a, b] of cas) {
    const t = graduationsRondes(a, b);
    assert.ok(t.length >= 3 && t.length <= 5, `${a}–${b} : ${t.length} graduations`);
    const pas = t[1] - t[0];
    assert.ok(rond(pas), `${a}–${b} : pas ${pas}`);
    assert.ok(t.every((v, i) => i === 0 || Math.abs(v - t[i - 1] - pas) < 1e-9 * Math.max(1, Math.abs(v))), `${a}–${b} : pas régulier`);
    assert.ok(t[0] <= a && t.at(-1) >= b, `${a}–${b} : bornes englobantes`);
    assert.ok(Math.abs(t[0] / pas - Math.round(t[0] / pas)) < 1e-6, `${a}–${b} : borne ronde`);
    const libelles = t.map(v => formaterGraduation(v, pas));
    assert.equal(new Set(libelles).size, t.length, `${a}–${b} : libellés distincts ${libelles}`);
  }
  assert.deepEqual(graduationsRondes(213305, 244811).map(v => formaterGraduation(v, 10000)), ['210\u202f000', '220\u202f000', '230\u202f000', '240\u202f000', '250\u202f000']);
  assert.deepEqual(graduationsRondes(329, 353), [320, 330, 340, 350, 360]);
});

// Retouches de l'auteur (0.81) : échelle de couleurs unique pour les départements et les régions, axe vertical
// de la courbe commun à tous les territoires (indicateur, mode, période), pas de courbe en tendance.
test('carte : même échelle de couleurs aux deux découpages ; axe de la courbe indépendant du territoire', () => {
  for (const indicateur of ['densite', 'tendance']) for (const profession of carte.professions.slice(0, 3).map(p => p.id)) {
    const dep = donneesCarte(carte, { profession, indicateur, niveau: 'departements' }), reg = donneesCarte(carte, { profession, indicateur, niveau: 'regions' });
    assert.deepEqual([reg.echelle.min, reg.echelle.max], [dep.echelle.min, dep.echelle.max], `${profession} ${indicateur} : mêmes bornes`);
    assert.deepEqual(reg.echelle.graduations.map(g => g.texte), dep.echelle.graduations.map(g => g.texte), `${profession} ${indicateur} : même légende`);
  }
  for (const [indicateur, niveau] of [['densite', 'departements'], ['densite', 'regions']]) {
    const sans = donneesCarte(carte, { indicateur, niveau });
    const codes = Object.keys(carte.fond[niveau]);
    const avec = codes.slice(0, 5).map(territoire => donneesCarte(carte, { indicateur, niveau, territoire }));
    const bornes = avec.map(d => d.courbe.bornes);
    assert.ok(bornes.every(b => b && b[0] < b[1]), `${indicateur} ${niveau} : bornes`);
    assert.ok(bornes.every(b => b[0] === bornes[0][0] && b[1] === bornes[0][1]), `${indicateur} ${niveau} : même axe quel que soit le territoire`);
    // les bornes englobent la France et chaque territoire
    for (const d of avec) {
      const vs = [...d.courbe.france.map(p => p.valeur), ...d.courbe.territoire.points.map(p => p.valeur)];
      assert.ok(vs.every(v => v >= d.courbe.bornes[0] - 1e-9 && v <= d.courbe.bornes[1] + 1e-9), `${indicateur} ${niveau} : valeurs dans l’axe`);
    }
    if (indicateur === 'densite') assert.deepEqual(sans.courbe.bornes, bornes[0], 'densité : le même axe sans territoire choisi');
  }
  assert.equal(donneesCarte(carte, { indicateur: 'tendance', territoire: '13' }).courbe.bornes, null, 'tendance : pas de courbe');
  // effectifs d'un territoire choisi (décision de l'auteur, 0.83) : ses vrais nombres, axe à sa mesure depuis zéro
  const eff = donneesCarte(carte, { indicateur: 'effectif', territoire: '48' });
  assert.equal(eff.courbe.bornes, null); assert.equal(eff.courbe.nombresDuTerritoire, true); assert.equal(eff.courbeDepuisZero, true);
  assert.equal(donneesCarte(carte, { indicateur: 'densite', territoire: '48' }).courbe.nombresDuTerritoire, false);
});

test('navigateur : en densité, l’axe de la courbe ne change pas d’un territoire à l’autre ; en effectifs, les nombres du territoire ; en tendance, un tableau sans courbe', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal, contexte } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie', reducedMotion: 'reduce' });
    await page.goto(env.adresse + '?perimetre=professions&panneau=info-professions&rubrique=cartographie');
    await page.waitForSelector('.hf-carte svg path');
    const axe = () => page.locator('.hf-carte-courbe svg text').evaluateAll(l => l.filter(t => t.getAttribute('text-anchor') === 'end').map(t => t.textContent));
    for (const indicateur of ['densite', 'effectif']) {
      await page.locator(`[data-carte-indicateur="${indicateur}"]`).click();
      await page.locator('.hf-carte-territoires path[data-territoire="75"]').click();
      const a = await axe();
      await page.locator('.hf-carte-territoires path[data-territoire="48"]').click();
      const b = await axe();
      assert.ok(a.length >= 2, `${indicateur} : graduations`);
      if (indicateur === 'densite') assert.deepEqual(b, a, `${indicateur} : même axe pour Paris et la Lozère`);
      else {
        // effectifs : axe à la mesure du territoire, depuis zéro, sans courbe France entière
        assert.notDeepEqual(b, a, 'effectifs : axe propre à la Lozère');
        assert.equal(b[0], '0');
        assert.deepEqual(await page.locator('.hf-carte-courbe [data-serie]').evaluateAll(l => l.map(x => x.dataset.serie)), ['territoire', 'liberal', 'salarie']);
      }
      assert.ok(await page.locator('.hf-carte-droite').isVisible(), `${indicateur} : volet de droite`);
    }
    await page.locator('[data-carte-indicateur="tendance"]').click();
    await page.locator('.hf-carte-territoires path[data-territoire="75"]').click();
    assert.ok(await page.locator('[data-carte-evolutions]').isVisible(), 'tendance : tableau des évolutions');
    assert.equal(await page.locator('.hf-carte-courbe').count(), 0, 'tendance : pas de courbe');
    assert.deepEqual(journal.erreurs, []);
    await contexte.close();
  } finally { await env.fermer(); }
});

// Version 0.83 (lot 1) : en mode « Ensemble », camemberts libéral ou mixte / salarié et courbes par mode.
test('mode « Ensemble » : parts par mode sur la somme des modes, courbes des sous-ensembles du territoire choisi', () => {
  const carte = JSON.parse(fs.readFileSync(path.join(RACINE, 'data/carte.json'), 'utf8'));
  const d = donneesCarte(carte, { profession: 'kines', mode: 'ensemble', indicateur: 'effectif' }, 2024);
  for (const t of d.territoires.filter(x => x.valeur != null)) {
    assert.deepEqual(t.parts.map(x => x.id), ['liberal', 'salarie']);
    // la valeur affichée reste l'ensemble publié ; la somme des modes peut s'en écarter d'une unité
    assert.ok(Math.abs(t.parts.reduce((s, x) => s + x.valeur, 0) - t.valeur) <= 2, t.nom);
  }
  assert.deepEqual(d.courbe.sous.map(s => s.id), ['liberal', 'salarie']);
  const avec = donneesCarte(carte, { profession: 'kines', mode: 'ensemble', indicateur: 'densite', territoire: '75' }, 2024);
  assert.equal(avec.territoires[0].parts, null, 'densité : pas de camembert');
  const dernier = s => s.points.at(-1).valeur;
  const P = carte.professions.find(p => p.id === 'kines');
  assert.equal(dernier(avec.courbe.sous[0]), P.indicateurs.densite.liberal.departements.par_annee[avec.fin]['75'], 'sous-ensembles du territoire choisi');
  // l'axe reste commun à tous les territoires
  assert.deepEqual(avec.courbe.bornes, donneesCarte(carte, { profession: 'kines', mode: 'ensemble', indicateur: 'densite', territoire: '48' }, 2024).courbe.bornes);
  const seul = donneesCarte(carte, { profession: 'kines', mode: 'liberal', indicateur: 'effectif' }, 2024);
  assert.equal(seul.territoires[0].parts, null); assert.deepEqual(seul.courbe.sous, []);
  const inf = donneesCarte(carte, { profession: 'infirmiers', indicateur: 'effectif' }, 2024);
  assert.ok(!inf.modes.includes('ensemble')); assert.equal(inf.territoires[0].parts, null); assert.deepEqual(inf.courbe.sous, []);
});

test('navigateur : « Effectifs » en mode « Ensemble » : camemberts, légende des parts, valeurs au survol et au clavier', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal, contexte } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie', reducedMotion: 'reduce' });
    await page.goto(env.adresse + '?perimetre=professions&panneau=info-professions&rubrique=cartographie');
    await page.waitForSelector('.hf-carte svg path');
    assert.equal(await page.locator('[data-carte-indicateur="effectif"]').textContent(), 'Effectifs');
    await page.locator('[data-carte-indicateur="effectif"]').click();
    assert.ok(await page.locator('.hf-carte-cercles path').count() > 100, 'secteurs des camemberts');
    assert.deepEqual(await page.locator('.hf-carte-statuts li').allTextContents(), ['Libéral ou mixte', 'Salarié']);
    assert.match(await page.locator('.hf-carte-legende-cercles').getAttribute('aria-label'), /partagés entre libéral ou mixte et salarié/);
    const p75 = page.locator('.hf-carte-territoires path[data-territoire="75"]');
    assert.match(await p75.getAttribute('aria-label'), /^Paris : [\d\u202f\u00a0]+ \(libéral ou mixte [\d\u202f\u00a0]+, soit \d+\u00a0% ; salarié [\d\u202f\u00a0]+, soit \d+\u00a0%\)$/);
    await p75.focus();
    assert.match(await page.locator('.hf-carte-survol').first().textContent(), /^Paris : .+libéral ou mixte/, 'valeur au clavier');
    // un clic sur un territoire reste possible malgré les camemberts posés dessus
    await page.locator('.hf-carte-territoires path[data-territoire="13"]').click();
    assert.equal(await page.locator('.hf-carte-territoire strong').textContent(), 'Bouches-du-Rhône');
    assert.match(await page.locator('.hf-carte-courbe .hf-carte-legende').textContent(), /^EnsembleLibéral ou mixteSalarié/);
    // un mode seul : disques pleins
    await page.locator('[data-carte-choix="mode"]').selectOption('salarie');
    assert.equal(await page.locator('.hf-carte-cercles path').count(), 0);
    assert.equal(await page.locator('.hf-carte-statuts').count(), 0);
    assert.deepEqual(journal.erreurs, []);
    await contexte.close();
  } finally { await env.fermer(); }
});

// Version 0.83 (lot 3) : page « Cartographie de l'offre de soins ».
test('navigateur : page « Cartographie de l’offre de soins » : son bouton, onglets, réglages dans l’adresse, « Agrandir », retour', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');
  try {
    for (const [w, h] of [[1440, 900], [1024, 768], [390, 844]]) {
      await t.test(`${w} px`, async () => {
        const { page, journal, contexte } = await ouvrir(env, { viewport: { width: w, height: h }, volet: 'replie', reducedMotion: 'reduce' });
        await page.goto(env.adresse);
        await page.waitForSelector('[data-noeud]');
        // la rangée de boutons de l'en-tête tient sur la largeur, sans déborder
        const rangee = await page.locator('.hf-entrees .hf-outil').evaluateAll(l => l.map(b => { const r = b.getBoundingClientRect(); return { texte: b.innerText.trim(), droite: r.right, haut: Math.round(r.top) }; }));
        assert.equal(rangee.at(-1).texte, w >= 1360 ? 'Cartographie de l’offre' : 'Cartes', 'dernier bouton, forme courte sur un petit écran');
        assert.ok(rangee.every(b => b.droite <= w), `boutons dans la largeur (${w} px)`);
        assert.equal(new Set(rangee.map(b => b.haut)).size, 1, 'une seule rangée');
        await page.locator('.hf-cartes-bouton').click();
        await page.waitForSelector('.hf-page-cartes .hf-carte svg path');
        assert.equal(new URL(page.url()).searchParams.get('cartes'), 'professions');
        assert.match(await page.locator('[data-cartes-chapeau]').textContent(), /pas des montants/);
        // étiquettes de l'axe de la courbe à la taille du texte de légende, même dans la page (courbe non grossie)
        const hauteurs = await page.locator('.hf-page-cartes .hf-carte-courbe svg text').evaluateAll(l => l.map(t => t.getBoundingClientRect().height));
        assert.ok(hauteurs.length && hauteurs.every(x => x < 18), `étiquettes de ${Math.max(...hauteurs).toFixed(1)} px`);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, 'pas de débordement');
        assert.ok(await page.locator('.hf-principal').evaluate(m => m.closest('[inert]') !== null), 'diagramme hors de la lecture');
        // réglages dans l'adresse, rouverts au rechargement
        await page.locator('[data-carte-indicateur="effectif"]').click();
        await page.locator('.hf-page-cartes .hf-carte-territoires path[data-territoire="13"]').click();
        await page.waitForFunction(() => new URLSearchParams(location.search).get('carte') === 'indicateur-effectif.territoire-13');
        await page.reload();
        await page.waitForSelector('.hf-page-cartes .hf-carte svg path');
        assert.equal(await page.locator('.hf-page-cartes .hf-carte-territoire strong').textContent(), 'Bouches-du-Rhône');
        // onglets, au clavier
        await page.locator('[data-cartes-onglet="professions"]').focus();
        await page.keyboard.press('ArrowRight');
        await page.waitForSelector('.hf-page-cartes .hf-carte-etab svg path');
        assert.equal(await page.locator('[data-cartes-onglet="etablissements"]').getAttribute('aria-selected'), 'true');
        assert.equal(new URL(page.url()).searchParams.get('cartes'), 'etablissements');
        if (w === 1440) {
          await page.addScriptTag({ path: AXE });
          const r = await page.evaluate(async () => (await window.axe.run(document.querySelector('.hf-page-cartes'), { runOnly: ['wcag2a', 'wcag2aa'] })).violations.map(v => `${v.id} : ${v.nodes.length}`));
          assert.deepEqual(r, [], 'axe');
        }
        // « Retour au diagramme » à droite, là où se trouvait le bouton qui ouvre la page
        const retour = await page.locator('[data-retour-diagramme]').boundingBox();
        assert.ok(retour.x + retour.width <= w && retour.x + retour.width > w - 40, `retour à droite : ${retour.x + retour.width}`);
        if (w > 390) assert.ok(rangee.at(-1).droite - 20 > retour.x && rangee.at(-1).droite - 20 < retour.x + retour.width && rangee.at(-1).haut + 15 > retour.y && rangee.at(-1).haut + 15 < retour.y + retour.height, 'sous la souris');
        await page.locator('[data-retour-diagramme]').click();
        await page.waitForSelector('[data-noeud]');
        assert.equal(await page.locator('.hf-page-cartes').count(), 0);
        assert.equal(new URL(page.url()).searchParams.get('cartes'), null);
        // « Agrandir » depuis la fenêtre « i » : mêmes réglages ; retour à la fenêtre
        await page.goto(env.adresse + '?panneau=info-etablissements&rubrique=capacites&carte=indicateur-capacites.detail-activite');
        await page.waitForSelector('.hf-carte-etab svg path');
        await page.locator('[data-carte-agrandir="etablissements"]').click();
        await page.waitForSelector('.hf-page-cartes .hf-carte-etab svg path');
        assert.equal(await page.locator('.hf-page-cartes [data-etab-choix="detail"]').inputValue(), 'activite');
        assert.deepEqual(Object.fromEntries(new URL(page.url()).searchParams), { cartes: 'etablissements', carte: 'indicateur-capacites.detail-activite' });
        await page.keyboard.press('Escape');
        await page.waitForSelector('.hf-indicateur-fenetre .hf-carte-etab svg path');
        assert.equal(new URL(page.url()).searchParams.get('rubrique'), 'capacites');
        assert.deepEqual(journal.erreurs, []);
        await contexte.close();
      });
    }
  } finally { await env.fermer(); }
});

// Version 0.84 : tableau des évolutions en tendance.
test('tendance : densité, évolution sur un an et cumulée, cohérentes avec la moyenne annuelle de la carte', () => {
  const carte = JSON.parse(fs.readFileSync(path.join(RACINE, 'data/carte.json'), 'utf8'));
  const lire = t => +t.replace(/[\s\u00a0\u202f%]/g, '').replace('−', '-').replace(',', '.');
  for (const [profession, territoire] of [['medecins', null], ['medecins', '48'], ['kines', '75'], ['infirmiers', '13']]) {
    const d = donneesCarte(carte, { profession, indicateur: 'tendance', territoire }), E = d.evolutions, l = [...E.lignes].reverse();
    assert.equal(l.length, d.fin - d.debut + 1); assert.equal(l[0].annee, d.debut);
    assert.deepEqual([l[0].annuelle, l[0].cumulee], ['—', '—']);
    // les évolutions annuelles s'enchaînent en l'évolution cumulée, aux arrondis près
    let k = 1;
    for (const x of l.slice(1)) { k *= 1 + lire(x.annuelle) / 100; assert.ok(Math.abs((k - 1) * 100 - lire(x.cumulee)) < 0.1 * l.length, `${profession} ${x.annee}`); }
    const n = l.length - 1, moyenne = (Math.pow(1 + lire(l[n].cumulee) / 100, 1 / n) - 1) * 100;
    assert.ok(Math.abs(moyenne - parseFloat(E.moyenne.replace('−', '-').replace('+', '').replace(',', '.'))) < 0.11, `${profession} : ${moyenne} / ${E.moyenne}`);
  }
  assert.equal(donneesCarte(carte, { indicateur: 'densite' }).evolutions, null);
});

// Demande de l'auteur (0.89) : le premier bouton par défaut ; ensuite, la page rouvre sur le dernier onglet et les derniers réglages.
test('navigateur : page des cartes rouverte sur le dernier onglet et les derniers réglages, aussi après « précédent » et après la démo', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal, contexte } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
    const actif = attribut => page.locator(`[${attribut}][aria-pressed="true"]`).getAttribute(attribut);
    const ouvre = async () => { await page.locator('.hf-cartes-bouton').click(); await page.locator('.hf-page-cartes .hf-carte-dessin').waitFor(); };
    await page.goto(env.adresse); await page.waitForSelector('[data-noeud]');
    await ouvre();
    assert.equal(await actif('data-carte-indicateur'), Object.keys(INDICATEURS)[0], 'professionnels : premier bouton');
    await page.locator('[data-carte-indicateur="tendance"]').click();
    await page.locator('[data-cartes-onglet="etablissements"]').click();
    await page.locator('[data-etab-indicateur]').first().waitFor();
    assert.equal(await actif('data-etab-indicateur'), Object.keys(INDICATEURS_ETAB)[0], 'établissements : premier bouton');
    await page.locator('[data-etab-indicateur="densite"]').click();
    const verifier = async quand => {
      assert.equal(await page.locator('.hf-page-cartes').getAttribute('data-cartes'), 'etablissements', `${quand} : dernier onglet`);
      assert.equal(await actif('data-etab-indicateur'), 'densite', `${quand} : établissements`);
      await page.locator('[data-cartes-onglet="professions"]').click();
      await page.locator('[data-carte-indicateur]').first().waitFor();
      assert.equal(await actif('data-carte-indicateur'), 'tendance', `${quand} : professionnels`);
      await page.locator('[data-cartes-onglet="etablissements"]').click();
      await page.locator('[data-etab-indicateur]').first().waitFor();
    };
    await page.locator('[data-retour-diagramme]').click();
    await page.locator('.hf-indicateurs .hf-choix', { hasText: 'ONDAM' }).click();
    await ouvre(); await verifier('après un autre périmètre');
    // « précédent » du navigateur : l'adresse du diagramme ne porte pas ces réglages, ils sont gardés
    await page.locator('[data-retour-diagramme]').click();
    await page.locator('.hf-indicateurs .hf-choix', { hasText: 'DCSi' }).click();
    await page.waitForFunction(() => /perimetre=dcsi/.test(location.search));
    await page.goBack();
    await page.waitForFunction(() => /perimetre=ondam/.test(location.search));
    await ouvre(); await verifier('après « précédent »');
    await page.locator('[data-retour-diagramme]').click();
    await page.locator('.hf-demo-bouton').click();
    await page.getByRole('button', { name: 'Suivant →' }).click();
    await ouvre(); await verifier('après la démo');
    assert.deepEqual(journal.erreurs, []);
    await contexte.close();
  } finally { await env.fermer(); }
});
