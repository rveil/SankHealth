// ONDAM voté en regard de l'ONDAM réalisé (version 0.65.0, décisions de
// l'auteur du 13 décembre 2026).
//
// Pour chaque année : l'objectif initial (loi de financement de la sécurité
// sociale de l'année), l'objectif rectifié (loi de financement de l'année
// suivante) et le constat (réalisé), au total et par sous-objectif, tels que
// la Commission des comptes de la sécurité sociale les présente côte à côte,
// au champ de l'année (data/agregats.json : ondam_initial, ondam_rectifie,
// ondam, ondam_sous_objectifs). Les écarts sont des différences de montants
// publiés, arrondis à 0,1 Md€ (statut « calculé ») ; ils ne sont jamais
// répartis. Un poste plus fin qu'un sous-objectif renvoie à son sous-objectif,
// sans montant voté propre.
//
// Sans dépendance au navigateur.

import { combiner, provenance } from './statut.js';

const ESPACE = ' ';
// Montants de l'ONDAM : toujours au dixième de milliard, comme la source.
export const md1 = v => v.toFixed(1).replace('.', ',') + ESPACE + 'Md€';
export const ecartMd = v => {
  const t = Math.abs(v).toFixed(1).replace('.', ',');
  return (t === '0,0' ? '' : v > 0 ? '+' : '−') + t + ESPACE + 'Md€';
};
export const ecartPct = r => {
  if (!Number.isFinite(r)) return '—';
  const t = Math.abs(100 * r).toFixed(1).replace('.', ',');
  return (t === '0,0' ? '' : r > 0 ? '+' : '−') + t + ESPACE + '%';
};

export const CLE_TOTAL = 'ondam';

// Années où la comparaison demande une précaution (textes : data/textes.json,
// « ondam_vote.annees_delicates », clé = année).
const delicate = (donnees, annee) => ((donnees.textes && donnees.textes.ondam_vote) || {}).annees_delicates?.[annee] || null;

// Sous-objectif d'un poste de la vue ONDAM (ou le sous-objectif lui-même), ou null.
export function sousObjectifDe(donnees, id) {
  const SO = donnees.consommation.ondam.sous_objectifs;
  return SO.find(s => s.id === id) || SO.find(s => s.postes.includes(id)) || null;
}

// Le poste est-il, à lui seul, son sous-objectif (médico-social, FIR, autres) ?
export function posteEgalSousObjectif(donnees, id) {
  const so = sousObjectifDe(donnees, id);
  return !!so && so.postes.length === 1 && so.postes[0] === id;
}

// Voté, rectifié, réalisé et écarts pour une année et une clé (« ondam » ou
// un sous-objectif « so_… »), ou null si l'année n'a pas d'objectif voté.
export function ondamVote(donnees, annee, cle = CLE_TOTAL) {
  const A = donnees.agregats.annees[annee];
  if (!A || !A.ondam_initial || !A.ondam_rectifie) return null;
  const ini = A.ondam_initial.valeurs[cle], rec = A.ondam_rectifie.valeurs[cle];
  const rea = cle === CLE_TOTAL ? A.ondam.valeur : A.ondam_sous_objectifs.valeurs[cle];
  if (![ini, rec, rea].every(Number.isFinite)) return null;
  const so = cle === CLE_TOTAL ? null : donnees.consommation.ondam.sous_objectifs.find(s => s.id === cle);
  const ecart = (base) => ({ md: rea - base, part: (rea - base) / base });
  return {
    cle, annee: +annee, libelle: so ? so.libelle : 'ONDAM total',
    initial: { valeur: ini, loi: `LFSS pour ${annee}` },
    rectifie: { valeur: rec, loi: `LFSS pour ${+annee + 1}` },
    realise: { valeur: rea },
    ecartInitial: ecart(ini), ecartRectifie: ecart(rec),
    statut: 'officiel', statutEcarts: combiner(provenance(A.ondam_initial), provenance(A.ondam_rectifie), provenance(A.ondam), { statut: 'calcule', controle: null }).statut,
    sources: [...new Set([A.ondam_initial.source, A.ondam_rectifie.source, A.ondam.source])],
    delicate: delicate(donnees, annee),
  };
}

// Série de toutes les années (fenêtre « i » de la tuile ONDAM).
export function serieOndamVote(donnees, cle = CLE_TOTAL) {
  return Object.keys(donnees.agregats.annees).map(a => ondamVote(donnees, a, cle)).filter(Boolean);
}

// Diagramme (ligne « voté » des accolades) : pour chaque sous-objectif, montant voté (initial)
// et réalisé de l'année.
export function reperesOndam(donnees, annee) {
  return donnees.consommation.ondam.sous_objectifs.map(s => ondamVote(donnees, annee, s.id)).filter(Boolean);
}
