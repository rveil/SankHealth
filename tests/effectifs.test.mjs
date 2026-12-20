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
import { effectifsOffreur, effectifsMetier, effectifsNoeud, anneePubliee, OFFREURS_AVEC_EFFECTIFS, UNITES_AFFICHEES } from '../src/effectifs.js';
import { texteEncart, encartsDe, LIBELLE_ENCART } from '../src/encarts.js';
import { construire, DOCUMENTS, SORTIE } from '../outils/importer-effectifs.mjs';
import { versTexte } from '../outils/json.mjs';

const { donnees, modele } = await chargerTout();
const R = donnees.professions.reperes, H = donnees.professions.reperes_offreurs, L = H.liberaux;
const nf = v => Math.round(v).toLocaleString('fr-FR');
const UNITES = new Set(UNITES_AFFICHEES);
const X = donnees.effectifs;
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
  assert.match(o.encarts[0], /libéraux et salariés/);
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
    for (const [id, b] of [['agg_es_pub', 'public'], ['chu_chr', 'chu_chr'], ['ch', 'ch'], ['chu_aphp', 'chu_aphp'], ['autres.chu_chr', 'autres_chu_chr'], ['agg_espic', 'prive_non_lucratif'], ['clcc', 'clcc'], ['espic_hors_clcc', 'espic_hors_clcc'], ['agg_es_priv', 'prive_lucratif'], ['cliniques', 'prive_lucratif']]) {
      const e = effectifsOffreur(donnees, id, a), E = H.etablissements[b];
      const zero = E.liberaux_effectif.valeurs[a] === 0; // AP-HP : aucun praticien libéral, pas de tableau à zéro
      assert.equal(e.blocs.length, zero ? 2 : 3, id);
      assert.match(e.blocs[0].titre, /établissements$/);
      assert.equal(e.blocs[0].lignes[0].valeur, nf(E.etablissements.valeurs[a]), `${id} ${a}`);
      assert.equal(e.blocs[1].date, `moyenne de l’année ${a}`);
      assert.equal(ligne(e, 1, 'Ensemble des salariés').valeur, nf(E.ensemble.valeurs[a]), `${id} ${a}`);
      assert.ok(e.blocs[1].lignes.every(l => l.unite === 'ETP'));
      if (zero) continue;
      assert.equal(e.blocs[2].date, `au 31 décembre ${a}`);
      assert.equal(e.blocs[2].lignes[0].unite, 'personnes');
    }
  }
  // champs : exercice mixte non publié par établissement ; périmètre des centres hospitaliers ; écart de champ avec le montant
  for (const id of ['agg_es_pub', 'chu_chr', 'ch', 'chu_aphp', 'agg_espic', 'clcc']) assert.match(effectifsOffreur(donnees, id, 2025).blocs[1].champ, /exercice mixte\) n’est pas publiée par établissement/, id);
  // cliniques : pas de praticiens hospitaliers, pas de mention de l'exercice mixte
  for (const id of ['agg_es_priv', 'cliniques']) assert.doesNotMatch(effectifsOffreur(donnees, id, 2025).blocs[1].champ, /exercice mixte/, id);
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
  assert.match(effectifsOffreur(donnees, 'agg_es_pub', 2024, 'dcsi').encarts[0], /« Soins de longue durée »/);
  assert.match(effectifsOffreur(donnees, 'agg_es_pub', 2024).encarts[0], /hors de la CSBM/);
  // ONDAM : « Établissements publics et ESPIC » = publics + non lucratifs
  const o = effectifsOffreur(donnees, 'agg_es_pub', 2024, 'ondam'), E = H.etablissements;
  assert.equal(ligne(o, 1, 'Ensemble des salariés').valeur, nf(E.public.ensemble.valeurs[2024] + E.prive_non_lucratif.ensemble.valeurs[2024]));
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
  assert.deepEqual(effectifsOffreur(donnees, 'agg_es_priv', 2024, 'professions', modele).blocs.map(b => b.exercice), ['salarie', 'liberal']);
  assert.equal(effectifsOffreur(donnees, 'agg_med', 2024, 'professions', modele).blocs[0].exercice, 'liberal');
  assert.equal(effectifsOffreur(donnees, 'agg_exercice_coordonne', 2024, 'professions', modele), null);
  assert.equal(effectifsOffreur(donnees, 'agg_med', 2024, 'professions'), null, 'modèle requis');
  // métier : effectif total ventilé par mode, égal à la somme des modes
  const m = effectifsMetier(donnees, 'met_medecins', 2024), RM = X.rpps_exercices.medecins;
  assert.deepEqual(m.blocs[0].lignes.map(l => l.libelle), ['Libéraux exclusifs', 'Exercice mixte (libéral et salarié)', 'Salariés hospitaliers', 'Autres salariés', 'Ensemble']);
  assert.equal(RM.liberal.valeurs[2025] + RM.mixte.valeurs[2025] + RM.salarie_hospitalier.valeurs[2025] + RM.autre_salarie.valeurs[2025], RM.ensemble.valeurs[2025]);
  assert.equal(RM.ensemble.valeurs[2025], R.medecins.effectifs.total.valeurs[2025]);
  assert.equal(m.blocs[0].date, 'au 1er janvier 2025');
  assert.equal(effectifsMetier(donnees, 'met_medecins@salarie', 2024).blocs[0].lignes.at(-1).valeur, nf(RM.salarie_hospitalier.valeurs[2025] + RM.autre_salarie.valeurs[2025]));
  assert.equal(effectifsMetier(donnees, 'met_medecins@liberal', 2024).encarts.length, 0);
  for (const id of ['met_dentistes', 'met_sages_femmes', 'met_pharmaciens', 'met_kines', 'met_infirmiers', 'met_aides_soignants', 'met_autres_ps', 'met_transports', 'met_distribution', 'met_administratifs', 'met_med_generalistes', 'met_ide_hospitaliers', 'met_tr_salaries'])
    assert.ok(effectifsMetier(donnees, id, 2024), id);
  for (const id of ['met_non_repartis', 'met_adm_cabinets', 'met_nr_centres', 'met_inconnu', 'agg_med']) assert.equal(effectifsMetier(donnees, id, 2024), null, id);
  // aides-soignants : somme des trois statuts de la SAE
  const as = effectifsMetier(donnees, 'met_aides_soignants', 2024);
  assert.equal(as.blocs[0].lignes.at(-1).valeur, nf(['public', 'prive_non_lucratif', 'prive_lucratif'].reduce((t, k) => t + H.etablissements[k].aides_soignants.valeurs[2024], 0)));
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
    assert.ok(e.a_valider, cle);
    for (const [per, t] of Object.entries(e.textes)) {
      assert.ok(['defaut', 'csbm', 'dcsi', 'ondam', 'professions'].includes(per), `${cle}.${per}`);
      if (t === null) continue;
      assert.doesNotMatch(t, /\d|%|€|Cnam/, `${cle}.${per}`);
      assert.match(t, /^[a-zéèàÉ«]|^Ésane|^ANSM/, `${cle}.${per} : commence en minuscule (après « ${LIBELLE_ENCART} : »)`);
      assert.match(t, /\.$/, `${cle}.${per}`);
      assert.doesNotMatch(t, /'|  | ;$| :$/, `${cle}.${per} : typographie`);
    }
  }
  assert.equal(texteEncart(donnees, 'medecins_cliniques', 'ondam'), null);
  assert.equal(texteEncart(donnees, 'medecins_cliniques', 'dcsi'), X.encarts.medecins_cliniques.textes.defaut);
  assert.equal(texteEncart(donnees, 'inconnu', 'csbm'), null);
  assert.deepEqual(encartsDe(donnees, ['taxis_esane', null, 'taxis_esane'], 'csbm').length, 1);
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
  assert.ok(X.a_valider);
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
      for (const [per, id, encart] of [['dcsi', 'agg_es_pub', /« Soins de longue durée »/], ['dcsi', 'sld', /médico-sociaux/], ['ondam', 'agg_es_pub', /Sécurité sociale/], ['professions', 'met_medecins', /RPPS/], ['professions', 'agg_es_priv', /lucratif/], ['professions', 'met_aides_soignants', null]]) {
        await page.goto(env.adresse + `?annee=2024&perimetre=${per}&entite=${encodeURIComponent(id)}`);
        await page.waitForSelector('#hf-panneau-fiche');
        const deplier = page.locator('.hf-deplier[aria-expanded="false"]');
        if (await deplier.count() && await deplier.first().isVisible()) await deplier.first().click();
        await page.locator('[data-onglet="effectifs"]').click();
        const m = await page.evaluate(() => {
          const p = document.querySelector('[data-onglet-panneau="effectifs"] .hf-effectifs');
          const e = p.querySelector('.hf-encart-champ');
          return { encart: e ? e.textContent : null, premier: e ? p.firstElementChild === e : null, tableaux: p.querySelectorAll('.hf-effectifs-table').length, debord: document.documentElement.scrollWidth - document.documentElement.clientWidth };
        });
        assert.ok(m.tableaux >= 1, `${per} ${id}`);
        assert.equal(m.debord, 0, `${per} ${id} : débordement`);
        if (encart) { assert.match(m.encart, /^\s*Champ différent du bloc :/); assert.match(m.encart, encart); assert.ok(m.premier, `${per} ${id} : encart en tête`); }
        else assert.equal(m.encart, null, `${per} ${id}`);
      }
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
