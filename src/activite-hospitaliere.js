// Activité hospitalière par catégorie d'établissement (lot 0.79, point 6) :
// séjours, journées, venues et séances de la SAE, par discipline (MCO, SMR,
// psychiatrie, HAD), lus dans data/reperes.json (activite_hospitaliere), France
// entière. Module autonome, destiné à la fenêtre « i » du périmètre
// « Établissements » (rubrique « Établissements et capacités » ou « Activité »),
// branchement à l'intégration. Catégories : mêmes feuilles que les capacités
// (data/carte.json, etablissements.categories et feuilles ; outils/categorie_sae.py).

// Colonnes par défaut : les trois familles du diagramme et l'ensemble. Libellés : noms courts du
// lexique (data/lexique.json, entité « lexique ») quand il est chargé, sinon ceux-ci, identiques.
export const COLONNES_ACTIVITE = [
  { id: 'public', libelle: 'Publics', feuilles: ['chu_chr', 'ch'] },
  { id: 'pnl_tarifs_publics', libelle: 'Non lucratif, tarifs publics', lexique: 'agg_espic', feuilles: ['clcc', 'pnl_tarifs_publics_autres'] },
  { id: 'tarifs_prives', libelle: 'Cliniques, tarifs privés', lexique: 'agg_es_priv', feuilles: ['pnl_tarifs_prives', 'lucratif'] },
  { id: 'ensemble', libelle: 'Ensemble', feuilles: ['chu_chr', 'ch', 'clcc', 'pnl_tarifs_publics_autres', 'pnl_tarifs_prives', 'lucratif'] },
];

// { annee, activites: [{ id, libelle, court, lignes: [{ id, libelle, dont, unite, valeurs: { colonne: n|null }, part: { colonne: part de l'ensemble } }] }],
//   colonnes, statut, source, reference } ou null. Année : la plus proche publiée au plus égale ; une
// discipline sans données cette année-là (HAD avant 2023) est omise.
export function activiteHospitaliere(donnees, annee, colonnes = COLONNES_ACTIVITE) {
  const A = (donnees.reperes || {}).activite_hospitaliere;
  if (!A) return null;
  const entites = (donnees.lexique || {}).entites || [];
  colonnes = colonnes.map(c => { const e = c.lexique && entites.find(x => x.ids.includes(c.lexique)); return e && e.court ? { ...c, libelle: e.court } : c; });
  const ans = A.annees.map(Number).filter(a => a <= annee);
  if (!ans.length) return null;
  const a = String(Math.max(...ans));
  const activites = A.activites.map(act => ({
    id: act.id, libelle: act.libelle, court: act.court,
    lignes: act.indicateurs.map(ind => {
      const parFeuille = A.indicateurs[act.id][ind.id];
      const pa = f => (parFeuille[f] && parFeuille[f].france.par_annee[a]) ? parFeuille[f].france.par_annee[a].FR : null;
      const valeurs = Object.fromEntries(colonnes.map(c => {
        const v = c.feuilles.map(pa);
        return [c.id, v.every(x => x == null) ? null : v.reduce((s, x) => s + (x || 0), 0)];
      }));
      const total = valeurs.ensemble;
      return { id: ind.id, libelle: ind.libelle, dont: !!ind.dont, unite: (Object.values(parFeuille)[0] || { france: {} }).france.unite, valeurs,
        part: Object.fromEntries(colonnes.map(c => [c.id, total ? valeurs[c.id] / total : null])) };
    }).filter(l => Object.values(l.valeurs).some(v => v != null)),
  })).filter(act => act.lignes.length);
  const e = A.indicateurs.mco.sejours_hc.chu_chr.france;
  return { annee: Number(a), exacte: Number(a) === annee, activites, colonnes, statut: e.statut, source: e.source, methode: e.methode };
}
