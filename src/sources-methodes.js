// Assemblage de la page « Sources et méthodes » à partir des données.
//
// Rien n'est recopié à la main : le registre des sources, le décompte des
// enregistrements par statut, la liste des valeurs calculées et estimées avec
// leur méthode et leur fourchette, et les valeurs non contrôlées sont lus dans
// data/*.json. Ce module ne dépend pas du navigateur (testé sous Node).

import { listerEnregistrements } from './donnees.js';
import { STATUTS } from './statut.js';
import { fmtFourchette, pctFourchette } from './format.js';

const LIBELLES_AGREGATS = {
  csbm: 'CSBM',
  dcsi: 'DCSi',
  ondam: 'ONDAM réalisé',
  financement_csbm: 'Financement de la CSBM par financeur',
  financement_dcsi: 'Financement de la DCSi par financeur',
  ondam_sous_objectifs: 'ONDAM réalisé par sous-objectif',
  ij: 'Indemnités journalières des soins de ville',
};

const LIBELLES_PERSPECTIVE = {
  population: 'Population au 1er janvier (mise en perspective)',
  pib: 'Produit intérieur brut à prix courants (mise en perspective)',
  effectifs: 'Effectifs de professionnels de santé (mise en perspective)',
};

// Libellé lisible d'un identifiant (« salaires_hospitaliers » → « salaires hospitaliers »).
const humaniser = id => id.replace(/_/g, ' ').replace(/\bmedicaux\b/g, 'médicaux');

// Libellé de l'élément n d'une liste d'entités (offreurs, postes, profils…).
const libelleDe = (liste, i) => { const e = (liste || [])[+i]; return e && e.libelle ? e.libelle : String(i); };

// FICHIERS COUVERTS PAR LA PAGE — SEUL ENDROIT À MODIFIER pour en ajouter un.
// Une entrée par fichier de data/ qui porte des enregistrements chiffrés :
// fichier → fonction (segments du chemin, données) qui renvoie { libelle, annee },
// où `annee` vaut null quand l'enregistrement couvre plusieurs années ou aucune,
// ou null pour un chemin qu'elle ne décrit pas (libellé par défaut). Un fichier
// absent des données est ignoré. Un test refuse tout fichier de data/ à
// enregistrements chiffrés qui manque ici.
export const DESCRIPTEURS = {
  agregats: p => (p[1] === 'annees' ? { libelle: LIBELLES_AGREGATS[p[3]] || humaniser(p[3]), annee: p[2] } : null),
  consommation: (p, donnees) => {
    // modes de rémunération (version 0.15.0) : modes_remuneration.groupes.<g>.modes.<m>.financement
    if (p[1] === 'modes_remuneration' && p[2] === 'groupes') {
      const g = (donnees.consommation.modes_remuneration.groupes || [])[+p[3]];
      const o = g && (donnees.consommation.offreurs || []).find(x => x.id === g.offreur);
      if (p[4] === 'ecart_champ' && p[5] === 'explication') return { libelle: `Explication de l’écart de champ des modes de rémunération : ${o ? o.libelle : p[3]}`, annee: g.ecart_champ.explication.annee };
      if (p[4] === 'ecart_champ') return { libelle: `Écart de champ des modes de rémunération : ${o ? o.libelle : p[3]}`, annee: g.ecart_champ.annee };
      const m = g && g.modes[+p[5]];
      return { libelle: `Mode de rémunération : ${o ? o.libelle : p[3]}, ${m ? m.libelle : p[5]}`, annee: null };
    }
    if (p[1] !== 'offreurs' && p[1] !== 'postes_hors_csbm') return null;
    const nom = libelleDe(donnees.consommation[p[1]], p[2]);
    return { libelle: p[3] === 'drees' ? `Poids de répartition du poste de la DREES : ${nom}` : `Financement : ${nom}`, annee: null };
  },
  emploi: (p, donnees) => {
    if (p[1] === 'profils') return { libelle: `Profil d'emploi : ${libelleDe(donnees.emploi.profils, p[2])} (composante ${+p[4] + 1})`, annee: null };
    if (p[1] === 'blocs') return { libelle: `Clé de répartition : ${humaniser(p[2])}`, annee: null };
    if (p[1] === 'parts_importees') return { libelle: 'Parts importées par type de bien', annee: null };
    return null;
  },
  perspective: p => ({ libelle: LIBELLES_PERSPECTIVE[p[1]] || humaniser(p[1]), annee: null }),
  // Lecture par organisme (lot 5) : montants dans leur champ, parts, comptes des organismes complémentaires, écarts de champ.
  organismes: (p, donnees) => {
    const O = donnees.organismes || {};
    if (p[1] === 'organismes') {
      const o = (O.organismes || [])[+p[2]];
      const rubrique = { mesures: 'Montant dans son champ', parts: 'Part (clé de répartition)', comptes_oc: 'Comptes des organismes complémentaires', couverture: 'Couverture de la catégorie', ecart_champ: 'Écart de champ' }[p[3]] || humaniser(p[3]);
      return { libelle: `${rubrique} : ${o ? o.court : p[2]}`, annee: null };
    }
    if (p[1] === 'ensembles') {
      const e = (O.ensembles || [])[+p[2]];
      return { libelle: `${humaniser(p[3])} : ${e ? e.libelle : p[2]}`, annee: null };
    }
    return null;
  },
};

// Fichiers couverts par la page (dérivés des descripteurs).
export const FICHIERS_CHIFFRES = Object.keys(DESCRIPTEURS);

// Description d'un enregistrement à partir de son chemin dans les données.
export function decrireChemin(chemin, donnees) {
  const p = chemin.split('.');
  const d = DESCRIPTEURS[p[0]];
  return (d && d(p, donnees)) || { libelle: humaniser(chemin), annee: null };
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
  const { emploi = {}, consommation = {} } = donnees;
  ajouter(emploi.destinations);
  ajouter(emploi.regroupements_destinations);
  ajouter(emploi.intermediaires);
  ajouter(consommation.financeurs);
  ajouter(consommation.financeurs_detail);
  ajouter(consommation.offreurs);
  ajouter(consommation.regroupements_offreurs);
  return t;
}

// Ratios calculés à l'affichage par la mise en perspective des fiches (par
// habitant, par professionnel, part du PIB) : décrits une fois, avec leur
// méthode. Ce ne sont pas des enregistrements (ils n'ont ni valeur propre ni
// date de contrôle) : ils ne figurent pas dans le décompte par statut.
function ratiosCalcules(donnees, libelles) {
  const P = donnees.perspective;
  if (!P) return [];
  const anneesDeSerie = enr => (enr && enr.par_annee ? Object.keys(enr.par_annee).sort() : []);
  const profs = Object.keys(P.correspondances_effectifs || {}).map(id => libelles[id] || humaniser(id));
  const ratio = (id, libelle, serie, methode) => ({
    chemin: 'ratio.' + id, libelle, annees: serie.annees, statut: 'calcule', source: serie.source,
    reference: serie.reference || null, methode, note: null, fourchettes: [], dateControle: null, ratio: true,
  });
  const liste = [];
  if (P.population) liste.push(ratio('par_habitant', 'Montant par habitant (fiches)', { annees: anneesDeSerie(P.population), source: P.population.source, reference: P.population.reference },
    'Montant d\'une entité dans la vue affichée, divisé par la population au 1er janvier de l\'année affichée. Calculé à l\'affichage ; son statut est le moins bon de ses composantes (calculé au mieux). Aucun ratio n\'est donné pour une année dont la population n\'est pas publiée.'));
  if (P.pib) liste.push(ratio('part_du_pib', 'Part du PIB (fiches des périmètres)', { annees: anneesDeSerie(P.pib), source: P.pib.source, reference: P.pib.reference },
    'Montant d\'un agrégat (CSBM, DCSi, ONDAM) divisé par le produit intérieur brut à prix courants de l\'année affichée. Calculé à l\'affichage ; réservé aux agrégats.'));
  if (P.effectifs) liste.push(ratio('par_professionnel', 'Montant par professionnel (fiches)', { annees: anneesDeSerie(P.effectifs), source: P.effectifs.source, reference: P.effectifs.reference },
    `Montant d'une entité dans la vue affichée, divisé par l'effectif de professionnels de la profession correspondante au 1er janvier de l'année affichée${profs.length ? ' (' + profs.join(', ') + ')' : ''}. C'est une dépense rapportée à un effectif, et non un revenu : elle couvre aussi les charges, les prélèvements et les achats. Aucun ratio pour les professions dont l'effectif n'est pas publié au 1er janvier.`));
  return liste;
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
    if (!donnees[fichier]) continue; // fichier absent : ignoré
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
  // les ratios calculés à l'affichage sont décrits une fois, en tête de la liste
  derivees.unshift(...ratiosCalcules(donnees, libelles));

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
