// Aucun repère interne du projet (version, décision de l'auteur, nom de fichier ou d'outil) n'est affiché dans les
// méthodes, les références et les notes ; et le nettoyage ne retire ni chiffre ni hypothèse.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { textePublic } from '../src/texte-public.js';

const lire = f => JSON.parse(readFileSync(new URL(`../data/${f}.json`, import.meta.url), 'utf8'));
const textes = [];
const parcourir = (x, chemin) => {
  if (Array.isArray(x)) x.forEach((v, i) => parcourir(v, `${chemin}.${i}`));
  else if (x && typeof x === 'object') for (const [k, v] of Object.entries(x)) {
    if (/^anciens?_|^anciennes_/.test(k)) continue; // renvois d'anciens liens, jamais affichés
    if (typeof v === 'string' && ['methode', 'reference', 'note'].includes(k)) textes.push([`${chemin}.${k}`, v]);
    else parcourir(v, `${chemin}.${k}`);
  }
};
for (const f of ['consommation', 'emploi', 'professions', 'organismes']) parcourir(lire(f), f);

const INTERNE = /drees\.poids|\.json|(?:outils|src)\/|version 0\.\d|(?:arbitrage|décision) de l’auteur|prototype/;

test('le nettoyage retire les repères internes', () => {
  assert.ok(textes.length > 200, `${textes.length} textes`);
  assert.deepEqual(textes.map(([c, t]) => [c, textePublic(t)]).filter(([, t]) => INTERNE.test(t)), []);
});

test('le nettoyage laisse des phrases bien formées', () => {
  const parentheses = t => t.replace(/[^()]/g, '');
  for (const [c, t] of textes) {
    const p = textePublic(t);
    if (p === t) continue;
    assert.doesNotMatch(p, /\(\s*\)| ,|\( |\s\.(?:\s|$)|[;,]\s*[.)]/, c);
    assert.equal(parentheses(p).split('(').length, parentheses(p).split(')').length, c);
  }
  assert.equal(textePublic(null), null);
});
