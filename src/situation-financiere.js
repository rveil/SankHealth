// Situation financière des hôpitaux publics et des cliniques (lot 0.79,
// point 7) : excédent ou déficit en % des recettes par catégorie d'hôpital,
// budget principal, compte de résultat des cliniques lucratives, lus dans
// data/reperes.json (DREES, Les établissements de santé 2026, fiches 25 et 26).
// Onglet Détail des fiches hospitalières ; encart de champ (data/reperes.json).

import { texteEncart, dimensionsEncart } from './encarts.js';

// Catégories du tableau 1 de la fiche 25 montrées dans chaque fiche (l'ensemble en tête).
const LIGNES_HOPITAUX = {
  agg_es_pub: ['ensemble', 'aphp', 'autres_chr', 'tres_grands_ch', 'grands_ch', 'moyens_ch', 'petits_ch', 'chs_psy', 'ex_hopitaux_locaux'],
  chu_chr: ['ensemble', 'aphp', 'autres_chr'],
  ch: ['ensemble', 'tres_grands_ch', 'grands_ch', 'moyens_ch', 'petits_ch', 'chs_psy', 'ex_hopitaux_locaux'],
};
const CLINIQUES = ['agg_es_priv', 'cliniques'];
const NB_ANNEES = 6;

const encart = (donnees, cle, perimetre) => {
  const texte = texteEncart(donnees, cle, perimetre);
  return texte ? { texte, dimensions: dimensionsEncart(donnees, cle, perimetre) } : null;
};
// six dernières années publiées au plus égales à l'année affichée (sinon les six premières)
function annees(valeurs, annee) {
  const toutes = Object.keys(valeurs).map(Number).sort((a, b) => a - b);
  const avant = toutes.filter(a => a <= annee);
  return (avant.length ? avant : toutes).slice(-NB_ANNEES);
}

// { type: 'hopitaux' | 'cliniques', annees, anneeVue, lignes: [{ id, libelle, unite, valeurs, statut, dont }],
//   resultat: [{ annee, valeur }] (résultat en Md€, calculé), statut, sources, encart } ou null.
export function situationFinanciere(donnees, id, annee, perimetre) {
  const S = (donnees.reperes || {}).situation_financiere;
  if (!S || perimetre === 'organisme') return null;
  if (LIGNES_HOPITAUX[id]) {
    const H = S.hopitaux_publics, C = H.categories;
    const ans = annees(C.ensemble.excedent.valeurs, annee);
    const lignes = LIGNES_HOPITAUX[id].map(k => ({ id: k, libelle: C[k].libelle, unite: '%', valeurs: C[k].excedent.valeurs, statut: C[k].excedent.statut, dont: k !== 'ensemble', poids: C[k].excedent.poids_recettes_2024, effectif: C[k].excedent.effectif_2024 }));
    // résultat de l'ensemble : part des recettes × recettes totales (budget global), années publiées des deux
    const resultat = Object.keys(H.recettes.valeurs).map(Number).filter(a => C.ensemble.excedent.valeurs[a] != null)
      .map(a => ({ annee: a, valeur: C.ensemble.excedent.valeurs[a] / 100 * H.recettes.valeurs[a], recettes: H.recettes.valeurs[a] }));
    return { type: 'hopitaux', annees: ans, anneeVue: annee, lignes, resultat, budget: id === 'agg_es_pub' ? H.budget_principal : null,
      statut: 'officiel', sources: ['drees_es2026_f25'], encart: encart(donnees, 'finances_hopitaux', perimetre) };
  }
  if (CLINIQUES.includes(id)) {
    const K = S.cliniques;
    const ans = annees(K.recettes.valeurs, annee);
    const L = (k, libelle, unite) => ({ id: k, libelle, unite, valeurs: K[k].valeurs, statut: K[k].statut });
    const lignes = [L('recettes', 'Recettes', 'M€'), L('ebe', 'Excédent brut d’exploitation', '%'), L('resultat_exploitation', 'Résultat d’exploitation', '%'), L('resultat_net', 'Résultat net', '%')];
    const resultat = ans.map(a => ({ annee: a, valeur: K.resultat_net.valeurs[a] / 100 * K.recettes.valeurs[a] / 1000 }));
    return { type: 'cliniques', annees: ans, anneeVue: annee, lignes, resultat, nombre: K.nombre.valeurs, note: K.recettes.note,
      statut: 'officiel', sources: ['drees_es2026_f26'], encart: encart(donnees, 'finances_cliniques', perimetre) };
  }
  return null;
}
