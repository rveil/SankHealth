// Médecins libéraux par secteur conventionnel (version 0.53.0) : valeurs
// relevées dans les extraits, données écrites par outils/importer-secteurs.mjs,
// conservation des montants (bandes = bloc, financeur par financeur), état et
// adresse, navigation, comparaison et export, rendu dans le navigateur.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { chargerTout, lireJson, lireTexte, ANNEES } from './aides.mjs';
import { lireEtat, ecrireEtat, secteursPossibles } from '../src/etat.js';
import { grapheDeLaVue } from '../src/vue.js';
import { comparer } from '../src/comparaison.js';
import { lignesCsv } from '../src/export-csv.js';
import { etatZoom, etatSecteurs, etatRemonter, etatClicVide, etatModes, cheminDe, VUE_ENSEMBLE } from '../src/navigation.js';
import {
  construire, calculer, page, ligneTrouvee, TABLEAU2, TABLEAU5, TABLEAU1_SPE, TABLEAU1_MG, TABLEAU4_MG, TEXTES, F11, F12, SECTEURS, HONORAIRES, EFFECTIFS,
} from '../outils/importer-secteurs.mjs';
import { SAUT, demarrer, ouvrir, dessinAJour } from './navigateur.mjs';

const { donnees, modele: M } = await chargerTout();
const SE = M.SECTEURS;
const TOL = 1e-9;
const somme = o => Object.values(o || {}).reduce((s, x) => s + x, 0);

test('extraits : chaque valeur relevée figure sur sa page, et les extraits sont ceux décrits', () => {
  const t12 = lireTexte(F12), t11 = lireTexte(F11);
  for (const [k, l] of Object.entries(TABLEAU2)) assert.ok(ligneTrouvee(page(t12, 3), l), `fiche 12, tableau 2 : ${k}`);
  for (const [k, l] of Object.entries(TABLEAU5)) assert.ok(ligneTrouvee(page(t12, 7), l, 1), `fiche 12, tableau 5 : ${k}`);
  for (const [k, l] of Object.entries(TABLEAU1_SPE)) assert.ok(ligneTrouvee(page(t12, 1), l), `fiche 12, tableau 1 : ${k}`);
  for (const [k, l] of Object.entries(TABLEAU1_MG)) assert.ok(ligneTrouvee(page(t11, 1), l), `fiche 11, tableau 1 : ${k}`);
  for (const [k, l] of Object.entries(TABLEAU4_MG)) assert.ok(ligneTrouvee(page(t11, 4), l), `fiche 11, tableau 4 : ${k}`);
  for (const [k, x] of Object.entries(TEXTES)) assert.ok(x.motif.test(page(lireTexte(x.fichier), x.page)), `texte : ${k}`);
  // une valeur altérée n'est pas retrouvée
  assert.equal(ligneTrouvee(page(t12, 3), { ...TABLEAU2.spec_ophtalmologie, v: [402, 573, 1052, 281, 2307] }), false);
  // empreintes des extraits data.ameli (sources/data-ameli/LISEZMOI.md)
  const lz = lireTexte('sources/data-ameli/LISEZMOI.md');
  for (const f of [HONORAIRES, EFFECTIFS]) assert.ok(lz.includes(crypto.createHash('sha256').update(fs.readFileSync(new URL('../' + f, import.meta.url))).digest('hex')), f);
});

test('data/secteurs.json est celui que produit le script d’import', () => {
  assert.deepEqual(lireJson('data/secteurs.json'), JSON.parse(JSON.stringify(construire())), 'relancer node outils/importer-secteurs.mjs --ecrire');
});

test('parts : trois secteurs qui totalisent 100 %, chaque année ; dépassements et cotisations bornés ; statut', () => {
  const D = donnees.secteurs;
  for (const [id, d] of Object.entries(D.noeuds)) {
    assert.deepEqual(d.parts.map(r => r.annee), ANNEES, id);
    for (const r of d.parts) {
      assert.deepEqual(Object.keys(r.valeurs), SECTEURS, `${id} ${r.annee}`);
      assert.ok(Math.abs(somme(r.valeurs) - 1) < 1e-5, `${id} ${r.annee} : ${somme(r.valeurs)}`);
      assert.ok(Object.values(r.valeurs).every(x => x >= 0), `${id} ${r.annee} : part négative`);
      // parts de 2025 des spécialités publiées par la DREES : calculées ; ailleurs, estimées
      const publie = r.annee === 2025 && id.startsWith('spec_') || (r.annee === 2025 && id === 'autres.ms');
      assert.equal(r.statut, publie ? 'calcule' : 'estime', `${id} ${r.annee}`);
    }
    for (const r of d.depassements) for (const x of Object.values(r.valeurs)) assert.ok(x >= 0 && x < 0.5, `${id} ${r.annee} : dépassements ${x}`);
    for (const x of Object.values(d.cotisations.par_annee)) assert.ok(x.secteur_1 >= 0 && x.secteur_1 < 0.1, `${id} : cotisations`);
  }
  // secteur 1 : dépassements les plus faibles ; hors Optam : les plus forts (hors imagerie, au secteur 1 tiré d'une autre source)
  for (const [id, d] of Object.entries(D.noeuds)) for (const r of d.depassements) {
    assert.ok(r.valeurs.s1 <= r.valeurs.s2o && r.valeurs.s2o <= r.valeurs.s2n, `${id} ${r.annee} : ordre des dépassements`);
  }
});

test('spécialistes : parts de 2021 et de 2025 de la DREES retrouvées ; dépassements recalculés proches du montant publié', () => {
  const { controles: c } = calculer();
  // 2021 (texte de la fiche 12) : secteur 1 45 %, Optam 23 %, secteur 2 52 % du total, centres de santé compris
  assert.ok(Math.abs(c.p21.s1 * 0.97 - 0.45) < 1e-9 && Math.abs(c.p21.s2o * 0.97 - 0.23) < 1e-9);
  // structure 2021 par spécialité ajustée sur ces parts (poids : montants de 2025)
  const res = calculer().res;
  const lignes = [...Object.keys(TABLEAU2).filter(k => k !== 'total'), 'autres.ms'];
  const poids = id => (id === 'autres.ms' ? TABLEAU2.total.v[4] - TABLEAU2.total.v[3] - lignes.slice(0, -1).reduce((s, x) => s + TABLEAU2[x].v[0] + TABLEAU2[x].v[1] + TABLEAU2[x].v[2], 0)
    : TABLEAU2[id].v[0] + TABLEAU2[id].v[1] + TABLEAU2[id].v[2]);
  for (const a of ANNEES) {
    const W = lignes.reduce((s, id) => s + poids(id), 0);
    for (const s of SECTEURS) {
      const agg = lignes.reduce((x, id) => x + poids(id) * res[id][a].parts[s], 0) / W;
      assert.ok(Math.abs(agg - c.cible(a)[s]) < 1e-6, `${a} ${s} : ${agg} au lieu de ${c.cible(a)[s]}`);
    }
  }
  // dépassements des cabinets en 2025 (tableau 5 × graphique 3) : 2,1 Md€ publiés, centres de santé compris
  const d = somme(c.depTotal);
  assert.ok(d > 2050 && d < 2150, `dépassements recalculés : ${d} M€`);
});

test('modèle : au zoom, chaque bloc de médecins cède la place à trois bandes dont la somme égale le bloc, flux par flux, chaque année', () => {
  for (const y of ANNEES) for (const p of ['csbm', 'dcsi']) for (const ent of ['agg_med', 'mg', 'ms', 'spec_ophtalmologie', 'imagerie', 'mg_mep']) {
    const e = lireEtat(`?annee=${y}&perimetre=${p}&entite=${ent}&isoler=1&secteurs=1`, M);
    assert.equal(e.secteurs, true, `${y} ${p} ${ent}`);
    const v = grapheDeLaVue(M, e), v0 = grapheDeLaVue(M, { ...e, secteurs: false });
    const bandes = Object.values(v.graphe.nodes).filter(n => n.secteurDe);
    assert.ok(bandes.length >= 3, `${y} ${p} ${ent} : bandes`);
    assert.ok(Object.values(v.graphe.nodes).filter(n => n.col === 1).every(n => n.secteurDe), `${y} ${p} ${ent} : tout bloc de médecins est subdivisé`);
    // somme des bandes = bloc ; flux entrants de chaque financeur = ceux du bloc
    for (const b of new Set(bandes.map(n => n.secteurDe))) {
      const bs = bandes.filter(n => n.secteurDe === b), n0 = v0.graphe.nodes[b];
      assert.ok(n0, `${y} ${ent} : bloc ${b} sans les secteurs`);
      assert.ok(Math.abs(somme(Object.fromEntries(bs.map(n => [n.id, n.value]))) - n0.value) < 1e-9, `${y} ${p} ${b}`);
      const entrees = (g, ids) => { const r = {}; for (const l of g.links) if (ids.includes(l.b)) r[l.a] = (r[l.a] || 0) + l.value; return r; };
      const e1 = entrees(v.graphe, bs.map(n => n.id)), e0 = entrees(v0.graphe, [b]);
      for (const k of new Set([...Object.keys(e1), ...Object.keys(e0)])) assert.ok(Math.abs((e1[k] || 0) - (e0[k] || 0)) < 1e-9, `${y} ${p} ${b} ← ${k}`);
      for (const n of bs) assert.equal(n.prov.statut, 'estime', `${n.id} : statut`);
    }
    // aucun flux négatif ; totaux de la vue inchangés
    assert.ok(v.graphe.links.every(l => l.value > 0), `${y} ${p} ${ent} : flux positifs`);
    assert.ok(Math.abs(v.graphe.total - v0.graphe.total) < 1e-9, `${y} ${p} ${ent} : total`);
    const dest = g => Object.values(g.nodes).filter(n => n.col === 3).reduce((s, n) => s + n.value, 0);
    assert.ok(Math.abs(dest(v.graphe) - dest(v0.graphe)) < 1e-9, `${y} ${p} ${ent} : destinations`);
  }
});

test('financeurs par secteur : somme égale au financement du bloc, aucun négatif ; dépassements payés par les complémentaires et les ménages', () => {
  const offreurs = Object.fromEntries(donnees.consommation.offreurs.map(o => [o.id, o]));
  for (const y of ANNEES) for (const id of ['mg', 'ms']) {
    const v = SE.ventilation(id, y), f = offreurs[id].financement.par_annee[y];
    for (const c of Object.keys(f)) {
      const s = SECTEURS.reduce((x, k) => x + (v.financement[k][c] || 0), 0);
      assert.ok(Math.abs(s - f[c]) < 1e-9, `${y} ${id} ${c}`);
    }
    for (const k of SECTEURS) {
      assert.ok(Object.values(v.financement[k]).every(x => x >= -TOL), `${y} ${id} ${k} : financement négatif`);
      assert.ok(Math.abs(somme(v.financement[k]) - v.montant[k]) < 1e-9, `${y} ${id} ${k} : montant`);
    }
    // la part des complémentaires et des ménages croît du secteur 1 au secteur 2 hors Optam
    const part = k => ((v.financement[k].amc || 0) + (v.financement[k].menages || 0)) / v.montant[k];
    assert.ok(part('s1') < part('s2o') && part('s2o') < part('s2n'), `${y} ${id} : ${SECTEURS.map(part)}`);
    // les cotisations prises en charge vont au seul secteur 1
    assert.equal(v.cotisations.s2o + v.cotisations.s2n, 0);
  }
  // écart affiché : dépassements calculés au-delà de ce que paient complémentaires et ménages (membres supposés financés comme l'offreur)
  const v = SE.ventilation('ms', 2025);
  assert.ok(v.ecartDepassements >= 0 && v.ecartDepassements < 0.05, `écart ${v.ecartDepassements}`);
  assert.deepEqual([...v.plafonnes].sort(), ['spec_gynecologie', 'spec_orthopedie']);
});

test('état : la case n’est proposée que dans le zoom des médecins, en CSBM et DCSi ; exclusive des modes', () => {
  for (const id of ['agg_med', 'mg', 'ms', 'mg_hors_mep', 'spec_psychiatrie', 'imagerie', 'autres.ms']) {
    assert.equal(secteursPossibles(M, id, 'csbm'), true, id);
    assert.equal(secteursPossibles(M, id, 'dcsi'), true, id);
    assert.equal(secteursPossibles(M, id, 'ondam'), false, id);
  }
  for (const id of ['chu_chr', 'agg_paramed', 'mk', 'secu', 'salaires']) assert.equal(secteursPossibles(M, id, 'csbm'), false, id);
  assert.equal(lireEtat('?entite=ms&secteurs=1', M).secteurs, false, 'hors zoom');
  assert.equal(lireEtat('?entite=chu_chr&isoler=1&secteurs=1', M).secteurs, false, 'autre bloc');
  assert.equal(lireEtat('?entite=ms&isoler=1&secteurs=1&perimetre=ondam', M).secteurs, false, 'ONDAM');
  const m = lireEtat('?entite=ms&isoler=1&secteurs=1&modes=1', M);
  assert.equal(m.modes, true); assert.equal(m.secteurs, false, 'les modes l’emportent');
  // aller-retour de l'adresse
  for (const q of ['entite=agg_med&isoler=1&detailler=1&secteurs=1', 'entite=ms&isoler=1&detailler=1&secteurs=1&selection=spec_orl%40s2o', 'annee=2023&entite=spec_orl&isoler=1&secteurs=1']) {
    const e = lireEtat('?' + q, M);
    assert.equal(ecrireEtat(e, M), q, q);
    assert.deepEqual(lireEtat('?' + ecrireEtat(e, M), M), e);
  }
  // une bande en entité ouvre le zoom de son bloc, par secteur, la bande sélectionnée
  const b = lireEtat('?entite=spec_orl@s2n', M);
  assert.deepEqual([b.entite, b.isoler, b.secteurs, b.selection], ['spec_orl', true, true, 'spec_orl@s2n']);
  // décochée, une bande n'existe pas
  assert.equal(lireEtat('?entite=ms&isoler=1&selection=spec_orl%40s2n', M).selection, null);
});

test('navigation : case, zoom, remontée, clic dans le vide, modes, vue d’ensemble', () => {
  let e = lireEtat('?entite=ms&isoler=1', M);
  e = { ...e, ...etatSecteurs(M, e) };
  assert.equal(e.secteurs, true);
  // zoom sur une bande : son bloc, par secteur, la bande sélectionnée
  const z = { ...e, ...etatZoom(M, e, 'spec_orl@s1') };
  assert.deepEqual([z.entite, z.secteurs, z.selection], ['spec_orl', true, 'spec_orl@s1']);
  assert.deepEqual(cheminDe(M, 'spec_orl@s1').map(c => c.libelle).slice(-2), ['Oto-rhino-laryngologie', 'Secteur 1']);
  // remonter et clic dans le vide : la case reste cochée
  assert.equal(etatRemonter(M, z, 'agg_med').secteurs, true);
  assert.equal(etatClicVide(M, { ...z, selection: null }).secteurs, true);
  // décocher : la bande sélectionnée cède la place à son bloc
  const d = etatSecteurs(M, z);
  assert.equal(d.secteurs, false); assert.equal(d.selection, null);
  assert.equal(etatSecteurs(M, { ...e, selection: 'spec_orl@s2o' }).selection, 'spec_orl');
  // zoom sur un autre bloc, modes, vue d'ensemble : décochée
  assert.equal(etatZoom(M, e, 'chu_chr').secteurs, false);
  assert.equal(etatModes(M, e, 'ms').secteurs, false);
  assert.equal(VUE_ENSEMBLE.secteurs, false);
});

test('comparaison d’années et export : les bandes y figurent, sous le nom de leur bloc', () => {
  const e = lireEtat('?annee=2025&entite=mg&isoler=1&secteurs=1&comparer=2021', M);
  assert.equal(e.comparer, 2021);
  const g = grapheDeLaVue(M, e).graphe;
  const c = comparer(M, g, e, e.comparer);
  for (const id of ['mg_hors_mep@s1', 'mg_hors_mep@s2o', 'mg_mep@s2n']) assert.ok(c.noeuds[id] && c.noeuds[id].ref > 0, `comparaison : ${id}`);
  const lignes = lignesCsv({ graphe: g, modele: M, donnees, annee: 2025, perimetre: 'csbm', comparaison: c });
  const noeuds = lignes.filter(l => l[0] === 'Nœud');
  const l = noeuds.find(x => x[1] === 'mg_mep@s2o');
  assert.ok(l, 'export : bande');
  assert.ok(l.includes('Médecins généralistes à expertise particulière (MEP, exclus ou non) — Secteur 2 Optam'.replace('exclus', 'exclusifs')), 'libellé : bloc et secteur');
  assert.ok(!noeuds.some(x => x[1] === 'mg_mep'), 'le bloc subdivisé n’est plus un nœud');
});

test('effectifs par secteur (data.ameli) : secteur 3 compris ; 2024, ensemble des médecins', () => {
  const r = SE.effectifs('agg_med', 2024);
  assert.deepEqual(r.valeurs, { s1: 76910, s2o: 17293, s2n: 17029, s3: 927 });
  for (const id of ['agg_med', 'mg', 'ms', 'spec_orthopedie', 'imagerie']) for (const y of ANNEES) assert.ok(SE.effectifs(id, y), `${id} ${y}`);
});

// Rendu : bandes jointives, accolade et nom du bloc, case dans le fil
// d'Ariane, fiche « Par secteur conventionnel », quatre largeurs d'écran.
test('navigateur : case « Par secteur conventionnel », bandes et accolades, fiche', { skip: SAUT, timeout: 300000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [w, h] of [[1440, 900], [1024, 768], [768, 1024], [390, 844]]) {
      const { page, journal, contexte } = await ouvrir(env, { viewport: { width: w, height: h }, volet: 'replie', reducedMotion: 'reduce' });
      // zoom sur les médecins libéraux : la case est proposée, décochée
      await page.goto(env.adresse + '?entite=agg_med&isoler=1');
      await page.waitForSelector('[data-noeud]');
      const caseS = page.locator('[data-case="secteurs"]');
      assert.equal(await caseS.count(), 1, `${w} px : case`);
      assert.equal(await caseS.isChecked(), false);
      assert.equal(await page.locator('[data-noeud="mg@s1"]').count(), 0);
      await caseS.check();
      await page.waitForSelector('[data-noeud="mg@s1"]');
      await dessinAJour(page);
      assert.match(page.url(), /secteurs=1/, `${w} px : adresse`);
      const m = await page.evaluate(() => {
        const r = id => { const x = document.querySelector(`[data-noeud="${id}"] rect`); return x ? { y: +x.getAttribute('y'), h: +x.getAttribute('height') } : null; };
        const largeurPage = document.documentElement.scrollWidth - document.documentElement.clientWidth;
        return {
          bandes: ['ms@s1', 'ms@s2o', 'ms@s2n'].map(r), accolades: [...document.querySelectorAll('[data-accolade-secteurs]')].map(x => x.getAttribute('data-accolade-secteurs')).sort(),
          noms: [...document.querySelectorAll('[data-nom-bloc]')].map(x => x.getAttribute('data-nom-bloc')), debordement: largeurPage,
        };
      });
      assert.ok(m.bandes.every(Boolean), `${w} px : trois bandes`);
      for (let i = 1; i < 3; i++) assert.ok(Math.abs(m.bandes[i].y - (m.bandes[i - 1].y + m.bandes[i - 1].h) - 1) < 0.01, `${w} px : bandes jointives`);
      assert.deepEqual(m.accolades, ['mg', 'ms'], `${w} px : accolades`);
      assert.ok(m.noms.includes('ms') && m.noms.includes('mg'), `${w} px : noms des blocs`);
      assert.ok(m.debordement <= 0, `${w} px : défilement horizontal`);
      // zoom sur les spécialistes : 36 bandes ; fiche d'une bande
      await page.goto(env.adresse + '?entite=ms&isoler=1&secteurs=1&selection=spec_ophtalmologie%40s2n');
      await page.waitForSelector('[data-noeud="spec_ophtalmologie@s2n"]');
      await page.waitForSelector('[data-secteurs="spec_ophtalmologie"]', { state: 'attached' });
      assert.equal(await page.locator('[data-noeud*="@"]').count(), 36, `${w} px : 12 blocs × 3`);
      assert.equal(await page.locator('[data-secteurs] tr.courante[data-secteur="s2n"]').count(), 1, `${w} px : ligne de la bande`);
      assert.equal(await page.locator('[data-secteurs] tr[data-secteur="s3"]').count(), 1, `${w} px : secteur 3`);
      // décocher : retour aux blocs
      await page.locator('[data-case="secteurs"]').uncheck();
      await page.waitForSelector('[data-noeud="spec_ophtalmologie"]');
      assert.doesNotMatch(page.url(), /secteurs=1/);
      // hors des médecins : pas de case
      await page.goto(env.adresse + '?entite=chu_chr&isoler=1');
      await page.waitForSelector('[data-noeud]');
      assert.equal(await page.locator('[data-case="secteurs"]').count(), 0, `${w} px : pas de case hors médecins`);
      assert.deepEqual(journal.erreurs, [], `${w} px : console`);
      await contexte.close();
    }
  } finally {
    await env.fermer();
  }
});
