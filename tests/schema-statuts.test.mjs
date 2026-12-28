// Schéma des statuts et des tarifs des établissements (version 0.83) : sommes exactes, textes, navigateur.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { chargerTout, RACINE, ANNEES } from './aides.mjs';
import { SAUT, demarrer, ouvrir, playwright } from './navigateur.mjs';
import { schemaStatuts, caseEtablissements, zonesDe, ZONES_STATUTS, ENSEMBLES_STATUTS } from '../src/etablissements.js';

const { donnees } = await chargerTout();
const T = donnees.textes.bandeau.tuiles.etablissements.schema_statuts;

test('schéma des statuts : zones disjointes dont la somme est le nombre de la case, chaque année', () => {
  for (const a of ANNEES) {
    const s = schemaStatuts(donnees, a), n = s.nombres, total = caseEtablissements(donnees, a).nombre;
    assert.equal(ZONES_STATUTS.reduce((t, z) => t + n[z.id], 0), total, a);
    assert.equal(n.public + n.non_lucratif + n.lucratif, total, `${a} : statuts`);
    assert.equal(n.ex_dg + n.ex_oqn, total, `${a} : tarifs`);
    assert.ok(Object.values(n).every(v => Number.isInteger(v) && v > 0), a);
  }
  // les ESPIC sont à cheval sur les deux échelles tarifaires
  assert.deepEqual([...new Set(zonesDe('espic').map(id => ZONES_STATUTS.find(z => z.id === id).tarif))].sort(), ['ex_dg', 'ex_oqn']);
});

test('schéma des statuts : mêmes nombres que la carte, un texte par zone et par ensemble, sans nombre écrit', async () => {
  const { default: fs } = await import('node:fs');
  const E = JSON.parse(fs.readFileSync(path.join(RACINE, 'data/carte.json'), 'utf8')).etablissements;
  const carte = (f, a) => E.indicateurs[f].france.par_annee[a].FR;
  for (const a of ANNEES) {
    const n = schemaStatuts(donnees, a).nombres;
    assert.equal(n.chu_chr, carte('chu_chr', a)); assert.equal(n.ch, carte('ch', a)); assert.equal(n.clcc, carte('clcc', a));
    assert.equal(n.espic_dg + n.autres_dg, carte('pnl_tarifs_publics_autres', a));
    assert.equal(n.espic_oqn + n.autres_oqn, carte('pnl_tarifs_prives', a));
    assert.equal(n.cliniques, carte('lucratif', a));
  }
  assert.deepEqual(Object.keys(T.ensembles).sort(), [...ZONES_STATUTS.map(z => z.id), ...Object.keys(ENSEMBLES_STATUTS)].sort());
  for (const [id, t] of Object.entries(T.ensembles)) assert.doesNotMatch(t.definition.replace(/L\. 6161-5/, ''), /\d/, id);
  // une seule définition d'ex-DG et d'ex-OQN dans le site (version 0.91) : celle du périmètre « Établissements »
  for (const x of donnees.nomenclature.etablissements_flux.secteurs) assert.equal(T.ensembles[x.id].definition, x.definition, x.id);
});

test('navigateur : survol, clavier et toucher donnent la définition ; axe', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [nom, options] of [['bureau', { viewport: { width: 1280, height: 800 } }], ['telephone', playwright.devices['iPhone 13']]]) {
      const { page, contexte, journal } = await ouvrir(env, { ...options, volet: 'replie' });
      await page.goto(env.adresse + '?panneau=info-etablissements&rubrique=definition');
      const def = page.locator('#hf-statuts-definition');
      await def.waitFor();
      assert.match(await def.textContent(), /Survolez ou touchez/);
      const espic = page.locator('[data-ensemble="espic"]');
      if (nom === 'bureau') { await espic.hover(); } else { await espic.tap(); }
      await page.waitForFunction(() => /intérêt collectif/.test(document.querySelector('#hf-statuts-definition').textContent));
      assert.deepEqual(await page.locator('.hf-statuts .zone.dedans').evaluateAll(l => l.map(e => e.dataset.ensemble)), zonesDe('espic'));
      // la définition reste à l'écran
      const vue = await def.evaluate(e => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight + 1; });
      assert.ok(vue, `${nom} : définition visible`);
      if (nom === 'bureau') {
        await page.mouse.move(2, 2);
        await page.locator('[data-ensemble="cliniques"]').focus();
        await page.waitForFunction(() => /Cliniques à but lucratif/.test(document.querySelector('#hf-statuts-definition').textContent));
      }
      const deborde = await page.locator('.hf-statuts').evaluate(e => [...e.querySelectorAll('button')].filter(b => b.scrollWidth > b.clientWidth + 1).map(b => b.dataset.ensemble));
      assert.deepEqual(deborde, [], `${nom} : libellés dans leur zone`);
      await page.goto(env.adresse + '?panneau=info-etablissements&rubrique=definition');
      await def.waitFor();
      await page.addScriptTag({ path: path.join(RACINE, 'tests/outils/axe/axe.min.js') });
      const v = await page.evaluate(async () => (await window.axe.run('.hf-statuts')).violations.map(x => x.id + ' ' + x.nodes.map(n => n.target).join()));
      assert.deepEqual(v, [], nom);
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    }
  } finally { await env.fermer(); }
});
