// Repère d'inflation (version 0.64.0) : « si la dépense avait suivi
// l'inflation ». La dépense reste en euros courants ; le repère n'est pas une
// correction, mais une ligne de comparaison tracée à côté de la courbe :
// montant de la première année affichée × IPC(année) ÷ IPC(première année).
//
// Indice : indice des prix à la consommation de l'Insee, ensemble des ménages,
// moyenne annuelle (data/perspective.json, « ipc » ; extrait dans
// sources/insee/).
//
// Module sans dépendance au navigateur (testé par node --test).

import { provenance } from './statut.js';

// Indices par année : { annee: valeur } ; null sans données.
export function indicesPrix(donnees) {
  const ipc = donnees && donnees.perspective && donnees.perspective.ipc;
  if (!ipc || !ipc.par_annee) return null;
  const r = {};
  for (const [a, v] of Object.entries(ipc.par_annee)) if (v && typeof v.ensemble === 'number') r[a] = v.ensemble;
  return Object.keys(r).length ? r : null;
}

// Provenance de la série d'indices (statut, date de contrôle), années provisoires.
export function provenanceIpc(donnees) {
  const ipc = donnees && donnees.perspective && donnees.perspective.ipc;
  return ipc ? { prov: provenance(ipc), provisoires: ipc.provisoires || [], source: ipc.source } : null;
}

// Série du repère pour une série de montants [{ annee, valeur }] : mêmes années
// (celles qui ont un indice), à partir de la première année affichée ; null si
// l'indice manque pour la première année ou si moins de deux années restent.
export function serieInflation(serie, indices) {
  if (!indices || !serie || serie.length < 2) return null;
  const p0 = serie[0], i0 = indices[p0.annee];
  if (!i0 || !Number.isFinite(p0.valeur)) return null;
  const r = serie.filter(p => indices[p.annee]).map(p => ({ annee: p.annee, valeur: p0.valeur * indices[p.annee] / i0 }));
  return r.length >= 2 ? r : null;
}

// Inflation entre deux années (rapport des indices moins un) ; null si un indice manque.
export function inflationPeriode(indices, de, a) {
  if (!indices || !indices[de] || !indices[a]) return null;
  return indices[a] / indices[de] - 1;
}

// Libellé du repère (légende, nom accessible).
export const LIBELLE_REPERE = 'si la dépense avait suivi l’inflation';
