// Repères des principales revalorisations tarifaires des professions
// libérales conventionnées (version 0.67.0, décisions de l'auteur du
// 14 décembre 2026) : data/revalorisations.json.
//
// Chaque mesure est un enregistrement chiffré (ancien et nouveau tarif,
// métropole) daté par sa date d'effet et sourcé par le texte publié au
// Journal officiel qui la fixe. Un repère situe une mesure dans le temps : il
// n'explique pas à lui seul l'évolution d'une courbe annuelle. La liste n'est
// pas exhaustive.
//
// Sans dépendance au navigateur.

const ESPACE = ' ';
export const euros = v => (Number.isInteger(v) ? String(v) : v.toFixed(2).replace('.', ',')) + ESPACE + '€';


const anneeDe = m => +m.date_effet.slice(0, 4);

// Mesures qui concernent un bloc du diagramme : celles de l'offreur, de sa
// famille (pour une famille : celles de ses offreurs) ou de son offreur parent
// (pour un membre de niveau 2, par exemple les généralistes hors MEP).
export function revalorisationsDe(donnees, modele, id) {
  const R = donnees.revalorisations;
  if (!R || !id) return [];
  const ids = new Set([id]);
  let parent = null;
  if (modele) {
    for (const [o, f] of Object.entries(modele.AGG_ACTEUR_MAP || {})) if (f === id) ids.add(o);
    if (modele.NIVEAUX && modele.NIVEAUX.estMembre && modele.NIVEAUX.estMembre(id)) parent = modele.NIVEAUX.membre(id).parent;
  }
  // un membre (spécialité, généralistes hors MEP…) reçoit les mesures de son
  // offreur, sauf celles réservées à d'autres membres (« membres »)
  const concerne = m => m.offreurs.some(o => ids.has(o)) || (m.membres || []).includes(id)
    || (parent && m.offreurs.includes(parent) && (!m.membres || m.membres.includes(id)));
  return R.mesures.filter(concerne).sort((a, b) => a.date_effet.localeCompare(b.date_effet) || a.acte.localeCompare(b.acte, 'fr'));
}

// Regroupement par année d'effet (marques des courbes) : [{ annee, mesures }].
export function parAnnee(mesures) {
  const g = new Map();
  for (const m of mesures) { const a = anneeDe(m); if (!g.has(a)) g.set(a, []); g.get(a).push(m); }
  return [...g.entries()].sort((x, y) => x[0] - y[0]).map(([annee, liste]) => ({ annee, mesures: liste }));
}

// Mesures dont la date d'effet tombe entre le 1er janvier de la première
// année et le 31 décembre de la seconde (comparaison d'années).
export function entreAnnees(mesures, a, b) {
  const [x, y] = [Math.min(a, b), Math.max(a, b)];
  return mesures.filter(m => anneeDe(m) >= x && anneeDe(m) <= y);
}

// Libellé court d'une mesure : « G (consultation du généraliste) : 26,50 € → 30 € ».
export function libelleMesure(m) {
  return `${m.acte} : ${tarifs(m)}`;
}

// « 26,50 € → 30 € », ou « AMK 7,6 → AMK 8 » pour un coefficient.
export function tarifs(m) {
  const v = m.tarif.valeurs, t = m.tarif;
  const f = x => (t.unite === '€' ? euros(x) : `${t.lettre ? t.lettre + ' ' : ''}${String(x).replace('.', ',')}`);
  return `${f(v.ancien)} → ${f(v.nouveau)}`;
}

// Date d'effet en toutes lettres courtes : « 22 déc. 2024 ».
const MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
// Date au mois près (« AAAA-MM ») : « nov. 2023 ».
export function dateCourte(iso) {
  const [a, mo, j] = iso.split('-').map(Number);
  return j ? `${j === 1 ? '1er' : j} ${MOIS[mo - 1]} ${a}` : `${MOIS[mo - 1]} ${a}`;
}
