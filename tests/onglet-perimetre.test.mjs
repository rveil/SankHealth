// Case du périmètre choisi, en onglet ouvert sur la bande bleue (retour de l'auteur, lot ergonomie) :
// aucune ligne au droit de la case, congés concaves qui finissent exactement sur la bande (même fond, aucun
// interstice), contour continu ; à toutes les largeurs et dans les quatre styles. Contrôle au pixel, sur
// une capture décodée par le navigateur lui-même.

import test from 'node:test';
import assert from 'node:assert/strict';
import { SAUT, demarrer, ouvrir, dessinAJour, playwright } from './navigateur.mjs';
import { STYLES } from '../src/etat.js';

// pixels RVB d'une capture PNG, lus dans un canevas de la page
async function pixels(page, buf) {
  return page.evaluate(async src => {
    const img = new Image(); img.src = src; await img.decode();
    const c = document.createElement('canvas'); c.width = img.width; c.height = img.height;
    const g = c.getContext('2d'); g.drawImage(img, 0, 0);
    return { w: img.width, h: img.height, d: [...g.getImageData(0, 0, img.width, img.height).data] };
  }, 'data:image/png;base64,' + buf.toString('base64'));
}
const proche = (a, b, tol = 4) => a.every((v, i) => Math.abs(v - b[i]) <= tol);

test('onglet du périmètre : aucune ligne sous la case, congés raccordés à la bande (4 styles, 6 largeurs)', { skip: SAUT, timeout: 300000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const largeurs = [[1920, 900], [1440, 900], [1280, 720], [1024, 768], [800, 900], ['telephone']];
    for (const [w, h] of largeurs) {
      const opt = w === 'telephone' ? { ...playwright.devices['iPhone 13'], deviceScaleFactor: 1 } : { viewport: { width: w, height: h } };
      const { page, contexte, journal } = await ouvrir(env, { ...opt, volet: 'replie' });
      for (const style of STYLES) for (const perim of ['csbm', 'ondam', 'pathologies']) {
        await page.goto(`${env.adresse}?style=${style}&perimetre=${perim}`);
        await page.waitForSelector('[data-noeud]');
        await dessinAJour(page);
        const m = await page.evaluate(() => {
          const t = document.querySelector('.hf-indicateur.choix.actif'), b = document.querySelector('.hf-sous-titre');
          // téléphone : la case peut être hors du ruban visible ; il défile jusqu'à elle
          const ruban = t.closest('.hf-ruban'), rr = ruban.getBoundingClientRect(), rt = t.getBoundingClientRect();
          if (rt.left < rr.left || rt.right > rr.right) ruban.scrollLeft += rt.left - rr.left - (rr.width - rt.width) / 2;
          const r = t.getBoundingClientRect(), rb = b.getBoundingClientRect();
          const couleur = v => { const e = document.createElement('i'); e.style.background = v; document.body.append(e); const c = getComputedStyle(e).backgroundColor; e.remove(); return c.match(/[\d.]+/g).slice(0, 3).map(Number); };
          const fond = getComputedStyle(b).backgroundColor.match(/[\d.]+/g).slice(0, 3).map(Number);
          const conge = parseFloat(getComputedStyle(t).getPropertyValue('--conge')) || 8;
          return { x: r.left, droite: r.right, bas: r.bottom, bande: rb.top, fond, etat: couleur('var(--etat)'), conge, w: innerWidth };
        });
        const nom = `${w} ${style} ${perim}`;
        assert.ok(Math.abs(m.bas - m.bande) < 0.6, `${nom} : la case touche la bande (${m.bas} ; ${m.bande})`);
        // fenêtre de capture : sous la case et ses congés, de part et d'autre de son bas
        const x0 = Math.max(0, Math.floor(m.x - m.conge - 4)), x1 = Math.min(m.w, Math.ceil(m.droite + m.conge + 4));
        const y0 = Math.floor(m.bas - m.conge - 4);
        const buf = await page.screenshot({ clip: { x: x0, y: y0, width: x1 - x0, height: m.conge + 10 } });
        const P = await pixels(page, buf);
        const px = (x, y) => { const i = (Math.round(y - y0) * P.w + Math.round(x - x0)) * 4; return P.d.slice(i, i + 3); };
        // 1. au droit de la case, sur les deux rangées qui encadrent la jonction : le fond de la bande, aucun filet
        const dedans = [];
        for (let x = Math.ceil(m.x + 2); x < Math.floor(m.droite - 2); x++) {
          // le liseré gauche de la bande (4 px, accent du périmètre) n'est pas une ligne au droit de la case
          if (x < 6 || x > m.w - 2) continue;
          for (const y of [m.bas - 1.5, m.bas + 0.5]) if (!proche(px(x, y), m.fond)) dedans.push([x, Math.round(y), px(x, y).join(',')]);
        }
        assert.deepEqual(dedans.slice(0, 3), [], `${nom} : ligne au droit de la case`);
        // 2. congés : juste à l'extérieur du bas de la case, le fond de la bande (aucun interstice) ; plus haut,
        // hors du congé, le fond de la page
        for (const [x, cote] of [[m.x - 1.5, 'gauche'], [m.droite + 0.5, 'droite']]) {
          if (x < 1 || x > m.w - 2) continue; // case contre le bord de l'écran (ruban du téléphone)
          assert.ok(proche(px(x, m.bas - 1.5), m.fond, 12), `${nom} : congé ${cote} plein jusqu'à la bande (${px(x, m.bas - 1.5)} ; ${m.fond})`);
          const haut = px(cote === 'gauche' ? x - m.conge + 1 : x + m.conge - 1, m.bas - m.conge + 0.5);
          assert.ok(!proche(haut, m.fond, 2) || proche(m.fond, haut, 0), `${nom} : congé ${cote} concave`);
        }
      }
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    }
  } finally { await env.fermer(); }
});

test('plein écran, bandeau et barre d’outils affichés : la bande du périmètre entre le bandeau et la barre', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const w of [1440, 1024]) {
      const { page, contexte, journal } = await ouvrir(env, { viewport: { width: w, height: 900 }, volet: 'replie' });
      await page.goto(env.adresse);
      await page.waitForSelector('[data-noeud]');
      await page.keyboard.press('p');
      await page.waitForSelector('.hf-root.presentation');
      const ordre = () => page.evaluate(() => {
        const r = s => { const e = document.querySelector(s); return e && e.offsetParent ? e.getBoundingClientRect() : null; };
        return { ind: r('.hf-indicateurs'), bande: r('.hf-sous-titre'), outils: r('.hf-outils') };
      });
      // sans les commandes : la barre ne porte que le titre de la vue, la bande dessous
      let o = await ordre();
      assert.ok(o.bande && o.outils && o.bande.top >= o.outils.bottom - 0.5, `${w} : bande sous le titre de la présentation`);
      await page.locator('button').filter({ hasText: '\u2630' }).click();
      await page.waitForSelector('.hf-root.presentation.commandes-visibles');
      o = await ordre();
      assert.ok(Math.abs(o.bande.top - o.ind.bottom) < 0.6, `${w} : bande collée au bandeau (${o.bande.top} ; ${o.ind.bottom})`);
      assert.ok(o.outils.top >= o.bande.bottom - 0.5, `${w} : barre d’outils sous la bande (${o.outils.top} ; ${o.bande.bottom})`);
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    }
  } finally { await env.fermer(); }
});
