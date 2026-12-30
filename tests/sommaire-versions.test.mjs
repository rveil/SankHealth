// Version 0.72 (décisions de l'auteur) : libellés « Guide d'utilisation » et
// « Limites générales », sommaire fixe des pages de documentation (sauf
// « Retours »), page « Versions » regroupée en étapes dont chaque date vient
// du journal.

import test from 'node:test';
import assert from 'node:assert/strict';
import { lireJson, lireTexte } from './aides.mjs';
import { SAUT, demarrer } from './navigateur.mjs';
import { analyserJournal, grouperEtapes, periode, lireDate, journalEnHtml, lignesDe, verifierClassement } from '../src/documentation/journal.js';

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

// ---- Onglets par thème et pied fixe (version 0.99.2, demandes de l'auteur) ----

const THEMES = lireJson('data/themes-versions.json');
test('thèmes : chaque ligne du journal est classée, les lignes de suivi à part, un attribut par ligne dans la page', () => {
  assert.deepEqual(verifierClassement(JOURNAL, THEMES), [], 'data/themes-versions.json à compléter');
  for (const v of JOURNAL) lignesDe(v).forEach((l, i) => {
    if (/^\*\*(Tests?|À valider par l.auteur)\b/.test(l)) assert.equal(THEMES.classement[v.version][i], '-', `${v.version} : « ${l.slice(0, 40)} » est une ligne de suivi`);
  });
  const lettres = Object.values(THEMES.classement).join('').replace(/-/g, '');
  const html = lireTexte('versions.html');
  for (const t of THEMES.themes) {
    const n = [...lettres].filter(x => x === t.code).length;
    assert.ok(n >= 50, `${t.nom} : ${n} lignes`);
    assert.equal((html.match(new RegExp(`data-theme="${t.code}"`, 'g')) || []).length, n, t.nom);
  }
  // une version oubliée, une ligne en trop ou une lettre inconnue sont refusées
  const { [JOURNAL[0].version]: _, ...reste } = THEMES.classement;
  assert.match(verifierClassement(JOURNAL, { ...THEMES, classement: reste })[0], /absente/);
  assert.match(verifierClassement(JOURNAL, { ...THEMES, classement: { ...THEMES.classement, [JOURNAL[0].version]: 'AAAAAAAAAAAA' } })[0], /lettre\(s\) pour/);
});

test('page « Versions » : un onglet par thème, mêmes lignes que le journal, le numéro mène à la version entière', { skip: SAUT, timeout: 90000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const options of [{ viewport: { width: 1440, height: 900 } }, TELEPHONE]) {
      const contexte = await env.navigateur.newContext(options), page = await contexte.newPage();
      const erreurs = [];
      page.on('pageerror', e => erreurs.push(e.message));
      await page.goto(`${env.adresse}versions.html`);
      await page.waitForSelector('html[data-charge="oui"]');
      assert.deepEqual(await page.locator('.doc-bande [role="tab"]').allTextContents(), ['Toutes les versions', ...THEMES.themes.map(x => x.nom)]);
      for (const x of THEMES.themes) {
        await page.locator('.doc-bande [role="tab"]', { hasText: x.nom }).click();
        const zone = page.locator(`#versions-${x.id}`);
        await zone.waitFor();
        const [ici, journal] = await page.evaluate(([id, code]) => [[...document.querySelectorAll(`#versions-${id} .versions-lignes dd > ul > li`)], [...document.querySelectorAll(`#journal [data-theme="${code}"]`)]].map(l => l.map(e => e.textContent)), [x.id, x.code]);
        assert.deepEqual(ici, journal, x.nom);
        assert.equal(await zone.locator('details[open]').count(), 1, `${x.nom} : dernière étape dépliée`);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true, x.nom);
      }
      const lien = page.locator('#versions-documentation details[open] dt a').first(), cible = (await lien.getAttribute('href')).slice(1);
      await lien.click();
      await page.waitForFunction(id => { const e = document.getElementById(id); return e.getClientRects().length > 0 && e.getBoundingClientRect().top < innerHeight; }, cible);
      assert.equal(await page.locator('.doc-bande [role="tab"][aria-selected="true"]').textContent(), 'Toutes les versions');
      assert.deepEqual(erreurs, []);
      await contexte.close();
    }
  } finally { await env.fermer(); }
});

test('pied des pages de documentation : toujours visible en bas, sans couvrir le sommaire ni la fin de la page', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [options, max] of [[{ viewport: { width: 1440, height: 900 } }, 44], [TELEPHONE, 64]]) {
      const contexte = await env.navigateur.newContext(options), page = await contexte.newPage();
      for (const doc of TOUTES) {
        await page.goto(`${env.adresse}${doc}.html`);
        await page.waitForSelector('html[data-charge]');
        for (const y of [0, 500, 1e7]) {
          await page.evaluate(v => scrollTo(0, v), y);
          await page.waitForTimeout(60);
          const m = await page.evaluate(() => {
            const p = document.querySelector('.doc-pied').getBoundingClientRect(), s = document.querySelector('.doc-sommaire').getBoundingClientRect(), f = document.querySelector('.doc-corps').getBoundingClientRect();
            return { bas: Math.round(innerHeight - p.bottom), hauteur: p.height, sommaire: s.bottom <= p.top + 1, fin: f.bottom <= p.top + 1, bout: scrollY + innerHeight >= document.documentElement.scrollHeight - 2 };
          });
          assert.equal(m.bas, 0, `${doc} à ${y} : pied en bas de l'écran`);
          assert.ok(m.hauteur <= max, `${doc} : pied de ${m.hauteur} px`);
          assert.ok(m.sommaire, `${doc} à ${y} : sommaire sous le pied`);
          if (m.bout) assert.ok(m.fin, `${doc} : la fin du texte reste lisible`);
        }
      }
      await page.emulateMedia({ media: 'print' });
      assert.equal(await page.locator('.doc-pied').evaluate(e => getComputedStyle(e).position), 'static', 'impression');
      await contexte.close();
    }
  } finally { await env.fermer(); }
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
    // section en cours : suit la lecture ; un clic met l'ancre à jour (version 0.82 : « Limites »
    // en onglets, un onglet par chapitre ; le sommaire liste les points de l'onglet affiché)
    await page.goto(`${env.adresse}limites.html`);
    await page.waitForSelector('html[data-charge="oui"]');
    const onglet = page.locator('.doc-bande [role="tab"]').nth(2);
    await onglet.click();
    const courant = () => page.locator('.doc-sommaire a[aria-current="location"]').textContent();
    const chapitres = await page.locator('.doc-sommaire-niveau1 > li > a').evaluateAll(as => as.map(a => ({ href: a.getAttribute('href'), texte: a.textContent })));
    assert.ok(chapitres.length >= 4, `${chapitres.length} chapitres`);
    assert.equal(await page.locator('.doc-sommaire-titre').textContent(), await onglet.textContent(), 'titre de la colonne : l’onglet affiché');
    assert.equal(await courant(), chapitres[0].texte, 'premier chapitre en cours à l’arrivée');
    const lire = async s => { await page.locator(`[id="${s.href.slice(1)}"]`).evaluate(e => e.scrollIntoView()); await page.waitForFunction(t => document.querySelector('.doc-sommaire a[aria-current]')?.textContent === t, s.texte); };
    await lire(chapitres[2]);
    await lire(chapitres[1]);
    await page.locator(`.doc-sommaire a[href="${chapitres[3].href}"]`).click();
    await page.waitForFunction(([h, t]) => location.hash === h && document.querySelector('.doc-sommaire a[aria-current]')?.textContent === t, [chapitres[3].href, chapitres[3].texte]);
    // la cible de l'ancre s'arrête sous la bande (scroll-margin-top)
    const [basBande, hautCible] = await page.evaluate(h => [document.querySelector('.doc-bande').getBoundingClientRect().bottom, document.getElementById(h).getBoundingClientRect().top], chapitres[3].href.slice(1));
    assert.ok(hautCible >= basBande - 1, `ancre sous la bande (${hautCible} / ${basBande})`);
    // la colonne reste en place après défilement, sous la bande
    const haut = await page.locator('nav.doc-sommaire').evaluate(e => e.getBoundingClientRect().top);
    assert.ok(haut >= basBande - 9 && haut <= basBande + 20, `sommaire sous la bande (${haut} / ${basBande})`);
    // clavier : un chapitre, puis le suivant ; Entrée suit le lien
    await page.locator(`.doc-sommaire a[href="${chapitres[2].href}"]`).focus();
    await page.keyboard.press('Tab');
    assert.equal(await page.evaluate(() => document.activeElement.getAttribute('href')), chapitres[3].href);
    await page.keyboard.press('Enter');
    await page.waitForFunction(h => location.hash === h, chapitres[3].href);
    // chapitres et sections : la branche de la section en cours se déplie, les autres non (« Sources et méthodes », onglet CSBM)
    await page.goto(`${env.adresse}sources-et-methodes.html#onglet-csbm`);
    await page.waitForSelector('html[data-charge="oui"]');
    const branche = page.locator('.doc-sommaire-niveau1 > li.a-enfants', { has: page.locator('a[href="#csbm-derivees"]') });
    const sections = await branche.locator('.doc-sommaire-niveau2 a').evaluateAll(as => as.map(a => ({ href: a.getAttribute('href'), texte: a.textContent })));
    assert.ok(sections.length >= 5, `${sections.length} sections`);
    await branche.locator(':scope > .doc-sommaire-bascule').click();
    await page.locator(`.doc-sommaire a[href="${sections[1].href}"]`).click();
    await page.waitForFunction(t => document.querySelector('.doc-sommaire a[aria-current]')?.textContent === t, sections[1].texte);
    assert.equal(await branche.locator(':scope > .doc-sommaire-bascule').getAttribute('aria-expanded'), 'true');
    assert.ok(await branche.evaluate(li => li.classList.contains('chapitre-courant')));
    // Guide en onglets : une ancre d'un onglet masqué l'affiche, le sommaire reprend son chapitre et suit la section
    await page.goto(`${env.adresse}guide.html#filtres`);
    await page.waitForSelector('html[data-charge="oui"]');
    await page.waitForFunction(() => document.querySelector('.doc-sommaire a[aria-current]')?.textContent === 'Filtres');
    assert.equal(await page.locator('[role="tab"][aria-selected="true"]').textContent(), 'Détailler et filtrer');
    // version 0.82 : le nom de l'onglet est dans la bande ; le sommaire liste ses chapitres (h3)
    assert.equal(await page.locator('.doc-sommaire-niveau1 > li > a', { hasText: 'Détailler et filtrer' }).count(), 0);
    assert.ok(await page.locator('.doc-sommaire-niveau1 > li > a').count() >= 3);
    assert.equal(await page.locator('.doc-bande [role="tab"]').count(), 7);
    // écarts : un onglet par rubrique, le sommaire liste ses points (h3), sans les rubriques internes (h4)
    await page.goto(`${env.adresse}ecarts.html`);
    await page.waitForSelector('html[data-charge="oui"]');
    assert.equal(await page.locator('.doc-sommaire a').count(), await page.locator('[role="tabpanel"]:not([hidden]) section.ecart-point').count());
    assert.equal(await page.locator('.doc-sommaire a', { hasText: /^(Constat|Hypothèses|Sources)$/ }).count(), 0);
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
      // bandeau figé d'une ligne (64 px au plus), bande de la page dessous (version 0.82), puis
      // la ligne fine du sommaire, après défilement
      await page.evaluate(() => window.scrollTo(0, 1500));
      await page.waitForTimeout(150);
      const [e, b, s] = await page.evaluate(() => [document.querySelector('.doc-entete').getBoundingClientRect(), document.querySelector('.doc-bande').getBoundingClientRect(), document.querySelector('.doc-sommaire').getBoundingClientRect()].map(r => [Math.round(r.top), Math.round(r.bottom), Math.round(r.height)]));
      assert.ok(Math.abs(e[0]) <= 1 && e[2] <= 64, `${doc} : bandeau (${e})`);
      assert.ok(Math.abs(b[0] - e[1]) <= 1 && b[2] <= 100, `${doc} : bande sous le bandeau (${b})`);
      assert.ok(Math.abs(s[0] - b[1]) <= 1 && s[2] <= 48, `${doc} : ligne du sommaire sous la bande (${s})`);
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), true, doc);
    }
    // le bouton affiche la section en cours et déroule la liste ; un choix referme
    await page.goto(`${env.adresse}guide.html`);
    await page.waitForSelector('html[data-charge="oui"]');
    // (version 0.81 : Guide en onglets ; l'ancre affiche l'onglet « Partager et réutiliser »)
    await page.evaluate(() => { location.hash = '#exports'; });
    await page.waitForFunction(() => document.querySelector('.doc-sommaire-courant').textContent === 'Exports, impression et intégration');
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
      assert.ok(await page.locator('main h2:visible, main h3:visible').count() >= 3, doc);
    }
    // versions : le sommaire écrit dans la page mène aux étapes
    await page.goto(`${env.adresse}versions.html`);
    assert.equal(await page.locator('#versions-sommaire a').count(), ETAPES.length);
    await contexte.close();
  } finally { await env.fermer(); }
});
