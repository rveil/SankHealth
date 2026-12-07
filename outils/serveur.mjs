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
  '.png': 'image/png', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.webm': 'video/webm', '.mp4': 'video/mp4', '.vtt': 'text/vtt; charset=utf-8', '.md': 'text/markdown; charset=utf-8', '.txt': 'text/plain; charset=utf-8',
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
      const type = TYPES[path.extname(fichier)] || 'application/octet-stream';
      // lecture par morceaux (vidéo : avance dans la lecture), comme GitHub Pages
      const plage = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range || '');
      if (plage && (plage[1] || plage[2])) {
        const debut = plage[1] ? +plage[1] : Math.max(0, contenu.length - +plage[2]);
        const fin = plage[1] && plage[2] ? Math.min(+plage[2], contenu.length - 1) : contenu.length - 1;
        if (debut > fin || debut >= contenu.length) { res.writeHead(416, { 'Content-Range': `bytes */${contenu.length}` }); return res.end(); }
        res.writeHead(206, { 'Content-Type': type, 'Cache-Control': 'no-cache', 'Accept-Ranges': 'bytes', 'Content-Range': `bytes ${debut}-${fin}/${contenu.length}`, 'Content-Length': fin - debut + 1 });
        return res.end(contenu.subarray(debut, fin + 1));
      }
      res.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-cache', 'Accept-Ranges': 'bytes' });
      res.end(contenu);
    });
  });
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const port = Number(process.argv[2]) || 8000;
  creerServeur().listen(port, '127.0.0.1', () => console.log(`Site servi sur http://localhost:${port}${PREFIXE}`));
}
