// Vue « Pathologies » (lot 5, version 0.46.0) : branchement dans le site.
// Modèle, état et adresse, navigation (pile, clic dans le vide), graphe de la
// vue, tuile et bandeau de champ, fiches (dont la mise en garde des postes
// estimés), exports, légende, « Explorer » ; puis, dans un navigateur, la vue
// à quatre largeurs, les gestes et les exports.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout, lireTexte } from './aides.mjs';
import { SAUT, demarrer, ouvrir, dessinAJour, partager, onglet } from './navigateur.mjs';
import { lireEtat, ecrireEtat, identifiantsConnus, detaillable } from '../src/etat.js';
import { etatZoom, etatClicVide, etatRemonter, cheminDe, etatOuverture, zoomUtile, blocDesFiltres } from '../src/navigation.js';
import { grapheDeLaVue, filtresActifs } from '../src/vue.js';
import { tuilePathologies, bandeauPathologies, contenuFichePathologie, fichePerimetrePathologies, ligneSourcesPathologies, PART_DE } from '../src/pathologies-vue.js';
import { lignesCsv } from '../src/export-csv.js';
import { feuillesClasseur, FICHIERS_JSON } from '../src/export-donnees.js';
import { legendeDeLaVue } from '../src/legende.js';
import { indexDesEntites } from '../src/index-entites.js';
import { fluxAuDessus } from '../src/filtre-montant.js';
import { montantEntite, evolution } from '../src/perspective.js';
import { comparer } from '../src/comparaison.js';
import { FICHIERS } from '../src/donnees.js';

const { donnees, modele } = await chargerTout();
const P = modele.PATHOLOGIES, D = donnees.pathologies;
const E = lireEtat('perimetre=pathologies', modele);
const proche = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol;

test('modèle : quatrième périmètre, données chargées, graphe au format du site', () => {
  assert.ok(FICHIERS.includes('pathologies') && FICHIERS_JSON.includes('pathologies'));
  assert.deepEqual(Object.keys(modele.PERIMETRES), ['csbm', 'ondam', 'dcsi', 'pathologies', 'professions', 'etablissements']);
  const g = modele.buildGraph(2024, { perimetre: 'pathologies' });
  assert.equal(g.year, 2024);
  assert.ok(proche(g.total, D.total.total.par_annee['2024'].total, 1e-4));
  for (const n of Object.values(g.nodes)) assert.ok(n.label && [0, 1, 2].includes(n.col) && n.value > 0 && n.color && n.prov.statut, n.id);
  for (const l of g.links) assert.ok(g.nodes[l.a] && g.nodes[l.b] && l.value > 0);
  // 2025 non publiée : la dernière année
  assert.equal(modele.buildGraph(2025, { perimetre: 'pathologies' }).year, 2024);
});

test('état : blocs propres au périmètre, adresse lue et réécrite, autres blocs ignorés', () => {
  for (const id of P.ids()) assert.ok(identifiantsConnus(modele).has(id), id);
  const q = 'perimetre=pathologies&entite=CAN_CAT_CAT&isoler=1&detailler=1&selection=CAN_SEI_CAT';
  const e = lireEtat(q, modele);
  assert.deepEqual([e.perimetre, e.entite, e.isoler, e.detailler, e.selection], ['pathologies', 'CAN_CAT_CAT', true, true, 'CAN_SEI_CAT']);
  assert.equal(ecrireEtat(e, modele), q);
  assert.equal(lireEtat('perimetre=pathologies&entite=mg', modele).entite, null, 'offreur hors de la vue');
  assert.equal(lireEtat('perimetre=csbm&entite=DIA_CAT_CAT', modele).entite, null, 'pathologie hors de sa vue');
  assert.equal(lireEtat('perimetre=pathologies&entite=perimetre.pathologies', modele).entite, 'perimetre.pathologies', 'fiche du périmètre');
  assert.equal(detaillable(modele, 'CAN_CAT_CAT', 'pathologies'), true);
  assert.equal(detaillable(modele, 'DIA_CAT_CAT', 'pathologies'), false);
  assert.equal(detaillable(modele, 'mg', 'pathologies'), false);
});

test('navigation : zoom, chemin, remontée, clic dans le vide, ni filtres ni modes', () => {
  assert.deepEqual(cheminDe(modele, 'CAN_SEI_ACT').map(c => c.id), ['CAN_CAT_CAT', 'CAN_SEI_CAT', 'CAN_SEI_ACT']);
  assert.deepEqual(cheminDe(modele, 'poste.medicaments').map(c => c.id), ['gp.ville', 'poste.medicaments']);
  const z = { ...E, ...etatZoom(modele, E, 'CAN_CAT_CAT') };
  assert.ok(z.isoler && z.detailler && z.entite === 'CAN_CAT_CAT');
  const z2 = { ...z, ...etatZoom(modele, z, 'CAN_SEI_CAT') };
  assert.deepEqual(etatClicVide(modele, { ...z2, selection: 'CAN_SEI_ACT' }), { selection: null });
  const haut = etatClicVide(modele, z2);
  assert.equal(haut.entite, 'CAN_CAT_CAT');
  assert.equal(etatRemonter(modele, z2, 'CAN_CAT_CAT').selection, 'CAN_SEI_CAT', 'le niveau quitté reste sélectionné');
  assert.equal(etatClicVide(modele, { ...E, ...etatZoom(modele, E, 'gp.ville') }).entite, null, 'grand poste : vue d’ensemble');
  assert.equal(etatOuverture(modele, 'DIA_CAT_CAT').entite, 'DIA_CAT_CAT');
  const g = grapheDeLaVue(modele, E).graphe;
  assert.ok(zoomUtile(modele, E, g, 'CAN_CAT_CAT') && zoomUtile(modele, E, g, 'DIA_CAT_CAT') && zoomUtile(modele, E, g, 'gp.ville'));
  const avecFiltres = { ...E, activeFin: 'menages', activeGroup: 'salaires', profession: 'medecins' };
  assert.equal(blocDesFiltres(modele, avecFiltres, 'fin'), null);
  const f = filtresActifs(modele, avecFiltres);
  assert.ok(!f.financeur && !f.famille && !f.offreurs && !f.profession);
});

test('vue : zoom sur un groupe (sous-groupes), un grand poste, un poste ; montants rapportés au total', () => {
  const total = D.total.total.par_annee['2024'].total;
  const cas = [
    ['CAN_CAT_CAT', g => Object.values(g.nodes).filter(n => n.col === 0).every(n => P.groupe(n.id).parent === 'CAN_CAT_CAT')],
    ['DIA_CAT_CAT', g => Object.values(g.nodes).filter(n => n.col === 0).map(n => n.id).join() === 'DIA_CAT_CAT'],
    ['gp.hopital', g => Object.values(g.nodes).filter(n => n.col === 1).map(n => n.id).join() === 'gp.hopital'],
    ['poste.psychiatrie', g => Object.values(g.nodes).filter(n => n.col === 2).map(n => n.id).join() === 'poste.psychiatrie'],
  ];
  for (const [id, verifier] of cas) {
    const v = grapheDeLaVue(modele, { ...E, year: 2024, ...etatZoom(modele, E, id) });
    assert.ok(verifier(v.graphe), id);
    assert.ok(v.filtre && v.graphe.filtre && proche(v.graphe.totalPerimetre, total, 1e-4), id);
    assert.ok(v.entite && v.entite.id === id && v.entite.value > 0, id + ' : nœud de l’entité');
    const c0 = Object.values(v.graphe.nodes).filter(n => n.col === 0).reduce((t, n) => t + n.value, 0);
    const c2 = Object.values(v.graphe.nodes).filter(n => n.col === 2).reduce((t, n) => t + n.value, 0);
    assert.ok(proche(c0, c2, 1e-6) && proche(c0, v.graphe.total, 1e-6), id + ' : conservation');
  }
});

test('tuile et bandeau de champ : année affichée signalée, rapprochement calculé, sans montant écrit à la main', () => {
  const t25 = tuilePathologies(modele, 2025), t23 = tuilePathologies(modele, 2023);
  assert.ok(t25.decalee && t25.annee === 2024 && /· 2024$/.test(t25.sous));
  assert.ok(!t23.decalee && t23.annee === 2023);
  const b = bandeauPathologies(modele, donnees, 2025);
  assert.match(b.decalage, /2025.*2024/);
  assert.match(b.rapprochement.replace(/[\u00a0\u202f]/g, ' '), /^Rapprochement 2024 : champ de l’ONDAM .* réalisés \(−2\d,\d %\) ; soins .* CSBM financée par la Sécurité sociale \(−\d,\d %\) ; hors ONDAM .*\(invalidité, rentes AT-MP, IJ maternité\)\.$/);
  assert.equal(bandeauPathologies(modele, donnees, 2022).decalage, null);
  const note = modele.PERIMETRES.pathologies.note;
  assert.ok(!/\d+[,.]?\d*\s*(Md|M)€/.test(note) && note.includes('{montant}'));
  assert.ok(!/\d+[,.]?\d*\s*(Md|M)€/.test(lireTexte('src/pathologies-vue.js')), 'aucun montant écrit dans le module');
});

test('fiches : groupe (patients, dépense par patient), soins courants, poste estimé (psychiatrie, SMR), périmètre', () => {
  const f = contenuFichePathologie(modele, donnees, 'DIA_CAT_CAT', 2025);
  assert.equal(f.montantLibelle, 'Montant · 2024 (dernière année publiée)');
  assert.equal(f.partLibelle, 'Part ' + PART_DE);
  const lignes = Object.fromEntries(f.perspective.lignes.map(l => [l.id, l]));
  assert.ok(lignes.patients && lignes['par-patient'] && lignes.evolution && lignes['grands-postes']);
  assert.match(lignes['par-patient'].texte.replace(/[\u00a0\u202f]/g, ' '), /^≈ 2 5\d0 € par patient en 2024$/);
  assert.match(lignes['par-patient'].note, /pas la dépense totale/);
  assert.deepEqual(lignes.evolution.serie.map(p => p.annee), [2021, 2022, 2023, 2024]);
  assert.deepEqual(f.sources.map(s => s.id), ['ameli_cartographie', 'ameli_cartographie_methode']);
  const sc = contenuFichePathologie(modele, donnees, 'top_SoiCour', 2024);
  assert.ok(/Soins courants/.test(sc.nature) && !sc.perspective.lignes.some(l => l.id === 'patients'));
  for (const id of ['poste.psychiatrie', 'poste.ssr']) {
    const fp = contenuFichePathologie(modele, donnees, id, 2024);
    assert.ok(fp.precautions.length === 2 && fp.precautions.every(t => /précaution/.test(t)), id + ' : mise en garde');
    assert.match(fp.methode, /affectation directe/);
  }
  const fm = contenuFichePathologie(modele, donnees, 'poste.medicaments', 2024);
  assert.ok(!fm.precautions.length && /prorata/.test(fm.methode) && /consommation courante/.test(fm.methode));
  assert.equal(contenuFichePathologie(modele, donnees, 'poste.medecins', 2024).statut, 'calcule', 'poste regroupé');
  assert.equal(contenuFichePathologie(modele, donnees, 'mg', 2024), null);
  const fpe = fichePerimetrePathologies(modele, donnees, 2025);
  assert.equal(fpe.flux.length, 7);
  assert.match(fpe.fluxTitre, /Rapprochement 2024/);
  assert.ok(fpe.sources.some(s => s.id === 'ameli_cartographie') && fpe.sources.some(s => s.id === donnees.agregats.annees['2024'].ondam.source));
  assert.ok(!/\bCnam\b/.test(JSON.stringify([f, sc, fm, fpe].map(x => [x.titre, x.role, x.methode, x.nature]))));
});

test('perspective : série des années publiées seulement (2025 non publiée), comparaison d’années', () => {
  assert.equal(montantEntite(modele, E, 'DIA_CAT_CAT', 2025), null);
  assert.ok(montantEntite(modele, E, 'DIA_CAT_CAT', 2021).valeur > 0);
  assert.deepEqual(evolution(modele, E, 'DIA_CAT_CAT').serie.map(p => p.annee), [2021, 2022, 2023, 2024]);
  const g = grapheDeLaVue(modele, { ...E, year: 2024 }).graphe;
  const c = comparer(modele, g, { ...E, year: 2024 }, 2021);
  assert.ok(c.total.ecart > 0 && c.noeuds.DIA_CAT_CAT.ref > 0);
});

test('exports : CSV et classeur de la vue (colonnes et années de la cartographie), JSON complet, légende, sources', () => {
  const g = grapheDeLaVue(modele, { ...E, year: 2024 }).graphe;
  const csv = lignesCsv({ graphe: g, modele, donnees, annee: 2024, perimetre: 'pathologies' });
  const noeuds = csv.filter(l => l[0] === 'Nœud'), flux = csv.filter(l => l[0] === 'Flux');
  assert.equal(noeuds.length, Object.keys(g.nodes).length);
  assert.equal(flux.length, g.links.length, 'tous les flux, aval compris');
  assert.deepEqual([...new Set(noeuds.map(l => l[3]))], ['Groupes de pathologies', 'Grands postes', 'Postes']);
  assert.ok(noeuds.every(l => l[12].includes('Cartographie des pathologies')), 'sources de la cartographie');
  const feuilles = feuillesClasseur({ graphe: g, modele, donnees, annee: 2024, perimetre: 'pathologies', graphePourAnnee: a => grapheDeLaVue(modele, { ...E, year: a }).graphe, date: '2026-12-11' });
  const series = feuilles.find(f => f.nom === 'Séries').lignes;
  assert.ok(series[0].some(c => /Montant 2021/.test(c)) && !series[0].some(c => /2025/.test(c)), 'années publiées seulement');
  const leg = legendeDeLaVue(g, modele, 'pathologies');
  assert.deepEqual(leg.sections.map(s => s.id), ['groupes', 'grands-postes']);
  assert.equal(leg.sections[1].elements.length, 3);
  assert.match(ligneSourcesPathologies(donnees, 2024), /^Sources : Assurance Maladie, data\.ameli\.fr \(.*\) ; rapprochement : /);
});

test('« Explorer » : périmètre et groupes (niveaux 1 et 2), état menant à la vue ; flux au-dessus d’un seuil', () => {
  const index = indexDesEntites(modele, donnees, 2025);
  const per = index.find(e => e.id === 'perimetre.pathologies');
  assert.ok(per && per.etat.perimetre === 'pathologies');
  const groupes = index.filter(e => e.type === 'pathologies');
  assert.equal(groupes.filter(e => e.niveau === 0).length, 18);
  assert.equal(groupes.filter(e => e.niveau === 1).length, 38);
  const sein = groupes.find(e => e.id === 'CAN_SEI_CAT');
  assert.deepEqual([sein.etat.entite, sein.etat.isoler, sein.etat.selection], ['CAN_CAT_CAT', true, 'CAN_SEI_CAT']);
  assert.ok(groupes.every(e => e.partLibelle === PART_DE + ' en 2024' && e.part > 0 && e.part < 1));
  const f = fluxAuDessus(modele, 2024, 'pathologies', 20);
  assert.ok(f.length >= 3 && f.every(x => x.part > 0 && x.part < 1 && x.etatA.perimetre === 'pathologies'));
});

// ---- Navigateur ----

test('navigateur : vue « Pathologies » à quatre largeurs, gestes, fiche, exports, sans erreur', { skip: SAUT, timeout: 300000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [w, h] of [[1440, 900], [1024, 768], [768, 1024], [390, 844]]) {
      await t.test(`${w} px : bandeau, colonnes, aucun débordement ni libellé tronqué`, async () => {
        const { page, journal, contexte } = await ouvrir(env, { viewport: { width: w, height: h }, volet: 'replie', reducedMotion: 'reduce' });
        await page.goto(env.adresse + '?perimetre=pathologies');
        await page.waitForSelector('[data-noeud="CAN_CAT_CAT"]');
        await dessinAJour(page);
        const m = await page.evaluate(() => ({
          debord: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          tuile: document.querySelector('.hf-indicateur.choix.actif').textContent,
          titres: [...document.querySelectorAll('.hf-diagramme svg text[letter-spacing]')].map(x => x.textContent),
          tronques: [...document.querySelectorAll('.hf-diagramme svg text')].filter(x => x.textContent.includes('…')).map(x => x.textContent),
          colonnes: [0, 1, 2].map(c => document.querySelectorAll(`[data-noeud][data-col="${c}"]`).length),
        }));
        assert.equal(m.debord, 0, 'débordement horizontal');
        // version 0.79.0 : le texte du périmètre est dans la rubrique « Définition » de sa fenêtre
        await page.locator('.hf-indicateur.choix.actif .hf-tuile-info').click();
        await page.getByRole('dialog').waitFor();
        m.bandeau = await page.locator('[data-bandeau="pathologies"]').textContent();
        await page.keyboard.press('Escape');
        await page.getByRole('dialog').waitFor({ state: 'detached' });
        // version 0.72.1 : l'année affichée est la dernière publiée, plus de mention de décalage
        assert.doesNotMatch(m.bandeau, /non publiée/);
        assert.match(m.bandeau, /Rapprochement 2024/);
        assert.match(m.tuile, /Pathologies/);
        // version 0.80.0 : le titre des groupes est une bascule (sous-groupes), dessinée après les titres simples
        assert.equal(m.titres.some(x => x.startsWith('GROUPES DE PATHOLOGIES') || x.startsWith('PATHOLOGIES')), true, m.titres.join());
        assert.deepEqual(m.colonnes, [18, 3, 18]);
        assert.deepEqual(m.tronques, [], 'libellés tronqués');
        // zooms aux libellés les plus longs (niveaux 2 et 3 : formes abrégées)
        for (const z of ['TPS_CAT_EXC', 'IFL_CAT_CAT', 'CAN_SEI_CAT']) {
          await page.goto(env.adresse + `?perimetre=pathologies&entite=${z}&isoler=1&detailler=1`);
          await page.waitForSelector('[data-noeud][data-col="0"]');
          await dessinAJour(page);
          const tr = await page.evaluate(() => [...document.querySelectorAll('.hf-diagramme svg text')].filter(x => x.textContent.includes('…')).map(x => x.textContent));
          assert.deepEqual(tr, [], `${z} : libellés tronqués`);
        }
        assert.deepEqual(journal.erreurs, []);
        await contexte.close();
      });
    }
    await t.test('gestes : sélection, zoom, Retour, clic dans le vide, fiche d’un poste estimé, exports', async () => {
      const { page, journal, contexte } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie', reducedMotion: 'reduce' });
      const q = () => new URL(page.url()).searchParams;
      await page.goto(env.adresse);
      await page.getByRole('button', { name: 'Pathologies', exact: true }).click();
      await page.waitForSelector('[data-noeud="CAN_CAT_CAT"]');
      assert.equal(q().get('perimetre'), 'pathologies');
      // sélection puis zoom : les sous-groupes des cancers
      await page.locator('[data-noeud="CAN_CAT_CAT"]').click();
      await page.locator('#hf-fiche-titre').waitFor();
      assert.equal(await page.locator('#hf-fiche-titre').textContent(), 'Cancers');
      await onglet(page, 'detail'); // onglet « Détail » (version 0.71.0)
      await page.locator('.hf-panneau').getByText('Dépense affectée par patient').waitFor();
      await page.locator('[data-noeud="CAN_CAT_CAT"]').click();
      await page.waitForSelector('[data-noeud="CAN_SEI_CAT"]');
      assert.equal(q().get('isoler'), '1');
      // précédent du navigateur : le cran précédent (sélection hors zoom) ; « Retour » a disparu en 0.71.0
      await page.goBack();
      await page.waitForFunction(() => !new URLSearchParams(location.search).has('isoler'));
      // clic dans le vide : vue d'ensemble
      const pt = await page.evaluate(() => {
        const svg = document.querySelector('.hf-diagramme svg'), fond = svg.querySelector('rect'), r = svg.getBoundingClientRect();
        for (let y = r.bottom - 6; y > r.top + 30; y -= 9) for (let x = r.right - 6; x > r.left + 6; x -= 9) if (document.elementFromPoint(x, y) === fond) return { x, y };
        return null;
      });
      await page.mouse.click(pt.x, pt.y);
      await page.waitForFunction(() => !new URLSearchParams(location.search).has('entite'));
      // fiche d'un poste estimé : mise en garde
      await page.locator('[data-noeud="poste.psychiatrie"]').click();
      await onglet(page, 'sources'); // statut détaillé : onglet « Sources » (version 0.71.0)
      await page.locator('[data-precaution]').waitFor();
      assert.match(await page.locator('[data-precaution]').textContent(), /précaution/);
      // exports : CSV et image
      const [csv] = await Promise.all([page.waitForEvent('download'), partager(page, 'Données de la vue en CSV')]);
      assert.match(csv.suggestedFilename(), /^sankhealth-pathologies-2024/);
      const [svg] = await Promise.all([page.waitForEvent('download'), partager(page, 'Image SVG')]);
      assert.match(svg.suggestedFilename(), /\.svg$/);
      // retour à la CSBM : sélection quittée, blocs de la CSBM
      await page.getByRole('button', { name: 'CSBM', exact: true }).click();
      await page.waitForSelector('[data-noeud="secu"]');
      assert.equal(q().get('entite'), null);
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    });
  } finally {
    await env.fermer();
  }
});

test('navigateur : aucun montant sans son libellé ; flux colorés par grand poste par défaut', { skip: SAUT, timeout: 300000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [w, h] of [[1440, 900], [1024, 768], [768, 1024], [390, 844]]) {
      const { page, journal, contexte } = await ouvrir(env, { viewport: { width: w, height: h }, volet: 'replie', reducedMotion: 'reduce' });
      for (const q of ['?perimetre=pathologies', '?perimetre=pathologies&annee=2021', '?perimetre=pathologies&entite=MCV_CAT_CAT&isoler=1&detailler=1', '?annee=2024']) {
        await page.goto(env.adresse + q);
        await page.waitForSelector('[data-noeud]');
        await dessinAJour(page);
        const m = await page.evaluate(() => {
          const libelles = new Set([...document.querySelectorAll('[data-libelle-de]')].map(x => x.getAttribute('data-libelle-de')));
          return {
            orphelins: [...document.querySelectorAll('[data-montant-de]')].map(x => x.getAttribute('data-montant-de')).filter(id => !libelles.has(id)),
            neuro: libelles.has('NEU_CAT_CAT'),
            couleurs: [...new Set([...document.querySelectorAll('.hf-diagramme svg path[stroke-width]')].map(p => p.getAttribute('stroke')))],
          };
        });
        assert.deepEqual(m.orphelins, [], `${w} px ${q} : montant sans libellé`);
        if (q === '?perimetre=pathologies') {
          assert.ok(m.neuro, `${w} px : libellé des maladies neurologiques`);
          for (const c of ['#257de0', '#f47230', '#00b894']) assert.ok(m.couleurs.includes(c), `${w} px : flux de couleur ${c}`);
        }
      }
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    }
    await t.test('légende et réglage « Couleurs »', async () => {
      const { page, contexte } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'ouvert', reducedMotion: 'reduce' });
      await page.goto(env.adresse + '?perimetre=pathologies');
      await page.waitForSelector('[data-noeud]');
      await page.locator('[data-bande="legende"]').click();
      assert.match(await page.locator('#hf-panneau-legende [data-legende="flux"]').textContent(), /grand poste/);
      await page.locator('[data-bande="legende"]').click();
      assert.equal((await page.locator('[data-filtre="flux"] .hf-filtre-valeur').textContent()).trim(), 'Grand poste', 'menu « Flux » : « Grand poste » par défaut');
      assert.equal(await page.locator('#hf-filtres .hf-filtre-menu').count(), 2, 'deux menus : pathologies et postes (version 0.91)');
      // version 0.80.0 : seul le titre des groupes a un niveau plus fin (sous-groupes)
      assert.equal(await page.locator('[data-bascule="fin"][role="button"]').count(), 1, 'groupes → sous-groupes');
      for (const cle of ['off', 'dest']) assert.equal(await page.locator(`[data-bascule="${cle}"][role="button"]`).count(), 0, 'grands postes et postes : titres simples');
      await contexte.close();
    });
  } finally {
    await env.fermer();
  }
});
