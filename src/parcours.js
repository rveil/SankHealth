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
import { contexte, effectif } from './perspective.js';
import { etatParDefaut } from './etat.js';
import { grapheDeLaVue } from './vue.js';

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
    imports: fmt(modele.importations(annee)),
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
  const e = { ...d, theme: etatCourant.theme, year: etatCourant.year, ...etape.etat, parcours: parcours.id, etape: i, panneau: etape.etat.panneau || null };
  if (etape.etat.comparer === 'debut') e.comparer = +Object.keys(modele.YEARS).sort()[0];
  if (e.comparer === e.year) e.comparer = null;
  return e;
}
