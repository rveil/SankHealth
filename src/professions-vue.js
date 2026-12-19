// Vue « Professions » (version 0.75.0) : éléments de l'interface calculés
// sans navigateur (testés sous Node) : tuile du bandeau, bandeau de champ,
// montants par profession pour la fenêtre « i ».
//
// Aucun montant n'est écrit ici : tous viennent du modèle (destinations
// « Salaires » et « Revenus libéraux » de la CSBM, src/professions.js).

import { fmt, pct } from './format.js';
import { PERIMETRE } from './professions.js';

export { PERIMETRE };
export const SOURCES = ['drees_effectifs_hosp_series', 'drees_demographie_ps', 'insee_bts_series', 'insee_esane_2023', 'drees_es2026_effectifs'];

// Rémunération de l'année : salaires et revenus libéraux de la CSBM, par profession.
export function remunerations(modele, annee) {
  const M = modele.METIERS;
  const g = modele.buildGraph(annee, { perimetre: PERIMETRE });
  // part salariée et part libérale de chaque profession
  const { flux } = M.flux(modele.buildGraph(annee, { perimetre: 'csbm', detailDest: true, detailOff: true }));
  const parts = {};
  for (const f of flux) { const x = parts[f.profession] = parts[f.profession] || { salarie: 0, liberal: 0 }; x[f.exercice] += f.value; }
  const profs = M.PROFESSIONS.map(p => {
    const n = g.nodes[M.PREFIXE + p.id];
    return { id: p.id, noeud: M.PREFIXE + p.id, libelle: p.libelle, court: p.court, valeur: n ? n.value : 0, prov: n ? n.prov : null, ...(parts[p.id] || { salarie: 0, liberal: 0 }) };
  }).filter(p => p.valeur > 0);
  const total = profs.reduce((t, p) => t + p.valeur, 0);
  return { annee, total, csbm: g.total, professions: profs };
}

// Tuile du bandeau : rémunération totale de l'année.
export function tuileProfessions(modele, annee) {
  const r = remunerations(modele, annee);
  return { valeur: r.total, sous: modele.PERIMETRES[PERIMETRE].indicateur };
}

// Bandeau de champ, permanent dans la vue.
export function bandeauProfessions(modele, annee) {
  const perim = modele.PERIMETRES[PERIMETRE];
  const r = remunerations(modele, annee);
  const note = perim.note.replace('{montant}', fmt(r.total)).replace('{annee}', annee);
  return { perimetre: PERIMETRE, titre: perim.libelle + ' — ' + perim.nom_complet, note, part: pct(r.total, r.csbm) };
}

// Montant du périmètre (fiche du périmètre, gabarits « {montant} »).
export const montantPerimetre = (modele, annee) => remunerations(modele, annee).total;
