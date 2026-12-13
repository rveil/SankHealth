// Lecture par organisme (lot 5) : schéma des enregistrements, références
// croisées, sommes de parts, cohérence avec les agrégats et transcription des
// valeurs lues dans les extraits conservés dans sources/.

import test from 'node:test';
import { calculer as calculerEC } from '../outils/exercice-coordonne.mjs';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import { lireJson, lireTexte } from './aides.mjs';
import { listerEnregistrements, datesConsultation } from '../src/donnees.js';
import { STATUTS } from '../src/statut.js';
import { lireExtrait } from '../outils/importer-drees.mjs';
import {
  construire, poidsHopitaux, partsGroupes, lireOc, EXTRAIT_OC, ANNEES_OC, NOMS_OC, AME, ANNEES, EDITIONS, BRANCHE, CNAM, REGIMES, TOTAUX_REGIMES, DOTATIONS, INVALIDITE, TOTAL_INVALIDITE, EQUILIBRAGE, CANSSM_REPORT, cleFinancement, IJ_HORS_INTEGRATION, DATE_MSA,
  AUTONOMIE, ATIH, ATIH_2023, CATEGORIES_ATIH, FAMILLES_AMC, POSTES_AMC,
  SPECIALITES_2025, SPECIALISTES_TOTAL, PAGES_F12, GENERALISTES, POIDS_CHR, RECETTES_EPS, COMPOSITION_CHR, groupesFins, FICHES, APHP_CF,
  SPECIALITES_EDITIONS, valeurEdition, totalComparable, AMELI, honorairesAmeli, CLINIQUES_SPECIALISTES_2025, SPECIALISTES_2025_TOTAL, PREVENTION_2026,
  CLINIQUES_DREES, caCliniques, GROUPES_CLINIQUES, fichierGroupe, TITRES_GROUPES,
  CHU_ISOLES, TITRES_CHU, D_CHU, LIGNE_CF, montantChu, eurosChu,
} from '../outils/importer-organismes.mjs';

const O = lireJson('data/organismes.json');
const S = lireJson('data/sources.json').sources;
const C = lireJson('data/consommation.json');
const A = lireJson('data/agregats.json');
const table = lireExtrait();
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const proche = (a, b, tol = 1e-5) => Math.abs(a - b) <= tol;
const somme = xs => xs.reduce((t, x) => t + x, 0);
const enregistrements = listerEnregistrements(O);
const parId = Object.fromEntries(O.organismes.map(o => [o.id, o]));
const ensemble = id => O.ensembles.find(e => e.id === id);

test('les données servies sont celles que l’import recalcule', () => {
  assert.deepEqual(construire(table), O, 'organismes.json : relancer node outils/importer-organismes.mjs --ecrire');
});

// Arbre des organismes (onglet « Arborescences » d'« Explorer », version 0.58.0).
test('rattachement : chaque organisme a un parent cohérent avec ses nœuds, ou n’en a pas par construction', () => {
  // types compatibles : enfant → parent
  const PERMIS = { caisse: ['regime'], organisme_complementaire: ['famille_complementaires'], etablissement: ['categorie_etablissements'],
    categorie_etablissements: ['categorie_etablissements'], groupe_etablissements: ['categorie_etablissements'] };
  // sans parent : types racines, et caisses sans régime unique (signalées)
  const RACINES = ['regime', 'famille_complementaires', 'categorie_etablissements', 'specialite'];
  const SANS_REGIME_UNIQUE = ['ccmsa', 'cnsa', 'etat_ame'];
  for (const o of O.organismes) {
    if (!o.parent) {
      assert.ok(RACINES.includes(o.type) || SANS_REGIME_UNIQUE.includes(o.id), `${o.id} (${o.type}) : sans parent`);
      continue;
    }
    const p = parId[o.parent];
    assert.ok(p, `${o.id} : parent inconnu ${o.parent}`);
    assert.notEqual(o.parent, o.id);
    assert.ok((PERMIS[o.type] || []).includes(p.type), `${o.id} (${o.type}) sous ${p.id} (${p.type})`);
    assert.ok(o.noeuds.some(n => p.noeuds.includes(n)), `${o.id} : nœuds ${o.noeuds} sans rapport avec ceux de ${p.id} (${p.noeuds})`);
    if (o.noeud_detail || p.noeud_detail) assert.equal(o.noeud_detail, p.noeud_detail, `${o.id} : même composante de financeur que ${p.id}`);
    if (o.detail_de) assert.equal(o.parent, o.detail_de, `${o.id} : rattaché à l’organisme qu’il détaille`);
    // pas de cycle
    const vus = new Set([o.id]);
    for (let x = p; x; x = parId[x.parent]) { assert.ok(!vus.has(x.id), `${o.id} : cycle`); vus.add(x.id); }
  }
  // une caisse est sous le régime dont elle est la caisse, quand il est unique
  for (const c of O.organismes.filter(o => o.type === 'caisse')) {
    const regimes = O.organismes.filter(r => r.type === 'regime' && r.caisse === c.id);
    if (regimes.length === 1) assert.equal(c.parent, regimes[0].id, c.id);
  }
  assert.equal(parId.ccmsa.parent, undefined, 'la CCMSA gère les deux régimes agricoles : pas de régime unique');
  assert.equal(parId.cnam.parent, 'regime_general');
  for (const g of O.organismes.filter(o => o.type === 'groupe_etablissements')) assert.equal(g.parent, 'cliniques', g.id);
});

test('schéma : chaque enregistrement chiffré porte valeur, unité, année, statut, source, référence et date de contrôle', () => {
  assert.ok(enregistrements.length > 250, `${enregistrements.length} enregistrements`);
  for (const { chemin, enr } of enregistrements) {
    const valeurs = 'valeur' in enr ? [enr.valeur] : 'valeurs' in enr ? Object.values(enr.valeurs)
      : 'par_annee' in enr ? Object.values(enr.par_annee).flatMap(o => Object.values(o)) : null;
    assert.ok(valeurs && valeurs.length, `${chemin} : ni valeur, ni valeurs, ni série par année`);
    for (const v of valeurs) assert.ok(typeof v === 'number' && Number.isFinite(v), `${chemin} : valeur non numérique`);
    // dénombrement (composition des CHR, version 0.31.2) : nombre d'établissements
    assert.ok(['Md€', 'part', 'établissements'].includes(enr.unite), `${chemin} : unité`);
    if ('par_annee' in enr) {
      assert.equal(enr.annee, null, `${chemin} : année d’une série par année`);
      for (const a of Object.keys(enr.par_annee)) assert.match(a, /^\d{4}$/, `${chemin} : année ${a}`);
    } else assert.ok(Number.isInteger(enr.annee), `${chemin} : année`);
    assert.ok(STATUTS.includes(enr.statut), `${chemin} : statut`);
    assert.ok(enr.source in S, `${chemin} : source « ${enr.source} » absente du registre`);
    assert.ok(enr.reference.length > 20, `${chemin} : référence précise attendue`);
    assert.ok('date_controle' in enr && (enr.date_controle === null || DATE.test(enr.date_controle)), `${chemin} : date de contrôle`);
    if (enr.statut !== 'officiel') assert.ok((enr.methode || '').length > 20, `${chemin} : méthode d’un chiffre ${enr.statut}`);
    if (enr.date_controle !== null) {
      assert.notEqual(enr.source, 'prototype', chemin);
      assert.ok(datesConsultation(S[enr.source]).includes(enr.date_controle), `${chemin} : date de contrôle hors des consultations de la source`);
    }
    // une estimation peut être datée : ses entrées ont été relues à la source et son calcul reproduit (son hypothèse reste une estimation)
    if ('fourchette' in enr) {
      assert.equal(enr.statut, 'estime', `${chemin} : une fourchette accompagne une estimation`);
      for (const [k, [bas, haut]] of Object.entries(enr.fourchette)) {
        assert.ok(bas <= haut && bas - 1e-9 <= enr.valeurs[k] && enr.valeurs[k] <= haut + 1e-9, `${chemin}.${k} : la valeur sort de la fourchette`);
      }
    }
  }
});

test('un chiffre officiel renvoie à une source consultée', () => {
  for (const { chemin, enr } of enregistrements) {
    if (enr.statut === 'officiel') assert.ok(S[enr.source].date_consultation, `${chemin} : source non consultée`);
  }
});

test('références croisées : nœuds du diagramme, rattachements, ensembles et lacunes', () => {
  const financeurs = new Set(C.financeurs.map(f => f.id)), detail = new Set(C.financeurs_detail.map(f => f.id));
  const offreurs = new Set(C.offreurs.map(o => o.id));
  const ids = O.organismes.map(o => o.id);
  assert.equal(new Set(ids).size, ids.length, 'identifiants uniques');
  const types = new Set(['regime', 'caisse', 'famille_complementaires', 'organisme_complementaire', 'categorie_etablissements', 'etablissement', 'groupe_etablissements', 'specialite']);
  for (const o of O.organismes) {
    assert.ok(types.has(o.type), `${o.id} : type`);
    assert.ok(o.libelle && o.court && o.champ.length > 40, `${o.id} : libellés et champ en clair`);
    assert.ok(Array.isArray(o.noeuds) && o.noeuds.length, `${o.id} : nœuds`);
    for (const n of o.noeuds) assert.ok(financeurs.has(n) || offreurs.has(n), `${o.id} : nœud inconnu ${n}`);
    if (o.noeud_detail) assert.ok(detail.has(o.noeud_detail), `${o.id} : financeur détaillé inconnu`);
    if (o.type === 'regime' || o.type === 'caisse') assert.ok(o.noeuds.every(n => financeurs.has(n)), `${o.id} : un régime ou une caisse se rattache à un financeur`);
    if (['categorie_etablissements', 'etablissement', 'groupe_etablissements', 'specialite'].includes(o.type)) assert.ok(o.noeuds.every(n => offreurs.has(n)), `${o.id} : une catégorie ou une spécialité se rattache à un offreur`);
    if (o.detail_de) assert.ok(parId[o.detail_de], `${o.id} : organisme détaillé inconnu`);
    if (o.type === 'famille_complementaires') assert.deepEqual(o.noeuds, ['amc']);
    if (o.caisse) assert.equal(parId[o.caisse]?.type, 'caisse', `${o.id} : caisse inconnue`);
    for (const r of o.regimes || []) assert.equal(parId[r]?.type, 'regime', `${o.id} : régime inconnu ${r}`);
    if (o.absence) {
      assert.match(o.absence, /non publié à cette maille|source non consultée/, `${o.id} : mention d’absence`);
      assert.equal(o.mesures.length, 0, `${o.id} : pas de montant inventé`);
    } else assert.ok(o.mesures.length || (o.parts || []).length, `${o.id} : montants, parts publiées ou mention d’absence`);
  }
  for (const e of O.ensembles) {
    for (const n of e.noeuds) assert.ok(financeurs.has(n) || offreurs.has(n), `${e.id} : nœud ${n}`);
    for (const m of e.membres) assert.ok(m in parId, `${e.id} : membre ${m}`);
  }
  for (const l of O.lacunes) {
    assert.ok(l.id && l.libelle && l.motif, l.id);
    if (l.source) assert.ok(l.source in S && S[l.source].date_consultation === null, `${l.id} : source non consultée au registre`);
  }
  // chaque groupe de niveau 2 qui renvoie à une lacune renvoie à une lacune décrite
  const lacunes = new Set(O.lacunes.map(l => l.id));
  for (const g of C.detail_offreurs) if (g.lacune) assert.ok(lacunes.has(g.lacune), `${g.offreur} : lacune ${g.lacune}`);
  // l'entrée du registre pour une source non lue est bien marquée comme telle
  assert.equal(S.drees_oc_2025.date_consultation, null);
  // le compte financier de l'AP-HP a été consulté : date et extrait
  assert.equal(S.aphp_cf_2023.date_consultation, '2026-12-07');
});

test('sommes de parts : régimes, familles d’organismes complémentaires, catégories ATIH', () => {
  for (const a of ANNEES) {
    const s = O.organismes.filter(o => o.type === 'regime').reduce((t, o) => t + o.parts.find(p => p.annee === a).valeur, 0);
    assert.ok(proche(s, 1, 1e-5), `régimes ${a} : ${s}`);
    const ccmsa = parId.ccmsa.parts.find(p => p.annee === a).valeur;
    assert.ok(proche(ccmsa, parId.msa_exploitants.parts.find(p => p.annee === a).valeur + parId.msa_salaries.parts.find(p => p.annee === a).valeur, 2e-6));
    const f = FAMILLES_AMC.reduce((t, x) => t + parId[x.id].parts[0].par_annee[a].part, 0);
    assert.ok(proche(f, 1, 1e-5), `familles ${a} : ${f}`);
  }
  for (const a of [2021, 2022]) {
    const s = CATEGORIES_ATIH.reduce((t, c) => t + parId[c.id].parts.find(p => p.annee === a).valeur, 0);
    assert.ok(proche(s, 1, 1e-5), `catégories ${a} : ${s}`);
  }
  const h = ensemble('hopitaux_publics');
  assert.ok(proche(Object.values(h.poids_appliques.valeurs).reduce((t, v) => t + v, 0), 1, 1e-5), 'poids appliqués');
  // les poids appliqués portent sur les trois offreurs du secteur hospitalier public ; l'archive des
  // poids du prototype (poids_avant) est retirée (décision de l'auteur, 8 décembre 2026)
  assert.ok(!('poids_avant' in h), 'archive des poids du prototype retirée');
  const ids = C.offreurs.filter(o => o.drees && o.drees.poids).map(o => o.id).sort();
  assert.deepEqual(ids, ['ch', 'chu_chr', 'espic']);
  assert.deepEqual(Object.keys(h.poids_appliques.valeurs).sort(), ids);
});

test('cohérence avec les agrégats : nœuds de la Sécurité sociale et des organismes complémentaires', () => {
  const reg = ensemble('regimes_maladie'), amc = ensemble('complementaires');
  for (const a of ANNEES) {
    const fin = A.annees[a].financement_csbm.valeurs;
    assert.ok(proche(reg.ecart_champ.find(e => e.annee === a).valeurs.montant_noeud, fin.amo, 1e-6), `${a} : nœud AMO`);
    const e = amc.ecart_champ.par_annee[a];
    assert.ok(proche(e.montant_noeud, fin.amc, 1e-6), `${a} : nœud AMC`);
    assert.ok(proche(e.somme_familles, e.total_source, 2e-6), `${a} : somme des familles = organismes complémentaires`);
    assert.equal(e.ecart, 0);
    // chaque famille : les cinq grands postes totalisent la CSBM de la famille
    for (const f of FAMILLES_AMC) {
      const csbm = parId[f.id].mesures[0].par_annee[a].csbm, postes = parId[f.id].mesures[1].par_annee[a];
      assert.ok(proche(Object.values(postes).reduce((t, v) => t + v, 0), csbm, 5e-6), `${f.id} ${a} : grands postes`);
      assert.deepEqual(Object.keys(postes), POSTES_AMC.map(([, k]) => k));
    }
    // cliniques : mêmes montants que l'offreur du diagramme
    const cl = parId.cliniques.mesures[0].par_annee[a], off = C.offreurs.find(o => o.id === 'cliniques').financement.par_annee[a];
    for (const k of ['amo', 'etat', 'amc', 'menages']) assert.ok(proche(cl[k], off[k], 1e-9), `cliniques ${a} ${k}`);
  }
  for (const e of reg.ecart_champ) assert.ok(proche(e.valeurs.ecart, e.valeurs.total_source - e.valeurs.montant_noeud, 2e-6) && e.valeurs.ecart > 0, `écart de champ ${e.annee}`);
  // secteur hospitalier public : nœud = somme du financement AMO des cinq offreurs publics
  for (const e of ensemble('hopitaux_publics').ecart_champ) {
    const somme = ['chu_chr', 'ch', 'espic'].reduce((t, id) => t + C.offreurs.find(o => o.id === id).financement.par_annee[e.annee].amo, 0);
    assert.ok(proche(e.valeurs.montant_noeud, somme, 1e-4), `${e.annee} : nœud hospitalier public ${e.valeurs.montant_noeud} / ${somme}`);
    // 2023 : total de l'ATIH publié à 0,1 Md€ près, écart arrondi au même pas (version 0.47.2)
    const attendu = e.annee === 2023 ? (Math.round((e.valeurs.total_source - e.valeurs.montant_noeud) * 10) / 10 || 0) : e.valeurs.total_source - e.valeurs.montant_noeud;
    assert.ok(proche(e.valeurs.ecart, attendu, 2e-6), `${e.annee} : écart ${e.valeurs.ecart} / ${attendu}`);
    if (e.annee === 2023) assert.match(e.note, /arrondi au même pas/);
  }
});

test('régimes : internes à la source (totaux publiés, décomposition, consolidation)', () => {
  const reg = ensemble('regimes_maladie');
  for (const a of ANNEES) {
    // chaque ligne : PUMa + spécifique = total publié, à 1 M€ près (arrondis de la source)
    for (const [id, r] of Object.entries(REGIMES)) assert.ok(Math.abs(r[a][0] + r[a][1] - r[a][2]) <= 1, `${id} ${a}`);
    // sommes des lignes = totaux publiés, à 3 M€ près
    for (const k of [0, 1, 2]) assert.ok(Math.abs(Object.values(REGIMES).reduce((t, r) => t + r[a][k], 0) - TOTAUX_REGIMES[a][k]) <= 3, `total ${a} colonne ${k}`);
    assert.ok(Math.abs(Object.values(INVALIDITE).reduce((t, r) => t + r[a], 0) - TOTAL_INVALIDITE[a]) <= 2, `invalidité ${a}`);
    const b = BRANCHE[a];
    assert.ok(Math.abs(b.prestations + b.transferts + b.gestion + b.autres - b.total) <= 2, `branche ${a}`);
    assert.ok(Math.abs(b.ondam + b.hors_ondam - b.prestations) <= 2, `prestations ${a}`);
    assert.ok(CNAM[a].prestations + CNAM[a].gestion < CNAM[a].charges, `CNAM ${a}`);
    // la base consolidée des dotations d'équilibrage retrouve le total publié de la branche maladie à 0,05 Md€ près
    const c = reg.consolidation.find(x => x.annee === a).valeurs;
    assert.ok(Math.abs(c.ecart_residuel) < 0.05, `${a} : écart résiduel de consolidation ${c.ecart_residuel}`);
    assert.ok(proche(c.base_consolidee - c.total_source, c.ecart_residuel, 2e-6));
    assert.ok(proche(c.base_avant_consolidation, reg.base.find(x => x.annee === a).valeurs.total, 1e-9));
    assert.equal(c.dotations_equilibrage, DOTATIONS[a] / 1000);
    // le reste du régime général est positif et majoritaire
    const rg = parId.regime_general.mesures.find(m => m.annee === a).valeurs;
    assert.ok(rg.total > 0.85 * rg.charges_cnam, `${a} : reste du régime général`);
    assert.ok(proche(rg.charges_cnam - rg.puma_autres_regimes, rg.total, 2e-6));
  }
});

test('un montant d’un autre champ n’est jamais présenté comme une part de nœud', () => {
  // seules les « parts » portent l'unité part ; les montants par organisme sont des Md€ avec un champ nommé
  for (const o of O.organismes) {
    for (const m of o.mesures) assert.equal(m.unite, 'Md€', o.id);
    for (const p of o.parts || []) assert.equal(p.unite, 'part', o.id);
    // une part est calculée, sauf un poids publié tel quel par la source (AP-HP et autres CHR : poids dans les recettes)
    for (const p of o.parts || []) assert.ok(p.statut === 'calcule' || (p.statut === 'officiel' && ['aphp', 'autres_chr'].includes(o.id)), `${o.id} : une part est calculée`);
  }
  for (const e of O.ensembles) assert.ok(e.ecart_champ, `${e.id} : écart de champ affiché`);
});

// ---------------------------------------------------------------------------
// Transcription : chaque valeur lue figure dans l'extrait conservé, à la bonne page.
// ---------------------------------------------------------------------------

const EXTRAITS = {
  ccss_2023_09: 'sources/ccss/ccss-2023-09-extraits.txt', ccss_2024_10: 'sources/ccss/ccss-2024-10-extraits.txt',
  ccss_2025_10: 'sources/ccss/ccss-2025-10-extraits.txt', ccss_2026_10: 'sources/ccss/ccss-2026-10-extraits.txt',
  ccomptes_neb_2025_sante: 'sources/ccomptes/neb-2025-sante-extrait.txt',
  atih_cf_2020: 'sources/atih/atih-cf-2020-extrait.txt', atih_cf_2021: 'sources/atih/atih-cf-2021-extrait.txt', atih_cf_2022: 'sources/atih/atih-cf-2022-extrait.txt', atih_cf_2023: 'sources/atih/atih-cf-2023-extrait.txt',
  ...Object.fromEntries(Object.entries(FICHES).map(([id, f]) => [id, f.fichier])),
  [APHP_CF.source]: APHP_CF.fichier,
  [AMELI.source]: AMELI.fichier,
  ...Object.fromEntries(GROUPES_CLINIQUES.flatMap(g => g.mesures.map(m => [m.source, fichierGroupe(m)]))),
  // CHU isolés : extrait texte de la page (les pages numérisées sont conservées en image, contrôlées à part)
  ...Object.fromEntries(CHU_ISOLES.flatMap(c => c.mesures.map(m => m.rendu ? (m.section ? [m.source, D_CHU + m.section.fichier] : null) : [m.source, D_CHU + m.fichier]).filter(Boolean))),
};
function pagesDe(source) {
  const pages = {};
  for (const bloc of lireTexte(EXTRAITS[source]).split(/===== Page (\d+) du PDF =====\n/).slice(1).reduce((acc, x, i, tab) => (i % 2 ? acc : [...acc, [Number(x), tab[i + 1]]]), [])) pages[bloc[0]] = bloc[1];
  return pages;
}
const milliers = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
const sansEspaces = t => t.replace(/\s+/g, '');
// la ligne dont l'intitulé correspond contient la valeur (séparateur de milliers : espace)
function ligneContient(page, intitule, valeur) {
  const re = new RegExp(`(?<![\\d,.])${milliers(valeur).replace(/ /g, ' ')}(?!\\d)(?! \\d{3}(?!\\d))(?![.,]\\d)`);
  return page.split('\n').some(l => intitule.test(l) && (re.test(l) || sansEspaces(l).includes(sansEspaces(String(valeur)))));
}

test('transcription : régimes, invalidité, dotations, CNAM, branche maladie et autonomie figurent dans les extraits', () => {
  for (const a of ANNEES) {
    const e = EDITIONS[a], pages = pagesDe(e.source);
    for (const k of Object.values(e.pages)) assert.ok(pages[k], `${a} : page ${k} absente de l’extrait`);
    const pReg = pages[e.pages.regimes], pInv = pages[e.pages.invalidite], pCnam = pages[e.pages.cnam], pBr = pages[e.pages.branche];
    for (const r of Object.values(REGIMES)) {
      const intitule = new RegExp(`^\\s*${r.ligne}\\b`);
      for (const v of r[a]) if (v > 20) assert.ok(ligneContient(pReg, intitule, v), `${a} ${r.ligne} : ${v} (p. ${e.pages.regimes})`);
    }
    for (const v of TOTAUX_REGIMES[a]) assert.ok(ligneContient(pReg, /TOTAL CHARGES NETTES/, v), `${a} total ${v}`);
    assert.ok(ligneContient(pReg, /Transferts d.équilibrage/, DOTATIONS[a]), `${a} dotations ${DOTATIONS[a]}`);
    const lignesInval = { cnracl: /CNRACL Maladie/, fonctionnaires_etat: /(Fonctionnaires|FPE) Maladie/, cnieg: /CNIEG Maladie/, fspoeie: /FSPOEIE Maladie/ };
    for (const [id, r] of Object.entries(INVALIDITE)) if (r[a] > 20) assert.ok(ligneContient(pInv, lignesInval[id], r[a]), `${a} invalidité ${id} : ${r[a]}`);
    assert.ok(ligneContient(pInv, /TOTAL CHARGES NETTES/, TOTAL_INVALIDITE[a]), `${a} invalidité totale`);
    for (const [cle, intitule] of [['charges', /CHARGE\s*S\s*NE\s*TTE\s*S/i], ['prestations', /P\s*RE\s*STATI\s*ONS\s*SOCI\s*AL\s*E\s*S\s*NE\s*TTE\s*S/i], ['gestion', /CHARGE\s*S\s*D\s*E\s*GE\s*STI\s*ON\s*COU\s*RANTE/i], ['tsa', /Taxe de solidarité additionnelle/]]) {
      assert.ok(ligneContient(pCnam, intitule, CNAM[a][cle]), `${a} CNAM ${cle} : ${CNAM[a][cle]}`);
    }
    const b = BRANCHE[a];
    for (const [cle, intitule] of [['total', /Cha\s*r\s*g\s*es nettes/], ['prestations', /P\s*r\s*esta\s*tio\s*ns so\s*cia\s*les/], ['ondam', /Prestations entrant dans le champ de l'ONDAM/], ['hors_ondam', /Prestations hors ONDAM/], ['transferts', /Tr\s*a\s*nsf\s*er\s*ts\s/], ['gestion', /Cha\s*r\s*g\s*es de g\s*estio\s*n/], ['autres', /Autr\s*es cha\s*r\s*g\s*es nettes/]]) {
      assert.ok(ligneContient(pBr, intitule, b[cle]), `${a} branche ${cle} : ${b[cle]} (p. ${e.pages.branche})`);
    }
  }
  for (const a of ANNEES) {
    const t = AUTONOMIE[a], pages = pagesDe(t.source);
    assert.ok(Object.entries(pages).some(([n, p]) => Number(n) === t.page && ligneContient(p, /Dépenses/, t.v)), `${a} autonomie ${t.v}`);
  }
});

// Vue financière des régimes (0.40.0) : dotations d'équilibrage par régime et charges de gestion
// (fiche 4.16, tableau 1), colonne de l'année dans l'édition de l'année.
test('transcription : dotations d’équilibrage par régime et charges de gestion des charges spécifiques', () => {
  const premiere = { ccss_2023_09: 2021, ccss_2024_10: 2022, ccss_2025_10: 2023, ccss_2026_10: 2024 };
  const LIGNES = { cnmss: 'CNMSS', msa_exploitants: 'Régime des exploitants agricoles', cavimac: 'CAVIMAC', enim: 'ENIM', sncf: 'CPRP SNCF', mines: 'CANSSM', crpcen: 'CRPCEN' };
  const colonne = (ligne, i) => ligne.trim().replace(/^[^\d-]*?(?=-?\d)/, '').split(/\s+/)[i];
  for (const a of ANNEES) {
    const e = EDITIONS[a], page = pagesDe(e.source)[e.pages.regimes].split('\n');
    const i = a - premiere[e.source];
    const debut = page.findIndex(l => /Transferts d.équilibrage/.test(l)), fin = page.findIndex((l, k) => k > debut && /RESULTAT NET/.test(l));
    assert.ok(debut > 0 && fin > debut, `${a} : tableau 1`);
    const bloc = page.slice(debut + 1, fin);
    for (const [id, v] of Object.entries(EQUILIBRAGE[a].dotations)) {
      const l = bloc.find(x => x.trim().startsWith(LIGNES[id]));
      assert.ok(l, `${a} ${LIGNES[id]}`);
      assert.equal(Number(colonne(l, i)), v, `${a} dotation ${id}`);
    }
    // la somme des dotations par régime retrouve leur total publié, à l'arrondi près
    assert.ok(Math.abs(Object.values(EQUILIBRAGE[a].dotations).reduce((s, x) => s + x, 0) - DOTATIONS[a]) <= 1, `${a} somme des dotations`);
    const gestion = page.find(l => /CHARGES DE GESTION COURANTE/.test(l));
    assert.equal(Number(colonne(gestion, i)), EQUILIBRAGE[a].gestion, `${a} gestion`);
    const canssm = page.find(l => /Dont CANSSM/.test(l));
    if (EQUILIBRAGE[a].canssm == null) assert.ok(!canssm && CANSSM_REPORT[a], `${a} : gestion de la CANSSM non publiée, reportée`);
    else assert.equal(Number(colonne(canssm, i)), EQUILIBRAGE[a].canssm, `${a} gestion CANSSM`);
  }
});

test('clé de financement des régimes : règle, conservation, mesures écrites dans organismes.json', () => {
  const O = Object.fromEntries(lireJson('data/organismes.json').organismes.map(o => [o.id, o]));
  for (const a of ANNEES) {
    const c = cleFinancement(a);
    const ids = Object.keys(REGIMES);
    // identité : la clé totale égale les prestations de la CNAM plus les charges spécifiques hors gestion
    const total = c.regime_general.cle + ids.reduce((s, id) => s + c[id].cle, 0);
    const attendu = CNAM[a].prestations + ids.reduce((s, id) => s + c[id].prestations, 0);
    assert.ok(Math.abs(total - attendu) < 1e-9, `${a} : conservation de la clé`);
    // gestion retirée : celle de la CANSSM pour les mines, le reste au prorata
    assert.ok(Math.abs(ids.reduce((s, id) => s + c[id].gestion, 0) - EQUILIBRAGE[a].gestion) < 1e-9, `${a} : toute la gestion retirée`);
    assert.equal(c.mines.gestion, EQUILIBRAGE[a].canssm ?? EQUILIBRAGE[CANSSM_REPORT[a]].canssm);
    // régimes sans part financée : salariés agricoles (pas de charges spécifiques), CNMSS et CAVIMAC (couvertes par la dotation)
    for (const id of ['msa_salaries', 'cnmss', 'cavimac']) assert.ok(Math.abs(c[id].cle) < 1e-9, `${a} ${id}`);
    for (const id of ['assemblee_nationale', 'senat', 'sncf', 'mines', 'msa_exploitants']) assert.ok(c[id].cle > 0, `${a} ${id}`);
    // mesure « cle_financement » de chaque régime (Md€), estimée en 2021 (gestion de la CANSSM reportée)
    for (const id of ['regime_general', ...ids]) {
      const m = O[id].mesures.find(x => x.objet === 'cle_financement' && x.annee === a);
      assert.ok(m && Math.abs(m.valeurs.cle - c[id].cle / 1000) < 1e-6, `${a} ${id} : mesure`);
      // exploitants agricoles : IJ Amexa retirées (inclusion dans les charges spécifiques déduite), estimation
      assert.equal(m.statut, a === 2021 || id === 'msa_exploitants' ? 'estime' : 'calcule', `${a} ${id} : statut`);
      // la lecture par caisse gestionnaire reste la mesure principale
      assert.equal(O[id].mesures[0].objet, 'charges_nettes_branche_maladie', `${a} ${id} : mesure principale`);
    }
  }
});

// Version 0.57.2 : indemnités journalières des exploitants agricoles (IJ Amexa,
// MSA), hors CSBM et hors intégration financière, retirées de leur clé.
test('IJ Amexa : valeurs des extraits de la MSA, retirées de la clé des exploitants, mesure écrite', () => {
  const EMPREINTES = {
    'sources/msa/bilan-nsa-2022-nsa1-tableau4.csv': 'd501e4eda40c87d04f92b3258af6d4388e9449a61d22afa2f00106e69f566f16',
    'sources/msa/bilan-nsa-2024-nsa1-tableau4.csv': 'f0e276421e9bba382cf96e65583f51f97bbec2c7923ecf24c02f1d331af2a78f',
    'sources/msa/bilan-nsa-2025-nsa1-tableau4.csv': 'aa4014ee746c145e43855e7e73ce45673fc812c7fdf09e754bada0d84c78aa2a',
    'sources/ccss/ccss-2026-10-p158-amexa-extrait.txt': '5253c450244f4ae14818d655600c1fd0b2ffe7df706be74490c83fb0c4f2fc85',
  };
  for (const [f, h] of Object.entries(EMPREINTES)) assert.equal(crypto.createHash('sha256').update(lireTexte(f)).digest('hex'), h, f);
  assert.match(lireTexte('sources/ccss/ccss-2026-10-p158-amexa-extrait.txt').replace(/\s+/g, ' '), /AMEXA\), n’entre pas dans le champ de l’intégration financière/);
  const IJ = IJ_HORS_INTEGRATION.msa_exploitants;
  const S = lireJson('data/sources.json').sources;
  const O = Object.fromEntries(lireJson('data/organismes.json').organismes.map(o => [o.id, o]));
  for (const a of ANNEES) {
    // ligne « IJ AMEXA » de la feuille NSA1 : colonnes des deux années du bilan
    const lignes = lireTexte(`sources/msa/bilan-nsa-${IJ[a].bilan}-nsa1-tableau4.csv`).split('\n');
    const entete = lignes[0].split(','), ij = lignes.find(l => /^,?ü IJ AMEXA,/.test(l)).split(',');
    const col = entete.findIndex(x => x.trim() === String(a) || x.trim() === `Réalisation ${a}`);
    assert.ok(col > 0, `${a} : colonne`);
    assert.equal(Number(ij[col]), IJ[a].v, `${a} : IJ Amexa`);
    assert.ok(S[IJ[a].source] && S[IJ[a].source].date_consultation === DATE_MSA, `${a} : source ${IJ[a].source}`);
    // règle : prestations hors IJ, dotation rapportée aux charges spécifiques hors IJ
    const c = cleFinancement(a).msa_exploitants, d = EQUILIBRAGE[a].dotations.msa_exploitants || 0;
    assert.ok(Math.abs(c.prestations - (c.specifique - c.gestion - IJ[a].v)) < 1e-9, `${a} : prestations hors IJ`);
    assert.ok(Math.abs(c.cle - c.prestations * (1 - d / (c.specifique - IJ[a].v))) < 1e-9, `${a} : clé`);
    // mesure officielle de la MSA dans organismes.json
    const m = O.msa_exploitants.mesures.find(x => x.objet === 'ij_hors_integration' && x.annee === a);
    assert.ok(m && Math.abs(m.valeur - IJ[a].v / 1000) < 1e-6 && m.statut === 'officiel' && m.source === IJ[a].source, `${a} : mesure`);
  }
  // les autres régimes n'ont pas d'IJ retirées
  for (const id of Object.keys(REGIMES)) if (id !== 'msa_exploitants') assert.ok(!('ij' in cleFinancement(2025)[id]), id);
});

test('transcription : les produits assurance maladie de l’ATIH figurent dans les extraits', () => {
  for (const a of [2020, 2021, 2022]) {
    const t = ATIH[a], pages = pagesDe(t.source), p = pages[t.page];
    assert.ok(p, `${a} : page ${t.page}`);
    const fmt = v => t.decimales ? v.toFixed(1).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') : milliers(v);
    for (const c of CATEGORIES_ATIH) {
      const lignes = p.split('\n'), motif = new RegExp('^' + c.ligne.replace(/[<>.]/g, m => '\\' + m).replace(/ /g, '\\s+'));
      // l'intitulé peut courir sur deux lignes du PDF (« dont » puis « 70M<CH<150M »)
      const ligne = lignes.find((l, i) => l.includes(fmt(t.am[c.id])) && (motif.test(l.trim()) || motif.test((lignes[i - 1] || '').trim() + ' ' + l.trim())));
      assert.ok(ligne, `${a} ${c.ligne} : ${fmt(t.am[c.id])}`);
    }
    for (const [cle, v] of [['Publics', t.publics], ['EBNL', t.ebnl], ['TOTAL', t.total]]) {
      assert.ok(p.split('\n').some(l => l.trim().startsWith(cle) && l.includes(fmt(v))), `${a} ${cle} : ${fmt(v)}`);
    }
    // la somme des catégories détaillées retrouve le total publié à 0,01 % près
    const s = CATEGORIES_ATIH.reduce((x, c) => x + t.am[c.id], 0);
    assert.ok(Math.abs(s - t.total) / t.total < 1e-4, `${a} : somme ${s} / total ${t.total}`);
  }
  // 2023 : nouveau format, seul le total du titre 1 est publié (texte courant, et périmètre)
  const p23 = pagesDe(ATIH_2023.source);
  assert.ok(p23[ATIH_2023.page].replace(/\s+/g, " ").includes(`(Titre 1) représentent ${ATIH_2023.texte}`), '2023 : total du titre 1');
  assert.ok(p23[ATIH_2023.pagePerimetre].replace(/\s+/g, " ").includes(ATIH_2023.perimetre.split(',')[0]), '2023 : périmètre');
  assert.ok(p23[1].replace(/\s+/g, " ").includes('15 janvier 2026'), '2023 : date de publication');
});

const normaliser = l => l.replace(/\s+/g, ' ').trim();

test('transcription : spécialités, généralistes et poids de l’AP-HP figurent dans les extraits des fiches de la DREES', () => {
  // fiche 12 : tableau 2 (dix spécialités, colonne « Total ») et tableau 1 (totaux 2021 à 2025)
  const p12 = pagesDe('drees_cns2026_f12');
  assert.ok(p12[PAGES_F12.tableau1] && p12[PAGES_F12.tableau2], 'pages de la fiche 12');
  const l2 = p12[PAGES_F12.tableau2].split('\n').map(normaliser);
  for (const s of SPECIALITES_2025) {
    const fin = `${milliers(s.total)} ${s.evolution} ${s.structure}`;
    const proches = l2.map((l, i) => l.endsWith(fin) ? [l2[i - 1], l, l2[i + 1]] : null).filter(Boolean);
    assert.ok(proches.some(v => v.some(l => s.ligne.test(l || ''))), `${s.id} : « ${fin} » près de l’intitulé de la spécialité (p. ${PAGES_F12.tableau2})`);
  }
  const l1 = p12[PAGES_F12.tableau1].split('\n').map(normaliser);
  const serie = Object.values(SPECIALISTES_TOTAL).map(milliers).join(' ');
  const i1 = l1.findIndex(l => l.includes(serie));
  assert.ok(i1 >= 0 && l1.slice(Math.max(0, i1 - 2), i1 + 3).some(l => /Soins des médecins spécialistes/.test(l)), `tableau 1 : ${serie}`);
  assert.ok(l2.some(l => l.startsWith('Total médecins spécialistes') || l.includes(`${milliers(SPECIALISTES_TOTAL[2025])} +4,7 100,0`)), 'total 2025 du tableau 2');
  // fiches 11 (2025) et 4 (2024) : tableau 4, ligne par type de médecin généraliste
  for (const [a, g] of Object.entries(GENERALISTES)) {
    const lignes = pagesDe(g.source)[g.page].split('\n').map(normaliser);
    assert.ok(lignes.some(l => /^Médecine générale /.test(l) && l.endsWith(' ' + milliers(g.hors_mep))), `${a} : médecine générale ${g.hors_mep}`);
    assert.ok(lignes.some(l => /^Médecins à expertise particulière /.test(l) && l.endsWith(' ' + milliers(g.mep))), `${a} : MEP ${g.mep}`);
    assert.ok(lignes.some(l => /^(Total )?[Mm]édecins généralistes /.test(l) && l.endsWith(' ' + milliers(g.total))), `${a} : total ${g.total}`);
    assert.equal(g.hors_mep + g.mep, g.total, `${a} : les deux types totalisent les généralistes`);
  }
  // fiches des établissements de santé : poids de l'AP-HP et des autres CHR dans les recettes
  for (const [a, w] of Object.entries(POIDS_CHR)) {
    const lignes = pagesDe(w.source)[w.page].split('\n').map(normaliser);
    const virgule = x => String(x).replace('.', ',');
    assert.ok(lignes.some(l => l.startsWith(`AP-HP 1 ${virgule(w.aphp)} `)), `${a} : AP-HP ${w.aphp} %`);
    assert.ok(lignes.some(l => l.startsWith(`Autres CHR 31 ${virgule(w.autres)} `)), `${a} : autres CHR ${w.autres} %`);
  }
  // recettes totales des hôpitaux publics, citées dans le texte de la même fiche (dénominateur des parts des CHU isolés)
  for (const [a, r] of Object.entries(RECETTES_EPS)) {
    const lignes = pagesDe(r.source)[r.page].split('\n').map(normaliser);
    assert.ok(lignes.some(l => l.includes(r.texte)), `${a} : recettes ${r.md} Md€`);
    assert.ok(r.texte.includes(String(r.md.toFixed(1)).replace('.', ',') + ' milliards'), `${a} : valeur ${r.md} dans le texte cité`);
    assert.equal(r.source, POIDS_CHR[a].source, `${a} : même fiche que les poids`);
  }
  // annexe 2 : les 31 autres CHR comprennent tous les CHU hors AP-HP (contenu de la catégorie, cité dans le champ)
  assert.match(normaliser(pagesDe('drees_es2026_a02')[1]), /Aujourd’hui, 31 des 32 CHR/);
  assert.match(normaliser(pagesDe('drees_es2026_a02')[1]), /sont des CHU\. Ce sont des centres de soins/);
  // composition reprise par la fiche « CHU et CHR » (0.31.2) : citation et nombres de l'extrait
  const C = COMPOSITION_CHR;
  // (texte sur deux colonnes : la citation court sur deux lignes de l'extrait)
  const pageC = normaliser(pagesDe(C.source)[C.page]);
  const { dont, ensemble } = C.valeurs;
  assert.equal(C.citation, `${dont} des ${ensemble} CHR sont des CHU`);
  assert.ok(pageC.includes(`${dont} des ${ensemble} CHR`) && pageC.includes('sont des CHU.'), 'citation de la composition');
  // éditions 2024 et 2025 de la fiche des spécialistes : chaque ligne reprise (spécialités, lignes hors champ, total),
  // avec tous les nombres imprimés, près de son intitulé (qui peut courir sur deux lignes du PDF)
  const cherche = (lignes, x, quoi) => {
    const fin = x.cols.map(v => typeof v === 'number' ? milliers(v) : v).join(' ');
    const proches = lignes.map((l, i) => (l === fin || l.endsWith(' ' + fin)) ? [lignes[i - 1], l, lignes[i + 1]] : null).filter(Boolean);
    assert.ok(proches.some(v => v.some(l => x.ligne.test(l || ''))), `${quoi} : « ${fin} » près de « ${x.libelle} »`);
  };
  for (const [source, ed] of Object.entries(SPECIALITES_EDITIONS)) {
    const lignes = pagesDe(source)[ed.page].split('\n').map(normaliser);
    for (const [id, x] of Object.entries(ed.specialites)) if (x) cherche(lignes, x, `${source} ${id}`);
    for (const x of [ed.total, ...ed.hors_champ, ...(ed.regroupee ? [ed.regroupee] : [])]) cherche(lignes, x, `${source} ${x.libelle}`);
    // les spécialités du tableau ne dépassent pas le total comparable
    for (const a of Object.keys(ed.col)) {
      const s = Object.values(ed.specialites).filter(Boolean).reduce((t, x) => t + valeurEdition(ed, x, a), 0);
      assert.ok(s < totalComparable(ed, a), `${source} ${a} : ${s}`);
    }
  }
  assert.equal(SPECIALITES_EDITIONS.drees_cns2025_f05.specialites.spec_orthopedie, null, 'chirurgie orthopédique non isolée en 2024');
  assert.deepEqual(Object.keys(SPECIALITES_EDITIONS.drees_cns2024_f05.specialites).sort(), SPECIALITES_2025.map(s => s.id).sort());
  assert.deepEqual(Object.keys(SPECIALITES_EDITIONS.drees_cns2025_f05.specialites).sort(), SPECIALITES_2025.map(s => s.id).sort());
  // fiche 12 (édition 2026) : dépenses de prévention (tableau 1) et ligne « Total médecins spécialistes » (tableau 2)
  assert.ok(l1.some(l => l === `Dépenses de prévention nd ${Object.values(PREVENTION_2026).map(milliers).join(' ')} +12,1`), 'dépenses de prévention');
  cherche(l2, { libelle: 'Total médecins spécialistes', ligne: /^Total médecins spécialistes/, cols: SPECIALISTES_2025_TOTAL.cols }, 'fiche 12 total');
  // fiche 9 (édition 2026) : rémunérations des praticiens spécialistes en clinique
  const l9 = pagesDe(CLINIQUES_SPECIALISTES_2025.source)[CLINIQUES_SPECIALISTES_2025.page].split('\n').map(normaliser);
  for (const x of CLINIQUES_SPECIALISTES_2025.lignes) cherche(l9, x, `fiche 9 ${x.libelle}`);
  // compte financier 2023 de l'AP-HP : total des produits, exercices 2023 et 2022 (euros, séparateur de milliers : espace)
  const page = pagesDe(APHP_CF.source)[APHP_CF.page];
  const ligneProduits = page.split('\n').find(l => /^5- TOTAL DES PRODUITS/.test(l));
  const euros = x => x.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  assert.ok(ligneProduits, 'ligne « 5- TOTAL DES PRODUITS »');
  assert.match(page, /Exercice : 2023\s+Exercice : 2022/, 'colonnes : 2023 puis 2022');
  assert.ok(sansEspaces(ligneProduits).endsWith(sansEspaces(euros(APHP_CF.produits[2023]) + euros(APHP_CF.produits[2022]))), 'produits 2023 puis 2022');
});

test('transcription : chiffre d’affaires des groupes de cliniques et des cliniques privées (DREES)', () => {
  // DREES, établissements de santé 2026, fiche 26, tableau 1 : recettes et part du chiffre d'affaires, 2019 à 2024
  const l26 = pagesDe(CLINIQUES_DREES.source)[CLINIQUES_DREES.page].split('\n').map(normaliser);
  assert.ok(l26.includes(`${CLINIQUES_DREES.annees.join(' ')}`), 'années du tableau 1');
  assert.ok(l26.includes(`Recettes (en millions d’euros) ${CLINIQUES_DREES.recettes.map(milliers).join(' ')}`), 'recettes');
  assert.ok(l26.includes(`Chiffre d’affaires (en % des recettes) ${CLINIQUES_DREES.part_ca.map(x => x.toFixed(1).replace('.', ',')).join(' ')}`), 'part du chiffre d’affaires');
  // groupes : le montant, tel qu'écrit, figure dans l'extrait de la page citée
  for (const g of GROUPES_CLINIQUES) {
    for (const m of g.mesures) {
      assert.ok(TITRES_GROUPES[m.source] && S[m.source] && S[m.source].date_consultation, `${g.id} ${m.annee} : source au registre`);
      const texte = lireTexte(fichierGroupe(m));
      const page = m.page ? pagesDe(m.source)[m.page] : texte;
      assert.ok(page, `${g.id} ${m.annee} : page ${m.page}`);
      assert.ok(normaliser(page).includes(normaliser(m.texte)), `${g.id} ${m.annee} : « ${m.texte} »`);
      // valeur en Md€ cohérente avec le texte (millions d'euros pour Ramsay, milliards sinon)
      const nombre = Number(m.texte.match(/^[\d ]+([.,]\d+)?/)[0].trim().replace(/ /g, '').replace(',', '.'));
      assert.ok(proche(m.valeur, g.id === 'ramsay_sante' || g.millions ? nombre / 1000 : nombre, 1e-9), `${g.id} ${m.annee} : ${m.valeur}`);
      if (g.id === 'ramsay_sante') {
        // ligne « France » du tableau par zone, et colonne de l'exercice
        const lignes = page.split('\n').map(normaliser);
        const i = lignes.findIndex(l => l === 'France' || l.startsWith('France '));
        assert.ok(i >= 0 && (lignes[i].includes(m.texte) || lignes[i + 1] === `| ${m.texte}` || lignes[i + 3] === `| ${m.texte}`), `${m.annee} : ligne France`);
        assert.ok(normaliser(page).includes(normaliser(m.colonne).replace(/^du /, '')) || normaliser(page).includes(m.colonne.slice(-15)), `${m.annee} : colonne ${m.colonne}`);
      }
    }
  }
});

test('transcription : total des produits des CHU isolés (comptes et rapports financiers, plaquette des HCL)', () => {
  const montants = l => l.match(/\d{1,3}(?: \d{3})+(?:,\d{2})?/g) || [];
  const etiquettes = l => l.trim().split(/\s{2,}/).filter(x => /^(Exercice|EXERCICE) /.test(x) || /^\d{4}$/.test(x));
  for (const c of CHU_ISOLES) {
    for (const m of c.mesures) {
      const quoi = `${c.id} ${m.annee}`;
      assert.ok(TITRES_CHU[m.source] && S[m.source] && S[m.source].date_consultation, `${quoi} : source au registre`);
      if (c.plaquette) {
        // plaquettes (HCL, Montpellier) : chaque montant figure sur la page ; la mesure est leur somme, égale au
        // total imprimé quand la plaquette en donne un
        const page = normaliser(pagesDe(m.source)[m.page]);
        assert.match(page, /Recettes|RECETTES|recettes/, `${quoi} : rubrique des recettes`);
        const nombre = x => Number(x.match(/^\d+(?: \d{3})*(?:,\d+)?/)[0].replace(/ /g, '').replace(',', '.'));
        m.textes.forEach((x, i) => {
          assert.ok(page.includes(x), `${quoi} : « ${x} »`);
          assert.equal(nombre(x), m.montants[i], `${quoi} : ${x}`);
        });
        if (m.total) {
          assert.ok(page.includes(m.total), `${quoi} : total « ${m.total} »`);
          assert.ok(proche(nombre(m.total), somme(m.montants), 1e-9), `${quoi} : total = somme des titres`);
          assert.ok(proche(montantChu(c, m) * 1000, nombre(m.total), 1e-9), `${quoi} : mesure = total imprimé`);
        }
        continue;
      }
      assert.ok(proche(montantChu(c, m), eurosChu(m.texte) / 1e9, 1e-12), quoi);
      if (m.rendu) {
        // page numérisée : valeur lue sur l'image (empreinte contrôlée avec les extraits) ; intitulé de la section s'il est extractible
        assert.ok(fs.existsSync(new URL('../' + D_CHU + m.fichier, import.meta.url)), `${quoi} : image ${m.fichier}`);
        if (m.section) assert.match(normaliser(pagesDe(m.source)[m.section.page]), /compte de résultat toutes activités confondues de 2024/, `${quoi} : intitulé de la section`);
        continue;
      }
      // ligne du total des produits : le montant, tel qu'écrit, est dans la colonne de l'exercice
      const brutes = pagesDe(m.source)[m.page].split('\n');
      const i = brutes.findIndex(l => normaliser(l).startsWith(c.ligne || LIGNE_CF));
      assert.ok(i >= 0, `${quoi} : ligne « ${c.ligne || LIGNE_CF} »`);
      const rang = montants(brutes[i]).indexOf(m.texte);
      assert.ok(rang >= 0, `${quoi} : « ${m.texte} » sur la ligne du total`);
      const entete = brutes.slice(0, i).reverse().map(etiquettes).find(e => e.length >= 2 && e.includes(m.colonne));
      assert.ok(entete, `${quoi} : en-tête « ${m.colonne} »`);
      assert.equal(entete.indexOf(m.colonne), rang, `${quoi} : colonne « ${m.colonne} »`);
    }
  }
  // les comptes financiers portent bien sur l'ensemble des activités de l'établissement
  for (const src of ['aphm_cf_2022', 'aphm_cf_2024', 'lille_cf_2021', 'lille_cf_2024', 'nice_cf_2022', 'nice_cf_2024', 'aphm_cf_2025', 'bordeaux_cf_2022', 'bordeaux_cf_2025']) {
    assert.match(normaliser(Object.values(pagesDe(src)).join(' ')), /toutes activités confondues/, src);
  }
});

test('transcription : honoraires de l’Assurance Maladie lus dans l’extrait du jeu « honoraires »', () => {
  const [entete, ...lignes] = lireTexte(AMELI.fichier).trim().split('\n').map(l => l.split(';'));
  assert.deepEqual(entete, ['annee', 'profession_sante', 'region', 'departement', 'hono_sans_depassement_totaux', 'depassements_totaux']);
  const lu = (libelle, a) => lignes.filter(l => l[0] === String(a) && l[1] === libelle && l[2] === '99' && l[3] === '999').map(l => [Number(l[4]), Number(l[5])]);
  for (const cle of ['hors_mep', 'mep', 'specialistes']) {
    for (const a of ANNEES) assert.deepEqual(lu(AMELI[cle].libelle, a), [AMELI[cle][a]], `${cle} ${a}`);
  }
  for (const x of AMELI.exclues_2025) assert.deepEqual(lu(x.libelle, 2025), [x[2025]], x.libelle);
  // les deux types de généralistes totalisent la ligne « Ensemble des médecins généralistes » (à l'euro près : arrondis de la source)
  for (const a of ANNEES) {
    const [ens] = lu('Ensemble des médecins généralistes', a);
    assert.ok(Math.abs(honorairesAmeli('hors_mep', a) + honorairesAmeli('mep', a) - (ens[0] + ens[1])) <= 2, `${a} : hors MEP + MEP`);
  }
});

test('niveau fin : parts, mesures et écarts de champ des spécialités, des généralistes et des CHR', () => {
  // montant de l'offreur avant retrait des structures d'exercice coordonné (poste entier de la DREES)
  const retMs = calculerEC().retraits.ms;
  const ms = a => ['amo', 'etat', 'amc', 'menages'].reduce((t, f) => t + C.offreurs.find(o => o.id === 'ms').financement.par_annee[a][f] + retMs[a][f], 0);
  // spécialités : la part appliquée au montant de l'offreur redonne le montant de la fiche
  const en = (o, a, cle = 'parts') => o[cle].find(p => p.annee === a);
  for (const s of SPECIALITES_2025) {
    const o = parId[s.id];
    assert.deepEqual(o.noeuds, ['ms']);
    assert.equal(o.meme_champ, true);
    assert.ok(proche(en(o, 2025).valeur * ms(2025), en(o, 2025, 'mesures').valeurs.soins_courants, 1e-5), `${s.id} : part × offreur`);
    assert.equal(en(o, 2025, 'mesures').valeurs.soins_courants, s.total / 1000);
    // 2021 à 2024 : montant de l'édition, part = poids dans le total comparable de l'édition × total de l'édition 2026 ÷ offreur
    for (const [source, ed] of Object.entries(SPECIALITES_EDITIONS)) {
      for (const a of Object.keys(ed.col).map(Number)) {
        const x = ed.specialites[s.id];
        if (!x) { assert.equal(en(o, a), undefined, `${s.id} ${a} : non isolée, pas de part`); continue; }
        assert.equal(en(o, a).source, source);
        assert.equal(en(o, a, 'mesures').valeurs.soins_courants, valeurEdition(ed, x, a) / 1000);
        const attendu = valeurEdition(ed, x, a) / totalComparable(ed, a) * SPECIALISTES_TOTAL[a] / 1000 / ms(a);
        assert.ok(proche(en(o, a).valeur, attendu, 2e-6), `${s.id} ${a} : ${en(o, a).valeur} / ${attendu}`);
      }
    }
  }
  assert.deepEqual(parId.spec_orthopedie.parts.map(p => p.annee), [2021, 2022, 2023, 2025]);
  for (const a of ANNEES) {
    const partsMs = SPECIALITES_2025.map(s => (en(parId[s.id], a) || en(parId[s.id], a - 1)).valeur).concat(en(parId.imagerie, a).valeur);
    assert.ok(somme(partsMs) > 0.8 && somme(partsMs) < 0.9, `${a} : dix spécialités et imagerie, une grande part de l’offreur, pas toute (${somme(partsMs)})`);
  }
  // raccord des éditions : 2024 retrouve exactement le total de l'édition 2026 ; 2021 à 2023, écart de 2 à 3 %
  const raccord = Object.fromEntries(ensemble('medecins_specialistes').raccord_editions.map(r => [r.annee, r.valeurs]));
  assert.equal(raccord[2024].ecart, 0);
  for (const a of [2021, 2022, 2023]) assert.ok(raccord[a].ecart > 0 && raccord[a].ecart / raccord[a].total_edition_2026 < 0.03, `${a} : ${raccord[a].ecart}`);
  // imagerie : toute la période, même source que l'offreur
  for (const a of ANNEES) {
    const p = parId.imagerie.parts.find(x => x.annee === a).valeur, m = parId.imagerie.mesures.find(x => x.annee === a).valeurs.soins_courants;
    assert.ok(proche(p * ms(a), m, 1e-5), `imagerie ${a}`);
  }
  // généralistes : deux types qui totalisent l'offreur, toutes années ; 2021 à 2023 : honoraires de l'Assurance Maladie, autre champ
  for (const a of ANNEES) {
    const s = parId.mg_hors_mep.parts.find(p => p.annee === a).valeur + parId.mg_mep.parts.find(p => p.annee === a).valeur;
    assert.ok(proche(s, 1, 2e-6), `MG ${a} : somme des parts ${s}`);
  }
  for (const id of ['mg_hors_mep', 'mg_mep']) {
    for (const p of parId[id].parts) assert.equal(p.meme_champ === false, AMELI.annees_parts.includes(p.annee), `${id} ${p.annee} : champ de la part`);
    for (const a of AMELI.annees_parts) {
      const cle = id === 'mg_mep' ? 'mep' : 'hors_mep';
      assert.equal(en(parId[id], a).source, AMELI.source);
      assert.ok(proche(en(parId[id], a).valeur, honorairesAmeli(cle, a) / (honorairesAmeli('mep', a) + honorairesAmeli('hors_mep', a)), 2e-6));
      assert.equal(en(parId[id], a, 'mesures').objet, 'honoraires_liberaux_assurance_maladie');
    }
  }
  assert.equal(parId.mg_mep.parts.length, 5);
  // rapprochement de 2025 : honoraires comparables des spécialistes et comptes de la santé à moins de 3 % près
  const r = ensemble('medecins_specialistes').rapprochement_assurance_maladie.valeurs;
  assert.ok(proche(r.honoraires_comparables, r.honoraires_specialistes - r.specialites_hors_champ, 2e-6));
  assert.ok(proche(r.drees_comparable, r.soins_cabinets_liberaux + r.remunerations_en_clinique, 2e-6));
  assert.ok(Math.abs(r.ecart / r.drees_comparable) < 0.03, `rapprochement 2025 : ${r.ecart}`);
  // AP-HP et autres CHR : poids publiés, 2021 à 2024 ; l'AP-HP détaille la catégorie CHU
  for (const id of ['aphp', 'autres_chr']) {
    assert.deepEqual(parId[id].parts.map(p => p.annee), [2021, 2022, 2023, 2024], id);
    if (id === 'autres_chr') assert.equal(parId[id].mesures.length, 0, `${id} : pas de montant en Md€ (poids publiés)`);
    assert.equal(parId[id].detail_de, 'chu');
  }
  // AP-HP : produits totaux 2022 et 2023 du compte financier, en Md€ (euros ÷ 1e9, arrondi à 6 décimales)
  assert.deepEqual(parId.aphp.mesures.map(m => [m.annee, m.valeurs.produits_totaux, m.statut, m.source]), [[2022, 9.084088, 'officiel', 'aphp_cf_2023'], [2023, 9.527216, 'officiel', 'aphp_cf_2023']]);
  assert.deepEqual(parId.aphp.principal, ['produits_totaux']);
  for (const a of [2021, 2022, 2023, 2024]) {
    const t = parId.aphp.parts.find(p => p.annee === a).valeur + parId.autres_chr.parts.find(p => p.annee === a).valeur;
    assert.ok(t > 0.38 && t < 0.40, `${a} : AP-HP et autres CHR = 38 à 40 % des recettes des hôpitaux publics (${t})`);
  }
  // écarts de champ : spécialistes (arrondi) et généralistes (révision de 2024)
  for (const e of ensemble('medecins_specialistes').ecart_champ) assert.ok(Math.abs(e.valeurs.ecart) < 5e-4, `spécialistes ${e.annee} : écart ${e.valeurs.ecart}`);
  const mg = Object.fromEntries(ensemble('medecins_generalistes').ecart_champ.map(e => [e.annee, e.valeurs]));
  assert.ok(Math.abs(mg[2025].ecart) < 5e-4, 'généralistes 2025 : écart d’arrondi');
  assert.ok(proche(mg[2024].ecart, 11.283 - 11.391249, 1e-6), 'généralistes 2024 : révision entre les éditions 2025 et 2026');
  for (const ens of ['medecins_specialistes', 'medecins_generalistes']) {
    for (const cle of ['ecart_champ', 'ecart_champ_assurance_maladie']) {
      for (const e of ensemble(ens)[cle]) assert.ok(proche(e.valeurs.ecart, e.valeurs.total_source - e.valeurs.montant_noeud, 2e-6), `${ens} ${cle} ${e.annee}`);
    }
  }
  // CHU isolés : part = montant de l'établissement ÷ recettes totales des hôpitaux publics (DREES, même édition que les poids)
  for (const c of CHU_ISOLES) {
    const o = parId[c.id];
    assert.equal(o.type, 'etablissement');
    assert.deepEqual(o.noeuds, ['chu_chr']);
    assert.equal(o.detail_de, 'autres_chr', `${c.id} : détail des autres CHR, hors de la somme du nœud`);
    assert.ok(!o.meme_champ, `${c.id} : autre champ que la CSBM`);
    for (const m of c.mesures) assert.ok(proche(Object.values(en(o, m.annee, 'mesures').valeurs)[0], montantChu(c, m), 1e-6), `${c.id} ${m.annee} : montant`);
    for (const p of o.parts) {
      assert.ok(RECETTES_EPS[p.annee], `${c.id} ${p.annee} : pas de part sans recettes publiées`);
      assert.ok(proche(p.valeur, montantChu(c, c.mesures.find(m => m.annee === p.annee)) / RECETTES_EPS[p.annee].md, 2e-6), `${c.id} ${p.annee} : part`);
    }
  }
  for (const a of Object.keys(RECETTES_EPS).map(Number)) {
    const t = somme(CHU_ISOLES.map(c => (en(parId[c.id], a) || { valeur: 0 }).valeur));
    assert.ok(t > 0.04 && t < POIDS_CHR[a].autres / 100, `${a} : les CHU isolés pèsent moins que l’ensemble des autres CHR (${t})`);
  }
  // groupes de cliniques : part = chiffre d'affaires France ÷ chiffre d'affaires des cliniques privées (DREES), 2021 à 2024
  for (const g of GROUPES_CLINIQUES) {
    const o = parId[g.id];
    assert.equal(o.type, 'groupe_etablissements');
    assert.deepEqual(o.noeuds, ['cliniques']);
    assert.ok(!o.meme_champ, `${g.id} : autre champ que la CSBM`);
    for (const p of o.parts) assert.ok(proche(p.valeur, Object.values(en(o, p.annee, 'mesures').valeurs)[0] / (caCliniques(p.annee) / 1000), 2e-6), `${g.id} ${p.annee}`);
    assert.ok(o.parts.every(p => p.annee <= 2024), `${g.id} : pas de part sans dénominateur publié`);
  }
  for (const a of [2021, 2022, 2023, 2024]) {
    const t = somme(GROUPES_CLINIQUES.map(g => (en(parId[g.id], a) || { valeur: 0 }).valeur));
    assert.ok(t > 0.3 && t < 0.5, `${a} : les groupes isolés font 30 à 50 % du chiffre d’affaires des cliniques (${t})`);
  }
  const gc = ensemble('groupes_cliniques');
  for (const e of gc.ecart_champ) assert.ok(e.valeurs.ecart < 0 && proche(e.valeurs.ecart, e.valeurs.total_source - e.valeurs.montant_noeud, 2e-6), `cliniques ${e.annee}`);
  // les groupes de consommation.json sont ceux que l'import produit
  const g = groupesFins();
  for (const id of Object.keys(g)) assert.deepEqual(C.detail_offreurs.find(x => x.offreur === id), g[id], `groupe ${id} : relancer node outils/importer-organismes.mjs --ecrire`);
  // chaque membre renvoie à un organisme rattaché à l'offreur
  for (const id of Object.keys(g)) for (const m of g[id].membres) assert.ok(parId[m.organisme] && parId[m.organisme].noeuds.includes(id), `${id} : ${m.id}`);
});

test('extraits conservés : empreintes SHA-256 conformes aux LISEZMOI', () => {
  for (const [dossier, lisezmoi] of [['sources/ccss', 'sources/ccss/LISEZMOI.md'], ['sources/atih', 'sources/atih/LISEZMOI.md'], ['sources/ccomptes', 'sources/ccomptes/LISEZMOI.md'], ['sources/drees-fiches', 'sources/drees-fiches/LISEZMOI.md'], ['sources/aphp', 'sources/aphp/LISEZMOI.md'], ['sources/assurance-maladie-honoraires', 'sources/assurance-maladie-honoraires/LISEZMOI.md'], ['sources/groupes-cliniques', 'sources/groupes-cliniques/LISEZMOI.md'], ['sources/chu', 'sources/chu/LISEZMOI.md']]) {
    const texte = lireTexte(lisezmoi);
    const fichiers = Object.entries(EXTRAITS).map(([, f]) => f).filter(f => f.startsWith(dossier));
    for (const f of fichiers) {
      const nom = f.split('/').pop();
      const h = crypto.createHash('sha256').update(lireTexte(f)).digest('hex');
      assert.ok(texte.includes(nom), `${lisezmoi} : ${nom} non décrit`);
      assert.ok(texte.includes(h), `${lisezmoi} : empreinte de ${nom} (${h})`);
    }
  }  // pages numérisées des CHU, conservées en image
  const lz = lireTexte('sources/chu/LISEZMOI.md');
  for (const m of CHU_ISOLES.flatMap(c => c.mesures).filter(m => m.rendu)) {
    const h = crypto.createHash('sha256').update(fs.readFileSync(new URL('../' + D_CHU + m.fichier, import.meta.url))).digest('hex');
    assert.ok(lz.includes(m.fichier) && lz.includes(h), `sources/chu/LISEZMOI.md : empreinte de ${m.fichier} (${h})`);
  }
});

// ---------------------------------------------------------------------------
// Poids des hôpitaux publics, AME, comptes des organismes complémentaires.
// ---------------------------------------------------------------------------

test('poids des hôpitaux publics : trois groupes ATIH, fourchettes, conservation', () => {
  const poids = poidsHopitaux();
  const offreurs = C.offreurs.filter(o => o.drees && o.drees.poids);
  assert.deepEqual(offreurs.map(o => o.id), ['chu_chr', 'ch', 'espic']);
  assert.ok(proche(Object.values(poids).reduce((t, p) => t + p.valeur, 0), 1, 1e-5));
  for (const o of offreurs) {
    const p = o.drees.poids;
    assert.deepEqual(p, poids[o.id], `${o.id} : poids servis = poids recalculés (node outils/importer-organismes.mjs --ecrire)`);
    assert.equal(p.unite, 'part');
    // part d'un autre champ (produits ATIH) appliquée au poste de la CSBM : estimation
    assert.equal(p.statut, 'estime');
    assert.notEqual(p.source, 'prototype', `${o.id} : plus de poids sans source`);
    assert.ok(p.fourchette[0] <= p.valeur && p.valeur <= p.fourchette[1], `${o.id} : fourchette`);
    assert.match(p.methode, /champ/);
    // une seule composante : la part du groupe, calculée à partir des produits ATIH ; plus de partage du prototype
    assert.equal(p.composantes.length, 1);
    const [groupe] = p.composantes;
    assert.equal(groupe.statut, 'calcule');
    assert.equal(groupe.source, 'atih_cf_2022');
    assert.equal(groupe.date_controle, DATE_JOUR);
  }
  // les groupes sont ceux des parts ATIH 2022
  const g = partsGroupes(2022);
  assert.ok(proche(poids.chu_chr.valeur, g.chu, 2e-6));
  assert.ok(proche(poids.ch.valeur, g.ch, 2e-6));
  assert.ok(proche(poids.espic.valeur, g.espic, 2e-6));
  assert.deepEqual([g.chu, g.ch, g.espic].map(x => Math.round(x * 1000) / 10), [35.9, 49.6, 14.5]);
  // la fourchette d'un groupe couvre 2021 et 2022
  const g21 = partsGroupes(2021);
  for (const [id, k] of [['chu_chr', 'chu'], ['ch', 'ch'], ['espic', 'espic']]) assert.ok(poids[id].fourchette[0] - 1e-6 <= g21[k] && g21[k] <= poids[id].fourchette[1] + 1e-6, id);
  // les totaux du poste p11000 par année et par financeur ne changent pas : somme des offreurs = poste de la DREES
  for (const a of ANNEES) for (const [code, fin] of [['f110', 'amo'], ['f120', 'etat'], ['f200', 'amc'], ['f300', 'menages']]) {
    const somme = offreurs.reduce((t, o) => t + o.financement.par_annee[a][fin], 0);
    assert.ok(proche(somme, table[a].p11000.montants[code], 1e-9), `${a} ${code}`);
  }
});

const DATE_JOUR = '2026-12-06';

test('AME : crédits exécutés du programme 183, repris de la note de la Cour des comptes', () => {
  const ame = parId.etat_ame;
  assert.equal(ame.absence, undefined);
  const m = ame.mesures[0].par_annee;
  for (const a of ANNEES) {
    assert.equal(m[a].total_ame, AME[a].total / 1000);
    assert.ok(m[a].droit_commun + m[a].soins_urgents <= m[a].total_ame + 1e-9, `${a} : composantes ≤ total`);
  }
  const page = pagesDe('ccomptes_neb_2025_sante')[37];
  for (const a of ANNEES) {
    for (const v of [AME[a].droit_commun, AME[a].total]) {
      const texte = String(v).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
      assert.ok(page.includes(texte) || page.includes(String(v).replace('.', ',')) || page.includes(String(v)), `AME ${a} : ${v}`);
    }
  }
  assert.match(ame.champ, /crédits exécutés/);
  assert.ok(ame.ecart_champ.par_annee[2024].ecart < 0, 'AME inférieure à la CSBM des administrations publiques');
});

test('comptes des organismes complémentaires : extrait DREES, identités comptables, familles et ensemble', () => {
  const h = crypto.createHash('sha256').update(lireTexte(EXTRAIT_OC)).digest('hex');
  assert.ok(lireTexte('sources/drees-oc/LISEZMOI.md').includes(h), 'empreinte de l’extrait');
  const oc = lireOc();
  assert.deepEqual(Object.keys(oc).map(Number), ANNEES_OC);
  const noms = Object.values(NOMS_OC).filter(n => n !== 'Ensemble');
  const ens = O.ensembles.find(e => e.id === 'complementaires');
  for (const a of ANNEES_OC) {
    // identités comptables de la source, à 2 M€ près (arrondis)
    for (const nom of Object.values(NOMS_OC)) for (const c of ['Ensemble', 'Individuel', 'Collectif']) {
      const t = oc[a][nom][c];
      assert.ok(Math.abs(t['1'] - t['1.1'] - t['1.2']) <= 2, `${a} ${nom} ${c} : produits`);
      assert.ok(Math.abs(t['2'] - ['2.1', '2.2', '2.3', '2.4', '2.5'].reduce((x, k) => x + t[k], 0)) <= 2, `${a} ${nom} ${c} : charges`);
      assert.ok(Math.abs(t['1'] - t['2'] - t['3']) <= 2, `${a} ${nom} ${c} : résultat`);
    }
    // les trois familles totalisent l'ensemble (prestations et cotisations), à 3 M€ près
    for (const k of ['1.1', '2.1']) assert.ok(Math.abs(noms.reduce((x, n) => x + oc[a][n].Ensemble[k], 0) - oc[a].Ensemble.Ensemble[k]) <= 3, `${a} ${k}`);
    // individuel + collectif = ensemble
    for (const n of noms) assert.ok(Math.abs(oc[a][n].Individuel['2.1'] + oc[a][n].Collectif['2.1'] - oc[a][n].Ensemble['2.1']) <= 2, `${a} ${n}`);
    // données servies = extrait
    for (const f of FAMILLES_AMC) {
      const c = parId[f.id].comptes_oc[0].par_annee[a];
      assert.equal(c.prestations, oc[a][NOMS_OC[f.id]].Ensemble['2.1'] / 1000);
      assert.equal(c.cotisations, oc[a][NOMS_OC[f.id]].Ensemble['1.1'] / 1000);
      const e = parId[f.id].ecart_champ.par_annee[a];
      assert.ok(proche(e.ecart, e.total_source - e.montant_noeud, 2e-6));
    }
    const e = ens.ecart_champ_prestations_oc.par_annee[a];
    assert.ok(e.ecart > 0 && e.ecart < 8, `${a} : écart de champ des prestations ${e.ecart}`);
  }
  assert.equal(parId.mutuelles.comptes_oc[0].par_annee[2025], undefined, 'pas de 2025 inventé');
});
