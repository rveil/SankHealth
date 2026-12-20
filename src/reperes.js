// Repères hors champ des fiches (lot 0.79, data/reperes.json) : chiffres qui
// éclairent un bloc sans s'ajouter à son montant.

// Vues où le repère des prescriptions s'affiche (pas la fiche d'un organisme).
const VUES_PRESCRIPTIONS = ['csbm', 'dcsi', 'ondam', 'professions', 'etablissements'];

// Prescriptions des médecins libéraux du bloc, par poste (data.ameli, base de
// remboursement) : année affichée, sinon la dernière publiée avant elle.
// { annee, exacte, total, postes: [{ poste, libelle, valeur }], statut, sources } ou null.
export function prescriptionsDuBloc(donnees, id, annee, perimetre) {
  const P = (donnees.reperes || {}).prescriptions;
  const b = P && id && VUES_PRESCRIPTIONS.includes(perimetre) ? P.par_bloc[id] : null;
  if (!b || !b.postes.total) return null;
  const annees = Object.keys(b.postes.total.valeurs).map(Number).filter(a => a <= annee);
  if (!annees.length) return null;
  const a = Math.max(...annees);
  const postes = Object.entries(b.postes).filter(([p]) => p !== 'total' && b.postes[p].valeurs[a] != null)
    .map(([p, e]) => ({ poste: p, libelle: P.postes[p], valeur: e.valeurs[a] }));
  return { annee: a, exacte: a === annee, categories: b.categories, total: b.postes.total.valeurs[a], postes, statut: b.postes.total.statut, sources: [b.postes.total.source] };
}
