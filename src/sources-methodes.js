// Assemblage de la page « Sources et méthodes » à partir des données.
//
// Rien n'est recopié à la main : le registre des sources, le décompte des
// enregistrements par statut, la liste des valeurs calculées et estimées avec
// leur méthode et leur fourchette, les valeurs non contrôlées et les sources
// de vérification (version 0.28.0) sont lus dans data/*.json. Ce module ne
// dépend pas du navigateur (testé sous Node).

import { textePublic } from './texte-public.js';
import { listerEnregistrements, datesConsultation } from './donnees.js';
import { sourcesDesEcarts } from './ecarts.js';
import { STATUTS } from './statut.js';
import { fmtFourchette, pctFourchette } from './format.js';

const LIBELLES_AGREGATS = {
  csbm: 'CSBM',
  dcsi: 'DCSi',
  ondam: 'ONDAM réalisé',
  financement_csbm: 'Financement de la CSBM par financeur',
  financement_dcsi: 'Financement de la DCSi par financeur',
  ondam_sous_objectifs: 'ONDAM réalisé par sous-objectif',
  ondam_initial: 'ONDAM voté en loi de financement initiale, total et sous-objectifs',
  ondam_rectifie: 'ONDAM rectifié par la loi de financement suivante, total et sous-objectifs',
  ij: 'Indemnités journalières des soins de ville',
};

const LIBELLES_PERSPECTIVE = {
  population: 'Population au 1er janvier (mise en perspective)',
  pib: 'Produit intérieur brut à prix courants (mise en perspective)',
  ipc: 'Indice des prix à la consommation, moyennes annuelles (repère d’inflation des courbes)',
  effectifs: 'Effectifs de professionnels de santé (mise en perspective)',
  honoraires_liberaux: 'Honoraires des professionnels libéraux par spécialité (mise en perspective)',
  effectifs_liberaux: 'Effectifs de professionnels libéraux par spécialité (mise en perspective)',
};

// Enregistrements de data/contexte.json (fenêtres « i » du bandeau).
const LIBELLES_CONTEXTE = {
  'cofog.depenses': 'Dépenses des administrations publiques par fonction (COFOG)',
  'international.part_pib': 'Dépense courante de santé en % du PIB, par pays',
  'deciles.rac_amo_euros': 'Reste à charge après assurance maladie obligatoire, par décile de niveau de vie',
  'deciles.rac_amc_euros': 'Reste à charge après complémentaire, par décile de niveau de vie',
  'deciles.primes_revenu': 'Primes des complémentaires en % du revenu, par décile de niveau de vie',
  'deciles.rac_amc_revenu': 'Reste à charge après complémentaire en % du revenu, par décile de niveau de vie',
  'deciles.effort_total': 'Effort total pour la santé en % du revenu, par dixième de taux d’effort',
  'balance.echanges': 'Échanges extérieurs de produits de santé',
  'balance.total': 'Échanges extérieurs de biens, total',
  'balance.reperes': 'Échanges extérieurs de produits de santé : repères de 2000 et 2010',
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
    // modes de financement (version 0.15.0) : modes_remuneration.groupes.<g>.modes.<m>.financement
    if (p[1] === 'modes_remuneration' && p[2] === 'groupes') {
      const g = (donnees.consommation.modes_remuneration.groupes || [])[+p[3]];
      const o = g && (donnees.consommation.offreurs || []).find(x => x.id === g.offreur);
      if (p[4] === 'ecart_champ' && p[5] === 'explication') return { libelle: `Explication de l’écart de champ des modes de financement : ${o ? o.libelle : p[3]}`, annee: g.ecart_champ.explication.annee };
      if (p[4] === 'ecart_champ') return { libelle: `Écart de champ des modes de financement : ${o ? o.libelle : p[3]}`, annee: g.ecart_champ.annee };
      const m = g && g.modes[+p[5]];
      return { libelle: `Mode de financement : ${o ? o.libelle : p[3]}, ${m ? m.libelle : p[5]}`, annee: null };
    }
    // partage prix et volume (version 0.43.0) : volume_prix.postes.<i>.<série>
    if (p[1] === 'volume_prix' && p[2] === 'postes') {
      const x = (donnees.consommation.volume_prix.postes || [])[+p[3]];
      const serie = { valeur: 'Valeur', croissance: 'Taux de croissance de la valeur, du volume et du prix', indices: 'Volumes chaînés et indice de prix' }[p[4]] || humaniser(p[4]);
      return { libelle: `Prix et volume — ${serie} : ${x ? x.libelle : p[3]}`, annee: null };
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
  // Dépenses par pathologie (lot 5) : montants par poste, totaux et patients de chaque groupe de la cartographie.
  pathologies: (p, donnees) => {
    const P = donnees.pathologies || {};
    const g = p[1] === 'total' ? P.total : p[1] === 'groupes' ? (P.groupes || [])[+p[2]] : null;
    if (!g) return null;
    const rubrique = { montants: 'Dépenses affectées par poste', total: 'Dépenses affectées', patients: 'Patients' }[p[1] === 'total' ? p[2] : p[3]];
    return { libelle: `${rubrique || 'Cartographie'} : ${g.court || g.libelle}`, annee: null };
  },
  // Médecins libéraux par secteur conventionnel (case du zoom) : parts, dépassements, cotisations, effectifs.
  // Revalorisations tarifaires (version 0.67.0) : ancien et nouveau tarif d'un acte ou forfait.
  revalorisations: (p, donnees) => {
    const m = p[1] === 'mesures' ? ((donnees.revalorisations || {}).mesures || [])[+p[2]] : null;
    return m ? { libelle: `Revalorisation : ${m.acte} (${m.profession}), effet le ${m.date_effet.split('-').reverse().join('/')}`, annee: +m.date_effet.slice(0, 4) } : null;
  },
  // Périmètre « Professions » (version 0.75.0) : clés de répartition des salaires par profession et repères des fiches.
  professions: (p, donnees) => {
    const P = donnees.professions || {};
    const nomProf = id => ((P.professions || []).find(x => x.id === id) || {}).libelle || humaniser(id);
    const CLES = { hospitaliers_medicaux: 'personnel médical hospitalier', cliniques: 'salariés des cliniques', officines: 'salariés des officines', laboratoires: 'salariés des laboratoires' };
    if (p[1] === 'cles') return { libelle: `Répartition par profession : ${CLES[p[2]] || humaniser(p[2])}`, annee: (P.cles || {})[p[2]]?.annee ?? null };
    // onglet « Effectifs » des offreurs (lot 5) : salariés hospitaliers et entreprises (Ésane)
    if (p[1] === 'reperes_offreurs') {
      if (p[2] === 'etablissements') return { libelle: `Établissements de santé ${{ public: 'publics', prive_non_lucratif: 'privés à but non lucratif', prive_lucratif: 'privés à but lucratif' }[p[3]] || humaniser(p[3])} (SAE) : ${humaniser(p[4])}`, annee: null };
      if (p[2] === 'esane') return { libelle: `${p[5] === 'entreprises' ? 'Entreprises' : 'Salariés en ETP'} : ${humaniser(p[3])} (Ésane)`, annee: 2023 };
      return null;
    }
    if (p[1] === 'reperes' && (p[3] === 'specialites' || p[3] === 'secteurs')) {
      return { libelle: `${p[5] === 'densite' ? 'Densité' : 'Effectifs'} : ${nomProf(p[2])} (${humaniser(p[4])})`, annee: null };
    }
    if (p[1] === 'reperes') {
      const R = { effectifs: 'Effectifs', densite: 'Densité pour 100 000 habitants', revenu_liberal: 'Revenu libéral moyen', rnai: 'Revenu net d’activité indépendante moyen', salaire_hospitalier: 'Salaire hospitalier moyen' };
      return { libelle: `${R[p[3]] || humaniser(p[3])} : ${nomProf(p[2])}${p[4] && p[4] !== 'ensemble' ? ` (${humaniser(p[4])})` : ''}`, annee: null };
    }
    return null;
  },
  // Carte des fenêtres « i » (version 0.75.0, lot 4 ; 0.78.0) : effectifs et densités par profession, mode
  // d'exercice et découpage ; nombre d'établissements de santé par catégorie et découpage.
  carte: (p, donnees) => {
    const C = donnees.carte || {};
    const niv = x => ({ france: 'France entière', regions: 'régions', departements: 'départements' }[x] || humaniser(x));
    if (p[1] === 'etablissements' && p[2] === 'indicateurs') {
      const cat = ((C.etablissements || {}).categories || []).find(c => c.id === p[3]);
      return { libelle: `Nombre d’établissements de santé : ${cat ? cat.libelle.toLowerCase() : humaniser(p[3])}, ${niv(p[4])}`, annee: null };
    }
    // lits et places (version 0.78.0) : activité, capacité, catégorie élémentaire, découpage
    if (p[1] === 'etablissements' && p[2] === 'capacites' && p[3] === 'indicateurs') {
      const E = C.etablissements || {}, act = ((E.capacites || {}).activites || []).find(a => a.id === p[4]), cat = (E.categories || []).find(c => c.id === p[6]);
      return { libelle: `${p[5] === 'places' ? 'Places' : 'Lits'} des établissements de santé : ${act ? act.libelle : humaniser(p[4])}, ${cat ? cat.libelle.toLowerCase() : humaniser(p[6])}, ${niv(p[7])}`, annee: null };
    }
    const pr = p[1] === 'professions' ? (C.professions || [])[+p[2]] : null;
    if (!pr || p[3] !== 'indicateurs') return null;
    const ex = ({ ...(C.exercices || {}), ...(pr.libelles_exercices || {}) })[p[5]] || humaniser(p[5]);
    return { libelle: `${p[4] === 'effectif' ? 'Effectif' : 'Densité pour 100 000 habitants'} : ${pr.libelle} (${ex.toLowerCase()}), ${niv(p[6])}`, annee: null };
  },
  // Pyramide des âges de la fenêtre « i » des professionnels (version 0.87)
  demographie: (p, donnees) => {
    const pr = p[1] === 'professions' ? ((donnees.demographie || {}).professions || [])[+p[2]] : null;
    if (!pr || p[3] !== 'series') return null;
    const sp = (pr.specialites || []).find(x => x.id === p[4] && x.id !== 'toutes'), mode = { ensemble: 'ensemble', liberal: 'libéral ou mixte', salarie: 'salarié' }[p[5]] || humaniser(p[5]);
    return { libelle: `Effectif par âge et par sexe : ${pr.libelle}${sp ? ', ' + sp.libelle.toLowerCase() : ''} (${mode})`, annee: null };
  },
  // Onglet « Effectifs » des fiches, extension (version 0.78.0) : RPPS, ADELI, Ésane, groupes de cliniques, structures.
  effectifs: (p, donnees) => {
    const X = donnees.effectifs || {};
    const R = { rpps_exercices: 'Effectifs par mode d’exercice (RPPS)', specialites: 'Effectifs par spécialité détaillée (RPPS)', auxiliaires: 'Effectifs (ADELI, RPPS)', esane: 'Entreprises et salariés (Ésane)', groupes: 'Groupe de cliniques', structures: 'Nombre de structures' }[p[1]];
    if (!R) return null;
    const nom = p[1] === 'groupes' ? ((X.groupes || {})[p[2]] || {}).titre || humaniser(p[2]) : humaniser(p[2]);
    return { libelle: `${R} : ${nom}${p[3] && !/^\d+$/.test(p[3]) && p[3] !== 'lignes' ? ` (${humaniser(p[3])})` : ''}`, annee: null };
  },
  // Repères hors champ des fiches (lot 0.79) : prescriptions des médecins libéraux par poste.
  reperes: (p, donnees) => {
    const P = (donnees.reperes || {}).prescriptions || {};
    if (p[1] === 'depassements' && p[2] === 'par_bloc') return { libelle: `Dépassements d’honoraires des médecins libéraux (${humaniser(p[3])})${p[4] === 'sans_depassement' ? ' : honoraires sans dépassement' : ''}`, annee: null };
    if (p[1] === 'gestion') { const o = ((donnees.reperes.gestion || {}).organismes || {})[p[3]] || {}; return { libelle: `Frais de gestion : ${o.libelle || humaniser(p[3])}, ${{ gestion: 'montant', depenses: 'dépenses financées' }[p[4]] || humaniser(p[5]).toLowerCase()}`, annee: null }; }
    if (p[1] === 'prevention') return { libelle: `Prévention par programme : ${((donnees.reperes.prevention || {})[p[2]] || {}).libelle || humaniser(p[2])}`, annee: null };
    if (p[1] !== 'prescriptions' || p[2] !== 'par_bloc') return null;
    return { libelle: `Prescriptions des médecins libéraux (${humaniser(p[3])}) : ${(P.postes || {})[p[5]] || humaniser(p[5])}`, annee: null };
  },
  secteurs: (p, donnees) => {
    const S = donnees.secteurs || {};
    const nom = id => ({ ms: 'Médecins spécialistes', mg: 'Médecins généralistes', agg_med: 'Médecins libéraux', 'autres.ms': 'Autres spécialités' }[id]
      || ((donnees.consommation.detail_offreurs || []).flatMap(g => g.membres).find(m => m.id === id) || {}).court || humaniser(id));
    const rubrique = { parts: 'Parts par secteur conventionnel', depassements: 'Dépassements par secteur conventionnel', cotisations: 'Cotisations prises en charge (secteur 1)' }[p[3]];
    if (p[1] === 'noeuds' && rubrique) return { libelle: `${rubrique} : ${nom(p[2])}`, annee: p[3] === 'cotisations' ? null : ((S.noeuds[p[2]] || {})[p[3]] || [])[+p[4]]?.annee ?? null };
    if (p[1] === 'effectifs') return { libelle: `Effectifs par secteur conventionnel : ${nom(p[2])}`, annee: ((S.effectifs || {})[p[2]] || [])[+p[3]]?.annee ?? null };
    return null;
  },
  // Graphiques de contexte des fenêtres « i » du bandeau (lot 6, version 0.47.0).
  contexte: p => ({ libelle: LIBELLES_CONTEXTE[`${p[1]}.${p[2]}`] || `Contexte : ${humaniser(p[1])}, ${humaniser(p[2] || '')}`, annee: null }),
};

// Onglets de la page « Sources et méthodes » (version 0.80, décision D6) : une
// page unique, en sous-onglets ; chaque chiffre est rangé dans l'onglet de son
// périmètre d'après son fichier et son chemin (ongletDe). « principes » et
// « sources » ne rangent aucun chiffre : méthode générale et registre.
// Entre « Principes » et « Indicateurs clés », les onglets sont les périmètres du diagramme : mêmes noms, même
// ordre (demande de l'auteur, version 0.92 ; tests/sources-onglets.test.mjs).
export const ONGLETS_SOURCES = [
  { id: 'principes', libelle: 'Principes' },
  { id: 'csbm', libelle: 'CSBM', titre: 'Consommation de soins et de biens médicaux' },
  { id: 'ondam', libelle: 'ONDAM', titre: 'Objectif national de dépenses d’assurance maladie' },
  { id: 'dcsi', libelle: 'DCSi', titre: 'Dépense courante de santé au sens international' },
  { id: 'pathologies', libelle: 'Pathologies', titre: 'Dépenses remboursées par pathologie' },
  { id: 'professionnels', libelle: 'Professionnels', titre: 'Rémunération des professionnels de la CSBM, par métier' },
  { id: 'etablissements', libelle: 'Établissements', titre: 'Financement des établissements de santé' },
  { id: 'indicateurs', libelle: 'Indicateurs clés', titre: 'Reste à charge, importations, PIB, population et comparaisons' },
  { id: 'sources', libelle: 'Registre des sources' },
];
export const ONGLETS_CHIFFRES = ONGLETS_SOURCES.filter(o => !['principes', 'sources'].includes(o.id)).map(o => o.id);

// Établissements : financement, nombre, capacités, activité et comptes des hôpitaux et des cliniques. Les effectifs,
// les densités et la démographie, y compris des salariés hospitaliers, vont aux professionnels.
const EFFECTIFS_ETABLISSEMENTS = new Set(['etablissements_france', 'etablissements_mft', 'non_lucratifs_ex_oqn', 'groupes', 'montants']);
const OFFREURS_ETABLISSEMENTS = new Set(['chu_chr', 'ch', 'espic', 'cliniques']);
const TYPES_ETABLISSEMENTS = new Set(['categorie_etablissements', 'etablissement', 'groupe_etablissements']);
// Onglet d'un enregistrement, d'après son chemin (« fichier.segment… »).
export function ongletDe(chemin, donnees = {}) {
  const p = String(chemin).split('.');
  switch (p[0]) {
    case 'agregats': {
      const k = p[3] || '';
      if (k.startsWith('ondam') || k === 'ij') return 'ondam';
      if (k.includes('dcsi')) return 'dcsi';
      return 'csbm';
    }
    case 'consommation':
      if (p[1] === 'ondam') return 'ondam';
      if (p[1] === 'postes_hors_csbm') return 'dcsi';
      if (p[1] === 'modes_remuneration') {
        const g = (((donnees.consommation || {}).modes_remuneration || {}).groupes || [])[+p[3]];
        return g && OFFREURS_ETABLISSEMENTS.has(g.offreur) ? 'etablissements' : 'csbm';
      }
      return 'csbm';
    case 'perspective':
      return ['population', 'pib', 'ipc'].includes(p[1]) ? 'indicateurs' : 'csbm';
    case 'organismes': {
      const O = donnees.organismes || {};
      const o = p[1] === 'organismes' ? (O.organismes || [])[+p[2]] : null;
      const e = p[1] === 'ensembles' ? (O.ensembles || [])[+p[2]] : null;
      if (o && TYPES_ETABLISSEMENTS.has(o.type)) return 'etablissements';
      if (e && /clinique|hôpita|etabl|établ/i.test(e.id + ' ' + (e.libelle || ''))) return 'etablissements';
      return 'csbm';
    }
    case 'reperes': return ['gestion', 'prevention'].includes(p[1]) ? 'dcsi' : ['activite_hospitaliere', 'situation_financiere'].includes(p[1]) ? 'etablissements' : 'csbm';
    case 'pathologies': return 'pathologies';
    case 'professions': return p[1] === 'reperes_offreurs' && p[2] === 'etablissements' ? 'etablissements' : 'professionnels';
    case 'demographie': return 'professionnels';
    case 'carte': return p[1] === 'etablissements' ? 'etablissements' : 'professionnels';
    case 'effectifs': return EFFECTIFS_ETABLISSEMENTS.has(p[1]) || (p[1] === 'structures' && p[2] === 'usld') ? 'etablissements' : 'professionnels';
    case 'contexte': return 'indicateurs';
    default: return 'csbm';
  }
}

// Fichiers couverts par la page (dérivés des descripteurs).
export const FICHIERS_CHIFFRES = Object.keys(DESCRIPTEURS);

// Fichiers à enregistrements chiffrés qui ne décrivent pas le diagramme : les
// montants des écarts (data/ecarts.json, page « Écarts et incohérences ») ne
// sont pas des chiffres du diagramme ; le registre compte seulement les points
// qui citent chaque source.
export const FICHIERS_HORS_DIAGRAMME = ['ecarts'];

// Sources de vérification d'un enregistrement (champ facultatif « verifications ») :
// [{ source, controle }], une chaîne valant { source } ; doublons retirés.
export function verificationsDe(enr) {
  const vues = new Set();
  return (enr && enr.verifications || []).map(v => (typeof v === 'string' ? { source: v } : v))
    .filter(v => v && v.source && !vues.has(v.source) && vues.add(v.source))
    .map(v => ({ source: v.source, controle: v.controle || null }));
}

// Enregistrements des fichiers du diagramme : [{ chemin, enr }]. La vue
// « Pathologies » (version 0.46.0), à part, a sa propre ligne de sources ; les
// données de contexte des fenêtres « i » (version 0.47.0) ne sont pas dans le
// diagramme ; la ventilation des médecins par secteur (version 0.53.0) n'y
// entre que dans une vue qui la montre (option « secteurs », décision de
// l'auteur du 13 décembre 2026).
function enregistrementsDuDiagramme(donnees, { secteurs = false } = {}) {
  return FICHIERS_CHIFFRES.filter(f => donnees[f] && f !== 'pathologies' && f !== 'contexte' && f !== 'revalorisations' && f !== 'professions' && f !== 'effectifs' && f !== 'reperes' && f !== 'carte' && f !== 'demographie' && (secteurs || f !== 'secteurs')).flatMap(f => listerEnregistrements(donnees[f], f));
}

// Nom court d'un organisme du registre (« organismes »), sinon son nom.
export function organismeCourt(donnees, nom) {
  const o = donnees.sources && donnees.sources.organismes && donnees.sources.organismes[nom];
  return (o && o.court) || nom;
}

// Principales sources du diagramme, d'après le registre : organismes classés
// par nombre de chiffres dont ils sont la source initiale (prototype exclu).
// Renvoie { principales: [{ organisme, court, enregistrements, verifications }],
// autres }, où `autres` est le nombre des autres organismes du registre
// (chiffres, vérifications, textes des fiches, écarts ; prototype exclu).
export function sourcesPrincipales(donnees, n = 6, options = {}) {
  const registre = donnees.sources.sources;
  const parOrganisme = new Map();
  const compter = (id, k) => {
    const s = registre[id];
    if (!s || id === 'prototype') return;
    const o = parOrganisme.get(s.organisme) || { organisme: s.organisme, court: organismeCourt(donnees, s.organisme), enregistrements: 0, verifications: 0 };
    o[k]++;
    parOrganisme.set(s.organisme, o);
  };
  for (const { enr } of enregistrementsDuDiagramme(donnees, options)) {
    compter(enr.source, 'enregistrements');
    for (const v of verificationsDe(enr)) compter(v.source, 'verifications');
  }
  const classes = [...parOrganisme.values()].filter(o => o.enregistrements > 0)
    .sort((a, b) => b.enregistrements - a.enregistrements || a.court.localeCompare(b.court, 'fr'));
  const tous = new Set(Object.entries(registre).filter(([id]) => id !== 'prototype').map(([, s]) => s.organisme));
  return { principales: classes.slice(0, n), autres: tous.size - Math.min(n, classes.length) };
}

// Ligne « Sources : … » du diagramme et de la légende des images exportées,
// produite à partir du registre : principales sources, puis renvoi. options :
// { secteurs } pour une vue qui montre la ventilation des médecins par secteur.
export function ligneSources(donnees, n = 6, options = {}) {
  const { principales, autres } = sourcesPrincipales(donnees, n, options);
  const noms = principales.map(o => (o.court === 'DREES' && donnees.agregats ? `DREES (édition ${donnees.agregats.edition_drees})` : o.court));
  return { noms, autres, texte: `Sources\u00a0: ${noms.join(', ')}${autres ? ` et ${autres} autres organismes` : ''}` };
}

// Description d'un enregistrement à partir de son chemin dans les données.
export function decrireChemin(chemin, donnees) {
  const p = chemin.split('.');
  const d = DESCRIPTEURS[p[0]];
  return (d && d(p, donnees)) || { libelle: humaniser(chemin), annee: null };
}

// Années couvertes par un enregistrement.
export function anneesDe(enr, anneeChemin) {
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
    chemin: 'ratio.' + id, onglet: 'indicateurs', libelle, annees: serie.annees, statut: 'calcule', source: serie.source,
    reference: serie.reference || null, methode, note: null, fourchettes: [], dateControle: null, ratio: true,
  });
  const liste = [];
  if (P.population) liste.push(ratio('par_habitant', 'Montant par habitant (fiches)', { annees: anneesDeSerie(P.population), source: P.population.source, reference: P.population.reference },
    'Montant d\'une entité dans la vue affichée, divisé par la population au 1er janvier de l\'année affichée. Calculé à l\'affichage ; son statut est le moins bon de ses composantes (calculé au mieux). Aucun ratio n\'est donné pour une année dont la population n\'est pas publiée.'));
  if (P.pib) liste.push(ratio('part_du_pib', 'Part du PIB (fiches des périmètres)', { annees: anneesDeSerie(P.pib), source: P.pib.source, reference: P.pib.reference },
    'Montant d\'un agrégat (CSBM, DCSi, ONDAM) divisé par le produit intérieur brut à prix courants de l\'année affichée. Calculé à l\'affichage ; réservé aux agrégats.'));
  if (P.ipc) liste.push(ratio('repere_inflation', 'Repère « si la dépense avait suivi l’inflation » (courbes d’évolution, comparaison d’années)', { annees: anneesDeSerie(P.ipc), source: P.ipc.source, reference: P.ipc.reference },
    'Ligne grise en pointillés tracée à côté de la courbe d\'un montant : montant de la première année affichée multiplié par l\'indice des prix à la consommation de l\'année (Insee, ensemble des ménages, moyenne annuelle), divisé par celui de la première année. Dans la comparaison d\'années, l\'inflation de la période est le rapport des indices des deux années, moins un. C\'est un repère, non une correction : tous les montants du site restent en euros courants ; l\'indice mesure les prix de la consommation des ménages, pas ceux des soins.'));
  if (P.effectifs) liste.push(ratio('par_professionnel', 'Montant par professionnel (fiches)', { annees: anneesDeSerie(P.effectifs), source: P.effectifs.source, reference: P.effectifs.reference },
    `Montant d'une entité dans la vue affichée, divisé par l'effectif de professionnels de la profession correspondante au 1er janvier de l'année suivant l'année affichée (situation en fin d'année, même convention que l'onglet Effectifs)${profs.length ? ' (' + profs.join(', ') + ')' : ''}. C'est une dépense rapportée à un effectif, et non un revenu : elle couvre aussi les charges, les prélèvements et les achats. Aucun ratio pour les professions dont l'effectif n'est pas publié au 1er janvier. Pour les médecins spécialistes (et l'ensemble des médecins), le montant ne comprend pas les honoraires perçus en clinique, que les comptes de la santé rangent dans les soins hospitaliers privés : le ratio sous-estime l'activité des spécialistes qui opèrent, endorment ou accouchent en clinique.`));
  if (P.honoraires_liberaux && P.effectifs_liberaux) {
    const H = P.honoraires_liberaux, N = P.effectifs_liberaux;
    liste.push(ratio('honoraires_par_professionnel', 'Honoraires par professionnel libéral (fiches)', { annees: anneesDeSerie(H), source: H.source, reference: `${H.reference} Effectifs : ${N.reference}` },
      'Honoraires perçus par les professionnels libéraux d\'une spécialité ou d\'une profession, dépassements compris, en cabinet et en clinique, recensés par l\'Assurance Maladie (data.ameli), divisés par l\'effectif des libéraux exclusifs et mixtes de la même catégorie ayant perçu au moins un euro d\'honoraires, au 31 décembre de l\'année affichée (même source). Calculé à l\'affichage, dans la fiche de la spécialité ou de la profession correspondante, et en tableau dans celle des médecins spécialistes. Le champ diffère du montant du bloc (comptes de la santé). Ce sont des honoraires, pas un revenu : les charges du cabinet, des équipements (plateaux techniques) et les cotisations restent à déduire. Effectif en personnes, non en équivalents temps plein. Pédicures-podologues non repris (rupture de série en 2025).'));
  }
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
      enregistrements.push({ chemin, enr, libelle, annees: anneesDe(enr, annee), onglet: ongletDe(chemin, donnees) });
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
  // décompte par onglet (version 0.80)
  const parOnglet = Object.fromEntries(ONGLETS_CHIFFRES.map(o => [o, { total: 0, parStatut: decompteVide(), controles: 0, nonControles: 0 }]));
  for (const { enr, onglet } of enregistrements) {
    const d = parOnglet[onglet];
    d.total++; d.parStatut[enr.statut]++;
    if (enr.date_controle) d.controles++; else d.nonControles++;
  }

  // Sources de vérification : chiffres vérifiés par chaque source, et liste des
  // chiffres vérifiés (source initiale, sources de vérification, nature du contrôle).
  const verifies = {};
  const verifications = [];
  for (const e of enregistrements) {
    const v = verificationsDe(e.enr);
    if (!v.length) continue;
    for (const x of v) verifies[x.source] = (verifies[x.source] || 0) + 1;
    verifications.push({ chemin: e.chemin, onglet: e.onglet, libelle: e.libelle, annees: e.annees, statut: e.enr.statut, source: e.enr.source, verifications: v });
  }
  // regroupées par libellé et par source initiale, comme les chiffres du registre
  const verificationsGroupees = [];
  for (const v of verifications) {
    const cle = v.onglet + '|' + v.libelle + '|' + v.source + '|' + v.verifications.map(x => x.source).join(',');
    let g = verificationsGroupees.find(x => x.cle === cle);
    if (!g) verificationsGroupees.push(g = { cle, onglet: v.onglet, libelle: v.libelle, source: v.source, annees: new Set(), nb: 0, verifications: v.verifications });
    v.annees.forEach(a => g.annees.add(a));
    g.nb++;
  }
  const citesEcarts = sourcesDesEcarts(donnees);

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
      libelle: s.libelle, organisme: s.organisme, organismeCourt: organismeCourt(donnees, s.organisme), titre: s.titre, edition: s.edition || null, url: s.url || null,
      dateConsultation: s.date_consultation || null, consultations: datesConsultation(s), note: s.note || null,
      enregistrements: dependants.length, verifie: verifies[id] || 0, ecarts: citesEcarts[id] || 0, parStatut: statuts, nonControles,
      chiffres: [...groupes.values()].map(g => ({
        libelle: g.libelle, annees: [...g.annees].sort(), statut: plusFaible(g.statuts), nonControles: g.nonControles, nb: g.nb,
      })),
    };
  });

  // Valeurs calculées et estimées, avec méthode et fourchette.
  const derivees = enregistrements
    .filter(e => e.enr.statut !== 'officiel')
    .map(({ chemin, enr, libelle, annees, onglet }) => ({
      chemin, onglet, libelle, annees, statut: enr.statut, source: enr.source,
      reference: textePublic(enr.reference) || null, methode: textePublic(enr.methode) || null, note: textePublic(enr.note) || null,
      fourchettes: fourchettesAffichables(enr, libelles), dateControle: enr.date_controle || null,
    }))
    .sort((a, b) => STATUTS.indexOf(b.statut) - STATUTS.indexOf(a.statut) || a.libelle.localeCompare(b.libelle, 'fr'));
  // les ratios calculés à l'affichage sont décrits une fois, en tête de la liste
  derivees.unshift(...ratiosCalcules(donnees, libelles));

  // Valeurs dont la date de contrôle est vide.
  const nonControlees = enregistrements
    .filter(e => !e.enr.date_controle)
    .map(({ chemin, enr, libelle, annees, onglet }) => ({ chemin, onglet, libelle, annees, statut: enr.statut, source: enr.source }));

  // Sources du registre qu'aucun chiffre n'utilise (textes de fiches, vérifications, écarts).
  const sansChiffre = sources.filter(s => s.enregistrements === 0).map(s => s.id);

  return {
    decompte, parOnglet, sources, derivees, nonControlees, sansChiffre,
    verifications: verificationsGroupees.map(({ cle, annees, ...g }) => ({ ...g, annees: [...annees].sort() })),
    nbVerifies: verifications.length,
  };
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
  // emploi de l'argent : dernière année couverte par les comptes des entreprises et des hôpitaux (version 0.92)
  const structures = Object.values(donnees.emploi.annees_structure || {});
  if (structures.length) v['annee-structure'] = String(Math.max(...structures.map(Number)));
  const provisoires = annees.filter(a => ag.annees[a].donnees_provisoires);
  v['annees-provisoires'] = provisoires.join(', ');
  // registre des sources (version 0.28.0) : nombres et noms lus dans data/sources.json
  if (donnees.sources && donnees.sources.sources) {
    const R = Object.entries(donnees.sources.sources).filter(([id]) => id !== 'prototype');
    const organismes = [...new Set(R.map(([, s]) => s.organisme))];
    const { principales } = sourcesPrincipales(donnees);
    const lister = noms => (noms.length > 1 ? noms.slice(0, -1).join(', ') + ' et ' + noms[noms.length - 1] : noms.join(''));
    v['nb-sources'] = String(R.length);
    v['nb-organismes'] = String(organismes.length);
    v['sources-principales'] = lister(principales.map(o => o.court));
    const examines = ['DREES', 'CCSS', 'Insee'];
    v['autres-organismes'] = lister(organismes.map(n => organismeCourt(donnees, n)).filter(c => !examines.includes(c)).sort((a, b) => a.localeCompare(b, 'fr')));
  }
  if (donnees.ecarts) v['nb-ecarts'] = String(donnees.ecarts.points.length);
  return v;
}

// Années couvertes par un enregistrement (sans chemin) : null s'il n'en a pas.
const anneesEnr = enr => (enr.par_annee ? Object.keys(enr.par_annee) : enr.annee != null ? [String(enr.annee)] : null);

// Sources de vérification des chiffres d'un bloc du diagramme pour une année
// (fiche du bloc) : enregistrements des organismes et des ensembles rattachés
// au bloc, de ses modes de financement et de son financement.
// Renvoie [{ source, libelle, url, controles: [texte] }], sources du registre seulement.
export function verificationsDuBloc(donnees, id, annee) {
  const O = donnees.organismes || {}, C = donnees.consommation || {};
  const racines = [];
  const rattache = x => (x.noeuds || []).includes(id) || x.noeud_detail === id;
  const orgs = new Set((O.organismes || []).filter(rattache).map(o => o.id));
  for (const g of [...(C.detail_financeurs || []), ...(C.detail_offreurs || [])]) for (const m of g.membres || []) {
    if (m.id !== id) continue;
    if (m.organisme) orgs.add(m.organisme);
    for (const o of m.organismes || []) orgs.add(o);
  }
  for (const o of O.organismes || []) if (orgs.has(o.id)) racines.push(o);
  for (const e of O.ensembles || []) if (rattache(e)) racines.push(e);
  for (const g of (C.modes_remuneration && C.modes_remuneration.groupes) || []) if (g.offreur === id) racines.push(g);
  const o = (C.offreurs || []).find(x => x.id === id);
  if (o) racines.push(o.financement);
  return regrouperVerifications(donnees, racines.flatMap(r => listerEnregistrements(r).map(x => x.enr)), annee);
}

// Sources de vérification d'enregistrements donnés, pour une année (null : toutes).
export function regrouperVerifications(donnees, enregistrements, annee = null) {
  const registre = donnees.sources.sources;
  const parSource = new Map();
  for (const enr of enregistrements) {
    const a = anneesEnr(enr);
    if (annee != null && a && !a.includes(String(annee))) continue;
    for (const v of verificationsDe(enr)) {
      const s = registre[v.source];
      if (!s) continue;
      const x = parSource.get(v.source) || { source: v.source, libelle: s.libelle, url: s.url || null, controles: [] };
      if (v.controle && !x.controles.includes(v.controle)) x.controles.push(v.controle);
      parSource.set(v.source, x);
    }
  }
  return [...parSource.values()];
}
