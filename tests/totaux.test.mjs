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

// Version 0.36.0 : écart affiché, jamais absorbé, dans la vue ONDAM.
test('ONDAM : les indemnités journalières égalent leur montant publié', () => {
  for (const annee of ANNEES) {
    const g = modele.buildGraph(annee, { perimetre: 'ondam' });
    const publie = A.annees[annee].ij.valeur;
    assert.ok(g.nodes.ij && proche(g.nodes.ij.value, publie, 1e-12), `${annee} : ${g.nodes.ij && g.nodes.ij.value} pour ${publie}`);
    assert.equal(g.nodes.ij.prov.statut, A.annees[annee].ij.statut, `${annee} : statut des indemnités journalières`);
  }
});

// Part Sécurité sociale (assiette de la vue ONDAM) d'un mode de financement transféré.
const honorairesClinique = (annee, t) => {
  const mode = C.modes_remuneration.groupes.find(g => g.offreur === t.offreur).modes.find(m => m.id === t.mode);
  const m = mode.financement.par_annee[annee] || {};
  return C.ondam.assiette_financeurs.reduce((s, c) => s + (m[c] || 0), 0);
};

test('ONDAM : honoraires des praticiens en clinique rangés en soins de ville (version 0.38.0), CSBM inchangée', () => {
  const p = C.ondam.postes.find(x => x.id === 'agg_med');
  assert.deepEqual(p.transferts.map(t => [t.de, t.offreur, t.mode]), [['agg_es_priv', 'cliniques', 'honoraires']]);
  for (const annee of ANNEES) {
    const avec = modele.buildGraph(annee, { perimetre: 'ondam' });
    const h = honorairesClinique(annee, p.transferts[0]);
    assert.ok(h > 3 && h < 6, `${annee} : ${h}`);
    for (const id of ['agg_med', 'agg_es_priv']) {
      assert.equal(avec.nodes[id].prov.statut, 'estime', `${annee} : ${id} estimé`);
      assert.match(avec.nodes[id].methodeOndam || '', /clinique/, `${annee} : méthode de ${id}`);
    }
    // vue CSBM : les cliniques gardent leurs honoraires
    const csbm = modele.buildGraph(annee, { perimetre: 'csbm' });
    const cl = C.offreurs.find(o => o.id === 'cliniques').financement.par_annee[annee];
    assert.ok(proche(csbm.nodes.agg_es_priv.value, Object.values(cl).reduce((s, x) => s + x, 0)), `${annee} : CSBM des cliniques`);
  }
  // libellés des écarts choisis par l'auteur
  const N = Object.fromEntries(donnees.nomenclature.noeuds_ecart.map(e => [e.id, e.libelle]));
  assert.equal(N.ecart_ondam_so_ville_reste, 'Soins de ville hors CSBM');
  assert.equal(N.ecart_ondam_so_etab_depasse, 'Déficit hospitalier et autres écarts');
});

test('ONDAM : lignes publiées en ville, établissements à leur assiette de la CSBM, reste du sous-objectif affiché à part', () => {
  const ASSIETTE = C.ondam.assiette_financeurs;
  const parRegroupement = annee => {
    const r = {};
    for (const o of C.offreurs) {
      const m = o.financement.par_annee[annee] || {};
      r[o.regroupement] = (r[o.regroupement] || 0) + ASSIETTE.reduce((s, c) => s + (m[c] || 0), 0);
    }
    return r;
  };
  // accords des maisons de santé et des CPTS (version 0.37.0) : montants dus au
  // titre de l'exercice à la place de la part de ces offreurs dans la CSBM
  const accords = (annee, id) => {
    const p = C.ondam.postes.find(x => x.id === id);
    if (!p || !p.accords) return 0;
    return ['msp', 'cpts'].reduce((s, o) => {
      const v = p.accords[o].par_annee[annee];
      const m = C.offreurs.find(x => x.id === o).financement.par_annee[annee] || {};
      return s + v - ASSIETTE.reduce((t, c) => t + (m[c] || 0), 0);
    }, 0);
  };
  let reste = 0, depasse = 0;
  for (const annee of ANNEES) {
    const g = modele.buildGraph(annee, { perimetre: 'ondam' });
    const r = parRegroupement(annee);
    for (const p of C.ondam.postes) if (p.accords) r[p.id] += accords(annee, p.id);
    // honoraires des praticiens en clinique (version 0.38.0) : des établissements privés aux médecins libéraux
    for (const p of C.ondam.postes) for (const t of p.transferts || []) {
      const h = honorairesClinique(annee, t);
      r[p.id] += h; r[t.de] -= h;
    }
    for (const so of C.ondam.sous_objectifs) {
      if (so.postes.length < 2) continue;
      const montant = A.annees[annee].ondam_sous_objectifs.valeurs[so.id];
      let assiettes = 0;
      // version 0.93 : soins de ville, lignes publiées par la Commission des comptes
      const PP = C.ondam.postes_publies.par_annee[annee], ville = so.id === 'so_ville';
      if (ville) assiettes = PP.honoraires_medicaux + PP.honoraires_paramedicaux + PP.biologie + PP.transports + PP.medicaments + PP.dispositifs + A.annees[annee].ij.valeur;
      else for (const id of so.postes) {
        const p = C.ondam.postes.find(x => x.id === id);
        assiettes += p.assiette === 'poste_hors_csbm' ? A.annees[annee][C.postes_hors_csbm.find(x => x.id === id).montant_agregat].valeur
          : (p.regroupements || [id]).reduce((s, x) => s + (r[x] || 0), 0);
      }
      const ecart = montant - assiettes;
      const nR = g.nodes[`ecart_ondam_${so.id}_reste`], nD = g.nodes[`ecart_ondam_${so.id}_depasse`];
      const ctx = `${annee} ${so.id}`;
      if (ecart > 0) {
        reste++;
        assert.ok(nR && proche(nR.value, ecart, 1e-9) && nR.kind === 'ecart' && nR.col === 1 && nR.so === so.id, `${ctx} : reste ${ecart}`);
        assert.equal(nR.prov.statut, 'calcule', `${ctx} : statut du reste`);
        assert.ok(!nD, `${ctx} : pas de dépassement`);
        // chaque poste mesuré par la CSBM garde son assiette
        for (const [k, id] of Object.entries(C.ondam.postes_publies.repartition)) if (ville && typeof id === 'string' && id !== 'agg_paramed') assert.ok(proche(g.nodes[id].value, PP[k], 1e-9), `${ctx} : ${id} au montant publié`);
        if (!ville) for (const id of so.postes) {
          const p = C.ondam.postes.find(x => x.id === id);
          if (p.assiette !== 'regroupement') continue;
          const a = (p.regroupements || [id]).reduce((s, x) => s + (r[x] || 0), 0);
          assert.ok(proche(g.nodes[id].value, a, 1e-9) && !g.nodes[id].excedent, `${ctx} : ${id} à son assiette`);
        }
      } else {
        depasse++;
        assert.ok(nD && proche(nD.value, -ecart, 1e-9) && nD.kind === 'ecart' && nD.col === 0, `${ctx} : dépassement ${-ecart}`);
        assert.ok(!nR, `${ctx} : pas de reste`);
        // hauteur d'un poste = son assiette ; montant = part du sous-objectif
        for (const id of so.postes) {
          const p = C.ondam.postes.find(x => x.id === id);
          if (p.assiette !== 'regroupement') continue;
          const a = (p.regroupements || [id]).reduce((s, x) => s + (r[x] || 0), 0);
          assert.ok(proche(g.nodes[id].value + (g.nodes[id].excedent || 0), a, 1e-9), `${ctx} : ${id}, hauteur à l'assiette`);
        }
        const flux = g.links.filter(l => l.a === nD.id).reduce((s, l) => s + l.value, 0);
        assert.ok(proche(flux, nD.value, 1e-9), `${ctx} : flux du dépassement`);
      }
    }
    // la colonne des postes (montants) somme toujours à l'ONDAM publié
    const postes = somme(Object.values(g.nodes).filter(n => n.col === 1));
    assert.ok(proche(postes, A.annees[annee].ondam.valeur, 1e-9), `${annee} : postes ${postes}`);
  }
  assert.ok(reste > 0 && depasse > 0, 'les deux cas sont couverts par les données');
});

test('ONDAM sans écarts : répartition au prorata de l’original, sans nœud non rapproché', () => {
  for (const annee of ANNEES) {
    const g = modele.buildGraph(annee, { perimetre: 'ondam', ecarts: false });
    assert.ok(!Object.keys(g.nodes).some(id => modele.estEcartOndam(id)), `${annee}`);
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
