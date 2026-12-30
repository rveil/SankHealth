// Assemblage de la vidéo de présentation (version 0.69.0) : images enregistrées
// par outils/enregistrer-video.mjs + voix de l'auteur (un fichier par plan) +
// sous-titres tirés du texte des plans (docs/video/decoupage.json).
//
// Usage :
//   node outils/assembler-video.mjs <dossier de travail> <dossier de la voix>
//     → assets/video/presentation.webm (VP9 + Opus), presentation.mp4
//       (H.264 + AAC, repli), presentation.fr.vtt, presentation.jpg (affiche),
//       puis affiche la déclaration à recopier dans src/video.js. Par défaut
//       (version 0.71.1), les sous-titres sont incrustés dans l'image, discrets
//       (petits, en bas, fond semi-transparent, deux lignes au plus) et calés sur
//       la durée réelle de chaque fichier de voix ; --sans-incrustation les laisse
//       au seul fichier WebVTT.
//   node outils/assembler-video.mjs <dossier de travail> [dossier de la voix] --essai
//     → même chaîne (son muet sans dossier de voix), sortie dans le dossier de
//       travail seulement : contrôle de l'enregistrement, rien n'est publié.
//   node outils/assembler-video.mjs <dossier de travail> [dossier de la voix] --essai --incruster
//     → maquette.mp4 seulement, sous-titres incrustés comme dans la vidéo finale
//       (contrôle de la synchronisation du texte), sous 8 Mo (version 0.71.1).
// Nécessite ffmpeg (libvpx-vp9, libopus, libx264, aac) et ffprobe.
// Procédure complète : docs/mise-a-jour.md, « Vidéo de présentation ».

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { RACINE, lireDecoupage, fichierSon, webVTT, debitVideo, STYLE_SOUS_TITRES } from './video-commun.mjs';

const essai = process.argv.includes('--essai');
const maquette = essai && process.argv.includes('--incruster');
const incrustation = !process.argv.includes('--sans-incrustation');
const [travail, dossierVoix] = process.argv.slice(2).filter(a => !a.startsWith('--'));
if (!travail || (!dossierVoix && !essai)) { console.error('Usage : node outils/assembler-video.mjs <dossier de travail> <dossier de la voix> [--essai]'); process.exit(1); }
const D = lireDecoupage();
const { plans } = JSON.parse(fs.readFileSync(path.join(travail, 'plans.json'), 'utf8'));
if (plans.length !== D.plans.length || plans.some((p, i) => p.id !== D.plans[i].id)) throw new Error('plans.json ne correspond pas au découpage : refaire l’enregistrement des images.');

let sons = null;
if (dossierVoix) {
  sons = D.plans.map((_, i) => fichierSon(dossierVoix, i + 1));
  const manquants = sons.map((f, i) => (f ? null : `plan-${i + 1}`)).filter(Boolean);
  if (manquants.length) { console.error(`Voix manquante : ${manquants.join(', ')} (dans ${dossierVoix}). La vidéo publiée n’est produite qu’avec la voix de l’auteur ; pour un contrôle, utiliser --essai.`); process.exit(1); }
}

const ff = args => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { stdio: 'inherit' });
const dureeSon = f => +execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', f], { encoding: 'utf8' }).trim();

const sortie = essai ? travail : path.join(RACINE, 'assets/video');
fs.mkdirSync(sortie, { recursive: true });
const debut0 = plans[0].debut;
const debuts = plans.map(p => p.debut - debut0);
const durees = plans.map(p => p.duree);
const total = debuts.at(-1) + durees.at(-1);
// durée parlée de chaque plan (sous-titres) : voix réelle, ou durée moins la marge pour l'essai
const voix = sons ? sons.map(dureeSon) : durees.map(d => Math.max(1, d - D.marge_s));
voix.forEach((v, i) => { if (v > durees[i] + 0.05) console.warn(`Plan ${i + 1} : voix (${v.toFixed(1)} s) plus longue que les images (${durees[i].toFixed(1)} s) : refaire l’enregistrement avec ce dossier de voix.`); });

// 1. bande son : chaque voix complétée de silence jusqu'à la durée de son plan, à la suite
const son = path.join(travail, 'voix.wav');
if (sons) {
  const entrees = sons.flatMap(f => ['-i', f]);
  const filtres = sons.map((_, i) => `[${i}:a]aformat=sample_rates=48000:channel_layouts=mono,apad=whole_dur=${durees[i].toFixed(3)}[a${i}]`).join(';');
  ff([...entrees, '-filter_complex', `${filtres};${sons.map((_, i) => `[a${i}]`).join('')}concat=n=${sons.length}:v=0:a=1[s]`, '-map', '[s]', son]);
} else ff(['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=mono', '-t', total.toFixed(3), son]);

// 2. sous-titres
const vtt = path.join(sortie, 'presentation.fr.vtt');
fs.writeFileSync(vtt, webVTT(D, debuts, voix));

// 3. encodages : images recadrées sur le début du premier plan ; qualité constante (version 0.99.4 : un débit constant
// brouillait les premières images de chaque vue), ou débit calculé si le fichier dépassait 15 Mo
const images = path.join(travail, 'images.mp4');
// sous-titres incrustés (version 0.71.1) : style discret, commun à la maquette et à la vidéo finale
const incruste = incrustation ? ['-vf', `subtitles=${vtt.replace(/([:\\'])/g, '\\$1')}:force_style='${STYLE_SOUS_TITRES}'`] : [];
// maquette (--incruster) : MP4 seul
if (maquette) {
  const fichier = path.join(sortie, 'maquette.mp4');
  ff(['-ss', debut0.toFixed(3), '-i', images, '-i', son, '-t', total.toFixed(3), '-map', '0:v', '-map', '1:a', '-r', '25', ...incruste,
    '-c:v', 'libx264', '-preset', 'medium', '-tune', 'animation', '-crf', '21', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart', fichier]);
  console.log(`Maquette : ${fichier} (${(fs.statSync(fichier).size / 1048576).toFixed(1)} Mo, ${total.toFixed(1)} s, sous-titres incrustés).`);
  process.exit(0);
}
const kbps = debitVideo(total);
const commun = ['-ss', debut0.toFixed(3), '-i', images, '-i', son, '-t', total.toFixed(3), '-map', '0:v', '-map', '1:a', '-r', '25', ...incruste];
const webm = path.join(sortie, 'presentation.webm'), mp4 = path.join(sortie, 'presentation.mp4');
const nul = process.platform === 'win32' ? 'NUL' : '/dev/null';
const log = path.join(travail, 'passe');
const vp9 = ['-c:v', 'libvpx-vp9', '-row-mt', '1', '-tile-columns', '2', '-deadline', 'good', '-cpu-used', '2', '-pix_fmt', 'yuv420p'], opus = ['-c:a', 'libopus', '-b:a', '64k'];
const x264 = ['-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-pix_fmt', 'yuv420p'], aac = ['-c:a', 'aac', '-b:a', '64k', '-movflags', '+faststart'];
const encoder = (fichier, format, codec, qualite, sonCodec) => {
  ff([...commun, ...codec, ...qualite, ...sonCodec, fichier]);
  if (fs.statSync(fichier).size <= 15 * 1048576) return;
  const deux = [...codec, '-b:v', `${kbps}k`, '-passlogfile', log];
  ff([...commun, ...deux, '-pass', '1', '-an', '-f', format, nul]);
  ff([...commun, ...deux, '-pass', '2', ...sonCodec, fichier]);
};
encoder(webm, 'webm', vp9, ['-crf', '30', '-b:v', '0'], opus);
encoder(mp4, 'mp4', x264, ['-crf', '20'], aac);

// 4. affiche : une image du premier plan (le diagramme), après l'arrivée des flux
const affiche = path.join(sortie, 'presentation.jpg');
ff(['-ss', Math.min(4, durees[0] - 0.5).toFixed(2), '-i', mp4, '-frames:v', '1', '-q:v', '4', affiche]);

const Mo = f => (fs.statSync(f).size / 1048576).toFixed(1);
console.log(`Durée ${total.toFixed(1)} s ; WebM ${Mo(webm)} Mo ; MP4 ${Mo(mp4)} Mo ; plafond ${kbps} kbit/s.`);
for (const f of [webm, mp4]) if (fs.statSync(f).size > 15 * 1048576) console.warn(`${path.basename(f)} dépasse 15 Mo.`);
if (essai) console.log(`Essai : fichiers dans ${sortie} (non publiés).`);
else {
  const m = Math.round(total / 60), s = Math.round(total);
  console.log(`\nÀ recopier dans src/video.js :\nexport const VIDEO = {\n  webm: 'assets/video/presentation.webm',\n  mp4: 'assets/video/presentation.mp4',\n  soustitres: 'assets/video/presentation.fr.vtt',\n${incrustation ? '  incrustes: true,\n' : ''}  affiche: 'assets/video/presentation.jpg',\n  duree: '${s < 75 ? 'environ 1 minute' : `environ ${m} minutes`}',\n};`);
}
