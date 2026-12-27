// Validité des données : forme des enregistrements chiffrés, statut, source
// connue du registre, intégrité des références entre fichiers.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout, lireJson } from './aides.mjs';
import { FICHIERS, listerEnregistrements, datesConsultation } from '../src/donnees.js';
import { STATUTS } from '../src/statut.js';

const { donnees } = await chargerTout();
const { sources: S, agregats: A, consommation: C, emploi: E, nomenclature: N, textes: T, site } = donnees;
const REGISTRE = S.sources;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

// Nombres admis hors enregistrement : rangs d'affichage et années.
const NOMBRES_LIBRES = new Set(['ordre', 'annee', 'annee_par_defaut', 'colonne']);

const enregistrements = FICHIERS.flatMap(f => listerEnregistrements(donnees[f], f));

test('les fichiers de données sont tous présents et décrits', () => {
  for (const f of FICHIERS) {
    assert.equal(typeof donnees[f], 'object', f);
    assert.equal(typeof donnees[f].description, 'string', `${f}.description`);
  }
});

test('chaque enregistrement chiffré porte valeur, unité, année, statut, source, référence et date de contrôle', () => {
  assert.ok(enregistrements.length > 80, `${enregistrements.length} enregistrements`);
  for (const { chemin, enr } of enregistrements) {
    const valeurs = 'valeur' in enr ? [enr.valeur] : 'valeurs' in enr ? Object.values(enr.valeurs)
      : 'par_annee' in enr ? Object.values(enr.par_annee).flatMap(o => Object.values(o)) : null;
    assert.ok(valeurs, `${chemin} : ni valeur, ni valeurs, ni série par année`);
    if (valeurs) for (const v of valeurs) assert.ok(typeof v === 'number' && Number.isFinite(v), `${chemin} : valeur non numérique`);
    assert.ok(typeof enr.unite === 'string' && enr.unite, `${chemin} : unité`);
    // série par année (par_annee) : annee vaut null, les clés de la série sont des années
    if ('par_annee' in enr) {
      assert.equal(enr.annee, null, `${chemin} : année d'une série par année`);
      for (const a of Object.keys(enr.par_annee)) assert.match(a, /^\d{4}$/, `${chemin} : année ${a}`);
    } else assert.ok(Number.isInteger(enr.annee), `${chemin} : année`);
    assert.ok(STATUTS.includes(enr.statut), `${chemin} : statut « ${enr.statut} »`);
    assert.ok(enr.source in REGISTRE, `${chemin} : source « ${enr.source} » absente du registre`);
    assert.equal(typeof enr.reference, 'string', `${chemin} : référence`);
    assert.ok('date_controle' in enr, `${chemin} : date de contrôle`);
    assert.ok(enr.date_controle === null || DATE.test(enr.date_controle), `${chemin} : date de contrôle mal formée`);
    if ('fourchette' in enr) {
      // [bas, haut] pour une valeur ; { clé: [bas, haut] } pour une série
      const bien = f => Array.isArray(f) && f.length === 2 && f.every(Number.isFinite) && f[0] <= f[1];
      if ('valeur' in enr) assert.ok(bien(enr.fourchette), `${chemin} : fourchette [bas, haut]`);
      else for (const [k, f] of Object.entries(enr.fourchette)) {
        assert.ok(k in enr.valeurs, `${chemin} : fourchette pour une clé absente (${k})`);
        assert.ok(bien(f), `${chemin}.${k} : fourchette [bas, haut]`);
      }
      assert.equal(enr.statut, 'estime', `${chemin} : une fourchette accompagne une estimation`);
    }
  }
});

test('un chiffre estimé documente sa méthode ou porte une note', () => {
  for (const { chemin, enr } of enregistrements) {
    if (enr.statut !== 'estime') continue;
    assert.ok((enr.methode || enr.note || '').length > 10, `${chemin} : méthode manquante`);
  }
});

test('un chiffre officiel renvoie à une source autre que le prototype', () => {
  for (const { chemin, enr } of enregistrements) {
    if (enr.statut === 'officiel') assert.notEqual(enr.source, 'prototype', chemin);
  }
});

test('un chiffre n’est marqué contrôlé que s’il a une source documentée, consultée à cette date (l’une de ses consultations)', () => {
  for (const { chemin, enr } of enregistrements) {
    if (enr.date_controle === null) continue;
    assert.notEqual(enr.source, 'prototype', chemin);
    assert.ok(enr.reference.length > 20, `${chemin} : référence précise attendue`);
    assert.ok(datesConsultation(REGISTRE[enr.source]).includes(enr.date_controle), `${chemin} : date de contrôle ${enr.date_controle} hors des consultations de la source`);
  }
});

test('les agrégats officiels sont contrôlés et référencés', () => {
  for (const [annee, a] of Object.entries(A.annees)) {
    for (const cle of ['csbm', 'dcsi', 'ondam', 'financement_csbm', 'financement_dcsi', 'ondam_sous_objectifs']) {
      assert.equal(a[cle].statut, 'officiel', `${annee}.${cle}`);
      assert.ok(a[cle].date_controle, `${annee}.${cle} : date de contrôle`);
    }
  }
});

test('un chiffre repris du prototype n’est pas marqué contrôlé ; un chiffre contrôlé a une référence précise', () => {
  for (const { chemin, enr } of enregistrements) {
    if (enr.source === 'prototype') assert.equal(enr.date_controle, null, chemin);
    if (enr.date_controle) assert.ok(enr.reference.length > 5, `${chemin} : référence manquante`);
  }
});

test('un chiffre calculé décrit sa règle', () => {
  for (const { chemin, enr } of enregistrements) {
    if (enr.statut === 'calcule') assert.ok((enr.methode || '').length > 10, `${chemin} : méthode manquante`);
  }
});

test('tout nombre figure dans un enregistrement, hors rangs d’affichage et années', () => {
  for (const f of FICHIERS) {
    (function parcourir(v, chemin, dansEnr) {
      if (typeof v === 'number') {
        const cle = chemin.split('.').pop();
        assert.ok(dansEnr || NOMBRES_LIBRES.has(cle), `${chemin} : nombre hors enregistrement`);
        return;
      }
      if (!v || typeof v !== 'object') return;
      const enr = dansEnr || (!Array.isArray(v) && 'statut' in v);
      for (const [k, x] of Object.entries(v)) parcourir(x, `${chemin}.${k}`, enr);
    })(donnees[f], f, false);
  }
});

test('registre des sources : libellé, organisme, adresse sûre', () => {
  for (const [id, s] of Object.entries(REGISTRE)) {
    assert.ok(s.libelle && s.organisme, id);
    // une source effectivement consultée renseigne son édition
    if (s.date_consultation) assert.ok(s.edition, `${id} : édition`);
    assert.ok(s.url === null || /^https:\/\/[^\s]+$/.test(s.url), `${id} : adresse ${s.url}`);
    assert.ok(s.date_consultation === null || DATE.test(s.date_consultation), `${id} : date de consultation`);
    // plusieurs consultations : liste croissante, sans doublon, dont la dernière est date_consultation
    if ('consultations' in s) {
      const c = s.consultations;
      assert.ok(Array.isArray(c) && c.length >= 2 && c.every(d => DATE.test(d)), `${id} : consultations`);
      assert.ok(c.every((d, i) => i === 0 || c[i - 1] < d), `${id} : consultations croissantes, sans doublon`);
      assert.equal(c[c.length - 1], s.date_consultation, `${id} : la dernière consultation est date_consultation`);
    }
  }
  // toute source citée existe
  const citees = new Set(enregistrements.map(e => e.enr.source));
  for (const groupe of Object.values(T.fiches)) for (const fiche of Object.values(groupe)) for (const s of fiche.sources || []) citees.add(s);
  for (const s of citees) assert.ok(s in REGISTRE, `source citée inconnue : ${s}`);
});

test('agrégats : chaque année porte CSBM, DCSi, ONDAM, sous-objectifs et financement', () => {
  assert.ok(String(A.annee_par_defaut) in A.annees);
  const detail = [...C.financeurs_detail.map(f => f.id), ...C.financeurs.filter(f => f.id !== 'secu').map(f => f.id)];
  for (const [annee, a] of Object.entries(A.annees)) {
    for (const cle of ['csbm', 'dcsi', 'ondam', 'financement_csbm', 'financement_dcsi', 'ondam_sous_objectifs', 'ij']) {
      assert.ok(a[cle], `${annee}.${cle}`);
      assert.equal(String(a[cle].annee), annee, `${annee}.${cle}.annee`);
    }
    for (const id of Object.keys(a.financement_dcsi.valeurs)) assert.ok(detail.includes(id), `${annee} financeur ${id}`);
    assert.deepEqual(Object.keys(a.financement_csbm.valeurs), ['amo', 'etat', 'amc', 'menages']);
  }
});

test('intégrité des références entre fichiers', () => {
  const ids = liste => new Set(liste.map(x => x.id));
  const categories = ids(N.categories), familles = ids(N.familles), destinations = ids(E.destinations);
  const offreurs = ids(C.offreurs), interm = ids(E.intermediaires), hors = ids(C.postes_hors_csbm);
  const regroupementsOff = ids(C.regroupements_offreurs), regroupementsDest = ids(E.regroupements_destinations);
  const perimetres = ids(N.perimetres), postesOndam = ids(C.ondam.postes);

  // identifiants uniques
  for (const [nom, liste] of Object.entries({ offreurs: C.offreurs, intermediaires: E.intermediaires, destinations: E.destinations, postes_hors_csbm: C.postes_hors_csbm })) {
    assert.equal(ids(liste).size, liste.length, `doublon dans ${nom}`);
  }
  assert.deepEqual([...perimetres].sort(), ['csbm', 'dcsi', 'etablissements', 'ondam', 'pathologies', 'professions']);

  for (const o of C.offreurs) {
    assert.ok(categories.has(o.categorie), `${o.id}.categorie`);
    assert.ok(regroupementsOff.has(o.regroupement), `${o.id}.regroupement`);
    assert.deepEqual(Object.keys(o.financement.par_annee).sort(), Object.keys(A.annees).sort(), `${o.id} : années`);
    for (const m of Object.values(o.financement.par_annee)) assert.deepEqual(Object.keys(m), ['amo', 'etat', 'amc', 'menages'], `${o.id}.financement`);
  }
  // financeurs : composantes connues, chaque financeur détaillé dans un seul financeur
  const composantes = C.financeurs.flatMap(f => f.composantes);
  assert.equal(new Set(composantes).size, composantes.length);
  for (const f of C.financeurs_detail) assert.ok(composantes.includes(f.id), `financeur détaillé ${f.id}`);
  for (const p of C.postes_hors_csbm) {
    assert.ok(categories.has(p.categorie), `${p.id}.categorie`);
    for (const per of p.perimetres) assert.ok(perimetres.has(per), `${p.id}.perimetres`);
    // un poste de la DCSi porte son financement ; un poste de l'ONDAM seul lit son montant dans les agrégats
    if (p.perimetres.includes('dcsi')) assert.ok(p.financement, `${p.id}.financement`);
    else assert.ok(p.montant_agregat && Object.values(A.annees).every(a => a[p.montant_agregat]), `${p.id}.montant_agregat`);
  }
  for (const r of C.regroupements_offreurs) assert.ok(categories.has(r.categorie), r.id);
  for (const i of E.intermediaires) assert.ok(categories.has(i.categorie), i.id);
  for (const d of E.destinations) assert.ok(familles.has(d.famille), `${d.id}.famille`);
  for (const d of E.regroupements_destinations) assert.ok(familles.has(d.famille), `${d.id}.famille`);
  for (const id of Object.keys(E.parts_importees.valeurs)) assert.ok(destinations.has(id) || regroupementsDest.has(id), `parts_importees.${id}`);
  for (const [nom, bloc] of Object.entries(E.blocs)) for (const id of Object.keys(bloc.valeurs)) assert.ok(destinations.has(id), `blocs.${nom}.${id}`);

  // profils : chaque offreur et intermédiaire en a exactement un ; cibles connues
  const couverts = E.profils.flatMap(p => p.applique_a);
  assert.equal(new Set(couverts).size, couverts.length, 'offreur couvert par deux profils');
  assert.deepEqual([...couverts].sort(), [...offreurs, ...interm].sort());
  const profils = ids(E.profils);
  assert.equal(profils.size, E.profils.length, 'doublon dans profils');
  for (const p of E.profils) for (const c of p.composantes) {
    assert.ok('statut' in c, `${p.id} : composante sans statut`);
    if (c.bloc) assert.ok(c.bloc in E.blocs, `${p.id} : bloc ${c.bloc}`);
    else if (c.profil) assert.ok(profils.has(c.profil) && c.profil !== p.id, `${p.id} : profil ${c.profil}`);
    else for (const id of Object.keys(c.valeurs)) assert.ok(destinations.has(id) || interm.has(id), `${p.id} : cible ${id}`);
  }

  // ONDAM
  for (const p of C.ondam.postes) {
    assert.ok(categories.has(p.categorie), `ondam.${p.id}.categorie`);
    if (p.assiette === 'regroupement') assert.ok(regroupementsOff.has(p.id), `ondam.${p.id}`);
    else if (p.assiette === 'poste_hors_csbm') assert.ok(hors.has(p.id), `ondam.${p.id}`);
    else assert.equal(p.assiette, 'sous_objectif', `ondam.${p.id}.assiette`);
  }
  const rattaches = C.ondam.sous_objectifs.flatMap(s => s.postes);
  assert.deepEqual([...rattaches].sort(), [...postesOndam].sort(), 'chaque poste ONDAM dans un seul sous-objectif');

  // professions, textes
  for (const p of N.professions) for (const id of p.offreurs) assert.ok(offreurs.has(id), `profession ${p.id} : ${id}`);
  for (const id of Object.keys(T.fiches.categories)) assert.ok(categories.has(id), `textes.fiches.categories.${id}`);
  for (const id of Object.keys(T.fiches.familles)) assert.ok(familles.has(id), `textes.fiches.familles.${id}`);
  for (const id of Object.keys(T.fiches.financeurs)) assert.ok([...C.financeurs, ...C.financeurs_detail].some(f => f.id === id), `textes.fiches.financeurs.${id}`);
  for (const e of N.noeuds_ecart) assert.ok(T.fiches.noeuds[e.id], `fiche du nœud ${e.id}`);
});

test('textes : fiche audioprothésistes, limites validées ; signature du pied de page', () => {
  const audio = T.fiches.categories.audio;
  assert.ok(audio && /audioproth/i.test(audio.texte), 'texte de la fiche audioprothésistes');
  assert.match(T.pied_de_page.signature, /Raphaël Veil/);
  // limites validées par l'auteur (version 0.30.0, docs/arbitrages.md), point « Niveaux des financeurs » compris
  assert.equal(T.limites.a_valider, undefined);
  assert.ok(T.limites.points.some(p => p.titre === 'Niveaux des financeurs'));
  assert.ok(T.limites.points.length >= 5);
  // puces facultatives d'un point (version 0.62.1) : tableau de chaînes non vides ; « Niveaux des financeurs » découpé en quatre
  for (const pt of T.limites.points) if ('puces' in pt) assert.ok(Array.isArray(pt.puces) && pt.puces.length && pt.puces.every(x => typeof x === 'string' && x.length > 20), `${pt.titre} : puces`);
  assert.equal(T.limites.points.find(p => p.titre === 'Niveaux des financeurs').puces.length, 4);
});

test('site : version et date de mise à jour', () => {
  assert.match(site.version, /^\d+\.\d+\.\d+$/);
  assert.match(site.mise_a_jour, DATE);
});

test('libellés : « et » plutôt que l’esperluette (version 0.50.0, relecture N3)', () => {
  const fautes = [];
  const parcourir = (o, chemin) => {
    if (typeof o === 'string') { if (/ & /.test(o)) fautes.push(`${chemin} : « ${o} »`); return; }
    if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) parcourir(v, `${chemin}.${k}`);
  };
  for (const f of ['consommation', 'nomenclature']) parcourir(lireJson(`data/${f}.json`), f);
  assert.deepEqual(fautes, []);
});
