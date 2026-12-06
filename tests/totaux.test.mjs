// Totaux : pour chaque année, périmètre et niveau de détail, les colonnes du
// diagramme égalent les agrégats publiés (CSBM, DCSi, ONDAM), sans calage ;
// la colonne des financeurs reproduit les montants et les parts officiels de
// financement ; la somme des postes égale la CSBM ; les sous-objectifs de
// l'ONDAM somment à l'ONDAM, à l'écart d'arrondi de publication près, affiché.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout, combinaisons, decrire, ANNEES, DETAILS } from './aides.mjs';

const { donnees, modele } = await chargerTout();
const A = donnees.agregats, C = donnees.consommation;
const somme = (liste, f = x => x.value) => liste.reduce((s, x) => s + f(x), 0);
// Tolérance : 1 000 € (les montants de la DREES sont publiés au millier d'euros).
const TOL = 1e-6;
const proche = (a, b, tol = TOL) => Math.abs(a - b) <= tol;

// Répartition entre financeurs produite par le diagramme et différente des parts
// officielles : vide depuis le lot 1 (financement repris poste par poste de la DREES).
const ECARTS_FINANCEMENT_CONNUS = {};

// Écarts d'arrondi de publication de l'ONDAM (ONDAM − somme des sous-objectifs
// publiés, Md€), affichés dans la vue ONDAM.
const ECARTS_ARRONDI_ONDAM = { 2024: 0.1 };

test('chaque combinaison année × périmètre × détail égale l’agrégat publié (financeurs et postes)', () => {
  for (const c of combinaisons()) {
    const g = modele.buildGraph(c.annee, c.opts);
    const enr = A.annees[c.annee][c.opts.perimetre];
    assert.equal(g.total, enr.valeur, decrire(c));
    const ns = Object.values(g.nodes);
    const financeurs = somme(ns.filter(n => n.kind === 'financeur'));
    const postes = somme(ns.filter(n => n.col === 1));
    assert.ok(proche(financeurs, enr.valeur), `${decrire(c)} : financeurs ${financeurs} pour ${enr.valeur}`);
    assert.ok(proche(postes, enr.valeur), `${decrire(c)} : postes ${postes} pour ${enr.valeur}`);
  }
});

test('CSBM : la somme des offreurs égale la CSBM publiée, chaque année', () => {
  for (const annee of ANNEES) {
    const total = somme(C.offreurs, o => somme(Object.values(o.financement.par_annee[annee]), x => x));
    assert.ok(proche(total, A.annees[annee].csbm.valeur), `${annee} : ${total}`);
  }
});

test('DCSi : CSBM + postes hors CSBM de la DCSi = DCSi publiée, chaque année', () => {
  const hors = C.postes_hors_csbm.filter(p => p.perimetres.includes('dcsi'));
  for (const annee of ANNEES) {
    const total = A.annees[annee].csbm.valeur + somme(hors, p => somme(Object.values(p.financement.par_annee[annee]), x => x));
    assert.ok(proche(total, A.annees[annee].dcsi.valeur), `${annee} : ${total}`);
  }
});

test('financement : montants de chaque financeur égaux aux montants officiels (CSBM et DCSi, détail compris)', () => {
  for (const annee of ANNEES) for (const [perimetre, cle] of [['csbm', 'financement_csbm'], ['dcsi', 'financement_dcsi']]) {
    const officiel = A.annees[annee][cle].valeurs;
    const agrege = modele.buildGraph(annee, { perimetre });
    for (const f of modele.FINANCEURS) {
      const attendu = f.composantes.reduce((s, c) => s + (officiel[c] || 0), 0);
      const obtenu = agrege.nodes[f.id] ? agrege.nodes[f.id].value : 0;
      assert.ok(proche(obtenu, attendu), `${annee} ${perimetre} ${f.id} : ${obtenu} pour ${attendu}`);
    }
    const detaille = modele.buildGraph(annee, { perimetre, detailFin: true });
    for (const id of Object.keys(officiel)) {
      const obtenu = detaille.nodes[id] ? detaille.nodes[id].value : 0;
      assert.ok(proche(obtenu, officiel[id]), `${annee} ${perimetre} détail ${id} : ${obtenu} pour ${officiel[id]}`);
    }
  }
});

test('financement de la CSBM : parts du diagramme égales aux parts officielles, et au bandeau', () => {
  for (const annee of ANNEES) {
    const g = modele.buildGraph(annee, { perimetre: 'csbm' });
    const officiel = A.annees[annee].financement_csbm.valeurs, csbm = A.annees[annee].csbm.valeur;
    assert.equal(ECARTS_FINANCEMENT_CONNUS[annee], undefined);
    for (const f of modele.FINANCEURS) {
      const part = (g.nodes[f.id] ? g.nodes[f.id].value : 0) / g.total;
      const attendue = f.composantes.reduce((s, c) => s + (officiel[c] || 0), 0) / csbm;
      assert.ok(proche(part, attendue, 1e-9), `${annee} ${f.id} : ${part} pour ${attendue}`);
      assert.ok(proche(part, modele.YEARS[annee].fin[f.id], 1e-9), `${annee} ${f.id} : bandeau ${modele.YEARS[annee].fin[f.id]}`);
    }
    // reste à charge du bandeau = nœud « Ménages » du diagramme
    assert.ok(proche(modele.YEARS[annee].csbm * modele.YEARS[annee].fin.menages, g.nodes.menages.value), `${annee} reste à charge`);
  }
});

test('les montants officiels de financement somment à l’agrégat', () => {
  for (const annee of ANNEES) {
    const a = A.annees[annee];
    assert.ok(proche(somme(Object.values(a.financement_csbm.valeurs), x => x), a.csbm.valeur), `${annee} CSBM`);
    assert.ok(proche(somme(Object.values(a.financement_dcsi.valeurs), x => x), a.dcsi.valeur), `${annee} DCSi`);
  }
});

test('ONDAM : les sous-objectifs somment à l’ONDAM publié, à l’écart d’arrondi affiché près', () => {
  for (const annee of ANNEES) {
    const so = A.annees[annee].ondam_sous_objectifs.valeurs;
    assert.deepEqual(Object.keys(so).sort(), C.ondam.sous_objectifs.map(s => s.id).sort(), `${annee} : sous-objectifs`);
    const ecart = A.annees[annee].ondam.valeur - somme(Object.values(so), x => x);
    assert.ok(proche(ecart, ECARTS_ARRONDI_ONDAM[annee] || 0, 1e-9), `${annee} : écart ${ecart}`);
    const g = modele.buildGraph(annee, { perimetre: 'ondam' });
    const noeud = g.nodes[modele.ID_ECART_ONDAM];
    if (ECARTS_ARRONDI_ONDAM[annee]) assert.ok(noeud && proche(noeud.value, ecart, 1e-9) && noeud.kind === 'ecart', `${annee} : nœud d'écart`);
    else assert.equal(noeud, undefined, `${annee} : pas d'écart attendu`);
  }
});

test('ONDAM : chaque sous-objectif est réparti intégralement entre ses postes', () => {
  for (const annee of ANNEES) {
    const g = modele.buildGraph(annee, { perimetre: 'ondam' });
    for (const so of C.ondam.sous_objectifs) {
      const total = somme(Object.values(g.nodes).filter(n => n.so === so.id));
      const attendu = A.annees[annee].ondam_sous_objectifs.valeurs[so.id];
      assert.ok(proche(total, attendu, 1e-9), `${annee} ${so.id} : ${total} pour ${attendu}`);
    }
  }
});

test('le détail des financeurs conserve le total « Assurance maladie + État »', () => {
  for (const annee of ANNEES) for (const perimetre of ['csbm', 'dcsi']) for (const d of DETAILS) {
    if (d.detailFin) continue;
    const agrege = modele.buildGraph(annee, { perimetre, ...d });
    const detaille = modele.buildGraph(annee, { perimetre, ...d, detailFin: true });
    const sd = modele.FIN_DETAIL.reduce((s, f) => s + (detaille.nodes[f.id] ? detaille.nodes[f.id].value : 0), 0);
    assert.ok(proche(sd, agrege.nodes.secu.value), `${annee} ${perimetre} : ${sd} contre ${agrege.nodes.secu.value}`);
  }
});

test('aucun flux de financement négatif', () => {
  for (const c of combinaisons()) {
    for (const l of modele.buildGraph(c.annee, c.opts).links) assert.ok(l.value >= 0, `${decrire(c)} : ${l.a}>${l.b} ${l.value}`);
  }
});
