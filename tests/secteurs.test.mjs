// Médecins libéraux par secteur conventionnel (version 0.53.0) : valeurs
// relevées dans les extraits, données écrites par outils/importer-secteurs.mjs,
// conservation des montants (bandes = bloc, financeur par financeur), état et
// adresse, navigation, comparaison et export, rendu dans le navigateur.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { chargerTout, lireJson, lireTexte, ANNEES } from './aides.mjs';
import { lireEtat, ecrireEtat, secteursPossibles } from '../src/etat.js';
import { grapheDeLaVue } from '../src/vue.js';
import { comparer } from '../src/comparaison.js';
import { lignesCsv } from '../src/export-csv.js';
import { etatZoom, etatSecteurs, etatRemonter, etatClicVide, etatModes, cheminDe, zoomUtile, VUE_ENSEMBLE } from '../src/navigation.js';
import {
  construire, calculer, page, ligneTrouvee, remboursements, partComplementaires, anneesDamir, controleDamir, TEXTES_OC, lireNatures, actesForfaits, TABLEAU2, TABLEAU5, TABLEAU1_SPE, TABLEAU1_MG, TABLEAU4_MG, TEXTES, F11, F12, SECTEURS, HONORAIRES, EFFECTIFS,
} from '../outils/importer-secteurs.mjs';
import { SAUT, demarrer, ouvrir, dessinAJour } from './navigateur.mjs';
import { ligneSources } from '../src/sources-methodes.js';

const { donnees, modele: M } = await chargerTout();
const SE = M.SECTEURS;
const TOL = 1e-9;
const somme = o => Object.values(o || {}).reduce((s, x) => s + x, 0);

test('extraits : chaque valeur relevée figure sur sa page, et les extraits sont ceux décrits', () => {
  const t12 = lireTexte(F12), t11 = lireTexte(F11);
  for (const [k, l] of Object.entries(TABLEAU2)) assert.ok(ligneTrouvee(page(t12, 3), l), `fiche 12, tableau 2 : ${k}`);
  for (const [k, l] of Object.entries(TABLEAU5)) assert.ok(ligneTrouvee(page(t12, 7), l, 1), `fiche 12, tableau 5 : ${k}`);
  for (const [k, l] of Object.entries(TABLEAU1_SPE)) assert.ok(ligneTrouvee(page(t12, 1), l), `fiche 12, tableau 1 : ${k}`);
  for (const [k, l] of Object.entries(TABLEAU1_MG)) assert.ok(ligneTrouvee(page(t11, 1), l), `fiche 11, tableau 1 : ${k}`);
  for (const [k, l] of Object.entries(TABLEAU4_MG)) assert.ok(ligneTrouvee(page(t11, 4), l), `fiche 11, tableau 4 : ${k}`);
  for (const [k, x] of Object.entries(TEXTES)) assert.ok(x.motif.test(page(lireTexte(x.fichier), x.page)), `texte : ${k}`);
  // une valeur altérée n'est pas retrouvée
  assert.equal(ligneTrouvee(page(t12, 3), { ...TABLEAU2.spec_ophtalmologie, v: [402, 573, 1052, 281, 2307] }), false);
  // empreintes des extraits data.ameli (sources/data-ameli/LISEZMOI.md)
  const lz = lireTexte('sources/data-ameli/LISEZMOI.md');
  for (const f of [HONORAIRES, EFFECTIFS]) assert.ok(lz.includes(crypto.createHash('sha256').update(fs.readFileSync(new URL('../' + f, import.meta.url))).digest('hex')), f);
});

test('data/secteurs.json est celui que produit le script d’import', () => {
  assert.deepEqual(lireJson('data/secteurs.json'), JSON.parse(JSON.stringify(construire())), 'relancer node outils/importer-secteurs.mjs --ecrire');
});

test('parts : trois secteurs qui totalisent 100 %, chaque année ; dépassements et cotisations bornés ; statut', () => {
  const D = donnees.secteurs;
  for (const [id, d] of Object.entries(D.noeuds)) {
    assert.deepEqual(d.parts.map(r => r.annee), ANNEES, id);
    for (const r of d.parts) {
      assert.deepEqual(Object.keys(r.valeurs), SECTEURS, `${id} ${r.annee}`);
      assert.ok(Math.abs(somme(r.valeurs) - 1) < 1e-5, `${id} ${r.annee} : ${somme(r.valeurs)}`);
      assert.ok(Object.values(r.valeurs).every(x => x >= 0), `${id} ${r.annee} : part négative`);
      // parts de 2025 des spécialités publiées par la DREES : calculées ; ailleurs, estimées
      const publie = r.annee === 2025 && id.startsWith('spec_') || (r.annee === 2025 && id === 'autres.ms');
      assert.equal(r.statut, publie ? 'calcule' : 'estime', `${id} ${r.annee}`);
    }
    for (const r of d.depassements) for (const x of Object.values(r.valeurs)) assert.ok(x >= 0 && x < 0.5, `${id} ${r.annee} : dépassements ${x}`);
    for (const x of Object.values(d.cotisations.par_annee)) assert.ok(x.secteur_1 >= 0 && x.secteur_1 < 0.1, `${id} : cotisations`);
  }
  // secteur 1 : dépassements les plus faibles ; hors Optam : les plus forts (hors imagerie, au secteur 1 tiré d'une autre source)
  for (const [id, d] of Object.entries(D.noeuds)) for (const r of d.depassements) {
    assert.ok(r.valeurs.s1 <= r.valeurs.s2o && r.valeurs.s2o <= r.valeurs.s2n, `${id} ${r.annee} : ordre des dépassements`);
  }
});

test('spécialistes : parts de 2021 et de 2025 de la DREES retrouvées ; dépassements recalculés proches du montant publié', () => {
  const { controles: c } = calculer();
  // 2021 (texte de la fiche 12) : secteur 1 45 %, Optam 23 %, secteur 2 52 % du total, centres de santé compris
  assert.ok(Math.abs(c.p21.s1 * 0.97 - 0.45) < 1e-9 && Math.abs(c.p21.s2o * 0.97 - 0.23) < 1e-9);
  // structure 2021 par spécialité ajustée sur ces parts (poids : montants de 2025)
  const res = calculer().res;
  const lignes = [...Object.keys(TABLEAU2).filter(k => k !== 'total'), 'autres.ms'];
  const poids = id => (id === 'autres.ms' ? TABLEAU2.total.v[4] - TABLEAU2.total.v[3] - lignes.slice(0, -1).reduce((s, x) => s + TABLEAU2[x].v[0] + TABLEAU2[x].v[1] + TABLEAU2[x].v[2], 0)
    : TABLEAU2[id].v[0] + TABLEAU2[id].v[1] + TABLEAU2[id].v[2]);
  for (const a of ANNEES) {
    const W = lignes.reduce((s, id) => s + poids(id), 0);
    for (const s of SECTEURS) {
      const agg = lignes.reduce((x, id) => x + poids(id) * res[id][a].parts[s], 0) / W;
      assert.ok(Math.abs(agg - c.cible(a)[s]) < 1e-6, `${a} ${s} : ${agg} au lieu de ${c.cible(a)[s]}`);
    }
  }
  // dépassements des cabinets en 2025 (tableau 5 × graphique 3) : 2,1 Md€ publiés, centres de santé compris
  const d = somme(c.depTotal);
  assert.ok(d > 2050 && d < 2150, `dépassements recalculés : ${d} M€`);
});

// Somme des flux entrants d'un ensemble de nœuds, par nœud source.
const entrees = (g, ids) => { const r = {}; for (const l of g.links) if (ids.includes(l.b)) r[l.a] = (r[l.a] || 0) + l.value; return r; };
const memesEntrees = (a, b, msg) => { for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) assert.ok(Math.abs((a[k] || 0) - (b[k] || 0)) < 1e-9, `${msg} ← ${k} : ${a[k]} au lieu de ${b[k]}`); };
const vue = q => { const e = lireEtat('?' + q, M); return { e, v: grapheDeLaVue(M, e) }; };
const col1 = v => Object.values(v.graphe.nodes).filter(n => n.col === 1);
const MEMBRES = { ms: M.NIVEAUX.membresAnnee('ms', 2025).membres.map(m => m.id).concat('autres.ms'), mg: ['mg_hors_mep', 'mg_mep'] };

test('chemin par spécialité : le zoom sur un membre montre ses trois secteurs, dont la somme égale le membre, financeur par financeur', () => {
  for (const y of ANNEES) for (const p of ['csbm', 'dcsi']) for (const id of [...MEMBRES.ms, ...MEMBRES.mg]) {
    const { e, v } = vue(`annee=${y}&perimetre=${p}&entite=${id}&isoler=1`);
    assert.equal(e.secteurs, false, `${id} : pas de case`);
    const ns = col1(v);
    assert.deepEqual(ns.map(n => n.id).sort(), SECTEURS.map(s => `${id}@${s}`).sort(), `${y} ${p} ${id}`);
    const { v: v0 } = vue(`annee=${y}&perimetre=${p}&entite=${M.NIVEAUX.membre(id).parent}&isoler=1`);
    const n0 = v0.graphe.nodes[id];
    assert.ok(Math.abs(ns.reduce((x, n) => x + n.value, 0) - n0.value) < 1e-9, `${y} ${p} ${id} : somme`);
    memesEntrees(entrees(v.graphe, ns.map(n => n.id)), entrees(v0.graphe, [id]), `${y} ${p} ${id}`);
    assert.ok(ns.every(n => n.prov.statut === 'estime'), `${id} : statut`);
    assert.ok(v.graphe.links.every(l => l.value > 0), `${y} ${p} ${id} : flux positifs`);
  }
});

test('chemin par secteur : médecins libéraux › secteur › type › membre ; à chaque niveau, la somme égale le niveau au-dessus, financeur par financeur', () => {
  for (const y of ANNEES) for (const p of ['csbm', 'dcsi']) {
    const base = `annee=${y}&perimetre=${p}`;
    // case cochée au zoom des médecins libéraux : trois secteurs à la place des généralistes et des spécialistes
    const { e: e0, v: v0 } = vue(`${base}&entite=agg_med&isoler=1&secteurs=1`);
    assert.equal(e0.secteurs, true);
    assert.deepEqual(col1(v0).map(n => n.id).sort(), SECTEURS.map(s => `agg_med@${s}`).sort(), `${y} ${p} : secteurs des médecins libéraux`);
    const { v: vSans } = vue(`${base}&entite=agg_med&isoler=1`);
    memesEntrees(entrees(v0.graphe, col1(v0).map(n => n.id)), entrees(vSans.graphe, col1(vSans).map(n => n.id)), `${y} ${p} agg_med`);
    for (const s of SECTEURS) {
      // zoom sur un secteur : généralistes et spécialistes de ce secteur
      const { e: e1, v: v1 } = vue(`${base}&entite=agg_med@${s}&isoler=1`);
      assert.equal(e1.secteurs, true);
      assert.deepEqual(col1(v1).map(n => n.id).sort(), [`mg@${s}`, `ms@${s}`], `${y} ${p} ${s}`);
      memesEntrees(entrees(v1.graphe, col1(v1).map(n => n.id)), entrees(v0.graphe, [`agg_med@${s}`]), `${y} ${p} agg_med@${s}`);
      for (const t of ['mg', 'ms']) {
        // zoom sur un type dans un secteur : ses membres dans ce secteur
        const { v: v2 } = vue(`${base}&entite=${t}@${s}&isoler=1`);
        assert.deepEqual(col1(v2).map(n => n.id).sort(), MEMBRES[t].map(m => `${m}@${s}`).sort(), `${y} ${p} ${t}@${s}`);
        memesEntrees(entrees(v2.graphe, col1(v2).map(n => n.id)), entrees(v1.graphe, [`${t}@${s}`]), `${y} ${p} ${t}@${s}`);
        // même membre dans un secteur par les deux chemins : mêmes flux entrants
        const m = MEMBRES[t][0];
        const { v: vA } = vue(`${base}&entite=${m}&isoler=1`);
        memesEntrees(entrees(v2.graphe, [`${m}@${s}`]), entrees(vA.graphe, [`${m}@${s}`]), `${y} ${p} ${m}@${s} : deux chemins`);
      }
    }
    // case cochée au zoom d'un type : ses trois secteurs, égaux aux secteurs du chemin par secteur
    for (const t of ['mg', 'ms']) {
      const { v: vt } = vue(`${base}&entite=${t}&isoler=1&secteurs=1`);
      assert.deepEqual(col1(vt).map(n => n.id).sort(), SECTEURS.map(s => `${t}@${s}`).sort(), `${y} ${p} ${t} : case cochée`);
      for (const s of SECTEURS) memesEntrees(entrees(vt.graphe, [`${t}@${s}`]), entrees(vue(`${base}&entite=agg_med@${s}&isoler=1`).v.graphe, [`${t}@${s}`]), `${y} ${p} ${t}@${s}`);
    }
  }
});

test('financeurs par secteur : somme égale au financement du bloc, aucun négatif ; dépassements payés par les complémentaires et les ménages', () => {
  const offreurs = Object.fromEntries(donnees.consommation.offreurs.map(o => [o.id, o]));
  for (const y of ANNEES) for (const id of ['mg', 'ms']) {
    const v = SE.ventilation(id, y), f = offreurs[id].financement.par_annee[y];
    for (const c of Object.keys(f)) {
      const s = SECTEURS.reduce((x, k) => x + (v.financement[k][c] || 0), 0);
      assert.ok(Math.abs(s - f[c]) < 1e-9, `${y} ${id} ${c}`);
    }
    for (const k of SECTEURS) {
      assert.ok(Object.values(v.financement[k]).every(x => x >= -TOL), `${y} ${id} ${k} : financement négatif`);
      assert.ok(Math.abs(somme(v.financement[k]) - v.montant[k]) < 1e-9, `${y} ${id} ${k} : montant`);
    }
    // la part des complémentaires et des ménages croît du secteur 1 au secteur 2 hors Optam
    const part = k => ((v.financement[k].amc || 0) + (v.financement[k].menages || 0)) / v.montant[k];
    assert.ok(part('s1') < part('s2o') && part('s2o') < part('s2n'), `${y} ${id} : ${SECTEURS.map(part)}`);
    // les cotisations prises en charge vont au seul secteur 1
    assert.equal(v.cotisations.s2o + v.cotisations.s2n, 0);
  }
  // financement propre des spécialités (version 0.57.0) : plus aucun dépassement plafonné
  for (const y of ANNEES) for (const id of ['ms', 'mg']) {
    const v = SE.ventilation(id, y);
    assert.equal(v.ecartDepassements, 0, `${y} ${id} : dépassements plafonnés`);
    assert.deepEqual(v.plafonnes, [], `${y} ${id}`);
  }
});

test('financement propre des membres : tiré de leurs dépassements ; la somme des membres égale l’offreur, financeur par financeur', () => {
  const offreurs = Object.fromEntries(donnees.consommation.offreurs.map(o => [o.id, o]));
  const part = f => ((f.amc || 0) + (f.menages || 0)) / somme(f);
  for (const y of ANNEES) for (const p of ['ms', 'mg']) {
    const d = M.NIVEAUX.membresAnnee(p, y), fp = offreurs[p].financement.par_annee[y];
    const membres = [...d.membres, ...(d.autres ? [d.autres] : [])];
    assert.ok(membres.every(m => m.financementPropre && m.financement), `${y} ${p} : financement propre`);
    for (const c of Object.keys(fp)) {
      const s = membres.reduce((x, m) => x + (m.financement[c] || 0), 0);
      assert.ok(Math.abs(s - fp[c]) < 1e-9, `${y} ${p} ${c} : ${s} au lieu de ${fp[c]}`);
    }
    for (const m of membres) {
      assert.ok(Object.values(m.financement).every(x => x >= -1e-12), `${y} ${m.id} : financement négatif`);
      assert.ok(Math.abs(somme(m.financement) - m.valeur) < 1e-9, `${y} ${m.id} : montant inchangé`);
    }
    // le graphe suit : flux d'un financeur vers un membre = son financement propre
    const g = M.buildGraph(y, { detailOff: true, detailMembres: p });
    for (const m of membres) {
      const r = {};
      for (const l of g.links) if (l.b === m.id && l.detail) for (const [c, x] of Object.entries(l.detail)) r[c] = (r[c] || 0) + x;
      for (const c of Object.keys(fp)) assert.ok(Math.abs((r[c] || 0) - (m.financement[c] || 0)) < 1e-9, `${y} ${m.id} ${c} : flux`);
    }
  }
  // une spécialité à forts dépassements est davantage financée par les complémentaires et les ménages
  const d = M.NIVEAUX.membresAnnee('ms', 2025), f = id => d.membres.find(m => m.id === id).financement;
  const ms = offreurs.ms.financement.par_annee['2025'];
  assert.ok(part(f('spec_gynecologie')) > part(ms) && part(ms) > part(f('spec_radiotherapie')));
  // montants du point d'écart « secteurs-financement-specialites » : ceux du modèle
  const pt = donnees.ecarts.points.find(x => x.id === 'secteurs-financement-specialites').montants;
  assert.ok(Math.abs(pt.gyneco.valeur - part(f('spec_gynecologie'))) < 1e-5, 'écart : gynécologie');
  assert.ok(Math.abs(pt.radio.valeur - part(f('spec_radiotherapie'))) < 1e-5, 'écart : radiothérapie');
  assert.ok(Math.abs(pt.ensemble.valeur - part(ms)) < 1e-5, 'écart : ensemble');
});

test('Open DAMIR (version 0.58.0) : taux de remboursement par spécialité ; part des complémentaires en ville ; part de la Sécurité sociale des membres', () => {
  const S = donnees.secteurs;
  const R = remboursements(), P = partComplementaires(R), mesurees = anneesDamir();
  assert.ok([2021, 2024, 2025].every(a => mesurees.includes(a)), `années mesurées : ${mesurees}`);
  // agrégats dans le dépôt, décrits avec leur script
  const lz = lireTexte('sources/open-damir/LISEZMOI.md');
  for (const a of mesurees) for (const f of [`specialites-${a}.tsv`, `natures-medecins-${a}.tsv`]) assert.ok(lz.includes(f), `LISEZMOI : ${f}`);
  // relevés des fiches 4 et 12 retrouvés sur leur page
  for (const [k, x] of Object.entries(TEXTES_OC)) assert.ok(x.motif.test(page(lireTexte(x.fichier), x.page)), `texte : ${k}`);
  // taux : bornés, enregistrés pour les membres mesurés seulement (ni radiothérapie, ni chirurgie orthopédique)
  for (const [id, n] of Object.entries(S.noeuds)) {
    if (['spec_radiotherapie', 'spec_orthopedie'].includes(id)) { assert.equal(n.remboursement, undefined, id); continue; }
    assert.equal(n.remboursement.length, ANNEES.length, id);
    for (const r of n.remboursement) {
      assert.ok(r.valeurs.taux_actes > 0.6 && r.valeurs.taux_actes < 1, `${id} ${r.annee}`);
      assert.ok(r.valeurs.part_forfaits >= 0 && r.valeurs.part_forfaits < (id.startsWith('mg') ? 0.25 : 0.08), `${id} ${r.annee} : forfaits`);
      assert.ok(r.valeurs.part_exoneree > 0 && r.valeurs.part_exoneree < 1, `${id} ${r.annee}`);
      assert.equal(r.statut, mesurees.includes(r.annee) ? 'calcule' : 'estime', `${id} ${r.annee}`);
    }
  }
  // contrôle Open DAMIR / DREES (2025) : signalés la cardiologie et la chirurgie orthopédique
  const c = controleDamir(R);
  assert.deepEqual(Object.keys(c).filter(id => c[id] < 0.8 || c[id] > 1.2).sort(), ['spec_cardiologie', 'spec_orthopedie']);
  // part des complémentaires : 2025 = (2 349 − 1 300) ÷ 2 100
  assert.ok(Math.abs(P[2025].part - (2.348515 - 1.3) / 2.1) < 1e-9, `${P[2025].part}`);
  for (const a of ANNEES) assert.ok(P[a].part > 0.4 && P[a].part < 0.6, `${a} : ${P[a].part}`);
  // appliquée : chaque année, complémentaires et ménages paient chacun leur part des dépassements, base positive
  for (const y of ANNEES) {
    const d = M.NIVEAUX.membresAnnee('ms', y);
    const membres = [...d.membres, ...(d.autres ? [d.autres] : [])];
    const fp = membres.reduce((r, m) => { for (const [k, x] of Object.entries(m.financement)) r[k] = (r[k] || 0) + x; return r; }, {});
    const dep = membres.reduce((x, m) => x + SE.ventilation(m.id, y).depassements.s1 + SE.ventilation(m.id, y).depassements.s2o + SE.ventilation(m.id, y).depassements.s2n, 0);
    const a = S.depassements_complementaires.ms.find(r => r.annee === y).valeur;
    assert.ok(fp.amc - a * dep > 0 && fp.menages - (1 - a) * dep > 0, `${y} : base des complémentaires ou des ménages négative`);
  }
  // part de la Sécurité sociale des membres : suit le taux mesuré (cardiologie > ophtalmologie) ;
  // radiothérapie et chirurgie orthopédique : celle de l'offreur hors dépassements
  const d = M.NIVEAUX.membresAnnee('ms', 2025), f = id => d.membres.find(m => m.id === id);
  const ss = id => { const m = f(id), v = SE.ventilation(id, 2025); return m.financement.amo / (m.valeur - SECTEURS.reduce((x, k) => x + v.depassements[k], 0)); };
  assert.ok(ss('spec_cardiologie') > ss('spec_radiotherapie') && ss('spec_radiotherapie') > ss('spec_ophtalmologie'));
  assert.ok(Math.abs(ss('spec_radiotherapie') - ss('spec_orthopedie')) < 1e-9);
  assert.ok(f('spec_ophtalmologie').methode.includes('Open DAMIR') && f('spec_radiotherapie').methode.includes('faute de mesure'));
  // forfaits et contrats (version 0.61.0) : natures isolées, retirées du taux des actes, versés par la Sécurité sociale
  const N25 = lireNatures(2025);
  const g = actesForfaits(N25, 2025, ['1']);
  assert.ok(g.part_forfaits > 0.1 && g.part_forfaits < 0.25, `généralistes : forfaits ${g.part_forfaits}`);
  assert.ok(N25.some(l => l.PRS_NAT === '1173' && l.PSE_SPE_SNDS === '1' && l.groupe_ete === 'ville'), 'forfait patientèle médecin traitant');
  // chaque membre mesuré : Sécurité sociale au moins égale à ses forfaits
  for (const m of [...d.membres, ...(d.autres ? [d.autres] : [])]) {
    const r = (S.noeuds[m.id].remboursement || []).find(x => x.annee === 2025);
    if (r) assert.ok(m.financement.amo >= r.valeurs.part_forfaits * m.valeur - 1e-12, m.id);
  }
});

test('généralistes : part du secteur 2 de 2021 recalée sur la DREES par le rapport de 2024, interpolée jusqu’en 2024', () => {
  const { controles: c } = calculer();
  // 2021 : honoraires de data.ameli recalés par le rapport DREES / data.ameli de 2024
  assert.ok(c.mgS2[2021] > 0.03 && c.mgS2[2021] < c.mgS2[2025], `2021 : ${c.mgS2[2021]}`);
  assert.ok(c.mgS2.rapport2024 < c.mgS2.rapport2025, 'rapports de 2024 et 2025 (écart signalé)');
  // chaque type : part du secteur 2 proportionnelle à la part globale, donc linéaire de 2021 à 2024
  for (const id of ['mg_hors_mep', 'mg_mep']) {
    const s2 = donnees.secteurs.noeuds[id].parts.map(r => r.valeurs.s2o + r.valeurs.s2n);
    const pas = [s2[1] - s2[0], s2[2] - s2[1], s2[3] - s2[2]];
    assert.ok(Math.abs(pas[0] - pas[1]) < 1e-5 && Math.abs(pas[1] - pas[2]) < 1e-5, `${id} : ${s2.join(' ')}`);
    assert.ok(Math.abs(s2[0] / s2[4] - c.mgS2[2021] / c.mgS2[2025]) < 1e-4, `${id} : 2021`);
  }
});

test('ligne « Sources » : la ventilation n’entre dans le classement que dans une vue qui la montre', () => {
  const sans = ligneSources(donnees).noms, avec = ligneSources(donnees, 6, { secteurs: true }).noms;
  assert.ok(sans.indexOf('ATIH') < sans.indexOf('Assurance Maladie'), sans.join(', '));
  assert.ok(avec.indexOf('Assurance Maladie') < avec.indexOf('ATIH'), avec.join(', '));
  for (const f of ['zone-diagramme', 'partager', 'pied']) assert.match(lireTexte(`src/interface/${f}.js`), /ligneSources\(D, [46], \{ secteurs: true \}\)/, f);
});

test('état : la case n’est proposée qu’aux médecins libéraux, aux généralistes, aux spécialistes et dans le chemin par secteur ; exclusive des modes', () => {
  for (const id of ['agg_med', 'mg', 'ms', 'agg_med@s1', 'ms@s2o', 'spec_orl@s2n']) {
    assert.equal(secteursPossibles(M, id, 'csbm'), true, id);
    assert.equal(secteursPossibles(M, id, 'dcsi'), true, id);
    assert.equal(secteursPossibles(M, id, 'ondam'), false, id);
  }
  for (const id of ['chu_chr', 'agg_paramed', 'mk', 'spec_psychiatrie', 'mg_mep', 'imagerie']) assert.equal(secteursPossibles(M, id, 'csbm'), false, id);
  assert.equal(lireEtat('?entite=ms&secteurs=1', M).secteurs, false, 'hors zoom');
  assert.equal(lireEtat('?entite=chu_chr&isoler=1&secteurs=1', M).secteurs, false, 'autre bloc');
  assert.equal(lireEtat('?entite=spec_orl&isoler=1&secteurs=1', M).secteurs, false, 'membre : ses secteurs d’office, sans case');
  assert.equal(lireEtat('?entite=ms&isoler=1&secteurs=1&perimetre=ondam', M).secteurs, false, 'ONDAM');
  const m = lireEtat('?entite=ms&isoler=1&secteurs=1&modes=1', M);
  assert.equal(m.modes, true); assert.equal(m.secteurs, false, 'les modes l’emportent');
  // aller-retour de l'adresse
  for (const q of ['entite=agg_med&isoler=1&detailler=1&secteurs=1', 'entite=agg_med%40s2o&isoler=1&selection=ms%40s2o', 'entite=ms%40s1&isoler=1&selection=spec_orl%40s1', 'annee=2023&entite=spec_orl&isoler=1&selection=spec_orl%40s2n', 'entite=ms&isoler=1&detailler=1&secteurs=1&selection=ms%40s1']) {
    const e = lireEtat('?' + q, M);
    assert.equal(ecrireEtat(e, M), q, q);
    assert.deepEqual(lireEtat('?' + ecrireEtat(e, M), M), e);
  }
  // une bande sans « isoler » est sélectionnée dans le zoom de son parent, chemin par secteur
  const b = lireEtat('?entite=spec_orl@s2n', M);
  assert.deepEqual([b.entite, b.isoler, b.secteurs, b.selection], ['ms@s2n', true, true, 'spec_orl@s2n']);
  const f = lireEtat('?entite=agg_med@s1', M);
  assert.deepEqual([f.entite, f.secteurs, f.selection], ['agg_med', true, 'agg_med@s1']);
  // adresses de la version 0.53.0 : la vue équivalente
  const a = lireEtat('?entite=ms&isoler=1&detailler=1&secteurs=1&selection=spec_orl%40s2o', M);
  assert.deepEqual([a.entite, a.secteurs, a.selection], ['ms@s2o', true, 'spec_orl@s2o']);
  const c = lireEtat('?entite=agg_med&isoler=1&secteurs=1&selection=ms%40s1', M);
  assert.deepEqual([c.entite, c.selection], ['agg_med@s1', 'ms@s1']);
  // décochée, une bande d'un autre bloc n'est pas sélectionnable
  assert.equal(lireEtat('?entite=ms&isoler=1&selection=spec_orl%40s2n', M).selection, null);
});

test('navigation : case, zoom, remontée, clic dans le vide, décocher au milieu du chemin par secteur', () => {
  const app = q => lireEtat('?' + q, M);
  const va = (e, x) => ({ ...e, ...x });
  // cocher au zoom des médecins libéraux
  let e = va(app('entite=agg_med&isoler=1'), etatSecteurs(M, app('entite=agg_med&isoler=1')));
  assert.equal(e.secteurs, true);
  // zoom sur un secteur, puis sur un type ; un membre dans un secteur est sélectionné, pas zoomé
  e = va(e, etatZoom(M, e, 'agg_med@s2o'));
  assert.deepEqual([e.entite, e.secteurs, e.selection], ['agg_med@s2o', true, null]);
  e = va(e, etatZoom(M, e, 'ms@s2o'));
  assert.equal(e.entite, 'ms@s2o');
  const f = va(e, etatZoom(M, e, 'spec_orl@s2o'));
  assert.deepEqual([f.entite, f.selection], ['ms@s2o', 'spec_orl@s2o'], 'niveau final : sélectionné');
  assert.deepEqual(cheminDe(M, 'spec_orl@s2o').map(c => c.libelle), ['Médecins libéraux', 'Secteur 2 Optam', 'Médecins spécialistes (dont imagerie)', 'Oto-rhino-laryngologie']);
  // remonter : le niveau quitté reste sélectionné
  const r = etatRemonter(M, e, 'agg_med');
  assert.deepEqual([r.entite, r.secteurs, r.selection], ['agg_med', true, 'agg_med@s2o']);
  assert.deepEqual([etatRemonter(M, e, 'agg_med@s2o').selection, etatRemonter(M, e, 'agg_med@s2o').secteurs], ['ms@s2o', true]);
  // clic dans le vide : un cran, toujours par secteur
  const c = etatClicVide(M, { ...e, selection: null });
  assert.deepEqual([c.entite, c.secteurs], ['agg_med@s2o', true]);
  assert.equal(etatClicVide(M, { ...e, entite: 'agg_med@s2o', selection: null }).secteurs, true);
  // décocher au milieu du chemin : la vue équivalente du chemin par spécialité
  const d = etatSecteurs(M, { ...e, selection: 'spec_orl@s2o' });
  assert.deepEqual([d.entite, d.secteurs, d.selection], ['ms', false, 'spec_orl']);
  const d2 = etatSecteurs(M, { ...e, entite: 'agg_med@s2o', selection: null });
  assert.deepEqual([d2.entite, d2.secteurs, d2.selection], ['agg_med', false, null]);
  const d3 = etatSecteurs(M, { ...e, entite: 'spec_orl@s2o', selection: null });
  assert.deepEqual([d3.entite, d3.secteurs, d3.selection], ['spec_orl', false, 'spec_orl@s2o'], 'membre dans un secteur : ses trois secteurs');
  // chemin par spécialité : remonter depuis un membre, sans secteur
  const s = app('entite=spec_orl&isoler=1');
  assert.deepEqual([etatRemonter(M, s, 'ms').secteurs, etatRemonter(M, s, 'ms').selection], [undefined, 'spec_orl']);
  // zoom utile : pas sur un membre dans un secteur
  const g = grapheDeLaVue(M, e).graphe;
  assert.equal(zoomUtile(M, e, g, 'spec_orl@s2o'), false);
  assert.equal(zoomUtile(M, app('entite=agg_med@s1&isoler=1'), grapheDeLaVue(M, app('entite=agg_med@s1&isoler=1')).graphe, 'ms@s1'), true);
  // modes, autre bloc, vue d'ensemble : décochée
  assert.equal(etatZoom(M, e, 'chu_chr').secteurs, false);
  assert.equal(etatModes(M, app('entite=ms&isoler=1&secteurs=1'), 'ms').secteurs, false);
  assert.equal(VUE_ENSEMBLE.secteurs, false);
});

test('fiche : un nœud de chaque chemin a son bloc dans le graphe de la vue (fiche, fil d’Ariane)', () => {
  for (const q of ['entite=agg_med%40s2o&isoler=1', 'entite=ms%40s1&isoler=1', 'entite=agg_med&isoler=1&secteurs=1', 'entite=spec_orl&isoler=1']) {
    const e = lireEtat('?' + q, M), v = grapheDeLaVue(M, e);
    assert.ok(v.entite, q);
    assert.ok(v.base.nodes[e.entite] || v.baseEntite.nodes[e.entite], `${q} : bloc de l’entité dans un graphe`);
  }
  const v = grapheDeLaVue(M, lireEtat('?entite=agg_med%40s2o&isoler=1', M));
  assert.equal(v.entite.label, 'Médecins libéraux — Secteur 2 Optam');
});

test('comparaison d’années et export : les nœuds des secteurs y figurent, sous leur nom complet', () => {
  const e = lireEtat('?annee=2025&entite=mg%40s2o&isoler=1&comparer=2021', M);
  assert.equal(e.comparer, 2021);
  const g = grapheDeLaVue(M, e).graphe;
  const c = comparer(M, g, e, e.comparer);
  for (const id of ['mg_hors_mep@s2o', 'mg_mep@s2o']) assert.ok(c.noeuds[id] && c.noeuds[id].ref > 0, `comparaison : ${id}`);
  const lignes = lignesCsv({ graphe: g, modele: M, donnees, annee: 2025, perimetre: 'csbm', comparaison: c });
  const noeuds = lignes.filter(l => l[0] === 'Nœud');
  const l = noeuds.find(x => x[1] === 'mg_mep@s2o');
  assert.ok(l, 'export : nœud d’un secteur');
  assert.ok(l.includes('Médecins généralistes à expertise particulière (MEP, exclusifs ou non) — Secteur 2 Optam'), 'libellé : bloc et secteur');
  assert.ok(!noeuds.some(x => x[1] === 'mg_mep' || x[1] === 'mg_mep@s1'), 'seulement le secteur zoomé');
});

test('effectifs par secteur (data.ameli) : secteur 3 compris ; 2024, ensemble des médecins', () => {
  const r = SE.effectifs('agg_med', 2024);
  assert.deepEqual(r.valeurs, { s1: 76910, s2o: 17293, s2n: 17029, s3: 927 });
  for (const id of ['agg_med', 'mg', 'ms', 'spec_orthopedie', 'imagerie']) for (const y of ANNEES) assert.ok(SE.effectifs(id, y), `${id} ${y}`);
});

// Rendu (version 0.54.0) : une vue ne montre qu'un découpage ; case dans le
// fil d'Ariane ; chemin par secteur et chemin par spécialité ; décocher au
// milieu du chemin par secteur ; quatre largeurs d'écran.
test('navigateur : chemin par secteur et chemin par spécialité, case, fiche', { skip: SAUT, timeout: 300000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [w, h] of [[1440, 900], [1024, 768], [768, 1024], [390, 844]]) {
      const { page, journal, contexte } = await ouvrir(env, { viewport: { width: w, height: h }, volet: 'replie', reducedMotion: 'reduce' });
      const offreurs = () => page.evaluate(() => [...document.querySelectorAll('[data-noeud][data-col="1"]')].map(x => x.getAttribute('data-noeud')).sort());
      const debordement = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      // médecins libéraux : case proposée, décochée ; cochée, trois secteurs à la place des types
      await page.goto(env.adresse + '?entite=agg_med&isoler=1');
      await page.waitForSelector('[data-noeud="ms"]');
      const caseS = page.locator('[data-case="secteurs"]');
      assert.equal(await caseS.count(), 1, `${w} px : case`);
      assert.equal(await caseS.isChecked(), false);
      await caseS.check();
      await page.waitForSelector('[data-noeud="agg_med@s1"]');
      await dessinAJour(page);
      assert.match(page.url(), /secteurs=1/, `${w} px : adresse`);
      assert.deepEqual(await offreurs(), ['agg_med@s1', 'agg_med@s2n', 'agg_med@s2o'], `${w} px : trois secteurs`);
      assert.ok(await debordement() <= 0, `${w} px : défilement horizontal`);
      // zoom sur un secteur, puis sur les spécialistes de ce secteur
      await page.goto(env.adresse + '?entite=agg_med%40s2o&isoler=1');
      await page.waitForSelector('[data-noeud="ms@s2o"]');
      assert.deepEqual(await offreurs(), ['mg@s2o', 'ms@s2o'], `${w} px : types du secteur`);
      assert.equal(await page.locator('[data-case="secteurs"]').isChecked(), true);
      assert.match(await page.locator('.hf-ariane').innerText(), /Secteur 2 Optam/);
      await page.goto(env.adresse + '?entite=ms%40s2o&isoler=1&selection=spec_ophtalmologie%40s2o');
      await page.waitForSelector('[data-noeud="spec_ophtalmologie@s2o"]');
      await page.waitForSelector('[data-secteurs="spec_ophtalmologie"]', { state: 'attached' });
      assert.equal((await offreurs()).length, 12, `${w} px : toutes les spécialités du secteur`);
      assert.equal(await page.locator('[data-accolade-secteurs]').count(), 0, 'plus d’accolade');
      assert.equal(await page.locator('[data-secteurs] tr.courante[data-secteur="s2o"]').count(), 1, `${w} px : ligne du secteur`);
      // décocher au milieu du chemin : les spécialistes, l'ophtalmologie sélectionnée
      await page.locator('[data-case="secteurs"]').uncheck();
      await page.waitForSelector('[data-noeud="spec_ophtalmologie"]');
      assert.match(page.url(), /entite=ms(&|$)/);
      assert.match(page.url(), /selection=spec_ophtalmologie(&|$)/);
      assert.doesNotMatch(page.url(), /secteurs=1/);
      // chemin par spécialité : le zoom sur une spécialité montre ses trois secteurs, sans case
      await page.goto(env.adresse + '?entite=spec_orl&isoler=1');
      await page.waitForSelector('[data-noeud="spec_orl@s1"]');
      assert.deepEqual(await offreurs(), ['spec_orl@s1', 'spec_orl@s2n', 'spec_orl@s2o'], `${w} px : secteurs de la spécialité`);
      assert.equal(await page.locator('[data-case="secteurs"]').count(), 0, `${w} px : pas de case au niveau de la spécialité`);
      assert.equal(await page.locator('[data-libelle-de="spec_orl@s1"]').textContent(), 'Secteur 1');
      assert.ok(await debordement() <= 0, `${w} px : défilement horizontal`);
      // hors des médecins : pas de case
      await page.goto(env.adresse + '?entite=chu_chr&isoler=1');
      await page.waitForSelector('[data-noeud]');
      assert.equal(await page.locator('[data-case="secteurs"]').count(), 0, `${w} px : pas de case hors médecins`);
      assert.deepEqual(journal.erreurs, [], `${w} px : console`);
      await contexte.close();
    }
  } finally {
    await env.fermer();
  }
});
