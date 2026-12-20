// Version 0.73 (décision de l'auteur) : pages de documentation en chapitres
// (h2) et sections (h3), sommaire à deux niveaux, ancres conservées, limites
// regroupées par chapitre dans data/textes.json, registre des sources par
// organisme.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { RACINE, lireJson, lireTexte, chargerTout } from './aides.mjs';
import { SAUT, demarrer, ouvrir } from './navigateur.mjs';
import { limitesParChapitre, ancreLimite } from '../src/limites-chapitres.js';
import { grouperParOrganisme, SEUIL_ORGANISME } from '../src/documentation/rendu.js';
import { assemblerSourcesMethodes } from '../src/sources-methodes.js';

import { PAGES_DOC } from '../src/documentation/pages.js';
const PAGES = PAGES_DOC.map(p => p.fichier.replace('.html', ''));
const L = lireJson('data/textes.json').limites;
const slug = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

// Chapitres d'une page statique : [{ id, titre, sections: [id] }], d'après les titres.
function chapitres(html) {
  const r = [];
  for (const m of html.matchAll(/<section class="chapitre" id="([^"]+)"[^>]*>([\s\S]*?)\n    <\/section>/g)) {
    const h2 = /<h2 id="([^"]+)">(.*?)<\/h2>/.exec(m[2]);
    const sections = [...m[2].matchAll(/<h3 id="([^"]+)">/g)].map(x => x[1].replace(/-titre$/, ''));
    r.push({ id: m[1], titre: h2[2].replace(/\u00a0/g, ' '), titreId: h2[1], sections });
  }
  return r;
}

test('guide d’utilisation : sept chapitres, sections dans l’ordre décidé, ancres conservées', () => {
  const h = lireTexte('guide.html');
  const c = chapitres(h);
  assert.deepEqual(c.map(x => x.titre), ['Lire et naviguer', 'Choisir ce qu’on regarde', 'Détailler et filtrer', 'Trouver et apprendre', 'Apparence : couleurs et style', 'Partager et réutiliser', 'Limites : le panneau « Limites »']);
  assert.deepEqual(c.map(x => x.sections), [
    ['entite', 'fiche', 'legende', 'zoom', 'presentation', 'mobile', 'raccourcis'],
    ['perimetre', 'annee', 'comparaison', 'evolution', 'perspective'],
    ['detail', 'niveaux-financeurs', 'niveaux', 'remunerations', 'secteurs', 'exercice-coordonne', 'filtres', 'organismes'],
    ['explorer', 'demo'],
    [],
    ['liens', 'tableau', 'exports'],
    [],
  ]);
  // chapitre d'une seule section : un seul titre, h2 de la section elle-même
  assert.equal(c[4].titreId, 'couleurs-titre');
  assert.equal(c[6].titreId, 'limites-titre');
  // les ancres historiques des fonctionnalités restent des sections de la page
  for (const id of ['annee', 'perimetre', 'detail', 'couleurs', 'filtres', 'fiche', 'perspective', 'evolution', 'entite', 'niveaux', 'exercice-coordonne', 'niveaux-financeurs', 'remunerations', 'secteurs', 'explorer', 'organismes', 'demo', 'comparaison', 'liens', 'tableau', 'exports', 'presentation', 'zoom', 'legende', 'limites', 'mobile', 'raccourcis']) {
    assert.match(h, new RegExp(`<section class="fonctionnalite" id="${id}"`), id);
  }
  // une phrase d'introduction par chapitre de plusieurs sections, sans chiffre
  for (const m of h.matchAll(/<p class="chapitre-intro">([^<]+)<\/p>/g)) assert.doesNotMatch(m[1], /\d/, m[1]);
  assert.equal((h.match(/<p class="chapitre-intro">/g) || []).length, 5);
  // les rubriques internes restent du texte, jamais des titres
  assert.doesNotMatch(h, /<h[2-4][^>]*>\s*(À quoi ça sert|À la souris|Au clavier|Au toucher|À savoir)/);
});

test('lisez-moi : trois chapitres', () => {
  const c = chapitres(lireTexte('lisez-moi.html'));
  assert.deepEqual(c.map(x => x.titre), ['L’outil', 'Les chiffres', 'Limites']);
  assert.deepEqual(c.map(x => x.sections), [['ce-que-montre-l-outil', 'lire-le-diagramme'], ['quatre-perimetres', 'deux-blocs', 'statuts', 'ecarts', 'millesime'], []]);
  assert.equal(c[2].titreId, 'limites', 'chapitre d’une seule section fusionné');
});

test('limites : regroupement par chapitre lu dans textes.json, chaque point une fois, ancres inchangées', () => {
  const c = limitesParChapitre(L);
  assert.deepEqual(c.map(x => x.titre), ['Nature des chiffres', 'Périmètres et agrégats', 'Méthodes de répartition', 'Évolutions et comparaisons']);
  assert.deepEqual(c.map(x => x.points.map(p => p.titre)), [
    ['Chiffres officiels et estimations', 'Sources', 'Années et révisions', 'Usage'],
    ['ONDAM et DCSi', 'Vue Pathologies et bandeau', 'Niveaux des financeurs'],
    ['Emploi des ressources', 'Filtres', 'Modes de rémunération', 'Médecins par secteur conventionnel', 'Structures d’exercice coordonné', 'Lecture par organisme'],
    ['Comparaison d’années', 'Évolution des montants', 'Mise en perspective', 'Revalorisations tarifaires'],
  ]);
  assert.equal(c.reduce((n, x) => n + x.points.length, 0), L.points.length);
  // ancre de la 0.72 (« limite- » + titre) conservée
  for (const p of L.points) assert.equal(ancreLimite(p), 'limite-' + slug(p.titre), p.titre);
  for (const x of c) assert.ok(x.introduction && !/\d/.test(x.introduction), x.id);
  // données incohérentes refusées
  assert.throws(() => limitesParChapitre({ ...L, chapitres: L.chapitres.slice(1) }), /hors chapitre/);
  assert.throws(() => limitesParChapitre({ ...L, chapitres: [...L.chapitres, { id: 'x', titre: 'x', points: ['usage'] }] }), /deux chapitres/);
  assert.throws(() => limitesParChapitre({ ...L, chapitres: [{ id: 'x', titre: 'x', points: ['inconnu'] }] }), /inconnu/);
});

test('filtres : plus de filtre « profession » dans les limites, le guide et le lisez-moi (supprimé en 0.70)', () => {
  const textes = [lireTexte('guide.html'), lireTexte('lisez-moi.html'), ...L.points.map(p => p.texte + ' ' + (p.puces || []).join(' '))];
  for (const t of textes) {
    assert.doesNotMatch(t, /filtre profession|\(financeur, destination, profession\)|menu « Professions »|offreur de la profession/);
  }
  const filtres = L.points.find(p => p.id === 'filtres').texte;
  assert.match(filtres, /bloc d’une colonne/);
  assert.match(filtres, /anciennes adresses/);
  assert.doesNotMatch(filtres, /\d/, 'aucun chiffre écrit à la main');
});

test('registre des sources : une sous-section par organisme principal, générée depuis le registre', async () => {
  const { donnees } = await chargerTout();
  const r = assemblerSourcesMethodes(donnees);
  const utilisees = r.sources.filter(s => s.enregistrements > 0);
  const g = grouperParOrganisme(utilisees);
  // chaque source dont dépendent des chiffres est dans un groupe et un seul
  assert.deepEqual(g.flatMap(x => x.sources.map(s => s.id)).sort(), utilisees.map(s => s.id).sort());
  const principaux = g.filter(x => !x.autres);
  assert.ok(principaux.length >= 5, `${principaux.length} organismes`);
  for (const x of principaux) assert.ok(x.chiffres >= SEUIL_ORGANISME && x.sources.every(s => s.organisme === x.nom), x.titre);
  assert.deepEqual(principaux.map(x => x.chiffres), [...principaux.map(x => x.chiffres)].sort((a, b) => b - a), 'du plus au moins de chiffres');
  for (const nom of ['DREES', 'Assurance Maladie', 'CCSS', 'Insee', 'ATIH']) assert.ok(principaux.some(x => x.titre === nom), nom);
  assert.equal(g.at(-1).id, 'sources-autres-organismes');
  assert.ok(g.at(-1).sources.every(s => !principaux.some(x => x.nom === s.organisme)));
  assert.equal(new Set(g.map(x => x.id)).size, g.length);
  // le nom court sert de titre : pas de sigle de l'institution de l'auteur dans les titres
  assert.ok(g.every(x => !/Cnam/.test(x.titre)));
  // rien d'écrit à la main dans la page
  assert.doesNotMatch(lireTexte('sources-et-methodes.html'), /<h3[^>]*>(DREES|Insee|ATIH)/);
});

// ---- Navigateur ----

// Liens internes vers les pages de documentation : dans les pages, le code et les données.
function liensInternes() {
  const fichiers = [...PAGES.map(p => p + '.html'), 'index.html'];
  const parcourir = d => fs.readdirSync(path.join(RACINE, d), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? parcourir(path.join(d, e.name)) : [path.join(d, e.name)]));
  fichiers.push(...parcourir('src').filter(f => f.endsWith('.js')), ...fs.readdirSync(path.join(RACINE, 'data')).filter(f => f.endsWith('.json')).map(f => 'data/' + f));
  const cibles = new Map();
  const ajouter = (page, ancre, origine) => { const k = `${page}#${ancre}`; if (!cibles.has(k)) cibles.set(k, origine); };
  for (const f of fichiers) {
    const t = lireTexte(f);
    for (const m of t.matchAll(/\b(lisez-moi|guide|sources-et-methodes|limites|glossaire|ecarts|versions|retours|a-propos)\.html#([A-Za-z0-9_-]+)/g)) ajouter(m[1], m[2], f);
    // ancres de la même page dans les pages de documentation
    const page = /^([a-z-]+)\.html$/.exec(f);
    if (page && PAGES.includes(page[1])) for (const m of t.matchAll(/href="#([A-Za-z0-9_-]+)"/g)) ajouter(page[1], m[1], f);
  }
  return cibles;
}

test('liens internes : chaque ancre citée vers une page de documentation existe (pages remplies)', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const cibles = liensInternes();
    assert.ok(cibles.size >= 40, `${cibles.size} ancres`);
    const contexte = await env.navigateur.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await contexte.newPage();
    const manquantes = [];
    for (const p of PAGES) {
      const ancres = [...cibles].filter(([k]) => k.startsWith(p + '#'));
      if (!ancres.length) continue;
      await page.goto(`${env.adresse}${p}.html`);
      await page.waitForSelector('html[data-charge]');
      const ids = new Set(await page.evaluate(() => [...document.querySelectorAll('[id]')].map(e => e.id)));
      for (const [k, origine] of ancres) if (!ids.has(k.split('#')[1])) manquantes.push(`${k} (cité dans ${origine})`);
    }
    assert.deepEqual(manquantes, []);
    await contexte.close();
  } finally { await env.fermer(); }
});

test('sommaire à deux niveaux : chapitres puis sections, rubriques internes exclues', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const contexte = await env.navigateur.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await contexte.newPage();
    const attendus = {
      // Guide et Écarts en onglets (version 0.81) : le sommaire reprend le chapitre de l'onglet affiché
      guide: 1, 'lisez-moi': 3, limites: L.chapitres.length, ecarts: 1,
      // sous-onglets (version 0.80) : le sommaire suit l'onglet affiché, « Principes » à l'ouverture
      'sources-et-methodes': ['Lire cette page', 'Statuts et décompte', 'Source initiale et sources de vérification', 'Valeurs calculées et estimées', 'Valeurs non contrôlées'],
    };
    for (const [p, n] of Object.entries(attendus)) {
      await page.goto(`${env.adresse}${p}.html`);
      await page.waitForSelector('html[data-charge="oui"]');
      const niveau1 = await page.locator('.doc-sommaire-niveau1 > li > a').allTextContents();
      if (Array.isArray(n)) assert.deepEqual(niveau1, n, p); else assert.equal(niveau1.length, n, p);
      // chaque h2 du texte est un chapitre du sommaire, chaque h3 une section sous son chapitre
      const h2 = await page.locator('.doc-corps h2:not(.sommaire h2)').evaluateAll(es => es.filter(e => !e.closest('.sommaire, details, [hidden]')).length);
      const h3 = await page.locator('.doc-corps h3').evaluateAll(es => es.filter(e => !e.closest('.sommaire, details, [hidden]')).length);
      assert.equal(niveau1.length, h2, `${p} : chapitres`);
      assert.equal(await page.locator('.doc-sommaire-niveau2 a').count(), h3, `${p} : sections`);
      assert.equal(await page.locator('.doc-sommaire a', { hasText: /^(À quoi ça sert|À la souris|Au clavier|Au toucher|À savoir)/ }).count(), 0, p);
      if (p === 'guide') assert.equal(await page.locator('[role="tab"]').count(), 7, 'un onglet par chapitre du Guide');
      if (p === 'ecarts') assert.equal(await page.locator('[role="tab"]').count(), lireJson('data/ecarts.json').rubriques.length, 'un onglet par rubrique des écarts');
    }
    // limites : vrais titres de section, un par point
    await page.goto(`${env.adresse}limites.html`);
    await page.waitForSelector('html[data-charge="oui"]');
    assert.deepEqual(await page.locator('.doc-sommaire-niveau2 a').allTextContents(), limitesParChapitre(L).flatMap(c => c.points.map(p => p.titre)));
    // registre : les organismes en sections du chapitre « Registre des sources »
    await page.goto(`${env.adresse}sources-et-methodes.html#sources`);
    await page.waitForSelector('html[data-charge="oui"]');
    const registre = page.locator('.doc-sommaire-niveau1 > li', { has: page.locator(':scope > a[href="#sources"]') });
    const orgs = await registre.locator('.doc-sommaire-niveau2 a').allTextContents();
    for (const nom of ['DREES', 'Assurance Maladie', 'CCSS', 'Insee', 'ATIH', 'Autres organismes']) assert.ok(orgs.includes(nom), nom);
    assert.equal(await page.locator('#registre section.registre-organisme table').count(), orgs.length - 1, 'un tableau par organisme (hors « Autres sources »)');
    await contexte.close();
  } finally { await env.fermer(); }
});

test('panneau « Limites » du diagramme : même regroupement par chapitre', { skip: SAUT, timeout: 60000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, contexte } = await ouvrir(env, { viewport: { width: 1440, height: 900 } });
    await page.getByRole('button', { name: /^Prototype/ }).click();
    const fen = page.locator('.hf-fenetre');
    assert.deepEqual(await fen.locator('h3.limites-chapitre').allTextContents(), L.chapitres.map(c => c.titre));
    assert.equal(await fen.locator('ul.limites > li').count(), L.points.length);
    assert.deepEqual(await fen.locator('ul.limites > li > strong').allTextContents(), limitesParChapitre(L).flatMap(c => c.points.map(p => p.titre + '.')));
    await contexte.close();
  } finally { await env.fermer(); }
});
