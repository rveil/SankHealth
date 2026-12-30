// Fiche d'un nœud : nature, statut de la donnée, montant de la vue affichée,
// part du périmètre, texte descriptif, écarts de répartition, principaux flux,
// sources.
//
// Depuis la version 0.21.0, la fiche s'affiche dans un panneau non modal
// (src/interface/panneau.js) : à droite du diagramme sur écran large, en bas
// (ou en haut pendant la démo) sur tablette et téléphone. Depuis la version
// 0.22.0, elle suit la sélection : sa croix ferme la fiche et quitte la
// sélection (ou retire le filtre dont le bloc est sélectionné) ; sur tablette
// et téléphone, elle s'affiche repliée (titre, montant, statut) et se déplie
// à la demande. Depuis la version 0.71.0, le corps se range en quatre onglets
// (Essentiel, Évolution, Détail, Sources) ; l'impression est une icône à côté
// de la croix.

import { Component } from 'preact';
import { html } from './html.js';
import { amontCsbm } from '../etat.js';
import { fmt, fmtPrecis, fmtFourchette, pct, pctFourchette, fmtEuros, fmtEcart, pctEcart } from '../format.js';
import { estPerimetre, PREFIXE_PERIMETRE, evolution, evolutionMontree, enAval, rang, parFinanceur, financementAgregat, ratios, montantEntite } from '../perspective.js';
import { LIBELLES_STATUT } from '../statut.js';
import { texteDuNoeud } from '../fiches.js';
import { ficheMetier } from '../professions-vue.js';
import { optionsDeLaVue, noeudsDeLEntite } from '../vue.js';
import { estFamilleOffreurs, familleOffreurs, regrouperEnFamilles } from '../familles-offreurs.js';
import { effectifsNoeud, remunerationsClinique } from '../effectifs.js';
import { EncartChamp } from './encart-champ.js';
import { encartElement, elementDetail } from '../encarts.js';
import { prescriptionsDuBloc, depassementsDuBloc } from '../reperes.js';
import { fraisDeGestion, preventionParNature } from '../gestion-prevention.js';
import { FraisDeGestion, PreventionParNature } from './gestion-prevention.js';
import { comptesBranche } from '../branche-maladie.js';
import { ComptesBranche } from './branche-maladie.js';
import { racParPoste, tsa, rapprochementSpecialistes } from '../reperes-financeurs.js';
import { RacParPoste, RapprochementSpecialistes } from './reperes-financeurs.js';
import { situationFinanciere } from '../situation-financiere.js';
import { SituationFinanciere } from './situation-financiere.js';
import { Panneau } from './panneau.js';
import { Fenetre } from './fenetre.js';
import { Exporter, TitreExport, LigneFormats, ICONE_TELECHARGER, tableauxDe, exporterEnsemble } from './exporter.js';
import { col, MD, montant as brut, points, statutLisible } from '../export-tableau.js';
import { textePublic } from '../texte-public.js';
import { PRORATA } from '../filtres.js';
import { encreSur } from './contraste.js';
import { zoomUtile } from '../navigation.js';
import { estOrganisme, decomposerEntite, idEntiteOrganisme } from '../organismes.js';
import { ParOrganisme, BlocOrganisme, contenuFicheOrganisme } from './organismes.js';
import { verificationsDuBloc, regrouperVerifications } from '../sources-methodes.js';
import { ecartsDuBloc } from '../ecarts.js';
import { Courbe } from './courbe.js';
import { rupturesDe } from '../ruptures.js';
import { serieInflation, indicesPrix } from '../inflation.js';
import { Croissance, PrixVolume, StructureFinancement } from './evolution.js';
import { evolutionDeLaFiche, statutDeLaSerie } from '../evolution.js';
import { structureFinancement } from '../structure-financement.js';
import { reperesDuNoeud, sourcesDesReperes } from '../exercice-coordonne.js';
import { questionsDuNoeud } from '../questions-noeud.js';
import { contenuFicheEtablissements, fichePerimetreEtablissements } from '../etablissements-vue.js';
import { contenuFichePathologie, fichePerimetrePathologies, PERIMETRE as PATHOLOGIES } from '../pathologies-vue.js';
import { montantPerimetre } from '../professions-vue.js';
import { OndamVote, voteDuNoeud } from './ondam-vote.js';
import { Revalorisations } from './revalorisations.js';
import { revalorisationsDe, parAnnee, entreAnnees, libelleMesure, dateCourte } from '../revalorisations.js';
import { ondamVote } from '../ondam-vote.js';
import { avecSigles } from './sigles.js';
import { LienSignaler } from './signaler.js';
import { PictosDuPanneau } from './pictos.js';

// Blocs dont la fiche renvoie à la fenêtre « Établissements » (version 0.80.0).
const BLOCS_ETABLISSEMENTS = ['fam_etablissements', 'agg_es_pub', 'agg_espic', 'agg_es_priv'];

// « de la CSBM », « de l'ONDAM », « de la DCSi »
export function dePerimetre(libelle) {
  // vue « Professions » (version 0.75.0, vue restreinte) : la part se rapporte au
  // total du diagramme, celui des rémunérations ; la part de la CSBM vient en seconde ligne
  if (libelle === 'Professions' || libelle === 'Professionnels') return 'des rémunérations';
  if (libelle === 'Établissements') return 'des établissements';
  return /^[AEIOUYÉ]/i.test(libelle) ? `de l’${libelle}` : `de la ${libelle}`;
}

// Contenu de la fiche du nœud id dans le graphe affiché.
export function contenuFiche(app, id) {
  const { modele, donnees } = app.props;
  if (estPerimetre(id)) return ficheDuPerimetre(app, id.slice(PREFIXE_PERIMETRE.length));
  // vue « Pathologies » (version 0.46.0) : fiche d'un groupe, d'un grand poste ou d'un poste
  if (modele.PATHOLOGIES && modele.PATHOLOGIES.estNoeud(id)) return fichePathologie(app, id);
  // périmètre « Établissements » (version 0.90)
  if (modele.ETABLISSEMENTS && modele.ETABLISSEMENTS.estNoeud(id)) return ficheEtablissements(app, id);
  if (estOrganisme(id)) return contenuFicheOrganisme(app, id);
  // graphe où l'entité figure comme un nœud (avant son détail, s'il est affiché)
  let base = app.vue ? (app.vue.base.nodes[id] ? app.vue.base : app.vue.baseEntite || app.vue.base) : app.graph;
  const filtree = !!(app.graph && app.graph.filtre && app.graph.nodes[id]);
  // bloc absent de la vue (famille d'une profession filtrée, financeur composé
  // en vue détaillée) : graphe regroupé, où il figure comme un nœud
  // bloc subdivisé par secteur conventionnel (version 0.53.0) : graphe de la vue sans les bandes
  if (!filtree && app.vue && !(base && base.nodes[id]) && app.vue.opts.secteurs) base = grapheSansSecteurs(app);
  // famille d'offreurs (version 0.80.0) absente de la vue (colonne détaillée, zoom sur la famille) :
  // le graphe complet de la vue, regroupé en familles
  if (!filtree && app.vue && !(base && base.nodes[id]) && estFamilleOffreurs(modele, id)) base = regrouperEnFamilles(modele, app.vue.base);
  if (!filtree && app.vue && !(base && base.nodes[id])) base = grapheRegroupe(app);
  const g = filtree ? app.graph : base;
  const n = g && g.nodes[id];
  if (!n) return null;
  const S = app.state;
  const texte = texteDuNoeud(modele, donnees.textes, n, donnees.organismes);
  let nature;
  if (n.kind === 'financeur') nature = 'Financeur';
  else if (n.kind === 'dest') nature = 'Destination · ' + modele.GROUPS[n.group].label;
  else if (n.kind === 'ecart') nature = n.id === modele.ID_ECART_ONDAM ? 'Écart d’arrondi de publication' : (modele.estEcartOndam(n.id) ? 'Écart de champ · ONDAM et comptes de la santé' : 'Écart de répartition');
  else if (n.famille) nature = 'Famille d’offreurs de soins';
  else nature = (n.kind === 'interm' ? 'Intermédiaire · ' : 'Poste · ') + (modele.CATS[n.cat] || {}).label;
  let role = texte.texte;
  // famille d'offreurs (version 0.80.0) : composition (somme exacte de ses blocs) ; en ONDAM, différence avec le sous-objectif
  const composition = n.famille ? compositionFamille(app, id) : null;
  if (n.famille && S.perimetre === 'ondam' && id === 'fam_ville' && donnees.textes.familles_offreurs) role += ' ' + donnees.textes.familles_offreurs.note_ondam_ville;
  if (n.kind === 'dest' && n.importPart) {
    const f = modele.IMPORTS_F && modele.IMPORTS_F[n.id];
    role += ' Part importée estimée ≈ ' + Math.round(n.importPart * 100) + ' %' + (f ? ` (fourchette : ${pctFourchette(f)})` : '') + '.';
  }

  // Montant et part : ceux de la vue affichée.
  const perim = modele.PERIMETRES[S.perimetre];
  const provisoire = modele.YEARS[S.year] && modele.YEARS[S.year].provisoire;
  const montantLibelle = `Montant · ${perim.libelle} ${S.year}${provisoire ? ' (données provisoires)' : ''}${filtree ? ' · vue filtrée' : ''}`;
  const partLibelle = 'Part ' + dePerimetre(perim.libelle);

  // Flux amont et aval (vue affichée)
  const ins = g.links.filter(l => l.b === id).sort((a, b) => b.value - a.value);
  const outs = g.links.filter(l => l.a === id).sort((a, b) => b.value - a.value);
  const mk = (l, dir) => {
    const autre = g.nodes[dir === 'in' ? l.a : l.b];
    return { label: (dir === 'in' ? '← ' : '→ ') + (autre ? autre.label : '?'), value: l.value < 0.1 ? fmtPrecis(l.value) : fmt(l.value), couleur: autre ? app.nodeColor(autre) : '#999' };
  };
  // export de la liste (version 0.98) : tous les flux du bloc, pas les seuls affichés
  const fluxExport = [...ins.map(l => ['Amont', l, l.a]), ...outs.map(l => ['Aval', l, l.b])].map(([sens, l, autre]) => [sens, g.nodes[autre] ? g.nodes[autre].label : autre, brut(l.value), n.value ? points(l.value / n.value) : null, statutLisible(l.prov && l.prov.statut)]);
  let flux, fluxTitre = 'Flux amont / aval';
  if (ins.length && outs.length) flux = ins.slice(0, 4).map(l => mk(l, 'in')).concat(outs.slice(0, 6).map(l => mk(l, 'out')));
  else if (outs.length) { flux = outs.slice(0, 9).map(l => mk(l, 'out')); fluxTitre = 'Flux aval (vers)'; }
  else { flux = ins.slice(0, 9).map(l => mk(l, 'in')); fluxTitre = 'Flux amont (depuis)'; }

  // lecture par organisme (lot 5) : décomposition du nœud sur le champ de la CSBM
  const organismes = decomposerEntite(donnees, id, S.year);
  const sourcesOrganismes = organismes ? [...new Set(organismes.groupes.flatMap(g => g.lignes.flatMap(l => l.sources)))] : [];

  // membre de niveau 2 : part de son offreur, méthode, organisme de rattachement
  const niveau2 = membreDuNoeud(app, n);
  if (niveau2) {
    // membre qui a son propre texte (IPA libérales) : ce texte ; sinon, sa place dans l'offreur
    nature = niveau2.nature; role = donnees.textes.fiches.noeuds[id] ? texte.texte : niveau2.role;
  }
  // composante d'un financeur (régime, AME, famille de complémentaires…)
  const finInfo = financeurDuNoeud(app, n);
  if (finInfo) { nature = finInfo.nature; role = finInfo.role; }
  // mode de financement (colonne des modes de la vue isolée d'un offreur)
  const modeInfo = modeDuNoeud(app, n);
  if (modeInfo) nature = modeInfo.nature;
  // offreur : ses modes de financement de l'année, ou la lacune qui en tient lieu
  const modes = modeInfo ? null : modesDeLOffreur(app, n.id);
  // médecins libéraux par secteur conventionnel (version 0.53.0) : bande, ou bloc ventilable
  const secteurs = secteursDuNoeud(app, n);
  if (secteurs && secteurs.bande) { nature = secteurs.bande.nature; role = secteurs.bande.role; }
  // bloc de la colonne des professions (version 0.75.0)
  const metier = modele.METIERS && modele.METIERS.estNoeud(id) ? ficheMetier(modele, donnees, id) : null;
  if (metier) { nature = metier.nature; role = metier.role; }

  const effectifs = n.famille ? null : effectifsNoeud(donnees, modele, n, S.year, S.perimetre);
  // frais de gestion par type d'organisme, prévention par nature (version 0.97)
  const gestion = fraisDeGestion(donnees, id, S.year, S.perimetre), prevention = preventionParNature(donnees, id, S.perimetre);
  return {
    composition,
    ceQueFinance: ceQueFinance(app, id),
    id, titre: n.label, nature, role, aValider: metier ? metier.aValider : !!texte.a_valider, organismes, metier,
    // méthode du montant (répartition estimée, somme de postes, report d'un montant négatif…)
    modes,
    secteurs,
    // ONDAM voté, rectifié et réalisé (version 0.65.0) : sous-objectif du poste, ou total
    ondamVote: S.perimetre === 'ondam' ? voteDuNoeud(donnees, n, S.year) : null,
    // revalorisations tarifaires de l'offreur (version 0.67.0)
    revalorisations: S.perimetre === 'ondam' || S.perimetre === 'pathologies' ? [] : revalorisationsDe(donnees, modele, id),
    methode: n.famille ? `somme exacte de ${composition.lignes.length} blocs (${composition.lignes.map(l => l.label).join(', ')}).` : metier ? metier.methode : secteurs && secteurs.bande ? secteurs.bande.methode : niveau2 ? niveau2.methode : finInfo ? finInfo.methode : modeInfo ? modeInfo.methode : S.perimetre === 'ondam' ? n.methodeOndam || null : (n.kind === 'acteur') && modele.ACTEURS.find(a => a.id === n.id)
      ? modele.ACTEURS.find(a => a.id === n.id).methodeFin : null,
    lienOrganisme: niveau2 ? niveau2.organisme : finInfo ? finInfo.organisme : null,
    liensOrganismes: finInfo ? finInfo.organismes : null,
    statut: n.prov ? n.prov.statut : 'estime', controle: n.prov ? n.prov.controle : null,
    montant: fmt(n.value), montantLibelle, bruts: [brut(n.value), points(n.value / (g.totalPerimetre != null ? g.totalPerimetre : g.total))],
    // Fourchette d'une estimation, quand les profils d'emploi en donnent une.
    fourchette: n.fourchette && fmtFourchette(n.fourchette) ? 'Estimation : ' + fmtFourchette(n.fourchette) : null,
    vueFiltree: filtree ? null : partDansLaVue(app, id, n.value),
    part: pct(n.value, g.totalPerimetre != null ? g.totalPerimetre : g.total), partLibelle,
    // onglet « Effectifs » (version 0.75.0, lot 5 ; étendu en 0.78.0) : offreurs de soins en CSBM, DCSi et ONDAM,
    // offreurs et métiers de la vue « Professions », là où une source publique proche existe
    effectifs,
    partCsbm: S.perimetre === 'professions' && modele.YEARS[S.year] ? pct(n.value, modele.YEARS[S.year].csbm) + ' de la CSBM' : null,
    perspective: perspectiveDuNoeud(app, id, base),
    ecarts: amontCsbm(S.perimetre) && !niveau2 ? ecartsDuNoeud(app, n) : null,
    flux, fluxTitre, fluxExport, couleur: app.nodeColor(n),
    // structures d'exercice coordonné : totaux publiés et repères hors champ (version 0.31.0)
    reperes: amontCsbm(S.perimetre) && !niveau2 ? reperesDuNoeud(donnees, id, S.year, n.value) : null,
    // comptes de la branche maladie (lot 0.79) : fiche de la Sécurité sociale
    branche: comptesBranche(donnees, S.year, { id, perimetre: S.perimetre }),
    // reste à charge après complémentaire par poste (fiche des ménages) ; rapprochement des honoraires (spécialistes)
    gestion, prevention,
    racPoste: id === 'menages' ? racParPoste(donnees, S.perimetre) : null,
    rapprochement: rapprochementSpecialistes(donnees, id, S.perimetre),
    // situation financière des hôpitaux publics et des cliniques (lot 0.79)
    finances: situationFinanciere(donnees, id, S.year, S.perimetre),
    sources: [...new Set([...(metier ? metier.sources : []), ...((gestion || prevention || {}).sources || []), ...(effectifs ? effectifs.sources : []), ...(['cliniques', 'agg_es_priv'].includes(id) && ['csbm', 'dcsi'].includes(S.perimetre) && donnees.effectifs && donnees.effectifs.non_lucratifs_ex_oqn ? [donnees.effectifs.non_lucratifs_ex_oqn.source] : []), ...(['csbm', 'dcsi', 'professions'].includes(S.perimetre) ? ((remunerationsClinique(donnees, id, S.year) || {}).sources || []) : []), ...((prescriptionsDuBloc(donnees, id, S.year, S.perimetre) || {}).sources || []), ...((structureFinancement(donnees, id, S.perimetre) || {}).sources || []), ...((depassementsDuBloc(donnees, id, S.year, S.perimetre) || {}).sources || []), ...[(comptesBranche(donnees, S.year, { id, perimetre: S.perimetre }) || {}).source].filter(Boolean), ...[id === 'menages' ? (racParPoste(donnees, S.perimetre) || {}).source : null, id === 'amc' ? (tsa(donnees, S.year, S.perimetre) || {}).source : null].filter(Boolean), ...((rapprochementSpecialistes(donnees, id, S.perimetre) || {}).sources || []), ...((situationFinanciere(donnees, id, S.year, S.perimetre) || {}).sources || []), ...(secteurs ? secteurs.sources : []), ...(niveau2 ? niveau2.sources : []), ...(amontCsbm(S.perimetre) ? sourcesDesReperes(donnees, id) : []), ...(finInfo ? finInfo.sources : []), ...(modes && modes.source ? [modes.source] : []), ...sourcesFiche(modele, n, texte, S.perimetre, S.year), ...sourcesOrganismes])].map(s => ({ id: s, ...donnees.sources.sources[s], ecran: s === 'ameli_prescriptions' && !texte.sources.includes(s) })).filter(s => s.libelle),
    // sources des montants du bloc seulement, sans celles des effectifs et des repères : exports de la courbe et des flux ;
    // hors ONDAM, les comptes de la santé, dont viennent les montants, en premier
    sourcesMontant: [...new Set([...sourcesFiche(modele, n, texte, S.perimetre, S.year), ...(finInfo ? finInfo.sources : [])])].sort((a, b) => (S.perimetre === 'ondam' ? 0 : /^drees_cns/.test(b) - /^drees_cns/.test(a))),
    // sources de vérification (version 0.28.0) et écarts signalés sur la page « Écarts et incohérences »
    verifications: verificationsDuBloc(donnees, id, S.year),
    ecartsSignales: ecartsDuBloc(donnees, id),
    // questions proposées d'après la nature du bloc et ses voisins (version 0.45.0)
    questions: niveau2 || finInfo || modeInfo ? [] : questionsDuNoeud(modele, donnees, g, S, id),
  };
}

// Graphe de la vue sans les bandes des secteurs conventionnels (mémorisé par vue).
function grapheSansSecteurs(app) {
  const o = { ...app.vue.opts, secteurs: false };
  const cle = JSON.stringify([app.state.year, o]);
  if (!app.sansSecteurs || app.sansSecteurs.cle !== cle) app.sansSecteurs = { cle, g: app.props.modele.buildGraph(app.state.year, o) };
  return app.sansSecteurs.g;
}

// Médecins libéraux par secteur conventionnel (src/secteurs.js, version
// 0.53.0) : pour une bande, sa nature, son texte et sa méthode ; pour une
// bande ou un bloc ventilable (médecins libéraux, généralistes, spécialistes,
// leurs membres), le tableau par secteur de l'année (montant, part,
// dépassements, effectif au 31 décembre, secteur 3 en effectif seulement)
// et les écarts. null pour un autre nœud, en ONDAM et dans la vue Pathologies.
function secteursDuNoeud(app, n) {
  const { modele, donnees } = app.props, S = app.state, SE = modele.SECTEURS;
  if (!SE || (!amontCsbm(S.perimetre) && S.perimetre !== 'dcsi')) return null;
  const b = SE.bande(n.id);
  const bloc = b ? b.base : n.id;
  if (!SE.zoomPossible(bloc)) return null;
  const v = SE.ventilation(bloc, S.year);
  if (!v) return null;
  const D = donnees.secteurs;
  const total = SE.IDS.reduce((x, s) => x + v.montant[s], 0);
  const eff = SE.effectifs(bloc, S.year);
  const lignes = SE.SECTEURS.map(sec => ({
    id: sec.id, libelle: sec.libelle, bande: SE.idBande(bloc, sec.id), courante: b && b.secteur === sec.id,
    montant: fmt(v.montant[sec.id]), part: pct(v.montant[sec.id], total), depassements: fmt(v.depassements[sec.id]), bruts: [brut(v.montant[sec.id]), points(v.montant[sec.id] / total), brut(v.depassements[sec.id])],
    effectif: eff ? eff.valeurs[sec.id] : null,
  }));
  const statutParts = (SE.provDesParts(v) || { statut: 'estime' }).statut;
  const notes = [];
  const cab = SE.cabinetsDrees(bloc, S.year);
  if (cab) {
    const imagerie = bloc === 'ms' ? SE.ventilation('imagerie', S.year) : null;
    const noeud = total - (imagerie ? SE.IDS.reduce((x, s) => x + imagerie.montant[s], 0) : 0);
    notes.push(`Écart de champ : la DREES publie ${fmt(cab.valeur)} pour les cabinets libéraux (trois secteurs, centres de santé exclus${bloc === 'ms' ? ', imagerie non comprise' : ''}), contre ${fmt(noeud)} pour le bloc${bloc === 'ms' ? ' hors imagerie' : ''}, soit ${fmtEcart(noeud - cab.valeur)} : les parts sont appliquées au montant du bloc ; l’écart n’est pas réparti.`);
  }
  if (v.ecartDepassements > 1e-6) {
    const liste = v.plafonnes && v.plafonnes.length ? v.plafonnes.map(id => modele.NIVEAUX.libelleDe(id)) : null;
    notes.push(liste
      ? `Écart : pour ${liste.join(' et ')}, les dépassements calculés dépassent de ${fmtPrecis(v.ecartDepassements)} ce que paient pour ${liste.length > 1 ? 'elles' : 'elle'} les complémentaires et les ménages, leur financement étant supposé réparti comme celui de leur offreur ; ils sont ramenés à ce montant.`
      : `Écart : les dépassements calculés dépassent de ${fmtPrecis(v.ecartDepassements)} ce que paient pour ce bloc les complémentaires et les ménages, son financement étant supposé réparti comme celui de son offreur ; ils sont ramenés à ce montant.`);
  }
  const sources = ['drees_cns2026_f12', 'drees_cns2026_f11', 'ameli_honoraires', ...(eff ? [eff.source] : [])];
  let bande = null;
  if (b) {
    const sec = SE.secteur(b.secteur);
    const parts = v.parts ? v.parts.methode : 'Somme de ses membres, ventilés chacun par secteur.';
    bande = {
      nature: `Secteur conventionnel · ${n.libelleBloc}`,
      role: sec.description,
      methode: `${parts} Financeurs (estimés) : les dépassements d’honoraires du secteur sont payés par les complémentaires et les ménages, au prorata de leur financement du bloc ; la prise en charge des cotisations par l’Assurance maladie va au seul secteur 1 ; le reste du financement de chaque financeur est partagé entre les secteurs au prorata de leur montant hors dépassements et cotisations. Emplois : ceux du bloc, au prorata (hypothèse).`,
    };
  }
  return {
    annee: S.year, bloc, libelleBloc: b ? n.libelleBloc : n.label, lignes, statutParts, bande, notes, sources,
    secteur3: eff ? { libelle: D.secteur_3.libelle, effectif: eff.valeurs.s3, description: D.secteur_3.description } : null,
    noteEffectifs: eff ? eff.note : null,
  };
}

// Graphe de la vue sans détail ni membres ni modes (mémorisé par vue).
// Composition d'une famille d'offreurs (version 0.80.0) : ses blocs dans la vue, montant et part de la famille.
function compositionFamille(app, id) {
  const { modele } = app.props, S = app.state;
  const { opts } = optionsDeLaVue(modele, { ...S, entite: null, isoler: false, detailler: false, selection: null, activeOff: null, detail: { ...S.detail, off: true } });
  const g = modele.buildGraph(S.year, opts);
  const f = familleOffreurs(modele, id);
  const ns = f.blocs.map(b => g.nodes[b]).filter(Boolean);
  const total = ns.reduce((t, n) => t + n.value, 0);
  return { total, lignes: ns.map(n => ({ id: n.id, label: n.label, valeur: n.value, part: total ? n.value / total : 0, couleur: app.nodeColor(n), prov: n.prov })) };
}

function grapheRegroupe(app) {
  const o = app.vue.opts;
  const cle = JSON.stringify([app.state.year, o.perimetre, o.intermediaires]);
  if (!app.regroupe || app.regroupe.cle !== cle) {
    app.regroupe = { cle, g: app.props.modele.buildGraph(app.state.year, { perimetre: o.perimetre, ...(o.intermediaires === false ? { intermediaires: false } : {}) }) };
  }
  return app.regroupe.g;
}

// Membre de niveau 2 (src/niveaux.js) : nature, texte, méthode du montant,
// organisme de rattachement et sources ; null pour un autre nœud.
function membreDuNoeud(app, n) {
  const { modele } = app.props, S = app.state, N = modele.NIVEAUX;
  if (!N || !N.estMembre(n.id)) return null;
  const m = N.membre(n.id), parent = N.libelleDe(m.parent), g = N.groupe(m.parent);
  const d = N.membresAnnee(m.parent, S.year);
  const x = d && (m.autres ? d.autres : d.membres.find(y => y.id === n.id));
  const emplois = ` Emplois : faute de profil propre, ceux de « ${parent} », au prorata du montant (hypothèse).`;
  const role = m.autres
    ? `Part de « ${parent} » que les membres détaillés (${g.libelle}) ne couvrent pas${x && x.regroupes.length ? ', y compris les plus petits d’entre eux, regroupés pour la lisibilité' : ''}.`
    : `Partie de « ${parent} » au niveau de détail le plus fin (${g.libelle}).`;
  const sources = x ? [...(x.sources || []), ...modele.sourcesEmploi(m.parent, S.year)] : modele.sourcesEmploi(m.parent, S.year);
  return {
    nature: `Niveau 2 · ${parent}`, role,
    methode: (x && x.methode ? x.methode : 'Montant non disponible pour cette année.') + emplois,
    organisme: m.organisme ? { id: idEntiteOrganisme(m.organisme), libelle: m.libelle } : null,
    sources,
  };
}

// Composante d'un financeur (src/financeurs.js, version 0.26.0) : nature,
// texte, méthode du montant, organisme de rattachement (fiche dans le champ
// de la source) et sources ; null pour un autre nœud.
function financeurDuNoeud(app, n) {
  const { modele } = app.props, S = app.state, F = modele.FINANCEURS_NIV;
  if (!F || !F.estNoeud(n.id)) return null;
  const x = F.info(n.id, S.year);
  const parent = x.libelleParent;
  const role = x.description || (x.reste
    ? `Part de « ${parent} » que ses composantes détaillées ne couvrent pas, obtenue par différence.`
    : `Composante de « ${parent} » (${x.decoupage}).`);
  // plusieurs organismes (régimes spéciaux) : un lien par organisme ; un seul : le lien de la fiche
  const organismes = !x.organisme && x.organismes.length > 1 ? x.organismes.map(o => ({ id: idEntiteOrganisme(o.id), libelle: o.court || o.libelle })) : null;
  return {
    nature: `Financeur · ${parent}`, role,
    methode: (x.methode || 'Montant non disponible pour cette année.') + ' Les flux vers chaque offreur se lisent dans le diagramme ; leurs emplois sont ceux de l’offreur, au prorata.',
    organisme: x.organisme ? { id: idEntiteOrganisme(x.organisme.id), libelle: x.organisme.libelle } : null,
    organismes,
    sources: x.sources || [],
  };
}

// Mode de financement (src/remunerations.js) : nature et méthode ; null pour un autre nœud.
function modeDuNoeud(app, n) {
  const { modele } = app.props, MO = modele.MODES;
  if (!MO || !MO.estMode(n.id)) return null;
  const m = MO.mode(n.id), parent = modele.NIVEAUX ? modele.NIVEAUX.libelleDe(m.parent) : m.parent;
  return {
    nature: `Mode de financement · ${parent}`,
    methode: m.financement.methode + ` Référence : ${m.financement.reference}`,
  };
}

// Modes de financement d'un offreur (ou d'une famille d'un seul offreur) pour
// l'année : { lignes, total, source } ; ou { lacune } ; null si sans objet.
function modesDeLOffreur(app, id) {
  const { modele } = app.props, S = app.state, MO = modele.MODES;
  if (!MO || S.perimetre === 'ondam' || (modele.NIVEAUX && modele.NIVEAUX.estMembre(id))) return null;
  const o = MO.offreurDe(id) || (MO.lacune(id) ? id : null);
  if (!o) return null;
  if (!MO.aModes(o)) return { lacune: MO.lacune(o) };
  const liste = MO.modesAnnee(o, S.year);
  if (!liste) return null;
  const total = liste.reduce((s, m) => s + m.valeur, 0);
  // écart de champ (hôpitaux publics et ESPIC : structure ex-DG tirée de l'ONDAM)
  const g = MO.groupe(o), e = g && g.ecart_champ;
  const ecart = e ? `Écart de champ (${e.annee}) : ${fmt(e.valeurs.source)} de financements de l’Assurance maladie au secteur ex-DG dans le champ de l’ONDAM (PLACSS 2025, annexe 3, et PLFSS 2026, annexe 6, cliniques déduites), contre ${fmt(e.valeurs.noeud)} de financement par la Sécurité sociale des hôpitaux publics et des ESPIC dans les comptes de la santé, soit ${fmtEcart(e.valeurs.ecart)} ; l’écart est affiché, non réparti : seules les parts des modes sont appliquées.${e.explication ? ' ' + e.explication.methode : ''}` : null;
  return {
    offreur: o, total, source: liste[0].source, ecart, libelleGroupe: g.libelle,
    lignes: liste.filter(m => m.valeur > 1e-9).map(m => ({ id: m.id, libelle: m.libelle, valeur: m.valeur < 0.1 ? fmtPrecis(m.valeur) : fmt(m.valeur), part: pct(m.valeur, total), bruts: [brut(m.valeur), points(m.valeur / total)], statut: m.prov.statut, coordonne: !!m.exercice_coordonne })),
  };
}

// « Ce que finance ce bloc » (lot ergonomie, retour de l'auteur) : pour un financeur (colonne de gauche),
// sa répartition entre les offreurs, au niveau affiché dans le diagramme (familles par défaut, blocs selon
// le cran de la colonne) ; flux directs du dessin, en parts de son montant.
function ceQueFinance(app, id) {
  const g = app.graph, n = g && g.nodes[id];
  if (!n || n.col !== 0 || n.kind !== 'financeur') return null;
  const liens = g.links.filter(l => l.a === id && l.value > 1e-9 && g.nodes[l.b] && g.nodes[l.b].col === 1);
  const total = liens.reduce((t, l) => t + l.value, 0);
  if (liens.length < 2 || !total) return null;
  return {
    total,
    lignes: liens.sort((a, b) => b.value - a.value).map(l => ({ id: l.b, label: g.nodes[l.b].label, valeur: l.value, part: l.value / total, couleur: app.nodeColor(g.nodes[l.b]) })),
  };
}

// Mise en perspective (lot 3) : rang, financeurs, évolution, ratios.
function perspectiveDuNoeud(app, id, base) {
  const { modele, donnees } = app.props, S = app.state;
  const nb = base && base.nodes[id];
  // nœud d'écart : ni rang, ni évolution, ni ratio (ce n'est pas une dépense)
  if (!nb || nb.kind === 'ecart') return null;
  const r = rang(base, id);
  const fin = parFinanceur(modele, base, id);
  const ev = evolutionMontree(nb) ? evolution(modele, S, id) : null;
  // croissance annuelle moyenne et prix-volume : seulement là où l'évolution est observée
  const bloc = ev ? evolutionDeLaFiche(modele, donnees, S, id, nb.value, enAval(nb)) : null;
  const montant = { valeur: nb.value, prov: nb.prov };
  const ra = ratios(donnees, id, montant, S.year);
  const structure = structureFinancement(donnees, id, S.perimetre);
  return mettreEnForme(app, { idEntite: id, rang: r, financeurs: fin, evolution: ev, bloc, structure, ratios: ra, sourcesContexte: sourcesContexte(donnees, ra) });
}

// Fiche d'un périmètre (CSBM, DCSi, ONDAM) : agrégat publié et contexte.
function ficheDuPerimetre(app, p) {
  const { modele, donnees } = app.props, S = app.state;
  const perim = modele.PERIMETRES[p];
  if (!perim) return null;
  if (p === 'etablissements') return modele.ETABLISSEMENTS ? fichePerimetreEtablissements(modele, donnees, S.year) : null;
  if (p === PATHOLOGIES) return modele.PATHOLOGIES ? fichePerimetrePathologies(modele, donnees, S.year) : null;
  const Y = modele.YEARS[S.year];
  const m = montantEntite(modele, S, PREFIXE_PERIMETRE + p, S.year);
  const ev = evolution(modele, S, PREFIXE_PERIMETRE + p);
  const bloc = evolutionDeLaFiche(modele, donnees, S, PREFIXE_PERIMETRE + p, m.valeur);
  const ra = ratios(donnees, p, m, S.year, { agregat: true });
  const fin = financementAgregat(modele, p, S.year);
  const textes = donnees.textes;
  const texte = gabaritPerimetre(perim, Y, S.year, modele);
  const totalFin = fin ? fin.lignes.reduce((t, l) => t + l.valeur, 0) : 0;
  const lignesFin = fin ? fin.lignes.map(l => ({ label: '← ' + l.label, value: fmt(l.valeur), couleur: ([...modele.FIN_DETAIL, ...modele.FINANCEURS].find(f => f.id === l.id) || {}).color || '#999' })) : [];
  return {
    titre: perim.nom_complet + ' (' + perim.libelle + ')', nature: 'Périmètre', role: texte, aValider: false, methode: null,
    statut: m.prov.statut, controle: m.prov.controle,
    bruts: [brut(m.valeur), ra.partPib ? points(ra.partPib.valeur) : null], montant: fmt(m.valeur), montantLibelle: `Montant · ${S.year}${Y.provisoire ? ' (données provisoires)' : ''}`,
    fourchette: null,
    part: ra.partPib ? pct(ra.partPib.valeur, 1) : '—', partLibelle: 'Part du PIB',
    ecarts: null, fluxExport: fin ? fin.lignes.map(l => ['Amont', l.label, brut(l.valeur), points(l.valeur / totalFin), 'Officiel']) : [], flux: lignesFin, fluxTitre: lignesFin.length ? 'Financement (publié)' : '', couleur: 'var(--accent)',
    perspective: mettreEnForme(app, { rang: null, financeurs: null, evolution: ev, bloc, ratios: ra, sourcesContexte: sourcesContexte(donnees, ra) }),
    sourcesMontant: [p === 'ondam' ? Y.enr.ondam.source : 'drees_cns'],
    sources: [...new Set([p === 'ondam' ? Y.enr.ondam.source : 'drees_cns', ...sourcesContexte(donnees, ra), ...[(comptesBranche(donnees, S.year, { perimetre: p, fichePerimetre: true }) || {}).source].filter(Boolean)])]
      .map(s => ({ id: s, ...(donnees.sources.sources[s] || {}) })).filter(s => s.libelle),
    verifications: regrouperVerifications(donnees, [Y.enr[p]].filter(Boolean)),
    ecartsSignales: ecartsDuBloc(donnees, PREFIXE_PERIMETRE + p),
    ondamVote: p === 'ondam' ? { v: ondamVote(donnees, S.year), renvoi: null } : null,
    branche: comptesBranche(donnees, S.year, { perimetre: p, fichePerimetre: true }),
    perimetre: p,
  };
  void textes;
}
// Fiche d'un bloc de la vue « Pathologies » : contenu calculé par
// src/pathologies-vue.js, couleurs des lignes prises aux nœuds.
function fichePathologie(app, id) {
  const { modele, donnees } = app.props, S = app.state, V = modele.PATHOLOGIES;
  const n0 = V.noeudDe(id, S.year), n = (app.graph && app.graph.nodes[id]) || n0;
  const f = contenuFichePathologie(modele, donnees, id, S.year, app.nodeColor(n));
  if (!f) return null;
  const couleurDe = x => (x ? app.nodeColor((app.graph && app.graph.nodes[x]) || V.noeudDe(x, S.year)) : '#999');
  return { ...f, vueFiltree: montantFiltre(app, id, n0.value), flux: f.flux.map(l => ({ ...l, couleur: couleurDe(l.id) })) };
}
// Fiches des vues à part (version 0.91) : elles décrivent le bloc entier ; avec un filtre, son montant dans la vue, s'il diffère.
// Bloc entier dont la vue filtrée ne montre que les composantes (famille, financeur composé…) : leur somme.
function partDansLaVue(app, id, entier) {
  const v = app.vue, f = v && v.filtres;
  if (!f || !(f.financeur || f.offreur || f.destination) || !app.graph) return null;
  const m = noeudsDeLEntite(app.props.modele, app.graph, id).reduce((t, x) => t + ((app.graph.nodes[x] || {}).value || 0), 0);
  return m > 1e-9 && Math.abs(m - entier) > 1e-6 ? `Dans la vue filtrée\u00a0: ${fmt(m)}` : null;
}
function montantFiltre(app, id, entier) {
  const n = app.vue && app.vue.filtres.vue.length && app.graph && app.graph.nodes[id];
  return n && Math.abs(n.value - entier) > 1e-6 ? `Dans la vue filtrée\u00a0: ${fmt(n.value)}` : null;
}

// Fiche d'un bloc du périmètre « Établissements » : contenu de src/etablissements-vue.js, couleurs du dessin.
function ficheEtablissements(app, id) {
  const { modele, donnees } = app.props, S = app.state, E = modele.ETABLISSEMENTS;
  const couleurDe = x => { const n = (app.graph && app.graph.nodes[x]) || E.noeudDe(x, S.year); return n ? app.nodeColor(n) : '#999'; };
  const f = contenuFicheEtablissements(modele, donnees, id, S.year, couleurDe), n0 = E.noeudDe(id, S.year);
  return f && { ...f, vueFiltree: montantFiltre(app, id, n0.value) };
}

function gabaritPerimetre(perim, Y, annee, modele) {
  // vue « Professions » : le montant du gabarit est la rémunération de l'année
  const montant = perim.id === 'professions' && modele && modele.METIERS ? montantPerimetre(modele, annee) : Y[perim.id];
  return perim.nom_complet + '. ' + perim.note.replace('{montant}', fmt(montant)).replace('{annee}', annee).replace('{part}', pct(montant, Y.csbm));
}

function sourcesContexte(donnees, ra) {
  const P = donnees.perspective, s = [];
  if (!P) return s;
  if (ra.parHabitant) s.push(P.population.source);
  if (ra.partPib) s.push(P.pib.source);
  if (ra.parProfessionnel) s.push(P.effectifs.source);
  if (ra.honoraires) s.push(...ra.honoraires.sources);
  return [...new Set(s)];
}

// Mise en forme des éléments de perspective pour l'affichage.
function mettreEnForme(app, x) {
  const { modele } = app.props, S = app.state;
  const lignes = [];
  if (x.rang && x.rang.sur > 1) lignes.push({ id: 'rang', libelle: 'Rang', texte: `${x.rang.rang}${x.rang.rang === 1 ? 'er' : 'e'} sur ${x.rang.sur} dans sa colonne (vue affichée)`, statut: null });
  const ev = x.evolution;
  if (ev && ev.variation) {
    const v = ev.variation;
    lignes.push({
      id: 'evolution', libelle: `Évolution ${v.de}-${v.a}`,
      texte: `${fmtEcart(v.md)}${v.pct != null ? ' (' + pctEcart(v.pct) + ')' : ''}, en euros courants${v.provisoire ? ` ; ${v.a} provisoire` : ''}`,
      statut: v.prov.statut, serie: ev.serie, statutSerie: statutDeLaSerie(ev.serie),
      // repère d'inflation (version 0.64.0) : la série est en euros courants
      indices: indicesPrix(app.props.donnees), sourceIndices: ((app.props.donnees.perspective || {}).ipc || {}).source,
      // ruptures de série connues (version 0.91)
      ruptures: rupturesDe(modele, app.props.donnees, x.idEntite),
      // revalorisations tarifaires datées (version 0.67.0)
      reperes: amontCsbm(S.perimetre) || S.perimetre === 'dcsi' ? parAnnee(revalorisationsDe(app.props.donnees, modele, x.idEntite)) : null,
    });
  }
  const c = app.comparaison, ref = S.comparer;
  if (c && x.idEntite && c.noeuds[x.idEntite]) {
    const e = c.noeuds[x.idEntite];
    // revalorisations intervenues entre les deux années comparées (version 0.67.0)
    const rv = amontCsbm(S.perimetre) || S.perimetre === 'dcsi' ? entreAnnees(revalorisationsDe(app.props.donnees, modele, x.idEntite), +ref, +S.year) : [];
    lignes.push({ id: 'comparaison', libelle: `Écart à ${ref}`, texte: `${fmtEcart(e.ecart)}${e.pct != null ? ' (' + pctEcart(e.pct) + ')' : ''} par rapport à ${ref}, vue affichée, euros courants`, statut: e.prov ? e.prov.statut : 'calcule',
      note: rv.length ? `Revalorisations de ${Math.min(+ref, +S.year)} à ${Math.max(+ref, +S.year)} : ${rv.map(m => `${libelleMesure(m)} (${dateCourte(m.date_effet)})`).join(' ; ')}.` : null });
  }
  const ra = x.ratios;
  if (ra.parHabitant) lignes.push({ id: 'habitant', libelle: 'Par habitant', texte: `≈ ${fmtEuros(ra.parHabitant.valeur)} par habitant en ${ra.annee}${ra.parHabitant.provisoire ? ' (population provisoire)' : ''}`, statut: ra.parHabitant.prov.statut });
  if (ra.partPib) lignes.push({ id: 'pib', libelle: 'Part du PIB', texte: `${pct(ra.partPib.valeur, 1)} du PIB en ${ra.annee} (${fmt(ra.partPib.pib)}${ra.partPib.provisoire ? ', provisoire' : ''})`, statut: ra.partPib.prov.statut });
  // champ des éléments (version 0.78.0) : encart quand le champ de l'effectif diffère de celui du montant
  const encartDe = rubrique => { const d = x.idEntite && elementDetail(app.props.donnees, rubrique, x.idEntite); return d ? encartElement(app.props.donnees, x.idEntite, S.perimetre, d.declaration, d.encart) : null; };
  if (ra.parProfessionnel) {
    const p = ra.parProfessionnel;
    lignes.push({ encart: encartDe('professionnel'),
      id: 'professionnel', libelle: 'Par professionnel',
      texte: `≈ ${fmtEuros(p.valeur)} par professionnel en ${ra.annee} (${p.libelle} : ${p.effectif.toLocaleString('fr-FR')}${p.champ ? ', ' + p.champ : ''}${p.date ? ', ' + p.date : ''})`,
      note: 'Dépense rapportée à un effectif, et non un revenu : elle couvre aussi les charges, les prélèvements et les achats.' + (p.note ? ' ' + p.note : ''),
      statut: p.prov.statut,
    });
  }
  // rémunérations perçues en clinique par les praticiens de la catégorie (version 0.78.0, DREES, fiche 09, tableau 2) :
  // vues où le montant ne les comprend pas (l'ONDAM les compte avec la ville)
  const cl = x.idEntite && ['csbm', 'dcsi', 'professions'].includes(S.perimetre) ? remunerationsClinique(app.props.donnees, x.idEntite, S.year) : null;
  if (cl) lignes.push({ id: 'clinique', libelle: 'Rémunérations en clinique', encart: encartDe('clinique'),
    texte: `${cl.valeur} ${cl.unite} en ${cl.annee}${cl.exacte ? '' : ' (année publiée la plus proche)'}, ${cl.categories.join(', ').toLowerCase()}`,
    note: 'Rémunérations des praticiens de la catégorie (honoraires, prise en charge de cotisations, contrats) perçues en clinique, comptées dans les soins hospitaliers privés : DREES, Les dépenses de santé en 2025, édition 2026, fiche 09, tableau 2. Montant de la catégorie, non rapporté à un effectif.',
    statut: cl.statut });
  // cliniques et autres privés aux tarifs privés (option C) : dont non lucratifs ex-OQN, montant publié par la DREES
  const nl = ['cliniques', 'agg_es_priv'].includes(x.idEntite) && ['csbm', 'dcsi'].includes(S.perimetre) ? (app.props.donnees.effectifs || {}).non_lucratifs_ex_oqn : null;
  if (nl && nl.valeurs[S.year] != null) lignes.push({ id: 'non-lucratifs-ex-oqn', libelle: 'dont non lucratifs aux tarifs privés (ex-OQN)',
    texte: `${fmt(nl.valeurs[S.year] / 1000)} en ${S.year}, compris dans le montant du bloc`,
    note: 'Soins des établissements privés à but non lucratif financés sur la grille tarifaire du privé (ex-OQN), surtout dialyse, hospitalisation à domicile et soins médicaux et de réadaptation : DREES, Les dépenses de santé en 2025, édition 2026, fiche 09, tableau 1, p. 73. Les remises conventionnelles ne sont pas ventilées par producteur.',
    statut: nl.statut });
  // repère hors champ (lot 0.79) : prescriptions des médecins libéraux, exécutées par d'autres (data.ameli)
  const pr = prescriptionsDuBloc(app.props.donnees, x.idEntite, S.year, S.perimetre);
  // à l'écran seulement, comme sa source : l'impression tient en trois pages (le détail complet est sur le site)
  if (pr) lignes.push({ id: 'prescriptions', libelle: 'Prescriptions (repère)', encart: encartDe('prescriptions'), ecran: true,
    texte: `${fmt(pr.total)} prescrits en ${pr.annee}${pr.exacte ? '' : ' (dernière année publiée)'}, dont ${pr.postes.slice().sort((a, b) => b.valeur - a.valeur).slice(0, 3).map(p => `${p.libelle} ${fmt(p.valeur)}`).join(', ')}`,
    note: `Montants prescrits par ${pr.categories.length > 1 ? 'ces catégories de médecins' : 'cette catégorie de médecins'} libéraux et exécutés par d’autres professionnels, en base de remboursement : ${pr.postes.map(p => `${p.libelle} ${fmt(p.valeur)}`).join(' ; ')}. Assurance Maladie, data.ameli.fr, jeu « prescriptions ».`,
    statut: pr.statut });
  // repère (lot 0.79) : dépassements d'honoraires de la catégorie, cabinet et clinique (data.ameli)
  const dp = depassementsDuBloc(app.props.donnees, x.idEntite, S.year, S.perimetre);
  if (dp) lignes.push({ id: 'depassements', libelle: 'Dépassements d’honoraires', encart: encartDe('depassements'), ecran: true,
    texte: `${fmt(dp.valeur)} en ${dp.annee}${dp.exacte ? '' : ' (dernière année publiée)'}, ${pct(dp.part, 1)} des honoraires (${pct(dp.serie[0].part, 1)} en ${dp.serie[0].annee})`,
    note: `Dépassements perçus en cabinet et en clinique, tous secteurs conventionnels, par ${dp.categories.length > 1 ? 'ces catégories de médecins' : 'cette catégorie de médecins'} libéraux : ${dp.serie.map(s => `${s.annee} : ${fmt(s.valeur)} (${pct(s.part, 1)})`).join(' ; ')}. Part rapportée aux honoraires totaux, dépassements compris (calculée). Assurance Maladie, data.ameli.fr, jeu « honoraires ».`,
    statut: dp.statut });
  // repère hors champ (lot 0.79) : taxe de solidarité additionnelle, fiche des complémentaires
  const ts = x.idEntite === 'amc' ? tsa(app.props.donnees, S.year, S.perimetre) : null;
  if (ts) lignes.push({ id: 'tsa', libelle: 'Taxe de solidarité additionnelle (part affectée à la branche maladie)', encart: ts.encart,
    texte: `${fmt(ts.valeur)} en ${ts.annee}${ts.exacte ? '' : ' (dernière année publiée)'}${ts.premiere.annee < ts.annee ? ` (${fmt(ts.premiere.valeur)} en ${ts.premiere.annee})` : ''}`,
    note: `Taxe sur les cotisations des contrats de complémentaire santé : part affectée à la branche maladie, ligne « Taxe de solidarité additionnelle » des produits nets de la CNAM-Maladie, Commission des comptes de la sécurité sociale (${ts.reference}). Le rendement total de la taxe est plus élevé et réparti entre plusieurs affectataires ; seule la part de la branche maladie figure ici.`,
    statut: ts.statut });
  const ho = ra.honoraires;
  if (ho) for (const [i, h] of ho.lignes.entries()) {
    lignes.push({ encart: i ? null : encartDe('honoraires'),
      id: 'honoraires' + (i ? '-' + (i + 1) : ''), libelle: 'Honoraires par professionnel libéral',
      texte: `≈ ${fmtEuros(h.valeur)} d’honoraires par praticien en ${ra.annee} (${h.libelle} : ${fmt(h.honoraires)} pour ${h.effectif.toLocaleString('fr-FR')} praticiens)`,
      note: [i === ho.lignes.length - 1 ? HONORAIRES_NOTE : '', h.technique ? HONORAIRES_TECHNIQUE : ''].filter(Boolean).join(' ') || null,
      statut: h.prov.statut,
    });
  }
  const tableau = ho && ho.tableau ? {
    annee: ra.annee, statut: ho.tableau[0].prov.statut,
    lignes: ho.tableau.map(h => ({ id: h.id, libelle: h.libelle, valeurHonoraires: h.honoraires, technique: h.technique, honoraires: fmt(h.honoraires), effectif: h.effectif.toLocaleString('fr-FR'), ratio: fmtEuros(h.valeur), bruts: [brut(h.honoraires), h.effectif, Math.round(h.valeur)] })),
  } : null;
  const manques = ra.manques.length ? `Non disponible pour ${ra.annee} : ${ra.manques.join(', ')} (source non intégrée ou non publiée).` : null;
  const fin = x.financeurs && x.financeurs.lignes.length ? {
    prorata: x.financeurs.prorata,
    lignes: x.financeurs.lignes.map(l => ({ id: l.id, label: l.label, valeur: l.valeur, part: l.part, couleur: app.nodeColor({ kind: 'financeur', id: l.id }) })),
  } : null;
  void modele; void S;
  return { lignes, financeurs: fin, manques, tableau, bloc: x.bloc || null, structure: x.structure || null };
}

// Mentions fixes des honoraires par professionnel libéral (lot 4).
const HONORAIRES_NOTE = 'Honoraires perçus en cabinet et en clinique, dépassements compris, recensés par l’Assurance Maladie (data.ameli), divisés par l’effectif des libéraux exclusifs et mixtes ayant perçu au moins un euro d’honoraires dans l’année, actifs au 31 décembre. Ce sont des honoraires, pas un revenu : les charges du cabinet et les cotisations restent à déduire.';
const HONORAIRES_TECHNIQUE = 'Spécialité à plateau technique : les honoraires couvrent aussi d’importantes charges d’équipement.';

// Sources de la fiche : celles du texte, puis, en vue CSBM, celles du profil
// d'emploi de l'offreur ou de l'intermédiaire (ou des offreurs regroupés).
function sourcesFiche(modele, n, texte, perimetre, annee) {
  const liste = [...texte.sources];
  if (amontCsbm(perimetre) && (n.kind === 'acteur' || n.kind === 'interm')) {
    const ids = modele.AGG_ACTEURS.some(a => a.id === n.id)
      ? Object.keys(modele.AGG_ACTEUR_MAP).filter(id => modele.AGG_ACTEUR_MAP[id] === n.id)
      : [n.id];
    for (const id of ids) for (const s of modele.sourcesEmploi(id, annee)) if (!liste.includes(s)) liste.push(s);
  }
  return liste;
}

// Écarts de répartition concernant un nœud : le sien, ceux des offreurs qu'il
// regroupe, ou, pour un nœud d'écart, la liste de tous les contributeurs.
function ecartsDuNoeud(app, n) {
  const { modele } = app.props;
  const liste = modele.ecartsProfils(app.state.year);
  let concernes;
  if (n.kind === 'ecart' && n.id !== modele.ID_NON_REPARTI && n.id !== modele.ID_EXCEDENT) return null;
  if (n.kind === 'ecart') concernes = liste.filter(e => (n.id === modele.ID_NON_REPARTI ? e.ecart > 0 : e.ecart < 0));
  else concernes = liste.filter(e => e.id === n.id || e.regroupement === n.id);
  if (!concernes.length) return null;
  const ligne = e => {
    const part = (100 * e.part).toFixed(1).replace('.', ',') + ' %';
    return e.ecart > 0
      ? `${e.label} : profil à ${part}, ${fmtPrecis(e.ecart)} non répartis`
      : `${e.label} : profil à ${part}, ${fmtPrecis(-e.ecart)} d'emplois au-delà des recettes`;
  };
  if (concernes.length === 1 && concernes[0].id === n.id) {
    const e = concernes[0];
    const part = (100 * e.part).toFixed(1).replace('.', ',') + ' %';
    return {
      intro: e.ecart > 0
        ? `Le profil d'emploi de ce poste totalise ${part} de ses recettes : ${fmtPrecis(e.ecart)} ne sont répartis vers aucune destination (bloc « Non réparti »).`
        : `Le profil d'emploi de ce poste totalise ${part} de ses recettes : il attribue ${fmtPrecis(-e.ecart)} de plus que ce qu'il reçoit (bloc « Excédent de répartition »).`,
      lignes: [],
    };
  }
  return {
    intro: n.kind === 'ecart' ? 'Offreurs concernés :' : 'Les profils d\'emploi de certains offreurs regroupés ici ne totalisent pas 100 % :',
    lignes: concernes.map(ligne),
  };
}

// Depuis la version 0.72.0, la rangée d'onglets est dans l'en-tête figé de la
// fiche (avec la catégorie, le statut, le nom et le montant) : seul le contenu
// de l'onglet défile.
// Onglets de la fiche (version 0.71.0, motif ARIA « tablist ») : un onglet
// n'apparaît que s'il a un contenu ; l'onglet choisi reste ouvert d'une fiche à
// l'autre (state.ongletFiche) ; l'impression montre tous les onglets.
export const ONGLETS = [
  { id: 'essentiel', libelle: 'Essentiel' },
  { id: 'evolution', libelle: 'Évolution' },
  { id: 'detail', libelle: 'Détail' },
  { id: 'effectifs', libelle: 'Effectifs' },
  { id: 'sources', libelle: 'Sources' },
];
// Lignes de la mise en perspective rangées dans l'onglet « Évolution ».
const LIGNES_EVOLUTION = new Set(['evolution', 'comparaison']);

// Fiche agrandie (version 0.98) : ouverte dans une fenêtre, hors impression.
export const agrandie = app => !!app && app.state.panneau === 'fiche-agrandie' && !app.state.impression;

// Contenu de chaque onglet : tableau de vnodes (null : rien). Exporté pour les tests.
export function contenusOnglets(fiche, app) {
  const p = fiche.perspective;
  const lignesEv = p ? p.lignes.filter(l => LIGNES_EVOLUTION.has(l.id)) : [];
  const lignesDet = p ? p.lignes.filter(l => !LIGNES_EVOLUTION.has(l.id)) : [];
  // flux de la fiche d'un périmètre : « Financement (publié) », qui finance
  const fluxFinance = /^Financement/.test(fiche.fluxTitre || '');
  const flux = fiche.flux && fiche.flux.length ? html`${fiche.fluxTitre ? html`<${TitreExport} nom=${fiche.fluxTitre} t=${() => ({ id: 'flux', titre: `${fiche.titre}, ${fiche.fluxTitre.toLowerCase()}`, statut: fiche.statut, sources: fiche.sourcesMontant || [], colonnes: [col('sens', 'Sens'), col('bloc', 'Bloc lié'), col('montant', 'Montant', MD), col('part', 'Part du bloc', '%'), col('statut', 'Statut')], lignes: fiche.fluxExport || [] })}>${fiche.fluxTitre}<//>` : null}
    <div class="flux">
      ${fiche.flux.map((c, i) => html`<div class=${'flux-ligne' + (i >= 3 ? ' hf-impression-masque' : '')}>
        <span class="flux-nom"><span class="flux-point" style=${{ background: c.couleur }}></span><span>${c.label}</span></span>
        <span class="flux-valeur hf-num">${c.value}</span>
      </div>`)}
    </div>` : null;
  const essentiel = [
    fiche.role ? html`<${TexteRepliable} key=${'texte-' + (fiche.id || fiche.titre)} texte=${avecSigles(fiche.role)} tout=${!!(app && app.state.impression)} />` : null,
    fiche.aValider ? html`<p class="a-valider">Texte provisoire, en attente de validation.</p>` : null,
    p && p.financeurs ? html`<${Financeurs} f=${p.financeurs} contexte=${{ statut: statutDesFlux(fiche, 'Amont'), sources: p.structure ? p.structure.sources : null }} />` : null,
    fiche.ceQueFinance ? html`<${CeQueFinance} c=${fiche.ceQueFinance} id=${fiche.id} app=${app} contexte=${{ statut: statutDesFlux(fiche, 'Aval') }} />` : null,
    // répartitions d'un bloc du périmètre « Établissements » (version 0.90)
    ...(fiche.repartitions || []).map(r => html`<${BarreParts} key=${r.id} cle=${'repartition-' + r.id} titre=${r.titre} lignes=${r.lignes}
      ouvrir=${app && !app.state.integre ? id => app.ouvrirEntite(id) : null} />`),
    fluxFinance ? flux : null,
    // la réponse est l'essentiel de ces deux blocs, que le diagramme ne détaille pas ; en détail pour les complémentaires
    fiche.gestion && fiche.id !== 'amc' ? html`<${FraisDeGestion} r=${fiche.gestion} />` : null,
    fiche.prevention ? html`<${PreventionParNature} r=${fiche.prevention} annee=${app ? app.state.year : null} />` : null,
    fiche.secteurs ? html`<${ParSecteur} s=${fiche.secteurs} app=${app} />` : null,
    fiche.metier && fiche.metier.lignes.length ? html`<${ReperesMetier} m=${fiche.metier} />` : null,
    // fiche d'un organisme : sa présentation est l'essentiel
    fiche.organisme && app ? html`<${BlocOrganisme} o=${fiche.organisme} app=${app} titre=${fiche.titre} sources=${(fiche.sources || []).map(s => s.id)} />` : null,
    fiche.questions && fiche.questions.length && app ? html`<div class="hf-questions-noeud">
      <div class="rubrique" id="hf-questions-noeud">Questions</div>
      <ul aria-labelledby="hf-questions-noeud">${fiche.questions.map(q => html`<li key=${q.id}>${q.href
        ? html`<a href=${q.href}>${q.texte}</a>`
        : html`<button type="button" class="hf-question-noeud" data-question-noeud=${q.id} onClick=${() => app.ouvrirQuestion(q.etat)}>${q.texte}</button>`}</li>`)}</ul>
    </div>` : null,
    fiche.lienOrganisme && app ? html`<p class="texte">Données dans le champ de la source : <button type="button" class="hf-lien-organisme"
      onClick=${() => app.ouvrirEntite(fiche.lienOrganisme.id, { perimetre: 'csbm' })}>« ${fiche.lienOrganisme.libelle} »</button>.</p>` : null,
    fiche.liensOrganismes && app ? html`<p class="texte">Données dans le champ de la source : ${fiche.liensOrganismes.map((o, i) => html`${i ? ', ' : ''}<button type="button" class="hf-lien-organisme"
      onClick=${() => app.ouvrirEntite(o.id, { perimetre: 'csbm' })}>« ${o.libelle} »</button>`)}.</p>` : null,
  ];
  const evolution = [
    lignesEv.length ? html`<${LignesPerspective} lignes=${lignesEv} sources=${fiche.sourcesMontant} large=${agrandie(app) ? 520 : 168} />` : null,
    fiche.metier && fiche.metier.evolution ? html`<p class="hf-perspective-note" data-evolution-metier="">${fiche.metier.evolution}</p>` : null,
    p && p.bloc && app ? html`<${Croissance} e=${p.bloc} app=${app} /><${PrixVolume} e=${p.bloc} app=${app} />` : null,
    p && p.structure && app ? html`<${StructureFinancement} s=${p.structure} app=${app} />` : null,
    fiche.revalorisations && fiche.revalorisations.length && app ? html`<${Revalorisations} mesures=${fiche.revalorisations} textes=${app.props.donnees.textes.revalorisations} sources=${app.props.donnees.sources} />` : null,
    fiche.ondamVote && app ? html`<${OndamVote} b=${fiche.ondamVote} textes=${app.props.donnees.textes.ondam_vote} />` : null,
  ];
  const detail = [
    fiche.composition ? html`<${CompositionFamille} c=${fiche.composition} app=${app} />` : null,
    fiche.modes ? html`<${ModesRemuneration} m=${fiche.modes} app=${app} />` : null,
    lignesDet.length || (p && (p.manques || p.tableau)) ? html`<div class="hf-perspective">
      <div class="rubrique">Mise en perspective</div>
      ${lignesDet.length ? html`<${LignesPerspective} lignes=${lignesDet} />` : null}
      ${p.manques ? html`<p class="hf-perspective-note">${p.manques}</p>` : null}
      ${p.tableau ? html`<${Honoraires} t=${p.tableau} />` : null}
    </div>` : null,
    fiche.reperes ? html`<${Reperes} r=${fiche.reperes} sources=${app ? app.props.donnees.sources : {}} annee=${app ? app.state.year : null} />` : null,
    fiche.organismes && app ? html`<${ParOrganisme} dec=${fiche.organismes} app=${app} />` : null,
    fiche.branche && app ? html`<${ComptesBranche} b=${fiche.branche} sources=${app.props.donnees.sources} />` : null,
    fiche.gestion && fiche.id === 'amc' ? html`<${FraisDeGestion} r=${fiche.gestion} />` : null,
    fiche.racPoste && app ? html`<${RacParPoste} r=${fiche.racPoste} sources=${app.props.donnees.sources} />` : null,
    fiche.rapprochement && app ? html`<${RapprochementSpecialistes} r=${fiche.rapprochement} sources=${app.props.donnees.sources} />` : null,
    fiche.finances && app ? html`<${SituationFinanciere} s=${fiche.finances} sources=${app.props.donnees.sources} />` : null,
    fluxFinance ? null : flux,
  ];
  const sources = [
    fiche.methode ? html`<p class="texte methode"><strong>${fiche.methodeEntete || 'Montant :'}</strong> ${textePublic(fiche.methode)}</p>` : null,
    fiche.precautions && fiche.precautions.length ? html`<div class="ecart hf-precaution" data-precaution=""><strong>Montants estimés.</strong>
      ${fiche.precautions.length > 1 ? html`<ul>${fiche.precautions.map(t => html`<li>${t}</li>`)}</ul>` : ' ' + fiche.precautions[0]}</div>` : null,
    fiche.ecarts ? html`<div class="ecart"><strong>Écart de répartition.</strong> ${fiche.ecarts.intro}
      ${fiche.ecarts.lignes.length ? html`<ul>${fiche.ecarts.lignes.map(l => html`<li>${l}</li>`)}</ul>` : null}</div>` : null,
    fiche.sources && fiche.sources.length ? html`<div class="rubrique">Sources</div>
    <div class="sources">
      ${fiche.sources.map(s => s.url
        ? html`<a href=${s.url} class=${s.ecran ? 'hf-impression-masque' : null} target="_blank" rel="noopener">↗ ${s.libelle}<span class="hf-invisible"> (nouvel onglet)</span></a>`
        : html`<span class=${s.ecran ? 'hf-impression-masque' : null}>${s.libelle}</span>`)}
    </div>` : null,
    fiche.verifications && fiche.verifications.length ? html`<div class="hf-verifications">
      <p class="hf-verifie-titre">Vérifié avec :</p>
      <ul>${fiche.verifications.map(v => html`<li>${v.url
        ? html`<a href=${v.url} target="_blank" rel="noopener">↗ ${v.libelle}<span class="hf-invisible"> (nouvel onglet)</span></a>`
        : v.libelle}${v.controles.length ? html` <span class="hf-perspective-note">${v.controles.slice(0, 2).join(' ')}</span>` : null}</li>`)}</ul>
    </div>` : null,
    fiche.ecartsSignales && fiche.ecartsSignales.length ? html`<div class="hf-ecarts-signales">
      <div class="rubrique">Écarts signalés</div>
      <ul>${fiche.ecartsSignales.map(e => html`<li><a href=${'ecarts.html#' + e.id}>${e.titre}</a> <span class="hf-perspective-note">(${e.rubrique.toLowerCase()})</span></li>`)}</ul>
    </div>` : null,
    // établissements de santé (version 0.80.0) : renvoi à la fenêtre « Établissements » (indicateur clé du bandeau)
    app && !app.state.integre && BLOCS_ETABLISSEMENTS.includes(fiche.id) ? html`<p class="hf-fiche-perimetre"><button type="button" class="hf-lien" aria-haspopup="dialog" data-fiche-etablissements=""
      onClick=${() => app.setState({ panneau: 'info-etablissements', rubrique: null })}>Établissements, lits et activité <span aria-hidden="true">›</span></button></p>` : null,
    // raccourci vers la rubrique « Sources » de la fenêtre du périmètre (version 0.79.0)
    app && !app.state.integre && app.props.modele.PERIMETRES[app.state.perimetre] ? html`<p class="hf-fiche-perimetre"><button type="button" class="hf-lien" aria-haspopup="dialog" data-fiche-perimetre=${app.state.perimetre}
      onClick=${() => app.setState({ panneau: 'info-' + app.state.perimetre, rubrique: 'sources' })}>Sources du périmètre ${app.props.modele.PERIMETRES[app.state.perimetre].libelle} <span aria-hidden="true">›</span></button></p>` : null,
    // signaler une erreur sur ce bloc (version 0.74) : courriel prérempli
    app ? html`<${LienSignaler} app=${app} bloc=${fiche.titre} identifiant=${fiche.id} montant=${fiche.montant} statut=${fiche.statut ? LIBELLES_STATUT[fiche.statut] : ''} />` : null,
  ];
  // impression (version 0.75.0, décision de l'auteur) : « Détail » ne garde que les principaux postes ; renvoi au site
  if (detail.some(Boolean)) detail.unshift(html`<p class="hf-impression-seulement hf-perspective-note">Impression : seules les trois principales lignes de chaque tableau figurent ; le détail complet (toutes les lignes, notes et écarts de champ) est sur le site, à l’adresse de la fiche.</p>`);
  // effectifs des offreurs (version 0.75.0, lot 5) : effectifs seuls, aucun ratio
  const effectifs = [fiche.effectifs && app ? html`<${Effectifs} e=${fiche.effectifs} sources=${app.props.donnees.sources} />` : null];
  const r = { essentiel, evolution, detail, effectifs, sources };
  for (const k of Object.keys(r)) r[k] = r[k].filter(Boolean);
  return r;
}

// Onglet affiché : le choix gardé s'il existe dans cette fiche, sinon le premier.
export function ongletAffiche(choix, presents) {
  return presents.includes(choix) ? choix : presents[0] || 'essentiel';
}

// filtre : clé du filtre dont le bloc est sélectionné (la croix le retire) ;
// repliee, deplier : barre repliée de la tablette et du téléphone ; indice :
// geste suivant après un toucher (« Touchez à nouveau… »). Les boutons
// « Zoomer » et « Retour » ont disparu en 0.71.0 (zoom : second clic ou
// double-clic sur le bloc ; retour : fil d'Ariane).
export function Fiche({ fiche, fermer, app, filtre = null, repliee = false, deplier = null, indice = null }) {
  if (!fiche) return null;
  const pastilleStatut = fiche.statut ? html`<span class=${'hf-statut ' + fiche.statut}>${LIBELLES_STATUT[fiche.statut]}</span>` : null;
  const pastilleControle = fiche.controle || !fiche.statut ? null : html`<span class="hf-statut controle" title="Valeur non encore confrontée à sa source">Non contrôlé</span>`;
  const fermerLibelle = filtre ? 'Fermer la fiche et retirer le filtre' : 'Fermer la fiche et revenir à la vue d’ensemble';
  const contenus = contenusOnglets(fiche, app);
  const presents = ONGLETS.filter(o => contenus[o.id].length);
  const actif = ongletAffiche(app ? app.state.ongletFiche : 'essentiel', presents.map(o => o.id));
  const tout = !!(app && app.state.impression === 'fiche');
  // changement d'onglet : le contenu repart du haut, sous l'en-tête figé
  const choisir = id => app && app.setState({ ongletFiche: id }, () => { const p = document.querySelector('.hf-fiche-agrandie') || document.getElementById('hf-panneau-fiche'); if (p) p.scrollTop = 0; });
  // flèches, Début et Fin : onglet suivant, précédent, premier, dernier (sélection automatique)
  const clavier = e => {
    const i = presents.findIndex(o => o.id === actif), n = presents.length;
    const j = { ArrowRight: i + 1, ArrowLeft: i - 1 + n, Home: 0, End: n - 1 }[e.key];
    if (j == null) return;
    e.preventDefault(); e.stopPropagation();
    const cible = presents[j % n];
    choisir(cible.id);
    requestAnimationFrame(() => { const b = document.getElementById('hf-onglet-' + cible.id); if (b) b.focus(); });
  };
  // barre repliée : un appui sur l'en-tête (hors boutons et liens) la déplie
  const appuiTete = e => {
    if (repliee && deplier && matchMedia('(max-width: 1023px)').matches && !(e.target instanceof Element && e.target.closest('button, a, [role="tab"]'))) deplier();
  };
  const grande = agrandie(app);
  // fiche agrandie : toute la fiche en un classeur (un onglet par tableau) ou en JSON
  const exporterFiche = async format => {
    if (app.state.exportEnCours) return;
    const boite = document.querySelector('.hf-fiche-agrandie');
    const essentiel = { id: 'essentiel', onglet: 'Essentiel', titre: `${fiche.titre}, l’essentiel`, statut: fiche.statut, colonnes: [col('rubrique', 'Rubrique'), col('valeur', 'Valeur'), col('unite', 'Unité')],
      lignes: [fiche.bruts ? [fiche.montantLibelle, fiche.bruts[0], MD] : [fiche.montantLibelle, fiche.montant, null], fiche.bruts && fiche.bruts[1] != null ? [fiche.partLibelle, fiche.bruts[1], '%'] : [fiche.partLibelle, fiche.part, null], ...(fiche.fourchette ? [['Fourchette', fiche.fourchette, null]] : []), ...((fiche.perspective || {}).lignes || []).map(l => [l.libelle, l.texte, null])] };
    app.setState({ exportEnCours: true });
    try { await exporterEnsemble([essentiel, ...tableauxDe(boite)], fiche.titre, format); } catch (e) { console.warn('Export de la fiche impossible :', e); } finally { app.setState({ exportEnCours: false }); }
  };
  const Cadre = grande ? Fenetre : Panneau;
  const cadre = grande ? { titreId: 'hf-fiche-titre', classe: 'large hf-fiche-agrandie', fermer: app.fermer } : { id: 'hf-panneau-fiche', titreId: 'hf-fiche-titre', app, repliee };
  return html`<${Cadre} ...${cadre}>
      <div class="tete" onClick=${appuiTete}>
        <div class="tete-ligne">
          <div>
            <div class="nature">
              <span class="point" style=${{ background: fiche.couleur }}></span>
              <span class="type">${fiche.nature}</span>
              ${pastilleStatut}${pastilleControle}
            </div>
            <h2 id="hf-fiche-titre" tabindex="-1">${fiche.titre}</h2>
          </div>
          <span class="hf-fiche-boutons">
            ${grande ? html`<${MenuFiche} choisir=${exporterFiche} enCours=${app.state.exportEnCours} />
              <button type="button" class="hf-imprimer-fiche" aria-label="Imprimer la fiche"
              title="Imprimer la fiche (tous les onglets) ; « Enregistrer en PDF » dans la fenêtre d’impression" onClick=${() => app.imprimer('fiche')}>${ICONE_IMPRIMER}</button>`
            : app && app.imprimer && !app.state.integre ? html`<button type="button" class="hf-agrandir-fiche" data-tuile="agrandir-fiche" aria-haspopup="dialog" aria-label="Agrandir la fiche"
              title="Agrandir la fiche dans une fenêtre (télécharger, imprimer)" onClick=${() => app.setState({ panneau: 'fiche-agrandie' })}>${ICONE_AGRANDIR}</button>` : null}
            ${deplier && !grande ? html`<button type="button" class="hf-deplier" aria-expanded=${repliee ? 'false' : 'true'} aria-controls="hf-fiche-corps"
              aria-label=${repliee ? 'Déplier la fiche' : 'Replier la fiche'} onClick=${deplier}><span aria-hidden="true">${repliee ? '▴' : '▾'}</span></button>` : null}
            ${grande ? html`<button type="button" class="hf-fermer" data-focus-initial onClick=${app.fermer} aria-label="Fermer la fenêtre et revenir à la fiche" title="Fermer la fenêtre et revenir à la fiche">×</button>`
              : html`<button type="button" class="hf-fermer" onClick=${fermer} aria-label=${fermerLibelle} title=${fermerLibelle}>×</button>`}
          </span>
        </div>
        <div class="chiffres">
          <div><div class="chiffre-libelle">${fiche.montantLibelle}</div><div class="chiffre montant hf-num">${fiche.montant}</div>
            ${fiche.fourchette ? html`<div class="chiffre-fourchette hf-num">${fiche.fourchette}</div>` : null}
            ${fiche.vueFiltree ? html`<div class="chiffre-fourchette hf-num" data-vue-filtree="">${fiche.vueFiltree}</div>` : null}</div>
          <div><div class="chiffre-libelle">${fiche.partLibelle}</div><div class="chiffre hf-num">${fiche.part}</div>
            ${fiche.partCsbm ? html`<div class="chiffre-fourchette hf-num" data-part-csbm="">${fiche.partCsbm}</div>` : null}</div>
        </div>
        ${indice ? html`<p class="hf-fiche-indice">${indice}</p>` : null}
        ${presents.length > 1 ? html`<div class="hf-fiche-onglets" role="tablist" aria-label="Rubriques de la fiche" onKeyDown=${clavier}>
          ${presents.map(o => html`<button type="button" role="tab" key=${o.id} id=${'hf-onglet-' + o.id} class="hf-onglet" data-onglet=${o.id}
            aria-selected=${o.id === actif ? 'true' : 'false'} aria-controls=${'hf-onglet-panneau-' + o.id} tabindex=${o.id === actif ? '0' : '-1'}
            onClick=${() => choisir(o.id)}>${o.libelle}<${PictosDuPanneau} cible=${'hf-onglet-panneau-' + o.id} /></button>`)}
        </div>` : null}
      </div>
      <div class="corps" id="hf-fiche-corps">
        ${presents.map(o => html`<div key=${o.id} class="hf-onglet-panneau" id=${'hf-onglet-panneau-' + o.id} data-onglet-panneau=${o.id}
          role=${presents.length > 1 ? 'tabpanel' : null} aria-labelledby=${presents.length > 1 ? 'hf-onglet-' + o.id : null}
          tabindex=${presents.length > 1 ? '0' : null} hidden=${o.id !== actif && !tout}>
          ${presents.length > 1 ? html`<h3 class="hf-onglet-titre-impression">${o.libelle}</h3>` : null}
          ${contenus[o.id]}
        </div>`)}
      </div>
  <//>`;
}

// « Télécharger » de la fiche agrandie : toute la fiche, en classeur ou en JSON.
class MenuFiche extends Component {
  constructor() { super(); this.state = { ouvert: false }; }
  componentWillUnmount() { document.removeEventListener('pointerdown', this.dehors, true); }
  dehors = e => { if (this.base && !this.base.contains(e.target)) this.basculer(false); };
  basculer = ouvert => { document[ouvert ? 'addEventListener' : 'removeEventListener']('pointerdown', this.dehors, true); this.setState({ ouvert }); };
  clavier = e => { if (e.key === 'Escape' && this.state.ouvert) { e.preventDefault(); e.stopPropagation(); this.basculer(false); this.base.querySelector('button').focus(); } };
  render({ choisir, enCours }, { ouvert }) {
    return html`<span class="hf-export hf-export-fiche" onKeyDown=${this.clavier}>
      <button type="button" class="hf-telecharger-fiche" aria-expanded=${ouvert ? 'true' : 'false'} aria-label="Télécharger les données de la fiche" title="Télécharger les données de la fiche (tous les tableaux)" onClick=${() => this.basculer(!ouvert)}>${ICONE_TELECHARGER}</button>
      ${ouvert ? html`<span class="hf-export-menu" role="group" aria-label="Télécharger la fiche"><${LigneFormats} titre="Toute la fiche" formats=${['xlsx', 'json']} choisir=${choisir} enCours=${enCours} /></span>` : null}
    </span>`;
  }
}

// Icône d'agrandissement (deux flèches vers les coins).
const ICONE_AGRANDIR = html`<svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7"/></svg>`;
// Icône d'impression (imprimante), en ligne, couleur du texte.
const ICONE_IMPRIMER = html`<svg aria-hidden="true" focusable="false" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9V3h12v6"/><rect x="3" y="9" width="18" height="8" rx="2"/><path d="M6 14h12v7H6z"/></svg>`;

// Lignes de la mise en perspective (rang, ratios ; évolution et écart à
// l'année comparée dans l'onglet « Évolution »).
const donneesSerie = (l, sources) => () => {
  const repere = l.indices ? serieInflation(l.serie, l.indices) : null;
  return { id: 'evolution', sansTitre: true, titre: `${l.libelle}, euros courants`, statut: l.statutSerie, sources: sources && sources.length ? [...sources, repere ? l.sourceIndices : null] : [], note: (l.ruptures || []).map(r => r.texte).join(' ') || null,
    colonnes: [col('annee', 'Année'), col('provisoire', 'Provisoire'), col('montant', 'Montant', MD), ...(repere ? [col('repere_inflation', 'Si la dépense avait suivi l’inflation', MD)] : [])],
    lignes: l.serie.map((p, i) => [p.annee, !!p.provisoire, brut(p.valeur), ...(repere ? [repere[i] ? brut(repere[i].valeur) : null] : [])]) };
};
function LignesPerspective({ lignes, sources = null, large = 168 }) {
  return html`<dl class="hf-perspective-liste">
    ${lignes.map(l => html`<div class=${'hf-perspective-ligne' + (l.ecran ? ' hf-impression-masque' : '')} data-ratio=${l.id}>
      <dt>${l.libelle}</dt>
      <dd>
        ${l.encart ? html`<${EncartChamp} encarts=${[l.encart]} />` : null}
        ${l.serie ? html`<span class="hf-courbe-export" data-zone-export=""><${Courbe} serie=${l.serie} statut=${l.statutSerie} indices=${l.indices} reperes=${l.reperes} ruptures=${l.ruptures} large=${large} haut=${large > 200 ? 90 : 0} /><${Exporter} t=${donneesSerie(l, sources)} image=${true} nom=${l.libelle} /></span>` : null}
        <span class="hf-num">${l.texte}</span> ${pastille(l.statut)}
        ${l.note ? html`<div class="hf-perspective-note">${l.note}</div>` : null}
        ${l.ruptures && l.ruptures.length ? html`<div class="hf-perspective-note" data-rupture-note>${l.ruptures.map(r => r.texte).join(' ')}</div>` : null}
      </dd>
    </div>`)}
  </dl>`;
}

// Texte de l'onglet « Essentiel » (version 0.80.0, revue d'ergonomie M5) : replié sur deux lignes, avec
// « Lire la suite », pour que le financement soit visible à l'ouverture de la fiche ; entier à l'impression.
class TexteRepliable extends Component {
  constructor(p) { super(p); this.state = { ouvert: false, long: true }; }
  componentDidMount() { this.mesurer(); }
  componentDidUpdate() { this.mesurer(); }
  // un texte de deux lignes au plus n'a pas de bouton
  mesurer() {
    const el = this.ref;
    if (!el || this.state.ouvert) return;
    const long = el.scrollHeight > el.clientHeight + 2;
    if (long !== this.state.long) this.setState({ long });
  }
  render({ texte, tout }, { ouvert, long }) {
    const replie = !ouvert && !tout;
    return html`<div class="hf-texte-repliable">
      <p class=${'texte' + (replie ? ' replie' : '')} id="hf-fiche-texte" ref=${el => { this.ref = el; }}>${texte}</p>
      ${!tout && (long || ouvert) ? html`<button type="button" class="hf-lien hf-lire-suite" aria-expanded=${ouvert ? 'true' : 'false'} aria-controls="hf-fiche-texte"
        onClick=${() => this.setState({ ouvert: !ouvert })}>${ouvert ? 'Réduire' : 'Lire la suite'}</button>` : null}
    </div>`;
  }
}

// Composition d'une famille d'offreurs (version 0.80.0, onglet « Détail ») : barre empilée à 100 %, comme
// le financement ; chaque nom de la légende ouvre la fiche du bloc.
function CompositionFamille({ c, app }) {
  return html`<${BarreParts} cle="composition" classe="hf-composition" titre="Composition" lignes=${c.lignes} attrs=${{ 'data-composition': '' }}
    ouvrir=${app && !app.state.integre ? id => app.ouvrirEntite(id) : null} />`;
}

// Parts qui font 100 % (lot ergonomie, retour de l'auteur) : une barre empilée unique, segments aux couleurs
// des blocs, part inscrite dans les segments assez larges ; légende sous la barre (part et montant de
// chaque segment), qui porte aussi le nom accessible de la figure.
const SEUIL_ETIQUETTE = 0.12;
const encre = c => (/^#[0-9a-f]{6}$/i.test(c || '') ? encreSur(c) : '#ffffff');
function BarreParts({ cle, titre, lignes, note = null, lien = null, classe = '', ouvrir = null, attrs = {}, contexte = {} }) {
  const idTitre = 'hf-parts-' + cle;
  const resume = lignes.map(l => `${l.label} : ${pct(l.part, 1)} (${fmt(l.valeur)})`).join(' ; ');
  const donnees = () => ({ id: 'parts-' + cle, titre, note: typeof note === 'string' ? note : null, ...contexte, colonnes: [col('bloc', 'Bloc'), col('montant', 'Montant', MD), col('part', 'Part', '%')], lignes: lignes.map(l => [l.label, brut(l.valeur), points(l.part)]) });
  return html`<section class=${'hf-parts ' + classe} data-parts=${cle} aria-labelledby=${idTitre} data-zone-export="" ...${attrs}>
    <${TitreExport} id=${idTitre} t=${donnees} image=${true} nom=${titre}>${titre}<//>
    ${note}
    <div class="hf-parts-barre" role="img" aria-label=${`${titre} : ${resume}`}>
      ${lignes.map(l => html`<span class="hf-parts-seg" key=${l.id || l.label} data-part=${l.id || null} style=${{ flexGrow: l.part, background: l.couleur, color: encre(l.couleur) }}
        title=${`${l.label} : ${pct(l.part, 1)} · ${fmt(l.valeur)}`}>${l.part >= SEUIL_ETIQUETTE ? html`<span class="hf-num">${Math.round(100 * l.part)}\u00a0%</span>` : null}</span>`)}
    </div>
    ${/* légende : doublon du nom de la figure, sauf quand ses noms ouvrent les fiches (composition d'une famille) */ ''}
    <ul class="hf-parts-legende" aria-hidden=${ouvrir ? null : 'true'} aria-label=${ouvrir ? titre : null}>
      ${lignes.map(l => html`<li key=${l.id || l.label}><span class="pastille" style=${{ background: l.couleur }}></span><span class="nom">${ouvrir
        ? html`<button type="button" class="hf-lien" data-bloc-famille=${l.id} onClick=${() => ouvrir(l.id)}>${l.label}</button>` : l.label}</span> <span class="hf-num valeur">${pct(l.part, 1)} · ${fmt(l.valeur)}</span></li>`)}
    </ul>
    ${lien}
  </section>`;
}

// Financement du bloc, en parts : « qui finance » (onglet « Essentiel »).
// statut le plus faible des flux d'un côté du bloc (export d'une répartition)
const statutDesFlux = (fiche, sens) => { const s = (fiche.fluxExport || []).filter(l => l[0] === sens).map(l => l[4]); return ['Estimé', 'Calculé', 'Officiel'].find(x => s.includes(x)) || null; };
function Financeurs({ f, contexte }) {
  return html`<${BarreParts} cle="financement" classe="hf-financeurs" titre=${'Financement' + (f.prorata ? ' (au prorata)' : '')} lignes=${f.lignes} contexte=${contexte}
    note=${f.prorata ? html`<p class="hf-perspective-note"><span class="hf-statut estime">${LIBELLES_STATUT.estime}</span> ${PRORATA}</p>` : null} />`;
}

// Ce que finance un financeur, entre les offreurs du niveau affiché ; lien pour zoomer sur ses flux.
function CeQueFinance({ c, id, app, contexte }) {
  const zoom = app && !app.state.integre && !app.state.impression && zoomUtile(app.props.modele, app.state, app.graph, id);
  return html`<${BarreParts} cle="finance" classe="hf-ce-que-finance" titre="Ce que finance ce bloc" lignes=${c.lignes} contexte=${contexte}
    lien=${zoom ? html`<button type="button" class="hf-lien hf-parts-zoom" onClick=${() => app.zoomerSur(id)}>Zoomer sur ses flux</button>` : null} />`;
}

// Honoraires par spécialité (médecins spécialistes).
function Honoraires({ t }) {
  return html`<section class="hf-honoraires" aria-labelledby="hf-honoraires-titre">
    <${TitreExport} id="hf-honoraires-titre" nom="Honoraires par spécialité" t=${() => ({ id: 'honoraires-par-specialite', titre: `Honoraires des médecins spécialistes libéraux par spécialité, ${t.annee}`, statut: t.statut, sources: ['ameli_honoraires'], note: HONORAIRES_NOTE, colonnes: [col('annee', 'Année'), col('specialite', 'Spécialité'), col('honoraires', 'Honoraires', MD), col('liberaux', 'Libéraux', 'personnes'), col('par_praticien', 'Par praticien', '€'), col('plateau_technique', 'Plateau technique')], lignes: t.lignes.map(l => [t.annee, l.libelle, ...l.bruts, !!l.technique]) })}>Honoraires par spécialité · ${t.annee} ${pastille(t.statut)}<//>
    <table class="hf-reperes-table hf-honoraires-table">
      <caption class="hf-invisible">Honoraires des médecins spécialistes libéraux par spécialité en ${t.annee}</caption>
      <thead><tr><th scope="col">Spécialité</th><th scope="col">Honoraires</th><th scope="col">Libéraux</th><th scope="col">Par praticien</th></tr></thead>
      <tbody>${[...t.lignes].map((l, i, tout) => html`<tr data-categorie=${l.id} class=${[...tout].sort((a, b) => (b.valeurHonoraires || 0) - (a.valeurHonoraires || 0)).indexOf(l) >= 3 ? 'hf-impression-masque' : ''}>
        <th scope="row">${l.libelle}${l.technique ? html`<span class="hf-etiquette-mode">plateau technique</span>` : null}</th>
        <td class="hf-num">${l.honoraires}</td>
        <td class="hf-num">${l.effectif}</td>
        <td class="hf-num">${l.ratio}</td>
      </tr>`)}</tbody>
    </table>
    <p class="hf-perspective-note">${HONORAIRES_NOTE} « Plateau technique » : les honoraires couvrent aussi d’importantes charges d’équipement. Les chirurgiens ne sont pas détaillés par spécialité dans la source.</p>
  </section>`;
}

// Rubrique « Totaux publiés et repères hors champ » (structures d'exercice coordonné).
function Reperes({ r, sources, annee }) {
  const md = v => (Math.abs(v) >= 1 ? fmt(v) : fmtPrecis(v));
  // source : forme courte de l'organisme et édition ; titre complet et référence au survol
  const src = id => {
    const x = sources.sources ? sources.sources[id] : null, o = x && sources.organismes && sources.organismes[x.organisme];
    return x ? `${o ? o.court : x.organisme}, ${x.edition}` : id;
  };
  return html`<div class="hf-reperes">
    ${r.totaux.length ? html`<${TitreExport} nom="Totaux publiés" t=${() => ({ id: 'totaux-publies', titre: `Totaux publiés, ${annee}`, sources: r.totaux.map(t => t.source), note: r.methodeTotal, colonnes: [col('annee', 'Année'), col('total', 'Total'), col('montant', 'Montant', MD), col('statut', 'Statut')], lignes: r.totaux.map(t => [annee, t.libelle, brut(t.valeur), statutLisible(t.prov.statut)]) })}>Totaux publiés · ${annee}<//>
      <div class="flux">${r.totaux.map(t => html`<div class="flux-ligne"><span class="flux-nom">${t.libelle}</span><span class="flux-valeur hf-num">${md(t.valeur)} ${pastille(t.prov.statut)}</span></div>`)}</div>
      ${r.methodeTotal ? html`<p class="hf-perspective-note">${r.methodeTotal}</p>` : null}` : null}
    ${r.series.length ? html`<div class="rubrique">Repères hors champ · montants versés</div>
      ${r.description ? html`<p class="hf-perspective-note">${r.description}</p>` : null}
      ${r.series.map((s, k) => html`<section class=${'hf-repere-serie' + (k >= 3 ? ' hf-impression-masque' : '')} data-repere=${s.id} aria-label=${s.libelle}>
        <div class="hf-titre-export"><h4>${s.libelle}</h4><${Exporter} nom=${s.libelle} t=${() => ({ id: 'repere', fichier: s.id, titre: s.libelle, note: s.champ, sources: s.valeurs.map(v => v.source), colonnes: [col('annee', 'Année'), col('montant', 'Montant', MD), col('statut', 'Statut'), col('reference', 'Référence')], lignes: s.valeurs.map(v => [v.annee, brut(v.valeur), statutLisible(v.prov.statut), v.reference]) })} /></div>
        <p class="hf-perspective-note">${s.champ}</p>
        <table class="hf-reperes-table">
          <caption class="hf-invisible">${s.libelle}</caption>
          <thead><tr><th scope="col">Année</th><th scope="col">Montant</th><th scope="col">Source</th></tr></thead>
          <tbody>${s.valeurs.map((v, i) => html`<tr class=${(v.annee === annee ? 'annee-vue' : '') + (v.annee === annee || (!s.valeurs.some(x => x.annee === annee) && i === s.valeurs.length - 1) ? '' : ' hf-impression-masque')}>
            <th scope="row" class="hf-num">${v.annee}</th>
            <td class="hf-num">${md(v.valeur)} ${pastille(v.prov.statut)}</td>
            <td><span title=${(sources.sources && sources.sources[v.source] ? sources.sources[v.source].libelle + ' — ' : '') + v.reference}>${src(v.source)}</span></td>
          </tr>`)}</tbody>
        </table>
        ${s.comparaison ? html`<p class="ecart hf-ecart-champ"><strong>Écart de champ (${s.comparaison.annee}).</strong> ${md(s.comparaison.repere)} dus au titre de l’exercice contre ${md(s.comparaison.noeud)} pour le bloc, soit ${fmtEcart(s.comparaison.ecart)}. ${s.ecart}</p>`
          : html`<p class="hf-perspective-note"><strong>Champ.</strong> ${s.ecart}</p>`}
      </section>`)}` : null}
  </div>`;
}

// Rubrique « Repères publiés » d'un bloc de la colonne des professions
// (version 0.75.0) : effectifs, revenus et salaires moyens, hors montants du diagramme.
function ReperesMetier({ m }) {
  return html`<div class="hf-reperes-metier">
    <${TitreExport} nom="Repères publiés" t=${() => ({ id: 'reperes-publies', titre: 'Repères publiés', colonnes: [col('repere', 'Repère'), col('valeur', 'Valeur'), col('note', 'À savoir')], lignes: m.lignes.map(l => [l.libelle, l.texte, l.note]) })}>Repères publiés<//>
    <div class="flux">${m.lignes.map(l => html`<div class="flux-ligne hf-repere-metier" data-repere-metier=${l.id}>
      <span class="flux-nom">${l.libelle}</span>
      <span class="flux-valeur">${l.texte}</span>
    </div>
    ${l.encart ? html`<${EncartChamp} encarts=${[l.encart]} />` : null}
    <p class="hf-perspective-note">${l.note}</p>`)}</div>
  </div>`;
}

// Statuts d'un tableau, une fois sous le tableau : [[statut, lignes concernées ou null]].
function statutsDuBloc(b) {
  const parStatut = new Map();
  for (const x of b.lignes) parStatut.set(x.statut, [...(parStatut.get(x.statut) || []), x.libelle]);
  if (parStatut.size === 1) return [[[...parStatut.keys()][0], null]];
  return [...parStatut].map(([st, l]) => [st, `(${l.map(x => x.toLowerCase()).join(', ')})`]);
}

// Onglet « Effectifs » (version 0.76.1) : pour le bloc et l'année de la vue, un tableau par
// rubrique (libellé, valeur, unité), sa date, son statut, son champ et sa source.
// Unité commune à toutes les lignes d'un tableau (retouche de l'auteur, 0.78.0) : la colonne « Unité »
// disparaît et l'unité passe dans l'en-tête de la colonne des chiffres ; sinon la colonne reste.
const uniteCommune = b => (b.lignes.length && b.lignes.every(l => l.unite === b.lignes[0].unite) ? b.lignes[0].unite : null);
const enteteUnite = u => (u === 'personnes' || u === 'ETP' ? `Effectif (${u})` : /habitants|hab\./.test(u) ? `Densité (${u})` : `Nombre (${u})`);
export function Effectifs({ e, sources }) {
  const src = id => { const x = sources.sources && sources.sources[id], o = x && sources.organismes && sources.organismes[x.organisme]; return x ? `${o ? o.court : x.organisme}, ${x.edition}` : id; };
  return html`<div class="hf-effectifs">
    <${EncartChamp} encarts=${e.encarts} />
    ${e.blocs.map((b, i) => html`<section key=${i} class="hf-effectifs-bloc" data-effectifs-annee=${b.annee} data-ecart-champ=${b.ecartChamp ? b.ecartChamp.join(' ') : null} aria-label=${b.titre}>
      <div class="hf-titre-export"><h4>${b.titre} <span class="hf-effectifs-date">· ${b.date}</span></h4><${Exporter} nom=${b.titre} t=${() => ({ id: 'effectifs', fichier: b.titre, titre: `${b.titre}, ${b.date}`, sources: b.sources, note: b.champ, colonnes: [col('annee', 'Année'), col('rubrique', 'Rubrique'), col('valeur', 'Valeur'), col('unite', 'Unité'), col('statut', 'Statut')], lignes: b.lignes.map(l => [b.annee, l.libelle, l.brut, l.unite, statutLisible(l.statut)]) })} /></div>
      ${b.ecart ? html`<p class="hf-effectifs-ecart">${b.ecart}</p>` : null}
      ${b.rupture ? html`<p class="hf-effectifs-ecart" data-rupture>${b.rupture}</p>` : null}
      ${b.noteChamp ? html`<p class="hf-effectifs-note-champ">${b.noteChamp}</p>` : null}
      <table class="hf-reperes-table hf-effectifs-table">
        <caption class="hf-invisible">${b.titre}, ${b.date}</caption>
        <thead><tr><th scope="col">${b.lignes.length > 1 ? 'Rubrique' : ''}</th><th scope="col">${uniteCommune(b) ? enteteUnite(uniteCommune(b)) : 'Effectif'}</th>${uniteCommune(b) ? null : html`<th scope="col">Unité</th>`}</tr></thead>
        <tbody>${b.lignes.map(l => html`<tr class=${l.total ? 'hf-effectifs-total' : ''}><th scope="row">${l.libelle}</th><td class="hf-num">${l.valeur}</td>${uniteCommune(b) ? null : html`<td class="hf-effectifs-unite">${l.unite}</td>`}</tr>`)}</tbody>
      </table>
      <p class="hf-effectifs-statut">${statutsDuBloc(b).map(([st, cols], k) => html`${k ? ' ; ' : ''}${pastille(st)}${cols ? ' ' + cols : ''}`)}</p>
      ${i && e.blocs[i - 1].champ === b.champ ? null : html`<p class="hf-perspective-note"><strong>Champ.</strong> ${b.champ}${b.methodes.length ? ' ' + b.methodes.join(' ') : ''}${' '}Source : ${[...new Set(b.sources)].map(src).join(' ; ')}.</p>`}
    </section>`)}
  </div>`;
}

// Rubrique « Modes de financement » de la fiche d'un offreur.
function ModesRemuneration({ m, app }) {
  if (m.lacune) return html`<div class="hf-modes">
    <div class="rubrique">Modes de financement</div>
    <p class="hf-perspective-note">Non ventilés dans les sources consultées. ${m.lacune}</p>
  </div>`;
  return html`<div class="hf-modes">
    <${TitreExport} nom="Modes de financement" t=${() => ({ id: 'modes-de-financement', titre: `Modes de financement, ${app.state.year}`, sources: [m.source], note: m.ecart, colonnes: [col('annee', 'Année'), col('mode', 'Mode de financement'), col('montant', 'Montant', MD), col('part', 'Part', '%'), col('statut', 'Statut')], lignes: m.lignes.map(l => [app.state.year, l.libelle, ...l.bruts, statutLisible(l.statut)]) })}>Modes de financement · ${app.state.year}<//>
    ${m.ecart ? html`<p class="hf-perspective-note">${m.ecart}</p>` : null}
    <div class="flux">
      ${m.lignes.map((l, i) => html`<div class=${'flux-ligne' + (i >= 3 ? ' hf-impression-masque' : '')} data-mode=${l.id}>
        <span class="flux-nom"><button type="button" class="hf-lien" onClick=${() => app.ouvrirEntite(l.id)}>${l.libelle}</button>${l.coordonne ? html`<span class="hf-etiquette-mode">exercice coordonné</span>` : null}</span>
        <span class="flux-valeur hf-num">${l.valeur} · ${l.part} ${pastille(l.statut)}</span>
      </div>`)}
    </div>
  </div>`;
}

// Rubrique « Par secteur conventionnel » (version 0.53.0) de la fiche des
// médecins libéraux, de leurs types et de leurs membres, et de leurs bandes.
function ParSecteur({ s, app }) {
  const nb = x => (x == null ? '—' : x.toLocaleString('fr-FR'));
  return html`<div class="hf-secteurs" data-secteurs=${s.bloc}>
    <${TitreExport} nom="Par secteur conventionnel" t=${() => ({ id: 'secteurs-conventionnels', titre: `${s.libelleBloc} par secteur conventionnel, ${s.annee}`, statut: s.statutParts, sources: s.sources, note: s.notes.join(' '), colonnes: [col('annee', 'Année'), col('secteur', 'Secteur'), col('medecins', 'Médecins au 31 décembre'), col('montant', 'Montant', MD), col('part', 'Part', '%'), col('depassements', 'dont dépassements', MD)], lignes: [...s.lignes.map(l => [s.annee, l.libelle, l.effectif, ...l.bruts]), ...(s.secteur3 ? [[s.annee, s.secteur3.libelle, s.secteur3.effectif, null, null, null]] : [])] })}>Par secteur conventionnel · ${s.annee}<//>
    <table class="hf-table-secteurs">
      <caption class="hf-invisible">${s.libelleBloc} par secteur conventionnel, ${s.annee}</caption>
      <thead><tr><th scope="col">Secteur<span class="hf-secteur-effectif">médecins au 31 décembre</span></th><th scope="col">Montant</th><th scope="col">Part</th><th scope="col">dont dépas­sements</th></tr></thead>
      <tbody>
        ${s.lignes.map(l => html`<tr key=${l.id} class=${l.courante ? 'courante' : null} data-secteur=${l.id}>
          <th scope="row">${app && !l.courante ? html`<button type="button" class="hf-lien" onClick=${() => app.ouvrirEntite(l.bande)}>${l.libelle}</button>` : l.libelle}<span class="hf-secteur-effectif hf-num">${nb(l.effectif)}</span></th>
          <td class="hf-num">${l.montant}</td><td class="hf-num">${l.part}</td><td class="hf-num">${l.depassements}</td>
        </tr>`)}
        ${s.secteur3 ? html`<tr data-secteur="s3"><th scope="row">${s.secteur3.libelle}<span class="hf-secteur-effectif hf-num">${nb(s.secteur3.effectif)}</span></th><td colspan="3" class="hf-perspective-note">non isolé dans les montants</td></tr>` : null}
      </tbody>
    </table>
    <p class="hf-perspective-note">Parts ${pastille(s.statutParts)} ; financeurs et dépassements ${pastille('estime')}. Cabinets libéraux ; effectifs : médecins libéraux ayant perçu des honoraires (data.ameli).${s.noteEffectifs ? ' ' + s.noteEffectifs : ''}${s.secteur3 ? ' ' + s.secteur3.description : ''}</p>
    ${s.notes.map(t => html`<p class="hf-perspective-note hf-ecart-secteurs">${t}</p>`)}
  </div>`;
}

// Petit graphique de la série : src/interface/courbe.js (version 0.43.0).
export { Courbe };

const pastille = statut => statut ? html`<span class=${'hf-statut ' + statut}>${LIBELLES_STATUT[statut]}</span>` : null;
