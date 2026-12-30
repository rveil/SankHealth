// Contrôles d'accessibilité automatisés (Playwright + Chromium, si disponibles) :
// règles WCAG 2.1 A et AA d'axe-core (copie sous tests/outils/axe, injectée
// dans la page, jamais servie par le site), et contrastes des textes du
// diagramme (SVG), calculés, dans les deux styles.

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { RACINE, lireJson } from './aides.mjs';
import { SAUT, demarrer, ouvrir, dessinAJour, basculer, filtrer, couleurs, style as choisirStyle, reinitialiser, vueTableau } from './navigateur.mjs';
import { contraste } from '../src/interface/contraste.js';

const DETAIL = { Financeurs: 'fin', 'Offreurs de soins': 'off', Destinations: 'dest' };
const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');

async function axe(page, contexte = document => document) {
  await page.addScriptTag({ path: AXE });
  const r = await page.evaluate(async () => {
    const res = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] });
    return res.violations.map(v => `${v.id} (${v.impact}) : ${v.help} — ${v.nodes.slice(0, 4).map(n => n.target.join(' ')).join(' | ')}`);
  });
  return r;
}

// Textes du diagramme : couleur de remplissage et fond du diagramme. Les
// textes estompés (survol, filtre) sont exclus, comme les éléments inactifs.
function textesSvg(page) {
  return page.evaluate(() => {
    const svg = document.querySelector('.hf-diagramme svg');
    const fond = svg.querySelector(':scope > rect').getAttribute('fill');
    const hex = c => { const m = c.match(/\d+/g); return '#' + m.slice(0, 3).map(v => (+v).toString(16).padStart(2, '0')).join(''); };
    return [...svg.querySelectorAll('text')].filter(t => {
      for (let e = t; e && e !== svg; e = e.parentElement) if (e.getAttribute('opacity') && +e.getAttribute('opacity') < 1) return false;
      return t.textContent.trim();
    }).map(t => {
      // titre-bascule ou en-tête enfoncé (version 0.70.0) : le texte est sur le fond de sa pastille
      const pastille = t.parentElement && t.parentElement.querySelector(':scope > rect[data-entete-fond]');
      const f = pastille && pastille.getAttribute('fill') !== 'none' ? pastille.getAttribute('fill') : fond;
      return { texte: t.textContent.trim().slice(0, 40), couleur: hex(getComputedStyle(t).fill), fond: f };
    });
  });
}

test('accessibilité : axe-core (WCAG 2.1 AA) et contrastes du diagramme', { skip: SAUT, timeout: 600000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    // mouvement réduit : pas de transition de couleur pendant les mesures
    const { page } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const puce = nom => page.getByRole('button', { name: nom, exact: true });
    // quatre styles de dessin (version 0.72.0) : chaque test de contraste passe dans chacun
    const STYLES = { Sobre: 'sobre', 'Éditorial': 'editorial', 'Contraste élevé': 'contraste', Daltonisme: 'daltonisme' };
    for (const style of Object.keys(STYLES)) {
      await t.test(`style ${style} : page`, async () => {
        await choisirStyle(page, STYLES[style]);
        await page.mouse.move(2, 2);
        await page.waitForTimeout(400); // fin des transitions de couleur
        assert.deepEqual(await axe(page), []);
      });
      await t.test(`style ${style} : vues et contrastes du diagramme`, async () => {
        const fautes = [];
        for (const vue of [['CSBM'], ['ONDAM'], ['DCSi'], ['CSBM', 'Financeurs', 'Offreurs de soins', 'Destinations']]) {
          for (const b of vue) await (DETAIL[b] ? basculer(page, DETAIL[b]) : puce(b).click());
          await page.mouse.move(2, 2);
          for (const x of await textesSvg(page)) {
            const r = contraste(x.couleur, x.fond);
            if (r < 4.5) fautes.push(`${vue.join('+')} : « ${x.texte} » ${x.couleur} sur ${x.fond} = ${r.toFixed(2)}`);
          }
          // retour au premier niveau (un seul cran par colonne depuis la version 0.81)
          if (vue.length > 1) for (const b of vue.slice(1)) await basculer(page, DETAIL[b]);
        }
        assert.deepEqual(fautes, []);
      });
      await t.test(`style ${style} : fenêtres`, async () => {
        // sélection : bloc mis en avant, fiche dans le panneau latéral, bandeau (au cran des dix blocs, version 0.80.0)
        await basculer(page, 'off');
        await page.locator('[data-noeud="agg_es_pub"]').click();
        await page.locator('.hf-panneau').waitFor();
        await dessinAJour(page);
        assert.deepEqual(await axe(page), [], 'sélection et panneau de la fiche');
        await page.keyboard.press('Escape');
        await page.locator('.hf-panneau').waitFor({ state: 'detached' });
        await page.keyboard.press('Escape');
        await page.locator('.hf-entite').waitFor({ state: 'detached' });
        await vueTableau(page);
        await page.locator('#hf-tableau-vue').waitFor();
        assert.deepEqual(await axe(page), [], 'tableau des flux');
        await page.keyboard.press('Escape');
        await page.locator('#hf-tableau-vue').waitFor({ state: 'detached' });
        await page.getByRole('button', { name: /^Prototype/ }).click();
        await page.getByRole('dialog').waitFor();
        assert.deepEqual(await axe(page), [], 'limites');
        // puces d'un point (version 0.62.1) : liste imbriquée sous son texte
        const nbPuces = lireJson('data/textes.json').limites.points.reduce((n, x) => n + (x.puces || []).length, 0);
        assert.equal(await page.locator('.hf-fenetre ul.limites > li > ul.limites-puces > li').count(), nbPuces, 'puces du panneau « Limites »');
        await page.keyboard.press('Escape');
        await page.getByRole('dialog').waitFor({ state: 'detached' });
        // lot 3 : Explorer (index, puis résultats de recherche), fiche enrichie,
        // vue filtrée, vue d'entité et comparaison
        await page.getByRole('button', { name: 'Explorer', exact: true }).click();
        await page.getByRole('dialog').waitFor();
        assert.deepEqual(await axe(page), [], 'explorer');
        await page.getByLabel(/Rechercher un financeur/).fill('kiné');
        assert.deepEqual(await axe(page), [], 'résultats de recherche');
        await page.keyboard.press('Enter');
        await page.locator('.hf-panneau [data-onglet="detail"]').click(); // mise en perspective : onglet « Détail » (version 0.71.0)
        await page.locator('.hf-perspective').waitFor();
        await page.getByRole('dialog').waitFor({ state: 'detached' });
        assert.deepEqual(await axe(page), [], 'fiche mise en perspective');
        await page.keyboard.press('Escape');
        await page.locator('.hf-panneau').waitFor({ state: 'detached' });
        await page.getByLabel('Comparer à').selectOption('2021');
        await filtrer(page, 'fin', 'menages');
        await page.mouse.move(2, 2);
        await page.waitForTimeout(300);
        assert.deepEqual(await axe(page), [], 'vue filtrée, centrée, comparée');
        await reinitialiser(page);
        await basculer(page, 'off');
        // zoom sur un bloc, puis sur un type (niveau 2) : bandeau unique,
        // fil d'Ariane, sélecteur « Décomposer », panneau de la fiche
        await page.locator('[data-noeud="agg_es_pub"]').click();
        await page.locator('[data-noeud="agg_es_pub"]').click();
        await page.locator('[data-noeud="ch"]').click();
        await page.locator('[data-noeud="ch"]').click();
        await page.locator('[data-noeud="ch_moins_20"]').waitFor();
        await dessinAJour(page);
        await page.mouse.move(2, 2);
        await page.waitForTimeout(300);
        assert.deepEqual(await axe(page), [], 'zoom décomposé');
        const fautes = [];
        for (const x of await textesSvg(page)) if (contraste(x.couleur, x.fond) < 4.5) fautes.push(`« ${x.texte} » ${x.couleur} sur ${x.fond}`);
        assert.deepEqual(fautes, [], 'contrastes de la vue détaillée');
        await page.locator('[data-noeud="ch_moins_20"]').click();
        await page.locator('#hf-fiche-titre', { hasText: /moins de 20/ }).waitFor();
        assert.deepEqual(await axe(page), [], 'fiche d’un membre de niveau 2');
        // fiche agrandie et menu d'un tableau ouvert (version 0.98.0)
        await page.getByRole('button', { name: 'Agrandir la fiche' }).click();
        await page.getByRole('dialog').locator('.hf-export-bouton:visible').first().click();
        assert.deepEqual(await axe(page), [], 'fiche agrandie, téléchargement ouvert');
        await page.keyboard.press('Escape');
        await page.keyboard.press('Escape');
        await page.getByRole('dialog').waitFor({ state: 'detached' });
        await page.keyboard.press('Escape');
        await reinitialiser(page);
        // choix des parcours thématiques ; démo : carte d'étape ; question d'« Explorer » : carte de lecture
        await page.getByRole('button', { name: 'Thèmes', exact: true }).click();
        await page.getByRole('dialog').waitFor();
        assert.deepEqual(await axe(page), [], 'fenêtre « Thèmes »');
        await page.keyboard.press('Escape');
        await page.getByRole('button', { name: 'Démo', exact: true }).click();
        await page.locator('.hf-carte-parcours').waitFor();
        await page.getByRole('button', { name: 'Suivant →' }).click();
        await page.waitForTimeout(300);
        assert.deepEqual(await axe(page), [], 'carte de démo');
        await page.getByRole('button', { name: 'Quitter la démo' }).click();
        await page.getByRole('button', { name: 'Explorer', exact: true }).click();
        await page.getByRole('dialog').waitFor();
        assert.deepEqual(await axe(page), [], 'explorer : onglet « Rechercher »');
        for (const onglet of ['Arborescences', 'Questions']) {
          await page.getByRole('tab', { name: onglet }).click();
          assert.deepEqual(await axe(page), [], `explorer : onglet « ${onglet} »`);
        }
        await page.locator('[data-question="generalistes"]').click();
        await page.locator('.hf-carte-parcours').waitFor();
        await page.waitForTimeout(300);
        assert.deepEqual(await axe(page), [], 'carte de question');
        await page.getByRole('button', { name: 'Fermer la question' }).click();
        await reinitialiser(page);
        // menu « Télécharger », légende dépliée, fenêtre d'aide
        await page.getByRole('button', { name: 'Télécharger', exact: true }).click();
        await page.locator('[data-bande="legende"]').click();
        assert.deepEqual(await axe(page), [], 'menu « Télécharger » et légende dépliée');
        await page.keyboard.press('Escape');
        await page.locator('[data-bande="sources"]').click();
        assert.deepEqual(await axe(page), [], 'panneau « Sources »');
        await page.keyboard.press('Escape');
        await page.getByRole('button', { name: /^Aide/ }).click();
        await page.getByRole('dialog').waitFor();
        assert.deepEqual(await axe(page), [], 'aide');
        await page.keyboard.press('Escape');
        await page.getByRole('dialog').waitFor({ state: 'detached' });
        // fenêtres des titres de colonnes (bouton « i », 0.24.0)
        for (const c of ['offreurs', 'intermediaires']) {
          // « ? » des intermédiaires : visible quand la vue s'y prête (version 0.71.0)
          if (c === 'intermediaires') { await basculer(page, 'off'); await page.locator('[data-noeud="agg_pharma"]').click(); } // cran des dix blocs (version 0.80.0)
          await page.locator(`[data-info="${c}"]`).click();
          await page.getByRole('dialog').waitFor();
          assert.deepEqual(await axe(page), [], 'fenêtre de la colonne ' + c);
          await page.keyboard.press('Escape');
          await page.getByRole('dialog').waitFor({ state: 'detached' });
        }
      });
      await t.test(`style ${style} : commandes actives contrastées (filtres, couleurs, style)`, async () => {
        const fautes = [];
        const hex = x => '#' + x.match(/\d+/g).slice(0, 3).map(v => (+v).toString(16).padStart(2, '0')).join('');
        const mesurer = async (nom, loc) => {
          for (const el of await loc.all()) {
            const [c, f] = await el.evaluate(e => [getComputedStyle(e).color, getComputedStyle(e).backgroundColor]);
            const r = contraste(hex(c), hex(f));
            if (r < 4.5) fautes.push(`${nom} : ${r.toFixed(2)}`);
          }
        };
        await filtrer(page, 'fin', 'secu'); await filtrer(page, 'dest', 'agg_salaires'); await filtrer(page, 'off', 'agg_med');
        await mesurer('menus des filtres actifs', page.locator('.hf-filtre-menu.actif .hf-filtre-bouton'));
        await mesurer('croix des filtres', page.locator('.hf-filtre-retirer'));
        await mesurer('puces des filtres actifs (bandeau)', page.locator('.hf-puce-filtre'));
        // groupe de zoom (version 0.70.0) : icônes sur fond transparent, contraste d'au moins 3:1 avec le fond du diagramme
        for (const el of await page.locator('.hf-icone').all()) {
          const [c, f] = await el.evaluate(e => [getComputedStyle(e).color, getComputedStyle(document.querySelector('.hf-diagramme')).backgroundColor]);
          const r = contraste(hex(c), hex(f));
          if (r < 3) fautes.push(`icône du groupe de zoom : ${r.toFixed(2)}`);
        }
        await couleurs(page, 'amont');
                await page.locator('[data-filtre="flux"] .hf-filtre-bouton').click();
        assert.deepEqual(await axe(page), [], 'menu « Flux » ouvert');
        await page.keyboard.press('Escape');
        await page.locator('[data-filtre="fin"] .hf-filtre-bouton').click();
        assert.deepEqual(await axe(page), [], 'menu de filtre ouvert');
        await mesurer('option du menu', page.locator('.hf-filtre-option[aria-selected="true"], .hf-filtre-option.actif'));
        await page.keyboard.press('Escape');
        await reinitialiser(page);
        assert.deepEqual(fautes, []);
      });
    }
    await choisirStyle(page, 'sobre');

    await t.test('téléphone : volet replié (page d’arrivée), puis déplié', async () => {
      const { page: p } = await ouvrir(env, { volet: 'replie', viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true, reducedMotion: 'reduce' });
      assert.deepEqual(await axe(p), []);
      await p.getByRole('button', { name: /^Filtres/ }).tap();
      assert.deepEqual(await axe(p), []);
      await p.locator('[data-filtre="off"] .hf-filtre-bouton').tap();
      assert.deepEqual(await axe(p), [], 'menu de filtre ouvert au téléphone');
    });

    await t.test('ordinateur : page d’arrivée, volet replié, dans les quatre styles', async () => {
      for (const style of ['sobre', 'editorial', 'contraste', 'daltonisme']) {
        const { page: p, contexte } = await ouvrir(env, { volet: 'replie', viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
        await p.goto(env.adresse + '?style=' + style + '&financeur=menages&comparer=2021');
        await p.waitForSelector('[data-noeud]');
        assert.deepEqual(await axe(p), [], style);
        await contexte.close();
      }
    });
  } finally {
    await env.fermer();
  }
});
