// Test de fumée dans un vrai navigateur (Playwright + Chromium), si disponibles :
// la page se charge depuis un serveur local, ne fait aucune requête hors de son
// origine, n'écrit aucune erreur en console, et chaque réglage et interaction
// de l'inventaire (§ 3) fonctionne.
//
// Playwright n'est pas une dépendance du dépôt : le test est sauté s'il n'est
// pas installé sur la machine.

import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { creerServeur, PREFIXE } from '../outils/serveur.mjs';
import { DEPLIER_VOLET, filtrer, couleurs, style, basculer, reinitialiser } from './navigateur.mjs';
import { chargerTout, ANNEES } from './aides.mjs';
import { fmt, fmtFourchette } from '../src/format.js';

// Valeurs attendues, lues dans les données (lot 1 : elles changent avec l'édition).
const { donnees, modele } = await chargerTout();
const DEF = String(donnees.agregats.annee_par_defaut);
const AG = donnees.agregats.annees;
const md = v => new RegExp(fmt(v).replace(/\s/g, '\\s*'));

let chromium = null;
try { ({ chromium } = createRequire(import.meta.url)('playwright')); } catch { /* absent */ }

test('fumée : chargement et interactions de l’inventaire § 3', { skip: chromium ? false : 'Playwright non disponible', timeout: 180000 }, async t => {
  let navigateur;
  try { navigateur = await chromium.launch(); } catch (e) { t.skip('Chromium non disponible : ' + e.message.split('\n')[0]); return; }
  const serveur = creerServeur();
  await new Promise(r => serveur.listen(0, '127.0.0.1', r));
  const origine = `http://127.0.0.1:${serveur.address().port}`;
  const horsOrigine = [], erreurs = [];
  try {
    const contexte = await navigateur.newContext({ viewport: { width: 1440, height: 900 } });
    await contexte.addInitScript(DEPLIER_VOLET); // réglages des volets « Affichage » et « Filtres » manipulés ci-dessous
    const page = await contexte.newPage();
    page.on('request', r => { if (!r.url().startsWith(origine + '/') && !r.url().startsWith('data:')) horsOrigine.push(r.url()); });
    page.on('pageerror', e => erreurs.push('pageerror : ' + e.message));
    page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') erreurs.push(`console.${m.type()} : ${m.text()}`); });
    await page.route(url => !url.href.startsWith(origine + '/'), route => route.abort());

    // année provisoire (0.81) : nom accessible « 2025, données provisoires »
    const puce = nom => /^\d{4}$/.test(String(nom)) ? page.getByRole('button', { name: new RegExp(`^${nom}(, données provisoires)?$`) }) : page.getByRole('button', { name: nom, exact: true });
    const enfonce = async nom => (await puce(nom).getAttribute('aria-pressed')) === 'true';
    const noeud = id => page.locator(`[data-noeud="${id}"]`);
    const indicateur = libelle => page.locator('.hf-indicateur', { hasText: libelle }).locator('.valeur');
    const groupeTransforme = page.locator('.hf-diagramme svg > g');
    const liens = page.locator('.hf-diagramme svg > g > g:nth-of-type(1) path');
    const montantsFlux = page.locator('.hf-diagramme svg > g > g:nth-of-type(5) text');
    const fenetre = page.getByRole('dialog');
    // fiche : panneau non modal, à droite du diagramme (version 0.21.0)
    const panneau = page.locator('.hf-panneau');
    const selection = () => new URL(page.url()).searchParams.get('entite');
    const attributs = (loc, nom) => loc.evaluateAll((els, a) => els.map(e => e.getAttribute(a)), nom);
    const transformation = async () => {
      const m = (await groupeTransforme.getAttribute('transform')).match(/translate\(([-\d.e]+),([-\d.e]+)\) scale\(([-\d.e]+)\)/);
      return { px: +m[1], py: +m[2], z: +m[3] };
    };

    await t.test('chargement', async () => {
      const reponse = await page.goto(origine + PREFIXE);
      assert.equal(reponse.status(), 200);
      await page.waitForSelector('[data-noeud]', { timeout: 30000 });
      assert.equal(await page.title(), 'Les flux financiers du système de santé français');
      assert.equal(await page.locator('html').getAttribute('lang'), 'fr');
      assert.ok(await liens.count() > 20);
      // trois périmètres et la vue « Pathologies » (version 0.46.0), deux indicateurs
      // sept depuis la version 0.75.0 : case « Professions » (groupe « Par offreurs de soins »)
      // huit depuis la version 0.78.0 : case « Établissements »
      assert.equal(await page.locator('.hf-indicateur').count(), 8);
      assert.match(await indicateur('CSBM').textContent(), md(AG[DEF].csbm.valeur));
      assert.match(await indicateur('Importations').textContent(), md(modele.importations(+DEF)));
      assert.match(await page.locator('.hf-indicateurs').textContent(), /Réalisé/, 'ONDAM réalisé annoncé dans le bandeau');
      const fourchette = modele.importationsFourchette(+DEF);
      if (fourchette) assert.match(await page.locator('.hf-indicateur', { hasText: 'Importations' }).textContent(), new RegExp('Estimation : ' + fmtFourchette(fourchette).replace(/\s/g, '\\s*')));
      const pied = await page.locator('.hf-pied').textContent();
      assert.match(pied, /Raphaël Veil/);
      assert.match(pied, /Version \d+\.\d+\.\d+/);
      assert.match(pied, /Prototype : chiffres en cours de fiabilisation/);
      // polices embarquées réellement utilisées
      assert.ok(await page.evaluate(() => document.fonts.check("12px 'Public Sans'") && document.fonts.check("700 12px 'Spectral'")));
    });

    await t.test('profils complets : aucun nœud d’écart de répartition', async () => {
      assert.equal(await noeud('ecart_non_reparti').count(), 0);
      assert.equal(await noeud('ecart_excedent').count(), 0);
    });

    await t.test('année', async () => {
      // toutes les années des données sont proposées et recalculent le bandeau
      for (const annee of ANNEES.map(String)) {
        await puce(annee).click();
        assert.ok(await enfonce(annee), annee);
        assert.match(await indicateur('CSBM').textContent(), md(AG[annee].csbm.valeur), annee);
        assert.match(await indicateur('ONDAM').textContent(), md(AG[annee].ondam.valeur), annee);
      }
      await puce(DEF).click();
      assert.match(await indicateur('CSBM').textContent(), md(AG[DEF].csbm.valeur));
    });

    await t.test('style', async () => {
      await style(page, 'editorial');
      assert.equal(await page.locator('.hf-root').getAttribute('data-style'), 'editorial');
      await style(page, 'sobre');
      assert.equal(await page.locator('.hf-root').getAttribute('data-style'), 'sobre');
    });

    await t.test('périmètre, bandeau et menus de filtre utiles', async () => {
      // version 0.79.0 : le texte du périmètre (montant de l'année) est dans la rubrique « Définition » de sa fenêtre
      const texteDuPerimetre = async () => {
        await page.locator('.hf-indicateur.choix.actif .hf-tuile-info').click();
        await page.getByRole('dialog').waitFor();
        const texte = await page.locator('.hf-info-perimetre').textContent();
        await page.keyboard.press('Escape');
        await page.getByRole('dialog').waitFor({ state: 'detached' });
        return texte;
      };
      assert.equal(await page.locator('.hf-bandeau').count(), 0);
      await puce('ONDAM').click();
      assert.match(await page.locator('.hf-sous-titre').textContent(), /ONDAM/);
      assert.match(await page.locator('.hf-diagramme').textContent(), /SOUS-OBJECTIFS ONDAM/);
      const menu = cle => page.locator(`[data-filtre="${cle}"] .hf-filtre-bouton`);
      assert.equal(await menu('fin').count(), 0, 'pas de menu des financeurs en ONDAM, qui n’en a qu’un (version 0.91)');
      assert.ok(!(await menu('off').isDisabled()), 'filtre des postes actif en ONDAM');
      // version 0.80.0 : « Postes de dépenses » cliquable (familles → postes), « Financeurs » titre simple
      assert.equal(await page.locator('[data-bascule="off"][role="button"]').count(), 1, 'postes de l’ONDAM : des familles aux postes');
      assert.equal(await page.locator('[data-bascule="fin"][role="button"]').count(), 0, 'financeurs de l’ONDAM : titre simple');
      // libellé affiché, ou sa forme courte (dessin plus étroit, version 0.80.0) ; le nom complet dans le nom accessible
      assert.match(await page.locator('[data-noeud="secu"]').getAttribute('aria-label'), /^Régimes obligatoires d’assurance maladie/, 'financeur de la vue ONDAM');
      assert.match(await texteDuPerimetre(), new RegExp(md(AG[DEF].ondam.valeur).source + ' en ' + DEF), 'ONDAM de l’année dans le bandeau');
      await puce('2024').click();
      assert.equal(await noeud('ecart_arrondi_ondam').count(), 1, 'écart d’arrondi des sous-objectifs 2024 affiché');
      await puce(DEF).click();
      assert.equal(await noeud('ecart_arrondi_ondam').count(), 0);
      await puce('DCSi').click();
      assert.equal(await noeud('entreprises').count(), 1, 'financeur Entreprises en DCSi');
      assert.equal(await noeud('ij').count(), 0, 'indemnités journalières hors DCSi');
      assert.match(await texteDuPerimetre(), new RegExp(md(AG[DEF].dcsi.valeur).source + ' en ' + DEF));
      assert.ok(!(await menu('fin').isDisabled()), 'filtre financeur actif en DCSi');
      assert.equal(await menu('dest').count(), 0, 'pas de menu des destinations en DCSi (version 0.91)');
      await puce('2021').click();
      assert.match(await texteDuPerimetre(), new RegExp(md(AG['2021'].dcsi.valeur).source + ' en 2021'), 'montant du bandeau DCSi selon l’année');
      await puce(DEF).click();
      await puce('CSBM').click();
      assert.equal(await page.locator('.hf-bandeau').count(), 0);
      assert.ok(!(await menu('dest').isDisabled()));
    });

    await t.test('couleurs des flux', async () => {
      const distinctes = async () => new Set(await attributs(liens, 'stroke')).size;
      const neutre = await distinctes();
      await couleurs(page, 'amont');
      const amont = await distinctes();
      await couleurs(page, 'aval');
      const aval = await distinctes();
      await couleurs(page, 'neutre');
      assert.ok(neutre <= 2 && amont > 4 && aval > 4, `neutre ${neutre}, amont ${amont}, aval ${aval}`);
    });

    await t.test('détails', async () => {
      // vue détaillée : mêmes niveaux que les zooms (0.31.2)
      await basculer(page, 'fin');
      assert.equal(await page.locator('[data-bascule="fin"][role="button"]').getAttribute('aria-pressed'), 'true');
      assert.match(await page.locator('[data-bascule="fin"][role="button"] text').textContent(), /\u2304$/, 'chevron ouvert');
      for (const id of ['amo_rg', 'amo_msa', 'amo_rs', 'etat', 'amc_mutuelles', 'amc_ip', 'amc_ea', 'menages']) assert.equal(await noeud(id).count(), 1, id);
      assert.equal(await noeud('amo').count(), 0);
      // offreurs : un seul cran (version 0.81) : familles → dix blocs ; le détail des blocs passe par le zoom
      await basculer(page, 'off');
      assert.equal(await noeud('agg_med').count(), 1, 'second cran : les dix blocs');
      for (const id of ['agg_es_pub', 'agg_espic', 'agg_es_priv', 'agg_paramed', 'agg_transport']) assert.equal(await noeud(id).count(), 1, id);
      assert.equal(await noeud('chu_chr').count(), 0, 'pas de troisième cran');
      await basculer(page, 'dest');
      assert.equal(await noeud('sal_med_hosp').count(), 1);
      assert.equal(await page.locator('[data-bascule="dest"][role="button"]').getAttribute('aria-label'), 'Revenir au niveau précédent des destinations');
      for (const cle of ['fin', 'off', 'dest']) await basculer(page, cle);
      assert.equal(await page.locator('[data-bascule="fin"][role="button"]').getAttribute('aria-label'), 'Détailler les financeurs d’un niveau');
      assert.equal(await noeud('secu').count(), 1);
      assert.equal(await noeud('fam_ville').count(), 1, 'retour aux familles');
    });

    // Lot 3 : un filtre n'estompe plus les autres flux, il les retire et
    // affiche le total qui lui correspond (bandeau « Vue filtrée »).
    await t.test('filtres financeur et destination', async () => {
      const avant = await liens.count();
      const bandeau = page.locator('.hf-filtre');
      assert.equal(await bandeau.count(), 0);
      await filtrer(page, 'fin', 'amc');
      assert.ok(await liens.count() < avant, 'flux des autres financeurs retirés');
      assert.match(await bandeau.textContent(), /Vue filtrée.*Organismes complémentaires.*Md€.*% de la CSBM.*Officiel/s, 'montant du financeur publié (version 0.91)');
      assert.match(await bandeau.locator('.hf-statut').getAttribute('title'), /prorata/, 'prorata expliqué au survol du statut');
      // le filtre sélectionne le bloc du financeur : sa fiche s'affiche
      await panneau.waitFor();
      assert.match(await panneau.locator('h2').textContent(), /Organismes complémentaires/);
      assert.ok(!(await noeud('menages').count()), 'financeur ménages absent de la vue');
      await filtrer(page, 'fin', '');
      await filtrer(page, 'dest', 'agg_revenus');
      assert.ok(await liens.count() < avant, 'flux des autres familles retirés');
      assert.match(await bandeau.textContent(), /destination : Revenus libéraux/);
      assert.match(await panneau.locator('h2').textContent(), /Revenus/, 'fiche du bloc de la destination filtrée');
      // la croix de la fiche retire le filtre
      await panneau.getByRole('button', { name: 'Fermer la fiche et retirer le filtre' }).click();
      await panneau.waitFor({ state: 'detached' });
      await page.mouse.move(5, 5); // le diagramme élargi passe sous le pointeur
      assert.equal(await liens.count(), avant);
      assert.equal(await bandeau.count(), 0);
    });

    await t.test('filtre d’un offreur à tout niveau', async () => {
      assert.equal(await montantsFlux.count(), 0);
      await filtrer(page, 'off', 'spec_orl');
      assert.ok(await montantsFlux.count() > 0, 'montants des flux du bloc filtré');
      assert.match(await page.locator('[data-filtre="off"] .hf-filtre-bouton').textContent(), /Oto-rhino-laryngologie/, 'nom complet dans le nom accessible');
      await page.locator('[data-filtre="off"] .hf-filtre-retirer').click();
      assert.equal(await montantsFlux.count(), 0);
    });

    await t.test('retour à la vue par défaut par l’adresse (année et style gardés) ; plus de bouton « Réinitialiser »', async () => {
      assert.equal(await page.getByRole('button', { name: /réinitialiser/i }).count(), 0);
      await puce('2022').click(); await style(page, 'editorial'); await couleurs(page, 'amont');
      await basculer(page, 'off'); await filtrer(page, 'fin', 'amc'); await puce('DCSi').click();
      await reinitialiser(page);
      const flux = async () => (await page.locator('[data-filtre="flux"] .hf-filtre-valeur').textContent()).trim();
      assert.ok(await enfonce('CSBM') && await flux() === 'Neutre' && (await page.locator('[data-bascule="off"][role="button"]').getAttribute('aria-pressed')) === 'false');
      assert.ok(await enfonce('2022') && (await page.locator('[data-filtre="style"] .hf-filtre-valeur').textContent()).trim() === 'Éditorial', 'le style reste inchangé');
      await puce(DEF).click(); await style(page, 'sobre');
    });

    await t.test('survol : flux à la couleur du nœud et montants des flux, sans vignette (version 0.74.1)', async () => {
      // au cran des dix blocs (version 0.80.0)
      await basculer(page, 'off');
      await noeud('agg_es_pub').waitFor();
      const couleurNoeud = await noeud('agg_es_pub').locator('rect').first().getAttribute('fill');
      assert.ok(!(await attributs(liens, 'stroke')).includes(couleurNoeud));
      await noeud('agg_es_pub').hover();
      assert.ok((await attributs(liens, 'stroke')).filter(c => c === couleurNoeud).length > 3, 'flux du nœud survolé à sa couleur');
      assert.equal(await page.locator('.hf-infobulle').count(), 0, 'aucune vignette au survol d’un bloc');
      assert.ok(await montantsFlux.count() > 0);
      await page.mouse.move(5, 5);
    });

    await t.test('fiche : affichée avec la sélection ; Échap et la croix quittent la sélection', async () => {
      await noeud('agg_es_pub').click();
      await panneau.waitFor();
      const texte = await panneau.textContent();
      assert.match(texte, /Hôpitaux publics/);
      assert.match(texte, new RegExp('Montant · CSBM ' + DEF));
      assert.match(texte, /Part de la CSBM/);
      assert.match(texte, /Estimé|Officiel|Calculé/);
      assert.ok(await panneau.locator('a[href^="https://"]').count() > 0, 'liens vers les sources');
      assert.equal(await fenetre.count(), 0, 'pas de fenêtre modale');
      assert.equal(await page.locator('.hf-fiche-bouton').count(), 0, 'plus de bouton « Fiche »');
      await page.keyboard.press('Escape');
      await panneau.waitFor({ state: 'detached' });
      await page.waitForFunction(() => !location.search.includes('entite'));
      await puce('ONDAM').click();
      await basculer(page, 'off'); // changer de vue revient aux familles d'offreurs (version 0.80.0)
      await noeud('agg_es_pub').click();
      assert.match(await panneau.textContent(), new RegExp('Montant · ONDAM ' + DEF + '.*Part de l’ONDAM', 's'));
      await page.getByRole('button', { name: 'Fermer la fiche et revenir à la vue d’ensemble' }).click();
      await panneau.waitFor({ state: 'detached' });
      assert.equal(selection(), null, 'la croix quitte la sélection');
      await puce('CSBM').click();
    });

    await t.test('lot 1 : données provisoires, édition, ONDAM, report des sages-femmes, révision', async () => {
      if (AG[DEF].donnees_provisoires) {
        // retouche 0.81 : « 2025 (prov.) » dans le bouton de l'année, nom accessible « 2025, données provisoires »
        const b = page.locator('.hf-annees .hf-puce', { hasText: String(DEF) });
        assert.match(await b.textContent(), new RegExp(DEF + ' \\(prov\\.\\)'));
        assert.equal(await b.getAttribute('aria-label'), DEF + ', données provisoires');
      }
      // sources de la vue : panneau « Sources » de la bande de consigne (version 0.71.0)
      await page.locator('[data-bande="sources"]').click();
      assert.match(await page.locator('#hf-panneau-sources .hf-sources').textContent(), new RegExp('édition ' + donnees.agregats.edition_drees));
      await page.locator('[data-bande="sources"]').click();
      // vue ONDAM : un poste seul dans son sous-objectif n'est libellé qu'une fois
      await puce('ONDAM').click();
      const textes = await page.locator('.hf-diagramme svg text').allTextContents();
      for (const so of donnees.consommation.ondam.sous_objectifs.filter(s => s.postes.length === 1)) {
        const poste = donnees.consommation.ondam.postes.find(p => p.id === so.postes[0]);
        assert.ok(textes.includes(so.libelle), so.id);
        assert.equal(textes.filter(x => x === poste.libelle).length, poste.libelle === so.libelle ? 1 : 0, `${so.id} : libellé du poste en double`);
      }
      await puce('CSBM').click();
      // report du reste à charge négatif lisible dans les fiches des deux offreurs concernés (dans le zoom de
      // leur bloc, un seul cran de colonne depuis la version 0.81)
      for (const id of ['sage_femmes', 'autres_ps']) {
        await page.goto(origine + PREFIXE + '?entite=' + id);
        await panneau.locator('#hf-fiche-titre').filter({ hasText: id === 'sage_femmes' ? /Sages-femmes/i : /auxiliaires/i }).waitFor();
        assert.match(await panneau.textContent(), /Montant :.*(négatif)/s, id);
      }
      await page.goto(origine + PREFIXE);
      await page.waitForSelector('[data-noeud]');
      // révision de la CSBM signalée dans la note de méthode ; les limites renvoient à son ampleur, sur la page des écarts (version 0.28.0)
      assert.match(await page.locator('.hf-legende .methodo').textContent(), /révisions de méthode et de champ.*Écarts et incohérences/);
      await page.getByRole('button', { name: /^Prototype/ }).click();
      assert.match(await fenetre.textContent(), /révisions de méthode et de champ/);
      assert.equal(await fenetre.locator('a[href="ecarts.html#revisions-editions"]').count(), 1);
      await page.keyboard.press('Escape');
      await fenetre.waitFor({ state: 'detached' });
    });

    await t.test('molette : zoom borné de 0,4 à 4', async () => {
      const boite = await page.locator('.hf-diagramme').boundingBox();
      await page.mouse.move(boite.x + boite.width / 2, boite.y + boite.height / 2);
      // les événements de molette sont traités après coup : on attend la borne
      // (5 s au plus) au lieu d'un délai fixe, trop court sur une machine chargée
      const zoomAtteint = async borne => {
        for (let i = 0; i < 100 && (await transformation()).z !== borne; i++) await page.waitForTimeout(50);
        return (await transformation()).z;
      };
      for (let i = 0; i < 30; i++) await page.mouse.wheel(0, -100);
      assert.equal(await zoomAtteint(4), 4);
      for (let i = 0; i < 40; i++) await page.mouse.wheel(0, 100);
      assert.equal(await zoomAtteint(0.4), 0.4);
      await reinitialiser(page);
      assert.equal((await transformation()).z, 1);
    });

    await t.test('glisser le fond : déplacement', async () => {
      const boite = await page.locator('.hf-diagramme').boundingBox();
      await page.mouse.move(boite.x + 30, boite.y + 40);
      await page.mouse.down();
      await page.mouse.move(boite.x + 130, boite.y + 90, { steps: 5 });
      await page.mouse.up();
      const { px, py } = await transformation();
      // translation en unités du dessin : le déplacement à l'écran (100 × 50 px)
      // divisé par l'échelle d'affichage du SVG (1 depuis l'origine à 1440 × 900 ;
      // un peu plus depuis la ligne « part du PIB · par habitant » du bandeau, 0.47.0)
      const k = await page.evaluate(() => { const s = document.querySelector('.hf-diagramme svg'); return s.viewBox.baseVal.width / s.getBoundingClientRect().width; });
      assert.ok(Math.abs(px - 100 * k) < 1 && Math.abs(py - 50 * k) < 1, `translation ${px}, ${py} (échelle ${k})`);
      await reinitialiser(page);
    });

    await t.test('glisser un nœud : déplacement vertical, sans ouvrir la fiche', async () => {
      const rect = noeud('fam_ville').locator('rect').first();
      const y0 = +(await rect.getAttribute('y'));
      const boite = await rect.boundingBox();
      await page.mouse.move(boite.x + boite.width / 2, boite.y + boite.height / 2);
      await page.mouse.down();
      await page.mouse.move(boite.x + boite.width / 2, boite.y + boite.height / 2 + 60, { steps: 6 });
      await page.mouse.up();
      const y1 = +(await rect.getAttribute('y'));
      assert.ok(Math.abs(y1 - y0 - 60) < 2, `y ${y0} → ${y1}`);
      assert.equal(await fenetre.count(), 0);
      assert.equal(await panneau.count(), 0);
      await reinitialiser(page);
    });

    await t.test('fiche d’une destination estimée (fourchette) et panneau « Limites »', async () => {
      await noeud('agg_prelev').click();
      assert.match(await panneau.locator('.chiffre-fourchette').textContent(), /^Estimation : \d+ à \d+\s*Md€$/);
      await page.keyboard.press('Escape');
      await panneau.waitFor({ state: 'detached' });
      await page.keyboard.press('Escape');
      await page.getByRole('button', { name: /^Prototype/ }).click();
      assert.match(await fenetre.textContent(), /Limites de cette version/);
      await page.keyboard.press('Escape');
      await fenetre.waitFor({ state: 'detached' });
    });

    await t.test('aucune requête hors origine, aucune erreur en console', () => {
      assert.deepEqual(horsOrigine, []);
      assert.deepEqual(erreurs, []);
    });
  } finally {
    await navigateur.close();
    serveur.close();
  }
});
