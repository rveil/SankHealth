// Onglet « Effectifs » des fiches des offreurs (version 0.75.0, lot 5 ; refondu
// en 0.76.1) : effectifs seuls, sans ratio ; effectifs du bloc cliqué et de
// l'année de la vue (situation en fin d'année : RPPS au 1er janvier suivant,
// SAE et Ésane de l'année, SNDS de décembre), ou de l'année publiée la plus
// proche, signalée ; onglet absent sans source à la mesure du bloc ; chiffres
// repris des repères de data/professions.json ; sources au registre ; dans un
// navigateur, à quatre largeurs, sans débordement ; impression de la fiche en
// trois pages au plus.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chargerTout, RACINE } from './aides.mjs';
import { SAUT, demarrer, ouvrir } from './navigateur.mjs';
import { effectifsOffreur, effectifsMetier, effectifsNoeud, remunerationsClinique, anneePubliee, OFFREURS_AVEC_EFFECTIFS, UNITES_AFFICHEES } from '../src/effectifs.js';
import { texteEncart, encartsDe, LIBELLE_ENCART, dimensionsEncart, encartElement } from '../src/encarts.js';
import { ecartDeChamp, champMontant, champNomme, DIMENSIONS } from '../src/champs.js';
import { construire, DOCUMENTS, SORTIE } from '../outils/importer-effectifs.mjs';
import { versTexte } from '../outils/json.mjs';
import { ratios } from '../src/perspective.js';

const { donnees, modele } = await chargerTout();
const R = donnees.professions.reperes, H = donnees.professions.reperes_offreurs, L = H.liberaux;
const nf = v => Math.round(v).toLocaleString('fr-FR');
const UNITES = new Set(UNITES_AFFICHEES);
const X = donnees.effectifs;
const ratiosDe = (id, a) => ratios(donnees, id, { valeur: 1, prov: { statut: 'officiel' } }, a);
const ligne = (e, b, libelle) => e.blocs[b].lignes.find(l => l.libelle === libelle);

test('année publiée la plus proche : la cible, sinon la plus récente antérieure, sinon la première', () => {
  assert.deepEqual(anneePubliee({ 2021: 1, 2022: 2 }, 2022), { cle: 2022, exacte: true });
  assert.deepEqual(anneePubliee({ 2021: 1, 2023: 2 }, 2025), { cle: 2023, exacte: false });
  assert.deepEqual(anneePubliee({ 2025: 1, 2026: 2 }, 2022), { cle: 2025, exacte: false });
  assert.equal(anneePubliee({}, 2022), null);
});

test('libéraux : effectif du bloc, RPPS au 1er janvier de l’année suivante (médecins, généralistes, spécialistes, kinés)', () => {
  for (const a of [2022, 2025]) {
    for (const [id, cle] of [['agg_med', 'medecins'], ['mg', 'generalistes'], ['ms', 'specialistes'], ['mk', 'kines'], ['dentistes', 'dentistes'], ['sage_femmes', 'sages_femmes']]) {
      const e = effectifsOffreur(donnees, id, a), b = e.blocs[0];
      assert.equal(e.blocs.length, 1, `${id} : un seul tableau, celui du bloc`);
      assert.equal(b.date, `au 1er janvier ${a + 1}`, id);
      assert.equal(ligne(e, 0, 'Libéraux exclusifs').valeur, nf(L[cle].liberal_exclusif.valeurs[a + 1]), `${id} ${a}`);
      assert.equal(ligne(e, 0, 'Exercice mixte (libéral et salarié)').valeur, nf(L[cle].mixte.valeurs[a + 1]), `${id} ${a}`);
      assert.equal(ligne(e, 0, 'Ensemble (libéraux ou mixtes)').valeur, nf(L[cle].liberal_exclusif.valeurs[a + 1] + L[cle].mixte.valeurs[a + 1]));
      assert.match(b.champ, /mixte/);
    }
  }
  // médecins libéraux : ni généralistes ni spécialistes à part
  assert.doesNotMatch(JSON.stringify(effectifsOffreur(donnees, 'agg_med', 2025)), /généralistes libéraux|spécialistes libéraux/);
});

test('spécialité : libéraux de la spécialité du RPPS ; spécialité détaillée tous modes d’exercice, avec encart ; aucune source : pas d’onglet', () => {
  const e = effectifsOffreur(donnees, 'spec_cardiologie', 2022);
  assert.equal(e.blocs[0].titre, 'Cardiologues libéraux');
  assert.equal(ligne(e, 0, 'Libéraux exclusifs').valeur, nf(L.spec_cardiologie.liberal_exclusif.valeurs[2023]));
  const o = effectifsOffreur(donnees, 'spec_orthopedie', 2024);
  assert.equal(o.blocs[0].lignes[0].valeur, nf(X.specialites.orthopedie.valeurs[2025]));
  assert.match(o.encarts[0].texte, /libéraux et salariés/);
  const r = effectifsOffreur(donnees, 'spec_radiotherapie', 2024);
  assert.equal(r.blocs[0].lignes.at(-1).valeur, nf(X.specialites.oncologie_radiotherapie.valeurs[2025] + X.specialites.radiotherapie.valeurs[2025]));
  assert.equal(effectifsOffreur(donnees, 'imagerie', 2024).blocs[0].lignes.length, 4);
  for (const id of ['autres.ms', 'mg_mep', 'mg_hors_mep', 'ch_moins_20', 'ch_plus_150', 'autres.cliniques']) assert.equal(effectifsOffreur(donnees, id, 2025), null, id);
});

test('infirmiers : libéraux du SNDS, année la plus proche signalée ; IPA : effectif publié le plus proche, avec encart', () => {
  const e = effectifsOffreur(donnees, 'ide', 2022);
  assert.equal(e.blocs[0].date, 'situation de décembre 2022');
  assert.equal(e.blocs[0].ecart, null);
  assert.equal(e.blocs[0].lignes[0].valeur, nf(L.infirmiers.liberal.valeurs[2022]));
  const f = effectifsOffreur(donnees, 'ide', 2025);
  assert.equal(f.blocs[0].annee, 2023);
  assert.match(f.blocs[0].ecart, /2025 non publiée : dernière année publiée/);
  const ipa = effectifsOffreur(donnees, 'ipa', 2024);
  assert.deepEqual(ipa.blocs[0].lignes.map(l => l.libelle), ['IPA libérales ou mixtes', 'Ensemble des IPA inscrites']);
  assert.equal(effectifsOffreur(donnees, 'ipa', 2022).blocs[0].lignes.length, 1);
  assert.equal(ipa.encarts.length, 1);
});

test('regroupement « Autres professionnels de ville » : une ligne par profession', () => {
  const e = effectifsOffreur(donnees, 'agg_paramed', 2025);
  assert.deepEqual(e.blocs[0].lignes.map(l => l.libelle), ['Masseurs-kinésithérapeutes', 'Chirurgiens-dentistes', 'Sages-femmes', 'Orthophonistes', 'Pédicures-podologues']);
  assert.equal(e.blocs[0].lignes[0].valeur, nf(L.kines.liberal_exclusif.valeurs[2026] + L.kines.mixte.valeurs[2026]));
  assert.equal(e.blocs[1].titre, 'Infirmiers libéraux');
  // orthophonistes publiés depuis le 1er janvier 2025 : absents en 2022
  assert.ok(!effectifsOffreur(donnees, 'agg_paramed', 2022).blocs[0].lignes.some(l => l.libelle === 'Orthophonistes'));
  assert.equal(e.blocs[2].titre, 'Orthoptistes et autres auxiliaires : libéraux ou mixtes');
  assert.equal(effectifsOffreur(donnees, 'autres_ps', 2025).blocs.length, 2);
});

test('hôpitaux : établissements, puis salariés par profession (ETP), puis praticiens libéraux, du bloc et de l’année', () => {
  for (const a of [2022, 2025]) {
    // privé : établissements classés par mode de fixation des tarifs (option C), ventilés par statut juridique
    const M = X.etablissements_mft;
    for (const [id, b, v] of [['agg_es_pub', 'public'], ['chu_chr', 'chu_chr'], ['ch', 'ch'], ['chu_aphp', 'chu_aphp'], ['autres.chu_chr', 'autres_chu_chr'], ['agg_espic', 'tp_non_lucratif', true], ['clcc', 'tp_clcc'], ['espic_hors_clcc', 'tp_hors_clcc'], ['agg_es_priv', 'tpr', true], ['cliniques', 'tpr', true]]) {
      const e = effectifsOffreur(donnees, id, a), E = H.etablissements[b] || M[b];
      const zero = E.liberaux_effectif.valeurs[a] === 0; // AP-HP, CLCC : aucun praticien libéral, pas de tableau à zéro
      assert.equal(e.blocs.length, (zero ? 2 : 3) + (v ? 1 : 0), id);
      assert.match(e.blocs[0].titre, /établissements$/);
      assert.equal(e.blocs[0].lignes.at(-1).valeur, nf(E.etablissements.valeurs[a]), `${id} ${a}`);
      const s = e.blocs.find(x => /par profession$/.test(x.titre));
      assert.equal(s.date, `moyenne de l’année ${a}`);
      assert.equal(s.lignes.find(l => l.libelle === 'Ensemble des salariés').valeur, nf(E.ensemble.valeurs[a]), `${id} ${a}`);
      assert.ok(s.lignes.every(l => l.unite === 'ETP'));
      if (v) assert.equal(e.blocs[1].lignes.at(-1).valeur, nf(E.ensemble.valeurs[a]), `${id} : ventilation par statut`);
      if (zero) continue;
      assert.equal(e.blocs.at(-1).date, `au 31 décembre ${a}`);
      assert.equal(e.blocs.at(-1).lignes[0].unite, 'personnes');
    }
  }
  // champs : exercice mixte non publié par établissement ; périmètre des centres hospitaliers ; écart de champ avec le montant
  const salaries = id => effectifsOffreur(donnees, id, 2025).blocs.find(x => /par profession$/.test(x.titre));
  for (const id of ['agg_es_pub', 'chu_chr', 'ch', 'chu_aphp', 'agg_espic', 'clcc']) assert.match(salaries(id).champ, /exercice mixte\) n’est pas publiée par établissement/, id);
  // cliniques : pas de praticiens hospitaliers, pas de mention de l'exercice mixte
  for (const id of ['agg_es_priv', 'cliniques']) assert.doesNotMatch(salaries(id).champ, /exercice mixte/, id);
  // option C : l'écart « ex-OQN » de l'audit a disparu (même découpage que le montant)
  for (const id of ['agg_espic', 'espic_hors_clcc', 'cliniques', 'agg_es_priv']) for (const b of effectifsOffreur(donnees, id, 2025).blocs) assert.ok(!b.ecartChamp.includes('etablissements') || /^(agg_espic|espic_hors_clcc)$/.test(id), `${id} : ${b.titre}`);
  assert.doesNotMatch(JSON.stringify(effectifsOffreur(donnees, 'cliniques', 2025).encarts), /financés comme les cliniques|ex-OQN/);
  const M5 = k => X.etablissements_mft[k].ensemble.valeurs[2025];
  assert.ok(Math.abs(M5('tp_non_lucratif') - M5('tp_clcc') - M5('tp_hors_clcc')) < 1);
  assert.ok(Math.abs(M5('tpr') - M5('tpr_lucratif') - M5('tpr_non_lucratif_ex_oqn') - M5('tpr_non_lucratif_autres')) < 1);
  // tous les établissements privés sont dans l'un des deux blocs
  assert.ok(Math.abs(M5('tp_non_lucratif') + M5('tpr') - H.etablissements.prive_non_lucratif.ensemble.valeurs[2025] - H.etablissements.prive_lucratif.ensemble.valeurs[2025]) < 1);
  assert.match(effectifsOffreur(donnees, 'ch', 2025).blocs[0].champ, /psychiatrie publique.*soins de longue durée.*hôpitaux d’instruction des armées/);
  // écarts de champ : en encart, plus dans le paragraphe « Champ »
  for (const id of ['agg_es_pub', 'chu_chr', 'ch', 'chu_aphp', 'agg_espic', 'agg_es_priv']) {
    const x = effectifsOffreur(donnees, id, 2025);
    assert.equal(x.encarts.length, 1, id);
    assert.ok(x.blocs.every(b => !/Champ différent/.test(b.champ)), id);
  }
  assert.equal(effectifsOffreur(donnees, 'clcc', 2025).encarts.length, 0);
  // les parties égalent le tout
  const tot = k => H.etablissements[k].ensemble.valeurs[2025];
  assert.ok(Math.abs(tot('public') - tot('chu_chr') - tot('ch')) < 1);
  assert.ok(Math.abs(tot('prive_non_lucratif') - tot('clcc') - tot('espic_hors_clcc')) < 1);
  assert.ok(Math.abs(X.etablissements_mft.tp_clcc.ensemble.valeurs[2025] - tot('clcc')) < 1, 'tous les CLCC aux tarifs publics');
  assert.ok(tot('chu_aphp') < tot('chu_chr'));
  assert.equal(H.etablissements.chu_aphp.liberaux_effectif.valeurs[2025], 0);
  assert.ok(!effectifsOffreur(donnees, 'chu_aphp', 2025).blocs.some(b => /praticiens libéraux/.test(b.titre)));
  for (const id of ['ch_moins_20', 'autres.cliniques']) assert.equal(effectifsOffreur(donnees, id, 2025), null, id);
});

test('pharmacies, laboratoires, ambulances, optique : RPPS du secteur et Ésane (seule année publiée, signalée)', () => {
  const e = effectifsOffreur(donnees, 'pharmacies', 2025);
  assert.equal(e.blocs[0].lignes[0].valeur, nf(R.pharmaciens.secteurs.officine.liberal.valeurs[2026]));
  assert.equal(e.blocs[1].lignes[0].valeur, nf(H.esane.pharmacies.entreprises.valeur));
  assert.match(e.blocs[1].ecart, /non publiée/);
  assert.ok(effectifsOffreur(donnees, 'ambulances_vsl', 2025));
  for (const id of ['prevention', 'gestion', 'ij', 'mediso', 'fir']) assert.equal(effectifsOffreur(donnees, id, 2025, 'dcsi'), null, id);
});

test('effectifs seuls : unités affichées, aucun montant ni ratio ; sources au registre ; aucun chiffre dans le code', () => {
  for (const id of OFFREURS_AVEC_EFFECTIFS) for (const a of [2021, 2025]) {
    const e = effectifsOffreur(donnees, id, a);
    assert.ok(e, `${id} ${a}`);
    for (const b of e.blocs) {
      assert.ok(b.titre && b.champ && b.date, id);
      for (const l of b.lignes) assert.ok(UNITES.has(l.unite), `${id} : unité ${l.unite}`);
      assert.doesNotMatch(JSON.stringify(b), /€|par professionnel|par salarié|par ETP|NaN|undefined|Champ différent/, `${id} : ${b.titre}`);
    }
    for (const s of e.sources) assert.ok(donnees.sources.sources[s], `${id} : ${s}`);
  }
  const code = fs.readFileSync(path.join(RACINE, 'src/effectifs.js'), 'utf8').replace(/^\s*\/\/.*$/gm, '').replace(/'[^'\n]*'|`[^`\n]*`/g, '');
  assert.doesNotMatch(code, /\b\d{3,}\b/, 'nombre écrit dans src/effectifs.js');
  void modele;
});

test('périmètres DCSi et ONDAM : mêmes effectifs qu’en CSBM, encart du périmètre', () => {
  for (const id of ['agg_med', 'agg_es_priv', 'pharmacies', 'cds_dentaires']) {
    const c = effectifsOffreur(donnees, id, 2024), d = effectifsOffreur(donnees, id, 2024, 'dcsi');
    assert.deepEqual(d.blocs, c.blocs, id);
  }
  // hôpitaux publics : soins de longue durée comptés dans le bloc « Soins de longue durée » de la DCSi
  assert.match(effectifsOffreur(donnees, 'agg_es_pub', 2024, 'dcsi').encarts[0].texte, /« Soins de longue durée »/);
  assert.match(effectifsOffreur(donnees, 'agg_es_pub', 2024).encarts[0].texte, /hors de la CSBM/);
  // ONDAM : « Établissements publics et ESPIC » = publics + non lucratifs
  const o = effectifsOffreur(donnees, 'agg_es_pub', 2024, 'ondam'), E = H.etablissements;
  assert.equal(ligne(o, 1, 'Ensemble des salariés').valeur, nf(E.public.ensemble.valeurs[2024] + X.etablissements_mft.tp_non_lucratif.ensemble.valeurs[2024]));
  assert.equal(ligne(o, 1, 'Ensemble des salariés').statut, 'officiel');
  // médecins libéraux : l'ONDAM compte les honoraires en clinique avec la ville, pas d'encart
  assert.equal(effectifsOffreur(donnees, 'agg_med', 2024, 'ondam').encarts.length, 0);
  assert.equal(effectifsOffreur(donnees, 'agg_med', 2024).encarts.length, 1);
  // soins de longue durée (DCSi) : lits et unités
  const sld = effectifsOffreur(donnees, 'sld', 2024, 'dcsi');
  assert.equal(ligne(sld, 0, 'Lits').valeur, nf(X.structures.usld.lignes[0].suite[0].valeurs[2024]));
  assert.equal(ligne(sld, 0, 'Lits').unite, 'lits');
  assert.equal(effectifsOffreur(donnees, 'agg_med', 2024, 'pathologies'), null);
});

test('vue « Professions » : offreurs (mode d’exercice rémunéré) et métiers (tous modes, ventilés)', () => {
  // hôpitaux publics : salariés seulement ; cliniques : salariés et praticiens libéraux
  const pub = effectifsOffreur(donnees, 'agg_es_pub', 2024, 'professions', modele);
  assert.deepEqual(pub.blocs.map(b => b.exercice), ['salarie']);
  assert.deepEqual(effectifsOffreur(donnees, 'agg_es_priv', 2024, 'professions', modele).blocs.map(b => b.exercice), ['salarie', 'salarie', 'liberal']);
  assert.equal(effectifsOffreur(donnees, 'agg_med', 2024, 'professions', modele).blocs[0].exercice, 'liberal');
  assert.equal(effectifsOffreur(donnees, 'agg_exercice_coordonne', 2024, 'professions', modele), null);
  assert.equal(effectifsOffreur(donnees, 'agg_med', 2024, 'professions'), null, 'modèle requis');
  // métier : effectif total ventilé par mode, égal à la somme des modes
  const m = effectifsMetier(donnees, 'met_medecins', 2024), RM = X.rpps_exercices.medecins;
  // salariés restreints aux salariés hospitaliers (décision de l'auteur) ; total : somme des trois modes, même source et même unité
  assert.deepEqual(m.blocs[0].lignes.map(l => l.libelle), ['Libéraux exclusifs', 'Exercice mixte (libéral et salarié)', 'Salariés hospitaliers', 'Ensemble des trois modes']);
  assert.equal(m.blocs[0].lignes.at(-1).valeur, nf(RM.liberal.valeurs[2025] + RM.mixte.valeurs[2025] + RM.salarie_hospitalier.valeurs[2025]));
  // total publié tous modes : tableau distinct, non additionné, avec son encart (salariés hors hôpital)
  assert.deepEqual(m.blocs[1].lignes.map(l => [l.libelle, l.valeur]), [['Ensemble publié (tous modes d’exercice)', nf(RM.ensemble.valeurs[2025])]]);
  assert.deepEqual(m.blocs[1].ecartChamp, ['population', 'activite', 'etablissements']);
  assert.ok(m.encarts.some(e => /salariés hors hôpital/.test(e.texte)));
  assert.equal(effectifsMetier(donnees, 'met_kines', 2024).blocs.length, 2);
  assert.equal(effectifsMetier(donnees, 'met_medecins@salarie', 2024).blocs.length, 1);
  assert.equal(RM.liberal.valeurs[2025] + RM.mixte.valeurs[2025] + RM.salarie_hospitalier.valeurs[2025] + RM.autre_salarie.valeurs[2025], RM.ensemble.valeurs[2025]);
  assert.equal(RM.ensemble.valeurs[2025], R.medecins.effectifs.total.valeurs[2025]);
  assert.equal(m.blocs[0].date, 'au 1er janvier 2025');
  assert.deepEqual(effectifsMetier(donnees, 'met_medecins@salarie', 2024).blocs[0].lignes.map(l => l.valeur), [nf(RM.salarie_hospitalier.valeurs[2025])]);
  // masseurs-kinésithérapeutes : libéraux seulement ; infirmiers : libéraux (SNDS) et salariées des hôpitaux (base Tous salariés), jamais additionnés
  assert.deepEqual(effectifsMetier(donnees, 'met_kines', 2024).blocs[0].lignes.map(l => l.libelle), ['Libéraux exclusifs', 'Exercice mixte (libéral et salarié)', 'Ensemble (libéraux ou mixtes)']);
  const ide = effectifsMetier(donnees, 'met_infirmiers', 2022);
  assert.deepEqual(ide.blocs.map(b => b.titre), ['Infirmiers libéraux', 'Infirmiers salariés des hôpitaux']);
  assert.equal(ide.blocs[1].lignes.at(-1).valeur, nf(X.infirmieres_hopital.public.valeurs[2022] + X.infirmieres_hopital.prive.valeurs[2022]));
  assert.match(ide.blocs[1].champ, /France hors Mayotte/);
  assert.ok(ide.encarts.some(e => e.dimensions.includes('territoire')));
  // jamais de somme de personnes, d'ETP et d'entreprises : un tableau qui a un total est d'une seule unité
  for (const { id, e } of tableaux()) for (const b of e.blocs) if (b.lignes.some(l => l.total)) assert.equal(new Set(b.lignes.filter(l => l.unite !== 'pour 100 000 hab.').map(l => l.unite)).size, 1, `${id} : ${b.titre}`);
  for (const id of ['met_dentistes', 'met_sages_femmes', 'met_pharmaciens', 'met_kines', 'met_infirmiers', 'met_aides_soignants', 'met_autres_ps', 'met_transports', 'met_distribution', 'met_administratifs', 'met_med_generalistes', 'met_ide_hospitaliers', 'met_tr_salaries'])
    assert.ok(effectifsMetier(donnees, id, 2024), id);
  for (const id of ['met_non_repartis', 'met_adm_cabinets', 'met_nr_centres', 'met_inconnu', 'agg_med']) assert.equal(effectifsMetier(donnees, id, 2024), null, id);
  // aides-soignants : somme des trois statuts de la SAE
  const as = effectifsMetier(donnees, 'met_aides_soignants', 2024);
  assert.equal(as.blocs[0].lignes.at(-1).valeur, nf(H.etablissements.public.aides_soignants.valeurs[2024] + X.etablissements_mft.tp_non_lucratif.aides_soignants.valeurs[2024] + X.etablissements_mft.tpr.aides_soignants.valeurs[2024]));
  // nœuds du graphe : métier en « Professions », offreur ailleurs
  const g = modele.buildGraph(2024, { perimetre: 'professions' });
  for (const n of Object.values(g.nodes)) {
    const e = effectifsNoeud(donnees, modele, n, 2024, 'professions');
    if (n.kind === 'financeur') assert.equal(e, null);
    if (e) for (const b of e.blocs) assert.ok(b.lignes.length, n.id);
  }
});

test('encarts : textes des données, par périmètre, une phrase sobre, sans montant ni pourcentage', () => {
  assert.equal(LIBELLE_ENCART, 'Champ différent du bloc');
  for (const [cle, e] of Object.entries(X.encarts)) {
    assert.equal(e.a_valider, undefined, `${cle} : validé par l’auteur`);
    for (const [per, t] of Object.entries(e.textes)) {
      assert.ok(['defaut', 'csbm', 'dcsi', 'ondam', 'professions', 'organisme'].includes(per), `${cle}.${per}`);
      if (t === null) continue;
      assert.doesNotMatch(t, /\d|%|€|Cnam/, `${cle}.${per}`);
      assert.match(t, /^[a-zéèàÉ«]|^Ésane|^ANSM/, `${cle}.${per} : commence en minuscule (après « ${LIBELLE_ENCART} : »)`);
      assert.match(t, /\.$/, `${cle}.${per}`);
      assert.doesNotMatch(t, /'|  | ;$| :$/, `${cle}.${per} : typographie`);
    }
  }
  assert.equal(texteEncart(donnees, 'medecins_cliniques', 'ondam'), X.encarts.medecins_cliniques.textes.defaut);
  assert.equal(texteEncart(donnees, 'medecins_cliniques', 'dcsi'), X.encarts.medecins_cliniques.textes.defaut);
  assert.equal(texteEncart(donnees, 'inconnu', 'csbm'), null);
  assert.deepEqual(encartsDe(donnees, ['taxis_esane', null, 'taxis_esane'], 'csbm').length, 1);
  for (const [cle, e] of Object.entries(X.encarts)) for (const d of Object.values(e.dimensions)) assert.ok(d.length && d.every(x => DIMENSIONS.includes(x)), cle);
  // chaque bloc qui porte un encart renvoie à une clé des données
  for (const per of ['csbm', 'dcsi', 'ondam']) for (const id of [...OFFREURS_AVEC_EFFECTIFS, 'sld']) for (const b of (effectifsOffreur(donnees, id, 2024, per) || { blocs: [] }).blocs) if (b.encart) assert.ok(X.encarts[b.encart], `${id} : ${b.encart}`);
  for (const id of modele.METIERS.ids()) for (const b of (effectifsMetier(donnees, id, 2024) || { blocs: [] }).blocs) if (b.encart) assert.ok(X.encarts[b.encart], `${id} : ${b.encart}`);
});

test('données : data/effectifs.json à jour, valeurs des documents présentes dans leurs extraits, extraits au LISEZMOI', () => {
  assert.equal(fs.readFileSync(path.join(RACINE, SORTIE), 'utf8'), versTexte(construire()));
  assert.ok(DOCUMENTS.length > 40);
  for (const { fichier, texte } of DOCUMENTS) assert.ok(fs.readFileSync(path.join(RACINE, fichier), 'utf8').includes(texte), `${fichier} : ${texte}`);
  const references = JSON.stringify(X).match(/extrait (sources\/[^ ,;)]+)/g).map(x => x.slice(8));
  for (const f of new Set(references)) {
    assert.ok(fs.existsSync(path.join(RACINE, f)), f);
    const lisezmoi = fs.readFileSync(path.join(RACINE, path.dirname(f), 'LISEZMOI.md'), 'utf8');
    assert.ok(lisezmoi.includes(path.basename(f)), `${f} : absent du LISEZMOI`);
  }
  assert.equal(X.a_valider, undefined, 'validé par l’auteur (tri de la relecture, 0.81)');
});

test('règle de champ (audit, § 3.4) : ecartDeChamp, fonction pure', () => {
  const a = { population: 'p', activite: 'csbm', etablissements: ['x', 'y'], territoire: 'france_entiere', temps: 'annee' };
  assert.deepEqual(ecartDeChamp(a, { ...a, etablissements: ['y', 'x'] }), []);
  assert.deepEqual(ecartDeChamp(a, { ...a, population: 'q', temps: 'autre' }), ['population', 'temps']);
  assert.deepEqual(ecartDeChamp(a, { ...a, etablissements: null }), ['etablissements']);
  assert.throws(() => ecartDeChamp(a, null));
  for (const [nom, c] of Object.entries(X.champs)) assert.deepEqual(Object.keys(c), DIMENSIONS, nom);
});

// Tous les tableaux de l'onglet Effectifs, dans tous les périmètres (lecture par organisme et vue Professions comprises).
function tousLesTableaux() {
  const sortie = [];
  const ids = new Set();
  for (const per of ['csbm', 'dcsi', 'ondam', 'professions']) for (const o of [{}, { detailOff: true }]) for (const n of Object.values(modele.buildGraph(2024, { perimetre: per, ...o }).nodes)) if (n.kind === 'acteur' || n.kind === 'interm') ids.add(n.id);
  for (const d of donnees.consommation.detail_offreurs) d.membres.forEach(m => ids.add(m.id));
  ids.add('autres.chu_chr');
  for (const annee of [2022, 2025]) {
    for (const per of ['csbm', 'dcsi', 'ondam', 'professions', 'etablissements', 'organisme']) for (const id of ids) {
      const e = effectifsOffreur(donnees, id, annee, per, modele);
      if (e) sortie.push({ per, id, annee, e, montant: b => b.composante || id });
    }
    for (const id of modele.METIERS.ids()) {
      const e = effectifsMetier(donnees, id, annee);
      if (e) sortie.push({ per: 'professions', id, annee, e, metier: true });
    }
  }
  return sortie;
}
let TABLEAUX_ = null;
const tableaux = () => (TABLEAUX_ = TABLEAUX_ || tousLesTableaux());

test('règle de champ : chaque tableau déclare son champ ; encart exigé quand il diffère du montant, interdit quand il est identique', () => {
  const TABLEAUX = tableaux();
  assert.ok(TABLEAUX.length > 300, `${TABLEAUX.length} onglets`);
  const sansEncart = [], encartEnTrop = [], nonCouvert = [];
  for (const { per, id, annee, e, montant, metier } of TABLEAUX) {
    for (const b of e.blocs) {
      const ou = `${per} ${id} ${annee} : ${b.titre}`;
      assert.ok(b.declaration && champNomme(donnees, b.declaration), `${ou} : champ non déclaré`);
      if (!metier) assert.ok(champMontant(donnees, montant(b), per), `${ou} : champ du montant non déclaré (${montant(b)})`);
      assert.ok(Array.isArray(b.ecartChamp), `${ou} : écart de champ non calculé`);
      if (!metier) assert.deepEqual(b.ecartChamp, ecartDeChamp(champMontant(donnees, montant(b), per), champNomme(donnees, b.declaration)), ou);
      const t = b.encart && texteEncart(donnees, b.encart, per);
      if (b.ecartChamp.length && !t) sansEncart.push(`${ou} (${b.ecartChamp.join(', ')})`);
      if (!b.ecartChamp.length && b.encart) encartEnTrop.push(ou);
      if (t && !b.ecartChamp.every(d => dimensionsEncart(donnees, b.encart, per).includes(d))) nonCouvert.push(`${ou} : ${b.ecartChamp.join(', ')} / ${dimensionsEncart(donnees, b.encart, per).join(', ')}`);
    }
    // encarts de l'onglet : un par texte, dimensions des tableaux qui l'appellent
    const attendus = new Set(e.blocs.filter(b => b.ecartChamp.length && b.encart).map(b => texteEncart(donnees, b.encart, per)));
    assert.deepEqual(new Set(e.encarts.map(x => x.texte)), attendus, `${per} ${id}`);
    for (const x of e.encarts) assert.doesNotMatch(x.texte, /\d[\d\s ]*(,\d+)?\s*(%|€|M€|Md€)/, `${per} ${id}`);
  }
  assert.deepEqual(sansEncart, [], 'champ différent sans encart');
  assert.deepEqual(encartEnTrop, [], 'encart sur un champ identique');
  assert.deepEqual(nonCouvert, [], 'encart qui ne nomme pas toutes les dimensions');
});

test('règle de champ, cas de l’audit : médecins, anesthésie, infirmiers, pharmacies, AP-HP en bloc et en organisme, CLCC, ONDAM', () => {
  const dims = (id, per = 'csbm', a = 2024) => effectifsOffreur(donnees, id, a, per, modele).blocs.map(b => b.ecartChamp.join(' '));
  assert.deepEqual(dims('agg_med'), ['population']);
  assert.deepEqual(dims('spec_anesthesie'), ['population']);
  assert.deepEqual(dims('agg_med', 'ondam'), ['']);
  assert.deepEqual(dims('ide'), ['activite']);
  assert.deepEqual(dims('pharmacies'), ['activite', 'activite']);
  assert.ok(dims('chu_aphp').every(d => d === 'activite etablissements'));
  // fiche d'organisme : même entité juridique que le montant, toutes activités : pas d'encart, note de champ
  const org = effectifsOffreur(donnees, 'chu_aphp', 2024, 'organisme');
  assert.equal(org.encarts.length, 0);
  assert.ok(org.blocs.every(b => b.noteChamp === X.notes_champ.textes.meme_entite));
  assert.equal(effectifsOffreur(donnees, 'spec_cardiologie', 2024, 'organisme').encarts[0].texte, X.encarts.medecins_cliniques.textes.organisme);
  assert.ok(dims('clcc').every(d => d === ''));
  assert.equal(effectifsOffreur(donnees, 'clcc', 2024).encarts.length, 0);
  // médecins : rémunérations perçues en clinique de la catégorie, dans l'onglet Détail (DREES, fiche 09, tableau 2) ;
  // l'onglet Effectifs ne montre que des effectifs, et son encart y renvoie
  const c = remunerationsClinique(donnees, 'mg', 2025);
  assert.equal(c.valeur, nf(X.clinique.categories.generalistes.valeurs[2025]));
  assert.equal(c.unite, 'M€');
  assert.equal(remunerationsClinique(donnees, 'ms', 2025).statut, 'calcule');
  assert.equal(effectifsOffreur(donnees, 'mg', 2025).clinique, undefined);
  assert.match(effectifsOffreur(donnees, 'mg', 2025).encarts[0].texte, /voir l’onglet Détail/);
  assert.doesNotMatch(effectifsOffreur(donnees, 'spec_anesthesie', 2025).encarts[0].texte, /Détail/, 'pas de rémunérations en clinique rattachées à l’anesthésie');
  assert.doesNotMatch(effectifsOffreur(donnees, 'mg', 2025, 'organisme').encarts[0].texte, /Détail/);
  const cl = X.elements_detail.clinique['*'];
  assert.deepEqual(encartElement(donnees, 'mg', 'csbm', cl.declaration, cl.encart).dimensions, ['population', 'etablissements']);
});

test('onglet Détail : effectif du RPPS au 1er janvier N+1, encart de champ du ratio et des honoraires', () => {
  const r = ratiosDe('mk', 2024);
  assert.equal(r.parProfessionnel.effectif, donnees.perspective.effectifs.par_annee['2025'].kines_liberal + donnees.perspective.effectifs.par_annee['2025'].kines_mixte);
  assert.equal(r.parProfessionnel.date, 'au 1er janvier 2025');
  const ratio = X.elements_detail.professionnel;
  for (const id of Object.keys(donnees.perspective.correspondances_effectifs)) assert.ok(ratio[id], `${id} : champ du ratio non déclaré`);
  for (const [id, d] of Object.entries(ratio)) {
    const enc = encartElement(donnees, id, 'csbm', d.declaration, d.encart);
    assert.ok(enc && enc.dimensions.every(x => dimensionsEncart(donnees, d.encart, 'csbm').includes(x)), id);
  }
  assert.equal(encartElement(donnees, 'agg_med', 'ondam', ratio.agg_med.declaration, ratio.agg_med.encart), null);
  const h = X.elements_detail.honoraires['*'];
  assert.deepEqual(encartElement(donnees, 'ms', 'csbm', h.declaration, h.encart).dimensions, ['population']);
});

test('ruptures de série : signalées quand l’année retenue est la première du RPPS', () => {
  // audioprothésistes : libéraux du RPPS publiés à partir du 1er janvier 2026 (vue 2025)
  const a = effectifsOffreur(donnees, 'audio', 2025).blocs[0];
  assert.equal(a.annee, 2026);
  assert.match(a.rupture, /RPPS remplace le répertoire ADELI/);
  assert.equal(effectifsOffreur(donnees, 'audio', 2022).blocs[0].rupture, null);
  assert.equal(effectifsOffreur(donnees, 'orthoptistes', 2024).blocs[0].rupture, null, 'année retenue : ADELI 2024');
});

test('navigateur : onglet « Effectifs » à 1440 et 390 px, absent sans source, imprimé', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [w, h] of [[1440, 900], [1280, 800], [1024, 768], [390, 844]]) {
      await t.test(`${w} px`, async () => {
        const { page, journal, contexte } = await ouvrir(env, { viewport: { width: w, height: h }, volet: 'replie', reducedMotion: 'reduce' });
        for (const [id, attendu, annee] of [['agg_med', true, 2025], ['mg', true, 2022], ['spec_cardiologie', true, 2025], ['agg_paramed', true, 2025], ['agg_es_pub', true, 2025], ['chu_aphp', true, 2022], ['agg_es_priv', true, 2025], ['agg_pharma', true, 2025], ['agg_exercice_coordonne', true, 2025], ['ramsay_sante', true, 2024], ['ch_moins_20', false, 2025]]) {
          await page.goto(env.adresse + `?annee=${annee}&entite=${id}`);
          await page.waitForSelector('#hf-panneau-fiche');
          const deplier = page.locator('.hf-deplier[aria-expanded="false"]');
          if (await deplier.count() && await deplier.first().isVisible()) await deplier.first().click();
          const onglet = page.locator('[data-onglet="effectifs"]');
          assert.equal(await onglet.count(), attendu ? 1 : 0, id);
          if (attendu) {
            await onglet.click();
            const m = await page.evaluate(() => ({
              tableaux: document.querySelectorAll('[data-onglet-panneau="effectifs"] .hf-effectifs-table').length,
              texte: document.querySelector('[data-onglet-panneau="effectifs"]').textContent,
              debord: document.documentElement.scrollWidth - document.documentElement.clientWidth,
              annees: [...document.querySelectorAll('[data-onglet-panneau="effectifs"] [data-effectifs-annee]')].map(x => +x.dataset.effectifsAnnee),
            }));
            assert.ok(m.tableaux >= 1, id);
            assert.match(m.texte, /Champ\./);
            assert.ok(m.annees.every(x => x >= annee - 2 && x <= annee + 1), `${id} : année ${m.annees}`);
            assert.doesNotMatch(m.texte, /object Object|NaN|undefined/);
            assert.equal(m.debord, 0, `${id} : débordement`);
            // aucun tableau ne dépasse son conteneur (panneau de la fiche)
            const depasse = await page.evaluate(() => [...document.querySelectorAll('[data-onglet-panneau="effectifs"] .hf-effectifs-table')]
              .filter(t => t.getBoundingClientRect().right - t.parentElement.getBoundingClientRect().right > 0.5 || t.scrollWidth > t.clientWidth).length);
            assert.equal(depasse, 0, `${id} : tableau qui dépasse`);
          }
        }
        assert.deepEqual(journal.erreurs, []);
        await contexte.close();
      });
    }
    await t.test('périmètres DCSi, ONDAM et « Professions » : onglet et encart en tête', async () => {
      const { page, contexte, journal } = await ouvrir(env, { viewport: { width: 390, height: 844 }, volet: 'replie', reducedMotion: 'reduce' });
      for (const [per, id, encart] of [['dcsi', 'agg_es_pub', /« Soins de longue durée »/], ['dcsi', 'sld', /médico-sociaux/], ['ondam', 'agg_es_pub', /hors de l’assiette du bloc/], ['professions', 'met_medecins', /RPPS/], ['professions', 'agg_es_priv', /honoraires des praticiens libéraux/], ['professions', 'met_aides_soignants', /soins de longue durée/], ['csbm', 'clcc', null]]) {
        await page.goto(env.adresse + `?annee=2024&perimetre=${per}&entite=${encodeURIComponent(id)}`);
        await page.waitForSelector('#hf-panneau-fiche');
        const deplier = page.locator('.hf-deplier[aria-expanded="false"]');
        if (await deplier.count() && await deplier.first().isVisible()) await deplier.first().click();
        await page.locator('[data-onglet="effectifs"]').click();
        const m = await page.evaluate(() => {
          const p = document.querySelector('[data-onglet-panneau="effectifs"] .hf-effectifs');
          const e = p.querySelector('.hf-encart-champ');
          return { encart: e ? e.textContent : null, dims: e ? [...e.querySelectorAll('p')].map(x => x.dataset.ecartChamp) : [], premier: e ? p.firstElementChild === e : null, tableaux: p.querySelectorAll('.hf-effectifs-table').length, debord: document.documentElement.scrollWidth - document.documentElement.clientWidth };
        });
        assert.ok(m.tableaux >= 1, `${per} ${id}`);
        assert.equal(m.debord, 0, `${per} ${id} : débordement`);
        if (encart) { assert.match(m.encart, /^\s*Champ différent du bloc :/); assert.match(m.encart, encart); assert.ok(m.premier, `${per} ${id} : encart en tête`); assert.ok(m.dims.every(d => d && d.split(' ').every(x => DIMENSIONS.includes(x))), `${per} ${id} : data-ecart-champ`); }
        else assert.equal(m.encart, null, `${per} ${id}`);
      }
      // fiche d'organisme de l'AP-HP : même entité juridique que le montant, pas d'encart de champ
      await page.goto(env.adresse + '?annee=2024&entite=org.aphp');
      await page.waitForSelector('#hf-panneau-fiche');
      const replie = page.locator('.hf-deplier[aria-expanded="false"]');
      if (await replie.count() && await replie.first().isVisible()) await replie.first().click();
      await page.locator('[data-onglet="effectifs"]').click();
      const o = await page.evaluate(() => { const p = document.querySelector('[data-onglet-panneau="effectifs"]'); return { encart: !!p.querySelector('.hf-encart-champ'), note: (p.querySelector('.hf-effectifs-note-champ') || {}).textContent || '' }; });
      assert.equal(o.encart, false);
      assert.match(o.note, /Même entité juridique que le montant/);
      // onglet Détail : encart du ratio par professionnel (masseurs-kinésithérapeutes), date du RPPS au 1er janvier N+1
      await page.goto(env.adresse + '?annee=2024&perimetre=csbm&entite=mk');
      await page.waitForSelector('#hf-panneau-fiche');
      const deplier = page.locator('.hf-deplier[aria-expanded="false"]');
      if (await deplier.count() && await deplier.first().isVisible()) await deplier.first().click();
      await page.locator('[data-onglet="detail"]').click();
      const d = await page.evaluate(() => { const l = document.querySelector('[data-onglet-panneau="detail"] [data-ratio="professionnel"]'); return l ? { dims: (l.querySelector('.hf-encart-champ p') || { dataset: {} }).dataset.ecartChamp, texte: l.textContent } : null; });
      assert.ok(d, 'ratio par professionnel');
      assert.equal(d.dims, 'population activite');
      assert.match(d.texte, /au 1er janvier 2025/);
      // rémunérations en clinique : onglet Détail, avec encart ; pas dans l'onglet Effectifs
      await page.goto(env.adresse + '?annee=2024&perimetre=csbm&entite=mg');
      await page.waitForSelector('#hf-panneau-fiche');
      if (await deplier.count() && await deplier.first().isVisible()) await deplier.first().click();
      await page.locator('[data-onglet="detail"]').click();
      const cl = await page.evaluate(() => { const l = document.querySelector('[data-onglet-panneau="detail"] [data-ratio="clinique"]'); return l ? { dims: (l.querySelector('.hf-encart-champ p') || { dataset: {} }).dataset.ecartChamp, texte: l.textContent } : null; });
      assert.ok(cl, 'rémunérations en clinique dans Détail');
      assert.equal(cl.dims, 'population etablissements');
      assert.match(cl.texte, /M€ en 2024/);
      await page.locator('[data-onglet="effectifs"]').click();
      assert.doesNotMatch(await page.locator('[data-onglet-panneau="effectifs"]').textContent(), /M€/);
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    });
    await t.test('impression : onglet imprimé, trois pages au plus', async () => {
      const { page, contexte, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
      // fiches les plus longues (hôpitaux, médecins, structures d'exercice coordonné) : « Détail » resserré à
      // l'impression (principales lignes, renvoi au site), toutes en trois pages au plus
      for (const id of ['agg_es_pub', 'chu_chr', 'ch', 'chu_aphp', 'agg_espic', 'agg_es_priv', 'agg_med', 'mg', 'ms', 'agg_paramed', 'agg_pharma', 'agg_biologie', 'agg_exercice_coordonne', 'agg_transport', 'agg_biens', 'grossistes']) {
        await page.goto(env.adresse + `?annee=2024&entite=${id}`);
        await page.waitForSelector('#hf-panneau-fiche');
        await page.evaluate(() => { window.__impressions = 0; window.print = () => { window.__impressions++; }; });
        await page.getByRole('button', { name: 'Agrandir la fiche' }).click();
        await page.getByRole('button', { name: 'Imprimer la fiche' }).click();
        await page.waitForFunction(() => window.__impressions === 1);
        await page.emulateMedia({ media: 'print' });
        await page.setViewportSize({ width: 700, height: 1000 }); // A4 portrait
        const texte = await page.evaluate(() => document.querySelector('#hf-panneau-fiche').innerText);
        assert.match(texte, /^Effectifs$/m, id); assert.match(texte, /Champ\./, id);
        assert.match(texte, /détail complet .* est sur le site/, `${id} : renvoi au site`);
        const pdf = await page.pdf({ format: 'A4', preferCSSPageSize: true });
        const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
        assert.ok(pages >= 1 && pages <= 3, `${id} : ${pages} page(s)`);
        await page.evaluate(() => window.dispatchEvent(new Event('afterprint')));
        await page.emulateMedia({ media: 'screen' });
        await page.setViewportSize({ width: 1440, height: 900 });
      }
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    });
  } finally { await env.fermer(); }
});

// Retouche de l'auteur (0.78.0) : unité commune à toutes les lignes d'un tableau dans l'en-tête de la
// colonne des chiffres, sans colonne « Unité » ; unités différentes : la colonne reste, cadrée à droite.
test('onglet Effectifs : unité dans l’en-tête quand elle est commune, colonne cadrée à droite sinon', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, contexte } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
    const entetes = async id => {
      await page.goto(env.adresse + '?entite=' + id);
      await page.waitForSelector('[data-noeud]');
      await page.locator('.hf-panneau [data-onglet="effectifs"]').click();
      await page.waitForSelector('.hf-effectifs-table');
      return page.evaluate(() => [...document.querySelectorAll('.hf-effectifs-table')].map(tb => ({
        entetes: [...tb.querySelectorAll('thead th')].map(h => h.textContent),
        unites: [...new Set([...tb.querySelectorAll('td.hf-effectifs-unite')].map(td => td.textContent))],
        cadrage: [...new Set([...tb.querySelectorAll('td.hf-effectifs-unite')].map(td => getComputedStyle(td).textAlign))],
      })));
    };
    const chu = await entetes('chu_chr');
    assert.deepEqual(chu.map(x => x.entetes.slice(1)), [['Nombre (établissements)'], ['Effectif (ETP)'], ['Effectif (personnes)']]);
    assert.ok(chu.every(x => x.unites.length === 0), 'pas de colonne « Unité »');
    const mg = await entetes('mg');
    const mixte = mg.find(x => x.entetes.includes('Unité'));
    assert.ok(mixte && mixte.unites.length > 1, 'unités différentes : la colonne reste');
    assert.deepEqual(mixte.cadrage, ['right']);
    await contexte.close();
  } finally { await env.fermer(); }
});

test('champ des répertoires (note « Lisez-moi » de la DREES) : ADELI, paramédicaux en exercice, professions à ordre, une fois par onglet', () => {
  const C = donnees.effectifs.champs_repertoires;
  assert.equal(C.a_valider, undefined, 'validé par l’auteur (relecture de la 0.82)');
  const extrait = fs.readFileSync(path.join(RACINE, 'sources/drees-professions/drees-lisez-moi-demographie-ps-extrait.txt'), 'utf8');
  assert.match(extrait, /moins de 62 ans/);
  assert.match(extrait, /en exercice, et non plus en activité/);
  // version 0.82 : la règle tient à l'ordre professionnel (p. 3-4), pas au caractère paramédical
  assert.match(extrait, /professions paramédicales sans ordre professionnel/);
  assert.match(extrait, /kinésithérapeutes, pharmaciens, pédicures-podologues et sages-femmes\), sont présentés les effectifs d’actifs occupés/);
  assert.match(extrait, /orthophonistes, les ergothérapeutes et les techniciens de laboratoires, sont présentés les effectifs recensés au RPPS, en exercice/);
  assert.match(C.rpps_sans_ordre, /sans ordre professionnel/);
  assert.match(C.rpps_sans_ordre, /pédicures-podologues[^.]*restent comptées en activité/);
  assert.doesNotMatch(C.rupture, /en exercice/, 'rupture générale : sans passage à « en exercice »');
  assert.match(C.rupture_sans_ordre, /sans ordre professionnel, et compte les professionnels en exercice/);
  assert.match(extrait, /Services de santé de Armées/);
  const champs = r => (r ? r.blocs || r : []).map(b => b.champ);
  const ortho = champs(effectifsOffreur(donnees, 'orthoptistes', 2024, 'csbm')).join(' ');
  assert.ok(ortho.includes(C.adeli) && ortho.includes(C.rpps_sans_ordre), 'orthoptistes : ADELI et RPPS');
  assert.ok(champs(effectifsOffreur(donnees, 'orthophonistes', 2025, 'csbm')).join(' ').includes(C.rpps_sans_ordre), 'orthophonistes : en exercice');
  // pédicures-podologues (profession à ordre) : ni « en exercice », ni la phrase des professions sans ordre
  assert.ok(champs(effectifsOffreur(donnees, 'podologues', 2025, 'csbm')).every(c => !c.includes(C.rpps_sans_ordre) && !c.includes('en exercice')), 'podologues : en activité');
  const med = champs(effectifsMetier(donnees, 'met_medecins', 2025));
  assert.equal(med.filter(c => c.includes(C.rpps_ordres)).length, 1, 'médecins : champ des professions à ordre, une fois');
  // la rupture de série des auxiliaires reprend le même texte
  // la rupture de série des auxiliaires (sans ordre) reprend le texte « sans ordre »
  for (const [p, x] of Object.entries(donnees.effectifs.auxiliaires)) for (const k of ['ensemble_rpps', 'liberal_rpps']) if (x[k]) assert.equal(x[k].rupture.texte, C.rupture_sans_ordre, `${p}.${k}`);
});

// Version 0.82 (décision de l'auteur, note « Lisez-moi » de la DREES, p. 3-4) : « en exercice »
// pour les professions paramédicales sans ordre au RPPS (orthophonistes, auxiliaires après le
// passage) ; « en activité » pour les professions à ordre (pédicures-podologues et
// kinésithérapeutes compris) et pour l'ADELI avant le passage.
test('libellés de champ : « en exercice » pour les professions sans ordre au RPPS, « en activité » ailleurs', () => {
  const champs = r => (r ? r.blocs || r : []).map(b => b.champ);
  const premier = c => c.split(/[.;]/)[0];
  const c = champs(effectifsOffreur(donnees, 'orthophonistes', 2025, 'csbm'));
  assert.ok(c.length && c.every(x => x.startsWith('Personnes en exercice, RPPS')), `orthophonistes : ${c.map(premier)}`);
  const ORTHO_PODO = /^Personnes en exercice \(orthophonistes, sans ordre professionnel\) ou en activité \(pédicures-podologues, profession à ordre\), RPPS/;
  assert.match(champs(effectifsOffreur(donnees, 'autres_ps', 2025, 'csbm'))[0], ORTHO_PODO, 'autres_ps');
  const agg = champs(effectifsOffreur(donnees, 'agg_paramed', 2025, 'csbm'))[0];
  assert.match(agg, /^Personnes en activité \(masseurs-kinésithérapeutes, chirurgiens-dentistes, sages-femmes, pédicures-podologues\) ou en exercice \(orthophonistes\), RPPS/);
  // auxiliaires : en activité dans l'ADELI, en exercice dans le RPPS
  const aux = champs(effectifsOffreur(donnees, 'orthoptistes', 2024, 'csbm'))[0];
  assert.match(aux, /^Personnes en activité dans le répertoire ADELI au 1er janvier jusqu’en 2024, puis en exercice dans le RPPS/);
  // professions à ordre au RPPS : en activité
  for (const id of ['agg_med', 'mk', 'dentistes', 'sage_femmes', 'podologues']) {
    const c = champs(effectifsOffreur(donnees, id, 2025, 'csbm'));
    assert.ok(c.length && c.every(x => !x.includes('en exercice,') && x.startsWith('Personnes en activité')), `${id} : ${c.map(premier)}`);
  }
  for (const m of ['met_medecins', 'met_kines']) {
    const c = champs(effectifsMetier(donnees, m, 2025)).filter(x => /^Personnes/.test(x));
    assert.ok(c.length && c.every(x => x.startsWith('Personnes en activité')), m);
  }
  // vue métier des auxiliaires : orthophonistes et podologues en exercice
  const aps = champs(effectifsMetier(donnees, 'met_aps_liberaux', 2025));
  assert.ok(aps.length && ORTHO_PODO.test(aps[0]), `met_aps_liberaux : ${aps.map(premier)}`);
});
