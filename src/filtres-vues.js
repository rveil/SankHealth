// Filtres des vues à part (version 0.91 ; demande de l'auteur : croiser plusieurs blocs, « Cancers » et
// « Médicaments » par exemple, quand le zoom n'en isole qu'un). Un menu par colonne utile, un bloc par
// menu ; la vue ne garde que les flux qui passent par tous les blocs choisis et, s'il y a un zoom, par
// le bloc zoomé. Le graphe filtré est calculé par la vue (src/pathologies.js, src/etablissements-flux.js)
// sur ses propres lignes : montants exacts, sans prorata.
//
// État : « filtresVue », { clé de colonne : bloc } ; adresse : « filtres=CAN_CAT_CAT,poste.medicaments ».
//
// Module sans dépendance au navigateur (testé par node --test).

// cle : colonne du bloc (colonneDeFiltre de la vue) ; nom : dans une phrase.
export const COLONNES_FILTRES_VUES = {
  pathologies: [
    { cle: 'patho', titre: 'Pathologies', nom: 'pathologie' },
    { cle: 'poste', titre: 'Postes', nom: 'poste' },
  ],
  etablissements: [
    { cle: 'financeur', titre: 'Financeurs', nom: 'financeur' },
    { cle: 'tarif', titre: 'Secteurs tarifaires', nom: 'secteur tarifaire' },
    { cle: 'activite', titre: 'Activités', nom: 'activité' },
    { cle: 'regle', titre: 'Modes de financement', nom: 'mode de financement' },
  ],
};
const vueDe = (modele, perimetre) => (perimetre === 'pathologies' ? modele.PATHOLOGIES : perimetre === 'etablissements' ? modele.ETABLISSEMENTS : null) || null;
const colonnes = perimetre => COLONNES_FILTRES_VUES[perimetre] || [];

// Filtres de la vue affichée, dans l'ordre des colonnes : [{ cle, id, titre, nom }] ; vide ailleurs.
export function listeFiltresVue(modele, e) {
  const V = vueDe(modele, e.perimetre), f = e.filtresVue || {};
  if (!V) return [];
  return colonnes(e.perimetre).filter(c => f[c.cle] && V.colonneDeFiltre(f[c.cle]) === c.cle).map(c => ({ ...c, id: f[c.cle] }));
}
export const filtresDeLaVue = (modele, e) => Object.fromEntries(listeFiltresVue(modele, e).map(f => [f.cle, f.id]));

// Changement d'état : choisir un bloc dans une colonne, ou retirer son filtre (id nul).
export function changerFiltreVue(e, cle, id) {
  const { [cle]: _, ...autres } = e.filtresVue || {};
  return { filtresVue: id ? { ...autres, [cle]: id } : autres };
}

export function lireFiltresVue(modele, perimetre, texte) {
  const V = vueDe(modele, perimetre), r = {};
  if (V && texte) for (const id of texte.split(',')) { const c = V.colonneDeFiltre(id); if (c && !r[c]) r[c] = id; }
  return r;
}
export const ecrireFiltresVue = (modele, e) => listeFiltresVue(modele, e).map(f => f.id).join(',');

// Options d'un menu, « Tous » en tête : [{ id, libelle, montant, profondeur, parent }]. Montants de la vue une
// fois l'option choisie, zoom et autres filtres compris ; un bloc sans flux dans cette vue n'est pas proposé.
export function optionsFiltreVue(modele, e, annee, cle) {
  const V = vueDe(modele, e.perimetre), opts = [{ id: '', libelle: 'Tous', profondeur: 0 }];
  if (!V) return opts;
  const zoom = e.isoler && V.estNoeud(e.entite) ? e.entite : null, { [cle]: _, ...autres } = filtresDeLaVue(modele, e);
  const ajouter = (id, profondeur, parent) => {
    const montant = V.graphe(annee, { zoom, filtres: { ...autres, [cle]: id } }).total;
    if (!(montant > 1e-9)) return;
    opts.push({ id, libelle: V.libelleDe(id), montant, profondeur, parent, groupe: null });
    for (const x of V.enfantsDeFiltre(id)) ajouter(x, profondeur + 1, V.libelleDe(id));
  };
  for (const id of V.racinesDeFiltre(cle)) ajouter(id, 1, null);
  return opts;
}
