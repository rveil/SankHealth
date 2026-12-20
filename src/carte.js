// Fenêtre « i » du périmètre « Professions » (version 0.75.0, lot 4 ; vues
// liées en 0.78.0) : logique sans navigateur (testée sous Node). Les données
// (data/carte.json, produit par outils/importer-carte.mjs) sont lues à la
// demande : fond IGN embarqué, effectifs et densités pour 100 000 habitants
// de la DREES (RPPS depuis 2012 ; infirmières : SNDS et Base Tous salariés),
// par profession, mode d'exercice, département, région et France entière.
//
// Vues liées : une barre de filtres (profession, mode d'exercice, indicateur,
// période), une carte, une courbe (France entière, et le territoire choisi
// en surimpression) et un tableau années × modes. Cliquer un territoire
// filtre la courbe et le tableau. La couleur est toujours doublée par la
// valeur (info-bulle, légende, tableau).

export const NIVEAUX = { departements: 'Départements', regions: 'Régions' };
export const INDICATEURS = { effectif: 'Effectif', densite: 'Densité', tendance: 'Tendance' };
export const MODES = ['ensemble', 'liberal', 'salarie'];
// Tendance (évolution annuelle moyenne de la densité, en %) : sept classes, seuils symétriques
// (proposition à valider par l'auteur), comme l'échelle de la comparaison du diagramme.
export const SEUILS_TENDANCE = [0.5, 1.5, 3];
export const CLASSES_TENDANCE = ['moins-3', 'moins-2', 'moins-1', 'comme', 'plus-1', 'plus-2', 'plus-3'];
export const SANS_DONNEE = '#d9d9d9';

const nf0 = v => Math.round(v).toLocaleString('fr-FR');
const nf1 = v => v.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const signe = v => (v > 0 ? '+' : v < 0 ? '−' : '') + nf1(Math.abs(v));
// format : effectif, densite, tendance (% par an) ou ecart (tendance par rapport à la France entière, en points par an)
export const formaterValeur = (v, format) => (v == null ? 'non publié' : format === 'effectif' ? nf0(v) : format === 'tendance' ? `${signe(v)} % par an` : format === 'ecart' ? `${signe(v)} pt par an` : nf1(v));
// compatibilité : densité au dixième
export const formaterDensite = v => formaterValeur(v, 'densite');

// Bornes de classes par quantiles (k classes), arrondies ; valeurs distinctes.
export function classes(valeurs, k = 5) {
  const v = valeurs.filter(x => x != null && Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return [];
  const q = p => v[Math.min(v.length - 1, Math.floor(p * v.length))];
  const seuils = [...new Set(Array.from({ length: k - 1 }, (_, i) => Math.round(q((i + 1) / k))))].filter(s => s > v[0] && s <= v[v.length - 1]);
  const bornes = [Math.floor(v[0]), ...seuils, Math.ceil(v[v.length - 1])];
  return Array.from({ length: bornes.length - 1 }, (_, i) => ({ min: bornes[i], max: bornes[i + 1], rang: i, nombre: bornes.length - 1 }));
}
export const classeDe = (cl, v) => (v == null ? null : cl.findIndex((c, i) => v < c.max || i === cl.length - 1));
// Classe de tendance (sept classes) d'une évolution en % par an.
export function classeTendance(v) {
  if (v == null) return null;
  const [s1, s2, s3] = SEUILS_TENDANCE, a = Math.abs(v);
  if (a < s1) return 'comme';
  const n = a < s2 ? 1 : a < s3 ? 2 : 3;
  return (v > 0 ? 'plus-' : 'moins-') + n;
}

// Évolution annuelle moyenne (en %) entre deux valeurs.
export const tcam = (debut, fin, n) => (debut > 0 && fin > 0 && n > 0 ? (Math.pow(fin / debut, 1 / n) - 1) * 100 : null);

// Choix valides (profession, mode, indicateur, niveau, période, référence, territoire).
export function choixValides(carte, choix = {}, anneeVue = null) {
  const p = carte.professions.find(x => x.id === choix.profession) || carte.professions[0];
  const modes = p.modes;
  const mode = modes.includes(choix.mode || choix.exercice) ? (choix.mode || choix.exercice) : modes[0];
  const indicateur = INDICATEURS[choix.indicateur] ? choix.indicateur : 'densite';
  const niveau = NIVEAUX[choix.niveau] ? choix.niveau : 'departements';
  const annees = p.annees.map(Number);
  // fin : celle choisie, sinon l'année de la vue si elle est publiée, sinon la dernière
  const fin = annees.includes(+choix.fin) ? +choix.fin : annees.includes(+choix.annee) ? +choix.annee : annees.includes(+anneeVue) ? +anneeVue : annees[annees.length - 1];
  const avant = annees.filter(a => a < fin);
  const debut = avant.includes(+choix.debut) ? +choix.debut : avant.length ? avant[Math.max(0, avant.length - 5)] : fin;
  const reference = choix.reference === 'france' ? 'france' : 'absolue';
  const fond = carte.fond[niveau];
  const territoire = choix.territoire && fond[choix.territoire] ? choix.territoire : null;
  return { profession: p.id, mode, indicateur, niveau, annee: fin, fin, debut, reference, territoire, modes, annees };
}

const valeurDe = (p, indic, mode, niveau, annee, code) => {
  const r = p.indicateurs[indic] && p.indicateurs[indic][mode] && p.indicateurs[indic][mode][niveau];
  const v = r && r.par_annee[annee] ? r.par_annee[annee][code] : null;
  return v == null ? null : v;
};
const libellesModes = (carte, p) => ({ ...carte.exercices, ...(p.libelles_exercices || {}) });

// Contenu des vues liées.
export function donneesCarte(carte, choix = {}, anneeVue = null) {
  const c = choixValides(carte, choix, anneeVue);
  const p = carte.professions.find(x => x.id === c.profession);
  const L = libellesModes(carte, p);
  const fond = carte.fond[c.niveau];
  const n = c.fin - c.debut;
  const tendanceDe = (niveau, code) => tcam(valeurDe(p, 'densite', c.mode, niveau, c.debut, code), valeurDe(p, 'densite', c.mode, niveau, c.fin, code), n);
  const tFrance = tendanceDe('france', 'FR');
  const valeurCarte = code => {
    if (c.indicateur !== 'tendance') return valeurDe(p, c.indicateur, c.mode, c.niveau, c.fin, code);
    const t = tendanceDe(c.niveau, code);
    return t == null ? null : c.reference === 'france' && tFrance != null ? t - tFrance : t;
  };
  const territoires = Object.entries(fond).map(([code, t]) => ({ code, nom: t.nom, valeur: valeurCarte(code) }));
  let legende;
  if (c.indicateur === 'tendance') {
    for (const t of territoires) t.classe = classeTendance(t.valeur);
    const [s1, s2, s3] = SEUILS_TENDANCE, u = c.reference === 'france' ? ' pt' : ' %';
    const bornes = { 'moins-3': `moins de −${nf1(s3)}${u}`, 'moins-2': `−${nf1(s3)} à −${nf1(s2)}${u}`, 'moins-1': `−${nf1(s2)} à −${nf1(s1)}${u}`, comme: `−${nf1(s1)} à +${nf1(s1)}${u}`, 'plus-1': `+${nf1(s1)} à +${nf1(s2)}${u}`, 'plus-2': `+${nf1(s2)} à +${nf1(s3)}${u}`, 'plus-3': `plus de +${nf1(s3)}${u}` };
    legende = CLASSES_TENDANCE.map(k => ({ cle: k, texte: bornes[k] }));
  } else {
    const cl = classes(territoires.map(t => t.valeur));
    for (const t of territoires) t.classe = classeDe(cl, t.valeur);
    legende = cl.map((x, i) => ({ cle: i, rang: i, nombre: cl.length, texte: `${i === 0 ? formaterValeur(x.min, c.indicateur) + ' à ' : 'jusqu’à '}${formaterValeur(x.max, c.indicateur)}` }));
  }
  // courbe : effectif ou densité (la tendance se lit sur la densité), France et territoire choisi
  const indicCourbe = c.indicateur === 'effectif' ? 'effectif' : 'densite';
  const annees = c.annees.filter(a => a >= c.debut && a <= c.fin);
  const serie = (niveau, code) => annees.map(a => ({ annee: a, valeur: valeurDe(p, indicCourbe, c.mode, niveau, a, code) })).filter(x => x.valeur != null);
  const nomTerritoire = c.territoire ? fond[c.territoire].nom : 'France entière';
  // tableau : années × modes, pour le territoire choisi (France entière par défaut)
  const [nivT, codeT] = c.territoire ? [c.niveau, c.territoire] : ['france', 'FR'];
  const tableau = {
    indicateur: indicCourbe, territoire: nomTerritoire, modes: c.modes.map(m => ({ id: m, libelle: L[m] })),
    lignes: [...annees].reverse().map(a => ({ annee: a, valeurs: c.modes.map(m => formaterValeur(valeurDe(p, indicCourbe, m, nivT, a, codeT), indicCourbe)) })),
  };
  const enr = p.indicateurs[c.indicateur === 'tendance' ? 'densite' : c.indicateur][c.mode][c.niveau];
  const tri = [...territoires].sort((a, b) => (a.valeur == null) - (b.valeur == null) || (b.valeur || 0) - (a.valeur || 0) || a.nom.localeCompare(b.nom, 'fr'));
  return {
    ...c, format: c.indicateur === 'tendance' && c.reference === 'france' ? 'ecart' : c.indicateur, libelle: p.libelle, libelleMode: L[c.mode], libellesModes: L, territoires, tableauCarte: tri, legende,
    france: c.indicateur === 'tendance' ? tFrance : valeurDe(p, c.indicateur, c.mode, 'france', c.fin, 'FR'),
    courbe: { indicateur: indicCourbe, france: serie('france', 'FR'), territoire: c.territoire ? { nom: nomTerritoire, points: serie(c.niveau, c.territoire) } : null },
    tableau, ruptures: p.ruptures || [], nomTerritoire,
    sansDonnee: territoires.filter(t => t.valeur == null).map(t => t.nom),
    statut: enr ? enr.statut : null, source: enr ? enr.source : null, referenceSource: enr ? enr.reference : null, methode: enr ? enr.methode || null : null,
    unite: c.indicateur === 'effectif' ? 'personnes' : c.indicateur === 'densite' ? 'pour 100 000 habitants' : c.reference === 'france' ? 'points d’évolution annuelle de la densité, par rapport à la France entière' : 'évolution annuelle moyenne de la densité',
    aValider: !!(carte.a_valider || p.a_valider),
  };
}

// Phrase de synthèse (titre-message), sans chiffre écrit à la main.
export function messageCarte(d) {
  const v = d.tableauCarte.filter(t => t.valeur != null);
  const quoi = `${d.libelle} (${d.libelleMode.toLowerCase()})`;
  if (!v.length) return `${quoi} : aucune valeur publiée`;
  const haut = v[0], bas = v[v.length - 1], f = x => formaterValeur(x, d.format);
  if (d.indicateur === 'tendance') {
    const ref = d.reference === 'france' ? ', par rapport à la France entière' : '';
    return `${quoi}, densité de ${d.debut} à ${d.fin}${ref} : de ${f(bas.valeur)} (${bas.nom}) à ${f(haut.valeur)} (${haut.nom})${d.france != null ? ` ; France entière ${formaterValeur(d.france, 'tendance')}` : ''}`;
  }
  const u = d.indicateur === 'effectif' ? '' : ' pour 100 000 habitants';
  return `${quoi} en ${d.fin} : de ${f(bas.valeur)} (${bas.nom}) à ${f(haut.valeur)} (${haut.nom})${u}${d.france != null ? `, ${f(d.france)} en France entière` : ''}`;
}

// Nuancier de k classes à partir d'une couleur de base (mélange avec le blanc,
// la classe la plus haute légèrement assombrie) : bleu des salaires, vert des
// revenus libéraux, bleu-vert (mélange des deux) pour l'ensemble.
const hexVersRvb = h => { const x = h.replace('#', ''); const v = x.length === 3 ? x.split('').map(c => c + c).join('') : x; return [0, 2, 4].map(i => parseInt(v.slice(i, i + 2), 16)); };
const rvbVersHex = r => '#' + r.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
export const melanger = (a, b, t) => { const x = hexVersRvb(a), y = hexVersRvb(b); return rvbVersHex(x.map((v, i) => v + (y[i] - v) * t)); };
export function nuancier(base, k = 5) {
  if (!/^#[0-9a-f]{3,6}$/i.test(base || '')) base = '#4a7bb7';
  const parts = k === 1 ? [1] : Array.from({ length: k }, (_, i) => 0.18 + 0.82 * i / (k - 1));
  return parts.map((t, i) => (i === k - 1 && k > 1 ? melanger(base, '#000000', 0.2) : melanger('#ffffff', base, t)));
}
export const couleurMode = (mode, couleurs) => (mode === 'salarie' ? couleurs.salaires : mode === 'liberal' ? couleurs.revenus : melanger(couleurs.salaires, couleurs.revenus, 0.5));
