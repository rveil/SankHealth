// Démo générale et parcours thématiques, dans un vrai navigateur (Playwright +
// Chromium, si disponibles) : commande mise en évidence à chaque étape de la
// démo et du parcours des fonctionnalités (halo, flèche, volets ouverts),
// mouvement réduit, fiche rangée au-dessus de la carte de lecture, renvois vers les
// pages du site, choix des parcours (bouton « Parcours », version 0.56.0),
// accessibilité (axe-core) de chaque étape dans les deux styles.

import test from 'node:test';
import { videoDisponible } from '../src/video.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { RACINE } from './aides.mjs';
import { SAUT, demarrer, ouvrir, dessinAJour } from './navigateur.mjs';

const LECTURES = JSON.parse(fs.readFileSync(new URL('../data/parcours.json', import.meta.url), 'utf8')).parcours;
const DEMO = LECTURES.find(p => p.type === 'demo').etapes;
const FONCTIONNALITES = LECTURES.find(p => p.id === 'parcours-fonctionnalites').etapes;
const PARCOURS = LECTURES.filter(p => p.type === 'parcours');
// lectures à repères (halo) : la démo générale, le parcours des fonctionnalités
const A_REPERES = [['démo', DEMO, i => `?demo=${i}`], ['fonctionnalités', FONCTIONNALITES, i => `?parcours=parcours-fonctionnalites&etape=${i}`]];
const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');

async function axe(page) {
  await page.addScriptTag({ path: AXE });
  return page.evaluate(async () => {
    const res = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] });
    return res.violations.map(v => `${v.id} (${v.impact}) : ${v.help} — ${v.nodes.slice(0, 4).map(n => n.target.join(' ')).join(' | ')}`);
  });
}

// Attend que le halo entoure la commande désignée, puis renvoie les deux
// rectangles et dit si la commande est bien celle que l'on atteint au centre du
// halo (le calque ne capte aucun clic).
async function halo(page, cible) {
  // l'application doit être montée ; le registre des commandes est importé une fois, le prédicat d'attente reste synchrone
  await page.waitForSelector('[data-noeud]');
  await page.evaluate(async () => { window.__trouver = (await import(new URL('src/interface/reperes.js', document.baseURI).href)).trouver; });
  const mesure = await page.waitForFunction(cible => {
    const el = window.__trouver(cible), calque = document.querySelector('.hf-repere'), h = calque && calque.querySelector('.hf-halo'), carte = document.querySelector('.hf-carte-parcours');
    if (!el || !h || !carte || getComputedStyle(calque).display === 'none') return null;
    const [a, b, c] = [el.getBoundingClientRect(), h.getBoundingClientRect(), carte.getBoundingClientRect()];
    // le halo a rejoint la commande (il la suit image par image)
    if (!(Math.abs(b.left - (a.left - 5)) <= 2 && Math.abs(b.top - (a.top - 5)) <= 2 && Math.abs(b.width - (a.width + 10)) <= 2 && b.top >= -6 && b.left >= -6)) return null;
    const sous = document.elementFromPoint(a.left + a.width / 2, a.top + a.height / 2);
    return {
      cible: { x: a.x, y: a.y, w: a.width, h: a.height }, halo: { x: b.x, y: b.y, w: b.width, h: b.height },
      atteignable: !!sous && (el === sous || el.contains(sous) || sous.contains(el)),
      calque: getComputedStyle(calque).pointerEvents, masque: calque.getAttribute('aria-hidden'),
      carte: { x: c.x, y: c.y, w: c.width, h: c.height }, hauteur: innerHeight, largeur: innerWidth,
    };
  }, cible, { timeout: 8000 });
  return mesure.jsonValue();
}

test('démo : chaque étape désigne sa commande (halo, volets, texte), à l’ordinateur et au téléphone', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [nom, options] of [['ordinateur 1280 × 720', { viewport: { width: 1280, height: 720 } }], ['téléphone 390 × 844', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]]) {
      await t.test(nom, async () => {
        const { page, contexte, journal } = await ouvrir(env, { volet: 'replie', ...options });
        for (const [lecture, etapes, adresse] of A_REPERES) for (let i = 0; i < etapes.length; i++) {
          const etape = etapes[i];
          await page.goto(env.adresse + adresse(i + 1));
          await page.locator('.hf-carte-parcours').waitFor();
          const carte = page.locator('.hf-carte-parcours');
          // la commande est dite par le texte de l'étape, dans la zone annoncée aux lecteurs d'écran
          const commande = carte.locator('.hf-commande');
          assert.equal(await commande.count(), 1, `${lecture} étape ${i + 1} : commande nommée`);
          assert.match(await commande.textContent(), /^À essayer\s:/);
          assert.equal(await carte.getAttribute('aria-live'), 'polite');
          // le halo entoure la commande, sans capter les clics, et le calque est masqué aux lecteurs d'écran
          const r = await halo(page, etape.cible);
          assert.equal(r.calque, 'none', `étape ${i + 1} : le calque ne capte aucun clic`);
          assert.equal(r.masque, 'true');
          assert.ok(r.atteignable, `étape ${i + 1} (${etape.cible}) : la commande est atteignable au centre du halo`);
          assert.ok(r.halo.x >= -6 && r.halo.x + r.halo.w <= r.largeur + 6, `étape ${i + 1} : halo dans la largeur de l’écran (${JSON.stringify(r.halo)})`);
          assert.ok(r.halo.y >= -6 && r.halo.y + r.halo.h <= r.hauteur + 6, `étape ${i + 1} : halo dans la hauteur de l’écran`);
          // la carte de lecture reste à sa place : la commande n'est pas dessous
          const centre = { x: r.cible.x + r.cible.w / 2, y: r.cible.y + r.cible.h / 2 };
          const sousCarte = centre.x >= r.carte.x && centre.x <= r.carte.x + r.carte.w && centre.y >= r.carte.y && centre.y <= r.carte.y + r.carte.h;
          assert.ok(!sousCarte, `étape ${i + 1} : la commande n’est pas sous la carte`);
          // le volet ou le menu qui contient la commande est ouvert
          // la barre des filtres, repliée au téléphone, est ouverte quand la commande s'y trouve
          if (etape.cible && etape.cible.startsWith('filtre-')) assert.equal(await page.locator('#hf-filtres').isHidden(), false, `étape ${i + 1} : barre des filtres ouverte`);
        }
        assert.deepEqual(journal.horsOrigine, []);
        assert.deepEqual(journal.erreurs, []);
        await contexte.close();
      });
    }

    await t.test('la page d’arrivée et les questions n’ont pas de halo ; quitter la démo referme ce qu’elle a ouvert', async () => {
      const { page, contexte } = await ouvrir(env, { volet: 'replie', viewport: { width: 1280, height: 720 } });
      assert.equal(await page.locator('.hf-repere').count(), 0);
      await page.goto(env.adresse + '?parcours=reste-a-charge&etape=1');
      await page.locator('.hf-carte-parcours').waitFor();
      assert.equal(await page.locator('.hf-repere').count(), 0, 'une question n’a pas de halo');
      await page.goto(env.adresse + '?demo=2');
      await page.locator('.hf-repere').waitFor({ state: 'attached' });
      await page.getByRole('button', { name: 'Quitter la démo' }).click();
      assert.equal(await page.locator('.hf-repere').count(), 0, 'le halo disparaît avec la démo');
      await contexte.close();
    });

    await t.test('mouvement réduit : halo fixe, sans animation ; sinon animé', async () => {
      for (const [reducedMotion, anime] of [['reduce', false], ['no-preference', true]]) {
        const { page, contexte } = await ouvrir(env, { volet: 'replie', viewport: { width: 1280, height: 720 }, reducedMotion });
        await page.goto(env.adresse + '?demo=2');
        await halo(page, 'couleur-amont');
        const animations = await page.evaluate(() => ['.hf-halo', '.hf-fleche'].map(s => { const e = document.querySelector(s); return e ? getComputedStyle(e).animationName : 'absent : ' + location.search + ' ' + document.querySelectorAll('.hf-repere').length; }));
        for (const a of animations) assert.equal(a !== 'none', anime, `${reducedMotion} : animation « ${a} »`);
        await contexte.close();
      }
    });
  } finally {
    await env.fermer();
  }
});

test('démo : fiche au-dessus de la carte, renvois vers les pages du site, flèches du clavier ; parcours proposés dans « Explorer »', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal } = await ouvrir(env, { volet: 'replie', viewport: { width: 1280, height: 720 } });
    const carte = page.locator('.hf-carte-parcours');
    const p = () => new URL(page.url()).searchParams;
    const etapeFiche = DEMO.findIndex(e => e.cible === 'noeud:agg_es_pub') + 1;

    await t.test('la fiche se range au-dessus de la carte, ancrée en bas ; flèches du clavier et « Suivant » restent accessibles', async () => {
      await page.goto(`${env.adresse}?demo=${etapeFiche}`);
      const fiche = page.getByRole('region', { name: 'Hôpitaux publics' });
      await fiche.waitFor();
      assert.equal(await page.locator('.hf-voile').count(), 0);
      assert.equal(await page.getByRole('dialog').count(), 0, 'la fiche n’est pas une fenêtre modale');
      await halo(page, 'noeud:agg_es_pub');
      const suivant = page.getByRole('button', { name: 'Suivant →' });
      assert.equal(await suivant.isVisible(), true);
      const [a, b] = [await carte.boundingBox(), await fiche.boundingBox()];
      assert.ok(b.y + b.height <= a.y + 1, `la fiche est au-dessus de la carte (${JSON.stringify([a, b])})`);
      // carte ancrée en bas de la colonne : son bas est celui de la scène
      const scene = await page.locator('.hf-scene').boundingBox();
      assert.ok(Math.abs(a.y + a.height - (scene.y + scene.height)) < 2, `carte en bas de la colonne (${JSON.stringify([a, scene])})`);
      await page.locator('body').click({ position: { x: 5, y: 5 } });
      await page.keyboard.press('ArrowRight');
      await page.waitForFunction(n => new URLSearchParams(location.search).get('etape') === String(n + 1), etapeFiche);
      assert.equal(p().get('entite'), 'agg_med', 'étape suivante : la fiche des médecins libéraux');
      await page.keyboard.press('ArrowLeft');
      await page.waitForFunction(n => new URLSearchParams(location.search).get('etape') === String(n), etapeFiche);
      // Échap ferme la fiche et désélectionne le bloc ; la démo reste ouverte
      await page.keyboard.press('Escape');
      await fiche.waitFor({ state: 'detached' });
      assert.equal(p().get('entite'), null);
      assert.equal(await carte.count(), 1);
    });

    await t.test('« Qui paie » : zoom sur la Sécurité sociale, décomposée ; la pile de navigation est vide dans une lecture guidée', async () => {
      await page.goto(`${env.adresse}?demo=2`);
      await page.locator('[data-noeud="amo_rg"]').waitFor();
      assert.equal(p().get('entite'), 'secu');
      assert.equal(p().get('couleurs'), 'amont');
      assert.equal(await page.getByRole('button', { name: /^Retour à la vue précédente/ }).count(), 0);
    });

    await t.test('« L’ONDAM et ses écarts » : renvoi vers la page « Écarts et incohérences »', async () => {
      const i = DEMO.findIndex(e => e.cible === 'perimetre-ondam') + 1;
      await page.goto(`${env.adresse}?demo=${i}`);
      const lien = carte.getByRole('link', { name: 'Écarts et incohérences' });
      await lien.waitFor();
      assert.equal(await lien.getAttribute('href'), 'ecarts.html');
      assert.match(await carte.textContent(), /ONDAM réalisé/);
      // dernière étape : trois renvois, « Terminer » ferme la carte
      await page.goto(`${env.adresse}?demo=${DEMO.length}`);
      await carte.locator('.hf-liens-etape').waitFor();
      assert.deepEqual(await carte.locator('.hf-liens-etape a').evaluateAll(a => a.map(x => x.getAttribute('href'))), ['ecarts.html', 'sources-et-methodes.html', 'guide.html']);
      await carte.getByRole('button', { name: 'Terminer' }).click();
      assert.equal(await carte.count(), 0);
    });

    await t.test('téléphone : la carte et la fiche ne se recouvrent pas', async () => {
      const { page: tel, contexte } = await ouvrir(env, { volet: 'replie', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      await tel.goto(`${env.adresse}?demo=${etapeFiche}`);
      const fiche = tel.locator('.hf-panneau');
      await fiche.waitFor();
      await halo(tel, 'noeud:agg_es_pub');
      const [a, b] = [await tel.locator('.hf-carte-parcours').boundingBox(), await fiche.boundingBox()];
      assert.ok(b.y + b.height <= a.y + 1, `fiche au-dessus de la carte (${JSON.stringify([a, b])})`);
      await contexte.close();
    });

    await t.test('« Thèmes » propose les parcours (la démo a son bouton) ; chacun se parcourt étape par étape, sans halo, et se quitte sans changer la vue', async () => {
      await page.goto(env.adresse);
      await page.waitForSelector('[data-noeud]');
      // boutons de l'en-tête, de gauche à droite (version 0.69.0) ; « Vidéo de présentation » en tête quand une vidéo est déclarée (version 0.73.1)
      const noms = await page.locator('.hf-entrees button').evaluateAll(l => l.map(b => b.getAttribute('aria-label') || b.innerText.trim()));
      assert.deepEqual(noms, [...(videoDisponible() ? ['Vidéo de présentation'] : []), 'Démo', 'Thèmes', 'Explorer', 'Cartes'] /* 1 280 px : forme courte */);
      await page.getByRole('button', { name: 'Thèmes', exact: true }).click();
      const choix = page.getByRole('dialog', { name: 'Parcours thématiques' });
      await choix.waitFor();
      assert.deepEqual(await page.locator('[data-parcours]').evaluateAll(b => b.map(x => x.dataset.parcours)), PARCOURS.map(x => x.id), 'six parcours, sans la démo');
      assert.deepEqual(await axe(page), [], 'fenêtre « Thèmes »');
      // autre nom de la fenêtre dans l'adresse
      await page.goto(env.adresse + '?panneau=thematiques');
      await choix.waitFor();
      await page.keyboard.press('Escape');
      // « Explorer » ne les liste plus, sa recherche les retrouve
      await page.keyboard.press('Escape');
      await page.keyboard.press('/');
      assert.equal(await page.locator('[data-parcours]').count(), 0);
      await page.keyboard.press('Escape');
      await page.goto(env.adresse + '?panneau=parcours');
      await choix.waitFor();
      await page.locator('[data-parcours="parcours-ondam"]').click();
      await carte.waitFor();
      const n = PARCOURS.find(x => x.id === 'parcours-ondam').etapes.length;
      assert.match(await carte.textContent(), new RegExp(`Parcours · Pilotage de l’ONDAM · étape 1 sur ${n}`));
      assert.equal(p().get('parcours'), 'parcours-ondam');
      assert.equal(p().get('perimetre'), 'ondam');
      assert.equal(await page.locator('.hf-repere').count(), 0, 'un parcours n’a pas de halo');
      assert.equal(await page.getByRole('dialog').count(), 0, 'le choix des parcours thématiques se ferme');
      await carte.getByRole('button', { name: 'Suivant →' }).click();
      await page.waitForFunction(() => new URLSearchParams(location.search).get('entite') === 'ij');
      await carte.getByRole('link', { name: 'Écarts et incohérences' }).waitFor();
      await carte.getByRole('button', { name: 'Suivant →' }).click();
      await page.waitForFunction(() => new URLSearchParams(location.search).get('entite') === 'ecart_ondam_so_ville_reste', null, { timeout: 5000 });
      assert.match(await page.locator('.hf-panneau #hf-fiche-titre').textContent(), /Soins de ville hors CSBM/);
      await page.keyboard.press('ArrowRight');
      await page.waitForFunction(() => new URLSearchParams(location.search).has('comparer') && new URLSearchParams(location.search).get('entite') === 'ij');
      await page.keyboard.press('ArrowRight');
      await page.waitForFunction(() => new URLSearchParams(location.search).has('comparer') && !new URLSearchParams(location.search).has('entite'));
      assert.match(await carte.textContent(), new RegExp(`étape ${n} sur ${n}.*Évolution.*soit [+−-]`, 's'));
      assert.equal(await carte.getByRole('button', { name: 'Terminer' }).count(), 1);
      // quitter : la carte se ferme, la vue reste
      await carte.getByRole('button', { name: 'Quitter le parcours' }).click();
      assert.equal(await carte.count(), 0);
      assert.equal(p().get('parcours'), null);
      assert.equal(p().get('perimetre'), 'ondam', 'la vue est gardée');
      // négociation : le zoom sur les généralistes par mode de rémunération
      const neg = PARCOURS.find(x => x.id === 'parcours-negociation-medecins').etapes;
      await page.goto(`${env.adresse}?parcours=parcours-negociation-medecins&etape=${neg.findIndex(e => e.etat.modes) + 1}`);
      await page.locator('[data-noeud^="mode.mg."]').first().waitFor();
      assert.match(await carte.textContent(), /Les généralistes, par mode de rémunération/);
      // recherche : une phrase retrouve le parcours
      await page.keyboard.press('/');
      await page.getByRole('searchbox').fill('négociation conventionnelle des médecins');
      await page.locator('[data-question-trouvee="parcours-negociation-medecins"]').waitFor();
      assert.match(await page.locator('[data-question-trouvee="parcours-negociation-medecins"]').textContent(), new RegExp(`Parcours en ${neg.length} étapes`));
      await page.keyboard.press('Escape');
      // secteurs conventionnels : la case est cochée, les trois secteurs affichés
      await page.goto(`${env.adresse}?parcours=parcours-negociation-medecins&etape=${neg.findIndex(e => e.etat.secteurs) + 1}`);
      await page.locator('[data-noeud="agg_med@s2o"]').waitFor();
      assert.equal(await page.locator('[data-case="secteurs"]').isChecked(), true);
    });

    await t.test('aucune requête hors origine, aucune erreur en console', () => {
      assert.deepEqual(journal.horsOrigine, []);
      assert.deepEqual(journal.erreurs, []);
    });
  } finally {
    await env.fermer();
  }
});

test('démo : accessibilité (axe-core, WCAG 2.1 AA) de chaque étape, dans les deux styles', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const style of ['sobre', 'editorial']) {
      await t.test(`style ${style}`, async () => {
        const { page, contexte } = await ouvrir(env, { volet: 'replie', viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
        const fautes = [];
        for (const [lecture, etapes, adresse] of A_REPERES) for (let i = 0; i < etapes.length; i++) {
          await page.goto(`${env.adresse}${adresse(i + 1)}&style=${style}`);
          await page.locator('.hf-carte-parcours').waitFor();
          await halo(page, etapes[i].cible);
          await dessinAJour(page);
          await page.mouse.move(2, 2);
          for (const f of await axe(page)) fautes.push(`${lecture} étape ${i + 1} : ${f}`);
        }
        assert.deepEqual(fautes, []);
        await contexte.close();
      });
    }
    await t.test('parcours ciblés : chaque étape, dans les deux styles', async () => {
      const { page, contexte } = await ouvrir(env, { volet: 'replie', viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
      const lectures = PARCOURS.filter(x => x.id !== 'parcours-fonctionnalites');
      const fautes = [];
      for (const l of lectures) for (const style of ['sobre', 'editorial']) for (let i = 0; i < l.etapes.length; i++) {
        await page.goto(`${env.adresse}?parcours=${l.id}&etape=${i + 1}&style=${style}`);
        await page.locator('.hf-carte-parcours').waitFor();
        await dessinAJour(page);
        await page.mouse.move(2, 2);
        for (const f of await axe(page)) fautes.push(`${l.id} étape ${i + 1} (${style}) : ${f}`);
      }
      assert.deepEqual(fautes, []);
      await contexte.close();
    });
    await t.test('téléphone, et mouvement normal (halo animé)', async () => {
      const { page, contexte } = await ouvrir(env, { volet: 'replie', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const fautes = [];
      for (const i of [1, 2, 4, 6]) {
        await page.goto(`${env.adresse}?demo=${i}`);
        await page.locator('.hf-carte-parcours').waitFor();
        await halo(page, DEMO[i - 1].cible);
        for (const f of await axe(page)) fautes.push(`étape ${i} : ${f}`);
      }
      assert.deepEqual(fautes, []);
      await contexte.close();
    });
  } finally {
    await env.fermer();
  }
});

test('démo en cours : bouton en bleu avec une croix ; « Explorer », « Thèmes », la cartographie, la vidéo et « / » y mettent fin ; fenêtre « i » et page des cartes', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
      const { page, contexte, journal } = await ouvrir(env, { volet: 'replie', viewport });
      const carte = page.locator('.hf-carte-parcours'), bouton = page.locator('.hf-demo-bouton');
      const fond = sel => page.locator(sel).evaluate(e => getComputedStyle(e).backgroundColor);
      const params = () => new URL(page.url()).searchParams;
      await page.goto(env.adresse); await page.waitForSelector('[data-noeud]');
      assert.equal(await bouton.getAttribute('aria-pressed'), 'false');
      const bleu = videoDisponible() ? await fond('.hf-video-bouton') : null;
      const fins = [['.hf-explorer-bouton', () => page.locator('.hf-explorer').waitFor()], ['.hf-thematiques-bouton', () => page.getByRole('dialog', { name: 'Parcours thématiques' }).waitFor()],
        ['.hf-cartes-bouton', () => page.locator('.hf-page-cartes').waitFor()], ...(videoDisponible() ? [['.hf-video-bouton', () => page.getByRole('dialog').waitFor()]] : []), ['/', () => page.locator('.hf-explorer').waitFor()]];
      for (const [sel, ouvert] of fins) {
        await page.goto(env.adresse); await page.waitForSelector('[data-noeud]');
        await bouton.click(); await carte.waitFor();
        assert.equal(await bouton.getAttribute('aria-pressed'), 'true');
        await page.mouse.move(2, 2);
        if (bleu) { assert.equal(await fond('.hf-demo-bouton'), bleu); assert.notEqual(await fond('.hf-video-bouton'), bleu, 'un seul bouton en bleu'); }
        if (sel === '/') { await page.locator('body').click({ position: { x: 3, y: 3 } }); await page.keyboard.press('/'); } else await page.locator(sel).click();
        await ouvert();
        assert.equal(await carte.count(), 0, `${sel} : la démo est terminée`);
        assert.equal(params().get('parcours'), null, sel);
        assert.equal(await bouton.getAttribute('aria-pressed'), 'false');
      }
      // le bouton actif quitte la démo
      await page.goto(env.adresse + '?demo=1'); await carte.waitFor();
      await bouton.click();
      assert.equal(await carte.count(), 0);
      // un parcours thématique : « Thèmes » en bleu
      await page.goto(env.adresse + '?parcours=parcours-ondam&etape=1'); await carte.waitFor();
      if (bleu) assert.equal(await fond('.hf-thematiques-bouton'), bleu);

      // fenêtre « i » de l'étape : flottante, sans voile ; « Suivant » reste accessible, et la carte ne la recouvre pas
      const iInfo = DEMO.findIndex(e => e.etat.panneau) + 1, iCartes = DEMO.findIndex(e => e.etat.cartes) + 1;
      await page.goto(`${env.adresse}?demo=${iInfo}`);
      const info = page.locator('.hf-indicateur-fenetre'); await info.waitFor();
      assert.equal(await page.locator('.hf-voile').count(), 0);
      const [a, b] = [await info.boundingBox(), await carte.boundingBox()];
      assert.ok(a.x + a.width <= b.x + 1 || a.y + a.height <= b.y + 1, `fenêtre et carte séparées (${JSON.stringify([a, b])})`);
      await page.getByRole('button', { name: 'Suivant →' }).click();
      await info.waitFor({ state: 'detached' });
      // page des cartes : la carte de lecture passe au-dessus, les flèches changent d'étape, la page se referme
      await page.goto(`${env.adresse}?demo=${iCartes}`);
      await page.locator('.hf-page-cartes').waitFor();
      assert.equal(await carte.count(), 1);
      const suivant = page.getByRole('button', { name: 'Suivant →' });
      assert.ok(await suivant.evaluate(e => { const r = e.getBoundingClientRect(); return e.contains(document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)); }), '« Suivant » au-dessus de la page');
      await page.locator('#hf-cartes-titre').click();
      await page.keyboard.press('ArrowRight');
      await page.locator('.hf-page-cartes').waitFor({ state: 'detached' });
      assert.equal(params().get('etape'), String(iCartes + 1));
      assert.equal(await page.locator('.hf-entete[inert]').count(), 0, 'le diagramme redevient utilisable');
      await page.keyboard.press('ArrowLeft');
      await page.locator('.hf-page-cartes').waitFor();
      await suivant.click();
      await page.locator('.hf-page-cartes').waitFor({ state: 'detached' });
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    }
  } finally { await env.fermer(); }
});
