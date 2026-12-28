// Ruptures de série connues (version 0.91, demande de l'auteur) : tracées sur la courbe d'une fiche par un
// trait vertical entre l'année précédente et l'année de la rupture, et dites sous la courbe. Textes :
// data/textes.json, « ruptures ». Les ruptures des cartes et de la démographie sont portées par leurs données
// (data/carte.json, data/demographie.json) ; celle des séances, par data/nomenclature.json.
//
// Module sans dépendance au navigateur.

const MEDECINS_EXPERTISE = ['mg_mep', 'mg_hors_mep'];

// Ruptures d'un bloc : [{ annee, texte }], « annee » étant la première de la nouvelle série.
export function rupturesDe(modele, donnees, id) {
  const T = donnees.textes.ruptures;
  if (!T || !id) return [];
  if (MEDECINS_EXPERTISE.includes(id)) return [{ annee: 2024, texte: T.mep }];
  // modes de financement estimés des hôpitaux publics et des ESPIC, et blocs de la vue « Établissements » qui en dépendent
  const estime = m => m && m.regle === 'structure';
  if (modele.MODES && modele.MODES.estMode(id)) return estime(modele.MODES.mode(id)) ? [{ annee: 2024, texte: T.structure }] : [];
  const E = modele.ETABLISSEMENTS;
  if (E && E.estNoeud(id) && ['activite', 'regle'].includes(E.noeud(id).genre)
    && E.annees().some(a => E.lignes(a).some(l => (l.activite === id || l.regle === id) && estime(modele.MODES.mode(`mode.${l.offreur}.${l.mode}`))))) return [{ annee: 2024, texte: T.structure }];
  return [];
}
