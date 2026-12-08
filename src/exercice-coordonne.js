// Structures d'exercice coordonné (version 0.31.0) : totaux publiés de la
// catégorie et repères hors champ (montants versés par l'Assurance maladie aux
// maisons de santé, aux CPTS et aux centres de santé), lus dans
// consommation.json (regroupements_offreurs, champs « total » et « reperes »).
// Les repères sont affichés dans les fiches, jamais ajoutés au diagramme.
//
// Sans dépendance au navigateur.

import { provenance } from './statut.js';

// Regroupement qui porte des repères et l'offreur ou le regroupement demandé.
function regroupementDe(donnees, id) {
  const C = donnees.consommation;
  const r = C.regroupements_offreurs.find(x => x.id === id && (x.reperes || x.total));
  if (r) return { r, membre: null };
  const o = C.offreurs.find(x => x.id === id);
  const g = o && C.regroupements_offreurs.find(x => x.id === o.regroupement && x.reperes);
  return g ? { r: g, membre: id } : null;
}

// Repères d'un nœud pour l'année affichée : { description, totaux, series } ou null.
//   totaux : [{ libelle, valeur, prov }] (regroupement seulement) ;
//   series : [{ id, libelle, champ, ecart, valeurs: [{ annee, valeur, prov, source, reference }],
//              comparaison: { annee, repere, noeud } | null }].
// valeurNoeud : montant du nœud dans la vue (Md€), pour la comparaison.
export function reperesDuNoeud(donnees, id, annee, valeurNoeud = null) {
  const x = regroupementDe(donnees, id);
  if (!x) return null;
  const { r, membre } = x;
  const a = String(annee);
  const totaux = !membre && r.total ? [
    { libelle: 'Total publié de la catégorie', valeur: r.total.par_annee[a], prov: provenance(r.total) },
    ...Object.values(r.total.dont || {}).map(d => ({ libelle: 'dont ' + d.libelle, valeur: d.par_annee[a], prov: provenance(r.total) })),
  ].filter(t => t.valeur != null) : [];
  const series = ((r.reperes && r.reperes.series) || [])
    .filter(s => !membre || s.membres.includes(membre))
    .map(s => {
      const valeurs = s.valeurs.map(v => ({ annee: v.annee, valeur: v.valeur, prov: provenance(v), source: v.source, reference: v.reference, methode: v.methode || null }))
        .sort((p, q) => p.annee - q.annee || (p.prov.statut === 'officiel' ? -1 : 1));
      const memeAnnee = valeurs.filter(v => v.annee === +annee);
      // comparer : true (montant officiel de préférence) ou identifiant de la source à comparer (version 0.35.0)
      const ref = (typeof s.comparer === 'string' && memeAnnee.find(v => v.source === s.comparer)) || memeAnnee.find(v => v.prov.statut === 'officiel') || memeAnnee[0];
      const comparaison = s.comparer && membre && ref && valeurNoeud != null ? { annee: +annee, repere: ref.valeur, noeud: valeurNoeud, ecart: ref.valeur - valeurNoeud } : null;
      return { id: s.id, libelle: s.libelle, champ: s.champ, ecart: s.ecart, valeurs, comparaison };
    });
  if (!totaux.length && !series.length) return null;
  return { description: r.reperes ? r.reperes.description : null, totaux, series, methodeTotal: !membre && r.total ? r.total.methode : null };
}

// Sources citées par les repères d'un nœud (identifiants du registre).
export function sourcesDesReperes(donnees, id) {
  const x = regroupementDe(donnees, id);
  if (!x) return [];
  const s = new Set();
  if (!x.membre && x.r.total) s.add(x.r.total.source);
  for (const serie of (x.r.reperes && x.r.reperes.series) || []) if (!x.membre || serie.membres.includes(x.membre)) for (const v of serie.valeurs) s.add(v.source);
  return [...s];
}
