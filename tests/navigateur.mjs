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

// Version 0.70.0 : plus de volet « Affichage » ; au téléphone, « Filtres (n) »
// et « Apparence » ouvrent les sections de la barre d'outils (« Exporter », le menu). Les tests qui manipulent les
// filtres la déplient à chaque chargement de page (script d'initialisation) ;
// l'état replié a ses propres tests (option volet: 'replie').
export const DEPLIER_VOLET = () => {
  // au téléphone : « Filtres (n) » et « Apparence » ouverts
  const deplier = () => {
    const bs = [...document.querySelectorAll('.hf-bascule-filtresOuverts[aria-expanded="false"], .hf-bascule-reglagesOuverts[aria-expanded="false"]')].filter(b => b.offsetParent);
    bs.forEach(b => b.click());
    return !!document.querySelector('.hf-bascule-panneau');
  };
  const obs = new MutationObserver(() => { if (deplier()) obs.disconnect(); });
  obs.observe(document, { childList: true, subtree: true });
};

// Choisit un bloc dans le menu de filtre d'une colonne (« fin », « off »,
// « dest ») : son identifiant, ou '' pour « Tous ».
export async function filtrer(page, cle, id) {
  await page.locator(`[data-filtre="${cle}"] .hf-filtre-bouton`).click();
  await page.locator(`[data-filtre="${cle}"] [role="option"][data-option="${id}"]`).click();
}
// Couleurs des flux (« neutre », « amont », « aval ») : menu « Flux » ; style (« sobre », « editorial »,
// « sombre », « contraste », « nb », « daltonisme ») : menu « Style » (version 0.72.0).
export async function couleurs(page, mode) {
  await page.locator('[data-filtre="flux"] .hf-filtre-bouton').click();
  await page.locator(`[data-filtre="flux"] [role="option"][data-option="${mode}"]`).click();
}
export async function style(page, nom) {
  if ((await page.locator('.hf-root').getAttribute('data-style')) === nom) return;
  await page.locator('[data-filtre="style"] .hf-filtre-bouton').click();
  await page.locator(`[data-filtre="style"] [role="option"][data-option="${nom}"]`).click();
}
// Tableau des flux (version 0.70.0) : entrée « Voir le tableau des flux » du menu « Partager ».
export const vueTableau = page => partager(page, 'Voir le tableau des flux');
// Vue par défaut, année et style gardés (le bouton « Réinitialiser » a disparu en 0.70.0) : l'adresse de base.
export async function reinitialiser(page) {
  const u = new URL(page.url()), q = new URLSearchParams();
  for (const k of ['annee', 'style']) if (u.searchParams.get(k)) q.set(k, u.searchParams.get(k));
  await page.goto(u.origin + u.pathname + (q.toString() ? '?' + q : ''));
  await page.waitForSelector('[data-noeud]');
  await dessinAJour(page);
}
// Onglet de la fiche (version 0.71.0) : « essentiel », « evolution », « detail », « sources ».
export async function onglet(page, id) {
  const o = page.locator(`.hf-panneau [data-onglet="${id}"]`);
  await o.waitFor();
  if (await o.getAttribute('aria-selected') !== 'true') await o.click();
}
// Bascule du titre d'une colonne (« fin », « off », « dest »).
export const basculer = (page, cle) => page.locator(`[data-bascule="${cle}"][role="button"]`).click();

// Clique une entrée d'un des menus de la section « Diffuser » (version 0.71.0) :
// « Télécharger » (images, classeur, CSV, JSON, impression) ou « Partager »
// (lien, code d'intégration, tableau des flux). Au téléphone, le bouton
// « Diffuser » déplie d'abord la section.
const ENTREES_PARTAGER = /lien|code d.intégration|tableau des flux/i;
export async function partager(page, nom) {
  const section = page.locator('.hf-bascule-diffuser');
  if (await section.isVisible() && await section.getAttribute('aria-expanded') !== 'true') await section.click();
  const cle = ENTREES_PARTAGER.test(String(nom)) ? 'partager' : 'telecharger';
  const menu = page.locator(`.hf-menu-bouton[data-menu-bouton="${cle}"]`);
  if (await menu.getAttribute('aria-expanded') !== 'true') await menu.click();
  const entree = page.locator('#hf-menu-' + cle).getByRole('button', { name: nom });
  await entree.click();
  return entree;
}

// Ouvre la page dans un nouveau contexte ; consigne les requêtes hors origine
// et les erreurs de la page.
export async function ouvrir(env, { volet = 'ouvert', ...options } = {}) {
  const contexte = await env.navigateur.newContext({ acceptDownloads: true, ...options });
  if (volet === 'ouvert') await contexte.addInitScript(DEPLIER_VOLET);
  const page = await contexte.newPage();
  const journal = { horsOrigine: [], erreurs: [] };
  page.on('request', r => { const u = r.url(); if (!u.startsWith(env.origine + '/') && !u.startsWith('data:') && !u.startsWith('blob:')) journal.horsOrigine.push(u); });
  page.on('pageerror', e => journal.erreurs.push('pageerror : ' + e.message));
  page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') journal.erreurs.push(`console.${m.type()} : ${m.text()}`); });
  await page.route(url => !url.href.startsWith(env.origine + '/') && url.protocol !== 'data:' && url.protocol !== 'blob:', route => route.abort());
  await page.goto(env.adresse);
  await page.waitForSelector('[data-noeud]', { timeout: 30000 });
  // les volets dépliés par le script d'initialisation réduisent la zone du diagramme
  if (volet === 'ouvert') await voletsDeplies(page);
  await dessinAJour(page);
  return { page, contexte, journal };
}

// Attend que la barre des filtres soit dépliée (au téléphone ; ailleurs elle l'est toujours).
export async function voletsDeplies(page) {
  await page.locator('#hf-filtres').waitFor();
}

// Attend que le diagramme soit redessiné à la taille de sa zone. Après un
// changement de mise en page (volet, présentation, carte de lecture), la zone
// change d'abord ; le dessin suit à l'image suivante (ResizeObserver). Entre
// les deux, le dessin précédent est étiré dans la nouvelle zone : une mesure
// prise à ce moment-là (taille des textes, positions) est fausse.
export function dessinAJour(page) {
  return page.waitForFunction(() => {
    const svg = document.querySelector('.hf-diagramme svg'), zone = document.querySelector('.hf-diagramme');
    if (!svg || !zone) return false;
    const r = zone.getBoundingClientRect(), v = svg.viewBox.baseVal;
    return r.height > 0 && v.height > 0 && Math.abs(v.width / v.height - r.width / r.height) < 0.01;
  });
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

// Libellés du diagramme qui recouvrent un nœud ou un libellé d'une autre
// colonne (rectangles à l'écran, tolérance d'un pixel).
export function chevauchementsLibelles(page) {
  return page.evaluate(() => {
    const svg = document.querySelector('.hf-diagramme svg');
    const boite = el => el.getBoundingClientRect();
    const coupe = (a, b) => a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1;
    const libelles = [...svg.querySelectorAll('text[data-col]')].map(t => ({ col: +t.dataset.col, texte: t.textContent, r: boite(t) }));
    const noeuds = [...svg.querySelectorAll('[data-noeud]')].map(g => ({ id: g.dataset.noeud, col: +g.dataset.col, r: boite(g.querySelector('rect')) }));
    const fautes = [];
    for (const l of libelles) {
      for (const n of noeuds) if (n.col !== l.col && coupe(l.r, n.r)) fautes.push(`« ${l.texte} » sur le nœud ${n.id}`);
      for (const m of libelles) if (m.col > l.col && coupe(l.r, m.r)) fautes.push(`« ${l.texte} » sur « ${m.texte} »`);
    }
    return fautes;
  });
}
