// Lot 1 (version 0.41.0) — exports : classeur Excel, jeu de données JSON,
// impression, mode intégrable, cadrage des images PNG et SVG.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { chargerTout, ANNEES, lireTexte, lireJson } from './aides.mjs';
import { feuillesClasseur, jeuDeDonnees, construireJson, NOMS_FEUILLES, FICHIERS_JSON, VERSION_SCHEMA_JSON } from '../src/export-donnees.js';
import { grapheDeLaVue } from '../src/vue.js';
import { etatParDefaut, lireEtat, ecrireEtat } from '../src/etat.js';
import { listerEnregistrements } from '../src/donnees.js';
import { decouper } from '../src/cadrage-image.js';
import { ADRESSE_BIBLIOTHEQUE } from '../src/interface/export-classeur.js';
import { assemblerEcarts } from '../src/ecarts.js';
import { SAUT, playwright, demarrer, ouvrir, debordement, partager, dessinAJour } from './navigateur.mjs';

const { donnees, modele } = await chargerTout();
// bibliothèque embarquée (script classique) : exécutée comme module CommonJS
const XLSX = (() => { const m = { exports: {} }; new Function('module', 'exports', lireTexte('vendor/xlsx/xlsx.full.min.js'))(m, m.exports); return m.exports; })();
const feuilleDe = (feuilles, nom) => feuilles.find(f => f.nom === nom).lignes;
const somme = (lignes, col, filtre = () => true) => lignes.slice(1).filter(filtre).reduce((s, l) => s + l[col], 0);

// ---- Classeur : contenu des onglets ----
test('classeur : onglets, totaux égaux au graphe, pour chaque périmètre et année', () => {
  for (const perimetre of ['csbm', 'ondam', 'dcsi']) for (const annee of ANNEES) {
    const etat = { ...etatParDefaut(modele), year: annee, perimetre };
    const graphe = grapheDeLaVue(modele, etat).graphe;
    const feuilles = feuillesClasseur({ graphe, modele, donnees, annee, perimetre, graphePourAnnee: a => grapheDeLaVue(modele, etat, a).graphe, date: '2026-12-10' });
    const cas = `${perimetre} ${annee}`;
    // vue ONDAM (version 0.65.0) : un onglet « ONDAM voté » en plus
    assert.deepEqual(feuilles.map(f => f.nom), perimetre === 'ondam' ? [...NOMS_FEUILLES, 'ONDAM voté'] : NOMS_FEUILLES);
    for (const f of feuilles) for (const l of f.lignes) assert.equal(l.length, f.lignes[0].length, `${cas} ${f.nom} : lignes de même largeur`);
    const noeuds = feuilleDe(feuilles, 'Blocs'), flux = feuilleDe(feuilles, 'Flux'), series = feuilleDe(feuilles, 'Séries');
    // montants : des nombres, pas des textes
    for (const l of noeuds.slice(1)) assert.equal(typeof l[3], 'number', `${cas} ${l[0]}`);
    // financeurs = total du graphe ; flux issus des financeurs = total
    const fin = somme(noeuds, 3, l => l[2] === 'Financeurs' && !l[0].startsWith('ecart'));
    assert.ok(Math.abs(fin - graphe.total) < 0.01, `${cas} : financeurs ${fin} ≠ ${graphe.total}`);
    const idsFin = new Set(noeuds.filter(l => l[2] === 'Financeurs' && !l[0].startsWith('ecart')).map(l => l[0]));
    assert.ok(Math.abs(somme(flux, 4, l => idsFin.has(l[2])) - graphe.total) < 0.05, `${cas} : flux de financement`);
    // série : la colonne de l'année affichée reprend les nœuds ; statut et source par nœud
    const colAnnee = series[0].findIndex(h => h.startsWith(`Montant ${annee}`));
    assert.ok(colAnnee > 0, `${cas} : colonne de l'année`);
    const parId = Object.fromEntries(series.slice(1).map(l => [l[0], l]));
    for (const l of noeuds.slice(1)) {
      assert.equal(parId[l[0]][colAnnee], l[3], `${cas} ${l[0]} série = nœud`);
      assert.ok(parId[l[0]][series[0].length - 1].length > 0 || l[0].startsWith('ecart'), `${cas} ${l[0]} source`);
    }
    // série : le total des financeurs de chaque année est celui du graphe de cette année
    for (const a of ANNEES) {
      const c = series[0].findIndex(h => h.startsWith(`Montant ${a}`));
      const t = somme(series, c, l => noeuds.some(n => n[0] === l[0] && n[2] === 'Financeurs' && !n[0].startsWith('ecart')) && l[c] != null);
      assert.ok(Math.abs(t - grapheDeLaVue(modele, etat, a).graphe.total) < 0.01, `${cas} : série ${a}`);
    }
    // statuts lisibles
    for (const l of noeuds.slice(1)) assert.match(l[6], /^(Officiel|Calculé|Estimé)$/);
  }
});

test('classeur : sources, écarts, Lisez-moi et comparaison', () => {
  const annee = 2025, perimetre = 'csbm', etat = { ...etatParDefaut(modele), year: annee, comparer: 2023 };
  const graphe = grapheDeLaVue(modele, etat).graphe;
  const comparaison = { annee: 2023, total: { ref: 1, ecart: 2, pct: 0.5 }, noeuds: { secu: { ref: 10, ecart: 1, pct: 0.1 } }, liens: {} };
  const feuilles = feuillesClasseur({ graphe, modele, donnees, annee, perimetre, comparaison, filtre: 'vue filtrée : Ménages', reglages: [['Couleurs', 'neutre']], adresse: 'http://exemple/?a=b', date: '2026-12-10' });
  const sources = feuilleDe(feuilles, 'Sources'), ecarts = feuilleDe(feuilles, 'Écarts'), lm = feuilleDe(feuilles, 'Lisez-moi');
  assert.equal(sources.length - 1, Object.keys(donnees.sources.sources).length, 'tout le registre');
  assert.ok(sources.slice(1).every(l => l[0] && l[1]));
  assert.equal(ecarts.length - 1, assemblerEcarts(donnees).total, 'tous les écarts');
  const texte = lm.map(l => l.join(' : ')).join('\n');
  for (const attendu of [donnees.site.version, '2025 (données provisoires)', 'vue filtrée : Ménages', '2023 → 2025', 'Couleurs : neutre', 'http://exemple/?a=b', 'Citation recommandée : Raphaël Veil, « Les flux financiers du système de santé français », version ' + donnees.site.version, '10 décembre 2026']) {
    assert.ok(texte.includes(attendu), 'Lisez-moi : ' + attendu);
  }
  const total = lm.find(l => l[0] === 'Total de la vue (Md€)')[1];
  assert.ok(Math.abs(total - graphe.total) < 1e-6);
  const noeuds = feuilleDe(feuilles, 'Blocs');
  assert.ok(noeuds[0].includes('Montant 2023 (Md€)') && noeuds[0].length === 15, 'colonnes de comparaison');
  assert.deepEqual(noeuds[0].slice(12), ['Écart à la référence (points, croissance de l’ensemble)', 'Écart annuel moyen à la référence (points par an)', 'Classe de couleur']);
  const flux = feuilleDe(feuilles, 'Flux');
  assert.ok(flux.slice(1).every(l => l.length === flux[0].length) && flux[0].at(-1) === 'Classe de couleur');
  assert.ok(flux.slice(1).every(l => l.at(-2) === null && l.at(-3) === null), 'flux sans écart connu : pas de points');
  // secu : +10 % contre +50 % pour le total, soit 40 points en dessous (sur un an faute de n)
  const secu = noeuds.find(l => l[0] === 'secu');
  assert.deepEqual(secu.slice(12), [-40, -40, 'Plus de 6 points par an en dessous de l’ensemble']);
  assert.equal(noeuds.find(l => l[0] === 'secu')[9], 10);
});

test('classeur : écriture .xlsx et relecture, onglets et montants', () => {
  const etat = etatParDefaut(modele), annee = etat.year;
  const graphe = grapheDeLaVue(modele, etat).graphe;
  const feuilles = feuillesClasseur({ graphe, modele, donnees, annee, perimetre: 'csbm', graphePourAnnee: a => grapheDeLaVue(modele, etat, a).graphe, date: '2026-12-10' });
  const classeur = XLSX.utils.book_new();
  for (const { nom, lignes } of feuilles) XLSX.utils.book_append_sheet(classeur, XLSX.utils.aoa_to_sheet(lignes), nom);
  const relu = XLSX.read(XLSX.write(classeur, { bookType: 'xlsx', type: 'buffer' }), { type: 'buffer' });
  assert.deepEqual(relu.SheetNames, NOMS_FEUILLES);
  const noeuds = XLSX.utils.sheet_to_json(relu.Sheets['Blocs']);
  const fin = noeuds.filter(n => n['Colonne'] === 'Financeurs' && !n['Identifiant'].startsWith('ecart')).reduce((s, n) => s + n['Montant (Md€)'], 0);
  assert.ok(Math.abs(fin - graphe.total) < 0.01);
});

test('classeur : bibliothèque embarquée, chargée au clic seulement', () => {
  assert.match(ADRESSE_BIBLIOTHEQUE, /\/vendor\/xlsx\/xlsx\.full\.min\.js$/);
  const vendor = lireTexte('vendor/LISEZMOI.md');
  assert.ok(vendor.includes('xlsx@0.18.5') && vendor.includes('CVE-2023-30533'));
  assert.ok(vendor.includes(createHash('sha256').update(fs.readFileSync(new URL('../vendor/xlsx/xlsx.full.min.js', import.meta.url))).digest('hex')), 'empreinte');
  assert.ok(fs.existsSync(new URL('../vendor/xlsx/LICENSE', import.meta.url)));
  assert.ok(!/cdnjs|jsdelivr/.test(lireTexte('src/interface/export-classeur.js')), 'aucun CDN');
  const html = lireTexte('index.html');
  assert.ok(!/xlsx/.test(html), 'aucune bibliothèque dans la page d’accueil');
  assert.ok(!/import .*export-classeur/.test(lireTexte('src/main.js')));
  assert.match(lireTexte('src/interface/export-classeur.js'), /document\.createElement\('script'\)/);
});

// ---- JSON ----
test('JSON : valide, complet, avec métadonnées de chaque chiffre', () => {
  const texte = construireJson(donnees, '2026-12-10');
  const j = JSON.parse(texte);
  assert.equal(j.schema.version, VERSION_SCHEMA_JSON);
  assert.equal(j.site.version, donnees.site.version);
  assert.equal(j.exporte_le, '2026-12-10');
  assert.deepEqual(j.fichiers, FICHIERS_JSON);
  assert.deepEqual(Object.keys(j.donnees), FICHIERS_JSON);
  for (const nom of FICHIERS_JSON) assert.deepEqual(j.donnees[nom], donnees[nom], nom + ' complet');
  // aucun texte d'interface
  for (const nom of ['textes', 'parcours', 'recherche']) assert.ok(!(nom in j.donnees));
  // chaque enregistrement chiffré conserve statut, source et date de contrôle
  const enr = listerEnregistrements(j.donnees);
  assert.ok(enr.length > 500, 'enregistrements : ' + enr.length);
  for (const { chemin, enr: e } of enr) {
    assert.ok(['officiel', 'calcule', 'estime'].includes(e.statut), chemin);
    assert.ok('source' in e && 'date_controle' in e, chemin + ' : source et date de contrôle');
  }
  assert.equal(jeuDeDonnees(donnees).exporte_le, null);
});

test('JSON : le schéma documenté décrit chaque fichier et la version du schéma', () => {
  const doc = lireTexte('docs/schema-export-json.md');
  for (const nom of FICHIERS_JSON) assert.ok(doc.includes('`' + nom + '`'), 'schéma : ' + nom);
  for (const cle of ['schema', 'site', 'exporte_le', 'fichiers', 'donnees', 'statut', 'source', 'reference', 'date_controle', 'par_annee', 'fourchette']) assert.ok(doc.includes('`' + cle + '`'), 'schéma : ' + cle);
  assert.ok(doc.includes(`version ${VERSION_SCHEMA_JSON}`));
});

// ---- Cadrage : retour à la ligne ----
test('cadrage : retour à la ligne dans la largeur, adresse comprise', () => {
  const mesure = t => 6 * t.length;
  const adresse = 'http://127.0.0.1:40625/SankHealth/?perimetre=ondam&annee=2025&financeur=secu&detail=fin,off,dest&comparer=2023';
  const texte = `Sources : DREES (édition 2026), CCSS, ATIH · ${adresse} · version 0.41.0`;
  for (const largeur of [300, 480, 800]) {
    const lignes = decouper(texte, largeur, mesure);
    assert.ok(lignes.every(l => mesure(l) <= largeur), `largeur ${largeur} : ${lignes.map(l => l.length)}`);
    assert.equal(lignes.join('').replace(/ /g, ''), texte.replace(/ /g, ''), 'rien de perdu');
  }
  assert.deepEqual(decouper('', 100, mesure), ['']);
  // l'espace insécable ne coupe pas
  assert.deepEqual(decouper('voir « Sources »', 66, mesure), ['voir', '« Sources »']);
});

// ---- Adresse : mode intégrable ----
test('adresse : integre=1 est lu et réécrit, sans effet sur les autres réglages', () => {
  const e = lireEtat('?integre=1&perimetre=ondam&annee=2023', modele);
  assert.equal(e.integre, true);
  assert.equal(e.perimetre, 'ondam');
  assert.equal(ecrireEtat(e, modele), 'annee=2023&perimetre=ondam&integre=1');
  assert.equal(lireEtat('?integre=0', modele).integre, false);
  assert.equal(ecrireEtat(etatParDefaut(modele), modele), '');
});

test('impression et intégration : feuille de style et textes fixes', () => {
  const css = lireTexte('assets/styles.css');
  assert.match(css, /@media print/);
  for (const sel of ['.hf-impression-entete', '.hf-impression-pied', '.hf-root.integre', '.hf-integre-pied', 'impression-fiche']) assert.ok(css.includes(sel), sel);
  assert.ok(!/localStorage|sessionStorage|indexedDB|document\.cookie/.test(['src/interface/export-classeur.js', 'src/export-donnees.js', 'src/cadrage-image.js', 'src/interface/export-image.js'].map(lireTexte).join('')), 'rien dans le navigateur');
});

// ---- Navigateur ----
const lireSvg = async (page, texte, viewport) => {
  // dessine l'image exportée dans une page et mesure ses textes et son dessin
  const p = await page.context().newPage();
  const [, w, h] = texte.match(/<svg[^>]*? width="(\d+)" height="(\d+)"/);
  await p.setViewportSize({ width: Math.min(+w, 4000), height: Math.min(+h, 4000) });
  await p.setContent(`<body style="margin:0">${texte.replace(/^<\?xml[^>]*>/, '')}</body>`);
  await p.evaluate(() => document.fonts.ready);
  const mesures = await p.evaluate(() => {
    const svg = document.querySelector('svg'), [, , W, H] = svg.getAttribute('viewBox').split(' ').map(Number);
    const hors = [], boites = [];
    for (const el of svg.querySelectorAll('text, path, rect:not(:first-of-type)')) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) continue;
      boites.push([r.left, r.top, r.right, r.bottom]);
      if (r.left < -0.5 || r.top < -0.5 || r.right > W + 0.5 || r.bottom > H + 0.5) hors.push((el.textContent || el.tagName).slice(0, 40));
    }
    const minX = Math.min(...boites.map(b => b[0])), minY = Math.min(...boites.map(b => b[1]));
    const maxX = Math.max(...boites.map(b => b[2])), maxY = Math.max(...boites.map(b => b[3]));
    const lignesPied = [...svg.querySelectorAll('text')].filter(t => t.getBoundingClientRect().top > H * 0.8).length;
    return { W, H, hors, marges: { gauche: minX, haut: minY, droite: W - maxX, bas: H - maxY }, lignesPied };
  });
  await p.close();
  return { w: +w, h: +h, ...mesures };
};

test('images : cadrées sur le dessin, marges régulières, pied dans l’image (3 vues, 2 largeurs, comparaison et filtre)', { skip: SAUT, timeout: 300000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const cas = [
      ['1440 CSBM', 1440, ''], ['1024 CSBM', 1024, ''], ['1440 ONDAM', 1440, '?perimetre=ondam'], ['1024 ONDAM', 1024, '?perimetre=ondam'],
      ['1440 DCSi', 1440, '?perimetre=dcsi'], ['1024 DCSi', 1024, '?perimetre=dcsi'],
      ['1024 ONDAM comparaison', 1024, '?perimetre=ondam&comparer=2023'], ['1440 CSBM filtré', 1440, '?financeur=menages&comparer=2022'],
      ['1024 CSBM filtré détaillé', 1024, '?financeur=amc&detail=off'],
    ];
    const largeurs = {};
    for (const [nom, w, q] of cas) {
      await t.test(nom, async () => {
        const { page, contexte, journal } = await ouvrir(env, { viewport: { width: w, height: 768 }, volet: 'replie' });
        await page.goto(env.adresse + q);
        await page.waitForSelector('[data-noeud]');
        await dessinAJour(page);
        const largeurVue = await page.evaluate(() => document.querySelector('.hf-diagramme svg').viewBox.baseVal.width);
        const [svg] = await Promise.all([page.waitForEvent('download'), partager(page, /Image SVG/)]);
        const texte = fs.readFileSync(await svg.path(), 'utf8');
        const m = await lireSvg(page, texte);
        assert.deepEqual(m.hors, [], nom + ' : tout tient dans l’image');
        // la version n'apparaît que dans la signature, non dans la ligne de sources
        assert.equal((texte.match(/version \d+\.\d+\.\d+/g) || []).length, 1, nom + ' : version une seule fois');
        // marges régulières : 24 px autour (au pixel près pour le dessin ; le pied est aligné à gauche)
        assert.ok(Math.abs(m.marges.gauche - 24) <= 3, `${nom} : marge gauche ${m.marges.gauche}`);
        assert.ok(Math.abs(m.marges.haut - 24) <= 6, `${nom} : marge haute ${m.marges.haut}`);
        assert.ok(m.marges.droite >= 20, `${nom} : marge droite ${m.marges.droite}`);
        assert.ok(m.marges.bas >= 20 && m.marges.bas <= 40, `${nom} : marge basse ${m.marges.bas}`);
        // l'image n'est pas plus large que la fenêtre de dessin, et recadrée (pas de vide à droite)
        // version 0.80.0 : à 1 024 px, la colonne de la fiche est réservée ; le dessin garde sa largeur utile
        // (1 000 unités) et défile, l'image le montre entier
        assert.ok(m.w <= Math.max(largeurVue, 1000 + 48), `${nom} : image ${m.w} ≤ dessin ${largeurVue}`);
        assert.ok(m.marges.droite <= 130 || m.w <= 600, `${nom} : pas de vide à droite (${m.marges.droite})`);
        assert.match(texte, /Les flux financiers du système de santé français/);
        assert.ok(m.lignesPied >= 2, 'pied : sources et signature');
        largeurs[nom] = m.w;
        // PNG : même cadrage, échelle 2
        const [png] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), partager(page, /Image PNG/)]);
        const o = fs.readFileSync(await png.path());
        assert.equal(o.readUInt32BE(16), m.w * 2);
        assert.equal(o.readUInt32BE(20), m.h * 2);
        assert.deepEqual(journal.erreurs, []);
        await contexte.close();
      });
    }
    // en vue ONDAM à 1024 px, l'image est plus étroite que celle de la vue CSBM (plus de tiers vide)
    assert.ok(largeurs['1024 ONDAM'] < largeurs['1024 CSBM'] || largeurs['1024 ONDAM'] < 900, 'ONDAM recadrée');
  } finally { await env.fermer(); }
});

test('classeur Excel dans le navigateur : bibliothèque chargée au clic, onglets et totaux', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, contexte, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
    const demandes = [];
    page.on('request', r => { if (r.url().includes('/vendor/xlsx/')) demandes.push(r.url()); });
    assert.equal(demandes.length, 0, 'rien avant le clic');
    const [d] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), partager(page, /Classeur Excel/)]);
    assert.equal(d.suggestedFilename(), `sankhealth-csbm-${donnees.agregats.annee_par_defaut}.xlsx`);
    assert.equal(demandes.length, 1, 'la bibliothèque est lue au clic, une fois');
    assert.deepEqual(journal.horsOrigine, [], 'aucune requête hors du site');
    const relu = XLSX.read(fs.readFileSync(await d.path()), { type: 'buffer' });
    assert.deepEqual(relu.SheetNames, NOMS_FEUILLES);
    const noeuds = XLSX.utils.sheet_to_json(relu.Sheets['Blocs']);
    const fin = noeuds.filter(n => n['Colonne'] === 'Financeurs' && !n['Identifiant'].startsWith('ecart')).reduce((s, n) => s + n['Montant (Md€)'], 0);
    const indicateur = await page.locator('.hf-indicateur', { hasText: 'CSBM' }).locator('.valeur').textContent();
    assert.equal(Math.round(fin), Number(indicateur.replace(/\D/g, '')), 'total du classeur = indicateur');
    assert.ok(XLSX.utils.sheet_to_json(relu.Sheets['Séries']).length === noeuds.length + 1, 'nœuds, puis la ligne de l’indice des prix (version 0.64.0)');
    await contexte.close();
  } finally { await env.fermer(); }
});

test('JSON dans le navigateur : fichier complet et valide', { skip: SAUT, timeout: 90000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, contexte, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
    const [d] = await Promise.all([page.waitForEvent('download'), partager(page, /Jeu de données complet en JSON/)]);
    assert.equal(d.suggestedFilename(), `sankhealth-donnees-${donnees.site.version}.json`);
    const j = JSON.parse(fs.readFileSync(await d.path(), 'utf8'));
    assert.deepEqual(j.donnees.agregats, lireJson('data/agregats.json'));
    assert.deepEqual(j.donnees.sources, lireJson('data/sources.json'));
    assert.deepEqual(Object.keys(j.donnees), FICHIERS_JSON);
    assert.match(j.exporte_le, /^\d{4}-\d{2}-\d{2}$/);
    assert.deepEqual(journal.erreurs, []);
    await contexte.close();
  } finally { await env.fermer(); }
});

const TAILLES = [[1440, 900], [1024, 768], [768, 1024], [390, 844]];

test('mode intégrable : le seul diagramme, lien vers le site complet, citation, à 4 tailles', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [w, h] of TAILLES) {
      const { page, contexte, journal } = await ouvrir(env, { viewport: { width: w, height: h }, volet: 'replie' });
      await page.goto(env.adresse + '?integre=1&perimetre=ondam&annee=2023');
      await page.waitForSelector('[data-noeud]');
      await dessinAJour(page);
      for (const sel of ['.hf-entete', '.hf-indicateurs', '.hf-outils', '.hf-pied', '.hf-legende', '.hf-reglages']) assert.equal(await page.locator(sel + ':visible').count(), 0, `${w} : ${sel} masqué`);
      assert.ok(await page.locator('.hf-diagramme svg').isVisible());
      const pied = page.locator('.hf-integre-pied');
      assert.ok(await pied.isVisible());
      const lien = pied.getByRole('link', { name: 'Voir le site complet' });
      const href = await lien.getAttribute('href');
      assert.ok(href.includes('perimetre=ondam') && href.includes('annee=2023') && !href.includes('integre'), href);
      assert.equal(await lien.getAttribute('target'), '_blank');
      assert.equal(await lien.getAttribute('rel'), 'noopener');
      assert.match(await pied.textContent(), /Citation : Raphaël Veil, « Les flux financiers du système de santé français », version \d+\.\d+\.\d+, mise à jour le .*, https:\/\/rveil\.github\.io\/SankHealth\//);
      assert.equal(await debordement(page), 0, `${w} : aucun débordement`);
      // pied entièrement visible dans la fenêtre
      const boite = await pied.boundingBox();
      assert.ok(boite.y + boite.height <= h + 1 && boite.x >= 0 && boite.x + boite.width <= w + 1, `${w} : pied dans la fenêtre`);
      // un clic sur un bloc ne l'ouvre pas : ni fiche, ni zoom
      await page.locator('[data-noeud]').first().click();
      assert.equal(await page.locator('.hf-panneau').count(), 0, 'pas de fiche');
      assert.equal(new URL(page.url()).searchParams.get('integre'), '1', 'le mode reste dans l’adresse');
      assert.equal(new URL(page.url()).searchParams.get('entite'), null);
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    }
  } finally { await env.fermer(); }
});

test('mode intégrable : extrait <iframe> du menu « Partager », qui recharge la vue', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, contexte, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
    await contexte.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: env.origine });
    await page.goto(env.adresse + '?perimetre=dcsi&annee=2022&financeur=menages');
    await page.waitForSelector('[data-noeud]');
    await partager(page, /code d.intégration/);
    let code;
    if (await page.locator('textarea.hf-lien-copie').count()) code = await page.locator('textarea.hf-lien-copie').inputValue();
    else code = await page.evaluate(() => navigator.clipboard.readText());
    const m = code.match(/^<iframe src="([^"]+)" title="([^"]+)" width="100%" height="640" style="border:0" loading="lazy"><\/iframe>$/);
    assert.ok(m, code);
    const url = new URL(m[1]);
    assert.equal(url.searchParams.get('integre'), '1');
    assert.equal(url.searchParams.get('perimetre'), 'dcsi');
    assert.equal(url.searchParams.get('annee'), '2022');
    assert.equal(url.searchParams.get('financeur'), 'menages');
    assert.match(m[2], /DCSi 2022/);
    // l'extrait fonctionne dans une page tierce (iframe)
    const hote = await contexte.newPage();
    await hote.setContent(`<body style="margin:0">${code.replace(/height="640"/, 'height="640" width="900"')}</body>`);
    const cadre = hote.frameLocator('iframe');
    await cadre.locator('[data-noeud]').first().waitFor();
    assert.ok(await cadre.locator('.hf-integre-pied').isVisible());
    assert.deepEqual(journal.erreurs, []);
    await contexte.close();
  } finally { await env.fermer(); }
});

test('impression : feuille de style de la vue et de la fiche, sans débordement, une page', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [nom, q] of [['CSBM', ''], ['ONDAM comparé et filtré', '?perimetre=ondam&comparer=2023'], ['CSBM filtré, style sombre', '?financeur=menages&style=editorial&detail=off,dest']]) {
      await t.test('vue : ' + nom, async () => {
        const { page, contexte, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
        await page.goto(env.adresse + q);
        await page.waitForSelector('[data-noeud]');
        await dessinAJour(page);
        await page.evaluate(() => { window.__impressions = 0; window.print = () => { window.__impressions++; }; });
        await partager(page, /Imprimer la vue/);
        await page.waitForFunction(() => window.__impressions === 1);
        await page.emulateMedia({ media: 'print' });
        await page.setViewportSize({ width: 1090, height: 700 }); // A4 paysage, marges de 12 mm
        const mesures = await page.evaluate(() => {
          const racine = document.querySelector('.hf-root'), visible = s => { const e = document.querySelector(s); return !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0; };
          const d = document.documentElement, svg = document.querySelector('.hf-diagramme svg').getBoundingClientRect();
          return {
            debordement: Math.max(d.scrollWidth - d.clientWidth, racine.scrollWidth - racine.clientWidth),
            classe: racine.className, theme: racine.dataset.style,
            masques: ['.hf-entete', '.hf-indicateurs', '.hf-outils', '.hf-pied', '.hf-reglages'].filter(visible),
            montres: ['.hf-impression-entete', '.hf-diagramme svg', '.hf-legende-detail', '.hf-impression-pied'].filter(s => !visible(s)),
            svgDedans: svg.left >= 0 && svg.right <= d.clientWidth,
            fond: getComputedStyle(document.body).backgroundColor,
          };
        });
        assert.match(mesures.classe, /impression-vue/);
        assert.equal(mesures.theme, 'sobre', 'palette claire à l’impression');
        assert.equal(mesures.debordement, 0, 'aucun débordement horizontal');
        assert.deepEqual(mesures.masques, [], 'commandes masquées');
        assert.deepEqual(mesures.montres, [], 'diagramme, légende, sources et titre visibles');
        assert.ok(mesures.svgDedans, 'diagramme dans la page');
        const pdf = await page.pdf({ format: 'A4', landscape: true, margin: { top: '12mm', bottom: '12mm', left: '12mm', right: '12mm' }, preferCSSPageSize: true });
        const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
        assert.equal(pages, 1, nom + ' : une page');
        // la fin de l'impression rend la page à l'écran
        await page.emulateMedia({ media: 'screen' });
        await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
        await page.waitForFunction(() => !document.querySelector('.hf-root').classList.contains('impression'));
        assert.deepEqual(journal.erreurs, []);
        await contexte.close();
      });
    }
    await t.test('fiche d’un bloc', async () => {
      const { page, contexte, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
      await page.goto(env.adresse + '?entite=pharmacies');
      await page.waitForSelector('#hf-panneau-fiche');
      await page.evaluate(() => { window.__impressions = 0; window.print = () => { window.__impressions++; }; });
      await page.getByRole('button', { name: 'Agrandir la fiche' }).click();
        await page.getByRole('button', { name: 'Imprimer la fiche' }).click();
      await page.waitForFunction(() => window.__impressions === 1);
      await page.emulateMedia({ media: 'print' });
      await page.setViewportSize({ width: 700, height: 1000 }); // A4 portrait
      const m = await page.evaluate(() => {
        const racine = document.querySelector('.hf-root'), d = document.documentElement, f = document.querySelector('#hf-panneau-fiche').getBoundingClientRect();
        const vis = s => { const e = document.querySelector(s); return !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0; };
        return { debordement: Math.max(d.scrollWidth - d.clientWidth, racine.scrollWidth - racine.clientWidth), dedans: f.left >= 0 && f.right <= d.clientWidth, position: getComputedStyle(document.querySelector('#hf-panneau-fiche')).position,
          diagramme: vis('.hf-diagramme'), corps: vis('#hf-fiche-corps'), entete: document.querySelector('.hf-impression-entete h2').textContent, boutons: vis('.hf-fiche-boutons') || vis('.hf-fiche-onglets'),
          texte: document.querySelector('#hf-panneau-fiche').innerText };
      });
      assert.equal(m.debordement, 0);
      assert.ok(m.dedans);
      assert.equal(m.position, 'static');
      assert.equal(m.diagramme, false, 'seule la fiche est imprimée');
      assert.ok(m.corps, 'texte de la fiche');
      assert.equal(m.boutons, false);
      assert.equal(m.entete, 'Les flux financiers du système de santé français');
      assert.match(m.texte, /Pharmacies/);
      assert.match(m.texte, /sources/i);
      // tous les onglets à l'impression (version 0.71.0), chacun sous son titre
      for (const o of ['Essentiel', 'Évolution', 'Détail', 'Effectifs', 'Sources']) assert.match(m.texte, new RegExp('^' + o + '$', 'm'), o);
      const pdf = await page.pdf({ format: 'A4', preferCSSPageSize: true });
      const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
      assert.ok(pages >= 1 && pages <= 3, 'fiche, tous ses onglets (0.71.0) : ' + pages + ' page(s)');
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    });
  } finally { await env.fermer(); }
});

test('menu « Partager » : nouvelles entrées lisibles à 4 tailles, sans débordement', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [w, h] of TAILLES) {
      const { page, contexte, journal } = await ouvrir(env, { viewport: { width: w, height: h }, volet: 'replie' });
      // section « Diffuser » (version 0.71.0) : dépliée au téléphone, puis chaque menu
      const diffuser = page.locator('.hf-bascule-diffuser');
      if (await diffuser.isVisible()) await diffuser.click();
      for (const [menu, nom] of [['telecharger', /Classeur Excel/], ['telecharger', /Jeu de données complet en JSON/], ['telecharger', /Imprimer la vue/], ['partager', /code d.intégration/]]) {
        const bouton = page.locator(`.hf-menu-bouton[data-menu-bouton="${menu}"]`);
        if (await bouton.getAttribute('aria-expanded') !== 'true') await bouton.click();
        const b = page.locator('#hf-menu-' + menu).getByRole('button', { name: nom });
        assert.ok(await b.isVisible(), `${w} : ${nom}`);
        const r = await b.boundingBox();
        assert.ok(r.x >= 0 && r.x + r.width <= w + 1, `${w} : ${nom} dans la fenêtre`);
      }
      assert.equal(await debordement(page), 0, `${w} : aucun débordement, menu ouvert`);
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    }
  } finally { await env.fermer(); }
});
