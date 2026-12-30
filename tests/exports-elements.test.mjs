// Version 0.98.0 : chaque élément chiffré se télécharge (mêmes formats que le diagramme) et la fiche s'agrandit.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { chargerTout, lireTexte } from './aides.mjs';
import { col, MD, montant, points, csvTableau, jsonTableaux, feuillesTableaux, nomOnglet, nomFichierTableau, objetsDeFeuille } from '../src/export-tableau.js';
import { textePublic } from '../src/texte-public.js';
import { RUBRIQUES } from '../src/rubriques-info.js';
import { SAUT, demarrer, ouvrir, partager, dessinAJour } from './navigateur.mjs';

const { donnees } = await chargerTout();
const XLSX = (() => { const m = { exports: {} }; new Function('module', 'exports', lireTexte('vendor/xlsx/xlsx.full.min.js'))(m, m.exports); return m.exports; })();
const SOURCE = Object.keys(donnees.sources.sources)[0];
const T = {
  id: 'essai', fichier: 'Médecins ; ville', titre: 'Essai « A »', statut: 'calcule', sources: [SOURCE, SOURCE], note: 'À lire.',
  colonnes: [col('nom', 'Poste'), col('montant', 'Montant', MD), col('part', 'Part', '%')],
  lignes: [['Ville ; à domicile', montant(1.2345678), points(0.78643)], ['Non publié', montant(null), points(undefined)]],
};
const infos = { titre: 'Essai', adresse: 'https://exemple.org/?annee=2024', date: '2026-12-30' };

// ---- Les trois formats, sans navigateur ----
test('CSV : nombres bruts à la virgule, unité dans l’en-tête, case vide si non publié, statut et source', () => {
  const texte = csvTableau(T, donnees);
  assert.equal(texte.charCodeAt(0), 0xfeff);
  const [tete, un, deux] = texte.slice(1).split('\r\n');
  assert.ok(tete.startsWith('Poste;Montant (Md€);Part (%);Statut;Sources'), tete);
  assert.ok(un.startsWith('"Ville ; à domicile";1,234568;78,643;Calculé;'), un);
  assert.ok(deux.startsWith('Non publié;;;Calculé;'), deux);
});
test('JSON : colonnes décrites, une ligne par objet, null si non publié, sources du registre une seule fois', () => {
  const o = JSON.parse(jsonTableaux([T], donnees, infos));
  assert.deepEqual(o.lignes, [{ nom: 'Ville ; à domicile', montant: 1.234568, part: 78.643 }, { nom: 'Non publié', montant: null, part: null }]);
  assert.deepEqual(o.colonnes[1], { id: 'montant', libelle: 'Montant', unite: 'Md€' });
  assert.equal(o.sources.length, 1);
  assert.equal(o.sources[0].id, SOURCE);
  assert.equal(o.export.adresse, infos.adresse);
  assert.equal(JSON.parse(jsonTableaux([T, T], donnees, infos)).tableaux.length, 2);
});
test('classeur : Lisez-moi, un onglet par tableau, sources ; noms d’onglets valides et uniques', () => {
  assert.deepEqual(feuillesTableaux([T], donnees, infos).map(f => f.nom), ['Lisez-moi', 'Données', 'Sources']);
  const noms = feuillesTableaux([T, T], donnees, infos).map(f => f.nom);
  assert.equal(new Set(noms).size, noms.length);
  const pris = new Set();
  for (const n of ['a/b:c?*[d]', 'Un titre bien trop long pour un onglet Excel', 'Un titre bien trop long pour un onglet Excel', '']) {
    const o = nomOnglet(n, pris);
    assert.ok(o.length > 0 && o.length <= 31 && !/[\\/?*[\]:]/.test(o), o);
  }
  assert.equal(pris.size, 4);
  assert.equal(nomFichierTableau(T, 'csv'), 'sankhealth-essai-medecins-ville.csv');
  assert.deepEqual(objetsDeFeuille([['Montant (Md€)', 'Part (%)'], [1, '']]), [{ montant: 1, part_pct: null }]);
});

// ---- Dans le navigateur ----
const lireFichier = async d => fs.readFileSync(await d.path());
const telechargement = (page, geste) => Promise.all([page.waitForEvent('download', { timeout: 30000 }), geste()]).then(([d]) => d);

test('fiche : « Agrandir » l’ouvre dans une fenêtre, où elle se télécharge et s’imprime ; Échap la rend au volet', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie', chemin: '' });
    await page.goto(env.adresse + '?entite=agg_med');
    await dessinAJour(page);
    const volet = page.locator('.hf-panneau').filter({ has: page.locator('.hf-agrandir-fiche') });
    await volet.waitFor();
    assert.equal(await page.getByRole('button', { name: 'Imprimer la fiche' }).count(), 0, 'pas d’impression depuis le volet');
    await page.getByRole('button', { name: 'Agrandir la fiche' }).click();
    const fenetre = page.getByRole('dialog');
    await fenetre.waitFor();
    assert.match(page.url(), /panneau=fiche-agrandie/);
    assert.equal(await page.locator('.hf-agrandir-fiche').count(), 0, 'une seule fiche à l’écran');
    assert.equal(await fenetre.getByRole('button', { name: 'Imprimer la fiche' }).count(), 1);
    assert.equal(await fenetre.getByRole('tab').count(), 5);
    // la fiche entière : un onglet par tableau
    await fenetre.locator('.hf-telecharger-fiche').click();
    const d = await telechargement(page, () => fenetre.locator('[data-format="xlsx"]').first().click());
    assert.match(d.suggestedFilename(), /^sankhealth-fiche-.+\.xlsx$/);
    const relu = XLSX.read(await lireFichier(d), { type: 'buffer' });
    assert.equal(relu.SheetNames[0], 'Lisez-moi');
    assert.ok(relu.SheetNames.length > 4, relu.SheetNames.join(', '));
    const essentiel = XLSX.utils.sheet_to_json(relu.Sheets['Essentiel'], { header: 1 });
    assert.equal(typeof essentiel[1][1], 'number', 'montant brut');
    assert.equal(essentiel[1][2], 'Md€');
    // courbe : montants écrits, et seulement les sources des montants, comptes de la santé en premier
    await fenetre.locator('[data-onglet="evolution"]').click();
    const courbe = fenetre.locator('.hf-courbe-export').first();
    assert.ok(await courbe.locator('.hf-courbe-valeur').count() >= 4);
    await courbe.locator('.hf-export-bouton').click();
    const serie = JSON.parse(await lireFichier(await telechargement(page, () => courbe.locator('[data-format="json"]').click())));
    assert.match(serie.sources[0].id, /^drees_cns/);
    assert.ok(!serie.sources.some(s => /effectifs|rpps|demographie/.test(s.id)), serie.sources.map(s => s.id).join(' '));
    // l'adresse suffit à la rouvrir
    await page.goto(page.url());
    await page.getByRole('dialog').waitFor();
    await page.keyboard.press('Escape');
    await page.locator('.hf-agrandir-fiche').waitFor();
    assert.equal(await page.getByRole('dialog').count(), 0);
    assert.doesNotMatch(page.url(), /fiche-agrandie/);
    assert.deepEqual(journal.horsOrigine, []);
  } finally { await env.fermer(); }
});

test('graphique d’une fenêtre : image PNG et SVG, données Excel, CSV et JSON ; mêmes formats que le diagramme', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
    const formats = loc => loc.locator('[data-format]').evaluateAll(l => l.map(b => b.dataset.format));
    await page.locator('.hf-menu-bouton[data-menu-bouton="telecharger"]').click();
    const duDiagramme = await formats(page.locator('#hf-menu-telecharger'));
    assert.deepEqual(duDiagramme, ['png', 'svg', 'xlsx', 'csv', 'json']);
    const vue = JSON.parse(await lireFichier(await telechargement(page, () => partager(page, 'Données de la vue en JSON'))));
    assert.ok(vue.blocs.length > 10 && vue.flux.length > 10);
    assert.equal(typeof vue.blocs[0].montant, 'number');

    await page.goto(env.adresse + '?panneau=info-csbm&rubrique=evolution');
    const bouton = page.getByRole('dialog').locator('[data-export]').first();
    await bouton.locator('.hf-export-bouton').click();
    assert.deepEqual(await formats(bouton), duDiagramme);
    const fichiers = {};
    for (const f of duDiagramme) {
      const d = await telechargement(page, () => bouton.locator(`[data-format="${f}"]`).click());
      assert.ok(d.suggestedFilename().endsWith('.' + f), d.suggestedFilename());
      fichiers[f] = await lireFichier(d);
    }
    assert.equal(fichiers.png.subarray(1, 4).toString(), 'PNG');
    const svg = fichiers.svg.toString();
    assert.match(svg, /Raphaël Veil/);
    assert.doesNotMatch(svg, /<(script|foreignObject|image)\b/, 'dessin autonome');
    const json = JSON.parse(fichiers.json);
    assert.ok(json.lignes.length && json.sources.length);
    const feuille = XLSX.read(fichiers.xlsx, { type: 'buffer' }).Sheets['Données'];
    assert.equal(XLSX.utils.sheet_to_json(feuille, { header: 1 }).length, json.lignes.length + 1);
    assert.equal(fichiers.csv.toString().trim().split('\r\n').length, json.lignes.length + 1);
    // Échap ferme le menu, pas la fenêtre, même après un export qui prend du temps (le bouton garde le focus)
    await telechargement(page, () => bouton.locator('[data-format="xlsx"]').click());
    await page.keyboard.press('Escape');
    assert.equal(await bouton.locator('.hf-export-menu').count(), 0);
    assert.equal(await page.getByRole('dialog').count(), 1);
    assert.deepEqual(journal.horsOrigine, []);
  } finally { await env.fermer(); }
});

test('aucun tableau ni graphique sans téléchargement, dans les fenêtres et les fiches', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const info = (onglet, rubriques) => rubriques.map(r => `?panneau=info-${onglet}&rubrique=${r}`);
    const fiche = q => `?${q}&panneau=fiche-agrandie`;
    const vues = [
      ...info('csbm', ['financement', 'evolution']), ...info('ondam', ['depense_publique', 'evolution', 'vote']), ...info('dcsi', ['international', 'par_habitant', 'evolution']),
      ...info('pathologies', ['repartition', 'rapprochement', 'couts']), ...info('professions', ['remuneration', 'demographie', 'cartographie']), ...info('etablissements', ['definition', 'capacites', 'activite']),
      ...info('reste_a_charge', ['complementaire', 'distribution', 'par_poste']), ...info('importations', ['ensemble_biens', 'evolution']),
      ...['entite=agg_med', 'entite=mg', 'entite=secu', 'entite=amc', 'entite=cliniques', 'entite=perimetre.csbm', 'perimetre=dcsi&entite=gestion', 'perimetre=dcsi&entite=prevention', 'perimetre=ondam&entite=perimetre.ondam'].map(fiche),
      '?cartes=professions', '?cartes=etablissements',
    ];
    const { page } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
    const contexte = page.context(), oublis = [];
    let boutons = 0, i = 0;
    const suivre = async () => {
      const p = await contexte.newPage();
      while (i < vues.length) {
        const q = vues[i++];
        await p.goto(env.adresse + q);
        await p.locator('[role=dialog], .hf-page-cartes').first().waitFor();
        await p.locator('[data-export]').first().waitFor({ state: 'attached' });
        const r = await p.evaluate(() => {
          const racine = document.querySelector('[role=dialog]') || document.querySelector('.hf-page-cartes'), sans = [];
          const aUnBouton = e => [...e.children].some(x => x.matches('.hf-export') || (x.matches('.hf-titre-export, figcaption') && x.querySelector('.hf-export')));
          for (const e of racine.querySelectorAll('table, svg.hf-courbe, .hf-parts')) {
            let a = e, ok = false;
            for (let n = 0; n < 5 && a && a !== racine && !ok; n++, a = a.parentElement) ok = aUnBouton(a);
            if (!ok) sans.push(e.textContent.trim().slice(0, 60));
          }
          return { sans, n: racine.querySelectorAll('[data-export]').length };
        });
        boutons += r.n;
        if (r.sans.length || !r.n) oublis.push(`${q} : ${r.sans.join(' | ') || 'aucun bouton'}`);
      }
      await p.close();
    };
    await Promise.all([suivre(), suivre()]);
    assert.deepEqual(oublis, []);
    assert.ok(boutons >= 80, `${boutons} boutons`);
  } finally { await env.fermer(); }
});

test('documentation : les tableaux se téléchargent, sans envoi', { skip: SAUT, timeout: 90000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal } = await ouvrir(env, { viewport: { width: 1280, height: 900 }, volet: 'replie' });
    await page.goto(env.adresse + 'sources-et-methodes.html');
    const b = page.locator('.telecharger').first();
    await b.waitFor({ state: 'attached' });
    assert.ok(await page.locator('.telecharger').count() >= 3);
    const visible = page.locator('.telecharger:visible').first();
    await visible.locator('button').first().click();
    const d = await telechargement(page, () => visible.getByRole('button', { name: /CSV/ }).click());
    assert.match(d.suggestedFilename(), /^sankhealth-.+\.csv$/);
    assert.ok((await lireFichier(d)).toString().split('\r\n').length > 2);
    assert.deepEqual(journal.horsOrigine, []);
  } finally { await env.fermer(); }
});

// ---- Version 0.99.0 : fiches des périmètres et indicateurs clés, en entier ----
test('repères internes : retirés des notes et des fichiers téléchargés', () => {
  assert.equal(textePublic('Fiche 14, graphique 6, extrait sources/drees/fiche14.csv'), 'Fiche 14, graphique 6');
  assert.equal(textePublic('classés par la table ID selon outils/categorie_sae.py (outils/extraire-sae-lits.py).'), 'classés par la table ID.');
  assert.doesNotMatch(csvTableau({ ...T, lignes: [['Comptage (outils/x.py)', 1, 2]] }, donnees), /outils/);
});

test('fenêtre « i » : toute la fiche téléchargée et imprimée, puis une seule rubrique à l’écran', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page: premiere, contexte, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
    await premiere.close();
    const tuiles = Object.keys(RUBRIQUES);
    let i = 0;
    const suivre = async () => {
      const page = await contexte.newPage();
      while (i < tuiles.length) {
        const tuile = tuiles[i++], ids = RUBRIQUES[tuile].map(r => r.id);
        await page.goto(`${env.adresse}?panneau=info-${tuile}`);
        const f = page.getByRole('dialog');
        await f.locator('.hf-telecharger-fiche').click();
        const d = await telechargement(page, () => f.locator('.hf-export-fiche [data-format="xlsx"]').click());
        assert.match(d.suggestedFilename(), /^sankhealth-fiche-.+\.xlsx$/);
        const noms = XLSX.read(await lireFichier(d), { type: 'buffer' }).SheetNames;
        assert.deepEqual([noms[0], noms[1], noms.at(-1)], ['Lisez-moi', 'Essentiel', 'Sources'], tuile);
        assert.ok(noms.length >= (tuile === 'agregats' ? 4 : 5), `${tuile} : ${noms.join(', ')}`);
        await page.waitForFunction(() => document.querySelectorAll('.hf-info-rubrique').length === 1);
        // impression : toutes les rubriques, dans l'ordre, sans commande ; rien ne dépasse de la page
        await page.evaluate(() => { window.__impressions = 0; window.print = () => { window.__impressions++; }; });
        await f.getByRole('button', { name: 'Imprimer la fiche' }).click();
        await page.waitForFunction(() => window.__impressions === 1);
        await page.emulateMedia({ media: 'print' });
        const vu = await page.evaluate(() => {
          const visible = e => e.getClientRects().length > 0, z = document.querySelector('.hf-indicateur-fenetre'), l = z.getBoundingClientRect();
          return { ids: [...z.querySelectorAll('.hf-info-rubrique')].filter(visible).map(e => e.dataset.rubriqueContenu), attente: z.querySelectorAll('[data-chargement]').length,
            commandes: [...z.querySelectorAll('button, select, input, summary')].filter(visible).filter(e => !e.closest('.hf-fiabilite, .hf-statuts, .hf-carte-dessin, svg')).map(e => e.outerHTML.slice(0, 90)),
            diagramme: visible(document.querySelector('.hf-diagramme')), citation: visible(z.querySelector('.hf-info-citation')),
            dehors: [...z.querySelectorAll('table, figure, .hf-svg-cadre')].filter(visible).filter(e => e.getBoundingClientRect().right > l.right + 4).map(e => e.className) };
        });
        assert.deepEqual(vu, { ids, attente: 0, commandes: [], diagramme: false, citation: true, dehors: [] }, tuile);
        await page.emulateMedia({ media: 'screen' });
        await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
        await page.waitForFunction(() => document.querySelectorAll('.hf-info-rubrique').length === 1 && !document.querySelector('.hf-root.impression'));
      }
      await page.close();
    };
    await Promise.all([suivre(), suivre(), suivre()]);
    assert.deepEqual(journal.erreurs, []);
    assert.deepEqual(journal.horsOrigine, []);
  } finally { await env.fermer(); }
});

test('fenêtres « i » et fiches : aucun repère interne du projet affiché', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page: premiere, contexte } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
    await premiere.close();
    const vues = [...Object.entries(RUBRIQUES).flatMap(([o, l]) => l.map(r => `?panneau=info-${o}&rubrique=${r.id}`)),
      ...['agg_med', 'ms', 'mg', 'secu', 'amc', 'menages', 'agg_es_pub', 'cliniques', 'pharmacies', 'agg_salaires', 'perimetre.csbm'].map(e => `?entite=${e}&panneau=fiche-agrandie`)];
    const trouves = [];
    let i = 0;
    const suivre = async () => {
      const page = await contexte.newPage();
      while (i < vues.length) {
        const q = vues[i++];
        await page.goto(env.adresse + q);
        await page.getByRole('dialog').waitFor();
        await page.waitForFunction(() => !document.querySelector('[role=dialog] [data-chargement]'));
        const texte = await page.evaluate(() => { const d = document.querySelector('[role=dialog]'); return d.textContent + ' ' + [...d.querySelectorAll('[title]')].map(e => e.title).join(' '); });
        for (const m of texte.matchAll(/.{0,50}(?:\.json\b|\.csv\b|\.py\b|\b(?:outils|src|data)\/|version 0\.\d|(?:arbitrage|décision) de l’auteur).{0,30}/g)) trouves.push(`${q} : ${m[0]}`);
      }
      await page.close();
    };
    await Promise.all([suivre(), suivre(), suivre()]);
    assert.deepEqual(trouves, []);
  } finally { await env.fermer(); }
});
