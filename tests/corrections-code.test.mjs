// Corrections de la revue du code (docs/controles/2026-12-11-revue-code.md) :
// mise en forme des cas limites, tests d'invariants (aucun NaN dans les vues,
// adresse idempotente), préchargement des modules, exports jusque-là sans test.
// Aucun navigateur, aucune dépendance au temps ; l'aléatoire est à graine fixe.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chargerTout, lireTexte, RACINE } from './aides.mjs';
import { fmt, fmtPrecis, fmtEcart, fmtEuros, pct, pctEcart, pctFourchette, tronquer, dateLongue } from '../src/format.js';
import { lireEtat, ecrireEtat, etatParDefaut, identifiantsConnus, resoudreAncien, estBlocPathologie, financeurCompose, estIntermediaire, CHAMPS_ADRESSE, PERIMETRES } from '../src/etat.js';
import { grapheDeLaVue } from '../src/vue.js';
import { computeGraph, linkPath, bracePath } from '../src/mise-en-page.js';
import { combiner, STATUTS } from '../src/statut.js';
import { vueEnsemble, cran, memeCran, CHAMPS_CRAN } from '../src/pile-navigation.js';
import { estPerimetre } from '../src/perspective.js';
import { elementsAffiches, colonneDe } from '../src/export-csv.js';

const { modele, donnees } = await chargerTout();
const nb = s => s.replace(/[\u00a0\u202f]/g, ' ');

// ---- Mise en forme ----
test('montants : un petit négatif s’écrit « < 1 M€ » sans signe, 9,96 s’écrit « 10 Md€ »', () => {
  assert.equal(nb(fmt(-0.0004)), '< 1 M€');
  assert.equal(nb(fmt(0.0004)), '< 1 M€');
  assert.equal(nb(fmt(-0.4)), '-400 M€');
  assert.equal(nb(fmt(9.96)), '10 Md€');
  assert.equal(nb(fmt(-9.96)), '-10 Md€');
  assert.equal(nb(fmt(9.94)), '9,9 Md€');
  assert.equal(nb(fmt(10)), '10 Md€');
  assert.equal(nb(fmt(0.9951)), '1,0 Md€');
  assert.equal(nb(fmtEcart(9.96)), '+10 Md€');
  assert.equal(nb(fmtEcart(-9.96)), '−10 Md€');
  assert.equal(nb(fmtPrecis(9.96)), '9,96 Md€');
});

test('pourcentages : « — » quand la part n’a pas de sens, jamais « NaN % », ni « +0,0 % »', () => {
  assert.equal(pct(5, 0), '—');
  assert.equal(pct(0, 0), '—');
  assert.equal(pct(1, NaN), '—');
  assert.equal(nb(pct(1, 4)), '25,0 %');
  assert.equal(nb(pct(0, 4)), '0,0 %');
  assert.equal(pctEcart(NaN), '—');
  assert.equal(pctEcart(Infinity), '—');
  assert.equal(nb(pctEcart(0.0004)), '0,0 %', 'écart arrondi à zéro : sans signe');
  assert.equal(nb(pctEcart(-0.0004)), '0,0 %');
  assert.equal(nb(pctEcart(0.053)), '+5,3 %');
  assert.equal(nb(pctEcart(-0.2)), '−20,0 %');
  assert.equal(nb(pctEcart(0)), '0,0 %');
});

test('autres mises en forme : euros, dates, fourchettes de parts, troncature', () => {
  assert.equal(nb(fmtEuros(3756)), '3 760 €');
  assert.equal(nb(fmtEuros(999)), '999 €');
  assert.equal(nb(fmtEuros(123456)), '123 000 €');
  assert.equal(dateLongue('2026-12-01'), '1er décembre 2026');
  assert.equal(dateLongue('2026-02-14'), '14 février 2026');
  assert.equal(nb(pctFourchette([0.4, 0.7])), '40 à 70 %');
  assert.equal(tronquer('abcdef', 4), 'abc…');
  assert.equal(tronquer('abc', 4), 'abc');
});

// ---- Statuts ----
test('combiner : statut le plus faible, contrôle le plus ancien, aucun contrôle si l’un manque', () => {
  const o = { statut: 'officiel', controle: '2026-12-01' }, c = { statut: 'calcule', controle: '2026-11-01' }, e = { statut: 'estime', controle: null };
  assert.deepEqual(combiner(o, o), o);
  assert.deepEqual(combiner(o, c), { statut: 'calcule', controle: '2026-11-01' });
  assert.deepEqual(combiner(o, e), { statut: 'estime', controle: null });
  assert.deepEqual(combiner(null, o, undefined), o, 'provenances absentes ignorées');
  assert.deepEqual(combiner(), { statut: 'estime', controle: null });
  for (const a of STATUTS) for (const b of STATUTS) {
    assert.equal(combiner({ statut: a, controle: 'x' }, { statut: b, controle: 'x' }).statut, STATUTS[Math.max(STATUTS.indexOf(a), STATUTS.indexOf(b))]);
  }
});

// ---- Adresse et navigation ----
test('anciens identifiants, blocs de la vue Pathologies, financeurs composés, intermédiaires', () => {
  for (const a of donnees.consommation.anciens_offreurs) {
    const v = resoudreAncien(modele, a.id);
    assert.ok(v && identifiantsConnus(modele).has(v), `${a.id} → ${v}`);
  }
  assert.equal(resoudreAncien(modele, 'aphp'), modele.NIVEAUX.MEMBRES.chu_aphp ? 'chu_aphp' : 'chu_chr');
  assert.equal(resoudreAncien(modele, 'inconnu_total'), null);
  assert.equal(resoudreAncien(modele, 'constructor'), null, 'une propriété d’objet n’est pas un ancien identifiant');
  const [bloc] = modele.PATHOLOGIES.ids();
  assert.equal(estBlocPathologie(modele, bloc), true);
  assert.equal(estBlocPathologie(modele, 'mg'), false);
  assert.equal(estBlocPathologie(modele, null), false);
  assert.equal(financeurCompose(modele, 'secu'), true);
  assert.equal(financeurCompose(modele, 'menages'), false);
  assert.equal(estIntermediaire(modele, 'grossistes'), true);
  assert.equal(estIntermediaire(modele, 'mg'), false);
  assert.equal(estPerimetre('perimetre.ondam'), true);
  assert.equal(estPerimetre('ondam'), false);
  assert.equal(estPerimetre(null), false);
});

test('champs de l’adresse et crans de la pile de navigation', () => {
  const d = etatParDefaut(modele);
  for (const k of CHAMPS_ADRESSE) assert.ok(k in d, `${k} est un champ de l’état`);
  for (const k of CHAMPS_CRAN) assert.ok(CHAMPS_ADRESSE.includes(k), `${k} (cran) est porté par l’adresse`);
  assert.equal(vueEnsemble(cran(d)), true);
  const zoom = { ...d, entite: 'mg', isoler: true };
  assert.equal(vueEnsemble(cran(zoom)), false);
  assert.equal(memeCran(cran(zoom), cran({ ...zoom, year: 2021 })), true, 'l’année ne change pas de cran');
  assert.equal(memeCran(cran(zoom), cran({ ...zoom, detailler: true })), false);
});

// ---- Tracés et export ----
test('tracés SVG : courbes de flux et accolades', () => {
  assert.equal(linkPath({ sx: 0, sy: 10, tx: 100, ty: 50 }), 'M0,10 C50,10 50,50 100,50');
  assert.equal(bracePath(10, 0, 40, 10), 'M10,0 C20,0 20,18 26,20 C20,22 20,40 10,40');
  assert.match(bracePath(10, 0, 40), /^M10,0 C20,0 /, 'profondeur par défaut : 10');
});

test('export : éléments affichés par périmètre, nom des colonnes', () => {
  const g = (p) => grapheDeLaVue(modele, { ...etatParDefaut(modele), perimetre: p }).graphe;
  const csbm = elementsAffiches(g('csbm'), 'csbm'), ondam = elementsAffiches(g('ondam'), 'ondam');
  assert.ok(csbm.noeuds.some(n => n.col >= 2), 'CSBM : l’aval est dessiné');
  assert.ok(ondam.noeuds.every(n => n.col < 2), 'ONDAM : deux premières colonnes');
  assert.ok(ondam.flux.every(l => l.kind === 'fin' || g('ondam').nodes[l.a].col === 0));
  assert.equal(colonneDe(0, 'csbm'), 'Financeurs');
  assert.equal(colonneDe(0.5, 'csbm'), 'Modes de financement');
  assert.equal(typeof colonneDe(1, 'pathologies'), 'string');
});

// ---- Préchargement ----
test('index.html précharge exactement les modules du graphe d’imports statique de main.js', () => {
  const html = lireTexte('index.html');
  const liens = [...html.matchAll(/<link rel="modulepreload" href="([^"?]+)(?:\?v=[^"]*)?">/g)].map(m => m[1]).sort();
  const alias = { preact: 'vendor/preact/preact.module.js', 'preact/hooks': 'vendor/preact/hooks.module.js' };
  const vus = new Set();
  const visiter = rel => {
    if (vus.has(rel)) return;
    vus.add(rel);
    const t = fs.readFileSync(path.join(RACINE, rel), 'utf8');
    for (const m of t.matchAll(/^\s*(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|^\s*import\s*['"]([^'"]+)['"]/gm)) {
      const spec = m[1] || m[2];
      if (alias[spec]) visiter(alias[spec]);
      else if (spec.startsWith('.')) visiter(path.relative(RACINE, path.resolve(path.dirname(path.join(RACINE, rel)), spec)));
    }
  };
  visiter('src/main.js');
  vus.delete('src/main.js'); // déjà demandé par <script type="module">
  assert.deepEqual(liens, [...vus].sort());
  assert.ok(liens.every(l => fs.existsSync(path.join(RACINE, l))), 'chaque module préchargé existe');
});

// ---- Invariants ----
const sansNaN = (x, quoi) => { const s = JSON.stringify(x); assert.ok(!/NaN|Infinity/.test(s), `NaN ou Infinity : ${quoi}`); };
const DIMS = { w: 1400, h: 720, padL: 24, padR: 322, padY: 26, nodeW: 13, gap: 5, groupGap: 16, positions: { 0: 0, 0.5: 0.25, 1: 0.5, 2: 0.75, 3: 1 } };

test('invariant : aucune vue (périmètre × entité × zoom × détail) ne produit d’exception ni de NaN', () => {
  const D = etatParDefaut(modele), ids = [...identifiantsConnus(modele)];
  let n = 0;
  for (const perimetre of PERIMETRES) for (const year of [2021, 2025]) for (const id of ids) {
    for (const extra of [{ isoler: false }, { isoler: true }, { isoler: true, detailler: true }, { isoler: true, modes: true }]) {
      const e = { ...D, perimetre, year, entite: id, ...extra };
      const { graphe } = grapheDeLaVue(modele, e);
      const L = computeGraph(graphe, DIMS, {}, modele.GROUPS);
      sansNaN([Object.values(L.nodes || {}), L.links || []], JSON.stringify(e));
      n++;
    }
  }
  assert.ok(n > 8000, `${n} vues examinées`);
});

test('invariant : chaque combinaison de filtres donne un graphe fini, vide ou non', () => {
  const D = etatParDefaut(modele);
  for (const perimetre of PERIMETRES) for (const year of [2021, 2024, 2025]) for (const fin of [null, 'secu', 'amc', 'menages']) for (const grp of [null, 'salaires', 'prelevements']) for (const prof of ['', 'kines']) {
    const e = { ...D, perimetre, year, activeFin: fin, activeGroup: grp, profession: prof };
    const { graphe } = grapheDeLaVue(modele, e);
    computeGraph(graphe, DIMS, {}, modele.GROUPS);
    sansNaN(graphe.total, JSON.stringify(e));
  }
});

test('invariant : lire puis écrire l’adresse est un point fixe (adresses tirées au hasard, graine fixe)', () => {
  const ids = [...identifiantsConnus(modele)], parcours = ['demo', ...donnees.parcours.parcours.map(p => p.id)];
  let graine = 20261211;
  const alea = () => (graine = (graine * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff;
  const choisir = a => a[Math.floor(alea() * a.length)];
  const cles = {
    annee: () => choisir(['2021', '2022', '2023', '2024', '2025']), perimetre: () => choisir(PERIMETRES), detail: () => choisir(['fin', 'off', 'dest', 'fin,off']),
    couleurs: () => choisir(['neutre', 'amont', 'aval']), style: () => choisir(['sobre', 'editorial']), financeur: () => choisir(['secu', 'amc', 'menages']),
    destination: () => choisir(['salaires', 'revenus', 'charges', 'biens', 'prelevements']), profession: () => choisir(['kines', 'ide']), entite: () => choisir(ids),
    isoler: () => '1', detailler: () => '1', modes: () => '1', intermediaires: () => '1', selection: () => choisir(ids), comparer: () => choisir(['2021', '2022', '2023', '2024', '2025']),
    periode: () => choisir(['2021-2025', '2022-2024', '2023-2021']), panneau: () => choisir(['tableau', 'explorer', 'info-csbm', 'colonne-modes']), parcours: () => choisir(parcours),
    etape: () => String(1 + Math.floor(alea() * 8)), integre: () => '1',
  };
  for (let i = 0; i < 4000; i++) {
    const q = Object.keys(cles).filter(() => alea() < 0.3).map(k => `${k}=${encodeURIComponent(cles[k]())}`).join('&');
    const e1 = lireEtat(q, modele, parcours), q1 = ecrireEtat(e1, modele), e2 = lireEtat(q1, modele, parcours);
    assert.deepEqual(e2, e1, q);
    assert.equal(ecrireEtat(e2, modele), q1, q);
  }
});
