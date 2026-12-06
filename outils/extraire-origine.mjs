// Extrait le modèle et la mise en page du prototype d'origine (index.html
// empaqueté, commit 3cdb023) vers tests/reference/.
//
// Usage : node outils/extraire-origine.mjs [fichier.html]
// Sans argument, lit index.html au commit 3cdb023 dans l'historique git.

import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const COMMIT_ORIGINE = '3cdb023';
const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function lireOrigineDepuisGit() {
  return execFileSync('git', ['show', `${COMMIT_ORIGINE}:index.html`], { cwd: RACINE, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] });
}

// Renvoie { modele, miseEnPage } : le texte des deux scripts du manifeste.
export function extraireScripts(html) {
  const m = html.match(/<script type="__bundler\/manifest">([\s\S]*?)<\/script>/);
  if (!m) throw new Error('Manifeste introuvable : ce fichier n\'est pas un export empaqueté.');
  const scripts = {};
  for (const e of Object.values(JSON.parse(m[1]))) {
    if (!/javascript/.test(e.mime)) continue;
    let octets = Buffer.from(e.data, 'base64');
    if (e.compressed) octets = zlib.gunzipSync(octets);
    const texte = octets.toString('utf8');
    if (texte.includes('window.HF_DATA =')) scripts.modele = texte;
    else if (texte.includes('window.HF_LAYOUT =')) scripts.miseEnPage = texte;
  }
  if (!scripts.modele || !scripts.miseEnPage) throw new Error('Scripts du modèle ou de la mise en page introuvables.');
  return scripts;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const html = process.argv[2] ? fs.readFileSync(process.argv[2], 'utf8') : lireOrigineDepuisGit();
  const { modele, miseEnPage } = extraireScripts(html);
  const dossier = path.join(RACINE, 'tests/reference');
  fs.writeFileSync(path.join(dossier, 'modele-origine.js'), modele);
  fs.writeFileSync(path.join(dossier, 'mise-en-page-origine.js'), miseEnPage);
  console.log('Écrit : tests/reference/modele-origine.js, tests/reference/mise-en-page-origine.js');
}
