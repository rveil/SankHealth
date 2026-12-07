// Lot 3 — état dans l'adresse : lecture, écriture, valeurs invalides.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout } from './aides.mjs';
import { lireEtat, ecrireEtat, etatParDefaut } from '../src/etat.js';
import { creerModele } from '../src/modele.js';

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

// Niveaux de détail des offreurs (src/niveaux.js) : « detailler », membres de
// niveau 2, anciens identifiants (version 0.8.0).
test('niveaux de détail : detailler, membres, anciens liens, valeurs invalides', () => {
  const lire = q => lireEtat(q, modele);
  // aller-retour d'une vue isolée et détaillée
  const e = { ...DEF, entite: 'ch', isoler: true, detailler: true };
  assert.equal(ecrireEtat(e, modele), 'entite=ch&isoler=1&detailler=1');
  assert.deepEqual(lire('?' + ecrireEtat(e, modele)), e);
  // « detailler » sans isolement, sur une entité sans détail, ou en ONDAM : ignoré
  for (const q of ['entite=ch&detailler=1', 'entite=mk&isoler=1&detailler=1', 'entite=ch&isoler=1&detailler=1&perimetre=ondam', 'detailler=1', 'entite=ch&isoler=1&detailler=oui']) {
    assert.equal(lire(q).detailler, false, q);
  }
  assert.equal(ecrireEtat({ ...DEF, entite: 'ch', detailler: true }, modele), 'entite=ch', 'pas de « detailler » sans isolement');
  // famille : détaillée par type
  assert.equal(lire('entite=agg_es_pub&isoler=1&detailler=1').detailler, true);
  // membre de niveau 2 : n'existe que dans la vue isolée
  assert.deepEqual(lire('entite=clcc'), { ...DEF, entite: 'clcc', isoler: true });
  assert.deepEqual(lire('entite=ch_moins_20&panneau=fiche'), { ...DEF, entite: 'ch_moins_20', isoler: true, panneau: 'fiche' });
  assert.equal(lire('entite=clcc&perimetre=ondam').entite, 'espic', 'en ONDAM, un membre renvoie à son offreur');
  // anciens identifiants : l'offreur qui les absorbe
  assert.deepEqual(lire('entite=aphp'), { ...DEF, entite: 'chu_chr' });
  assert.deepEqual(lire('entite=aphp&isoler=1&panneau=fiche'), { ...DEF, entite: 'chu_chr', isoler: true, panneau: 'fiche' });
  assert.deepEqual(lire('entite=autres_pub&isoler=1'), { ...DEF, entite: 'ch', isoler: true });
  // identifiant inconnu : vue par défaut
  assert.deepEqual(lire('entite=inconnu&isoler=1&detailler=1'), DEF);
  assert.deepEqual(lire('entite=autres.inconnu&isoler=1'), DEF);
});

test('ancien identifiant repris par un membre de niveau 2 : il ouvre ce membre', async () => {
  const { donnees } = await chargerTout();
  const d = structuredClone(donnees);
  // membre et part fictifs (mécanisme seulement)
  d.consommation.detail_offreurs.find(x => x.offreur === 'chu_chr').membres.push({ id: 'chu_aphp', libelle: 'AP-HP', organisme: 'aphp' });
  d.organismes.organismes.find(x => x.id === 'aphp').parts = [{ valeur: 0.25, unite: 'part', annee: 2022, statut: 'officiel', source: 'atih_cf_2022', reference: 'fictif', date_controle: null }];
  const M = creerModele(d);
  const D = etatParDefaut(M);
  assert.deepEqual(lireEtat('entite=aphp', M), { ...D, entite: 'chu_aphp', isoler: true });
  assert.deepEqual(lireEtat('entite=chu_chr&isoler=1&detailler=1', M), { ...D, entite: 'chu_chr', isoler: true, detailler: true });
});
