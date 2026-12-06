// Assemblage de la page « Sources et méthodes » à partir des données.
//
// Rien n'est recopié à la main : le registre des sources, le décompte des
// enregistrements par statut, la liste des valeurs calculées et estimées avec
// leur méthode et leur fourchette, et les valeurs non contrôlées sont lus dans
// data/*.json. Ce module ne dépend pas du navigateur (testé sous Node).

import { listerEnregistrements } from './donnees.js';
import { STATUTS } from './statut.js';
import { fmtFourchette, pctFourchette } from './format.js';

// Fichiers qui portent des enregistrements chiffrés.
export const FICHIERS_CHIFFRES = ['agregats', 'consommation', 'emploi'];

const LIBELLES_AGREGATS = {
  csbm: 'CSBM',
  dcsi: 'DCSi',
  ondam: 'ONDAM réalisé',
  financement_csbm: 'Financement de la CSBM par financeur',
  financement_dcsi: 'Financement de la DCSi par financeur',
  ondam_sous_objectifs: 'ONDAM réalisé par sous-objectif',
  ij: 'Indemnités journalières des soins de ville',
};

// Libellé lisible d'un identifiant (« salaires_hospitaliers » → « salaires hospitaliers »).
const humaniser = id => id.replace(/_/g, ' ').replace(/\bmedicaux\b/g, 'médicaux');

// Description d'un enregistrement à partir de son chemin dans les données :
// { libelle, annee } où `annee` vaut null quand l'enregistrement couvre
// plusieurs années ou aucune.
export function decrireChemin(chemin, donnees) {
  const p = chemin.split('.');
  const [fichier] = p;
  if (fichier === 'agregats' && p[1] === 'annees') {
    return { libelle: LIBELLES_AGREGATS[p[3]] || humaniser(p[3]), annee: p[2] };
  }
  if (fichier === 'consommation' && (p[1] === 'offreurs' || p[1] === 'postes_hors_csbm')) {
    const e = donnees.consommation[p[1]][+p[2]];
    const nom = e ? e.libelle : p[2];
    if (p[3] === 'drees') return { libelle: `Poids de répartition du poste de la DREES : ${nom}`, annee: null };
    return { libelle: `Financement : ${nom}`, annee: null };
  }
  if (fichier === 'emploi' && p[1] === 'profils') {
    const profil = donnees.emploi.profils[+p[2]];
    return { libelle: `Profil d'emploi : ${profil ? profil.libelle : p[2]} (composante ${+p[4] + 1})`, annee: null };
  }
  if (fichier === 'emploi' && p[1] === 'blocs') return { libelle: `Clé de répartition : ${humaniser(p[2])}`, annee: null };
  if (fichier === 'emploi' && p[1] === 'parts_importees') return { libelle: 'Parts importées par type de bien', annee: null };
  return { libelle: humaniser(chemin), annee: null };
}

// Années couvertes par un enregistrement.
function anneesDe(enr, anneeChemin) {
  if (anneeChemin) return [String(anneeChemin)];
  if (enr.par_annee) return Object.keys(enr.par_annee).sort();
  return enr.annee != null ? [String(enr.annee)] : [];
}

// Libellés des clés d'une série (destinations, financeurs, offreurs…).
function tableLibelles(donnees) {
  const t = {};
  const ajouter = liste => { for (const x of liste || []) if (x && x.id && x.libelle) t[x.id] = x.libelle; };
  ajouter(donnees.emploi.destinations);
  ajouter(donnees.emploi.regroupements_destinations);
  ajouter(donnees.emploi.intermediaires);
  ajouter(donnees.consommation.financeurs);
  ajouter(donnees.consommation.financeurs_detail);
  ajouter(donnees.consommation.offreurs);
  return t;
}

// Fourchette d'un enregistrement, prête à afficher : [{ cle, libelle, texte }].
// `cle` vaut null pour une valeur unique.
export function fourchettesAffichables(enr, libelles = {}) {
  if (!enr.fourchette) return [];
  const mettre = enr.unite === 'part' ? pctFourchette : fmtFourchette;
  if (Array.isArray(enr.fourchette)) return [{ cle: null, libelle: null, texte: mettre(enr.fourchette) }];
  return Object.entries(enr.fourchette).map(([cle, f]) => ({ cle, libelle: libelles[cle] || humaniser(cle), texte: mettre(f) }));
}

// Statut le plus faible d'un ensemble d'enregistrements.
function plusFaible(statuts) {
  return STATUTS[Math.max(...statuts.map(s => STATUTS.indexOf(s)))];
}

const decompteVide = () => Object.fromEntries(STATUTS.map(s => [s, 0]));

// Assemble le contenu de la page.
export function assemblerSourcesMethodes(donnees) {
  const registre = donnees.sources.sources;
  const libelles = tableLibelles(donnees);

  // Tous les enregistrements chiffrés, avec description.
  const enregistrements = [];
  for (const fichier of FICHIERS_CHIFFRES) {
    for (const { chemin, enr } of listerEnregistrements(donnees[fichier], fichier)) {
      const { libelle, annee } = decrireChemin(chemin, donnees);
      enregistrements.push({ chemin, enr, libelle, annees: anneesDe(enr, annee) });
    }
  }

  // Décompte global.
  const parStatut = decompteVide();
  let controles = 0;
  for (const { enr } of enregistrements) {
    parStatut[enr.statut]++;
    if (enr.date_controle) controles++;
  }
  const decompte = { total: enregistrements.length, parStatut, controles, nonControles: enregistrements.length - controles };

  // Chiffres qui dépendent de chaque source, regroupés par libellé.
  const sources = Object.entries(registre).map(([id, s]) => {
    const dependants = enregistrements.filter(e => e.enr.source === id);
    const groupes = new Map();
    for (const e of dependants) {
      const g = groupes.get(e.libelle) || { libelle: e.libelle, annees: new Set(), statuts: [], nonControles: 0, nb: 0 };
      e.annees.forEach(a => g.annees.add(a));
      g.statuts.push(e.enr.statut);
      if (!e.enr.date_controle) g.nonControles++;
      g.nb++;
      groupes.set(e.libelle, g);
    }
    const statuts = decompteVide();
    let nonControles = 0;
    for (const e of dependants) { statuts[e.enr.statut]++; if (!e.enr.date_controle) nonControles++; }
    return {
      id,
      libelle: s.libelle, organisme: s.organisme, titre: s.titre, edition: s.edition || null, url: s.url || null,
      dateConsultation: s.date_consultation || null, note: s.note || null,
      enregistrements: dependants.length, parStatut: statuts, nonControles,
      chiffres: [...groupes.values()].map(g => ({
        libelle: g.libelle, annees: [...g.annees].sort(), statut: plusFaible(g.statuts), nonControles: g.nonControles, nb: g.nb,
      })),
    };
  });

  // Valeurs calculées et estimées, avec méthode et fourchette.
  const derivees = enregistrements
    .filter(e => e.enr.statut !== 'officiel')
    .map(({ chemin, enr, libelle, annees }) => ({
      chemin, libelle, annees, statut: enr.statut, source: enr.source,
      reference: enr.reference || null, methode: enr.methode || null, note: enr.note || null,
      fourchettes: fourchettesAffichables(enr, libelles), dateControle: enr.date_controle || null,
    }))
    .sort((a, b) => STATUTS.indexOf(b.statut) - STATUTS.indexOf(a.statut) || a.libelle.localeCompare(b.libelle, 'fr'));

  // Valeurs dont la date de contrôle est vide.
  const nonControlees = enregistrements
    .filter(e => !e.enr.date_controle)
    .map(({ chemin, enr, libelle, annees }) => ({ chemin, libelle, annees, statut: enr.statut, source: enr.source }));

  // Sources du registre qu'aucun chiffre n'utilise (textes de fiches seulement).
  const sansChiffre = sources.filter(s => s.enregistrements === 0).map(s => s.id);

  return { decompte, sources, derivees, nonControlees, sansChiffre };
}

// Valeurs lues dans les données pour les textes de la documentation : la note
// de lecture cite ses montants par ces clés, jamais en dur.
// Renvoie { cle: texte } (aucune cle si la donnée manque).
export function valeursDocumentation(donnees, formaterMontant) {
  const ag = donnees.agregats;
  const annees = Object.keys(ag.annees).sort();
  const defaut = String(ag.annee_par_defaut);
  const Y = ag.annees[defaut];
  const v = {
    'annee-defaut': defaut,
    'annee-premiere': annees[0],
    'annee-derniere': annees[annees.length - 1],
    'edition-drees': String(ag.edition_drees),
    csbm: formaterMontant(Y.csbm.valeur),
    dcsi: formaterMontant(Y.dcsi.valeur),
    ondam: formaterMontant(Y.ondam.valeur),
    'ecart-dcsi-csbm': formaterMontant(Y.dcsi.valeur - Y.csbm.valeur),
    version: donnees.site.version,
    'mise-a-jour': donnees.site.mise_a_jour,
  };
  const anneesProfils = (donnees.emploi.profils || []).map(x => x.annee).filter(Boolean);
  if (anneesProfils.length) v['annee-profils'] = String(Math.max(...anneesProfils));
  const provisoires = annees.filter(a => ag.annees[a].donnees_provisoires);
  v['annees-provisoires'] = provisoires.join(', ');
  return v;
}
