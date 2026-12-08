// Niveaux de détail de la colonne des financeurs (version 0.25.0).
//
// Sous les financeurs détaillés (Sécurité sociale, État et collectivités,
// organismes complémentaires), chaque niveau répartit son parent offreur par
// offreur, à CSBM constante : la somme des composantes d'un financeur égale,
// pour chaque offreur, le financement de cet offreur par ce financeur. Les
// niveaux sont décrits par les données (consommation.json, detail_financeurs) :
// un groupe { financeur (parent), libelle, niveau, regle, membres, reste? }.
// Trois règles :
//   - « postes » : chaque membre a son financement par offreur et par année
//     (Md€), dérivé des comptes de la santé par outils/importer-drees.mjs
//     (familles d'organismes complémentaires) ;
//   - « parts » : la part d'un membre est la somme des parts de ses organismes
//     (data/organismes.json) rapportée à celle des organismes du
//     dénominateur ; elle s'applique uniformément au montant du parent pour
//     chaque offreur (hypothèse : même structure de dépense ; statut estimé,
//     sauf « meme_champ ») ;
//   - « montant » : le montant d'un membre est lu dans une mesure d'un
//     organisme (crédits exécutés de l'AME) et rapporté au montant du parent
//     dans la CSBM ; la part obtenue s'applique à chaque offreur (estimé).
// Le reste (parent moins ses membres) forme un nœud « reste » du groupe, ou
// « Autres ». Un groupe sans membre doté de données pour l'année n'est pas
// affiché : son parent reste entier (aucun chiffre n'est inventé ; « attendus »
// dit ce qui manque).
//
// Les composantes d'un financeur prennent sa couleur, en nuances. Elles
// n'existent que dans la CSBM, dans le zoom de leur parent.
//
// Sans dépendance au navigateur.

import { provenance, combiner, HYPOTHESE } from './statut.js';
import { partAnnee, mesuresAnnee } from './organismes.js';
import { nuancer } from './interface/couleurs.js';

export const PREFIXE_AUTRES_FINANCEUR = 'autres.';
const SEUIL = 1e-6;
const SEUIL_FLUX = 1e-9;
const pctFr = k => (100 * k).toFixed(1).replace('.', ',') + ' %';

// M : FINANCEURS, FIN_DETAIL, AGG_ACTEUR_MAP, ANNEES.
export function creerNiveauxFinanceurs(donnees, M) {
  const C = donnees.consommation, O = donnees.organismes;
  const orgs = O ? Object.fromEntries(O.organismes.map(o => [o.id, o])) : {};
  const OFFREURS = C.offreurs;
  const IDS_OFFREURS = new Set(OFFREURS.map(o => o.id));
  // financeurs détaillés des données (clés du financement des offreurs) et leur racine
  const RACINE_DETAIL = {};
  for (const f of M.FINANCEURS) for (const c of f.composantes) RACINE_DETAIL[c] = f.id;
  const COULEUR = {};
  for (const f of M.FINANCEURS) COULEUR[f.id] = f.color;
  for (const f of M.FIN_DETAIL) COULEUR[f.id] = f.color;
  const LIBELLE = {};
  for (const f of [...M.FINANCEURS, ...M.FIN_DETAIL]) LIBELLE[f.id] = f.label;

  // Groupes et nœuds, dans l'ordre des données : le parent d'un groupe est un
  // financeur détaillé ou un nœud d'un groupe qui le précède.
  const GROUPES = {}, NOEUDS = {};
  for (const g of C.detail_financeurs || []) {
    if (!(g.financeur in RACINE_DETAIL) && !NOEUDS[g.financeur]) throw new Error(`detail_financeurs : parent inconnu ${g.financeur}`);
    if (GROUPES[g.financeur]) throw new Error(`detail_financeurs : ${g.financeur} a deux groupes`);
    GROUPES[g.financeur] = g;
    const profondeur = NOEUDS[g.financeur] ? NOEUDS[g.financeur].profondeur + 1 : 1;
    const reste = g.reste || { id: PREFIXE_AUTRES_FINANCEUR + g.financeur, libelle: 'Autres', court: 'Autres' };
    for (const m of [...g.membres, { ...reste, reste: true }]) {
      if (NOEUDS[m.id] || RACINE_DETAIL[m.id] || IDS_OFFREURS.has(m.id)) throw new Error(`detail_financeurs : identifiant en double ${m.id}`);
      NOEUDS[m.id] = { id: m.id, libelle: m.libelle, court: m.court || m.libelle, parent: g.financeur, profondeur, reste: !!m.reste, donnees: m, groupe: g };
    }
  }
  const estNoeud = id => !!(id && NOEUDS[id]);
  const noeud = id => NOEUDS[id] || null;
  const parentDe = id => (NOEUDS[id] ? NOEUDS[id].parent : null);
  const libelleDe = id => (NOEUDS[id] ? NOEUDS[id].libelle : LIBELLE[id] || id);
  // financeur détaillé (clé des données) dont relève le nœud
  const detailDe = id => { let x = id; while (NOEUDS[x]) x = NOEUDS[x].parent; return x in RACINE_DETAIL ? x : null; };
  // financeur du diagramme (colonne regroupée) dont relève un identifiant de financeur
  const racineDe = id => { if (M.FINANCEURS.some(f => f.id === id)) return id; const d = detailDe(id); return d ? RACINE_DETAIL[d] : null; };
  // ancêtres sous le financeur détaillé, du plus haut au plus bas (sans l'identifiant)
  const ancetres = id => { const r = []; for (let x = parentDe(id); x; x = parentDe(x)) r.unshift(x); return r; };

  // ---- Membres d'un nœud pour une année -------------------------------------
  const memo = new Map();
  function membresAnnee(id, annee) {
    annee = +annee;
    const cle = id + '|' + annee;
    if (!memo.has(cle)) memo.set(cle, calculerMembres(id, annee));
    return memo.get(cle);
  }

  function partsOrganismes(ids, annee) {
    const ps = ids.map(o => (orgs[o] ? partAnnee(orgs[o], annee) : null));
    if (!ps.length || ps.some(p => !p)) return null;
    return {
      valeur: ps.reduce((s, p) => s + p.valeur, 0),
      prov: combiner(...ps.map(p => ({ statut: p.statut, controle: p.date_controle || null })), ...(ps.some(p => p.reportee) ? [HYPOTHESE] : [])),
      reportee: ps.some(p => p.reportee), annees: [...new Set(ps.map(p => p.anneePart))],
      sources: [...new Set(ps.map(p => p.source))],
    };
  }

  function calculerMembres(id, annee) {
    const g = GROUPES[id];
    if (!g || !g.membres.length) return null;
    const liste = [];
    if (g.regle === 'parts') {
      const den = g.denominateur && g.denominateur.length ? partsOrganismes(g.denominateur, annee) : null;
      if (g.denominateur && g.denominateur.length && !(den && den.valeur > 0)) return null;
      for (const m of g.membres) {
        const p = partsOrganismes(m.organismes || [], annee);
        if (!p) continue;
        const k = den ? p.valeur / den.valeur : p.valeur;
        const prov = combiner(p.prov, den && den.prov, ...(g.meme_champ ? [] : [HYPOTHESE]));
        const champ = orgs[(m.organismes || [])[0]] && orgs[m.organismes[0]].champ_court;
        liste.push({
          id: m.id, k, prov, regle: 'parts',
          methode: `Part de « ${m.libelle} » dans ${g.denominateur ? 'les organismes du groupe' : 'son parent'} (${champ || 'champ de la source'}, ${p.annees.join(', ')}${p.reportee ? ', année la plus récente disponible' : ''}) : ${pctFr(k)}, appliquée au financement de chaque offreur par « ${libelleDe(id)} ».${g.exclus ? ` Lignes écartées du dénominateur : ${g.exclus.motif}.` : ''} ${g.hypothese || 'Hypothèse : la structure observée dans le champ de la source vaut pour la CSBM.'}`,
          sources: [...new Set([...p.sources, ...(den ? den.sources : [])])],
        });
      }
    } else if (g.regle === 'montant') {
      const total = montantAnnee(id, annee);
      for (const m of g.membres) {
        const o = orgs[m.organisme];
        const mes = o && mesuresAnnee(o, annee).find(x => x.objet === m.mesure.objet);
        const vals = mes && mes.valeurs;
        if (!vals || !m.mesure.cles.every(c => typeof vals[c] === 'number') || !(total > 0)) continue;
        const v = m.mesure.cles.reduce((s, c) => s + vals[c], 0);
        const k = v / total;
        liste.push({
          id: m.id, k, prov: combiner(provenance(mes), HYPOTHESE), regle: 'montant',
          methode: `Montant de la source (${o.champ_court || 'champ de la source'}, ${annee}) rapporté au financement de la CSBM par « ${libelleDe(id)} » : ${pctFr(k)}, appliquée au financement de chaque offreur par ce financeur. ${g.hypothese || ''}`.trim(),
          sources: [mes.source, 'drees_cns'],
        });
      }
    } else if (g.regle === 'postes') {
      for (const m of g.membres) {
        const f = m.financement && m.financement.par_annee[annee];
        if (!f) continue;
        liste.push({
          id: m.id, parOffreur: f, prov: provenance(m.financement), regle: 'postes',
          methode: m.financement.methode, reference: m.financement.reference, sources: [m.financement.source],
        });
      }
    } else throw new Error(`detail_financeurs : règle inconnue ${g.regle}`);
    if (!liste.length) return null;
    // reste : uniforme (parts, montant) ou offreur par offreur (postes)
    const rid = g.reste ? g.reste.id : PREFIXE_AUTRES_FINANCEUR + id;
    let reste = null;
    if (g.regle === 'postes') {
      const par = {};
      let max = 0;
      for (const o of OFFREURS) {
        const v = montantOffreur(id, o.id, annee) - liste.reduce((s, m) => s + (m.parOffreur[o.id] || 0), 0);
        if (v < -SEUIL) throw new Error(`${id} ${annee} : les membres dépassent le parent pour ${o.id}`);
        par[o.id] = Math.max(0, v); max = Math.max(max, v);
      }
      if (max > SEUIL) reste = { id: rid, parOffreur: par };
    } else {
      const k = 1 - liste.reduce((s, m) => s + m.k, 0);
      if (k < -SEUIL) throw new Error(`${id} ${annee} : les membres dépassent le parent (${pctFr(-k)})`);
      if (k > SEUIL) reste = { id: rid, k };
    }
    if (reste) {
      Object.assign(reste, {
        regle: g.regle, prov: combiner(...liste.map(m => m.prov)), reste: true,
        methode: `Par différence : « ${libelleDe(id)} » moins ${liste.length > 1 ? 'ses composantes détaillées' : `« ${libelleDe(liste[0].id)} »`}, offreur par offreur.`,
        sources: [...new Set(liste.flatMap(m => m.sources))],
      });
    }
    const tous = [...liste, ...(reste ? [reste] : [])].map(m => ({ ...m, libelle: NOEUDS[m.id].libelle, court: NOEUDS[m.id].court }));
    return { parent: id, annee, groupe: g, membres: tous.filter(m => !m.reste), reste: tous.find(m => m.reste) || null, tous };
  }

  // Montant du nœud id pour l'offreur o (Md€), CSBM.
  function montantOffreur(id, o, annee) {
    annee = +annee;
    if (id in RACINE_DETAIL) {
      const off = OFFREURS.find(x => x.id === o);
      const f = off && off.financement.par_annee[annee];
      return (f && f[id]) || 0;
    }
    const n = NOEUDS[id];
    if (!n) return 0;
    const d = membresAnnee(n.parent, annee);
    const m = d && d.tous.find(x => x.id === id);
    if (!m) return 0;
    if (m.parOffreur) return m.parOffreur[o] || 0;
    return m.k * montantOffreur(n.parent, o, annee);
  }
  // Montant du nœud dans la CSBM de l'année (Md€).
  const montantAnnee = (id, annee) => OFFREURS.reduce((s, o) => s + montantOffreur(id, o.id, annee), 0);

  // Le nœud a-t-il des composantes, pour au moins une année ?
  const AENFANTS = {};
  for (const id of Object.keys(GROUPES)) AENFANTS[id] = (M.ANNEES || []).some(a => !!membresAnnee(id, a));
  const aEnfants = id => !!AENFANTS[id];

  // Niveau d'un identifiant de financeur : 0 pour un financeur du diagramme,
  // 1 pour un financeur détaillé (Sécurité sociale, État), puis un de plus par
  // groupe (les familles de complémentaires sont donc au niveau 1).
  const niveauDe = id => (M.FINANCEURS.some(f => f.id === id) ? 0 : id in RACINE_DETAIL ? 1 : NOEUDS[id] ? niveauDe(NOEUDS[id].parent) + 1 : null);
  // Noms des niveaux qui ont des données pour l'année (fenêtre « i »).
  function nomsNiveaux(annee) {
    const noms = [['financeur'], M.FINANCEURS.some(f => f.composantes.length > 1) ? ['composante'] : []];
    for (const [id, g] of Object.entries(GROUPES)) {
      if (!membresAnnee(id, annee)) continue;
      const n = niveauDe(id) + 1;
      (noms[n] = noms[n] || []).push(g.niveau || g.libelle);
    }
    return noms.filter(l => l && l.length).map(l => [...new Set(l)].join(' ou '));
  }

  // ---- Graphe ------------------------------------------------------------------
  // Offreurs sous-jacents à une cible de flux de financement : offreur, famille,
  // membre de niveau 2 (son offreur), mode de rémunération (son offreur).
  let resoudre = () => null;
  const lier = fn => { resoudre = fn; };
  function offreursSous(b) {
    if (IDS_OFFREURS.has(b)) return [b];
    const fam = Object.keys(M.AGG_ACTEUR_MAP).filter(id => M.AGG_ACTEUR_MAP[id] === b);
    if (fam.length) return fam;
    const r = resoudre(b);
    return r && IDS_OFFREURS.has(r) ? [r] : null;
  }

  // Remplace le nœud id par ses composantes (et son reste) ; renvoie vrai si fait.
  function decomposer(graphe, id, annee) {
    const P = graphe.nodes[id];
    const d = P && membresAnnee(id, annee);
    if (!d) return false;
    const noeuds = d.tous;
    const sortants = graphe.links.filter(l => l.a === id);
    const autres = graphe.links.filter(l => l.a !== id && l.b !== id);
    const nouveaux = [], valeurs = Object.fromEntries(noeuds.map(n => [n.id, 0]));
    const totalP = montantAnnee(id, annee);
    for (const l of sortants) {
      const os = offreursSous(l.b);
      const base = os ? os.reduce((s, o) => s + montantOffreur(id, o, annee), 0) : 0;
      for (const m of noeuds) {
        let k;
        if (os && base > 0) k = os.reduce((s, o) => s + montantOffreur(m.id, o, annee), 0) / base;
        else k = totalP > 0 ? montantAnnee(m.id, annee) / totalP : 0;
        const v = l.value * k;
        if (!(v > SEUIL_FLUX)) continue;
        valeurs[m.id] += v;
        const lien = { ...l, a: m.id, value: v, financeur: m.id, prov: combiner(l.prov, m.prov) };
        delete lien.detail;
        if (l.bas != null) { lien.bas = l.bas * k; lien.haut = l.haut * k; }
        nouveaux.push(lien);
      }
    }
    delete graphe.nodes[id];
    const prof = NOEUDS[noeuds[0].id].profondeur;
    const pas = Math.pow(100, -prof);
    const couleurParent = P.color || COULEUR[id] || COULEUR[racineDe(id)] || '#888';
    const presents = noeuds.filter(m => valeurs[m.id] > SEUIL_FLUX);
    presents.forEach((m, i) => {
      const amt = presents.length > 1 ? -0.16 + 0.38 * (i / (presents.length - 1)) : 0;
      graphe.nodes[m.id] = {
        id: m.id, label: m.libelle, court: m.court, kind: 'financeur', col: P.col, finId: m.id,
        value: valeurs[m.id], order: P.order + (i + 1) * pas, color: nuancer(couleurParent, amt),
        membreDeFinanceur: id, racine: racineDe(id), niveauFinanceur: prof, regle: m.regle, ...(m.reste ? { autres: true } : {}),
        // familles de complémentaires : montant publié (somme de tous les offreurs)
        ...(m.regle === 'postes' && !m.reste ? { prov: m.prov } : {}),
      };
    });
    graphe.links = [...autres, ...nouveaux];
    return true;
  }

  // Décompose, dans un graphe CSBM, les ancêtres de cible (pour qu'elle y
  // figure) puis cible elle-même si elle a des composantes cette année.
  function detaillerGraphe(graphe, cible, annee) {
    const chaine = [...ancetres(cible).filter(x => !(x in RACINE_DETAIL) || graphe.nodes[x]), cible];
    for (const id of chaine) if (graphe.nodes[id]) decomposer(graphe, id, annee);
    graphe.detailFinanceur = cible;
    return graphe;
  }

  // Le nœud cible (ou ses ancêtres) exige-t-il la vue détaillée des financeurs
  // (Sécurité sociale, État) ?
  const exigeDetailFin = id => {
    const d = detailDe(id);
    return !!d && M.FINANCEURS.some(f => f.id === RACINE_DETAIL[d] && f.composantes.length > 1);
  };

  // Informations d'un nœud pour une année (fiche) : { libelle, parent, description,
  // methode, sources, organisme (fiche de rattachement), valeur, prov }.
  function info(id, annee) {
    const n = NOEUDS[id];
    if (!n) return null;
    const d = membresAnnee(n.parent, annee);
    const m = d && d.tous.find(x => x.id === id);
    const src = n.donnees;
    const organisme = src.organisme || (src.organismes && src.organismes.length === 1 ? src.organismes[0] : null);
    return {
      id, libelle: n.libelle, parent: n.parent, libelleParent: libelleDe(n.parent), reste: n.reste,
      description: src.description || null, decoupage: n.groupe.libelle,
      methode: m ? m.methode : null, reference: m ? m.reference || null : null, sources: m ? m.sources : [],
      organisme: organisme && orgs[organisme] ? { id: organisme, libelle: orgs[organisme].libelle } : null,
      organismes: (src.organismes || []).filter(o => orgs[o]).map(o => ({ id: o, libelle: orgs[o].libelle, court: orgs[o].court })),
      valeur: m ? montantAnnee(id, annee) : null, prov: m ? m.prov : null,
    };
  }

  // Nœud de financeur qui reprend un organisme (lien de la fiche de l'organisme).
  const noeudDeLOrganisme = o => {
    const n = Object.values(NOEUDS).find(x => x.donnees.organisme === o || (x.donnees.organismes && x.donnees.organismes.length === 1 && x.donnees.organismes[0] === o));
    return n ? n.id : null;
  };

  // Groupes en attente de données (fenêtre « i » et documentation).
  const attendus = () => Object.entries(GROUPES).filter(([id]) => !AENFANTS[id] && (estNoeud(id) || id in RACINE_DETAIL)).map(([id, g]) => ({ id, libelle: libelleDe(id), attendus: g.attendus || null }));

  return {
    GROUPES, NOEUDS, estNoeud, noeud, parentDe, libelleDe, niveauDe, detailDe, racineDe, ancetres, aEnfants,
    membresAnnee, montantOffreur, montantAnnee, nomsNiveaux, detaillerGraphe, exigeDetailFin, info, noeudDeLOrganisme, attendus, lier,
  };
}
