// Fiabilité des chiffres d'une année (version 0.91, demande de l'auteur) : part, en euros, des montants
// du diagramme d'un périmètre, tel qu'il s'ouvre (ni zoom, ni filtre), selon leur statut :
//   - publie : publiés par une source, ou calculés à partir de montants publiés ;
//   - annee : estimés avec des données de l'année ;
//   - autre : estimés avec la structure d'une autre année (profils d'emploi de 2023 appliqués à toutes
//     les années ; modes de financement du secteur ex-DG en 2022, moyenne de deux années).
// Chaque flux compte pour son montant : un euro qui traverse trois colonnes compte deux fois, une par
// étape, chacune avec son statut. Aucun pourcentage n'est écrit dans les textes : tout est calculé ici.
//
// Module sans dépendance au navigateur.

import { etatParDefaut } from './etat.js';
import { grapheDeLaVue } from './vue.js';
import { gabarit } from './donnees.js';

export const PARTS_FIABILITE = ['publie', 'annee', 'autre'];

// Années des profils d'emploi (ce que l'argent rémunère ou achète) : data/emploi.json.
export const anneesDesProfils = donnees => [...new Set(donnees.emploi.profils.flatMap(p => p.composantes.map(c => c.annee).filter(Boolean)))];

// L'estimation d'un flux repose-t-elle sur une autre année que celle du diagramme ?
function autreAnnee(modele, donnees, perimetre, annee) {
  if (perimetre === 'etablissements') {
    const reportees = new Set(donnees.consommation.modes_remuneration.groupes.flatMap(g => g.modes.flatMap(m => (m.regle === 'structure' ? Object.keys(m.financement.reports || {}) : []))));
    return l => reportees.has(String(annee)) && l.tarif === 'tar.ex_dg';
  }
  const profils = anneesDesProfils(donnees).includes(+annee);
  if (perimetre === 'professions') return () => !profils;
  return l => !profils && l.kind !== 'fin' && l.kind !== 'ecart';
}

// Pourcentages entiers de somme 100 (plus forts restes).
export function pourcentagesEntiers(valeurs) {
  const t = valeurs.reduce((s, v) => s + v, 0);
  if (!(t > 0)) return valeurs.map(() => 0);
  const x = valeurs.map(v => 100 * v / t), r = x.map(Math.floor);
  const ordre = x.map((v, i) => [v - r[i], i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0, reste = 100 - r.reduce((s, v) => s + v, 0); k < reste; k++) r[ordre[k][1]]++;
  return r;
}

const memo = new WeakMap();
// { annee, perimetre, total (Md€), parts: [{ id, valeur, part, pourcent }], provisoire } ; null si l'année
// n'est pas publiée dans ce périmètre.
export function fiabilite(modele, donnees, perimetre, annee) {
  if (!memo.has(modele)) memo.set(modele, new Map());
  const m = memo.get(modele), cle = perimetre + annee;
  if (m.has(cle)) return m.get(cle);
  const g = grapheDeLaVue(modele, { ...etatParDefaut(modele), perimetre, year: +annee }).graphe;
  let r = null;
  if (g.year == null || +g.year === +annee) {
    const autre = autreAnnee(modele, donnees, perimetre, annee), v = { publie: 0, annee: 0, autre: 0 };
    for (const l of g.links) v[l.prov && l.prov.statut !== 'estime' ? 'publie' : autre(l) ? 'autre' : 'annee'] += l.value;
    const total = v.publie + v.annee + v.autre, pc = pourcentagesEntiers(PARTS_FIABILITE.map(k => v[k]));
    r = { annee: +annee, perimetre, total, provisoire: !!(perimetre !== 'pathologies' && modele.YEARS[annee] && modele.YEARS[annee].provisoire),
      parts: PARTS_FIABILITE.map((id, i) => ({ id, valeur: v[id], part: total ? v[id] / total : 0, pourcent: pc[i] })) };
  }
  m.set(cle, r);
  return r;
}

// Années du périmètre, dans l'ordre ; celles que la source ne publie pas sont absentes.
export const fiabiliteParAnnee = (modele, donnees, perimetre) => Object.keys(modele.YEARS).map(a => fiabilite(modele, donnees, perimetre, a)).filter(Boolean);

// Textes d'une année (data/textes.json, « fiabilite »).
export function textesFiabilite(donnees, f, dePerim) {
  const T = donnees.textes.fiabilite, val = { annee: f.annee, perimetre: dePerim, profils: anneesDesProfils(donnees).join(', ') };
  return {
    titre: gabarit(T.titre, val), lecture: gabarit(T.lecture, val),
    parts: f.parts.map(p => ({ ...p, libelle: gabarit(T.parts[p.id], val), pourcentage: p.valeur > 0 && p.pourcent === 0 ? '<\u00a01\u00a0%' : p.pourcent + '\u00a0%' })),
    explication: gabarit(T.explications[f.perimetre] || '', val), provisoire: f.provisoire ? gabarit(T.provisoire, val) : null, note: T.note,
  };
}
