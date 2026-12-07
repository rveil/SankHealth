// Navigation par zoom (version 0.21.0) : sélection, zoom et sa décomposition,
// remontée, adresse (src/navigation.js, src/etat.js) ; transition et panneau
// dans un vrai navigateur (Playwright + Chromium, si disponibles).

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout } from './aides.mjs';
import { lireEtat, ecrireEtat, etatParDefaut, detaillable } from '../src/etat.js';
import {
  decompositions, decompositionParDefaut, modesProposes, etatModes, etatSelection, etatZoom, etatRemonter, etatNiveauSuperieur, etatOuverture,
  zoomUtile, blocSelectionne, idFiche, cheminDe, etatDecomposition, VUE_ENSEMBLE,
} from '../src/navigation.js';
import { grapheDeLaVue } from '../src/vue.js';
import { SAUT, demarrer, ouvrir, dessinAJour } from './navigateur.mjs';

const { modele: M } = await chargerTout();
const D = etatParDefaut(M);
const avec = changes => ({ ...D, ...changes });
const allerRetour = q => ecrireEtat(lireEtat(q, M), M);

test('décompositions proposées : composantes d’office, sinon aucune ; modes sur demande seulement', () => {
  assert.deepEqual(decompositions(M, 'agg_es_pub', 'csbm'), ['aucune', 'composantes']);
  assert.deepEqual(decompositions(M, 'chu_chr', 'csbm'), ['aucune', 'composantes']);
  assert.deepEqual(decompositions(M, 'chu_chr', 'ondam'), ['aucune'], 'pas de niveau 2 en ONDAM');
  assert.equal(decompositionParDefaut(M, 'chu_chr', 'csbm'), 'composantes');
  assert.equal(decompositionParDefaut(M, 'agg_pharma', 'csbm'), 'aucune', 'pharmacies : pas de composantes, pas de modes d’office');
  // bouton « Par mode de rémunération » : offreurs qui ont des modes, même sans composantes
  assert.equal(modesProposes(M, 'agg_pharma', 'csbm'), true);
  assert.equal(modesProposes(M, 'chu_chr', 'csbm'), true);
  assert.equal(modesProposes(M, 'chu_chr', 'ondam'), false);
  assert.equal(modesProposes(M, 'chu_aphp', 'csbm'), false, 'membre de niveau 2');
  assert.equal(modesProposes(M, 'agg_es_pub', 'csbm'), false, 'famille de plusieurs offreurs');
  assert.deepEqual(etatModes(M, D, 'agg_pharma'), { entite: 'agg_pharma', isoler: true, selection: null, detailler: false, modes: true });
  const parMode = avec({ entite: 'chu_chr', isoler: true, modes: true });
  assert.deepEqual(etatModes(M, parMode, 'chu_chr'), { selection: null, detailler: true, modes: false }, 'second clic : décomposition par défaut');
  assert.deepEqual(etatModes(M, avec({ entite: 'mode.mg.structures', isoler: true, modes: true }), 'mode.mg.structures'), { entite: 'mg', isoler: true, selection: null, detailler: true, modes: false });
  assert.deepEqual(decompositions(M, 'chu_aphp', 'csbm'), ['aucune'], 'membre de niveau 2');
  assert.deepEqual(decompositions(M, 'mode.mg.structures', 'csbm'), ['aucune'], 'mode');
  assert.deepEqual(decompositions(M, 'menages', 'csbm'), ['aucune'], 'financeur simple');
  assert.deepEqual(decompositions(M, 'agg_salaires', 'csbm'), ['aucune'], 'destination');
  // financeur composé : composantes en CSBM seulement (la colonne des financeurs n'est détaillée qu'en CSBM)
  assert.deepEqual(decompositions(M, 'secu', 'csbm'), ['aucune', 'composantes']);
  assert.equal(detaillable(M, 'secu', 'dcsi'), false);
});

test('sélection, zoom, sélection dans le zoom, zoom sur un niveau plus fin', () => {
  let e = avec(etatSelection(D, 'agg_es_pub'));
  assert.equal(blocSelectionne(e), 'agg_es_pub');
  assert.equal(ecrireEtat(e, M), 'entite=agg_es_pub');
  e = { ...e, ...etatZoom(M, e, 'agg_es_pub') };
  assert.equal(ecrireEtat(e, M), 'entite=agg_es_pub&isoler=1&detailler=1');
  assert.equal(blocSelectionne(e), null, 'zoom sans sélection intérieure');
  assert.equal(idFiche(e), 'agg_es_pub');
  e = { ...e, ...etatSelection(e, 'chu_chr') };
  assert.equal(ecrireEtat(e, M), 'entite=agg_es_pub&isoler=1&detailler=1&selection=chu_chr');
  assert.equal(idFiche(e), 'chu_chr');
  assert.deepEqual(etatSelection(e, 'agg_es_pub'), { selection: null }, 'le bloc zoomé n’est pas une sélection intérieure');
  e = { ...e, ...etatZoom(M, e, 'chu_chr') };
  assert.equal(ecrireEtat(e, M), 'entite=chu_chr&isoler=1&detailler=1');
  const g = grapheDeLaVue(M, e).graphe;
  assert.ok(g.nodes.chu_aphp, 'les organismes des CHU et CHR apparaissent');
  // zoom sur un membre : ses flux seuls ; sur un mode : la colonne des modes de son offreur
  assert.deepEqual(etatZoom(M, e, 'chu_aphp'), { entite: 'chu_aphp', isoler: true, selection: null, detailler: false, modes: false });
  assert.deepEqual(etatZoom(M, e, 'mode.chu_chr.migac'), { entite: 'mode.chu_chr.migac', isoler: true, selection: null, detailler: false, modes: true });
  assert.deepEqual(etatDecomposition('composantes'), { detailler: true, modes: false, selection: null });
});

test('remonter : fil d’Ariane et Échap ; le niveau quitté reste sélectionné', () => {
  const membre = avec({ entite: 'ch_70_150', isoler: true });
  assert.deepEqual(cheminDe(M, 'ch_70_150').map(c => c.id), ['agg_es_pub', 'ch', 'ch_70_150']);
  assert.deepEqual(etatNiveauSuperieur(M, membre), { entite: 'ch', isoler: true, detailler: true, modes: false, selection: 'ch_70_150' });
  assert.deepEqual(etatRemonter(M, membre, 'agg_es_pub'), { entite: 'agg_es_pub', isoler: true, detailler: true, modes: false, selection: 'ch' });
  // au sommet : la sélection du bloc, hors zoom
  assert.deepEqual(etatNiveauSuperieur(M, avec({ entite: 'agg_es_pub', isoler: true, detailler: true })), { entite: 'agg_es_pub', isoler: false, detailler: false, modes: false, selection: null });
  assert.equal(etatNiveauSuperieur(M, avec({ entite: 'agg_es_pub' })), null, 'hors zoom : rien à remonter');
  // un mode remonte à son offreur, par mode
  assert.deepEqual(etatNiveauSuperieur(M, avec({ entite: 'mode.mg.structures', isoler: true, modes: true })), { entite: 'mg', isoler: true, detailler: false, modes: true, selection: 'mode.mg.structures' });
  // un financeur détaillé remonte au financeur composé, décomposé
  assert.deepEqual(etatNiveauSuperieur(M, avec({ entite: 'amo', isoler: true })), { entite: 'secu', isoler: true, detailler: true, modes: false, selection: 'amo' });
  // une destination remonte à sa famille, en flux seuls : la destination n'y est pas un bloc
  const dest = M.DESTINATIONS.find(d => cheminDe(M, d.id).length > 1);
  const r = etatNiveauSuperieur(M, avec({ entite: dest.id, isoler: true }));
  assert.equal(r.selection, null);
  assert.equal(r.detailler, false);
  assert.deepEqual(VUE_ENSEMBLE, { entite: null, isoler: false, detailler: false, modes: false, selection: null });
});

test('ouvrir une entité (« Explorer », liens des fiches) : sa fiche dans le panneau', () => {
  assert.deepEqual(etatOuverture(M, 'agg_pharma'), { entite: 'agg_pharma', isoler: false, detailler: false, modes: false, selection: null, panneau: 'fiche' });
  assert.deepEqual(etatOuverture(M, 'chu_aphp'), { entite: 'chu_chr', isoler: true, detailler: true, modes: false, selection: 'chu_aphp', panneau: 'fiche' });
  assert.deepEqual(etatOuverture(M, 'mode.mg.structures'), { entite: 'mg', isoler: true, detailler: false, modes: true, selection: 'mode.mg.structures', panneau: 'fiche' });
});

test('zoom utile : pas pour le bloc déjà zoomé, ni pour l’unique financeur de l’ONDAM, ni hors du diagramme', () => {
  const csbm = grapheDeLaVue(M, D).graphe;
  assert.equal(zoomUtile(M, D, csbm, 'menages'), true, 'un financeur simple : ses flux seuls');
  assert.equal(zoomUtile(M, D, csbm, 'agg_salaires'), true, 'une destination : ses flux seuls');
  assert.equal(zoomUtile(M, D, csbm, 'org.mutuelles'), false, 'un organisme n’est pas un bloc');
  const ondam = avec({ perimetre: 'ondam' });
  const g = grapheDeLaVue(M, ondam).graphe;
  const financeurs = Object.values(g.nodes).filter(n => n.col === 0);
  if (financeurs.length === 1) assert.equal(zoomUtile(M, ondam, g, financeurs[0].id), false, 'un financeur qui porte tous les flux');
  const zoome = avec({ entite: 'agg_es_pub', isoler: true, detailler: true });
  assert.equal(zoomUtile(M, zoome, grapheDeLaVue(M, zoome).graphe, 'agg_es_pub'), false);
  assert.equal(zoomUtile(M, zoome, grapheDeLaVue(M, zoome).graphe, 'chu_chr'), true);
});

test('zoom sur un financeur composé : ses composantes, dont la somme égale le financeur', () => {
  for (const annee of Object.keys(M.YEARS)) {
    const base = grapheDeLaVue(M, avec({ year: +annee, entite: 'secu' })).base;
    const v = grapheDeLaVue(M, avec({ year: +annee, entite: 'secu', isoler: true, detailler: true }));
    assert.equal(v.base.nodes.secu, undefined, annee);
    const somme = ['amo', 'etat'].reduce((s, id) => s + (v.base.nodes[id] ? v.base.nodes[id].value : 0), 0);
    assert.ok(Math.abs(somme - base.nodes.secu.value) < 1e-9, `${annee} : ${somme} contre ${base.nodes.secu.value}`);
    assert.ok(Math.abs(v.entite.value - base.nodes.secu.value) < 1e-9, `${annee} : montant du bandeau`);
  }
});

test('adresse : sélection et zoom ont chacun la leur ; anciens liens valides ; valeurs invalides ignorées', () => {
  assert.equal(allerRetour('entite=agg_pharma&panneau=fiche'), 'entite=agg_pharma&panneau=fiche');
  assert.equal(allerRetour('entite=chu_chr&isoler=1&detailler=1&selection=chu_aphp&panneau=fiche'), 'entite=chu_chr&isoler=1&detailler=1&selection=chu_aphp&panneau=fiche');
  assert.equal(allerRetour('entite=chu_chr&selection=chu_aphp'), 'entite=chu_chr', 'hors zoom, pas de sélection intérieure');
  assert.equal(allerRetour('entite=chu_chr&isoler=1&selection=chu_chr'), 'entite=chu_chr&isoler=1', 'le bloc zoomé n’est pas sa propre sélection');
  assert.equal(allerRetour('entite=chu_chr&isoler=1&selection=%3Cb%3E'), 'entite=chu_chr&isoler=1');
  assert.equal(allerRetour('entite=secu&isoler=1&detailler=1'), 'entite=secu&isoler=1&detailler=1');
  assert.equal(allerRetour('entite=secu&isoler=1&detailler=1&perimetre=dcsi'), 'perimetre=dcsi&entite=secu&isoler=1');
  // liens des versions précédentes
  assert.equal(allerRetour('entite=ch&isoler=1&detailler=1'), 'entite=ch&isoler=1&detailler=1');
  assert.equal(allerRetour('entite=clcc'), 'entite=clcc&isoler=1');
  assert.equal(allerRetour('entite=mode.mg.structures'), 'entite=mode.mg.structures&isoler=1&modes=1');
});

test('navigateur : transition de zoom (décorative, brève, supprimée en mouvement réduit), panneau à 1280 × 720', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [reducedMotion, attendue] of [['no-preference', true], ['reduce', false]]) {
      await t.test(`mouvement ${reducedMotion}`, async () => {
        const { page, contexte, journal } = await ouvrir(env, { viewport: { width: 1280, height: 720 }, volet: 'replie', reducedMotion });
        // relève l'apparition du calque de transition et ses propriétés
        await page.evaluate(() => {
          window.__calques = [];
          new MutationObserver(ms => ms.forEach(m => m.addedNodes.forEach(n => {
            if (n.classList && n.classList.contains('hf-transition')) {
              window.__calques.push({ t: performance.now(), pe: getComputedStyle(n).pointerEvents, masque: n.getAttribute('aria-hidden'), noeuds: n.querySelectorAll('[data-noeud]').length, textes: n.querySelectorAll('text').length });
            }
          }))).observe(document.body, { childList: true, subtree: true });
        });
        await page.locator('[data-noeud="agg_es_pub"]').click();
        await dessinAJour(page);
        await page.locator('[data-noeud="agg_es_pub"]').click();
        await page.waitForSelector('[data-noeud="chu_chr"]');
        const calques = await page.evaluate(() => window.__calques);
        assert.equal(calques.length > 0, attendue, JSON.stringify(calques));
        if (attendue) {
          assert.deepEqual(calques.map(c => [c.pe, c.masque, c.noeuds, c.textes]), [['none', 'true', 0, 0]], 'calque décoratif, sans nœud ni texte');
          await page.waitForFunction(() => !document.querySelector('.hf-transition'), null, { timeout: 2000 });
        }
        assert.equal(await page.locator('.hf-diagramme svg').count(), 1);
        // le panneau tient dans l'écran, à droite du diagramme, sans défilement de la page
        await page.locator('.hf-panneau').waitFor();
        const [d, f] = [await page.locator('.hf-diagramme').boundingBox(), await page.locator('.hf-panneau').boundingBox()];
        assert.ok(f.x >= d.x + d.width - 0.5 && f.y + f.height <= 720 + 0.5, JSON.stringify([d, f]));
        assert.deepEqual(journal.erreurs, []);
        await contexte.close();
      });
    }
  } finally {
    await env.fermer();
  }
});
