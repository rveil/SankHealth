// Repères des fiches des financeurs et des spécialistes (lot 0.79, point 4) :
// reste à charge après complémentaire par poste et dixième de niveau de vie
// (data/reperes.json, DREES), taxe de solidarité additionnelle et rapprochement
// des honoraires des spécialistes (data/organismes.json).

import { texteEncart, dimensionsEncart } from './encarts.js';

const encart = (donnees, cle, perimetre) => {
  const texte = texteEncart(donnees, cle, perimetre);
  return texte ? { texte, dimensions: dimensionsEncart(donnees, cle, perimetre) } : null;
};
const ensemble = (donnees, id) => ((donnees.organismes || {}).ensembles || []).find(e => e.id === id);

// Ordre d'affichage des postes : du plus fort au plus faible reste à charge moyen.
// { categories, postes: [{ id, libelle, valeurs }], total, annee, statut, source, reference, encart } ou null.
export function racParPoste(donnees, perimetre = 'csbm') {
  const R = (donnees.reperes || {}).rac_par_poste;
  if (!R || perimetre === 'organisme') return null;
  const postes = Object.entries(R.postes).filter(([id]) => id !== 'total').map(([id, p]) => ({ id, libelle: p.libelle, valeurs: p.valeurs }))
    .sort((a, b) => b.valeurs.ensemble - a.valeurs.ensemble);
  const t = R.postes.total;
  return { categories: R.categories, postes, total: t.valeurs, annee: t.annee, unite: t.unite, statut: t.statut, source: t.source, reference: t.reference, encart: encart(donnees, 'rac_par_poste', perimetre) };
}

// Taxe de solidarité additionnelle de l'année (sinon la dernière publiée avant) et de la première année publiée.
export function tsa(donnees, annee, perimetre = 'csbm') {
  const E = ensemble(donnees, 'complementaires');
  const liste = ((E && E.taxe_solidarite_additionnelle) || []).slice().sort((a, b) => a.annee - b.annee);
  const avant = liste.filter(x => x.annee <= annee);
  if (!avant.length || perimetre === 'organisme') return null;
  const x = avant[avant.length - 1];
  return { annee: x.annee, exacte: x.annee === annee, valeur: x.valeur, premiere: liste[0], statut: x.statut, source: x.source, reference: x.reference, encart: encart(donnees, 'tsa', perimetre) };
}

// Rapprochement des honoraires des spécialistes (Assurance Maladie / comptes de la santé), année publiée.
export const LIGNES_RAPPROCHEMENT = [
  { id: 'honoraires_specialistes', libelle: 'Honoraires des spécialistes libéraux (Assurance Maladie)' },
  { id: 'specialites_hors_champ', libelle: 'moins : radiologues, médecins nucléaires, pathologistes, stomatologues', signe: -1 },
  { id: 'honoraires_comparables', libelle: 'Honoraires comparables', sousTotal: true },
  { id: 'soins_cabinets_liberaux', libelle: 'Soins des spécialistes en cabinet libéral (DREES)' },
  { id: 'remunerations_en_clinique', libelle: 'plus : rémunérations des spécialistes en clinique (DREES)', signe: 1 },
  { id: 'drees_comparable', libelle: 'Comptes de la santé, même champ', sousTotal: true },
  { id: 'ecart', libelle: 'Écart (Assurance Maladie moins DREES)', sousTotal: true },
];
export function rapprochementSpecialistes(donnees, id, perimetre) {
  if (id !== 'ms' || perimetre === 'organisme') return null;
  const E = ensemble(donnees, 'medecins_specialistes');
  const r = E && E.rapprochement_assurance_maladie;
  if (!r) return null;
  return {
    annee: r.annee, statut: r.statut, methode: r.methode, reference: r.reference,
    sources: [r.source, ...(r.verifications || []).map(v => v.source)],
    lignes: LIGNES_RAPPROCHEMENT.filter(l => r.valeurs[l.id] != null).map(l => ({ ...l, valeur: r.valeurs[l.id] })),
  };
}
