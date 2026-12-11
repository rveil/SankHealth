// Décomposition prix et volume (version 0.43.0), là où la DREES la publie.
//
// Source : jeu « Partage volume/prix » des comptes de la santé (DREES, édition
// 2026), repris dans data/consommation.json (« volume_prix ») pour les seuls
// postes qui correspondent à un nœud du diagramme. Rien n'est estimé : un nœud
// sans poste publié n'a pas de décomposition. Les taux annuels sont ceux de la
// source ; ceux d'une période sont calculés à partir des valeurs et des indices
// chaînés publiés (statut « calculé »).
//
// Module sans dépendance au navigateur.

import { provenance, combiner } from './statut.js';

const provCalcule = (...provs) => {
  const p = combiner(...provs);
  return { statut: p.statut === 'officiel' ? 'calcule' : p.statut, controle: p.controle };
};

// Poste de la DREES dont un nœud porte la décomposition : { poste, champ } ou null.
export function posteDuNoeud(donnees, id) {
  const V = donnees.consommation && donnees.consommation.volume_prix;
  if (!V || !id) return null;
  const c = V.correspondances.find(x => x.noeuds.includes(id));
  if (!c) return null;
  const poste = V.postes.find(p => p.poste === c.poste);
  return poste ? { poste, champ: c.champ === 'identique' ? null : c.champ } : null;
}

// Décomposition d'un nœud (id) sur la période { de, a } (années de la série).
// provisoires : années provisoires ; annee et valeurNoeud : montant du nœud dans
// la vue, rapporté à celui du poste quand leurs champs diffèrent.
// Renvoie null si le nœud n'a pas de poste publié.
export function decomposition(donnees, id, periode, { provisoires = [], annee = null, valeurNoeud = null } = {}) {
  const x = posteDuNoeud(donnees, id);
  if (!x) return null;
  const { poste } = x;
  const cr = poste.croissance, val = poste.valeur, ind = poste.indices;
  const annees = Object.keys(cr.par_annee).map(Number).sort();
  const parAnnee = annees.map(a => ({
    annee: a, valeur: cr.par_annee[a].valeur, volume: cr.par_annee[a].volume, prix: cr.par_annee[a].prix,
    montant: val.par_annee[a].valeur, provisoire: provisoires.includes(a),
  }));
  const prov = provenance(cr);
  let p = null;
  if (periode && annees.includes(periode.de) && annees.includes(periode.a) && periode.de < periode.a) {
    const ans = periode.a - periode.de;
    const v0 = val.par_annee[periode.de].valeur, v1 = val.par_annee[periode.a].valeur;
    const q0 = ind.par_annee[periode.de].volume, q1 = ind.par_annee[periode.a].volume;
    const i0 = ind.par_annee[periode.de].prix, i1 = ind.par_annee[periode.a].prix;
    const par = r => Math.pow(r, 1 / ans) - 1;
    p = {
      de: periode.de, a: periode.a, ans,
      valeur: v1 / v0 - 1, volume: q1 / q0 - 1, prix: i1 / i0 - 1,
      valeurParAn: par(v1 / v0), volumeParAn: par(q1 / q0), prixParAn: par(i1 / i0),
      prov: provCalcule(provenance(val), provenance(ind)),
      provisoire: provisoires.includes(periode.a),
    };
  }
  // champ : montants du poste et du nœud, pour l'année de la vue, quand ils diffèrent
  return {
    poste: poste.poste, libelle: poste.libelle, source: cr.source, reference: cr.reference,
    prov, parAnnee, periode: p,
    champ: x.champ,
    montants: valeurNoeud != null && x.champ && val.par_annee[annee] ? { annee, poste: val.par_annee[annee].valeur, noeud: valeurNoeud } : null,
  };
}
