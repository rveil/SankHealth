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
import { effectifsOffreur, anneePubliee, OFFREURS_AVEC_EFFECTIFS } from '../src/effectifs.js';

const { donnees, modele } = await chargerTout();
const R = donnees.professions.reperes, H = donnees.professions.reperes_offreurs, L = H.liberaux;
const nf = v => Math.round(v).toLocaleString('fr-FR');
const UNITES = new Set(['personnes', 'ETP', 'établissements', 'entreprises', 'pour 100 000 hab.']);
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

test('spécialité : libéraux de la spécialité du RPPS ; aucune quand le RPPS ne la publie pas', () => {
  const e = effectifsOffreur(donnees, 'spec_cardiologie', 2022);
  assert.equal(e.blocs[0].titre, 'Cardiologues libéraux');
  assert.equal(ligne(e, 0, 'Libéraux exclusifs').valeur, nf(L.spec_cardiologie.liberal_exclusif.valeurs[2023]));
  for (const id of ['spec_orthopedie', 'spec_radiotherapie', 'imagerie', 'autres.ms', 'mg_mep', 'mg_hors_mep']) assert.equal(effectifsOffreur(donnees, id, 2025), null, id);
});

test('infirmiers : libéraux du SNDS, année la plus proche signalée ; IPA sans effectif publié : pas d’onglet', () => {
  const e = effectifsOffreur(donnees, 'ide', 2022);
  assert.equal(e.blocs[0].date, 'situation de décembre 2022');
  assert.equal(e.blocs[0].ecart, null);
  assert.equal(e.blocs[0].lignes[0].valeur, nf(L.infirmiers.liberal.valeurs[2022]));
  const f = effectifsOffreur(donnees, 'ide', 2025);
  assert.equal(f.blocs[0].annee, 2023);
  assert.match(f.blocs[0].ecart, /2025 non publiée : dernière année publiée/);
  assert.equal(effectifsOffreur(donnees, 'ipa', 2025), null);
});

test('regroupement « Autres professionnels de ville » : une ligne par profession', () => {
  const e = effectifsOffreur(donnees, 'agg_paramed', 2025);
  assert.deepEqual(e.blocs[0].lignes.map(l => l.libelle), ['Masseurs-kinésithérapeutes', 'Chirurgiens-dentistes', 'Sages-femmes', 'Orthophonistes', 'Pédicures-podologues']);
  assert.equal(e.blocs[0].lignes[0].valeur, nf(L.kines.liberal_exclusif.valeurs[2026] + L.kines.mixte.valeurs[2026]));
  assert.equal(e.blocs[1].titre, 'Infirmiers libéraux');
  // orthophonistes publiés depuis le 1er janvier 2025 : absents en 2022
  assert.ok(!effectifsOffreur(donnees, 'agg_paramed', 2022).blocs[0].lignes.some(l => l.libelle === 'Orthophonistes'));
  assert.equal(effectifsOffreur(donnees, 'autres_ps', 2025), null);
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
  for (const id of ['agg_es_pub', 'chu_chr', 'ch', 'chu_aphp', 'agg_espic', 'agg_es_priv']) assert.match(effectifsOffreur(donnees, id, 2025).blocs[1].champ, /Champ différent du montant du bloc/, id);
  // les parties égalent le tout
  const tot = k => H.etablissements[k].ensemble.valeurs[2025];
  assert.ok(Math.abs(tot('public') - tot('chu_chr') - tot('ch')) < 1);
  assert.ok(Math.abs(tot('prive_non_lucratif') - tot('clcc') - tot('espic_hors_clcc')) < 1);
  assert.ok(tot('chu_aphp') < tot('chu_chr'));
  assert.equal(H.etablissements.chu_aphp.liberaux_effectif.valeurs[2025], 0);
  assert.ok(!effectifsOffreur(donnees, 'chu_aphp', 2025).blocs.some(b => /praticiens libéraux/.test(b.titre)));
  for (const id of ['ch_moins_20', 'ramsay_sante', 'elsan', 'autres.cliniques']) assert.equal(effectifsOffreur(donnees, id, 2025), null, id);
});

test('pharmacies, laboratoires, ambulances, optique : RPPS du secteur et Ésane (seule année publiée, signalée)', () => {
  const e = effectifsOffreur(donnees, 'pharmacies', 2025);
  assert.equal(e.blocs[0].lignes[0].valeur, nf(R.pharmaciens.secteurs.officine.liberal.valeurs[2026]));
  assert.equal(e.blocs[1].lignes[0].valeur, nf(H.esane.pharmacies.entreprises.valeur));
  assert.match(e.blocs[1].ecart, /non publiée/);
  assert.ok(effectifsOffreur(donnees, 'ambulances_vsl', 2025));
  for (const id of ['agg_transport', 'transports', 'taxis', 'audio', 'agg_exercice_coordonne', 'msp', 'cds_medicaux']) assert.equal(effectifsOffreur(donnees, id, 2025), null, id);
});

test('effectifs seuls : unités affichées, aucun montant ni ratio ; sources au registre ; aucun chiffre dans le code', () => {
  for (const id of OFFREURS_AVEC_EFFECTIFS) for (const a of [2021, 2025]) {
    const e = effectifsOffreur(donnees, id, a);
    assert.ok(e, `${id} ${a}`);
    for (const b of e.blocs) {
      assert.ok(b.titre && b.champ && b.date, id);
      for (const l of b.lignes) assert.ok(UNITES.has(l.unite), `${id} : unité ${l.unite}`);
      assert.doesNotMatch(JSON.stringify(b), /€|par professionnel|par salarié|par ETP|NaN|undefined/, `${id} : ${b.titre}`);
    }
    for (const s of e.sources) assert.ok(donnees.sources.sources[s], `${id} : ${s}`);
  }
  const code = fs.readFileSync(path.join(RACINE, 'src/effectifs.js'), 'utf8').replace(/^\s*\/\/.*$/gm, '').replace(/'[^'\n]*'|`[^`\n]*`/g, '');
  assert.doesNotMatch(code, /\b\d{3,}\b/, 'nombre écrit dans src/effectifs.js');
  void modele;
});

test('navigateur : onglet « Effectifs » à 1440 et 390 px, absent sans source, imprimé', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [w, h] of [[1440, 900], [1280, 800], [1024, 768], [390, 844]]) {
      await t.test(`${w} px`, async () => {
        const { page, journal, contexte } = await ouvrir(env, { viewport: { width: w, height: h }, volet: 'replie', reducedMotion: 'reduce' });
        for (const [id, attendu, annee] of [['agg_med', true, 2025], ['mg', true, 2022], ['spec_cardiologie', true, 2025], ['agg_paramed', true, 2025], ['agg_es_pub', true, 2025], ['chu_aphp', true, 2022], ['agg_es_priv', true, 2025], ['agg_pharma', true, 2025], ['agg_exercice_coordonne', false, 2025]]) {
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
    await t.test('impression : onglet imprimé, trois pages au plus', async () => {
      const { page, contexte, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
      // fiches les plus longues (hôpitaux, médecins, structures d'exercice coordonné) : « Détail » resserré à
      // l'impression (principales lignes, renvoi au site), toutes en trois pages au plus
      for (const id of ['agg_es_pub', 'chu_chr', 'ch', 'chu_aphp', 'agg_espic', 'agg_es_priv', 'agg_med', 'mg', 'ms', 'agg_paramed', 'agg_pharma', 'agg_biologie', 'agg_exercice_coordonne']) {
        await page.goto(env.adresse + `?annee=2024&entite=${id}`);
        await page.waitForSelector('#hf-panneau-fiche');
        await page.evaluate(() => { window.__impressions = 0; window.print = () => { window.__impressions++; }; });
        await page.getByRole('button', { name: 'Imprimer la fiche' }).click();
        await page.waitForFunction(() => window.__impressions === 1);
        await page.emulateMedia({ media: 'print' });
        await page.setViewportSize({ width: 700, height: 1000 }); // A4 portrait
        const texte = await page.evaluate(() => document.querySelector('#hf-panneau-fiche').innerText);
        if (id !== 'agg_exercice_coordonne') { assert.match(texte, /^Effectifs$/m, id); assert.match(texte, /Champ\./, id); }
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
