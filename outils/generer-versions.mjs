// Régénère la page « Versions » (versions.html) à partir du journal
// (JOURNAL.md), des étapes (data/etapes-versions.json) et de la version en
// ligne (data/site.json), à chaque nouvelle
// version : node outils/generer-versions.mjs. Un test vérifie que la page
// correspond au journal.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pageVersions } from '../src/documentation/journal.js';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lire = f => fs.readFileSync(path.join(RACINE, f), 'utf8');
const site = JSON.parse(lire('data/site.json'));
// étapes de la page (version 0.72) : data/etapes-versions.json
const etapes = JSON.parse(lire('data/etapes-versions.json')).etapes;
const page = pageVersions(lire('versions.html'), lire('JOURNAL.md'), site.version, etapes);
fs.writeFileSync(path.join(RACINE, 'versions.html'), page);
console.log(`versions.html régénérée (version en ligne : ${site.version}).`);
