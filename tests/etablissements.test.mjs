// Périmètre « Établissements » (version 0.78.0, lot 2) : la CSBM réduite aux
// établissements de santé (hôpitaux publics, ESPIC, cliniques), jusqu'aux
// destinations, avec les mêmes montants que ces blocs dans la vue CSBM ;
// fenêtre « i » : nombre d'établissements de la SAE par catégorie et
// territoire (données, cohérence, carte, courbe, tableau, navigateur).

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chargerTout, RACINE } from './aides.mjs';
import { SAUT, demarrer, ouvrir } from './navigateur.mjs';
import { donneesEtablissements, messageEtablissements, choixEtablissements } from '../src/carte.js';
import { FAMILLES } from '../src/etablissements.js';

const { modele } = await chargerTout();
const carte = JSON.parse(fs.readFileSync(path.join(RACINE, 'data/carte.json'), 'utf8'));
const proche = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;

test('graphe : total = blocs hospitaliers de la CSBM, chaque année ; financeurs et destinations conservent le total', () => {
  for (const y of Object.keys(modele.YEARS)) {
    const g = modele.buildGraph(+y, { perimetre: 'etablissements' });
    const c = modele.buildGraph(+y, { perimetre: 'csbm' });
    const attendu = FAMILLES.reduce((t, id) => t + c.nodes[id].value, 0);
    assert.ok(proche(g.total, attendu), `${y} : ${g.total} ≠ ${attendu}`);
    assert.ok(proche(modele.YEARS[y].etablissements, attendu), `${y} : total de la case`);
    const col = k => Object.values(g.nodes).filter(n => n.col === k);
    assert.deepEqual(col(1).map(n => n.id).sort(), [...FAMILLES].sort(), `${y} : offreurs`);
    for (const id of FAMILLES) assert.ok(proche(g.nodes[id].value, c.nodes[id].value), `${y} : ${id}`);
    assert.ok(proche(col(0).reduce((t, n) => t + n.value, 0), attendu, 1e-3), `${y} : financeurs`);
    assert.ok(proche(col(3).reduce((t, n) => t + n.value, 0), attendu, 1e-3), `${y} : destinations`);
    // chaque financement d'offreur est celui de la vue CSBM
    for (const l of g.links.filter(l => l.kind === 'fin')) {
      const lc = c.links.find(x => x.a === l.a && x.b === l.b);
      assert.ok(lc && proche(l.value, lc.value), `${y} : ${l.a} → ${l.b}`);
    }
  }
});

test('graphe détaillé et zoom : CHU-CHR et centres hospitaliers, ESPIC, cliniques', () => {
  const g = modele.buildGraph(2025, { perimetre: 'etablissements', detailOff: true });
  const ids = Object.values(g.nodes).filter(n => n.col === 1).map(n => n.id).sort();
  assert.deepEqual(ids, ['ch', 'chu_chr', 'cliniques', 'espic']);
  const c = modele.buildGraph(2025, { perimetre: 'csbm', detailOff: true });
  for (const id of ids) assert.ok(proche(g.nodes[id].value, c.nodes[id].value), id);
});

test('données de la fenêtre « i » : nombre d’établissements par catégorie, cohérent entre niveaux', () => {
  const E = carte.etablissements;
  assert.deepEqual(E.annees, ['2021', '2022', '2023', '2024', '2025']);
  assert.ok(E.a_valider);
  // séries par feuille ; catégories regroupées sommées (src/carte.js)
  const F = Object.keys(E.statut_des_feuilles);
  assert.deepEqual(F, ['chu_chr', 'ch', 'clcc', 'pnl_tarifs_publics_autres', 'pnl_tarifs_prives', 'lucratif']);
  const N1 = (f, niv, a) => E.indicateurs[f][niv].par_annee[a];
  const N = (cat, niv, a) => { const o = {}; for (const f of E.feuilles[cat]) for (const [k, v] of Object.entries(N1(f, niv, a))) o[k] = (o[k] || 0) + v; return o; };
  const somme = o => Object.values(o).reduce((t, v) => t + v, 0);
  for (const a of E.annees) {
    const fr = N('ensemble', 'france', a).FR;
    assert.ok(fr > 3500 && fr < 4500, `${a} : ${fr}`);
    // catégories = blocs du diagramme (secteur de financement) : publics, non lucratifs aux tarifs publics, privés aux tarifs privés
    assert.equal(N('public', 'france', a).FR + N('pnl_tarifs_publics', 'france', a).FR + N('tarifs_prives', 'france', a).FR, fr);
    assert.equal(N('pnl_tarifs_publics', 'france', a).FR, N1('clcc', 'france', a).FR + N1('pnl_tarifs_publics_autres', 'france', a).FR);
    // statuts juridiques : même total
    const st = s => F.filter(f => E.statut_des_feuilles[f] === s).reduce((t, f) => t + N1(f, 'france', a).FR, 0);
    assert.equal(st('public') + st('prive_non_lucratif') + st('prive_lucratif'), fr);
    // départements = régions ; France entière = départements + Saint-Pierre-et-Miquelon (au plus quelques unités)
    assert.equal(somme(N('ensemble', 'departements', a)), somme(N('ensemble', 'regions', a)));
    assert.ok(fr - somme(N('ensemble', 'departements', a)) >= 0 && fr - somme(N('ensemble', 'departements', a)) <= 3);
    assert.equal(Object.keys(N('ensemble', 'departements', a)).length, 101);
  }
  // 2024 : chiffres de l'étude sur le statut juridique (non lucratifs ex-DG 607, non lucratifs hors ex-DG 654)
  assert.equal(N('pnl_tarifs_publics', 'france', '2024').FR, 607);
  assert.equal(N1('pnl_tarifs_prives', 'france', '2024').FR, 654);
  // conforme à l'extrait de la SAE
  const lignes = fs.readFileSync(path.join(RACINE, 'sources/drees-sae/sae-etablissements-departements-2021-2025.csv'), 'utf8').trim().split('\n').slice(1).map(l => l.split(';'));
  const paris = lignes.filter(l => l[0] === '2025' && l[1] === '75' && ['chu_chr', 'ch'].includes(l[2])).reduce((t, l) => t + +l[3], 0);
  assert.equal(N('public', 'departements', '2025')['75'], paris);
  const cl = lignes.filter(l => l[0] === '2023' && l[2] === 'clcc').reduce((t, l) => t + +l[3], 0);
  assert.equal(N('clcc', 'france', '2023').FR, cl);
});

test('vues liées : choix, cercles, densité, courbe depuis zéro, tableau catégories × années, message', () => {
  const c = choixEtablissements(carte, { categorie: 'x', indicateur: 'y', niveau: 'z' }, 2024);
  assert.deepEqual([c.categorie, c.indicateur, c.niveau, c.fin, c.debut], ['ensemble', 'nombre', 'departements', 2024, 2021]);
  const d = donneesEtablissements(carte, {}, 2025);
  assert.equal(d.echelle.type, 'cercles');
  // filtre « Statut juridique » : privé non lucratif, réparti entre tarifs publics et tarifs privés
  const pnl = donneesEtablissements(carte, { statut: 'prive_non_lucratif' }, 2024);
  assert.equal(pnl.tableau.lignes.find(l => l.id === 'public').valeurs.at(-1), '0');
  assert.match(messageEtablissements(pnl), /\(statut privé non lucratif\)/);
  assert.ok(d.territoires.every(t => t.parts && t.parts.length === 3));
  assert.ok(d.territoires.filter(t => t.valeur != null).every(t => t.parts.reduce((s, p) => s + p.valeur, 0) === t.valeur), 'secteurs = total');
  assert.equal(d.tableau.lignes.length, 8);
  assert.deepEqual(d.tableau.annees.map(a => a.annee), [2021, 2022, 2023, 2024, 2025]);
  assert.ok(d.courbeDepuisZero);
  assert.match(messageEtablissements(d), /^Tous les établissements, fin 2025 : de .+ \(.+\) à .+ \(.+\) établissements, .+ en France entière$/);
  // lits et places pour 1 000 habitants (décision de l'auteur) : dégradé continu, population au 1er janvier N+1
  const dd = donneesEtablissements(carte, { indicateur: 'densite', categorie: 'tarifs_prives', niveau: 'regions', territoire: '11' }, 2025);
  assert.equal(dd.echelle.type, 'sequentiel');
  assert.ok(dd.france > 0.5 && dd.france < 3.5, `privés aux tarifs privés, lits et places pour 1 000 habitants : ${dd.france}`);
  assert.equal(dd.nomTerritoire, 'Île-de-France');
  assert.equal(dd.courbe.territoire.points.length, 5);
  assert.doesNotMatch(messageEtablissements(dd), /NaN|undefined|null/);
});

test('navigateur : case « Établissements », vue, fenêtre « i » (carte, courbe, tableau), à 1440 et 390 px', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');
  try {
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      await t.test(`${w} px`, async () => {
        const { page, journal, contexte } = await ouvrir(env, { viewport: { width: w, height: h }, volet: 'replie', reducedMotion: 'reduce' });
        await page.goto(env.adresse);
        await page.waitForSelector('[data-noeud]');
        await page.locator('[data-perimetre="etablissements"], .hf-famille.metiers .hf-choix:has-text("Établissements")').first().click();
        await page.waitForFunction(() => new URLSearchParams(location.search).get('perimetre') === 'etablissements');
        await page.waitForSelector('[data-noeud="agg_es_priv"]');
        const m = await page.evaluate(() => ({
          debord: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          offreurs: [...document.querySelectorAll('[data-noeud][data-col="1"]')].map(n => n.dataset.noeud).sort(),
          consigne: document.querySelector('.hf-consigne-texte').textContent,
        }));
        assert.equal(m.debord, 0);
        assert.deepEqual(m.offreurs, ['agg_es_priv', 'agg_es_pub', 'agg_espic']);
        assert.match(m.consigne, /quels établissements/);
        await page.goto(env.adresse + '?perimetre=etablissements&annee=2025&panneau=info-etablissements&rubrique=capacites');
        await page.waitForSelector('.hf-carte-etab svg path');
        const e = await page.evaluate(() => ({
          debord: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          titre: document.querySelector('.hf-carte-etab figcaption').textContent,
          cercles: document.querySelectorAll('.hf-carte-etab .hf-carte-cercles > g').length,
          lignes: document.querySelectorAll('.hf-etab-table tbody tr').length,
          onglet: document.querySelector('[role="tab"][aria-selected="true"]').textContent,
        }));
        assert.equal(e.debord, 0);
        assert.match(e.titre, /^Tous les établissements, fin 2025/);
        assert.ok(e.cercles >= 100, `${e.cercles} cercles`);
        assert.equal(e.lignes, 8);
        assert.equal(e.onglet.trim(), 'Établissements');
        await page.locator('[data-etab-choix="categorie"]').selectOption('clcc');
        await page.locator('[data-etab-indicateur="capacites"]').click();
        await page.locator('[data-etab-choix="activite"]').selectOption('mco');
        assert.ok(await page.locator('[data-etab-capacites]').isVisible(), 'variables des lits et places');
        await page.locator('[data-etab-indicateur="densite"]').click();
        await page.locator('.hf-carte-etab .hf-carte-territoires path[data-territoire="69"]').click();
        assert.equal(await page.locator('.hf-carte-etab .hf-carte-territoire strong').textContent(), 'Rhône');
        assert.match(await page.locator('.hf-carte-etab figcaption').textContent(), /^Centres de lutte contre le cancer \(MCO\), fin 2025 : .+ lits et places pour 1 000 habitants/);
        if (w === 1440) {
          await page.addScriptTag({ path: AXE });
          const fautes = await page.evaluate(async () => (await window.axe.run(document.querySelector('.hf-carte-etab'), { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] }, resultTypes: ['violations'] })).violations.map(v => v.id));
          assert.deepEqual(fautes, []);
        }
        assert.deepEqual(journal.erreurs, []);
        await contexte.close();
      });
    }
  } finally { await env.fermer(); }
});

test('lits et places : variables de la SAE par activité, cohérence avec l’extrait, agrégats, cercles et densité', () => {
  const E = carte.etablissements, K = E.capacites;
  assert.deepEqual(K.activites.map(a => a.id), ['mco', 'smr', 'psy', 'usld']);
  assert.ok(K.activites.every(a => a.variables && a.variables.table && a.variables.lits));
  const lignes = fs.readFileSync(path.join(RACINE, 'sources/drees-sae/sae-lits-places-departements-2021-2025.csv'), 'utf8').trim().split('\n').slice(1).map(l => l.split(';'));
  const somme = f => lignes.filter(f).reduce((t, l) => t + +l[5], 0);
  for (const a of ['2021', '2025']) {
    const d = donneesEtablissements(carte, { indicateur: 'capacites', fin: +a, debut: 2021 }, +a);
    assert.equal(d.france, somme(l => l[0] === a), `${a} : France entière`);
    assert.ok(d.france > 400000 && d.france < 520000, `${a} : ${d.france} lits et places`);
    const psy = donneesEtablissements(carte, { indicateur: 'capacites', activite: 'psy', categorie: 'public', fin: +a, debut: 2021 }, +a);
    assert.equal(psy.france, somme(l => l[0] === a && l[3] === 'psy' && ['chu_chr', 'ch'].includes(l[2])), `${a} : psychiatrie publique`);
    // régions = somme de leurs départements ; secteurs = total
    const r = donneesEtablissements(carte, { indicateur: 'capacites', niveau: 'regions', fin: +a, debut: 2021 }, +a);
    const dep = donneesEtablissements(carte, { indicateur: 'capacites', fin: +a, debut: 2021 }, +a);
    assert.equal(r.territoires.reduce((t, x) => t + x.valeur, 0), dep.territoires.reduce((t, x) => t + x.valeur, 0));
    assert.ok(dep.territoires.every(t => t.parts.reduce((s, p) => s + p.valeur, 0) === t.valeur && t.lits + t.places === t.valeur));
  }
  const usld = donneesEtablissements(carte, { indicateur: 'capacites', activite: 'usld' }, 2025);
  assert.ok(usld.territoires.every(t => t.places === 0), 'USLD : pas de places');
  const c = donneesEtablissements(carte, { indicateur: 'capacites' }, 2025);
  assert.equal(c.echelle.type, 'cercles');
  assert.match(messageEtablissements(c), /^Tous les établissements \(toutes activités\), fin 2025 : de .+ lits et places, .+ en France entière$/);
  const dn = donneesEtablissements(carte, { indicateur: 'densite', activite: 'mco' }, 2025);
  assert.ok(dn.france > 2 && dn.france < 5, `MCO pour 1 000 habitants : ${dn.france}`);
  assert.match(messageEtablissements(dn), /\(MCO\), fin 2025 : .+ lits et places pour 1 000 habitants/);
});
