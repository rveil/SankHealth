// Écarts et incohérences (version 0.28.0) : assemblage de la page ecarts.html
// et des renvois des fiches, à partir de data/ecarts.json.
//
// Chaque point a une rubrique (écart inexpliqué, à vérifier, données non
// disponibles en ligne), un constat dont les montants {cle} sont des
// enregistrements chiffrés (« montants »), des hypothèses, la vérification
// nécessaire, des sources du registre et les blocs du diagramme concernés.
// Aucun texte n'est écrit dans la page : tout vient des données. Ce module ne
// dépend pas du navigateur (testé sous Node).

import { dateLongue } from './format.js';

const ESPACE = '\u00a0';
const FINE = '\u202f';

// Nombre à la française : séparateur de milliers fin, virgule décimale.
function nombre(v, decimales) {
  const [ent, dec] = Math.abs(v).toFixed(decimales).split('.');
  return (v < 0 ? '−' : '') + ent.replace(/\B(?=(\d{3})+(?!\d))/g, FINE) + (dec ? ',' + dec : '');
}

// Montant d'un enregistrement d'écart, à la précision qui rend l'écart lisible :
// Md€ à une décimale au-delà de 1 Md€, M€ au million près en deçà ; parts en
// pourcentage à une décimale.
export function formaterMontant(enr) {
  const v = enr.valeur;
  if (enr.unite === 'part') return nombre(100 * v, 1) + ESPACE + '%';
  if (enr.unite === 'M€') return nombre(v, 0) + ESPACE + 'M€';
  if (enr.unite === 'Md€') return Math.abs(v) < 0.995 ? nombre(1000 * v, 0) + ESPACE + 'M€' : nombre(v, 1) + ESPACE + 'Md€';
  return nombre(v, 1) + ESPACE + enr.unite;
}

// Remplace les {cle} d'un texte par les montants formatés ; clé inconnue laissée telle quelle.
export function remplirTexte(texte, montants = {}) {
  return texte.replace(/\{(\w+)\}/g, (m, cle) => (montants[cle] ? formaterMontant(montants[cle]) : m));
}

// Valeur brute pour l'export (version 0.98) : une part devient un pourcentage en points.
const brut = enr => (enr.unite === 'part' ? { valeur: Math.round(1e6 * enr.valeur) / 1e4, unite: '%' } : { valeur: enr.valeur, unite: enr.unite });

// Clés {cle} citées par un texte.
export const clesDuTexte = texte => [...String(texte).matchAll(/\{(\w+)\}/g)].map(m => m[1]);

// Valeur désignée par un chemin « fichier.segment… » dans les données ; un
// segment « [cle=valeur] » choisit l'élément d'un tableau ; un « - » initial
// donne l'opposé. undefined si le chemin ne mène à aucun nombre.
export function resoudre(donnees, chemin) {
  const oppose = chemin.startsWith('-');
  const segments = (oppose ? chemin.slice(1) : chemin).match(/\[[^\]]+\]|[^.[\]]+/g) || [];
  let v = donnees;
  for (const s of segments) {
    if (v == null) return undefined;
    const choix = s.match(/^\[(\w+)=([^\]]+)\]$/);
    v = choix ? (Array.isArray(v) ? v.find(x => x && String(x[choix[1]]) === choix[2]) : undefined) : v[s];
  }
  return typeof v === 'number' ? (oppose ? -v : v) : undefined;
}

// Blocs du diagramme connus des données : { id: libellé }.
export function blocsConnus(donnees) {
  const t = {};
  const ajouter = (liste, cle = 'id') => { for (const x of liste || []) if (x && x[cle]) t[x[cle]] = x.libelle || x.court || x[cle]; };
  const C = donnees.consommation || {}, E = donnees.emploi || {};
  ajouter(C.financeurs); ajouter(C.financeurs_detail); ajouter(C.offreurs); ajouter(C.regroupements_offreurs); ajouter(C.postes_hors_csbm);
  // composantes des financeurs, restes compris (« Hôpitaux militaires, invalides de guerre et autres »)
  for (const g of C.detail_financeurs || []) { ajouter(g.membres); if (g.reste) ajouter([g.reste]); }
  for (const g of C.detail_offreurs || []) ajouter(g.membres);
  ajouter(E.destinations); ajouter(E.regroupements_destinations); ajouter(E.intermediaires);
  // périmètres (fiche d'un agrégat : CSBM, DCSi, ONDAM)
  for (const p of (donnees.nomenclature && donnees.nomenclature.perimetres) || []) t['perimetre.' + p.id] = p.libelle;
  return t;
}

// Contenu de la page : rubriques dans l'ordre des données, points dans l'ordre du fichier.
export function assemblerEcarts(donnees) {
  const X = donnees.ecarts;
  if (!X) return { rubriques: [], total: 0 };
  const registre = (donnees.sources && donnees.sources.sources) || {};
  const blocs = blocsConnus(donnees);
  const point = p => ({
    id: p.id, titre: p.titre, date: p.date, dateLongue: dateLongue(p.date),
    constat: remplirTexte(p.constat, p.montants),
    montants: Object.entries(p.montants || {}).map(([cle, enr]) => ({
      cle, libelle: enr.libelle, texte: formaterMontant(enr), ...brut(enr), statut: enr.statut, source: enr.source,
      sourceLibelle: registre[enr.source] ? registre[enr.source].libelle : enr.source,
      reference: enr.reference, controle: enr.date_controle || null, methode: enr.methode || enr.note || null,
    })),
    hypotheses: (p.hypotheses || []).map(h => remplirTexte(h, p.montants)),
    verification: p.verification,
    sources: (p.sources || []).map(id => ({ id, libelle: registre[id] ? registre[id].libelle : id, url: registre[id] ? registre[id].url : null })),
    blocs: (p.blocs || []).map(id => ({ id, libelle: blocs[id] || id })),
  });
  const rubriques = X.rubriques.map(r => ({ ...r, points: X.points.filter(p => p.rubrique === r.id).map(point) }));
  return { rubriques, total: X.points.length };
}

// Points d'écart qui touchent un bloc du diagramme (fiche du bloc) : [{ id, titre, rubrique }].
export function ecartsDuBloc(donnees, id) {
  const X = donnees.ecarts;
  if (!X || !id) return [];
  const rubriques = Object.fromEntries(X.rubriques.map(r => [r.id, r.titre]));
  return X.points.filter(p => (p.blocs || []).includes(id)).map(p => ({ id: p.id, titre: p.titre, rubrique: rubriques[p.rubrique] }));
}

// Sources citées par les écarts (champ « sources » et montants) : { id: nombre de points }.
export function sourcesDesEcarts(donnees) {
  const n = {};
  for (const p of (donnees.ecarts && donnees.ecarts.points) || []) {
    const ids = new Set([...(p.sources || []), ...Object.values(p.montants || {}).map(e => e.source)]);
    for (const id of ids) n[id] = (n[id] || 0) + 1;
  }
  return n;
}
