// Migration de la copie de référence (tests/reference/donnees) vers le schéma
// du lot 1, sans changer les valeurs effectives du prototype.
//
// Le modèle du lot 1 lit, pour chaque offreur et chaque année, des montants par
// financeur détaillé, et des sous-objectifs ONDAM par année. Pour que le modèle
// reproduise exactement le prototype sur cette copie, les montants migrés sont
// ceux que le modèle d'origine calculait :
//   - montant d'un offreur l'année a = montant_base × CSBM(a) / base_offreurs ;
//   - part « Assurance maladie + État » ventilée selon ventilation_secu ;
//   - sous-objectif ONDAM de l'année a = montant 2023 × ONDAM(a) / ONDAM(2023) ;
//   - assiette des indemnités journalières dans l'ONDAM = montant de base, sans
//     projection (comme dans l'original).
// Les postes hors CSBM reçoivent eux aussi des montants projetés, mais la vue
// DCSi n'est plus comparée à l'original (voir tests/non-regression.test.mjs).
//
// Exécuté une fois, sur la copie du lot 0 : node tests/reference/migrer-lot1.mjs

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { versTexte } from '../../outils/json.mjs';

const DOSSIER = path.join(path.dirname(fileURLToPath(import.meta.url)), 'donnees');
const lire = f => JSON.parse(fs.readFileSync(path.join(DOSSIER, f), 'utf8'));
const ecrire = (f, v) => fs.writeFileSync(path.join(DOSSIER, f), versTexte(v));

const A = lire('agregats.json'), C = lire('consommation.json');
if (!A.base_offreurs) throw new Error('Copie déjà migrée');
const BASE = A.base_offreurs.valeur, SPLIT = C.ventilation_secu.valeurs;
const ANNEES = Object.keys(A.annees);
const meta = { unite: 'Md€', annee: null, statut: 'estime', source: 'prototype', reference: '', date_controle: null,
  methode: 'Copie de référence (prototype d’origine) migrée au schéma du lot 1 : montant de base × CSBM de l’année / base des offreurs, réparti selon la clé de financement et la ventilation « Assurance maladie + État » du prototype.' };

function financement(o) {
  const par_annee = {};
  for (const a of ANNEES) {
    const full = o.montant_base.valeur * (A.annees[a].csbm.valeur / BASE);
    const [secu, amc, menages] = ['secu', 'amc', 'menages'].map(f => full * o.cle_financement.valeurs[f]);
    par_annee[a] = { amo: secu * SPLIT.amo, etat: secu * SPLIT.etat, coll: secu * SPLIT.coll, amc, menages };
  }
  return { par_annee, ...meta };
}

const ondam23 = C.ondam.sous_objectifs[0].montant.annee;
for (const a of ANNEES) {
  const y = A.annees[a];
  const oadj = y.ondam.valeur / A.annees[ondam23].ondam.valeur;
  y.ondam_sous_objectifs = {
    valeurs: Object.fromEntries(C.ondam.sous_objectifs.map(s => [s.id, s.montant.valeur * oadj])),
    unite: 'Md€', annee: +a, statut: 'estime', source: 'prototype', reference: '', date_controle: null,
    methode: 'Sous-objectifs 2023 du prototype × ONDAM de l’année / ONDAM 2023 (calcul du modèle d’origine).',
  };
  const ij = C.postes_hors_csbm.find(p => p.id === 'ij');
  y.ij = { valeur: ij.montant_base.valeur, unite: 'Md€', annee: +a, statut: 'estime', source: 'prototype', reference: '', date_controle: null,
    methode: 'Montant de base du prototype, sans projection (assiette de l’original).' };
}
delete A.base_offreurs;

C.financeurs = C.financeurs.map(f => ({ ...f, composantes: f.id === 'secu' ? ['amo', 'etat', 'coll'] : [f.id] }));
delete C.ventilation_secu;
C.offreurs = C.offreurs.map(({ montant_base, cle_financement, ...o }) => ({ ...o, financement: financement({ montant_base, cle_financement }) }));
C.postes_hors_csbm = C.postes_hors_csbm.map(({ montant_base, cle_financement, ...p }) => ({
  ...p, financement: financement({ montant_base, cle_financement }), ...(p.id === 'ij' ? { montant_agregat: 'ij' } : {}),
}));
C.ondam.financeur = { libelle: C.financeurs[0].libelle, court: C.financeurs[0].court };
C.ondam.assiette_financeurs = ['amo', 'etat', 'coll'];
C.ondam.sous_objectifs = C.ondam.sous_objectifs.map(({ montant, ...s }) => s);
C.description += ' — Copie migrée au schéma du lot 1 (tests/reference/migrer-lot1.mjs).';
A.description += ' — Copie migrée au schéma du lot 1 (tests/reference/migrer-lot1.mjs).';

ecrire('agregats.json', A);
ecrire('consommation.json', C);
console.log('Copie de référence migrée.');
