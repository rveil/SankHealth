// Outils communs aux tests : lecture des données sur disque, chargement du
// modèle d'origine dans un bac à sable.

import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { chargerDonnees } from '../src/donnees.js';
import { creerModele } from '../src/modele.js';

export const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

export function lireTexte(relatif) {
  return fs.readFileSync(path.join(RACINE, relatif), 'utf8');
}

export function lireJson(relatif) {
  return JSON.parse(fs.readFileSync(path.join(RACINE, relatif), 'utf8'));
}

export async function chargerTout() {
  const donnees = await chargerDonnees(nom => lireJson('data/' + nom));
  return { donnees, modele: creerModele(donnees) };
}

// Données de référence : copie figée, au lot 0, des fichiers lus par le modèle
// (valeurs du prototype d'origine). Le test de non-régression s'y appuie, pour
// que la correction des valeurs (lots 1 et 2) ne le fasse pas tomber.
export const FICHIERS_REFERENCE = ['agregats', 'consommation', 'emploi', 'nomenclature'];
export async function chargerReference() {
  const donnees = await chargerDonnees(nom => {
    const base = nom.replace(/\.json$/, '');
    return lireJson((FICHIERS_REFERENCE.includes(base) ? 'tests/reference/donnees/' : 'data/') + nom);
  });
  return { donnees, modele: creerModele(donnees) };
}

// Modèle et mise en page d'origine, extraits du fichier empaqueté au commit
// 3cdb023 (voir tests/reference/LISEZMOI.md).
export function chargerOrigine() {
  const ctx = { window: {} };
  vm.createContext(ctx);
  for (const f of ['modele-origine.js', 'mise-en-page-origine.js']) {
    vm.runInContext(fs.readFileSync(path.join(RACINE, 'tests/reference', f), 'utf8'), ctx, { filename: f });
  }
  return { HF_DATA: ctx.window.HF_DATA, HF_LAYOUT: ctx.window.HF_LAYOUT };
}

// Années des données servies (lues dans data/agregats.json) et de la copie de référence.
export const ANNEES = Object.keys(lireJson('data/agregats.json').annees).map(Number);
export const ANNEES_REFERENCE = Object.keys(lireJson('tests/reference/donnees/agregats.json').annees).map(Number);
export const PERIMETRES = ['csbm', 'ondam', 'dcsi'];
export const DETAILS = [];
for (const detailFin of [false, true]) for (const detailOff of [false, true]) for (const detailDest of [false, true]) DETAILS.push({ detailFin, detailOff, detailDest });

export function* combinaisons(annees = ANNEES, perimetres = PERIMETRES) {
  for (const annee of annees) for (const perimetre of perimetres) for (const d of DETAILS) yield { annee, opts: { perimetre, ...d } };
}

export const decrire = ({ annee, opts }) => `${annee} ${opts.perimetre} fin=${+opts.detailFin} off=${+opts.detailOff} dest=${+opts.detailDest}`;

// Textes des lectures guidées (parcours, questions) : aucun montant ni
// pourcentage écrit à la main. Les gabarits ({variable}) sont retirés, ainsi
// que les seuls termes qui comportent un chiffre sans être une valeur : les
// noms des secteurs conventionnels et la tarification à l'activité (T2A).
export const TERMES_CHIFFRES = /\bsecteurs? [12]\b|\bT2A\b/g;
export const sansGabarit = t => String(t).replace(/\{\w+\}/g, '').replace(TERMES_CHIFFRES, '');
