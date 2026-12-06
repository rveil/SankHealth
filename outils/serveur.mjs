// Serveur statique local, sans dépendance. Sert le dépôt sous /SankHealth/,
// comme GitHub Pages.
//
// Usage : node outils/serveur.mjs [port]   (port par défaut : 8000)
// Puis ouvrir http://localhost:8000/SankHealth/ (écoute sur la seule machine locale)

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const PREFIXE = '/SankHealth/';
const TYPES = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
};

export function creerServeur(racine = RACINE) {
  return http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    if (url.pathname === '/' || url.pathname === PREFIXE.slice(0, -1)) {
      res.writeHead(302, { Location: PREFIXE });
      return res.end();
    }
    if (!url.pathname.startsWith(PREFIXE)) { res.writeHead(404); return res.end('Introuvable'); }
    let relatif;
    try { relatif = decodeURIComponent(url.pathname.slice(PREFIXE.length)); } catch { res.writeHead(400); return res.end('Adresse invalide'); }
    if (relatif === '' || relatif.endsWith('/')) relatif += 'index.html';
    const fichier = path.resolve(racine, relatif);
    if (!fichier.startsWith(racine + path.sep) || relatif.split('/').some(p => p.startsWith('.') && p !== '.nojekyll')) {
      res.writeHead(403); return res.end('Interdit');
    }
    fs.readFile(fichier, (err, contenu) => {
      if (err) { res.writeHead(404); return res.end('Introuvable'); }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(fichier)] || 'application/octet-stream', 'Cache-Control': 'no-cache' });
      res.end(contenu);
    });
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2]) || 8000;
  creerServeur().listen(port, '127.0.0.1', () => console.log(`Site servi sur http://localhost:${port}${PREFIXE}`));
}
