// Applique le document de relecture rempli (docs/relecture-a-valider.md, version 0.81) :
// corrections écrites à l'endroit exact, puis marques des passages validés retirées.
// Usage : node outils/appliquer-relecture.mjs [document] [--racine dossier]
// Voir outils/relecture.mjs.
import fs from 'node:fs';
import path from 'node:path';
import { RACINE, DOCUMENT, appliquerRelecture } from './relecture.mjs';

const args = process.argv.slice(2);
const iRacine = args.indexOf('--racine');
const racine = iRacine >= 0 ? path.resolve(args[iRacine + 1]) : RACINE;
const doc = args.find((a, i) => !a.startsWith('--') && args[i - 1] !== '--racine') || path.join(racine, DOCUMENT);
const r = appliquerRelecture(racine, fs.readFileSync(doc, 'utf8'));
console.log(`${r.corrections} correction(s) appliquée(s), ${r.marquesRetirees} marque(s) retirée(s).`);
if (r.fichiers.length) console.log('Fichiers modifiés : ' + r.fichiers.join(', '));
for (const e of r.erreurs) console.error('Non appliqué : ' + e);
if (r.erreurs.length) process.exitCode = 1;
