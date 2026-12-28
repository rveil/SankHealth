// Fiabilité des chiffres par année (version 0.91) : trois parts en euros, statut des familles d'offreurs (sommes
// de postes publiés), ruptures de série ; dans le navigateur : panneau et rubrique « Sources », courbe.

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { chargerTout, RACINE, ANNEES } from './aides.mjs';
import { SAUT, demarrer } from './navigateur.mjs';
import { lireExtrait, montantsPoste, FINANCEURS_DREES } from '../outils/importer-drees.mjs';
import { fiabilite, fiabiliteParAnnee, pourcentagesEntiers, textesFiabilite, hypothesePrincipale, ETAPES } from '../src/fiabilite.js';
import { anneeStructure } from '../src/annee-structure.js';
import { rupturesDe } from '../src/ruptures.js';
import { lireEtat } from '../src/etat.js';
import { grapheDeLaVue } from '../src/vue.js';

const { donnees, modele } = await chargerTout();
const PERIMETRES = ['csbm', 'ondam', 'dcsi', 'pathologies', 'professions', 'etablissements'];
const part = (p, a, id, etape = 0) => fiabilite(modele, donnees, p, a).etapes[etape].parts.find(x => x.id === id);

test('familles d’offreurs en CSBM : par financeur, sommes de postes publiés par la DREES ; statut « calculé », jamais en aval', () => {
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
  // ONDAM (version 0.93) : lignes publiées par la Commission des comptes ; le partage des honoraires reste estimé au zoom
  const nodes = q => grapheDeLaVue(modele, lireEtat('perimetre=ondam' + q, modele)).graphe.nodes;
  assert.equal(nodes('').fam_ville.prov.statut, 'calcule');
  assert.equal(nodes('&entite=fam_ville&isoler=1').agg_med.prov.statut, 'estime');
  assert.equal(nodes('&entite=fam_ville&isoler=1').agg_transport.prov.statut, 'officiel');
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
    // professionnels : rémunérations estimées dès la première étape ; clés de partage entre métiers propres à chaque année (version 0.93)
    assert.equal(part('professions', a, 'publie').valeur, 0, `professionnels ${a}`);
    assert.equal(part('professions', a, 'autre', 1).valeur > 0, reprise, `professionnels ${a}, métiers`);
    // établissements : 2022 seule est reportée
    assert.equal(part('etablissements', a, 'publie').pourcent, 100);
    assert.equal(part('etablissements', a, 'autre', 1).valeur > 0, String(a) === '2022', `établissements ${a}`);
  }
  // pathologies, DCSi et ONDAM : rien d'estimé ; pathologies : années publiées
  for (const f of [...fiabiliteParAnnee(modele, donnees, 'pathologies'), ...fiabiliteParAnnee(modele, donnees, 'ondam'), ...fiabiliteParAnnee(modele, donnees, 'dcsi')]) assert.equal(f.etapes[0].parts[0].pourcent, 100);
  assert.equal(fiabilite(modele, donnees, 'pathologies', 2025), null);
  assert.deepEqual(pourcentagesEntiers([1, 1, 1]), [34, 33, 33]);
  assert.deepEqual(pourcentagesEntiers([0, 0, 0]), [0, 0, 0]);
});

test('textes : étapes et parts nommées ; hypothèse principale : une par périmètre, montant calculé, aucun gabarit non remplacé', () => {
  for (const p of PERIMETRES) for (const f of fiabiliteParAnnee(modele, donnees, p)) {
    const t = textesFiabilite(donnees, f), h = hypothesePrincipale(modele, donnees, p, f.annee);
    assert.ok(t.length === 1 || t.every(e => e.titre), `${p} : titres des étapes`);
    assert.ok(h.texte.length > 30 && !/[{}]|undefined|NaN/.test(JSON.stringify([t, h].flatMap(x => x.titre || [x.texte, x.portee, x.reprise]))), `${p} ${f.annee}`);
    // un périmètre sans estimation dit « Aucune », sans portée
    const estime = f.etapes.some(e => e.parts[0].pourcent < 100);
    assert.equal(!!h.portee, estime, `${p} ${f.annee} : portée`);
    assert.equal(/^Aucune/.test(h.texte), !estime, `${p} ${f.annee}`);
  }
  // établissements : la seconde étape a deux colonnes, chaque euro n'est compté qu'une fois
  assert.match(hypothesePrincipale(modele, donnees, 'etablissements', 2025).portee, /des 124\u00a0Md€/);
  assert.match(hypothesePrincipale(modele, donnees, 'csbm', 2025).reprise, /2025.*2024/);
  assert.doesNotMatch(JSON.stringify(donnees.textes.fiabilite), /\d\s*(%|Md€)/);
});

test('ruptures : modes estimés du secteur ex-DG, blocs de la vue Établissements qui en dépendent, médecins à expertise particulière', () => {
  const r = id => rupturesDe(modele, donnees, id).map(x => x.annee);
  assert.deepEqual(r('mode.ch.sejours'), [2024]);
  assert.deepEqual(r('mode.cliniques.mco'), []);
  assert.deepEqual(r('act.smr'), [2024]); assert.deepEqual(r('reg.sejours'), [2024]);
  for (const id of ['act.cures', 'reg.honoraires', 'tar.ex_dg', 'hfin.amo', 'mg', 'csbm']) assert.deepEqual(r(id), [], id);
  assert.deepEqual(r('mg_mep'), [2024]);
});

test('navigateur : barres et hypothèse principale dans le panneau « Sources » et la rubrique « Sources », rupture sur la courbe ; axe', { skip: SAUT, timeout: 120000 }, async t => {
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
    await page.goto(env.adresse + '?perimetre=etablissements&annee=2022');
    // plus de carte au survol des années ni de « i » à côté (version 0.93)
    await page.locator('[data-annee="2022"]').hover();
    assert.equal(await page.locator('.hf-annees .hf-tuile-info').count(), 0);
    await page.locator('[data-bande="sources"]').click();
    const panneau = page.locator('#hf-panneau-sources');
    await panneau.locator('[data-fiabilite="etablissements"]').waitFor();
    assert.equal(await panneau.locator('[data-etape]').count(), 2);
    assert.equal(await panneau.locator('[data-etape="emploi"] li').count(), 5);
    assert.match(await panneau.locator('[data-etape="emploi"] li.annee-vue').textContent(), /^\s*2022.*autre année/s);
    assert.match(await panneau.locator('[data-hypothese]').textContent(), /Md€.*moyenne de 2021 et de 2023/s);
    assert.equal(await panneau.locator('[data-hypothese] a').getAttribute('href'), 'sources-et-methodes.html#onglet-etablissements');
    assert.match(await panneau.locator('.hf-sources').textContent(), /DREES/);
    await axe();
    await page.keyboard.press('Escape');
    await page.goto(env.adresse + '?perimetre=csbm&panneau=info-csbm&rubrique=sources');
    await page.locator('[role="dialog"] [data-fiabilite="csbm"]').waitFor();
    assert.equal(await page.locator('[role="dialog"] [data-hypothese="csbm"]').count(), 1);
    await axe();
    await page.goto(env.adresse + '?perimetre=etablissements&entite=act.smr');
    await page.locator('#hf-onglet-evolution').click();
    assert.equal(await page.locator('.hf-courbe [data-rupture-serie="2024"]').count(), 1);
    assert.match(await page.locator('[data-rupture-note]').textContent(), /changement de source/);
    assert.deepEqual(erreurs, []);
  } finally { await env.fermer(); }
});
