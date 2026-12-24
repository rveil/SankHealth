// Pyramide des âges des professionnels (version 0.87) : données à jour et cohérentes avec les effectifs déjà
// publiés sur le site, vue calculée, réglages de l'adresse, anciens liens vers la carte ; dans un navigateur :
// filtres, curseur, défilement des années, clavier, axe-core, téléphone.

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { chargerTout, lireJson, lireTexte, RACINE } from './aides.mjs';
import { SAUT, demarrer, ouvrir } from './navigateur.mjs';
import { produire, versTexte } from '../outils/importer-demographie.mjs';
import { donneesPyramide, messagePyramide, lecturePyramide, reperesPyramide, lireChoixPyramide, ecrireChoixPyramide } from '../src/demographie.js';
import { lireEtat, ecrireEtat } from '../src/etat.js';

const D = lireJson('data/demographie.json');
const TEXTES = lireJson('data/textes.json').bandeau.tuiles.professions.pyramide;
const somme = l => l.reduce((s, x) => s + x, 0);

test('données : fichier à jour, tranches complètes, effectifs égaux à ceux de la carte', () => {
  const { donnees, alertes } = produire();
  assert.equal(versTexte(donnees), lireTexte('data/demographie.json'), 'node outils/importer-demographie.mjs --ecrire');
  // seule année écartée : kinésithérapeutes 2024, dont la répartition par âge est incomplète
  assert.deepEqual(alertes.filter(a => /écarté/.test(a)).map(a => a.split(' : ')[0]), ['kines 2024']);
  const carte = lireJson('data/carte.json').professions;
  let compares = 0;
  for (const p of D.professions) for (const [spec, modes] of Object.entries(p.series)) for (const [mode, s] of Object.entries(modes)) {
    assert.equal(s.statut, mode === 'ensemble' ? 'officiel' : 'calcule');
    const c = carte.find(x => x.id === ({ generale: 'med_generalistes', specialistes: 'med_specialistes', toutes: p.id }[spec] || null));
    for (const [a, v] of Object.entries(s.par_annee)) {
      assert.equal(v.h.length, p.tranches.length); assert.equal(v.f.length, p.tranches.length);
      const publie = c && c.indicateurs.effectif[mode] && c.indicateurs.effectif[mode].france.par_annee[a];
      if (publie) { assert.ok(Math.abs(somme([...v.h, ...v.f]) - publie.FR) <= 5, `${p.id}/${spec}/${mode} ${a}`); compares++; }
    }
  }
  assert.ok(compares > 200, `${compares} effectifs comparés`);
});

test('vue : médecins, comparaison à la première année, axe commun, choix vérifiés', () => {
  const d = donneesPyramide(D, null);
  assert.deepEqual([d.profession, d.specialite, d.mode, d.annee, d.comparer], ['medecins', 'toutes', 'ensemble', 2026, 2012]);
  assert.equal(d.vue.total, 242185);
  assert.equal(d.vue.partFemmes, '50,8\u00a0%'); assert.equal(d.reference.partFemmes, '41,3\u00a0%');
  assert.equal(d.vue.part60, '29,0\u00a0%'); assert.equal(d.vue.age, '49,7\u00a0ans');
  assert.match(messagePyramide(d), /^Médecins en 2026\u00a0: 50,8\u00a0% de femmes \(41,3\u00a0% en 2012\) et 29,0\u00a0% de 60 ans ou plus \(22,8\u00a0% en 2012\)$/);
  assert.match(lecturePyramide(d, TEXTES), /^En activité au 1er janvier 2026, France entière/);
  assert.deepEqual(reperesPyramide(d).map(x => x.id), ['effectif', 'age']);
  // axe : le même pour toutes les années
  assert.equal(donneesPyramide(D, { annee: '2012' }).max, d.max);
  assert.ok(d.max >= Math.max(...d.vue.h, ...d.vue.f, ...d.reference.h, ...d.reference.f));
  // choix inconnus ou incompatibles : valeurs par défaut
  const o = donneesPyramide(D, { profession: 'orthoptistes', specialite: 'chirurgie', mode: 'liberal', annee: '2012' });
  assert.deepEqual([o.profession, o.specialite, o.mode, o.annee, o.modes.length], ['orthoptistes', 'toutes', 'ensemble', 2026, 1]);
  assert.match(lecturePyramide(o, TEXTES), /^En exercice au 1er janvier 2026/);
  assert.equal(donneesPyramide(D, { comparer: 'aucune' }).reference, null);
  // infirmiers : fin d'année, hors Mayotte pour les salariés, sans âge moyen publié
  const i = donneesPyramide(D, { profession: 'infirmiers_salaries' });
  assert.match(lecturePyramide(i, TEXTES), /^Fin 2023, France hors Mayotte/); assert.equal(reperesPyramide(i).length, 1);
  assert.ok(donneesPyramide(D, { profession: 'orthophonistes', mode: 'liberal' }).nonRenseigne);
  assert.ok(!donneesPyramide(D, { profession: 'kines' }).annees.includes(2024));
});

test('adresse : réglages de la pyramide ; un ancien lien vers la carte l’ouvre dans « Cartographie »', async () => {
  const { modele } = await chargerTout();
  assert.deepEqual(lireChoixPyramide('profession-medecins.specialite-chirurgie.annee-2020.x-1.mode-<b>'), { profession: 'medecins', specialite: 'chirurgie', annee: '2020' });
  assert.equal(ecrireChoixPyramide({ annee: '2020', profession: 'kines' }), 'profession-kines.annee-2020');
  const e = lireEtat('panneau=info-professions&rubrique=demographie&pyramide=profession-kines.annee-2020', modele);
  assert.deepEqual([e.rubrique, e.pyramide, e.carteProfessions], ['demographie', { profession: 'kines', annee: '2020' }, null]);
  assert.match(ecrireEtat(e, modele), /pyramide=profession-kines\.annee-2020/);
  assert.equal(lireEtat('panneau=info-professions&rubrique=definition&pyramide=annee-2020', modele).pyramide, null);
  const c = lireEtat('panneau=info-professions&rubrique=demographie&carte=indicateur-effectif', modele);
  assert.deepEqual([c.rubrique, c.carteProfessions], ['cartographie', { indicateur: 'effectif' }]);
});

test('navigateur : filtres, curseur, défilement des années, clavier, axe-core, téléphone', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t); if (!env) return;
  try {
    const { page, journal, contexte } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
    const pyr = page.locator('[data-pyramide]'), param = () => new URL(page.url()).searchParams.get('pyramide');
    await page.goto(env.adresse + '?panneau=info-professions&rubrique=demographie');
    await page.locator('.hf-pyramide-svg').waitFor();
    assert.equal(await page.locator('.hf-pyramide-svg rect').count(), 22);
    assert.equal(await page.locator('.hf-pyramide-svg .g-contour').count(), 2);
    await page.locator('[data-pyramide-choix="specialite"]').selectOption('chirurgie');
    await page.locator('[data-pyramide-choix="mode"]').selectOption('liberal');
    await page.getByText('Médecins, chirurgie en 2026').first().waitFor();
    assert.equal(param(), 'profession-medecins.specialite-chirurgie.mode-liberal'.replace('profession-medecins.', ''));
    // curseur au clavier : l'adresse suit
    await page.locator('[data-pyramide-annee]').focus(); await page.keyboard.press('ArrowLeft');
    await page.locator('[data-pyramide][data-annee="2025"]').waitFor();
    await page.waitForFunction(() => /annee-2025/.test(location.search));
    // changer de profession remet les autres filtres à zéro
    await page.locator('[data-pyramide-choix="profession"]').selectOption('kines');
    await page.waitForFunction(() => /pyramide=profession-kines(&|$)/.test(location.search));
    assert.equal(await page.locator('[data-pyramide-choix="specialite"]').count(), 0);
    // défilement : repart de la première année, se met en pause, sinon s'arrête à la dernière ; une seule écriture dans l'adresse
    const historique = await page.evaluate(() => history.length);
    const lecture = page.locator('[data-pyramide-lecture]');
    await lecture.click();
    assert.equal(await pyr.getAttribute('data-annee'), '2017');
    assert.equal(await lecture.getAttribute('aria-pressed'), 'true');
    await page.locator('[data-pyramide][data-annee="2019"]').waitFor();
    await lecture.click();
    assert.equal(await lecture.getAttribute('aria-pressed'), 'false');
    await page.waitForFunction(() => /annee-(2019|2020)/.test(location.search));
    await lecture.click();
    await page.locator('[data-pyramide][data-annee="2026"]').waitFor({ timeout: 15000 });
    await page.locator('[data-pyramide-lecture][aria-pressed="false"]').waitFor();
    assert.equal(await page.evaluate(() => history.length), historique);
    // sans comparaison : pas de contour
    await page.locator('[data-pyramide-choix="comparer"]').selectOption('aucune');
    await page.waitForFunction(() => !document.querySelector('.hf-pyramide-svg .g-contour'));
    await page.addScriptTag({ path: path.join(RACINE, 'tests/outils/axe/axe.min.js') });
    assert.deepEqual(await page.evaluate(async () => (await window.axe.run('.hf-indicateur-fenetre', { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] })).violations.map(v => `${v.id} : ${v.nodes.map(n => n.target).join(' | ')}`)), []);
    // fermer pendant le défilement n'écrit rien après coup
    await lecture.click(); await page.keyboard.press('Escape'); await page.waitForTimeout(1200);
    assert.equal(param(), null);
    await contexte.close();
    // téléphone : rien ne dépasse, quel que soit le bloc
    const tel = await ouvrir(env, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, volet: 'replie' });
    for (const p of ['medecins', 'infirmiers_salaries', 'manipulateurs']) {
      await tel.page.goto(`${env.adresse}?panneau=info-professions&rubrique=demographie&pyramide=profession-${p}`);
      await tel.page.locator('.hf-pyramide-svg').waitFor();
      assert.deepEqual(await tel.page.evaluate(() => {
        const s = document.querySelector('.hf-pyramide-svg'), r = s.getBoundingClientRect();
        return [...s.querySelectorAll('text, rect')].filter(e => { const b = e.getBoundingClientRect(); return b.left < r.left - 1 || b.right > r.right + 1; }).map(e => e.textContent);
      }), [], p);
      assert.ok(await tel.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), p);
    }
    assert.deepEqual([...journal.erreurs, ...tel.journal.erreurs], []);
  } finally { await env.fermer(); }
});
