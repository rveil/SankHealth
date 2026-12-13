// Gardes de cohérence de la documentation (version 0.54.1) : un ajout aux
// données, aux outils ou aux sources doit se retrouver partout où il est
// décrit. Tests sans navigateur.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { RACINE, lireTexte, lireJson } from './aides.mjs';
import { FICHIERS_JSON } from '../src/export-donnees.js';

const REGISTRE = lireJson('data/sources.json').sources;

test('chaque outil d’import figure dans la procédure de mise à jour et dans l’architecture', () => {
  const miseAJour = lireTexte('docs/mise-a-jour.md'), architecture = lireTexte('docs/architecture.md');
  // outils qui écrivent dans data/ : importer-*, plus les deux scripts de calcul
  const outils = fs.readdirSync(path.join(RACINE, 'outils')).filter(f => /^importer-.+\.mjs$/.test(f) || ['profils-emploi.mjs', 'exercice-coordonne.mjs'].includes(f));
  assert.ok(outils.length >= 9, outils.join(', '));
  for (const f of outils) {
    assert.ok(miseAJour.includes(f), `docs/mise-a-jour.md : ${f} absent`);
    assert.ok(architecture.includes(f), `docs/architecture.md : ${f} absent`);
  }
});

test('chaque identifiant de source cité dans data/ figure au registre', () => {
  const fautes = [];
  const verifier = (v, ou) => { if (typeof v === 'string' && /^[a-z0-9_]+$/.test(v) && !(v in REGISTRE)) fautes.push(`${ou} : ${v}`); };
  const parcourir = (o, ou) => {
    if (Array.isArray(o)) o.forEach((x, i) => parcourir(x, `${ou}.${i}`));
    else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) {
      if (k === 'source' || k === 'sources') for (const s of [].concat(v)) verifier(s, `${ou}.${k}`);
      if (k === 'verifications') for (const s of [].concat(v)) verifier(typeof s === 'string' ? s : s && s.source, `${ou}.${k}`);
      parcourir(v, `${ou}.${k}`);
    }
  };
  for (const f of fs.readdirSync(path.join(RACINE, 'data'))) if (f !== 'sources.json') parcourir(lireJson('data/' + f), f);
  assert.deepEqual(fautes, []);
});

test('chaque dossier de sources/ a son LISEZMOI', () => {
  for (const d of fs.readdirSync(path.join(RACINE, 'sources'), { withFileTypes: true }).filter(x => x.isDirectory())) {
    assert.ok(fs.existsSync(path.join(RACINE, 'sources', d.name, 'LISEZMOI.md')), `sources/${d.name}/LISEZMOI.md`);
  }
});

test('chaque fichier de l’export JSON est décrit dans docs/schema-export-json.md', () => {
  const schema = lireTexte('docs/schema-export-json.md');
  for (const f of FICHIERS_JSON) assert.match(schema, new RegExp('^\\| `' + f + '` \\|', 'm'), f);
});
