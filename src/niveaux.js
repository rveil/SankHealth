// Trois niveaux de détail de la colonne des offreurs de soins.
//
//   niveau 0 — familles : regroupements de consommation.json (vue par défaut) ;
//   niveau 1 — types d'organismes et professions : offreurs de consommation.json
//              (réglage « Détails › Offreurs de soins ») ;
//   niveau 2 — organismes et professions fines : membres d'un offreur
//              (consommation.json, detail_offreurs), proposés seulement dans la
//              vue isolée de cet offreur (« Détailler »).
//
// Un membre se rattache à son offreur par l'une de deux règles :
//   - « postes » : sous-postes des comptes de la santé de la DREES ; son
//     financement, par année et par financeur détaillé, est dérivé par
//     outils/importer-drees.mjs (champ « financement ») ;
//   - « parts » : organisme de data/organismes.json ; sa part dans son champ
//     d'origine (parts), rapportée à celle du dénominateur (organismes dont les
//     parts couvrent l'offreur dans le même champ), est appliquée au montant de
//     l'offreur. Une part tirée d'un autre champ que la CSBM rend le montant
//     estimé (règle de src/organismes.js), sauf « meme_champ » (le montant du
//     membre est alors observé dans le champ de l'offreur ; la répartition par
//     financeur de ses flux reste supposée celle de l'offreur : flux estimés).
//     Une part marquée « meme_champ: false » (autre source pour certaines
//     années, par exemple les généralistes MEP avant 2024) échappe à « meme_champ ».
//   - « montants » (IPA libérales) : financement du membre
//     donné directement, par année et par financeur détaillé (montants mesurés
//     hors des comptes de la santé, écrits par un script d'import, par exemple
//     outils/importer-ipa.mjs) ; lu comme la règle « postes ».
// Le reste (offreur moins la somme de ses membres) va à un nœud « Autres ». Au
// plus MAX_NOEUDS nœuds, « Autres » compris : au-delà, les plus petits membres
// rejoignent « Autres ». Les flux sortants d'un membre suivent le profil
// d'emploi de son offreur : hypothèse, signalée (statut estimé).
//
// Le module donne aussi la hiérarchie de chaque colonne (fil d'Ariane :
// financeur « secu » → financeurs détaillés ; famille d'offreurs → types →
// membres ; famille de destinations → destinations) et le détail d'un nœud de
// la colonne des offreurs (commande « Détailler » de la vue isolée).
//
// Sans dépendance au navigateur.

import { provenance, combiner, HYPOTHESE } from './statut.js';
import { partAnnee } from './organismes.js';

export const PREFIXE_AUTRES = 'autres.';
export const MAX_NOEUDS = 12;
// part d'offreur sous laquelle il n'y a pas de reste (« Autres ») ; montant
// (Md€) sous lequel un flux est un résidu de calcul
const SEUIL = 1e-6;
const SEUIL_FLUX = 1e-9;

// règles dont le financement des membres est donné directement (par financeur)
const REGLES_DIRECTES = ['postes', 'montants'];
const direct = g => REGLES_DIRECTES.includes(g.regle);

const somme = (o, cles) => (cles || Object.keys(o || {})).reduce((s, k) => s + ((o && o[k]) || 0), 0);

// M : nomenclatures du modèle (FINANCEURS, FIN_DETAIL, AGG_ACTEURS, AGG_ACTEUR_MAP,
// ACTEURS, DESTINATIONS, AGG_DEST, AGG_DEST_MAP).
export function creerNiveaux(donnees, M) {
  const C = donnees.consommation;
  const O = donnees.organismes;
  const orgs = O ? Object.fromEntries(O.organismes.map(o => [o.id, o])) : {};
  const offreurs = Object.fromEntries(C.offreurs.map(o => [o.id, o]));

  // Groupes de niveau 2, par offreur présent dans les données.
  const GROUPES = {};
  const MEMBRES = {};
  for (const g of C.detail_offreurs || []) {
    if (!offreurs[g.offreur]) continue;
    GROUPES[g.offreur] = g;
    for (const m of g.membres) MEMBRES[m.id] = { ...m, parent: g.offreur };
    MEMBRES[PREFIXE_AUTRES + g.offreur] = { id: PREFIXE_AUTRES + g.offreur, libelle: g.libelle_autres || 'Autres', court: g.court_autres || 'Autres', parent: g.offreur, autres: true };
  }
  const ANCIENS = Object.fromEntries((C.anciens_offreurs || []).map(a => [a.id, a]));

  const estMembre = id => !!MEMBRES[id];
  const membre = id => MEMBRES[id] || null;
  const groupe = id => GROUPES[id] || null;
  const aMembres = id => !!(GROUPES[id] && GROUPES[id].membres.length);
  // Ancien identifiant (version 0.8.0) : { vers, libelle, note }, ou null.
  const ancien = id => (Object.hasOwn(ANCIENS, id) ? ANCIENS[id] : null);

  // Montant de l'offreur parent pour l'année (Md€), par financeur détaillé.
  const financementParent = (id, annee) => (offreurs[id] && offreurs[id].financement.par_annee[annee]) || null;

  // Part d'un organisme pour l'année, avec provenance.
  function partOrganisme(id, annee) {
    const o = orgs[id];
    if (!o) return null;
    const p = partAnnee(o, annee);
    return p ? { ...p, organisme: o } : null;
  }

  // Membres d'un offreur pour une année.
  // Renvoie { parent, annee, valeurParent, membres: [...], autres: {...} | null, absents: [...] }.
  // Un membre : { id, libelle, court, regle, k (part de l'offreur), financement (Md€ par
  // financeur détaillé, règle « postes »), prov, part (règle « parts »), organisme, methode, sources }.
  function membresAnnee(parentId, annee) {
    const g = GROUPES[parentId];
    const fp = financementParent(parentId, annee);
    if (!g || !g.membres.length || !fp) return null;
    const valeurParent = somme(fp);
    const liste = [], absents = [];
    let denom = null, provDenom = null;
    if (g.regle === 'parts' && g.denominateur && g.denominateur.length) {
      const ps = g.denominateur.map(id => partOrganisme(id, annee));
      if (ps.every(Boolean)) {
        denom = ps.reduce((s, p) => s + p.valeur, 0);
        provDenom = combiner(...ps.map(p => ({ statut: p.statut, controle: p.date_controle || null })), ...(ps.some(p => p.reportee) ? [HYPOTHESE] : []));
      }
    }
    for (const m of g.membres) {
      if (direct(g)) {
        const f = m.financement && m.financement.par_annee[annee];
        if (!f) { absents.push(m.id); continue; }
        const v = somme(f);
        liste.push({
          id: m.id, libelle: m.libelle, court: m.court || m.libelle, regle: g.regle, k: valeurParent ? v / valeurParent : 0, valeur: v,
          financement: f, prov: provenance(m.financement), methode: m.financement.methode || null,
          postes: m.drees ? m.drees.postes : [], reference: m.financement.reference, sources: [m.financement.source],
        });
      } else {
        const p = partOrganisme(m.organisme, annee);
        if (!p || (g.denominateur && denom == null)) { absents.push(m.id); continue; }
        const k = denom ? p.valeur / denom : p.valeur;
        // une part peut venir d'une autre source que le reste du groupe (meme_champ: false sur la part)
        const memeChamp = Boolean(g.meme_champ) && p.meme_champ !== false;
        const champCourt = p.champ_court || p.organisme.champ_court;
        const champ = memeChamp ? [] : [HYPOTHESE];
        const prov = combiner({ statut: p.statut, controle: p.date_controle || null }, provDenom, ...(p.reportee ? [HYPOTHESE] : []), ...champ);
        liste.push({
          id: m.id, libelle: m.libelle, court: m.court || m.libelle, regle: 'parts', k, valeur: k * valeurParent, prov,
          organisme: m.organisme, memeChamp, champ: champCourt || p.organisme.champ,
          part: { valeur: p.valeur, annee: p.anneePart, reportee: p.reportee, source: p.source, reference: p.reference, methode: p.methode, denominateur: denom },
          methode: `Part de « ${m.libelle} » dans ${denom ? 'les organismes qui couvrent l’offreur' : 'l’offreur'}, dans le champ de sa source (${champCourt || 'champ d’origine'}, ${p.anneePart}${p.reportee ? ', année la plus récente disponible' : ''}) : ${(100 * k).toFixed(1).replace('.', ',')} %, appliquée au montant de l’offreur dans la CSBM.${memeChamp ? ' Le montant du membre est observé dans le même champ que celui de l’offreur ; sa répartition par financeur est supposée identique à celle de l’offreur (hypothèse).' : ' Hypothèse : la structure observée dans le champ de la source vaut pour celui de la CSBM.'}`,
          sources: [...new Set([p.source, ...(g.denominateur || []).map(id => orgs[id] && partAnnee(orgs[id], annee) && partAnnee(orgs[id], annee).source)].filter(Boolean))],
        });
      }
    }
    // Au plus MAX_NOEUDS nœuds, « Autres » compris : les plus petits membres rejoignent « Autres ».
    let reste = 1 - liste.reduce((s, m) => s + m.k, 0);
    if (reste < -SEUIL) throw new Error(`${parentId} ${annee} : les membres dépassent l’offreur (${(-reste * 100).toFixed(3)} %)`);
    let gardes = liste, regroupes = [];
    const besoinAutres = n => n + (reste > SEUIL || regroupes.length ? 1 : 0);
    if (besoinAutres(liste.length) > MAX_NOEUDS) {
      const tri = [...liste].sort((a, b) => b.k - a.k);
      const n = MAX_NOEUDS - 1;
      const ids = new Set(tri.slice(0, n).map(m => m.id));
      gardes = liste.filter(m => ids.has(m.id));
      regroupes = liste.filter(m => !ids.has(m.id));
      reste += regroupes.reduce((s, m) => s + m.k, 0);
    }
    const autres = reste > SEUIL || regroupes.length ? {
      id: PREFIXE_AUTRES + parentId, libelle: g.libelle_autres || 'Autres', court: g.court_autres || 'Autres', autres: true, k: Math.max(0, reste), valeur: Math.max(0, reste) * valeurParent,
      regroupes: regroupes.map(m => m.id), absents,
      // règles « postes » et « montants » : le reste se lit financeur par financeur
      financement: direct(g) ? Object.fromEntries(Object.keys(fp).map(f => [f, Math.max(0, fp[f] - gardes.reduce((s, m) => s + (m.financement[f] || 0), 0))])) : null,
      prov: combiner(...liste.map(m => m.prov)),
      methode: `Reste de l’offreur : son montant moins celui des membres détaillés${regroupes.length ? ` (dont ${regroupes.length} membre${regroupes.length > 1 ? 's' : ''} regroupé${regroupes.length > 1 ? 's' : ''} ici, au-delà de ${MAX_NOEUDS} blocs)` : ''}.`,
    } : null;
    // financement propre des membres (version 0.57.0, médecins : src/secteurs.js) :
    // { id: { financement, methode } } par financeur détaillé, dont la somme
    // égale l'offreur ; sinon, la répartition de l'offreur
    if (g.regle === 'parts' && financementsPropres) {
      const tous = [...gardes, ...(autres ? [autres] : [])];
      const f = financementsPropres(parentId, annee, tous, fp);
      if (f) for (const m of tous) if (f[m.id]) {
        m.financement = f[m.id].financement;
        m.financementPropre = true;
        m.methode = (m.methode || '').replace(/ Le montant du membre est observé dans le même champ que celui de l’offreur ; sa répartition par financeur est supposée identique à celle de l’offreur \(hypothèse\)\./, ' Le montant du membre est observé dans le même champ que celui de l’offreur.') + ' ' + f[m.id].methode;
      }
    }
    return { parent: parentId, annee, valeurParent, regle: g.regle, membres: gardes, autres, absents, libelle: g.libelle };
  }

  // Financement propre des membres d'un offreur à règle « parts » (crochet posé
  // par le modèle, version 0.57.0) : (offreur, année, membres, financement de
  // l'offreur) → { id: { financement, methode } } ou null.
  let financementsPropres = null;
  const lierFinancements = fn => { financementsPropres = fn; };

  // Remplace, dans un graphe construit par le modèle, l'offreur parentId par ses
  // membres (et « Autres »). Le graphe est modifié en place et renvoyé.
  function detaillerGraphe(graphe, parentId, annee) {
    const P = graphe.nodes[parentId];
    const d = P && membresAnnee(parentId, annee);
    if (!d) return graphe;
    const noeuds = [...d.membres, ...(d.autres ? [d.autres] : [])];
    const fp = financementParent(parentId, annee);
    const composantes = id => {
      const f = M.FINANCEURS.find(x => x.id === id);
      return f ? f.composantes : [id];
    };
    const entrants = graphe.links.filter(l => l.b === parentId), sortants = graphe.links.filter(l => l.a === parentId);
    const autresLiens = graphe.links.filter(l => l.a !== parentId && l.b !== parentId);
    const nouveaux = [];
    const valeurs = Object.fromEntries(noeuds.map(n => [n.id, 0]));
    // Flux entrants : financement propre (postes) ou part de chaque flux du parent (parts).
    for (const l of entrants) {
      const src = graphe.nodes[l.a];
      let distribue = 0;
      const parMembre = d.membres.map(m => {
        let v, detail;
        if (m.financement && src && src.kind === 'financeur') {
          // part du membre dans le financement du parent par ce financeur (et par
          // financeur détaillé pour le détail du flux)
          const cs = composantes(l.a), dp = somme(fp, cs);
          v = dp ? l.value * somme(m.financement, cs) / dp : 0;
          if (l.detail) detail = Object.fromEntries(Object.entries(l.detail).map(([c, x]) => [c, fp[c] ? x * (m.financement[c] || 0) / fp[c] : 0]));
        } else {
          v = l.value * m.k;
          if (l.detail) detail = Object.fromEntries(Object.entries(l.detail).map(([c, x]) => [c, x * m.k]));
        }
        distribue += v;
        return { m, v, detail };
      });
      if (d.autres) {
        const v = Math.max(0, l.value - distribue);
        const detail = l.detail ? Object.fromEntries(Object.keys(l.detail).map(c => [c, Math.max(0, l.detail[c] - parMembre.reduce((s, x) => s + ((x.detail && x.detail[c]) || 0), 0))])) : undefined;
        parMembre.push({ m: d.autres, v, detail });
      }
      for (const { m, v, detail } of parMembre) {
        if (!(v > SEUIL_FLUX)) continue;
        const k = l.value ? v / l.value : 0;
        valeurs[m.id] += v;
        const lien = { ...l, b: m.id, value: v, prov: REGLES_DIRECTES.includes(m.regle) ? m.prov : combiner(l.prov, m.prov, ...(m.memeChamp ? [HYPOTHESE] : [])) };
        if (detail) lien.detail = detail; else delete lien.detail;
        if (l.bas != null) { lien.bas = l.bas * k; lien.haut = l.haut * k; }
        nouveaux.push(lien);
      }
    }
    // Flux sortants : profil d'emploi du parent, au prorata du montant du membre (hypothèse).
    const vP = entrants.filter(l => graphe.nodes[l.a] && graphe.nodes[l.a].kind !== 'ecart').reduce((s, l) => s + l.value, 0) || P.value;
    for (const l of sortants) {
      for (const m of noeuds) {
        const k = vP ? valeurs[m.id] / vP : 0;
        if (!(l.value * k > SEUIL_FLUX)) continue;
        const lien = { ...l, a: m.id, value: l.value * k, prov: combiner(l.prov, HYPOTHESE), profilParent: parentId };
        if (l.bas != null) { lien.bas = l.bas * k; lien.haut = l.haut * k; }
        nouveaux.push(lien);
      }
    }
    delete graphe.nodes[parentId];
    noeuds.forEach((m, i) => {
      if (!(valeurs[m.id] > SEUIL_FLUX)) return;
      graphe.nodes[m.id] = {
        id: m.id, label: m.libelle, court: m.court, kind: P.kind, col: P.col, cat: P.cat, color: P.color || null,
        value: valeurs[m.id], order: P.order + (i + 1) / 100, blockOrder: P.blockOrder,
        membreDe: parentId, niveau: 2, regle: m.regle || d.regle, ...(m.autres ? { autres: true } : {}),
      };
    });
    graphe.links = [...autresLiens, ...nouveaux];
    graphe.detailMembres = graphe.detailMembres ? [].concat(graphe.detailMembres, parentId) : parentId;
    return graphe;
  }

  // ---- Hiérarchie (fil d'Ariane, « Détailler ») -----------------------------
  const FIN = M.FIN || null;
  const libelleDe = id => {
    if (MEMBRES[id]) return MEMBRES[id].libelle;
    if (FIN && FIN.estNoeud(id)) return FIN.libelleDe(id);
    const x = [...M.FINANCEURS, ...M.FIN_DETAIL, ...M.AGG_ACTEURS, ...M.ACTEURS, ...M.AGG_DEST, ...M.DESTINATIONS].find(n => n.id === id);
    if (x) return x.label;
    // famille d'offreurs (version 0.90 : elle a ses modes de financement)
    const f = (((donnees.nomenclature || {}).familles_offreurs || {}).familles || []).find(y => y.id === id);
    return f ? f.libelle : id;
  };
  const offreursDe = famille => Object.keys(M.AGG_ACTEUR_MAP).filter(id => M.AGG_ACTEUR_MAP[id] === famille);
  const destinationsDe = agg => M.DESTINATIONS.filter(d => M.AGG_DEST_MAP[d.id] === agg).map(d => d.id);
  const estFamille = id => M.AGG_ACTEURS.some(a => a.id === id);
  const estOffreur = id => id in M.AGG_ACTEUR_MAP;
  const FIN_COMPOSES = M.FINANCEURS.filter(f => f.composantes.length > 1);

  // Parent d'un nœud dans la hiérarchie de sa colonne, ou null. Pour le fil
  // d'Ariane, une famille qui ne compte qu'un offreur ne forme pas un niveau
  // distinct ; strict : elle reste le parent de cet offreur.
  function parentDe(id, strict = false) {
    if (MEMBRES[id]) return MEMBRES[id].parent;
    // niveaux des financeurs (financeurs.js) : composante → financeur parent
    if (FIN && FIN.estNoeud(id)) return FIN.parentDe(id);
    if (estOffreur(id)) { const f = M.AGG_ACTEUR_MAP[id]; return strict || offreursDe(f).length > 1 ? f : null; }
    if (M.AGG_DEST_MAP[id]) return destinationsDe(M.AGG_DEST_MAP[id]).length > 1 ? M.AGG_DEST_MAP[id] : null;
    const f = FIN_COMPOSES.find(x => x.composantes.includes(id) && x.id !== id);
    return f ? f.id : null;
  }
  // Chemin de la racine au nœud : [{ id, libelle, niveau }].
  function chemin(id) {
    const ids = [];
    for (let x = id; x; x = parentDe(x)) ids.unshift(x);
    return ids.map(x => ({ id: x, libelle: libelleDe(x), niveau: niveauDe(x) }));
  }
  function niveauDe(id) {
    if (MEMBRES[id]) return 2;
    if (estFamille(id)) return 0;
    if (estOffreur(id)) return 1;
    return null;
  }
  // Détail d'un nœud de la colonne des offreurs (« Détailler ») :
  // { ids (types d'une famille) | parentMembres (offreur dont les membres
  // remplacent le nœud), libelle }, ou null. Pas de niveau 2 en ONDAM.
  // Colonne des destinations (CSBM) : { destinations, libelle } pour une
  // famille de plusieurs destinations, décomposée au zoom.
  // Colonne des financeurs (version 0.26.0, CSBM seulement) : { financeur,
  // libelle } pour un financeur qui a des composantes dans les données.
  function detailDe(id, perimetre = 'csbm') {
    if (perimetre === 'ondam') return null;
    if (FIN && FIN.aEnfants(id)) return perimetre === 'csbm' || perimetre === 'professions' ? { financeur: id, libelle: FIN.GROUPES[id].libelle } : null;
    if (estFamille(id)) {
      const os = offreursDe(id);
      if (os.length > 1) return { ids: os, libelle: 'par type' };
      // famille d'un seul offreur : son détail est celui de l'offreur
      if (os.length === 1 && aMembres(os[0])) return { parentMembres: os[0], libelle: GROUPES[os[0]].libelle };
      return null;
    }
    if (estOffreur(id) && aMembres(id)) return { parentMembres: id, libelle: GROUPES[id].libelle };
    // famille de destinations (CSBM, seul périmètre qui en a) : ses destinations
    if (M.AGG_DEST.some(d => d.id === id)) {
      const ds = destinationsDe(id);
      return perimetre === 'csbm' && ds.length > 1 ? { destinations: ds, libelle: 'par destination' } : null;
    }
    return null;
  }

  // Vue détaillée des offreurs (« Affichage > Détails », version 0.31.2) : le
  // type unique d'une famille n'y ajoute rien ; s'il est détaillé en
  // catégories (« nature »: « categories » : ESPIC et CLCC, modes de
  // transport), ce sont elles qui s'affichent. Des organismes (« nature »:
  // « organismes » : CHU, groupes de cliniques) restent réservés au zoom.
  const offreursEnMembres = () => Object.keys(GROUPES).filter(id => GROUPES[id].nature === 'categories' && offreursDe(M.AGG_ACTEUR_MAP[id]).length === 1);
  const dansVueDetaillee = id => !!MEMBRES[id] && offreursEnMembres().includes(MEMBRES[id].parent);

  return {
    GROUPES, MEMBRES, ANCIENS, estMembre, membre, groupe, aMembres, ancien, offreursEnMembres, dansVueDetaillee,
    membresAnnee, detaillerGraphe, parentDe, chemin, niveauDe, detailDe, libelleDe, lierFinancements,
  };
}
