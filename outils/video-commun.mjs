// Vidéo de présentation (version 0.69.0) : fonctions communes à
// l'enregistrement des images (outils/enregistrer-video.mjs) et à l'assemblage
// (outils/assembler-video.mjs). Sans dépendance : testées par node --test
// (tests/video.test.mjs).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

export const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const DECOUPAGE = path.join(RACINE, 'docs/video/decoupage.json');
export const lireDecoupage = (fichier = DECOUPAGE) => JSON.parse(fs.readFileSync(fichier, 'utf8'));

// Fichier son d'un plan dans le dossier de la voix : plan-<n>.<ext> (n à partir de 1).
export const EXTENSIONS_SON = ['wav', 'flac', 'm4a', 'mp3', 'ogg', 'opus'];
export function fichierSon(dossier, n) {
  for (const e of EXTENSIONS_SON) {
    const f = path.join(dossier, `plan-${n}.${e}`);
    if (fs.existsSync(f)) return f;
  }
  return null;
}

// Durée de chaque plan (s) : durée de sa voix plus la marge, au moins la durée
// cible si la voix manque (essai sans son).
export function dureesDesPlans(decoupage, dureesVoix = null) {
  return decoupage.plans.map((p, i) => (dureesVoix && dureesVoix[i] != null ? Math.round((dureesVoix[i] + decoupage.marge_s) * 100) / 100 : p.duree_cible));
}

// ---- Sous-titres -----------------------------------------------------------------

// Style des sous-titres incrustés (version 0.71.1, libass, résolution de
// référence 288 lignes) : environ 60 % de la taille de la première maquette,
// texte blanc sur fond noir semi-transparent, en bas de l'image ; deux lignes
// au plus (decouperTexte).
export const STYLE_SOUS_TITRES = 'FontName=Public Sans,FontSize=12,PrimaryColour=&H00FFFFFF,OutlineColour=&H80000000,BackColour=&H80000000,BorderStyle=3,Outline=1,Shadow=0,MarginV=8';

export const LONGUEUR_LIGNE = 42, LIGNES_PAR_SOUS_TITRE = 2;

// Découpe un texte en sous-titres d'au plus deux lignes de 42 caractères, de
// préférence aux fins de phrase, puis aux virgules, puis entre deux mots.
export function decouperTexte(texte, longueur = LONGUEUR_LIGNE, lignes = LIGNES_PAR_SOUS_TITRE) {
  const phrases = texte.replace(/\s+/g, ' ').trim().split(/(?<=[.?!…])\s+/);
  const blocs = [];
  for (const phrase of phrases) {
    // morceaux qui tiennent dans un sous-titre : coupe aux signes de ponctuation, puis aux mots
    const max = longueur * lignes;
    const morceaux = phrase.length <= max ? [phrase] : couper(phrase, max, /(?<=[,;:])\s+/);
    // un morceau qui ne se répartit pas en deux lignes est recoupé entre deux mots (version 0.72.1)
    const tient = b => b.length <= max && enLignes(b, longueur).every(l => l.length <= longueur);
    for (const m of morceaux) {
      if (tient(m)) { blocs.push(m); continue; }
      let cour = '';
      for (const mot of m.split(/\s+/)) {
        const essai = cour ? cour + ' ' + mot : mot;
        if (!cour || tient(essai)) cour = essai;
        else { blocs.push(cour); cour = mot; }
      }
      if (cour) blocs.push(cour);
    }
  }
  return blocs.map(b => enLignes(b, longueur));
}

function couper(texte, max, separateur) {
  const parts = texte.split(separateur), r = [];
  let cour = '';
  for (const p of parts) {
    const essai = cour ? cour + ' ' + p : p;
    if (essai.length <= max || !cour) cour = essai;
    else { r.push(cour); cour = p; }
  }
  if (cour) r.push(cour);
  return r;
}

// Un sous-titre en une ou deux lignes équilibrées, coupées entre deux mots.
function enLignes(bloc, longueur) {
  if (bloc.length <= longueur) return [bloc];
  const mots = bloc.split(' ');
  let meilleur = null;
  for (let i = 1; i < mots.length; i++) {
    const a = mots.slice(0, i).join(' '), b = mots.slice(i).join(' ');
    if (a.length > longueur || b.length > longueur) continue;
    const ecart = Math.abs(a.length - b.length);
    if (!meilleur || ecart < meilleur.ecart) meilleur = { lignes: [a, b], ecart };
  }
  return meilleur ? meilleur.lignes : [bloc];
}

// Repères des sous-titres d'un plan : la durée de la voix (debut, fin) est
// partagée entre les sous-titres au prorata du nombre de caractères.
export function sousTitresDuPlan(texte, debut, fin) {
  const blocs = decouperTexte(texte);
  const poids = blocs.map(b => b.join(' ').length), total = poids.reduce((s, x) => s + x, 0);
  let t = debut;
  return blocs.map((lignes, i) => {
    const d = (fin - debut) * poids[i] / total;
    const c = { debut: t, fin: i === blocs.length - 1 ? fin : t + d, lignes };
    t += d;
    return c;
  });
}

const horodatage = s => {
  const ms = Math.round(s * 1000), h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, sec = Math.floor(ms / 1000) % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}.${String(ms % 1000).padStart(3, '0')}`;
};

// Fichier WebVTT de tous les plans : debuts[i] (s) et voix[i] (durée de la voix du plan, s).
export function webVTT(decoupage, debuts, voix) {
  const lignes = ['WEBVTT', '', 'NOTE Vidéo de présentation : sous-titres tirés du texte de la voix off (docs/video/decoupage.json).', ''];
  let n = 0;
  decoupage.plans.forEach((p, i) => {
    for (const c of sousTitresDuPlan(p.texte, debuts[i], debuts[i] + voix[i])) {
      n++;
      lignes.push(String(n), `${horodatage(c.debut)} --> ${horodatage(c.fin)}`, ...c.lignes, '');
    }
  });
  return lignes.join('\n');
}

// Débit vidéo (kbit/s) pour tenir sous la taille visée, son compris.
export function debitVideo(dureeS, { tailleMo = 14, sonKbps = 64 } = {}) {
  return Math.max(300, Math.floor(tailleMo * 8 * 1024 / dureeS - sonKbps));
}
