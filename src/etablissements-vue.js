// Périmètre « Établissements » (version 0.90) : éléments de l'interface calculés
// sans navigateur (testés sous Node) : case et bandeau du périmètre, fiches des
// blocs et du périmètre, ligne des sources. Aucun montant n'est écrit ici.

import { fmt, fmtEcart, pct, pctEcart, fmtEntier, ESPACE_INSECABLE as NB } from './format.js';
import { indicesPrix } from './inflation.js';
import { caseEtablissements } from './etablissements.js';
import { PERIMETRE, GENRES } from './etablissements-flux.js';
import { rupturesDe } from './ruptures.js';

export { PERIMETRE };
export const PART_DE = 'du financement des établissements';
export const SOURCES = ['drees_cns', 'placss_2025_annexe3', 'plfss_2025_annexe6', 'plfss_2026_annexe6', 'plfss_2027_annexe6', 'igas_igf_2025_hopitaux'];
const V = modele => modele.ETABLISSEMENTS;
const sources = donnees => SOURCES.map(s => ({ id: s, ...(donnees.sources.sources[s] || {}) })).filter(s => s.libelle);

// Case du bandeau : montant de l'année, puis nombre d'établissements (SAE).
export function tuileEtablissements(modele, donnees, annee) {
  const e = caseEtablissements(donnees, annee);
  return { valeur: V(modele).total(annee), sous: e ? `${fmtEntier(e.nombre)} établissements${e.decalee ? ` (${e.annee})` : ''}` : modele.PERIMETRES[PERIMETRE].indicateur };
}

export function bandeauEtablissements(modele, annee) {
  const perim = modele.PERIMETRES[PERIMETRE], total = V(modele).total(annee), part = pct(total, modele.YEARS[annee].csbm);
  return { perimetre: PERIMETRE, titre: perim.libelle + ' — ' + perim.nom_complet, note: perim.note.replace('{montant}', fmt(total)).replace('{annee}', annee).replace('{part}', part), part };
}

const NATURES = { financeur: 'Financeur', tarif: 'Secteur tarifaire', activite: 'Activité', regle: 'Mode de financement' };
const TITRES = { financeur: 'Qui paie', tarif: 'Par secteur tarifaire', activite: 'Par activité', regle: 'Par mode de financement' };
const ligne = (id, libelle, texte, statut, extra = {}) => ({ id, libelle, texte, statut, ...extra });

// Contenu de la fiche d'un bloc, au format du composant Fiche (src/interface/fiche.js).
export function contenuFicheEtablissements(modele, donnees, id, annee, couleurDe = () => '#888') {
  const E = V(modele), n = E.noeud(id), x = E.noeudDe(id, annee);
  if (!n || !x) return null;
  const total = E.total(annee), a = E.annee(annee), provisoire = modele.YEARS[a] && modele.YEARS[a].provisoire;
  const serie = E.annees().map(y => ({ annee: y, valeur: E.valeurDe(id, y), provisoire: !!(modele.YEARS[y] && modele.YEARS[y].provisoire) }));
  const d = serie[0], f = serie[serie.length - 1];
  const L = E.lignes(a).filter(l => GENRES.some(g => l[g] === id));
  // répartitions : les autres colonnes où le bloc se partage entre plusieurs blocs
  const repartitions = ['tarif', 'activite', 'regle', 'financeur'].filter(g => g !== n.genre)
    .map(g => ({ id: g, titre: TITRES[g], lignes: E.repartition(id, a, g).map(l => ({ ...l, couleur: couleurDe(l.id) })) })).filter(r => r.lignes.length > 1);
  const methodes = [...new Map(L.map(l => [l.offreur + l.mode, modele.MODES.mode(`mode.${l.offreur}.${l.mode}`)])).values()].filter(Boolean);
  const estime = L.some(l => l.tarif === 'tar.ex_dg') && x.prov.statut === 'estime';
  return {
    id, titre: n.libelle, nature: NATURES[n.genre], aValider: !!E.donnees.a_valider, couleur: couleurDe(id), perimetre: PERIMETRE,
    role: n.definition || `Part du financement des établissements de santé payée par ce financeur : hôpitaux publics, privé non lucratif et cliniques.`,
    statut: x.prov.statut, controle: x.prov.controle, fourchette: null,
    montant: fmt(x.value), montantLibelle: `Montant · ${a}${provisoire ? ' (données provisoires)' : ''}`, part: pct(x.value, total), partLibelle: 'Part ' + PART_DE,
    repartitions,
    perspective: { lignes: [ligne('evolution', `Évolution ${d.annee}-${f.annee}`, `${fmtEcart(f.valeur - d.valeur)} (${pctEcart(f.valeur / d.valeur - 1)}), en euros courants${f.provisoire ? ` ; ${f.annee} provisoire` : ''}`, estime ? 'estime' : 'calcule',
      { serie, statutSerie: x.prov.statut, indices: indicesPrix(donnees), ruptures: rupturesDe(modele, donnees, id), legendeRupture: donnees.textes.ruptures.legende })], financeurs: null, manques: null, tableau: null, bloc: null },
    methodeEntete: 'Méthode :',
    methode: `${L.some(l => l.tarif === 'tar.ex_dg') ? 'Secteur ex-DG : structure estimée chaque année d’après les financements de l’Assurance maladie (annexes des projets de loi de financement et d’approbation des comptes de la sécurité sociale) ; pour 2021, d’après l’évolution des comptes des hôpitaux publics ; pour 2022, moyenne de 2021 et de 2023. ' : ''}${L.some(l => l.tarif === 'tar.ex_oqn') ? 'Secteur ex-OQN : montants publiés par la DREES dans les comptes de la santé, partagés entre financeurs. ' : ''}Ce bloc réunit : ${[...new Set(methodes.map(m => m.libelle.charAt(0).toLowerCase() + m.libelle.slice(1)))].join(' ; ')}.`,
    precautions: [], flux: [], fluxTitre: '', sources: sources(donnees), verifications: [], ecartsSignales: [], questions: [], ecarts: null,
  };
}

// Fiche du périmètre (« Explorer », rubrique « Périmètres »).
export function fichePerimetreEtablissements(modele, donnees, annee) {
  const E = V(modele), perim = modele.PERIMETRES[PERIMETRE], a = E.annee(annee), total = E.total(a);
  return {
    id: 'perimetre.' + PERIMETRE, titre: `${perim.nom_complet} (${perim.libelle})`, nature: 'Périmètre', role: bandeauEtablissements(modele, a).note, aValider: !!perim.a_valider, methode: null,
    statut: 'estime', controle: null, montant: fmt(total), montantLibelle: `Montant · ${a}`, fourchette: null, part: pct(total, modele.YEARS[a].csbm), partLibelle: 'Part de la CSBM',
    ecarts: null, perspective: null, flux: E.ids().filter(id => E.noeud(id).genre === 'tarif').map(id => ({ label: E.libelleDe(id), value: fmt(E.valeurDe(id, a)), couleur: E.noeud(id).couleur })), fluxTitre: `Secteurs tarifaires, ${a}`, couleur: 'var(--accent)',
    sources: sources(donnees), verifications: [], ecartsSignales: [], questions: [], perimetre: PERIMETRE,
  };
}

export function ligneSourcesEtablissements(donnees) {
  const R = donnees.sources.sources, O = donnees.sources.organismes || {};
  // la première en entier (organisme, titre), les autres par leur nom court : « PLFSS 2026, annexe 6 »
  return `Sources${NB}: ${SOURCES.map(s => R[s]).filter(Boolean).map((s, i) => (i ? s.libelle.split(' — ')[0] : `${(O[s.organisme] || {}).court || s.organisme}, ${s.titre}`)).join(' ; ')}`;
}
export const noteEtablissements = (modele, annee) => bandeauEtablissements(modele, annee).note;
