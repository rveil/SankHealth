// Démo enrichie, dans un vrai navigateur (Playwright + Chromium, si disponibles) :
// commande mise en évidence à chaque étape (halo, flèche, volets ouverts),
// mouvement réduit, zoom sur « Explorer », fenêtres flottantes qui laissent la
// carte de lecture accessible, accessibilité (axe-core) de chaque étape dans
// les deux styles, fenêtre de la vidéo.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { RACINE } from './aides.mjs';
import { SAUT, demarrer, ouvrir, dessinAJour } from './navigateur.mjs';

const DEMO = JSON.parse(fs.readFileSync(new URL('../data/parcours.json', import.meta.url), 'utf8')).parcours.find(p => p.type === 'demo').etapes;
const VIDEO = JSON.parse(fs.readFileSync(new URL('../data/video.json', import.meta.url), 'utf8'));
const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');
const SANS_VIDEO = VIDEO.fichier ? false : 'vidéo non produite (outils/video-demo.mjs)';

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
        for (let i = 0; i < DEMO.length; i++) {
          const etape = DEMO[i];
          await page.goto(`${env.adresse}?demo=${i + 1}`);
          await page.locator('.hf-carte-parcours').waitFor();
          const carte = page.locator('.hf-carte-parcours');
          // la commande est dite par le texte de l'étape, dans la zone annoncée aux lecteurs d'écran
          const commande = carte.locator('.hf-commande');
          assert.equal(await commande.count(), 1, `étape ${i + 1} : commande nommée`);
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
          if (etape.cible === 'couleur-amont' || etape.cible === 'couleur-aval' || etape.cible === 'comparer') assert.equal(await page.locator('#hf-affichage').isHidden(), false, `étape ${i + 1} : volet « Affichage » ouvert`);
          if (etape.cible === 'filtre-menages') assert.equal(await page.locator('#hf-filtres').isHidden(), false, `étape ${i + 1} : volet « Filtres » ouvert`);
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
      assert.equal(await page.locator('#hf-affichage').isHidden(), false);
      await page.getByRole('button', { name: 'Quitter la démo' }).click();
      assert.equal(await page.locator('.hf-repere').count(), 0, 'le halo disparaît avec la démo');
      assert.equal(await page.locator('#hf-affichage').isHidden(), true, 'le volet ouvert par la démo est refermé');
      await page.goto(env.adresse + '?demo=7');
      await page.getByRole('dialog').waitFor();
      await page.getByRole('button', { name: 'Quitter la démo' }).click();
      assert.equal(await page.getByRole('dialog').count(), 0, 'la fenêtre ouverte par la démo est fermée');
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

test('démo : zoom sur « Explorer », fenêtre qui laisse la carte accessible, fiche, vue isolée', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal } = await ouvrir(env, { volet: 'replie', viewport: { width: 1280, height: 720 } });
    // relève les textes successifs du champ de recherche (toutes les 15 ms)
    await page.addInitScript(() => {
      window.__vus = new Set();
      setInterval(() => { const c = document.querySelector('#hf-recherche-champ'); if (c) window.__vus.add(c.value); }, 15);
    });
    const etapeExplorer = DEMO.findIndex(e => e.saisie) + 1;
    const valeur = () => page.locator('#hf-recherche-champ').inputValue();
    const carte = page.locator('.hf-carte-parcours');

    await t.test('« Explorer » : recherche saisie lettre à lettre, puis rubrique « Questions »', async () => {
      await page.goto(`${env.adresse}?demo=${etapeExplorer}`);
      const fenetre = page.getByRole('dialog', { name: 'Explorer' });
      await fenetre.waitFor();
      assert.equal(await page.locator('.hf-voile').count(), 0, 'pas de voile : la fenêtre ne bloque rien');
      assert.equal(await fenetre.getAttribute('aria-modal'), null, 'fenêtre non modale');
      assert.equal(await page.getByRole('button', { name: 'Suivant →' }).isVisible(), true);
      await halo(page, 'explorer-recherche');
      // saisie progressive : un échantillonneur, installé avant le chargement, a relevé les textes successifs du champ
      const saisie = DEMO[etapeExplorer - 1].saisie;
      await page.waitForFunction(s => document.querySelector('#hf-recherche-champ').value === s, saisie, { timeout: 10000 });
      const vus = await page.evaluate(() => [...window.__vus]);
      assert.ok(vus.some(v => v.length > 0 && v.length < saisie.length), `saisie progressive (${vus.join(' | ')})`);
      assert.match(await page.locator('.hf-explorer-liste').first().textContent(), /Masseurs-kinésithérapeutes/);
      // puis la recherche est effacée et la rubrique « Questions » est mise en évidence
      await page.waitForFunction(() => document.querySelector('#hf-recherche-champ').value === '' && document.querySelector('#hf-ex-questions'), null, { timeout: 10000 });
      const r = await halo(page, 'explorer-questions');
      assert.ok(r.atteignable);
      assert.equal(await page.locator('.hf-explorer-liste .question').count() > 0, true);
    });

    await t.test('la carte reste utilisable avec « Explorer » ouvert : flèches du clavier, puis « Suivant »', async () => {
      await page.goto(`${env.adresse}?demo=${etapeExplorer}`);
      await page.getByRole('dialog', { name: 'Explorer' }).waitFor();
      const suivant = page.getByRole('button', { name: 'Suivant →' });
      const r = await suivant.boundingBox();
      assert.equal(await page.evaluate(([x, y]) => document.elementFromPoint(x, y).closest('button') !== null && document.elementFromPoint(x, y).closest('.hf-carte-parcours') !== null, [r.x + r.width / 2, r.y + r.height / 2]), true, '« Suivant » n’est recouvert par rien');
      await page.locator('body').click({ position: { x: 5, y: 5 } });
      await page.keyboard.press('ArrowLeft');
      await page.waitForFunction(n => new URLSearchParams(location.search).get('etape') === String(n), etapeExplorer - 1);
      assert.equal(await page.getByRole('dialog').count(), 0, 'Explorer se ferme avec son étape');
      await page.keyboard.press('ArrowRight');
      await page.getByRole('dialog', { name: 'Explorer' }).waitFor();
      await suivant.click();
      // étape suivante : la fiche, également flottante
      const fiche = page.getByRole('dialog', { name: 'Hôpitaux publics' });
      await fiche.waitFor();
      assert.equal(await page.locator('.hf-voile').count(), 0);
      assert.equal(await page.getByRole('dialog', { name: 'Explorer' }).count(), 0);
      await halo(page, 'fiche-actions');
      assert.equal(await suivant.isVisible(), true);
      // Échap ferme la fenêtre flottante
      await page.keyboard.press('Escape');
      assert.equal(await page.getByRole('dialog').count(), 0);
    });

    await t.test('vue isolée, puis « Détailler » : fil d’Ariane et niveau 2', async () => {
      const i = DEMO.findIndex(e => e.cible === 'isoler') + 1;
      await page.goto(`${env.adresse}?demo=${i}`);
      await page.locator('.hf-entite.isole').waitFor();
      assert.match(await page.locator('.hf-entite').textContent(), /Vue isolée/);
      assert.equal(await page.getByRole('button', { name: 'N’afficher que ses flux' }).getAttribute('aria-pressed'), 'true');
      await halo(page, 'isoler');
      await carte.getByRole('button', { name: 'Suivant →' }).click();
      await page.locator('[data-noeud="chu_aphp"]').waitFor();
      await halo(page, 'detailler');
      assert.equal(await page.getByRole('button', { name: 'Détailler' }).getAttribute('aria-pressed'), 'true');
      assert.equal(await page.locator('.hf-ariane li').count(), 2, 'fil d’Ariane à deux niveaux');
      await page.locator('.hf-ariane').getByRole('button', { name: 'Hôpitaux publics' }).click();
      await page.waitForFunction(() => new URLSearchParams(location.search).get('entite') === 'agg_es_pub');
    });

    await t.test('mouvement réduit : la recherche d’exemple est saisie d’un coup, sans suite', async () => {
      const { page: p, contexte } = await ouvrir(env, { volet: 'replie', viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
      await p.goto(`${env.adresse}?demo=${etapeExplorer}`);
      await p.getByRole('dialog', { name: 'Explorer' }).waitFor();
      await p.waitForFunction(s => document.querySelector('#hf-recherche-champ').value === s, DEMO[etapeExplorer - 1].saisie, { timeout: 3000 });
      await halo(p, 'explorer-recherche');
      await p.waitForTimeout(4500);
      assert.equal(await p.locator('#hf-recherche-champ').inputValue(), DEMO[etapeExplorer - 1].saisie, 'rien ne change tout seul');
      await contexte.close();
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
        for (let i = 0; i < DEMO.length; i++) {
          await page.goto(`${env.adresse}?demo=${i + 1}&style=${style}`);
          await page.locator('.hf-carte-parcours').waitFor();
          await halo(page, DEMO[i].cible);
          if (DEMO[i].saisie) await page.waitForFunction(s => document.querySelector('#hf-recherche-champ').value === s, DEMO[i].saisie);
          await dessinAJour(page);
          await page.mouse.move(2, 2);
          for (const f of await axe(page)) fautes.push(`étape ${i + 1} : ${f}`);
        }
        assert.deepEqual(fautes, []);
        await contexte.close();
      });
    }
    await t.test('téléphone, et mouvement normal (halo animé)', async () => {
      const { page, contexte } = await ouvrir(env, { volet: 'replie', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      const fautes = [];
      for (const i of [1, 4, 6, 7, 11]) {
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

test('vidéo : bouton à côté de « Démo », fenêtre avec lecteur, sous-titres et téléchargement', { skip: SAUT || SANS_VIDEO, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const style of ['sobre', 'editorial']) {
      const { page, contexte, journal } = await ouvrir(env, { volet: 'replie', viewport: { width: 1280, height: 720 } });
      await page.goto(`${env.adresse}?style=${style}`);
      await page.waitForSelector('[data-noeud]');
      const [demo, video] = [await page.getByRole('button', { name: 'Démo', exact: true }).boundingBox(), await page.getByRole('button', { name: 'Vidéo', exact: true }).boundingBox()];
      assert.ok(Math.abs(demo.y - video.y) < 2 && video.x > demo.x, 'le bouton « Vidéo » est à côté de « Démo »');
      await page.getByRole('button', { name: 'Vidéo', exact: true }).click();
      const fenetre = page.getByRole('dialog', { name: 'Vidéo de présentation' });
      await fenetre.waitFor();
      const lecteur = page.locator('.hf-video video');
      assert.equal(await lecteur.getAttribute('controls') !== null, true, 'commandes de lecture');
      assert.equal(await lecteur.getAttribute('autoplay'), null, 'pas de lecture automatique');
      await page.waitForFunction(() => { const v = document.querySelector('.hf-video video'); return v.readyState >= 1 && v.textTracks.length === 1 && v.textTracks[0].cues && v.textTracks[0].cues.length > 0; }, null, { timeout: 15000 });
      const d = await lecteur.evaluate(v => ({
        pause: v.paused, largeur: v.videoWidth, hauteur: v.videoHeight, duree: v.duration, piste: v.textTracks[0].kind, langue: v.textTracks[0].language, repliques: v.textTracks[0].cues.length,
        telechargement: document.querySelector('.hf-video a[download]').getAttribute('href'),
      }));
      assert.equal(d.pause, true);
      assert.deepEqual([d.largeur, d.hauteur], [1280, 720]);
      assert.ok(Math.abs(d.duree - VIDEO.duree_s) < 3, `durée ${d.duree} s ; ${VIDEO.duree_s} s annoncées`);
      assert.deepEqual([d.piste, d.langue], ['captions', 'fr']);
      assert.ok(d.repliques >= DEMO.length, `${d.repliques} répliques`);
      assert.equal(d.telechargement, VIDEO.fichier);
      assert.deepEqual(await axe(page), [], `fenêtre de la vidéo (${style})`);
      // lancer la démo depuis la fenêtre ; Échap ferme la fenêtre
      await page.keyboard.press('Escape');
      assert.equal(await page.getByRole('dialog').count(), 0);
      await page.goto(`${env.adresse}?panneau=video`);
      await page.getByRole('dialog', { name: 'Vidéo de présentation' }).waitFor();
      await page.getByRole('button', { name: 'Lancer la démo interactive' }).click();
      await page.locator('.hf-carte-parcours').waitFor();
      assert.equal(await page.getByRole('dialog').count(), 0);
      assert.deepEqual(journal.horsOrigine, []);
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    }
  } finally {
    await env.fermer();
  }
});
