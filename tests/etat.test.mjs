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
    activeFin: 'menages', activeOff: 'mk', activeGroup: 'agg_revenus', entite: 'mk', panneau: 'tableau', isoler: true, intermediaires: true, comparer: 2021,
  };
  const q = ecrireEtat(e, modele);
  assert.match(q, /annee=2023/);
  assert.match(q, /detail=fin%2Cdest|detail=fin,dest/);
  assert.deepEqual(lireEtat('?' + q, modele), e);
  // colonnes détaillées (version 0.70.0 : titres-bascules) ; « fin3 » d'une version de travail se lit comme « fin »
  // « off2 » (troisième cran de la version 0.80.0 ; un seul cran depuis la 0.81) se lit comme « off »
  assert.deepEqual(lireEtat('?detail=fin3,off2', modele).detail, { fin: true, off: true, dest: false });
  assert.equal(ecrireEtat(lireEtat('?detail=fin3,off2', modele), modele), 'detail=fin%2Coff');
  // filtres à tout niveau ; anciennes adresses : famille de destinations, profession
  assert.equal(lireEtat('?destination=salaires', modele).activeGroup, 'agg_salaires');
  assert.equal(lireEtat('?destination=sal_ide', modele).activeGroup, 'sal_ide');
  assert.equal(lireEtat('?profession=medecins', modele).activeOff, 'agg_med');
  assert.equal(lireEtat('?profession=kines', modele).activeOff, 'mk');
  assert.equal(ecrireEtat(lireEtat('?profession=kines', modele), modele), 'offreur=mk');
  assert.equal(lireEtat('?financeur=amo_rg_maladie', modele).activeFin, 'amo_rg_maladie');
  assert.equal(lireEtat('?offreur=spec_orl', modele).activeOff, 'spec_orl');
  // la fiche n'est plus une fenêtre (0.22.0) : « panneau=fiche » des anciens liens est ignoré, jamais écrit
  assert.equal(lireEtat('?entite=mk&panneau=fiche', modele).panneau, null);
  assert.equal(ecrireEtat({ ...DEF, entite: 'mk', panneau: 'fiche' }, modele), 'entite=mk');
  // intermédiaires : dans un zoom seulement, en CSBM
  assert.equal(ecrireEtat({ ...DEF, entite: 'mk', intermediaires: true }, modele), 'entite=mk');
  assert.equal(lireEtat('?entite=mk&isoler=1&intermediaires=1&perimetre=dcsi', modele).intermediaires, false);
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
  // « panneau=parcours » : fenêtre de choix des parcours (version 0.56.0 ; elle ouvrait « Explorer » auparavant)
  assert.equal(lireEtat('?panneau=parcours', modele, ids).panneau, 'parcours');
  assert.equal(ecrireEtat(lireEtat('?panneau=parcours', modele, ids), modele), 'panneau=parcours');
  assert.equal(ecrireEtat(lireEtat('?demo=3', modele, ids), modele), 'parcours=demo&etape=3');
});

test('valeurs invalides : chaque réglage retombe sur sa valeur par défaut, sans erreur', () => {
  const e = lireEtat('?annee=1999&perimetre=pib&detail=x,off&couleurs=rose&style=%E2%80%A6&financeur=etats&destination=loisirs&offreur=centrales&profession=astronautes&entite=%3Cscript%3E&panneau=fiche&isoler=1&comparer=2025&parcours=inconnu&etape=-3', modele);
  assert.deepEqual(e, { ...DEF, detail: { fin: false, off: true, dest: false } });
  assert.deepEqual(lireEtat('?%%%&&==', modele), DEF);
  assert.deepEqual(lireEtat('?annee=2023&comparer=2023', modele).comparer, null, 'comparer une année à elle-même : ignoré');
});

test('entités : tous les nœuds de toutes les vues et les périmètres', () => {
  for (const id of ['secu', 'mg', 'agg_med', 'grossistes', 'sal_ide', 'agg_salaires', 'ij', 'perimetre.ondam']) {
    assert.equal(lireEtat('entite=' + encodeURIComponent(id), modele).entite, id, id);
  }
  // « amo » n'est plus affiché nulle part (version 0.31.2) : son financeur du diagramme
  assert.equal(lireEtat('entite=amo&detail=fin', modele).entite, 'secu');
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
  for (const q of ['entite=ch&detailler=1', 'entite=mk&isoler=1&detailler=1', 'entite=ch&isoler=1&detailler=1&perimetre=ondam', 'detailler=1']) {
    assert.equal(lire(q).detailler, false, q);
  }
  assert.equal(ecrireEtat({ ...DEF, entite: 'ch', detailler: true }, modele), 'entite=ch', 'pas de « detailler » sans isolement');
  // un zoom décompose toujours le bloc qui le peut (0.22.0), quelle que soit la valeur lue
  for (const q of ['entite=ch&isoler=1', 'entite=ch&isoler=1&detailler=oui']) assert.equal(lire(q).detailler, true, q);
  // famille : détaillée par type
  assert.equal(lire('entite=agg_es_pub&isoler=1&detailler=1').detailler, true);
  // membre de niveau 2 : n'existe que dans la vue isolée, sauf une catégorie
  // affichée dans la vue détaillée (version 0.31.2 : CLCC)
  assert.deepEqual(lire('entite=clcc'), { ...DEF, entite: 'clcc' });
  assert.deepEqual(lire('entite=ch_moins_20&panneau=fiche'), { ...DEF, entite: 'ch_moins_20', isoler: true });
  assert.equal(lire('entite=clcc&perimetre=ondam').entite, 'espic', 'en ONDAM, un membre renvoie à son offreur');
  // anciens identifiants : le membre de niveau 2 qui reprend l'organisme (l'AP-HP depuis la version 0.10.0), sinon l'offreur qui les absorbe
  assert.deepEqual(lire('entite=aphp'), { ...DEF, entite: 'chu_aphp', isoler: true });
  assert.deepEqual(lire('entite=aphp&isoler=1&panneau=fiche'), { ...DEF, entite: 'chu_aphp', isoler: true });
  assert.deepEqual(lire('entite=autres_pub&isoler=1'), { ...DEF, entite: 'ch', isoler: true, detailler: true });
  // identifiant inconnu : vue par défaut
  assert.deepEqual(lire('entite=inconnu&isoler=1&detailler=1'), DEF);
  assert.deepEqual(lire('entite=autres.inconnu&isoler=1'), DEF);
});

test('ancien identifiant sans membre de niveau 2 : il renvoie à l’offreur qui l’absorbe', async () => {
  const { donnees } = await chargerTout();
  const d = structuredClone(donnees);
  // l'AP-HP n'est plus un membre du groupe « CHU et CHR » (jeu fictif, mécanisme seulement)
  d.consommation.detail_offreurs.find(x => x.offreur === 'chu_chr').membres = [];
  const M = creerModele(d);
  const D = etatParDefaut(M);
  assert.deepEqual(lireEtat('entite=aphp', M), { ...D, entite: 'chu_chr' });
  assert.deepEqual(lireEtat('entite=chu_chr&isoler=1&detailler=1', M), { ...D, entite: 'chu_chr', isoler: true });
});

// Version 0.83 : réglages des cartes et page « Carte de l'offre de soins » dans l'adresse.
test('adresse : réglages de la carte affichée (« carte=… ») et page des cartes (« cartes=… »)', async () => {
  const { lireEtat, ecrireEtat, lireChoixCarte, ecrireChoixCarte } = await import('../src/etat.js');
  const { modele } = await chargerTout();
  assert.deepEqual(lireChoixCarte('indicateur-effectif.mode-ensemble.territoire-2A.debut-2013.inconnu-x.mode-<b>'), { indicateur: 'effectif', mode: 'ensemble', territoire: '2A', debut: 2013 });
  assert.equal(ecrireChoixCarte({ territoire: '13', indicateur: 'effectif', survol: 'x' }), 'indicateur-effectif.territoire-13');
  const e = lireEtat('panneau=info-professions&rubrique=cartographie&carte=indicateur-effectif.territoire-13', modele);
  assert.deepEqual(e.carteProfessions, { indicateur: 'effectif', territoire: '13' });
  assert.match(ecrireEtat(e, modele), /carte=indicateur-effectif\.territoire-13/);
  // une autre rubrique : pas de carte, le paramètre est ignoré
  assert.equal(lireEtat('panneau=info-professions&rubrique=definition&carte=indicateur-effectif', modele).carteProfessions, null);
  const p = lireEtat('cartes=etablissements&carte=indicateur-capacites.detail-activite', modele);
  assert.equal(p.cartes, 'etablissements'); assert.deepEqual(p.carteEtablissements, { indicateur: 'capacites', detail: 'activite' });
  assert.equal(ecrireEtat(p, modele), 'cartes=etablissements&carte=indicateur-capacites.detail-activite');
  assert.equal(lireEtat('cartes=autre', modele).cartes, null);
});
