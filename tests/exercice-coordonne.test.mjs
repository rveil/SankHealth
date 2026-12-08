// Structures d'exercice coordonné (version 0.31.0) : conservation à CSBM
// constante, retraits non négatifs, montants des cinq membres (note de
// recherche, § 8.5, variante « parts de 2023 »), totaux publiés, repères hors
// champ, profession et recherche.

import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { chargerTout, lireTexte } from './aides.mjs';
import { lireExtrait, montantsPoste } from '../outils/importer-drees.mjs';
import { calculer, lireP21400, lireNaturesHorsCentres, STRUCTURES, ROSP_DREES, MEMBRES, OFFREURS_SOURCES, ANNEES, ACI_MSP, aciMsp, aciCpts, lireCptsExercice } from '../outils/exercice-coordonne.mjs';
import { OFFREURS as REM } from '../outils/importer-remunerations.mjs';
import { reperesDuNoeud, sourcesDesReperes } from '../src/exercice-coordonne.js';
import { indexDesEntites, rechercher } from '../src/index-entites.js';

const { donnees, modele } = await chargerTout();
const C = donnees.consommation;
const FIN = ['amo', 'etat', 'amc', 'menages'];
const table = lireExtrait();
const calc = calculer();
const offreur = id => C.offreurs.find(o => o.id === id);
const tot = f => FIN.reduce((s, k) => s + (f[k] || 0), 0);
const MEMBRES_IDS = Object.keys(MEMBRES);
const R = C.regroupements_offreurs.find(r => r.id === 'agg_exercice_coordonne');

test('extraits Open DAMIR : synthèses et répartition des membres identiques à celles de la branche de recherche (SHA-256 du LISEZMOI)', () => {
  const lisezmoi = lireTexte('sources/open-damir/LISEZMOI.md');
  for (const f of [...ANNEES.map(a => `synthese-${a}.tsv`), ...ANNEES.map(a => `centres-${a}.tsv`), 'membres-centres.tsv', 'retraits-centres.tsv']) {
    const h = crypto.createHash('sha256').update(lireTexte('sources/open-damir/' + f)).digest('hex');
    assert.ok(lisezmoi.includes(`\`${f}\` : \`${h}\``), f);
  }
});

test('catégorie : cinq membres, entre « Autres professionnels de ville » et « Laboratoires de biologie »', () => {
  const ordre = [...C.regroupements_offreurs].sort((a, b) => a.ordre - b.ordre).map(r => r.id);
  assert.equal(ordre.indexOf('agg_exercice_coordonne'), ordre.indexOf('agg_paramed') + 1);
  assert.equal(ordre.indexOf('agg_biologie'), ordre.indexOf('agg_exercice_coordonne') + 1);
  assert.deepEqual(C.offreurs.filter(o => o.regroupement === 'agg_exercice_coordonne').map(o => o.id), MEMBRES_IDS);
  for (const id of MEMBRES_IDS) assert.equal(offreur(id).financement.statut, 'estime', id);
  // poste de l'ONDAM « soins de ville »
  assert.ok(C.ondam.sous_objectifs.find(s => s.id === 'so_ville').postes.includes('agg_exercice_coordonne'));
});

test('CSBM constante : par année et par financeur, offreurs retirés + membres = postes de la DREES', () => {
  for (const a of ANNEES) {
    for (const f of FIN) {
      const code = { amo: 'f110', etat: 'f120', amc: 'f200', menages: 'f300' }[f];
      // ensemble des offreurs = financement de la CSBM publié
      const s = C.offreurs.reduce((t, o) => t + o.financement.par_annee[a][f], 0);
      assert.ok(Math.abs(s - montantsPoste(table, a, 'p00000')[code]) < 5e-6, `${a} ${f} : CSBM`);
      // offreurs d'origine + membres = postes des offreurs d'origine
      const postes = OFFREURS_SOURCES.flatMap(id => offreur(id).drees.postes);
      const publie = postes.reduce((t, p) => t + (montantsPoste(table, a, p)[code] || 0), 0);
      const apres = [...OFFREURS_SOURCES, ...MEMBRES_IDS].reduce((t, id) => t + offreur(id).financement.par_annee[a][f], 0);
      // les sages-femmes reportent un reste à charge négatif sur les autres auxiliaires (même ensemble)
      assert.ok(Math.abs(apres - publie) < 5e-6, `${a} ${f} : ${apres} ≠ ${publie}`);
    }
  }
});

test('retraits : aucun montant négatif, financeur par financeur, chaque année (offreurs, membres de niveau 2, familles de complémentaires)', () => {
  for (const a of ANNEES) {
    for (const id of [...OFFREURS_SOURCES, ...MEMBRES_IDS]) for (const f of FIN) assert.ok(offreur(id).financement.par_annee[a][f] >= 0, `${id} ${a} ${f}`);
    for (const id of OFFREURS_SOURCES) for (const f of FIN) assert.ok(calc.retraits[id][a][f] >= 0, `retrait ${id} ${a} ${f}`);
    for (const m of C.detail_offreurs.find(g => g.offreur === 'autres_ps').membres) for (const f of FIN) assert.ok(m.financement.par_annee[a][f] >= 0, `${m.id} ${a} ${f}`);
    for (const m of C.detail_financeurs.find(g => g.financeur === 'amc').membres) for (const [o, v] of Object.entries(m.financement.par_annee[a])) assert.ok(v >= -1e-9, `${m.id} ${o} ${a}`);
    // modes de rémunération des offreurs diminués : positifs, et totalisent l'offreur
    for (const g of C.modes_remuneration.groupes.filter(x => OFFREURS_SOURCES.includes(x.offreur))) {
      for (const f of FIN) {
        const s = g.modes.reduce((t, m) => { assert.ok(m.financement.par_annee[a][f] >= -1e-9, `${g.offreur}.${m.id} ${a} ${f}`); return t + m.financement.par_annee[a][f]; }, 0);
        assert.ok(Math.abs(s - offreur(g.offreur).financement.par_annee[a][f]) < 5e-6, `${g.offreur} ${a} ${f} : modes`);
      }
      assert.ok(!g.modes.some(m => m.id === 'structures'), `${g.offreur} : lignes « Structures territoriales » sorties des modes`);
    }
  }
});

test('membres : centres = poste p21400, maisons de santé et CPTS = part des accords comptée dans la CSBM, répartition de la note (§ 8.5)', () => {
  const p21400 = lireP21400();
  const tsv = lireTexte('sources/open-damir/membres-centres.tsv').trim().split('\n').slice(1).map(l => l.split('\t')).filter(c => c[11] === 'oui' && c[5]);
  const correspondance = { medicaux_polyvalents: 'cds_medicaux', dentaires: 'cds_dentaires', infirmiers: 'cds_infirmiers' };
  ANNEES.forEach((a, i) => {
    const v = id => tot(offreur(id).financement.par_annee[a]);
    const centres = v('cds_medicaux') + v('cds_dentaires') + v('cds_infirmiers');
    assert.ok(Math.abs(centres - p21400[a] / 1000) < 2e-5, `${a} centres : ${centres}`);
    // maisons de santé et CPTS : ligne de la DREES + complément (version prudente, 0.35.0), au plus les montants versés
    const d = calc.details[a];
    const ligneTot = (STRUCTURES.mg.v[i] + STRUCTURES.ms.v[i]) / 1000;
    assert.ok(Math.abs(v('msp') + v('cpts') - ligneTot - d.complement.total) < 2e-5, `${a} MSP, CPTS`);
    assert.ok((d.verses.msp == null || v('msp') <= d.verses.msp / 1000 + 1e-9) && v('cpts') <= d.verses.cpts / 1000 + 1e-9, `${a} au plus les montants dus`);
    assert.ok(Math.abs(R.total.par_annee[a] - p21400[a] / 1000 - v('msp') - v('cpts')) < 2e-5, `${a} total`);
    assert.equal(R.total.statut, 'calcule');
    // dont la ligne de la DREES, retirée des généralistes et des spécialistes
    const ligne = calc.morceaux.filter(x => x.annee === a && ['mg', 'ms'].includes(x.offreur) && x.forfait === 'structures').reduce((t, x) => t + x.financement.amo, 0);
    assert.ok(Math.abs(ligne - (STRUCTURES.mg.v[i] + STRUCTURES.ms.v[i]) / 1000) < 2e-6, `${a} ligne de la DREES`);
    // MSP et CPTS : Sécurité sociale seule
    for (const id of ['msp', 'cpts']) assert.equal(tot(offreur(id).financement.par_annee[a]), offreur(id).financement.par_annee[a].amo);
    // montants du tableau final de la note (variante retenue), au dixième de M€ près
    for (const c of tsv.filter(x => x[0] === a)) assert.ok(Math.abs(1000 * v(correspondance[c[2]]) - Number(c[5])) < 0.06, `${a} ${c[2]} : ${1000 * v(correspondance[c[2]])} ≠ ${c[5]}`);
    // fourchette : les deux variantes de la note encadrent la valeur
    for (const id of ['cds_medicaux', 'cds_dentaires', 'cds_infirmiers']) {
      const [b, h] = offreur(id).financement.fourchette_par_annee[a];
      assert.ok(b <= v(id) + 1e-9 && v(id) <= h + 1e-9 && h - b < 0.02, `${id} ${a} fourchette`);
    }
  });
  // structure de financement propre : centres dentaires financés pour moitié hors Sécurité sociale, centres infirmiers à plus de 90 % par elle
  const p = (id, a = '2025') => offreur(id).financement.par_annee[a].amo / tot(offreur(id).financement.par_annee[a]);
  assert.ok(p('cds_dentaires') > 0.45 && p('cds_dentaires') < 0.55);
  assert.ok(p('cds_infirmiers') > 0.9);
});

test('retraits par offreur : ceux du tableau final de la note (retraits-centres.tsv), biologie et non renseigné retirés des laboratoires', () => {
  const t = lireTexte('sources/open-damir/retraits-centres.tsv').trim().split('\n').slice(1).map(l => l.split('\t'));
  assert.equal(t.length, 40);
  for (const [a, o, v] of t) {
    const bio = o === 'autres_biologie_non_renseigne';
    const ms = calc.morceaux.filter(x => x.annee === a && x.offreur === (bio ? 'labos' : o) && x.membre.startsWith('cds_'));
    const s = 1000 * ms.reduce((t, x) => t + tot(x.financement), 0);
    assert.ok(Math.abs(s - Number(v)) < 0.15, `${a} ${o} : ${s} ≠ ${v}`);
  }
});

test('arbitrages de la 0.32.0 : État des centres, partage MSP / CPTS année par année, forfaits et cotisations retirés de leur mode', () => {
  for (const a of ANNEES) {
    // État : 35 / 3 842 du montant de chaque type de centre ; nul pour les maisons de santé et les CPTS
    for (const id of ['cds_infirmiers', 'cds_dentaires', 'cds_medicaux']) {
      const f = offreur(id).financement.par_annee[a];
      assert.ok(Math.abs(f.etat / tot(f) - 35 / 3842) < 1e-5, `${id} ${a} : part de l’État`);
    }
    for (const id of ['msp', 'cpts']) assert.equal(offreur(id).financement.par_annee[a].etat, 0);
    // montants dus au titre de l'exercice (version 0.36.0) : clé du partage MSP / CPTS ;
    // exercices 2025 estimés : ACI MSP par sa dernière croissance annuelle, ACI CPTS à un an de recul (version 0.37.0)
    const attendu = { 2021: [90.266537, 47.04], 2022: [125.351104, 106.39], 2023: [153.516599, 139.31], 2024: [181, 182.44], 2025: [181 * 181 / 153.516599, 207.84] }[a];
    const d = calc.details[a];
    assert.ok(Math.abs(d.verses.msp - attendu[0]) < 1e-9, `${a} : ACI MSP`);
    assert.equal(d.statutMsp, a === '2025' ? 'estime' : 'officiel');
    assert.ok(Math.abs(d.verses.cpts - attendu[1]) < 0.01, `${a} : ACI CPTS par exercice`);
    assert.equal(d.statutCpts, a === '2025' ? 'estime' : 'calcule');
    const msp = tot(offreur('msp').financement.par_annee[a]), cpts = tot(offreur('cpts').financement.par_annee[a]);
    assert.ok(Math.abs(msp / (msp + cpts) - d.partMsp) < 1e-4, `${a} : partage au prorata des montants dus`);
    assert.ok(Math.abs(d.partMsp - d.verses.msp / (d.verses.msp + d.verses.cpts)) < 1e-12, `${a} : partage de l’exercice de l’année`);
    for (const m of ['msp', 'cpts']) assert.ok(Math.abs(d.verses[m] / 1000 - d.retenu[m] - d.ecart[m]) < 2e-6 && d.ecart[m] > 0, `${a} ${m} : écart au montant dû`);
    // chaque morceau d'un centre se répartit entre les modes de son offreur d'origine sans reste
    for (const x of calc.morceaux.filter(m => m.annee === a && m.membre.startsWith('cds_'))) {
      for (const f of FIN) assert.ok(Math.abs(Object.values(x.modes).reduce((t, v) => t + v[f], 0) - x.financement[f]) < 2e-6, `${x.offreur} ${x.ligne} ${a} ${f}`);
    }
  }
  assert.ok(Math.abs(calc.details['2023'].partMsp - 153.516599 / (153.516599 + calc.details['2023'].verses.cpts)) < 1e-9 && Math.abs(calc.details['2023'].verses.cpts - 139.31) < 0.005, '2023 : ligne de la DREES partagée au prorata des montants dus au titre de l’exercice');
  // les forfaits des centres sont retirés de leur mode : le mode diminue d'autant (2024, forfait patientèle des généralistes)
  const mode = (o, m, a = '2024') => C.modes_remuneration.groupes.find(g => g.offreur === o).modes.find(x => x.id === m).financement;
  const fpmt = calc.morceaux.filter(x => x.annee === '2024' && x.offreur === 'mg' && x.forfait === 'fpmt').reduce((t, x) => t + x.financement.amo, 0);
  // version prudente (0.35.0) : rien n'est pris sur le forfait médecin traitant au titre des accords
  assert.ok(fpmt > 0.02 && Math.abs(mode('mg', 'fmt').par_annee['2024'].amo - (0.958 - fpmt)) < 2e-6, 'forfaits médecin traitant des généralistes');
  assert.equal(mode('mg', 'fmt').statut, 'estime');
  // cotisations : celles des centres (246 M€ en 2024) retirées, au total, des modes « cotisations »
  const cotis = calc.morceaux.filter(x => x.annee === '2024' && x.modes && x.modes.cotisations).reduce((t, x) => t + x.modes.cotisations.amo, 0);
  assert.ok(Math.abs(cotis - 0.246) < 2e-5, `cotisations retirées en 2024 : ${cotis}`);
  // labos : autres actes des centres, non plus les généralistes
  assert.ok(calc.retraits.labos && !calc.morceaux.some(x => x.offreur === 'mg' && x.ligne.startsWith('autres actes')));
});

test('versions 0.35.0 et 0.35.1 : version prudente des accords (ligne de la DREES + écart inexpliqué de « ROSP et contrats ») ; modes des centres de santé', () => {
  // modes publiés (M€) intacts au titre des accords : seuls « structures » et « rosp » des médecins sont touchés
  const groupe = o => C.modes_remuneration.groupes.find(g => g.offreur === o);
  // lignes publiées des modes (définitions de outils/importer-remunerations.mjs) : intactes hors rosp, autres_contrats, structures et forfaits des centres
  const publie = (o, id, i) => { const m = REM.find(d => d.offreur === o).modes.find(x => x.id === id); return m.lignes.reduce((t, l) => t + l.k * l.v[i], 0) / 1000; };
  const INTACTS = { mg: ['pds', 'sas', 'assistants', 'protocoles', 'autres_contrats'], ms: ['assistants', 'protocoles', 'rcp', 'autres_contrats'] };
  ANNEES.forEach((a, i) => {
    const d = calc.details[a], k = d.complement;
    // complément : écart positif de « ROSP et contrats » (après retrait des centres) face à Open DAMIR, plafonné ; « Autres contrats » non prise (0.35.1)
    const odRosp = lireNaturesHorsCentres(a) / 1000;
    const brut = Math.max(0, k.rospRestant.mg + k.rospRestant.ms - odRosp);
    assert.ok(Math.abs(k.total - Math.min(brut, k.plafond)) < 2e-6, `${a} complément`);
    assert.ok(k.total <= k.plafond + 1e-9 && k.plafond > 0, `${a} plafond`);
    // pris sur le seul mode rosp des médecins, Sécurité sociale seule
    const pris = calc.morceaux.filter(x => x.annee === a && x.forfait === 'complement');
    assert.ok(pris.every(x => ['mg', 'ms'].includes(x.offreur) && Object.keys(x.modes).every(m => m === 'rosp') && x.financement.amo === tot(x.financement)), `${a} modes touchés`);
    assert.ok(Math.abs(pris.reduce((t, x) => t + x.financement.amo, 0) - k.total) < 2e-5, `${a} complément retiré`);
    // aucun morceau des accords chez les autres professions
    assert.ok(!calc.morceaux.some(x => x.annee === a && ['msp', 'cpts'].includes(x.membre) && !['mg', 'ms'].includes(x.offreur)), `${a} autres professions`);
    // ROSP et contrats : DREES = mode final + centres + complément
    for (const o of ['mg', 'ms']) {
      const retire = calc.morceaux.filter(x => x.annee === a && x.offreur === o && x.modes && x.modes.rosp).reduce((t, x) => t + tot(x.modes.rosp), 0);
      const m = groupe(o).modes.find(x => x.id === 'rosp').financement.par_annee[a];
      assert.ok(Math.abs(tot(m) + retire - ROSP_DREES[o][i] / 1000) < 2e-5, `${o} ${a} ROSP et contrats`);
      for (const id of INTACTS[o]) assert.ok(Math.abs(tot(groupe(o).modes.find(x => x.id === id).financement.par_annee[a]) - publie(o, id, i)) < 2e-6, `${o}.${id} ${a} intact`);
    }
  });
  // 2021 à 2024 : la ROSP des médecins hors centres dépasse ce qu'il reste de la ligne : rien au-delà de la ligne de la DREES ; 2025 : environ 11 M€
  for (const a of ['2021', '2022', '2023', '2024']) {
    assert.equal(calc.details[a].complement.total, 0, a);
    assert.ok(Math.abs(calc.details[a].retenu.msp + calc.details[a].retenu.cpts - (STRUCTURES.mg.v[ANNEES.indexOf(a)] + STRUCTURES.ms.v[ANNEES.indexOf(a)]) / 1000) < 2e-6, a);
  }
  assert.ok(calc.details['2025'].complement.total > 0.010 && calc.details['2025'].complement.total < 0.012);
  // fiches de la famille, des maisons de santé et des CPTS validées par l'auteur (version 0.35.1)
  for (const id of ['agg_exercice_coordonne', 'msp', 'cpts']) {
    const f = donnees.textes.fiches.noeuds[id];
    assert.ok(!f.a_valider && !/Autres contrats/.test(f.texte), id);
  }
  // aucun mode ni offreur négatif, chaque année, financeur par financeur
  for (const g of C.modes_remuneration.groupes) for (const m of g.modes) for (const a of ANNEES) for (const f of FIN) {
    const v = m.financement.par_annee[a] && m.financement.par_annee[a][f];
    if (v !== undefined) assert.ok(v >= -1e-9, `${g.offreur}.${m.id} ${a} ${f} : ${v}`);
  }
  for (const o of C.offreurs) for (const a of ANNEES) for (const f of FIN) {
    const v = o.financement && o.financement.par_annee[a] && o.financement.par_annee[a][f];
    if (v !== undefined) assert.ok(v >= -1e-9, `${o.id} ${a} ${f} : ${v}`);
  }
  // modes des centres : cinq au plus, somme égale au centre, financeur par financeur ; pas de modes pour MSP et CPTS
  const G = Object.fromEntries(C.modes_remuneration.groupes.map(g => [g.offreur, g]));
  assert.deepEqual(G.cds_medicaux.modes.map(m => m.id), ['actes', 'forfaits', 'rfs', 'experimentations', 'cotisations']);
  assert.deepEqual(G.cds_dentaires.modes.map(m => m.id), ['actes', 'rfs', 'cotisations']);
  assert.deepEqual(G.cds_infirmiers.modes.map(m => m.id), ['actes', 'rfs', 'experimentations', 'cotisations']);
  for (const id of ['cds_infirmiers', 'cds_dentaires', 'cds_medicaux']) for (const a of ANNEES) for (const f of FIN) {
    const s = G[id].modes.reduce((t, m) => { assert.ok(m.financement.par_annee[a][f] >= -1e-9, `${id}.${m.id} ${a} ${f}`); return t + m.financement.par_annee[a][f]; }, 0);
    assert.ok(Math.abs(s - offreur(id).financement.par_annee[a][f]) < 2e-6, `${id} ${a} ${f}`);
  }
  // cotisations des centres de 2024 : celles de la DREES (246 M€)
  assert.ok(Math.abs(['cds_infirmiers', 'cds_dentaires', 'cds_medicaux'].reduce((t, id) => t + G[id].modes.find(m => m.id === 'cotisations').financement.par_annee['2024'].amo, 0) - 0.246) < 2e-5);
  assert.ok(!G.msp && !G.cpts && C.modes_remuneration.lacunes.some(l => l.offreurs.includes('msp') && l.offreurs.includes('cpts')));
  assert.ok(modele.MODES.modesPossibles('cds_dentaires') && !modele.MODES.modesPossibles('msp'));
});

test('diagramme : flux conservés dans le zoom de la catégorie, total publié sans fourchette, membres estimés avec fourchette', () => {
  for (const a of ANNEES.map(Number)) {
    const g = modele.buildGraph(a, { perimetre: 'csbm', detailOff: true });
    for (const id of MEMBRES_IDS) {
      const n = g.nodes[id];
      const entrees = g.links.filter(l => l.b === id).reduce((s, l) => s + l.value, 0);
      const sorties = g.links.filter(l => l.a === id).reduce((s, l) => s + l.value, 0);
      assert.ok(Math.abs(entrees - n.value) < 1e-9 && Math.abs(sorties - n.value) < 1e-6, `${a} ${id}`);
      assert.equal(n.prov.statut, 'estime');
    }
    for (const id of ['cds_medicaux', 'cds_dentaires', 'cds_infirmiers']) assert.ok(g.nodes[id].fourchette, `${a} ${id} : fourchette`);
    const agr = modele.buildGraph(a, { perimetre: 'csbm' }).nodes.agg_exercice_coordonne;
    // total de la famille calculé (arbitrage de l'auteur, version 0.35.1) ; membres estimés
    assert.equal(agr.prov.statut, 'calcule');
    assert.ok(!agr.fourchette);
    // ONDAM : la catégorie est un poste des soins de ville
    assert.ok(modele.buildGraph(a, { perimetre: 'ondam' }).nodes.agg_exercice_coordonne.value > 0);
  }
  // centres de santé : salaires d'abord (profil des centres), maisons de santé et CPTS : « Autres »
  const g = modele.buildGraph(2025, { perimetre: 'csbm', detailOff: true, detailDest: true });
  const vers = (id, d) => g.links.filter(l => l.a === id && l.b === d).reduce((s, l) => s + l.value, 0);
  assert.ok(vers('cds_medicaux', 'sal_prive') > 0.5 * g.nodes.cds_medicaux.value);
  assert.ok(vers('cds_dentaires', 'rev_dentistes') === 0, 'pas de revenus libéraux pour un centre');
  assert.ok(Math.abs(vers('msp', 'autres') - g.nodes.msp.value) < 1e-9);
});

test('repères hors champ : montants versés, sources du registre, comparaison au nœud, extraits', () => {
  const S = donnees.sources.sources;
  for (const s of R.reperes.series) {
    assert.ok(s.membres.every(m => MEMBRES_IDS.includes(m)), s.id);
    for (const v of s.valeurs) {
      assert.ok(v.source in S, `${s.id} : ${v.source}`);
      assert.ok(v.valeur > 0 && v.valeur < 0.3, `${s.id} ${v.annee}`);
    }
  }
  // transcription : ACI MSP (présentation de la Cnam), rémunération spécifique (Charges et produits), Cour, Sénat
  const aci = lireTexte('sources/cnam-commissions-paritaires/aci-msp-2024-12-bilan-extrait.txt');
  const serie = id => R.reperes.series.find(s => s.id === id);
  for (const v of serie('aci_msp').valeurs.filter(x => x.source === 'cnam_aci_msp_2024')) {
    const m = aci.match(new RegExp(`${v.annee}\\s+([\\d ]+) €`));
    assert.ok(m && Math.abs(Number(m[1].replace(/\s/g, '')) / 1e9 - v.valeur) < 1e-6, `ACI MSP ${v.annee}`);
  }
  assert.match(lireTexte('sources/assurance-maladie-rapports/charges-produits-2025-extrait.txt'), /95 millions d’euros au titre de 2023 contre 94,5 millions\s+d’euros au titre de 2022 et 71 millions d’euros au titre de 2021/);
  assert.match(lireTexte('sources/ccomptes/medecin-traitant-2026-extrait.txt'), /montant total de 181 M€/);
  assert.match(lireTexte('sources/senat/r25-032-cpts-extrait.txt'), /121 millions d’euros en 2023/);
  // Open DAMIR : valeurs reprises des synthèses ; ACI CPTS par exercice (version 0.36.0) : tableau par année de soins,
  // dont les totaux par année de traitement retrouvent les synthèses
  const ex = lireTexte('sources/open-damir/cpts-annee-soins.tsv').trim().split('\n').map(x => x.split('\t'));
  const traite = ex.find(x => x[0] === 'total_traite');
  const cptsEx = aciCpts();
  for (const a of ANNEES) {
    const l = lireTexte(`sources/open-damir/synthese-${a}.tsv`).split('\n').map(x => x.split('\t'));
    const lu = p => Number(l.find(x => x[1] === p)[2]) / 1000;
    assert.ok(Math.abs(Number(traite[ex[0].indexOf(`traite_${a}`)]) / 1000 - lu('remuneration_cpts_1927')) < 1e-4, `CPTS traités en ${a}`);
    const v = serie('aci_cpts').valeurs.find(x => x.annee === +a && x.source === 'open_damir');
    assert.ok(Math.abs(v.valeur - cptsEx[a].valeur / 1000) < 1e-6, `CPTS, exercice ${a}`);
    assert.equal(v.statut, cptsEx[a].statut, `CPTS, statut ${a}`);
    assert.ok(Math.abs(serie('rfs_centres').valeurs.find(v => v.annee === +a && v.source === 'open_damir').valeur - lu('rfs')) < 1e-4, `rémunération spécifique ${a}`);
  }
  // fiche : repères des maisons de santé, avec l'écart de champ de l'année affichée
  const msp22 = tot(offreur('msp').financement.par_annee['2022']);
  const r = reperesDuNoeud(donnees, 'msp', 2022, msp22);
  assert.deepEqual(r.series.map(s => s.id), ['aci_msp', 'fir_msp', 'ligne_drees']);
  // version prudente (0.35.0) : le montant versé est un repère hors champ, comparé au nœud
  assert.ok(msp22 < 0.125351 && r.series[0].comparaison && Math.abs(r.series[0].comparaison.ecart - (0.125351 - msp22)) < 2e-6);
  // CPTS : comparaison au montant d'Open DAMIR par exercice, même quand la Cour des comptes publie un montant (2022)
  const cpts22 = tot(offreur('cpts').financement.par_annee['2022']);
  const rc = reperesDuNoeud(donnees, 'cpts', 2022, cpts22).series.find(s => s.id === 'aci_cpts');
  assert.ok(Math.abs(rc.comparaison.repere - calc.details['2022'].verses.cpts / 1000) < 1e-4);
  // fiche de la catégorie : totaux publiés et toutes les séries
  const c = reperesDuNoeud(donnees, 'agg_exercice_coordonne', 2025, null);
  assert.equal(c.totaux.length, 3);
  assert.equal(c.series.length, R.reperes.series.length);
  assert.ok(sourcesDesReperes(donnees, 'cds_dentaires').includes('cnam_charges_produits_2025'));
  assert.equal(reperesDuNoeud(donnees, 'mg', 2025), null);
});

test('accords par exercice (version 0.36.0) : ACI CPTS d’Open DAMIR par année de soins, série de l’IGAS, FIR des ARS, part comptée dans la CSBM', () => {
  const serie = id => R.reperes.series.find(s => s.id === id);
  // ACI CPTS par exercice : somme des traitements de 2021 à 2025 ; 2025 porté à un an de recul, comme 2024
  const lu = lireCptsExercice(), ex = aciCpts(lu);
  for (const a of ANNEES.slice(0, 4)) assert.equal(ex[a].valeur, lu[a].total);
  assert.ok(Math.abs(ex['2025'].valeur - lu['2025'].memeAnnee * lu['2024'].total / lu['2024'].memeAnnee) < 1e-9);
  assert.ok(ex['2025'].valeur > lu['2025'].total && ex['2025'].valeur < 215, '2025 : au-dessus du montant connu, sous les versements de l’année');
  // la Cour des comptes (2022) confirme le montant par exercice à 1 % près
  assert.ok(Math.abs(ex['2022'].valeur - 105.8) / 105.8 < 0.01);
  // ACI MSP 2025 : non publié, estimé par la dernière croissance annuelle (2023 à 2024), repère au statut estimé comparé au nœud
  assert.equal(ACI_MSP['2025'], undefined);
  const msp = aciMsp();
  assert.equal(msp['2025'].statut, 'estime');
  assert.ok(Math.abs(msp['2025'].valeur - ACI_MSP['2024'] * ACI_MSP['2024'] / ACI_MSP['2023']) < 1e-9);
  const r25 = serie('aci_msp').valeurs.find(v => v.annee === 2025);
  assert.ok(r25 && r25.statut === 'estime' && Math.abs(r25.valeur - msp['2025'].valeur / 1000) < 1e-6);
  assert.ok(Math.abs(reperesDuNoeud(donnees, 'msp', 2025, 0.06).series.find(s => s.id === 'aci_msp').comparaison.repere - r25.valeur) < 1e-12);
  // série de l'IGAS : transcription du tableau (ligne « Total général »)
  const igas = lireTexte('sources/igas/igas-2026-cpts-financements-extrait.txt');
  const total = igas.match(/Total général\s+([\d €]+)/)[1].trim().split(/\s*€\s*/).filter(Boolean).map(x => Number(x.replace(/\s/g, '')) / 1e9);
  assert.deepEqual(serie('aci_cpts_igas').valeurs.map(v => v.valeur), total.map(x => Math.round(x * 1e6) / 1e6));
  assert.match(igas, /175 M€ versés en 2025, soit 572 M€ depuis 2021/);
  // FIR des ARS : repères « FIR (ARS), hors ACI », sans flux dans le diagramme
  assert.match(igas, /7,3 M€ versés aux CPTS au titre de\s+l’amorçage/);
  assert.match(igas, /6,8 M€ en 2024/);
  assert.ok(Math.abs(serie('fir_cpts').valeurs[0].valeur - (0.0073 + 0.0068)) < 1e-9);
  assert.match(lireTexte('sources/assemblee-nationale/qosd87-2025-fir-msp-extrait.txt'), /en 2024, 27 millions ont été accordés au titre du FIR/);
  for (const id of ['fir_cpts', 'fir_msp']) assert.match(serie(id).libelle, /FIR \(ARS\), hors ACI$/);
  assert.match(R.reperes.description, /FIR \(ARS\), hors ACI/);
  assert.ok(!JSON.stringify(R.reperes).includes('hors Assurance Maladie'));
  assert.deepEqual(reperesDuNoeud(donnees, 'cpts', 2024, 0.08).series.map(s => s.id), ['aci_cpts', 'aci_cpts_igas', 'fir_cpts', 'ligne_drees']);
  // part des accords comptée dans la CSBM : stable, celle du point d'écart
  const P = donnees.ecarts.points.find(p => p.id === 'aci-msp-cpts').montants;
  for (const a of ['2021', '2024']) {
    const d = calc.details[a], i = ANNEES.indexOf(a);
    const part = (STRUCTURES.mg.v[i] + STRUCTURES.ms.v[i]) / (d.verses.msp + d.verses.cpts);
    assert.ok(Math.abs(P[`part_${a}`].valeur - part) < 1e-6, `part ${a}`);
    assert.ok(part > 0.4 && part < 0.46);
  }
});

test('vue ONDAM (version 0.37.0) : accords aux montants dus, écart pris sur le poste non rapproché, exercices 2025 estimés', () => {
  const C = donnees.consommation;
  const P = C.ondam.postes.find(p => p.id === 'agg_exercice_coordonne');
  const assiette = id => { const f = offreur(id).financement.par_annee; return y => C.ondam.assiette_financeurs.reduce((t, c) => t + (f[y][c] || 0), 0); };
  const membres = C.offreurs.filter(o => o.regroupement === 'agg_exercice_coordonne').map(o => o.id);
  for (const a of ANNEES) {
    const d = calc.details[a];
    // données : montants dus repris du calcul (Md€), exercices 2025 estimés
    assert.ok(Math.abs(P.accords.cpts.par_annee[a] - d.verses.cpts / 1000) < 1e-6, `${a} CPTS`);
    assert.ok(Math.abs(P.accords.msp.par_annee[a] - d.verses.msp / 1000) < 1e-6, `${a} MSP`);
    const g = modele.buildGraph(+a, { perimetre: 'ondam' });
    const base = membres.reduce((t, id) => t + assiette(id)(a), 0);
    let attendu = base;
    for (const m of ['msp', 'cpts']) attendu += P.accords[m].par_annee[a] - assiette(m)(a);
    assert.ok(Math.abs(g.nodes.agg_exercice_coordonne.value - attendu) < 1e-9, `${a} : poste aux montants dus`);
    // sans écart affiché (non-régression), la vue garde l'assiette de la CSBM ; avec écarts, seul le non rapproché compense
    const g0 = modele.buildGraph(+a, { perimetre: 'ondam', ecarts: false });
    assert.ok(g0.nodes.agg_exercice_coordonne);
    const so = Object.values(g.nodes).filter(n => n.so === 'so_ville');
    const autres = so.filter(n => n.id !== 'agg_exercice_coordonne' && n.kind !== 'ecart');
    for (const n of autres) if (n.id !== 'ij') {
      const r = C.ondam.postes.find(p => p.id === n.id);
      // honoraires des praticiens en clinique ajoutés aux médecins libéraux (version 0.38.0)
      const transfert = (r && r.transferts || []).reduce((t, x) => {
        const f = C.modes_remuneration.groupes.find(g => g.offreur === x.offreur).modes.find(m => m.id === x.mode).financement.par_annee[a] || {};
        return t + C.ondam.assiette_financeurs.reduce((u, c) => u + (f[c] || 0), 0);
      }, 0);
      if (r && r.assiette === 'regroupement') assert.ok(Math.abs(n.value - transfert - C.offreurs.filter(o => o.regroupement === n.id).reduce((t, o) => t + assiette(o.id)(a), 0)) < 1e-9, `${a} ${n.id} inchangé`);
    }
    assert.ok(Math.abs(so.reduce((t, n) => t + n.value, 0) - donnees.agregats.annees[a].ondam_sous_objectifs.valeurs.so_ville) < 1e-9, `${a} : postes et non rapproché = sous-objectif publié`);
    assert.ok(g.nodes.ecart_ondam_so_ville_reste.value > 0, `${a} : reste non rapproché positif`);
    // provenance : estimation (hypothèse de l'assiette) ; méthode affichée dans la fiche
    assert.equal(g.nodes.agg_exercice_coordonne.prov.statut, 'estime');
    assert.equal(g.nodes.agg_exercice_coordonne.methodeOndam, P.accords.methode);
  }
  // 2025 : les deux exercices sont estimés
  for (const m of ['msp', 'cpts']) assert.deepEqual(P.accords[m].statut_par_annee, { 2025: 'estime' });
  assert.doesNotMatch(P.accords.methode, /gardée/);
  assert.match(P.accords.methode, /Soins de ville hors CSBM/);
});

test('professions et recherche : un dentiste en centre n’est plus dans « Chirurgiens-dentistes » ; MSP, CPTS, centres de santé, CDS', () => {
  const P = Object.fromEntries(modele.PROFESSIONS.map(p => [p.id, p]));
  assert.deepEqual(P.dentistes.actorIds, ['dentistes']);
  assert.match(P.dentistes.label, /libéraux/);
  assert.deepEqual(P.exercice_coordonne.actorIds, MEMBRES_IDS);
  // les professions couvrent chaque offreur de ville une seule fois
  const couverts = modele.PROFESSIONS.flatMap(p => p.actorIds);
  assert.equal(new Set(couverts).size, couverts.length);
  const index = indexDesEntites(modele, donnees, 2025);
  for (const [q, id] of [['MSP', 'msp'], ['maison de santé', 'msp'], ['CPTS', 'cpts'], ['centres de santé', 'cds_dentaires'], ['CDS', 'cds_medicaux'], ['centre infirmier', 'cds_infirmiers'], ['exercice coordonné', 'agg_exercice_coordonne']]) {
    assert.ok(rechercher(index, q).some(e => e.id === id), `« ${q} » → ${id}`);
  }
});
