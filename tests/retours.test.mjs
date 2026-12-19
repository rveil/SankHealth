// Page « Contacter l'auteur » (retours.html ; « Retours » de la version 0.39.0 à
// la 0.73) et lien « Signaler une erreur » des fiches (version 0.74) : courriels
// préparés, sans envoi ni stockage, adresse assemblée au clic seulement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { RACINE, lireTexte } from './aides.mjs';
import { destinataire, decrireVue, lienMailto, composerErreur, composerIdee, composerQuestion } from '../src/contact.js';
import { SAUT, demarrer, ouvrir } from './navigateur.mjs';

const ARROBASE = String.fromCharCode(64);
const PAGES = ['lisez-moi', 'guide', 'sources-et-methodes', 'limites', 'glossaire', 'ecarts', 'versions', 'retours', 'a-propos'];

test('adresse assemblée : alias dédié, jamais écrite en clair dans le dépôt servi', () => {
  assert.match(destinataire(), /^[\w.]+\+sankhealth@gmail\.com$/);
  const servis = [...PAGES.map(p => p + '.html'), 'index.html', ...fs.readdirSync(path.join(RACINE, 'src'), { recursive: true }).filter(f => f.endsWith('.js')).map(f => 'src/' + f)];
  for (const f of servis) assert.ok(!lireTexte(f).includes('sankhealth' + ARROBASE), `${f} : adresse en clair`);
});

test('libellé « Contacter l’auteur » : onglets des pages, pied du diagramme, titre et h1', () => {
  for (const p of PAGES) {
    const h = lireTexte(p + '.html');
    assert.match(h, /<a href="retours\.html"( aria-current="page")?>Contacter l’auteur<\/a>/, p);
    assert.doesNotMatch(h, /<a href="retours\.html"[^>]*>Retours<\/a>/, p);
  }
  const r = lireTexte('retours.html');
  assert.match(r, /<title>Contacter l’auteur — /);
  assert.match(r, /<h1>Contacter l’auteur<\/h1>/);
  assert.match(lireTexte('src/interface/pied.js'), />Contacter l’auteur<\/a>/);
  // trois parties en chapitres, avec leurs ancres ; signature seule
  assert.deepEqual([...r.matchAll(/<section class="chapitre" id="([^"]+)"[^>]*>\s*<h2 id="[^"]+">([^<]+)<\/h2>/g)].map(m => [m[1], m[2]]),
    [['signaler-une-erreur', 'Signaler une erreur'], ['soumettre-une-idee', 'Soumettre une idée'], ['autres-demandes', 'Autres demandes']]);
  assert.match(r, /<p>Raphaël Veil<\/p>/);
  assert.ok(!r.includes(ARROBASE), 'aucune adresse dans la page');
});

test('vue d’origine décrite à partir de l’adresse du diagramme', () => {
  assert.equal(decrireVue(''), '');
  assert.equal(decrireVue('perimetre=ondam&annee=2024&entite=ij'), 'ONDAM · 2024 · nœud ij');
  assert.equal(decrireVue('?annee=2023&comparer=2021'), 'CSBM · 2023 · comparé à 2021');
});

test('courriels composés : objets « [Erreur] », « [Idée] », « [Question] », corps structurés, mailto encodé', () => {
  const e = composerErreur({ bloc: 'Hôpitaux publics', identifiant: 'agg_es_pub', annee: '2025', perimetre: 'CSBM', montant: '82 Md€', statut: 'Estimé', attendu: '80 Md€', source: 'DREES, fiche 4', commentaire: ' Écart ? ', vue: 'CSBM · 2025', lien: 'https://exemple/index.html?entite=agg_es_pub', version: '0.74.0', profil: 'Autre' });
  assert.equal(e.objet, '[Erreur] Hôpitaux publics — 2025');
  assert.match(e.corps, /^Bloc ou chiffre concerné : Hôpitaux publics \(identifiant agg_es_pub\)\nAnnée et périmètre : 2025, CSBM\nMontant affiché : 82 Md€ \(statut : Estimé\)\nValeur attendue : 80 Md€\nSource de cette valeur : DREES, fiche 4\n/);
  assert.match(e.corps, /Commentaire :\nÉcart \?\n/);
  assert.match(e.corps, /Lien de la vue : https:\/\/exemple\/index\.html\?entite=agg_es_pub\nVous êtes : Autre\nVersion du site : 0\.74\.0$/);
  const i = composerIdee({ faire: 'Comparer deux régions sur le même diagramme, côte à côte, pour une réunion de pilotage régional', servir: 'Préparer une réunion.' });
  assert.match(i.objet, /^\[Idée\] Comparer deux régions.*…$/);
  assert.ok(i.objet.length <= 80);
  assert.match(i.corps, /^Ce que je voudrais faire :\nComparer deux régions[^\n]*\n\nÀ quoi ça me servirait :\nPréparer une réunion\./);
  const q = composerQuestion({ objet: 'Permanence des soins', message: 'Où est-elle comptée ?' });
  assert.equal(q.objet, '[Question] Permanence des soins');
  assert.match(q.corps, /^Où est-elle comptée \?\n\n—\nVue concernée : non précisée/);
  const m = lienMailto('a+b@c.fr', e);
  assert.ok(m.startsWith('mailto:a+b@c.fr?subject='));
  assert.ok(!/[\s«»]/.test(m), 'lien encodé');
});

test('page « Contacter l’auteur » dans un navigateur : trois formulaires, courriels préparés, rien d’envoyé, accessibilité', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');
  try {
    for (const [nom, viewport] of [['téléphone', { width: 390, height: 844 }], ['ordinateur', { width: 1440, height: 900 }]]) {
      const contexte = await env.navigateur.newContext({ viewport });
      const page = await contexte.newPage();
      const erreurs = [], requetes = [];
      page.on('pageerror', e => erreurs.push(e.message));
      page.on('request', r => { if (!r.url().startsWith(env.origine)) requetes.push(r.url()); });
      await page.goto(env.adresse + 'retours.html?depuis=' + encodeURIComponent('perimetre=ondam&annee=2024'));
      await page.waitForSelector('html[data-charge]');
      // l'adresse n'est pas dans la page avant un clic
      assert.ok(!(await page.content()).includes('sankhealth' + ARROBASE), `${nom} : adresse absente avant le clic`);
      assert.equal(await page.inputValue('#erreur-vue'), 'ONDAM · 2024');
      // sommaire : les trois parties
      assert.deepEqual(await page.locator('.doc-sommaire-niveau1 > li > a').allTextContents(), ['Signaler une erreur', 'Soumettre une idée', 'Autres demandes']);
      // « Signaler une erreur » sans le bloc : message, pas de courriel
      const fe = page.locator('#form-erreur');
      await fe.getByRole('button', { name: /Préparer le courriel « Erreur »/ }).click();
      assert.match(await fe.locator('.erreur-formulaire').textContent(), /le bloc ou le chiffre concerné/);
      assert.equal(await fe.locator('.repli').isHidden(), true);
      await page.getByLabel(/Bloc ou chiffre concerné/).fill('Indemnités journalières');
      await page.getByLabel('Valeur attendue').fill('17 Md€');
      let nav = page.waitForEvent('framenavigated', { timeout: 2000 }).catch(() => null);
      await fe.getByRole('button', { name: /Préparer le courriel « Erreur »/ }).click();
      await nav;
      await fe.locator('.repli:not([hidden])').waitFor();
      assert.match(await fe.locator('.repli-adresse').textContent(), /\+sankhealth@gmail\.com$/);
      assert.match(await fe.locator('.repli-texte').textContent(), /^Objet : \[Erreur\] Indemnités journalières\n\nBloc ou chiffre concerné : Indemnités journalières[\s\S]*Valeur attendue : 17 Md€[\s\S]*Vue concernée : ONDAM · 2024/);
      // « Soumettre une idée »
      const fi = page.locator('#form-idee');
      await page.getByLabel(/Ce que je voudrais faire/).fill('Voir les flux par région.');
      nav = page.waitForEvent('framenavigated', { timeout: 2000 }).catch(() => null);
      await fi.getByRole('button', { name: /« Idée »/ }).click();
      await nav;
      assert.match(await fi.locator('.repli-texte').textContent(), /^Objet : \[Idée\] Voir les flux par région\.\n\nCe que je voudrais faire :\nVoir les flux par région\.\n\nÀ quoi ça me servirait :/);
      // « Autres demandes »
      const fq = page.locator('#form-question');
      await page.getByLabel(/Votre message/).fill('Où est comptée la permanence des soins ?');
      nav = page.waitForEvent('framenavigated', { timeout: 2000 }).catch(() => null);
      await fq.getByRole('button', { name: /« Question »/ }).click();
      await nav;
      assert.match(await fq.locator('.repli-texte').textContent(), /^Objet : \[Question\] Où est comptée la permanence des soins \?\n\nOù est comptée/);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${nom} : débordement horizontal`);
      assert.deepEqual(requetes.filter(u => !u.startsWith('mailto:')), [], 'aucune requête externe');
      assert.equal(requetes.filter(u => u.startsWith('mailto:')).length, 3, 'messagerie ouverte une fois par courriel');
      await page.addScriptTag({ path: AXE });
      const violations = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] }))
        .violations.map(v => `${v.id} : ${v.help} — ${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')}`));
      assert.deepEqual(violations, [], nom);
      assert.deepEqual(erreurs, []);
      await contexte.close();
    }
    // venue d'une fiche : « Signaler une erreur » prérempli
    const c2 = await env.navigateur.newContext({ viewport: { width: 1440, height: 900 } });
    const p2 = await c2.newPage();
    await p2.goto(env.adresse + 'retours.html?depuis=entite%3Dagg_es_pub&bloc=H%C3%B4pitaux+publics&identifiant=agg_es_pub&annee=2025&perimetre=CSBM&montant=82+Md%E2%82%AC&statut=Estim%C3%A9#signaler-une-erreur');
    assert.equal(await p2.inputValue('#erreur-bloc'), 'Hôpitaux publics (identifiant agg_es_pub)');
    assert.equal(await p2.inputValue('#erreur-annee'), '2025, CSBM');
    assert.equal(await p2.inputValue('#erreur-montant'), '82 Md€ (statut : Estimé)');
    await c2.close();
  } finally { await env.fermer(); }
});

test('lien « Signaler une erreur » de la fiche et de la fenêtre « i » : courriel prérempli, adresse au clic', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
      const { page, contexte } = await ouvrir(env, { viewport });
      await page.goto(env.adresse + 'index.html?entite=agg_es_pub');
      await page.waitForSelector('[data-onglet="sources"]', { state: 'attached' });
      const deplier = page.locator('.hf-fiche-deplier, [aria-label*="Déplier la fiche"]');
      if (await deplier.count() && await deplier.first().isVisible()) await deplier.first().click();
      await page.locator('[data-onglet="sources"]').click();
      const lien = page.locator('.hf-signaler a');
      assert.equal(await lien.count(), 1);
      assert.equal(await lien.textContent(), 'Signaler une erreur sur ce bloc');
      // repli : la page de contact, préremplie ; jamais l'adresse
      const href = await lien.getAttribute('href');
      assert.match(href, /^retours\.html\?.*bloc=H%C3%B4pitaux\+publics.*identifiant=agg_es_pub.*annee=2025.*perimetre=CSBM.*montant=.*statut=Estim%C3%A9.*#signaler-une-erreur$/);
      assert.ok(!(await page.content()).includes('sankhealth' + ARROBASE), 'adresse absente avant le clic');
      const mailto = page.waitForEvent('request', { predicate: r => r.url().startsWith('mailto:'), timeout: 3000 });
      await lien.click();
      const url = decodeURIComponent((await mailto).url());
      assert.match(url, /^mailto:[\w.]+\+sankhealth@gmail\.com\?subject=\[Erreur\] Hôpitaux publics — 2025&body=Bloc ou chiffre concerné : Hôpitaux publics \(identifiant agg_es_pub\)\nAnnée et périmètre : 2025, CSBM\nMontant affiché : [^\n]+ \(statut : Estimé\)\n/);
      assert.match(url, /Lien de la vue : https?:\/\/[^\n]*index\.html\?entite=agg_es_pub/);
      await contexte.close();
    }
    // fenêtre « i » d'une tuile
    const { page, contexte } = await ouvrir(env, { viewport: { width: 1440, height: 900 } });
    await page.getByRole('button', { name: 'À propos : ONDAM' }).click();
    const l = page.locator('.hf-fenetre .hf-signaler a');
    assert.equal(await l.textContent(), 'Signaler une erreur sur cet indicateur');
    const mailto = page.waitForEvent('request', { predicate: r => r.url().startsWith('mailto:'), timeout: 3000 });
    await l.click();
    assert.match(decodeURIComponent((await mailto).url()), /subject=\[Erreur\] [^&]*ONDAM[^&]*&body=Bloc ou chiffre concerné : [^\n]*\(identifiant indicateur ondam\)/);
    await contexte.close();
  } finally { await env.fermer(); }
});
