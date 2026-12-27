// Périmètre « Établissements » (version 0.90) : l'activité et les capacités des établissements, en volumes.
// Exactitude des volumes, conservation, zoom, adresse, fiches, exports ; dans le navigateur : case, unités, fiche, accessibilité.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chargerTout, RACINE } from './aides.mjs';
import { SAUT, demarrer } from './navigateur.mjs';
import { grapheDeLaVue, bascules } from '../src/vue.js';
import { lireEtat, ecrireEtat, PERIMETRES, comparaisonPossible } from '../src/etat.js';
import { fmtVolume } from '../src/activite.js';
import { contenuFicheActivite, bandeauActivite, volumeNomme, lacune, fichePerimetreActivite } from '../src/activite-vue.js';
import { caseEtablissements } from '../src/etablissements.js';
import { construireCsv, lireCsv } from '../src/export-csv.js';
import { indexDesEntites, rechercher } from '../src/index-entites.js';
import { cheminDe, modesProposes } from '../src/navigation.js';

const { modele, donnees } = await chargerTout();
const V = modele.ACTIVITE, ANNEES = V.annees();
const vue = q => grapheDeLaVue(modele, lireEtat('perimetre=etablissements&' + q, modele));
const lignesCsv = f => { const [h, ...l] = fs.readFileSync(path.join(RACINE, 'sources/drees-sae', f), 'utf8').trim().split('\n').map(x => x.split(';')); return l.map(x => Object.fromEntries(h.map((k, i) => [k, x[i]]))); };
const SAE = lignesCsv('sae-activite-departements-2021-2025.csv'), LITS = lignesCsv('sae-lits-places-departements-2021-2025.csv');

test('volumes : chaque flux est la somme des lignes de l’extrait de la SAE, chaque année et dans chaque unité', () => {
  const T = { seances: 'mco' };
  for (const a of ANNEES) for (const u of V.UNITES) {
    const g = V.graphe(a, { unite: u.id });
    for (const [act, cles] of Object.entries(u.sources)) {
      const base = u.id === 'lits' ? LITS.filter(l => cles.includes(l.capacite)) : SAE.filter(l => cles.includes(l.indicateur));
      const attendu = base.filter(l => l.annee === String(a) && l.activite === (T[act] || act)).reduce((t, l) => t + Number(l.valeur), 0);
      assert.equal(g.nodes['act.' + act] ? g.nodes['act.' + act].value : 0, attendu, `${a} ${u.id} ${act}`);
    }
  }
});

test('conservation : entrées, sorties et total égaux, zoom compris ; lits et places : le total de la case', () => {
  for (const a of ANNEES) for (const u of V.UNITES) {
    const g = V.graphe(a, { unite: u.id });
    for (const col of [0, 1, 2]) assert.equal(Object.values(g.nodes).filter(n => n.col === col).reduce((t, n) => t + n.value, 0), g.totalPerimetre, `${a} ${u.id} colonne ${col}`);
    for (const n of Object.values(g.nodes)) {
      const e = g.links.filter(l => l.b === n.id).reduce((t, l) => t + l.value, 0), s = g.links.filter(l => l.a === n.id).reduce((t, l) => t + l.value, 0);
      if (n.col > 0) assert.equal(e, n.value, n.id);
      if (n.col < 2) assert.equal(s, n.value, n.id);
      const z = V.graphe(a, { unite: u.id, zoom: n.id });
      assert.equal(z.total, n.value, `zoom ${n.id}`);
      assert.equal(z.totalPerimetre, g.totalPerimetre);
    }
    if (u.id === 'lits') assert.equal(g.total, caseEtablissements(donnees, a).litsPlaces);
  }
});

test('hospitalisation à domicile : absente avant 2023, et la vue le dit', () => {
  assert.deepEqual(V.absentes(2022, 'journees'), ['act.had']);
  assert.match(lacune(modele, 2022, 'journees'), /Hospitalisation à domicile.*2022.*2023/);
  assert.match(bandeauActivite(modele, 2022, null).note, /ne le comprend pas/);
  assert.equal(lacune(modele, 2025, 'journees'), null);
  assert.equal(lacune(modele, 2022, 'lits'), null);
  // la série d'un secteur part de la première année complète ; celle d'une activité publiée, de 2021
  const serie = (id, u) => contenuFicheActivite(modele, donnees, id, 2025, u).perspective.lignes.find(l => l.id === 'evolution').serie.map(p => p.annee);
  assert.deepEqual(serie('tar.ex_oqn', 'journees'), [2023, 2024, 2025]);
  assert.deepEqual(serie('tar.ex_oqn', 'lits'), ANNEES);
  assert.deepEqual(serie('act.mco', 'journees'), ANNEES);
  assert.deepEqual(serie('act.had', 'journees'), [2023, 2024, 2025]);
});

test('adresse : unité, blocs, ancien périmètre du même nom, ni comparaison ni filtre ni modes', () => {
  assert.ok(PERIMETRES.includes('etablissements'));
  const q = 'perimetre=etablissements&unite=venues&entite=act.seances&isoler=1';
  const e = lireEtat(q, modele);
  assert.equal(e.unite, 'venues');
  assert.equal(ecrireEtat(e, modele), q);
  assert.equal(ecrireEtat(lireEtat('perimetre=etablissements&unite=journees', modele), modele), 'perimetre=etablissements');
  assert.equal(lireEtat('unite=lits', modele).unite, null, 'l’unité n’a de sens que dans ce périmètre');
  assert.equal(lireEtat('perimetre=etablissements&unite=xx', modele).unite, null);
  assert.equal(lireEtat('entite=act.mco', modele).entite, null);
  assert.equal(lireEtat('perimetre=pathologies&entite=act.mco', modele).entite, null);
  // adresses des versions 0.78 et 0.79 : un bloc de la CSBM s'ouvre dans la CSBM
  const a = lireEtat('perimetre=etablissements&entite=agg_es_pub&isoler=1', modele);
  assert.deepEqual([a.perimetre, a.entite, a.isoler], ['csbm', 'agg_es_pub', true]);
  assert.equal(comparaisonPossible(modele, 'etablissements', 2025, 2021), false);
  assert.ok(Object.values(bascules(modele, lireEtat('perimetre=etablissements', modele))).every(b => !b.possible));
  assert.ok(!modesProposes(modele, 'act.mco', 'etablissements'));
  assert.deepEqual(cheminDe(modele, 'eta.clcc', 'etablissements').map(x => x.id), ['tar.ex_dg', 'eta.clcc']);
  assert.equal(vue('entite=act.smr&isoler=1').graphe.filtre, true);
});

test('fiches : chaque bloc, chaque unité ; aucun montant en euros ; parts qui font le tout', () => {
  for (const u of V.UNITES) for (const id of V.ids()) {
    const f = contenuFicheActivite(modele, donnees, id, 2025, u.id);
    assert.ok(f.role.length > 20, `${id} : définition`);
    assert.ok(!/€/.test(JSON.stringify(f)), `${id} ${u.id} : pas d’euros`);
    if (f.repartition) assert.ok(Math.abs(f.repartition.lignes.reduce((t, l) => t + l.part, 0) - 1) < 1e-9);
  }
  assert.equal(fmtVolume(51250118).replace(/\s/g, ' '), '51,3 M');
  assert.equal(fmtVolume(459029).replace(/\s/g, ' '), '459 029');
  assert.equal(volumeNomme(51250118, V.unite('journees')).replace(/\s/g, ' '), '51,3 M de journées');
  assert.equal(volumeNomme(5000, V.unite('sejours')).replace(/\s/g, ' '), '5 000 séjours');
  assert.equal(fichePerimetreActivite(modele, donnees, 2025, null).flux.length, V.UNITES.length);
});

test('exports et recherche : volumes entiers avec leur unité ; les blocs se trouvent dans Explorer', () => {
  const r = vue('unite=lits');
  const l = lireCsv(construireCsv({ graphe: r.graphe, modele, donnees, annee: 2025, perimetre: 'etablissements' }));
  const h = l[0], n = l.find(x => x[1] === 'act.usld');
  assert.equal(n[h.indexOf('Unité')], 'lits et places');
  assert.equal(Number(n[h.indexOf('Montant')]), r.graphe.nodes['act.usld'].value);
  assert.equal(n[h.indexOf('Colonne')], 'Activités');
  const index = indexDesEntites(modele, donnees, 2025);
  const x = rechercher(index, 'centres de lutte contre le cancer', 20).find(e => e.id === 'eta.clcc');
  assert.ok(x && x.etat.perimetre === 'etablissements' && /journées/.test(x.montantTexte));
  // arbre : chaque catégorie sous son secteur
  const t = index.filter(e => e.type === 'activite').map(e => e.id), sous = id => t.slice(t.indexOf(id) + 1).filter(y => y.startsWith('eta.') || y.startsWith('tar.'));
  assert.deepEqual(sous('tar.ex_oqn'), ['eta.pnl_tarifs_prives', 'eta.lucratif']);
  assert.deepEqual(sous('tar.ex_dg').slice(0, 5), ['eta.ch', 'eta.chu_chr', 'eta.pnl_tarifs_publics_autres', 'eta.clcc', 'tar.ex_oqn']);
});

test('interface : case, unités, fiche, retour à la CSBM, accessibilité', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  const erreurs = [];
  const page = await env.navigateur.newPage({ viewport: { width: 1440, height: 900 } });
  page.on('pageerror', e => erreurs.push(e.message));
  const noeud = id => page.locator(`[data-noeud="${id}"]`);
  try {
    await page.goto(env.adresse);
    await noeud('fam_etablissements').waitFor();
    await t.test('la case ouvre le périmètre ; « Compter en » remplace les filtres ; pas de comparaison', async () => {
      await page.locator('.hf-famille.offreurs .hf-choix', { hasText: 'Établissements' }).click();
      await noeud('tar.ex_dg').waitFor();
      assert.equal(new URL(page.url()).searchParams.get('perimetre'), 'etablissements');
      assert.equal(await page.locator('[data-unites] button').count(), V.UNITES.length);
      assert.equal(await page.locator('.hf-filtre-menu[data-filtre="off"], .hf-comparer').count(), 0);
      assert.ok(!/€/.test(await page.locator('#hf-diagramme svg').textContent()), 'aucun euro dans le dessin');
    });
    await t.test('changer d’unité : le dessin et l’adresse suivent, un bloc sans volume est quitté', async () => {
      await noeud('act.had').click();
      await page.locator('.hf-panneau', { hasText: 'Hospitalisation à domicile' }).waitFor();
      await page.locator('[data-unites] button', { hasText: 'Lits et places' }).click();
      await noeud('act.usld').waitFor();
      const p = new URL(page.url()).searchParams;
      assert.deepEqual([p.get('unite'), p.get('entite')], ['lits', null]);
      assert.equal(await page.locator('[data-unites] [aria-pressed="true"]').textContent(), 'Lits et places');
    });
    await t.test('fiche : répartition cliquable, volumes dans chaque unité ; second clic : zoom', async () => {
      await noeud('tar.ex_oqn').click();
      await page.locator('[data-parts="repartition"] [data-bloc-famille="act.smr"]').click();
      await page.locator('.hf-panneau', { hasText: 'Soins médicaux et de réadaptation' }).waitFor();
      await page.locator('.hf-panneau [data-onglet="detail"]').click();
      assert.equal(await page.locator('.hf-panneau [data-ratio^="unite-"]').count(), 4);
      await noeud('act.smr').click();
      await page.waitForFunction(() => new URLSearchParams(location.search).get('isoler') === '1');
      assert.equal(await noeud('act.mco').count(), 0);
    });
    await t.test('année sans hospitalisation à domicile : la ligne du périmètre le dit', async () => {
      await page.goto(env.adresse + '?perimetre=etablissements&annee=2021');
      assert.match(await page.locator('[data-lacune]').textContent(), /sans HAD/);
    });
    await t.test('retour à la CSBM : la vue d’ensemble en euros', async () => {
      await page.locator('.hf-famille.agregats .hf-choix', { hasText: 'CSBM' }).click();
      await noeud('fam_etablissements').waitFor();
      assert.equal(new URL(page.url()).searchParams.get('perimetre'), null);
    });
    await t.test('accessibilité (axe-core) : vue, fiche, téléphone', async () => {
      for (const [l, h, q] of [[1440, 900, '&entite=act.mco'], [1440, 900, '&style=contraste'], [390, 800, '']]) {
        await page.setViewportSize({ width: l, height: h });
        await page.goto(env.adresse + '?perimetre=etablissements' + q);
        await noeud('act.mco').waitFor();
        await page.addScriptTag({ path: path.join(RACINE, 'tests/outils/axe/axe.min.js') });
        const v = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } })).violations.map(x => x.id + ' ' + x.nodes.map(n => n.target).join()));
        assert.deepEqual(v, [], `${l} px ${q}`);
      }
    });
    assert.deepEqual(erreurs, []);
  } finally { await env.fermer(); }
});
