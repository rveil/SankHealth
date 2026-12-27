// Activité et capacités des établissements de santé, en volumes (version 0.90) :
// graphiques de la rubrique « Activité » de la fenêtre des établissements.
//
// Quatre unités (journées, séjours, venues d'un jour, lits et places), qui ne
// s'additionnent pas entre elles ; activités et catégories d'établissements,
// rangées par secteur tarifaire. Libellés : data/nomenclature.json
// (« activite_etablissements ») ; chiffres : data/reperes.json
// (« activite_hospitaliere », SAE, France entière).
//
// Module pur, sans dépendance au navigateur.

import { ESPACE_INSECABLE as NB, fmtEntier } from './format.js';

// Volume court : « 51,2 M » au-dessus du million, l'entier en deçà.
export const fmtVolume = v => (v >= 999500 ? (v / 1e6).toFixed(1).replace('.', ',') + NB + 'M' : fmtEntier(v));
// « 51,2 M de journées », « 366 589 séjours ».
export const volumeNomme = (v, nom) => `${fmtVolume(v)}${v >= 999500 ? ' de ' : NB}${nom}`;

export function volumesHospitaliers(donnees, anneeDemandee, uniteId = null) {
  const T = (donnees.nomenclature || {}).activite_etablissements, A = (donnees.reperes || {}).activite_hospitaliere;
  if (!T || !A || !A.capacites) return null;
  const annees = A.annees.map(Number).sort((a, b) => a - b);
  const annee = Math.max(...annees.filter(a => a <= +anneeDemandee), annees[0]);
  const unite = T.unites.find(u => u.id === uniteId) || T.unites[0];
  const enregistrements = (act, feuille) => {
    const table = (T.activites.find(x => x.id === act) || {}).table || act, I = unite.id === 'lits' ? A.capacites[table] : A.indicateurs[table];
    return unite.sources[act].map(k => I && I[k] && I[k][feuille] && I[k][feuille].france).filter(Boolean);
  };
  // volume d'une activité pour des catégories, ou null si la source ne le publie pas cette année-là (HAD avant 2023)
  const volume = (act, feuilles, a) => {
    const v = feuilles.flatMap(f => enregistrements(act, f)).map(e => (e.par_annee[a] ? e.par_annee[a].FR : null));
    return v.length && v.every(x => x != null) ? v.reduce((t, x) => t + x, 0) : null;
  };
  const toutes = T.categories.flatMap(c => c.feuilles);
  const activites = Object.keys(unite.sources).map(id => {
    const x = T.activites.find(y => y.id === id);
    const total = volume(id, toutes, annee);
    return {
      id, rupture: x.rupture || null, libelle: (x.libelles && x.libelles[unite.id]) || x.libelle, court: (x.libelles && x.libelles[unite.id]) || x.court, total,
      parts: total == null ? [] : T.categories.map(c => ({ id: c.id, valeur: volume(id, c.feuilles, annee), part: total ? volume(id, c.feuilles, annee) / total : 0 })),
      partOqn: total ? T.categories.filter(c => c.tarif === 'ex_oqn').reduce((t, c) => t + volume(id, c.feuilles, annee), 0) / total : null,
      // évolution : un point par année publiée et par secteur tarifaire
      series: T.tarifs.map(t => ({ id: t.id, points: annees.map(a => ({ annee: a, valeur: volume(id, T.categories.filter(c => c.tarif === t.id).flatMap(c => c.feuilles), a) })).filter(p => p.valeur != null) })),
    };
  });
  const presentes = activites.filter(a => a.total != null), absentes = activites.filter(a => a.total == null);
  // message du titre : l'activité où le secteur ex-OQN pèse le plus, et celle où il pèse le moins
  const tri = presentes.slice().sort((a, b) => b.partOqn - a.partOqn);
  const e = enregistrements(presentes[0].id, toutes[0])[0];
  return { annee, exacte: annee === +anneeDemandee, unite, unites: T.unites, categories: T.categories, tarifs: T.tarifs, activites: presentes, absentes, annees, max: tri[0], min: tri[tri.length - 1], source: e.source, statut: e.statut };
}
