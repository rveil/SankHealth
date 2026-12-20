// Comparaisons internationales de la DCSi (lot 0.79, point 5) : DCSi par
// habitant en PPA santé, part financée par les administrations publiques et
// par les ménages, part des soins de longue durée, lues dans data/reperes.json
// (DREES, comptes de la santé 2026, fiche 29, tableur « Partie 4 »). Module
// autonome, destiné à la rubrique « Comparaisons internationales » de la
// fenêtre « i » de la DCSi (branchement à l'intégration).

export const COLONNES_INTERNATIONALES = ['dcsi_par_habitant_ppa', 'part_publique', 'part_menages', 'rac_par_habitant_ppa', 'soins_longue_duree'];

// Dernière année publiée au plus égale à « annee » pour un indicateur.
function anneeDe(ind, annee) {
  const ans = Object.keys(ind.par_annee).map(Number).filter(a => a <= annee);
  return ans.length ? Math.max(...ans) : null;
}

// { colonnes: [{ id, libelle, unite, annee, statut, source, reference, note }],
//   lignes: [{ id, libelle, zone, valeurs: { colonne: valeur|null }, france, ue }] } ou null.
// Lignes rangées par DCSi par habitant décroissante ; pays sans aucune valeur omis.
export function comparaisonsInternationales(donnees, annee) {
  const I = ((donnees.reperes || {}).international || {}).indicateurs;
  const P = ((donnees.contexte || {}).international || {}).pays;
  if (!I || !P) return null;
  const colonnes = COLONNES_INTERNATIONALES.filter(id => I[id]).map(id => {
    const ind = I[id];
    return { id, libelle: ind.libelle, unite: ind.unite, annee: anneeDe(ind, annee), statut: ind.statut, source: ind.source, reference: ind.reference, note: ind.note };
  }).filter(c => c.annee != null);
  if (!colonnes.length) return null;
  const lignes = P.map(p => ({
    id: p.id, libelle: p.libelle, zone: p.zone, france: p.id === 'FR', ue: p.id === 'UE',
    valeurs: Object.fromEntries(colonnes.map(c => [c.id, I[c.id].par_annee[c.annee][p.id] ?? null])),
  })).filter(l => Object.values(l.valeurs).some(v => v != null));
  const tri = colonnes[0].id;
  lignes.sort((a, b) => (b.valeurs[tri] ?? -1) - (a.valeurs[tri] ?? -1));
  return { colonnes, lignes };
}
