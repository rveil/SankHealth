// Évolution des montants (version 0.43.0) : période de lecture, taux de
// croissance annuel moyen (TCAM) et limites affichées avec lui.
//
// Une évolution n'est lue que là où elle est observée : financeurs, modes de
// rémunération, offreurs et agrégats (src/perspective.js, evolutionMontree).
// En aval (intermédiaires, destinations), l'emploi de l'argent est estimé,
// chaque année depuis la version 0.92 (2025 reprend 2024) : son évolution
// n'est pas présentée (version 0.36.0).
//
// Module sans dépendance au navigateur.

import { combiner, provenance } from './statut.js';
import { gabarit } from './donnees.js';
import { evolution, PREFIXE_PERIMETRE } from './perspective.js';
import { decomposition } from './volume-prix.js';

// Année de début par défaut de la période : elle laisse de côté la crise de
// 2021-2022 (décision de l'auteur du 8 décembre 2026).
export const ANNEE_DEBUT_DEFAUT = 2023;
// Années marquées par la crise sanitaire : une période qui les contient en est
// avertie.
export const ANNEES_CRISE = [2021, 2022];

// Période par défaut sur une liste croissante d'années : ANNEE_DEBUT_DEFAUT à
// la dernière année ; la première année si la série ne contient pas la
// précédente de la dernière ; null si la série n'a qu'une année.
export function periodeParDefaut(annees) {
  if (!annees || annees.length < 2) return null;
  const a = annees[annees.length - 1];
  const de = annees.includes(ANNEE_DEBUT_DEFAUT) && ANNEE_DEBUT_DEFAUT < a ? ANNEE_DEBUT_DEFAUT : annees[0];
  return { de, a };
}

// Période demandée, ramenée à une période valide : années de la série, début
// strictement avant la fin. Une demande invalide cède la place à la période
// par défaut ; une fin antérieure ou égale au début est remontée au début + 1
// (ou le début est reculé si la fin est la dernière année).
export function periodeValide(annees, demandee) {
  const defaut = periodeParDefaut(annees);
  if (!defaut) return null;
  if (!demandee || !annees.includes(demandee.de) || !annees.includes(demandee.a)) return defaut;
  if (demandee.de < demandee.a) return { de: demandee.de, a: demandee.a };
  return defaut;
}

// Statut d'un résultat calculé : au mieux « calculé ».
const provCalcule = (...provs) => {
  const p = combiner(...provs);
  return { statut: p.statut === 'officiel' ? 'calcule' : p.statut, controle: p.controle };
};

// Variation et taux de croissance annuel moyen entre deux années d'une série
// [{ annee, valeur, prov, provisoire }] (euros courants).
// TCAM = (valeur de fin / valeur de début)^(1 / nombre d'années) − 1 ;
// null si une valeur est nulle ou négative (le taux n'a pas de sens), ou si la
// période n'a pas deux bornes dans la série.
export function croissance(serie, periode) {
  if (!periode) return null;
  const d = serie.find(p => p.annee === periode.de), f = serie.find(p => p.annee === periode.a);
  if (!d || !f || f.annee <= d.annee) return null;
  const ans = f.annee - d.annee;
  const positif = d.valeur > 1e-12 && f.valeur > 1e-12;
  return {
    de: d.annee, a: f.annee, ans,
    depart: d.valeur, arrivee: f.valeur,
    md: f.valeur - d.valeur,
    pct: positif ? f.valeur / d.valeur - 1 : null,
    tcam: positif ? Math.pow(f.valeur / d.valeur, 1 / ans) - 1 : null,
    prov: provCalcule(d.prov, f.prov),
    provisoire: !!f.provisoire, departProvisoire: !!d.provisoire,
    crise: ANNEES_CRISE.filter(y => y >= d.annee && y <= f.annee),
  };
}

// Phrases des limites d'une lecture d'évolution, dans l'ordre d'importance.
// Aucun montant ni pourcentage n'y est écrit : seuls les années, l'édition et
// la mention de la série y figurent.
// traitement : série en année de traitement (règle « montants », Open DAMIR),
// que la notion d'année provisoire des comptes de la santé ne concerne pas.
export function limitesEvolution(donnees, c, serie = null, traitement = false, aval = false) {
  const l = [
    'Euros courants, sans correction de l’inflation : une hausse nominale n’est pas une hausse en volume.',
    serie || mentionDREES(donnees),
  ];
  if (traitement) l.push('Année de traitement : les montants d’une année comprennent des soins des années précédentes.');
  else {
    if (c && c.provisoire) l.push(`${c.a} est une année provisoire : la fin de la période sera révisée.`);
    if (c && c.departProvisoire) l.push(`${c.de} est une année provisoire.`);
  }
  if (aval) {
    // structure d'emploi estimée chaque année ; année qui reprend celle d'une autre (version 0.93)
    const T = donnees.textes.evolution_aval, A = donnees.emploi.annees_structure, reprises = Object.entries(A).filter(([y, a]) => y !== a && (!c || (+y >= c.de && +y <= c.a)));
    l.splice(1, 0, T.fiche, ...reprises.map(([annee, structure]) => gabarit(T.reprise, { annee, structure })));
  } else if (c && c.prov.statut === 'estime') l.push('Une partie des montants de ce nœud est estimée : son évolution reprend ces hypothèses.');
  if (c && c.crise.length) l.push(`La période contient ${c.crise.length > 1 ? 'les années' : 'l’année'} ${c.crise.join(' et ')}, marquée${c.crise.length > 1 ? 's' : ''} par la crise sanitaire : un taux calculé à partir de ${c.crise.length > 1 ? 'ces années' : 'cette année'} peut en refléter les effets.`);
  l.push('Un taux annuel moyen lisse la période : il ne dit rien de l’évolution de chaque année.');
  return l;
}

const mentionDREES = donnees => `Série de l’édition ${donnees.agregats.edition_drees} des comptes de la santé (DREES) : chaque édition révise les années antérieures.`;

// Source de la série d'un bloc (onglet « Évolution ») quand elle ne vient pas
// seulement des comptes de la santé ; null : mention par défaut (DREES).
//   - membre d'un groupe à règle « montants » (IPA libérales) : la mention du
//     groupe (« serie », consommation.json) ; son reste (« Autres ») : série
//     de l'offreur moins celle des membres ;
//   - membre d'un groupe à règle « parts » d'un autre champ (CHU, centres
//     hospitaliers par tranche, ESPIC, groupes de cliniques) : série de
//     l'offreur répartie selon des parts d'autres sources ;
//   - bande d'un secteur conventionnel : série répartie par secteur (fiches
//     de la DREES, data.ameli) ;
//   - offreur estimé d'après Open DAMIR (centres de santé) ;
//   - composante d'un financeur répartie selon une source hors DREES.
// Série en année de traitement : membre (hors reste) d'un groupe à règle « montants ».
export function serieEnAnneeDeTraitement(modele, id) {
  const N = modele && modele.NIVEAUX;
  if (!N || !id || !N.estMembre(id)) return false;
  const m = N.membre(id), g = N.groupe(m.parent);
  return !m.autres && !!g && g.regle === 'montants';
}

export function mentionSerie(modele, donnees, id) {
  if (!modele || !id) return null;
  const ed = donnees.agregats.edition_drees;
  const revise = ' : chaque édition révise les années antérieures.';
  const N = modele.NIVEAUX, S = modele.SECTEURS, F = modele.FINANCEURS_NIV;
  if (S && S.estBande && S.estBande(id)) return `Série de l’édition ${ed} des comptes de la santé (DREES), répartie par secteur conventionnel d’après les fiches de la DREES et data.ameli (méthode du bloc)${revise}`;
  if (N && N.estMembre(id)) {
    const m = N.membre(id), g = N.groupe(m.parent);
    if (g && g.serie) return m.autres
      ? `Série de l’édition ${ed} des comptes de la santé (DREES) pour « ${N.libelleDe(m.parent)} », moins celle des membres détaillés${revise} Membres détaillés : ${g.serie.charAt(0).toLowerCase() + g.serie.slice(1)}.`
      : `${g.serie}.`;
    if (g && g.regle === 'parts' && !g.meme_champ) return `Série de l’édition ${ed} des comptes de la santé (DREES) pour « ${N.libelleDe(m.parent)} », répartie selon des parts tirées d’autres sources (méthode du bloc)${revise}`;
    return null;
  }
  const o = (donnees.consommation.offreurs || []).find(x => x.id === id);
  if (o && o.financement.source === 'open_damir') return `Série de l’édition ${ed} des comptes de la santé (DREES) pour la catégorie, répartie d’après Open DAMIR (Assurance Maladie, année de traitement ; méthode du bloc)${revise}`;
  if (F && F.estNoeud && F.estNoeud(id)) {
    const x = F.info(id, modele.DEFAULT_YEAR);
    if (x && (x.sources || []).some(sr => !/^drees/.test(sr))) return `Série du financeur dans l’édition ${ed} des comptes de la santé (DREES), répartie selon d’autres sources (méthode du bloc)${revise}`;
  }
  return null;
}

// Nouvelle période après le changement d'une borne dans la fiche : l'autre
// borne se déplace d'une année si la période devient vide ou inversée.
// annees : années de la série, croissantes ; champ : 'de' ou 'a'.
export function ajusterPeriode(annees, periode, champ, valeur) {
  const p = periodeValide(annees, periode) || periodeParDefaut(annees);
  if (!p || !annees.includes(valeur)) return p;
  const i = annees.indexOf(valeur), n = annees.length;
  if (champ === 'de') {
    if (i >= n - 1) return { de: annees[n - 2], a: annees[n - 1] }; // la dernière année ne peut pas ouvrir la période
    return { de: valeur, a: p.a > valeur ? p.a : annees[i + 1] };
  }
  if (i <= 0) return { de: annees[0], a: annees[1] };
  return { de: p.de < valeur ? p.de : annees[i - 1], a: valeur };
}

// ONDAM à périmètre constant : évolution de l'année depuis à l'année vers,
// par les taux officiels annuels de la Commission des comptes de la sécurité
// sociale (agregats.json, ondam_evolution), calculés chacun sur la base de
// l'année, c'est-à-dire changements de périmètre de l'objectif neutralisés.
// Plusieurs années : taux composés (statut « calculé ») ; une seule année,
// dans le sens du temps : le taux publié. Fonctionne dans les deux sens (une
// comparaison peut porter sur une année postérieure). null si un taux manque.
export function ondamPerimetreConstant(donnees, depuis, vers) {
  const de = Math.min(depuis, vers), a = Math.max(depuis, vers);
  if (!(a > de)) return null;
  const A = donnees.agregats.annees, parAnnee = [];
  let produit = 1;
  for (let y = de + 1; y <= a; y++) {
    const r = A[String(y)] && A[String(y)].ondam_evolution;
    if (!r || !Number.isFinite(r.valeur)) return null;
    produit *= 1 + r.valeur;
    parAnnee.push({ annee: y, taux: r.valeur, prov: provenance(r), source: r.source });
  }
  const ans = a - de, avant = depuis < vers;
  const publie = ans === 1 && avant;
  return {
    depuis, vers, ans, parAnnee,
    pct: avant ? produit - 1 : 1 / produit - 1,
    tcam: avant ? Math.pow(produit, 1 / ans) - 1 : null,
    prov: publie ? parAnnee[0].prov : provCalcule(...parAnnee.map(p => p.prov)),
    sources: [...new Set(parAnnee.map(p => p.source))],
  };
}

// Statut de la série entière : le moins bon de ses points.
export const statutDeLaSerie = serie => combiner(...serie.map(p => p.prov)).statut;

// Ce que la fiche d'un nœud affiche de l'évolution : série, croissance sur la
// période choisie (TCAM), limites et, s'il existe, partage prix et volume du
// poste de la DREES. Le nœud doit être d'une nature où l'évolution est
// observée (evolutionMontree : l'appelant le vérifie) ; null si la série a
// moins de deux années.
export function evolutionDeLaFiche(modele, donnees, etat, id, valeurNoeud, aval = false) {
  const ev = evolution(modele, etat, id);
  if (ev.serie.length < 2) return null;
  const annees = ev.serie.map(p => p.annee);
  const periode = periodeValide(annees, etat.periode);
  const c = croissance(ev.serie, periode);
  const provisoires = ev.serie.filter(p => p.provisoire).map(p => p.annee);
  return {
    id, serie: ev.serie, statut: statutDeLaSerie(ev.serie), annees, periode, croissance: c,
    // périmètre ONDAM : la croissance entre constats, et à périmètre constant (taux officiels)
    ondamConstant: id === PREFIXE_PERIMETRE + 'ondam' && c ? ondamPerimetreConstant(donnees, c.de, c.a) : null,
    limites: limitesEvolution(donnees, c, mentionSerie(modele, donnees, id), serieEnAnneeDeTraitement(modele, id), aval),
    prixVolume: decomposition(donnees, id, periode, { provisoires, annee: etat.year, valeurNoeud }),
    anneeVue: etat.year,
  };
}
