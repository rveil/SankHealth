// Outils communs aux tests dans un navigateur (Playwright + Chromium), s'ils
// sont installés sur la machine : sinon les tests sont sautés.

import { createRequire } from 'node:module';
import { creerServeur, PREFIXE } from '../outils/serveur.mjs';

let pw = null;
try { pw = createRequire(import.meta.url)('playwright'); } catch { /* absent */ }
export const playwright = pw;
export const SAUT = pw ? false : 'Playwright non disponible';

// Lance le serveur local et Chromium. Renvoie null (et saute le test) si
// Chromium ne démarre pas.
export async function demarrer(t) {
  let navigateur;
  try { navigateur = await pw.chromium.launch(); } catch (e) { t.skip('Chromium non disponible : ' + e.message.split('\n')[0]); return null; }
  const serveur = creerServeur();
  await new Promise(r => serveur.listen(0, '127.0.0.1', r));
  const origine = `http://127.0.0.1:${serveur.address().port}`;
  return {
    navigateur, origine, adresse: origine + PREFIXE,
    async fermer() { await navigateur.close(); serveur.close(); },
  };
}

// Ouvre la page dans un nouveau contexte ; consigne les requêtes hors origine
// et les erreurs de la page.
export async function ouvrir(env, options = {}) {
  const contexte = await env.navigateur.newContext({ acceptDownloads: true, ...options });
  const page = await contexte.newPage();
  const journal = { horsOrigine: [], erreurs: [] };
  page.on('request', r => { const u = r.url(); if (!u.startsWith(env.origine + '/') && !u.startsWith('data:') && !u.startsWith('blob:')) journal.horsOrigine.push(u); });
  page.on('pageerror', e => journal.erreurs.push('pageerror : ' + e.message));
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') journal.erreurs.push(`console.${m.type()} : ${m.text()}`); });
  await page.route(url => !url.href.startsWith(env.origine + '/') && url.protocol !== 'data:' && url.protocol !== 'blob:', route => route.abort());
  await page.goto(env.adresse);
  await page.waitForSelector('[data-noeud]', { timeout: 30000 });
  return { page, contexte, journal };
}

// Débordement horizontal de la page (en pixels CSS).
export function debordement(page) {
  return page.evaluate(() => {
    const d = document.documentElement, r = document.querySelector('.hf-root');
    return Math.max(d.scrollWidth - d.clientWidth, r ? r.scrollWidth - r.clientWidth : 0);
  });
}

// Pointeurs tactiles simulés (Playwright ne sait toucher que d'un doigt).
export async function gesteTactile(page, etapes) {
  await page.evaluate(etapes => {
    const svg = document.querySelector('.hf-diagramme svg');
    const fond = svg.querySelector(':scope > rect');
    for (const [type, id, x, y] of etapes) {
      const ev = new PointerEvent(type, { pointerId: id, pointerType: 'touch', isPrimary: id === 1, clientX: x, clientY: y, bubbles: true, cancelable: true });
      (type === 'pointerdown' ? fond : window).dispatchEvent(ev);
    }
  }, etapes);
}
