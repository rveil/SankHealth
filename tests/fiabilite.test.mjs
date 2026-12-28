// Fiabilité des chiffres par année (version 0.91) : trois parts en euros, statut des familles d'offreurs (sommes
// de postes publiés), ruptures de série ; dans le navigateur : carte au survol et au clavier, tableau, courbe.

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { chargerTout, RACINE, ANNEES } from './aides.mjs';
import { SAUT, demarrer } from './navigateur.mjs';
import { lireExtrait, montantsPoste, FINANCEURS_DREES } from '../outils/importer-drees.mjs';
import { fiabilite, fiabiliteParAnnee, pourcentagesEntiers, textesFiabilite, anneesDesProfils } from '../src/fiabilite.js';
import { rupturesDe } from '../src/ruptures.js';
import { lireEtat } from '../src/etat.js';
import { grapheDeLaVue } from '../src/vue.js';

const { donnees, modele } = await chargerTout();
const PERIMETRES = ['csbm', 'ondam', 'dcsi', 'pathologies', 'professions', 'etablissements'];
const part = (p, a, id) => fiabilite(modele, donnees, p, a).parts.find(x => x.id === id);

test('familles d’offreurs en CSBM : par financeur, sommes de postes publiés par la DREES ; statut « calculé », jamais en ONDAM ni en aval', () => {
  const table = lireExtrait(), postes = { fam_etablissements: ['p11000', 'p12000'], fam_ville: ['p21000', 'p22000'], fam_biens: ['p30000'] };
  for (const a of ANNEES) {
    const g = grapheDeLaVue(modele, lireEtat('annee=' + a, modele)).graphe;
    for (const [id, liste] of Object.entries(postes)) {
      const publie = {};
      for (const p of liste) for (const [code, v] of Object.entries(montantsPoste(table, a, p))) { const f = FINANCEURS_DREES[code]; if (f) publie[f === 'etat' ? 'amo' : f] = (publie[f === 'etat' ? 'amo' : f] || 0) + v; }
      for (const [f, l] of [['amo', 'secu'], ['amc', 'amc'], ['menages', 'menages']]) {
        const v = g.links.filter(x => x.a === l && x.b === id).reduce((t, x) => t + x.value, 0);
        assert.ok(Math.abs(v - (publie[f] || 0)) < 2e-3, `${a} ${id} ${f} : ${v} ≠ ${publie[f]}`);
      }
      assert.notEqual(g.nodes[id].prov.statut, 'estime', `${a} ${id}`);
    }
    assert.ok(g.links.filter(l => l.kind === 'dest').some(l => l.prov.statut === 'estime'), 'l’aval reste estimé');
  }
  assert.equal(grapheDeLaVue(modele, lireEtat('perimetre=ondam', modele)).graphe.nodes.fam_ville.prov.statut, 'estime');
});

test('trois parts : somme des flux du diagramme, pourcentages entiers de somme 100, année des estimations', () => {
  for (const p of PERIMETRES) for (const f of fiabiliteParAnnee(modele, donnees, p)) {
    const g = grapheDeLaVue(modele, lireEtat(`perimetre=${p}&annee=${f.annee}`, modele)).graphe;
    assert.ok(Math.abs(f.total - g.links.reduce((t, l) => t + l.value, 0)) < 1e-6, `${p} ${f.annee}`);
    assert.equal(f.parts.reduce((t, x) => t + x.pourcent, 0), 100, `${p} ${f.annee}`);
    assert.ok(Math.abs(f.parts.reduce((t, x) => t + x.part, 0) - 1) < 1e-9);
  }
  // profils d'emploi d'une seule année : ailleurs, l'estimation repose sur une autre année
  const [profils] = anneesDesProfils(donnees);
  for (const a of ANNEES) for (const p of ['csbm', 'professions']) assert.equal(part(p, a, 'autre').valeur > 0, +a !== profils, `${p} ${a}`);
  // établissements : 2022 seule est reportée ; pathologies et DCSi : rien d'estimé ; pathologies : années publiées
  for (const a of ANNEES) assert.equal(part('etablissements', a, 'autre').valeur > 0, String(a) === '2022', `établissements ${a}`);
  for (const f of [...fiabiliteParAnnee(modele, donnees, 'pathologies'), ...fiabiliteParAnnee(modele, donnees, 'dcsi')]) assert.equal(f.parts[0].pourcent, 100);
  assert.equal(fiabilite(modele, donnees, 'pathologies', 2025), null);
  assert.deepEqual(pourcentagesEntiers([1, 1, 1]), [34, 33, 33]);
  assert.deepEqual(pourcentagesEntiers([0, 0, 0]), [0, 0, 0]);
});

test('textes : aucun gabarit non remplacé, aucun pourcentage écrit, un par périmètre', () => {
  for (const p of PERIMETRES) for (const f of fiabiliteParAnnee(modele, donnees, p)) {
    const t = textesFiabilite(donnees, f, 'de la vue');
    assert.ok(t.explication.length > 30 && !/[{}]/.test(JSON.stringify([t.titre, t.lecture, t.explication, t.provisoire, t.parts.map(x => x.libelle)])), `${p} ${f.annee}`);
  }
  assert.doesNotMatch(JSON.stringify(donnees.textes.fiabilite), /\d\s*%/);
});

test('ruptures : modes estimés du secteur ex-DG, blocs de la vue Établissements qui en dépendent, médecins à expertise particulière', () => {
  const r = id => rupturesDe(modele, donnees, id).map(x => x.annee);
  assert.deepEqual(r('mode.ch.sejours'), [2024]);
  assert.deepEqual(r('mode.cliniques.mco'), []);
  assert.deepEqual(r('act.smr'), [2024]); assert.deepEqual(r('reg.sejours'), [2024]);
  for (const id of ['act.cures', 'reg.honoraires', 'tar.ex_dg', 'hfin.amo', 'mg', 'csbm']) assert.deepEqual(r(id), [], id);
  assert.deepEqual(r('mg_mep'), [2024]);
});

test('navigateur : carte au survol et au focus, Échap, tableau de la rubrique « Sources », rupture sur la courbe ; axe', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  const page = await env.navigateur.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  try {
    const axe = async () => {
      if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ path: path.join(RACINE, 'tests/outils/axe/axe.min.js') });
      assert.deepEqual(await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } })).violations.map(x => x.id + ' ' + x.nodes.map(n => n.target).join())), []);
    };
    await page.goto(env.adresse + '?perimetre=etablissements');
    const carte = page.locator('.hf-fiabilite-carte');
    await page.locator('[data-annee="2022"]').hover();
    await carte.waitFor();
    assert.match(await carte.textContent(), /Fiabilité des chiffres de 2022.*autre année.*moyenne de 2021 et de 2023/s);
    await axe();
    await page.mouse.move(400, 600);
    await carte.waitFor({ state: 'detached' });
    // clavier : au focus, Échap la ferme sans quitter le bouton
    await page.locator('[data-annee="2021"]').focus();
    await page.keyboard.press('Tab');
    await page.locator('[data-fiabilite="2022"]').waitFor();
    await page.keyboard.press('Escape');
    await carte.waitFor({ state: 'detached' });
    assert.equal(await page.evaluate(() => document.activeElement.dataset.annee), '2022');
    await page.locator('.hf-fiabilite-bouton').click();
    await page.locator('[data-fiabilite-tableau="etablissements"]').waitFor();
    assert.equal(await page.locator('.hf-fiabilite-table tbody tr').count(), 5);
    await axe();
    await page.goto(env.adresse + '?perimetre=etablissements&entite=act.smr');
    await page.locator('#hf-onglet-evolution').click();
    assert.equal(await page.locator('.hf-courbe [data-rupture-serie="2024"]').count(), 1);
    assert.match(await page.locator('[data-rupture-note]').textContent(), /changement de source/);
    assert.deepEqual(erreurs, []);
  } finally { await env.fermer(); }
});
