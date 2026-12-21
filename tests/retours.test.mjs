// Page « Contacter l'auteur » (retours.html ; « Retours » de la version 0.39.0 à
// la 0.73) et lien « Signaler une erreur » des fiches (version 0.74) : courriels
// préparés, sans envoi ni stockage, adresse assemblée au clic seulement.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { RACINE, lireTexte } from './aides.mjs';
import { destinataire, decrireVue, lienMailto, composerErreur, composerBug, composerIdee, composerQuestion } from '../src/contact.js';
import { technique } from '../src/documentation/retours.js';
import { SAUT, demarrer, ouvrir } from './navigateur.mjs';

const ARROBASE = String.fromCharCode(64);
import { PAGES_DOC } from '../src/documentation/pages.js';
const PAGES = PAGES_DOC.map(p => p.fichier.replace('.html', ''));

test('adresse assemblée : alias dédié, jamais écrite en clair dans le dépôt servi', () => {
  assert.match(destinataire(), /^[\w.]+\+sankhealth@gmail\.com$/);
  const servis = [...PAGES.map(p => p + '.html'), 'index.html', ...fs.readdirSync(path.join(RACINE, 'src'), { recursive: true }).filter(f => f.endsWith('.js')).map(f => 'src/' + f)];
  for (const f of servis) assert.ok(!lireTexte(f).includes('sankhealth' + ARROBASE), `${f} : adresse en clair`);
});

// Version 0.80 : « Contact » dans la barre et le pied, « Contacter l’auteur » en titre.
test('libellé « Contacter l’auteur » : « Contact » dans les onglets et le pied, titre et h1 complets', () => {
  for (const p of PAGES) {
    const h = lireTexte(p + '.html');
    assert.match(h, /<a href="retours\.html"( aria-current="page")?>Contact<\/a>/, p);
    assert.doesNotMatch(h, /<a href="retours\.html"[^>]*>Retours<\/a>/, p);
  }
  const r = lireTexte('retours.html');
  assert.match(r, /<title>Contacter l’auteur — /);
  assert.match(r, /<h1>Contacter l’auteur<\/h1>/);
  assert.equal(PAGES_DOC.find(p => p.fichier === 'retours.html').court, 'Contact');
  assert.match(lireTexte('src/interface/pied.js'), /PAGES_DOC\.map/);
  // trois parties en chapitres, avec leurs ancres ; signature seule
  assert.deepEqual([...r.matchAll(/<section class="chapitre" id="([^"]+)"[^>]*>\s*<h2 id="[^"]+">([^<]+)<\/h2>/g)].map(m => [m[1], m[2]]),
    [['signaler-un-probleme', 'Signaler un problème'], ['soumettre-une-idee', 'Soumettre une idée'], ['autres-demandes', 'Autres demandes']]);
  // partie 1 : deux sous-parties, deux formulaires (« [Erreur] » et « [Bug] »)
  assert.match(r, /<div class="sous-partie" id="signaler-une-erreur">\s*<h3 id="signaler-une-erreur-titre">Un chiffre me semble faux<\/h3>/);
  assert.match(r, /<div class="sous-partie" id="signaler-un-affichage">\s*<h3 id="signaler-un-affichage-titre">Quelque chose s’affiche mal<\/h3>/);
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
  // depuis une fiche : ligne pour un problème d'affichage, avec les informations techniques
  const ef = composerErreur({ bloc: 'Hôpitaux publics', annee: '2025', technique: { navigateur: 'Mozilla/5.0 (Test)', fenetre: '1440 × 900 px', style: 'sobre' } });
  assert.match(ef.corps, /\n\nSi c’est un problème d’affichage, dites-le ici :\n\nNavigateur : Mozilla\/5\.0 \(Test\)\nTaille de la fenêtre : 1440 × 900 px\nStyle du diagramme : sobre\n/);
  assert.doesNotMatch(e.corps, /problème d’affichage/, 'pas de ligne d’affichage sans informations techniques');
  const b = composerBug({ probleme: 'La légende déborde à droite au téléphone.', attendu: 'Une légende lisible.', technique: technique('Mozilla/5.0 (Test)', '390 × 844 px', 'perimetre=ondam&style=editorial'), vue: 'ONDAM', lien: 'https://exemple/index.html?perimetre=ondam&style=editorial', version: '0.74.0' });
  assert.equal(b.objet, '[Bug] La légende déborde à droite au téléphone.');
  assert.match(b.corps, /^Ce qui s’affiche mal :\nLa légende déborde[^\n]*\n\nCe qui était attendu :\nUne légende lisible\.\n\nInformations techniques :\nNavigateur : Mozilla\/5\.0 \(Test\)\nTaille de la fenêtre : 390 × 844 px\nStyle du diagramme : editorial\n/);
  assert.match(b.corps, /Lien de la vue : https:\/\/exemple\/index\.html\?perimetre=ondam&style=editorial\nVous êtes : non précisé\nVersion du site : 0\.74\.0$/);
  assert.equal(technique('UA', '1 × 1 px', '').style, 'Sobre (par défaut)');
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
      // les trois parties en onglets dans la bande (version 0.82) ; le sommaire liste les chapitres de l'onglet affiché
      assert.deepEqual(await page.locator('.doc-bande [role="tab"]').allTextContents(), ['Signaler un problème', 'Soumettre une idée', 'Autres demandes']);
      assert.deepEqual(await page.locator('.doc-sommaire-niveau1 > li > a').allTextContents(), ['Un chiffre me semble faux', 'Quelque chose s’affiche mal']);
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
      // « Quelque chose s'affiche mal » : informations techniques montrées avant l'envoi, puis dans le courriel
      const fb = page.locator('#form-bug');
      const infos = await page.locator('#bug-technique li').allTextContents();
      assert.match(infos[0], /^Navigateur : Mozilla\//);
      assert.match(infos[1], /^Taille de la fenêtre : \d+ × \d+ px$/);
      assert.ok(infos.some(x => /^Version du site : \d+\.\d+\.\d+$/.test(x)), 'version affichée');
      assert.ok(infos.some(x => /^Page d’origine : https?:\/\/.*index\.html\?perimetre=ondam&annee=2024$/.test(x)), 'page d’origine');
      await fb.getByRole('button', { name: /« Bug »/ }).click();
      assert.match(await fb.locator('.erreur-formulaire').textContent(), /ce qui s’affiche mal/);
      await page.getByLabel(/Ce qui s’affiche mal/).fill('Les libellés se chevauchent.');
      nav = page.waitForEvent('framenavigated', { timeout: 2000 }).catch(() => null);
      await fb.getByRole('button', { name: /« Bug »/ }).click();
      await nav;
      assert.match(await fb.locator('.repli-texte').textContent(), /^Objet : \[Bug\] Les libellés se chevauchent\.\n\nCe qui s’affiche mal :\nLes libellés se chevauchent\.[\s\S]*Informations techniques :\nNavigateur : Mozilla\/[^\n]+\nTaille de la fenêtre : \d+ × \d+ px\nStyle du diagramme : Sobre \(par défaut\)[\s\S]*Lien de la vue : https?:\/\/[^\n]*perimetre=ondam&annee=2024[\s\S]*Version du site : \d/);
      // « Soumettre une idée »
      const fi = page.locator('#form-idee');
      await page.locator('.doc-bande [role="tab"]', { hasText: 'Soumettre une idée' }).click();
      await page.getByLabel(/Ce que je voudrais faire/).fill('Voir les flux par région.');
      nav = page.waitForEvent('framenavigated', { timeout: 2000 }).catch(() => null);
      await fi.getByRole('button', { name: /« Idée »/ }).click();
      await nav;
      assert.match(await fi.locator('.repli-texte').textContent(), /^Objet : \[Idée\] Voir les flux par région\.\n\nCe que je voudrais faire :\nVoir les flux par région\.\n\nÀ quoi ça me servirait :/);
      // « Autres demandes »
      const fq = page.locator('#form-question');
      await page.locator('.doc-bande [role="tab"]', { hasText: 'Autres demandes' }).click();
      await page.getByLabel(/Votre message/).fill('Où est comptée la permanence des soins ?');
      nav = page.waitForEvent('framenavigated', { timeout: 2000 }).catch(() => null);
      await fq.getByRole('button', { name: /« Question »/ }).click();
      await nav;
      assert.match(await fq.locator('.repli-texte').textContent(), /^Objet : \[Question\] Où est comptée la permanence des soins \?\n\nOù est comptée/);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `${nom} : débordement horizontal`);
      assert.deepEqual(requetes.filter(u => !u.startsWith('mailto:')), [], 'aucune requête externe');
      assert.equal(requetes.filter(u => u.startsWith('mailto:')).length, 4, 'messagerie ouverte une fois par courriel');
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

test('lien « Signaler un problème » de la fiche et de la fenêtre « i » : courriel prérempli, adresse au clic', { skip: SAUT, timeout: 120000 }, async t => {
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
      assert.equal(await lien.textContent(), 'Signaler un problème');
      // repli : la page de contact, préremplie ; jamais l'adresse
      const href = await lien.getAttribute('href');
      assert.match(href, /^retours\.html\?.*bloc=H%C3%B4pitaux\+publics.*identifiant=agg_es_pub.*annee=2025.*perimetre=CSBM.*montant=.*statut=Estim%C3%A9.*#signaler-une-erreur$/);
      assert.ok(!(await page.content()).includes('sankhealth' + ARROBASE), 'adresse absente avant le clic');
      const mailto = page.waitForEvent('request', { predicate: r => r.url().startsWith('mailto:'), timeout: 3000 });
      await lien.click();
      const url = decodeURIComponent((await mailto).url());
      assert.match(url, /^mailto:[\w.]+\+sankhealth@gmail\.com\?subject=\[Erreur\] Hôpitaux publics — 2025&body=Bloc ou chiffre concerné : Hôpitaux publics \(identifiant agg_es_pub\)\nAnnée et périmètre : 2025, CSBM\nMontant affiché : [^\n]+ \(statut : Estimé\)\n/);
      assert.match(url, /Lien de la vue : https?:\/\/[^\n]*index\.html\?entite=agg_es_pub/);
      assert.match(url, /\n\nSi c’est un problème d’affichage, dites-le ici :\n\nNavigateur : Mozilla\/[^\n]+\nTaille de la fenêtre : \d+ × \d+ px\nStyle du diagramme : sobre\n/);
      await contexte.close();
    }
    // fenêtre « i » d'une tuile
    const { page, contexte } = await ouvrir(env, { viewport: { width: 1440, height: 900 } });
    // version 0.79.0 : fenêtre ouverte par l'adresse, rubrique « Méthode et sources »
    await page.goto(env.adresse + '?panneau=info-ondam&rubrique=sources');
    await page.getByRole('dialog').waitFor();
    const l = page.locator('.hf-fenetre .hf-signaler a');
    assert.equal(await l.textContent(), 'Signaler un problème sur cet indicateur');
    const mailto = page.waitForEvent('request', { predicate: r => r.url().startsWith('mailto:'), timeout: 3000 });
    await l.click();
    assert.match(decodeURIComponent((await mailto).url()), /subject=\[Erreur\] [^&]*ONDAM[^&]*&body=Bloc ou chiffre concerné : [^\n]*\(identifiant indicateur ondam\)/);
    await contexte.close();
  } finally { await env.fermer(); }
});
