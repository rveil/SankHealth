// Repères du lot 0.79, point 4 : reste à charge après complémentaire par poste
// et dixième de niveau de vie (DREES, fiche 14, graphique 6), taxe de
// solidarité additionnelle (CCSS), rapprochement des honoraires des
// spécialistes ; encarts ; tableaux dans l'onglet Détail.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chargerTout, RACINE } from './aides.mjs';
import { SAUT, demarrer, ouvrir } from './navigateur.mjs';
import { racParPoste, tsa, rapprochementSpecialistes } from '../src/reperes-financeurs.js';
import { DIMENSIONS } from '../src/champs.js';

const { donnees } = await chargerTout();

test('reste à charge par poste : extrait de la DREES, total égal à la somme, cohérent avec les déciles affichés', () => {
  const r = racParPoste(donnees);
  assert.equal(r.annee, 2023);
  assert.deepEqual(r.categories, ['ensemble', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10']);
  assert.equal(r.postes.length, 7);
  for (const c of r.categories) {
    assert.ok(Math.abs(r.postes.reduce((s, p) => s + p.valeurs[c], 0) - r.total[c]) < 0.05, c);
    // fenêtre du reste à charge (data/contexte.json, graphique 1, valeurs étiquetées à l'euro)
    assert.equal(Math.round(r.total[c]), donnees.contexte.deciles.rac_amc_euros.valeurs[c], c);
  }
  // lecture du graphique 6 : « un individu du premier dixième … dont 3 euros en prothèses auditives »
  assert.equal(Math.round(r.postes.find(p => p.id === 'protheses_auditives').valeurs.D1), 3);
  const csv = fs.readFileSync(path.join(RACINE, 'sources/drees-complementaire/cs26-fiche14-graphique6.csv'), 'utf8');
  assert.match(csv, /^Dixième de niveau de vie;D10;36\.57;26\.28;60\.3;/m);
  assert.deepEqual(r.encart.dimensions, ['population', 'activite', 'territoire', 'temps']);
  assert.ok(r.encart.dimensions.every(d => DIMENSIONS.includes(d)));
  assert.equal(racParPoste(donnees, 'organisme'), null);
});

test('taxe de solidarité additionnelle et rapprochement des spécialistes', () => {
  const t = tsa(donnees, 2025);
  assert.equal(t.annee, 2025);
  assert.equal(t.premiere.annee, 2021);
  assert.deepEqual(t.encart.dimensions, ['activite']);
  assert.equal(tsa(donnees, 2020), null);
  assert.equal(tsa(donnees, 2030).exacte, false);
  const r = rapprochementSpecialistes(donnees, 'ms', 'csbm');
  const v = Object.fromEntries(r.lignes.map(l => [l.id, l.valeur]));
  assert.ok(Math.abs(v.honoraires_specialistes - v.specialites_hors_champ - v.honoraires_comparables) < 1e-5);
  assert.ok(Math.abs(v.soins_cabinets_liberaux + v.remunerations_en_clinique - v.drees_comparable) < 1e-5);
  assert.ok(Math.abs(v.honoraires_comparables - v.drees_comparable - v.ecart) < 1e-5);
  assert.equal(rapprochementSpecialistes(donnees, 'mg', 'csbm'), null);
  for (const s of r.sources) assert.ok(donnees.sources.sources[s], s);
  for (const cle of ['rac_par_poste', 'tsa']) {
    assert.equal(donnees.reperes.encarts[cle].a_valider, undefined, `${cle} : validé par l’auteur`);
    assert.doesNotMatch(donnees.reperes.encarts[cle].textes.defaut, /\d[\d\s ]*(,\d+)?\s*(%|€|M€|Md€)/);
  }
});

test('fiches des ménages, des complémentaires et des spécialistes : onglet Détail', { skip: SAUT }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  t.after(() => env.fermer());
  const { page, contexte, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
  const detail = async id => {
    await page.goto(env.adresse + `?annee=2024&perimetre=csbm&entite=${id}`);
    await page.waitForSelector('#hf-panneau-fiche');
    const deplier = page.locator('.hf-deplier[aria-expanded="false"]');
    if (await deplier.count() && await deplier.first().isVisible()) await deplier.first().click();
    await page.locator('[data-onglet="detail"]').click();
  };
  await detail('menages');
  const m = await page.evaluate(() => { const b = document.querySelector('[data-onglet-panneau="detail"] [data-bloc="rac-par-poste"]'); return b ? { lignes: b.querySelectorAll('tbody tr').length, dims: b.querySelector('.hf-encart-champ p').dataset.ecartChamp, texte: b.textContent } : null; });
  assert.ok(m, 'reste à charge par poste');
  assert.equal(m.lignes, 8);
  assert.equal(m.dims, 'population activite territoire temps');
  assert.match(m.texte, /Optique/);
  await detail('amc');
  const a = await page.evaluate(() => { const l = document.querySelector('[data-onglet-panneau="detail"] [data-ratio="tsa"]'); return l ? { dims: l.querySelector('.hf-encart-champ p').dataset.ecartChamp, texte: l.textContent } : null; });
  assert.ok(a, 'taxe de solidarité additionnelle');
  assert.equal(a.dims, 'activite');
  assert.match(a.texte, /Md€ en 2024 \(.+ en 2021\)/);
  assert.match(a.texte, /part affectée à la branche maladie/);
  assert.match(a.texte, /plusieurs affectataires/);
  await detail('ms');
  const r = await page.evaluate(() => { const b = document.querySelector('[data-onglet-panneau="detail"] [data-bloc="rapprochement-specialistes"]'); return b ? b.querySelectorAll('tbody tr').length : 0; });
  assert.equal(r, 7);
  assert.deepEqual(journal.erreurs, []);
  await contexte.close();
});
