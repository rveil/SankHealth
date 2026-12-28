// Comparaison d'années : écarts par nœud et par flux entre la vue affichée et
// la même vue pour une année de référence (mêmes réglages, mêmes filtres).
//
// Limites (affichées avec la comparaison) : euros courants, année provisoire,
// série de l'édition des comptes de la santé utilisée ; l'aval est
// estimé d'après une structure d'emploi par année (version 0.92) et comparé avec réserve
// depuis la 0.93, sauf quand une année reprend la structure de l'autre.

import { anneeStructure } from './annee-structure.js';
import { grapheDeLaVue, filtresActifs } from './vue.js';
import { combiner } from './statut.js';
import { gabarit } from './donnees.js';
import { ondamPerimetreConstant } from './evolution.js';

// Clé d'un flux : ses deux blocs et, dans le périmètre « Établissements » (version 0.90), son secteur tarifaire.
export const cleFlux = l => l.a + '>' + l.b + (l.tarif ? '>' + l.tarif : '');

const ecart = (v, ref, prov) => ({
  ref, ecart: v - ref, pct: ref > 1e-9 ? v / ref - 1 : null,
  prov: prov ? { statut: prov.statut === 'officiel' ? 'calcule' : prov.statut, controle: prov.controle } : null,
});

// g : graphe affiché ; e : état (réglages) ; ref : année de référence.
export function comparer(modele, g, e, ref) {
  if (ref == null || !modele.YEARS[ref] || +ref === +g.year) return null;
  const gr = grapheDeLaVue(modele, e, +ref).graphe;
  const noeuds = {}, liens = {};
  for (const n of Object.values(g.nodes)) {
    const r = gr.nodes[n.id];
    noeuds[n.id] = ecart(n.value, r ? r.value : 0, combiner(n.prov, r && r.prov));
  }
  const parCle = Object.fromEntries(gr.links.map(l => [cleFlux(l), l]));
  for (const l of g.links) {
    const r = parCle[cleFlux(l)];
    liens[cleFlux(l)] = ecart(l.value, r ? r.value : 0, combiner(l.prov, r && r.prov));
  }
  // références de couleur (version 0.72.0, règle de l'auteur) : l'agrégat
  // entier (sans filtre ni zoom) et, si un filtre est actif, l'agrégat filtré
  // (filtres de colonnes, sans le zoom). Un zoom ne change pas la référence.
  const f = filtresActifs(modele, e), filtre = !!(f.financeur || f.offreur || f.destination || f.vue.length);
  const zoom = !!(e.isoler && e.entite);
  const totalDe = (etat, annee) => grapheDeLaVue(modele, etat, annee).graphe.total;
  const sansZoom = { ...e, entite: null, isoler: false, selection: null };
  const entier = { ...sansZoom, activeFin: null, activeOff: null, activeGroup: null, filtresVue: {} };
  const agregat = !filtre && !zoom ? ecart(g.total, gr.total, null) : ecart(totalDe(entier), totalDe(entier, +ref), null);
  const agregatFiltre = filtre ? (zoom ? ecart(totalDe(sansZoom), totalDe(sansZoom, +ref), null) : ecart(g.total, gr.total, null)) : null;
  return {
    // n : nombre d'années entre les deux (écart annuel moyen, src/differentiel.js)
    // aval : les deux années ont chacune leur structure d'emploi (version 0.93) ; sinon l'écart de l'aval est mécanique
    // (en ONDAM et en DCSi, l'aval n'est pas dessiné)
    perimetre: e.perimetre, avalAffiche: !['ondam', 'dcsi'].includes(e.perimetre) && Object.values(g.nodes).some(n => n.kind === 'dest' || n.kind === 'interm'),
    aval: modele.anneeStructure(g.year) !== modele.anneeStructure(+ref),
    annee: +ref, n: Math.max(1, Math.abs(g.year - ref)), noeuds, liens, total: ecart(g.total, gr.total, null), agregat, agregatFiltre,
    provisoire: [g.year, +ref].filter(y => modele.YEARS[y] && modele.YEARS[y].provisoire),
  };
}

// Texte des limites de la comparaison.
export function limitesComparaison(modele, donnees, c, annee) {
  const prov = c.provisoire.length ? ` Données ${c.provisoire.join(' et ')} provisoires.` : '';
  const structure = a => anneeStructure(donnees, a), reprise = [c.annee, annee].map(Number).filter(a => structure(a) !== a), T = donnees.textes.evolution_aval;
  const val = { annee: reprise[0], structure: reprise.length ? structure(reprise[0]) : '' };
  const aval = c.avalAffiche === false ? [] : c.aval ? [T.comparaison, reprise.length ? gabarit(T.reprise, val) : null] : [gabarit(T.comparaison_mecanique, val)];
  return `Écarts en euros courants (sans correction de l’inflation) entre ${c.annee} et ${annee}, ${c.perimetre === 'ondam' ? 'montants constatés par la Commission des comptes de la sécurité sociale' : `série de l’édition ${donnees.agregats.edition_drees} des comptes de la santé (DREES)`}.${prov}${aval.filter(Boolean).map(t => ' ' + t).join('')}`;
}

// Vue ONDAM non filtrée : évolution du total entre l'année de référence et
// l'année affichée à périmètre constant, par les taux officiels de la
// Commission des comptes (src/evolution.js, ondamPerimetreConstant), à côté
// de l'écart entre constats. null ailleurs (autre périmètre, vue filtrée ou
// zoomée : le total n'est plus celui de l'objectif).
export function ondamConstantCompare(donnees, c, annee, { perimetre, filtre }) {
  if (!c || perimetre !== 'ondam' || filtre) return null;
  return ondamPerimetreConstant(donnees, c.annee, annee);
}
