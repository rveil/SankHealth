// Navigation par zoom (versions 0.21.0 à 0.23.0) : sélection, zoom et ses
// composantes, remontée, colonnes optionnelles (modes, intermédiaires), bloc
// des filtres, croix de la fiche, adresse (src/navigation.js, src/etat.js) ;
// transition et panneau dans un vrai navigateur (Playwright + Chromium, si
// disponibles).

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout } from './aides.mjs';
import { lireEtat, ecrireEtat, etatParDefaut, detaillable } from '../src/etat.js';
import {
  aDesComposantes, modesProposes, etatModes, etatSelection, etatZoom, etatRemonter, etatClicVide, etatOuverture,
  zoomUtile, blocSelectionne, idFiche, cheminDe, VUE_ENSEMBLE, cibleModes, modesAffiches, intermediairesAffiches, etatIntermediaires,
  blocsDesFiltres, blocDesFiltres, etatFermeture, cibleIntermediaires, etatIntermediairesDe,
} from '../src/navigation.js';
import { grapheDeLaVue, intermediairesPossibles } from '../src/vue.js';
import { SAUT, demarrer, ouvrir, dessinAJour } from './navigateur.mjs';

const { modele: M } = await chargerTout();
const D = etatParDefaut(M);
const avec = changes => ({ ...D, ...changes });
const allerRetour = q => ecrireEtat(lireEtat(q, M), M);

test('composantes d’office au zoom ; modes par l’en-tête du diagramme seulement', () => {
  assert.equal(aDesComposantes(M, 'agg_es_pub', 'csbm'), true);
  assert.equal(aDesComposantes(M, 'chu_chr', 'csbm'), true);
  assert.equal(aDesComposantes(M, 'chu_chr', 'ondam'), false, 'pas de niveau 2 en ONDAM');
  assert.equal(aDesComposantes(M, 'agg_pharma', 'csbm'), false, 'pharmacies : pas de composantes');
  assert.equal(aDesComposantes(M, 'chu_aphp', 'csbm'), false, 'membre de niveau 2');
  assert.equal(aDesComposantes(M, 'mode.mg.fmt', 'csbm'), false, 'mode');
  assert.equal(aDesComposantes(M, 'menages', 'csbm'), false, 'financeur simple');
  // famille de destinations : ses destinations au zoom, en CSBM seulement ; une destination n'a pas de composantes
  assert.equal(aDesComposantes(M, 'agg_salaires', 'csbm'), true, 'famille de destinations');
  assert.equal(aDesComposantes(M, 'agg_salaires', 'ondam'), false, 'pas de destinations hors CSBM');
  assert.equal(aDesComposantes(M, 'sal_ide', 'csbm'), false, 'destination');
  // financeur composé : composantes en CSBM seulement (la colonne des financeurs n'est détaillée qu'en CSBM)
  assert.equal(aDesComposantes(M, 'secu', 'csbm'), true);
  assert.equal(detaillable(M, 'secu', 'dcsi'), false);
  assert.deepEqual(etatZoom(M, D, 'agg_pharma'), { entite: 'agg_pharma', isoler: true, selection: null, detailler: false, modes: false, intermediaires: false }, 'jamais de modes d’office');
  // modes : offreurs qui en ont, même sans composantes
  assert.equal(modesProposes(M, 'agg_pharma', 'csbm'), true);
  assert.equal(modesProposes(M, 'chu_chr', 'csbm'), true);
  assert.equal(modesProposes(M, 'chu_chr', 'ondam'), false);
  assert.equal(modesProposes(M, 'chu_aphp', 'csbm'), false, 'membre de niveau 2');
  assert.equal(modesProposes(M, 'agg_med', 'csbm'), false, 'famille de plusieurs offreurs');
  assert.equal(modesProposes(M, 'agg_es_pub', 'csbm'), true, 'hôpitaux publics : liste commune (version 0.90)');
  assert.deepEqual(etatModes(M, D, 'agg_pharma'), { entite: 'agg_pharma', isoler: true, selection: null, detailler: false, modes: true, intermediaires: false });
  const parMode = avec({ entite: 'chu_chr', isoler: true, modes: true });
  assert.deepEqual(etatModes(M, parMode, 'chu_chr'), { selection: null, detailler: true, modes: false }, 'à nouveau : retour aux composantes');
  assert.deepEqual(etatModes(M, avec({ entite: 'mode.mg.fmt', isoler: true, modes: true }), 'mode.mg.fmt'), { entite: 'mg', isoler: true, selection: null, detailler: true, modes: false });
});

test('en-tête « Modes de financement » : grisé sans offreur qui en a, actif sur la sélection ou le zoom, enfoncé quand ils sont affichés', () => {
  assert.equal(cibleModes(M, D), null, 'vue d’ensemble : grisé');
  assert.equal(cibleModes(M, avec({ entite: 'mg' })), 'mg', 'bloc sélectionné qui a des modes');
  assert.equal(cibleModes(M, avec({ entite: 'menages' })), null);
  assert.equal(cibleModes(M, avec({ entite: 'agg_es_pub', isoler: true, detailler: true, selection: 'chu_chr' })), 'chu_chr', 'sélection dans le zoom');
  assert.equal(cibleModes(M, avec({ entite: 'agg_es_pub', isoler: true, detailler: true })), 'agg_es_pub', 'bloc zoomé qui a une liste commune');
  assert.equal(cibleModes(M, avec({ entite: 'chu_chr', isoler: true, detailler: true })), 'chu_chr', 'bloc zoomé');
  assert.equal(cibleModes(M, avec({ entite: 'chu_chr', perimetre: 'ondam' })), null, 'pas en ONDAM');
  assert.equal(modesAffiches(avec({ entite: 'mg', isoler: true, modes: true })), true);
  assert.equal(modesAffiches(avec({ entite: 'mg', modes: true })), false, 'hors zoom');
});

test('en-tête « Intermédiaires » : masqués par défaut, proposés dans un zoom dont les flux passent par eux', () => {
  const sans = g => !Object.values(g.nodes).some(n => n.kind === 'interm');
  assert.ok(sans(grapheDeLaVue(M, D).graphe), 'vue d’ensemble : masqués');
  assert.equal(intermediairesPossibles(M, D), false, 'hors zoom : grisé');
  for (const id of ['agg_pharma', 'pharmacies', 'agg_es_pub', 'chu_chr']) {
    const z = avec(etatZoom(M, D, id));
    assert.equal(intermediairesPossibles(M, z), true, id);
    assert.ok(sans(grapheDeLaVue(M, z).graphe), id + ' : masqués avant le clic');
    const e = { ...z, ...etatIntermediaires(M, z) };
    assert.equal(e.intermediaires, true);
    assert.equal(intermediairesAffiches(M, e), true);
    assert.ok(!sans(grapheDeLaVue(M, e).graphe), id + ' : affichés après le clic');
    assert.match(ecrireEtat(e, M), /intermediaires=1/);
    assert.equal(etatIntermediaires(M, e).intermediaires, false, 'à nouveau : masqués');
  }
  assert.equal(intermediairesPossibles(M, avec(etatZoom(M, D, 'mg'))), false, 'médecins : sans intermédiaire');
  // un intermédiaire choisi (« Explorer ») : affichés d'office
  assert.equal(intermediairesAffiches(M, avec({ entite: 'grossistes' })), true);
  assert.ok(grapheDeLaVue(M, avec({ entite: 'grossistes' })).base.nodes.grossistes);
  // masqués : montants des offreurs et des destinations inchangés
  for (const annee of Object.keys(M.YEARS)) {
    const a = M.buildGraph(+annee, { perimetre: 'csbm' }), b = M.buildGraph(+annee, { perimetre: 'csbm', intermediaires: false });
    for (const id in b.nodes) assert.ok(Math.abs(a.nodes[id].value - b.nodes[id].value) < 1e-9, `${annee} ${id}`);
  }
  // quitter le zoom les masque
  assert.equal(VUE_ENSEMBLE.intermediaires, false);
  assert.equal(etatZoom(M, D, 'chu_chr').intermediaires, false);
});

test('en-tête « Intermédiaires » (0.23.0) : même logique que les modes, actif sur le bloc zoomé ou sélectionné dont les flux passent par eux', () => {
  assert.equal(cibleIntermediaires(M, D), null, 'vue d’ensemble : grisé');
  // hors zoom : le bloc sélectionné, s'il est concerné
  assert.equal(cibleIntermediaires(M, avec({ entite: 'agg_pharma' })), 'agg_pharma');
  assert.equal(cibleIntermediaires(M, avec({ entite: 'secu' })), 'secu', 'un financeur : son zoom passe par les pharmacies');
  assert.equal(cibleIntermediaires(M, avec({ entite: 'mg' })), null, 'médecins : sans intermédiaire');
  assert.equal(cibleIntermediaires(M, avec({ entite: 'grossistes' })), null, 'un intermédiaire : déjà affiché');
  assert.equal(cibleIntermediaires(M, avec({ entite: 'agg_pharma', perimetre: 'dcsi' })), null, 'CSBM seulement');
  // dans un zoom : le bloc zoomé d'abord, sinon la sélection intérieure
  assert.equal(cibleIntermediaires(M, avec({ entite: 'agg_es_pub', isoler: true, detailler: true, selection: 'secu' })), 'agg_es_pub');
  assert.equal(cibleIntermediaires(M, avec({ entite: 'mg', isoler: true, detailler: true, selection: 'secu' })), 'secu', 'zoom non concerné : la sélection');
  assert.equal(cibleIntermediaires(M, avec({ entite: 'mg', isoler: true, detailler: true, selection: 'secu' }), { nodes: {} }), null, 'sélection absente du dessin (organisme)');
  // bloc sélectionné : zoom sur lui avec ses intermédiaires ; bloc zoomé : bascule sur place
  assert.deepEqual(etatIntermediairesDe(M, avec({ entite: 'agg_pharma' }), 'agg_pharma'), { entite: 'agg_pharma', isoler: true, selection: null, detailler: false, modes: false, intermediaires: true });
  const z = avec({ entite: 'agg_pharma', isoler: true, modes: true });
  assert.deepEqual(etatIntermediairesDe(M, z, 'agg_pharma'), { intermediaires: true }, 'sur place : les modes restent');
  assert.deepEqual(etatIntermediairesDe(M, { ...z, intermediaires: true }, 'agg_pharma'), { intermediaires: false });
  assert.equal(etatIntermediairesDe(M, avec({ entite: 'mg', isoler: true, selection: 'secu' }), 'secu').entite, 'secu');
});

test('filtres : le bloc filtré est sélectionné ; la croix de la fiche quitte la sélection ou retire le filtre', () => {
  assert.deepEqual(blocsDesFiltres(M, avec({ activeFin: 'amc', activeGroup: 'agg_salaires', activeOff: 'agg_med' })), { fin: 'amc', off: 'agg_med', dest: 'agg_salaires' });
  assert.equal(blocsDesFiltres(M, avec({ activeOff: 'mk' })).off, 'mk');
  assert.deepEqual(blocsDesFiltres(M, avec({ activeFin: 'amc', activeGroup: 'agg_salaires', perimetre: 'ondam' })), { fin: null, off: null, dest: null }, 'filtres sans objet en ONDAM');
  const deux = avec({ activeFin: 'amc', activeOff: 'mk' });
  assert.deepEqual(blocDesFiltres(M, deux), { cle: 'fin', id: 'amc' }, 'sans dernier filtre : financeur d’abord');
  assert.deepEqual(blocDesFiltres(M, deux, 'off'), { cle: 'off', id: 'mk' }, 'le dernier filtre choisi l’emporte');
  assert.equal(blocDesFiltres(M, D), null);
  // croix de la fiche
  assert.deepEqual(etatFermeture(avec({ entite: 'mg' })), VUE_ENSEMBLE);
  assert.deepEqual(etatFermeture(avec({ entite: 'chu_chr', isoler: true, detailler: true, selection: 'chu_aphp' })), VUE_ENSEMBLE, 'dans un zoom : la croix ne garde ni zoom ni sélection');
  assert.deepEqual(etatFermeture(avec({ entite: 'chu_chr', isoler: true, detailler: true })), VUE_ENSEMBLE, 'zoom sans sélection : retour à la vue d’ensemble');
  assert.deepEqual(etatFermeture(deux, { cle: 'fin', id: 'amc' }), { activeFin: null }, 'bloc d’un filtre : le filtre est retiré');
  assert.equal(etatFermeture(D), null);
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
  assert.deepEqual(etatZoom(M, e, 'chu_aphp'), { entite: 'chu_aphp', isoler: true, selection: null, detailler: false, modes: false, intermediaires: false });
  assert.deepEqual(etatZoom(M, e, 'mode.chu_chr.migac'), { entite: 'mode.chu_chr.migac', isoler: true, selection: null, detailler: false, modes: true, intermediaires: false });
});

test('remonter : fil d’Ariane (niveau quitté sélectionné) ; clic dans le vide et Échap (un cran, fiche du niveau au-dessus)', () => {
  const membre = avec({ entite: 'ch_70_150', isoler: true });
  assert.deepEqual(cheminDe(M, 'ch_70_150').map(c => c.id), ['agg_es_pub', 'ch', 'ch_70_150']);
  assert.deepEqual(etatRemonter(M, membre, 'agg_es_pub'), { entite: 'agg_es_pub', isoler: true, detailler: true, modes: false, selection: 'ch' });
  // clic dans le vide, bloc sélectionné dans le zoom : il est désélectionné, le zoom est gardé
  assert.deepEqual(etatClicVide(M, avec({ entite: 'ch', isoler: true, detailler: true, selection: 'ch_70_150' })), { selection: null });
  // fiche du bloc zoomé : dézoom d'un niveau, avec la fiche du niveau au-dessus (rien n'est sélectionné)
  assert.deepEqual(etatClicVide(M, membre), { entite: 'ch', isoler: true, detailler: true, modes: false, intermediaires: false, selection: null });
  // version 0.80.0 : la famille d'offreurs, cran au-dessus du bloc ; au sommet, la vue d'ensemble
  assert.deepEqual(etatClicVide(M, avec({ entite: 'agg_es_pub', isoler: true, detailler: true })), { entite: 'fam_etablissements', isoler: true, modes: false, detailler: true, intermediaires: false, selection: null });
  assert.deepEqual(etatClicVide(M, avec({ entite: 'fam_etablissements', isoler: true, detailler: true })), VUE_ENSEMBLE);
  // hors zoom : la fiche se ferme ; rien de sélectionné, rien à remonter
  assert.deepEqual(etatClicVide(M, avec({ entite: 'agg_es_pub' })), VUE_ENSEMBLE);
  assert.equal(etatClicVide(M, avec({})), null, 'rien de sélectionné : aucun changement');
  // un mode remonte à son offreur, par mode
  assert.deepEqual(etatClicVide(M, avec({ entite: 'mode.mg.fmt', isoler: true, modes: true })), { entite: 'mg', isoler: true, detailler: false, modes: true, intermediaires: false, selection: null });
  // un financeur détaillé remonte au financeur composé, décomposé
  assert.deepEqual(etatClicVide(M, avec({ entite: 'amo', isoler: true })), { entite: 'secu', isoler: true, detailler: true, modes: false, intermediaires: false, selection: null });
  // une destination remonte à sa famille, décomposée en ses destinations
  const dest = M.DESTINATIONS.find(d => cheminDe(M, d.id).length > 1);
  const r = etatClicVide(M, avec({ entite: dest.id, isoler: true }));
  assert.equal(r.entite, M.AGG_DEST.find(a => a.group === dest.group).id);
  assert.equal(r.selection, null);
  assert.equal(r.detailler, true);
  // fil d'Ariane : la famille zoomée, la destination quittée sélectionnée
  assert.deepEqual(cheminDe(M, 'impots_production').map(c => c.id), ['agg_prelev', 'impots_production']);
  assert.deepEqual(etatRemonter(M, avec({ entite: 'impots_production', isoler: true }), 'agg_prelev'), { entite: 'agg_prelev', isoler: true, detailler: true, modes: false, selection: 'impots_production' });
  assert.deepEqual(VUE_ENSEMBLE, { entite: null, isoler: false, detailler: false, modes: false, secteurs: false, intermediaires: false, selection: null });
});

test('croix de la fiche : toujours la vue d’ensemble ; le filtre n’est retiré que sans bloc choisi', () => {
  for (const e of [avec({ entite: 'agg_es_pub' }), avec({ entite: 'agg_es_pub', isoler: true, detailler: true }), avec({ entite: 'ch', isoler: true, detailler: true, selection: 'ch_70_150' })]) {
    assert.deepEqual(etatFermeture(e), VUE_ENSEMBLE);
    assert.deepEqual(etatFermeture(e, { cle: 'fin', id: 'secu' }), VUE_ENSEMBLE, 'un bloc est choisi : le filtre reste');
  }
  assert.equal(etatFermeture(avec({})), null);
  assert.deepEqual(etatFermeture(avec({}), { cle: 'fin', id: 'secu' }), { activeFin: null });
});

test('ouvrir une entité (« Explorer », liens des fiches) : elle est sélectionnée, la fenêtre se ferme', () => {
  assert.deepEqual(etatOuverture(M, 'agg_pharma'), { entite: 'agg_pharma', isoler: false, detailler: false, modes: false, intermediaires: false, selection: null, panneau: null });
  assert.deepEqual(etatOuverture(M, 'chu_aphp'), { entite: 'chu_chr', isoler: true, detailler: true, modes: false, intermediaires: false, selection: 'chu_aphp', panneau: null });
  assert.deepEqual(etatOuverture(M, 'mode.mg.fmt'), { entite: 'mg', isoler: true, detailler: false, modes: true, intermediaires: false, selection: 'mode.mg.fmt', panneau: null });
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
    // depuis la version 0.29.0 : groupes de régimes et État (la Sécurité sociale n'est plus un niveau)
    assert.equal(v.base.nodes.amo, undefined, annee);
    const somme = ['amo_rg', 'amo_msa', 'amo_rs', 'etat'].reduce((s, id) => s + (v.base.nodes[id] ? v.base.nodes[id].value : 0), 0);
    assert.ok(Math.abs(somme - base.nodes.secu.value) < 1e-9, `${annee} : ${somme} contre ${base.nodes.secu.value}`);
    assert.ok(Math.abs(v.entite.value - base.nodes.secu.value) < 1e-9, `${annee} : montant du bandeau`);
  }
});

test('adresse : sélection et zoom ont chacun la leur ; anciens liens valides ; valeurs invalides ignorées', () => {
  assert.equal(allerRetour('entite=agg_pharma&panneau=fiche'), 'entite=agg_pharma', 'la fiche suit la sélection (0.22.0)');
  assert.equal(allerRetour('entite=chu_chr&isoler=1&detailler=1&selection=chu_aphp&panneau=fiche'), 'entite=chu_chr&isoler=1&detailler=1&selection=chu_aphp');
  assert.equal(allerRetour('entite=agg_pharma&isoler=1&intermediaires=1'), 'entite=agg_pharma&isoler=1&intermediaires=1');
  assert.equal(allerRetour('entite=agg_pharma&intermediaires=1'), 'entite=agg_pharma', 'hors zoom : sans objet');
  assert.equal(allerRetour('entite=chu_chr&selection=chu_aphp'), 'entite=chu_chr', 'hors zoom, pas de sélection intérieure');
  assert.equal(allerRetour('entite=chu_chr&isoler=1&selection=chu_chr'), 'entite=chu_chr&isoler=1&detailler=1', 'le bloc zoomé n’est pas sa propre sélection');
  assert.equal(allerRetour('entite=chu_chr&isoler=1&selection=%3Cb%3E'), 'entite=chu_chr&isoler=1&detailler=1');
  assert.equal(allerRetour('entite=secu&isoler=1&detailler=1'), 'entite=secu&isoler=1&detailler=1');
  assert.equal(allerRetour('entite=secu&isoler=1&detailler=1&perimetre=dcsi'), 'perimetre=dcsi&entite=secu&isoler=1');
  // liens des versions précédentes
  assert.equal(allerRetour('entite=ch&isoler=1&detailler=1'), 'entite=ch&isoler=1&detailler=1');
  assert.equal(allerRetour('entite=ch&isoler=1'), 'entite=ch&isoler=1&detailler=1', 'un zoom décompose toujours (0.22.0)');
  assert.equal(allerRetour('entite=clcc'), 'entite=clcc', 'catégorie de la vue détaillée (0.31.2)');
  assert.equal(allerRetour('entite=ch_moins_20'), 'entite=ch_moins_20&isoler=1');
  assert.equal(allerRetour('entite=mode.mg.fmt'), 'entite=mode.mg.fmt&isoler=1&modes=1');
  assert.equal(allerRetour('entite=mode.mg.structures'), 'entite=agg_exercice_coordonne', 'ancien mode des structures territoriales (0.30.0)');
});

test('navigateur : transition de zoom (décorative, brève, supprimée en mouvement réduit), fondu enchaîné sans changement de niveau, panneau à 1280 × 720', { skip: SAUT, timeout: 120000 }, async t => {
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
        // au cran des dix blocs (version 0.80.0)
        await page.locator('[data-bascule="off"][role="button"]').click();
        await page.locator('[data-noeud="agg_es_pub"]').waitFor();
        await page.evaluate(() => { window.__calques = []; });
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
        // en-tête « Intermédiaires » du bloc zoomé : même niveau de zoom, fondu
        // enchaîné (le dessin précédent s'efface sur place, textes compris)
        await page.evaluate(() => { window.__calques = []; });
        await page.locator('[data-entete="intermediaires"]').click();
        await page.waitForSelector('[data-noeud="centrales"]');
        const fondus = await page.evaluate(() => window.__calques);
        assert.equal(fondus.length > 0, attendue, JSON.stringify(fondus));
        if (attendue) {
          assert.equal(fondus.length, 1);
          assert.ok(fondus[0].textes > 0 && fondus[0].noeuds === 0 && fondus[0].pe === 'none', JSON.stringify(fondus));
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
