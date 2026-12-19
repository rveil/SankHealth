// Carte de la fenêtre « i » du périmètre « Professions » (version 0.75.0,
// lot 4) : logique sans navigateur (testée sous Node). Les données
// (data/carte.json, produit par outils/importer-carte.mjs) sont lues à la
// demande, à l'ouverture de l'onglet : fond IGN embarqué, densités pour
// 100 000 habitants publiées par la DREES (ou calculées, infirmiers).
//
// La couleur est toujours doublée par la valeur : info-bulle de chaque
// territoire, légende des classes et tableau équivalent, trié.

export const NIVEAUX = { departements: 'Départements', regions: 'Régions' };
// Palette séquentielle (clair → foncé), contrastes vérifiés sur fond clair et sombre ;
// la classe la plus claire garde un contour visible.
export const PALETTE = ['#e3ecf6', '#b4cbe6', '#7fa6d2', '#4a7bb7', '#1f4f8c'];
export const SANS_DONNEE = '#d9d9d9';

const nf1 = v => v.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
export const formaterDensite = v => (v == null ? 'non publié' : nf1(v));

// Bornes de classes par quantiles (k classes), arrondies à l'unité ; valeurs distinctes.
export function classes(valeurs, k = PALETTE.length) {
  const v = valeurs.filter(x => x != null && Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return [];
  const q = p => v[Math.min(v.length - 1, Math.floor(p * v.length))];
  const seuils = [...new Set(Array.from({ length: k - 1 }, (_, i) => Math.round(q((i + 1) / k))))].filter(s => s > v[0] && s <= v[v.length - 1]);
  const bornes = [Math.floor(v[0]), ...seuils, Math.ceil(v[v.length - 1])];
  const n = bornes.length - 1;
  // couleurs réparties sur la palette quand il y a moins de classes que de couleurs
  return Array.from({ length: n }, (_, i) => ({ min: bornes[i], max: bornes[i + 1], couleur: PALETTE[n === 1 ? PALETTE.length - 1 : Math.round(i * (PALETTE.length - 1) / (n - 1))] }));
}
export const classeDe = (cl, v) => (v == null ? null : cl.findIndex((c, i) => v < c.max || i === cl.length - 1));

// Choix par défaut et choix valides (profession, exercice, niveau, année).
export function choixValides(carte, choix = {}, anneeVue = null) {
  const p = carte.professions.find(x => x.id === choix.profession) || carte.professions[0];
  const exercices = Object.keys(p.exercices);
  const exercice = exercices.includes(choix.exercice) ? choix.exercice : exercices[0];
  const niveau = NIVEAUX[choix.niveau] ? choix.niveau : 'departements';
  const annees = p.annees.map(Number);
  // année : celle choisie, sinon celle de la vue si elle est publiée, sinon la dernière
  const annee = annees.includes(+choix.annee) ? +choix.annee : annees.includes(+anneeVue) ? +anneeVue : annees[annees.length - 1];
  return { profession: p.id, exercice, niveau, annee, exercices, annees };
}

// Contenu de la carte : territoires (code, nom, valeur, classe), France
// entière, classes, provenance, choix valides.
export function donneesCarte(carte, choix = {}, anneeVue = null) {
  const c = choixValides(carte, choix, anneeVue);
  const p = carte.professions.find(x => x.id === c.profession);
  const serie = p.exercices[c.exercice];
  const enr = serie[c.niveau];
  const valeurs = (enr && enr.par_annee[c.annee]) || {};
  const fond = carte.fond[c.niveau];
  const territoires = Object.entries(fond).map(([code, t]) => ({ code, nom: t.nom, valeur: valeurs[code] != null ? valeurs[code] : null }));
  const cl = classes(territoires.map(t => t.valeur));
  for (const t of territoires) t.classe = classeDe(cl, t.valeur);
  const fr = serie.france && serie.france.par_annee[c.annee] ? serie.france.par_annee[c.annee].FR : null;
  const tri = [...territoires].sort((a, b) => (a.valeur == null) - (b.valeur == null) || (b.valeur || 0) - (a.valeur || 0) || a.nom.localeCompare(b.nom, 'fr'));
  return {
    ...c, libelle: p.libelle, libelleExercice: (p.libelles_exercices || {})[c.exercice] || carte.exercices[c.exercice], libellesExercices: { ...carte.exercices, ...(p.libelles_exercices || {}) }, territoires, tableau: tri, classes: cl, france: fr,
    sansDonnee: territoires.filter(t => t.valeur == null).map(t => t.nom),
    statut: enr ? enr.statut : null, source: enr ? enr.source : null, reference: enr ? enr.reference : null, methode: enr ? enr.methode || null : null,
    unite: enr ? enr.unite : 'pour 100 000 habitants', aValider: !!(carte.a_valider || p.a_valider),
  };
}

// Phrase de synthèse (titre-message de la carte), sans chiffre écrit à la main.
export function messageCarte(d) {
  const v = d.tableau.filter(t => t.valeur != null);
  if (!v.length) return `${d.libelle} : aucune densité publiée en ${d.annee}`;
  const haut = v[0], bas = v[v.length - 1];
  return `${d.libelle} (${d.libelleExercice.toLowerCase()}) en ${d.annee} : de ${formaterDensite(bas.valeur)} (${bas.nom}) à ${formaterDensite(haut.valeur)} (${haut.nom}) pour 100 000 habitants${d.france != null ? `, ${formaterDensite(d.france)} en France entière` : ''}`;
}
