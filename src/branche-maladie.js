// Comptes de la branche maladie, tous régimes de base (lot 0.79, point 3) :
// prestations dans et hors ONDAM, transferts, gestion courante, lus dans
// data/organismes.json (ensemble « regimes_maladie », decomposition_total_source,
// CCSS). Fiche de la Sécurité sociale et fiche du périmètre ONDAM. Champ de la
// PUMa, plus large que le nœud : encart de champ (data/reperes.json), montants
// non ajoutés au diagramme.

import { texteEncart, dimensionsEncart } from './encarts.js';

export const LIGNES_BRANCHE = [
  { id: 'prestations_sociales', libelle: 'Prestations sociales' },
  { id: 'dont_ondam', libelle: 'dont prestations dans le champ de l’ONDAM', dont: true },
  { id: 'dont_hors_ondam', libelle: 'dont prestations hors ONDAM', dont: true },
  { id: 'transferts', libelle: 'Transferts' },
  { id: 'gestion_courante', libelle: 'Charges de gestion courante' },
  { id: 'autres_charges', libelle: 'Autres charges nettes' },
];
// Nœuds dont la fiche montre les comptes de la branche.
const NOEUDS = ['secu', 'amo'];

const enregistrementAnnee = (liste, annee) => {
  const avant = (liste || []).filter(e => e.annee <= annee).sort((a, b) => a.annee - b.annee);
  return avant.length ? avant[avant.length - 1] : null;
};

// { annee, exacte, lignes: [{ id, libelle, dont, valeur }], total, statut, source,
//   reference, note, encart: { texte, dimensions } | null } ou null.
// id : nœud de la fiche ; perimetre : vue (« ondam » pour la fiche du périmètre ONDAM).
export function comptesBranche(donnees, annee, { id = null, perimetre = null, fichePerimetre = false } = {}) {
  if (fichePerimetre ? perimetre !== 'ondam' : (!NOEUDS.includes(id) || perimetre === 'organisme')) return null;
  const E = ((donnees.organismes || {}).ensembles || []).find(e => e.id === 'regimes_maladie');
  const d = E && enregistrementAnnee(E.decomposition_total_source, annee);
  if (!d) return null;
  const t = (E.total_source || []).find(x => x.annee === d.annee);
  const cle = fichePerimetre ? 'ondam' : 'defaut';
  const texte = texteEncart(donnees, 'branche_maladie', cle);
  return {
    annee: d.annee, exacte: d.annee === annee,
    lignes: LIGNES_BRANCHE.filter(l => d.valeurs[l.id] != null).map(l => ({ ...l, valeur: d.valeurs[l.id] })),
    total: t ? t.valeurs.total : null,
    statut: d.statut, source: d.source, reference: d.reference, note: d.note || null,
    encart: texte ? { texte, dimensions: dimensionsEncart(donnees, 'branche_maladie', cle) } : null,
  };
}
