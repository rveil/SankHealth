// Vidéo de présentation : la démo (data/parcours.json) jouée dans un navigateur,
// enregistrée sans voix, avec ses textes en sous-titres WebVTT.
//
// Usage : node outils/video-demo.mjs [dossier=assets/video]
//
// Nécessite Playwright et Chromium (non fournis par le dépôt) et ffmpeg avec
// l'encodeur libvpx-vp9 (réencodage de l'enregistrement, qui pèse sinon plusieurs
// dizaines de mégaoctets). Produit, dans le dossier : demo.webm (VP9, 1280 × 720),
// demo.vtt (sous-titres), demo.jpg (vignette) ; puis réécrit data/video.json, que
// l'interface lit pour proposer le bouton « Vidéo ». À refaire à chaque version
// qui change la démo ou les données qu'elle cite (docs/mise-a-jour.md § 6).
//
// La vidéo reprend ce que la page affiche : les titres, textes et commandes des
// étapes sont lus dans la carte de lecture, pas dans le fichier de données, donc
// avec les montants de l'année affichée par défaut.

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { creerServeur, PREFIXE } from './serveur.mjs';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dossier = path.resolve(process.argv[2] || path.join(RACINE, 'assets/video'));
const { chromium } = createRequire(import.meta.url)('playwright');

const LARGEUR = 1280, HAUTEUR = 720;
// Rythme de lecture des sous-titres (caractères par seconde) et temps mort entre deux étapes.
const CPS = 19, PAUSE_ENTRE = 1.2, MIN_ETAPE = 7, ENTREE = 1.8;
// Décalage entre l'horloge du script et la première image de l'enregistrement (secondes), mesuré.
const DECALAGE = 0.35;

const lireJson = f => JSON.parse(fs.readFileSync(path.join(RACINE, f), 'utf8'));
const attendre = ms => new Promise(r => setTimeout(r, ms));

// ---- Sous-titres ----
function horodatage(s) {
  const ms = Math.max(0, Math.round(s * 1000));
  const p = (n, l = 2) => String(n).padStart(l, '0');
  return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)}.${p(ms % 1000, 3)}`;
}
// Découpe un texte en segments d'au plus `max` caractères, aux fins de phrase, puis aux virgules et points-virgules.
function decouper(texte, max = 120) {
  const phrases = texte.split(/(?<=[.?!])\s+(?=[A-ZÀ-ÖØ-Ý«(])/);
  const morceaux = [];
  const couper = t => {
    if (t.length <= max) { morceaux.push(t); return; }
    const milieu = t.length / 2;
    const coupures = [...t.matchAll(/[,;:]\s/g)].map(m => m.index + 1).filter(i => i > 25 && i < t.length - 25);
    const i = coupures.sort((a, b) => Math.abs(a - milieu) - Math.abs(b - milieu))[0];
    if (i == null) { morceaux.push(t); return; }
    couper(t.slice(0, i).trim()); couper(t.slice(i).trim());
  };
  phrases.forEach(couper);
  return morceaux;
}

// ---- Enregistrement ----
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'sankhealth-video-'));
const serveur = creerServeur();
await new Promise(r => serveur.listen(0, '127.0.0.1', r));
const adresse = `http://127.0.0.1:${serveur.address().port}${PREFIXE}`;
const navigateur = await chromium.launch();
const contexte = await navigateur.newContext({
  viewport: { width: LARGEUR, height: HAUTEUR }, deviceScaleFactor: 1, locale: 'fr-FR', reducedMotion: 'no-preference',
  recordVideo: { dir: tmp, size: { width: LARGEUR, height: HAUTEUR } },
});
// Pointeur visible dans l'enregistrement (Playwright ne dessine pas la souris).
await contexte.addInitScript(() => {
  const poser = () => {
    if (document.getElementById('hf-curseur-video')) return;
    const c = document.createElement('div');
    c.id = 'hf-curseur-video';
    c.setAttribute('aria-hidden', 'true');
    c.style.cssText = 'position:fixed;left:0;top:0;width:22px;height:22px;z-index:2147483647;pointer-events:none;transition:transform .08s;display:none';
    c.innerHTML = '<svg viewBox="0 0 22 22" width="22" height="22"><path d="M3 2l14 8.5-6.2 1.6 3.8 6.4-2.6 1.5-3.8-6.4L4.8 17z" fill="#fff" stroke="#111" stroke-width="1.5" stroke-linejoin="round"/></svg>';
    document.documentElement.appendChild(c);
    addEventListener('mousemove', e => { c.style.display = 'block'; c.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, true);
    addEventListener('mousedown', () => { c.firstChild.style.transform = 'scale(.8)'; }, true);
    addEventListener('mouseup', () => { c.firstChild.style.transform = ''; }, true);
  };
  if (document.documentElement) poser(); else addEventListener('DOMContentLoaded', poser);
});
const t0 = Date.now();
const page = await contexte.newPage();
page.on('pageerror', e => console.error('Erreur de page :', e.message));
const secondes = () => (Date.now() - t0) / 1000 - DECALAGE;

await page.goto(adresse);
await page.waitForSelector('[data-noeud]');
await page.mouse.move(LARGEUR - 200, 120);
await attendre(ENTREE * 1000);

// Souris vers le bouton, puis clic.
async function cliquer(nom) {
  const bouton = page.getByRole('button', { name: nom, exact: true });
  const r = await bouton.boundingBox();
  await page.mouse.move(r.x + r.width / 2, r.y + r.height / 2, { steps: 18 });
  await attendre(250);
  await page.mouse.down(); await attendre(90); await page.mouse.up();
}

await cliquer('Démo');
const etapes = [];
for (let i = 0; ; i++) {
  const debut = secondes();
  const carte = page.locator('.hf-carte-parcours');
  await carte.waitFor();
  const lu = await carte.evaluate(c => ({
    type: c.querySelector('.type').textContent.trim(),
    titre: c.querySelector('h2').textContent.trim(),
    texte: c.querySelector('h2 + p').textContent.trim(),
    commande: (c.querySelector('.hf-commande') || { textContent: '' }).textContent.replace(/^À essayer\s*:\s*/, '').trim(),
  }));
  const [, n, total] = /étape (\d+) sur (\d+)/.exec(lu.type);
  etapes.push({ ...lu, debut, n: +n, total: +total });
  // durée de lecture : le texte, puis la commande (déjà à l'écran, lue plus vite)
  const lecture = lu.texte.length / CPS + (lu.commande.length / (CPS * 1.4));
  const duree = Math.max(MIN_ETAPE, lecture + 1.5) + (lu.titre === 'Explorer' ? 6 : 0);
  await attendre(duree * 1000);
  etapes[i].fin = secondes();
  if (+n === +total) { await cliquer('Terminer'); break; }
  await cliquer('Suivant →');
  await attendre(PAUSE_ENTRE * 1000 * 0.25);
}
await attendre(1800);
const fin = secondes();
await page.close();
await contexte.close();
await navigateur.close();
serveur.close();

// ---- Fichiers ----
const brut = fs.readdirSync(tmp).filter(f => f.endsWith('.webm')).map(f => path.join(tmp, f))[0];
if (!brut) throw new Error('Aucun enregistrement produit.');
fs.mkdirSync(dossier, { recursive: true });
const webm = path.join(dossier, 'demo.webm'), vtt = path.join(dossier, 'demo.vtt'), jpg = path.join(dossier, 'demo.jpg');
const ffmpeg = (...a) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...a], { stdio: 'inherit' });
ffmpeg('-i', brut, '-an', '-vf', 'fps=12', '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', '46', '-deadline', 'good', '-cpu-used', '2', '-pix_fmt', 'yuv420p', webm);
ffmpeg('-ss', String(ENTREE - 0.3), '-i', webm, '-frames:v', '1', '-vf', 'scale=640:-2', '-q:v', '5', jpg);

// Sous-titres : titre de l'étape, texte (par phrases), commande ; durées proportionnelles aux caractères.
const lignes = ['WEBVTT', '', 'NOTE', 'Sous-titres de la vidéo de présentation, produits par outils/video-demo.mjs à partir de la démo : ne pas modifier à la main.', ''];
for (const e of etapes) {
  const segments = [
    { t: `${e.titre} (étape ${e.n} sur ${e.total})`, poids: 1.6 },
    ...decouper(e.texte).map(t => ({ t, poids: 1 })),
    ...(e.commande ? decouper('À essayer : ' + e.commande).map(t => ({ t, poids: 0.7 })) : []),
  ];
  const debut = e.debut + 0.3, fin = e.fin - 0.3;
  const total = segments.reduce((s, x) => s + x.t.length * x.poids, 0);
  let courant = debut;
  segments.forEach((x, i) => {
    const suivant = i === segments.length - 1 ? fin : courant + (fin - debut) * (x.t.length * x.poids) / total;
    lignes.push(`${horodatage(courant)} --> ${horodatage(suivant - 0.05)}`, x.t, '');
    courant = suivant;
  });
}
fs.writeFileSync(vtt, lignes.join('\n'));

const site = lireJson('data/site.json');
const annee = Number(lireJson('data/agregats.json').annee_par_defaut);
const video = {
  description: 'Vidéo de présentation (la démo enregistrée, sans voix, sous-titrée). Fichiers produits par outils/video-demo.mjs ; sans « fichier », le bouton « Vidéo » n\'est pas proposé. Régénérer à chaque version qui change la démo ou ses données (docs/mise-a-jour.md).',
  fichier: 'assets/video/demo.webm',
  sous_titres: 'assets/video/demo.vtt',
  vignette: 'assets/video/demo.jpg',
  format: 'WebM (VP9)',
  duree_s: Math.round(fin),
  poids_octets: fs.statSync(webm).size,
  etapes: etapes.length,
  annee,
  version: site.version,
  date: site.mise_a_jour,
};
fs.writeFileSync(path.join(RACINE, 'data/video.json'), JSON.stringify(video, null, 2) + '\n');
fs.rmSync(tmp, { recursive: true, force: true });
console.log(`${webm} : ${(video.poids_octets / 1e6).toFixed(2)} Mo, ${video.duree_s} s, ${etapes.length} étapes`);
