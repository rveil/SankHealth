// « Sources et méthodes » en sous-onglets (version 0.80, décision D6) : chaque
// chiffre rangé dans un onglet, ancres historiques conservées, onglets au
// clavier, sommaire qui suit l'onglet affiché, ancre d'un onglet masqué.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout, lireJson, lireTexte } from './aides.mjs';
import { SAUT, demarrer } from './navigateur.mjs';
import { assemblerSourcesMethodes, ongletDe, ONGLETS_SOURCES, ONGLETS_CHIFFRES } from '../src/sources-methodes.js';
import { familleDe, grouperParFamille } from '../src/documentation/sources-onglets.js';

const { donnees } = await chargerTout();
donnees.carte = lireJson('data/carte.json');
const R = assemblerSourcesMethodes(donnees);
const HTML = lireTexte('sources-et-methodes.html');

test('chaque chiffre est rangé dans un onglet de périmètre, et les décomptes concordent', () => {
  const total = Object.values(R.parOnglet).reduce((n, d) => n + d.total, 0);
  assert.equal(total, R.decompte.total);
  for (const id of ['csbm', 'ondam', 'dcsi', 'pathologies', 'professionnels', 'etablissements', 'indicateurs']) assert.ok(R.parOnglet[id].total > 0, id);
  for (const d of [...R.derivees, ...R.nonControlees, ...R.verifications]) assert.ok(ONGLETS_CHIFFRES.includes(d.onglet), `${d.libelle} : ${d.onglet}`);
});

test('onglets entre « Principes » et « Indicateurs clés » : les périmètres du diagramme, mêmes noms, même ordre', () => {
  const P = donnees.nomenclature.perimetres, o = ONGLETS_SOURCES.filter(x => !['principes', 'indicateurs', 'sources'].includes(x.id));
  assert.deepEqual(o.map(x => x.libelle), P.map(x => x.libelle));
  assert.deepEqual(o.map(x => x.titre), P.map(x => x.nom_complet));
  for (const x of o) assert.ok(HTML.includes(`<strong>${x.libelle}</strong> — ${x.titre}.`) && HTML.includes(`>${x.libelle}</button>`), x.libelle);
});

test('classement par chemin : exemples de chaque onglet', () => {
  assert.equal(ongletDe('agregats.annees.2024.ondam_sous_objectifs'), 'ondam');
  assert.equal(ongletDe('agregats.annees.2024.ij'), 'ondam');
  assert.equal(ongletDe('agregats.annees.2024.financement_dcsi'), 'dcsi');
  assert.equal(ongletDe('agregats.annees.2024.csbm'), 'csbm');
  assert.equal(ongletDe('consommation.postes_hors_csbm.0.financement'), 'dcsi');
  assert.equal(ongletDe('consommation.ondam.postes.4'), 'ondam');
  assert.equal(ongletDe('pathologies.groupes.0.montants'), 'pathologies');
  assert.equal(ongletDe('professions.cles.cliniques'), 'professionnels');
  assert.equal(ongletDe('professions.reperes_offreurs.esane.x'), 'professionnels');
  assert.equal(ongletDe('professions.reperes_offreurs.etablissements.x'), 'etablissements');
  assert.equal(ongletDe('carte.professions.0.indicateurs.ensemble'), 'professionnels');
  assert.equal(ongletDe('effectifs.rpps_exercices.medecins'), 'professionnels');
  assert.equal(ongletDe('effectifs.etablissements_france.ch'), 'etablissements');
  assert.equal(ongletDe('reperes.situation_financiere.cliniques'), 'etablissements');
  const G = donnees.consommation.modes_remuneration.groupes, mode = o => ongletDe(`consommation.modes_remuneration.groupes.${G.findIndex(g => g.offreur === o)}.modes.0.financement`, donnees);
  assert.equal(mode('ch'), 'etablissements'); assert.equal(mode('cliniques'), 'etablissements'); assert.equal(mode('mg'), 'csbm');
  assert.equal(ongletDe('carte.etablissements.indicateurs.ensemble.france'), 'etablissements');
  assert.equal(ongletDe('reperes.activite_hospitaliere.indicateurs'), 'etablissements');
  assert.equal(ongletDe('contexte.deciles.rac_amo_euros'), 'indicateurs');
  assert.equal(ongletDe('perspective.pib'), 'indicateurs');
});

test('familles : chaque valeur dérivée a une famille lisible, sans chemin technique', () => {
  for (const id of ONGLETS_CHIFFRES) {
    const familles = grouperParFamille(R.derivees.filter(d => d.onglet === id));
    assert.equal(familles.reduce((n, [, l]) => n + l.length, 0), R.derivees.filter(d => d.onglet === id).length, id);
    for (const [f] of familles) assert.doesNotMatch(f, /^[a-z_]+\.|^[a-z]/, `${id} : « ${f} »`);
  }
  assert.equal(familleDe({ libelle: 'Prescriptions des médecins libéraux (mg) : biologie', chemin: 'reperes.prescriptions' }), 'Prescriptions des médecins libéraux');
});

test('page : un onglet par partie, ancres historiques conservées', () => {
  for (const o of ONGLETS_SOURCES) {
    assert.match(HTML, new RegExp(`role="tab" id="tab-${o.id}" aria-controls="onglet-${o.id}"`), o.id);
    assert.match(HTML, new RegExp(`id="onglet-${o.id}" role="tabpanel" aria-labelledby="tab-${o.id}"`), o.id);
  }
  for (const id of ['statuts', 'decompte', 'sources', 'registre', 'verifications', 'verifications-liste', 'valeurs-derivees', 'derivees', 'valeurs-non-controlees', 'non-controlees']) {
    assert.match(HTML, new RegExp(`id="${id}"`), id);
  }
  // sans JavaScript, la ligne d'onglets reste masquée et toutes les parties se lisent
  assert.match(HTML, /class="sm-onglets" role="tablist"[^>]* hidden>/);
  assert.doesNotMatch(HTML, /role="tabpanel"[^>]* hidden/);
});

test('navigateur : onglets au clavier, sommaire de l’onglet, ancre d’un onglet masqué', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const contexte = await env.navigateur.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await contexte.newPage();
    const erreurs = [];
    page.on('pageerror', e => erreurs.push(e.message));
    await page.goto(`${env.adresse}sources-et-methodes.html`);
    await page.waitForSelector('html[data-charge="oui"]');
    const choisi = () => page.locator('[role="tab"][aria-selected="true"]').textContent();
    assert.equal(await choisi(), 'Principes');
    assert.equal(await page.locator('.sm-panneau:not([hidden])').count(), 1);
    // flèches, Fin, Début : l'onglet suit et garde le focus
    await page.locator('#tab-principes').focus();
    await page.keyboard.press('ArrowRight');
    assert.equal(await choisi(), 'CSBM');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'tab-csbm');
    assert.match(page.url(), /#onglet-csbm$/);
    // le sommaire reprend les chapitres et les familles de l'onglet
    assert.deepEqual(await page.locator('.doc-sommaire-niveau1 > li > a').allTextContents(), ['Hypothèses et années', 'Valeurs calculées et estimées', 'Chiffres vérifiés avec une autre source', 'Valeurs non contrôlées']);
    assert.ok(await page.locator('.doc-sommaire-niveau2 a').count() >= 10);
    assert.equal(await page.locator('.doc-sommaire-lettres').count(), 0, 'pas de rangée de lettres');
    await page.keyboard.press('End');
    assert.equal(await choisi(), 'Registre des sources');
    await page.keyboard.press('Home');
    assert.equal(await choisi(), 'Principes');
    // ancre historique dans un onglet masqué : l'onglet est affiché et l'ancre atteinte
    await page.goto(`${env.adresse}sources-et-methodes.html#sources-insee`);
    await page.waitForSelector('html[data-charge="oui"]');
    await page.waitForTimeout(300);
    assert.equal(await choisi(), 'Registre des sources');
    const haut = await page.evaluate(() => document.getElementById('sources-insee').getBoundingClientRect().top);
    assert.ok(haut >= 0 && haut < 400, `ancre visible (${haut})`);
    // lien d'une synthèse vers un onglet
    await page.goto(`${env.adresse}sources-et-methodes.html`);
    await page.waitForSelector('html[data-charge="oui"]');
    await page.locator('#derivees a[href="#etablissements-derivees"]').click();
    await page.waitForTimeout(300);
    assert.equal(await choisi(), 'Établissements');
    assert.deepEqual(erreurs, []);
    await contexte.close();
  } finally { await env.fermer(); }
});
