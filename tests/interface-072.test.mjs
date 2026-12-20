// Version 0.72.0 : bandeau en trois groupes et lien « Pourquoi 3 agrégats ? » ;
// fenêtre « i » unique à onglets regroupés ; en-tête de la fiche figé (onglets compris) ; pied fixe de la
// bulle de lecture (Démo, Thématiques) ; titre du site.

import test from 'node:test';
import assert from 'node:assert/strict';
import { SAUT, demarrer, ouvrir, debordement } from './navigateur.mjs';

// version 0.80.0 : « Établissements », indicateur clé, après les importations
const ONGLETS = ['agregats', 'csbm', 'ondam', 'dcsi', 'pathologies', 'professions', 'reste_a_charge', 'importations', 'etablissements'];

test('bandeau en groupes, fenêtre « i » à onglets regroupés, « Pourquoi 3 agrégats ? », titre du site, à l’ordinateur et au téléphone', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      const { page, journal, contexte } = await ouvrir(env, { viewport: { width: w, height: h }, volet: 'replie' });
      await page.goto(env.adresse);
      await page.waitForSelector('[data-noeud]');
      // titre : forme longue dans l'en-tête, forme courte dans l'onglet du navigateur
      assert.match(await page.locator('.hf-entete h1').textContent(), /^Les flux financiers du système de santé français\s: d’où vient l’argent, et où va-t-il\s\?$/);
      assert.equal(await page.title(), 'Les flux financiers du système de santé français');
      // quatre groupes intitulés (« Par métier », version 0.75.0) ; la tuile Pathologies seule dans « Par finalités »
      assert.deepEqual(await page.locator('.hf-famille-intitule').evaluateAll(l => l.map(x => x.textContent.replace(/\s+/g, ' ').trim())),
        ['Par agrégats de dépenses · Pourquoi 3 agrégats ?', 'Par finalités', 'Par métier', 'Autres indicateurs clés']);
      assert.equal(await page.locator('.hf-famille.finalites .hf-indicateur').count(), 1);
      // version 0.80.0 : « Par métier », Professionnels seul ; « Établissements » parmi les indicateurs clés
      assert.equal(await page.locator('.hf-famille.metiers .hf-indicateur').count(), 1);
      assert.equal(await page.locator('.hf-famille.indicateurs .hf-indicateur').count(), 3);
      assert.equal(await page.locator('.hf-bande-agregats').count(), 0, 'plus de bande');
      // lien « Pourquoi 3 agrégats ? » : ouvre la fenêtre sur l'onglet du même nom
      const bande = page.locator('.hf-pourquoi');
      await bande.click();
      const fenetre = page.getByRole('dialog');
      await fenetre.waitFor();
      assert.equal(new URL(page.url()).searchParams.get('panneau'), 'info-agregats');
      const onglets = fenetre.getByRole('tablist', { name: 'Indicateurs du bandeau' }).getByRole('tab');
      assert.deepEqual(await onglets.evaluateAll(l => l.map(x => x.dataset.infoOnglet)), ONGLETS);
      assert.equal(await fenetre.locator('[data-info-onglet="agregats"]').getAttribute('aria-selected'), 'true');
      assert.match(await fenetre.locator('[data-info-onglet="agregats"]').textContent(), /^Pourquoi 3 agrégats\s\?$/);
      assert.equal((await fenetre.locator('.nature').first().textContent()).trim(), 'Par agrégats de dépenses', 'surtitre : sans répéter l’onglet');
      // onglets regroupés : trois filets, entre DCSi et Pathologies, entre Pathologies et Professions
      // (groupe « Par métier », version 0.75.0), et entre Professions et Reste à charge
      const ordre = await fenetre.locator('.hf-info-onglets > *').evaluateAll(l => l.map(x => x.dataset.infoOnglet || '|'));
      assert.deepEqual(ordre, ['agregats', 'csbm', 'ondam', 'dcsi', '|', 'pathologies', '|', 'professions', '|', 'reste_a_charge', 'importations', 'etablissements']);
      // version 0.81 : « Pourquoi 3 agrégats ? » en rubriques (Explication, Recouvrement, Sources) ; le schéma dans « Recouvrement »
      assert.equal(await fenetre.locator('#hf-info-panneau').getAttribute('data-rubrique'), 'explication');
      await fenetre.locator('[data-info-rubrique="recouvrement"]').click();
      assert.ok(await fenetre.locator('#hf-info-panneau .g-libelle, #hf-info-panneau svg').first().isVisible(), 'schéma d’emboîtement');
      // flèche droite : onglet suivant, sans fermer, le focus suit
      await fenetre.locator('[data-info-onglet="agregats"]').focus();
      await page.keyboard.press('ArrowRight');
      await page.waitForFunction(() => new URLSearchParams(location.search).get('panneau') === 'info-csbm');
      assert.equal(await page.evaluate(() => document.activeElement.dataset.infoOnglet), 'csbm');
      // version 0.79.0 : le panneau est celui de la rubrique (« Définition » à l'ouverture)
      assert.equal(await fenetre.locator('#hf-info-panneau').getAttribute('aria-labelledby'), 'hf-info-rubrique-definition');
      // le schéma des trois agrégats n'est plus dans l'onglet d'une tuile ; la courbe est dans « Évolution et contexte »
      await fenetre.locator('[data-info-rubrique="evolution"]').click();
      assert.equal(await fenetre.locator('[data-evolution-agregat="csbm"]').count(), 1);
      await fenetre.locator('[data-info-onglet="csbm"]').focus();
      await page.keyboard.press('End');
      await page.waitForFunction(() => new URLSearchParams(location.search).get('panneau') === 'info-etablissements'); // dernier onglet (version 0.80.0)
      if (w < 768) {
        const r = await fenetre.boundingBox();
        assert.ok(r.width >= w - 1, 'plein écran au téléphone');
      }
      assert.equal(await debordement(page), 0);
      // Échap ferme et rend le focus au déclencheur
      await page.keyboard.press('Escape');
      await fenetre.waitFor({ state: 'detached' });
      await page.waitForFunction(() => document.activeElement && document.activeElement.classList.contains('hf-pourquoi'));
      // le « i » de la bande du sous-titre ouvre l'onglet du périmètre choisi, sur « Définition » (version 0.79.0)
      await page.locator('.hf-sous-titre-info').click();
      await page.getByRole('dialog').waitFor();
      assert.equal(await page.locator('[data-info-onglet="csbm"]').getAttribute('aria-selected'), 'true');
      assert.equal(await page.locator('[data-info-rubrique="definition"]').getAttribute('aria-selected'), 'true');
      await page.keyboard.press('Escape');
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    }
  } finally { await env.fermer(); }
});

test('fiche : en-tête et onglets figés, seul le contenu défile ; bulle de lecture : pied fixe', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      const { page, contexte } = await ouvrir(env, { viewport: { width: w, height: h }, volet: 'replie' });
      await page.goto(env.adresse + '?entite=agg_med');
      const panneau = page.locator('#hf-panneau-fiche');
      await panneau.waitFor();
      const deplier = page.locator('.hf-deplier[aria-expanded="false"]');
      if (await deplier.count() && await deplier.isVisible()) await deplier.click();
      const avant = await page.locator('.hf-fiche-onglets').boundingBox();
      await panneau.evaluate(e => { e.scrollTop = 500; });
      await page.waitForTimeout(200);
      assert.ok(await panneau.evaluate(e => e.scrollTop) > 0, 'la fiche défile');
      const apres = await page.locator('.hf-fiche-onglets').boundingBox();
      assert.ok(Math.abs(apres.y - avant.y) < 1, `${w} px : onglets figés (${avant.y} → ${apres.y})`);
      assert.ok(await page.locator('#hf-fiche-titre').isVisible(), 'nom de la fiche toujours visible');
      // en-tête compact au téléphone : il laisse au contenu au moins la moitié du panneau
      const tete = await page.locator('#hf-panneau-fiche .tete').boundingBox(), p = await panneau.boundingBox();
      assert.ok(tete.height <= p.height / 2, `${w} px : en-tête ${tete.height} px sur ${p.height}`);
      // bulle de la démo : le pied reste au même endroit d'une étape à l'autre, même au texte le plus long
      const pieds = [];
      // étapes 8 (texte le plus long), 1 (court), 3 (fiche ouverte et bandeau au-dessus du diagramme) : la bulle
      // est ancrée en bas (choix de l'auteur, 0.72.0), son pied ne bouge pas
      for (const e of [8, 1, 3]) {
        await page.goto(env.adresse + '?demo=' + e);
        await page.locator('.hf-carte-parcours .hf-carte-actions').waitFor();
        await page.waitForTimeout(400);
        const a = await page.locator('.hf-carte-parcours .hf-carte-actions').boundingBox();
        assert.ok(a.y + a.height <= h + 0.5, `${w} px, étape ${e} : pied visible`);
        assert.ok(await page.getByRole('button', { name: /Précédent/ }).isVisible() && await page.getByRole('button', { name: /Suivant|Terminer/ }).isVisible());
        pieds.push(a.y + a.height);
      }
      assert.ok(pieds.every(x => Math.abs(x - pieds[0]) < 1), `${w} px : pied fixe (${pieds})`);
      await contexte.close();
    }
  } finally { await env.fermer(); }
});

test('panneau Légende : aucun élément ne dépasse, avec et sans comparaison ; bulle de la démo plafonnée à 40 % avec une fiche', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [w, h] of [[1440, 900], [1024, 800], [390, 844]]) {
      const { page, journal, contexte } = await ouvrir(env, { viewport: { width: w, height: h }, volet: 'replie' });
      for (const q of ['', '?annee=2025&comparer=2021', '?annee=2025&comparer=2021&reference=filtre&financeur=amc&offreur=agg_med']) {
        await page.goto(env.adresse + q);
        await page.waitForSelector('[data-noeud]');
        await page.locator('.hf-bande-bouton[data-bande="legende"]').click();
        await page.locator('#hf-panneau-legende').waitFor();
        const hors = await page.evaluate(() => {
          const pan = document.querySelector('#hf-panneau-legende'), P = pan.getBoundingClientRect(), out = [];
          if (pan.scrollWidth > pan.clientWidth + 1) out.push('défilement horizontal');
          for (const el of pan.querySelectorAll('*')) {
            const R = el.getBoundingClientRect();
            if (!R.width || el.closest('.hf-invisible')) continue;
            if (R.right > P.right + 0.5 || R.left < P.left - 0.5 || R.right > innerWidth) out.push(`${el.className || el.tagName} « ${el.textContent.slice(0, 30)} »`);
          }
          return out;
        });
        assert.deepEqual(hors, [], `${w} px ${q || 'sans comparaison'}`);
        if (q) assert.equal(await page.locator('#hf-panneau-legende .hf-echelle-case').count(), 7, 'échelle entière');
      }
      if (w > 1100) {
        // étape 3 : fiche ouverte ; la bulle ne prend pas plus de 40 % de la colonne
        await page.goto(env.adresse + '?demo=3');
        await page.locator('.hf-cote.double .hf-carte-parcours').waitFor();
        const [c, col] = [await page.locator('.hf-carte-parcours').boundingBox(), await page.locator('.hf-cote').boundingBox()];
        assert.ok(c.height <= 0.4 * col.height + 1, `bulle ${c.height} px sur ${col.height}`);
        assert.ok(Math.abs(c.y + c.height - (col.y + col.height)) < 2, 'bulle en bas de la colonne');
      }
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    }
  } finally { await env.fermer(); }
});

test('commandes masquées : bandeau et barre d’outils repliés, contexte de la vue, adresse', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal, contexte } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
    await page.goto(env.adresse + '?annee=2025&comparer=2021&entite=agg_med&isoler=1');
    await page.waitForSelector('.hf-comparaison');
    const haut = async () => (await page.locator('.hf-diagramme').boundingBox()).height;
    const avant = await haut();
    const bouton = page.locator('.hf-bascule-barre');
    assert.equal(await bouton.getAttribute('aria-label'), 'Masquer les commandes');
    await bouton.click();
    await page.waitForFunction(() => /commandes=masquees/.test(location.search));
    assert.equal(await bouton.getAttribute('aria-label'), 'Afficher les commandes');
    assert.equal(await bouton.getAttribute('title'), 'Afficher les commandes');
    // masqués : tuiles et barre d'outils ; visibles : titre et boutons, comparaison, fil d'Ariane (à la place
    // de la consigne, version 0.80.0), boutons de la bande
    assert.equal(await page.locator('.hf-indicateurs').count(), 0);
    assert.ok(!(await page.locator('.hf-outils').isVisible()));
    for (const s of ['.hf-entete h1', '.hf-entete >> text=Démo', '.hf-comparaison', '.hf-ariane', '[data-bande="legende"]']) assert.ok(await page.locator(s).first().isVisible(), s);
    // contexte en tête du fil d'Ariane
    assert.equal(await page.locator('.hf-bandeau-vue .hf-contexte-vue').textContent(), 'CSBM 2025 comparée à 2021');
    await page.waitForTimeout(400);
    const apres = await haut();
    assert.ok(apres > avant + 100, `hauteur gagnée : ${avant} → ${apres}`);
    // sans fil d'Ariane : le contexte passe dans la consigne ; l'adresse garde le choix
    await page.goto(env.adresse + '?perimetre=ondam&commandes=masquees');
    await page.waitForSelector('[data-noeud]');
    assert.equal(await page.locator('.hf-consigne .hf-contexte-vue').textContent(), 'ONDAM 2025');
    assert.equal(await page.locator('.hf-indicateurs').count(), 0);
    await page.locator('.hf-bascule-barre').click();
    await page.waitForFunction(() => !/commandes=/.test(location.search));
    assert.equal(await page.locator('.hf-indicateurs').count(), 1);
    assert.equal(await page.locator('.hf-contexte-vue').count(), 0);
    assert.deepEqual(journal.erreurs, []);
    await contexte.close();
  } finally { await env.fermer(); }
});

test('plein écran : le bouton ☰ affiche puis masque les commandes sans quitter le plein écran (version 0.72.2)', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal, contexte } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
    await page.goto(env.adresse + '?comparer=2021&commandes=masquees');
    await page.waitForSelector('[data-noeud]');
    await page.locator('.hf-bascule-barre').click(); // hors plein écran : les commandes reviennent
    await page.locator('.hf-plein-ecran').click();
    await page.waitForFunction(() => document.querySelector('.hf-root').classList.contains('presentation'));
    const bouton = page.locator('.hf-bascule-barre');
    assert.ok(await bouton.isVisible(), 'bouton présent en plein écran');
    assert.equal(await bouton.getAttribute('aria-label'), 'Afficher les commandes', 'commandes masquées par défaut');
    assert.equal(await page.locator('.hf-indicateurs').isVisible(), false);
    const haut = async () => (await page.locator('.hf-diagramme').boundingBox()).height;
    const plein = await haut();
    await bouton.focus();
    await page.keyboard.press('Enter');
    await page.locator('.hf-indicateurs').waitFor({ state: 'visible' });
    assert.ok(await page.locator('.hf-section-filtrer').isVisible() && await page.locator('#hf-comparer').isVisible(), 'barre d’outils, année et comparaison');
    assert.equal(await bouton.getAttribute('aria-label'), 'Masquer les commandes');
    assert.equal(await bouton.getAttribute('aria-expanded'), 'true');
    assert.ok(await page.evaluate(() => document.activeElement.classList.contains('hf-bascule-barre')), 'le focus reste sur le bouton');
    assert.ok(await page.evaluate(() => document.querySelector('.hf-root').classList.contains('presentation')), 'toujours en plein écran');
    assert.ok(await haut() < plein - 50, 'commandes au-dessus du dessin');
    // une vue changée depuis ces commandes s'applique
    await page.locator('.hf-famille.agregats .hf-choix', { hasText: 'ONDAM' }).click();
    await page.waitForFunction(() => new URLSearchParams(location.search).get('perimetre') === 'ondam');
    assert.ok(await page.evaluate(() => document.querySelector('.hf-root').classList.contains('presentation')));
    // second clic : masquées de nouveau, le dessin reprend sa hauteur ; l'adresse ne change pas
    const avecCommandes = await haut();
    await bouton.click();
    await page.locator('.hf-indicateurs').waitFor({ state: 'hidden' });
    assert.ok(await haut() > avecCommandes + 50, 'le dessin reprend la hauteur des commandes');
    assert.doesNotMatch(page.url(), /commandes=/);
    // Échap quitte le plein écran
    await page.keyboard.press('Escape');
    await page.waitForFunction(() => !document.querySelector('.hf-root').classList.contains('presentation'));
    assert.ok(await page.locator('.hf-indicateurs').isVisible());
    assert.deepEqual(journal.erreurs, []);
    await contexte.close();
  } finally { await env.fermer(); }
});

test('aucune vignette au survol ni au focus d’un bloc ; flux mis en avant ; nom accessible gardé (version 0.74.1)', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal, contexte } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
    for (const q of ['', '?comparer=2021', '?perimetre=pathologies']) {
      await page.goto(env.adresse + q);
      await page.waitForSelector('[data-noeud]');
      const id = await page.locator('[data-noeud]').nth(1).getAttribute('data-noeud');
      const bloc = page.locator(`[data-noeud="${id}"]`);
      const opacites = () => page.$$eval('.hf-diagramme svg path[stroke-opacity]', ps => ps.map(p => +p.getAttribute('stroke-opacity')));
      await bloc.hover();
      await page.waitForTimeout(200);
      assert.equal(await page.locator('.hf-infobulle, .hf-scene .hf-courbe').count(), 0, `${q} : aucune vignette au survol`);
      assert.ok((await opacites()).some(o => o >= 0.9), `${q} : flux du bloc mis en avant`);
      assert.match(await bloc.getAttribute('aria-label'), /:\s.+(Md€|M€).+%/, 'nom accessible : montant et part');
      await page.mouse.move(2, 2);
      await bloc.focus();
      await page.waitForTimeout(150);
      assert.equal(await page.locator('.hf-infobulle').count(), 0, `${q} : aucune vignette au focus`);
    }
    assert.deepEqual(journal.erreurs, []);
    await contexte.close();
  } finally { await env.fermer(); }
});
