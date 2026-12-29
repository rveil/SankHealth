// Version 0.28.0 : registre harmonisé, ligne « Sources » produite à partir du
// registre, sources de vérification (champ « verifications »), page « Écarts
// et incohérences » (data/ecarts.json) et renvois des fiches.

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { RACINE, chargerTout, lireJson, lireTexte } from './aides.mjs';
import { SAUT, demarrer, ouvrir, debordement } from './navigateur.mjs';
import { FICHIERS, listerEnregistrements } from '../src/donnees.js';
import { assemblerSourcesMethodes, verificationsDe, sourcesPrincipales, ligneSources, verificationsDuBloc, FICHIERS_CHIFFRES } from '../src/sources-methodes.js';
import { assemblerEcarts, ecartsDuBloc, blocsConnus, resoudre, formaterMontant, remplirTexte, clesDuTexte, sourcesDesEcarts } from '../src/ecarts.js';

const { donnees } = await chargerTout();
const REGISTRE = donnees.sources.sources;
const X = donnees.ecarts;
const MONTANT_A_LA_MAIN = /\d[\d  ,.]*\s*(Md€|M€|k€|€|milliards?|millions?|%)/;
const TYPO = /[^  ][:;?!](\s|$)|« | »/;

// ---- Registre : noms d'organismes harmonisés ----

test('registre : chaque organisme est déclaré une fois, avec sa forme courte, et sert', () => {
  const O = donnees.sources.organismes;
  assert.ok(O && typeof O === 'object');
  const utilises = new Set(Object.values(REGISTRE).map(s => s.organisme));
  for (const [id, s] of Object.entries(REGISTRE)) assert.ok(s.organisme in O, `${id} : organisme « ${s.organisme} » non déclaré`);
  for (const [nom, o] of Object.entries(O)) {
    assert.ok(utilises.has(nom), `organisme déclaré sans source : ${nom}`);
    assert.ok(typeof o.court === 'string' && o.court.length > 1, `${nom} : forme courte`);
  }
  // pas deux variantes d'un même organisme (casse, sigle entre parenthèses)
  const cle = n => n.toLowerCase().replace(/\s*\([^)]*\)\s*/g, ' ').replace(/\s+/g, ' ').trim();
  const vus = new Map();
  for (const nom of Object.keys(O)) { assert.ok(!vus.has(cle(nom)), `variantes : « ${nom} » et « ${vus.get(cle(nom))} »`); vus.set(cle(nom), nom); }
  const sigles = Object.keys(O).map(n => (n.match(/\(([^)]+)\)$/) || [])[1]).filter(Boolean);
  assert.equal(new Set(sigles.map(s => s.toLowerCase())).size, sigles.length, 'sigle en double');
  // les anciennes graphies ont disparu
  for (const ancien of ['INSEE', 'Insee', 'Cnam', 'ATIH', 'ATIH (Agence technique de l’information sur l’hospitalisation)', 'DREES']) assert.ok(!utilises.has(ancien), ancien);
  assert.ok(Object.keys(O).length >= 30);
});

test('ligne « Sources » du diagramme : produite à partir du registre, principales sources puis renvoi', () => {
  const { principales, autres } = sourcesPrincipales(donnees);
  assert.equal(principales.length, 6);
  assert.equal(principales[0].court, 'DREES');
  for (let i = 1; i < principales.length; i++) assert.ok(principales[i - 1].enregistrements >= principales[i].enregistrements);
  const organismes = new Set(Object.entries(REGISTRE).filter(([id]) => id !== 'prototype').map(([, s]) => s.organisme));
  assert.equal(autres, organismes.size - principales.length);
  const { texte } = ligneSources(donnees);
  assert.ok(texte.startsWith(`Sources\u00a0: DREES (édition ${donnees.agregats.edition_drees}), CCSS, ATIH`), texte);
  assert.match(texte, new RegExp(` et ${autres} autres organismes$`));
  for (const o of ['ATIH', 'Insee', 'Assurance Maladie']) assert.ok(texte.includes(o), o);
  // aucune liste de sources écrite à la main dans l'application
  const app = ['app', 'zone-diagramme', 'partager', 'pied'].map(f => lireTexte(`src/interface/${f}.js`)).join('\n');
  assert.ok(!/Sources : DREES|Agrégats : DREES|ONDAM réalisé : (CCSS|Commission)/.test(app));
  assert.match(app, /ligneSources\(D\)\.texte/);
  assert.match(app, /ligneSources\(D, 4\)\.texte\} \(voir «\\u00a0Sources et méthodes\\u00a0»\)/, 'légende des images exportées');
  assert.match(app, /adresseMethode\(S\.perimetre\)\}>Toutes les hypothèses et les sources de cette vue<\/a>/);
});

// ---- Sources de vérification ----

const tous = FICHIERS.flatMap(f => listerEnregistrements(donnees[f], f));
const verifies = tous.filter(x => x.enr.verifications);

test('vérifications : identifiants du registre, jamais la source initiale, sans doublon', () => {
  assert.ok(verifies.length >= 80, `${verifies.length} enregistrements vérifiés`);
  for (const { chemin, enr } of verifies) {
    assert.ok(Array.isArray(enr.verifications) && enr.verifications.length, `${chemin} : liste`);
    const ids = enr.verifications.map(v => (typeof v === 'string' ? v : v.source));
    assert.equal(new Set(ids).size, ids.length, `${chemin} : doublon`);
    for (const v of enr.verifications) {
      const id = typeof v === 'string' ? v : v.source;
      assert.ok(id in REGISTRE, `${chemin} : source de vérification inconnue « ${id} »`);
      assert.notEqual(id, enr.source, `${chemin} : la source initiale se vérifie elle-même`);
      assert.notEqual(id, 'prototype', `${chemin} : le prototype ne vérifie rien`);
      if (typeof v !== 'string') {
        assert.deepEqual(Object.keys(v).filter(k => !['source', 'controle'].includes(k)), [], `${chemin} : champ inconnu`);
        if (v.controle != null) {
          assert.ok(v.controle.length > 15, `${chemin} : nature du contrôle`);
          assert.ok(!TYPO.test(v.controle), `${chemin} : typographie « ${v.controle} »`);
        }
      }
    }
  }
});

test('vérifications : là où les données décrivent un rapprochement', () => {
  const v = (chemin, source) => {
    const x = tous.find(e => e.chemin === chemin);
    assert.ok(x, chemin);
    assert.ok(verificationsDe(x.enr).some(y => y.source === source), `${chemin} vérifié avec ${source}`);
  };
  for (const a of [2021, 2022, 2023]) v(`agregats.annees.${a}.ondam`, 'ccss_2026_05');
  v('agregats.annees.2025.ij', 'ccss_2026_10');
  const O = donnees.organismes, io = id => O.organismes.findIndex(o => o.id === id), ie = id => O.ensembles.findIndex(e => e.id === id);
  v(`organismes.organismes.${io('etat_ame')}.mesures.0`, 'drees_cns');
  v(`organismes.organismes.${io('mutuelles')}.comptes_oc.0`, 'drees_cns');
  v(`organismes.ensembles.${ie('regimes_maladie')}.total_source.0`, 'drees_cns');
  v(`organismes.ensembles.${ie('complementaires')}.comptes_oc`, 'drees_cns');
  v(`organismes.ensembles.${ie('hopitaux_publics')}.total_source.1`, 'drees_cns');
  v(`organismes.ensembles.${ie('medecins_specialistes')}.rapprochement_assurance_maladie`, 'drees_cns2026_f09');
  v(`organismes.ensembles.${ie('medecins_generalistes')}.total_source.0`, 'drees_cns');
  v(`organismes.ensembles.${ie('groupes_cliniques')}.total_source.0`, 'drees_cns');
  const g = donnees.consommation.modes_remuneration.groupes.findIndex(x => x.offreur === 'chu_chr');
  v(`consommation.modes_remuneration.groupes.${g}.ecart_champ`, 'drees_cns');
  // pas de vérification inventée : l'ATIH 2020 n'a pas d'écart de champ calculé
  const atih2020 = tous.find(e => e.chemin === `organismes.ensembles.${ie('hopitaux_publics')}.total_source.0`);
  assert.equal(atih2020.enr.annee, 2020);
  assert.equal(atih2020.enr.verifications, undefined);
});

test('registre : chiffres dont chaque source est la source initiale, chiffres qu’elle vérifie, écarts qui la citent', () => {
  const r = assemblerSourcesMethodes(donnees);
  const duDiagramme = FICHIERS_CHIFFRES.flatMap(f => listerEnregistrements(donnees[f], f));
  const attendu = {};
  for (const { enr } of duDiagramme) for (const x of verificationsDe(enr)) attendu[x.source] = (attendu[x.source] || 0) + 1;
  for (const s of r.sources) assert.equal(s.verifie, attendu[s.id] || 0, s.id);
  assert.ok(r.sources.find(s => s.id === 'drees_cns').verifie >= 50);
  assert.ok(r.sources.find(s => s.id === 'drees_cns2026_f09').verifie >= 1, 'une source sans chiffre propre peut en vérifier');
  assert.equal(r.nbVerifies, duDiagramme.filter(x => verificationsDe(x.enr).length).length);
  assert.equal(r.verifications.reduce((t, v) => t + v.nb, 0), r.nbVerifies);
  const ecarts = sourcesDesEcarts(donnees);
  for (const s of r.sources) assert.equal(s.ecarts, ecarts[s.id] || 0, s.id);
  assert.ok(r.sources.find(s => s.id === 'ccomptes_2024_premier_recours').ecarts >= 1);
  // les montants des écarts ne comptent pas parmi les chiffres du diagramme
  assert.ok(!FICHIERS_CHIFFRES.includes('ecarts'));
});

test('fiches : sources de vérification d’un bloc pour l’année affichée', () => {
  const ms = verificationsDuBloc(donnees, 'ms', 2025).map(v => v.source);
  for (const s of ['drees_cns', 'ameli_honoraires', 'drees_cns2026_f12']) assert.ok(ms.includes(s), s);
  assert.ok(verificationsDuBloc(donnees, 'etat_ame', 2024).some(v => v.source === 'drees_cns' && v.controles.length));
  assert.ok(verificationsDuBloc(donnees, 'amo', 2024).length >= 1, 'régimes : rattachés par noeud_detail');
  assert.deepEqual(verificationsDuBloc(donnees, 'inconnu', 2024), []);
  // ni la source initiale ni le prototype
  for (const id of Object.keys(blocsConnus(donnees))) for (const v of verificationsDuBloc(donnees, id, 2024)) assert.ok(v.source in REGISTRE && v.source !== 'prototype', `${id} : ${v.source}`);
});

// ---- Écarts et incohérences ----

test('écarts : rubriques, champs obligatoires, identifiants', () => {
  assert.deepEqual(X.rubriques.map(r => r.id), ['inexplique', 'a_verifier', 'non_disponible']);
  for (const r of X.rubriques) assert.ok(r.titre && r.description.length > 40, r.id);
  assert.ok(X.points.length >= 10);
  const ids = X.points.map(p => p.id);
  assert.equal(new Set(ids).size, ids.length, 'identifiant en double');
  for (const r of X.rubriques) assert.ok(X.points.some(p => p.rubrique === r.id), `rubrique vide : ${r.id}`);
  const aujourdhui = donnees.site.mise_a_jour;
  for (const p of X.points) {
    assert.match(p.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, p.id);
    assert.ok(X.rubriques.some(r => r.id === p.rubrique), `${p.id} : rubrique`);
    assert.ok(p.titre && p.titre.length > 10, `${p.id} : titre`);
    assert.match(p.date, /^\d{4}-\d{2}-\d{2}$/, `${p.id} : date`);
    assert.ok(p.date <= aujourdhui, `${p.id} : date postérieure à la mise à jour`);
    assert.ok(p.constat.length > 60, `${p.id} : constat`);
    assert.ok(Array.isArray(p.hypotheses) && p.hypotheses.length && p.hypotheses.every(h => h.length > 20), `${p.id} : hypothèses`);
    assert.ok(p.verification && p.verification.texte.length > 30 && p.verification.aupres_de.length > 3, `${p.id} : vérification et interlocuteur`);
    assert.ok(Array.isArray(p.sources) && p.sources.length, `${p.id} : sources`);
    assert.ok(Array.isArray(p.blocs) && p.blocs.length, `${p.id} : blocs`);
    assert.ok(p.montants && Object.keys(p.montants).length, `${p.id} : constat sans montant`);
  }
});

test('écarts : montants enregistrés (valeur, unité, année, statut, source), tous cités, aucun écrit à la main', () => {
  for (const p of X.points) {
    const cites = new Set([...clesDuTexte(p.constat), ...p.hypotheses.flatMap(clesDuTexte)]);
    for (const c of cites) assert.ok(c in p.montants, `${p.id} : {${c}} sans montant`);
    for (const [cle, m] of Object.entries(p.montants)) {
      assert.ok(cites.has(cle), `${p.id} : montant ${cle} non cité`);
      assert.ok(m.libelle && typeof m.valeur === 'number' && m.unite && Number.isInteger(m.annee) && m.statut && m.source && typeof m.reference === 'string' && 'date_controle' in m, `${p.id}.${cle} : champs`);
      assert.ok(p.sources.includes(m.source), `${p.id}.${cle} : source ${m.source} absente des sources du point`);
    }
    // aucun montant ni pourcentage écrit à la main dans les textes
    for (const t of [p.titre, p.constat, ...p.hypotheses, p.verification.texte, p.verification.aupres_de]) {
      assert.ok(!MONTANT_A_LA_MAIN.test(t), `${p.id} : montant écrit à la main dans « ${t.slice(0, 80)}… »`);
      assert.ok(!TYPO.test(t), `${p.id} : typographie (espace insécable) dans « ${t.slice(0, 80)}… »`);
    }
    assert.ok(!remplirTexte(p.constat, p.montants).includes('{'), `${p.id} : constat incomplet`);
  }
  for (const r of X.rubriques) assert.ok(!MONTANT_A_LA_MAIN.test(r.description) && !TYPO.test(r.description), r.id);
});

test('écarts : une valeur reprise des autres fichiers leur reste égale', () => {
  let n = 0;
  for (const p of X.points) for (const [cle, m] of Object.entries(p.montants)) {
    if (!m.reprend) continue;
    const v = resoudre(donnees, m.reprend);
    assert.equal(typeof v, 'number', `${p.id}.${cle} : chemin introuvable ${m.reprend}`);
    assert.ok(Math.abs(v - m.valeur) < 1e-6, `${p.id}.${cle} : ${m.valeur} ≠ ${v} (${m.reprend})`);
    n++;
  }
  assert.ok(n >= 25, `${n} valeurs reprises`);
  // calculs du constat
  const P = id => X.points.find(p => p.id === id).montants;
  const o = P('ondam-csbm');
  assert.ok(Math.abs(o.ondam.valeur - o.ij.valeur - o.medico_social.valeur - o.fir.valeur - o.autres.valeur - o.ondam_comparable.valeur) < 1e-6);
  assert.ok(Math.abs(o.ondam_comparable.valeur - o.csbm_secu.valeur - o.reste.valeur) < 1e-6);
  const a = P('aci-msp-cpts');
  assert.ok(Math.abs(a.rattache_mg.valeur + a.rattache_ms.valeur - a.rattache.valeur) < 1e-9);
  assert.ok(Math.abs(a.aci_msp.valeur + a.aci_cpts.valeur - a.rattache.valeur - a.reste.valeur) < 1e-9);
});

test('écarts : sources du registre, blocs existants, renvois des fiches et de « Limites »', () => {
  const blocs = blocsConnus(donnees);
  for (const p of X.points) {
    for (const s of p.sources) assert.ok(s in REGISTRE, `${p.id} : source inconnue ${s}`);
    for (const b of p.blocs) assert.ok(b in blocs, `${p.id} : bloc inconnu ${b}`);
  }
  assert.deepEqual(ecartsDuBloc(donnees, 'mg').map(e => e.id).sort(), X.points.filter(p => p.blocs.includes('mg')).map(p => p.id).sort());
  assert.ok(ecartsDuBloc(donnees, 'etat_ame').some(e => e.id === 'ame-credits-executes'));
  assert.deepEqual(ecartsDuBloc(donnees, 'inconnu'), []);
  // les renvois du panneau « Limites » mènent à un point existant
  for (const pt of donnees.textes.limites.points.filter(x => x.renvoi)) {
    const [page, ancre] = pt.renvoi.page.split('#');
    assert.equal(page, 'ecarts.html');
    assert.ok(X.points.some(p => p.id === ancre), `renvoi de « ${pt.titre} » : ${ancre}`);
  }
  // exemples demandés par l'auteur
  for (const id of ['revisions-editions', 'aci-msp-cpts', 'centres-sante-editions', 'ame-credits-executes', 'ondam-csbm']) assert.ok(X.points.some(p => p.id === id), id);
  // « Limites » ne répète plus les montants des révisions
  assert.ok(!donnees.textes.limites.points.some(x => /241,3|249,0/.test(x.texte)));
  assert.ok(!/241,3|249,0/.test(donnees.textes.note_methodologique), 'note méthodologique de la légende');
});

test('écarts : mise en forme des montants et assemblage de la page', () => {
  assert.equal(formaterMontant({ valeur: 241.333672, unite: 'Md€' }), '241,3 Md€');
  assert.equal(formaterMontant({ valeur: 0.1058, unite: 'Md€' }), '106 M€');
  assert.equal(formaterMontant({ valeur: -4.7574, unite: 'Md€' }), '−4,8 Md€');
  assert.equal(formaterMontant({ valeur: 0.054152, unite: 'part' }), '5,4 %');
  assert.equal(formaterMontant({ valeur: 3842, unite: 'M€' }), '3 842 M€');
  assert.equal(remplirTexte('{a} et {b}', { a: { valeur: 2, unite: 'Md€' } }), '2,0 Md€ et {b}');
  assert.equal(resoudre({ x: [{ id: 'a', v: 2 }] }, 'x[id=a].v'), 2);
  assert.equal(resoudre({ x: [{ id: 'a', v: 2 }] }, '-x[id=a].v'), -2);
  assert.equal(resoudre({ x: [] }, 'x[id=a].v'), undefined);
  const e = assemblerEcarts(donnees);
  assert.equal(e.total, X.points.length);
  assert.equal(e.rubriques.reduce((t, r) => t + r.points.length, 0), X.points.length);
  for (const r of e.rubriques) for (const p of r.points) {
    assert.ok(!p.constat.includes('{'), p.id);
    assert.ok(p.montants.every(m => m.texte && m.sourceLibelle), p.id);
    assert.ok(p.blocs.every(b => b.libelle !== b.id), `${p.id} : libellé des blocs`);
  }
  assert.deepEqual(assemblerEcarts({ ...donnees, ecarts: undefined }), { rubriques: [], total: 0 });
});

test('page « Écarts et incohérences » : texte fixe sans montant, contenu lu dans les données', () => {
  const h = lireTexte('ecarts.html');
  assert.match(h, /id="ecarts-texte"/);
  // sommaire généré depuis les titres (0.72) : plus de bloc « Sur cette page » écrit dans la page
  assert.doesNotMatch(h, /id="ecarts-sommaire"/);
  assert.match(h, /href="limites\.html"/);
  assert.match(h, /href="sources-et-methodes\.html#verifications"/);
  for (const p of X.points) assert.ok(!h.includes(p.titre) && !h.includes(p.constat.slice(0, 40)), `${p.id} recopié dans la page`);
  assert.match(lireTexte('sources-et-methodes.html'), /<h2 id="verifications">Source initiale et sources de vérification<\/h2>/);
  assert.match(lireTexte('sources-et-methodes.html'), /id="verifications-liste"/);
});

// ---- Navigateur ----

test('navigateur : page des écarts, ancres, renvois des fiches, axe-core (ordinateur et téléphone)', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');
  const axe = async page => {
    await page.addScriptTag({ path: AXE });
    return page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] }))
      .violations.map(v => `${v.id} : ${v.help} — ${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')}`));
  };
  try {
    for (const [nom, viewport] of [['ordinateur', { width: 1440, height: 900 }], ['téléphone', { width: 390, height: 844 }]]) {
      await t.test(`page des écarts (${nom})`, async () => {
        const contexte = await env.navigateur.newContext({ viewport });
        const page = await contexte.newPage();
        const erreurs = [];
        page.on('pageerror', e => erreurs.push(e.message));
        page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') erreurs.push(m.text()); });
        await page.goto(env.adresse + 'ecarts.html#aci-msp-cpts');
        await page.waitForSelector('html[data-charge="oui"]', { timeout: 20000 });
        assert.deepEqual(erreurs, []);
        assert.equal(await page.locator('#ecarts-texte h2').count(), X.rubriques.length);
        assert.equal(await page.locator('#ecarts-texte section.ecart-point').count(), X.points.length);
        for (const p of X.points) assert.equal(await page.locator(`[id="${p.id}"] h3`).count(), 1, p.id);
        // sommaire de la page (0.72, généré depuis les titres) : chaque lien mène à une ancre de la page
        const ancres = await page.locator('.doc-sommaire a').evaluateAll(as => as.map(a => a.getAttribute('href').slice(1)));
        // un onglet par rubrique (version 0.81) : la rubrique de l'ancre est affichée ; le sommaire
        // liste ses points (version 0.82 : le nom de la rubrique est dans la bande, pas dans le sommaire)
        assert.equal(await page.locator('.doc-bande [role="tab"]').count(), X.rubriques.length);
        assert.equal(ancres.length, await page.locator('[role="tabpanel"]:not([hidden]) section.ecart-point').count());
        assert.ok(ancres.includes('aci-msp-cpts'));
        for (const a of ancres) assert.equal(await page.locator(`[id="${a}"]`).count(), 1, a);
        // l'ancre de l'adresse est atteinte après le remplissage
        const haut = await page.locator('#aci-msp-cpts').evaluate(e => e.getBoundingClientRect().top);
        // sur téléphone, l'en-tête de la documentation est sur plusieurs lignes (onglets visibles, version 0.48.0) : l'ancre est dans la moitié haute de l'écran
        assert.ok(haut < 330, `ancre visible (${haut})`);
        // aucun montant non rempli
        assert.ok(!(await page.locator('#ecarts-texte').textContent()).includes('{'));
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, 'débordement horizontal');
        assert.deepEqual(await axe(page), []);
        // sources et méthodes : section des vérifications remplie
        await page.goto(env.adresse + 'sources-et-methodes.html');
        await page.waitForSelector('html[data-charge="oui"]', { timeout: 20000 });
        assert.ok(await page.locator('#csbm-verifications ~ details tbody tr').count() >= 10);
        assert.ok(await page.locator('#registre th', { hasText: 'Vérifie' }).count() >= 1);
        await contexte.close();
      });
    }
    await t.test('fiche d’un bloc : « Vérifié avec » et écarts signalés, avec lien', async () => {
      const { page, contexte, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
      await page.goto(env.adresse + '?entite=mg&annee=2024');
      const fiche = page.locator('#hf-panneau-fiche');
      await fiche.waitFor();
      const signales = fiche.locator('.hf-ecarts-signales a');
      assert.ok(await signales.count() >= 2);
      assert.equal(await fiche.locator('.hf-ecarts-signales a[href="ecarts.html#aci-msp-cpts"]').count(), 1);
      assert.match(await fiche.locator('.hf-verifications').textContent(), /Vérifié avec :.*DREES/s);
      assert.deepEqual(await axe(page), []);
      // fiche d'un périmètre : l'ONDAM renvoie à son écart avec la CSBM
      await page.goto(env.adresse + '?perimetre=ondam&entite=perimetre.ondam&annee=2024');
      await fiche.waitFor();
      assert.equal(await fiche.locator('.hf-ecarts-signales a[href="ecarts.html#ondam-csbm"]').count(), 1);
      assert.equal(await debordement(page), 0);
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    });
  } finally { await env.fermer(); }
});
