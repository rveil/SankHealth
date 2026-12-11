// Traçabilité des chiffres de la DREES : les financements des offreurs et des
// postes hors CSBM, et les agrégats CSBM et DCSi, sont recalculés depuis
// l'extrait conservé du jeu « cns_financement » (édition 2026), selon les
// règles écrites dans data/consommation.json, et comparés aux fichiers servis.

import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { lireJson, lireTexte, ANNEES } from './aides.mjs';
import { lireExtrait, appliquer, montantsPoste, EXTRAIT, FINANCEURS_DREES } from '../outils/importer-drees.mjs';

const EMPREINTE = 'a1ac91e576c597262981b5b4358814e5a149211b8896546f291738805fb41161';
const table = lireExtrait();
const agregats = lireJson('data/agregats.json'), consommation = lireJson('data/consommation.json');

test('l’extrait est celui qui a été téléchargé (empreinte SHA-256)', () => {
  const h = crypto.createHash('sha256').update(lireTexte(EXTRAIT)).digest('hex');
  assert.equal(h, EMPREINTE);
});

test('l’extrait couvre les années affichées', () => {
  assert.deepEqual(Object.keys(table).sort().map(Number), ANNEES);
});

test('les données servies sont celles que l’import recalcule depuis l’extrait', () => {
  const A = structuredClone(agregats), C = structuredClone(consommation);
  appliquer(table, A, C);
  assert.deepEqual(C, consommation, 'consommation.json : relancer node outils/importer-drees.mjs --ecrire');
  assert.deepEqual(A, agregats, 'agregats.json : relancer node outils/importer-drees.mjs --ecrire');
});

test('la nomenclature de la DREES est additive : postes feuilles = CSBM, CSBM + hors CSBM = DCSi', () => {
  const feuilles = [...new Set(consommation.offreurs.filter(o => o.drees).flatMap(o => o.drees.postes))];
  const hors = consommation.postes_hors_csbm.filter(p => p.drees).flatMap(p => p.drees.postes);
  for (const annee of ANNEES) for (const code of ['f000', 'f110', 'f120', 'f200', 'f300']) {
    const s = feuilles.reduce((t, p) => t + (montantsPoste(table, annee, p)[code] || 0), 0);
    assert.ok(Math.abs(s - montantsPoste(table, annee, 'p00000')[code]) < 1e-6, `${annee} ${code} : ${s}`);
    const d = s + hors.reduce((t, p) => t + (montantsPoste(table, annee, p)[code] || 0), 0);
    assert.ok(Math.abs(d - montantsPoste(table, annee, 'd00000')[code]) < 1e-6, `${annee} ${code} DCSi : ${d}`);
  }
});

test('chaque poste feuille de la CSBM est rattaché à un offreur et un seul groupe d’offreurs', () => {
  const vus = {};
  for (const o of consommation.offreurs.filter(x => x.drees)) for (const p of o.drees.postes) (vus[p] = vus[p] || new Set()).add(o.drees.postes.join('+'));
  for (const [p, groupes] of Object.entries(vus)) assert.equal(groupes.size, 1, p);
});

test('statut honnête : officiel si un seul poste repris tel quel, estimé s’il est réparti par un poids', () => {
  // offreurs dont une part est retirée vers les structures d'exercice coordonné : estimés
  const retires = new Set(['mg', 'ms', 'ide', 'mk', 'sage_femmes', 'autres_ps', 'dentistes', 'labos']);
  for (const o of [...consommation.offreurs, ...consommation.postes_hors_csbm.filter(p => p.drees)]) {
    const s = o.financement.statut;
    if (!o.drees || o.drees.poids || retires.has(o.id)) assert.equal(s, 'estime', o.id);
    else if (o.drees.postes.length > 1 || o.drees.report_negatif || consommation.offreurs.some(x => x.drees && x.drees.report_negatif && x.drees.report_negatif.vers === o.id)) assert.equal(s, 'calcule', o.id);
    if (s !== 'officiel') assert.ok(o.financement.methode && o.financement.methode.length > 20, `${o.id} : méthode`);
  }
});

test('les financeurs de la DREES correspondent aux financeurs détaillés du diagramme', () => {
  const ids = [...consommation.financeurs_detail.map(f => f.id), ...consommation.financeurs.filter(f => f.id !== 'secu').map(f => f.id)];
  assert.deepEqual(Object.values(FINANCEURS_DREES).sort(), ids.sort());
});

test('statut affiché : financeurs et regroupements calés sur des postes publiés sont officiels, leur découpage estimé', async () => {
  const { chargerTout } = await import('./aides.mjs');
  const { modele } = await chargerTout();
  for (const annee of ANNEES) {
    const agrege = modele.buildGraph(annee, {});
    for (const id of ['secu', 'amc', 'menages', 'agg_es_priv']) assert.equal(agrege.nodes[id].prov.statut, 'officiel', `${annee} ${id}`);
    // le poste p11000 est partagé entre deux familles (hôpitaux publics, ESPIC) : chacune est estimée, leur somme est le poste
    for (const id of ['agg_es_pub', 'agg_espic']) assert.equal(agrege.nodes[id].prov.statut, 'estime', `${annee} ${id}`);
    const p11000 = modele.buildGraph(annee, { detailOff: true });
    assert.ok(Math.abs(agrege.nodes.agg_es_pub.value + agrege.nodes.agg_espic.value - ['chu_chr', 'ch', 'espic'].reduce((t, id) => t + p11000.nodes[id].value, 0)) < 1e-9, `${annee} somme du poste`);
    // médecins : postes publiés moins la part estimée des centres de santé et des structures territoriales
    assert.equal(agrege.nodes.agg_med.prov.statut, 'estime', `${annee} agg_med`);
    // structures d'exercice coordonné : total publié (p21400 + lignes des médecins), découpage estimé
    const ec = agrege.nodes.agg_exercice_coordonne;
    // total : poste p21400 + part des accords comptée dans la CSBM (ligne des médecins, écart de « ROSP et contrats ») : calculé
    assert.equal(ec.prov.statut, 'calcule', `${annee} agg_exercice_coordonne (total calculé, version 0.35.1)`);
    assert.ok(!ec.fourchette, `${annee} : pas de fourchette sur un total publié`);
    assert.ok(Math.abs(ec.value - consommation.regroupements_offreurs.find(r => r.id === 'agg_exercice_coordonne').total.par_annee[annee]) < 5e-5, `${annee} total publié (arrondis des morceaux au millier d’euros)`);
    for (const l of agrege.links.filter(x => x.b === 'agg_exercice_coordonne')) assert.equal(l.prov.statut, 'estime', `${annee} ${l.a} → catégorie`);
    const detaille = modele.buildGraph(annee, { detailOff: true, detailFin: true });
    for (const id of ['amo', 'etat']) assert.equal(detaille.nodes[id].prov.statut, 'officiel', `${annee} ${id}`);
    for (const id of ['chu_chr', 'ch', 'espic']) assert.equal(detaille.nodes[id].prov.statut, 'estime', `${annee} ${id}`);
  }
});
