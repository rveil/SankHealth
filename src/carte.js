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
export const INDICATEURS = { effectif: 'Effectifs', densite: 'Densité', tendance: 'Tendance' };
export const MODES = ['ensemble', 'liberal', 'salarie'];
export const SANS_DONNEE = '#d9d9d9';
// Courbe d'un territoire choisi, pour les nombres (effectifs, établissements, lits et places ; décision de
// l'auteur, 0.83) : les vrais nombres du territoire, ensemble et sous-ensembles, sans la France entière, sur
// un axe à sa mesure partant de zéro, en graduations entières. La densité garde l'axe commun à tous les
// territoires et la France entière en pointillé. Un seul réglage pour les deux cartes.
export const NOMBRES_DU_TERRITOIRE = true;
// Bornes des dégradés continus (version 0.78.0, décision de l'auteur) : 5e et
// 95e centiles des territoires affichés ; au-delà, la couleur sature.
export const CENTILES = [0.05, 0.95];

const nf0 = v => Math.round(v).toLocaleString('fr-FR');
const nf1 = v => v.toLocaleString('fr-FR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const signe = v => (v > 0 ? '+' : v < 0 ? '−' : '') + nf1(Math.abs(v));
// format : effectif, densite, tendance (% par an) ou ecart (tendance par rapport à la France entière, en points par an)
export const formaterValeur = (v, format) => (v == null ? 'non publié' : format === 'effectif' ? nf0(v) : format === 'tendance' ? `${signe(v)} % par an` : format === 'ecart' ? `${signe(v)} pt par an` : nf1(v));
// compatibilité : densité au dixième
export const formaterDensite = v => formaterValeur(v, 'densite');

// Date de situation d'une année de série : RPPS au 1er janvier ; infirmières en fin d'année.
export const dateSituation = (annee, situation, court = false) => (situation === 'fin_annee' ? `fin ${annee}` : `1er ${court ? 'janv.' : 'janvier'} ${annee}`);
export const auDate = (annee, situation) => (situation === 'fin_annee' ? `fin ${annee}` : `au 1er janvier ${annee}`);

// Centile (interpolation linéaire) d'une liste de valeurs.
export function centile(valeurs, p) {
  const v = valeurs.filter(x => x != null && Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return null;
  const i = (v.length - 1) * p, a = Math.floor(i), b = Math.ceil(i);
  return v[a] + (v[b] - v[a]) * (i - a);
}
// Position (0 à 1) d'une valeur dans [min, max], saturée aux bornes.
export const position = (v, min, max) => (v == null ? null : max > min ? Math.max(0, Math.min(1, (v - min) / (max - min))) : 0.5);

// Évolution annuelle moyenne (en %) entre deux valeurs.
export const tcam = (debut, fin, n) => (debut > 0 && fin > 0 && n > 0 ? (Math.pow(fin / debut, 1 / n) - 1) * 100 : null);

// Choix valides (profession, mode, indicateur, niveau, période, référence, territoire).
// Période par défaut (décision de l'auteur) : toute la série publiée, jusqu'à la situation
// de fin de l'année de la vue (RPPS au 1er janvier N+1 ; infirmières, fin N).
export function choixValides(carte, choix = {}, anneeVue = null) {
  const p = carte.professions.find(x => x.id === choix.profession) || carte.professions[0];
  const modes = p.modes;
  const mode = modes.includes(choix.mode || choix.exercice) ? (choix.mode || choix.exercice) : modes[0];
  const indicateur = INDICATEURS[choix.indicateur] ? choix.indicateur : Object.keys(INDICATEURS)[0]; // le premier bouton (version 0.89 ; densité jusque-là)
  const niveau = NIVEAUX[choix.niveau] ? choix.niveau : 'departements';
  const annees = p.annees.map(Number);
  const situation = p.situation || 'premier_janvier';
  const finVue = anneeVue == null ? null : +anneeVue + (situation === 'premier_janvier' ? 1 : 0);
  const fin = annees.includes(+choix.fin) ? +choix.fin : annees.includes(finVue) ? finVue : annees[annees.length - 1];
  const avant = annees.filter(a => a < fin);
  const debut = avant.includes(+choix.debut) ? +choix.debut : avant.length ? avant[0] : fin;
  const reference = choix.reference === 'france' ? 'france' : 'absolue';
  const fond = carte.fond[niveau];
  const territoire = choix.territoire && fond[choix.territoire] ? choix.territoire : null;
  return { profession: p.id, mode, indicateur, niveau, annee: fin, fin, debut, reference, territoire, modes, annees, situation };
}

const valeurDe = (p, indic, mode, niveau, annee, code) => {
  const r = p.indicateurs[indic] && p.indicateurs[indic][mode] && p.indicateurs[indic][mode][niveau];
  const v = r && r.par_annee[annee] ? r.par_annee[annee][code] : null;
  return v == null ? null : v;
};
const libellesModes = (carte, p) => ({ ...carte.exercices, ...(p.libelles_exercices || {}) });

// Graduations « rondes » d'un intervalle (pour la légende continue).
function arrondiLisible(x) {
  if (!x) return 0;
  const e = Math.pow(10, Math.floor(Math.log10(Math.abs(x))) - 1);
  return Math.round(x / e) * e;
}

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
  // mode « Ensemble » (0.83) : les sous-ensembles (libéral ou mixte, salarié) pour les camemberts de la carte
  // et les courbes ; les parts se calculent sur la somme des modes (ensemble et somme diffèrent parfois d'une
  // unité, par arrondi), la valeur affichée reste l'ensemble publié. Infirmiers : pas de mode « Ensemble »
  const sousModes = c.mode === 'ensemble' ? c.modes.filter(m => m !== 'ensemble') : [];
  const partsDe = (niveau, code) => (sousModes.length && c.indicateur === 'effectif' ? sousModes.map(m => ({ id: m, libelle: L[m], valeur: valeurDe(p, 'effectif', m, niveau, c.fin, code) })) : null);
  const territoires = Object.entries(fond).map(([code, t]) => ({ code, nom: t.nom, valeur: valeurCarte(code), parts: partsDe(c.niveau, code) }));
  // échelle de couleurs unique pour les départements et les régions (retouche de l'auteur, 0.81) : les
  // bornes sont calculées sur les départements (niveau le plus fin), pour l'indicateur, la profession, le
  // mode et la période, puis appliquées telles quelles aux régions (moyennes : une partie de l'échelle)
  const valeurCarteDe = (niveau, code) => {
    if (c.indicateur !== 'tendance') return valeurDe(p, c.indicateur, c.mode, niveau, c.fin, code);
    const t = tendanceDe(niveau, code);
    return t == null ? null : c.reference === 'france' && tFrance != null ? t - tFrance : t;
  };
  const valeurs = c.indicateur === 'effectif' ? territoires.map(t => t.valeur) : Object.keys(carte.fond.departements).map(code => valeurCarteDe('departements', code));
  // échelle : dégradé continu borné aux centiles (densité, tendance) ; cercles proportionnels (effectif)
  let echelle;
  if (c.indicateur === 'tendance') {
    const borne = Math.max(Math.abs(centile(valeurs, CENTILES[0]) || 0), Math.abs(centile(valeurs, CENTILES[1]) || 0)) || 1;
    echelle = { type: 'divergent', min: -borne, max: borne };
  } else if (c.indicateur === 'densite') {
    echelle = { type: 'sequentiel', min: centile(valeurs, CENTILES[0]), max: centile(valeurs, CENTILES[1]) };
  } else {
    echelle = { type: 'cercles', max: Math.max(0, ...valeurs.filter(v => v != null)) };
  }
  for (const t of territoires) {
    t.position = echelle.type === 'cercles' ? null : position(t.valeur, echelle.min, echelle.max);
    t.sature = echelle.type !== 'cercles' && t.valeur != null && (t.valeur < echelle.min || t.valeur > echelle.max);
  }
  if (echelle.type === 'cercles') {
    // tailles de référence : maximum arrondi, son quart, son seizième (surface ∝ effectif)
    const m = arrondiLisible(echelle.max);
    echelle.reperes = [m, arrondiLisible(m / 4), arrondiLisible(m / 16)].filter((v, i, a) => v > 0 && a.indexOf(v) === i);
  } else {
    const milieu = (echelle.min + echelle.max) / 2;
    // graduations courtes (l'unité est dite par la légende) : « −1,7 % », « +0,5 pt », « 342,1 »
    const court = v => (c.indicateur === 'tendance' ? `${signe(v)}${c.reference === 'france' ? ' pt' : ' %'}` : nf1(v));
    echelle.graduations = [echelle.min, milieu, echelle.max].map(v => ({ valeur: v, texte: court(v) }));
  }
  // courbe : effectif ou densité (la tendance se lit sur la densité), France et territoire choisi
  const indicCourbe = c.indicateur === 'effectif' ? 'effectif' : 'densite';
  const annees = c.annees.filter(a => a >= c.debut && a <= c.fin);
  const serie = (niveau, code, mode = c.mode) => annees.map(a => ({ annee: a, valeur: valeurDe(p, indicCourbe, mode, niveau, a, code) })).filter(x => x.valeur != null);
  // axe vertical commun (retouche de l'auteur, 0.81) : bornes calculées une fois sur tous les territoires du
  // découpage et la France entière, pour l'indicateur, le mode et la période ; le territoire choisi ne change
  // pas l'échelle. Effectifs d'un territoire choisi (décision de l'auteur, 0.83) : ses vrais nombres, sans la
  // France entière, sur un axe à sa mesure partant de zéro (nombresDuTerritoire, plus bas)
  const bornesCourbe = () => {
    const vs = [];
    for (const [niveau, code] of [['france', 'FR'], ...Object.keys(fond).map(k => [c.niveau, k])]) for (const m of [c.mode, ...sousModes]) for (const x of serie(niveau, code, m)) vs.push(x.valeur);
    return vs.length ? [Math.min(...vs), Math.max(...vs)] : null;
  };
  const nombresDuTerritoire = NOMBRES_DU_TERRITOIRE && indicCourbe === 'effectif' && !!c.territoire;
  const nomTerritoire = c.territoire ? fond[c.territoire].nom : 'France entière';
  // tableau : années × modes, pour le territoire choisi (France entière par défaut)
  const [nivT, codeT] = c.territoire ? [c.niveau, c.territoire] : ['france', 'FR'];
  const tableau = {
    indicateur: indicCourbe, territoire: nomTerritoire, modes: c.modes.map(m => ({ id: m, libelle: L[m] })),
    lignes: [...annees].reverse().map(a => ({ annee: a, date: dateSituation(a, c.situation, true), valeurs: c.modes.map(m => formaterValeur(valeurDe(p, indicCourbe, m, nivT, a, codeT), indicCourbe)), bruts: c.modes.map(m => valeurDe(p, indicCourbe, m, nivT, a, codeT)) })),
  };
  // tendance (demande de l'auteur, 0.84) : densité de chaque année de la période pour le territoire choisi (France
  // entière par défaut), évolution sur un an et évolution cumulée depuis le début de la période ; en pied,
  // l'évolution annuelle moyenne que colore la carte (toujours celle du territoire, même quand la carte montre
  // l'écart à la France entière)
  const evolution = (v, ref) => (v != null && ref > 0 ? `${signe(Math.round((v / ref - 1) * 1000) / 10)}\u00a0%` : '—');
  const evolutions = c.indicateur !== 'tendance' ? null : (() => {
    const v = a => valeurDe(p, 'densite', c.mode, nivT, a, codeT), debut = v(annees[0]);
    return {
      territoire: nomTerritoire, moyenne: formaterValeur(tendanceDe(nivT, codeT), 'tendance'),
      lignes: annees.map((a, i) => ({ annee: a, brut: v(a), bruts: i && v(a) != null ? [v(annees[i - 1]) > 0 ? v(a) / v(annees[i - 1]) - 1 : null, debut > 0 ? v(a) / debut - 1 : null] : [null, null], date: dateSituation(a, c.situation, true), densite: formaterValeur(v(a), 'densite'), annuelle: i ? evolution(v(a), v(annees[i - 1])) : '—', cumulee: i ? evolution(v(a), debut) : '—' })).reverse(),
    };
  })();
  const enr = p.indicateurs[c.indicateur === 'tendance' ? 'densite' : c.indicateur][c.mode][c.niveau];
  const tri = [...territoires].sort((a, b) => (a.valeur == null) - (b.valeur == null) || (b.valeur || 0) - (a.valeur || 0) || a.nom.localeCompare(b.nom, 'fr'));
  return {
    ...c, courbeDepuisZero: nombresDuTerritoire, format: c.indicateur === 'tendance' && c.reference === 'france' ? 'ecart' : c.indicateur, libelle: p.libelle, libelleMode: L[c.mode], libellesModes: L, territoires, tableauCarte: tri, echelle,
    dateFin: auDate(c.fin, c.situation), dateDebut: auDate(c.debut, c.situation),
    france: c.indicateur === 'tendance' ? tFrance : valeurDe(p, c.indicateur, c.mode, 'france', c.fin, 'FR'),
    // courbes des sous-ensembles (0.83) : France entière, ou le seul territoire choisi (l'ensemble de la France
    // entière reste alors en pointillé, pour comparaison)
    courbe: { indicateur: indicCourbe, france: serie('france', 'FR'), territoire: c.territoire ? { nom: nomTerritoire, points: serie(c.niveau, c.territoire) } : null,
      sous: sousModes.map(m => ({ id: m, nom: L[m], points: serie(nivT, codeT, m) })),
      bornes: c.indicateur === 'tendance' || nombresDuTerritoire ? null : bornesCourbe(), nombresDuTerritoire },
    tableau, evolutions, ruptures: p.ruptures || [], nomTerritoire,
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
    const debut = d.situation === 'fin_annee' ? `fin ${d.debut}` : `1er janvier ${d.debut}`, fin = d.situation === 'fin_annee' ? `fin ${d.fin}` : `1er janvier ${d.fin}`;
    return `${quoi}, densité du ${debut} au ${fin}${ref} : de ${f(bas.valeur)} (${bas.nom}) à ${f(haut.valeur)} (${haut.nom})${d.france != null ? ` ; France entière ${formaterValeur(d.france, 'tendance')}` : ''}`;
  }
  const u = d.indicateur === 'effectif' ? '' : ' pour 100 000 habitants';
  return `${quoi} ${d.dateFin} : de ${f(bas.valeur)} (${bas.nom}) à ${f(haut.valeur)} (${haut.nom})${u}${d.france != null ? `, ${f(d.france)} en France entière` : ''}`;
}

// Couleurs (version 0.78.0) : dégradés continus. Densité : de la teinte claire du mode
// (bleu des salaires, vert des revenus libéraux, mélange pour l'ensemble) à sa teinte
// foncée ; tendance : bleu (baisse) → gris clair → orange-brun (hausse), les teintes de
// la comparaison du diagramme.
const hexVersRvb = h => { const x = h.replace('#', ''); const v = x.length === 3 ? x.split('').map(c => c + c).join('') : x; return [0, 2, 4].map(i => parseInt(v.slice(i, i + 2), 16)); };
const rvbVersHex = r => '#' + r.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
const estHex = c => /^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(c || '');
export const melanger = (a, b, t) => { const x = hexVersRvb(a), y = hexVersRvb(b); return rvbVersHex(x.map((v, i) => v + (y[i] - v) * t)); };
// Couleur d'une position (0 à 1) sur une suite d'arrêts régulièrement espacés.
export function interpoler(arrets, t) {
  if (t == null) return null;
  const k = Math.max(0, Math.min(1, t)) * (arrets.length - 1), i = Math.min(arrets.length - 2, Math.floor(k));
  return melanger(arrets[i], arrets[i + 1], k - i);
}
export const couleurMode = (mode, couleurs) => (mode === 'salarie' ? couleurs.salaires : mode === 'liberal' ? couleurs.revenus : melanger(couleurs.salaires, couleurs.revenus, 0.5));
// Arrêts du dégradé séquentiel d'une teinte : très clair, la teinte, foncé.
export const arretsSequentiels = base => { const b = estHex(base) ? base : '#4a7bb7'; return [melanger('#ffffff', b, 0.12), b, melanger(b, '#000000', 0.35)]; };
// Arrêts du dégradé divergent : baisse forte, baisse, gris clair, hausse, hausse forte.
export function arretsDivergents(ecart) {
  const c = k => (ecart && estHex(ecart(k)) ? ecart(k) : { 'moins-3': '#061f58', 'moins-1': '#1c66b8', comme: '#555d65', 'plus-1': '#a84f06', 'plus-3': '#640e00' }[k]);
  return [c('moins-3'), c('moins-1'), melanger(c('comme'), '#ffffff', 0.62), c('plus-1'), c('plus-3')];
}

// Centre d'un territoire (cercles proportionnels) : centroïde du plus grand anneau de son chemin SVG.
export function centreDuChemin(d) {
  let meilleur = null;
  for (const anneau of d.split(/[Mm]/).filter(x => x.trim())) {
    const n = anneau.replace(/[Zz]/g, ' ').trim().split(/[\s,]+/).map(Number).filter(Number.isFinite);
    const pts = []; for (let i = 0; i + 1 < n.length; i += 2) pts.push([n[i], n[i + 1]]);
    if (pts.length < 3) continue;
    let a = 0, cx = 0, cy = 0;
    for (let i = 0; i < pts.length; i++) {
      const [x0, y0] = pts[i], [x1, y1] = pts[(i + 1) % pts.length], f = x0 * y1 - x1 * y0;
      a += f; cx += (x0 + x1) * f; cy += (y0 + y1) * f;
    }
    if (!a) continue;
    if (!meilleur || Math.abs(a) > Math.abs(meilleur.a)) meilleur = { a, x: cx / (3 * a), y: cy / (3 * a) };
  }
  return meilleur ? { x: meilleur.x, y: meilleur.y } : null;
}
// Rayon d'un cercle proportionnel (surface ∝ valeur).
export const rayon = (v, max, rmax) => (v > 0 && max > 0 ? rmax * Math.sqrt(v / max) : 0);

// ---- Établissements de santé (version 0.78.0, fenêtre « i » du périmètre « Établissements ») ----
// Nombre d'établissements de la SAE par catégorie (publics : CHU et CHR, centres hospitaliers ;
// privé non lucratif aux tarifs publics : CLCC, autres ; cliniques et autres privés aux tarifs privés), département, région et France entière,
// de 2021 à 2025 (situation de fin d'année) ; ou ce nombre pour 100 000 habitants, la population
// étant celle qu'emploie la DREES pour les densités des médecins (effectif ÷ densité, au 1er janvier
// de l'année suivante).
// Indicateurs (décision de l'auteur, version 0.78.0) : nombre d'établissements et nombre de lits et places
// (cercles proportionnels), lits et places pour 1 000 habitants (dégradé continu borné aux centiles).
export const INDICATEURS_ETAB = { nombre: 'Établissements', capacites: 'Lits et places', densite: 'Lits et places pour 1 000 habitants' };
export const ACTIVITE_TOUTES = 'toutes';
// Types d'établissement (version 0.84, décision de l'auteur) : une seule liste, rangée par statut juridique
// avec l'échelle tarifaire précisée, à la place des filtres « Catégorie » et « Statut juridique », dont 13
// combinaisons sur 24 étaient vides. « feuilles » : catégories élémentaires et disjointes de data/carte.json ;
// « enfants » : partition du type, montrée par les camemberts et les courbes ; « liste » : libellé dans la
// liste, sous son parent ; « bloc » : regroupement du diagramme qui ne suit pas le statut juridique.
export const TYPES_ETAB = [
  { id: 'ensemble', libelle: 'Tous les établissements', court: 'Tous', niveau: 0, enfants: ['public', 'non_lucratif', 'lucratif'] },
  { id: 'public', libelle: 'Publics', niveau: 1, enfants: ['chu_chr', 'ch'] },
  { id: 'chu_chr', libelle: 'CHU et CHR', niveau: 2 },
  { id: 'ch', libelle: 'Centres hospitaliers et autres publics', court: 'CH et autres publics', niveau: 2 },
  { id: 'non_lucratif', libelle: 'Privés non lucratifs', niveau: 1, enfants: ['pnl_tarifs_publics', 'pnl_tarifs_prives'] },
  { id: 'pnl_tarifs_publics', libelle: 'Privés non lucratifs aux tarifs publics', liste: 'Aux tarifs publics', court: 'Non lucratifs, tarifs publics', niveau: 2, enfants: ['clcc', 'pnl_tarifs_publics_autres'] },
  { id: 'clcc', libelle: 'Centres de lutte contre le cancer', court: 'CLCC', niveau: 3 },
  { id: 'pnl_tarifs_publics_autres', libelle: 'Autres privés non lucratifs aux tarifs publics', liste: 'Autres (surtout des ESPIC)', court: 'Autres, tarifs publics', niveau: 3 },
  { id: 'pnl_tarifs_prives', libelle: 'Privés non lucratifs aux tarifs privés', liste: 'Aux tarifs privés', court: 'Non lucratifs, tarifs privés', niveau: 2 },
  { id: 'lucratif', libelle: 'Privés lucratifs (cliniques)', court: 'Privés lucratifs', niveau: 1 },
  { id: 'tarifs_prives', libelle: 'Tous les privés aux tarifs privés', court: 'Privés aux tarifs privés', niveau: 1, bloc: true, enfants: ['pnl_tarifs_prives', 'lucratif'] },
];
const TYPE_ETAB = Object.fromEntries(TYPES_ETAB.map(t => [t.id, t]));
export const feuillesDuType = id => (TYPE_ETAB[id].enfants ? TYPE_ETAB[id].enfants.flatMap(feuillesDuType) : [id]);
// adresses de la version 0.83 (« categorie-tarifs_prives.statut-prive_non_lucratif ») : le type équivalent
const ANCIENS_STATUTS = { ensemble: { public: 'public', prive_non_lucratif: 'non_lucratif', prive_lucratif: 'lucratif' }, tarifs_prives: { prive_non_lucratif: 'pnl_tarifs_prives', prive_lucratif: 'lucratif' } };
export const typeChoisi = choix => { const id = TYPE_ETAB[choix.categorie] ? choix.categorie : 'ensemble'; return (ANCIENS_STATUTS[id] || {})[choix.statut] || id; };
// « Détailler par » (0.83) : camemberts et courbes des lits et places par type d'établissement (les
// sous-types du type choisi, 0.84) ou par activité. Un type sans sous-type impose le détail par activité, une
// activité choisie le détail par type ; les deux, pas de détail. Établissements : pas de ventilation par activité
export const DETAILS_ETAB = { type: 'Type d’établissement', activite: 'Activité' };
// teintes des activités, distinctes de celles des catégories (assets/styles.css, --act-*) : écart lisible sous
// les trois formes de daltonisme, contraste d'au moins 3:1 avec le fond de la carte
export const COULEURS_ACTIVITES = { mco: 'var(--act-mco)', smr: 'var(--act-smr)', psy: 'var(--act-psy)', usld: 'var(--act-usld)' };

function populationDe(carte, niveau, code, annee) {
  const med = (carte.professions || []).find(p => p.id === 'medecins');
  if (!med) return null;
  const e = valeurDe(med, 'effectif', 'ensemble', niveau, annee, code), d = valeurDe(med, 'densite', 'ensemble', niveau, annee, code);
  return e > 0 && d > 0 ? e / d * 1e5 : null;
}

export function choixEtablissements(carte, choix = {}, anneeVue = null) {
  const E = carte.etablissements;
  const categorie = typeChoisi(choix), sousTypes = !!TYPE_ETAB[categorie].enfants;
  const indicateur = INDICATEURS_ETAB[choix.indicateur] ? choix.indicateur : Object.keys(INDICATEURS_ETAB)[0];
  const niveau = NIVEAUX[choix.niveau] ? choix.niveau : 'departements';
  const annees = E.annees.map(Number);
  const fin = annees.includes(+choix.fin) ? +choix.fin : annees.includes(+anneeVue) ? +anneeVue : annees[annees.length - 1];
  const avant = annees.filter(a => a < fin);
  const debut = avant.includes(+choix.debut) ? +choix.debut : avant.length ? avant[0] : fin;
  const territoire = choix.territoire && carte.fond[niveau][choix.territoire] ? choix.territoire : null;
  const activites = E.capacites ? E.capacites.activites : [];
  const activite = activites.some(a => a.id === choix.activite) ? choix.activite : ACTIVITE_TOUTES;
  const parActivite = indicateur !== 'nombre' && activite === ACTIVITE_TOUTES, libre = sousTypes && parActivite;
  const detail = DETAILS_ETAB[choix.detail] ? choix.detail : 'type';
  const detailEffectif = libre ? detail : sousTypes ? 'type' : parActivite ? 'activite' : null;
  return { categorie, indicateur, niveau, fin, debut, territoire, annees, activite, detail, detailEffectif, detailLibre: libre, situation: E.situation || 'fin_annee' };
}

export function donneesEtablissements(carte, choix = {}, anneeVue = null) {
  const c = choixEtablissements(carte, choix, anneeVue);
  const E = carte.etablissements, cat = TYPE_ETAB[c.categorie];
  const fond = carte.fond[c.niveau];
  const feuilles = feuillesDuType;
  const nombre = (categorie, niveau, annee, code) => {
    let t = null;
    for (const f of feuilles(categorie)) {
      const r = E.indicateurs[f][niveau];
      const v = r && r.par_annee[annee] ? r.par_annee[annee][code] : null;
      if (v != null) t = (t || 0) + v;
    }
    return t;
  };
  // lits et places : somme des catégories élémentaires et des activités choisies ; régions = somme de leurs départements
  const K = E.capacites;
  const departementsDe = (niveau, code) => (niveau === 'regions' ? Object.keys(carte.fond.departements).filter(d => carte.fond.departements[d].region === code) : [code]);
  const actsChoisies = !K ? [] : c.activite === ACTIVITE_TOUTES ? K.activites.map(a => a.id) : [c.activite];
  const capacite = (categorie, niveau, annee, code, quoi = ['lits', 'places'], acts = actsChoisies) => {
    if (!K) return null;
    let t = 0;
    for (const a of acts) for (const q of quoi) for (const f of feuilles(categorie)) {
      const r = K.indicateurs[a] && K.indicateurs[a][q] && K.indicateurs[a][q][f];
      if (!r) continue;
      if (niveau === 'france') t += (r.france.par_annee[annee] || {}).FR || 0;
      else for (const d of departementsDe(niveau, code)) t += (r.departements.par_annee[annee] || {})[d] || 0;
    }
    return t;
  };
  // densité : lits et places pour 1 000 habitants, population au 1er janvier de l'année suivante (fin d'année de la SAE)
  const valeur = (categorie, niveau, annee, code, acts = actsChoisies) => {
    if (c.indicateur === 'nombre') return nombre(categorie, niveau, annee, code);
    const n = capacite(categorie, niveau, annee, code, ['lits', 'places'], acts);
    if (c.indicateur === 'capacites' || n == null) return n;
    const pop = populationDe(carte, niveau, code, annee + 1);
    return pop ? n / pop * 1e3 : null;
  };
  // sous-ensembles du détail : { id, libelle, valeur(niveau, annee, code) }
  const libelleCat = id => TYPE_ETAB[id].court || TYPE_ETAB[id].libelle;
  const sousEnsembles = c.detailEffectif === 'type' ? cat.enfants.map(s => ({ id: s, libelle: libelleCat(s), valeur: (niv, a, code) => valeur(s, niv, a, code) }))
    : c.detailEffectif === 'activite' && K ? K.activites.map(x => ({ id: x.id, libelle: x.court.charAt(0).toUpperCase() + x.court.slice(1), valeur: (niv, a, code) => valeur(c.categorie, niv, a, code, [x.id]) }))
    : [];
  const cerclesParts = c.indicateur !== 'densite' && sousEnsembles.length;
  const territoires = Object.entries(fond).map(([code, t]) => ({
    code, nom: t.nom, valeur: valeur(c.categorie, c.niveau, c.fin, code),
    parts: cerclesParts ? sousEnsembles.map(x => ({ id: x.id, libelle: x.libelle, valeur: x.valeur(c.niveau, c.fin, code) })) : null,
    lits: c.indicateur === 'nombre' ? null : capacite(c.categorie, c.niveau, c.fin, code, ['lits']),
    places: c.indicateur === 'nombre' ? null : capacite(c.categorie, c.niveau, c.fin, code, ['places']),
  }));
  const vals = territoires.map(t => t.valeur);
  let echelle;
  if (c.indicateur !== 'densite') {
    const max = Math.max(0, ...vals.filter(v => v != null));
    const m = arrondiLisible(max);
    echelle = { type: 'cercles', max, reperes: [m, arrondiLisible(m / 4), arrondiLisible(m / 16)].filter((v, i, a) => v > 0 && a.indexOf(v) === i) };
  } else {
    // échelle unique pour les départements et les régions (0.81) : bornes calculées sur les départements
    const valsDep = Object.keys(carte.fond.departements).map(code => valeur(c.categorie, 'departements', c.fin, code));
    echelle = { type: 'sequentiel', min: centile(valsDep, CENTILES[0]), max: centile(valsDep, CENTILES[1]) };
    echelle.graduations = [echelle.min, (echelle.min + echelle.max) / 2, echelle.max].map(v => ({ valeur: v, texte: nf1(v) }));
  }
  for (const t of territoires) {
    t.position = echelle.type === 'cercles' ? null : position(t.valeur, echelle.min, echelle.max);
    t.sature = echelle.type !== 'cercles' && t.valeur != null && (t.valeur < echelle.min || t.valeur > echelle.max);
  }
  const format = c.indicateur === 'densite' ? 'densite' : 'effectif';
  const annees = c.annees.filter(a => a >= c.debut && a <= c.fin);
  const [nivT, codeT] = c.territoire ? [c.niveau, c.territoire] : ['france', 'FR'];
  const nomTerritoire = c.territoire ? fond[c.territoire].nom : 'France entière';
  const serie = (niveau, code) => annees.map(a => ({ annee: a, valeur: valeur(c.categorie, niveau, a, code) })).filter(x => x.valeur != null);
  // tableau types × années, pour le territoire choisi (France entière par défaut)
  const tableau = {
    territoire: nomTerritoire, annees: annees.map(a => ({ annee: a, date: dateSituation(a, c.situation, true) })),
    // lignes : tous les types, dans l'ordre de la liste (le regroupement du diagramme seulement s'il est
    // choisi) ; en détail par activité (0.83), le type choisi puis ses activités
    detail: c.detailEffectif === 'activite' ? 'activite' : 'categorie',
    lignes: c.detailEffectif === 'activite'
      ? [{ id: c.categorie, libelle: cat.libelle, court: libelleCat(c.categorie), niveau: 0, valeurs: annees.map(a => formaterValeur(valeur(c.categorie, nivT, a, codeT), format)), bruts: annees.map(a => valeur(c.categorie, nivT, a, codeT)) },
        ...sousEnsembles.map(x => ({ id: x.id, libelle: x.libelle, niveau: 2, valeurs: annees.map(a => formaterValeur(x.valeur(nivT, a, codeT), format)), bruts: annees.map(a => x.valeur(nivT, a, codeT)) }))]
      : TYPES_ETAB.filter(k => !k.bloc || k.id === c.categorie).map(k => ({ id: k.id, libelle: k.libelle, court: libelleCat(k.id), niveau: k.niveau, valeurs: annees.map(a => formaterValeur(valeur(k.id, nivT, a, codeT), format)), bruts: annees.map(a => valeur(k.id, nivT, a, codeT)) })),
  };
  // axe vertical commun à tous les territoires (0.83, comme pour les professionnels ; nombres d'un territoire
  // choisi : axe à sa mesure, voir NOMBRES_DU_TERRITOIRE) : maximum sur la France
  // entière et tous les territoires du découpage, ensemble et sous-ensembles, sur la période ; l'axe part de zéro
  const nombresEtab = NOMBRES_DU_TERRITOIRE && c.indicateur !== 'densite' && !!c.territoire;
  let maxCourbe = 0;
  for (const [niv, code] of [['france', 'FR'], ...Object.keys(fond).map(k => [c.niveau, k])]) for (const a of annees) {
    const v = valeur(c.categorie, niv, a, code);
    if (v > maxCourbe) maxCourbe = v;
    for (const x of sousEnsembles) { const w = x.valeur(niv, a, code); if (w > maxCourbe) maxCourbe = w; }
  }
  const enr = c.indicateur === 'nombre' || !K ? E.indicateurs.chu_chr[c.niveau] : { ...K.indicateurs.mco.lits.ch.departements,
    methode: K.indicateurs.mco.lits.ch.departements.methode + (c.indicateur === 'densite' ? ' Rapportés à la population au 1er janvier de l’année suivante qu’emploie la DREES pour les densités des médecins.' : '') };
  const tri = [...territoires].sort((a, b) => (a.valeur == null) - (b.valeur == null) || (b.valeur || 0) - (a.valeur || 0) || a.nom.localeCompare(b.nom, 'fr'));
  return {
    ...c, format, uniteNombre: c.indicateur === 'nombre' ? 'établissements' : 'lits et places', uniteDensite: 'lits et places pour 1 000 habitants', courbeDepuisZero: true, activites: K ? K.activites : [],
    libelleActivite: c.activite === ACTIVITE_TOUTES ? 'toutes activités' : ((K.activites.find(a => a.id === c.activite) || {}).court || ''), libelle: cat.libelle, types: TYPES_ETAB, territoires, tableauCarte: tri, echelle, nomTerritoire, tableau,
    dateFin: auDate(c.fin, c.situation), dateDebut: auDate(c.debut, c.situation), ruptures: [],
    france: valeur(c.categorie, 'france', c.fin, 'FR'),
    detailsEtab: DETAILS_ETAB, sousEnsembles: sousEnsembles.map(({ id, libelle }) => ({ id, libelle, long: TYPE_ETAB[id] ? TYPE_ETAB[id].libelle : libelle })),
    courbe: { indicateur: format, france: serie('france', 'FR'), territoire: c.territoire ? { nom: nomTerritoire, points: serie(c.niveau, c.territoire) } : null,
      nomEnsemble: c.categorie === 'ensemble' ? 'Ensemble' : (cat.court || cat.libelle), nombresDuTerritoire: nombresEtab,
      bornes: !nombresEtab && maxCourbe > 0 ? [0, maxCourbe] : null,
      sous: sousEnsembles.map(x => ({ id: x.id, nom: x.libelle, points: annees.map(a => ({ annee: a, valeur: x.valeur(nivT, a, codeT) })).filter(p => p.valeur != null) })) },
    sansDonnee: territoires.filter(t => t.valeur == null).map(t => t.nom),
    statut: enr.statut, source: enr.source, methode: enr.methode,
    unite: c.indicateur === 'nombre' ? 'établissements' : c.indicateur === 'capacites' ? 'lits et places' : 'lits et places pour 1 000 habitants',
    aValider: !!E.a_valider,
  };
}

export function messageEtablissements(d) {
  const v = d.tableauCarte.filter(t => t.valeur != null);
  if (!v.length) return `${d.libelle} : aucune valeur publiée`;
  const haut = v[0], bas = v[v.length - 1], f = x => formaterValeur(x, d.format);
  const u = d.indicateur === 'nombre' ? ' établissements' : d.indicateur === 'capacites' ? ' lits et places' : ' lits et places pour 1 000 habitants';
  const act = d.indicateur === 'nombre' ? '' : ` (${d.libelleActivite})`;
  return `${d.libelle}${act}, ${d.dateFin} : de ${f(bas.valeur)} (${bas.nom}) à ${f(haut.valeur)} (${haut.nom})${u}${d.france != null ? `, ${f(d.france)} en France entière` : ''}`;
}

// Graduations « rondes » d'un axe (version 0.78.0) : pas de 1, 2, 2,5 ou 5 × 10^n,
// de trois à cinq graduations, bornes arrondies qui englobent [min, max].
// entier (0.83) : pas entiers seulement (nombres d'établissements, de lits, de personnes d'un territoire)
export function graduationsRondes(min, max, entier = false) {
  if (entier && !(max > min)) max = min + 1;
  if (!(max > min)) { const m = max || 1; min = min - Math.abs(m) * 0.05; max = max + Math.abs(m) * 0.05; }
  for (const cible of [4, 3, 5]) {
    const brut = (max - min) / cible, e = Math.pow(10, Math.floor(Math.log10(brut)));
    for (const k of [1, 2, 2.5, 5, 10]) {
      const pas = k * e;
      if (entier && (pas < 1 || !Number.isInteger(+pas.toPrecision(12)))) continue;
      const bas = Math.floor(min / pas) * pas, haut = Math.ceil(max / pas) * pas, n = Math.round((haut - bas) / pas) + 1;
      if (n >= 3 && n <= 5) return Array.from({ length: n }, (_, i) => +(bas + i * pas).toPrecision(12));
    }
  }
  if (entier) {
    const pas = Math.max(1, Math.ceil((max - min) / 4)), bas = Math.floor(min / pas) * pas, n = Math.ceil((max - bas) / pas) + 1;
    return Array.from({ length: Math.max(2, n) }, (_, i) => bas + i * pas);
  }
  const pas = (max - min) / 3;
  return [0, 1, 2, 3].map(i => min + i * pas);
}
// Libellé d'une graduation : séparateur de milliers français, décimales seulement si le pas en a.
export function formaterGraduation(v, pas) {
  let dec = 0;
  while (dec < 4 && Math.abs(pas * 10 ** dec - Math.round(pas * 10 ** dec)) > 1e-6) dec++;
  return v.toLocaleString('fr-FR', { minimumFractionDigits: dec, maximumFractionDigits: dec });
}
