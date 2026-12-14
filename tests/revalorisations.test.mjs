// Repères des revalorisations tarifaires (version 0.67.0) : chaque tarif se
// lit dans son extrait, empreintes des extraits, registre, rattachement aux
// offreurs, et rendu dans le navigateur (fiche, courbe, comparaison) à 1440 et
// 390 px.

import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { chargerTout, lireJson, lireTexte, RACINE } from './aides.mjs';
import { MESURES, TEXTES, construire, normaliser, ARCHIVE_JORF } from '../outils/importer-revalorisations.mjs';
import { revalorisationsDe, parAnnee, entreAnnees, tarifs, dateCourte } from '../src/revalorisations.js';
import { SAUT, demarrer, ouvrir, dessinAJour } from './navigateur.mjs';

const { donnees, modele } = await chargerTout();
const R = donnees.revalorisations;
const REGISTRE = donnees.sources.sources;

test('chaque tarif se lit dans son extrait, au passage indiqué ; le fichier est celui que produit l’outil', () => {
  assert.ok(MESURES.length >= 20, `${MESURES.length} mesures`);
  for (const m of MESURES) for (const k of ['ancien', 'nouveau']) {
    const x = m[k], t = TEXTES[x.texte];
    const s = normaliser(lireTexte(t.extrait));
    assert.ok(new RegExp(x.motif).test(s), `${m.id}.${k} : passage absent de ${t.extrait}`);
    // la valeur elle-même figure dans le passage (sauf ancien tarif calculé)
    if (!(k === 'ancien' && m.ancienCalcule)) {
      const passage = s.match(new RegExp(x.motif))[0];
      assert.ok(passage.includes(String(x.valeur).replace('.', ',')), `${m.id}.${k} : ${x.valeur} absent de « ${passage} »`);
    }
  }
  assert.deepEqual(R, construire(), 'data/revalorisations.json à régénérer');
});

test('extraits : empreintes du LISEZMOI ; archive du Journal officiel citée', () => {
  const L = lireTexte('sources/jorf/LISEZMOI.md');
  assert.ok(L.includes(ARCHIVE_JORF.sha256));
  for (const f of fs.readdirSync(path.join(RACINE, 'sources/jorf')).filter(x => x.endsWith('.txt'))) {
    const h = crypto.createHash('sha256').update(fs.readFileSync(path.join(RACINE, 'sources/jorf', f))).digest('hex');
    assert.ok(L.includes(f) && L.includes(h), f);
  }
  const p = 'sources/ccss/ccss-2024-10-p74-revalorisations-extrait.txt';
  assert.ok(lireTexte('sources/ccss/LISEZMOI.md').includes(crypto.createHash('sha256').update(fs.readFileSync(path.join(RACINE, p))).digest('hex')));
});

test('mesures : registre, offreurs, dates, statut, aucune valeur à la main dans les textes fixes', () => {
  const offreurs = new Set(donnees.consommation.offreurs.map(o => o.id));
  for (const m of R.mesures) {
    assert.ok(m.tarif.source in REGISTRE, `${m.id} : source ${m.tarif.source}`);
    if (m.tarif.source_ancien) assert.ok(m.tarif.source_ancien in REGISTRE, `${m.id} : source ${m.tarif.source_ancien}`);
    for (const o of m.offreurs) assert.ok(offreurs.has(o), `${m.id} : offreur ${o}`);
    for (const x of m.membres || []) assert.ok(modele.NIVEAUX.estMembre(x), `${m.id} : membre ${x}`);
    assert.match(m.date_effet, /^20(2[1-6])-\d\d(-\d\d)?$/, `${m.id} : date`);
    assert.equal(m.tarif.annee, +m.date_effet.slice(0, 4));
    if (m.date_effet >= '2026') assert.match(m.date_regle, /programmée/, `${m.id} : 2026 seulement si programmée et publiée`);
    assert.ok(m.tarif.valeurs.nouveau > m.tarif.valeurs.ancien, `${m.id} : revalorisation`);
    assert.ok(['€', 'coefficient'].includes(m.tarif.unite));
    if (m.tarif.unite === 'coefficient') assert.ok(m.tarif.lettre, m.id);
    assert.ok(REGISTRE[m.tarif.source].date_consultation >= '2026-12-14' || (REGISTRE[m.tarif.source].consultations || []).includes(m.tarif.date_controle), `${m.id} : consultation`);
  }
  assert.match(donnees.textes.revalorisations.garde_fou, /n’explique pas à lui seul/);
  assert.ok(donnees.textes.limites.points.some(p => p.titre === 'Revalorisations tarifaires'));
});

test('rattachement : offreur, famille, membre ; regroupement par année ; comparaison', () => {
  const ids = id => revalorisationsDe(donnees, modele, id).map(m => m.id);
  assert.ok(ids('mg').includes('mg_g_2023') && ids('mg').includes('mg_g_2024'));
  assert.ok(ids('mg_hors_mep').includes('mg_g_2024'), 'membre : mesures de son offreur');
  assert.ok(ids('spec_psychiatrie').includes('ms_cnpsy_2022') && !ids('spec_psychiatrie').includes('ms_mce_2022'), 'mesure réservée à d’autres membres');
  assert.ok(ids('agg_med').includes('ms_mce_2022') && ids('agg_med').includes('mg_g_2023'), 'famille : mesures de ses offreurs');
  assert.ok(ids('transports').length >= 3);
  assert.deepEqual(ids('cliniques'), []);
  const g = parAnnee(revalorisationsDe(donnees, modele, 'mg'));
  assert.deepEqual(g.map(x => x.annee), [...new Set(g.map(x => x.annee))].sort());
  assert.deepEqual(entreAnnees(revalorisationsDe(donnees, modele, 'mg'), 2025, 2023).map(m => m.id).sort(), ['mg_g_2023', 'mg_g_2024', 'ms_apc_2022'].filter(x => !x.startsWith('ms')).sort());
  assert.equal(tarifs(R.mesures.find(m => m.id === 'mg_g_2024')), '26,50 € → 30 €');
  assert.equal(tarifs(R.mesures.find(m => m.id === 'mk_coef8_2021')), 'AMK 7,6 → AMK 8');
  assert.equal(dateCourte('2024-12'), 'déc. 2024');
  assert.equal(dateCourte('2023-11-01'), '1er nov. 2023');
});

test('navigateur : fiche des généralistes (rubrique, marques de la courbe, comparaison), 1440 et 390 px', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');
  const axe = async page => {
    await page.addScriptTag({ path: AXE });
    return page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] })).violations.map(v => `${v.id} : ${v.help}`));
  };
  const attendues = revalorisationsDe(donnees, modele, 'mg');
  try {
    for (const [largeur, hauteur] of [[1440, 900], [390, 844]]) {
      await t.test(`${largeur} px`, async () => {
        const { page, contexte, journal } = await ouvrir(env, { viewport: { width: largeur, height: hauteur }, volet: 'replie', reducedMotion: 'reduce' });
        await page.goto(env.adresse + '?entite=mg');
        await page.waitForSelector('[data-revalorisation-mesure]', { state: 'attached' });
        await dessinAJour(page);
        assert.equal(await page.locator('[data-revalorisation-mesure]').count(), attendues.length);
        const texte = await page.locator('.hf-revalorisations').textContent();
        assert.ok(texte.includes('26,50') && texte.includes('30'), 'tarifs de la consultation');
        assert.match(texte, /n’explique pas à lui seul/);
        // marques de la courbe : une par année d'effet présente dans la série ; nom accessible
        const marques = page.locator('.hf-courbe [data-revalorisation]');
        assert.ok(await marques.count() >= 2, 'marques des années 2023 et 2024');
        const nom = await page.locator('.hf-courbe').first().getAttribute('aria-label');
        assert.match(nom, /revalorisation/);
        if (largeur === 1440) assert.deepEqual(await axe(page), [], 'fiche');
        // comparaison d'années : rappel des revalorisations intervenues
        await page.goto(env.adresse + '?entite=mg&annee=2025&comparer=2023');
        await page.waitForSelector('[data-ratio="comparaison"]', { state: 'attached' });
        assert.match(await page.locator('[data-ratio="comparaison"]').textContent(), /Revalorisations de 2023 à 2025/);
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, 'défilement horizontal');
        assert.deepEqual(journal.erreurs, []);
        await contexte.close();
      });
    }
  } finally { await env.fermer(); }
});
