// Exports de données réutilisables : feuilles du classeur Excel de la vue
// affichée et jeu de données complet en JSON. Aucune dépendance au navigateur
// (testé sous Node) ; la bibliothèque du classeur est chargée à part
// (src/interface/export-classeur.js), au clic seulement.

import { cleFlux } from './comparaison.js';
import { LIBELLES_STATUT } from './statut.js';
import { sourcesDuNoeud } from './fiches.js';
import { elementsAffiches, colonneDe } from './export-csv.js';
import { classeDuFlux, classeDesPoints, ecartEnPoints, ecartAnnuel, estNouveau, nAnnees, libelleClasse, tauxReference, typeReference, nomReference } from './differentiel.js';
import { assemblerEcarts } from './ecarts.js';
import { ondamVote, sousObjectifDe, posteEgalSousObjectif, CLE_TOTAL } from './ondam-vote.js';
import { dateLongue } from './format.js';
import { indicesPrix, provenanceIpc } from './inflation.js';
import { objetsDeFeuille, metadonnees } from './export-tableau.js';
import { citer, TITRE, ADRESSE, LICENCES, MENTION_LICENCES } from './documentation/citation.js';

const statutDe = p => LIBELLES_STATUT[p ? p.statut : 'estime'];
const controleDe = p => (p && p.controle) || '';
const arrondi = v => Math.round(v * 1e6) / 1e6; // au euro près en Md€ : pas de bruit de virgule flottante

export const NOMS_FEUILLES = ['Lisez-moi', 'Flux', 'Blocs', 'Séries', 'Sources', 'Écarts'];
// Ligne de l'indice des prix dans l'onglet « Séries » (version 0.64.0).
export const IPC_ID = 'ipc';
export const IPC_LIBELLE = 'Indice des prix (IPC) — Insee, ensemble des ménages, moyenne annuelle, base 100 en 2015 (repère, pas un montant)';

// Fichiers de données du jeu JSON complet : tout ce qui porte des chiffres ou
// leurs métadonnées. Les textes de l'interface, les parcours guidés et les
// synonymes de la recherche n'en font pas partie.
export const FICHIERS_JSON = ['sources', 'agregats', 'consommation', 'emploi', 'organismes', 'nomenclature', 'perspective', 'ecarts', 'pathologies', 'contexte', 'secteurs'];
export const VERSION_SCHEMA_JSON = 1;

// Feuilles du classeur : [{ nom, lignes }] ; la première ligne est l'en-tête
// (sauf « Lisez-moi », colonnes libellé et valeur). Les montants sont des
// nombres (Md€), pas des textes.
// options : graphe, modele, donnees, annee, perimetre, filtre, comparaison,
// reglages ([[libellé, valeur]]), adresse, graphePourAnnee(annee) → graphe,
// date (AAAA-MM-JJ de l'export).
export function feuillesClasseur({ graphe, modele, donnees, annee, perimetre, filtre = '', comparaison = null, reglages = [], adresse = ADRESSE, graphePourAnnee, date }) {
  const libPerimetre = modele.PERIMETRES[perimetre].libelle;
  const { noeuds, flux } = elementsAffiches(graphe, perimetre);
  const sources = n => sourcesDuNoeud(modele, donnees, n);
  const provisoire = a => !!(modele.YEARS[a] && modele.YEARS[a].provisoire);
  const c = comparaison;
  // écart à la référence en points et classe du dégradé (version 0.72.0)
  const taux = tauxReference(c), type = typeReference(c), ref = c ? c.reference || type : type, n = nAnnees(c);
  const refTexte = type === 'inflation' ? `inflation ${c ? c.annee : ''}-${annee}` : 'croissance ' + nomReference(ref).de + (nomReference(ref).filtres ? ' : ' + nomReference(ref).filtres : '');
  const enteteCmp = c ? [`Montant ${c.annee} (Md€)`, `Écart ${c.annee}-${annee} (Md€, euros courants)`, `Écart ${c.annee}-${annee} (%)`, `Écart à la référence (points, ${refTexte})`, 'Écart annuel moyen à la référence (points par an)', 'Classe de couleur'] : [];
  // classe : celle du flux ; null pour un nœud (déduite de l'écart) ; '' sans classe
  const valeursCmp = (e, classe = null) => {
    if (!c) return [];
    const p = ecartEnPoints(e, taux), pa = ecartAnnuel(e, taux, n);
    const k = classe === null ? (estNouveau(e) ? 'plus-3' : pa != null ? classeDesPoints(pa) : '') : classe;
    const r1 = v => (k && k !== 'aval' && v != null ? Math.round(10 * v) / 10 : null);
    return [e ? arrondi(e.ref) : null, e ? arrondi(e.ecart) : null, e && e.pct != null ? Math.round(1000 * e.pct) / 10 : null,
      r1(p), r1(pa), k ? libelleClasse(k, ref) + (estNouveau(e) && k !== 'aval' ? ' (nouveau)' : '') : null];
  };


  // vue ONDAM (version 0.65.0) : objectif voté et rectifié du sous-objectif de
  // chaque nœud (total pour le financeur) ; un poste plus fin qu'un
  // sous-objectif renvoie à son sous-objectif, sans montant propre
  const ondam = perimetre === 'ondam';
  const enteteVote = ondam ? ['Sous-objectif', 'ONDAM voté (Md€)', 'ONDAM rectifié (Md€)'] : [];
  const valeursVote = n => {
    if (!ondam) return [];
    const so = n.kind === 'financeur' ? null : (n.so ? donnees.consommation.ondam.sous_objectifs.find(x => x.id === n.so) : sousObjectifDe(donnees, n.id));
    const v = n.kind === 'financeur' ? ondamVote(donnees, annee) : so ? ondamVote(donnees, annee, so.id) : null;
    const propre = n.kind === 'financeur' || (so && posteEgalSousObjectif(donnees, n.id));
    return [so ? so.libelle : n.kind === 'financeur' ? 'ONDAM total' : '', v && propre ? v.initial.valeur : null, v && propre ? v.rectifie.valeur : null];
  };
  const lignesNoeuds = [['Identifiant', 'Libellé', 'Colonne', 'Montant (Md€)', 'Année', 'Périmètre', 'Statut', 'Contrôlé le', 'Sources', ...enteteCmp, ...enteteVote]];
  for (const n of noeuds) {
    lignesNoeuds.push([n.id, n.label, colonneDe(n.col, perimetre), arrondi(n.value), annee, libPerimetre, statutDe(n.prov), controleDe(n.prov), sources(n).join(' ; '), ...valeursCmp(c && c.noeuds[n.id], n.kind === 'ecart' ? '' : null), ...valeursVote(n)]);
  }
  // onglet « ONDAM voté » (vue ONDAM) : total et sous-objectifs, toutes les années
  const lignesVote = [['Année', 'Identifiant', 'Libellé', 'ONDAM voté (Md€)', 'Loi (voté)', 'ONDAM rectifié (Md€)', 'Loi (rectifié)', 'ONDAM réalisé (Md€)', 'Écart réalisé − voté (Md€)', 'Écart réalisé − voté (%)', 'Écart réalisé − rectifié (Md€)', 'Écart réalisé − rectifié (%)', 'Précaution', 'Sources']];
  if (ondam) for (const a of Object.keys(donnees.agregats.annees)) for (const cle of [CLE_TOTAL, ...donnees.consommation.ondam.sous_objectifs.map(x => x.id)]) {
    const v = ondamVote(donnees, a, cle);
    if (!v) continue;
    const r1 = x => Math.round(10 * x) / 10, pct3 = x => Math.round(1000 * x) / 10;
    lignesVote.push([v.annee, cle, v.libelle, v.initial.valeur, v.initial.loi, v.rectifie.valeur, v.rectifie.loi, v.realise.valeur, r1(v.ecartInitial.md), pct3(v.ecartInitial.part), r1(v.ecartRectifie.md), pct3(v.ecartRectifie.part), v.delicate || '', v.sources.join(' ; ')]);
  }
  const lignesFlux = [['Origine', 'Destination', 'Identifiant origine', 'Identifiant destination', 'Montant (Md€)', 'Année', 'Périmètre', 'Statut', 'Contrôlé le', 'Sources', ...enteteCmp]];
  for (const l of flux) {
    const a = graphe.nodes[l.a], b = graphe.nodes[l.b];
    lignesFlux.push([a.label, b.label, l.a, l.b, arrondi(l.value), annee, libPerimetre, statutDe(l.prov), controleDe(l.prov),
      [...new Set([...sources(a), ...sources(b)])].join(' ; '), ...valeursCmp(c && c.liens[cleFlux(l)], c ? classeDuFlux(c, graphe, l) : null)]);
  }

  // séries : nœuds de la vue affichée, une colonne de montant et de statut par année
  // vue « Pathologies » : années publiées de la cartographie seulement
  const annees = (perimetre === 'pathologies' && modele.PATHOLOGIES ? modele.PATHOLOGIES.annees() : Object.keys(modele.YEARS).map(Number)).sort((x, y) => x - y);
  const graphes = Object.fromEntries(annees.map(a => [a, a === annee ? graphe : (graphePourAnnee ? graphePourAnnee(a) : null)]));
  const libAnnee = a => `${a}${provisoire(a) ? ' (provisoire)' : ''}`;
  const lignesSeries = [['Identifiant', 'Libellé', 'Colonne', ...annees.map(a => `Montant ${libAnnee(a)} (Md€)`), ...annees.map(a => `Statut ${a}`), 'Sources']];
  for (const n of noeuds) {
    const par = annees.map(a => (graphes[a] && graphes[a].nodes[n.id]) || null);
    lignesSeries.push([n.id, n.label, colonneDe(n.col, perimetre), ...par.map(x => (x ? arrondi(x.value) : null)), ...par.map(x => (x ? statutDe(x.prov) : '')), sources(n).join(' ; ')]);
  }
  // repère d'inflation (version 0.64.0) : indice des prix à la consommation, une valeur par année,
  // en dernière ligne (même colonnes d'années) ; ce n'est pas un montant de la vue
  const ipc = indicesPrix(donnees), pIpc = provenanceIpc(donnees);
  if (ipc) lignesSeries.push([IPC_ID, IPC_LIBELLE, 'Repère', ...annees.map(a => ipc[a] ?? null), ...annees.map(a => (ipc[a] != null ? statutDe(pIpc.prov) : '')), pIpc.source]);

  const registre = (donnees.sources && donnees.sources.sources) || {};
  const lignesSources = [['Identifiant', 'Libellé', 'Organisme', 'Titre', 'Édition', 'Adresse', 'Consultée le', 'Note']];
  for (const [id, s] of Object.entries(registre)) {
    lignesSources.push([id, s.libelle || '', s.organisme || '', s.titre || '', s.edition || '', s.url || '',
      (s.consultations || (s.date_consultation ? [s.date_consultation] : [])).join(' ; '), s.note || '']);
  }

  const lignesEcarts = [['Rubrique', 'Identifiant', 'Titre', 'Date', 'Constat', 'Hypothèses', 'Vérification nécessaire', 'Sources', 'Blocs concernés']];
  for (const r of assemblerEcarts(donnees).rubriques) {
    for (const p of r.points) {
      lignesEcarts.push([r.titre, p.id, p.titre, p.date, p.constat, p.hypotheses.join(' | '), p.verification || '', p.sources.map(s => s.libelle).join(' ; '), p.blocs.map(b => b.libelle).join(' ; ')]);
    }
  }

  const site = donnees.site;
  const total = arrondi(graphe.total);
  const lisezMoi = [
    ['Titre', TITRE],
    ['Périmètre', libPerimetre],
    ['Année', `${annee}${provisoire(annee) ? ' (données provisoires)' : ''}`],
    ['Total de la vue (Md€)', total],
    ...(filtre ? [['Vue filtrée', filtre]] : []),
    ...(c ? [['Comparaison', `${c.annee} → ${annee}`]] : []),
    ...reglages.map(([k, v]) => [k, v]),
    ['Unité', 'Md€, euros courants ; une ligne par bloc (onglet « Blocs ») et par flux (onglet « Flux »)'],
    ['Statuts', 'Officiel : publié par une ou plusieurs sources institutionnelles ; Calculé : déduit directement de chiffres officiels ; Estimation : a nécessité de poser une ou plusieurs hypothèses. Les blocs hachurés du diagramme sont des estimations.'],
    ['Onglets', 'Flux, Blocs, Séries (montant et statut par année, blocs de la vue ; en dernière ligne, l’indice des prix à la consommation, repère d’inflation), Sources (registre), Écarts (écarts et incohérences connus)' + (ondam ? ', ONDAM voté (objectif initial et rectifié, réalisé et écarts, total et sous-objectifs, toutes les années).' : '.')],
    ['Indice des prix (IPC)', 'Dernière ligne de l’onglet « Séries » : indice des prix à la consommation de l’Insee, ensemble des ménages, moyennes annuelles, base 100 en 2015. Repère seulement : les montants restent en euros courants ; « si la dépense avait suivi l’inflation » = montant de la première année × IPC de l’année ÷ IPC de la première année.'],
    ['Adresse de la vue', adresse],
    ['Date de l’export', date ? dateLongue(date) : ''],
    ['Version du site', site.version],
    ['Mise à jour du site', dateLongue(site.mise_a_jour)],
    ['Citation recommandée', citer(site)],
    ['Licence', MENTION_LICENCES],
  ];
  return [
    { nom: 'Lisez-moi', lignes: [['Rubrique', 'Valeur'], ...lisezMoi] },
    { nom: 'Flux', lignes: lignesFlux },
    { nom: 'Blocs', lignes: lignesNoeuds },
    { nom: 'Séries', lignes: lignesSeries },
    { nom: 'Sources', lignes: lignesSources },
    { nom: 'Écarts', lignes: lignesEcarts },
    ...(ondam && lignesVote.length > 1 ? [{ nom: 'ONDAM voté', lignes: lignesVote }] : []),
  ];
}

// Jeu de données complet : métadonnées de l'export, puis les fichiers de
// données tels que le site les lit (statut, source, référence, date de contrôle
// de chaque chiffre). Schéma : docs/schema-export-json.md.
export function jeuDeDonnees(donnees, date) {
  const site = donnees.site;
  return {
    schema: { nom: 'sankhealth-donnees', version: VERSION_SCHEMA_JSON, documentation: 'docs/schema-export-json.md' },
    site: { titre: TITRE, version: site.version, mise_a_jour: site.mise_a_jour, adresse: ADRESSE, citation: citer(site), licence: LICENCES.donnees, licences: { ...LICENCES }, mention: MENTION_LICENCES },
    exporte_le: date || null,
    fichiers: FICHIERS_JSON,
    donnees: Object.fromEntries(FICHIERS_JSON.map(nom => [nom, donnees[nom]])),
  };
}

export const construireJson = (donnees, date) => JSON.stringify(jeuDeDonnees(donnees, date), null, 1) + '\n';

// JSON de la vue affichée (version 0.98) : ses blocs et ses flux, comme le classeur, avec le contexte de la vue.
export function construireJsonVue(options) {
  const f = Object.fromEntries(feuillesClasseur(options).map(x => [x.nom, x.lignes])), { donnees, annee, perimetre, modele, filtre = '', comparaison = null, adresse, date } = options;
  return JSON.stringify({
    vue: { perimetre, libelle: modele.PERIMETRES[perimetre].libelle, annee, ...(filtre ? { filtre } : {}), ...(comparaison ? { comparee_a: comparaison.annee } : {}), unite: 'Md€' },
    blocs: objetsDeFeuille(f.Blocs), flux: objetsDeFeuille(f.Flux), ...(f['ONDAM voté'] ? { ondam_vote: objetsDeFeuille(f['ONDAM voté']) } : {}), export: metadonnees(donnees, { adresse, date }),
  }, null, 2) + '\n';
}
