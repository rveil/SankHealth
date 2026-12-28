// Lot 3 — mise en perspective, index des entités et recherche.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout, ANNEES } from './aides.mjs';
import { etatParDefaut } from '../src/etat.js';
import { evolution, evolutionMontree, rang, parFinanceur, financementAgregat, ratios, montantEntite, contexte, effectif } from '../src/perspective.js';
import { indexDesEntites, rechercher, normaliser, entreeDe, TYPES } from '../src/index-entites.js';
import { grapheDeLaVue, noeudsDeLEntite } from '../src/vue.js';

const { donnees, modele } = await chargerTout();
const E = etatParDefaut(modele);
const Y = modele.DEFAULT_YEAR;
const TOL = 1e-6;

test('évolution : une valeur par année, variation en Md€ et en %, statut au mieux calculé', () => {
  const ev = evolution(modele, E, 'agg_pharma');
  assert.equal(ev.serie.length, ANNEES.length);
  const a = ev.serie[0], b = ev.serie.at(-1);
  assert.ok(Math.abs(ev.variation.md - (b.valeur - a.valeur)) < TOL);
  assert.ok(Math.abs(ev.variation.pct - (b.valeur / a.valeur - 1)) < TOL);
  assert.notEqual(ev.variation.prov.statut, 'officiel');
  assert.equal(ev.variation.provisoire, !!modele.YEARS[b.annee].provisoire);
  // agrégat : série publiée
  const c = evolution(modele, E, 'perimetre.csbm');
  for (const p of c.serie) assert.equal(p.valeur, modele.YEARS[p.annee].csbm);
});

test('évolution : montrée pour les financeurs et les offreurs, et pour l’aval depuis la version 0.93 ; jamais pour un écart', () => {
  const g = modele.buildGraph(Y, { perimetre: 'csbm', detailOff: true, detailDest: true, intermediaires: true });
  for (const n of Object.values(g.nodes)) assert.equal(evolutionMontree(n), n.kind !== 'ecart', n.id);
  const o = modele.buildGraph(Y, { perimetre: 'ondam' });
  const ecarts = Object.values(o.nodes).filter(n => n.kind === 'ecart');
  assert.ok(ecarts.length && ecarts.every(n => !evolutionMontree(n)), 'nœuds d’écart de la vue ONDAM');
  assert.ok(Object.values(g.nodes).some(n => n.kind === 'dest') && Object.values(g.nodes).some(n => n.kind === 'interm'));
});

test('rang et part : cohérents avec la vue', () => {
  const g = grapheDeLaVue(modele, E).graphe;
  // vue d'ensemble (version 0.80.0) : les familles d'offreurs ; au cran des blocs, les dix blocs
  assert.deepEqual(rang(g, 'fam_etablissements'), { rang: 1, sur: 3 });
  const b = grapheDeLaVue(modele, { ...E, detail: { fin: false, off: true, dest: false } }).graphe;
  assert.deepEqual(rang(b, 'agg_es_pub'), { rang: 1, sur: Object.values(b.nodes).filter(n => n.col === 1).length });
});

test('décomposition par financeur : somme = montant de l’entité, prorata signalé en aval', () => {
  // intermédiaires masqués, sauf quand le bloc choisi en est un (0.22.0)
  assert.ok(!Object.values(grapheDeLaVue(modele, E).graphe.nodes).some(n => n.kind === 'interm'));
  const g = grapheDeLaVue(modele, { ...E, entite: 'grossistes', detail: { fin: false, off: 2, dest: false } }).graphe; // détail des blocs (version 0.80.0)
  for (const id of ['mk', 'grossistes', 'agg_salaires', 'agg_revenus']) {
    const f = parFinanceur(modele, g, id);
    const s = f.lignes.reduce((x, l) => x + l.valeur, 0);
    assert.ok(Math.abs(s - g.nodes[id].value) < 1e-6 * g.nodes[id].value, `${id} : ${s} / ${g.nodes[id].value}`);
    assert.equal(f.prorata, g.nodes[id].col > 1);
    if (f.prorata) assert.ok(f.lignes.every(l => l.prov.statut !== 'officiel'));
  }
  assert.equal(parFinanceur(modele, g, 'menages'), null);
  const fa = financementAgregat(modele, 'csbm', Y);
  assert.ok(Math.abs(fa.lignes.reduce((x, l) => x + l.valeur, 0) - modele.YEARS[Y].csbm) < 1e-3);
});

test('ratios : rien n’est affiché sans donnée de contexte ; un ratio est calculé', () => {
  const m = montantEntite(modele, E, 'perimetre.dcsi', Y);
  const r = ratios(donnees, 'dcsi', m, Y, { agregat: true });
  const ctx = contexte(donnees, Y);
  assert.equal(!!r.parHabitant, !!ctx.population);
  assert.equal(!!r.partPib, !!ctx.pib);
  if (r.parHabitant) {
    assert.ok(Math.abs(r.parHabitant.valeur - m.valeur * 1e9 / (ctx.population.valeur * 1e6)) < 1e-6);
    assert.notEqual(r.parHabitant.prov.statut, 'officiel');
  } else assert.ok(r.manques.includes('population'));
  if (r.partPib) assert.ok(r.partPib.valeur > 0.05 && r.partPib.valeur < 0.2, `DCSi / PIB ${r.partPib.valeur}`);
  // par professionnel : seulement avec un effectif publié
  for (const id of Object.keys(donnees.perspective.correspondances_effectifs || {})) {
    const e = effectif(donnees, id, Y);
    const mm = montantEntite(modele, { ...E, entite: id }, id, Y);
    const rr = ratios(donnees, id, mm, Y);
    assert.equal(!!rr.parProfessionnel, !!(e && e.valeur > 0), id);
  }
});

test('index : toutes les catégories, montants et parts cohérents, état menant à la vue d’entité', () => {
  const ix = indexDesEntites(modele, donnees, Y);
  for (const t of TYPES) assert.ok(ix.some(e => e.type === t.id), t.id);
  const fin = ix.filter(e => e.type === 'financeurs' && e.niveau === 0 && e.perimetre === 'csbm');
  assert.ok(Math.abs(fin.reduce((s, e) => s + e.montant, 0) - modele.YEARS[Y].csbm) < 1e-3, 'financeurs = CSBM');
  for (const e of ix) {
    // les organismes (lot 5) ont leur propre test : montant dans leur champ, parfois non publié, pas de nœud
    if (e.type === 'organismes') continue;
    assert.ok(e.montant > 0, e.id);
    // l'entité existe dans la vue qu'ouvre son état
    if (!e.etat.entite || e.etat.entite.startsWith('perimetre.')) continue;
    const v = grapheDeLaVue(modele, { ...E, ...e.etat });
    // un membre de niveau 2 (un mode) est sélectionné dans le zoom décomposé
    // (par mode) de son offreur : il y figure
    const cible = e.etat.selection || e.etat.entite;
    if (e.parent) assert.ok(e.etat.isoler && e.etat.detailler && e.etat.entite === e.parent && e.etat.selection === e.id, `${e.id} : zoom décomposé de l’offreur`);
    if (e.offreur) assert.ok(e.etat.isoler && e.etat.modes && e.etat.entite === e.offreur && e.etat.selection === e.id, `${e.id} : zoom de l’offreur par mode`);
    // présent, ou représenté par ses catégories (transports en vue détaillée, 0.31.2)
    const ns = noeudsDeLEntite(modele, v.base, cible).map(x => v.base.nodes[x]);
    assert.ok(ns.length && ns.every(Boolean), `${e.id} : présent dans la vue ${e.etat.perimetre}`);
    const valeur = ns.reduce((s, n) => s + n.value, 0);
    assert.ok(Math.abs(valeur - e.montant) < 1e-6 * Math.max(1, e.montant) || e.type === 'professions', `${e.id} : montant`);
  }
});

test('recherche : synonymes courants, accents et casse ignorés', () => {
  const ix = indexDesEntites(modele, donnees, Y);
  const premier = q => (rechercher(ix, q)[0] || {}).id;
  const ids = q => rechercher(ix, q).map(e => e.id);
  assert.ok(['mk', 'profession.kines'].includes(premier('kiné')));
  assert.equal(premier('mutuelles'), 'amc_mutuelles');
  assert.equal(premier('complémentaires'), 'amc');
  assert.equal(premier('AME'), 'etat_ame');
  assert.equal(premier('régimes spéciaux'), 'amo_rs');
  assert.equal(premier('IJ'), 'ij');
  assert.equal(premier('Reste à charge'), 'menages');
  assert.ok(ids('hopital').includes('agg_es_pub'));
  assert.ok(ids('labo').includes('agg_biologie'));
  assert.equal(premier('DCSI'), 'perimetre.dcsi');
  assert.deepEqual(rechercher(ix, 'zzzz'), []);
  assert.deepEqual(rechercher(ix, '   '), []);
  assert.equal(normaliser('Établissements — d’Île'), 'etablissements d ile');
});

test('chaque synonyme renvoie à une entité de l’index', () => {
  const ix = indexDesEntites(modele, donnees, Y);
  for (const s of donnees.recherche.synonymes) for (const id of s.entites) assert.ok(entreeDe(ix, modele, id), id);
});

// Garde (version 0.54.1) : un nœud ajouté au diagramme doit être trouvable
// par la recherche, chaque année, dans chaque périmètre, vue agrégée ou
// détaillée, et chaque secteur conventionnel des médecins libéraux. Seul un
// financeur « transparent » (Sécurité sociale hors État) est représenté par
// ses composantes.
test('recherche : chaque nœud des vues, et chaque secteur conventionnel, a une entrée dans l’index', () => {
  const transparent = id => modele.FINANCEURS_NIV && modele.FINANCEURS_NIV.transparent(id);
  for (const annee of ANNEES) {
    const ix = indexDesEntites(modele, donnees, annee);
    for (const perimetre of ['csbm', 'dcsi', 'ondam']) for (const d of [{}, { detailFin: true, detailOff: true, detailDest: true }]) {
      const g = modele.buildGraph(annee, { perimetre, ...d });
      for (const n of Object.values(g.nodes)) if (!transparent(n.id)) assert.ok(entreeDe(ix, modele, n.id), `${annee} ${perimetre} : « ${n.label} » (${n.id}) introuvable`);
    }
    const S = modele.SECTEURS;
    for (const f of S.FAMILLES) for (const s of S.IDS) assert.ok(ix.some(e => e.id === S.idBande(f, s)), `${annee} : ${f}@${s}`);
  }
  // termes demandés par l'auteur (ajouts des versions 0.51.0 à 0.54.0)
  const ix = indexDesEntites(modele, donnees, Y);
  const ids = q => rechercher(ix, q).map(e => e.id);
  for (const [q, id] of [['secteur 2', 'agg_med@s2o'], ['Optam', 'agg_med@s2o'], ['secteur 1', 'agg_med@s1'], ['dépassements', 'agg_med@s2n'], ['taxe sur les salaires', 'impots_production'], ['cotisations patronales', 'cot_employeurs'], ['cotisations des libéraux', 'agg_revenus'], ['MEP', 'mg_mep'], ['médico-social', 'mediso'], ['médecine du travail', 'entreprises']]) {
    assert.ok(ids(q).includes(id), `« ${q} » → ${id}`);
  }
});

// ---- Lot 4 : honoraires par professionnel libéral (data.ameli) ----

import fs from 'node:fs';
import { honorairesParProfessionnel } from '../src/perspective.js';
import { SAUT, demarrer, ouvrir, debordement } from './navigateur.mjs';

const P = donnees.perspective;
const lireCsv = f => {
  const [tete, ...lignes] = fs.readFileSync(new URL('../sources/data-ameli/extraits/' + f, import.meta.url), 'utf8').trim().split('\n').map(l => l.split(';'));
  return lignes.map(l => Object.fromEntries(tete.map((c, i) => [c, l[i]])));
};

test('honoraires par professionnel : valeurs reprises sans écart des extraits data.ameli conservés', () => {
  const hono = lireCsv('honoraires-france-2021-2025-toutes-professions.csv');
  const eff = lireCsv('effectifs-exercices-liberaux-france-2020-2025.csv');
  const cats = P.categories_liberaux;
  assert.ok(Object.keys(cats).length >= 30);
  for (const [annee, valeurs] of Object.entries(P.honoraires_liberaux.par_annee)) {
    assert.deepEqual(Object.keys(valeurs).sort(), Object.keys(cats).sort(), annee);
    for (const [k, v] of Object.entries(valeurs)) {
      const src = cats[k].libelle_source;
      const h = hono.find(r => r.annee === annee && r.profession_sante === src);
      assert.ok(h, `${annee} ${src}`);
      assert.ok(Math.abs(v - (Number(h.hono_sans_depassement_totaux) + Number(h.depassements_totaux)) / 1e9) < 1e-6, `${annee} ${k}`);
      const n = eff.filter(r => r.annee === annee && r.profession_sante === src).reduce((s, r) => s + Number(r.effectif), 0);
      assert.equal(P.effectifs_liberaux.par_annee[annee][k], n, `${annee} ${k} effectif`);
    }
  }
  // pédicures-podologues exclus (rupture de série en 2025)
  assert.ok(!Object.values(cats).some(c => /dicures/.test(c.libelle_source)));
});

test('honoraires par professionnel : honoraires ÷ effectif, catégories additionnées, statut calculé', () => {
  for (const id of Object.keys(P.correspondances_honoraires)) {
    for (const a of ANNEES) {
      const h = honorairesParProfessionnel(donnees, id, a);
      assert.ok(h && h.lignes.length === P.correspondances_honoraires[id].length, `${id} ${a}`);
      for (const [i, l] of h.lignes.entries()) {
        const cles = P.correspondances_honoraires[id][i].cles;
        const somme = (s, k) => cles.reduce((x, c) => x + s.par_annee[a][c], 0);
        assert.equal(l.effectif, somme(P.effectifs_liberaux, k => k));
        assert.ok(Math.abs(l.valeur - somme(P.honoraires_liberaux) * 1e9 / l.effectif) < 1e-6);
        assert.equal(l.prov.statut, 'calcule');
      }
    }
  }
  // cardiologie : cardiologues et médecins vasculaires réunis
  const c = honorairesParProfessionnel(donnees, 'spec_cardiologie', 2025).lignes[0];
  assert.equal(c.effectif, P.effectifs_liberaux.par_annee['2025'].cardiologues + P.effectifs_liberaux.par_annee['2025'].vasculaires);
  // mention des plateaux techniques
  assert.ok(honorairesParProfessionnel(donnees, 'spec_radiotherapie', 2025).lignes[0].technique);
  assert.ok(honorairesParProfessionnel(donnees, 'imagerie', 2025).lignes[0].technique);
  assert.deepEqual(honorairesParProfessionnel(donnees, 'dentistes', 2025).lignes.map(l => l.technique), [false, true]);
  assert.ok(!honorairesParProfessionnel(donnees, 'spec_psychiatrie', 2025).lignes[0].technique);
  // sans correspondance, ou année absente : rien
  assert.equal(honorairesParProfessionnel(donnees, 'spec_orthopedie', 2025), null);
  assert.equal(honorairesParProfessionnel(donnees, 'podologues', 2025), null);
  assert.equal(honorairesParProfessionnel(donnees, 'ms', 1999), null);
  assert.equal(honorairesParProfessionnel({ perspective: { population: P.population } }, 'ms', 2025), null);
});

test('honoraires par professionnel : tableau des spécialités dans la fiche des spécialistes seulement', () => {
  const h = honorairesParProfessionnel(donnees, 'ms', 2025);
  const attendues = Object.keys(P.categories_liberaux).filter(k => P.categories_liberaux[k].groupe === 'specialite');
  assert.deepEqual(h.tableau.map(l => l.id).sort(), attendues.sort());
  const libelles = h.tableau.map(l => l.libelle);
  assert.deepEqual(libelles, [...libelles].sort((a, b) => a.localeCompare(b, 'fr')), 'ordre alphabétique');
  assert.ok(h.tableau.filter(l => l.technique).map(l => l.id).includes('radiotherapeutes'));
  assert.deepEqual(h.sources, ['ameli_honoraires', 'ameli_demographie_liberaux']);
  assert.equal(honorairesParProfessionnel(donnees, 'mg', 2025).tableau, null);
  // ratios() : présent dans les fiches d'entité, jamais pour un agrégat
  const m = montantEntite(modele, { ...E, entite: 'ms' }, 'ms', Y);
  const r = ratios(donnees, 'ms', m, Y);
  assert.ok(r.honoraires && r.honoraires.tableau);
  assert.match(r.parProfessionnel.note, /clinique/);
  assert.equal(ratios(donnees, 'csbm', m, Y, { agregat: true }).honoraires, null);
});

test('honoraires par professionnel : fiche des spécialistes, à quatre largeurs', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const width of [1440, 1024, 768, 390]) {
      const { page, contexte, journal } = await ouvrir(env, { viewport: { width, height: 900 } });
      // fiche repliée en volet sur les écrans étroits : la déplier
      const deplier = async () => {
        await page.locator('#hf-fiche-titre').waitFor();
        const d = page.locator('.hf-deplier[aria-expanded="false"]');
        if (await d.isVisible()) await d.click();
      };
      await page.goto(env.adresse + '?entite=ms&annee=2025');
      await deplier();
      await page.locator('.hf-panneau [data-onglet="detail"]').click(); // onglet « Détail » (version 0.71.0)
      const tableau = page.locator('.hf-honoraires-table');
      await tableau.waitFor();
      assert.equal(await tableau.locator('tbody tr').count(), Object.values(P.categories_liberaux).filter(c => c.groupe === 'specialite').length, `${width}`);
      assert.match(await page.locator('.hf-honoraires').textContent(), /pas un revenu/);
      assert.match(await page.locator('[data-ratio="professionnel"]').textContent(), /clinique/);
      assert.match(await page.locator('[data-ratio="honoraires"]').textContent(), /d’honoraires par praticien en 2025/);
      // ni débordement de la page, ni libellé tronqué dans le tableau
      assert.equal(await debordement(page), 0, `débordement à ${width} px`);
      const tronques = await tableau.evaluate(t => [...t.querySelectorAll('th, td')].filter(c => c.scrollWidth > c.clientWidth + 1).map(c => c.textContent));
      assert.deepEqual(tronques, [], `${width} px`);
      if (width === 1440) {
        await page.addScriptTag({ path: new URL('./outils/axe/axe.min.js', import.meta.url).pathname });
        const violations = await page.evaluate(async () => (await window.axe.run(document.querySelector('.hf-perspective'), { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] }))
          .violations.map(v => `${v.id} : ${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')}`));
        assert.deepEqual(violations, [], 'accessibilité de la mise en perspective');
      }
      const boite = await tableau.evaluate(t => { const r = t.getBoundingClientRect(), p = t.closest('.hf-perspective').getBoundingClientRect(); return [r.right, p.right]; });
      assert.ok(boite[0] <= boite[1] + 1, `tableau dans la fiche à ${width} px`);
      // fiche d'une spécialité : une ligne, avec la mention du plateau technique
      await page.goto(env.adresse + '?entite=spec_radiotherapie&annee=2025');
      await deplier();
      await page.locator('.hf-panneau [data-onglet="detail"]').click();
      await page.locator('[data-ratio="honoraires"]').waitFor();
      assert.match(await page.locator('[data-ratio="honoraires"]').textContent(), /radiothérapeutes libéraux.*équipement/s);
      assert.equal(await debordement(page), 0, `débordement à ${width} px (spécialité)`);
      assert.deepEqual(journal.erreurs, [], `${width} px`);
      await contexte.close();
    }
  } finally { await env.fermer(); }
});

test('recherche d’un métier (version 0.94) : sa rémunération est proposée, le même bloc une seule fois', () => {
  const ix = indexDesEntites(modele, donnees, Y);
  for (const [q, met, offreur] of [['infirmier', 'met_infirmiers', 'ide'], ['kiné', 'met_kines', 'mk'], ['médecin', 'met_medecins', 'agg_med']]) {
    const r = rechercher(ix, q);
    assert.ok(r.slice(0, 3).some(e => e.id === met && e.etat.perimetre === 'professions'), `${q} : ${r.map(e => e.id)}`);
    assert.equal(r.filter(e => e.etat.entite === offreur && !e.etat.selection).length, 1, `${q} : ${r.map(e => e.id)}`);
  }
  assert.equal(rechercher(ix, 'salaire infirmier')[0].id, 'met_infirmiers');
  assert.equal(ix.find(e => e.id === 'met_infirmiers').montant, modele.buildGraph(Y, { perimetre: 'professions' }).nodes.met_infirmiers.value);
});
