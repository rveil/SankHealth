// État de l'outil dans l'adresse : lecture, écriture, validation.
//
// L'état utile (année, périmètre, niveau de détail, couleurs, style, filtres,
// entité, panneau ouvert, année de comparaison, isolement) est porté par les
// paramètres de l'adresse (« ?annee=2024&perimetre=ondam&entite=mg »). Seules
// les valeurs qui diffèrent de la vue par défaut sont écrites. Une valeur
// invalide est ignorée : le réglage retombe sur sa valeur par défaut.
//
// Module sans dépendance au navigateur (testable par node --test).

export const PANNEAUX = ['fiche', 'tableau', 'limites', 'explorer', 'aide'];
// Lectures guidées : la démo (« parcours=demo », ou le raccourci « ?demo ») et
// les questions d'« Explorer ». Les parcours par profil de lecteur ont été
// remplacés : leurs anciens liens ouvrent la démo, et « panneau=parcours »
// (ancien choix du parcours) ouvre « Explorer ».
export const DEMO = 'demo';
const ANCIENS_PARCOURS = ['decideur', 'professionnel', 'grand_public'];
export const COULEURS = ['neutre', 'amont', 'aval'];
export const STYLES = ['sobre', 'editorial'];
export const PERIMETRES = ['csbm', 'ondam', 'dcsi'];
export const FILTRES_FINANCEUR = ['secu', 'amc', 'menages'];
export const FILTRES_DESTINATION = ['salaires', 'revenus', 'charges', 'biens', 'prelevements'];
const DETAILS = ['fin', 'off', 'dest'];

// Vue par défaut.
export function etatParDefaut(modele) {
  return {
    year: modele.DEFAULT_YEAR, perimetre: 'csbm', detail: { fin: false, off: false, dest: false },
    colorMode: 'neutre', theme: 'sobre', activeFin: null, activeGroup: null, profession: '',
    entite: null, panneau: null, isoler: false, comparer: null, parcours: null, etape: 0,
  };
}

// Identifiants de nœuds connus, toutes vues confondues (entité valide).
export function identifiantsConnus(modele) {
  if (modele._ids) return modele._ids;
  const ids = new Set([
    ...modele.FINANCEURS.map(f => f.id), ...modele.FIN_DETAIL.map(f => f.id),
    ...modele.ACTEURS.map(a => a.id), ...modele.AGG_ACTEURS.map(a => a.id),
    ...modele.DESTINATIONS.map(d => d.id), ...modele.AGG_DEST.map(d => d.id),
    ...modele.SO.flatMap(s => s.postes),
    ...PERIMETRES.map(p => 'perimetre.' + p),
  ]);
  Object.defineProperty(modele, '_ids', { value: ids, enumerable: false });
  return ids;
}

// Lit l'état depuis une chaîne de paramètres (« ?a=b&c=d » ou « a=b&c=d »).
// parcours : identifiants de parcours valides (facultatif) ; organismes :
// identifiants d'entités « org.<id> » valides (facultatif, lot 5).
export function lireEtat(chaine, modele, parcours = [], organismes = []) {
  const e = etatParDefaut(modele);
  let p;
  try { p = new URLSearchParams(chaine || ''); } catch { return e; }
  const annees = Object.keys(modele.YEARS);
  const annee = p.get('annee');
  if (annee && annees.includes(annee)) e.year = +annee;
  const perimetre = p.get('perimetre');
  if (PERIMETRES.includes(perimetre)) e.perimetre = perimetre;
  const detail = p.get('detail');
  if (detail) for (const d of detail.split(',')) if (DETAILS.includes(d)) e.detail[d] = true;
  const couleurs = p.get('couleurs');
  if (COULEURS.includes(couleurs)) e.colorMode = couleurs;
  const style = p.get('style');
  if (STYLES.includes(style)) e.theme = style;
  const fin = p.get('financeur');
  if (FILTRES_FINANCEUR.includes(fin)) e.activeFin = fin;
  const dest = p.get('destination');
  if (FILTRES_DESTINATION.includes(dest)) e.activeGroup = dest;
  const prof = p.get('profession');
  if (prof && modele.PROFESSIONS.some(x => x.id === prof)) e.profession = prof;
  const entite = p.get('entite');
  if (entite && (identifiantsConnus(modele).has(entite) || organismes.includes(entite))) e.entite = entite;
  const panneau = p.get('panneau') === 'parcours' ? 'explorer' : p.get('panneau');
  if (PANNEAUX.includes(panneau)) e.panneau = panneau;
  if (e.panneau === 'fiche' && !e.entite) e.panneau = null;
  // un organisme n'est pas un nœud du diagramme : rien à isoler
  if (p.get('isoler') === '1' && e.entite && !organismes.includes(e.entite)) e.isoler = true;
  const comparer = p.get('comparer');
  if (comparer && annees.includes(comparer) && +comparer !== e.year) e.comparer = +comparer;
  const parc = p.get('parcours');
  if ((p.has('demo') || ANCIENS_PARCOURS.includes(parc)) && parcours.includes(DEMO)) {
    e.parcours = DEMO;
    const etape = parseInt(p.get('demo'), 10);
    e.etape = etape > 0 ? etape - 1 : 0;
  } else if (parc && parcours.includes(parc)) {
    e.parcours = parc;
    const etape = parseInt(p.get('etape'), 10);
    e.etape = etape > 0 ? etape - 1 : 0;
  }
  return e;
}

// Écrit l'état en paramètres (sans « ? »), dans un ordre stable.
export function ecrireEtat(e, modele) {
  const d = etatParDefaut(modele);
  const p = new URLSearchParams();
  if (e.year !== d.year) p.set('annee', String(e.year));
  if (e.perimetre !== d.perimetre) p.set('perimetre', e.perimetre);
  const det = DETAILS.filter(k => e.detail && e.detail[k]);
  if (det.length) p.set('detail', det.join(','));
  if (e.colorMode !== d.colorMode) p.set('couleurs', e.colorMode);
  if (e.theme !== d.theme) p.set('style', e.theme);
  if (e.activeFin) p.set('financeur', e.activeFin);
  if (e.activeGroup) p.set('destination', e.activeGroup);
  if (e.profession) p.set('profession', e.profession);
  if (e.entite) p.set('entite', e.entite);
  if (e.isoler && e.entite) p.set('isoler', '1');
  if (e.panneau && !(e.panneau === 'fiche' && !e.entite)) p.set('panneau', e.panneau);
  if (e.comparer != null && e.comparer !== e.year) p.set('comparer', String(e.comparer));
  if (e.parcours) { p.set('parcours', e.parcours); p.set('etape', String((e.etape || 0) + 1)); }
  return p.toString();
}

// Champs de l'état portés par l'adresse.
export const CHAMPS_ADRESSE = Object.keys({
  year: 0, perimetre: 0, detail: 0, colorMode: 0, theme: 0, activeFin: 0, activeGroup: 0, profession: 0,
  entite: 0, panneau: 0, isoler: 0, comparer: 0, parcours: 0, etape: 0,
});
