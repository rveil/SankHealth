// Version 0.72 (décisions de l'auteur) : libellés « Guide d'utilisation » et
// « Limites générales », sommaire fixe des pages de documentation (sauf
// « Retours »), page « Versions » regroupée en étapes dont chaque date vient
// du journal.

import test from 'node:test';
import assert from 'node:assert/strict';
import { lireJson, lireTexte } from './aides.mjs';
import { SAUT, demarrer } from './navigateur.mjs';
import { analyserJournal, grouperEtapes, periode, lireDate, journalEnHtml } from '../src/documentation/journal.js';

// « Contacter l'auteur » (retours.html) a son sommaire depuis la version 0.74 (trois chapitres)
import { PAGES_DOC } from '../src/documentation/pages.js';
const AVEC_SOMMAIRE = PAGES_DOC.map(p => p.fichier.replace('.html', ''));
const TOUTES = AVEC_SOMMAIRE;
const TELEPHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 };
const ETAPES = lireJson('data/etapes-versions.json').etapes;
const JOURNAL = analyserJournal(lireTexte('JOURNAL.md'));

// ---- Libellés ----

// Version 0.80 : noms courts dans la barre (« Guide », « Limites »…), titres complets en tête de page.
test('libellés « Guide d’utilisation » et « Limites générales » : noms courts dans la barre, titres complets', () => {
  for (const p of TOUTES) {
    const h = lireTexte(p + '.html');
    const nav = /<nav class="doc-nav"[\s\S]*?<\/nav>/.exec(h)[0];
    assert.match(nav, /<a href="guide\.html"( aria-current="page")?>Guide<\/a>/, p);
    assert.match(nav, /<a href="limites\.html"( aria-current="page")?>Limites<\/a>/, p);
  }
  assert.match(lireTexte('guide.html'), /<title>Guide d’utilisation — [^<]+<\/title>[\s\S]*<h1>Guide d’utilisation<\/h1>/);
  assert.match(lireTexte('limites.html'), /<title>Limites générales — [^<]+<\/title>[\s\S]*<h1>Limites générales<\/h1>/);
  // pied du diagramme : la même liste de pages (noms courts)
  assert.match(lireTexte('src/interface/pied.js'), /PAGES_DOC\.map/);
  assert.match(lireTexte('src/interface/aide.js'), /<a href="guide\.html">Guide d’utilisation<\/a>/);
});

// ---- Étapes de la page « Versions » ----

test('étapes : 6 à 10, nommées et résumées, sans montant', () => {
  assert.ok(ETAPES.length >= 6 && ETAPES.length <= 10, `${ETAPES.length} étapes`);
  for (const e of ETAPES) {
    assert.ok(e.nom && e.nom.length <= 80, e.nom);
    assert.ok(e.resume && e.resume.length >= 40 && e.resume.length <= 320, e.nom);
    assert.doesNotMatch(e.nom + e.resume, /\d+(,\d+)?\s?(Md€|M€|€|%)/, `${e.nom} : montant écrit à la main`);
    assert.doesNotMatch(JSON.stringify(e), /\b(janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)\b/, `${e.nom} : date écrite à la main`);
  }
  assert.equal(ETAPES.filter(e => e.derniere == null).length, 1, 'une seule étape ouverte');
  assert.equal(ETAPES[ETAPES.length - 1].derniere, null, 'l’étape ouverte est la dernière');
});

test('étapes : chaque version du journal appartient à une étape et une seule, dans l’ordre', () => {
  const g = grouperEtapes(JOURNAL, ETAPES);
  const toutes = g.flatMap(x => x.versions.map(v => v.version));
  assert.equal(toutes.length, JOURNAL.length);
  assert.deepEqual(toutes, JOURNAL.map(v => v.version), 'ordre du journal conservé');
  assert.deepEqual(g.map(x => x.numero), ETAPES.map((_, i) => ETAPES.length - i), 'de la plus récente à la plus ancienne');
  assert.ok(g[0].versions.some(v => v.version === lireJson('data/site.json').version), 'la version en ligne est dans l’étape en cours');
  // découpage incohérent : refusé
  assert.throws(() => grouperEtapes(JOURNAL, ETAPES.slice(1)), /commence à/);
  assert.throws(() => grouperEtapes(JOURNAL, [...ETAPES.slice(0, -1), { ...ETAPES.at(-1), derniere: ETAPES.at(-1).premiere }]), /hors étape/);
  assert.throws(() => grouperEtapes(JOURNAL, [{ ...ETAPES[0], premiere: '9.9.9' }]), /absente du journal/);
});

test('étapes : chaque date affichée vient du journal (aucune date inventée ni modifiée)', () => {
  const html = lireTexte('versions.html');
  const groupes = grouperEtapes(JOURNAL, ETAPES);
  const periodes = [...html.matchAll(/<p class="etape-periode">([^<·]+) ·/g)].map(m => m[1].trim());
  assert.equal(periodes.length, ETAPES.length);
  const MOIS = 'janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre';
  groupes.forEach((g, i) => {
    const datesEtape = g.versions.map(v => v.date);
    const cles = datesEtape.map(d => lireDate(d).cle);
    const p = periodes[i];
    // les dates écrites en entier, et la date de début complétée par le mois et l'année de fin
    const m = new RegExp(`^(?:Le (\\S+) (${MOIS}) (\\d{4})|Du (\\S+)(?: (${MOIS}))?(?: (\\d{4}))? au (\\S+) (${MOIS}) (\\d{4}))$`).exec(p);
    assert.ok(m, `période illisible : ${p}`);
    const affichees = m[1] ? [`${m[1]} ${m[2]} ${m[3]}`] : [`${m[4]} ${m[5] || m[8]} ${m[6] || m[9]}`, `${m[7]} ${m[8]} ${m[9]}`];
    for (const d of affichees) assert.ok(datesEtape.includes(d), `étape ${g.numero} : « ${d} » absente des versions de l’étape`);
    assert.equal(lireDate(affichees[0]).cle, Math.min(...cles), `étape ${g.numero} : début`);
    assert.equal(lireDate(affichees.at(-1)).cle, Math.max(...cles), `étape ${g.numero} : fin`);
  });
});

test('période d’une étape : formes « le », « du … au … »', () => {
  assert.equal(periode(['13 décembre 2026', '13 décembre 2026']), 'le 13 décembre 2026');
  assert.equal(periode(['8 décembre 2026', '6 décembre 2026', '7 décembre 2026']), 'du 6 au 8 décembre 2026');
  assert.equal(periode(['6 décembre 2026', '15 juin 2026']), 'du 15 juin au 6 décembre 2026');
  assert.equal(periode(['1er janvier 2027', '30 décembre 2026']), 'du 30 décembre 2026 au 1er janvier 2027');
  assert.throws(() => periode(['décembre 2026']), /illisible/);
});

test('page « Versions » : l’étape de la version en ligne est seule dépliée, ancres des versions conservées', () => {
  const html = lireTexte('versions.html');
  assert.equal((html.match(/<details class="etape-detail" open>/g) || []).length, 1);
  assert.equal((html.match(/<details class="etape-detail">/g) || []).length, ETAPES.length - 1);
  for (const v of JOURNAL) assert.ok(html.includes(`<section class="version" id="${v.id}"`), v.version);
  // sans étapes, la page reste un simple journal (compatibilité du générateur)
  assert.ok(journalEnHtml(JOURNAL.slice(0, 2), '0.0.0').sections.includes('<h2 id='));
});

// ---- Navigateur ----

test('sommaire des pages de documentation (ordinateur) : colonne collante, section en cours, clavier', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const contexte = await env.navigateur.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await contexte.newPage();
    const erreurs = [];
    page.on('pageerror', e => erreurs.push(e.message));
    for (const doc of TOUTES) {
      await page.goto(`${env.adresse}${doc}.html`);
      await page.waitForSelector('html[data-charge]');
      const nav = page.locator('nav.doc-sommaire');
      assert.equal(await nav.count(), 1, doc);
      assert.equal(await nav.getAttribute('aria-label'), 'Sommaire de la page', doc);
      // à gauche du texte, et collant au défilement
      const [g, c] = await page.evaluate(() => [document.querySelector('.doc-sommaire').getBoundingClientRect().right, document.querySelector('.doc-corps').getBoundingClientRect().left]);
      assert.ok(g <= c, `${doc} : sommaire à gauche du texte`);
      assert.equal(await nav.evaluate(e => getComputedStyle(e).position), 'sticky', doc);
      // chaque lien mène à une ancre de la page ; un seul lien courant
      const hrefs = await nav.locator('a').evaluateAll(as => as.map(a => a.getAttribute('href')));
      // pages en onglets (version 0.81) : le sommaire ne reprend que l'onglet affiché
      const enOnglets = await page.locator('.sm-onglets').count() > 0;
      assert.ok(hrefs.length >= (enOnglets ? 1 : 3), `${doc} : ${hrefs.length} entrées`);
      for (const h of hrefs) assert.equal(await page.locator(`[id="${h.slice(1)}"]`).count(), 1, `${doc} ${h}`);
      assert.equal(await nav.locator('a[aria-current="location"]').count(), 1, doc);
      // les sommaires écrits dans le HTML, qui font doublon, sont masqués
      assert.equal(await page.locator('main nav.sommaire:visible').count(), 0, doc);
      // largeur de lecture : les paragraphes gardent 46 rem au plus
      assert.ok(await page.evaluate(() => Math.max(...[...document.querySelectorAll('.doc-corps p')].map(p => p.getBoundingClientRect().width))) <= 46 * 16 + 1, doc);
      // à l'impression, pas de sommaire
      await page.emulateMedia({ media: 'print' });
      assert.equal(await nav.isVisible(), false, `${doc} : sommaire imprimé`);
      await page.emulateMedia({ media: 'screen' });
    }
    // section en cours : suit la lecture, branche dépliée ; un clic met l'ancre à jour
    // (version 0.81 : le Guide et les Écarts sont en onglets ; le suivi sur plusieurs chapitres se vérifie sur « Limites »)
    await page.goto(`${env.adresse}limites.html`);
    await page.waitForSelector('html[data-charge="oui"]');
    const courant = () => page.locator('.doc-sommaire a[aria-current="location"]').textContent();
    const chapitres = await page.locator('.doc-sommaire-niveau1 > li.a-enfants > a').evaluateAll(as => as.map(a => ({ href: a.getAttribute('href'), texte: a.textContent })));
    assert.ok(chapitres.length >= 4, `${chapitres.length} chapitres`);
    const sections = async i => page.locator('.doc-sommaire-niveau1 > li', { has: page.locator(`:scope > a[href="${chapitres[i].href}"]`) }).locator('.doc-sommaire-niveau2 a').evaluateAll(as => as.map(a => ({ href: a.getAttribute('href'), texte: a.textContent })));
    const s1 = (await sections(1))[0], s2 = (await sections(2))[0], s3 = (await sections(3))[0];
    assert.equal(await courant(), chapitres[0].texte, 'premier chapitre en cours à l’arrivée');
    const lire = async s => { await page.locator(`[id="${s.href.slice(1)}"]`).evaluate(e => e.scrollIntoView()); await page.waitForFunction(t => document.querySelector('.doc-sommaire a[aria-current]')?.textContent === t, s.texte); };
    // une section (h3) en cours : surlignée, son chapitre déplié et signalé, les autres chapitres repliés
    await lire(s1);
    const chapitreCourant = page.locator('.doc-sommaire-niveau1 > li.chapitre-courant');
    assert.equal(await chapitreCourant.locator(':scope > a').textContent(), chapitres[1].texte);
    assert.equal(await chapitreCourant.locator(':scope > .doc-sommaire-bascule').getAttribute('aria-expanded'), 'true');
    assert.equal(await page.locator('.doc-sommaire-niveau1 > li.a-enfants > .doc-sommaire-bascule[aria-expanded="true"]').count(), 1);
    assert.equal(await page.locator(`.doc-sommaire a[href="${s2.href}"]`).isVisible(), false, 'section d’un chapitre replié masquée');
    // déplier un autre chapitre à la main ; il reste ouvert quand la lecture passe ailleurs
    const basculeDe = href => page.locator('.doc-sommaire-niveau1 > li', { has: page.locator(`:scope > a[href="${href}"]`) }).locator(':scope > .doc-sommaire-bascule');
    await basculeDe(chapitres[2].href).click();
    await lire(s3);
    assert.equal(await basculeDe(chapitres[2].href).getAttribute('aria-expanded'), 'true', 'chapitre ouvert à la main resté ouvert');
    assert.equal(await basculeDe(chapitres[1].href).getAttribute('aria-expanded'), 'false', 'chapitre ouvert automatiquement refermé');
    assert.equal(await basculeDe(chapitres[3].href).getAttribute('aria-expanded'), 'true', 'chapitre en cours déplié');
    // refermé à la main, il le reste
    await basculeDe(chapitres[2].href).click();
    await lire(s1);
    assert.equal(await basculeDe(chapitres[2].href).getAttribute('aria-expanded'), 'false');
    await basculeDe(chapitres[2].href).click();
    await page.locator(`.doc-sommaire a[href="${s2.href}"]`).click();
    await page.waitForFunction(([h, t]) => location.hash === h && document.querySelector('.doc-sommaire a[aria-current]')?.textContent === t, [s2.href, s2.texte]);
    // un chapitre est une ancre propre
    await page.locator(`.doc-sommaire a[href="${chapitres[3].href}"]`).click();
    await page.waitForFunction(([h, t]) => location.hash === h && document.querySelector('.doc-sommaire a[aria-current]')?.textContent === t, [chapitres[3].href, chapitres[3].texte]);
    // la colonne reste en place après défilement
    const haut = await page.locator('nav.doc-sommaire').evaluate(e => e.getBoundingClientRect().top);
    const entete = await page.locator('.doc-entete').evaluate(e => e.getBoundingClientRect().bottom);
    assert.ok(haut >= entete - 9 && haut <= entete + 20, `sommaire sous le bandeau (${haut} / ${entete})`);
    // clavier : chapitre, puis ses sections ; Entrée suit le lien
    await page.locator(`.doc-sommaire a[href="${chapitres[3].href}"]`).focus();
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('href')), s3.href);
    await page.keyboard.press('Enter');
    await page.waitForFunction(h => location.hash === h, s3.href);
    // Guide en onglets : une ancre d'un onglet masqué l'affiche, le sommaire reprend son chapitre et suit la section
    await page.goto(`${env.adresse}guide.html#filtres`);
    await page.waitForSelector('html[data-charge="oui"]');
    await page.waitForFunction(() => document.querySelector('.doc-sommaire a[aria-current]')?.textContent === 'Filtres');
    assert.equal(await page.locator('[role="tab"][aria-selected="true"]').textContent(), 'Détailler et filtrer');
    assert.deepEqual(await page.locator('.doc-sommaire-niveau1 > li > a').allTextContents(), ['Détailler et filtrer']);
    assert.equal(await page.locator('[role="tab"]').count(), 7);
    // sous-sections repliables (h3 des écarts sous leur rubrique) : la branche courante est dépliée
    await page.goto(`${env.adresse}ecarts.html`);
    await page.waitForSelector('html[data-charge="oui"]');
    // (version 0.81 : un onglet par rubrique ; le sommaire reprend la rubrique affichée et ses points)
    const bascules = page.locator('.doc-sommaire-bascule');
    assert.equal(await bascules.count(), 1);
    assert.equal(await bascules.first().getAttribute('aria-expanded'), 'true', 'branche de la section en cours dépliée');
    assert.ok(await page.locator('#' + await bascules.first().getAttribute('aria-controls') + ' a').count() >= 2);
    // version ancienne demandée par l'adresse : son étape s'ouvre
    await page.goto(`${env.adresse}versions.html#v0-24-0`);
    await page.waitForSelector('html[data-charge]');
    assert.equal(await page.locator('#v0-24-0').evaluate(e => e.closest('details').open), true);
    assert.deepEqual(erreurs, []);
    await contexte.close();
  } finally { await env.fermer(); }
});

test('sommaire au téléphone : bouton « Sommaire » sous le bandeau figé, section en cours, liste déroulée', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const contexte = await env.navigateur.newContext(TELEPHONE);
    const page = await contexte.newPage();
    for (const doc of AVEC_SOMMAIRE) {
      await page.goto(`${env.adresse}${doc}.html`);
      await page.waitForSelector('html[data-charge]');
      const bouton = page.locator('.doc-sommaire-bouton');
      assert.equal(await bouton.isVisible(), true, doc);
      assert.equal(await bouton.getAttribute('aria-expanded'), 'false', doc);
      assert.equal(await page.locator('#doc-sommaire-liste').isVisible(), false, `${doc} : liste repliée`);
      // bandeau figé d'une ligne (64 px au plus) et ligne fine du sommaire juste dessous, après défilement
      await page.evaluate(() => window.scrollTo(0, 1500));
      await page.waitForTimeout(150);
      const [e, s] = await page.evaluate(() => [document.querySelector('.doc-entete').getBoundingClientRect(), document.querySelector('.doc-sommaire').getBoundingClientRect()].map(r => [Math.round(r.top), Math.round(r.bottom), Math.round(r.height)]));
      assert.ok(Math.abs(e[0]) <= 1 && e[2] <= 64, `${doc} : bandeau (${e})`);
      assert.ok(Math.abs(s[0] - e[1]) <= 1 && s[2] <= 48, `${doc} : ligne du sommaire sous le bandeau (${s})`);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true, doc);
    }
    // le bouton affiche la section en cours et déroule la liste ; un choix referme
    await page.goto(`${env.adresse}guide.html`);
    await page.waitForSelector('html[data-charge="oui"]');
    // (version 0.81 : Guide en onglets ; l'ancre affiche l'onglet « Partager et réutiliser »)
    await page.evaluate(() => { location.hash = '#exports'; });
    await page.waitForFunction(() => document.querySelector('.doc-sommaire-courant').textContent === 'Partager et réutiliser › Exports, impression et intégration');
    const bouton = page.locator('.doc-sommaire-bouton');
    // toucher à l'endroit affiché (locator.tap ferait défiler vers la place d'origine de l'élément collant)
    const toucher = async loc => { const r = await loc.boundingBox(); await page.touchscreen.tap(r.x + r.width / 2, r.y + r.height / 2); };
    await toucher(bouton);
    assert.equal(await bouton.getAttribute('aria-expanded'), 'true');
    assert.equal(await page.locator('#doc-sommaire-liste').isVisible(), true);
    assert.equal(await page.locator('#doc-sommaire-liste a[aria-current="location"]').textContent(), 'Exports, impression et intégration');
    // le chapitre de la section en cours est déplié dans la liste ; un choix y mène
    assert.equal(await page.locator('#doc-sommaire-liste a[href="#tableau"]').isVisible(), true);
    await page.locator('#doc-sommaire-liste a[href="#liens"]').evaluate(e => e.scrollIntoView({ block: 'nearest' }));
    await toucher(page.locator('#doc-sommaire-liste a[href="#liens"]'));
    await page.waitForFunction(() => location.hash === '#liens');
    assert.equal(await bouton.getAttribute('aria-expanded'), 'false');
    assert.equal(await page.locator('#doc-sommaire-liste').isVisible(), false);
    // le titre de la section atteinte n'est pas caché sous le bandeau et la ligne du sommaire
    const [haut, bas] = await page.evaluate(() => [document.querySelector('#liens').getBoundingClientRect().top, document.querySelector('.doc-sommaire').getBoundingClientRect().bottom]);
    assert.ok(haut >= bas - 1, `section sous la ligne du sommaire (${haut} / ${bas})`);
    // Échap referme et rend le focus au bouton
    await toucher(bouton);
    await page.keyboard.press('Escape');
    assert.equal(await bouton.getAttribute('aria-expanded'), 'false');
    assert.equal(await page.evaluate(() => document.activeElement.classList.contains('doc-sommaire-bouton')), true);
    await contexte.close();
  } finally { await env.fermer(); }
});

test('pages lisibles sans JavaScript : contenu présent, aucun sommaire généré', { skip: SAUT, timeout: 60000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const contexte = await env.navigateur.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
    const page = await contexte.newPage();
    for (const doc of ['guide', 'versions', 'lisez-moi']) {
      await page.goto(`${env.adresse}${doc}.html`);
      assert.equal(await page.locator('.doc-sommaire').count(), 0, doc);
      assert.equal(await page.locator('h1').isVisible(), true, doc);
      assert.ok(await page.locator('main h2:visible').count() >= 3, doc);
    }
    // versions : le sommaire écrit dans la page mène aux étapes
    await page.goto(`${env.adresse}versions.html`);
    assert.equal(await page.locator('#versions-sommaire a').count(), ETAPES.length);
    await contexte.close();
  } finally { await env.fermer(); }
});
