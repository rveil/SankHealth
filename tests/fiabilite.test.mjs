// Fiabilité et méthode (version 0.96) : parts des trois statuts par étape et par année, hypothèses et réserves qui suivent
// la vue et le bloc choisi, statut des familles d'offreurs (sommes de postes publiés), ruptures de série ; dans le
// navigateur : panneau « Sources et méthodes », rubrique « Sources », page « Sources et méthodes », courbe.

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { chargerTout, lireTexte, RACINE, ANNEES } from './aides.mjs';
import { SAUT, demarrer } from './navigateur.mjs';
import { lireExtrait, montantsPoste, FINANCEURS_DREES } from '../outils/importer-drees.mjs';
import { fiabilite, fiabiliteDuPerimetre, hypothesesDuPerimetre, pourcentagesEntiers, ETAPES } from '../src/fiabilite.js';
import { STATUTS } from '../src/statut.js';
import { rupturesDe } from '../src/ruptures.js';
import { lireEtat } from '../src/etat.js';
import { grapheDeLaVue } from '../src/vue.js';

const { donnees, modele } = await chargerTout();
const PERIMETRES = ['csbm', 'ondam', 'dcsi', 'pathologies', 'professions', 'etablissements'];
const vue = q => fiabilite(modele, donnees, lireEtat(q, modele));
const etape = (f, id) => f.etapes.find(e => e.id === id);
const part = (p, a, id, i = 0) => fiabiliteDuPerimetre(modele, donnees, p, a).etapes[i].annees.find(x => x.annee === +a).parts.find(x => x.id === id);
const ids = e => e.hypotheses.map(h => h.id);

test('familles d’offreurs en CSBM : par financeur, sommes de postes publiés par la DREES ; statut « calculé », jamais en aval', () => {
  const table = lireExtrait(), postes = { fam_etablissements: ['p11000', 'p12000'], fam_ville: ['p21000', 'p22000'], fam_biens: ['p30000'] };
  for (const a of ANNEES) {
    const g = grapheDeLaVue(modele, lireEtat('annee=' + a, modele)).graphe;
    for (const [id, liste] of Object.entries(postes)) {
      const publie = {};
      for (const p of liste) for (const [code, v] of Object.entries(montantsPoste(table, a, p))) { const f = FINANCEURS_DREES[code]; if (f) publie[f === 'etat' ? 'amo' : f] = (publie[f === 'etat' ? 'amo' : f] || 0) + v; }
      for (const [f, l] of [['amo', 'secu'], ['amc', 'amc'], ['menages', 'menages']]) {
        const v = g.links.filter(x => x.a === l && x.b === id).reduce((t, x) => t + x.value, 0);
        assert.ok(Math.abs(v - (publie[f] || 0)) < 2e-3, `${a} ${id} ${f} : ${v} ≠ ${publie[f]}`);
      }
      assert.notEqual(g.nodes[id].prov.statut, 'estime', `${a} ${id}`);
    }
    assert.ok(g.links.filter(l => l.kind === 'dest').some(l => l.prov.statut === 'estime'), 'l’aval reste estimé');
  }
  // ONDAM (version 0.93) : lignes publiées par la Commission des comptes ; le partage des honoraires reste estimé au zoom
  const nodes = q => grapheDeLaVue(modele, lireEtat('perimetre=ondam' + q, modele)).graphe.nodes;
  assert.equal(nodes('').fam_ville.prov.statut, 'calcule');
  assert.equal(nodes('&entite=fam_ville&isoler=1').agg_med.prov.statut, 'estime');
  assert.equal(nodes('&entite=fam_ville&isoler=1').agg_transport.prov.statut, 'officiel');
});

test('parts des trois statuts, étape par étape : somme des flux du diagramme, pourcentages entiers de somme 100', () => {
  for (const p of PERIMETRES) {
    const f = fiabiliteDuPerimetre(modele, donnees, p, 2025);
    assert.equal(f.etapes.length, ETAPES[p] ? 2 : 1, p);
    for (const a of f.etapes[0].annees.map(x => x.annee)) {
      const g = grapheDeLaVue(modele, lireEtat(`perimetre=${p}&annee=${a}`, modele)).graphe, l = f.etapes.map(e => e.annees.find(x => x.annee === a));
      assert.ok(Math.abs(l.reduce((t, x) => t + x.total, 0) - g.links.reduce((t, x) => t + x.value, 0)) < 1e-6, `${p} ${a}`);
      for (const x of l) { assert.deepEqual(x.parts.map(y => y.id), STATUTS); assert.equal(x.parts.reduce((t, y) => t + y.pourcent, 0), 100, `${p} ${a}`); }
    }
  }
  for (const a of ANNEES) {
    // CSBM : ce que paient les financeurs est officiel ou calculé ; ce à quoi sert l'argent, estimé
    assert.equal(part('csbm', a, 'estime').valeur, 0, `CSBM ${a}`);
    // emploi, au niveau le plus fin : une partie calculée ; tout est estimé quand la structure vient d'une autre année
    const reprise = +a === 2025, e1 = part('csbm', a, 'estime', 1).pourcent;
    assert.ok(reprise ? e1 === 100 : e1 > 70 && e1 < 95, `CSBM ${a}, emploi : ${e1} %`);
    for (const i of [0, 1]) { const x = part('professions', a, 'estime', i).pourcent; assert.ok(reprise ? x === 100 : x > 30 && x < 95, `professionnels ${a} : ${x} %`); }
    // établissements : les cliniques sont publiées par activité ; les hôpitaux publics et les ESPIC, estimés
    assert.equal(part('etablissements', a, 'estime').valeur, 0);
    const e = part('etablissements', a, 'estime', 1).pourcent; assert.ok(e > 60 && e < 85, `établissements ${a} : ${e} %`);
    for (const p of ['ondam', 'dcsi']) assert.equal(part(p, a, 'estime').valeur, 0, `${p} ${a}`);
  }
  // pathologies : 2025 n'est pas publiée
  assert.ok(!fiabiliteDuPerimetre(modele, donnees, 'pathologies', 2025).etapes[0].annees.some(a => a.annee === 2025));
  assert.deepEqual(pourcentagesEntiers([1, 1, 1]), [34, 33, 33]);
  assert.deepEqual(pourcentagesEntiers([0, 0, 0]), [0, 0, 0]);
});

test('hypothèses : elles suivent la vue, le bloc choisi et l’étape ; montants décroissants, au plus le total estimé', () => {
  const vues = ['perimetre=csbm', 'perimetre=csbm&entite=fam_ville', 'perimetre=csbm&entite=fam_etablissements&isoler=1', 'perimetre=csbm&entite=agg_salaires&isoler=1', 'perimetre=csbm&entite=secu&isoler=1',
    'perimetre=csbm&entite=chu_chr&isoler=1&modes=1', 'perimetre=csbm&entite=ms&isoler=1&detailler=1', 'perimetre=ondam', 'perimetre=ondam&entite=fam_ville&isoler=1', 'perimetre=dcsi', 'perimetre=dcsi&entite=fam_etablissements&isoler=1',
    'perimetre=pathologies', 'perimetre=professions', 'perimetre=professions&entite=met_infirmiers&isoler=1', 'perimetre=etablissements', 'perimetre=etablissements&entite=act.mco&isoler=1', 'perimetre=etablissements&entite=hfin.menages&isoler=1'];
  for (const q of vues) for (const e of vue(q).etapes) {
    const montants = e.hypotheses.map(h => h.montant), a = e.annees.at(-1), estime = a.parts.find(p => p.id === 'estime');
    assert.ok(e.titre.includes(' → '), `${q} : ${e.titre}`);
    assert.deepEqual(montants, [...montants].sort((x, y) => y - x), q);
    assert.ok(montants.every(m => m > 0 && m <= e.total + 1e-6), q);
    // une étape estimée a toujours au moins une hypothèse ; une étape publiée n'en a aucune et le dit
    if (estime.valeur <= 1e-6) assert.equal(e.hypotheses.length, 0, `${q} ${e.id}`);
    if (!e.hypotheses.length) assert.match(e.sans, estime.valeur > 1e-6 ? /^(Pas d’autre hypothèse|Part, au prorata)/ : /^Aucune hypothèse/, q);
    assert.doesNotMatch(JSON.stringify(e), /undefined|NaN|\{[a-z_]+\}/, q);
  }
  const E = q => etape(vue('perimetre=csbm' + q), 'emploi');
  assert.deepEqual(ids(E('')), ['detail-achats', 'cotisations-hopitaux', 'ventes-biens', 'cout-salaries', 'impots-hopitaux', 'centres-sante']);
  assert.match(E('').hypotheses.find(h => h.id === 'cout-salaries').effet, /revenus libéraux entre \d+ et \d+\u00a0Md€/);
  // établissements choisis : rien sur les pharmacies ; soins de ville : rien sur les hôpitaux
  assert.ok(!ids(E('&entite=fam_etablissements')).includes('ventes-biens') && ids(E('&entite=fam_etablissements')).includes('cotisations-hopitaux'));
  assert.ok(!ids(E('&entite=fam_ville')).some(i => /hopitaux|ventes/.test(i)));
  // fongibilité : une convention, dite une seule fois sur la page « Sources et méthodes », sauf pour ceux qui vendent des biens (décision de l'auteur)
  assert.doesNotMatch(JSON.stringify(donnees.textes.fiabilite), /fongible/);
  assert.equal(lireTexte('sources-et-methodes.html').match(/est fongible/g).length, 1);
  assert.ok(ids(E('&entite=fam_biens')).includes('ventes-biens'));
  const transports = a => etape(vue('perimetre=professions&entite=met_transports&isoler=1&annee=' + a), 'financement').annees.find(x => x.annee === a).parts;
  assert.equal(transports(2024).find(p => p.id === 'calcule').pourcent, 100);
  assert.equal(transports(2025).find(p => p.id === 'estime').pourcent, 100);
  // salaires par métier : seulement quand la vue les montre ; financement d'une destination : au prorata
  assert.ok(!ids(E('&entite=agg_salaires')).includes('salaires-metiers') && ids(E('&entite=agg_salaires&isoler=1')).includes('salaires-metiers'));
  assert.match(etape(vue('perimetre=csbm&entite=agg_salaires&isoler=1'), 'financement').sans, /au prorata/);
  assert.equal(E('&entite=fam_etablissements').titre, 'Établissements → Destinations');
  // types d'hôpitaux : partage estimé quand ils sont montrés un à un
  assert.deepEqual(ids(etape(vue('perimetre=csbm&entite=fam_etablissements&isoler=1'), 'financement')), ['types-hopitaux']);
  assert.deepEqual(ids(etape(vue('perimetre=csbm&entite=fam_etablissements'), 'financement')), []);
});

test('réserves : années dont une partie des données vient d’une autre année, selon le bloc choisi', () => {
  const annees = (q, id = 'emploi') => etape(vue(q), id).annees.filter(a => a.reserve).map(a => a.annee);
  assert.deepEqual(annees('perimetre=csbm'), [2022, 2024, 2025]);
  assert.deepEqual(annees('perimetre=csbm', 'financement'), [2025]);
  // les comptes des hôpitaux publics ne concernent ni la ville ni les biens médicaux
  assert.deepEqual(annees('perimetre=csbm&entite=fam_ville'), [2025]);
  assert.deepEqual(annees('perimetre=etablissements'), [2022]);
  assert.deepEqual(annees('perimetre=etablissements&entite=tar.ex_oqn'), []);
  assert.deepEqual(annees('perimetre=professions'), [2021, 2022, 2024, 2025]);
  assert.deepEqual(annees('perimetre=ondam', 'financement'), [2021, 2025]);
  assert.match(etape(vue('perimetre=csbm'), 'emploi').annees.at(-1).reserve, /2024/);
});

test('textes : aucun montant ni pourcentage écrit ; identifiants connus ; chaque hypothèse dit ce qui manque et ce qui le remplace', () => {
  const T = donnees.textes.fiabilite, offreurs = new Set(donnees.consommation.offreurs.map(o => o.id)), dests = new Set(donnees.emploi.destinations.map(d => d.id));
  assert.doesNotMatch(JSON.stringify(T), /\d\s*(%|Md€)/);
  assert.deepEqual(Object.keys(T.statuts), STATUTS);
  for (const p of PERIMETRES) {
    for (const h of T.hypotheses[p]) assert.match(h.texte, /^Faute d.*, on [^.]*\.$/, `${p}.${h.id}`);
    for (const r of [...T.hypotheses[p], ...(T.reserves[p] || [])]) {
      for (const o of r.offreurs || []) assert.ok(offreurs.has(o), `${p} : offreur ${o}`);
      for (const d of r.destinations || []) assert.ok(dests.has(d), `${p} : destination ${d}`);
    }
    // page : toutes les hypothèses du périmètre, une fois chacune
    const h = hypothesesDuPerimetre(modele, donnees, p, 2025), vues = [...h.vues, ...h.zoom].map(x => x.texte);
    assert.deepEqual([...new Set(vues)].sort(), [...new Set(T.hypotheses[p].map(x => x.texte))].sort(), p);
  }
});

test('ruptures : modes estimés du secteur ex-DG, blocs de la vue Établissements qui en dépendent, médecins à expertise particulière', () => {
  const r = id => rupturesDe(modele, donnees, id).map(x => x.annee);
  assert.deepEqual(r('mode.ch.sejours'), [2024]);
  assert.deepEqual(r('mode.cliniques.mco'), []);
  assert.deepEqual(r('act.smr'), [2024]); assert.deepEqual(r('reg.sejours'), [2024]);
  for (const id of ['act.cures', 'reg.honoraires', 'tar.ex_dg', 'hfin.amo', 'mg', 'csbm']) assert.deepEqual(r(id), [], id);
  assert.deepEqual(r('mg_mep'), [2024]);
});

test('navigateur : panneau « Sources et méthodes », rubrique « Sources » et page, rupture sur la courbe ; axe', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  const page = await env.navigateur.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  const erreurs = [];
  page.on('pageerror', e => erreurs.push(e.message));
  try {
    const axe = async () => {
      if (!(await page.evaluate(() => !!window.axe))) await page.addScriptTag({ path: path.join(RACINE, 'tests/outils/axe/axe.min.js') });
      assert.deepEqual(await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] } })).violations.map(x => x.id + ' ' + x.nodes.map(n => n.target).join())), []);
    };
    await page.goto(env.adresse + '?perimetre=etablissements&annee=2022');
    // plus de carte au survol des années ni de « i » à côté (version 0.93)
    await page.locator('[data-annee="2022"]').hover();
    assert.equal(await page.locator('.hf-annees .hf-tuile-info').count(), 0);
    await page.locator('[data-bande="sources"]').click();
    const panneau = page.locator('#hf-panneau-sources');
    await panneau.locator('[data-fiabilite="etablissements"]').waitFor();
    assert.match(await page.locator('[data-bande="sources"]').textContent(), /Sources et méthodes/);
    assert.equal(await panneau.locator('[data-etape]').count(), 2);
    const emploi = panneau.locator('[data-etape="emploi"]');
    assert.equal(await emploi.locator('[data-fiabilite-annee]').count(), 5);
    assert.equal(await emploi.locator('[aria-current="true"]').getAttribute('data-fiabilite-annee'), '2022');
    assert.match(await emploi.locator('.note').textContent(), /^\s*\* 2022.*moyenne de 2021 et de 2023/s);
    // survol ou focus d'une année : ses parts et sa note ; en quittant, retour à l'année affichée
    await emploi.locator('[data-fiabilite-annee="2023"]').hover();
    await emploi.locator('[data-annee-lue="2023"]').waitFor();
    assert.match(await emploi.locator('.note').textContent(), /2023.*données de l’année/s);
    await panneau.locator('.hf-sources').hover();
    await emploi.locator('[data-annee-lue="2022"]').waitFor();
    // clic : l'année du diagramme change, le panneau reste ouvert
    await emploi.locator('[data-fiabilite-annee="2024"]').click();
    await page.locator('.hf-annees [data-annee="2024"][aria-pressed="true"]').waitFor();
    await emploi.locator('[aria-current="true"][data-fiabilite-annee="2024"]').waitFor();
    assert.match(await panneau.locator('[data-hypothese]').first().textContent(), /Faute de.*Md€/s);
    assert.equal(await panneau.locator('.hf-sources a').last().getAttribute('href'), 'sources-et-methodes.html#onglet-etablissements');
    assert.match(await panneau.locator('.hf-sources').textContent(), /DREES/);
    await axe();
    await page.keyboard.press('Escape');
    await page.goto(env.adresse + '?perimetre=csbm&panneau=info-csbm&rubrique=sources');
    await page.locator('[role="dialog"] [data-fiabilite="csbm"]').waitFor();
    assert.equal(await page.locator('[role="dialog"] [data-hypothese]').count(), 3);
    await axe();
    // page « Sources et méthodes » : mêmes hypothèses, en tête de l'onglet
    const texte = await page.locator('[role="dialog"] [data-hypothese] .texte').first().textContent();
    await page.goto(env.adresse + 'sources-et-methodes.html#csbm-hypotheses');
    await page.locator('html[data-charge="oui"]').waitFor();
    assert.ok(await page.locator('#csbm-hypotheses').isVisible());
    assert.equal((await page.locator('#onglet-csbm .sm-hypotheses p').first().textContent()).trim(), texte.trim());
    await axe();
    await page.goto(env.adresse + '?perimetre=etablissements&entite=act.smr');
    await page.locator('#hf-onglet-evolution').click();
    assert.equal(await page.locator('.hf-courbe [data-rupture-serie="2024"]').count(), 1);
    assert.match(await page.locator('[data-rupture-note]').textContent(), /changement de source/);
    assert.deepEqual(erreurs, []);
  } finally { await env.fermer(); }
});
