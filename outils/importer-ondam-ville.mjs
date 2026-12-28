#!/usr/bin/env node
// Soins de ville de l'ONDAM, ligne à ligne (version 0.93) : tableaux de détail de la Commission des comptes de la
// sécurité sociale, constats de 2022 à 2025 (extraits versés dans sources/ccss/). Le détail de 2021 n'est publié pour
// l'ensemble des régimes dans aucun rapport : il est calculé en ramenant le constat 2022 à 2021 avec le taux
// d'évolution publié de chaque ligne.
//
// Écrit data/consommation.json, « ondam.postes_publies » (par_annee, en milliards d'euros). Usage :
//   node outils/importer-ondam-ville.mjs            affiche les lignes et leur contrôle (somme et total publié)
//   node outils/importer-ondam-ville.mjs --ecrire   met à jour les données
//
// Regroupements, pour une même définition chaque année :
//   - honoraires médicaux et dentaires, rémunérations forfaitaires comprises (elles y sont en 2022 et en 2023) ;
//   - honoraires paramédicaux, et autres soins (podologues, psychologues, cures, télésurveillance), avec, en 2025, la
//     rémunération des vaccinations contre la Covid-19 (hors crise les années précédentes) ;
//   - médicaments : officine et rétrocession, nets des remises et de la clause de sauvegarde ;
//   - dispositifs médicaux ; hors prestations : cotisations prises en charge, nettes de la taxe sur les complémentaires.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const lire = f => fs.readFileSync(path.join(RACINE, 'sources/ccss', f), 'utf8');
const nombre = s => +s.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.');
const NOMBRE = '-?\\d{1,3}(?: \\d{3})*(?:,\\d+)?';

// valeurs d'une ligne de tableau : première occurrence du libellé, nombres séparés par au moins deux blancs
function ligne(texte, libelle) {
  const l = texte.split('\n').find(x => new RegExp('^\\s*(?:dt\\s+)?' + libelle, 'i').test(x) && new RegExp('\\s{2,}' + NOMBRE).test(x));
  if (!l) throw new Error(`ligne introuvable : ${libelle}`);
  const debut = l.search(new RegExp('\\s{2,}' + NOMBRE));
  return l.slice(debut).trim().split(/\s{2,}/).map(v => ({ v: nombre(v.replace('%', '')), pct: /%/.test(v) }));
}
const partie = (texte, titre) => { const i = texte.indexOf(titre); if (i < 0) throw new Error(`tableau introuvable : ${titre}`); return texte.slice(i); };

// Constats en millions d'euros, et taux d'évolution de 2022 (pour 2021).
export function lignesPubliees() {
  const r = {};
  // 2022 : rapport de mai 2023, tableau 3 (constat hors crise, taux d'évolution hors crise)
  const t22 = partie(lire('ccss-2023-05-ij-extrait.txt'), 'Tableau 3'), c22 = l => ligne(t22, l)[0].v, e22 = l => ligne(t22, l)[1].v;
  const L = { total: 'Total Soins de ville', hors: 'Hors prestations', med: 'Honoraires médicaux et dentaire', para: 'Honoraires paramédicaux', bio: 'Biologie médicale', tr: 'Transports', ij: 'IJ ', autres: 'Autres soins de ville', pds: 'Produits de santé', dm: 'Dispositifs médicaux bruts' };
  const brut = c => ({ total: c('total'), honoraires_medicaux: c('med'), honoraires_paramedicaux: c('para') + c('autres'), biologie: c('bio'), transports: c('tr'), medicaments: c('pds') - c('dm'), dispositifs: c('dm'), indemnites: c('ij'), hors_prestations: c('hors') });
  r[2022] = brut(k => c22(L[k]));
  r[2021] = brut(k => c22(L[k]) / (1 + e22(L[k]) / 100));
  // 2023 : rapport de mai 2024, tableau 3 (image transcrite : ccss-2024-05-p79.png)
  const t23 = Object.fromEntries(lire('ccss-2024-05-p79-transcription.csv').trim().split('\n').slice(1).map(l => l.split(';')).map(([k, v]) => [k, nombre(v)]));
  r[2023] = brut(k => ({ total: t23['Total Soins de ville'], hors: t23['Hors prestations'], med: t23['Honoraires médicaux et dentaire'], para: t23['Honoraires paramédicaux'], bio: t23['Biologie médicale'], tr: t23.Transports, ij: t23.IJ, autres: t23['Autres soins de ville (podologue, cures, ...)'], pds: t23['Produits de santé'], dm: t23['dt Dispositifs médicaux bruts'] })[k]);
  // 2024 : rapport de juin 2025, tableau 4 (constat hors crise)
  const t24 = partie(lire('ccss-2025-06-ij-extrait.txt'), 'Tableau 4 ●'), c24 = l => ligne(t24, l)[0].v;
  r[2024] = { total: c24('Soins de ville'), honoraires_medicaux: c24('Honoraires médicaux et dentaires') + c24('Rémunérations forfaitaires'), honoraires_paramedicaux: c24('Honoraires paramédicaux') + c24('Autres'), biologie: c24('Laboratoires'), transports: c24('Transports'),
    medicaments: c24('Produits de santé') - c24('dispositifs médicaux'), dispositifs: c24('dispositifs médicaux'), indemnites: c24('Indemnités journalières'), hors_prestations: c24('hors prestations') };
  // 2025 : rapport de mai 2026, tableau 3 (troisième colonne : constat comptable)
  const t25 = partie(lire('ccss-2026-05-remunerations-forfaitaires-extrait.txt'), 'Tableau 3 ●'), c25 = l => ligne(t25, l)[2].v;
  // la vaccination tient sur deux lignes : libellé, puis valeurs, puis « Covid »
  const vaccination = nombre(t25.split('\n')[t25.split('\n').findIndex(l => /Rémunération PS pour vaccination/.test(l)) + 1].trim().split(/\s{2,}/)[2]);
  r[2025] = { total: c25('Soins de ville'), honoraires_medicaux: c25('Honoraires médicaux et dentaires') + c25('Rémunérations forfaitaires'), honoraires_paramedicaux: c25('Honoraires paramédicaux') + c25('Autres') + vaccination, biologie: c25('Laboratoires'), transports: c25('Transports'),
    medicaments: c25('Médicaments super nets'), dispositifs: c25('Dispositifs médicaux nets'), indemnites: c25('Indemnités journalières'), hors_prestations: c25('hors prestations') };
  return r;
}

// Millions d'euros → milliards, au million près ; le total ne sert qu'au contrôle.
export function parAnnee(lignes = lignesPubliees()) {
  return Object.fromEntries(Object.entries(lignes).map(([a, { total, ...l }]) => [a, Object.fromEntries(Object.entries({ total, ...l }).map(([k, v]) => [k, Math.round(v) / 1000]))]));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const p = parAnnee();
  for (const [a, { total, ...l }] of Object.entries(p)) console.log(a, l, 'somme', Object.values(l).reduce((s, v) => s + v, 0).toFixed(3), 'total publié', total);
  if (process.argv.includes('--ecrire')) {
    const f = path.join(RACINE, 'data/consommation.json');
    const texte = fs.readFileSync(f, 'utf8'), bloc = /("postes_publies": \{[\s\S]*?"par_annee": )\{[\s\S]*?\n( *)\}/;
    if (!bloc.test(texte)) throw new Error('ondam.postes_publies absent de data/consommation.json');
    fs.writeFileSync(f, texte.replace(bloc, (m, debut, marge) => `${debut}{\n${Object.entries(p).map(([a, v]) => `${marge}  "${a}": ${JSON.stringify(v).replace(/:/g, ': ').replace(/,/g, ', ')}`).join(',\n')}\n${marge}}`));
    console.log('data/consommation.json mis à jour');
  }
}
