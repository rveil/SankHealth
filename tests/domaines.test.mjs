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
