// Emploi de l'argent, une structure par année (version 0.92) : extraits d'Ésane et transcriptions de la DREES et
// de l'IGAS-IGF, données servies identiques au calcul, profils complets chaque année, 2025 repris de 2024.

import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { chargerTout, lireTexte, ANNEES } from './aides.mjs';
import { calculerProfils, lireEsane, ANNEES_PROFILS, ANNEES_STRUCTURE, CNS_PUBLIC_2024, CNS_PRIVE, CLINIQUES, ACHATS_EPS, TAXES_EPS, partsPubliques } from '../outils/profils-emploi.mjs';
import { detaillerProfil, profilAnnee } from '../src/modele.js';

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
