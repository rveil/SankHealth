// Régénère la page « Versions » (versions.html) à partir du journal
// (JOURNAL.md), des étapes (data/etapes-versions.json), des thèmes
// (data/themes-versions.json) et de la version en ligne (data/site.json), à chaque nouvelle
// version : node outils/generer-versions.mjs. Un test vérifie que la page
// correspond au journal.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pageVersions } from '../src/documentation/journal.js';
import { versionnerPages } from './versionner-pages.mjs';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lire = f => fs.readFileSync(path.join(RACINE, f), 'utf8');
const site = JSON.parse(lire('data/site.json'));
// étapes de la page (version 0.72) : data/etapes-versions.json
const etapes = JSON.parse(lire('data/etapes-versions.json')).etapes;
// onglets par thème (version 0.99.2) : data/themes-versions.json, une lettre par ligne du journal
const themes = JSON.parse(lire('data/themes-versions.json'));
const page = pageVersions(lire('versions.html'), lire('JOURNAL.md'), site.version, etapes, themes);
fs.writeFileSync(path.join(RACINE, 'versions.html'), page);
console.log(`versions.html régénérée (version en ligne : ${site.version}).`);
const { n } = versionnerPages();
if (n) console.log(`${n} page(s) mises à la version ${site.version} (outils/versionner-pages.mjs).`);
