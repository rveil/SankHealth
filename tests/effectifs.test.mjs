// Onglet « Effectifs » des fiches des offreurs (version 0.75.0, lot 5) :
// effectifs seuls, sans ratio ; onglet présent pour les offreurs dont une
// source publique décrit les effectifs, absent ailleurs ; chiffres repris des
// repères de data/professions.json (un seul fichier, partagé avec les fiches
// des professions) ; sources au registre ; dans un navigateur, à 1440 et
// 390 px, onglet affiché ou absent, sans débordement ; impression de la fiche
// avec l'onglet, en trois pages au plus.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chargerTout, RACINE } from './aides.mjs';
import { SAUT, demarrer, ouvrir } from './navigateur.mjs';
import { effectifsOffreur, OFFREURS_AVEC_EFFECTIFS } from '../src/effectifs.js';

const { donnees, modele } = await chargerTout();
const UNITES = new Set(['personnes', 'pour 100 000 habitants', 'entreprises', 'ETP']);

test('onglet présent pour les offreurs décrits par une source publique, absent ailleurs', () => {
  const tous = [...modele.AGG_ACTEURS.map(a => a.id), ...modele.ACTEURS.map(a => a.id)];
  for (const id of tous) {
    const e = effectifsOffreur(donnees, id);
    if (OFFREURS_AVEC_EFFECTIFS.includes(id)) {
      assert.ok(e && e.blocs.length, `${id} : onglet attendu`);
      for (const b of e.blocs) {
        assert.ok(b.titre && b.champ, id);
        assert.ok(b.lignes.length, `${id} : ${b.titre}`);
      }
    } else assert.equal(e, null, `${id} : pas d'onglet sans source`);
  }
  for (const id of ['agg_exercice_coordonne', 'msp', 'cpts', 'cds_medicaux', 'audio', 'autres_ps']) assert.equal(effectifsOffreur(donnees, id), null, id);
});

test('effectifs seuls : unités de personnes, d’ETP, d’entreprises ou de densité ; aucun montant ni ratio', () => {
  for (const id of OFFREURS_AVEC_EFFECTIFS) {
    for (const b of effectifsOffreur(donnees, id).blocs) {
      const unites = b.type === 'serie' ? b.colonnes.map(c => c.unite) : b.lignes.map(l => l.unite);
      for (const u of unites) assert.ok(UNITES.has(u), `${id} : unité ${u}`);
      assert.doesNotMatch(JSON.stringify(b), /€|Md|par professionnel|par salarié|par ETP/, `${id} : ${b.titre}`);
    }
  }
  // le module ne contient aucun chiffre de données : tout vient de data/professions.json
  const code = fs.readFileSync(path.join(RACINE, 'src/effectifs.js'), 'utf8').replace(/^\/\/.*$/gm, '').replace(/'[^'\n]*'|`[^`\n]*`/g, '');
  assert.doesNotMatch(code, /\b\d{3,}\b(?!Z|[A-Z])/, 'nombre écrit dans src/effectifs.js');
});

test('chiffres repris des repères de data/professions.json ; sources au registre', () => {
  const R = donnees.professions.reperes, H = donnees.professions.reperes_offreurs;
  const nf = v => v.toLocaleString('fr-FR');
  const med = effectifsOffreur(donnees, 'mg').blocs[0];
  assert.deepEqual(med.colonnes.map(c => c.unite), ['personnes', 'personnes', 'personnes', 'pour 100 000 habitants']);
  assert.equal(med.lignes[0].annee, 2026);
  assert.equal(med.lignes[0].valeurs[2], nf(R.medecins.specialites.generalistes.effectifs.total.valeurs[2026]));
  const hop = effectifsOffreur(donnees, 'agg_es_pub').blocs[0];
  assert.deepEqual(hop.annees, [2024, 2019]);
  assert.equal(hop.lignes.at(-1).valeurs[0], nf(H.salaries_hospitaliers.public.total.valeurs[2024]));
  const ph = effectifsOffreur(donnees, 'pharmacies').blocs;
  assert.equal(ph[0].lignes[0].valeurs[0], nf(R.pharmaciens.secteurs.officine.liberal.valeurs[2026]));
  assert.equal(ph[1].lignes[0].valeurs[0], nf(H.esane.pharmacies.entreprises.valeur));
  for (const id of OFFREURS_AVEC_EFFECTIFS) for (const s of effectifsOffreur(donnees, id).sources) assert.ok(donnees.sources.sources[s], `${id} : ${s}`);
});

test('navigateur : onglet « Effectifs » à 1440 et 390 px, absent sans source, imprimé', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      await t.test(`${w} px`, async () => {
        const { page, journal, contexte } = await ouvrir(env, { viewport: { width: w, height: h }, volet: 'replie', reducedMotion: 'reduce' });
        for (const [id, attendu] of [['agg_med', true], ['agg_es_pub', true], ['agg_pharma', true], ['agg_exercice_coordonne', false]]) {
          await page.goto(env.adresse + `?annee=2024&entite=${id}`);
          await page.waitForSelector('#hf-panneau-fiche');
          const deplier = page.locator('.hf-deplier[aria-expanded="false"]');
          if (await deplier.count() && await deplier.first().isVisible()) await deplier.first().click();
          const onglet = page.locator('[data-onglet="effectifs"]');
          assert.equal(await onglet.count(), attendu ? 1 : 0, id);
          if (attendu) {
            await onglet.click();
            const m = await page.evaluate(() => ({
              tableaux: document.querySelectorAll('[data-onglet-panneau="effectifs"] .hf-effectifs-table').length,
              texte: document.querySelector('[data-onglet-panneau="effectifs"]').textContent,
              debord: document.documentElement.scrollWidth - document.documentElement.clientWidth,
            }));
            assert.ok(m.tableaux >= 1, id);
            assert.match(m.texte, /Champ\./);
            assert.doesNotMatch(m.texte, /object Object|NaN|undefined/);
            assert.equal(m.debord, 0, `${id} : débordement`);
          }
        }
        assert.deepEqual(journal.erreurs, []);
        await contexte.close();
      });
    }
    await t.test('impression : onglet imprimé, trois pages au plus', async () => {
      const { page, contexte, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
      // les fiches des hôpitaux dépassaient déjà trois pages avant l'onglet (onglet « Détail ») : hors de ce contrôle
      for (const id of ['agg_med', 'agg_paramed', 'agg_pharma', 'agg_biologie']) {
        await page.goto(env.adresse + `?annee=2024&entite=${id}`);
        await page.waitForSelector('#hf-panneau-fiche');
        await page.evaluate(() => { window.__impressions = 0; window.print = () => { window.__impressions++; }; });
        await page.getByRole('button', { name: 'Imprimer la fiche' }).click();
        await page.waitForFunction(() => window.__impressions === 1);
        await page.emulateMedia({ media: 'print' });
        const texte = await page.evaluate(() => document.querySelector('#hf-panneau-fiche').innerText);
        assert.match(texte, /^Effectifs$/m, id);
        assert.match(texte, /Champ\./, id);
        const pdf = await page.pdf({ format: 'A4', preferCSSPageSize: true });
        const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
        assert.ok(pages >= 1 && pages <= 3, `${id} : ${pages} page(s)`);
        await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
        await page.emulateMedia({ media: 'screen' });
      }
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    });
  } finally { await env.fermer(); }
});
