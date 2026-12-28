// Emploi de l'argent, une structure par année (version 0.92) : extraits d'Ésane et transcriptions de la DREES et
// de l'IGAS-IGF, données servies identiques au calcul, profils complets chaque année, 2025 repris de 2024.

import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { chargerTout, lireTexte, ANNEES } from './aides.mjs';
import { calculerProfils, lireEsane, ANNEES_PROFILS, ANNEES_STRUCTURE, CNS_PUBLIC_2024, CNS_PRIVE, CLINIQUES, ACHATS_EPS, TAXES_EPS, CHARGES_EPS, cotisationsPubliques, clesAutresAchats, effectifsPublics, partsPubliques } from '../outils/profils-emploi.mjs';
import { SOINS_HOSPITALIERS_PUBLICS, partsParAnnee } from '../outils/importer-organismes.mjs';
import { detaillerProfil, profilAnnee, blocsAnnee } from '../src/modele.js';

const { donnees, modele } = await chargerTout();
const E = donnees.emploi, LISEZMOI = lireTexte('sources/insee/LISEZMOI.md');
const somme = o => Object.values(o).reduce((s, x) => s + x, 0);

test('extraits d’Ésane : empreintes au LISEZMOI, source de chaque année au registre, identités comptables', () => {
  for (const a of ANNEES_PROFILS) {
    for (const nom of ['caracteristiques', 'cr-groupes']) {
      const h = crypto.createHash('sha256').update(lireTexte(`sources/insee/esane-${a}-${nom}-extrait.csv`)).digest('hex');
      assert.ok(LISEZMOI.includes(h), `${a} ${nom}`);
    }
    assert.ok(donnees.sources.sources[`insee_esane_${a}`], `source de ${a}`);
    const { ESANE, GROUPES } = lireEsane(a);
    assert.equal(Object.keys(ESANE).length, 11); assert.deepEqual(Object.keys(GROUPES).sort(), ['464', '477', '861', '862', '869']);
    for (const [c, x] of Object.entries(ESANE)) assert.ok(x.CA > x.VA && x.VA > x.FP && x.ETP > 1000, `${a} ${c}`);
    // le groupe 861 n'a qu'une sous-classe, 8610Z : même chiffre d'affaires dans les deux fichiers
    assert.ok(Math.abs(GROUPES['861'].CA - ESANE['8610Z'].CA) < 0.01, `${a} : 861 et 8610Z`);
  }
});

test('transcriptions : comptes de la santé, cliniques et hôpitaux publics (extraits de la DREES et de l’IGAS-IGF)', () => {
  const nombres = l => [...l.matchAll(/-?\d+(?:,\d)?/g)].map(m => Number(m[0].replace(',', '.')));
  const ligne = (f, motif) => { const l = lireTexte(f).split('\n').find(x => motif.test(x)); assert.ok(l, `${f} : ${motif}`); return nombres(l); };
  const F24 = 'sources/drees-fiches/es-2026-fiche24-extrait.txt', F26 = 'sources/drees-fiches/es-2026-fiche26-extrait.txt';
  const LIB = { remu_medical: /Rémunérations du personnel médical/, remu_non_medical: /Rémunérations du personnel non médical/, services_sante: /^\s*Services de santé\s/, biens_medicaux: /Achats de biens médicaux/, energie: /Énergie, chauffage/, autres_achats: /Autres achats de biens/, ccf: /Consommation de capital fixe/, impots_autres: /Impôts nets de subventions/ };
  for (const [k, [part, e24, e23, e22]] of Object.entries(CNS_PUBLIC_2024)) assert.deepEqual(ligne(F24, LIB[k]), [e22, e23, e24, part], k);
  const prive = m => lireTexte(F24).split('\n').find(x => m.test(x)).replace(/(\d) (\d{3},)/g, '$1$2');
  const an = [2021, 2022, 2023, 2024];
  assert.deepEqual(nombres(prive(/Honoraires des praticiens/)).slice(0, 4), an.map(a => CNS_PRIVE[a].honoraires));
  assert.deepEqual(nombres(prive(/^\s*Secteur privé\s+\d/)).slice(0, 4), an.map(a => CNS_PRIVE[a].total));
  const CLIN = { achats_consommes: /achats consommés/, autres_achats_charges_externes: /autres achats et charges externes/, salaires_bruts: /salaires bruts/, cotisations_sociales: /cotisations sociales/, impots_taxes: /impôts, taxes et versements/, charges_financieres: /charges financières/, charges_exceptionnelles: /charges exceptionnelles/, participation: /Participation des salariés/, impots_benefices: /Impôts sur les bénéfices/, resultat_net: /Résultat net/ };
  for (const [k, m] of Object.entries(CLIN)) { const v = ligne(F26, m).map(Math.abs); for (const [a, i] of [[2021, 2], [2022, 3], [2024, 5]]) assert.equal(CLINIQUES[a][k], v[i], `${k} ${a}`); }
  const T = lireTexte('sources/igas/igas-igf-2025-hopitaux-extrait.txt');
  for (const x of [8185, 4473, 1063, 3366, 1540, 86338]) assert.ok(T.includes(x.toLocaleString('fr-FR').replace(/\s/g, ' ')), `IGAS-IGF 2021 : ${x}`);
  assert.equal(ACHATS_EPS[2022].c6021, (8185 + 9534) / 2); assert.equal(TAXES_EPS[2024], TAXES_EPS[2023]);
  for (const a of ANNEES_PROFILS) assert.ok(Math.abs(somme(partsPubliques(a)) - 1) < 1e-12);
});

test('données servies identiques au calcul ; année de référence sans changement de forme', () => {
  const { blocs, profils } = calculerProfils();
  assert.deepEqual(E.profils, JSON.parse(JSON.stringify(profils)));
  assert.deepEqual(E.blocs, JSON.parse(JSON.stringify(blocs)));
  assert.deepEqual(E.annees_structure, Object.fromEntries(Object.entries(ANNEES_STRUCTURE).map(([y, a]) => [y, String(a)])));
  assert.deepEqual(Object.keys(E.annees_structure), ANNEES.map(String));
});

test('chaque profil totalise 100 % chaque année, sans part négative ; fourchettes autour de la valeur', () => {
  for (const a of ANNEES_PROFILS) {
    const profils = Object.fromEntries(E.profils.map(p => [p.id, profilAnnee(p, a)]));
    for (const p of Object.values(profils)) {
      const d = detaillerProfil(p, E.blocs, profils);
      assert.ok(Math.abs(Object.values(d).reduce((t, x) => t + x.part, 0) - 1) < 2e-6, `${p.id} ${a}`);
      for (const [k, x] of Object.entries(d)) assert.ok(x.part >= 0 && x.bas <= x.part + 1e-6 && x.haut >= x.part - 1e-6, `${p.id} ${a} ${k} : ${JSON.stringify(x)}`);
      for (const c of p.composantes) if (c.source) assert.ok(donnees.sources.sources[c.source], c.source);
    }
  }
});

test('diagramme : 2025 a la structure de 2024, 2021 montre la crise (laboratoires, pharmacies), total conservé', () => {
  const part = (y, off, dest) => { const g = modele.buildGraph(y, { perimetre: 'csbm', detailOff: true, detailDest: true }), l = g.links.find(x => x.a === off && x.b === dest); return l ? l.value / g.nodes[off].value : 0; };
  for (const [o, d] of [['mg', 'rev_mg'], ['pharmacies', 'rev_pharma'], ['transports', 'sal_prive']]) assert.ok(Math.abs(part(2025, o, d) - part(2024, o, d)) < 1e-9, o);
  assert.ok(part(2021, 'labos', 'rev_biologistes') > 0.25 && part(2023, 'labos', 'rev_biologistes') === 0);
  assert.ok(part(2021, 'pharmacies', 'rev_pharma') > part(2024, 'pharmacies', 'rev_pharma') + 0.03);
  for (const y of ANNEES) {
    const g = modele.buildGraph(y, { perimetre: 'csbm' }), v = k => Object.values(g.nodes).filter(n => n.kind === k).reduce((t, n) => t + n.value, 0);
    assert.ok(Math.abs(v('dest') - v('financeur')) < 0.02, `${y} : ${v('dest')} contre ${v('financeur')}`);
  }
  // sources de la fiche : celles de l'année affichée
  assert.ok(modele.sourcesEmploi('mg', 2021).includes('insee_esane_2021') && modele.sourcesEmploi('mg', 2025).includes('insee_esane_2024'));
});

test('hôpitaux publics (version 0.93) : charges réelles du rapport IGAS-IGF, taux de cotisations et partage des autres achats', () => {
  const T = lireTexte('sources/igas/igas-igf-2025-hopitaux-extrait.txt').split('\n'), n = s => +s.replace(/\s/g, '');
  // deux premières colonnes de montants après 2019 : 2021 et 2023
  const compte = (motif, decalage = 0) => { const i = T.findIndex(l => motif.test(l)); assert.ok(i >= 0, String(motif)); const v = T[i + decalage].split(/\s{2,}/).filter(x => /^-?\d{1,3}(?: \d{3})*$/.test(x)).map(n); assert.ok(v.length >= 3, `${motif} : ${T[i + decalage]}`); return { 2021: v[1], 2023: v[2] }; };
  const c = { x641: compte(/^641 /), x6411: compte(/^6411 /), x6413: compte(/^6413 /), x6415: compte(/^6415 /), x642: compte(/^642 /), x6421: compte(/^6421 /), x6422: compte(/^6422 /), x6423: compte(/^6423 /, 1), x6425: compte(/^6425 /),
    x6451: compte(/^6451 /, 1), x6452: compte(/^6452 /), x6471: compte(/^6471 /), x6472: compte(/^6472 /), x6131: compte(/^6131 /), x6151: compte(/^6151 /), x602: compte(/^602 /), x606: compte(/^606 /), x61: compte(/^61 /), x62: compte(/^62 /) };
  for (const a of [2021, 2023]) {
    const C = CHARGES_EPS[a], s = (...k) => k.reduce((t, x) => t + c['x' + x][a], 0);
    assert.deepEqual(C, { sal_nm: s(641, 6411, 6413, 6415), sal_m: s(642, 6421, 6422, 6423, 6425), secu_nm: s(6451), secu_m: s(6452), autres_nm: s(6471), autres_m: s(6472), c6131: s(6131), c6151: s(6151), c602: s(602), c606: s(606), c61: s(61), c62: s(62) }, String(a));
  }
  for (const a of ANNEES_PROFILS) {
    const t = cotisationsPubliques(a);
    for (const [v, bas, haut] of [t.medical, t.nonMedical]) assert.ok(bas <= v && v <= haut && v > 0.2 && haut < 0.3, `${a} : ${v}`);
    const k = clesAutresAchats(a); assert.ok(Math.abs(somme(k) - 1) < 1e-9 && Object.values(k).every(x => x > 0.05), String(a));
  }
});

test('métiers et ESPIC (version 0.93) : une clé par année, dans le diagramme ; part publiée du privé non lucratif', () => {
  // effectifs hospitaliers : séries longues identiques à la fiche 07 en 2023
  const serie = lireTexte('sources/drees-professions/effectifs-salaries-hospitaliers-2019-2024.csv').split(/\r?\n/).find(l => l.startsWith('Secteur Public;Infirmiers;')).split(';');
  assert.equal(effectifsPublics(2023).infirmiers, Math.round(+serie[6])); assert.equal(effectifsPublics(2024).infirmiers, Math.round(+serie[7]));
  for (const [k, b] of [...Object.entries(E.blocs), ...Object.entries(donnees.professions.cles)]) {
    assert.deepEqual(Object.keys(b.autres_annees), ['2021', '2022', '2024'], k);
    for (const x of Object.values(b.autres_annees)) { assert.ok(Math.abs(somme(x.valeurs) - 1) < 2e-6, k); assert.deepEqual(Object.keys(x.valeurs), Object.keys(b.valeurs), k); assert.notDeepEqual(x.valeurs, b.valeurs, k); }
  }
  assert.deepEqual(blocsAnnee(E.blocs, 2021).salaires_hospitaliers_medicaux.valeurs, E.blocs.salaires_hospitaliers_medicaux.autres_annees[2021].valeurs);
  const officines = a => { const g = modele.buildGraph(a, { perimetre: 'professions', detailMetiers: true, detailOff: true }); return g; };
  assert.ok(officines(2021).nodes, 'graphe des métiers en 2021');
  // comptes de la santé 2026, fiche 08, tableau 1 ; montant du bloc = part publiée × soins hospitaliers publics
  const S = SOINS_HOSPITALIERS_PUBLICS, X = lireTexte('sources/drees-fiches/cns-2026-ouvrage-remunerations-extrait.txt');
  const suite = l => new RegExp(l.map(v => v.toLocaleString('fr-FR').replace(/\s/g, ' ').replace('−', '-')).join('\\s+'));
  for (const k of ['publics', 'non_lucratif', 'armees', 'remises', 'ensemble']) assert.match(X, suite(S[k]), k);
  S.annees.forEach((a, i) => {
    assert.ok(Math.abs(S.publics[i] + S.non_lucratif[i] + S.armees[i] + S.remises[i] - S.ensemble[i]) <= 2, String(a));
    const o = id => somme(donnees.consommation.offreurs.find(x => x.id === id).financement.par_annee[a]), total = o('chu_chr') + o('ch') + o('espic');
    assert.ok(Math.abs(total - S.ensemble[i] / 1000) < 2e-3, `${a} : ${total}`);
    assert.ok(Math.abs(o('espic') / total - partsParAnnee('espic')[a]) < 1e-5, `${a} : ESPIC`);
  });
});
