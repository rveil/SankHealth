// Autonomie du site : aucune adresse de domaine tiers dans les fichiers servis
// (hors liens vers les sources citées), ressources toutes relatives et présentes
// dans le dépôt.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { RACINE, lireJson, lireTexte } from './aides.mjs';

// Fichiers lus par le navigateur. Les textes de licence (LICENSE, OFL.txt) et
// la documentation ne sont pas chargés par la page.
const EXTENSIONS = new Set(['.html', '.js', '.mjs', '.css', '.json', '.svg']);
const DOSSIERS_SERVIS = ['assets', 'data', 'src', 'vendor'];

function lister(dossier) {
  return fs.readdirSync(path.join(RACINE, dossier), { withFileTypes: true }).flatMap(e => {
    const relatif = path.posix.join(dossier, e.name);
    return e.isDirectory() ? lister(relatif) : [relatif];
  });
}
const SERVIS = ['index.html', ...DOSSIERS_SERVIS.flatMap(lister)].filter(f => EXTENSIONS.has(path.extname(f)));

// Adresse publique du site : seulement dans les balises d'aperçu de partage,
// qui exigent des adresses absolues ; elles ne sont pas chargées par la page.
const SITE = 'https://rveil.github.io/SankHealth/';
// Espaces de noms XML (identifiants, jamais chargés).
const ESPACES_DE_NOMS = /^http:\/\/www\.w3\.org\/(2000\/svg|1998\/Math\/MathML|1999\/xhtml|1999\/xlink)$/;
// Bibliothèque SheetJS embarquée (classeur Excel, version 0.41.0) : son fichier
// contient des identifiants d'espaces de noms XML des formats Office (et l'adresse
// de l'éditeur dans son en-tête), jamais chargés. Exception limitée à ce seul
// fichier et à cette liste figée, autorisée par l'auteur le 10 décembre 2026
// (bibliothèque embarquée plutôt que chargée depuis un CDN). Toute autre adresse,
// dans ce fichier comme ailleurs, reste interdite.
const FICHIER_XLSX = 'vendor/xlsx/xlsx.full.min.js';
const ESPACES_DE_NOMS_XLSX = new Set([
  "http://docs.oasis-open.org/ns/office/1.2/meta/",
  "http://docs.oasis-open.org/ns/office/1.2/meta/pkg#",
  "http://macVmlSchemaUri",
  "http://openoffice.org/2004/calc",
  "http://openoffice.org/2004/office",
  "http://openoffice.org/2004/writer",
  "http://openoffice.org/2005/report",
  "http://openoffice.org/2009/table",
  "http://openoffice.org/2010/draw",
  "http://purl.oclc.org/ooxml/officeDocument/relationships/worksheet",
  "http://purl.oclc.org/ooxml/spreadsheetml/main",
  "http://purl.org/dc/dcmitype/",
  "http://purl.org/dc/elements/1.1/",
  "http://purl.org/dc/terms/",
  "http://schemas.microsoft.com/office/2006/relationships/vbaProject",
  "http://schemas.microsoft.com/office/2006/relationships/xlExternalLinkPath/xlPathMissing",
  "http://schemas.microsoft.com/office/2006/relationships/xlMacrosheet",
  "http://schemas.microsoft.com/office/2014/relationships/chartEx",
  "http://schemas.microsoft.com/office/2017/10/relationships/person",
  "http://schemas.microsoft.com/office/2017/10/relationships/threadedComment",
  "http://schemas.microsoft.com/office/excel/2006/2",
  "http://schemas.microsoft.com/office/excel/2006/main",
  "http://schemas.microsoft.com/office/mac/excel/2008/main",
  "http://schemas.microsoft.com/office/spreadsheetml/2017/dynamicarray",
  "http://schemas.microsoft.com/office/spreadsheetml/2017/richdata",
  "http://schemas.microsoft.com/office/spreadsheetml/2018/threadedcomments",
  "http://schemas.openxmlformats.org/drawingml/2006/main",
  "http://schemas.openxmlformats.org/officeDocument/2006/custom-properties",
  "http://schemas.openxmlformats.org/officeDocument/2006/docPropsVTypes",
  "http://schemas.openxmlformats.org/officeDocument/2006/extended-properties",
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships",
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships/chart",
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships/chartsheet",
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships/comments",
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships/custom-properties",
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships/customXml",
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships/customXmlProps",
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships/dialogsheet",
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships/drawing",
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships/extended-properties",
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships/externalLink",
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships/externalLinkPath",
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink",
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships/image",
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument",
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings",
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships/sheetMetadata",
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles",
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships/theme",
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships/vmlDrawing",
  "http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet",
  "http://schemas.openxmlformats.org/package/2006/content-types",
  "http://schemas.openxmlformats.org/package/2006/metadata/core-properties",
  "http://schemas.openxmlformats.org/package/2006/relationships",
  "http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties",
  "http://schemas.openxmlformats.org/package/2006/sheetjs/core-properties",
  "http://schemas.openxmlformats.org/spreadsheetml/2006/main",
  "http://sheetjs.com",
  "http://sheetjs.openxmlformats.org/officeDocument/2006/relationships/officeDocument",
  "http://www.w3.org/1999/02/22-rdf-syntax-ns#",
  "http://www.w3.org/2001/XMLSchema",
  "http://www.w3.org/2001/XMLSchema-instance",
  "http://www.w3.org/2001/xml-events",
  "http://www.w3.org/2002/xforms",
  "http://www.w3.org/2003/g/data-view#",
  "http://www.w3.org/TR/REC-html40",
  "http://www.w3.org/TR/css3-text/",
]);
const URL_SOURCES = new Set(Object.values(lireJson('data/sources.json').sources).map(s => s.url).filter(Boolean));

const URL_ABSOLUE = /\bhttps?:\/\/[^\s"'`<>)\]\\]+/g;
// adresses sans protocole (//domaine/…) dans un attribut, un url() ou un import
const URL_SANS_PROTOCOLE = /(?:(?:src|href|content|action)\s*=\s*["']|url\(\s*["']?|from\s*["']|import\(\s*["'])\/\/[^\s"')]+/g;

test('les fichiers servis sont listés', () => {
  assert.ok(SERVIS.includes('index.html') && SERVIS.includes('src/main.js') && SERVIS.includes('data/sources.json'));
  assert.ok(fs.existsSync(path.join(RACINE, '.nojekyll')), '.nojekyll');
});

test('aucune adresse de domaine tiers hors liens de sources', () => {
  const fautes = [];
  for (const f of SERVIS) {
    const texte = lireTexte(f);
    for (const [url] of texte.matchAll(URL_ABSOLUE)) {
      if (ESPACES_DE_NOMS.test(url) || URL_SOURCES.has(url)) continue;
      if (f === FICHIER_XLSX && ESPACES_DE_NOMS_XLSX.has(url)) continue;
      if ((f === 'index.html' || f === 'src/documentation/citation.js') && url.startsWith(SITE)) continue; // citation : adresse du site, jamais chargée
      fautes.push(`${f} : ${url}`);
    }
    for (const [m] of texte.matchAll(URL_SANS_PROTOCOLE)) fautes.push(`${f} : ${m}`);
  }
  assert.deepEqual(fautes, []);
});

test('les liens de sources ne figurent que dans le registre des sources', () => {
  for (const f of SERVIS) {
    if (f === 'data/sources.json') continue;
    for (const url of URL_SOURCES) assert.ok(!lireTexte(f).includes(url), `${f} : ${url}`);
  }
});

test('index.html : ressources relatives et présentes', () => {
  const html = lireTexte('index.html');
  const refs = [...html.matchAll(/\s(?:src|href)\s*=\s*"([^"]+)"/g)].map(m => m[1]);
  const carte = JSON.parse(html.match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]);
  refs.push(...Object.values(carte.imports));
  assert.ok(refs.length >= 5, refs.join(', '));
  for (const r of refs) {
    assert.ok(!/^([a-z]+:|\/)/i.test(r), `adresse non relative : ${r}`);
    assert.ok(fs.existsSync(path.join(RACINE, r.split(/[?#]/)[0])), `fichier absent : ${r}`);
  }
  // les adresses absolues de l'aperçu de partage désignent des fichiers du dépôt
  for (const [, url] of html.matchAll(/content="(https:\/\/[^"]+)"/g)) {
    assert.ok(url.startsWith(SITE), url);
    const fichier = url.slice(SITE.length) || 'index.html';
    assert.ok(fs.existsSync(path.join(RACINE, fichier)), `fichier absent : ${fichier}`);
  }
  assert.match(html, /<html lang="fr">/);
});

test('feuilles de style : url() relatives et présentes', () => {
  for (const f of SERVIS.filter(x => x.endsWith('.css'))) {
    for (const [, r] of lireTexte(f).matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)) {
      if (r.startsWith('#') || r.startsWith('data:')) continue;
      assert.ok(!/^([a-z]+:|\/)/i.test(r), `${f} : ${r}`);
      assert.ok(fs.existsSync(path.join(RACINE, path.dirname(f), r)), `${f} : fichier absent ${r}`);
    }
  }
});

test('modules : imports relatifs et présents, ou nommés dans la carte d’import', () => {
  const carte = JSON.parse(lireTexte('index.html').match(/<script type="importmap">([\s\S]*?)<\/script>/)[1]).imports;
  for (const f of SERVIS.filter(x => x.startsWith('src/') && x.endsWith('.js'))) {
    const texte = lireTexte(f);
    for (const [, s] of texte.matchAll(/(?:^|\n)\s*(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]/g)) {
      if (s in carte) continue;
      assert.ok(s.startsWith('./') || s.startsWith('../'), `${f} : import ${s}`);
      assert.ok(fs.existsSync(path.join(RACINE, path.dirname(f), s)), `${f} : module absent ${s}`);
    }
  }
});
