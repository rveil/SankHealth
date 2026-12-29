// Lot 4 — usage en direct, dans un vrai navigateur (Playwright + Chromium, si
// disponibles) : téléphone et tablette, clavier, tableau des flux, exports,
// mode présentation, légende de la vue, mouvement réduit.

import test from 'node:test';
import { videoDisponible } from '../src/video.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SAUT, playwright, demarrer, ouvrir, debordement, gesteTactile, chevauchementsLibelles, partager, dessinAJour, voletsDeplies, basculer, reinitialiser, vueTableau } from './navigateur.mjs';
import { lireCsv, ENTETES } from '../src/export-csv.js';

const DETAIL = { Financeurs: 'fin', 'Offreurs de soins': 'off', Destinations: 'dest' };
const nombre = s => Number(s.replace(',', '.'));
// Année affichée par défaut, lue dans les données (lot 1 : dernière année, provisoire).
const AGREGATS = JSON.parse(fs.readFileSync(new URL('../data/agregats.json', import.meta.url), 'utf8'));
const DEF = String(AGREGATS.annee_par_defaut);
const PROV = !!AGREGATS.annees[DEF].donnees_provisoires;
const FORMATS = playwright ? [
  ['téléphone portrait', playwright.devices['iPhone 13']],
  ['téléphone paysage', playwright.devices['iPhone 13 landscape']],
  ['petit téléphone', { viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true }],
  ['tablette portrait', { viewport: { width: 768, height: 1024 }, hasTouch: true }],
  ['tablette paysage', { viewport: { width: 1024, height: 768 }, hasTouch: true }],
] : [];

test('téléphone et tablette', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [nom, options] of FORMATS) {
      await t.test(nom, async () => {
        const { page, contexte, journal } = await ouvrir(env, { ...options, volet: 'replie' });
        const largeur = page.viewportSize().width;
        assert.equal(await debordement(page), 0, 'aucun débordement horizontal');
        const telephone = largeur < 768;

        // périmètre : toujours visible ; au téléphone, « Filtres (n) » ouvre son panneau ; version 0.78.0 : « Couleur des
        // flux » et « Style » sous la consigne de lecture, Télécharger, Partager et Plein écran dans le groupe flottant
        const ondam = page.getByRole('button', { name: 'ONDAM', exact: true });
        const flux = page.locator('[data-filtre="flux"] .hf-filtre-bouton');
        const menu = page.locator('[data-filtre="fin"] .hf-filtre-bouton');
        assert.ok(await ondam.isVisible(), 'périmètre visible');
        assert.ok(await flux.isVisible(), 'menu « Couleur des flux » toujours visible');
        assert.equal(await page.getByRole('button', { name: /^Apparence/ }).count(), 0, 'plus de bouton « Apparence »');
        const bascule = page.getByRole('button', { name: /^Filtres/ });
        if (telephone) {
          assert.equal(await bascule.getAttribute('aria-expanded'), 'false');
          assert.ok(!(await menu.isVisible()), 'filtres repliés au téléphone');
          await bascule.tap();
          assert.equal(await bascule.getAttribute('aria-expanded'), 'true');
        } else assert.ok(!(await bascule.isVisible()), 'pas de bouton « Filtres » hors téléphone');
        assert.ok(await menu.isVisible(), 'filtres visibles');
        await menu.tap();
        await page.locator('[data-filtre="fin"] [data-option="menages"]').tap();
        assert.match(await menu.textContent(), /Ménages/);
        if (telephone) assert.match(await bascule.textContent(), /Filtres \(1\)/);
        assert.equal(await debordement(page), 0, 'aucun débordement, filtre choisi');
        await ondam.tap();
        assert.match(await page.locator('.hf-sous-titre').textContent(), /ONDAM/);
        assert.equal(await debordement(page), 0, 'aucun débordement, réglages ouverts, vue ONDAM');
        await page.getByRole('button', { name: 'CSBM', exact: true }).tap();
        // menu « Partager » ouvert : aucun débordement
        await page.getByRole('button', { name: 'Partager', exact: true }).tap();
        assert.ok(await page.getByRole('button', { name: 'Copier le lien' }).isVisible());
        assert.equal(await debordement(page), 0, 'aucun débordement, menu « Partager » ouvert');
        await page.getByRole('button', { name: 'Partager', exact: true }).tap();
        await page.locator('.hf-filtre-retirer').first().tap();
        if (telephone) await page.getByRole('button', { name: /^Filtres/ }).tap();

        // diagramme réduit pour tenir dans la largeur ; dès 1 024 px (version 0.80.0), à côté de la colonne de la fiche
        const boite = await page.locator('.hf-diagramme svg').boundingBox();
        const utile = largeur >= 1024 ? largeur - 360 : largeur;
        assert.ok(boite.width <= utile + 0.5 && boite.width > utile * 0.9, `largeur du diagramme ${boite.width}`);

        // toucher un nœud : sélection (infobulle, bandeau), fiche repliée en barre au bas de l'écran
        // (version 0.80.0 : la famille « Établissements de santé », premier niveau des offreurs)
        const noeud = page.locator('[data-noeud="fam_etablissements"]');
        const toucher = async () => {
          // au milieu de l'écran : hors de la barre de la fiche repliée, en bas
          await noeud.evaluate(e => e.scrollIntoView({ block: 'center' }));
          const r = await noeud.locator('rect').first().boundingBox();
          await page.touchscreen.tap(r.x + r.width / 2, r.y + Math.min(r.height / 2, 20));
        };
        await noeud.evaluate(e => e.scrollIntoView({ block: 'center' }));
        const avant = await noeud.locator('rect').first().boundingBox();
        await toucher();
        // version 0.71.0 : pas de vignette au toucher (la fiche en tient lieu) ; l'indice du zoom est dans la fiche
        await page.waitForFunction(() => new URLSearchParams(location.search).get('entite') === 'fam_etablissements');
        assert.equal(await page.locator('.hf-infobulle').count(), 0, 'pas de vignette au toucher');
        assert.match(await page.locator('.hf-panneau .hf-fiche-indice').textContent(), /Touchez à nouveau le bloc pour zoomer/);
        // le dessin ne bouge pas entre deux touchers (place du bandeau réservée au téléphone)
        if (largeur < 768) {
          const apres = await noeud.locator('rect').first().boundingBox();
          assert.ok(Math.abs(apres.y - avant.y) < 1, `bloc immobile au premier toucher (${avant.y} → ${apres.y})`);
        }
        assert.equal(await page.getByRole('dialog').count(), 0, 'pas de fenêtre au premier toucher');
        const fiche = page.locator('.hf-panneau');
        const hauteur = page.viewportSize().height;
        await fiche.waitFor();
        // dès 1 024 px (version 0.80.0, revue d'ergonomie M7) : panneau latéral, pas de feuille basse ; le second
        // toucher au même endroit zoome
        if (largeur >= 1024) {
          assert.notEqual(await fiche.evaluate(e => getComputedStyle(e).position), 'fixed', 'panneau latéral');
          await toucher();
          await page.waitForSelector('[data-noeud="agg_es_pub"]');
          assert.equal(new URL(page.url()).searchParams.get('isoler'), '1');
          assert.deepEqual(journal.horsOrigine, []);
          assert.deepEqual(journal.erreurs, []);
          await contexte.close();
          return;
        }
        assert.match(await fiche.getAttribute('class'), /repliee/, 'fiche repliée');
        let f = await fiche.boundingBox();
        assert.ok(Math.abs(f.y + f.height - hauteur) < 1 && f.height <= 100, `barre repliée en bas (${f.y}, ${f.height})`);
        assert.match(await fiche.textContent(), /Établissements de santé.*Md€.*Estimé/s, 'titre, montant et statut dans la barre');
        assert.equal(await fiche.locator('.corps').isVisible(), false, 'corps de la fiche masqué');
        // toucher le fond : fin du survol, et un cran remonté (la fiche se ferme, la sélection est quittée)
        const d = await page.locator('.hf-diagramme').boundingBox();
        await page.touchscreen.tap(d.x + 4, Math.min(d.y + d.height, f.y) - 4);
        await fiche.waitFor({ state: 'detached' });
        assert.equal(new URL(page.url()).searchParams.get('entite'), null);
        // premier toucher : la sélection ; second toucher : zoom
        await toucher();
        await page.waitForFunction(() => new URLSearchParams(location.search).get('entite') === 'fam_etablissements');
        await toucher();
        await page.waitForSelector('[data-noeud="agg_es_pub"]');
        assert.equal(new URL(page.url()).searchParams.get('isoler'), '1');
        await dessinAJour(page);
        assert.equal(await debordement(page), 0, 'aucun débordement, zoom et bandeau');
        // déplier : panneau bas, non modal, qui laisse voir le haut de l'écran ; replier
        const deplier = page.getByRole('button', { name: 'Déplier la fiche' });
        assert.equal(await deplier.getAttribute('aria-expanded'), 'false');
        await deplier.tap();
        await fiche.locator('.corps').waitFor();
        assert.match(await fiche.textContent(), /Établissements de santé/);
        assert.equal(await page.getByRole('dialog').count(), 0);
        f = await fiche.boundingBox();
        assert.ok(f.x <= 0.5 && Math.abs(f.width - largeur) < 1, `panneau sur la largeur (${f.x}, ${f.width})`);
        assert.ok(Math.abs(f.y + f.height - hauteur) < 1 && f.height <= hauteur * 0.56, `panneau bas (${f.y}, ${f.height})`);
        assert.equal(await debordement(page), 0, 'aucun débordement, panneau ouvert');
        await page.getByRole('button', { name: 'Replier la fiche' }).tap();
        await fiche.locator('.corps').waitFor({ state: 'hidden' });
        // la croix ferme la fiche et revient à la vue d'ensemble
        await page.getByRole('button', { name: 'Fermer la fiche et revenir à la vue d’ensemble' }).tap();
        await fiche.waitFor({ state: 'detached' });
        assert.equal(new URL(page.url()).searchParams.get('entite'), null, 'retour à la vue d’ensemble');

        assert.deepEqual(journal.horsOrigine, []);
        assert.deepEqual(journal.erreurs, []);
        await contexte.close();
      });
    }

    await t.test('déplacement au doigt et zoom à deux doigts', async () => {
      const { page, contexte } = await ouvrir(env, playwright.devices['iPhone 13']);
      const vue = page.locator('.hf-diagramme svg > g');
      const lire = async () => {
        const m = (await vue.getAttribute('transform')).match(/translate\(([-\d.e]+),([-\d.e]+)\) scale\(([-\d.e]+)\)/);
        return { px: +m[1], py: +m[2], z: +m[3] };
      };
      await page.locator('.hf-diagramme').scrollIntoViewIfNeeded();
      const b = await page.locator('.hf-diagramme').boundingBox();
      const cx = b.x + b.width / 2, cy = b.y + b.height / 2;
      // un doigt : déplacement
      await gesteTactile(page, [['pointerdown', 1, cx, cy], ['pointermove', 1, cx + 30, cy + 20], ['pointerup', 1, cx + 30, cy + 20]]);
      let v = await lire();
      assert.ok(v.px > 30 && v.py > 20 && v.z === 1, `déplacement ${JSON.stringify(v)}`);
      // deux doigts qui s'écartent : zoom avant, borné
      await gesteTactile(page, [
        ['pointerdown', 1, cx - 20, cy], ['pointerdown', 2, cx + 20, cy],
        ['pointermove', 1, cx - 40, cy], ['pointermove', 2, cx + 40, cy],
        ['pointerup', 1, cx - 40, cy], ['pointerup', 2, cx + 40, cy],
      ]);
      v = await lire();
      assert.ok(Math.abs(v.z - 2) < 0.01, `zoom ${v.z}`);
      await gesteTactile(page, [
        ['pointerdown', 1, cx - 100, cy], ['pointerdown', 2, cx + 100, cy],
        ['pointermove', 1, cx - 1, cy], ['pointermove', 2, cx + 1, cy],
        ['pointerup', 1, cx, cy], ['pointerup', 2, cx, cy],
      ]);
      assert.equal((await lire()).z, 0.4, 'zoom borné à 0,4');
      await page.getByRole('button', { name: 'Recentrer le diagramme' }).tap();
      assert.deepEqual(await lire(), { px: 0, py: 0, z: 1 });
      await page.getByRole('button', { name: 'Zoom avant' }).tap();
      assert.ok((await lire()).z > 1);
      await contexte.close();
    });
  } finally {
    await env.fermer();
  }
});

test('clavier, tableau des flux, exports, présentation, légende', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 } });
    const actif = () => page.evaluate(() => {
      const a = document.activeElement;
      return { noeud: a && a.getAttribute('data-noeud'), nom: a && (a.getAttribute('aria-label') || a.textContent.trim()), dansFenetre: !!(a && a.closest('[role="dialog"]')) };
    });

    await t.test('lien d’évitement vers le diagramme', async () => {
      await page.keyboard.press('Tab');
      const lien = page.getByRole('link', { name: 'Aller au diagramme' });
      assert.ok(await lien.evaluate(el => el === document.activeElement));
      assert.ok((await lien.boundingBox()).y >= 0, 'visible au focus');
      await page.keyboard.press('Enter');
      assert.ok((await actif()).noeud, 'focus sur le premier nœud');
      await page.keyboard.press('Shift+Tab');
    });

    await t.test('tabulation jusqu’à un nœud, Entrée, fiche, panneau sans piège, Entrée à nouveau, Échap', async () => {
      await page.locator('body').focus();
      await page.evaluate(() => document.activeElement && document.activeElement.blur());
      let a;
      for (let i = 0; i < 80; i++) { await page.keyboard.press('Tab'); a = await actif(); if (a.noeud) break; }
      assert.ok(a.noeud, 'un nœud est atteignable au clavier');
      assert.equal(a.noeud, 'secu', 'premier nœud : premier financeur');
      assert.match(a.nom, /^Sécurité sociale, État et collectivités : \d+\s*Md€, [\d,]+\s*% de la CSBM/);
      // la mise en évidence au focus équivaut au survol (sans vignette, version 0.74.1)
      await page.locator('.hf-diagramme svg > g > g:nth-of-type(5) text').first().waitFor();
      assert.equal(await page.locator('.hf-infobulle').count(), 0, 'pas de vignette au focus');
      assert.ok(await page.locator('.hf-diagramme svg > g > g:nth-of-type(5) text').count() > 0, 'montants des flux affichés');
      // ordre logique : colonne par colonne
      const ordre = [];
      for (let i = 0; i < 6; i++) { ordre.push((await actif()).noeud); await page.keyboard.press('Tab'); }
      assert.deepEqual(ordre.slice(0, 3), ['secu', 'amc', 'menages']);
      for (let i = 0; i < 6; i++) await page.keyboard.press('Shift+Tab');
      assert.equal((await actif()).noeud, 'secu');
      // focus visible
      const contour = await page.evaluate(() => getComputedStyle(document.activeElement.querySelector('rect')).strokeWidth);
      assert.equal(contour, '3px');
      // Entrée : sélection, fiche dans le panneau ; le focus reste sur le bloc (annoncé)
      await page.keyboard.press('Enter');
      const fiche = page.locator('.hf-panneau');
      await fiche.waitFor();
      assert.match(await fiche.textContent(), /Sécurité sociale, État et collectivités/);
      assert.equal((await actif()).noeud, 'secu', 'le focus reste sur le bloc');
      assert.match(await page.locator('p[role="status"].hf-invisible').textContent(), /Sécurité sociale, État et collectivités » \([^)]+\) sélectionné ; Entrée à nouveau pour zoomer\./);
      // le panneau de la fiche ne piège pas le focus : Tab y entre, puis en sort
      let entre = false, sorti = false;
      for (let i = 0; i < 200 && !sorti; i++) {
        await page.keyboard.press('Tab');
        const dans = await page.evaluate(() => !!document.activeElement.closest('.hf-panneau'));
        if (dans) entre = true; else if (entre) sorti = true;
      }
      assert.ok(entre && sorti, 'Tab entre dans le panneau, puis en sort');
      await page.locator('[data-noeud="secu"]').focus();
      // Espace (ou Entrée) à nouveau : zoom ; le financeur cède la place à ses composantes, le focus les suit
      await page.keyboard.press(' ');
      await page.waitForFunction(() => new URLSearchParams(location.search).get('isoler') === '1');
      assert.equal(new URL(page.url()).searchParams.get('detailler'), '1');
      await page.waitForFunction(() => document.activeElement && document.activeElement.getAttribute('data-col') === '0');
      assert.equal(await page.locator('[data-noeud="secu"]').count(), 0);
      // depuis la version 0.29.0, la Sécurité sociale n'est plus un niveau : groupes de régimes et État
      assert.ok(await page.locator('[data-noeud="amo_rg"]').count() && await page.locator('[data-noeud="etat"]').count(), 'composantes du financeur');
      // Échap : au sommet du zoom, la vue d'ensemble (un cran, comme un clic dans le vide)
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !location.search.includes('entite'));
    });

    await t.test('noms accessibles des nœuds : libellé et montant', async () => {
      const noms = await page.locator('[data-noeud]').evaluateAll(els => els.map(e => [e.getAttribute('role'), e.getAttribute('tabindex'), e.getAttribute('aria-label')]));
      assert.ok(noms.length > 10); // version 0.80.0 : trois familles d'offreurs
      for (const [role, tab, nom] of noms) {
        assert.equal(role, 'button');
        assert.equal(tab, '0');
        assert.match(nom, /^.+ : -?[\d,]+\s*(Md€|M€), [\d,]+\s*% de la CSBM, (officiel|calculé|estimé)$/);
      }
    });

    await t.test('tableau des flux', async () => {
      // menu « Exporter », « Voir le tableau des flux » (version 0.70.0) : le tableau prend la place du dessin ;
      // annoncé aux lecteurs d'écran par un bouton du cadre du diagramme, visible au focus
      assert.equal(await page.locator('.hf-alternative').count(), 1, 'alternative textuelle annoncée');
      await vueTableau(page);
      const fenetre = page.locator('#hf-tableau-vue');
      await fenetre.waitFor();
      assert.equal(await page.evaluate(() => document.activeElement.id), 'hf-tableau-vue', 'focus sur le tableau');
      assert.equal(new URL(page.url()).searchParams.get('panneau'), 'tableau', 'adresse inchangée');
      const lignes = fenetre.locator('tbody tr');
      const nbFlux = await page.locator('.hf-diagramme svg > g > g:nth-of-type(1) path').count();
      assert.equal(await lignes.count(), nbFlux, 'une ligne par flux dessiné');
      assert.deepEqual(await fenetre.locator('thead th').allTextContents(), ['Origine', 'Destination', 'Montant', 'Statut']);
      assert.match(await lignes.first().textContent(), /Sécurité sociale, État et collectivités.*Md€.*(Officiel|Calculé|Estimé)/);
      await page.keyboard.press('Escape');
      await fenetre.waitFor({ state: 'detached' });
      await page.waitForFunction(() => document.activeElement && document.activeElement.id === 'hf-diagramme', null, { timeout: 5000 });
      // vue ONDAM : flux de financement seulement
      await page.getByRole('button', { name: 'ONDAM', exact: true }).click();
      await vueTableau(page);
      assert.match(await fenetre.locator('h2').textContent(), new RegExp('ONDAM ' + DEF + (PROV ? ' \\(données provisoires\\)' : '')));
      assert.equal(await fenetre.locator('tbody tr').count(), await page.locator('.hf-diagramme svg > g > g:nth-of-type(1) path').count());
      await page.getByRole('button', { name: 'Revenir au diagramme' }).click();
      await fenetre.waitFor({ state: 'detached' });
      await page.getByRole('button', { name: 'CSBM', exact: true }).click();
    });

    await t.test('export CSV cohérent avec les totaux', async () => {
      const [telechargement] = await Promise.all([page.waitForEvent('download'), partager(page, 'Données de la vue en CSV')]);
      assert.equal(telechargement.suggestedFilename(), `sankhealth-csbm-${DEF}.csv`);
      const octets = fs.readFileSync(await telechargement.path());
      assert.deepEqual([...octets.subarray(0, 3)], [0xef, 0xbb, 0xbf], 'UTF-8 avec BOM');
      const lignes = lireCsv(octets.toString('utf8'));
      assert.deepEqual(lignes[0], ENTETES);
      const fin = lignes.filter(l => l[0] === 'Nœud' && l[3] === 'Financeurs' && !l[1].startsWith('ecart'));
      const total = fin.reduce((s, l) => s + nombre(l[6]), 0);
      const indicateur = await page.locator('.hf-indicateur', { hasText: 'CSBM' }).locator('.valeur').textContent();
      assert.equal(Math.round(total), Number(indicateur.replace(/\D/g, '')), `total ${total} / indicateur ${indicateur}`);
      const nbFlux = await page.locator('.hf-diagramme svg > g > g:nth-of-type(1) path').count();
      assert.equal(lignes.filter(l => l[0] === 'Flux').length, nbFlux);
      if (PROV) assert.ok(lignes.slice(1).every(l => l[l.length - 1] === 'provisoires'), 'caractère provisoire dans le CSV');
      assert.equal(lignes.filter(l => l[0] === 'Nœud').length, await page.locator('[data-noeud]').count());
    });

    await t.test('export de l’image en SVG et en PNG', async () => {
      const [svg] = await Promise.all([page.waitForEvent('download'), partager(page, /Image SVG/)]);
      assert.equal(svg.suggestedFilename(), `sankhealth-csbm-${DEF}.svg`);
      const texte = fs.readFileSync(await svg.path(), 'utf8');
      assert.match(texte, /^<\?xml/);
      assert.match(texte, /<svg[^>]+xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
      assert.match(texte, /@font-face/);
      assert.match(texte, /Établissements de santé/);
      // le pied est renvoyé à la ligne : le texte se lit à la suite des lignes
      const plat = texte.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
      assert.match(plat, /Sources.{1,8}DREES \(édition \d{4}\), CCSS, .* autres organismes \(voir «.Sources et méthodes.»\)/);
      if (PROV) assert.match(plat, /données provisoires/, 'caractère provisoire dans l’image exportée');
      assert.match(plat, /Les flux financiers du système de santé français CSBM/, 'titre : vue, périmètre, année');
      assert.match(texte, /translate\(-?[\d.]+,-?[\d.]+\) scale\(1\)/);
      assert.ok(!/tabindex/.test(texte));
      const [png] = await Promise.all([page.waitForEvent('download', { timeout: 30000 }), partager(page, /Image PNG/)]);
      assert.equal(png.suggestedFilename(), `sankhealth-csbm-${DEF}.png`);
      const o = fs.readFileSync(await png.path());
      assert.deepEqual([...o.subarray(0, 8)], [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a], 'signature PNG');
      const largeur = o.readUInt32BE(16), hauteur = o.readUInt32BE(20);
      // image recadrée sur le dessin : sa taille est celle du SVG exporté, à l'échelle 2
      const [, w, h] = texte.match(/<svg[^>]*? width="(\d+)" height="(\d+)"/);
      assert.equal(largeur, Number(w) * 2);
      assert.equal(hauteur, Number(h) * 2);
    });

    await t.test('mode présentation : bouton et raccourci', async () => {
      const racine = page.locator('.hf-root');
      const taillePolice = () => page.evaluate(() => {
        const t = [...document.querySelectorAll('.hf-diagramme svg text')].find(e => /^(Sécurité sociale|AMO \+ État)/.test(e.textContent));
        return t.getBoundingClientRect().height;
      });
      const avant = await taillePolice();
      assert.match(await page.locator('.hf-aide').textContent(), /P\s:\smode présentation/);
      await page.keyboard.press('p');
      await page.waitForFunction(() => document.querySelector('.hf-root').classList.contains('presentation'));
      assert.ok(!(await page.locator('.hf-entete').isVisible()), 'en-tête masqué');
      assert.ok(!(await page.getByRole('button', { name: 'ONDAM', exact: true }).isVisible()), 'réglages masqués');
      assert.ok(!(await page.locator('.hf-indicateurs').isVisible()), 'indicateurs masqués');
      await dessinAJour(page);
      const apres = await taillePolice();
      assert.ok(apres > avant * 1.2, `textes agrandis : ${avant} → ${apres}`);
      const d = await page.locator('.hf-diagramme').boundingBox();
      assert.ok(d.height > 900 * 0.7, `diagramme plein écran : ${d.height}`);
      assert.equal(await debordement(page), 0);
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !document.querySelector('.hf-root').classList.contains('presentation'));
      // bouton « Plein écran » du groupe flottant (version 0.78.0 ; entrée « Mode présentation » du menu jusqu'à la version 0.69.0)
      const bouton = page.getByRole('button', { name: 'Plein écran', exact: true });
      assert.equal(await bouton.getAttribute('aria-keyshortcuts'), 'P');
      await bouton.click();
      assert.match(await racine.getAttribute('class'), /presentation/);
      assert.ok(!(await page.locator('#hf-menu-partager').isVisible()), 'menu « Exporter » fermé en plein écran');
      assert.ok(await page.getByRole('button', { name: 'Zoom avant' }).isVisible(), 'zoom disponible en présentation');
      // deux boutons : en tête de la barre et dans le groupe flottant (même effet)
      assert.equal(await page.getByRole('button', { name: 'Quitter le plein écran' }).count(), 2);
      await page.locator('.hf-presentation').click();
      assert.doesNotMatch(await racine.getAttribute('class'), /presentation/);
      // le raccourci est sans effet dans une liste déroulante, ni dans un menu de filtre (recherche par frappe)
      await page.locator('#hf-comparer').focus();
      await page.keyboard.press('p');
      assert.doesNotMatch(await racine.getAttribute('class'), /presentation/);
      await page.locator('[data-filtre="off"] .hf-filtre-bouton').click();
      await page.keyboard.press('p');
      assert.doesNotMatch(await racine.getAttribute('class'), /presentation/);
      await page.keyboard.press('Escape');
    });

    await t.test('légende de la vue affichée', async () => {
      const legende = page.locator('.hf-legende');
      const ecarts = await page.locator('[data-noeud^="ecart_"]').count();
      if (ecarts) assert.match(await legende.textContent(), /écart de répartition/);
      else assert.doesNotMatch(await legende.textContent(), /écart de répartition/, 'symbole d’écart absent quand aucun écart n’est dessiné');
      assert.match(await legende.textContent(), /Destinations\s:/);
      assert.doesNotMatch(await legende.textContent(), /Optique médicale/);
      // détail des offreurs par le zoom (un seul cran depuis la version 0.81) : la légende suit
      await basculer(page, 'off');
      await page.locator('[data-noeud="agg_biens"]').click();
      await page.locator('[data-noeud="agg_biens"]').click();
      await page.waitForFunction(() => new URLSearchParams(location.search).get('isoler') === '1');
      await page.waitForTimeout(500);
      assert.match(await legende.textContent(), /Optique médicale/);
      await page.keyboard.press('Escape');
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !new URLSearchParams(location.search).get('entite'));
      await basculer(page, 'off');
      await page.getByRole('button', { name: 'ONDAM', exact: true }).click();
      const t = await legende.textContent();
      assert.doesNotMatch(t, /Destinations\s:|écart de répartition|Intermédiaires\s:/);
      assert.match(t, /Postes de dépenses\s:.*FIR/s);
      await page.getByRole('button', { name: 'CSBM', exact: true }).click();
    });

    await t.test('aucune requête hors origine, aucune erreur en console', () => {
      assert.deepEqual(journal.horsOrigine, []);
      assert.deepEqual(journal.erreurs, []);
    });
  } finally {
    await env.fermer();
  }
});

test('mouvement réduit respecté', { skip: SAUT, timeout: 60000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const durees = await page.evaluate(() => [
      getComputedStyle(document.querySelector('.hf-diagramme svg path')).transitionDuration,
      getComputedStyle(document.querySelector('[data-noeud]')).transitionDuration,
      getComputedStyle(document.querySelector('.hf-puce')).transitionDuration,
    ]);
    assert.deepEqual(durees, ['0s', '0s', '0s']);
    const { page: normale } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, reducedMotion: 'no-preference' });
    assert.notEqual(await normale.evaluate(() => getComputedStyle(document.querySelector('[data-noeud]')).transitionDuration), '0s');
  } finally {
    await env.fermer();
  }
});

test('mise en page : pied sous la légende, libellés sans chevauchement entre colonnes', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [w, h] of [[1440, 900], [1280, 720], [1180, 820]]) {
      await t.test(`pied et légende ne se chevauchent pas (${w} × ${h})`, async () => {
        const { page, contexte } = await ouvrir(env, { viewport: { width: w, height: h } });
        const [l, f] = await page.evaluate(() => ['.hf-consigne', '.hf-pied'].map(s => {
          const r = document.querySelector(s).getBoundingClientRect();
          return { haut: r.top, bas: r.bottom };
        }));
        assert.ok(f.haut >= l.bas - 0.5 || f.bas <= l.haut + 0.5, `légende ${l.haut}–${l.bas}, pied ${f.haut}–${f.bas}`);
        await contexte.close();
      });
    }
    for (const [w, h] of [[820, 1180], [768, 1024], [1024, 768], [1180, 820], [1440, 900]]) {
      await t.test(`libellés sans chevauchement entre colonnes (${w} × ${h})`, async () => {
        const { page, contexte } = await ouvrir(env, { viewport: { width: w, height: h }, reducedMotion: 'reduce' });
        await page.evaluate(() => document.fonts.ready);
        // année provisoire (0.81) : nom accessible « 2025, données provisoires »
        const puce = nom => /^\d{4}$/.test(String(nom)) ? page.getByRole('button', { name: new RegExp(`^${nom}(, données provisoires)?$`) }) : page.getByRole('button', { name: nom, exact: true });
        const fautes = [];
        for (const vue of [['CSBM'], ['Financeurs', 'Offreurs de soins', 'Destinations'], ['ONDAM'], ['DCSi']]) {
          for (const b of vue) await (DETAIL[b] ? basculer(page, DETAIL[b]) : puce(b).click());
          await page.mouse.move(1, 1);
          for (const x of await chevauchementsLibelles(page)) fautes.push(`${vue.join('+')} : ${x}`);
          await reinitialiser(page);
        }
        assert.deepEqual(fautes, []);
        await contexte.close();
      });
    }
  } finally {
    await env.fermer();
  }
});

// Page d'arrivée : trois niveaux de commandes (toujours visibles ; volet replié ;
// menu « Partager »), le diagramme dans la hauteur restante de la fenêtre.
test('page d’arrivée : un seul écran, volet replié, étiquettes, menu, légende, alignements', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [w, h] of [[1512, 760], [1280, 720], [1440, 900]]) {
      await t.test(`tout tient sans défilement (${w} × ${h})`, async () => {
        const { page, contexte } = await ouvrir(env, { volet: 'replie', viewport: { width: w, height: h } });
        const m = await page.evaluate(() => {
          const r = document.querySelector('.hf-root');
          return {
            defile: r.scrollHeight - r.clientHeight, pied: document.querySelector('.hf-pied').getBoundingClientRect().bottom, hauteur: innerHeight,
            diagramme: document.querySelector('.hf-diagramme').getBoundingClientRect().height,
            commandes: [...document.querySelectorAll('button, select, input')].filter(e => e.offsetParent !== null).length,
          };
        });
        assert.equal(m.defile, 0, 'aucun défilement vertical');
        assert.ok(m.pied <= m.hauteur + 0.5, `pied dans la fenêtre (${m.pied} ; ${m.hauteur})`);
        assert.ok(m.diagramme >= 400, `hauteur du diagramme ${m.diagramme}`);
        assert.equal(await debordement(page), 0);
        // 22 commandes jusqu'à la version 0.46.0, plus les six boutons « i » des tuiles du bandeau
        // (fenêtres explicatives, décision de l'auteur du 11 décembre 2026, version 0.47.0)
        // 29 depuis la version 0.69.0 (boutons « Démo » et « Thèmes » à la place de « Parcours » ; « Vidéo » en ajoutera un) ;
        // 35 depuis la version 0.70.0 : volets « Affichage » et « Filtres » remplacés par trois menus de filtres
        // toujours visibles, trois couleurs, « Éditorial » et trois titres de colonnes-bascules
        // 36 depuis la version 0.71.0 : « Légende » et « Sources » (bande de consigne) à la place de « Légende et sources »,
        // « Télécharger » et « Partager » à la place d'« Exporter » ; les en-têtes des colonnes optionnelles, masqués, ne comptent plus
        // 37 depuis la version 0.72.0 : lien « Pourquoi 3 agrégats ? »
        // 38 depuis la version 0.73.1 : bouton « Vidéo de présentation » (quand une vidéo est déclarée)
        // 40 depuis la version 0.75.0 : case « Professions » et son bouton « i »
        // 42 depuis la version 0.78.0 : case « Établissements » et son bouton « i » ; 43 avec « En savoir plus »
        // (sous-titre du périmètre, design des rangées)
        // 44 depuis la version 0.83 : un « i » après chaque titre du bandeau (demande de l'auteur), et plus dans la
        // bande du sous-titre ; bouton « Cartes »
        // 45 depuis la version 0.88 : icône du mode éditeur, au pied (demande de l'auteur)
        // 46 depuis la version 0.90 : la case « Établissements » ouvre un périmètre
        // version 0.93 : la fiabilité des chiffres est dans le panneau « Sources », sans bouton propre
        assert.ok(m.commandes <= (videoDisponible() ? 46 : 45), `${m.commandes} commandes visibles à l’arrivée`);
        await contexte.close();
      });
    }

    // vue isolée d'un type d'établissement détaillé (niveau 2), bandeau unique
    for (const [w, h] of [[1512, 760], [1280, 720], [390, 844]]) {
      await t.test(`vue isolée détaillée : ${w > 1100 ? 'sans défilement' : 'sans débordement'} (${w} × ${h})`, async () => {
        const { page, contexte } = await ouvrir(env, { volet: 'replie', viewport: { width: w, height: h } });
        await page.goto(env.adresse + '?entite=ch&isoler=1&detailler=1');
        await page.waitForSelector('[data-noeud="ch_moins_20"]');
        await dessinAJour(page);
        const m = await page.evaluate(() => {
          const r = document.querySelector('.hf-root');
          return {
            defile: r.scrollHeight - r.clientHeight, pied: document.querySelector('.hf-pied').getBoundingClientRect().bottom, hauteur: innerHeight,
            diagramme: document.querySelector('.hf-diagramme').getBoundingClientRect().height, bandeaux: document.querySelectorAll('.hf-bandeau').length,
          };
        });
        assert.equal(m.bandeaux, 1, 'un seul bandeau');
        assert.equal(await debordement(page), 0);
        if (w > 1100) {
          assert.equal(m.defile, 0, 'aucun défilement vertical');
          assert.ok(m.pied <= m.hauteur + 0.5, `pied dans la fenêtre (${m.pied} ; ${m.hauteur})`);
          assert.ok(m.diagramme >= 380, `hauteur du diagramme ${m.diagramme}`);
        }
        await contexte.close();
      });
    }

    const { page, journal } = await ouvrir(env, { volet: 'replie', viewport: { width: 1440, height: 900 } });
    const parametres = () => new URL(page.url()).searchParams;
    // année provisoire (0.81) : nom accessible « 2025, données provisoires »
    const visible = nom => page.getByRole('button', { name: /^\d{4}$/.test(nom) ? new RegExp(`^${nom}(, données provisoires)?$`) : nom, exact: !/^\d{4}$/.test(nom) }).isVisible();

    await t.test('toujours visibles : périmètre, année, Explorer, Démo, filtres, couleurs', async () => {
      for (const nom of ['CSBM', 'ONDAM', 'DCSi', String(DEF), 'Démo', 'Explorer', 'Thèmes', 'Cartographie de l’offre', 'Télécharger', 'Partager', 'Plein écran', 'Style : Sobre', 'Masquer les commandes', 'Zoom avant', 'Zoom arrière', 'Recentrer le diagramme']) assert.ok(await visible(nom), nom);
      assert.ok(await page.locator('.hf-section-titre', { hasText: 'Filtrer' }).isVisible(), 'intitulé Filtrer');
      // version 0.78.0 : « Apparence » et « Diffuser » nomment leur groupe pour les lecteurs d'écran
      assert.equal(await page.getByRole('group', { name: 'Apparence' }).count(), 1, 'groupe Apparence');
      assert.equal(await page.getByRole('group', { name: 'Diffuser' }).count(), 1, 'groupe Diffuser');
      for (const nom of ['Retirer les filtres', 'Tout réinitialiser', 'Diagramme', 'Tableau']) assert.equal(await page.getByRole('button', { name: nom, exact: true }).count(), 0, nom + ' : retiré');
      // bouton en tête du groupe de zoom : masque et affiche la barre d'outils
      const barre = page.getByRole('button', { name: 'Masquer les commandes' });
      assert.equal(await barre.getAttribute('aria-expanded'), 'true');
      await barre.click();
      assert.ok(await page.locator('#hf-barre-outils').isHidden(), 'barre masquée');
      const afficher = page.getByRole('button', { name: 'Afficher les commandes' });
      assert.equal(await afficher.getAttribute('aria-expanded'), 'false');
      await afficher.click();
      assert.ok(await page.locator('#hf-barre-outils').isVisible(), 'barre affichée');
      assert.ok(await page.locator('[data-filtre="flux"] .hf-filtre-bouton').isVisible(), 'menu « Flux »');
      for (const cle of ['fin', 'off', 'dest']) assert.ok(await page.locator(`[data-filtre="${cle}"] .hf-filtre-bouton`).isVisible(), cle);
      assert.ok(!(await visible('Copier le lien')), 'menu « Partager » replié');
      assert.equal(await page.getByLabel('Profession', { exact: true }).count(), 0, 'plus de menu « Profession »');
      assert.equal(await page.getByRole('button', { name: /^Affichage/ }).count(), 0, 'plus de volet « Affichage »');
      // le périmètre se choisit sur sa case : toute la case est cliquable
      const case_ = page.locator('.hf-indicateur.choix', { hasText: 'ONDAM' });
      const r = await case_.boundingBox();
      await page.mouse.click(r.x + r.width - 8, r.y + r.height - 8);
      assert.equal(parametres().get('perimetre'), 'ondam');
      assert.match(await case_.getAttribute('class'), /actif/);
      assert.equal(await page.getByRole('button', { name: 'ONDAM', exact: true }).getAttribute('aria-pressed'), 'true');
      assert.match(await page.locator('[data-filtre="off"] .hf-filtre-titre').textContent(), /Postes/, 'menu « Postes » hors CSBM');
      await page.getByRole('button', { name: 'CSBM', exact: true }).click();
      // menu : clavier (flèches, recherche par frappe, Entrée, Échap)
      const bouton = page.locator('[data-filtre="off"] .hf-filtre-bouton');
      await bouton.focus();
      await page.keyboard.press('Enter');
      const liste = page.getByRole('listbox', { name: 'Offreurs de soins' });
      await liste.waitFor();
      await page.keyboard.type('pharm');
      assert.match(await page.locator('#' + await liste.getAttribute('aria-activedescendant')).textContent(), /^Pharmacies/);
      await page.keyboard.press('Enter');
      assert.equal(parametres().get('offreur'), 'agg_pharma');
      assert.equal(await page.evaluate(() => document.activeElement.classList.contains('hf-filtre-bouton')), true, 'le focus revient au menu');
      await page.keyboard.press('Enter');
      await liste.waitFor();
      await page.keyboard.press('Escape');
      assert.equal(await liste.count(), 0, 'Échap referme le menu');
      await page.getByRole('button', { name: /^Retirer le filtre Offreurs de soins/ }).first().click();
      assert.equal(parametres().get('offreur'), null);
    });

    await t.test('filtres actifs : affichés dans leur menu, retirés d’un clic ; anciennes adresses', async () => {
      await page.goto(env.adresse + '?financeur=menages&destination=salaires&comparer=2021&couleurs=aval');
      await page.waitForSelector('[data-noeud]');
      const valeurs = async () => (await page.locator('.hf-section-filtrer .hf-filtre-valeur').allTextContents()).map(x => x.trim());
      assert.deepEqual(await valeurs(), ['Ménages', 'Tous', 'Salaires'], 'libellés courts (version 0.72.0)');
      assert.equal(parametres().get('destination'), 'agg_salaires', 'ancienne adresse : famille de destinations');
      assert.equal(await page.locator('#hf-comparer').inputValue(), '2021');
      // version 0.80.0 (revue d'ergonomie, B1) : le montant de la vue filtrée dans la barre d'outils, à droite
      // des menus ; chaque menu a sa croix (les puces ne reviennent que commandes masquées)
      assert.match(await page.locator('.hf-outils .hf-filtre-resume').textContent(), /Vue filtrée.*Md€.*% de la CSBM/s);
      assert.equal(await page.locator('.hf-puce-filtre').count(), 0);
      await page.locator('[data-filtre="fin"] .hf-filtre-retirer').click();
      assert.equal(parametres().get('financeur'), null);
      assert.equal(parametres().get('destination'), 'agg_salaires');
      await page.locator('#hf-comparer').selectOption('');
      assert.equal(parametres().get('comparer'), null);
      await page.locator('[data-filtre="dest"] .hf-filtre-retirer').click();
      assert.equal(await page.locator('.hf-filtre').count(), 0, 'plus de vue filtrée');
      await page.goto(env.adresse + '?profession=medecins');
      await page.waitForSelector('[data-noeud]');
      assert.equal(parametres().get('offreur'), 'agg_med', 'ancienne adresse : profession');
      assert.deepEqual(await valeurs(), ['Tous', 'Médecins libéraux', 'Tous']);
      await reinitialiser(page);
      assert.equal(page.url(), env.adresse);
    });

    await t.test('menus « Télécharger » et « Partager » : ouverture, Échap, clic en dehors', async () => {
      const telecharger = page.getByRole('button', { name: 'Télécharger', exact: true });
      await telecharger.click();
      for (const nom of ['Image SVG', 'Image PNG', 'Données de la vue en CSV', 'Classeur Excel de la vue', 'Jeu de données complet en JSON', 'Imprimer la vue']) assert.ok(await visible(nom), nom);
      const menu = page.getByRole('button', { name: 'Partager', exact: true });
      assert.equal(await menu.getAttribute('aria-expanded'), 'false');
      await menu.click();
      assert.equal(await menu.getAttribute('aria-expanded'), 'true');
      assert.equal(await telecharger.getAttribute('aria-expanded'), 'false', 'un seul menu ouvert');
      for (const nom of ['Voir le tableau des flux', 'Copier le lien', 'Copier le code d’intégration']) assert.ok(await visible(nom), nom);
      assert.equal(await page.getByRole('button', { name: 'Mode présentation' }).count(), 0, 'le plein écran est un bouton de la barre');
      await page.keyboard.press('Escape');
      assert.equal(await menu.getAttribute('aria-expanded'), 'false');
      assert.ok(!(await visible('Copier le lien')));
      await menu.click();
      const d = await page.locator('.hf-diagramme').boundingBox();
      await page.mouse.click(d.x + 4, d.y + d.height - 4);
      assert.equal(await menu.getAttribute('aria-expanded'), 'false', 'refermé par un clic en dehors');
    });

    await t.test('bande de consigne : « Légende » et « Sources », panneaux séparés, Échap et clic en dehors', async () => {
      // version 0.71.0 : consigne de lecture, sans mention de la couleur des flux ; plus de bandeau « Légende et sources » au pied
      assert.match(await page.locator('.hf-consigne-texte').textContent(), /Lire de gauche à droite.*qui paie → qui soigne → à quoi sert l’argent/);
      assert.doesNotMatch(await page.locator('.hf-consigne-texte').textContent(), /couleur/i);
      assert.equal(await page.locator('.hf-legende:visible').count(), 0);
      const legende = page.locator('[data-bande="legende"]'), sources = page.locator('[data-bande="sources"]');
      assert.equal(await legende.getAttribute('aria-expanded'), 'false');
      await legende.click();
      assert.equal(await legende.getAttribute('aria-expanded'), 'true');
      const pl = page.locator('#hf-panneau-legende');
      for (const t of ['Officiel', 'Calculé', 'Estimé', 'Non contrôlé']) assert.ok(await pl.locator('.hf-statut', { hasText: t }).isVisible(), t);
      assert.ok(await pl.locator('.hachures').first().isVisible(), 'hachures des estimations');
      assert.ok(await pl.locator('.section-titre', { hasText: 'Destinations' }).isVisible());
      // un seul panneau à la fois
      await sources.click();
      assert.equal(await legende.getAttribute('aria-expanded'), 'false');
      const ps = page.locator('#hf-panneau-sources');
      assert.match(await ps.textContent(), /DREES/);
      assert.equal(await ps.locator('a[href="sources-et-methodes.html#onglet-csbm"]').count(), 1);
      assert.ok(await ps.locator('[data-hypothese]').first().isVisible());
      // Échap referme et rend le focus au bouton
      await page.keyboard.press('Escape');
      assert.equal(await sources.getAttribute('aria-expanded'), 'false');
      assert.equal(await page.evaluate(() => document.activeElement.dataset.bande), 'sources');
      // clic en dehors : refermé, sans remonter d'un cran
      await legende.click();
      const d = await page.locator('.hf-diagramme').boundingBox();
      await page.mouse.click(d.x + 4, d.y + d.height - 4);
      assert.equal(await legende.getAttribute('aria-expanded'), 'false');
    });

    await t.test('alignements : diagramme sur la marge de la page, titres de colonnes sur leurs nœuds', async () => {
      // le diagramme est redessiné à la taille de sa zone (après le repli de la légende)
      await dessinAJour(page);
      const m = await page.evaluate(() => {
        const g = s => document.querySelector(s).getBoundingClientRect().left;
        const svg = document.querySelector('.hf-diagramme svg');
        const titres = [...svg.querySelectorAll('text[letter-spacing]')].map(t => ({ texte: t.textContent.replace(/\s[\u203a\u2304]$/, '').replace(/^PAIEMENT$/, 'MODES DE FINANCEMENT'), x: t.getBoundingClientRect().left }));
        const colonnes = [0, 1, 2, 3].map(c => Math.min(...[...svg.querySelectorAll(`[data-noeud][data-col="${c}"] rect`)].map(r => r.getBoundingClientRect().left)));
        // début du texte de la bande (consigne, ou fil d'Ariane à sa place, version 0.80.0)
        const bande = [...document.querySelectorAll('.hf-consigne-texte, .hf-bandes > .hf-bandeau-vue')].find(e => e.offsetParent);
        const debutBande = bande.getBoundingClientRect().left + parseFloat(getComputedStyle(bande).paddingLeft);
        return { titre: g('.hf-entete h1'), outils: g('.hf-section-filtrer'), legende: debutBande, pied: g('.hf-pied .signature'), choix: g('.hf-choix'), titres, colonnes };
      });
      for (const k of ['outils', 'legende', 'pied', 'choix']) assert.ok(Math.abs(m[k] - m.titre) <= 0.5, `${k} : ${m[k]} ; titre : ${m.titre}`);
      assert.ok(Math.abs(m.colonnes[0] - m.titre) <= 1, `premier nœud : ${m.colonnes[0]} ; titre de la page : ${m.titre}`);
      // titres fixes sur leurs nœuds ; en-têtes des colonnes optionnelles (grisés à l'arrivée) entre deux colonnes
      // titres-bascules (version 0.70.0) ; en-têtes des colonnes optionnelles masqués à l'arrivée (version 0.71.0)
      assert.deepEqual(m.titres.map(x => x.texte).sort(), ['DESTINATIONS', 'FINANCEURS', 'OFFREURS DE SOINS']);
      const [fin, off, dest] = ['FINANCEURS', 'OFFREURS DE SOINS', 'DESTINATIONS'].map(t => m.titres.find(x => x.texte === t));
      for (const [x, c] of [[fin, 0], [off, 1], [dest, 3]]) assert.ok(Math.abs(x.x - m.colonnes[c]) <= 1.5, `${x.texte} : ${x.x} ; nœuds : ${m.colonnes[c]}`);
    });

    await t.test('diagramme réduit (volet déplié et vue filtrée, téléphone) : même marge que la page, sans défilement à l’ordinateur', async () => {
      for (const [w, h] of [[1512, 760], [390, 844]]) {
        const { page: p, contexte } = await ouvrir(env, { viewport: { width: w, height: h } });
        await p.goto(env.adresse + '?financeur=menages');
        await p.waitForSelector('[data-noeud]');
        await voletsDeplies(p);
        await dessinAJour(p);
        assert.ok(await p.evaluate(() => document.querySelector('.hf-diagramme svg').viewBox.baseVal.width > document.querySelector('.hf-diagramme').getBoundingClientRect().width + 1), 'dessin réduit');
        const m = await p.evaluate(() => {
          const r = document.querySelector('.hf-root');
          return {
            defile: r.scrollHeight - r.clientHeight, titre: document.querySelector('.hf-entete h1').getBoundingClientRect().left,
            noeud: Math.min(...[...document.querySelectorAll('.hf-diagramme [data-noeud][data-col="0"] rect')].map(x => x.getBoundingClientRect().left)),
          };
        });
        assert.ok(Math.abs(m.noeud - m.titre) <= 1, `${w} px, premier nœud : ${m.noeud} ; titre de la page : ${m.titre}`);
        if (w > 1100) assert.equal(m.defile, 0, 'aucun défilement vertical, volet déplié');
        await contexte.close();
      }
    });

    await t.test('aide : gestes et raccourcis', async () => {
      await page.getByRole('button', { name: /^Aide/ }).click();
      const fenetre = page.getByRole('dialog');
      await fenetre.waitFor();
      assert.match(await fenetre.textContent(), /Molette ou deux doigts.*mode présentation/s);
      await page.keyboard.press('Escape');
      await fenetre.waitFor({ state: 'detached' });
    });

    await t.test('aucune requête hors origine, aucune erreur en console', () => {
      assert.deepEqual(journal.horsOrigine, []);
      assert.deepEqual(journal.erreurs, []);
    });
  } finally {
    await env.fermer();
  }
});
