// Filtres des vues « Pathologies » et « Établissements » (version 0.91, src/filtres-vues.js) : croisement de
// plusieurs blocs, montants exacts, options des menus, adresse, zoom, comparaison ; dans le navigateur : menus,
// retrait, fiche, combinaison sans montant.

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { chargerTout, RACINE } from './aides.mjs';
import { SAUT, demarrer } from './navigateur.mjs';
import { lireEtat, ecrireEtat } from '../src/etat.js';
import { grapheDeLaVue, bascules, filtresActifs, libelleFiltres, nomsReferences, statutVueFiltree } from '../src/vue.js';
import { COLONNES_FILTRES_VUES, optionsFiltreVue, changerFiltreVue, listeFiltresVue } from '../src/filtres-vues.js';
import { blocDesFiltres, retraitFiltre, etatFermeture } from '../src/navigation.js';
import { comparer } from '../src/comparaison.js';
import { contenuColonne } from '../src/arborescences.js';
import { filtrePossible, CHAMP_FILTRE, COLONNES_NIVEAUX } from '../src/niveaux-colonnes.js';
import { montantsParPoste } from '../src/pathologies.js';

const { modele } = await chargerTout();
const P = modele.PATHOLOGIES, E = modele.ETABLISSEMENTS;
const proche = (a, b) => Math.abs(a - b) <= 1e-6 * Math.max(1, Math.abs(a), Math.abs(b));
const etat = q => lireEtat(q, modele);
const vue = q => grapheDeLaVue(modele, etat(q));
const conserve = (g, dernier) => Object.values(g.nodes).forEach(n => {
  const e = g.links.filter(l => l.b === n.id).reduce((t, l) => t + l.value, 0), s = g.links.filter(l => l.a === n.id).reduce((t, l) => t + l.value, 0);
  if (n.col > 0) assert.ok(proche(e, n.value), `${n.id} : entrées`);
  if (n.col < dernier) assert.ok(proche(s, n.value), `${n.id} : sorties`);
});

test('pathologies : groupe et poste croisés, montant de la cartographie ; sous-groupe, grand poste, zoom, détail', () => {
  const q = 'perimetre=pathologies&annee=2024';
  const medicaments = id => montantsParPoste(P.donnees, id, 2024).medicaments;
  const v = vue(q + '&filtres=CAN_CAT_CAT,poste.medicaments');
  assert.deepEqual(Object.keys(v.graphe.nodes).sort(), ['CAN_CAT_CAT', 'gp.ville', 'poste.medicaments']);
  assert.ok(proche(v.graphe.total, medicaments('CAN_CAT_CAT')) && v.filtre && v.graphe.filtre);
  assert.ok(proche(v.graphe.totalPerimetre, vue(q).graphe.total), 'part rapportée à la cartographie entière');
  // titre de la colonne : les sous-groupes du groupe filtré ; inerte pour un groupe qui n'en a pas
  const d = vue(q + '&detail=fin&filtres=CAN_CAT_CAT,poste.medicaments').graphe;
  assert.ok(Object.values(d.nodes).filter(n => n.col === 0).length > 3 && proche(d.total, v.graphe.total));
  assert.equal(bascules(modele, etat(q + '&filtres=DIA_CAT_CAT')).fin.possible, false);
  assert.equal(bascules(modele, etat(q + '&filtres=CAN_CAT_CAT')).fin.possible, true);
  // zoom et filtre se cumulent, dans la même colonne comprise
  assert.ok(proche(vue(q + '&entite=CAN_CAT_CAT&isoler=1&filtres=poste.medicaments').graphe.total, medicaments('CAN_CAT_CAT')));
  assert.deepEqual(Object.values(vue(q + '&entite=CAN_CAT_CAT&isoler=1&filtres=CAN_SEI_ACT').graphe.nodes).filter(n => n.col === 0).map(n => n.id), ['CAN_SEI_ACT']);
  assert.equal(vue(q + '&entite=CAN_CAT_CAT&isoler=1&filtres=DIA_CAT_CAT').graphe.total, 0);
  // les grands postes d'un groupe font son total ; conservation
  const parGp = ['ville', 'hopital', 'especes'].map(x => vue(`${q}&filtres=CAN_CAT_CAT,gp.${x}`).graphe);
  assert.ok(proche(parGp.reduce((t, g) => t + g.total, 0), P.noeudDe('CAN_CAT_CAT', 2024).value));
  parGp.forEach(g => conserve(g, 2));
});

test('établissements : sommes des lignes, chaque année ; statut publié pour un financeur et un secteur seulement', () => {
  for (const a of E.annees()) {
    const g = vue(`perimetre=etablissements&annee=${a}&filtres=tar.ex_oqn,act.psy`).graphe;
    assert.ok(proche(g.total, E.lignes(a).filter(l => l.tarif === 'tar.ex_oqn' && l.activite === 'act.psy').reduce((t, l) => t + l.valeur, 0)), String(a));
    conserve(g, 3);
  }
  assert.equal(vue('perimetre=etablissements&filtres=hfin.amo,tar.ex_dg').graphe.nodes['tar.ex_dg'].prov.statut, 'calcule');
  assert.equal(vue('perimetre=etablissements&filtres=tar.ex_dg,act.mco').graphe.nodes['tar.ex_dg'].prov.statut, 'estime');
});

test('menus : montants avec les autres filtres et le zoom ; aucun bloc sans montant ; sommes', () => {
  for (const [perimetre, colonnes] of Object.entries(COLONNES_FILTRES_VUES)) for (const { cle } of colonnes) {
    const e = etat('perimetre=' + perimetre), o = optionsFiltreVue(modele, e, e.year, cle);
    assert.equal(o[0].id, '');
    assert.ok(proche(o.filter(x => x.profondeur === 1).reduce((t, x) => t + x.montant, 0), grapheDeLaVue(modele, e).graphe.total), `${perimetre} ${cle} : premier niveau`);
    for (const x of o.slice(1)) {
      const g = grapheDeLaVue(modele, { ...e, ...changerFiltreVue(e, cle, x.id) }).graphe;
      assert.ok(x.montant > 0 && proche(g.total, x.montant), `${x.id} : le menu annonce le montant de la vue`);
    }
  }
  const ex = optionsFiltreVue(modele, etat('perimetre=etablissements&filtres=tar.ex_dg'), 2025, 'activite').map(x => x.id);
  assert.ok(ex.includes('act.mco') && !ex.includes('act.cures') && !ex.includes('act.praticiens'), 'ex-DG : ni cures, ni praticiens libéraux');
});

test('adresse, fiche, retrait, comparaison', () => {
  const q = 'perimetre=pathologies&filtres=CAN_CAT_CAT%2Cposte.medicaments', e = etat(q);
  assert.equal(ecrireEtat(e, modele), q);
  // un seul bloc par colonne ; un bloc inconnu ou d'une autre vue est ignoré
  assert.deepEqual(etat('perimetre=pathologies&filtres=poste.medicaments,gp.ville,act.mco,xx').filtresVue, { poste: 'poste.medicaments' });
  assert.deepEqual(etat('filtres=CAN_CAT_CAT').filtresVue, {});
  assert.deepEqual(listeFiltresVue(modele, { ...e, perimetre: 'etablissements' }), []);
  assert.equal(libelleFiltres(modele, { vue: filtresActifs(modele, e).vue }), 'pathologie : Cancers · poste : Médicaments');
  assert.deepEqual(blocDesFiltres(modele, e, 'poste'), { cle: 'poste', id: 'poste.medicaments' });
  assert.deepEqual(retraitFiltre(e, 'poste'), { filtresVue: { patho: 'CAN_CAT_CAT' } });
  assert.deepEqual(etatFermeture(e, { cle: 'patho', id: 'CAN_CAT_CAT' }), { filtresVue: { poste: 'poste.medicaments' } });
  const c = comparer(modele, grapheDeLaVue(modele, e).graphe, e, 2021);
  assert.ok(proche(c.total.ref, vue(q + '&annee=2021').graphe.total) && proche(c.agregat.ref, vue('perimetre=pathologies&annee=2021').graphe.total));
  assert.ok(proche(c.agregatFiltre.ref, c.total.ref));
  assert.match(nomsReferences(modele, e).filtre.filtres, /Cancers · Médicaments/);
});

test('CSBM, ONDAM, DCSi, Professionnels : chaque bloc des arborescences filtre la vue, au montant annoncé', () => {
  // version 0.91 : 82 choix de « Professionnels » étaient sans effet, 4 de la DCSi vidaient le diagramme
  for (const perimetre of ['csbm', 'ondam', 'dcsi', 'professions']) for (const { cle, colonne } of COLONNES_NIVEAUX) {
    if (!filtrePossible(perimetre, cle)) continue;
    const e = etat('perimetre=' + perimetre);
    const verifier = x => {
      const g = grapheDeLaVue(modele, { ...e, [CHAMP_FILTRE[cle]]: x.id }).graphe;
      assert.ok(g.filtre && g.total > 0 && Math.abs(g.total - x.montant) < 1e-3 * Math.max(1, x.montant), `${perimetre} ${cle} ${x.id} : arbre ${x.montant}, vue ${g.total}`);
      x.enfants.forEach(verifier);
    };
    contenuColonne(modele, { year: e.year, perimetre }, colonne).groupes.forEach(g => g.noeuds.filter(x => x.etat).forEach(verifier));
  }
});

test('filtre des métiers : adresse, niveaux, libellé ; statut du montant filtré', () => {
  const q = 'perimetre=professions&destination=met_medecins', e = etat(q);
  assert.equal(e.activeGroup, 'met_medecins');
  assert.equal(ecrireEtat(e, modele), q);
  assert.equal(etat('destination=met_medecins').activeGroup, null, 'un métier n’est pas une destination de la CSBM');
  assert.equal(etat('perimetre=professions&destination=agg_salaires').activeGroup, null);
  const col = x => Object.values(vue(x).graphe.nodes).filter(n => n.col === 3).map(n => n.id).sort();
  assert.deepEqual(col(q), ['met_medecins']);
  assert.deepEqual(col(q + '&detail=dest'), ['met_medecins@liberal', 'met_medecins@salarie']);
  assert.deepEqual(col('perimetre=professions&destination=met_medecins@liberal'), ['met_medecins@liberal']);
  assert.equal(libelleFiltres(modele, filtresActifs(modele, e)), 'métier : Médecins');
  assert.equal(libelleFiltres(modele, filtresActifs(modele, etat('perimetre=ondam&offreur=fam_ville'))), 'poste : Soins de ville');
  const statut = x => statutVueFiltree(vue(x));
  assert.equal(statut('financeur=menages'), 'officiel');
  assert.equal(statut('financeur=menages&destination=agg_salaires'), 'estime');
  assert.equal(statut('perimetre=pathologies&filtres=CAN_CAT_CAT,poste.medicaments'), 'calcule');
});

test('navigateur : menus, cumul, montant dans la fiche, retrait, combinaison sans montant ; axe', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  const page = await env.navigateur.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  try {
    const choisir = async (cle, id) => { await page.locator(`#hf-filtre-${cle}-bouton`).click(); await page.locator(`#hf-filtre-${cle}-liste [data-option="${id}"]`).click(); };
    const filtres = () => new URL(page.url()).searchParams.get('filtres');
    const attendre = v => page.waitForFunction(x => new URLSearchParams(location.search).get('filtres') === x, v);
    await page.goto(env.adresse + '?perimetre=pathologies');
    await page.locator('[data-noeud="CAN_CAT_CAT"]').waitFor();
    assert.equal(await page.locator('#hf-filtres .hf-filtre-menu').count(), 2);
    await choisir('patho', 'CAN_CAT_CAT');
    await choisir('poste', 'poste.medicaments');
    await attendre('CAN_CAT_CAT,poste.medicaments');
    assert.equal(await page.locator('.hf-diagramme [data-noeud]').count(), 3);
    assert.match(await page.locator('.hf-filtre-resume').textContent(), /pathologie : Cancers · poste : Médicaments/);
    assert.match(await page.locator('[data-vue-filtree]').textContent(), /Dans la vue filtrée.*Md€/);
    // un seul bloc par colonne : la bande reste lisible
    assert.ok((await page.locator('[data-noeud="gp.ville"] rect').first().boundingBox()).height > 100);
    await page.locator('[data-filtre="patho"] .hf-filtre-retirer').click();
    await attendre('poste.medicaments');
    assert.ok(await page.locator('.hf-diagramme [data-noeud]').count() > 10, filtres());
    // périmètres principaux : seulement les menus utiles ; choix sans montant absents ; retrait d'un coup ; montant voté masqué
    const menus = () => page.$$eval('#hf-filtres .hf-filtre-menu', l => l.map(m => m.dataset.filtre));
    await page.goto(env.adresse + '?perimetre=ondam&offreur=fam_ville');
    await page.locator('.hf-filtre-resume .hf-statut').waitFor();
    assert.deepEqual(await menus(), ['off']);
    assert.equal(await page.locator('[data-repere-vote]').count(), 0);
    await page.goto(env.adresse + '?perimetre=professions&offreur=fam_ville');
    await page.locator('.hf-filtre-resume').waitFor();
    assert.deepEqual(await menus(), ['fin', 'off', 'dest']);
    await page.locator('#hf-filtre-dest-bouton').click();
    assert.equal(await page.locator('#hf-filtre-dest-liste [data-option="met_medecins@liberal"]').count(), 1);
    assert.equal(await page.locator('#hf-filtre-dest-liste [data-option="met_as_hospitaliers"]').count(), 0, 'pas d’aides-soignants hospitaliers en ville');
    await page.locator('#hf-filtre-dest-liste [data-option="met_medecins"]').click();
    await page.locator('.hf-filtres-effacer').click();
    await page.waitForFunction(() => location.search === '?perimetre=professions');
    // famille filtrée en DCSi : la fiche du bloc entier rappelle son montant dans la vue
    await page.goto(env.adresse + '?perimetre=dcsi&financeur=secu&offreur=fam_etablissements&entite=fam_etablissements');
    assert.match(await page.locator('[data-vue-filtree]').textContent(), /Dans la vue filtrée/);
    await page.goto(env.adresse + '?perimetre=etablissements&filtres=tar.ex_dg,act.cures');
    assert.match(await page.locator('.hf-vue-vide').textContent(), /Aucun montant/);
    await page.goto(env.adresse + '?perimetre=etablissements&filtres=tar.ex_oqn');
    await page.locator('[data-noeud="tar.ex_oqn"]').waitFor();
    assert.equal(await page.locator('#hf-filtres .hf-filtre-menu').count(), 4);
    await page.addScriptTag({ path: path.join(RACINE, 'tests/outils/axe/axe.min.js') });
    assert.deepEqual(await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } })).violations.map(x => x.id + ' ' + x.nodes.map(n => n.target).join())), []);
    assert.deepEqual(erreurs, []);
  } finally { await env.fermer(); }
});
