// Lectures guidées : la démo et les questions (data/parcours.json).
//
// Une étape est un état de l'outil (donc un lien) et un court texte de lecture.
// Les textes ne contiennent aucun chiffre : les montants sont injectés depuis
// les données par des gabarits ({csbm}, {menages_part}…), calculés ici pour
// l'année affichée.
//
// Module sans dépendance au navigateur.

import { gabarit } from './donnees.js';
import { fmt, pct, fmtEuros, pctEcart } from './format.js';
import { contexte, effectif, honorairesParProfessionnel } from './perspective.js';
import { groupesPathologies, bullesPathologies, comparaisonInternationale, messageInternational, resteAChargeDeciles, messagesDeciles, balanceSante, messageBalance, evolutionOndam } from './contexte.js';
import { etatParDefaut, anneeDesDonnees } from './etat.js';
import { grapheDeLaVue } from './vue.js';
import { montantPerimetre } from './professions-vue.js';
import { reperesDuNoeud } from './exercice-coordonne.js';

// Variables des gabarits pour une année.
export function variablesParcours(modele, donnees, annee) {
  const Y = modele.YEARS[annee];
  const annees = Object.keys(modele.YEARS).sort();
  const debut = +annees[0];
  const agr = modele.buildGraph(annee, { perimetre: 'csbm' });
  const det = modele.buildGraph(annee, { perimetre: 'csbm', detailOff: true });
  const dcsi = modele.buildGraph(annee, { perimetre: 'dcsi' });
  const ctx = contexte(donnees, annee);
  const v = {
    annee: String(annee), annee_debut: String(debut), provisoire: Y.provisoire ? ' (données provisoires)' : '',
    csbm: fmt(Y.csbm), dcsi: fmt(Y.dcsi), ondam: fmt(Y.ondam),
    csbm_debut: fmt(modele.YEARS[debut].csbm), evol_csbm_pct: pctEcart(Y.csbm / modele.YEARS[debut].csbm - 1),
    imports: fmt(modele.importations(annee)), prof_total: fmt(montantPerimetre(modele, annee)),
  };
  const noeud = (g, id, nom, total = Y.csbm) => {
    const n = g.nodes[id];
    if (!n) return;
    v[nom] = fmt(n.value);
    v[nom + '_part'] = pct(n.value, total);
  };
  noeud(agr, 'secu', 'secu'); noeud(agr, 'amc', 'amc'); noeud(agr, 'menages', 'menages');
  noeud(agr, 'agg_es_pub', 'hop_pub'); noeud(agr, 'agg_espic', 'espic'); noeud(agr, 'agg_es_priv', 'hop_priv'); noeud(agr, 'agg_med', 'med');
  noeud(agr, 'agg_pharma', 'pharma'); noeud(agr, 'agg_paramed', 'paramed');
  noeud(agr, 'agg_salaires', 'salaires'); noeud(agr, 'agg_revenus', 'revenus'); noeud(agr, 'agg_biens_dest', 'biens');
  noeud(agr, 'centrales', 'centrales'); noeud(agr, 'grossistes', 'grossistes');
  noeud(det, 'mg', 'mg'); noeud(det, 'mk', 'mk');
  noeud(agr, 'agg_exercice_coordonne', 'exco');
  // financement d'un bloc par financeur (version 0.45.0) : {hop_pub_secu}, {hop_pub_secu_part} (part du bloc)
  const flux = (g, a, b, nom) => {
    const l = g.links.find(x => x.a === a && x.b === b), n = g.nodes[b];
    if (l && n) { v[nom] = fmt(l.value); v[nom + '_part'] = pct(l.value, n.value); }
  };
  for (const f of ['secu', 'amc', 'menages']) { flux(agr, f, 'agg_es_pub', 'hop_pub_' + f); flux(agr, f, 'agg_med', 'med_' + f); }
  // taux de prise en charge par la Sécurité sociale, l'État et les collectivités, par offreur (question « prise-en-charge-offreurs »)
  for (const [nom, id] of [['hop_pub', 'agg_es_pub'], ['cliniques', 'agg_es_priv'], ['med', 'agg_med'], ['pharma', 'agg_pharma'], ['paramed', 'agg_paramed'], ['optique', 'agg_biens']]) {
    const l = agr.links.find(x => x.a === 'secu' && x.b === id), n = agr.nodes[id];
    if (l && n) v['pec_' + nom] = pct(l.value, n.value);
  }
  // ONDAM : sous-objectif des soins de ville (somme de ses postes et de l'écart qui lui est rattaché,
  // comme l'accolade du diagramme), écart « soins de ville hors CSBM », évolution depuis le début de la série
  const ond = modele.buildGraph(annee, { perimetre: 'ondam' });
  const ville = Object.values(ond.nodes).filter(n => n.so === 'so_ville');
  if (ville.length) { const t = ville.reduce((s, n) => s + n.value, 0); v.so_ville = fmt(t); v.so_ville_part = pct(t, Y.ondam); }
  if (ond.nodes.ecart_ondam_so_ville_reste) v.ecart_ville = fmt(ond.nodes.ecart_ondam_so_ville_reste.value);
  v.ondam_debut = fmt(modele.YEARS[debut].ondam); v.evol_ondam_pct = pctEcart(Y.ondam / modele.YEARS[debut].ondam - 1);
  // indemnités journalières : montant publié (agrégat de l'année), et non une
  // valeur recalculée par la vue ONDAM (version 0.36.0)
  const ij = Y.enr.ij;
  if (ij && ij.valeur != null) {
    v.ij = fmt(ij.valeur); v.ij_part = pct(ij.valeur, Y.ondam);
    const ijDebut = modele.YEARS[debut].enr.ij;
    if (ville.length && ijDebut && ijDebut.valeur) {
      v.ij_so_ville_part = pct(ij.valeur, ville.reduce((s, n) => s + n.value, 0));
      v.ij_evol = pctEcart(ij.valeur / ijDebut.valeur - 1);
    }
  }
  noeud(dcsi, 'sld', 'sld', Y.dcsi); noeud(dcsi, 'prevention', 'prevention', Y.dcsi); noeud(dcsi, 'gestion', 'gouvernance', Y.dcsi);
  // frais de gestion par type d'organisme (version 0.97)
  const G = ((donnees.reperes || {}).gestion || {}).organismes;
  if (G) for (const [id, nom] of [['secu', 'gestion_secu'], ['complementaires', 'gestion_amc']]) {
    const m = G[id].gestion.valeurs[annee], d = G[id].depenses.valeurs[annee];
    if (m) { v[nom] = fmt(m); v[nom + '_part'] = pct(m, d); }
  }
  // niveau 2 de l'offre de soins : les CHU et CHR détaillés (vue isolée), dont l'AP-HP
  const chu = grapheDeLaVue(modele, { ...etatParDefaut(modele), year: annee, entite: 'chu_chr', isoler: true, detailler: true });
  if (chu.entite && chu.base.nodes.chu_aphp) {
    v.chu_chr = fmt(chu.entite.value); v.chu_chr_part = pct(chu.entite.value, Y.csbm);
    v.aphp = fmt(chu.base.nodes.chu_aphp.value);
  }
  if (ctx.population) {
    v.csbm_hab = fmtEuros(Y.csbm * 1e9 / (ctx.population.valeur * 1e6));
    v.dcsi_hab = fmtEuros(Y.dcsi * 1e9 / (ctx.population.valeur * 1e6));
  }
  if (ctx.pib) { v.dcsi_pib = pct(Y.dcsi, ctx.pib.valeur); v.csbm_pib = pct(Y.csbm, ctx.pib.valeur); v.ondam_pib = pct(Y.ondam, ctx.pib.valeur); }
  // reste à charge par habitant, et part du reste à charge en début de série
  const ctxDebut = contexte(donnees, debut);
  if (ctx.population && ctxDebut.population && v.menages) {
    v.rac_hab = fmtEuros(agr.nodes.menages.value * 1e9 / (ctx.population.valeur * 1e6));
    const debutG = modele.buildGraph(debut, { perimetre: 'csbm' });
    if (debutG.nodes.menages) {
      v.rac_hab_debut = fmtEuros(debutG.nodes.menages.value * 1e9 / (ctxDebut.population.valeur * 1e6));
      v.menages_part_debut = pct(debutG.nodes.menages.value, modele.YEARS[debut].csbm);
    }
  }
  for (const id of ['mg', 'mk']) {
    const e = effectif(donnees, id, annee), n = det.nodes[id];
    if (e && n) { v[id + '_effectif'] = e.valeur.toLocaleString('fr-FR').replace(/\s/g, ' '); v[id + '_par_pro'] = fmtEuros(n.value * 1e9 / e.valeur); }
  }
  Object.assign(v, variablesAjouts(modele, donnees, annee, { agr, det, debut }));
  return v;
}

// Gabarits des parcours et des questions de la version 0.56.0 : secteurs
// conventionnels et dépassements, honoraires par spécialité, hôpital (modes,
// destinations, impôts et taxes), destinations détaillées, régimes,
// exercice coordonné, pathologies, fenêtres « i » du bandeau. Chaque montant est
// lu dans le graphe de la vue qui l'affiche, ou dans le calcul de la fenêtre.
// Initiale en minuscule, sauf pour un sigle (« ORL »).
const minuscule = t => (/^\p{Lu}\p{Ll}/u.test(t) ? t[0].toLowerCase() + t.slice(1) : t);
function variablesAjouts(modele, donnees, annee, { agr, det, debut }) {
  const v = {}, Y = modele.YEARS[annee], d = etatParDefaut(modele);
  const vue = e => grapheDeLaVue(modele, { ...d, year: annee, ...e });
  const lien = (g, a, b) => (g.links.find(x => x.a === a && x.b === b) || {}).value || 0;
  const entre = (g, ids, b) => ids.reduce((s, a) => s + lien(g, a, b), 0);
  // médecins libéraux par secteur conventionnel (estimé) : montant, part, part payée par les complémentaires et les ménages
  const med = agr.nodes.agg_med;
  if (modele.SECTEURS && med) {
    const g = vue({ entite: 'agg_med', isoler: true, secteurs: true }).base;
    for (const s of ['s1', 's2o', 's2n']) {
      const n = g.nodes['agg_med@' + s];
      if (!n) continue;
      v['med_' + s] = fmt(n.value); v['med_' + s + '_part'] = pct(n.value, med.value);
      v['med_' + s + '_comp_part'] = pct(entre(g, ['amc', 'menages'], n.id), n.value);
    }
    const vent = modele.SECTEURS.ventilation('agg_med', annee);
    if (vent) {
      const dep = vent.depassements, total = dep.s1 + dep.s2o + dep.s2n;
      v.dep_med = fmt(total); v.dep_s2o = fmt(dep.s2o); v.dep_s2n = fmt(dep.s2n);
      v.dep_s2_part = pct(dep.s2o + dep.s2n, total);
      v.dep_s2n_part = pct(dep.s2n, vent.montant.s2n);
    }
  }
  // médecins spécialistes : dépense de soins et honoraires par praticien (Assurance Maladie)
  if (det.nodes.ms) { v.ms = fmt(det.nodes.ms.value); v.ms_part = pct(det.nodes.ms.value, med ? med.value : Y.csbm); }
  const h = honorairesParProfessionnel(donnees, 'ms', annee);
  if (h && h.lignes.length) v.ms_hono_par_pro = fmtEuros(h.lignes[0].valeur);
  if (h && h.tableau) {
    // spécialité aux honoraires par praticien les plus élevés, hors plateau technique
    const t = h.tableau.filter(l => !l.technique).sort((a, b) => b.valeur - a.valeur);
    if (t.length) { v.spec_max = minuscule(t[0].libelle); v.spec_max_par_pro = fmtEuros(t[0].valeur); v.spec_min = minuscule(t[t.length - 1].libelle); v.spec_min_par_pro = fmtEuros(t[t.length - 1].valeur); }
  }
  if (med && modele.YEARS[debut]) {
    const m0 = modele.buildGraph(debut, { perimetre: 'csbm' }).nodes.agg_med;
    if (m0) v.evol_med_pct = pctEcart(med.value / m0.value - 1);
  }
  // exercice coordonné : maisons de santé et CPTS (part des accords comptée dans la CSBM)
  for (const id of ['msp', 'cpts']) if (det.nodes[id]) v[id] = fmt(det.nodes[id].value);
  // montants versés au titre des accords (repères hors champ des fiches, version 0.67.0) : officiel de préférence
  for (const [id, serie] of [['msp', 'aci_msp'], ['cpts', 'aci_cpts']]) {
    const r = reperesDuNoeud(donnees, id, annee), s = r && r.series.find(x => x.id === serie);
    const l = s && s.valeurs.filter(x => x.annee === +annee);
    const ref = l && (l.find(x => x.prov.statut === 'officiel') || l[0]);
    if (ref) v['aci_' + id + '_verse'] = fmt(ref.valeur);
  }
  // hôpital : ensemble, salaires des hôpitaux publics, modes des CHU et CHR
  const hop = ['agg_es_pub', 'agg_espic', 'agg_es_priv'].reduce((s, id) => s + (agr.nodes[id] ? agr.nodes[id].value : 0), 0);
  v.hop_total = fmt(hop); v.hop_total_part = pct(hop, Y.csbm);
  if (agr.nodes.agg_es_pub) {
    const s = lien(agr, 'agg_es_pub', 'agg_salaires');
    v.hop_pub_salaires = fmt(s); v.hop_pub_salaires_part = pct(s, agr.nodes.agg_es_pub.value);
  }
  const modes = vue({ entite: 'chu_chr', isoler: true, modes: true });
  const mChu = id => modes.base.nodes['mode.chu_chr.' + id];
  if (modes.entite && mChu('sejours')) {
    v.chu_sejours = fmt(mChu('sejours').value); v.chu_sejours_part = pct(mChu('sejours').value, modes.entite.value);
    if (mChu('migac')) v.chu_migac = fmt(mChu('migac').value);
  }
  // destinations détaillées : prélèvements obligatoires, dont impôts et taxes du secteur public hospitalier
  const dd = modele.buildGraph(annee, { perimetre: 'csbm', detailDest: true });
  for (const [id, nom] of [['cot_employeurs', 'cot_employeurs'], ['impots_production', 'impots']]) if (dd.nodes[id]) v[nom] = fmt(dd.nodes[id].value);
  for (const [id, nom] of [['agg_prelev', 'prelev'], ['agg_charges', 'charges'], ['agg_autres', 'amort']]) if (agr.nodes[id]) { v[nom] = fmt(agr.nodes[id].value); v[nom + '_part'] = pct(agr.nodes[id].value, Y.csbm); }
  if (agr.nodes.agg_salaires) v.salaires_part = pct(agr.nodes.agg_salaires.value, Y.csbm);
  if (agr.nodes.agg_revenus) v.revenus_part = pct(agr.nodes.agg_revenus.value, Y.csbm);
  if (dd.nodes.impots_production) v.hop_impots = fmt(entre(dd, ['agg_es_pub', 'agg_espic'], 'impots_production'));
  // métiers et établissements (version 0.95) : montants lus dans leurs vues
  if (modele.METIERS) {
    const g = modele.buildGraph(annee, { perimetre: 'professions' });
    for (const id of ['met_infirmiers', 'met_medecins']) if (g.nodes[id]) { v[id] = fmt(g.nodes[id].value); v[id + '_part'] = pct(g.nodes[id].value, g.total); }
  }
  if (modele.ETABLISSEMENTS) {
    const g = modele.buildGraph(annee, { perimetre: 'etablissements' });
    for (const [id, nom] of [['reg.sejours', 'etab_sejours'], ['reg.dotations', 'etab_dotations']]) if (g.nodes[id]) v[nom] = fmt(g.nodes[id].value);
  }
  // importations : estimation et fourchette
  if (modele.importationsFourchette) { const [bas, haut] = modele.importationsFourchette(annee); v.imports_bas = fmt(bas); v.imports_haut = fmt(haut); }
  // régimes en vue financière : zoom sur la Sécurité sociale (CSBM)
  const secu = vue({ entite: 'secu', isoler: true, detailler: true }).base;
  for (const [id, nom] of [['amo_rg', 'amo_rg'], ['amo_msa', 'amo_msa'], ['amo_rs', 'amo_rs']]) if (secu.nodes[id]) { v[nom] = fmt(secu.nodes[id].value); v[nom + '_part'] = pct(secu.nodes[id].value, agr.nodes.secu.value); }
  // pathologies : année publiée par la cartographie (la dernière année des comptes peut manquer)
  const P = modele.PATHOLOGIES, Dp = donnees.pathologies;
  if (P && Dp) {
    const ap = P.annee(annee), gp = modele.buildGraph(annee, { perimetre: 'pathologies' });
    const g = groupesPathologies(Dp, ap), b = bullesPathologies(Dp, ap);
    v.annee_patho = String(ap); v.patho_total = fmt(g.total);
    v.patho_tete = minuscule(g.message.groupes); v.patho_tete_part = g.message.part;
    if (gp.nodes.CAN_CAT_CAT) { v.patho_cancers = fmt(gp.nodes.CAN_CAT_CAT.value); v.patho_cancers_part = pct(gp.nodes.CAN_CAT_CAT.value, g.total); }
    if (gp.nodes.IRT_CAT_CAT) v.patho_irt = fmt(gp.nodes.IRT_CAT_CAT.value);
    for (const [id, nom] of [['gp.hopital', 'patho_hopital'], ['gp.ville', 'patho_ville'], ['gp.especes', 'patho_especes']]) if (gp.nodes[id]) v[nom] = fmt(gp.nodes[id].value);
    if (b && b.message) { v.patho_max_groupe = b.message.groupe; v.patho_max_par_patient = b.message.par_patient; v.patho_moyenne_patient = b.message.moyenne; }
    const r = P.rapprochement ? P.rapprochement(ap) : null;
    if (r && r.ondam != null) v.patho_ondam_part = pct(g.total, r.ondam);
  }
  // fenêtres « i » du bandeau : dépense courante de santé en Europe, reste à charge par décile, échanges extérieurs
  const ci = comparaisonInternationale(donnees);
  if (ci && ci.lignes.some(l => l.id === 'FR')) { const m = messageInternational(ci); v.annee_international = String(m.annee); v.dcsi_pib_fr = m.valeur; v.rang_france = m.rang; v.nb_pays = String(m.n); v.dcsi_pib_ue = m.ue; }
  const rd = resteAChargeDeciles(donnees);
  if (rd) {
    const m = messagesDeciles(rd);
    v.annee_deciles = String(rd.annee); v.rac_avant_amc = m.euros.avant; v.rac_apres_amc = m.euros.apres;
    v.effort_max = m.revenu.max; v.effort_dernier = m.revenu.dernier;
  }
  const bal = balanceSante(donnees);
  if (bal) { const m = messageBalance(bal); v.annee_balance = String(m.fin); v.solde_sante = m.sante; v.solde_pharmacie = m.pharmacie; v.solde_dispositifs = m.dispositifs; }
  const evo = evolutionOndam(donnees, annee);
  if (evo) v.taux_ondam = pctEcart(evo.officiel);
  return v;
}

// Texte d'une étape ; null si une variable manque pour l'année (donnée absente).
// Année de départ de la série : une comparaison avec elle-même n'a pas de sens ;
// l'étape (ou la question) peut porter un « texte_si_debut » (« reponse_si_debut »
// pour une réponse directe) qui le remplace pour cette année seule.
export function texteEtape(etape, variables) {
  const texte = etape.texte_si_debut && variables.annee === variables.annee_debut ? etape.texte_si_debut : etape.texte;
  const t = gabarit(texte, variables);
  return /\{\w+\}/.test(t) ? null : t;
}

// Réponse directe d'une question (« reponse » : gabarit d'une phrase), tirée des
// données ; null si une variable manque pour l'année.
export function reponseQuestion(question, variables) {
  return question.reponse ? texteEtape({ texte: question.reponse, texte_si_debut: question.reponse_si_debut }, variables) : null;
}

// État de l'outil pour une étape : vue par défaut (sauf style), puis l'état de
// l'étape ; l'année affichée est conservée, sauf si l'étape en fixe une. La
// fenêtre ouverte (« panneau ») est celle de l'étape, sinon aucune.
export function etatEtape(modele, parcours, i, etatCourant) {
  const etape = parcours.etapes[i];
  const d = etatParDefaut(modele);
  // réglages des cartes et de la pyramide choisis avant la lecture : gardés (version 0.89)
  const choix = Object.fromEntries(['carteProfessions', 'carteEtablissements', 'pyramide'].map(k => [k, etatCourant[k] || null]));
  const e = { ...d, ...choix, theme: etatCourant.theme, year: etatCourant.year, ...etape.etat, parcours: parcours.id, etape: i, panneau: etape.etat.panneau || null };
  // vue « Pathologies » (version 0.72.1) : une année publiée par la cartographie
  e.year = anneeDesDonnees(modele, e.perimetre, e.year);
  if (etape.etat.comparer === 'debut') e.comparer = +Object.keys(modele.YEARS).sort()[0];
  if (e.comparer === e.year) e.comparer = null;
  return e;
}
