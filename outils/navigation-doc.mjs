// Barre de navigation commune des pages de documentation (version 0.80) : noms
// courts, en quatre groupes séparés d'un filet. Seul endroit à modifier : la
// commande « node outils/navigation-doc.mjs --ecrire » réécrit la barre de
// chaque page ; le pied du diagramme (src/interface/pied.js) lit la même liste
// (src/documentation/pages.js) ; un test vérifie que tout concorde.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { PAGES_DOC } from '../src/documentation/pages.js';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function barre(courante) {
  const li = PAGES_DOC.map(p => `<li${p.groupe ? ' class="doc-nav-groupe"' : ''}><a href="${p.fichier}"${p.fichier === courante ? ' aria-current="page"' : ''}>${p.court}</a></li>`).join('');
  return `<nav class="doc-nav" aria-label="Documentation"><ul>${li}</ul></nav>`;
}

export function reecrire(fichier) {
  const h = fs.readFileSync(path.join(RACINE, fichier), 'utf8');
  return h.replace(/<nav class="doc-nav"[\s\S]*?<\/nav>/, barre(fichier));
}

if (process.argv.includes('--ecrire')) {
  for (const p of PAGES_DOC) {
    if (!fs.existsSync(path.join(RACINE, p.fichier))) continue;
    fs.writeFileSync(path.join(RACINE, p.fichier), reecrire(p.fichier));
    console.log('barre réécrite :', p.fichier);
  }
}
