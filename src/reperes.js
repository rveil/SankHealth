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

// Dépassements d'honoraires des médecins libéraux du bloc (data.ameli, jeu
// « honoraires », cabinet et clinique, tous secteurs) : montant de l'année
// affichée (sinon la dernière publiée avant elle), part dans les honoraires et
// série 2021-2025. { annee, exacte, valeur, part, serie: [{ annee, valeur, part }],
// statut, sources } ou null.
export function depassementsDuBloc(donnees, id, annee, perimetre) {
  const D = (donnees.reperes || {}).depassements;
  const b = D && id && perimetre !== 'organisme' ? D.par_bloc[id] : null;
  if (!b) return null;
  const serie = Object.keys(b.depassements.valeurs).map(Number).sort((x, y) => x - y).map(a => {
    const v = b.depassements.valeurs[a], s = b.sans_depassement.valeurs[a];
    return { annee: a, valeur: v, part: v + s > 0 ? v / (v + s) : null };
  });
  const avant = serie.filter(x => x.annee <= annee);
  if (!avant.length) return null;
  const x = avant[avant.length - 1];
  return { annee: x.annee, exacte: x.annee === annee, valeur: x.valeur, part: x.part, serie, categories: b.categories, statut: b.depassements.statut, sources: [b.depassements.source] };
}
