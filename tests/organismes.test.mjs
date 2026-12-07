// Lecture par organisme (lot 5) : schéma des enregistrements, références
// croisées, sommes de parts, cohérence avec les agrégats et transcription des
// valeurs lues dans les extraits conservés dans sources/.

import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { lireJson, lireTexte } from './aides.mjs';
import { listerEnregistrements } from '../src/donnees.js';
import { STATUTS } from '../src/statut.js';
import { lireExtrait } from '../outils/importer-drees.mjs';
import {
  construire, poidsHopitaux, partsGroupes, POIDS_PROTOTYPE, lireOc, EXTRAIT_OC, ANNEES_OC, NOMS_OC, AME, ANNEES, EDITIONS, BRANCHE, CNAM, REGIMES, TOTAUX_REGIMES, DOTATIONS, INVALIDITE, TOTAL_INVALIDITE,
  AUTONOMIE, ATIH, CATEGORIES_ATIH, FAMILLES_AMC, POSTES_AMC,
  SPECIALITES_2025, SPECIALISTES_TOTAL, PAGES_F12, GENERALISTES, POIDS_CHR, groupesFins, FICHES, APHP_CF,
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

test('schéma : chaque enregistrement chiffré porte valeur, unité, année, statut, source, référence et date de contrôle', () => {
  assert.ok(enregistrements.length > 250, `${enregistrements.length} enregistrements`);
  for (const { chemin, enr } of enregistrements) {
    const valeurs = 'valeur' in enr ? [enr.valeur] : 'valeurs' in enr ? Object.values(enr.valeurs)
      : 'par_annee' in enr ? Object.values(enr.par_annee).flatMap(o => Object.values(o)) : null;
    assert.ok(valeurs && valeurs.length, `${chemin} : ni valeur, ni valeurs, ni série par année`);
    for (const v of valeurs) assert.ok(typeof v === 'number' && Number.isFinite(v), `${chemin} : valeur non numérique`);
    assert.ok(['Md€', 'part'].includes(enr.unite), `${chemin} : unité`);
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
      assert.equal(S[enr.source].date_consultation, enr.date_controle, `${chemin} : date de consultation de la source`);
    }
    if (enr.statut === 'estime') assert.equal(enr.date_controle, null, `${chemin} : une estimation n’est pas contrôlée dans une source`);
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
  const types = new Set(['regime', 'caisse', 'famille_complementaires', 'categorie_etablissements', 'etablissement', 'specialite']);
  for (const o of O.organismes) {
    assert.ok(types.has(o.type), `${o.id} : type`);
    assert.ok(o.libelle && o.court && o.champ.length > 40, `${o.id} : libellés et champ en clair`);
    assert.ok(Array.isArray(o.noeuds) && o.noeuds.length, `${o.id} : nœuds`);
    for (const n of o.noeuds) assert.ok(financeurs.has(n) || offreurs.has(n), `${o.id} : nœud inconnu ${n}`);
    if (o.noeud_detail) assert.ok(detail.has(o.noeud_detail), `${o.id} : financeur détaillé inconnu`);
    if (o.type === 'regime' || o.type === 'caisse') assert.ok(o.noeuds.every(n => financeurs.has(n)), `${o.id} : un régime ou une caisse se rattache à un financeur`);
    if (['categorie_etablissements', 'etablissement', 'specialite'].includes(o.type)) assert.ok(o.noeuds.every(n => offreurs.has(n)), `${o.id} : une catégorie ou une spécialité se rattache à un offreur`);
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
  for (const [nom, enr] of [['poids avant', h.poids_avant], ['poids appliqués', h.poids_appliques]]) {
    assert.ok(proche(Object.values(enr.valeurs).reduce((t, v) => t + v, 0), 1, 1e-5), nom);
  }
  // les poids appliqués portent sur les trois offreurs du secteur hospitalier public ; les poids
  // d'avant le lot 5 gardent les cinq offreurs du prototype (aphp et autres_pub retirés en 0.9.0)
  const ids = C.offreurs.filter(o => o.drees.poids).map(o => o.id).sort();
  assert.deepEqual(ids, ['ch', 'chu_chr', 'espic']);
  assert.deepEqual(Object.keys(h.poids_avant.valeurs).sort(), Object.keys(POIDS_PROTOTYPE).sort());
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
    assert.ok(proche(e.valeurs.ecart, e.valeurs.total_source - e.valeurs.montant_noeud, 2e-6));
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
  atih_cf_2020: 'sources/atih/atih-cf-2020-extrait.txt', atih_cf_2021: 'sources/atih/atih-cf-2021-extrait.txt', atih_cf_2022: 'sources/atih/atih-cf-2022-extrait.txt',
  ...Object.fromEntries(Object.entries(FICHES).map(([id, f]) => [id, f.fichier])),
  [APHP_CF.source]: APHP_CF.fichier,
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
  // compte financier 2023 de l'AP-HP : total des produits, exercices 2023 et 2022 (euros, séparateur de milliers : espace)
  const page = pagesDe(APHP_CF.source)[APHP_CF.page];
  const ligneProduits = page.split('\n').find(l => /^5- TOTAL DES PRODUITS/.test(l));
  const euros = x => x.toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  assert.ok(ligneProduits, 'ligne « 5- TOTAL DES PRODUITS »');
  assert.match(page, /Exercice : 2023\s+Exercice : 2022/, 'colonnes : 2023 puis 2022');
  assert.ok(sansEspaces(ligneProduits).endsWith(sansEspaces(euros(APHP_CF.produits[2023]) + euros(APHP_CF.produits[2022]))), 'produits 2023 puis 2022');
});

test('niveau fin : parts, mesures et écarts de champ des spécialités, des généralistes et des CHR', () => {
  const ms = a => ['amo', 'etat', 'amc', 'menages'].reduce((t, f) => t + C.offreurs.find(o => o.id === 'ms').financement.par_annee[a][f], 0);
  // spécialités : la part appliquée au montant de l'offreur redonne le montant de la fiche
  for (const s of SPECIALITES_2025) {
    const o = parId[s.id];
    assert.deepEqual(o.noeuds, ['ms']);
    assert.equal(o.meme_champ, true);
    assert.equal(o.parts.length, 1);
    assert.equal(o.parts[0].annee, 2025);
    assert.ok(proche(o.parts[0].valeur * ms(2025), o.mesures[0].valeurs.soins_courants, 1e-5), `${s.id} : part × offreur`);
    assert.equal(o.mesures[0].valeurs.soins_courants, s.total / 1000);
  }
  const partsMs = SPECIALITES_2025.map(s => parId[s.id].parts[0].valeur).concat(parId.imagerie.parts.find(p => p.annee === 2025).valeur);
  assert.ok(somme(partsMs) > 0.8 && somme(partsMs) < 1, 'dix spécialités et imagerie : une grande part de l’offreur, pas toute');
  // imagerie : toute la période, même source que l'offreur
  for (const a of ANNEES) {
    const p = parId.imagerie.parts.find(x => x.annee === a).valeur, m = parId.imagerie.mesures.find(x => x.annee === a).valeurs.soins_courants;
    assert.ok(proche(p * ms(a), m, 1e-5), `imagerie ${a}`);
  }
  // généralistes : deux types qui totalisent l'offreur, 2024 et 2025
  for (const a of [2024, 2025]) {
    const s = parId.mg_hors_mep.parts.find(p => p.annee === a).valeur + parId.mg_mep.parts.find(p => p.annee === a).valeur;
    assert.ok(proche(s, 1, 2e-6), `MG ${a} : somme des parts ${s}`);
  }
  assert.equal(parId.mg_mep.parts.length, 2);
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
  for (const e of [...ensemble('medecins_specialistes').ecart_champ, ...ensemble('medecins_generalistes').ecart_champ]) assert.ok(proche(e.valeurs.ecart, e.valeurs.total_source - e.valeurs.montant_noeud, 2e-6));
  // les groupes de consommation.json sont ceux que l'import produit
  const g = groupesFins();
  for (const id of Object.keys(g)) assert.deepEqual(C.detail_offreurs.find(x => x.offreur === id), g[id], `groupe ${id} : relancer node outils/importer-organismes.mjs --ecrire`);
  // chaque membre renvoie à un organisme rattaché à l'offreur
  for (const id of Object.keys(g)) for (const m of g[id].membres) assert.ok(parId[m.organisme] && parId[m.organisme].noeuds.includes(id), `${id} : ${m.id}`);
});

test('extraits conservés : empreintes SHA-256 conformes aux LISEZMOI', () => {
  for (const [dossier, lisezmoi] of [['sources/ccss', 'sources/ccss/LISEZMOI.md'], ['sources/atih', 'sources/atih/LISEZMOI.md'], ['sources/ccomptes', 'sources/ccomptes/LISEZMOI.md'], ['sources/drees-fiches', 'sources/drees-fiches/LISEZMOI.md'], ['sources/aphp', 'sources/aphp/LISEZMOI.md']]) {
    const texte = lireTexte(lisezmoi);
    const fichiers = Object.entries(EXTRAITS).map(([, f]) => f).filter(f => f.startsWith(dossier));
    for (const f of fichiers) {
      const nom = f.split('/').pop();
      const h = crypto.createHash('sha256').update(lireTexte(f)).digest('hex');
      assert.ok(texte.includes(nom), `${lisezmoi} : ${nom} non décrit`);
      assert.ok(texte.includes(h), `${lisezmoi} : empreinte de ${nom} (${h})`);
    }
  }
});

// ---------------------------------------------------------------------------
// Poids des hôpitaux publics, AME, comptes des organismes complémentaires.
// ---------------------------------------------------------------------------

test('poids des hôpitaux publics : trois groupes ATIH, fourchettes, conservation', () => {
  const poids = poidsHopitaux();
  const offreurs = C.offreurs.filter(o => o.drees.poids);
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
