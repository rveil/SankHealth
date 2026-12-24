// Pyramide des âges des professionnels de santé (version 0.87, demande de l'auteur) : rubrique « Démographie » de
// la fenêtre « i » des professionnels. Lit data/demographie.json (outils/importer-demographie.mjs) et prépare une
// vue : profession, spécialité (médecins), mode d'exercice, année affichée et année de comparaison.
// Module sans dépendance au navigateur ; le dessin est dans src/interface/pyramide.js.
import { gabarit } from './donnees.js';
import { auDate } from './carte.js';

export const MODES = { ensemble: 'Ensemble', liberal: 'Libéral ou mixte', salarie: 'Salarié' };
const somme = l => l.reduce((s, x) => s + x, 0);
export const entier = n => Math.round(n).toLocaleString('fr-FR').replace(/\u202f/g, '\u00a0');
const part = (n, t) => (t ? (100 * n / t).toFixed(1).replace('.', ',') + '\u00a0%' : '—');
const age = v => (v == null ? null : v.toFixed(1).replace('.', ',') + '\u00a0ans');

// Réglages dans l'adresse : « pyramide=profession-medecins.specialite-chirurgie.annee-2020.comparer-2012 »
const CLES = ['profession', 'specialite', 'mode', 'annee', 'comparer'];
export function lireChoixPyramide(chaine) {
  const choix = {};
  for (const morceau of String(chaine || '').split('.')) {
    const m = /^([a-z]+)-([a-z0-9_]{1,40})$/.exec(morceau);
    if (m && CLES.includes(m[1])) choix[m[1]] = m[2];
  }
  return Object.keys(choix).length ? choix : null;
}
export const ecrireChoixPyramide = choix => CLES.filter(k => choix && choix[k] != null && /^[a-z0-9_]{1,40}$/.test(String(choix[k]))).map(k => `${k}-${choix[k]}`).join('.');

// Mesures d'une année : effectif, part des femmes, 60 ans ou plus, âge moyen
function mesures(serie, annee, tranches) {
  const p = serie.par_annee[annee];
  if (!p) return null;
  const h = somme(p.h), f = somme(p.f), total = h + f, i60 = tranches.findIndex(t => /^6[05]\D/.test(t) && t.startsWith('60'));
  const agees = i60 < 0 ? null : somme(p.h.slice(i60)) + somme(p.f.slice(i60));
  const am = (serie.age_moyen || {})[annee] || {};
  return { annee, h: p.h, f: p.f, hommes: h, femmes: f, total, partFemmes: part(f, total), part60: agees == null ? null : part(agees, total), age: age(am.t), ageHommes: age(am.h), ageFemmes: age(am.f) };
}

// Vue affichée ; les choix inconnus ou incompatibles reprennent leur valeur par défaut
export function donneesPyramide(demographie, choix) {
  const c = choix || {}, P = demographie.professions;
  const p = P.find(x => x.id === c.profession) || P[0];
  const specialite = p.specialites && p.series[c.specialite] ? c.specialite : 'toutes';
  const series = p.series[specialite], modes = Object.keys(series), mode = modes.includes(c.mode) ? c.mode : 'ensemble';
  const serie = series[mode], annees = Object.keys(serie.par_annee).map(Number).sort((a, b) => a - b);
  const annee = annees.includes(+c.annee) ? +c.annee : annees.at(-1);
  // comparaison : la première année par défaut, « aucune » pour s'en passer
  const comparer = c.comparer === 'aucune' ? null : annees.includes(+c.comparer) ? +c.comparer : annees[0];
  const vue = mesures(serie, annee, p.tranches), reference = comparer != null && comparer !== annee ? mesures(serie, comparer, p.tranches) : null;
  // axe commun à toutes les années de la série : les barres se comparent d'une année à l'autre
  const max = Math.max(...Object.values(serie.par_annee).flatMap(x => [...x.h, ...x.f]));
  // professionnels dont le mode d'exercice n'est pas renseigné (RPPS, professions sans ordre)
  const e = series.ensemble.par_annee[annee], reste = mode === 'ensemble' || !series.liberal || !series.salarie ? 0
    : 1 - ['liberal', 'salarie'].reduce((s, m) => s + somme([...series[m].par_annee[annee].h, ...series[m].par_annee[annee].f]), 0) / somme([...e.h, ...e.f]);
  const spec = p.specialites && specialite !== 'toutes' ? p.specialites.find(s => s.id === specialite).libelle : null;
  return {
    professions: P.map(x => ({ id: x.id, libelle: x.libelle })), profession: p.id, specialites: p.specialites || null, specialite, modes, mode, annees, annee, comparer, situation: p.situation,
    territoire: p.territoire, nom: p.libelle + (spec ? ', ' + spec.charAt(0).toLowerCase() + spec.slice(1) : ''), champ: p.champ, tranches: p.tranches, vue, reference, max, statut: serie.statut, source: serie.source,
    ruptures: p.ruptures.filter(r => r.annee == null || annee === r.annee || comparer === r.annee).map(r => r.texte), nonRenseigne: reste > 0.005 ? part(reste, 1) : null,
  };
}

const contre = (d, cle) => (d.reference && d.reference[cle] ? ` (${d.reference[cle]} en ${d.reference.annee})` : '');
export function messagePyramide(d) {
  const v = d.vue;
  return `${d.nom} en ${d.annee}\u00a0: ${v.partFemmes} de femmes${contre(d, 'partFemmes')}${v.part60 ? ` et ${v.part60} de 60 ans ou plus${contre(d, 'part60')}` : ''}`;
}
// « En activité au 1er janvier 2026, exercice libéral ou mixte, France entière. »
export function lecturePyramide(d, textes) {
  const debut = [d.champ, auDate(d.annee, d.situation)].filter(Boolean).join(d.situation === 'fin_annee' ? ', ' : ' ');
  return gabarit(textes.lecture, { champ: debut.charAt(0).toUpperCase() + debut.slice(1), mode: d.mode === 'ensemble' ? '' : `, exercice ${MODES[d.mode].toLowerCase()}`, territoire: d.territoire, comparaison: d.reference ? gabarit(textes.comparaison, { annee: d.reference.annee }) : '' });
}
// Chiffres sous le titre
export function reperesPyramide(d) {
  const v = d.vue, r = d.reference;
  return [
    { id: 'effectif', libelle: 'Effectif', valeur: entier(v.total), detail: `${entier(v.femmes)} femmes, ${entier(v.hommes)} hommes`, avant: r ? `${entier(r.total)} en ${r.annee}` : null },
    ...(v.age ? [{ id: 'age', libelle: 'Âge moyen', valeur: v.age, detail: v.ageFemmes && v.ageHommes ? `${v.ageFemmes} pour les femmes, ${v.ageHommes} pour les hommes` : null, avant: r && r.age ? `${r.age} en ${r.annee}` : null }] : []),
  ];
}
