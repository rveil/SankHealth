// Page « Retours » (version 0.39.0) : courriel préparé, sans envoi ni stockage.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { destinataire, decrireVue, composer, lienMailto } from '../src/documentation/retours.js';
import { SAUT, demarrer } from './navigateur.mjs';

test('adresse assemblée : alias dédié, jamais écrite en clair dans le dépôt', () => {
  const a = destinataire();
  assert.match(a, /^[\w.]+\+sankhealth@gmail\.com$/);
});

test('vue d’origine décrite à partir de l’adresse du diagramme', () => {
  assert.equal(decrireVue(''), '');
  assert.equal(decrireVue('perimetre=ondam&annee=2024&entite=ij'), 'ONDAM · 2024 · nœud ij');
  assert.equal(decrireVue('?annee=2023&comparer=2021'), 'CSBM · 2023 · comparé à 2021');
});

test('courriel composé : objet, champs, message, lien mailto encodé', () => {
  const c = composer({ type: 'Bug ou affichage', priorite: 'Bloquante (chiffre faux, page inutilisable)', profil: '', message: '  Le libellé déborde.  ', vue: 'CSBM · 2024', lien: 'https://exemple/index.html?annee=2024', version: '0.39.0' });
  assert.equal(c.objet, '[SankHealth] Bug ou affichage — Bloquante');
  assert.match(c.corps, /^Type : Bug ou affichage\nImportance : Bloquante/);
  assert.match(c.corps, /Profil : non précisé/);
  assert.match(c.corps, /Version du site : 0\.39\.0\n\nLe libellé déborde\.$/);
  const m = lienMailto('a+b@c.fr', c);
  assert.ok(m.startsWith('mailto:a+b@c.fr?subject='));
  assert.ok(!/[\s«»]/.test(m), 'lien encodé');
});

test('page « Retours » dans un navigateur : contrôle des champs, courriel préparé, rien d’envoyé', { skip: SAUT, timeout: 60000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const contexte = await env.navigateur.newContext({ viewport: { width: 390, height: 844 } });
    const page = await contexte.newPage();
    const erreurs = [], requetes = [];
    page.on('pageerror', e => erreurs.push(e.message));
    page.on('request', r => { if (!r.url().startsWith(env.origine)) requetes.push(r.url()); });
    await page.goto(env.adresse + 'retours.html?depuis=' + encodeURIComponent('perimetre=ondam&annee=2024'));
    assert.equal(await page.inputValue('#vue'), 'ONDAM · 2024');
    // envoi sans type ni message : erreur, pas de courriel
    await page.getByRole('button', { name: 'Préparer le courriel' }).click();
    assert.match(await page.locator('#erreur').textContent(), /type de retour et votre message/);
    assert.equal(await page.locator('#repli').isHidden(), true);
    // envoi complet : texte de repli affiché avec l'adresse
    await page.getByLabel('Question').check();
    await page.getByLabel(/Votre message/).fill('Où est comptée la permanence des soins ?');
    const nav = page.waitForEvent('framenavigated', { timeout: 2000 }).catch(() => null);
    await page.getByRole('button', { name: 'Préparer le courriel' }).click();
    await nav;
    await page.waitForSelector('#repli:not([hidden])');
    assert.match(await page.locator('#repli-adresse').textContent(), /\+sankhealth@gmail\.com$/);
    assert.match(await page.locator('#repli-texte').textContent(), /Objet : \[SankHealth\] Question[\s\S]*Vue : ONDAM · 2024[\s\S]*permanence des soins/);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, 'débordement horizontal');
    assert.deepEqual(requetes.filter(u => !u.startsWith('mailto:')), [], 'aucune requête externe');
    assert.equal(requetes.filter(u => u.startsWith('mailto:')).length, 1, 'messagerie ouverte une fois');
    assert.deepEqual(erreurs, []);
    await contexte.close();
  } finally { await env.fermer(); }
});
