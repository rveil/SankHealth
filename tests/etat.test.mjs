// Lot 3 — état dans l'adresse : lecture, écriture, valeurs invalides.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout } from './aides.mjs';
import { lireEtat, ecrireEtat, etatParDefaut } from '../src/etat.js';

const { modele } = await chargerTout();
const DEF = etatParDefaut(modele);

test('vue par défaut : adresse vide, et réciproquement', () => {
  assert.equal(ecrireEtat(DEF, modele), '');
  assert.deepEqual(lireEtat('', modele), DEF);
  assert.deepEqual(lireEtat(null, modele), DEF);
});

test('aller-retour de tous les réglages', () => {
  const e = {
    ...DEF, year: 2023, perimetre: 'csbm', detail: { fin: true, off: false, dest: true }, colorMode: 'aval', theme: 'editorial',
    activeFin: 'menages', activeGroup: 'revenus', profession: 'kines', entite: 'mk', panneau: 'fiche', isoler: true, comparer: 2021,
  };
  const q = ecrireEtat(e, modele);
  assert.match(q, /annee=2023/);
  assert.match(q, /detail=fin%2Cdest|detail=fin,dest/);
  assert.deepEqual(lireEtat('?' + q, modele), e);
  // démo et questions
  const p = { ...DEF, parcours: 'demo', etape: 2, panneau: 'explorer' };
  assert.deepEqual(lireEtat(ecrireEtat(p, modele), modele, ['demo']), p);
  const q2 = { ...DEF, parcours: 'reste-a-charge', etape: 0 };
  assert.deepEqual(lireEtat(ecrireEtat(q2, modele), modele, ['demo', 'reste-a-charge']), q2);
});

test('démo : raccourci « ?demo », anciens liens de parcours et de choix du parcours', () => {
  const ids = ['demo', 'reste-a-charge'];
  assert.deepEqual(lireEtat('?demo', modele, ids), { ...DEF, parcours: 'demo', etape: 0 });
  assert.deepEqual(lireEtat('?demo=3', modele, ids), { ...DEF, parcours: 'demo', etape: 2 });
  for (const ancien of ['decideur', 'professionnel', 'grand_public']) {
    assert.deepEqual(lireEtat(`?parcours=${ancien}&etape=4`, modele, ids), { ...DEF, parcours: 'demo', etape: 0 }, ancien);
  }
  assert.equal(lireEtat('?panneau=parcours', modele, ids).panneau, 'explorer');
  assert.equal(ecrireEtat(lireEtat('?demo=3', modele, ids), modele), 'parcours=demo&etape=3');
});

test('valeurs invalides : chaque réglage retombe sur sa valeur par défaut, sans erreur', () => {
  const e = lireEtat('?annee=1999&perimetre=pib&detail=x,off&couleurs=rose&style=%E2%80%A6&financeur=etat&destination=loisirs&profession=astronautes&entite=%3Cscript%3E&panneau=fiche&isoler=1&comparer=2025&parcours=inconnu&etape=-3', modele);
  assert.deepEqual(e, { ...DEF, detail: { fin: false, off: true, dest: false } });
  assert.deepEqual(lireEtat('?%%%&&==', modele), DEF);
  assert.deepEqual(lireEtat('?annee=2023&comparer=2023', modele).comparer, null, 'comparer une année à elle-même : ignoré');
});

test('entités : tous les nœuds de toutes les vues et les périmètres', () => {
  for (const id of ['secu', 'amo', 'mg', 'agg_med', 'grossistes', 'sal_ide', 'agg_salaires', 'ij', 'perimetre.ondam']) {
    assert.equal(lireEtat('entite=' + encodeURIComponent(id), modele).entite, id, id);
  }
});
