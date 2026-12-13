// Médecins libéraux par secteur conventionnel (version 0.53.0 ; note de
// méthode : docs/lots/medecins-secteurs.md, données : data/secteurs.json,
// écrites par outils/importer-secteurs.mjs).
//
// Un bloc de médecins (famille, type, membre) se ventile en trois secteurs :
// secteur 1, secteur 2 Optam, secteur 2 hors Optam (option « secteurs » de
// buildGraph, qui remplace chaque bloc ventilable du graphe par trois nœuds
// « bloc@secteur »). Depuis la version 0.54.0, deux chemins mènent à une
// spécialité dans un secteur (voir plus bas) : la vue ne montre jamais
// qu'un découpage à la fois, par bloc ou par secteur. Les montants des blocs
// ne changent pas : la somme des secteurs égale le bloc, financeur par
// financeur et flux par flux.
//
// Règles (estimées) :
//   - montant d'un membre par secteur : part du secteur (data/secteurs.json)
//     × montant du membre ; un offreur (généralistes, spécialistes) est la
//     somme de ses membres, « Autres » compris ;
//   - financeurs : les dépassements d'honoraires de chaque secteur (part des
//     dépassements dans son montant) sont payés par les complémentaires et
//     les ménages, selon la part des complémentaires en ville (spécialistes,
//     version 0.60.0) ou au prorata de leur financement du membre ; la prise en
//     charge des cotisations (Sécurité sociale) va au seul secteur 1 ; le
//     reste du financement de chaque financeur (sa « base », dépassements et
//     cotisations retirés) est partagé entre les secteurs au prorata de leur
//     montant hors dépassements et cotisations ;
//   - flux sortants (destinations) : profil d'emploi du bloc, au prorata du
//     montant de chaque bande (hypothèse).
//
// Sans dépendance au navigateur.

import { combiner, provenance, HYPOTHESE } from './statut.js';

export const SEPARATEUR = '@';
// financeurs détaillés qui paient les dépassements ; celui qui prend en charge les cotisations
const PAYEURS_DEPASSEMENTS = ['amc', 'menages'];
const PAYEUR_COTISATIONS = 'amo';
const SEUIL_FLUX = 1e-9;

const somme = o => Object.values(o || {}).reduce((s, x) => s + x, 0);

// M : { NIVEAUX, FINANCEURS, AGG_ACTEUR_MAP }
export function creerSecteurs(donnees, M) {
  const D = donnees.secteurs;
  if (!D) return null;
  const C = donnees.consommation;
  const SECTEURS = D.secteurs.map(s => ({ ...s }));
  const IDS = SECTEURS.map(s => s.id);
  const offreurs = Object.fromEntries(C.offreurs.map(o => [o.id, o]));
  const N = M.NIVEAUX;
  // offreurs dont les membres sont ventilés, et leur famille
  const OFFREURS = [...new Set(Object.keys(D.noeuds).map(id => N.estMembre(id) ? N.membre(id).parent : null).filter(Boolean))];
  const FAMILLES = [...new Set(OFFREURS.map(o => M.AGG_ACTEUR_MAP[o]).filter(Boolean))];

  const idBande = (base, s) => base + SEPARATEUR + s;
  const bande = id => {
    if (typeof id !== 'string') return null;
    const i = id.lastIndexOf(SEPARATEUR);
    if (i < 0) return null;
    const base = id.slice(0, i), s = id.slice(i + 1);
    return IDS.includes(s) && (ventilable(base) || FAMILLES.includes(base)) ? { base, secteur: s } : null;
  };
  const estBande = id => !!bande(id);
  const secteur = s => SECTEURS.find(x => x.id === s) || null;
  // bloc qui peut être subdivisé : un offreur ventilé ou l'un de ses membres
  const ventilable = id => OFFREURS.includes(id) || (N.estMembre(id) && OFFREURS.includes(N.membre(id).parent) && (id in D.noeuds || N.membre(id).autres));
  // bloc dont la ventilation peut être affichée (fiche) : la famille, ses offreurs ventilés, leurs membres
  const zoomPossible = id => !!id && (FAMILLES.includes(id) || ventilable(id));
  // Deux chemins (version 0.54.0) :
  //   - par spécialité : famille › type › membre ; le zoom sur un membre
  //     (spécialité, généralistes hors MEP ou MEP) montre ses trois secteurs ;
  //   - par secteur (case cochée) : famille › secteur (« agg_med@s1 ») › type
  //     dans ce secteur (« ms@s1 ») › membre dans ce secteur (« spec_orl@s1 »),
  //     niveau final ; la case cochée au zoom d'un type le remplace par ses
  //     trois secteurs.
  // Blocs où la case est proposée (famille et types), et blocs découpables
  // dans le chemin par secteur (une bande de ces blocs a des composantes).
  const ZOOMS = (D.zooms || []).filter(id => FAMILLES.includes(id) || OFFREURS.includes(id));
  const decoupable = id => FAMILLES.includes(id) || OFFREURS.includes(id);
  // bande d'un membre : niveau final
  const estFeuille = id => { const b = bande(id); return !!b && !decoupable(b.base); };
  // parent d'une bande dans le chemin par secteur : la famille pour un
  // secteur de la famille, sinon la bande du bloc parent, dans le même secteur
  function parentParSecteur(id) {
    const b = bande(id);
    if (!b) return null;
    if (FAMILLES.includes(b.base)) return b.base;
    const p = N.parentDe(b.base, true);
    return p ? idBande(p, b.secteur) : null;
  }
  // chemin d'une bande, de la famille à elle : [famille, famille@s, type@s, membre@s]
  function cheminParSecteur(id) {
    const ids = [];
    for (let x = id; x; x = estBande(x) ? parentParSecteur(x) : null) ids.unshift(x);
    return ids;
  }
  // une bande descend-elle (au sens large) de la bande ou du bloc anc ?
  function descendDe(id, anc) {
    for (let x = id; x; x = estBande(x) ? parentParSecteur(x) : N.parentDe(x, true)) if (x === anc) return true;
    return false;
  }
  // libellé dans le fil d'Ariane du chemin par secteur : le secteur pour la
  // famille, le bloc pour un type ou un membre (le secteur est déjà au-dessus)
  const libelleChemin = id => { const b = bande(id); return !b ? N.libelleDe(id) : FAMILLES.includes(b.base) ? secteur(b.secteur).libelle : N.libelleDe(b.base); };
  // libellé complet d'une bande : « bloc — secteur »
  const libelleComplet = id => { const b = bande(id); return b ? `${N.libelleDe(b.base)} — ${secteur(b.secteur).libelle}` : N.libelleDe(id); };

  const enregistrement = (liste, annee) => (liste || []).find(e => e.annee === +annee) || null;

  // Financement propre des membres d'un offreur ventilé (version 0.57.0 ;
  // version 0.60.0 : part de la Sécurité sociale selon le taux de
  // remboursement mesuré dans Open DAMIR, dépassements partagés selon la part
  // des complémentaires en ville ; voir le corps de la fonction) :
  // chaque membre (spécialité, imagerie, « Autres », généralistes hors MEP et
  // MEP) reçoit sa répartition entre financeurs, tirée de ses dépassements,
  // au lieu de celle de l'offreur. Dépassements du membre : somme, sur les
  // trois secteurs, de leur part dans le montant du secteur × montant du
  // secteur. Ils sont payés par les complémentaires et les ménages, au prorata
  // de leur financement de l'offreur ; le reste du membre (sa base) suit la
  // structure de la base de l'offreur (son financement, dépassements de
  // l'offreur retirés). La somme des membres retrouve l'offreur, financeur
  // par financeur, sans ajustement : Σ bases = base de l'offreur, Σ
  // dépassements = dépassements de l'offreur. null si une donnée manque, ou si
  // les dépassements dépassaient ce que paient complémentaires et ménages.
  function financementsDesMembres(parentId, annee, membres, fp) {
    if (!OFFREURS.includes(parentId) || !fp) return null;
    const mP = somme(fp);
    const dep = {};
    for (const m of membres) {
      const d = D.noeuds[m.id];
      const rp = d && enregistrement(d.parts, annee), rd = d && enregistrement(d.depassements, annee);
      if (!rp || !rd) return null;
      const tp = IDS.reduce((x, s) => x + rp.valeurs[s], 0);
      dep[m.id] = IDS.reduce((x, s) => x + rd.valeurs[s] * rp.valeurs[s] / tp, 0) * m.k * mP;
    }
    const dP = somme(dep);
    // partage des dépassements entre complémentaires et ménages (version 0.60.0 :
    // part des complémentaires en ville, data/secteurs.json ; sinon prorata)
    const sh = partageDepassements(parentId, annee, fp);
    const base = Object.fromEntries(Object.entries(fp).map(([c, v]) => [c, v - (sh[c] || 0) * dP]));
    if (!PAYEURS_DEPASSEMENTS.every(c => base[c] >= 0)) return null;
    const tb = somme(base);
    if (!(tb > 0)) return null;
    // part de la Sécurité sociale dans la base de chaque membre (version 0.60.0) :
    // taux de remboursement mesuré dans Open DAMIR (spécialité de l'exécutant,
    // cabinets libéraux), multiplié par un coefficient commun qui retrouve la
    // Sécurité sociale de l'offreur ; membre sans mesure : part de l'offreur.
    // Les autres financeurs publics suivent la base ; complémentaires et ménages
    // reçoivent le reste, au prorata de leur base dans l'offreur.
    const SS = PAYEUR_COTISATIONS;
    const autresPublics = Object.keys(fp).filter(c => c !== SS && !PAYEURS_DEPASSEMENTS.includes(c));
    // Version 0.61.0 (décision de l'auteur) : le taux porte sur les actes seuls ;
    // les forfaits et contrats du membre (part de son montant, Open DAMIR) vont
    // entièrement à la Sécurité sociale ; le coefficient commun s'applique aux
    // actes (montant hors dépassements et forfaits).
    const sP = (base[SS] || 0) / tb;
    const taux = {}, forf = {};
    for (const m of membres) {
      const r = tauxRemboursement(m.id, annee);
      taux[m.id] = r ? r.valeurs.taux_actes : null;
      forf[m.id] = r ? Math.min(r.valeurs.part_forfaits * m.k * mP, m.k * mP - dep[m.id]) : 0;
    }
    const mesures = membres.filter(m => taux[m.id] != null);
    const baseM = id => { const m = membres.find(x => x.id === id); return m.k * mP - dep[id]; };
    const horsMesure = membres.filter(m => taux[m.id] == null).reduce((x, m) => x + baseM(m.id) * sP, 0);
    const pondere = mesures.reduce((x, m) => x + (baseM(m.id) - forf[m.id]) * taux[m.id], 0);
    const forfaits = mesures.reduce((x, m) => x + forf[m.id], 0);
    const kappa = mesures.length && pondere > 0 ? ((base[SS] || 0) - horsMesure - forfaits) / pondere : null;
    const restePayeurs = PAYEURS_DEPASSEMENTS.reduce((x, c) => x + base[c], 0);
    const r = {};
    for (const m of membres) {
      const mm = m.k * mP, dm = dep[m.id], bm = mm - dm;
      const mesure = kappa != null && taux[m.id] != null;
      const financement = {};
      financement[SS] = mesure ? forf[m.id] + (bm - forf[m.id]) * taux[m.id] * kappa : bm * sP;
      const s = bm ? financement[SS] / bm : 0;
      for (const c of autresPublics) financement[c] = bm * base[c] / tb;
      const reste = bm - financement[SS] - autresPublics.reduce((x, c) => x + financement[c], 0);
      for (const c of PAYEURS_DEPASSEMENTS) financement[c] = (restePayeurs ? reste * base[c] / restePayeurs : 0) + dm * (sh[c] || 0);
      for (const c of Object.keys(fp)) if (!(c in financement)) financement[c] = 0;
      r[m.id] = {
        financement,
        methode: `Financement par financeur estimé (version 0.61.0) : ${mesure
          ? `la Sécurité sociale paie les forfaits et contrats du membre (${pctTexte(forf[m.id] / mm)} de son montant, Open DAMIR) et, sur ses actes, une part qui suit leur taux de remboursement mesuré dans Open DAMIR (${pctTexte(taux[m.id])} de la base de remboursement), ramené au champ de l’offreur par un coefficient commun à ses membres ; au total, ${pctTexte(s)} de son montant hors dépassements`
          : `la part de la Sécurité sociale dans le montant du membre hors dépassements est celle de l’offreur (${pctTexte(s)}), faute de mesure propre dans Open DAMIR`} ; complémentaires et ménages paient le reste, au prorata de leur financement de l’offreur hors dépassements. Les dépassements d’honoraires du membre (${pctTexte(dm / mm)} de son montant) sont partagés entre complémentaires (${pctTexte(sh.amc || 0)}) et ménages (${pctTexte(sh.menages || 0)}) ${partageMesure(parentId, annee) ? 'selon la part prise en charge par les complémentaires en ville, estimée d’après les comptes de la santé' : 'au prorata de leur financement de l’offreur'}. La somme des membres égale l’offreur, financeur par financeur.`,
      };
    }
    return r;
  }
  // taux de remboursement d'un membre (Open DAMIR), ou null
  const tauxRemboursement = (id, annee) => enregistrement(D.noeuds[id] && D.noeuds[id].remboursement, annee);
  // part des complémentaires dans les dépassements d'un offreur (ville), ou null
  const partageMesure = (offreur, annee) => enregistrement(D.depassements_complementaires && D.depassements_complementaires[offreur], annee);
  // partage des dépassements entre payeurs : mesuré, sinon au prorata de f
  function partageDepassements(offreur, annee, f) {
    const r = partageMesure(offreur, annee);
    if (r) return { amc: r.valeur, menages: 1 - r.valeur };
    const payeurs = PAYEURS_DEPASSEMENTS.reduce((x, c) => x + (f[c] || 0), 0);
    return Object.fromEntries(PAYEURS_DEPASSEMENTS.map(c => [c, payeurs ? (f[c] || 0) / payeurs : 0]));
  }
  const pctTexte = x => (100 * x).toFixed(1).replace('.', ',') + '\u00a0%';

  // Ventilation d'un membre (montant du membre par financeur détaillé : f).
  function ventilerMembre(id, annee, f) {
    const d = D.noeuds[id];
    const rp = d && enregistrement(d.parts, annee), rd = d && enregistrement(d.depassements, annee);
    const rc = d && d.cotisations && d.cotisations.par_annee[annee];
    if (!rp || !rd || !f) return null;
    const m = somme(f);
    // parts arrondies au millionième dans les données : ramenées à une somme de 1
    const tp = IDS.reduce((x, s) => x + rp.valeurs[s], 0);
    const montant = Object.fromEntries(IDS.map(s => [s, rp.valeurs[s] / tp * m]));
    let dep = Object.fromEntries(IDS.map(s => [s, rd.valeurs[s] * montant[s]]));
    const sh = partageDepassements(N.estMembre(id) ? N.membre(id).parent : id, annee, f);
    // dépassements au plus égaux à ce que paie chacun des deux payeurs (contrôle)
    const dTot = somme(dep);
    const plafond = Math.min(1, ...PAYEURS_DEPASSEMENTS.filter(c => sh[c] > 0).map(c => (f[c] || 0) / (sh[c] * dTot || 1e-300)));
    if (plafond < 1) dep = Object.fromEntries(IDS.map(s => [s, dep[s] * plafond]));
    const D2 = somme(dep);
    const cot = Math.min(rc ? rc.secteur_1 * m : 0, f[PAYEUR_COTISATIONS] || 0, Math.max(0, montant.s1 - dep.s1));
    const cotS = { s1: cot, s2o: 0, s2n: 0 };
    // base de chaque financeur : son financement, dépassements et cotisations retirés
    const base = {};
    for (const [c, v] of Object.entries(f)) {
      let b = v;
      if (PAYEURS_DEPASSEMENTS.includes(c)) b -= D2 * (sh[c] || 0);
      if (c === PAYEUR_COTISATIONS) b -= cot;
      base[c] = Math.max(0, b);
    }
    const tb = somme(base);
    const financement = {};
    for (const s of IDS) {
      const bs = Math.max(0, montant[s] - dep[s] - cotS[s]);
      financement[s] = Object.fromEntries(Object.keys(f).map(c => {
        let v = tb ? bs * base[c] / tb : 0;
        if (PAYEURS_DEPASSEMENTS.includes(c)) v += dep[s] * (sh[c] || 0);
        if (c === PAYEUR_COTISATIONS) v += cotS[s];
        return [c, v];
      }));
    }
    return {
      id, annee: +annee, montant, depassements: dep, cotisations: cotS, financement, plafond, ecartDepassements: dTot - D2,
      parts: { valeurs: rp.valeurs, prov: provenance(rp), methode: rp.methode, source: rp.source, reference: rp.reference },
      provDepassements: provenance(rd),
      // provenance des flux ventilés : parts et dépassements (estimés, datés)
      provFlux: combiner(provenance(rp), provenance(rd)),
    };
  }

  // Ventilation d'un bloc (membre, offreur, famille) pour une année, ou null.
  // { montant: { s: Md€ }, financement: { s: { financeur détaillé: Md€ } },
  //   depassements, cotisations, parts (membre seul), membres (offreur, famille) }
  const memo = new Map();
  function ventilation(id, annee) {
    const cle = id + '|' + annee;
    if (memo.has(cle)) return memo.get(cle);
    let r = null;
    if (FAMILLES.includes(id)) {
      const os = Object.keys(M.AGG_ACTEUR_MAP).filter(o => M.AGG_ACTEUR_MAP[o] === id);
      const vs = os.map(o => ventilation(o, annee));
      r = vs.every(Boolean) ? agreger(id, annee, vs) : null;
    } else if (OFFREURS.includes(id)) {
      const d = N.membresAnnee(id, annee);
      if (d) {
        const membres = [...d.membres, ...(d.autres ? [d.autres] : [])];
        const fp = offreurs[id].financement.par_annee[annee];
        const vs = membres.map(m => ventilerMembre(m.id, annee, financementMembre(m, fp)));
        r = vs.every(Boolean) ? agreger(id, annee, vs) : null;
      }
    } else if (N.estMembre(id) && ventilable(id)) {
      const p = N.membre(id).parent;
      const d = N.membresAnnee(p, annee);
      const m = d && [...d.membres, ...(d.autres ? [d.autres] : [])].find(x => x.id === id);
      r = m ? ventilerMembre(id, annee, financementMembre(m, offreurs[p].financement.par_annee[annee])) : null;
    }
    memo.set(cle, r);
    return r;
  }
  // financement d'un membre : propre (règle « postes ») ou part de l'offreur
  function financementMembre(m, fp) {
    if (m.financement) return m.financement;
    return Object.fromEntries(Object.entries(fp).map(([c, v]) => [c, v * m.k]));
  }
  function agreger(id, annee, vs) {
    const r = { id, annee: +annee, montant: {}, depassements: {}, cotisations: {}, financement: {}, membres: vs.map(v => v.id), plafond: Math.min(...vs.map(v => v.plafond)),
      ecartDepassements: vs.reduce((x, v) => x + v.ecartDepassements, 0), plafonnes: vs.flatMap(v => (v.plafonnes ? v.plafonnes : v.plafond < 1 ? [v.id] : [])) };
    for (const s of IDS) {
      r.montant[s] = vs.reduce((x, v) => x + v.montant[s], 0);
      r.depassements[s] = vs.reduce((x, v) => x + v.depassements[s], 0);
      r.cotisations[s] = vs.reduce((x, v) => x + v.cotisations[s], 0);
      r.financement[s] = {};
      for (const v of vs) for (const [c, x] of Object.entries(v.financement[s])) r.financement[s][c] = (r.financement[s][c] || 0) + x;
    }
    // statut des parts : le plus faible de ceux des membres
    const feuilles = vs.flatMap(v => (v.parts ? [v.parts] : v.feuilles || []));
    r.feuilles = feuilles;
    r.provParts = combiner(...feuilles.map(p => p.prov));
    r.provFlux = combiner(...vs.map(v => v.provFlux));
    return r;
  }
  const provDesParts = v => (v.parts ? v.parts.prov : v.provParts);

  // Remplace, dans un graphe construit par le modèle, chaque bloc ventilable
  // par ses trois bandes. Graphe modifié en place et renvoyé.
  function ventilerGraphe(graphe, annee) {
    const blocs = Object.values(graphe.nodes).filter(n => n.kind === 'acteur' && (ventilable(n.id) || FAMILLES.includes(n.id)));
    for (const P of blocs) {
      const v = ventilation(P.id, annee);
      if (!v) continue;
      const fTot = {};
      for (const s of IDS) for (const [c, x] of Object.entries(v.financement[s])) fTot[c] = (fTot[c] || 0) + x;
      const mTot = somme(v.montant);
      const composantes = id => { const f = M.FINANCEURS.find(x => x.id === id); return f ? f.composantes : [id]; };
      const partDe = (s, cs) => { const t = cs.reduce((x, c) => x + (fTot[c] || 0), 0); return t ? cs.reduce((x, c) => x + (v.financement[s][c] || 0), 0) / t : (mTot ? v.montant[s] / mTot : 0); };
      const entrants = graphe.links.filter(l => l.b === P.id), sortants = graphe.links.filter(l => l.a === P.id);
      const autres = graphe.links.filter(l => l.a !== P.id && l.b !== P.id);
      const nouveaux = [];
      const valeurs = Object.fromEntries(IDS.map(s => [s, 0]));
      const provParts = provDesParts(v);
      for (const l of entrants) {
        const src = graphe.nodes[l.a];
        for (const s of IDS) {
          let val, detail;
          if (src && src.kind === 'ecart') val = l.value * (mTot ? v.montant[s] / mTot : 0);
          else if (l.detail) {
            detail = Object.fromEntries(Object.entries(l.detail).map(([c, x]) => [c, x * partDe(s, [c])]));
            val = somme(detail);
          } else val = l.value * partDe(s, composantes(l.a));
          if (!(val > SEUIL_FLUX)) continue;
          valeurs[s] += val;
          const k = l.value ? val / l.value : 0;
          const lien = { ...l, b: idBande(P.id, s), value: val, prov: combiner(l.prov, provParts, v.provFlux) };
          if (detail) lien.detail = detail; else delete lien.detail;
          if (l.bas != null) { lien.bas = l.bas * k; lien.haut = l.haut * k; }
          nouveaux.push(lien);
        }
      }
      const vP = IDS.reduce((x, s) => x + valeurs[s], 0) || P.value;
      for (const l of sortants) for (const s of IDS) {
        const k = vP ? valeurs[s] / vP : 0;
        if (!(l.value * k > SEUIL_FLUX)) continue;
        const lien = { ...l, a: idBande(P.id, s), value: l.value * k, prov: combiner(l.prov, HYPOTHESE), profilParent: l.profilParent || P.id };
        if (l.bas != null) { lien.bas = l.bas * k; lien.haut = l.haut * k; }
        nouveaux.push(lien);
      }
      delete graphe.nodes[P.id];
      SECTEURS.forEach((sec, i) => {
        if (!(valeurs[sec.id] > SEUIL_FLUX)) return;
        const id = idBande(P.id, sec.id);
        graphe.nodes[id] = {
          ...P, id, label: `${P.label} — ${sec.libelle}`, court: sec.court, libelleBande: sec.libelle, courtBande: sec.court,
          libelleBloc: P.label, courtBloc: P.court || P.label,
          value: valeurs[sec.id], order: P.order + (i + 1) / 1000, secteurDe: P.id, secteur: sec.id, rangSecteur: i,
        };
        delete graphe.nodes[id].prov; delete graphe.nodes[id].fourchette;
      });
      graphe.links = [...autres, ...nouveaux];
    }
    graphe.secteurs = true;
    return graphe;
  }

  // Effectifs par secteur au 31 décembre (data.ameli), secteur 3 compris, ou null.
  function effectifs(id, annee) {
    const liste = (D.effectifs || {})[id];
    const r = enregistrement(liste, annee);
    return r ? { valeurs: r.valeurs, prov: provenance(r), reference: r.reference, note: r.note || null, source: r.source } : null;
  }
  // Bloc dont on lit les effectifs : la bande renvoie à son bloc
  const blocDe = id => (estBande(id) ? bande(id).base : id);
  // Montant des cabinets libéraux publié par la DREES pour un offreur, ou null.
  const cabinetsDrees = (id, annee) => { const r = (D.cabinets_drees || {})[id]; return r && r.annee === +annee ? { valeur: r.valeur, prov: provenance(r), reference: r.reference } : null; };

  return {
    SECTEURS, IDS, OFFREURS, FAMILLES, ZOOMS, idBande, bande, estBande, secteur, ventilable, zoomPossible, ventilation, ventilerGraphe, effectifs, blocDe, cabinetsDrees, financementsDesMembres,
    decoupable, estFeuille, parentParSecteur, cheminParSecteur, descendDe, libelleChemin, libelleComplet,
    provDesParts,
  };
}
