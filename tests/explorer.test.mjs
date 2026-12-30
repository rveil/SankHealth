// Lot 3 — Explorer (version 0.45.0) : filtre par montant, catalogue de questions
// enrichi (formulations, réponse directe), questions proposées par la fiche d'un
// bloc. Fonctions pures (node --test), puis gestes dans un navigateur.

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { chargerTout, ANNEES, RACINE, sansGabarit } from './aides.mjs';
import { etatParDefaut, ecrireEtat, lireEtat } from '../src/etat.js';
import { variablesParcours, reponseQuestion, etatEtape } from '../src/parcours.js';
import { grapheDeLaVue } from '../src/vue.js';
import { lireSeuil, fluxAuDessus } from '../src/filtre-montant.js';
import { rechercherQuestions, motsSignificatifs } from '../src/questions.js';
import { questionsDuNoeud, MIN_QUESTIONS, MAX_QUESTIONS } from '../src/questions-noeud.js';
import { fmt } from '../src/format.js';
import { indexDesEntites } from '../src/index-entites.js';
import { SAUT, demarrer, ouvrir, dessinAJour } from './navigateur.mjs';

const { donnees, modele } = await chargerTout();
const QUESTIONS = donnees.parcours.parcours.filter(p => p.type === 'question');
const IDS = donnees.parcours.parcours.map(p => p.id);
const PERIMETRES = ['csbm', 'dcsi', 'ondam'];
const AVEC_ESPACE_AVANT = /[a-zéèêàù0-9] [?:;!»]/;

// ---- périmètres (version 0.97) ----
test('périmètres : tous ceux du bandeau, dans le même ordre, avec un montant, pour chaque année', () => {
  for (const y of ANNEES) {
    const l = indexDesEntites(modele, donnees, y).filter(e => e.type === 'perimetres');
    assert.deepEqual(l.map(e => e.id), donnees.nomenclature.perimetres.map(p => 'perimetre.' + p.id), y);
    assert.ok(l.every(e => e.montant > 0), y);
  }
});

test('navigateur : la fiche de chaque périmètre s’ouvre, texte rempli', { skip: SAUT, timeout: 60000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 } });
    for (const { id, libelle } of donnees.nomenclature.perimetres) {
      await page.goto(`${env.adresse}?perimetre=${id}&entite=perimetre.${id}`);
      await page.locator('.hf-panneau', { hasText: `(${libelle})` }).waitFor();
      assert.doesNotMatch(await page.locator('.hf-panneau').textContent(), /\{\w+\}|undefined|NaN/, id);
    }
    assert.deepEqual(journal.erreurs, []);
  } finally { await env.fermer(); }
});

// ---- filtre par montant ----
test('seuil : milliards d’euros saisis à la française', () => {
  assert.equal(lireSeuil('10'), 10);
  assert.equal(lireSeuil('2,5'), 2.5);
  assert.equal(lireSeuil(' 0,5 Md€ '), 0.5);
  assert.equal(lireSeuil('500 M€'), 0.5);
  assert.equal(lireSeuil('1 000'), 1000);
  for (const t of ['', 'abc', '-3', '0', '1,2,3', null, undefined]) assert.equal(lireSeuil(t), null, String(t));
});

test('filtre par montant : exactement les flux du graphe au-dessus du seuil, pour chaque année et périmètre', () => {
  for (const y of ANNEES) for (const p of PERIMETRES) {
    const g = modele.buildGraph(y, { perimetre: p });
    for (const seuil of [0.2, 1, 5, 10, 25, 1000]) {
      const attendu = g.links.filter(l => l.value >= seuil).length;
      const f = fluxAuDessus(modele, y, p, seuil);
      assert.equal(f.length, attendu, `${y} ${p} ≥ ${seuil}`);
      for (let i = 0; i < f.length; i++) {
        const l = g.links.find(x => x.a === f[i].a && x.b === f[i].b);
        assert.ok(l, `${f[i].a} → ${f[i].b} est un flux du graphe`);
        assert.equal(f[i].valeur, l.value, 'montant du graphe, non recalculé');
        assert.ok(f[i].valeur >= seuil);
        if (i) assert.ok(f[i - 1].valeur >= f[i].valeur, 'du plus gros au plus petit');
      }
    }
  }
});

test('filtre par montant : le seuil exact est inclus, un seuil à peine plus haut exclut le flux', () => {
  const y = modele.DEFAULT_YEAR;
  const g = modele.buildGraph(y, { perimetre: 'csbm' });
  const l = g.links.filter(x => x.value > 1).sort((a, b) => a.value - b.value)[0];
  assert.ok(fluxAuDessus(modele, y, 'csbm', l.value).some(f => f.a === l.a && f.b === l.b), 'montant exact : inclus');
  assert.ok(!fluxAuDessus(modele, y, 'csbm', l.value + 1e-9).some(f => f.a === l.a && f.b === l.b), 'à peine plus : exclu');
  assert.equal(fluxAuDessus(modele, y, 'csbm', 1e6).length, 0);
});

test('filtre par montant : chaque extrémité ouvre une vue valide où le bloc est affiché', () => {
  const y = modele.DEFAULT_YEAR;
  for (const p of PERIMETRES) for (const f of fluxAuDessus(modele, y, p, 3)) {
    for (const [cle, id] of [['etatA', f.a], ['etatB', f.b]]) {
      const e = { ...etatParDefaut(modele), ...f[cle] };
      assert.equal(e.entite, id);
      // (l'adresse ne conserve pas un nœud d'écart de l'ONDAM sélectionné : limite d'origine, hors de ce lot)
      if (!id.startsWith('ecart_')) assert.deepEqual(lireEtat(ecrireEtat(e, modele), modele), e, `${p} ${id} : lien restauré à l’identique`);
      const v = grapheDeLaVue(modele, e);
      assert.ok(v.graphe.links.length > 0 && (v.base.nodes[id] || v.entite), `${p} ${id} : bloc affiché`);
    }
  }
});

// ---- catalogue de questions ----
test('catalogue : des questions enrichies, chacune avec ses formulations, sa réponse directe et son contrôle', () => {
  assert.ok(QUESTIONS.length >= 12, `${QUESTIONS.length} questions`);
  for (const q of QUESTIONS) {
    assert.ok(q.formulations && q.formulations.length >= 3, `${q.id} : formulations`);
    assert.ok(q.reponse, `${q.id} : réponse directe`);
    assert.ok(q.verifie && q.verifie.noeud && q.verifie.montant, `${q.id} : contrôle`);
    assert.doesNotMatch(sansGabarit(q.reponse), /\d/, `${q.id} : aucun chiffre écrit`);
    for (const f of q.formulations) assert.doesNotMatch(sansGabarit(f), /\d/, `${q.id} : « ${f} »`);
    for (const t of [q.titre, q.reponse, ...q.etapes.map(e => e.texte)]) assert.doesNotMatch(t, AVEC_ESPACE_AVANT, `${q.id} : espace insécable avant « ? : ; » dans « ${t.slice(0, 50)}… »`);
  }
  // les exemples de l'auteur
  for (const phrase of ['qui finance les hôpitaux publics ?', 'combien coûtent les médicaments ?', 'part des complémentaires dans la CSBM ?']) {
    assert.ok(rechercherQuestions(QUESTIONS, phrase).length, `« ${phrase} » trouve une question`);
  }
});

test('catalogue : chaque question renvoie une vue valide et un montant égal au graphe, pour chaque année', () => {
  for (const y of ANNEES) {
    const v = variablesParcours(modele, donnees, y);
    for (const q of QUESTIONS) {
      const r = reponseQuestion(q, v);
      assert.ok(r, `${y} ${q.id} : variable manquante dans la réponse`);
      assert.match(r, /Md€|M€|%/, `${q.id} : un ordre de grandeur`);
      assert.ok(r.includes(v[q.verifie.montant]), `${y} ${q.id} : la réponse cite {${q.verifie.montant}}`);
      // vue de la question
      const e = etatEtape(modele, q, 0, { ...etatParDefaut(modele), year: y });
      assert.equal(e.perimetre, q.verifie.perimetre || 'csbm', `${q.id} : périmètre du contrôle`);
      const vue = grapheDeLaVue(modele, e);
      assert.ok(vue.graphe.links.length > 0, `${y} ${q.id} : vue non vide`);
      assert.deepEqual(lireEtat(ecrireEtat(e, modele), modele, IDS), e, `${q.id} : lien restauré à l’identique`);
      // montant égal au graphe
      const Y = modele.YEARS[y];
      const id = q.verifie.noeud;
      const valeur = id.startsWith('perimetre.') ? Y[id.slice('perimetre.'.length)] : (vue.base.nodes[id] || vue.entite || {}).value;
      assert.ok(valeur != null, `${q.id} : bloc « ${id} » du graphe`);
      assert.equal(v[q.verifie.montant], fmt(valeur), `${y} ${q.id} : montant de la réponse = montant du graphe`);
      if (!id.startsWith('perimetre.')) assert.ok(vue.base.nodes[id] || vue.entite, `${q.id} : bloc affiché dans la vue`);
    }
  }
});

test('recherche de questions : chaque formulation retrouve sa question en premier ; mots-outils, accents et casse ignorés', () => {
  for (const q of QUESTIONS) for (const t of [q.titre, ...q.formulations]) {
    const r = rechercherQuestions(QUESTIONS, t, 10);
    assert.equal(r[0] && r[0].question.id, q.id, `« ${t} » → ${q.id} (obtenu : ${r.map(x => x.question.id).join(', ')})`);
    assert.equal(r[0].score, 3, `« ${t} » : formulation entière`);
  }
  const ids = (t, n = 3) => rechercherQuestions(QUESTIONS, t, n).map(x => x.question.id);
  assert.equal(ids('QUI FINANCE les HOPITAUX publics')[0], 'qui-finance-hopitaux');
  assert.equal(ids('hopitaux publics qui finance')[0], 'qui-finance-hopitaux', 'ordre des mots indifférent');
  assert.equal(ids('combien coutent les medicaments')[0], 'medicaments');
  assert.ok(ids('complément').includes('complementaires'), 'début de mot');
  assert.deepEqual(motsSignificatifs('Qui finance les hôpitaux publics ?'), ['finance', 'hopitaux', 'publics']);
  assert.deepEqual(rechercherQuestions(QUESTIONS, 'les de qui ?'), [], 'que des mots-outils : rien');
  assert.deepEqual(rechercherQuestions(QUESTIONS, 'xyzzy'), []);
  assert.deepEqual(rechercherQuestions(QUESTIONS, ''), []);
});

// ---- questions proposées par la fiche ----
test('fiche : de deux à quatre questions par bloc affiché, chacune menant à une vue valide', () => {
  let total = 0;
  // version 0.80.0 : au premier cran (familles d'offreurs) et au cran des dix blocs
  for (const y of ANNEES) for (const p of PERIMETRES) for (const off of [false, true]) {
    const base = { ...etatParDefaut(modele), year: y, perimetre: p, detail: { fin: false, off, dest: false } };
    const g = modele.buildGraph(y, { perimetre: p });
    const v0 = grapheDeLaVue(modele, base);
    for (const id of Object.keys(v0.graphe.nodes)) {
      const n = v0.graphe.nodes[id];
      if ((p === 'ondam' && n.col >= 2) || !v0.graphe.links.some(l => l.a === id || l.b === id)) continue;
      const qs = questionsDuNoeud(modele, donnees, v0.graphe, base, id);
      assert.ok(qs.length >= MIN_QUESTIONS && qs.length <= MAX_QUESTIONS, `${y} ${p} ${id} : ${qs.length} questions`);
      assert.equal(new Set(qs.map(q => q.id)).size, qs.length, `${id} : questions distinctes`);
      for (const q of qs) {
        total++;
        assert.doesNotMatch(q.texte, /\d/, `${id} : « ${q.texte} »`);
        assert.doesNotMatch(q.texte, AVEC_ESPACE_AVANT, `${id} : typographie de « ${q.texte} »`);
        assert.match(q.texte, / \?$/, `${id} : « ${q.texte} »`);
        if (q.href) { assert.match(q.href, /^[a-z-]+\.html$/); continue; }
        const e = { ...base, activeFin: null, activeGroup: null, profession: '', panneau: null, ...q.etat };
        const v = grapheDeLaVue(modele, e);
        assert.ok(v.graphe.links.length > 0, `${y} ${p} ${id} « ${q.texte} » : vue non vide`);
        assert.ok(e.entite && (v.base.nodes[e.entite] || v.entite || e.entite.startsWith('perimetre.')), `${y} ${p} ${id} « ${q.texte} » : bloc affiché`);
        lireEtat(ecrireEtat(e, modele), modele, IDS); // sans erreur
      }
    }
  }
  assert.ok(total > 500, `${total} questions générées`);
});

test('fiche : questions accordées aux noms des blocs (exemples de l’auteur) ; bloc inconnu cité entre guillemets', () => {
  // au cran des dix blocs (version 0.80.0)
  const base = { ...etatParDefaut(modele), detail: { fin: false, off: true, dest: false } };
  const v = grapheDeLaVue(modele, base);
  const textes = id => questionsDuNoeud(modele, donnees, v.graphe, base, id).map(q => q.texte);
  // famille d'offreurs : questions propres
  const vf = grapheDeLaVue(modele, etatParDefaut(modele));
  assert.ok(questionsDuNoeud(modele, donnees, vf.graphe, etatParDefaut(modele), 'fam_ville').length >= MIN_QUESTIONS);
  // formes du lexique (data/lexique.json, version 0.80 : forme courte pour les cliniques)
  assert.ok(textes('agg_es_priv').includes('D’où vient l’argent des cliniques (tarifs privés) ?'));
  assert.ok(textes('agg_biologie').includes('Que deviennent les recettes des laboratoires de biologie ?'));
  assert.ok(textes('agg_salaires').includes('Quels offreurs alimentent les salaires ?'));
  assert.ok(textes('menages').includes('Où va l’argent des ménages ?'), 'un financeur : où va l’argent');
  // sans entrée dans « noms_questions » : le libellé entre guillemets
  const d = modele.buildGraph(modele.DEFAULT_YEAR, { perimetre: 'csbm', detailOff: true });
  const sans = Object.keys(d.nodes).find(id => !(id in donnees.recherche.noms_questions) && d.nodes[id].kind === 'acteur' && d.links.some(l => l.b === id));
  assert.ok(sans, 'un bloc sans accord particulier');
  assert.match(questionsDuNoeud(modele, donnees, d, base, sans)[0].texte, /« .+ » \?$/);
  assert.deepEqual(questionsDuNoeud(modele, donnees, v.graphe, base, 'inconnu'), []);
});

// ---- gestes ----
test('navigateur : Explorer (filtre par montant, questions trouvées par une phrase) et questions de la fiche', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');
  const axe = async page => {
    await page.addScriptTag({ path: AXE });
    return page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] }))
      .violations.map(v => `${v.id} : ${v.help} — ${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')}`));
  };
  try {
    const { page, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie', reducedMotion: 'reduce' });
    const p = () => new URL(page.url()).searchParams;
    const an = String(modele.DEFAULT_YEAR);
    await t.test('filtre par montant : liste des flux, bloc sélectionné, clavier', async () => {
      await page.keyboard.press('/');
      const seuil = page.getByLabel('Lister les flux d’au moins (Md€)');
      // libellé visible et aide au survol (version 0.58.0) : le diagramme ne change pas
      assert.match(await page.locator('label[for="hf-seuil-champ"]').textContent(), /^Lister les flux d’au moins$/);
      assert.match(await seuil.getAttribute('title'), /le diagramme et les montants des nœuds ne changent pas/);
      await seuil.fill('abc');
      assert.equal(await seuil.getAttribute('aria-invalid'), 'true');
      await seuil.fill('10');
      await page.locator('.hf-explorer-flux').waitFor();
      const attendu = fluxAuDessus(modele, modele.DEFAULT_YEAR, 'csbm', 10);
      assert.equal(await page.locator('.hf-explorer-ligne.flux').count(), Math.min(40, attendu.length));
      assert.match(await page.locator('#hf-ex-flux').textContent(), /^Flux d’au moins 10\s+Md€$/);
      assert.match(await page.locator('.hf-explorer-section [role="status"]').textContent(), new RegExp(`${attendu.length} flux`));
      const premier = page.locator('.hf-explorer-ligne.flux').first();
      assert.equal(await premier.getAttribute('data-flux'), attendu[0].a + '>' + attendu[0].b);
      assert.match(await premier.textContent(), new RegExp(attendu[0].libelleA.slice(0, 12)));
      assert.deepEqual(await axe(page), [], 'accessibilité de la liste');
      // un seuil trop haut : aucun flux, dit en clair
      await seuil.fill('1000');
      assert.match(await page.locator('.hf-explorer-section [role="status"]').textContent(), /Aucun flux n’atteint ce montant/);
      await seuil.fill('10');
      // au clavier : Tab depuis le champ, Entrée sur le bloc d'arrivée
      const cible = premier.locator('[data-flux-bloc]').last();
      await cible.focus();
      await page.keyboard.press('Enter');
      await page.getByRole('dialog').waitFor({ state: 'detached' });
      assert.equal(p().get('entite'), attendu[0].b, 'le bloc est sélectionné, sa fiche ouverte');
      await page.locator('.hf-panneau').waitFor();
      assert.equal(p().get('isoler'), null);
    });
    await t.test('l’année et le périmètre affichés bornent la liste', async () => {
      await page.goto(env.adresse + '?perimetre=ondam&annee=2022');
      await page.waitForSelector('[data-noeud]');
      await page.keyboard.press('/');
      await page.getByLabel('Lister les flux d’au moins (Md€)').fill('5');
      const attendu = fluxAuDessus(modele, 2022, 'ondam', 5);
      await page.locator('.hf-explorer-ligne.flux').first().waitFor();
      assert.equal(await page.locator('.hf-explorer-ligne.flux').count(), attendu.length);
      assert.match(await page.locator('#hf-seuil-aide').textContent(), /2022.*ONDAM/);
      await page.keyboard.press('Escape');
    });
    await t.test('une phrase retrouve la question, sa réponse directe et la vue', async () => {
      await page.goto(env.adresse);
      await page.waitForSelector('[data-noeud]');
      await page.keyboard.press('/');
      const champ = page.getByRole('searchbox');
      await champ.fill('qui finance les hôpitaux publics ?');
      const trouvee = page.locator('[data-question-trouvee="qui-finance-hopitaux"]');
      await trouvee.waitFor();
      const v = variablesParcours(modele, donnees, modele.DEFAULT_YEAR);
      assert.match(await trouvee.textContent(), new RegExp(v.hop_pub.replace(/ /g, '\\s') + '\\s*reçus'));
      assert.ok((await trouvee.textContent()).includes(v.hop_pub_secu), 'montant du financeur principal, tiré des données');
      assert.deepEqual(await axe(page), [], 'accessibilité des résultats');
      // Entrée dans le champ : la première question, quand aucune entité ne correspond
      await champ.press('Enter');
      await page.waitForSelector('.hf-carte-parcours');
      assert.match(await page.locator('.hf-carte-parcours h2').textContent(), /Qui finance les hôpitaux publics/);
      assert.equal(p().get('entite'), 'agg_es_pub');
      assert.equal(p().get('couleurs'), 'amont');
      // « combien coûtent les médicaments ? »
      await page.keyboard.press('/');
      await page.getByRole('searchbox').fill('combien coûtent les médicaments ?');
      await page.locator('[data-question-trouvee="medicaments"]').waitFor();
      await page.locator('[data-question="medicaments"]').click();
      await page.waitForFunction(() => new URLSearchParams(location.search).get('entite') === 'agg_pharma');
    });
    await t.test('la fiche propose deux à quatre questions ; chacune ouvre sa vue', async () => {
      // au cran des dix blocs (version 0.80.0)
      await page.goto(env.adresse + '?detail=off');
      await page.waitForSelector('[data-noeud]');
      await page.locator('[data-noeud="agg_es_priv"]').click();
      const questions = page.locator('.hf-panneau .hf-questions-noeud button');
      await questions.first().waitFor();
      const n = await questions.count();
      assert.ok(n >= 2 && n <= 4, `${n} questions`);
      const textes = await questions.allTextContents();
      assert.ok(textes.includes('D’où vient l’argent des cliniques (tarifs privés) ?'), textes.join(' | '));
      assert.equal(await page.locator('.hf-panneau .hf-questions-noeud ul').getAttribute('aria-labelledby'), 'hf-questions-noeud');
      assert.deepEqual(await axe(page), [], 'accessibilité de la fiche');
      await page.getByRole('button', { name: 'D’où vient l’argent des cliniques (tarifs privés) ?' }).click();
      await page.waitForURL(/entite=agg_es_priv&isoler=1/);
      assert.equal(p().get('couleurs'), 'amont');
      await page.locator('.hf-panneau').waitFor();
      // évolution : comparaison avec la première année
      await page.getByRole('button', { name: /^Comment ont évolué les montants/ }).click();
      await page.waitForFunction(() => new URLSearchParams(location.search).has('comparer'));
      assert.equal(p().get('comparer'), String(Math.min(...ANNEES)));
      // un voisin : sa fiche s'ouvre
      await page.goto(env.adresse + '?entite=secu');
      await page.getByRole('button', { name: /^Qui reçoit le plus de l’argent/ }).click();
      await page.waitForFunction(() => new URLSearchParams(location.search).get('entite') !== 'secu');
      // vue d'ensemble (version 0.80.0) : les familles d'offreurs
      const attendu = grapheDeLaVue(modele, etatParDefaut(modele)).graphe.links.filter(l => l.a === 'secu').sort((a, b) => b.value - a.value)[0].b;
      assert.equal(p().get('entite'), attendu, 'le premier bénéficiaire de la Sécurité sociale');
    });
    assert.ok(an);
    assert.deepEqual(journal.horsOrigine, []);
    assert.deepEqual(journal.erreurs, []);
  } finally { await env.fermer(); }
});

// Onglet « Arborescences » (version 0.59.0) : une rangée de puces (huit depuis la version 0.62.0), un arbre à la fois.
test('navigateur : onglet « Arborescences », choix de l’arbre par puces, à l’ordinateur et au téléphone', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');
  const axe = async page => {
    await page.addScriptTag({ path: AXE });
    return page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] }))
      .violations.map(v => `${v.id} : ${v.help} — ${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')}`));
  };
  try {
    for (const [nom, options] of [['ordinateur', { viewport: { width: 1440, height: 900 } }], ['téléphone', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }]]) {
      await t.test(nom, async () => {
        const { page, contexte, journal } = await ouvrir(env, { volet: 'replie', reducedMotion: 'reduce', ...options });
        const groupe = page.getByRole('group', { name: 'Arbre affiché' });
        const puce = n => groupe.getByRole('button', { name: n, exact: true });
        const ouvrirOnglet = async q => {
          await page.goto(env.adresse + '?panneau=explorer' + q);
          await page.getByRole('tab', { name: 'Arborescences' }).click();
          await groupe.waitFor();
        };
        await ouvrirOnglet('');
        assert.equal(await groupe.getByRole('button').count(), 9);
        assert.equal(await puce('Organismes').count(), 0, 'plus de puce « Organismes » (version 0.62.0) : la recherche les trouve');
        assert.equal(await groupe.locator('[aria-pressed="true"]').count(), 1, 'une seule puce enfoncée');
        assert.equal(await puce('Financeurs').getAttribute('aria-pressed'), 'true', 'Financeurs par défaut');
        const fautes = [];
        for (const n of ['Périmètres', 'Financeurs', 'Modes', 'Offreurs', 'Intermédiaires', 'Destinations', 'Pathologies', 'Métiers']) {
          await puce(n).click();
          assert.equal(await groupe.locator('[aria-pressed="true"]').textContent(), n);
          assert.ok(await page.locator('#hf-explorer-panneau .hf-arbre-ligne, #hf-explorer-panneau .hf-pastille').count() > 0, `${n} : un arbre`);
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, `${n} : pas de défilement horizontal`);
          // ni dans le panneau ni dans la fenêtre (version 0.59.0 : champ des organismes sous le libellé au téléphone)
          const d = await page.evaluate(() => { const c = document.querySelector('#hf-explorer-panneau'), f = c.closest('.hf-fenetre'); return [c.scrollWidth - c.clientWidth, f.scrollWidth - f.clientWidth]; });
          assert.deepEqual(d, [0, 0], `${n} : l’arbre ne déborde pas du panneau (${d})`);
          for (const f of await axe(page)) fautes.push(`${n} : ${f}`);
        }
        assert.deepEqual(fautes, []);
        // un clic sur une ligne ouvre le bloc, Explorer se ferme
        await puce('Financeurs').click();
        await page.locator('#hf-explorer-panneau [data-bloc="secu"]').click();
        await page.getByRole('dialog').waitFor({ state: 'detached' });
        assert.equal(new URL(page.url()).searchParams.get('entite'), 'secu');
        // au téléphone, les puces passent à la ligne
        if (nom === 'téléphone') {
          await ouvrirOnglet('');
          const ys = await groupe.getByRole('button').evaluateAll(b => [...new Set(b.map(x => Math.round(x.getBoundingClientRect().top)))]);
          assert.ok(ys.length >= 2 && ys.length <= 4, `${ys.length} lignes de puces`);
        }
        // vue ONDAM : « Postes » ; vue Pathologies : l'arbre des pathologies par défaut
        await ouvrirOnglet('&perimetre=ondam');
        assert.equal(await puce('Postes').count(), 1);
        await ouvrirOnglet('&perimetre=pathologies');
        assert.equal(await puce('Pathologies').getAttribute('aria-pressed'), 'true');
        assert.deepEqual(journal.erreurs, []);
        assert.deepEqual(journal.horsOrigine, []);
        await contexte.close();
      });
    }
  } finally { await env.fermer(); }
});
