// Statut et contrôle des chiffres.
//
// Chaque enregistrement chiffré des fichiers data/*.json porte un statut
// (officiel, calcule, estime) et une date de contrôle (vide tant que la valeur
// n'a pas été confrontée à sa source). Un chiffre calculé à partir de plusieurs
// enregistrements prend le statut le plus faible d'entre eux, et n'est contrôlé
// que si tous l'ont été.

export const STATUTS = ['officiel', 'calcule', 'estime'];

export const LIBELLES_STATUT = {
  officiel: 'Officiel',
  calcule: 'Calculé',
  estime: 'Estimation',
};

// Hypothèse de modèle sans enregistrement propre (par exemple : structure d'une
// année appliquée à une autre). Elle rend le résultat estimé.
export const HYPOTHESE = Object.freeze({ statut: 'estime', controle: null });

// Provenance d'un enregistrement : { statut, controle }.
export function provenance(enr) {
  return { statut: enr.statut, controle: enr.date_controle || null };
}

// Combine des provenances : statut le plus faible, date de contrôle la plus
// ancienne, ou aucune si l'une d'elles n'a pas été contrôlée.
export function combiner(...provs) {
  let rang = -1;
  let controle;
  for (const p of provs) {
    if (!p) continue;
    rang = Math.max(rang, STATUTS.indexOf(p.statut));
    if (controle === undefined) controle = p.controle;
    else controle = controle && p.controle ? (p.controle < controle ? p.controle : controle) : null;
  }
  return { statut: STATUTS[rang] || 'estime', controle: controle || null };
}
