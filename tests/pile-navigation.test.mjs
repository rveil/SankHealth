// Pile de navigation (version 0.45.0) : le fil d'Ariane est une pile, chaque
// zoom et chaque sélection y ajoutent un cran ; « Retour » revient au cran
// précédent. Règles pures (src/pile-navigation.js) et règle du clic dans le
// vide (src/navigation.js), rejouées sur des parcours complets.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout } from './aides.mjs';
import { etatParDefaut } from '../src/etat.js';
import { etatSelection, etatZoom, etatClicVide, etatFermeture, etatRemonter, etatOuverture, VUE_ENSEMBLE } from '../src/navigation.js';
import { cran, memeCran, empiler, precedent, bascule, etatDuCran, TAILLE_MAX } from '../src/pile-navigation.js';

const { modele: M } = await chargerTout();
const D = etatParDefaut(M);

// Simule l'application : un état, sa pile, et les gestes qui la font évoluer.
function appli() {
  const a = {
    etat: { ...D }, pile: [],
    va(changes) { // nouvel état : la pile suit, comme componentWillUpdate
      const suivant = { ...a.etat, ...changes };
      a.pile = empiler(a.pile, cran(a.etat), cran(suivant));
      a.etat = suivant;
      return a;
    },
    clic: id => a.va(etatSelection(a.etat, id)),
    zoom: id => a.va(etatZoom(M, a.etat, id)),
    vide: () => { const e = etatClicVide(M, a.etat); return e ? a.va(e) : a; },
    croix: () => a.va(etatFermeture(a.etat) || {}),
    retour: () => { const c = precedent(a.pile); return c ? a.va(etatDuCran(c)) : a; },
    ariane: id => a.va(etatRemonter(M, a.etat, id)),
    ouvrir: id => a.va(etatOuverture(M, id)),
    // forme lisible du cran courant : « entité », « zoom entité », « zoom entité + sélection »
    vue: () => { const c = cran(a.etat); return !c.entite ? 'vue' : c.isoler ? 'zoom ' + c.entite + (c.selection ? ' + ' + c.selection : '') : c.entite; },
    pileLisible: () => a.pile.map(c => (!c.entite ? 'vue' : c.isoler ? 'zoom ' + c.entite + (c.selection ? ' + ' + c.selection : '') : c.entite)),
  };
  return a;
}

test('cran : champs de navigation normalisés ; année, périmètre et filtres n’en font pas partie', () => {
  assert.deepEqual(cran(D), { entite: null, isoler: false, detailler: false, modes: false, secteurs: false, intermediaires: false, selection: null });
  // une sélection intérieure n'existe que dans un zoom
  assert.equal(cran({ ...D, entite: 'mg', selection: 'x' }).selection, null);
  assert.ok(memeCran(cran({ ...D, year: 2021, activeFin: 'amc', perimetre: 'ondam' }), cran(D)));
  assert.ok(!memeCran(cran({ ...D, entite: 'mg' }), cran(D)));
});

test('un zoom et une sélection ajoutent chacun un cran ; « Retour » les défait un à un, zoom et fiche compris', () => {
  const a = appli();
  a.clic('agg_es_pub');
  assert.deepEqual(a.pileLisible(), ['vue']);
  a.zoom('agg_es_pub');
  assert.deepEqual(a.pileLisible(), ['vue', 'agg_es_pub']);
  a.clic('ch');
  assert.equal(a.vue(), 'zoom agg_es_pub + ch');
  assert.deepEqual(a.pileLisible(), ['vue', 'agg_es_pub', 'zoom agg_es_pub']);
  a.zoom('ch');
  assert.equal(a.vue(), 'zoom ch');
  assert.equal(a.pile.length, 4);
  a.retour();
  assert.equal(a.vue(), 'zoom agg_es_pub + ch', 'le zoom et la fiche sont restaurés');
  a.retour();
  assert.equal(a.vue(), 'zoom agg_es_pub');
  a.retour();
  assert.equal(a.vue(), 'agg_es_pub');
  a.retour();
  assert.equal(a.vue(), 'vue');
  assert.equal(precedent(a.pile), null, 'plus de cran précédent : pas de bouton « Retour »');
});

test('Retour ne change ni l’année, ni le périmètre, ni les filtres', () => {
  const a = appli();
  a.clic('agg_es_pub').zoom('agg_es_pub');
  a.etat = { ...a.etat, year: 2022, activeFin: 'amc', comparer: 2021 };
  a.retour();
  assert.equal(a.etat.year, 2022);
  assert.equal(a.etat.activeFin, 'amc');
  assert.equal(a.etat.comparer, 2021);
  assert.equal(a.vue(), 'agg_es_pub');
});

test('un clic sur un autre nœud bascule la sélection, sans empiler de cran inutile', () => {
  const a = appli();
  a.clic('agg_es_pub').clic('agg_pharma').clic('mg');
  assert.equal(a.vue(), 'mg');
  assert.deepEqual(a.pileLisible(), ['vue'], 'un seul cran : la vue d’ensemble');
  // dans un zoom aussi
  a.zoom('agg_es_pub');
  const avant = a.pile.length;
  a.clic('ch').clic('chu_chr');
  assert.equal(a.vue(), 'zoom agg_es_pub + chu_chr');
  assert.equal(a.pile.length, avant + 1, 'le zoom sans sélection, une seule fois');
  a.retour();
  assert.equal(a.vue(), 'zoom agg_es_pub');
});

test('clic dans le vide : un cran du fil d’Ariane à chaque fois', () => {
  const a = appli();
  a.clic('agg_es_pub').zoom('agg_es_pub').clic('ch').zoom('ch').clic('ch_70_150');
  assert.equal(a.vue(), 'zoom ch + ch_70_150');
  // le bloc sélectionné est désélectionné, sans dézoomer : on retombe sur la fiche du bloc zoomé
  a.vide();
  assert.equal(a.vue(), 'zoom ch');
  // fiche du bloc zoomé : dézoom d'un niveau, avec la fiche du niveau au-dessus
  a.vide();
  assert.equal(a.vue(), 'zoom agg_es_pub');
  // version 0.80.0 : la famille d'offreurs, cran du fil d'Ariane au-dessus du bloc
  a.vide();
  assert.equal(a.vue(), 'zoom fam_etablissements');
  // au sommet : la vue d'ensemble
  a.vide();
  assert.equal(a.vue(), 'vue');
  assert.equal(a.pile.length, 0);
  // plus rien à remonter : aucun changement
  assert.equal(etatClicVide(M, a.etat), null);
  // hors zoom : la fiche se ferme
  a.clic('mg').vide();
  assert.equal(a.vue(), 'vue');
});

test('clic dans le vide après une sélection hors zoom puis un zoom : on remonte par où l’on est descendu', () => {
  const a = appli();
  a.clic('agg_pharma').zoom('agg_pharma');
  // version 0.80.0 : un cran du fil d'Ariane, la famille, puis la vue d'ensemble
  a.vide();
  assert.equal(a.vue(), 'zoom fam_biens');
  a.vide();
  assert.equal(a.vue(), 'vue');
  assert.equal(a.pile.length, 0);
});

test('la croix : toujours la vue d’ensemble, la pile est vidée', () => {
  const a = appli();
  a.clic('agg_es_pub').zoom('agg_es_pub').clic('ch');
  a.croix();
  assert.equal(a.vue(), 'vue');
  assert.deepEqual(a.pile, []);
  assert.deepEqual(etatFermeture({ ...D, entite: 'mg' }), VUE_ENSEMBLE);
});

test('le fil d’Ariane est une pile : remonter à un niveau dépile jusqu’à lui', () => {
  const a = appli();
  a.clic('agg_es_pub').zoom('agg_es_pub').clic('ch').zoom('ch');
  a.ariane('agg_es_pub');
  assert.equal(a.vue(), 'zoom agg_es_pub + ch', 'niveau quitté sélectionné');
  assert.deepEqual(a.pileLisible(), ['vue', 'agg_es_pub', 'zoom agg_es_pub'], 'le zoom sur « ch » a quitté la pile');
});

test('ouverture depuis « Explorer » : un cran, que « Retour » défait', () => {
  const a = appli();
  a.clic('agg_es_pub');
  a.ouvrir('chu_aphp');
  assert.equal(a.vue(), 'zoom chu_chr + chu_aphp');
  a.retour();
  assert.equal(a.vue(), 'agg_es_pub');
});

test('les gestes ne font pas boucler la pile : mêmes crans, même pile ; taille bornée', () => {
  const a = appli();
  a.clic('mg');
  const pile = a.pile;
  a.va({ year: 2023 });
  assert.strictEqual(a.pile, pile, 'un autre réglage ne touche pas la pile');
  a.clic('mg');
  assert.strictEqual(a.pile, pile, 'même sélection : rien');
  const b = appli();
  for (let i = 0; i < TAILLE_MAX + 20; i++) b.clic('mg').zoom('mg').vide().vide();
  assert.ok(b.pile.length <= TAILLE_MAX);
  assert.ok(bascule(cran({ ...D, entite: 'mg' }), cran({ ...D, entite: 'agg_pharma' })));
  assert.ok(!bascule(cran(D), cran({ ...D, entite: 'mg' })));
});
