// Écrit le numéro de version du site (data/site.json) dans les pages : styles, modules, préchargements et carte
// d'import portent « ?v=<version> », et une balise meta le rappelle (src/fraicheur.js). Une page ne mélange ainsi
// jamais les fichiers de deux versions gardés par le navigateur. Lancé par outils/generer-versions.mjs à chaque
// version, et à relancer après l'ajout d'un module ; tests/fraicheur.test.mjs refuse une page en retard.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const lire = f => fs.readFileSync(path.join(RACINE, f), 'utf8');
const ALIAS = { preact: 'vendor/preact/preact.module.js', 'preact/hooks': 'vendor/preact/hooks.module.js' };
const IMPORT = /^\s*(?:import|export)\s[^'"]*?from\s*['"]([^'"]+)['"]|^\s*import\s*['"]([^'"]+)['"]|\bimport\(\s*['"]([^'"]+)['"]\s*\)/gm;

// Modules atteints depuis un point d'entrée, imports à la demande compris, dans l'ordre alphabétique.
export function modulesDe(entree) {
  const vus = new Set();
  (function visiter(f) {
    if (vus.has(f)) return;
    vus.add(f);
    for (const m of lire(f).matchAll(IMPORT)) {
      const s = m[1] || m[2] || m[3];
      if (ALIAS[s]) visiter(ALIAS[s]);
      else if (s.startsWith('.')) visiter(path.posix.normalize(path.posix.join(path.posix.dirname(f), s)));
    }
  })(entree);
  return [...vus].sort();
}

export const PAGES = fs.readdirSync(RACINE).filter(f => f.endsWith('.html')).sort();
export function versionner(html, version) {
  const v = '?v=' + version, entrees = [...html.matchAll(/<script type="module" src="([^"?]+)/g)].map(m => m[1]);
  const modules = [...new Set(entrees.flatMap(modulesDe))].sort();
  const imports = {};
  if (entrees.includes('src/main.js')) for (const [nom, f] of Object.entries(ALIAS)) imports[nom] = './' + f + v;
  for (const f of modules) if (!entrees.includes(f)) imports['./' + f] = './' + f + v;
  const carte = `<script type="importmap">\n${JSON.stringify({ imports }, null, 1)}\n  </script>`;
  let r = html
    .replace(/(<link rel="(?:stylesheet|modulepreload)" href="[^"?]+)(?:\?v=[^"]*)?"/g, `$1${v}"`)
    .replace(/(<script type="module" src="[^"?]+)(?:\?v=[^"]*)?"/g, `$1${v}"`);
  r = /<script type="importmap">/.test(r) ? r.replace(/<script type="importmap">[\s\S]*?<\/script>/, () => carte) : r.replace(/(\n\s*)(<script type="module")/, (_, blanc, s) => blanc + carte + blanc + s);
  const meta = `<meta name="version-site" content="${version}">`;
  return /<meta name="version-site"/.test(r) ? r.replace(/<meta name="version-site"[^>]*>/, meta) : r.replace(/(<meta name="author"[^>]*>)/, `$1\n  ${meta}`);
}
export function versionnerPages() {
  const version = JSON.parse(lire('data/site.json')).version;
  let n = 0;
  for (const p of PAGES) { const avant = lire(p), apres = versionner(avant, version); if (apres !== avant) { fs.writeFileSync(path.join(RACINE, p), apres); n++; } }
  return { version, n };
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) { const { version, n } = versionnerPages(); console.log(`${n} page(s) sur ${PAGES.length} mises à la version ${version}.`); }
