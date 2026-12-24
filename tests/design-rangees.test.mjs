// Rangées du haut (version 0.78.0, design B3 retenu par l'auteur ; docs/design-rangees.md) :
// sous-titre du périmètre sur une ligne entre le bandeau et la barre d'outils, case active reliée
// au sous-titre, bandes « état de la vue » (fil d'Ariane, vue filtrée, comparaison), consigne et
// lien entiers, contour des commandes à 3:1 au moins, bandeau allégé sous 1280 px, groupe flottant
// en trois sous-groupes, téléphone, plein écran, commandes masquées, quatre styles, axe.

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { RACINE } from './aides.mjs';
import { SAUT, demarrer } from './navigateur.mjs';

const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');
const PERIMETRES = ['csbm', 'ondam', 'dcsi', 'pathologies', 'professions', 'etablissements'];
const STYLES = ['sobre', 'editorial', 'contraste', 'daltonisme'];

async function ouvrirPage(env, options, q = '') {
  const contexte = await env.navigateur.newContext({ reducedMotion: 'reduce', ...options });
  const page = await contexte.newPage();
  if (q !== null) await aller(env, page, q);
  return { contexte, page };
}
async function aller(env, page, q) {
  await page.goto(env.adresse + (q ? '?' + q : ''));
  await page.waitForSelector('[data-noeud]');
  await page.evaluate(() => document.fonts.ready);
}

// couleurs calculées (rgb() ou color(srgb …)) et contraste WCAG, dans la page
const OUTILS_COULEUR = `
  window.__rgb = c => { const n = c.match(/[\\d.]+/g).map(Number); const srgb = /color\\(srgb/.test(c); return n.slice(0, 3).map(v => srgb ? v * 255 : v); };
  window.__lum = c => { const [r, g, b] = __rgb(c).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  window.__ratio = (a, b) => { const [x, y] = [__lum(a), __lum(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
`;

test('rangées du haut : sous-titre, consigne, état de la vue, contours, bandeau, groupe flottant', { skip: SAUT, timeout: 400000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    await t.test('sous-titre sur une ligne, de 1024 à 1920 px, entre le bandeau et la barre d’outils', async () => {
      for (const largeur of [1024, 1280, 1440, 1920]) {
        const { contexte, page } = await ouvrirPage(env, { viewport: { width: largeur, height: 900 } }, null);
        for (const per of PERIMETRES) {
          await aller(env, page, 'perimetre=' + per);
          const r = await page.evaluate(() => {
            const t = document.querySelector('.hf-sous-titre-texte'), y = s => document.querySelector(s).getBoundingClientRect().top;
            return { lignes: Math.round(t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight)), deborde: t.scrollWidth - t.clientWidth,
              ellipse: getComputedStyle(t).textOverflow, ordre: y('.hf-indicateurs') < y('.hf-sous-titre') && y('.hf-sous-titre') < y('#hf-barre-outils') };
          });
          assert.equal(r.lignes, 1, `${largeur} px, ${per} : une ligne`);
          assert.ok(r.deborde <= 0, `${largeur} px, ${per} : sans débordement`);
          assert.notEqual(r.ellipse, 'ellipsis', `${largeur} px, ${per} : sans points de suspension`);
          assert.ok(r.ordre, `${largeur} px, ${per} : entre le bandeau et la barre`);
        }
        await contexte.close();
      }
    });

    await t.test('« i » et « Tout savoir sur ce périmètre » : fenêtre sur la rubrique « Définition » (version 0.79.0)', async () => {
      const { contexte, page } = await ouvrirPage(env, { viewport: { width: 1440, height: 900 } }, 'perimetre=professions');
      for (const sel of ['.hf-indicateur.choix.actif .hf-tuile-info', '.hf-sous-titre-fenetre']) {
        await page.locator(sel).click();
        await page.getByRole('dialog').waitFor();
        assert.equal(await page.locator('[data-info-onglet="professions"]').getAttribute('aria-selected'), 'true', sel);
        assert.equal(await page.locator('[data-info-rubrique="definition"]').getAttribute('aria-selected'), 'true', sel);
        assert.match(await page.locator('.hf-info-perimetre').textContent(), /Salaires bruts et revenus libéraux avant cotisations des professionnels de la CSBM[\s\S]*\(\d+.+Md€\sen\s\d{4}/);
        await page.keyboard.press('Escape');
        await page.getByRole('dialog').waitFor({ state: 'detached' });
      }
      assert.equal(await page.locator('.hf-sous-titre-plus, #hf-sous-titre-long').count(), 0, 'plus de dépliant');
      await contexte.close();
    });

    await t.test('consigne sur une ligne et lien « Comment lire ce diagramme » entier, de 1024 à 1920 px', async () => {
      for (const largeur of [1024, 1100, 1280, 1440, 1920]) {
        const { contexte, page } = await ouvrirPage(env, { viewport: { width: largeur, height: 900 } }, null);
        // version 0.80.0 : le fil d'Ariane remplace la consigne quand un bloc est choisi (pas de cas « entite »)
        for (const q of PERIMETRES.map(x => 'perimetre=' + x).concat(['financeur=amc&comparer=2021'])) {
          await aller(env, page, q);
          const r = await page.evaluate(() => {
            const t = document.querySelector('.hf-consigne-texte'), a = t.querySelector('a'), c = document.querySelector('.hf-bandes');
            const ra = a.getBoundingClientRect(), rc = c.getBoundingClientRect();
            return { lignes: Math.round(t.getBoundingClientRect().height / (parseFloat(getComputedStyle(t).fontSize) * 1.3)), morceaux: a.getClientRects().length,
              dedans: ra.top >= rc.top && ra.bottom <= rc.bottom && ra.right <= rc.right,
              // « Lire de gauche à droite : » affiché, ou première lettre de la consigne en capitale
              majuscule: [...t.querySelectorAll('.hf-consigne-long')].some(x => !x.querySelector('a') && x.getBoundingClientRect().width > 1)
                || getComputedStyle(t.querySelector('.hf-consigne-coeur'), '::first-letter').textTransform === 'uppercase' };
          });
          assert.equal(r.lignes, 1, `${largeur} px, ${q} : consigne sur une ligne`);
          assert.equal(r.morceaux, 1, `${largeur} px, ${q} : lien entier`);
          assert.ok(r.dedans, `${largeur} px, ${q} : lien dans la rangée`);
          assert.ok(r.majuscule, `${largeur} px, ${q} : la consigne commence par une majuscule`);
        }
        await contexte.close();
      }
    });

    await t.test('case active reliée au sous-titre ; bandes d’état (fil d’Ariane, comparaison) ; consigne sur blanc', async () => {
      const { contexte, page } = await ouvrirPage(env, { viewport: { width: 1440, height: 900 } }, 'entite=chu_chr&isoler=1');
      const r = await page.evaluate(() => {
        const cs = s => getComputedStyle(document.querySelector(s)), rect = s => document.querySelector(s).getBoundingClientRect();
        const actif = '.hf-indicateur.choix.actif';
        return {
          contigu: Math.abs(rect(actif).bottom - rect('.hf-sous-titre').top) <= 1.01, raccord: (b => /radial-gradient/.test(b) && b.includes(cs('.hf-sous-titre').backgroundColor))(getComputedStyle(document.querySelector(actif), '::after').backgroundImage),
          anglesArrondis: parseFloat(cs(actif).borderTopLeftRadius) > 0 && parseFloat(cs(actif).borderBottomLeftRadius) === 0,
          memeFond: cs(actif).backgroundColor === cs('.hf-sous-titre').backgroundColor,
          filetBas: cs(actif).borderBottomColor === cs('.hf-sous-titre').backgroundColor,
          libellePlein: cs(actif + ' .hf-choix').backgroundColor !== cs('.hf-sous-titre').backgroundColor,
          ariane: cs('.hf-bandes > .hf-bandeau-vue').backgroundColor === cs('.hf-sous-titre').backgroundColor,
          consigne: cs('.hf-consigne').backgroundColor === 'rgb(255, 255, 255)',
          outils: cs('#hf-barre-outils').backgroundColor !== 'rgb(255, 255, 255)',
        };
      });
      for (const [k, v] of Object.entries(r)) assert.ok(v, k);
      await aller(env, page, 'financeur=amc&comparer=2021');
      const comp = await page.evaluate(() => getComputedStyle(document.querySelector('.hf-bandeau.hf-comparaison')).backgroundColor === getComputedStyle(document.querySelector('.hf-sous-titre')).backgroundColor);
      assert.ok(comp, 'bande de comparaison dans le bleu d’état');
      await contexte.close();
    });

    await t.test('quatre styles : contour des commandes à 3:1, état de la vue distinct, axe', async () => {
      const { contexte, page } = await ouvrirPage(env, { viewport: { width: 1440, height: 900 } }, null);
      for (const style of STYLES) {
        await aller(env, page, `style=${style}&entite=chu_chr&isoler=1`);
        await page.addScriptTag({ content: OUTILS_COULEUR });
        const r = await page.evaluate(() => {
          const cs = s => getComputedStyle(document.querySelector(s));
          const bord = cs('[data-filtre="fin"] .hf-filtre-bouton').borderTopColor;
          const teinte = cs('#hf-barre-outils').backgroundColor, panneau = cs('.hf-consigne').backgroundColor;
          const st = cs('.hf-sous-titre');
          return { surTeinte: __ratio(bord, teinte), surBlanc: __ratio(bord, panneau),
            fondDistinct: st.backgroundColor !== panneau, contourEtat: __ratio(st.borderTopColor, panneau), trait: st.boxShadow };
        });
        assert.ok(r.surTeinte >= 3, `${style} : contour ${r.surTeinte.toFixed(2)}:1 sur la teinte`);
        assert.ok(r.surBlanc >= 3, `${style} : contour ${r.surBlanc.toFixed(2)}:1 sur le blanc`);
        // Sobre et Éditorial : l'aplat se distingue ; Daltonisme et Contraste élevé : contour et trait à 3:1
        if (style === 'sobre' || style === 'editorial') assert.ok(r.fondDistinct, `${style} : fond d’état distinct du blanc`);
        else { assert.ok(r.contourEtat >= 3, `${style} : contour d’état ${r.contourEtat.toFixed(2)}:1`); assert.match(r.trait, /inset/, `${style} : trait à gauche`); }
        await page.addScriptTag({ path: AXE });
        const fautes = await page.evaluate(async () => {
          const out = [];
          for (const s of ['.hf-indicateurs', '.hf-sous-titre', '#hf-barre-outils', '.hf-bandes', '.hf-zoom-flottant']) {
            const v = (await window.axe.run(document.querySelector(s), { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] }, resultTypes: ['violations'] })).violations;
            out.push(...v.map(x => s + ' : ' + x.id));
          }
          return out;
        });
        assert.deepEqual(fautes, [], style);
      }
      await contexte.close();
    });

    await t.test('bandeau allégé sous 1280 px : une ligne de détail par case, hauteur contenue', async () => {
      // version 0.79.0 : familles en panneaux (marge de 3 à 6 px)
      for (const [largeur, max] of [[1024, 96], [1100, 96], [1279, 96], [1280, 128]]) {
        const { contexte, page } = await ouvrirPage(env, { viewport: { width: largeur, height: 900 } });
        const r = await page.evaluate(() => ({
          h: document.querySelector('.hf-indicateurs').getBoundingClientRect().height,
          details: [...document.querySelectorAll('.hf-indicateurs .hf-indicateur')].map(c => [...c.querySelectorAll('.detail')].filter(d => d.offsetParent).length),
          coupes: [...document.querySelectorAll('.hf-indicateurs .detail')].filter(d => d.offsetParent).filter(d => { const r = document.createRange(); r.selectNodeContents(d); return r.getBoundingClientRect().width > d.clientWidth + 0.5; }).map(d => d.textContent.trim()),
          montants: (t => Math.max(...t) - Math.min(...t))([...document.querySelectorAll('.hf-indicateurs .valeur')].map(v => v.getBoundingClientRect().top)),
        }));
        assert.ok(r.h <= max, `${largeur} px : bandeau de ${r.h} px`);
        assert.ok(r.montants <= 1.5, `${largeur} px : montants alignés (écart ${r.montants} px)`);
        if (largeur < 1280) {
          assert.ok(r.details.every(n => n === 1), `${largeur} px : une ligne de détail par case (${r.details})`);
          assert.deepEqual(r.coupes, [], `${largeur} px : détails entiers`);
        }
        await contexte.close();
      }
    });

    await t.test('groupe flottant : Diffuser, Affichage, Naviguer ; carte', async () => {
      const { contexte, page } = await ouvrirPage(env, { viewport: { width: 1440, height: 900 } });
      const groupes = await page.evaluate(() => [...document.querySelectorAll('.hf-zoom-flottant > [role="group"]')].map(g => g.getAttribute('aria-label') + ' : ' + [...g.querySelectorAll('button')].filter(b => b.offsetParent && !b.closest('.hf-menu-liste')).map(b => b.getAttribute('aria-label')).join(', ')));
      assert.deepEqual(groupes, ['Diffuser : Télécharger, Partager', 'Affichage : Plein écran, Masquer les commandes', 'Naviguer : Zoom avant, Zoom arrière, Recentrer le diagramme, Aide : gestes et raccourcis']);
      const carte = await page.evaluate(() => getComputedStyle(document.querySelector('.hf-zoom-flottant')).backgroundColor);
      assert.equal(carte, 'rgb(255, 255, 255)');
      await contexte.close();
    });

    await t.test('plein écran et commandes masquées : le sous-titre suit le titre, la lecture reste', async () => {
      const { contexte, page } = await ouvrirPage(env, { viewport: { width: 1440, height: 900 } });
      await page.locator('.hf-plein-ecran').click();
      await page.waitForSelector('.hf-root.presentation');
      const p = await page.evaluate(() => {
        const y = s => document.querySelector(s).getBoundingClientRect().top;
        return { ordre: y('.hf-titre-presentation') < y('.hf-sous-titre') && y('.hf-sous-titre') < y('.hf-bandes'), bandeau: !document.querySelector('.hf-indicateurs') || !document.querySelector('.hf-indicateurs').offsetParent };
      });
      assert.ok(p.ordre, 'plein écran : titre, sous-titre, consigne');
      assert.ok(p.bandeau, 'plein écran : bandeau masqué');
      await page.locator('.hf-zoom-flottant .hf-plein-ecran').click();
      await page.locator('.hf-bascule-barre').click();
      const m = await page.evaluate(() => ({ bandeau: !document.querySelector('.hf-indicateurs'), barre: !document.querySelector('#hf-barre-outils').offsetParent, sousTitre: !!document.querySelector('.hf-sous-titre').offsetParent, consigne: !!document.querySelector('.hf-bandes').offsetParent }));
      assert.deepEqual(m, { bandeau: true, barre: true, sousTitre: true, consigne: true });
      await contexte.close();
    });

    await t.test('téléphone : sous-titre sur deux lignes au plus, cibles de 44 px', async () => {
      const { contexte, page } = await ouvrirPage(env, { viewport: { width: 390, height: 664 }, isMobile: true, hasTouch: true }, null);
      for (const per of PERIMETRES) {
        await aller(env, page, 'perimetre=' + per);
        const r = await page.evaluate(() => {
          const t = document.querySelector('.hf-sous-titre-texte');
          const cibles = [...document.querySelectorAll('.hf-sous-titre-fenetre, .hf-bandes .hf-consigne-boutons .hf-outil, .hf-zoom-flottant .hf-icone')].filter(b => b.offsetParent).map(b => b.getBoundingClientRect()).filter(b => b.width < 43.5 || b.height < 43.5).length;
          return { lignes: Math.round(t.getBoundingClientRect().height / parseFloat(getComputedStyle(t).lineHeight)), deborde: t.scrollWidth - t.clientWidth, petites: cibles };
        });
        assert.ok(r.lignes <= 2, `${per} : ${r.lignes} lignes`);
        assert.ok(r.deborde <= 0, `${per} : sans débordement`);
        assert.equal(r.petites, 0, `${per} : cibles de 44 px`);
      }
      await contexte.close();
    });
  } finally {
    await env.fermer();
  }
});
