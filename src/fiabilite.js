// Fiabilité des chiffres d'une année (version 0.91, demande de l'auteur) : part, en euros, des montants
// du diagramme d'un périmètre, tel qu'il s'ouvre (ni zoom, ni filtre), selon leur statut :
//   - publie : publiés par une source, ou calculés à partir de montants publiés ;
//   - annee : estimés avec des données de l'année ;
//   - autre : estimés avec la structure d'une autre année.
// Version 0.92 (décision de l'auteur) : les parts sont données étape par étape. Un euro traverse le
// diagramme en plusieurs étapes (qui paie et qui reçoit, puis à quoi il sert) ; les additionner le comptait
// deux fois et mêlait une étape publiée à une étape estimée. Aucun pourcentage n'est écrit dans les textes.
//
// Module sans dépendance au navigateur.

import { etatParDefaut } from './etat.js';
import { grapheDeLaVue } from './vue.js';
import { gabarit } from './donnees.js';
import { anneeStructure } from './annee-structure.js';

export const PARTS_FIABILITE = ['publie', 'annee', 'autre'];

// Périmètres lus en deux étapes : la première va de la colonne des financeurs à la suivante.
export const ETAPES = { csbm: ['financement', 'emploi'], professions: ['financement', 'emploi'], etablissements: ['financement', 'emploi'] };

// L'estimation d'un flux repose-t-elle sur une autre année que celle du diagramme ?
function autreAnnee(donnees, perimetre, annee) {
  if (perimetre === 'etablissements') {
    const reportees = new Set(donnees.consommation.modes_remuneration.groupes.flatMap(g => g.modes.flatMap(m => (m.regle === 'structure' ? Object.keys(m.financement.reports || {}) : []))));
    return l => reportees.has(String(annee)) && l.tarif === 'tar.ex_dg';
  }
  const reprise = anneeStructure(donnees, annee) !== +annee;
  // professionnels : la part de chaque financement qui les rémunère dépend elle aussi de la structure des dépenses
  return l => reprise && (l.kind !== 'fin' || perimetre === 'professions') && l.kind !== 'ecart';
}

// Pourcentages entiers de somme 100 (plus forts restes).
export function pourcentagesEntiers(valeurs) {
  const t = valeurs.reduce((s, v) => s + v, 0);
  if (!(t > 0)) return valeurs.map(() => 0);
  const x = valeurs.map(v => 100 * v / t), r = x.map(Math.floor);
  const ordre = x.map((v, i) => [v - r[i], i]).sort((a, b) => b[0] - a[0]);
  for (let k = 0, reste = 100 - r.reduce((s, v) => s + v, 0); k < reste; k++) r[ordre[k][1]]++;
  return r;
}

const memo = new WeakMap();
const vide = () => ({ publie: 0, annee: 0, autre: 0 });
const enParts = v => {
  const total = v.publie + v.annee + v.autre, pc = pourcentagesEntiers(PARTS_FIABILITE.map(k => v[k]));
  return { total, parts: PARTS_FIABILITE.map((id, i) => ({ id, valeur: v[id], part: total ? v[id] / total : 0, pourcent: pc[i] })) };
};
// { annee, perimetre, etapes: [{ id, passages, total (Md€), parts: [{ id, valeur, part, pourcent }] }], provisoire } ;
// null si l'année n'est pas publiée dans ce périmètre.
export function fiabilite(modele, donnees, perimetre, annee) {
  if (!memo.has(modele)) memo.set(modele, new Map());
  const m = memo.get(modele), cle = perimetre + annee;
  if (m.has(cle)) return m.get(cle);
  const g = grapheDeLaVue(modele, { ...etatParDefaut(modele), perimetre, year: +annee }).graphe;
  let r = null;
  if (g.year == null || +g.year === +annee) {
    const autre = autreAnnee(donnees, perimetre, annee), ids = ETAPES[perimetre] || ['ensemble'], v = ids.map(vide), colonnes = ids.map(() => new Set());
    for (const l of g.links) { const col = g.nodes[l.a].col, i = ids.length > 1 && col > 0 ? 1 : 0; colonnes[i].add(col); v[i][l.prov && l.prov.statut !== 'estime' ? 'publie' : autre(l) ? 'autre' : 'annee'] += l.value; }
    r = { annee: +annee, perimetre, provisoire: !!(perimetre !== 'pathologies' && modele.YEARS[annee] && modele.YEARS[annee].provisoire), etapes: ids.map((id, i) => ({ id, passages: colonnes[i].size, ...enParts(v[i]) })) };
  }
  m.set(cle, r);
  return r;
}

// Années du périmètre, dans l'ordre ; celles que la source ne publie pas sont absentes.
export const fiabiliteParAnnee = (modele, donnees, perimetre) => Object.keys(modele.YEARS).map(a => fiabilite(modele, donnees, perimetre, a)).filter(Boolean);

const NB = '\u00a0', milliards = v => `${Math.round(v)}${NB}Md€`;
const pourcentage = p => (p.valeur > 0 && p.pourcent === 0 ? `<${NB}1${NB}%` : p.pourcent + NB + '%');

// Textes d'une année (data/textes.json, « fiabilite ») : parts de chaque étape, en toutes lettres.
export function textesFiabilite(donnees, f) {
  const T = donnees.textes.fiabilite;
  return f.etapes.map(e => ({ ...e, titre: (T.etapes[f.perimetre] || {})[e.id] || null,
    parts: e.parts.map(p => ({ ...p, libelle: T.parts[p.id], court: T.courts[p.id === 'publie' ? 'publie' : 'estime'], pourcentage: pourcentage(p) })) }));
}

// Hypothèse principale d'un périmètre (version 0.93, demande de l'auteur) : l'hypothèse qui porte le plus
// d'euros estimés, le montant concerné l'année affichée, et les années dont les données viennent d'une autre.
// Rien d'estimé : le texte le dit, sans portée.
export function hypothesePrincipale(modele, donnees, perimetre, annee) {
  const H = donnees.textes.fiabilite.hypotheses[perimetre];
  if (!H) return null;
  const f = fiabilite(modele, donnees, perimetre, annee) || fiabiliteParAnnee(modele, donnees, perimetre).at(-1);
  // une étape de plusieurs colonnes (secteurs → activités → modes) voit passer chaque euro plusieurs fois
  const e = f.etapes.at(-1), estime = (e.total - e.parts[0].valeur) / e.passages;
  const reprises = Object.keys(modele.YEARS).filter(a => anneeStructure(donnees, a) !== +a);
  const val = { montant: milliards(estime), total: milliards(e.total / e.passages), annee: f.annee, annee_reprise: reprises.at(-1), structure: reprises.length ? anneeStructure(donnees, reprises.at(-1)) : '' };
  return { texte: H.texte, portee: estime > 0 && H.portee ? gabarit(H.portee, val) : null, reprise: H.reprise && (H.reprise_fixe || reprises.length) ? gabarit(H.reprise, val) : null };
}
