// Enregistrement des images de la vidéo de présentation (version 0.69.0) :
// Playwright, plan par plan, d'après docs/video/decoupage.json. Depuis la version 0.99.4, chaque image affichée est
// reçue du navigateur en JPEG de haute qualité, avec son heure, puis montée à 25 images par seconde (recordVideo
// comprimait trop : textes flous une à deux secondes après chaque changement de vue).
// Un curseur est dessiné dans la page (Playwright n'enregistre pas celui du
// système). Actions : voir docs/video/decoupage.json (« choisir » et « carton »
// depuis la version 0.72.0). Chaque plan dure la durée de la voix de l'auteur plus une marge
// (fichiers voix/plan-<n>.<ext>), ou sa durée cible pour un essai sans voix.
//
// Usage : node outils/enregistrer-video.mjs <dossier de travail> [dossier de la voix] [--plans 6-10]
// (--plans : répétition d'une partie des plans, pour contrôler leurs actions)
// Produit, dans le dossier de travail : images.mp4 et plans.json (début de
// chaque plan dans images.mp4, en secondes ; durées). Nécessite Playwright et
// Chromium (non fournis par le dépôt) ; ffmpeg pour monter les images, ffprobe pour lire la durée des voix.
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
const contexte = await navigateur.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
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
// ---- Images : une par affichage, écrites sur le disque avec leur heure ----
const dossier = path.join(travail, 'captures');
fs.rmSync(dossier, { recursive: true, force: true });
fs.mkdirSync(dossier);
const captures = [];
const cdp = await contexte.newCDPSession(page);
cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
  cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
  const f = `${String(captures.length).padStart(6, '0')}.jpg`;
  captures.push({ f, t: metadata.timestamp });
  fs.writeFile(path.join(dossier, f), Buffer.from(data, 'base64'), () => {});
});
await page.goto(base + 'index.html');
await page.waitForSelector('[data-noeud]');
await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 95, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
await page.waitForTimeout(500);
const t0 = Date.now();

let souris = [W / 2, H / 2];
// déplacement d'une durée fixe, même quand l'affichage est lent (fenêtre sur fond flouté) : l'action suit la voix
// chargements d'une page : non filmés, l'image précédente reste à l'écran jusqu'à ce que la suivante soit prête
const chargements = [];
const charger = async (adresse, prete) => { const de = Date.now() / 1000; await page.goto(base + adresse); await prete(); await page.mouse.move(...souris); await page.waitForTimeout(120); chargements.push([de, Date.now() / 1000 - 0.06]); };
const deplacer = async (x, y, ms = 400) => {
  const [x0, y0] = souris, debut = Date.now();
  for (let k = 0; k < 1;) { k = Math.min(1, (Date.now() - debut) / ms); const e = k * (2 - k); await page.mouse.move(x0 + (x - x0) * e, y0 + (y - y0) * e); if (k < 1) await new Promise(r => setTimeout(r, 12)); }
  souris = [x, y];
};
const versElement = async sel => {
  const el = page.locator(sel).first();
  await el.waitFor({ timeout: 10000 });
  await el.scrollIntoViewIfNeeded();
  const b = await el.boundingBox();
  const x = b.x + b.width / 2, y = b.y + b.height / 2;
  await deplacer(x, y);
  return el;
};

const plans = [];
try {
  for (const [i, p] of D.plans.entries()) {
    if (i + 1 < premier || i + 1 > (dernier || premier)) continue;
    const debut = (Date.now() - t0) / 1000;
    for (const a of p.actions) {
      if ('aller' in a) { if (!(a === D.plans[0].actions[0] && !a.aller)) await charger('index.html' + a.aller, () => page.waitForSelector('[data-noeud]')); } // le film s'ouvre sur la page déjà prête
      else if ('aller_page' in a) await charger(a.aller_page, () => page.waitForSelector('html[data-charge]'));
      else if ('attendre' in a) await page.waitForTimeout(a.attendre * 1000);
      // version 0.72.1 (voix de l'auteur) : attendre jusqu'à un instant du plan, pour que l'action suivante
      // tombe quand la voix la nomme ; clic sur le fond du diagramme (retour d'un niveau de zoom)
      else if ('jusqua' in a) { const r = debut + a.jusqua - (Date.now() - t0) / 1000; if (r > 0) await page.waitForTimeout(r * 1000); }
      else if ('cliquer_fond' in a) {
        const b = await page.locator('.hf-diagramme svg').first().boundingBox();
        const x = b.x + b.width * 0.42, y = b.y + 30;
        await deplacer(x, y);
        await page.mouse.down(); await page.mouse.up();
      }
      else if ('survoler' in a) await versElement(a.survoler);
      else if ('cliquer' in a) { await versElement(a.cliquer); await page.mouse.down(); await page.mouse.up(); }
      else if ('defiler' in a) await page.locator(a.defiler).first().scrollIntoViewIfNeeded();
      else if ('saisir' in a) { await versElement(a.saisir.cible); await page.locator(a.saisir.cible).first().pressSequentially(a.saisir.texte, { delay: 70 }); }
      else if ('curseur' in a) { await deplacer(...a.curseur); }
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
  const fin = Date.now() / 1000 + 0.3;
  await page.waitForTimeout(300);
  await cdp.send('Page.stopScreencast').catch(() => {});
  await navigateur.close();
  serveur.close();
  // l'image affichée au début du premier plan ouvre le film ; chacune dure jusqu'à la suivante
  const origine = t0 / 1000, pendant = c => chargements.find(([de, a]) => c.t >= de && c.t < a);
  // la dernière image d'un chargement est la vue prête : elle s'affiche à la fin de celui-ci (une page immobile n'en envoie pas d'autre)
  const filmees = captures.map((c, i) => { const l = pendant(c); return !l ? c : captures[i + 1] && pendant(captures[i + 1]) === l ? null : { ...c, t: l[1] }; }).filter(Boolean);
  const i0 = Math.max(0, filmees.findLastIndex(c => c.t <= origine)), utiles = filmees.slice(i0);
  const debutDe = i => (i === 0 ? origine : utiles[i].t);
  const liste = utiles.map((c, i) => `file 'captures/${c.f}'\nduration ${Math.max(0.001, (i + 1 < utiles.length ? utiles[i + 1].t : fin) - debutDe(i)).toFixed(4)}`).join('\n') + `\nfile 'captures/${utiles.at(-1).f}'\n`;
  fs.writeFileSync(path.join(travail, 'captures.txt'), liste);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(travail, 'captures.txt'), '-fps_mode', 'cfr', '-r', '25', '-vf', `scale=${W}:${H}:flags=lanczos`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '12', '-pix_fmt', 'yuv420p', path.join(travail, 'images.mp4')]);
  fs.rmSync(dossier, { recursive: true, force: true });
  console.log(`${utiles.length} images reçues (${(utiles.length / (fin - origine)).toFixed(1)} par seconde).`);
  fs.writeFileSync(path.join(travail, 'plans.json'), JSON.stringify({ largeur: W, hauteur: H, plans }, null, 1) + '\n');
  console.log(path.join(travail, 'images.mp4'), path.join(travail, 'plans.json'));
}
