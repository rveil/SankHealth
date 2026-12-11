// Décomposition prix et volume des postes de la DREES (version 0.42.0).
//
// Source : jeu « Les comptes de la santé - Partage volume/prix »
// (comptes_de_la_sante_partage_volume_prix) de data.drees, édition 2026 des
// comptes de la santé, dont l'extrait 2021-2025 (tous postes, valeurs
// inchangées) est conservé dans sources/drees/cns_partage_volume_prix-2021-2025.csv
// (voir sources/drees/LISEZMOI.md).
//
// Le jeu publie, pour une partie seulement des postes, sept séries : valeur
// (euros courants), taux de croissance de la valeur, du volume et du prix (en
// %), volume aux prix de l'année précédente, volumes chaînés et indice de prix
// chaîné (base 100 en 2010). Ce script reprend, pour les seuls postes qui
// correspondent à un nœud du diagramme (CORRESPONDANCES), la valeur, les trois
// taux et les deux indices. Rien n'est estimé : un nœud sans poste publié n'a
// pas de décomposition.
//
// Écrit « volume_prix » dans data/consommation.json (`--ecrire`) ; sans option,
// affiche les contrôles. tests/volume-prix.test.mjs refait la lecture de
// l'extrait et vérifie que les données servies lui sont égales.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { versTexte } from './json.mjs';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const EXTRAIT = 'sources/drees/cns_partage_volume_prix-2021-2025.csv';
export const SOURCE = 'drees_cns_volume_prix_2026';
export const DATE_CONTROLE = '2026-12-10';
export const ANNEES = [2021, 2022, 2023, 2024, 2025];

// Lien entre un poste de la DREES et les nœuds du diagramme dont il porte la
// décomposition. `champ` vaut « identique » quand le montant du nœud est celui
// du poste, chaque année (contrôlé par les tests) ; sinon `champ` dit pourquoi
// le nœud en est une part : la décomposition reste celle du poste, jamais
// reportée comme celle du nœud.
export const CORRESPONDANCES = [
  { poste: 'p00000', noeuds: ['perimetre.csbm'], champ: 'identique' },
  { poste: 'p31000', noeuds: ['pharmacies', 'agg_pharma'], champ: 'identique' },
  { poste: 'p12000', noeuds: ['cliniques', 'agg_es_priv'], champ: 'identique' },
  { poste: 'p32100', noeuds: ['opticiens'], champ: 'identique' },
  { poste: 'p32200', noeuds: ['audio'], champ: 'identique' },
  { poste: 'p32300', noeuds: ['distrib_dm'], champ: 'identique' },
  { poste: 'p22300', noeuds: ['transports', 'agg_transport'], champ: 'identique' },
  {
    poste: 'p11000', noeuds: ['agg_es_pub', 'chu_chr', 'ch', 'agg_espic', 'espic'],
    champ: 'Le poste de la DREES réunit les soins des hôpitaux publics et ceux des ESPIC ; ce nœud n’en est qu’une part, dont le partage est estimé (voir « Poids des hôpitaux publics »).',
  },
  { poste: 'p21411_p21110', noeuds: ['mg'], champ: 'Le poste de la DREES réunit l’exercice libéral et les centres de santé ; depuis la version 0.31.0, la part des centres de santé et des structures d’exercice coordonné est retirée de ce nœud.' },
  { poste: 'p21431_p21210', noeuds: ['ide'], champ: 'Le poste de la DREES réunit l’exercice libéral et les centres de santé ; depuis la version 0.31.0, la part des centres de santé et des structures d’exercice coordonné est retirée de ce nœud.' },
  { poste: 'p21432_p21220', noeuds: ['mk'], champ: 'Le poste de la DREES réunit l’exercice libéral et les centres de santé ; depuis la version 0.31.0, la part des centres de santé et des structures d’exercice coordonné est retirée de ce nœud.' },
  { poste: 'p21413_p21130', noeuds: ['sage_femmes'], champ: 'Le poste de la DREES réunit l’exercice libéral et les centres de santé ; depuis la version 0.31.0, la part des centres de santé et des structures d’exercice coordonné est retirée de ce nœud.' },
  { poste: 'p22100', noeuds: ['labos', 'agg_biologie'], champ: 'Le poste de la DREES comprend les analyses des centres de santé ; depuis la version 0.31.0, la part des centres de santé est retirée de ce nœud.' },
];

const md = euros => Math.round(euros / 1e3) / 1e6; // euros → Md€, au millier d'euros près
const taux = pc => Math.round(pc * 1e4) / 1e6; // % → fraction de 1, au 1/10 000 de point près

// Lit l'extrait : table[poste] = { libelle, niveau, [type]: { [annee]: nombre (unité de la source) } }.
export function lireExtrait(texte = fs.readFileSync(path.join(RACINE, EXTRAIT), 'utf8')) {
  const lignes = texte.replace(/^﻿/, '').trim().split('\n');
  const entete = lignes.shift().split(';');
  const col = nom => entete.indexOf(nom);
  const table = {};
  for (const ligne of lignes) {
    const c = ligne.split(';');
    const p = (table[c[col('poste')]] = table[c[col('poste')]] || { libelle: c[col('poste_lib')], niveau: Number(c[col('poste_niv')]) });
    (p[c[col('type')]] = p[c[col('type')]] || {})[c[col('annee')]] = Number(c[col('montant')]);
  }
  return table;
}

const reference = (poste, types) => `data.drees, jeu « Partage volume/prix » (comptes de la santé, édition 2026), poste ${poste}, ${types}, années 2021 à 2025.`;

// Enregistrement `par_annee` : cles = { clé: [type de la source, conversion] }.
function enregistrement(poste, p, cles, unite, types) {
  const par_annee = {};
  for (const a of ANNEES) {
    par_annee[String(a)] = {};
    for (const [cle, [type, convertir]] of Object.entries(cles)) {
      const v = p[type] && p[type][a];
      if (v == null) throw new Error(`${poste} ${type} ${a} absent de l'extrait`);
      par_annee[String(a)][cle] = convertir(v);
    }
  }
  return { par_annee, unite, annee: null, statut: 'officiel', source: SOURCE, reference: reference(poste, types), date_controle: DATE_CONTROLE };
}

// Bloc « volume_prix » de data/consommation.json.
export function construire(table = lireExtrait()) {
  const postes = [];
  for (const poste of [...new Set(CORRESPONDANCES.map(c => c.poste))]) {
    const p = table[poste];
    if (!p) throw new Error(`Poste ${poste} absent de l'extrait`);
    postes.push({
      poste, libelle: p.libelle,
      valeur: enregistrement(poste, p, { valeur: ['valeur', md] }, 'Md€', 'type « valeur »'),
      croissance: enregistrement(poste, p, { valeur: ['tc_val', taux], volume: ['tc_vol', taux], prix: ['tc_prix', taux] }, 'part', 'types « tc_val », « tc_vol » et « tc_prix » (en %)'),
      indices: enregistrement(poste, p, { volume: ['vol_ch', x => x], prix: ['i_prix', x => x] }, 'indice', 'types « vol_ch » (volumes chaînés) et « i_prix » (indice de prix chaîné, base 100 en 2010)'),
    });
  }
  return {
    description: 'Partage volume/prix de la DREES (édition 2026) : taux de croissance annuels de la valeur, du volume et du prix, et indices chaînés, pour les postes qui correspondent à un nœud du diagramme. « correspondances » relie chaque poste à ses nœuds ; « champ » vaut « identique » quand le montant du nœud est celui du poste, sinon dit en quoi le nœud n’en est qu’une part.',
    correspondances: CORRESPONDANCES.map(c => ({ ...c })),
    postes,
  };
}

function main() {
  const fichier = path.join(RACINE, 'data/consommation.json');
  const consommation = JSON.parse(fs.readFileSync(fichier, 'utf8'));
  const bloc = construire();
  for (const p of bloc.postes) {
    const c = p.croissance.par_annee, v = p.valeur.par_annee;
    for (const a of ANNEES.slice(1)) {
      const calc = v[a].valeur / v[a - 1].valeur - 1;
      const ecart = Math.abs(calc - c[a].valeur);
      if (ecart > 0.0006) console.log(`ATTENTION ${p.poste} ${a} : croissance de la valeur ${c[a].valeur} contre ${calc.toFixed(5)} (valeurs publiées)`);
    }
    console.log(p.poste.padEnd(15), p.libelle);
  }
  if (process.argv.includes('--ecrire')) {
    consommation.volume_prix = bloc;
    fs.writeFileSync(fichier, versTexte(consommation));
    console.log('data/consommation.json : volume_prix écrit (' + bloc.postes.length + ' postes).');
  }
}
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
