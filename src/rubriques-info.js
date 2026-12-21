// Rubriques des fenêtres « i » (version 0.81, gabarit validé par l'auteur) : déclaration sans navigateur,
// partagée par la fenêtre (src/interface/indicateur.js, qui y associe un composant par rubrique), l'adresse
// (src/etat.js : redirection des anciennes rubriques) et le Plan du site (src/documentation/plan-site.js).
//
// Gabarit commun, toujours dans cet ordre : Définition · Contexte · Chiffres clés · Évolution · Comparaisons ·
// Détail · Sources. Chaque indicateur n'a que les rubriques qui ont un contenu, sous un nom parlant quand le
// contenu le justifie, et une rubrique par grand schéma. « Évolution » : courbe et tableau des chiffres.
// Quand les chiffres clés se réduiraient au bandeau de l'année, il ouvre la rubrique « Évolution ».

// place de chaque rubrique dans le gabarit
export const GABARIT = ['definition', 'contexte', 'chiffres', 'evolution', 'comparaisons', 'detail', 'sources'];

const R = (id, libelle, place) => ({ id, libelle, place });
const DEFINITION = R('definition', 'Définition', 'definition');
const SOURCES = R('sources', 'Sources', 'sources');

export const RUBRIQUES = {
  // « Pourquoi 3 agrégats ? » (décision de l'auteur) : en rubriques comme les autres ; la première s'appelle « Explication »
  // retour de l'auteur : le schéma de recouvrement sous le texte de « Explication »
  agregats: [R('explication', 'Explication', 'definition'), SOURCES],
  csbm: [DEFINITION, R('financement', 'Financement', 'chiffres'), R('evolution', 'Évolution', 'evolution'), SOURCES],
  ondam: [DEFINITION, R('depense_publique', 'Dépense publique', 'contexte'), R('evolution', 'Évolution', 'evolution'), R('vote', 'Voté et réalisé', 'evolution'), SOURCES],
  dcsi: [DEFINITION, R('evolution', 'Évolution', 'evolution'), R('international', 'International', 'comparaisons'), R('par_habitant', 'Par habitant', 'detail'), SOURCES],
  pathologies: [DEFINITION, R('repartition', 'Répartition', 'chiffres'), R('rapprochement', 'Rapprochement ONDAM', 'comparaisons'), R('couts', 'Coûts par patient', 'detail'), SOURCES],
  professions: [DEFINITION, R('remuneration', 'Rémunération', 'chiffres'), R('demographie', 'Démographie', 'comparaisons'), SOURCES],
  reste_a_charge: [DEFINITION, R('complementaire', 'Part des complémentaires', 'chiffres'), R('distribution', 'Distribution', 'comparaisons'), R('par_poste', 'Par poste', 'detail'), SOURCES],
  importations: [DEFINITION, R('ensemble_biens', 'Ensemble des biens', 'contexte'), R('evolution', 'Évolution', 'evolution'), SOURCES],
  etablissements: [DEFINITION, R('capacites', 'Capacités', 'chiffres'), R('activite', 'Activité', 'detail'), SOURCES],
};
// les noms parlants attendent la validation de l'auteur
export const RUBRIQUES_A_VALIDER = true;

// Anciennes rubriques (versions 0.79 et 0.80) : redirigées vers celle qui porte désormais leur contenu
export const ANCIENNES_RUBRIQUES = {
  agregats: { definition: 'explication', recouvrement: 'explication' },
  csbm: { donnees: 'financement' },
  ondam: { donnees: 'evolution' },
  dcsi: { donnees: 'evolution' },
  pathologies: { donnees: 'repartition' },
  reste_a_charge: { donnees: 'distribution' },
  importations: { donnees: 'evolution' },
};

export const rubriquesDe = tuile => RUBRIQUES[tuile] || [DEFINITION, SOURCES];
// rubrique valide pour la tuile (ancienne rubrique redirigée), sinon null
export function rubriqueNormalisee(tuile, id) {
  if (!id) return null;
  const liste = rubriquesDe(tuile);
  if (liste.some(r => r.id === id)) return id;
  const n = (ANCIENNES_RUBRIQUES[tuile] || {})[id];
  return n && liste.some(r => r.id === n) ? n : null;
}
// rubrique affichée : celle demandée (ou sa redirection), sinon la première
export const rubriqueAffichee = (tuile, id) => rubriqueNormalisee(tuile, id) || rubriquesDe(tuile)[0].id;
