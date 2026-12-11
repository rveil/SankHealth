// src/organismes.js : décomposition d'un nœud par organisme (sans navigateur).

import test from 'node:test';
import assert from 'node:assert/strict';
import { lireJson } from './aides.mjs';
import { decomposerNoeud, decomposerEntite, montantNoeud, noeudsAvecOrganismes, ficheOrganisme, partAnnee, mesuresAnnee } from '../src/organismes.js';

const donnees = { organismes: lireJson('data/organismes.json'), consommation: lireJson('data/consommation.json'), agregats: lireJson('data/agregats.json') };
const ANNEES = [2021, 2022, 2023, 2024, 2025];
const proche = (a, b, tol = 1e-5) => Math.abs(a - b) <= tol;
const ligne = (g, id) => g.lignes.find(l => l.id === id);

test('nœuds avec organismes : financeurs et offreurs', () => {
  const n = Object.fromEntries(noeudsAvecOrganismes(donnees).map(x => [x.noeud, x.organismes]));
  for (const id of ['secu', 'amc', 'chu_chr', 'ch', 'espic', 'cliniques']) assert.ok(n[id] > 0, id);
  // depuis la version 0.9.0, l'AP-HP et les autres établissements publics ne sont plus des nœuds
  for (const id of ['menages', 'aphp', 'autres_pub']) assert.ok(!(id in n), id);
});

test('montant du nœud : financeur détaillé, financeur regroupé, offreur', () => {
  const a = donnees.agregats.annees[2025].financement_csbm.valeurs;
  assert.ok(proche(montantNoeud(donnees, 'secu', 2025, 'amo').valeur, a.amo, 1e-9));
  assert.ok(proche(montantNoeud(donnees, 'secu', 2025).valeur, a.amo + a.etat, 1e-9));
  assert.ok(proche(montantNoeud(donnees, 'amc', 2025).valeur, a.amc, 1e-9));
  const cl = donnees.consommation.offreurs.find(o => o.id === 'cliniques').financement.par_annee[2025];
  assert.ok(proche(montantNoeud(donnees, 'cliniques', 2025).valeur, Object.values(cl).reduce((t, v) => t + v, 0), 1e-9));
  assert.equal(montantNoeud(donnees, 'inconnu', 2025), null);
});

test('Sécurité sociale (hors État et collectivités) : parts, montants rapportés, écart de champ affiché', () => {
  for (const annee of ANNEES) {
    const g = decomposerNoeud(donnees, 'secu', annee).groupes.find(x => x.detail === 'amo');
    assert.ok(g, `${annee} : groupe AMO`);
    // les parts totalisent 100 % : la somme rapportée retrouve le nœud
    assert.ok(Math.abs(g.ecartRepartition) < 5e-6 * g.montantNoeud.valeur, `${annee} : écart de répartition ${g.ecartRepartition}`); // parts arrondies à 6 décimales
    // l'écart de champ est celui de l'ensemble, positif, jamais absorbé
    const e = g.ecartsChamp.find(x => x.nom === 'ecart_champ');
    assert.ok(e && e.ecart > 40 && proche(e.ecart, e.total_source - e.montant_noeud, 2e-6) && proche(e.montant_noeud, g.montantNoeud.valeur, 1e-9), `${annee} : écart de champ`);
    // la CCMSA recouvre ses deux régimes : elle n'entre pas dans la somme
    const ccmsa = ligne(g, 'ccmsa');
    assert.equal(ccmsa.inclusDansSomme, false);
    assert.deepEqual(ccmsa.recouvre, ['msa_exploitants', 'msa_salaries']);
    // le régime général est majoritaire
    const rg = ligne(g, 'regime_general');
    assert.ok(rg.montantRapporte.valeur > 0.85 * g.montantNoeud.valeur);
    // une part appliquée à un autre champ est une estimation, non contrôlée
    for (const l of g.lignes.filter(x => x.inclusDansSomme)) {
      assert.equal(l.montantRapporte.statut, 'estime', l.id);
      assert.equal(l.statut, 'estime', l.id);
      assert.equal(l.controle, null, l.id);
      assert.ok(l.sources.length >= 1 && l.mesures.length >= 1, l.id);
    }
    // sans part, la caisse garde son montant dans son champ, sans montant rapporté
    const cnam = ligne(g, 'cnam');
    assert.equal(cnam.montantRapporte, null);
    assert.equal(cnam.inclusDansSomme, false);
    assert.ok(cnam.mesures[0].valeurs.charges_nettes > 200);
  }
});

test('Sécurité sociale (État) : l’AME garde son champ et son écart propres', () => {
  const g = decomposerNoeud(donnees, 'secu', 2024).groupes.find(x => x.detail === 'etat');
  assert.ok(g);
  const ame = ligne(g, 'etat_ame');
  assert.equal(ame.mesures[0].valeurs.total_ame, 1.1592);
  assert.equal(ame.montantRapporte, null);
  assert.ok(ame.ecartChamp && proche(ame.ecartChamp.ecart, ame.ecartChamp.total_source - ame.ecartChamp.montant_noeud, 2e-6));
  assert.equal(ame.statut, 'officiel');
});

test('organismes complémentaires : mêmes champs, somme exacte, comptes de la DREES en regard', () => {
  for (const annee of ANNEES) {
    const g = decomposerNoeud(donnees, 'amc', annee).groupes[0];
    const familles = g.lignes.filter(l => l.type === 'famille_complementaires');
    assert.equal(familles.length, 3);
    assert.ok(Math.abs(g.ecartRepartition) < 1e-5, `${annee} : ${g.ecartRepartition}`);
    // principaux organismes (0.29.0) : détaillent leur famille, hors somme ; part de la famille × montant de la famille, estimé
    for (const l of g.lignes.filter(x => x.type === 'organisme_complementaire')) {
      assert.equal(l.inclusDansSomme, false, `${annee} ${l.id}`);
      if (!l.montantRapporte) continue;
      const fam = familles.find(f => f.id === donnees.organismes.organismes.find(o => o.id === l.id).detail_de);
      const csbmFam = fam.mesures.find(m => m.objet === 'csbm_prestations').valeurs.csbm;
      assert.ok(proche(l.montantRapporte.valeur, l.part.valeur * csbmFam, 1e-6), `${annee} ${l.id}`);
      assert.equal(l.montantRapporte.statut, 'estime');
    }
    for (const l of familles) {
      // même champ que le nœud : le montant rapporté est le montant CSBM de la famille, calculé et non estimé
      const csbm = l.mesures.find(m => m.objet === 'csbm_prestations').valeurs.csbm;
      assert.ok(proche(l.montantRapporte.valeur, csbm, 2e-5), `${annee} ${l.id}`);
      assert.equal(l.montantRapporte.statut, 'calcule');
      assert.equal(l.statut, 'calcule'); // part calculée, montants officiels, nœud officiel
      assert.equal(Boolean(l.mesures.find(m => m.objet === 'comptes_oc')), annee <= 2024, `${annee} : comptes OC`);
    }
    // les comptes de la DREES (prestations hors champ de la CSBM) donnent un écart visible en 2021-2024, absent en 2025
    const ecarts = g.ecartsChamp.map(e => e.nom);
    assert.ok(ecarts.includes('ecart_champ'));
    assert.equal(ecarts.includes('ecart_champ_prestations_oc'), annee <= 2024);
    if (annee <= 2024) assert.ok(g.ecartsChamp.find(e => e.nom === 'ecart_champ_prestations_oc').ecart > 0);
  }
});

test('hôpitaux publics : la décomposition par catégorie retrouve le nœud à partir de 2022, avec ses limites avant', () => {
  for (const noeud of ['chu_chr', 'ch', 'espic']) {
    for (const annee of ANNEES) {
      const g = decomposerNoeud(donnees, noeud, annee).groupes[0];
      const tol = annee === 2021 ? 0.1 * g.montantNoeud.valeur : 2e-3; // 2021 : parts ATIH 2021 (couverture des ESPIC à 92 %) ≠ poids fondés sur 2022, écart visible
      assert.ok(Math.abs(g.ecartRepartition) <= tol, `${noeud} ${annee} : écart de répartition ${g.ecartRepartition} pour un nœud de ${g.montantNoeud.valeur}`);
      for (const l of g.lignes.filter(x => x.part && !x.detailDe)) {
        assert.equal(l.montantRapporte.statut, 'estime', `${noeud} ${l.id}`);
        assert.equal(l.part.reportee, annee > 2022, `${noeud} ${l.id} ${annee}`);
        // produits de l'ATIH : disponibles de 2020 à 2022 seulement
        assert.equal(l.mesures.length > 0, annee <= 2022, `${l.id} ${annee}`);
        if (annee > 2022) assert.match(l.absence, /non publié/);
      }
    }
  }
  // CHU et CHR : la catégorie CHU de l'ATIH couvre tout le nœud ; l'AP-HP et les autres CHR (poids de la DREES dans les
  // recettes des hôpitaux publics) la détaillent : lignes estimées, sans montant propre, hors de la somme
  const chu = decomposerNoeud(donnees, 'chu_chr', 2022).groupes[0];
  assert.deepEqual(chu.lignes.map(l => l.id).sort(), ['aphm', 'aphp', 'autres_chr', 'chu', 'chu_bordeaux', 'chu_dijon', 'chu_lille', 'chu_montpellier', 'chu_nice', 'hcl']);
  // CHU isolés : détail des autres CHR (compte financier ou plaquette), hors de la somme, part estimée
  for (const id of ['aphm', 'chu_bordeaux', 'chu_dijon', 'chu_lille', 'chu_montpellier', 'chu_nice', 'hcl']) {
    const l = ligne(chu, id);
    assert.equal(l.mesures.length, 1, `${id} : montant 2022 publié par l'établissement`);
    assert.equal(l.inclusDansSomme, false, `${id} : détaille les autres CHR, déjà comptés`);
    assert.ok(l.detailDe, `${id} : rattaché à une autre ligne`);
    assert.equal(l.montantRapporte.statut, 'estime', `${id} : part de recettes appliquée à la CSBM`);
  }
  for (const id of ['aphp', 'autres_chr']) {
    const l = ligne(chu, id);
    // AP-HP : produits totaux de son compte financier pour 2022 et 2023 seulement ; autres CHR : poids seul
    assert.equal(l.mesures.length, id === 'aphp' ? 1 : 0, `${id} : montant en Md€ publié seulement pour l'AP-HP`);
    assert.equal(l.absence, undefined, `${id} : le poids ou le montant est publié`);
    assert.equal(l.inclusDansSomme, false, `${id} : détaille la catégorie CHU, déjà comptée`);
    assert.match(l.detailDe, /CHU et CHR/);
    assert.equal(l.montantRapporte.statut, 'estime', `${id} : poids de recettes appliqué à la CSBM`);
  }
  assert.ok(proche(ligne(chu, 'aphp').mesures[0].valeurs.produits_totaux, 9.084088, 1e-9), 'AP-HP 2022 : produits totaux du compte financier');
  assert.ok(proche(ligne(chu, 'aphp').part.valeur, 0.092, 1e-9) && proche(ligne(chu, 'autres_chr').part.valeur, 0.295, 1e-9), 'poids 2022 : 9,2 % et 29,5 %');
  assert.equal(ligne(chu, 'chu').montantRapporte.fraction, undefined, 'une catégorie, un nœud : pas de partage');
  assert.ok(proche(ligne(chu, 'chu').montantRapporte.valeur, chu.montantNoeud.valeur, 2e-3));
  assert.ok(proche(chu.sommeRapportee, ligne(chu, 'chu').montantRapporte.valeur, 1e-9), 'la somme ne compte que la catégorie CHU');
  // écart de champ : produits ATIH et financement de la CSBM, affichés tels quels
  const e = decomposerNoeud(donnees, 'ch', 2022).groupes[0].ecartsChamp.find(x => x.nom === 'ecart_champ');
  assert.ok(e && proche(e.ecart, e.total_source - e.montant_noeud, 2e-6));
});

test('regroupement hospitalier public : CHU-CHR et CH sans les ESPIC, montant et lignes estimés', () => {
  const g = decomposerNoeud(donnees, 'agg_es_pub', 2025).groupes[0];
  // les ESPIC forment leur propre famille : le nœud est une part estimée du poste p11000
  assert.equal(g.montantNoeud.statut, 'estime');
  assert.deepEqual(g.montantNoeud.cles, ['chu_chr', 'ch']);
  assert.ok(proche(g.montantNoeud.valeur, ['chu_chr', 'ch'].reduce((t, id) => t + montantNoeud(donnees, id, 2025).valeur, 0), 1e-6));
  assert.ok(!g.lignes.some(l => ['espic_hors_clcc', 'clcc'].includes(l.id)), 'pas de catégorie ESPIC dans les hôpitaux publics');
  assert.equal(g.ensemble.comparaison.includes('ESPIC'), true, 'l’écart de champ ATIH porte sur tout le poste');
  // la famille ESPIC renvoie à son offreur
  assert.deepEqual(decomposerEntite(donnees, 'agg_espic', 2025).groupes[0].lignes.filter(l => l.inclusDansSomme).map(l => l.id).sort(), ['clcc', 'espic_hors_clcc']);
  for (const l of g.lignes.filter(x => x.part)) assert.equal(l.montantRapporte.statut, 'estime', l.id);
  // un offreur seul reste estimé : son montant dépend du partage
  assert.equal(decomposerNoeud(donnees, 'ch', 2025).groupes[0].montantNoeud.statut, 'estime');
});

test('cliniques privées : montant du poste p12000 sans part, groupes rapportés par leur part (estimé)', () => {
  const g = decomposerNoeud(donnees, 'cliniques', 2024).groupes[0];
  const csbm = g.lignes.find(l => l.id === 'cliniques');
  assert.equal(csbm.montantRapporte, null);
  assert.equal(csbm.statut, 'officiel');
  const groupes = g.lignes.filter(l => l.type === 'groupe_etablissements');
  assert.deepEqual(groupes.map(l => l.id).sort(), ['almaviva_sante', 'elsan', 'ramsay_sante', 'vivalto_sante']);
  for (const l of groupes) {
    assert.equal(l.montantRapporte.statut, 'estime', l.id);
    assert.ok(Math.abs(l.montantRapporte.valeur - l.part.valeur * g.montantNoeud.valeur) < 1e-6, l.id);
  }
  // écart de champ : chiffre d'affaires des cliniques (DREES) contre le poste p12000
  assert.equal(g.ecartsChamp.length, 1);
  assert.ok(g.ecartsChamp[0].ecart < 0);
  // la somme rapportée ne couvre pas le nœud : le reste n'est pas réparti
  assert.ok(g.sommeRapportee < g.montantNoeud.valeur);
});

test('fiche d’un organisme : une ligne par année et par nœud', () => {
  const f = ficheOrganisme(donnees, 'chu');
  assert.deepEqual(f.annees.map(a => a.annee), ANNEES);
  assert.deepEqual(f.annees[0].noeuds.map(n => n.noeud), ['chu_chr']);
  const f2 = ficheOrganisme(donnees, 'regime_general', [2025]);
  assert.equal(f2.annees[0].noeuds.length, 1);
  assert.ok(f2.annees[0].noeuds[0].part.valeur > 0.9);
  assert.equal(ficheOrganisme(donnees, 'inconnu'), null);
});

test('part d’une année sans donnée : report de la plus récente, signalé', () => {
  const chu = donnees.organismes.organismes.find(o => o.id === 'chu');
  assert.equal(partAnnee(chu, 2022).reportee, false);
  assert.deepEqual([partAnnee(chu, 2024).annee, partAnnee(chu, 2024).reportee], [2022, true]);
  assert.equal(partAnnee(chu, 2020), null);
  assert.equal(mesuresAnnee(chu, 2020).length, 1);
});
