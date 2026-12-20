// Repères hors champ du lot 0.79 (contenus non affichés, docs/contenus-non-affiches.md) :
// produit data/reperes.json.
//
//   - prescriptions : montants prescrits par les médecins libéraux, par poste
//     (data.ameli, jeu « prescriptions », base de remboursement), pour les blocs
//     des médecins (fiches, onglet Détail) ; repère hors champ, non additif au
//     diagramme (la dépense prescrite est comptée chez l'exécutant) ;
//   - champs et encarts de ces éléments (règle de l'audit des champs,
//     src/champs.js), à valider.
// Valeurs reprises sans modification des extraits de sources/ ; une somme de
// lignes publiées est « calculé ».
//
// Usage : node outils/importer-reperes.mjs [--ecrire] (sans option : contrôle seul).

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { versTexte } from './json.mjs';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const SORTIE = 'data/reperes.json';
export const DATE_CONTROLE = '2026-12-20';
const lire = f => fs.readFileSync(path.join(RACINE, f), 'utf8');
const csv = f => { const [t, ...l] = lire(f).trim().split('\n').map(x => x.split(';')); return l.map(x => Object.fromEntries(t.map((c, i) => [c, x[i]]))); };
const enr = (valeurs, unite, statut, source, reference, extra = {}) => ({ valeurs, unite, annee: Math.max(...Object.keys(valeurs).map(Number)), statut, source, reference, date_controle: DATE_CONTROLE, ...extra });
const arrondi = v => Math.round(v * 1e6) / 1e6;

// ---- Prescriptions des médecins libéraux (data.ameli) ----
const PRESC = 'sources/data-ameli/extraits/prescriptions-france-2021-2025.csv';
export const POSTES = { 1: 'médicaments', 2: 'dispositifs médicaux (liste des produits et prestations)', 3: 'biologie', 4: 'soins infirmiers', 5: 'kinésithérapie', 6: 'transports des malades', 7: 'indemnités journalières', 8: 'autres', total: 'total' };
// bloc du site → catégories de professionnels du jeu (plusieurs : somme, statut calculé)
export const CORRESPONDANCES = {
  agg_med: ['Ensemble des médecins'],
  mg: ['Médecins généralistes (hors médecins à expertise particulière - MEP)', 'Médecins généralistes à expertise particulière (MEP)'],
  ms: ['Ensemble des médecins spécialistes (hors généralistes)'],
  spec_ophtalmologie: ['Ophtalmologues'], spec_orl: ['Oto-rhino-laryngologistes'], spec_anesthesie: ['Anesthésistes-réanimateurs'],
  spec_cardiologie: ['Cardiologues'], spec_dermatologie: ['Dermatologues'], spec_gynecologie: ['Gynécologues médicaux et obstétriciens'],
  spec_pediatrie: ['Pédiatres'], spec_psychiatrie: ['Psychiatres'], spec_radiotherapie: ['Radiothérapeutes'],
  imagerie: ['Radiologues', 'Médecins nucléaires'],
};
function prescriptions() {
  const lignes = csv(PRESC);
  const par_bloc = {};
  for (const [id, cats] of Object.entries(CORRESPONDANCES)) {
    par_bloc[id] = { categories: cats, postes: {} };
    for (const p of Object.keys(POSTES)) {
      const v = {};
      for (const a of ['2021', '2022', '2023', '2024', '2025']) {
        const xs = cats.map(c => lignes.find(l => l.annee === a && l.profession_sante === c && l.poste_prescription === p));
        if (xs.some(x => !x)) throw new Error(`prescriptions : ${id} ${p} ${a} absent`);
        v[a] = arrondi(xs.reduce((t, x) => t + Number(x.montant_total_prescription), 0) / 1e9);
      }
      par_bloc[id].postes[p] = enr(v, 'Md€', cats.length > 1 ? 'calcule' : 'officiel', 'ameli_prescriptions',
        `Assurance Maladie, data.ameli.fr, jeu « prescriptions », France entière, ${cats.map(c => `« ${c} »`).join(' + ')}, poste « ${p === 'total' ? 'total postes de prescriptions' : POSTES[p]} », montant total prescrit en base de remboursement (extrait ${PRESC})`,
        cats.length > 1 ? { methode: 'Somme des catégories de professionnels publiées.' } : {});
    }
  }
  return { postes: POSTES, par_bloc };
}

// ---- Champs et encarts des éléments de ce fichier (règle de l'audit des champs) ----
const c = (population, activite, etablissements = null, territoire = 'france_entiere', temps = 'annee') => ({ population, activite, etablissements, territoire, temps });
export const CHAMPS = {
  // dépense prescrite par les médecins libéraux et exécutée par d'autres professionnels, en base de remboursement ;
  // France entière : métropole et cinq DROM, Mayotte comprise (fiche du jeu ; docs/recherche/data-ameli.md), hors COM
  ameli_prescriptions: c('prescriptions_des_medecins_liberaux', 'prescriptions_executees_base_remboursement'),
};
const E = (textes, dimensions) => ({ textes, dimensions: { defaut: dimensions }, a_valider: true });
export const ENCARTS = {
  prescriptions: E({
    defaut: 'repère hors champ : dépense prescrite par ces médecins et exécutée par d’autres (pharmacies, infirmiers, kinésithérapeutes, laboratoires, transporteurs…), en base de remboursement ; hors indemnités journalières, elle est déjà comptée dans les blocs de ces exécutants ; elle ne s’ajoute pas au montant de ce bloc.',
    // DCSi et ONDAM : les indemnités journalières y forment un bloc
    dcsi: 'repère hors champ : dépense prescrite par ces médecins et exécutée par d’autres (pharmacies, infirmiers, kinésithérapeutes, laboratoires, transporteurs…), en base de remboursement ; elle est déjà comptée dans les blocs de ces exécutants et, pour les indemnités journalières, dans le leur ; elle ne s’ajoute pas au montant de ce bloc.',
    ondam: 'repère hors champ : dépense prescrite par ces médecins et exécutée par d’autres (pharmacies, infirmiers, kinésithérapeutes, laboratoires, transporteurs…), en base de remboursement ; elle est déjà comptée dans les blocs de ces exécutants et, pour les indemnités journalières, dans le leur ; elle ne s’ajoute pas au montant de ce bloc.',
  }, ['population', 'activite']),
};
export const ELEMENTS_DETAIL = { prescriptions: { '*': { declaration: 'ameli_prescriptions', encart: 'prescriptions' } } };

export function construire() {
  return {
    description: 'Repères hors champ du lot 0.79 (outils/importer-reperes.mjs, docs/contenus-non-affiches.md) : prescriptions des médecins libéraux par poste (data.ameli) ; champs et encarts de ces éléments (règle de l’audit des champs).',
    a_valider: true,
    prescriptions: prescriptions(),
    champs: CHAMPS,
    encarts: ENCARTS,
    elements_detail: ELEMENTS_DETAIL,
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  const texte = versTexte(construire());
  if (process.argv.includes('--ecrire')) { fs.writeFileSync(path.join(RACINE, SORTIE), texte); console.log(SORTIE, 'écrit'); }
  else console.log(SORTIE, fs.existsSync(path.join(RACINE, SORTIE)) && lire(SORTIE) === texte ? 'à jour' : 'à réécrire (--ecrire)');
}
