// Familles d'offreurs (version 0.80.0) : premier niveau de la colonne des
// offreurs (« Établissements de santé », « Soins de ville », « Biens
// médicaux »), titres de colonnes à crans, ancien périmètre « Établissements »
// devenu indicateur clé. Conservation, navigation, adresse, filtres,
// arborescence, recherche ; dans le navigateur : clavier, fiche, case et axe.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chargerTout, RACINE } from './aides.mjs';
import { SAUT, demarrer, ouvrir, dessinAJour } from './navigateur.mjs';
import { grapheDeLaVue, bascules } from '../src/vue.js';
import { lireEtat, ecrireEtat, PERIMETRES } from '../src/etat.js';
import { cheminDe, etatClicVide } from '../src/navigation.js';
import { contenuColonne } from '../src/arborescences.js';
import { indexDesEntites, rechercher } from '../src/index-entites.js';
import { caseEtablissements } from '../src/etablissements.js';
import { structureFinancement } from '../src/structure-financement.js';

const { modele, donnees } = await chargerTout();
const F = modele.FAMILLES_OFFREURS;
const proche = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps * Math.max(1, Math.abs(a), Math.abs(b));
const colonne = g => Object.values(g.nodes).filter(n => n.col === 1 && n.kind !== 'financeur' && n.kind !== 'dest');
const vue = q => grapheDeLaVue(modele, lireEtat(q, modele));

test('nomenclature : trois familles, chaque bloc dans une seule, textes validés', () => {
  assert.deepEqual(F.familles.map(f => f.id), ['fam_etablissements', 'fam_ville', 'fam_biens']);
  assert.equal(F.a_valider, undefined, 'validé par l’auteur (tri de la relecture, 0.81)');
  const tous = F.familles.flatMap(f => f.blocs);
  assert.equal(new Set(tous).size, tous.length, 'un bloc dans une seule famille');
  for (const id of modele.AGG_ACTEURS.map(a => a.id)) assert.ok(tous.includes(id), `${id} rangé dans une famille`);
  for (const f of F.familles) assert.ok(donnees.textes.fiches.noeuds[f.id] && donnees.textes.fiches.noeuds[f.id].texte && donnees.textes.fiches.noeuds[f.id].a_valider === undefined, `texte de ${f.id}`);
  assert.equal(donnees.textes.familles_offreurs.a_valider, undefined, 'validé par l’auteur (tri de la relecture, 0.81)');
});

test('conservation : familles = somme exacte de leurs blocs, flux et totaux inchangés, chaque année et chaque vue', () => {
  for (const y of Object.keys(modele.YEARS)) {
    for (const p of ['csbm', 'dcsi', 'ondam', 'professions']) {
      const macro = grapheDeLaVue(modele, { ...lireEtat(`perimetre=${p}`, modele), year: +y });
      const blocs = grapheDeLaVue(modele, { ...lireEtat(`perimetre=${p}&detail=off`, modele), year: +y });
      assert.ok(macro.familles && !blocs.familles, `${p} ${y} : crans`);
      assert.ok(proche(macro.graphe.total, blocs.graphe.total), `${p} ${y} : total`);
      for (const f of F.familles) {
        const n = macro.graphe.nodes[f.id];
        const attendu = f.blocs.reduce((t, b) => t + (blocs.graphe.nodes[b] ? blocs.graphe.nodes[b].value : 0), 0);
        assert.ok(n && proche(n.value, attendu), `${p} ${y} : ${f.id} ${n && n.value} ≠ ${attendu}`);
        const entrees = macro.graphe.links.filter(l => l.b === f.id).reduce((t, l) => t + l.value, 0);
        const entreesB = blocs.graphe.links.filter(l => f.blocs.includes(l.b)).reduce((t, l) => t + l.value, 0);
        assert.ok(proche(entrees, entreesB), `${p} ${y} : flux entrants de ${f.id}`);
        const sorties = macro.graphe.links.filter(l => l.a === f.id).reduce((t, l) => t + l.value, 0);
        const sortiesB = blocs.graphe.links.filter(l => f.blocs.includes(l.a)).reduce((t, l) => t + l.value, 0);
        assert.ok(proche(sorties, sortiesB), `${p} ${y} : flux sortants de ${f.id}`);
      }
      // nœuds hors des familles : inchangés
      for (const n of Object.values(macro.graphe.nodes).filter(x => !x.famille)) assert.ok(proche(n.value, blocs.graphe.nodes[n.id].value), `${p} ${y} : ${n.id}`);
    }
  }
});

test('hors CSBM : blocs propres en DCSi et en ONDAM ; sous-objectifs de l’ONDAM repris', () => {
  const d = colonne(vue('perimetre=dcsi').graphe).map(n => n.id);
  for (const id of ['sld', 'prevention', 'gestion', 'fam_etablissements', 'fam_ville', 'fam_biens']) assert.ok(d.includes(id), `DCSi : ${id}`);
  const o = vue('perimetre=ondam').graphe;
  for (const id of ['ij', 'mediso', 'fir', 'autres_ondam']) assert.ok(o.nodes[id], `ONDAM : ${id}`);
  assert.equal(o.nodes.fam_etablissements.so, 'so_etab');
  assert.equal(o.nodes.fam_ville.so, 'so_ville');
  assert.equal(o.nodes.fam_biens.so, 'so_ville');
  // au cran des blocs, chaque poste garde son sous-objectif
  for (const n of colonne(vue('perimetre=ondam&detail=off').graphe)) assert.ok(n.so, `${n.id} : sous-objectif`);
});

test('titres de colonnes : crans des offreurs, autres titres cliquables seulement avec un niveau plus fin', () => {
  const b = q => bascules(modele, lireEtat(q, modele));
  // un seul cran (retouche de l'auteur, 0.81) : familles ↔ 10 blocs, partout ; « off2 » vaut « off »
  for (const p of ['csbm', 'dcsi', 'professions', 'ondam']) {
    const q = `perimetre=${p}`;
    assert.deepEqual([b(q).off.possible, b(q).off.suivant, b(q).off.detaille], [true, true, false], p);
    assert.deepEqual([b(q + '&detail=off').off.suivant, b(q + '&detail=off').off.detaille], [false, true], p + ' : retour aux familles');
    assert.deepEqual(b(q + '&detail=off2').off, b(q + '&detail=off').off, p + ' : ancien « off2 »');
    assert.equal(b(q + '&detail=off').off.plus, undefined, p + ' : chevron ordinaire (⌄ détaillé, › sinon)');
  }
  // sans niveau plus fin : titres inertes
  assert.equal(b('perimetre=ondam').fin.possible, false, 'Financeurs en ONDAM');
  assert.equal(b('perimetre=dcsi').dest.possible, false, 'DCSi : pas de destinations');
  // Pathologies : groupes → sous-groupes ; grands postes et postes inertes
  const pa = b('perimetre=pathologies');
  assert.deepEqual([pa.fin.possible, pa.off.possible, pa.dest.possible], [true, false, false]);
  const g0 = vue('perimetre=pathologies').graphe, g1 = vue('perimetre=pathologies&detail=fin').graphe;
  assert.ok(Object.values(g1.nodes).filter(n => n.col === 0).length > Object.values(g0.nodes).filter(n => n.col === 0).length);
  assert.ok(proche(g0.total, g1.total), 'Pathologies : total conservé');
  // Professionnels : métiers → modes d'exercice
  assert.equal(b('perimetre=professions').dest.possible, true);
  const m0 = vue('perimetre=professions').graphe, m1 = vue('perimetre=professions&detail=dest').graphe;
  const dest = g => Object.values(g.nodes).filter(n => n.kind === 'dest');
  assert.ok(dest(m1).length > dest(m0).length);
  assert.ok(proche(dest(m0).reduce((t, n) => t + n.value, 0), dest(m1).reduce((t, n) => t + n.value, 0)), 'Métiers : total conservé');
  // zoom sur une famille (déjà au niveau de ses blocs), bloc zoomé ou filtré : titre inerte ; le détail passe par le zoom
  for (const q of ['entite=fam_ville&isoler=1', 'entite=agg_med&isoler=1', 'offreur=agg_med', 'detail=off&entite=agg_med']) assert.equal(b(q).off.possible, false, q);
});

test('adresse : crans, anciens liens, dont ceux de l’ancien périmètre Établissements', () => {
  assert.ok(PERIMETRES.includes('etablissements'), 'de nouveau un périmètre, l’activité (version 0.90)');
  for (const q of ['detail=off', 'perimetre=ondam&detail=off', 'detail=fin%2Coff%2Cdest']) assert.equal(ecrireEtat(lireEtat(q, modele), modele), q, q);
  // « off2 » (troisième cran de la version 0.80.0) : les dix blocs
  assert.equal(ecrireEtat(lireEtat('detail=off2', modele), modele), 'detail=off');
  assert.equal(colonne(vue('detail=off2').graphe).length, 10);
  // ancien lien « off » : les dix blocs
  assert.equal(colonne(vue('detail=off').graphe).length, 10);
  assert.equal(colonne(vue('').graphe).length, 3);
  // « off3 » (version de travail) se lit comme « off »
  assert.equal(lireEtat('detail=off3', modele).detail.off, true);
  const e = lireEtat('perimetre=etablissements', modele);
  assert.equal(e.perimetre, 'etablissements');
  assert.equal(e.panneau, null);
  assert.equal(lireEtat('perimetre=etablissements&panneau=info-csbm', modele).panneau, 'info-csbm');
  assert.deepEqual((x => [x.perimetre, x.entite])(lireEtat('perimetre=etablissements&entite=agg_es_pub&isoler=1', modele)), ['csbm', 'agg_es_pub']);
});

test('navigation : fil d’Ariane à trois niveaux, zoom sur une famille, remontée', () => {
  assert.deepEqual(cheminDe(modele, 'chu_chr', 'csbm').map(x => x.id), ['fam_etablissements', 'agg_es_pub', 'chu_chr']);
  assert.deepEqual(cheminDe(modele, 'fam_ville', 'csbm').map(x => x.id), ['fam_ville']);
  const z = vue('entite=fam_ville&isoler=1');
  assert.deepEqual(colonne(z.graphe).map(n => n.id).sort(), ['agg_biologie', 'agg_exercice_coordonne', 'agg_med', 'agg_paramed', 'agg_transport']);
  assert.ok(proche(z.entite.value, z.graphe.total));
  const r = etatClicVide(modele, lireEtat('entite=agg_es_pub&isoler=1', modele));
  assert.equal(r.entite, 'fam_etablissements');
});

test('filtre des offreurs : une famille est un niveau de choix', () => {
  const v = vue('offreur=fam_ville');
  assert.deepEqual(colonne(v.graphe).map(n => n.id).sort(), ['agg_biologie', 'agg_exercice_coordonne', 'agg_med', 'agg_paramed', 'agg_transport']);
  assert.ok(proche(v.graphe.total, vue('').graphe.nodes.fam_ville.value));
  assert.equal(ecrireEtat(lireEtat('offreur=fam_biens', modele), modele), 'offreur=fam_biens');
  // arborescence (menus, fenêtre « i », Explorer) : familles au premier niveau, blocs hors famille à part
  const a = contenuColonne(modele, { year: modele.DEFAULT_YEAR, perimetre: 'csbm' }, 'offreurs');
  assert.deepEqual(a.groupes.flatMap(g => g.noeuds).map(n => n.id), ['fam_etablissements', 'fam_ville', 'fam_biens']);
  const o = contenuColonne(modele, { year: modele.DEFAULT_YEAR, perimetre: 'ondam' }, 'offreurs');
  const ville = o.groupes.find(g => g.noeuds.some(n => n.id === 'fam_ville'));
  assert.ok(ville.noeuds.some(n => n.id === 'ij'), 'indemnités journalières : bloc propre du sous-objectif');
});

test('recherche : les familles ont leur entrée, avec leur montant', () => {
  const idx = indexDesEntites(modele, donnees, modele.DEFAULT_YEAR);
  const e = (idx.entrees || idx).find(x => x.id === 'fam_ville');
  assert.ok(rechercher(idx, 'soins de ville').some(r => (r.entree || r).id === 'fam_ville'), 'trouvée par son nom');
  assert.ok(e, 'entrée de la famille');
  assert.ok(proche(e.montant, vue('').graphe.nodes.fam_ville.value));
});

test('fiche : structure du financement d’une famille, somme de ses offreurs', () => {
  const s = structureFinancement(donnees, 'fam_etablissements', 'csbm');
  assert.ok(s && s.annees.length >= 4 && s.lignes.length >= 3);
  for (const a of s.annees) assert.ok(proche(s.lignes.reduce((t, l) => t + (l.parts[a] || 0), 0), 1, 1e-9), `${a} : parts`);
});

test('case « Établissements » : nombre et lits et places de la SAE, cohérents avec la carte', () => {
  const carte = JSON.parse(fs.readFileSync(path.join(RACINE, 'data/carte.json'), 'utf8')).etablissements;
  for (const a of carte.capacites.annees) {
    const c = caseEtablissements(donnees, +a);
    assert.equal(c.annee, +a);
    assert.equal(c.nombre, Object.values(carte.indicateurs).reduce((t, x) => t + (x.france.par_annee[a] || {}).FR, 0), `${a} : établissements`);
    assert.ok(c.litsPlaces > 400000 && c.litsPlaces < 500000, `${a} : lits et places`);
  }
  assert.equal(donnees.effectifs.etablissements_france.a_valider, undefined, 'validé par l’auteur (tri de la relecture, 0.81)');
  // année sans SAE : la dernière publiée, signalée
  const d = caseEtablissements(donnees, 2030);
  assert.ok(d.decalee && d.annee === Math.max(...carte.capacites.annees.map(Number)));
});

test('navigateur : clavier sur le titre des offreurs, fiche de famille, case « Établissements », axe', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 } });
    await page.goto(env.adresse);
    await page.waitForSelector('[data-noeud="fam_ville"]');
    // titre des offreurs : un seul cran au clavier, adresse à jour
    const titre = page.locator('[data-bascule="off"][role="button"]');
    const crans = [];
    for (let i = 0; i < 2; i++) {
      await titre.focus();
      await page.keyboard.press('Enter');
      await dessinAJour(page);
      crans.push([new URL(page.url()).searchParams.get('detail'), await page.locator('[data-noeud="fam_ville"]').count(), await page.locator('[data-noeud="agg_med"]').count()]);
    }
    assert.deepEqual(crans, [['off', 0, 1], [null, 1, 0]]);
    // au cran des blocs : chevron ouvert et mention « détaillé »
    await titre.focus(); await page.keyboard.press('Enter'); await dessinAJour(page);
    assert.match(await titre.textContent(), /\u2304/);
    assert.equal(await titre.getAttribute('aria-label'), 'Revenir au niveau précédent des offreurs de soins');
    assert.equal(await page.locator('[data-detaille="off"]').count(), 1);
    await titre.focus(); await page.keyboard.press('Enter'); await dessinAJour(page);
    assert.equal(await titre.getAttribute('aria-label'), 'Détailler les offreurs de soins d’un niveau');
    // ONDAM : « Postes de dépenses » cliquable, deux crans
    await page.goto(env.adresse + '?perimetre=ondam');
    await page.waitForSelector('[data-noeud="fam_ville"]');
    await page.locator('[data-bascule="off"][role="button"]').click();
    await dessinAJour(page);
    assert.ok(await page.locator('[data-noeud="agg_med"]').count());
    assert.ok(await page.locator('[data-noeud="ij"]').count());
    assert.equal(await page.locator('[data-bascule="fin"]').count(), 0, 'Financeurs en ONDAM : titre inerte');
    // fiche de la famille : composition et lien vers la fenêtre « Établissements »
    await page.goto(env.adresse + '?entite=fam_etablissements');
    await page.waitForSelector('.hf-panneau');
    assert.match(await page.locator('.hf-panneau').innerText(), /Famille d’offreurs de soins/i);
    await page.locator('.hf-panneau [data-onglet="detail"]').click();
    assert.equal(await page.locator('[data-composition] [data-bloc-famille]').count(), 3);
    await page.locator('.hf-panneau [data-onglet="sources"]').click();
    await page.locator('[data-fiche-etablissements]').click();
    await page.waitForSelector('[role="dialog"]');
    assert.equal(new URL(page.url()).searchParams.get('panneau'), 'info-etablissements');
    // « i » de la case « Établissements » : ouvre la fenêtre sans changer le diagramme
    await page.goto(env.adresse);
    await page.waitForSelector('[data-noeud="fam_ville"]');
    const avant = await page.locator('[data-noeud]').count();
    await page.locator('.hf-tuile-info[data-tuile="etablissements"]').click();
    await page.waitForSelector('[role="dialog"]');
    assert.equal(new URL(page.url()).searchParams.get('panneau'), 'info-etablissements');
    assert.equal(new URL(page.url()).searchParams.get('perimetre'), null);
    assert.equal(await page.locator('[data-noeud]').count(), avant);
    // le périmètre (version 0.90) : sa case est active
    await page.goto(env.adresse + '?perimetre=etablissements');
    await page.waitForSelector('[data-noeud="tar.ex_dg"]');
    assert.equal(await page.locator('.hf-indicateur.choix.actif').innerText().then(x => /ÉTABLISSEMENTS/i.test(x)), true);
    // axe : vue d'ensemble et fiche d'une famille
    await page.addScriptTag({ path: path.join(RACINE, 'tests/outils/axe/axe.min.js') });
    for (const q of ['', '?entite=fam_ville', '?perimetre=ondam&detail=off']) {
      await page.goto(env.adresse + q);
      await page.waitForSelector('[data-noeud]');
      await page.addScriptTag({ path: path.join(RACINE, 'tests/outils/axe/axe.min.js') });
      const v = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] })).violations.map(x => x.id + ' : ' + x.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')));
      assert.deepEqual(v, [], `axe ${q || 'vue d’ensemble'}`);
    }
    assert.deepEqual(journal.erreurs, []);
  } finally { await env.fermer(); }
});
