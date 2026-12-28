// Modes de financement (versions 0.15.0, 0.16.0 et 0.19.0) : transcription des
// valeurs dans l'extrait de l'ouvrage des comptes de la santé et dans celui de
// l'annexe 6 du PLFSS 2026, structure du secteur ex-DG, données servies identiques à
// l'import, conservation des sommes (toutes années, CSBM et DCSi, financeurs
// détaillés ou non, offreur détaillé ou non), vue de chaque offreur et de
// chaque mode, adresse ; dans un navigateur, commande, fiche, téléphone et
// accessibilité (WCAG 2.1 AA).

import test from 'node:test';
import assert from 'node:assert/strict';
import { datesConsultation } from '../src/donnees.js';
import crypto from 'node:crypto';
import path from 'node:path';
import { chargerTout, lireTexte, lireJson, RACINE, ANNEES } from './aides.mjs';
import { SAUT, demarrer, ouvrir, dessinAJour, debordement, onglet } from './navigateur.mjs';
import { OFFREURS, LACUNES, EXTRAIT, EXTRAITS, ANNEXE6, ANNEXE6_2023, ANNEXE6_2027, PLACSS_2025, COMPTES_EPS, DEFICITS, REMISES_PUBLIC, OFFREURS_EXDG, ANNEE_STRUCTURE, composantesExDG, construire, DEFICIT_HP, CITATIONS_ECART, EXTRAIT_MERRI, MERRI_CHU, EXTRAIT_MIG, SOCLE_MERRI, PARTS_SOCLE, RATTACHEMENT_SOCLE, partSocle } from '../outils/importer-remunerations.mjs';
import { lireExtrait } from '../outils/importer-drees.mjs';
import { lireEtat, ecrireEtat } from '../src/etat.js';
import { grapheDeLaVue } from '../src/vue.js';
import { indexDesEntites, rechercher } from '../src/index-entites.js';

const { donnees, modele } = await chargerTout();
const MO = modele.MODES;
const EMPREINTE = 'ace50cfb49a035c8afe612ed840c56293b857336cadd9f60ff5e49a3db5f274e';
// version 0.19.0 : annexe 6 du PLFSS 2027 et rapport de la Cour des comptes sur les CHU (2017)
const EMPREINTES_019 = {
  'sources/plfss/plfss-2027-annexe6-extrait.txt': ['sources/plfss/LISEZMOI.md', '73ed2bd127f7755f6ef586a756fa758811854b9723d9ac36d43c9f88090f1abe'],
  'sources/plfss/plfss-2027-annexe6-p19.png': ['sources/plfss/LISEZMOI.md', '0b166f957ce535ef31e98b482b8d134f725d9b9fce9954c5d680011f50f432fd'],
  'sources/plfss/plfss-2027-annexe6-p20.png': ['sources/plfss/LISEZMOI.md', 'bc3a5ff051cad084213192c972bc1a662c95bb02b87280c26d17589d369f9684'],
  [EXTRAIT_MERRI]: ['sources/ccomptes/LISEZMOI.md', 'f8df3354461f12ed1e6d44b3cc7a473c5ffc1c99c3b90de71c882d3b359401f2'],
  [EXTRAIT_MIG]: ['sources/plfss/LISEZMOI.md', '1117c581256470248c5eb09fa48d06bce432f7159f7fec0e23a1d32f96ffac02'],
  [EXTRAITS.plfss25]: ['sources/plfss/LISEZMOI.md', 'a191806979424469fd387c269a68f7023c874c4dafe5b89581ecda4b7a29d0b4'],
  [EXTRAITS.placss]: ['sources/plfss/LISEZMOI.md', '353c09ce2b4f537767a4eed1610018ebbc8cb9b5abf7844473764ee23431436e'],
  [EXTRAITS.igas]: ['sources/igas/LISEZMOI.md', '9d73e0f6103fa4ac004f8756976f64d3817b7c110a8f10ce59e29450e01a141c'],
  [EXTRAITS.anm]: ['sources/academie-medecine/LISEZMOI.md', 'd33ddb73ab70145ecc7a9d30597de0f0605ff56fe03adb9d9d9a37149c2208fe'],
};
const EMPREINTE_PLFSS = 'd1f481db8e118b4faf18d0db892394b004b3abc0c91ff4787423685bbea91e1b';
const PRES = 1e-9;

const somme = arr => arr.reduce((s, x) => s + x, 0);
const entrees = (g, id) => somme(g.links.filter(l => l.b === id).map(l => l.value));
const sorties = (g, id) => somme(g.links.filter(l => l.a === id).map(l => l.value));

function pagesDe(fichier = EXTRAIT) {
  const pages = {};
  const morceaux = lireTexte(fichier).split(/===== Page (\d+) du PDF =====\n/).slice(1);
  for (let i = 0; i < morceaux.length; i += 2) pages[Number(morceaux[i])] = morceaux[i + 1];
  return pages;
}
const fmtM = (v, d = 0) => {
  const [e, f] = Math.abs(v).toFixed(d).split('.');
  return (v < 0 ? '-' : '') + e.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + (f ? ',' + f : '');
};

test('extraits (ouvrage des comptes de la santé, annexe 6 du PLFSS) : empreintes, référencées dans leur LISEZMOI', () => {
  const h = f => crypto.createHash('sha256').update(lireTexte(f)).digest('hex');
  assert.equal(h(EXTRAIT), EMPREINTE);
  assert.ok(lireTexte('sources/drees-fiches/LISEZMOI.md').includes(EMPREINTE));
  assert.equal(h(EXTRAITS.plfss), EMPREINTE_PLFSS);
  assert.ok(lireTexte('sources/plfss/LISEZMOI.md').includes(EMPREINTE_PLFSS));
});

test('version 0.19.0 : extraits et images de pages, empreintes référencées dans leur LISEZMOI', async () => {
  const fs = await import('node:fs');
  for (const [f, [lisezmoi, h]] of Object.entries(EMPREINTES_019)) {
    assert.equal(crypto.createHash('sha256').update(fs.readFileSync(path.join(RACINE, f))).digest('hex'), h, f);
    assert.ok(lireTexte(lisezmoi).includes(h), `${f} : empreinte dans ${lisezmoi}`);
  }
});

test('écart de champ des hôpitaux publics : déficit 2024 et méthode des comptes de la santé transcrits à leur page ; explication cohérente', () => {
  const pages = pagesDe(EXTRAIT);
  const p87 = pages[DEFICIT_HP.page].split('\n');
  const i = p87.findIndex(l => l.includes(DEFICIT_HP.motif));
  assert.ok(i >= 0 && p87[i + 1].includes(DEFICIT_HP.suite), `déficit p. ${DEFICIT_HP.page}`);
  assert.equal(DEFICIT_HP.suite.split(' ')[0], String(DEFICIT_HP.v).replace('.', ','));
  // déficits de 2023 et de 2025, même page (contrôle des totaux reconstitués)
  for (const a of [2023, 2025]) assert.match(pages[DEFICIT_HP.page], new RegExp(`${String(DEFICITS[a]).replace('.', ',')} milliards`), `déficit ${a}`);
  assert.equal(DEFICITS[2024], DEFICIT_HP.v);
  for (const c of CITATIONS_ECART) assert.ok(pages[c.page].includes(c.texte), `p. ${c.page} : « ${c.texte} »`);
  for (const id of OFFREURS_EXDG) {
    const e = MO.GROUPES[id].ecart_champ, x = e.explication;
    assert.ok(x && x.valeurs.deficit_hopitaux_publics === DEFICIT_HP.v, `${id} : explication`);
    assert.ok(Math.abs(x.valeurs.non_explique - (-e.valeurs.ecart - DEFICIT_HP.v)) < 1e-6 && x.valeurs.non_explique > 0, `${id} : reste non expliqué`);
    assert.match(x.methode, /coûts de production/);
  }
});

test('MERRI : part des CHU en 2016 citée pour mémoire (Cour des comptes) ', () => {
  const p = pagesDe(EXTRAIT_MERRI)[MERRI_CHU.page];
  assert.ok(p.includes(MERRI_CHU.texte) && p.includes('En 2016, ces financements MERRI s’élèvent à 3,5 Md€'), 'phrase de la Cour des comptes');
  for (const id of OFFREURS_EXDG) {
    const m = MO.GROUPES[id].modes.find(x => x.id === 'migac');
    assert.match(m.financement.methode, /73\s% des MERRI allaient aux CHU en 2016/);
  }
  for (const k of ['ccomptes_2017_chu', 'plfss_2027_annexe6', 'anm_2024_merri']) assert.ok(donnees.sources.sources[k] && donnees.sources.sources[k].date_consultation === '2026-12-07', `source ${k}`);
});

test('lacunes : motifs appuyés sur les tableaux des fiches 17 et 23 à 25, pages extraites', () => {
  const pages = pagesDe(EXTRAIT);
  for (const l of LACUNES) {
    const refs = [...l.motif.matchAll(/p\. (\d+)(?: et (\d+))?/g)].flatMap(m => [m[1], m[2]]).filter(Boolean).map(Number);
    assert.ok(refs.length >= 2, `${l.offreurs} : pages citées`);
    for (const r of refs) assert.ok(pages[r], `${l.offreurs} : page ${r} absente de l’extrait`);
  }
  assert.match(pages[123], /Tableau 1 Consommation de soins courants des auxiliaires médicaux/);
  assert.match(pages[126], /Tableau 3 Répartition des dépenses des auxiliaires médicaux par financeur en 2025/);
  assert.ok(/Psychologues/.test(pages[126]) && /\b7,0\b/.test(pages[126]), 'part de la Sécurité sociale pour les psychologues');
  assert.match(pages[155], /Tableau 3 Financement de la consommation d’optique médicale par panier en 2025/);
  assert.match(pages[159], /Tableau 3 Financement de la consommation d’audioprothèses par panier en 2025/);
  assert.match(pages[164], /Lieu de dispensation/);
});

test('transcription : chaque valeur figure, dans l’ordre des années, sur sa ligne et à sa page', () => {
  const pages = { cns: pagesDe(EXTRAIT), plfss: pagesDe(EXTRAITS.plfss), plfss25: pagesDe(EXTRAITS.plfss25), placss: pagesDe(EXTRAITS.placss), igas: pagesDe(EXTRAITS.igas), anm: pagesDe(EXTRAITS.anm) };
  const lignes = OFFREURS.flatMap(d => [
    ...(d.totaux || [d.total]).map(l => ({ d, l, quoi: 'total' })),
    ...d.modes.flatMap(m => m.lignes.map(l => ({ d, l, quoi: m.id }))),
    ...(d.controles || []).flatMap(c => c.lignes.map(l => ({ d, l, quoi: c.libelle }))),
  ]);
  const exdg = { offreur: 'ex-DG' };
  lignes.push(...Object.entries(ANNEXE6).map(([k, l]) => ({ d: exdg, l, quoi: 'annexe 6 ' + k })), 
    ...[['annexe 6 2023', ANNEXE6_2023], ['PLACSS', PLACSS_2025], ['comptes des hôpitaux', COMPTES_EPS]].flatMap(([n, t]) => Object.entries(t).map(([k, l]) => ({ d: exdg, l, quoi: `${n} ${k}` }))),
    { d: exdg, l: REMISES_PUBLIC, quoi: 'remises' }, { d: exdg, l: PARTS_SOCLE, quoi: 'parts de la dotation socle des MERRI' });
  for (const { d, l, quoi } of lignes) {
    const texte = pages[l.extrait || 'cns'][l.page];
    assert.ok(texte, `${d.offreur} ${quoi} : page ${l.page} absente de l’extrait`);
    const suite = l.v.map(v => fmtM(v, l.decimales || 0)).map(x => x.replace(/ /g, '\\s')).join('\\s+');
    const re = new RegExp(`(^|\\s)${suite}(\\s|$)`);
    // le libellé peut commencer sur la ligne des montants ou sur la précédente (libellé coupé)
    const ls = texte.split('\n');
    const ok = ls.some((ligne, i) => re.test(ligne) && (ligne.includes(l.motif) || (i > 0 && ls[i - 1].includes(l.motif) && (l.coupe || !/\d/.test(ls[i - 1])))));
    assert.ok(ok, `${d.offreur} ${quoi} : « ${l.motif} » ${l.v.join(' ')} introuvable p. ${l.page}`);
  }
});

test('données servies identiques à l’import ; source au registre', () => {
  const { groupes, lacunes } = construire(lireExtrait(), donnees.consommation);
  assert.deepEqual(donnees.consommation.modes_remuneration, { groupes, lacunes });
  const s = donnees.sources.sources.drees_cns_2026_ouvrage;
  // modes de financement contrôlés le 7 décembre 2026 ; l'ouvrage a pu être consulté de nouveau depuis
  assert.ok(s && s.url && datesConsultation(s).includes('2026-12-07'));
});

test('chaque offreur a des modes (douze au plus) ou une lacune documentée ; aucun offreur n’a les deux', () => {
  const avec = new Set(Object.keys(MO.GROUPES)), sans = new Set(LACUNES.flatMap(l => l.offreurs));
  for (const o of donnees.consommation.offreurs) {
    assert.ok(avec.has(o.id) !== sans.has(o.id), `${o.id} : modes ou lacune, exclusivement`);
    if (avec.has(o.id)) assert.ok(MO.GROUPES[o.id].modes.length <= 12, `${o.id} : ${MO.GROUPES[o.id].modes.length} modes`);
  }
});

test('la somme des modes égale l’offreur, financeur par financeur, chaque année ; flux positifs', () => {
  for (const g of donnees.consommation.modes_remuneration.groupes) {
    const o = donnees.consommation.offreurs.find(x => x.id === g.offreur);
    for (const a of ANNEES) {
      for (const f of ['amo', 'etat', 'amc', 'menages']) {
        const s = somme(g.modes.map(m => m.financement.par_annee[a][f]));
        assert.ok(Math.abs(s - (o.financement.par_annee[a][f] || 0)) < 2e-6, `${g.offreur} ${a} ${f} : ${s}`);
        for (const m of g.modes) assert.ok(m.financement.par_annee[a][f] >= 0, `${g.offreur}.${m.id} ${a} ${f} négatif`);
      }
      // contrats, cotisations et modes de la structure ex-DG : Assurance maladie seule
      for (const m of g.modes.filter(x => x.regle === 'amo' || x.regle === 'structure')) {
        const x = m.financement.par_annee[a];
        assert.equal(x.etat + x.amc + x.menages, 0, `${g.offreur}.${m.id} ${a}`);
      }
    }
  }
});

test('hôpitaux publics et ESPIC : structure ex-DG de chaque année, commune hors dotation socle des MERRI, écart de champ', () => {
  const comps = Object.fromEntries(ANNEES.map(a => [a, composantesExDG(donnees.consommation, a)]));
  const totaux = Object.fromEntries(ANNEES.map(a => [a, somme(Object.values(comps[a]))]));
  const total = totaux[ANNEE_STRUCTURE];
  // 2024 et 2025 : séjours et actes externes = part « tarifs » du secteur ex-DG (PLACSS) ; en deçà des séjours tous secteurs (annexe 6)
  const t = PLACSS_2025.tarifs_dg;
  assert.ok(Math.abs(comps[2025].sejours + comps[2025].ace - t.v[2]) < 1e-9 && Math.abs(comps[2024].sejours + comps[2024].ace - t.v[2] / (1 + t.taux / 100)) < 1e-9, 'séjours ex-DG');
  assert.ok(comps[2024].sejours < ANNEXE6.mco.v[5] && comps[2023].sejours < ANNEXE6_2023.mco.v[5]);
  assert.equal(comps[2024].ace, 5301.0); assert.equal(comps[2025].ace, ANNEXE6_2027.mco.ace);
  // 2022, sans source : moyenne de 2021 et de 2023, signalée comme reportée
  for (const k of Object.keys(comps[2022])) assert.ok(Math.abs(comps[2022][k] - (comps[2021][k] + comps[2023][k]) / 2) < 1e-9, k);
  for (const id of OFFREURS_EXDG) for (const m of MO.GROUPES[id].modes.filter(x => x.regle === 'structure')) assert.deepEqual(Object.keys(m.financement.reports), ['2022'], `${id} ${m.id}`);
  // contrôle : total reconstitué et comptes de la santé, déficit des hôpitaux déduit, à 1 Md€ près ; 2021 et 2022, à 2 Md€ près
  for (const a of ANNEES) {
    const amo = somme(OFFREURS_EXDG.map(id => donnees.consommation.offreurs.find(o => o.id === id).financement.par_annee[a].amo));
    const reste = amo - (DEFICITS[a] || 0) - totaux[a] / 1000;
    assert.ok(Math.abs(reste) < (DEFICITS[a] ? 1 : 2), `${a} : reste ${reste.toFixed(2)} Md€`);
  }
  // les images de l'annexe 6 du PLFSS 2027 sont transcrites dans le LISEZMOI
  const lisezmoi = lireTexte('sources/plfss/LISEZMOI.md');
  for (const bloc of Object.values(ANNEXE6_2027)) for (const v of Object.values(bloc)) assert.ok(lisezmoi.includes(fmtM(v, 1)), `2025 : ${v}`);
  const S = SOCLE_MERRI.v, ratio = S / total;
  const hs = (a, k) => (comps[a][k] - (k === 'migac' ? ratio * totaux[a] : 0)) / (totaux[a] * (1 - ratio));
  // parts de la dotation socle : rattachement exhaustif hors SSA, somme égale à 1, CHU en tête
  assert.deepEqual(Object.values(RATTACHEMENT_SOCLE).flat().sort(), PARTS_SOCLE.colonnes.filter(c => c !== 'SSA').sort());
  assert.ok(Math.abs(somme(OFFREURS_EXDG.map(partSocle)) - 1) < 1e-12 && partSocle('chu_chr') > 0.8);
  for (const a of ANNEES) {
    const amoTrois = somme(OFFREURS_EXDG.map(id => donnees.consommation.offreurs.find(o => o.id === id).financement.par_annee[a].amo));
    let socles = 0;
    for (const id of OFFREURS_EXDG) {
      const g = MO.GROUPES[id], modes = g.modes.filter(m => m.regle === 'structure');
      const amo = somme(modes.map(m => m.financement.par_annee[a].amo));
      const socle = partSocle(id) * S / total * amoTrois;
      socles += socle;
      for (const m of modes) {
        const v = m.financement.par_annee[a].amo - (m.id === 'migac' ? socle : 0);
        assert.ok(Math.abs(v / (amo - socle) - hs(a, m.id)) < 1e-5, `${a} ${id} ${m.id} : part hors dotation socle`);
        assert.equal(m.financement.statut, 'estime');
      }
    }
    // la dotation socle des trois offreurs égale sa part dans le total ex-DG, rapportée à leur financement
    assert.ok(Math.abs(socles - S / total * amoTrois) < 1e-6, `${a} : dotation socle conservée`);
  }
  const migac = id => MO.GROUPES[id].modes.find(m => m.id === 'migac');
  for (const id of OFFREURS_EXDG) assert.match(migac(id).financement.methode, /dotation socle des MERRI de l’offreur/);
  const partMigac = id => migac(id).financement.par_annee[ANNEE_STRUCTURE].amo / donnees.consommation.offreurs.find(o => o.id === id).financement.par_annee[ANNEE_STRUCTURE].amo;
  assert.ok(partMigac('chu_chr') > partMigac('espic') && partMigac('espic') > partMigac('ch'), 'MIGAC : part plus forte pour les CHU');
  const mig = lireTexte(EXTRAIT_MIG).split('\n').find(l => l.startsWith(`ligne ${SOCLE_MERRI.ligne}\t`));
  assert.ok(mig && mig.includes(SOCLE_MERRI.motif) && Math.abs(Number(mig.split('\t').pop()) - S) < 0.05, 'dotation socle 2024 dans le classeur');
  assert.ok(pagesDe(EXTRAITS.anm)[2].includes(`pour un total de ${PARTS_SOCLE.total} MdD en 2023`), 'total de la dotation socle 2023');
  const e = MO.GROUPES.ch.ecart_champ;
  assert.ok(e && Math.abs(e.valeurs.source - total / 1000) < 1e-6 && Math.abs(e.valeurs.ecart - (e.valeurs.source - e.valeurs.noeud)) < 1e-6);
  const s = donnees.sources.sources.plfss_2026_annexe6;
  assert.ok(s && s.url && s.date_consultation === '2026-12-07');
});

test('insertion des modes : sommes conservées, toutes années, CSBM et DCSi, financeurs détaillés ou non, offreur détaillé ou non', () => {
  // groupes communs : tests/modes-communs.test.mjs
  for (const o of Object.keys(MO.GROUPES).filter(x => !MO.COMMUNS[x])) for (const annee of ANNEES) for (const perimetre of ['csbm', 'dcsi']) for (const detailFin of [false, true]) {
    for (const membres of [false, true]) {
      if (membres && !modele.NIVEAUX.aMembres(o)) continue;
      const opts = { perimetre, detailOff: true, detailFin, ...(membres ? { detailMembres: o } : {}) };
      const ctx = `${o} ${annee} ${perimetre} fin=${+detailFin} membres=${+membres}`;
      const sans = modele.buildGraph(annee, opts), avec = modele.buildGraph(annee, { ...opts, modes: o });
      // nœuds inchangés (financeurs, offreurs, membres, aval)
      for (const n of Object.values(sans.nodes)) {
        assert.ok(avec.nodes[n.id], `${ctx} : ${n.id} absent`);
        assert.ok(Math.abs(avec.nodes[n.id].value - n.value) < PRES, `${ctx} : ${n.id} ${avec.nodes[n.id].value} ≠ ${n.value}`);
        assert.equal(avec.nodes[n.id].prov.statut, n.prov.statut, `${ctx} : statut de ${n.id}`);
      }
      // chaque mode : entrées = sorties = son financement de l'année
      const liste = MO.modesAnnee(o, annee);
      for (const m of liste) {
        const n = avec.nodes[m.id];
        if (m.valeur < 1e-6) continue;
        assert.ok(n, `${ctx} : mode ${m.id} absent`);
        assert.ok(Math.abs(entrees(avec, m.id) - m.valeur) < 1e-6 && Math.abs(sorties(avec, m.id) - m.valeur) < 1e-6, `${ctx} : ${m.id}`);
      }
      // financeur par financeur : flux vers les modes = flux vers l'offreur sans les modes
      const cibles = MO.cibles(sans, o);
      for (const f of Object.values(sans.nodes).filter(n => n.kind === 'financeur')) {
        const avant = somme(sans.links.filter(l => l.a === f.id && cibles.includes(l.b)).map(l => l.value));
        const apres = somme(avec.links.filter(l => l.a === f.id && avec.nodes[l.b].kind === 'mode').map(l => l.value));
        assert.ok(Math.abs(avant - apres) < PRES, `${ctx} : ${f.id} ${apres} ≠ ${avant}`);
      }
      for (const t of cibles) assert.ok(Math.abs(entrees(avec, t) - entrees(sans, t)) < PRES, `${ctx} : entrées de ${t}`);
      assert.ok(avec.links.every(l => l.value > 0), `${ctx} : flux positifs`);
    }
  }
});

test('vues isolées : offreur, famille d’un seul offreur et mode, par mode de financement ; pas de modes pour un membre', () => {
  const total = g => somme(Object.values(g.nodes).filter(n => n.col === 0).map(n => n.value));
  for (const a of [2021, 2025]) {
    for (const [entite, offreur] of [['mg', 'mg'], ['agg_pharma', 'pharmacies'], ['cliniques', 'cliniques'], ['chu_chr', 'chu_chr'], ['agg_espic', 'espic'], ['mode.ch.migac', 'ch'], ['mode.mg.fmt', 'mg'], ['mode.transports.garde', 'transports']]) {
      if (!modele.NIVEAUX.estMembre(entite) && !MO.estMode(entite) && !modele.buildGraph(a, { perimetre: 'csbm', detailOff: true }).nodes[entite] && !modele.AGG_ACTEURS.some(x => x.id === entite)) continue;
      const e = { ...lireEtat('', modele), year: a, entite, isoler: true, modes: true };
      const v = grapheDeLaVue(modele, e, a);
      assert.equal(v.opts.modes, offreur, `${entite} ${a}`);
      assert.ok(Object.values(v.graphe.nodes).some(n => n.kind === 'mode'), `${entite} ${a} : modes affichés`);
      const sansModes = grapheDeLaVue(modele, { ...e, modes: false, entite: MO.estMode(entite) ? offreur : entite }, a);
      if (!MO.estMode(entite)) assert.ok(Math.abs(total(v.graphe) - total(sansModes.graphe)) < 1e-6, `${entite} ${a} : total de la vue`);
    }
  }
  // membre de niveau 2 : pas de modes ; « Par mode » l'emporte sur « Détailler »
  assert.ok(!MO.modesPossibles('spec_ophtalmologie'));
  const det = grapheDeLaVue(modele, { ...lireEtat('', modele), entite: 'ms', isoler: true, detailler: true, modes: true });
  assert.equal(det.opts.modes, 'ms');
  assert.ok(!det.opts.detailMembres && !Object.values(det.graphe.nodes).some(n => n.membreDe));
  // ONDAM : pas de modes ; offreur sans modes : commande sans effet
  const ondam = grapheDeLaVue(modele, { ...lireEtat('', modele), perimetre: 'ondam', entite: 'agg_med', isoler: true, modes: true });
  assert.ok(!ondam.opts.modes);
  const ch = grapheDeLaVue(modele, { ...lireEtat('', modele), entite: 'autres_ps', isoler: true, modes: true });
  assert.ok(!ch.opts.modes && !Object.values(ch.graphe.nodes).some(n => n.kind === 'mode'));
  // vue par défaut inchangée
  const defaut = grapheDeLaVue(modele, lireEtat('', modele));
  assert.ok(!Object.values(defaut.graphe.nodes).some(n => n.kind === 'mode'));
});

test('adresse : modes=1, mode adressable, valeurs invalides ramenées à la vue par défaut', () => {
  const lire = q => lireEtat(q, modele);
  const allerRetour = q => ecrireEtat(lire(q), modele);
  assert.equal(allerRetour('entite=mg&isoler=1&modes=1'), 'entite=mg&isoler=1&modes=1');
  assert.equal(allerRetour('entite=mode.mg.fmt'), 'entite=mode.mg.fmt&isoler=1&modes=1');
  assert.equal(allerRetour('entite=mode.mg.fmt&perimetre=ondam'), 'perimetre=ondam&entite=mg');
  // ancien mode « Structures territoriales » (jusqu’à la version 0.30.0) : catégorie « Structures d’exercice coordonné »
  assert.equal(allerRetour('entite=mode.mg.structures'), 'entite=agg_exercice_coordonne');
  assert.equal(allerRetour('entite=mg&modes=1'), 'entite=mg', 'sans isolement');
  assert.equal(allerRetour('entite=autres_ps&isoler=1&modes=1'), 'entite=autres_ps&isoler=1&detailler=1', 'offreur sans modes : zoom décomposé (0.22.0)');
  assert.equal(allerRetour('entite=agg_espic&isoler=1&modes=1'), 'entite=agg_espic&isoler=1&modes=1', 'famille d’un seul offreur (ESPIC)');
  assert.equal(allerRetour('entite=agg_med&isoler=1&modes=1'), 'entite=agg_med&isoler=1&detailler=1', 'famille de plusieurs offreurs');
  assert.equal(allerRetour('entite=mode.mg.inconnu&isoler=1&modes=1'), '', 'mode inconnu');
  assert.equal(allerRetour('entite=mg&isoler=1&modes=oui'), 'entite=mg&isoler=1&detailler=1');
  assert.equal(allerRetour('entite=agg_pharma&isoler=1&modes=1&perimetre=dcsi'), 'perimetre=dcsi&entite=agg_pharma&isoler=1&modes=1');
  assert.equal(allerRetour('entite=ms&isoler=1&detailler=1&modes=1'), 'entite=ms&isoler=1&modes=1', '« Par mode » l’emporte sur « Détailler »');
  assert.equal(allerRetour('entite=spec_ophtalmologie&modes=1'), 'entite=spec_ophtalmologie&isoler=1', 'membre : pas de modes');
});

test('recherche : Asalée, ROSP, GHS mènent aux modes, ACI, MSP, CPTS aux structures d’exercice coordonné ; chaque entité citée existe', () => {
  const index = indexDesEntites(modele, donnees, 2025);
  for (const [q, id] of [['ACI', 'agg_exercice_coordonne'], ['MSP', 'msp'], ['CPTS', 'cpts'], ['Asalée', 'mode.mg.protocoles'], ['ROSP', 'mode.mg.rosp'], ['GHS', 'mode.cliniques.mco'], ['forfait patientèle', 'mode.mg.fmt'], ['PDSA', 'mode.mg.pds']]) {
    assert.ok(rechercher(index, q).some(e => e.id === id), `« ${q} » → ${id}`);
  }
  for (const s of donnees.recherche.synonymes) for (const id of [].concat(s.entites)) if (id.startsWith('mode.')) assert.ok(MO.estMode(id), id);
  const e = index.find(x => x.id === 'mode.mg.fmt');
  // un mode est sélectionné dans le zoom de son offreur, par mode de financement
  assert.equal(ecrireEtat({ ...lireEtat('', modele), ...e.etat }, modele), 'entite=mg&isoler=1&modes=1&selection=mode.mg.fmt');
  // les lignes « Structures territoriales » ne sont plus des modes des médecins
  for (const o of ['mg', 'ms']) assert.ok(!MO.estMode(`mode.${o}.structures`), o);
});

test('navigateur : commande, colonne des modes, fiche, téléphone, accessibilité', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');
  const axe = async page => {
    await page.addScriptTag({ path: AXE });
    return page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] }))
      .violations.map(v => `${v.id} : ${v.help} — ${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')}`));
  };
  try {
    const { page, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie', reducedMotion: 'reduce' });
    await t.test('page d’arrivée sans colonne des modes', async () => {
      assert.equal(await page.locator('[data-col="0.5"]').count(), 0);
    });
    await t.test('en-tête « Modes de financement » : grisé, puis actif sur un offreur qui en a ; il insère la colonne, l’adresse la porte ; jamais d’office', async () => {
      const entete = page.locator('[data-entete="modes"]');
      assert.equal(await entete.count(), 0, 'vue d’ensemble : masqué (version 0.71.0)');
      await page.goto(env.adresse + '?entite=mg');
      await page.waitForSelector('[data-noeud]');
      assert.equal(await entete.getAttribute('role'), 'button', 'offreur sélectionné qui a des modes : actif');
      await page.locator('[data-noeud="mg"]').click(); // second clic : zoom (« Zoomer » a disparu en 0.71.0)
      await page.waitForURL(/isoler=1/);
      assert.match(page.url(), /detailler=1/, 'composantes d’office');
      assert.equal(await page.locator('[data-col="0.5"]').count(), 0, 'pas de modes d’office');
      assert.equal(await entete.getAttribute('aria-pressed'), 'false');
      await entete.click();
      await page.waitForSelector('[data-noeud^="mode.mg."]');
      await dessinAJour(page);
      // dix modes : les lignes « Structures territoriales » forment les maisons de santé et les CPTS (0.31.0) ;
      // « Autres contrats » n'est pas prise pour leurs accords (version 0.35.1)
      assert.equal(await page.locator('g[data-noeud^="mode.mg."]').count(), 10);
      assert.match(page.url(), /modes=1/);
      assert.match(page.url(), /isoler=1/);
      assert.doesNotMatch(page.url(), /detailler=1/, 'modes et composantes s’excluent');
      assert.equal(await entete.getAttribute('aria-pressed'), 'true');
      // libellé complet ou réduit selon la place (« PAIEMENT ») ; nom accessible complet
      assert.match(await entete.locator('text').textContent(), /FINANCEMENT/);
      assert.equal(await entete.getAttribute('aria-label'), 'Modes de financement');
      // au clavier : Entrée retire la colonne, à nouveau l'insère
      await entete.focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => !document.querySelector('[data-col="0.5"]'));
      await page.keyboard.press('Enter');
      await page.waitForSelector('[data-noeud^="mode.mg."]');
    });
    await t.test('fiche d’un mode : description, méthode, retour à l’offreur', async () => {
      await page.locator('[data-noeud="mode.mg.protocoles"]').click();
      const fiche = page.locator('.hf-panneau');
      await fiche.waitFor();
      assert.match(page.url(), /entite=mg&isoler=1&modes=1&selection=mode\.mg\.protocoles/, 'le mode est sélectionné dans le zoom');
      assert.match(await fiche.textContent(), /Asalée|protocoles de coopération/i);
      assert.match(await fiche.textContent(), /Mode de financement/i);
      // pointeur hors du diagramme, fin des transitions d'opacité
      await page.mouse.move(2, 2);
      await page.waitForTimeout(400);
      assert.deepEqual(await axe(page), []);
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !location.search.includes('selection='));
      assert.doesNotMatch(page.url(), /selection=/, 'Échap quitte la sélection intérieure, le zoom est gardé');
      await page.waitForSelector('[data-noeud^="mode.mg."]');
    });
    await t.test('accessibilité de la vue par mode (WCAG 2.1 AA), dans les deux styles', async () => {
      await page.mouse.move(2, 2);
      assert.deepEqual(await axe(page), []);
      await page.goto(env.adresse + '?entite=cliniques&isoler=1&modes=1&style=editorial');
      await page.waitForSelector('[data-noeud^="mode.cliniques."]');
      await page.mouse.move(2, 2);
      assert.deepEqual(await axe(page), []);
    });
    await t.test('fiche d’un offreur : rubrique des modes ; écart de champ pour un hôpital ; lacune pour les autres auxiliaires', async () => {
      // rubrique dans l'onglet « Détail » (version 0.71.0)
      await page.goto(env.adresse + '?entite=mg');
      await onglet(page, 'detail');
      await page.locator('.hf-modes [data-mode="mode.mg.protocoles"]').waitFor();
      // un offreur sans composantes : l'en-tête insère aussi ses modes
      await page.goto(env.adresse + '?entite=agg_pharma');
      await page.locator('[data-entete="modes"]').click();
      await page.waitForSelector('[data-col="0.5"]');
      assert.match(page.url(), /entite=agg_pharma&isoler=1&modes=1/);
      await page.goto(env.adresse + '?entite=ch');
      await onglet(page, 'detail');
      await page.locator('.hf-modes [data-mode="mode.ch.migac"]').waitFor();
      assert.match(await page.locator('.hf-modes').textContent(), /Écart de champ/);
      await page.goto(env.adresse + '?entite=autres_ps');
      await onglet(page, 'detail');
      await page.locator('.hf-modes').waitFor();
      assert.match(await page.locator('.hf-modes').textContent(), /par profession/);
    });
    await t.test('hôpitaux publics par mode : colonne et accessibilité', async () => {
      await page.goto(env.adresse + '?entite=chu_chr&isoler=1&modes=1');
      await page.waitForSelector('[data-noeud="mode.chu_chr.migac"]');
      await page.mouse.move(2, 2);
      assert.equal(await page.locator('g[data-noeud^="mode.chu_chr."]').count(), 11);
      assert.deepEqual(await axe(page), []);
    });
    assert.deepEqual(journal.erreurs, []);
    assert.deepEqual(journal.horsOrigine, []);
    await page.context().close();

    await t.test('téléphone (390 × 844) : sans débordement, modes dessinés', async () => {
      const { page: tel, journal: j } = await ouvrir(env, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, volet: 'replie' });
      await tel.goto(env.adresse + '?entite=mg&isoler=1&modes=1');
      await tel.waitForSelector('[data-noeud^="mode.mg."]');
      await dessinAJour(tel);
      assert.equal(await debordement(tel), 0);
      assert.deepEqual(j.erreurs, []);
      await tel.context().close();
    });
  } finally {
    await env.fermer();
  }
});
