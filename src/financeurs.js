// Niveaux de détail de la colonne des financeurs (version 0.26.0).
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
const NB = '\u00a0';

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
  // Parent dans les données (nœud décomposé pour faire apparaître id), et
  // parent visible dans l'arborescence : un financeur détaillé dont le groupe
  // porte « masquer_parent » (la Sécurité sociale, version 0.29.0, quasi égale à
  // « Sécurité sociale, État et collectivités ») n'est pas un niveau : ses
  // composantes se rangent directement sous le financeur du diagramme.
  const parentDonnees = id => (NOEUDS[id] ? NOEUDS[id].parent : null);
  const transparent = id => !!(id && id in RACINE_DETAIL && GROUPES[id] && GROUPES[id].masquer_parent && RACINE_DETAIL[id] !== id);
  const parentDe = id => { const p = parentDonnees(id); return transparent(p) ? RACINE_DETAIL[p] : p; };
  // financeurs détaillés masqués d'un financeur du diagramme
  const transparentsDe = id => { const f = M.FINANCEURS.find(x => x.id === id); return f ? f.composantes.filter(transparent) : []; };
  const libelleDe = id => (NOEUDS[id] ? NOEUDS[id].libelle : LIBELLE[id] || id);
  // financeur détaillé (clé des données) dont relève le nœud
  const detailDe = id => { let x = id; while (NOEUDS[x]) x = NOEUDS[x].parent; return x in RACINE_DETAIL ? x : null; };
  // financeur du diagramme (colonne regroupée) dont relève un identifiant de financeur
  const racineDe = id => { if (M.FINANCEURS.some(f => f.id === id)) return id; const d = detailDe(id); return d ? RACINE_DETAIL[d] : null; };
  // ancêtres sous le financeur détaillé, du plus haut au plus bas (sans l'identifiant)
  const ancetres = id => { const r = []; for (let x = parentDonnees(id); x; x = parentDonnees(x)) r.unshift(x); return r; };

  // ---- Membres d'un nœud pour une année -------------------------------------
  const memo = new Map();
  function membresAnnee(id, annee) {
    annee = +annee;
    const cle = id + '|' + annee;
    if (!memo.has(cle)) memo.set(cle, calculerMembres(id, annee));
    return memo.get(cle);
  }

  // Clé d'un ensemble d'organismes pour l'année : somme de leurs parts
  // (organismes.json, part la plus récente reportée, signalée), ou, avec
  // « cle_mesure » (version 0.27.0), somme de clés de leur mesure de l'année
  // (colonne « PUMa » de la CCSS, par exemple ; clés propres à un organisme :
  // « cles_par_organisme »). null si l'un d'eux n'a pas de valeur.
  function cleOrganismes(ids, annee, cm) {
    if (!ids.length) return null;
    if (cm) {
      const xs = ids.map(id => {
        const o = orgs[id];
        const cles = (cm.cles_par_organisme && cm.cles_par_organisme[id]) || cm.cles;
        const mes = o && mesuresAnnee(o, annee).find(m => (!cm.objet || m.objet === cm.objet) && m.valeurs && cles.every(c => typeof m.valeurs[c] === 'number'));
        return mes ? { valeur: cles.reduce((t, c) => t + mes.valeurs[c], 0), mes } : null;
      });
      if (xs.some(x => !x)) return null;
      return {
        valeur: xs.reduce((t, x) => t + x.valeur, 0), prov: combiner(...xs.map(x => provenance(x.mes))),
        reportee: false, annees: [annee], sources: [...new Set(xs.map(x => x.mes.source))],
      };
    }
    const ps = ids.map(o => (orgs[o] ? partAnnee(orgs[o], annee) : null));
    if (ps.some(p => !p)) return null;
    return {
      valeur: ps.reduce((t, p) => t + p.valeur, 0),
      prov: combiner(...ps.map(p => ({ statut: p.statut, controle: p.date_controle || null })), ...(ps.some(p => p.reportee) ? [HYPOTHESE] : [])),
      reportee: ps.some(p => p.reportee), annees: [...new Set(ps.map(p => p.anneePart))],
      sources: [...new Set(ps.map(p => p.source))],
    };
  }

  // Montant lu dans une mesure d'organisme (spec : { organisme, mesure: { objet,
  // cles }, blocs? }), réparti entre les offreurs au prorata de leur montant
  // pour le nœud parentId : uniformément, ou bloc par bloc (« blocs » : clés
  // de la mesure et offreurs du bloc, « autres » pour le reste des offreurs).
  // { parOffreur, total, mes } ou null (mesure absente, ou montant supérieur au
  // parent pour un offreur).
  function repartirMesure(spec, parentId, annee) {
    const o = orgs[spec.organisme];
    const mes = o && mesuresAnnee(o, annee).find(m => m.objet === spec.mesure.objet);
    const vals = mes && mes.valeurs;
    const blocs = spec.blocs || [{ cles: spec.mesure.cles, offreurs: 'autres' }];
    if (!vals || !blocs.every(b => b.cles.every(c => typeof vals[c] === 'number'))) return null;
    const pris = new Set(blocs.filter(b => b.offreurs !== 'autres').flatMap(b => b.offreurs));
    const parOffreur = {};
    let total = 0;
    for (const b of blocs) {
      const ids = b.offreurs === 'autres' ? OFFREURS.map(x => x.id).filter(x => !pris.has(x)) : b.offreurs;
      const v = b.cles.reduce((t, c) => t + vals[c], 0);
      const base = ids.reduce((t, x) => t + montantOffreur(parentId, x, annee), 0);
      if (!(base > 0)) return null;
      for (const x of ids) {
        const m = v * montantOffreur(parentId, x, annee) / base;
        if (m > montantOffreur(parentId, x, annee) + SEUIL) return null;
        parOffreur[x] = m;
      }
      total += v;
    }
    return { parOffreur, total, mes, o };
  }
  const descBlocs = spec => (spec.blocs
    ? ` Répartition entre offreurs par bloc : ${spec.blocs.map(b => `${b.libelle}${NB}: ${b.offreurs === 'autres' ? 'les autres offreurs' : b.offreurs.length + ' offreurs'}`).join(' ; ')}, au prorata de leur financement par «${NB}${libelleDe(spec.parent)}${NB}» à l’intérieur de chaque bloc.`
    : ' Répartition uniforme entre offreurs, au prorata de leur financement par ce financeur.');

  function calculerMembres(id, annee) {
    const g = GROUPES[id];
    if (!g || !g.membres.length) return null;
    const liste = [];
    if (g.regle === 'parts') {
      const cm = g.cle_mesure || null;
      const den = g.denominateur && g.denominateur.length ? cleOrganismes(g.denominateur, annee, cm) : null;
      if (g.denominateur && g.denominateur.length && !(den && den.valeur > 0)) return null;
      // montant pris avant la clé (AT-MP du régime général) : versé à un membre
      const hors = g.hors ? repartirMesure({ ...g.hors, parent: id }, id, annee) : null;
      if (g.hors && !hors) return null;
      for (const m of g.membres) {
        const p = cleOrganismes(m.organismes || [], annee, cm);
        if (!p) continue;
        const k = den ? p.valeur / den.valeur : p.valeur;
        if (!(k > 0) && !(hors && g.hors.membre === m.id)) continue;
        const prov = combiner(p.prov, den && den.prov, ...(g.meme_champ ? [] : [HYPOTHESE]));
        const champ = cm ? cm.libelle : orgs[(m.organismes || [])[0]] && orgs[m.organismes[0]].champ_court;
        const x = {
          id: m.id, k, prov, regle: 'parts',
          methode: `Part de «${NB}${m.libelle}${NB}» dans ${g.denominateur ? 'les organismes du groupe' : `«${NB}${libelleDe(id)}${NB}»`} (${champ || 'champ de la source'}, ${p.annees.join(', ')}${p.reportee ? ', année la plus récente disponible' : ''})${NB}: ${pctFr(k)}, appliquée au financement de chaque offreur par «${NB}${libelleDe(id)}${NB}»${hors ? `, hors ${g.hors.libelle}` : ''}.${hors && g.hors.membre === m.id ? ` S’y ajoutent ${g.hors.libelle} (compte de la ${hors.o.court}, ${annee}), entièrement rattachés à ce régime.` : ''}${g.exclus ? ` Lignes écartées du dénominateur${NB}: ${g.exclus.motif}.` : ''} ${g.hypothese || `Hypothèse${NB}: la structure observée dans le champ de la source vaut pour la CSBM.`}`,
          sources: [...new Set([...p.sources, ...(den ? den.sources : []), ...(hors && g.hors.membre === m.id ? [hors.mes.source] : [])])],
        };
        if (hors) {
          x.parOffreur = Object.fromEntries(OFFREURS.map(o => [o.id, k * (montantOffreur(id, o.id, annee) - (hors.parOffreur[o.id] || 0)) + (g.hors.membre === m.id ? hors.parOffreur[o.id] || 0 : 0)]));
          if (g.hors.membre === m.id) x.prov = combiner(x.prov, provenance(hors.mes));
        }
        liste.push(x);
      }
    } else if (g.regle === 'montant') {
      const total = montantAnnee(id, annee);
      for (const m of g.membres) {
        const r = total > 0 ? repartirMesure({ ...m, parent: id }, id, annee) : null;
        if (!r || !(r.total > 0)) continue;
        const k = r.total / total;
        const x = {
          id: m.id, prov: combiner(provenance(r.mes), HYPOTHESE), regle: 'montant',
          methode: `Montant de la source (${r.o.champ_court || 'champ de la source'}, ${annee}) rapporté au financement de la CSBM par «${NB}${libelleDe(id)}${NB}»${NB}: ${pctFr(k)}.${descBlocs({ ...m, parent: id })} ${m.hypothese || g.hypothese || ''}`.trim(),
          sources: [...new Set([r.mes.source, 'drees_cns'])],
        };
        if (m.blocs) x.parOffreur = r.parOffreur; else x.k = k;
        // « ancre » : le nœud porte le statut du montant lu (sa somme est ce montant)
        if (m.ancre) x.provNoeud = provenance(r.mes);
        liste.push(x);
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
    // reste : uniforme si toutes les composantes le sont, sinon offreur par offreur
    const rid = g.reste ? g.reste.id : PREFIXE_AUTRES_FINANCEUR + id;
    let reste = null;
    if (liste.some(m => m.parOffreur)) {
      const par = {};
      let max = 0;
      for (const o of OFFREURS) {
        const v = montantOffreur(id, o.id, annee) - liste.reduce((t, m) => t + (m.parOffreur ? m.parOffreur[o.id] || 0 : m.k * montantOffreur(id, o.id, annee)), 0);
        if (v < -SEUIL) throw new Error(`${id} ${annee} : les membres dépassent le parent pour ${o.id}`);
        par[o.id] = Math.max(0, v); max = Math.max(max, v);
      }
      if (max > SEUIL) reste = { id: rid, parOffreur: par };
    } else {
      const k = 1 - liste.reduce((t, m) => t + m.k, 0);
      if (k < -SEUIL) throw new Error(`${id} ${annee} : les membres dépassent le parent (${pctFr(-k)})`);
      if (k > SEUIL) reste = { id: rid, k };
    }
    if (reste) {
      Object.assign(reste, {
        regle: g.regle, prov: combiner(...liste.map(m => m.prov)), reste: true,
        methode: `Par différence${NB}: «${NB}${libelleDe(id)}${NB}» moins ${liste.length > 1 ? 'ses composantes détaillées' : `«${NB}${libelleDe(liste[0].id)}${NB}»`}, offreur par offreur.`,
        sources: [...new Set([...liste.flatMap(m => m.sources), ...((g.reste && g.reste.sources) || [])])],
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

  // Niveau d'un identifiant de financeur : 0 pour un financeur du diagramme
  // (et un financeur détaillé masqué), 1 pour un financeur détaillé (État),
  // puis un de plus par groupe (groupes de régimes et familles de
  // complémentaires au niveau 1).
  const estRacine = id => M.FINANCEURS.some(f => f.id === id);
  const niveauDe = id => (estRacine(id) || transparent(id) ? 0 : id in RACINE_DETAIL ? 1 : NOEUDS[id] ? niveauDe(NOEUDS[id].parent) + 1 : null);
  // Noms des niveaux qui ont des données pour l'année (fenêtre « i »).
  function nomsNiveaux(annee) {
    const noms = [['financeur']];
    const ajouter = (n, nom) => (noms[n] = noms[n] || []).push(nom);
    // niveau 1, dans l'ordre des financeurs : composantes affichées ou groupes
    for (const f of M.FINANCEURS) for (const c of f.composantes) {
      if (GROUPES[c] && membresAnnee(c, annee) && (transparent(c) || c === f.id)) ajouter(1, GROUPES[c].niveau || GROUPES[c].libelle);
      else if (f.composantes.length > 1 && !transparent(c)) ajouter(1, LIBELLE[c]);
    }
    for (const [id, g] of Object.entries(GROUPES)) {
      const n = niveauDe(id) + 1;
      if (n > 1 && membresAnnee(id, annee)) ajouter(n, g.niveau || g.libelle);
    }
    const liste = l => { const u = [...new Set(l)]; return u.length > 1 ? u.slice(0, -1).join(', ') + ' ou ' + u[u.length - 1] : u[0]; };
    return noms.filter(l => l && l.length).map(liste);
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
        ...(m.provNoeud ? { prov: m.provNoeud } : {}),
      };
    });
    graphe.links = [...autres, ...nouveaux];
    return true;
  }

  // Décompose, dans un graphe CSBM, les ancêtres de cible (pour qu'elle y
  // figure) puis cible elle-même si elle a des composantes cette année.
  // Un financeur du diagramme (zoom sur la Sécurité sociale, État et
  // collectivités) : ses financeurs détaillés masqués sont décomposés.
  function detaillerGraphe(graphe, cible, annee) {
    const chaine = estRacine(cible) ? [...transparentsDe(cible), ...(GROUPES[cible] ? [cible] : [])] : [...ancetres(cible).filter(x => !(x in RACINE_DETAIL) || graphe.nodes[x]), cible];
    for (const id of chaine) if (graphe.nodes[id]) decomposer(graphe, id, annee);
    graphe.detailFinanceur = graphe.detailFinanceur ? [].concat(graphe.detailFinanceur, cible) : cible;
    return graphe;
  }

  // Financeurs du diagramme décomposés dans la vue détaillée des financeurs
  // (« Affichage > Détails », version 0.31.2) : ceux dont un financeur détaillé
  // est masqué (Sécurité sociale, État et collectivités : ses régimes) ou qui
  // ont des composantes (organismes complémentaires : leurs familles). La vue
  // détaillée montre ainsi les niveaux qu'affichent les zooms.
  const racinesDetaillees = () => M.FINANCEURS.map(f => f.id).filter(id => transparentsDe(id).length || aEnfants(id));
  // Composante affichée dans la vue détaillée (régime, famille de complémentaires)
  const dansVueDetaillee = id => estNoeud(id) && niveauDe(id) === 1 && racinesDetaillees().includes(racineDe(id));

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
      id, libelle: n.libelle, parent: parentDe(id), libelleParent: libelleDe(parentDe(id)), reste: n.reste,
      description: src.description || null, decoupage: n.groupe.libelle,
      methode: m ? m.methode : null, reference: m ? m.reference || null : null, sources: m ? m.sources : [],
      organisme: organisme && orgs[organisme] ? { id: organisme, libelle: orgs[organisme].libelle } : null,
      organismes: (src.organismes || []).filter(o => orgs[o]).map(o => ({ id: o, libelle: orgs[o].libelle, court: orgs[o].court })),
      valeur: m ? montantAnnee(id, annee) : null, prov: m ? m.prov : null,
    };
  }

  // Membres du groupe de id sans bloc pour l'année (version 0.40.0 : régimes dont
  // la part financée est nulle), si le groupe porte « sans_bloc » (leur motif).
  function sansBloc(id, annee) {
    const g = GROUPES[id];
    if (!g || !g.sans_bloc) return null;
    const d = membresAnnee(id, annee);
    const presents = new Set(d ? d.membres.map(m => m.id) : []);
    const absents = g.membres.filter(m => !presents.has(m.id)).map(m => m.libelle);
    return absents.length ? { motif: g.sans_bloc, libelles: absents } : null;
  }

  // Nœud de financeur qui reprend un organisme (lien de la fiche de l'organisme).
  const noeudDeLOrganisme = o => {
    const n = Object.values(NOEUDS).find(x => x.donnees.organisme === o || (x.donnees.organismes && x.donnees.organismes.length === 1 && x.donnees.organismes[0] === o));
    return n ? n.id : null;
  };

  // Groupes en attente de données (fenêtre « i » et documentation).
  const attendus = () => Object.entries(GROUPES).filter(([id]) => !AENFANTS[id] && (estNoeud(id) || id in RACINE_DETAIL)).map(([id, g]) => ({ id, libelle: libelleDe(id), attendus: g.attendus || null }));

  return {
    GROUPES, NOEUDS, estNoeud, noeud, parentDe, parentDonnees, transparent, transparentsDe, libelleDe, niveauDe, detailDe, racineDe, ancetres, aEnfants,
    membresAnnee, montantOffreur, montantAnnee, sansBloc, nomsNiveaux, detaillerGraphe, racinesDetaillees, dansVueDetaillee, exigeDetailFin, info, noeudDeLOrganisme, attendus, lier,
  };
}
