// Périmètre « Établissements » (version 0.90) : comment ils sont payés, en euros. Mêmes montants que la CSBM,
// rangement complet des modes, conservation, comparaison, adresse, fiches, exports ; dans le navigateur : case, fiche, accessibilité.
// Rubrique « Activité » de leur fenêtre : volumes exacts, graphiques.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chargerTout, RACINE } from './aides.mjs';
import { SAUT, demarrer } from './navigateur.mjs';
import { grapheDeLaVue, bascules } from '../src/vue.js';
import { computeGraph } from '../src/mise-en-page.js';
import { comparer, cleFlux } from '../src/comparaison.js';
import { lireEtat, ecrireEtat, PERIMETRES } from '../src/etat.js';
import { GENRES } from '../src/etablissements-flux.js';
import { contenuFicheEtablissements, bandeauEtablissements, fichePerimetreEtablissements, tuileEtablissements } from '../src/etablissements-vue.js';
import { volumesHospitaliers, fmtVolume, volumeNomme } from '../src/activite.js';
import { caseEtablissements } from '../src/etablissements.js';
import { construireCsv, lireCsv } from '../src/export-csv.js';
import { indexDesEntites, rechercher } from '../src/index-entites.js';
import { modesProposes } from '../src/navigation.js';

const { modele, donnees } = await chargerTout();
const E = modele.ETABLISSEMENTS, ANNEES = E.annees();
const proche = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps * Math.max(1, Math.abs(a), Math.abs(b));
const vue = q => grapheDeLaVue(modele, lireEtat('perimetre=etablissements&' + q, modele));
const somme = l => l.reduce((t, x) => t + x.value, 0);

test('montants : ceux de la famille « Établissements de santé » de la CSBM, chaque année, par secteur et par financeur', () => {
  for (const a of ANNEES) {
    const g = modele.buildGraph(a, { perimetre: 'csbm', detailFin: true });
    const de = ids => ids.reduce((t, id) => t + g.nodes[id].value, 0);
    assert.ok(proche(E.total(a), de(['agg_es_pub', 'agg_espic', 'agg_es_priv'])), `${a} : total`);
    assert.ok(proche(E.valeurDe('tar.ex_oqn', a), de(['agg_es_priv'])), `${a} : ex-OQN`);
    assert.ok(proche(E.valeurDe('tar.ex_dg', a), de(['agg_es_pub', 'agg_espic'])), `${a} : ex-DG`);
    for (const f of ['amo', 'etat', 'amc', 'menages']) {
      const v = somme(g.links.filter(l => l.a === f && ['agg_es_pub', 'agg_espic', 'agg_es_priv'].includes(l.b)));
      assert.ok(proche(E.valeurDe('hfin.' + f, a), v), `${a} : ${f}, ${E.valeurDe('hfin.' + f, a)} ≠ ${v}`);
    }
  }
});

test('rangement : chaque mode de chaque type d’établissement a une activité et une règle connues', () => {
  const T = E.donnees, ids = l => l.map(x => x.id);
  for (const s of T.secteurs) for (const o of s.offreurs) for (const m of modele.MODES.groupe(o).modes) {
    assert.ok(s.modes[m.id], `${o}.${m.id}`);
    assert.ok(ids(T.activites).includes(s.modes[m.id][0]) && ids(T.regles).includes(s.modes[m.id][1]), `${o}.${m.id}`);
  }
});

test('conservation : colonnes, entrées et sorties, zoom sur chaque bloc ; dessin calculable', () => {
  for (const a of ANNEES) for (const zoom of [null, ...E.ids()]) {
    const g = E.graphe(a, { zoom });
    for (const [col] of GENRES.entries()) assert.ok(proche(somme(Object.values(g.nodes).filter(n => n.col === col)), g.total), `${a} ${zoom} colonne ${col}`);
    for (const n of Object.values(g.nodes)) {
      if (n.col > 0) assert.ok(proche(somme(g.links.filter(l => l.b === n.id)), n.value), `${zoom} entrées ${n.id}`);
      if (n.col < 3) assert.ok(proche(somme(g.links.filter(l => l.a === n.id)), n.value), `${zoom} sorties ${n.id}`);
    }
    if (zoom) assert.ok(proche(g.total, E.valeurDe(zoom, a)), zoom);
    assert.equal(new Set(g.links.map(cleFlux)).size, g.links.length, 'clés de flux uniques');
  }
  const g = computeGraph(E.graphe(2025), { w: 1000, h: 560, padL: 24, padR: 300, padY: 26, nodeW: 13, gap: 4, positions: { 0: 0, 1: 0.32, 2: 0.66, 3: 1 } }, {}, modele.GROUPS);
  assert.equal(g.groups.length, 0, 'pas d’accolade');
  for (const n of Object.values(g.nodes)) assert.ok(n.y >= 0 && n.y + n.h <= 560.5, n.id);
});

test('mise en page : la place d’un libellé et de son montant entre deux blocs voisins, sans sortir du dessin', () => {
  for (const a of ANNEES) for (const [w, h] of [[1440, 580], [1440, 460], [1200, 420]]) {
    const dims = { w, h, padY: 26, nodeW: 13, gap: 4, padL: 24, padR: 300, positions: { 0: 0, 1: 0.32, 2: 0.66, 3: 1 }, pasNoeuds: 30, dansLeCadre: true };
    const g = computeGraph(vue('annee=' + a).graphe, dims, {}, modele.GROUPS);
    for (const c of [0, 1, 2, 3]) {
      const col = Object.values(g.nodes).filter(n => n.col === c).sort((x, y) => x.y - y.y);
      col.slice(1).forEach((n, i) => assert.ok(n.y + n.h / 2 - col[i].y - col[i].h / 2 >= 30 - 1e-6, `${a}, ${w} × ${h} : ${col[i].id} et ${n.id}`));
      assert.ok(col[0].y >= 26 - 1e-6 && col.at(-1).y + col.at(-1).h <= h - 26 + 1e-3, `${a}, ${w} × ${h} : colonne ${c} hors du dessin`);
    }
  }
});

test('statuts : le total de chaque financeur et de chaque secteur est une somme de montants publiés ; le partage ex-DG est estimé', () => {
  const g = E.graphe(2025);
  for (const n of Object.values(g.nodes)) if (['financeur', 'tarif'].includes(n.genre)) assert.equal(n.prov.statut, 'calcule', n.id);
  for (const id of ['act.mco', 'act.psy', 'reg.dotations']) assert.equal(g.nodes[id].prov.statut, 'estime', id);
  assert.equal(E.graphe(2025, { zoom: 'act.psy' }).nodes['tar.ex_dg'].prov.statut, 'estime', 'part d’un secteur dans une activité');
});

test('comparaison d’années : chaque flux avec le sien, secteur compris', () => {
  const e = lireEtat('perimetre=etablissements&comparer=2021', modele);
  assert.equal(e.comparer, 2021);
  const g = grapheDeLaVue(modele, e).graphe, c = comparer(modele, g, e, 2021), g0 = E.graphe(2021);
  for (const l of g.links) { const r = g0.links.find(x => cleFlux(x) === cleFlux(l)); assert.ok(proche(c.liens[cleFlux(l)].ref, r ? r.value : 0), cleFlux(l)); }
  assert.ok(proche(c.total.ref, E.total(2021)));
});

test('adresse : blocs du périmètre, ancien périmètre du même nom, ni filtre ni modes ni niveau de détail', () => {
  assert.ok(PERIMETRES.includes('etablissements'));
  for (const q of ['perimetre=etablissements', 'perimetre=etablissements&entite=act.psy&isoler=1', 'perimetre=etablissements&entite=tar.ex_dg&isoler=1&selection=reg.dotations']) assert.equal(ecrireEtat(lireEtat(q, modele), modele), q);
  assert.equal(lireEtat('entite=act.mco', modele).entite, null);
  assert.equal(lireEtat('perimetre=pathologies&entite=act.mco', modele).entite, null);
  // adresses des versions 0.78 et 0.79 : un bloc de la CSBM s'ouvre dans la CSBM
  const a = lireEtat('perimetre=etablissements&entite=agg_es_pub&isoler=1', modele);
  assert.deepEqual([a.perimetre, a.entite, a.isoler], ['csbm', 'agg_es_pub', true]);
  assert.ok(Object.values(bascules(modele, lireEtat('perimetre=etablissements', modele))).every(b => !b.possible));
  assert.ok(!modesProposes(modele, 'act.mco', 'etablissements'));
  assert.equal(vue('entite=act.smr&isoler=1').graphe.filtre, true);
});

test('case, bandeau, fiches : montants du modèle, répartitions qui font le tout', () => {
  assert.match(tuileEtablissements(modele, donnees, 2025).sous, /établissements/);
  assert.ok(!/\{/.test(bandeauEtablissements(modele, 2025).note));
  for (const id of E.ids()) {
    const f = contenuFicheEtablissements(modele, donnees, id, 2025);
    assert.ok(f.role.length > 20, `${id} : définition`);
    for (const r of f.repartitions) assert.ok(proche(r.lignes.reduce((t, l) => t + l.part, 0), 1), `${id} ${r.id}`);
    assert.equal(f.perspective.lignes[0].serie.length, ANNEES.length);
  }
  assert.equal(fichePerimetreEtablissements(modele, donnees, 2025).flux.length, 2);
});

test('export et recherche', () => {
  const g = vue('').graphe, l = lireCsv(construireCsv({ graphe: g, modele, donnees, annee: 2025, perimetre: 'etablissements' }));
  const h = l[0], n = l.find(x => x[1] === 'reg.dotations');
  assert.equal(n[h.indexOf('Colonne')], 'Modes de financement');
  assert.equal(n[h.indexOf('Unité')], 'Md€');
  assert.equal(l.filter(x => x[0] === 'Flux').length, g.links.length);
  assert.ok(rechercher(indexDesEntites(modele, donnees, 2025), 'ex-OQN', 20).some(e => e.id === 'tar.ex_oqn' && e.etat.perimetre === 'etablissements'));
});

// ---- Rubrique « Activité » ----
const lignesCsv = f => { const [h, ...l] = fs.readFileSync(path.join(RACINE, 'sources/drees-sae', f), 'utf8').trim().split('\n').map(x => x.split(';')); return l.map(x => Object.fromEntries(h.map((k, i) => [k, x[i]]))); };
test('activité, volumes : sommes des lignes de la SAE, chaque année et dans chaque unité ; HAD absente avant 2023', () => {
  const SAE = lignesCsv('sae-activite-departements-2021-2025.csv'), LITS = lignesCsv('sae-lits-places-departements-2021-2025.csv');
  for (const a of ANNEES) for (const u of donnees.nomenclature.activite_etablissements.unites) {
    const v = volumesHospitaliers(donnees, a, u.id);
    for (const x of v.activites) {
      const cles = u.sources[x.id], base = u.id === 'lits' ? LITS.filter(l => cles.includes(l.capacite)) : SAE.filter(l => cles.includes(l.indicateur));
      const attendu = base.filter(l => l.annee === String(a) && l.activite === (x.id === 'seances' ? 'mco' : x.id)).reduce((t, l) => t + Number(l.valeur), 0);
      assert.equal(x.total, attendu, `${a} ${u.id} ${x.id}`);
      assert.equal(x.parts.reduce((t, p) => t + p.valeur, 0), attendu);
      assert.ok(proche(x.parts.reduce((t, p) => t + p.part, 0), 1));
      assert.equal(x.series.reduce((t, s) => t + (s.points.find(p => p.annee === a) || { valeur: 0 }).valeur, 0), attendu);
    }
    if (u.id === 'lits') assert.equal(v.activites.reduce((t, x) => t + x.total, 0), caseEtablissements(donnees, a).litsPlaces);
  }
  assert.deepEqual(volumesHospitaliers(donnees, 2022, 'journees').absentes.map(x => x.id), ['had']);
  assert.deepEqual(volumesHospitaliers(donnees, 2025, 'journees').absentes, []);
  // séances du non lucratif ex-OQN : rupture de déclaration signalée
  assert.equal(volumesHospitaliers(donnees, 2025, 'venues').activites.find(x => x.id === 'seances').rupture.tarif, 'ex_oqn');
  assert.equal(volumeNomme(51250118, 'journées').replace(/\s/g, ' '), '51,3 M de journées');
  assert.equal(fmtVolume(459029).replace(/\s/g, ' '), '459 029');
});

test('interface : case, fiche, zoom, rubrique « Activité », accessibilité', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  const erreurs = [];
  const page = await env.navigateur.newPage({ viewport: { width: 1440, height: 900 } });
  page.on('pageerror', e => erreurs.push(e.message));
  const noeud = id => page.locator(`[data-noeud="${id}"]`);
  const axe = async nom => {
    await page.addScriptTag({ path: path.join(RACINE, 'tests/outils/axe/axe.min.js') });
    const v = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } })).violations.map(x => x.id + ' ' + x.nodes.map(n => n.target).join()));
    assert.deepEqual(v, [], nom);
  };
  try {
    await page.goto(env.adresse);
    await noeud('fam_etablissements').waitFor();
    await t.test('la case ouvre le périmètre, en euros ; ses propres filtres, et une comparaison d’années', async () => {
      await page.locator('.hf-famille.offreurs .hf-choix', { hasText: 'Établissements' }).click();
      await noeud('tar.ex_dg').waitFor();
      assert.equal(new URL(page.url()).searchParams.get('perimetre'), 'etablissements');
      assert.match(await page.locator('[data-montant-de="tar.ex_dg"]').textContent(), /Md€/);
      assert.equal(await page.locator('.hf-filtre-menu[data-filtre="off"]').count(), 0);
      assert.equal(await page.locator('#hf-comparer').count(), 1);
    });
    await t.test('fiche : répartitions cliquables ; second clic : zoom ; retour à la CSBM', async () => {
      await noeud('tar.ex_oqn').click();
      await page.locator('[data-parts="repartition-activite"] [data-bloc-famille="act.smr"]').click();
      await page.locator('.hf-panneau h2', { hasText: 'Réadaptation' }).waitFor();
      await noeud('act.smr').click();
      await page.waitForFunction(() => new URLSearchParams(location.search).get('isoler') === '1');
      assert.equal(await noeud('act.mco').count(), 0);
      await page.locator('.hf-famille.agregats .hf-choix', { hasText: 'CSBM' }).click();
      await noeud('fam_etablissements').waitFor();
    });
    await t.test('rubrique « Activité » : unités, barres et évolutions ; les tableaux de la source, repliés', async () => {
      await page.goto(env.adresse + '?panneau=info-etablissements&rubrique=activite');
      const g = page.locator('[data-graphiques-activite]');
      await g.locator('[data-activite="had"]').waitFor();
      assert.equal(await g.locator('[data-panneau]').count(), 4);
      await g.locator('.hf-unites button', { hasText: 'Lits et places' }).click();
      await g.locator('[data-activite="usld"]').first().waitFor();
      assert.equal(await g.getAttribute('data-graphiques-activite'), 'lits');
      assert.equal(await page.locator('.hf-activite-tableaux').getAttribute('open'), null);
      await axe('rubrique Activité');
    });
    // noms et montants : un par bloc, sans recouvrement dans une colonne (hauteur des lettres, de la ligne de base au haut des capitales)
    const controlerLibelles = async cas => {
      for (const [l, h, q, repere] of cas) {
        await page.setViewportSize({ width: l, height: h });
        await page.goto(env.adresse + q);
        await noeud(repere).waitFor();
        await page.evaluate(() => document.fonts.ready);
        await page.mouse.move(1, 1);
        const fautes = await page.evaluate(() => {
          const f = [], svg = document.querySelector('.hf-diagramme svg');
          for (const n of svg.querySelectorAll('[data-noeud]')) for (const x of ['libelle', 'montant']) if (!svg.querySelector(`[data-${x}-de="${n.dataset.noeud}"]`)) f.push(`${n.dataset.noeud} : pas de ${x}`);
          const T = [...svg.querySelectorAll('text[data-col]')].map(t => { const y = +t.getAttribute('y'); return { texte: t.textContent, col: t.dataset.col, y0: y - 0.75 * +t.getAttribute('font-size'), y1: y }; });
          T.forEach((a, i) => T.slice(i + 1).forEach(b => { if (a.col === b.col && a.y0 < b.y1 && b.y0 < a.y1) f.push(`« ${a.texte} » sur « ${b.texte} »`); }));
          return f;
        });
        assert.deepEqual(fautes, [], `${l} × ${h} ${q}`);
      }
      await page.setViewportSize({ width: 1440, height: 900 });
    };
    await t.test('chaque bloc a son libellé et son montant, sans recouvrement, à toutes les tailles d’écran', () => controlerLibelles(
      [[1920, 1080, ''], [1440, 900, ''], [1440, 900, '&comparer=2021'], [1280, 720, ''], [1024, 768, ''], [390, 844, '']].map(([l, h, q]) => [l, h, '?perimetre=etablissements' + q, 'hfin.etat'])));
    await t.test('de même dans la CSBM zoomée sur les établissements ou l’une de leurs familles', () => controlerLibelles([
      ...[[1440, 900], [1280, 720], [1024, 768], [390, 844]].map(([l, h]) => [l, h, '?entite=fam_etablissements&isoler=1&modes=1', 'mode.fam_etablissements.cures']),
      [1440, 900, '?entite=agg_es_pub&isoler=1&modes=1', 'chu_chr'],
      [1440, 900, '?entite=agg_espic&isoler=1', 'menages'],
      [1440, 900, '?entite=agg_es_priv&isoler=1&modes=1', 'menages'],
    ]));
    await t.test('accessibilité (axe-core) : vue, styles, téléphone', async () => {
      for (const [l, h, q] of [[1440, 900, '&entite=act.mco'], [1440, 900, '&style=contraste'], [1440, 900, '&comparer=2021'], [390, 800, '']]) {
        await page.setViewportSize({ width: l, height: h });
        await page.goto(env.adresse + '?perimetre=etablissements' + q);
        await noeud('act.mco').waitFor();
        await axe(`${l} px ${q}`);
      }
    });
    assert.deepEqual(erreurs, []);
  } finally { await env.fermer(); }
});
