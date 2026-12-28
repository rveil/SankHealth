// ONDAM voté en regard du réalisé (version 0.65.0) : calculs, rattachement
// des postes, exports, et rendu dans le navigateur (fiche, tuile, fenêtre
// « i », repères du diagramme) à 1440 et 390 px.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout, lireJson } from './aides.mjs';
import { ondamVote, serieOndamVote, reperesOndam, sousObjectifDe, posteEgalSousObjectif, md1, ecartMd, ecartPct, CLE_TOTAL } from '../src/ondam-vote.js';
import { feuillesClasseur, jeuDeDonnees } from '../src/export-donnees.js';
import { etatParDefaut } from '../src/etat.js';
import { grapheDeLaVue } from '../src/vue.js';
import { SAUT, demarrer, ouvrir, dessinAJour } from './navigateur.mjs';

const { donnees, modele } = await chargerTout();
const A = donnees.agregats.annees;
const ANNEES = Object.keys(A);
const SO = donnees.consommation.ondam.sous_objectifs.map(s => s.id);

test('voté, rectifié, réalisé et écarts : lus dans les agrégats, écart = réalisé − objectif', () => {
  for (const a of ANNEES) for (const cle of [CLE_TOTAL, ...SO]) {
    const v = ondamVote(donnees, a, cle);
    assert.ok(v, `${a} ${cle}`);
    assert.equal(v.initial.valeur, A[a].ondam_initial.valeurs[cle]);
    assert.equal(v.rectifie.valeur, A[a].ondam_rectifie.valeurs[cle]);
    assert.equal(v.realise.valeur, cle === CLE_TOTAL ? A[a].ondam.valeur : A[a].ondam_sous_objectifs.valeurs[cle]);
    assert.ok(Math.abs(v.ecartInitial.md - (v.realise.valeur - v.initial.valeur)) < 1e-9);
    assert.ok(Math.abs(v.ecartRectifie.part - (v.realise.valeur / v.rectifie.valeur - 1)) < 1e-9);
    assert.equal(v.initial.loi, `LFSS pour ${a}`);
    assert.equal(v.rectifie.loi, `LFSS pour ${+a + 1}`);
    assert.equal(v.statutEcarts, 'calcule');
  }
  // les sous-objectifs votés, arrondis, totalisent l'objectif à l'arrondi près
  for (const a of ANNEES) for (const r of [A[a].ondam_initial, A[a].ondam_rectifie]) {
    const s = SO.reduce((t, k) => t + r.valeurs[k], 0);
    assert.ok(Math.abs(s - r.valeurs.ondam) <= 0.15, `${a} : ${s} ≠ ${r.valeurs.ondam}`);
  }
  assert.equal(serieOndamVote(donnees).length, ANNEES.length);
  assert.equal(reperesOndam(donnees, '2024').length, SO.length);
  assert.equal(ondamVote(donnees, '1999'), null);
  // années délicates signalées (textes sans montant)
  for (const a of ['2021', '2022', '2023']) assert.ok(ondamVote(donnees, a).delicate, a);
});

test('formats : au dixième de milliard, écarts signés, jamais « +0,0 »', () => {
  assert.equal(md1(265.9), '265,9 Md€');
  assert.equal(ecartMd(-0.5), '−0,5 Md€');
  assert.equal(ecartMd(1.3), '+1,3 Md€');
  assert.equal(ecartMd(0.01), '0,0 Md€');
  assert.equal(ecartPct(0.0331), '+3,3 %');
  assert.equal(ecartPct(NaN), '—');
});

test('rattachement : chaque poste de la vue ONDAM à un seul sous-objectif ; montant voté propre seulement pour un poste qui est son sous-objectif', () => {
  for (const s of donnees.consommation.ondam.sous_objectifs) for (const p of s.postes) {
    assert.equal(sousObjectifDe(donnees, p).id, s.id, p);
    assert.equal(posteEgalSousObjectif(donnees, p), s.postes.length === 1, p);
  }
  assert.equal(sousObjectifDe(donnees, 'inconnu'), null);
});

test('exports : onglet « ONDAM voté » et colonnes des nœuds en vue ONDAM ; JSON avec les deux objectifs', () => {
  // au cran des postes (version 0.80.0 : la vue d'ensemble montre les familles d'offreurs)
  const etat = { ...etatParDefaut(modele), perimetre: 'ondam', detail: { fin: false, off: true, dest: false } };
  const annee = modele.DEFAULT_YEAR;
  const graphe = grapheDeLaVue(modele, etat).graphe;
  const feuilles = feuillesClasseur({ graphe, modele, donnees, annee, perimetre: 'ondam', graphePourAnnee: a => grapheDeLaVue(modele, etat, a).graphe, date: '2026-12-13' });
  const vote = feuilles.find(f => f.nom === 'ONDAM voté').lignes;
  assert.equal(vote.length - 1, ANNEES.length * (SO.length + 1));
  const iV = vote[0].indexOf('ONDAM voté (Md€)'), iR = vote[0].indexOf('ONDAM rectifié (Md€)');
  for (const l of vote.slice(1)) {
    const v = ondamVote(donnees, String(l[0]), l[1]);
    assert.equal(l[iV], v.initial.valeur); assert.equal(l[iR], v.rectifie.valeur);
  }
  const noeuds = feuilles.find(f => f.nom === 'Nœuds').lignes;
  const jV = noeuds[0].indexOf('ONDAM voté (Md€)');
  assert.ok(jV > 0);
  const secu = noeuds.find(l => l[0] === 'secu'), med = noeuds.find(l => l[0] === 'agg_med'), fir = noeuds.find(l => l[0] === 'fir');
  assert.equal(secu[jV], A[annee].ondam_initial.valeurs.ondam);
  assert.equal(med[jV], null, 'poste plus fin que son sous-objectif : pas de montant propre');
  assert.equal(med[jV - 1], 'Soins de ville');
  assert.equal(fir[jV], A[annee].ondam_initial.valeurs.so_fir);
  // pas d'onglet en CSBM
  const csbm = feuillesClasseur({ graphe: grapheDeLaVue(modele, etatParDefaut(modele)).graphe, modele, donnees, annee, perimetre: 'csbm', date: '2026-12-13' });
  assert.ok(!csbm.some(f => f.nom === 'ONDAM voté'));
  const json = jeuDeDonnees(donnees, '2026-12-13');
  assert.ok(json.donnees.agregats.annees[annee].ondam_initial && json.donnees.agregats.annees[annee].ondam_rectifie);
  assert.match(lireJson('data/textes.json').ondam_vote.champ, /champ de l’année/);
});

test('navigateur : tuile, fenêtre « i », fiche et repères du diagramme (1440 et 390 px)', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  const { default: fs } = await import('node:fs');
  const AXE = new URL('./outils/axe/axe.min.js', import.meta.url).pathname;
  const axe = async page => {
    await page.addScriptTag({ content: fs.readFileSync(AXE, 'utf8') });
    return page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] })).violations.map(v => `${v.id} : ${v.help}`));
  };
  try {
    for (const [largeur, hauteur] of [[1440, 900], [390, 844]]) {
      await t.test(`${largeur} px`, async () => {
        const { page, contexte, journal } = await ouvrir(env, { viewport: { width: largeur, height: hauteur }, volet: 'replie', reducedMotion: 'reduce' });
        await page.goto(env.adresse + '?perimetre=ondam&annee=2024');
        await page.waitForSelector('[data-repere-vote]');
        await dessinAJour(page);
        const v = ondamVote(donnees, '2024');
        // tuile : « voté … » visible sous le réalisé
        const tuile = page.locator('.hf-vote');
        assert.ok(await tuile.isVisible(), 'tuile : voté visible');
        assert.match(await tuile.textContent(), /^Réalisé · voté\s/);
        // repères : un par sous-objectif dessiné, nom accessible avec le montant voté
        const reperes = page.locator('[data-repere-vote]');
        assert.ok(await reperes.count() >= 3);
        const nomVille = await page.locator('[data-repere-vote="so_ville"]').getAttribute('aria-label');
        assert.ok(nomVille.includes(md1(ondamVote(donnees, '2024', 'so_ville').initial.valeur)), nomVille);
        // pas de trait sur le diagramme (décision de l'auteur) : la ligne de l'accolade porte « voté … »
        assert.equal(await page.locator('[data-repere-vote] line, [data-repere-vote] path').count(), 0, 'aucun trait');
        assert.ok(await page.locator('.hf-diagramme svg text', { hasText: /Md€ · voté / }).count() >= 3, 'ligne « voté » des accolades');
        // montants publiés : sans « ≈ » ; chaque bloc accolé avec d'autres porte le sien (version 0.94)
        assert.equal(await page.locator('.hf-diagramme svg text', { hasText: '≈' }).count(), 0);
        for (const id of ['secu', 'fam_ville', 'fam_biens', 'ij']) assert.equal(await page.locator(`[data-montant-de="${id}"]`).count(), 1, id);
        assert.equal(await page.locator('[data-libelle-de="fam_etablissements"]').count(), 0, 'nom porté par la seule accolade');
        // les zones de survol ne recouvrent aucun nœud
        const chevauchent = await page.evaluate(() => {
          const r = [...document.querySelectorAll('[data-repere-vote] rect')].map(e => e.getBoundingClientRect());
          const n = [...document.querySelectorAll('[data-noeud] rect')].map(e => e.getBoundingClientRect());
          return r.filter(a => n.some(b => a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom)).length;
        });
        assert.equal(chevauchent, 0, 'repère sur un nœud');
        // fenêtre « i » de la tuile ONDAM : série, une ligne par année
        // version 0.79.0 : « i » du périmètre choisi dans la bande du sous-titre ; série dans « Évolution et contexte »
        await page.locator('.hf-perimetres .hf-tuile-info[data-tuile="ondam"]').click();
        await page.getByRole('dialog').waitFor();
        await page.locator('[data-info-rubrique="vote"]').click();
        assert.equal(await page.locator('.hf-ondam-vote-serie tbody tr').count(), ANNEES.length);
        assert.ok((await page.locator('.hf-ondam-vote-serie').textContent()).includes(md1(v.rectifie.valeur)));
        assert.deepEqual(await axe(page), [], 'fenêtre « i »');
        await page.keyboard.press('Escape');
        await page.getByRole('dialog').waitFor({ state: 'detached' });
        // fiche d'un poste plus fin que son sous-objectif : renvoi au sous-objectif
        await page.goto(env.adresse + '?perimetre=ondam&annee=2024&entite=agg_med');
        await page.waitForSelector('[data-ondam-vote="so_ville"]', { state: 'attached' }); // fiche repliée au téléphone
        const bloc = await page.locator('[data-ondam-vote="so_ville"]').textContent();
        assert.match(bloc, /relève du sous-objectif/);
        assert.ok(bloc.includes(md1(ondamVote(donnees, '2024', 'so_ville').initial.valeur)));
        if (largeur === 1440) assert.deepEqual(await axe(page), [], 'fiche');
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), 0, 'défilement horizontal');
        assert.deepEqual(journal.erreurs, []);
        await contexte.close();
      });
    }
  } finally { await env.fermer(); }
});

// Demande de l'auteur (0.89) : la vue ONDAM était tassée dans la moitié gauche du dessin.
test('navigateur : la vue ONDAM occupe la largeur du dessin, sans rien couper ni passer sous les boutons', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [width, height] of [[1728, 869], [1440, 826], [1920, 1000], [1024, 768]]) {
      const { page, contexte } = await ouvrir(env, { viewport: { width, height }, volet: 'replie' });
      for (const q of ['?perimetre=ondam', '?perimetre=ondam&detail=off']) {
        await page.goto(env.adresse + q);
        await page.waitForSelector('[data-noeud]');
        await page.evaluate(async () => { await document.fonts.ready; await new Promise(r => setTimeout(r, 300)); });
        const m = await page.evaluate(() => {
          const svg = document.querySelector('.hf-diagramme svg'), L = svg.getBoundingClientRect(), so = [...svg.querySelectorAll('text')].filter(x => /^(Établissements et services médico-sociaux|Soins de ville|Établissements de santé|SOUS-OBJECTIFS ONDAM)$/.test(x.textContent.trim()));
          const droite = Math.max(...so.map(x => x.getBoundingClientRect().right));
          return { part: (droite - L.left) / L.width, coupe: droite > L.right, coupes: [...svg.querySelectorAll('[data-libelle-de]')].map(x => x.textContent).filter(x => /…/.test(x)) };
        });
        assert.equal(m.coupe, false, `${width} px ${q} : sous-objectifs dans le dessin`);
        if (width >= 1440) {
          assert.ok(m.part > 0.8, `${width} px ${q} : ${Math.round(100 * m.part)} % de la largeur`);
          assert.deepEqual(m.coupes, [], `${width} px ${q} : libellés entiers`);
        }
      }
      await contexte.close();
    }
  } finally { await env.fermer(); }
});
