// Frais de gestion par type d'organisme et prévention par nature (version 0.97, demandes de l'auteur ; données :
// data/reperes.json, DREES) : deux postes de la DCSi que le diagramme ne détaille pas.
//   - frais de gestion : fiches de la gouvernance et des organismes complémentaires ; part des frais dans les dépenses
//     financées, de la Sécurité sociale à chaque famille de complémentaires, dans un même champ ; puis nature des frais
//     des complémentaires, en part de leurs cotisations. L'avertissement de la DREES sur la comparaison y figure ;
//   - prévention : fiche de la prévention institutionnelle, tableau complet par programme ; ce qui passe des fonds de
//     prévention aux remboursements ordinaires y est signalé (Commission des comptes, juin 2025, p. 92 du PDF : transfert
//     de la vaccination contre la grippe et des vaccins ROR vers les prestations de l'ONDAM).
//
// Module sans dépendance au navigateur.

import { texteEncart, dimensionsEncart } from './encarts.js';

const encart = (donnees, cle, perimetre) => { const texte = texteEncart(donnees, cle, perimetre); return texte ? { texte, dimensions: dimensionsEncart(donnees, cle, perimetre) } : null; };
const annees = e => Object.keys(e.valeurs).map(Number).sort((a, b) => a - b);
const derniere = (e, annee) => { const A = annees(e), avant = A.filter(a => a <= annee); return avant.length ? avant[avant.length - 1] : A[0]; };

// { annee, premiere, lignes: [{ id, libelle, montant, part, partPremiere }], natures: { annee, colonnes, lignes }, encart, sources } ou null.
export function fraisDeGestion(donnees, id, annee, perimetre) {
  const G = (donnees.reperes || {}).gestion;
  if (!G || !((id === 'gestion' && perimetre === 'dcsi') || (id === 'amc' && ['csbm', 'dcsi'].includes(perimetre)))) return null;
  const O = G.organismes, ref = O.secu.gestion, a = derniere(ref, +annee), [premiere] = annees(ref);
  const part = (o, x) => o.gestion.valeurs[x] / o.depenses.valeurs[x];
  const familles = Object.entries(O).filter(([k, o]) => o.natures && k !== 'complementaires');
  const b = derniere(familles[0][1].natures.cotisations, +annee);
  const taux = (o, k) => o.natures[k].valeurs[b] / o.natures.cotisations.valeurs[b];
  const NATURES = [['acquisition', 'Recherche de clients'], ['administration', 'Administration'], ['sinistres', 'Remboursements']];
  return {
    annee: a, premiere, encart: id === 'amc' ? encart(donnees, 'gestion', perimetre) : null,
    lignes: Object.entries(O).map(([k, o]) => ({ id: k, libelle: o.libelle, montant: o.gestion.valeurs[a], part: part(o, a), partPremiere: part(o, premiere), ensemble: k === 'complementaires' })),
    natures: { annee: b, colonnes: familles.map(([k, o]) => ({ id: k, libelle: o.libelle })),
      lignes: [...NATURES.map(([k, libelle]) => ({ id: k, libelle, parts: familles.map(([, o]) => taux(o, k)) })),
        { id: 'total', libelle: 'Total', total: true, parts: familles.map(([, o]) => NATURES.reduce((s, [k]) => s + taux(o, k), 0)) }] },
    sources: [ref.source, familles[0][1].natures.cotisations.source, 'drees_cns2025_panorama'],
  };
}

// { annees, lignes: [{ id, libelle, valeurs (Md€), total }], sources } ou null.
export function preventionParNature(donnees, id, perimetre) {
  const P = (donnees.reperes || {}).prevention;
  if (!P || id !== 'prevention' || perimetre !== 'dcsi') return null;
  return { annees: annees(P.total.montant), lignes: Object.entries(P).map(([k, x]) => ({ id: k, libelle: x.libelle, valeurs: x.montant.valeurs, total: k === 'total' })), sources: [P.total.montant.source, 'ccss_2025_06'] };
}
