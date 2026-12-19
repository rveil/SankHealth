// Régénère la page « Glossaire » (glossaire.html) à partir de
// data/glossaire.json : node outils/generer-glossaire.mjs. Un test vérifie que
// la page correspond aux données.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pageGlossaire, titresDesPages } from '../src/documentation/glossaire.js';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lire = f => fs.readFileSync(path.join(RACINE, f), 'utf8');
const g = JSON.parse(lire('data/glossaire.json'));
const sources = JSON.parse(lire('data/sources.json')).sources;
const titres = titresDesPages(lire, JSON.parse(lire('data/textes.json')));
fs.writeFileSync(path.join(RACINE, 'glossaire.html'), pageGlossaire(lire('glossaire.html'), g, sources, titres));
console.log(`glossaire.html régénérée (${g.entrees.length} entrées).`);
