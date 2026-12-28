// Transcription des agrégats hors DREES (version 0.47.2) : ONDAM réalisé, sous-objectifs,
// taux d'évolution officiel et indemnités journalières (rapports de la Commission des
// comptes de la sécurité sociale), PIB et population (Insee). Chaque valeur de
// data/agregats.json et data/perspective.json doit se lire dans l'extrait conservé
// dans sources/, dont l'empreinte est celle du LISEZMOI.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { chargerTout, lireJson, RACINE } from './aides.mjs';

const A = lireJson('data/agregats.json');
const P = lireJson('data/perspective.json');
const lire = rel => fs.readFileSync(path.join(RACINE, rel), 'utf8');
const empreinte = rel => crypto.createHash('sha256').update(fs.readFileSync(path.join(RACINE, rel))).digest('hex');
// format des tableaux : virgule décimale, espace des milliers
const md = v => v.toFixed(1).replace('.', ',');
const meur = v => Math.round(v * 1000).toLocaleString('fr-FR').replace(/\s/g, ' ');
const pct = v => (v * 100).toFixed(1).replace('.', ',') + '%';

const EXTRAITS = {
  2021: { ondam: 'sources/ccss/ccss-2022-09-ondam-extrait.txt', ij: 'sources/ccss/ccss-2023-05-ij-extrait.txt' },
  2022: { ondam: 'sources/ccss/ccss-2023-09-ondam-extrait.txt', ij: 'sources/ccss/ccss-2023-05-ij-extrait.txt' },
  2023: { ondam: 'sources/ccss/ccss-2024-10-ondam-extrait.txt', ij: 'sources/ccss/ccss-2024-05-p79-transcription.csv' },
  2024: { ondam: 'sources/ccss/ccss-2025-10-ondam-extrait.txt', ij: 'sources/ccss/ccss-2025-06-ij-extrait.txt' },
  2025: { ondam: 'sources/ccss/ccss-2026-10-ondam-extrait.txt', ij: 'sources/ccss/ccss-2026-05-remunerations-forfaitaires-extrait.txt' },
};
const EMPREINTES = {
  'sources/ccss/ccss-2022-09-ondam-extrait.txt': '89c081726856e74e95c929ac61df666ba7cb170c9d70cc0e4463516c213fbf91',
  'sources/ccss/ccss-2023-09-ondam-extrait.txt': 'a2c950eb832ff5aaf869b689586e43075ea0dc4a0a49ce3c0e993c74e430f12b',
  'sources/ccss/ccss-2024-10-ondam-extrait.txt': '2208d24ac72c9025f8671e08d2561f9fbd96fc2095095f8a63798060d24a009b',
  'sources/ccss/ccss-2025-10-ondam-extrait.txt': '5125fd0b424feca04ef11df512e4a95de930735c89e0afbd8161b19cdc0cc6b4',
  'sources/ccss/ccss-2026-10-ondam-extrait.txt': '196a2f863dd4ac8a8798ab27f689316f37e69dcd0d9de966084cd1d097cbe933',
  'sources/ccss/ccss-2022-07-ij-extrait.txt': 'f3b6024b8be149ad9cf8d3b5fbf831a92862f7667a03df56ae2c1fd7d7bbba1f',
  'sources/ccss/ccss-2023-05-ij-extrait.txt': 'a2bd067e8de1551d9cea9550ee8ff97a885c27c6d044d7737357f0c375548178',
  'sources/ccss/ccss-2024-05-ij-extrait.txt': '879b1a21cfb26f6f003122674b1a8102bdfc20bf3495beb5ccde6f1cea9713b8',
  'sources/ccss/ccss-2024-05-p79.png': '5bef056fe051c45c747aa269d9e0a4c1bfea9c7d4220e5aba844979837f2790d',
  'sources/ccss/ccss-2024-05-p79-transcription.csv': '0915398c68deb1d5a71c93635cb273c9c4226f6cd8099800e92578f97532cacf',
  'sources/ccss/ccss-2025-06-ij-extrait.txt': '83f023042877d69a02ea48cd03674794f761bfe9d22d54d991953d60902bda91',
  'sources/insee/pib-t1101-b1gq-2019-2025.csv': 'de86aa363b7d24651ff764718365b66732edef3d58b837c117a121793f7a2e31',
  'sources/insee/population-pop1-fr-2019-2026.csv': '1909d022ab0d2345bd8d6f2c03bf8b83fd527a2031252f0a50e63abc5344c0a2',
};
// libellé de la ligne de chaque sous-objectif dans les tableaux de l'ONDAM
const LIGNES = {
  so_ville: /^\s*Soins de ville\s+\d/, so_etab: /^\s*[ÉE]tablissements de santé\s+\d/,
  so_ms: /^\s*[ÉE]tablissements et services médico-sociaux\s+\d/,
  so_fir: /^\s*Dépenses relatives au Fonds d'intervention/, so_autres: /^\s*Autres prises en charges?\s+\d/,
};

// première ligne qui répond au motif ; la valeur peut être reportée sur les deux lignes
// suivantes quand le libellé est coupé (ligne du FIR).
function bloc(lignes, motif) {
  const i = lignes.findIndex(l => motif.test(l));
  assert.ok(i >= 0, `ligne introuvable : ${motif}`);
  return lignes.slice(i, i + 3).join(' ');
}
const contient = (texte, valeur, msg) => assert.ok(new RegExp(`(^|\\s)${valeur.replace(/[+.]/g, '\\$&')}(\\s|$)`).test(texte), msg);

test('extraits des agrégats hors DREES : empreintes du LISEZMOI', () => {
  for (const [f, h] of Object.entries(EMPREINTES)) assert.equal(empreinte(f), h, f);
  for (const f of Object.keys(EMPREINTES)) {
    const lisezmoi = lire(path.join(path.dirname(f), 'LISEZMOI.md'));
    assert.ok(lisezmoi.includes(path.basename(f)) && lisezmoi.includes(EMPREINTES[f]), `${f} : nom et empreinte attendus dans le LISEZMOI`);
  }
});

test('ONDAM réalisé, sous-objectifs et taux officiel : lus dans l’extrait de la CCSS cité', () => {
  for (const [a, y] of Object.entries(A.annees)) {
    const f = EXTRAITS[a].ondam;
    for (const r of [y.ondam, y.ondam_sous_objectifs, y.ondam_evolution]) assert.ok(r.reference.includes(f), `${a} : référence sans l’extrait ${f}`);
    const lignes = lire(f).split('\n');
    const total = bloc(lignes, /^\s*ONDAM TOTAL\s+\d/);
    contient(total, md(y.ondam.valeur), `${a} : ONDAM ${md(y.ondam.valeur)} absent de la ligne « ONDAM TOTAL »`);
    for (const [so, motif] of Object.entries(LIGNES)) contient(bloc(lignes, motif), md(y.ondam_sous_objectifs.valeurs[so]), `${a} : ${so}`);
    // taux : dans le tableau de l'ONDAM, ou (2025) dans le tableau des progressions
    const taux = lignes.filter(l => /ONDAM TOTAL/.test(l)).join(' ');
    contient(taux, pct(y.ondam_evolution.valeur), `${a} : taux ${pct(y.ondam_evolution.valeur)} absent`);
    assert.equal(y.ondam_evolution.unite, 'part');
    assert.equal(y.ondam_evolution.statut, 'officiel');
    assert.equal(y.ondam_evolution.source, y.ondam.source);
  }
});

// ONDAM voté (version 0.65.0) : objectif initial et rectifié, colonnes
// voisines (« en LFSS N », « en LFSS N+1 ») de la ligne de chaque
// sous-objectif, dans le même tableau que le constat.
test('ONDAM voté et rectifié : colonnes voisines de la ligne de chaque sous-objectif, dans l’extrait cité', () => {
  const nombres = t => (t.match(/-?\d+,\d/g) || []);
  for (const [a, y] of Object.entries(A.annees)) {
    const f = EXTRAITS[a].ondam;
    for (const r of [y.ondam_initial, y.ondam_rectifie]) {
      assert.ok(r && r.reference.includes(f), `${a} : référence sans l’extrait ${f}`);
      assert.equal(r.source, y.ondam.source, `${a} : même rapport que le constat`);
      assert.equal(r.statut, 'officiel');
      assert.deepEqual(Object.keys(r.valeurs), ['ondam', ...Object.keys(y.ondam_sous_objectifs.valeurs)], `${a} : mêmes clés que le réalisé`);
    }
    const lignes = lire(f).split('\n');
    for (const [cle, motif] of [['ondam', /^\s*ONDAM TOTAL\s+\d/], ...Object.entries(LIGNES)]) {
      const n = nombres(bloc(lignes, motif));
      const ini = md(y.ondam_initial.valeurs[cle]), rec = md(y.ondam_rectifie.valeurs[cle]);
      assert.ok(n.some((x, i) => x === ini && n[i + 1] === rec), `${a} ${cle} : ${ini} puis ${rec} attendus côte à côte (${n.join(' ')})`);
    }
  }
});

test('indemnités journalières : lues dans l’extrait cité (M€)', () => {
  for (const [a, y] of Object.entries(A.annees)) {
    const f = EXTRAITS[a].ij;
    assert.ok(y.ij.reference.includes(f), `${a} : référence sans l’extrait ${f}`);
    const ligne = bloc(lire(f).split('\n'), /Indemnités journalières|^IJ;|\sIJ\s/);
    // 2021 (version 0.93) : constat de 2022 ramené d'un an avec le taux d'évolution publié de la ligne
    if (a === '2021') { assert.match(ligne, /7,9%/); assert.equal(y.ij.valeur, Math.round(A.annees[2022].ij.valeur * 1000 / 1.079) / 1000); continue; }
    assert.ok(ligne.includes(meur(y.ij.valeur)), `${a} : IJ ${meur(y.ij.valeur)} M€ absentes de « ${ligne.trim().slice(0, 120)} »`);
  }
});

test('PIB et population : égaux aux extraits de l’Insee', () => {
  const [entete, b1gq] = lire('sources/insee/pib-t1101-b1gq-2019-2025.csv').trim().split('\n').map(l => l.split(';'));
  assert.equal(b1gq[1], 'B1GQ');
  for (const [a, v] of Object.entries(P.pib.par_annee)) assert.equal(+b1gq[entete.indexOf(a)], v.france, `PIB ${a}`);
  const pop = Object.fromEntries(lire('sources/insee/population-pop1-fr-2019-2026.csv').trim().split('\n').slice(1)
    .map(l => l.split(';')).map(([, an, n]) => [an.slice(0, 4), +n]));
  for (const [a, v] of Object.entries(P.population.par_annee)) assert.equal(Math.round(v.france * 1e6), pop[a], `population ${a}`);
  assert.ok(P.pib.reference.includes('sources/insee/pib-t1101-b1gq-2019-2025.csv'));
  assert.ok(P.population.reference.includes('sources/insee/population-pop1-fr-2019-2026.csv'));
  // population au 1er janvier : provisoire à partir de 2024 (note du tableau POP1)
  assert.deepEqual(P.population.provisoires, ['2024', '2025']);
});

test('soins de ville de l’ONDAM (version 0.93) : données égales aux extraits, sommes égales aux totaux publiés, partage des honoraires contrôlé par le détail de 2025', async () => {
  const { parAnnee } = await import('../outils/importer-ondam-ville.mjs');
  const { donnees: D, modele } = await chargerTout();
  const PP = D.consommation.ondam.postes_publies;
  assert.deepEqual(PP.par_annee, parAnnee());
  for (const [a, { total, ...l }] of Object.entries(PP.par_annee)) {
    const somme = Object.values(l).reduce((s, v) => s + v, 0);
    // 2021 est reconstituée ligne à ligne avec des taux arrondis au dixième de point
    assert.ok(Math.abs(somme - total) < (a === '2021' ? 0.06 : 0.0025), `${a} : ${somme} ≠ ${total}`);
    assert.equal(l.indemnites, D.agregats.annees[a].ij.valeur, `${a} : indemnités journalières`);
    // constat hors crise, sous le sous-objectif réalisé ; en 2025, seul l'arrondi les sépare
    assert.ok(D.agregats.annees[a].ondam_sous_objectifs.valeurs.so_ville - total > -0.05, a);
  }
  // détail publié en 2025 : dentistes, sages-femmes (reste des honoraires), paramédicaux et autres soins
  const g = modele.buildOndam(2025).nodes, publie = 4.715 + (28.279 - 6.905 - 16.088 - 4.715) + PP.par_annee[2025].honoraires_paramedicaux;
  assert.ok(Math.abs(g.agg_paramed.value / publie - 1) < 0.01, `${g.agg_paramed.value} ≠ ${publie}`);
});
