// Structure du financement d'un bloc dans le temps (lot 0.79, point 2) : parts
// de la Sécurité sociale et de l'État, des complémentaires et des ménages dans
// le financement de l'offreur ou du regroupement, de 2021 à 2025, lues dans
// data/consommation.json (offreurs[].financement.par_annee, comptes de la santé).

// Vues où le montant du bloc est celui de la CSBM : même champ que la série.
const VUES = ['csbm', 'dcsi'];

// Statut des parts d'un offreur : calculées à partir des montants publiés, ou
// du poste de la DREES quand l'offreur en reçoit une part fixe (mêmes parts
// que le poste) ; estimées quand la ventilation entre financeurs l'est.
function statutParts(f) {
  if (f.statut === 'officiel' || /^Part (estimée )?du poste/.test(f.methode || '')) return 'calcule';
  return f.statut;
}

// { annees, lignes: [{ id, libelle, couleur, parts: { annee: part } }], statut,
//   partsDuPoste, sources, unite } ou null.
export function structureFinancement(donnees, id, perimetre) {
  if (!VUES.includes(perimetre)) return null;
  const C = donnees.consommation;
  // famille d'offreurs (version 0.80.0) : les offreurs de ses blocs
  const fam = ((donnees.nomenclature || {}).familles_offreurs || { familles: [] }).familles.find(f => f.id === id);
  const blocs = fam ? fam.blocs : [id];
  const membres = C.offreurs.filter(o => (blocs.includes(o.id) || blocs.includes(o.regroupement)) && o.financement && o.financement.par_annee);
  if (!membres.length) return null;
  const annees = [...new Set(membres.flatMap(o => Object.keys(o.financement.par_annee)))].map(Number).sort((a, b) => a - b);
  const montant = (fin, a) => membres.reduce((s, o) => s + fin.composantes.reduce((t, k) => t + ((o.financement.par_annee[a] || {})[k] || 0), 0), 0);
  const totaux = Object.fromEntries(annees.map(a => [a, C.financeurs.reduce((s, f) => s + montant(f, a), 0)]));
  const lignes = C.financeurs.map(f => ({ id: f.id, libelle: f.court || f.libelle, couleur: f.couleur,
    parts: Object.fromEntries(annees.map(a => [a, totaux[a] > 0 ? montant(f, a) / totaux[a] : null])) }))
    .filter(l => annees.some(a => l.parts[a] > 1e-6));
  const statuts = membres.map(o => statutParts(o.financement));
  return {
    annees, lignes,
    statut: statuts.includes('estime') ? 'estime' : statuts.includes('calcule') ? 'calcule' : 'officiel',
    partsDuPoste: membres.some(o => /^Part (estimée )?du poste/.test(o.financement.methode || '')),
    sources: [...new Set(membres.map(o => o.financement.source))],
  };
}
