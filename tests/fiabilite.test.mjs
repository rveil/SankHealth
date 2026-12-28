// Fiabilité des chiffres par année (version 0.91) : trois parts en euros, statut des familles d'offreurs (sommes
// de postes publiés), ruptures de série ; dans le navigateur : carte au survol et au clavier, tableau, courbe.

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { chargerTout, RACINE, ANNEES } from './aides.mjs';
import { SAUT, demarrer } from './navigateur.mjs';
import { lireExtrait, montantsPoste, FINANCEURS_DREES } from '../outils/importer-drees.mjs';
import { fiabilite, fiabiliteParAnnee, pourcentagesEntiers, textesFiabilite, ETAPES } from '../src/fiabilite.js';
import { anneeStructure } from '../src/annee-structure.js';
import { rupturesDe } from '../src/ruptures.js';
import { lireEtat } from '../src/etat.js';
import { grapheDeLaVue } from '../src/vue.js';

const { donnees, modele } = await chargerTout();
const PERIMETRES = ['csbm', 'ondam', 'dcsi', 'pathologies', 'professions', 'etablissements'];
const part = (p, a, id, etape = 0) => fiabilite(modele, donnees, p, a).etapes[etape].parts.find(x => x.id === id);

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

test('trois parts, étape par étape : somme des flux du diagramme, pourcentages entiers de somme 100, année des estimations', () => {
  for (const p of PERIMETRES) for (const f of fiabiliteParAnnee(modele, donnees, p)) {
    const g = grapheDeLaVue(modele, lireEtat(`perimetre=${p}&annee=${f.annee}`, modele)).graphe;
    assert.equal(f.etapes.length, ETAPES[p] ? 2 : 1, p);
    assert.ok(Math.abs(f.etapes.reduce((t, e) => t + e.total, 0) - g.links.reduce((t, l) => t + l.value, 0)) < 1e-6, `${p} ${f.annee}`);
    for (const e of f.etapes) {
      assert.equal(e.parts.reduce((t, x) => t + x.pourcent, 0), 100, `${p} ${f.annee} ${e.id}`);
      assert.ok(Math.abs(e.parts.reduce((t, x) => t + x.part, 0) - 1) < 1e-9);
    }
  }
  for (const a of ANNEES) {
    // CSBM (version 0.92) : ce que paient les financeurs est publié ; ce à quoi sert l'argent, estimé
    assert.equal(part('csbm', a, 'publie').pourcent, 100, `CSBM ${a}`);
    const reprise = anneeStructure(donnees, a) !== +a;
    assert.equal(reprise, String(a) === '2025');
    assert.equal(part('csbm', a, reprise ? 'autre' : 'annee', 1).pourcent, 100, `CSBM ${a}, emploi`);
    // professionnels : rémunérations estimées dès la première étape ; clés de partage entre métiers de 2023
    assert.equal(part('professions', a, 'publie').valeur, 0, `professionnels ${a}`);
    assert.equal(part('professions', a, 'autre', 1).valeur > 0, String(a) !== '2023', `professionnels ${a}, métiers`);
    // établissements : 2022 seule est reportée
    assert.equal(part('etablissements', a, 'publie').pourcent, 100);
    assert.equal(part('etablissements', a, 'autre', 1).valeur > 0, String(a) === '2022', `établissements ${a}`);
  }
  // pathologies et DCSi : rien d'estimé ; pathologies : années publiées
  for (const f of [...fiabiliteParAnnee(modele, donnees, 'pathologies'), ...fiabiliteParAnnee(modele, donnees, 'dcsi')]) assert.equal(f.etapes[0].parts[0].pourcent, 100);
  assert.equal(fiabilite(modele, donnees, 'pathologies', 2025), null);
  assert.deepEqual(pourcentagesEntiers([1, 1, 1]), [34, 33, 33]);
  assert.deepEqual(pourcentagesEntiers([0, 0, 0]), [0, 0, 0]);
});

test('textes : aucun gabarit non remplacé, aucun pourcentage écrit, un par périmètre', () => {
  for (const p of PERIMETRES) for (const f of fiabiliteParAnnee(modele, donnees, p)) {
    const t = textesFiabilite(donnees, f);
    assert.equal(!!t.reprise, f.annee === 2025 && ['csbm', 'professions'].includes(p), `${p} ${f.annee} : reprise`);
    assert.ok(t.etapes.length === 1 || t.etapes.every(e => e.titre), `${p} : titres des étapes`);
    assert.ok(t.explication.length > 30 && !/[{}]/.test(JSON.stringify([t.titre, t.lecture, t.explication, t.reprise, t.provisoire, t.etapes.map(e => [e.titre, e.parts.map(x => x.libelle)])])), `${p} ${f.annee}`);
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
    assert.equal(await carte.locator('[data-etape]').count(), 2);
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
