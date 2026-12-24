// Enregistrement des images de la vidéo de présentation (version 0.69.0) :
// Playwright (recordVideo), plan par plan, d'après docs/video/decoupage.json.
// Un curseur est dessiné dans la page (Playwright n'enregistre pas celui du
// système). Actions : voir docs/video/decoupage.json (« choisir » et « carton »
// depuis la version 0.72.0). Chaque plan dure la durée de la voix de l'auteur plus une marge
// (fichiers voix/plan-<n>.<ext>), ou sa durée cible pour un essai sans voix.
//
// Usage : node outils/enregistrer-video.mjs <dossier de travail> [dossier de la voix] [--plans 6-10]
// (--plans : répétition d'une partie des plans, pour contrôler leurs actions)
// Produit, dans le dossier de travail : images.webm et plans.json (début de
// chaque plan dans images.webm, en secondes ; durées). Nécessite Playwright et
// Chromium (non fournis par le dépôt) ; ffprobe pour lire la durée des voix.
// Procédure complète : docs/mise-a-jour.md, « Vidéo de présentation ».

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { creerServeur, PREFIXE } from './serveur.mjs';
import { lireDecoupage, fichierSon, dureesDesPlans } from './video-commun.mjs';

const args = process.argv.slice(2), iPlans = args.indexOf('--plans');
const [premier, dernier] = iPlans >= 0 ? args.splice(iPlans, 2)[1].split('-').map(Number) : [1, Infinity];
const [travail, dossierVoix] = args;
if (!travail) { console.error('Usage : node outils/enregistrer-video.mjs <dossier de travail> [dossier de la voix]'); process.exit(1); }
fs.mkdirSync(travail, { recursive: true });
const D = lireDecoupage();
const dureeSon = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', f], { encoding: 'utf8' }).trim();
const voix = dossierVoix ? D.plans.map((_, i) => { const f = fichierSon(dossierVoix, i + 1); return f ? dureeSon(f) : null; }) : null;
if (voix && voix.some(v => v == null)) console.warn('Attention : voix manquante pour les plans', voix.map((v, i) => (v == null ? i + 1 : null)).filter(Boolean).join(', '), '(durée cible employée).');
const durees = dureesDesPlans(D, voix);

const { chromium } = createRequire(import.meta.url)('playwright');
const serveur = creerServeur();
await new Promise(r => serveur.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${serveur.address().port}${PREFIXE}`;
const { largeur: W, hauteur: H } = D.ecran;
const navigateur = await chromium.launch();
const contexte = await navigateur.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, recordVideo: { dir: travail, size: { width: W, height: H } } });
const t0 = Date.now();
// curseur visible : un disque qui suit la souris, et marque les clics
await contexte.addInitScript(() => {
  addEventListener('DOMContentLoaded', () => {
    const c = document.createElement('div');
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:fixed;z-index:2147483647;left:0;top:0;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:rgba(20,20,20,.35);border:2px solid #fff;box-shadow:0 0 0 1px rgba(0,0,0,.5);pointer-events:none;transition:transform .12s';
    document.body.appendChild(c);
    const pos = JSON.parse(sessionStorage.getItem('curseur-video') || '[960,540]');
    c.style.transform = `translate(${pos[0]}px,${pos[1]}px)`;
    addEventListener('mousemove', e => { c.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; sessionStorage.setItem('curseur-video', JSON.stringify([e.clientX, e.clientY])); }, true);
    addEventListener('mousedown', () => { c.style.background = 'rgba(200,60,40,.55)'; }, true);
    addEventListener('mouseup', () => { c.style.background = 'rgba(20,20,20,.35)'; }, true);
  });
});
const page = await contexte.newPage();
page.on('pageerror', e => console.error('Erreur de page :', e.message));
let souris = [W / 2, H / 2];
const versElement = async sel => {
  const el = page.locator(sel).first();
  await el.waitFor({ timeout: 10000 });
  await el.scrollIntoViewIfNeeded();
  const b = await el.boundingBox();
  const x = b.x + b.width / 2, y = b.y + b.height / 2;
  await page.mouse.move(x, y, { steps: 25 });
  souris = [x, y];
  return el;
};

const plans = [];
try {
  for (const [i, p] of D.plans.entries()) {
    if (i + 1 < premier || i + 1 > (dernier || premier)) continue;
    const debut = (Date.now() - t0) / 1000;
    for (const a of p.actions) {
      if ('aller' in a) { await page.goto(base + 'index.html' + a.aller); await page.waitForSelector('[data-noeud]'); await page.mouse.move(...souris); }
      else if ('aller_page' in a) { await page.goto(base + a.aller_page); await page.waitForLoadState('networkidle'); }
      else if ('attendre' in a) await page.waitForTimeout(a.attendre * 1000);
      // version 0.72.1 (voix de l'auteur) : attendre jusqu'à un instant du plan, pour que l'action suivante
      // tombe quand la voix la nomme ; clic sur le fond du diagramme (retour d'un niveau de zoom)
      else if ('jusqua' in a) { const r = debut + a.jusqua - (Date.now() - t0) / 1000; if (r > 0) await page.waitForTimeout(r * 1000); }
      else if ('cliquer_fond' in a) {
        const b = await page.locator('.hf-diagramme svg').first().boundingBox();
        const x = b.x + b.width * 0.42, y = b.y + 30;
        await page.mouse.move(x, y, { steps: 25 }); souris = [x, y];
        await page.mouse.down(); await page.mouse.up();
      }
      else if ('survoler' in a) await versElement(a.survoler);
      else if ('cliquer' in a) { await versElement(a.cliquer); await page.mouse.down(); await page.mouse.up(); }
      else if ('defiler' in a) await page.locator(a.defiler).first().scrollIntoViewIfNeeded();
      else if ('saisir' in a) { await versElement(a.saisir.cible); await page.locator(a.saisir.cible).first().pressSequentially(a.saisir.texte, { delay: 70 }); }
      else if ('curseur' in a) { await page.mouse.move(a.curseur[0], a.curseur[1], { steps: 25 }); souris = a.curseur; }
      // version 0.72.0 : choisir une option d'une liste (sélecteur, valeur) ; carton de fin (titre, adresse, signature) sur la vue estompée
      else if ('choisir' in a) { await versElement(a.choisir.cible); await page.locator(a.choisir.cible).first().selectOption(a.choisir.valeur); }
      else if ('carton' in a) {
        await page.evaluate(c => {
          const d = document.createElement('div');
          d.setAttribute('data-carton-video', '');
          d.style.cssText = 'position:fixed;inset:0;z-index:2147483646;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:18px;background:rgba(244,242,236,.86);opacity:0;transition:opacity .8s;font-family:"Public Sans",sans-serif;color:#1c2530;text-align:center';
          const t = document.createElement('div'); t.textContent = c.titre; t.style.cssText = 'font:700 54px/1.15 Spectral,serif;max-width:1400px';
          const u = document.createElement('div'); u.textContent = c.adresse; u.style.cssText = 'font-size:30px;color:#2468ab';
          const s = document.createElement('div'); s.textContent = c.signature; s.style.cssText = 'font-size:24px;color:#555d65;margin-top:12px';
          d.append(t, u, s); document.body.appendChild(d);
          requestAnimationFrame(() => { d.style.opacity = '1'; });
        }, a.carton);
      }
    }
    // le plan dure au moins sa durée
    const reste = debut + durees[i] - (Date.now() - t0) / 1000;
    if (reste > 0) await page.waitForTimeout(reste * 1000);
    else console.warn(`Plan ${i + 1} (${p.id}) : actions plus longues que sa durée (${(-reste).toFixed(1)} s de plus).`);
    plans.push({ id: p.id, debut, duree: (Date.now() - t0) / 1000 - debut, voix: voix ? voix[i] : null });
    console.log(`plan ${i + 1} ${p.id} : ${plans.at(-1).duree.toFixed(1)} s`);
  }
} finally {
  await page.close();
  const fichier = await page.video().path();
  await contexte.close();
  await navigateur.close();
  serveur.close();
  fs.renameSync(fichier, path.join(travail, 'images.webm'));
  fs.writeFileSync(path.join(travail, 'plans.json'), JSON.stringify({ largeur: W, hauteur: H, plans }, null, 1) + '\n');
  console.log(path.join(travail, 'images.webm'), path.join(travail, 'plans.json'));
}
