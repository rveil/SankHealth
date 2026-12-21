// Version 0.80 : barre de la documentation en noms courts et groupes ; pages
// « Plan du site » et « Cartographie des données », générées depuis les
// déclarations du code et les données.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chargerTout, lireJson, lireTexte, RACINE } from './aides.mjs';
import { SAUT, demarrer } from './navigateur.mjs';
import { PAGES_DOC } from '../src/documentation/pages.js';
import { barre } from '../outils/navigation-doc.mjs';
import { assemblerPlan, adressesDuPlan, ONGLETS_FICHE, ONGLETS_EXPLORER, RUBRIQUES } from '../src/documentation/plan-site.js';
import { RUBRIQUES as DECLAREES } from '../src/rubriques-info.js';
import { assemblerCartographie, emplacementDe, donneesFlux, SOURCES_DU_CODE, VUES } from '../src/documentation/cartographie.js';
import { PERIMETRES, PANNEAUX_INFO, lireEtat, DEMO } from '../src/etat.js';
import { listerEnregistrements } from '../src/donnees.js';
import { FICHIERS_CHIFFRES, verificationsDe } from '../src/sources-methodes.js';
import { idsOrganismes } from '../src/organismes.js';

const { donnees, modele } = await chargerTout();
donnees.carte = lireJson('data/carte.json');

// ---- barre de la documentation ----
test('barre : noms courts dans l’ordre validé, filets avant Méthodes, Glossaire et Versions', () => {
  assert.deepEqual(PAGES_DOC.map(p => p.court), ['Lisez-moi', 'Guide', 'Méthodes', 'Données', 'Limites', 'Écarts', 'Glossaire', 'Plan du site', 'Versions', 'À propos', 'Contact']);
  assert.deepEqual(PAGES_DOC.filter(p => p.groupe).map(p => p.court), ['Méthodes', 'Glossaire', 'Versions']);
  for (const p of PAGES_DOC) {
    const h = lireTexte(p.fichier);
    assert.equal(h.match(/<nav class="doc-nav"[\s\S]*?<\/nav>/)[0], barre(p.fichier), `${p.fichier} : barre à régénérer (node outils/navigation-doc.mjs --ecrire)`);
    // titre complet en tête de page
    assert.match(h, new RegExp(`<title>${p.titre} — `), p.fichier);
    assert.match(h, new RegExp(`<h1>${p.titre}</h1>`), p.fichier);
  }
});

// ---- plan du site ----
const blocDeclare = (fichier, debut) => { const t = lireTexte(fichier); const i = t.indexOf(debut); return t.slice(i, t.indexOf('];', i)); };
const onglets = bloc => [...bloc.matchAll(/\{ id: '(\w+)', libelle: '([^']+)' \}/g)].map(m => ({ id: m[1], libelle: m[2] }));

test('plan : onglets et rubriques recopiés conformes aux déclarations de l’interface', () => {
  assert.deepEqual(ONGLETS_FICHE, onglets(blocDeclare('src/interface/fiche.js', 'export const ONGLETS = [')));
  assert.deepEqual(ONGLETS_EXPLORER, onglets(blocDeclare('src/interface/explorer.js', 'export const ONGLETS = [')));
  // version 0.81 : rubriques déclarées une fois (src/rubriques-info.js) ; le plan les reprend telles quelles, et
  // chaque rubrique a son composant dans la fenêtre (RENDUS de src/interface/indicateur.js)
  assert.deepEqual(RUBRIQUES, Object.fromEntries(Object.entries(DECLAREES).map(([k, l]) => [k, l.map(r => ({ id: r.id, libelle: r.libelle }))])));
  const t = lireTexte('src/interface/indicateur.js');
  const bloc = t.slice(t.indexOf('export const RENDUS = {'), t.indexOf('\n};', t.indexOf('export const RENDUS = {')));
  for (const [tuile, l] of Object.entries(DECLAREES)) {
    const debut = bloc.indexOf(`\n  ${tuile}: {`), fin = bloc.indexOf('\n  },', debut);
    const corps = debut >= 0 ? bloc.slice(debut, fin) : (bloc.match(new RegExp(`\\n  ${tuile}: (\\w+)`)) || [''])[0];
    for (const r of l.filter(x => !['definition', 'sources'].includes(x.id))) assert.ok(new RegExp(`\\b${r.id}:`).test(corps) || (l.length === 4 && new RegExp(`${tuile}: {`).test(bloc)), `${tuile} › ${r.id} : composant`);
  }
  // chaque fenêtre « i » d'une tuile a ses rubriques dans le plan
  for (const p of PANNEAUX_INFO.filter(x => x !== 'info-agregats')) assert.ok(RUBRIQUES[p.slice(5)], p);
});

test('plan : toutes les vues, toutes les fenêtres « i », chaque adresse ouvre ce qu’elle annonce', () => {
  const plan = assemblerPlan(donnees);
  assert.deepEqual(plan.perimetres.map(p => p.id), PERIMETRES);
  // chaque fenêtre « i » du bandeau figure, comme vue ou comme indicateur clé
  const fenetres = new Set([...plan.perimetres, ...plan.indicateurs].flatMap(x => x.rubriques.map(r => new URLSearchParams(r.adresse.split('?')[1]).get('panneau'))));
  assert.deepEqual([...fenetres].sort(), [...PANNEAUX_INFO].sort());
  const parcours = donnees.parcours.parcours.map(p => p.id);
  const organismes = idsOrganismes(donnees);
  for (const a of adressesDuPlan(plan)) {
    assert.match(a, /^index\.html(\?|$)/, a);
    const q = a.split('?')[1] || '';
    const p = new URLSearchParams(q);
    const e = lireEtat(q, modele, parcours, organismes);
    if (p.get('perimetre')) assert.equal(e.perimetre, p.get('perimetre'), a);
    if (p.get('panneau')) assert.equal(e.panneau, p.get('panneau'), a);
    if (p.get('rubrique')) assert.equal(e.rubrique, p.get('rubrique'), a);
    if (p.get('entite')) assert.equal(e.entite, p.get('entite'), a);
    if (p.get('parcours')) assert.equal(e.parcours, p.get('parcours'), a);
    if (p.has('demo')) assert.equal(e.parcours, DEMO, a);
  }
  assert.equal(plan.lectures.find(l => l.id === 'thematiques').enfants.length, donnees.parcours.parcours.filter(p => p.type === 'parcours').length);
  assert.deepEqual(plan.documentation.map(p => p.fichier), PAGES_DOC.map(p => p.fichier));
});

// ---- cartographie des données ----
const C = assemblerCartographie(donnees);
const registre = donnees.sources.sources;

test('cartographie : toute source citée est cartographiée, avec au moins un emplacement', () => {
  assert.deepEqual(C.inconnues, [], 'source citée absente du registre');
  const citees = new Set();
  for (const f of FICHIERS_CHIFFRES) for (const { enr } of listerEnregistrements(donnees[f], f)) {
    citees.add(enr.source);
    for (const v of verificationsDe(enr)) citees.add(v.source);
  }
  for (const id of citees) {
    const s = C.sources.find(x => x.id === id);
    assert.ok(s && s.vues.length && s.emplacements.length, `${id} : non cartographiée`);
  }
  assert.equal(C.sources.length, Object.keys(registre).length);
  for (const s of C.utilisees) for (const v of s.vues) assert.ok(VUES.some(x => x.id === v.vue), `${s.id} : vue ${v.vue}`);
});

test('cartographie : aucune source du registre sans usage (décision de l’auteur, version 0.80)', () => {
  assert.deepEqual(C.nonUtilisees.map(s => s.id), [], 'source du registre sans usage : la relier au chiffre qu’elle documente (source, vérification ou « sources_complementaires ») ou la retirer du registre');
  const ids = Object.keys(registre);
  const nommees = new Set();
  for (const f of fs.readdirSync(path.join(RACINE, 'data')).filter(x => x.endsWith('.json') && x !== 'sources.json')) {
    const t = lireTexte('data/' + f);
    for (const id of ids) if (t.includes(`"${id}"`)) nommees.add(id);
  }
  for (const id of Object.keys(SOURCES_DU_CODE)) nommees.add(id);
  assert.deepEqual(C.nonUtilisees.map(s => s.id).sort(), ids.filter(id => !nommees.has(id)).sort());
  // les sources nommées dans le code (listes « SOURCES ») sont déclarées
  const code = fs.readdirSync(path.join(RACINE, 'src'), { recursive: true }).filter(f => f.endsWith('.js')).map(f => lireTexte(path.join('src', f))).join('\n');
  const dansLeCode = ids.filter(id => new RegExp(`['"]${id}['"]`).test(code) && !nommees.has(id));
  assert.deepEqual(dansLeCode, [], 'source nommée dans src/ : à déclarer dans SOURCES_DU_CODE (src/documentation/cartographie.js)');
});

test('cartographie : chaque emplacement est une adresse du site qui ouvre ce qu’elle annonce', () => {
  const parcours = donnees.parcours.parcours.map(p => p.id);
  const organismes = idsOrganismes(donnees);
  const vues = new Set();
  for (const s of C.utilisees) for (const e of s.emplacements) {
    if (!e.adresse.startsWith('index.html')) { assert.ok(fs.existsSync(path.join(RACINE, e.adresse.split('#')[0])), e.adresse); continue; }
    if (vues.has(e.adresse)) continue;
    vues.add(e.adresse);
    const q = e.adresse.split('?')[1] || '';
    const p = new URLSearchParams(q);
    const etat = lireEtat(q, modele, parcours, organismes);
    if (p.get('entite')) assert.equal(etat.entite, p.get('entite'), `${s.id} : ${e.adresse}`);
    if (p.get('panneau')) assert.equal(etat.panneau, p.get('panneau'), `${s.id} : ${e.adresse}`);
    if (p.get('perimetre')) assert.equal(etat.perimetre, p.get('perimetre'), `${s.id} : ${e.adresse}`);
  }
  assert.ok(vues.size >= 20);
  assert.equal(emplacementDe('pathologies.groupes.0.montants', donnees).adresse, 'index.html?perimetre=pathologies');
});

test('cartographie : diagramme de flux, dix producteurs puis « Autres », poids conservés', () => {
  const f = donneesFlux(C);
  assert.equal(f.gauche.length, Math.min(11, C.producteurs.length + (C.producteurs.length > 10 ? 0 : 0)));
  assert.equal(f.gauche[0], C.producteurs[0].nom);
  assert.equal(f.liens.reduce((t, l) => t + l.n, 0), C.liens.reduce((t, l) => t + l.n, 0));
});

test('navigateur : plan, cartographie (deux formes, filtre) et barre sur une ligne dès 1 024 px', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const largeur of [800, 1024, 1440]) {
      const contexte = await env.navigateur.newContext({ viewport: { width: largeur, height: 800 } });
      const page = await contexte.newPage();
      const erreurs = [];
      page.on('pageerror', e => erreurs.push(e.message));
      for (const p of PAGES_DOC) {
        await page.goto(env.adresse + p.fichier);
        const lignes = await page.evaluate(() => new Set([...document.querySelectorAll('.doc-nav a')].map(a => Math.round(a.getBoundingClientRect().top))).size);
        assert.equal(lignes, 1, `${largeur} px, ${p.fichier} : barre sur une ligne`);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true, `${largeur} px, ${p.fichier} : pas de défilement horizontal de la page`);
      }
      await page.goto(env.adresse + 'plan-du-site.html');
      await page.waitForSelector('html[data-charge="oui"]');
      assert.equal(await page.locator('#plan .plan-carte').count(), PANNEAUX_INFO.length, 'une carte par fenêtre « i »');
      assert.ok(await page.locator('#plan a[href^="index.html?panneau=info-"]').count() >= 20);
      await page.goto(env.adresse + 'cartographie.html');
      await page.waitForSelector('html[data-charge="oui"]');
      // onglets (version 0.81) : Vue d'ensemble, Tableau des sources, Producteurs, Sources sans usage
      assert.deepEqual(await page.locator('[role="tab"]').allTextContents(), ['Vue d’ensemble', 'Tableau des sources', 'Producteurs', 'Sources sans usage']);
      assert.equal(await page.locator('#onglet-vue-ensemble').isVisible(), true);
      await page.locator('#tab-tableau-sources').click();
      const lignes = page.locator('#carto-tableau tbody tr:not([hidden])');
      const toutes = await lignes.count();
      assert.equal(toutes, C.utilisees.length);
      await page.locator('#carto-producteur').selectOption('Insee');
      const insee = await lignes.count();
      assert.ok(insee > 0 && insee < toutes, `${insee} sources de l’Insee`);
      await page.locator('#carto-producteur').selectOption('');
      await page.locator('#carto-filtre').fill('cns_financement');
      assert.ok(await lignes.count() >= 1);
      // diagramme de flux, tableau, cartes (cinq ouvertes, les autres repliées), sources sans usage : un onglet chacun
      assert.deepEqual(await page.locator('main [role="tabpanel"] > h2').evaluateAll(hs => hs.map(h => h.id)), ['flux', 'tableau', 'schema', 'non-utilisees']);
      await page.locator('#tab-vue-ensemble').click();
      assert.equal(await page.locator('#carto-schema .carto-schema > .carto-producteur').count(), 5);
      assert.equal(await page.locator('#carto-schema details.carto-autres .carto-producteur').count(), C.producteurs.length - 5);
      assert.equal(await page.locator('svg.carto-flux .carto-noeud[data-producteur]').count(), donneesFlux(C).gauche.length);
      await page.locator('svg.carto-flux .carto-noeud[data-producteur]').first().focus();
      assert.ok(await page.locator('svg.carto-flux path.actif').count() > 0, 'flux du producteur mis en couleur');
      assert.equal(await page.locator('#carto-non-utilisees li').count(), 0);
      // emplacements : trois visibles par source, les autres repliés sous « + n autres »
      const visibles = await page.locator('#carto-tableau tbody tr').evaluateAll(trs => trs.map(tr => tr.querySelectorAll('td:last-child > ul.carto-liens > li').length));
      assert.ok(visibles.every(n => n <= 3));
      const longues = C.utilisees.filter(s => s.emplacements.length > 3).length;
      assert.equal(await page.locator('#carto-tableau details.carto-plus').count(), longues);
      assert.match(await page.locator('#carto-tableau details.carto-plus summary').first().textContent(), /^\+ \d+\u00a0autres? emplacements?$/);
      assert.deepEqual(erreurs, []);
      await contexte.close();
    }
  } finally { await env.fermer(); }
});
