// Graphe de la vue affichée : réglages de l'état → options du modèle, puis
// filtres (financeur, destination, profession, entité isolée).
//
// Règles :
//   - le niveau de détail est celui des réglages, sauf quand l'entité choisie
//     ou la profession filtrée n'existent qu'en vue détaillée : la colonne
//     concernée est alors détaillée (et la vue le signale) ;
//   - le filtre destination n'a d'effet qu'en CSBM (seul périmètre avec aval) ;
//   - le filtre financeur est sans objet en ONDAM (un seul financeur) ;
//   - un graphe filtré porte filtre: true, son total (total) et celui du
//     périmètre (totalPerimetre) ;
//   - dans la vue isolée d'une entité de la colonne des offreurs, le niveau de
//     cette colonne est celui de l'entité (src/niveaux.js) : une famille reste
//     regroupée, sauf si elle est détaillée (« detailler ») ; un type d'offreur
//     détaillé cède la place à ses membres ; un membre s'affiche parmi les
//     membres de son offreur ;
//   - l'entité isolée absente du graphe (famille en vue détaillée, offreur
//     remplacé par ses membres) est représentée par ses descendants ;
//   - zoom sur une famille de destinations, décomposée (« detailler », CSBM) :
//     la colonne des destinations est détaillée, la famille cède la place à
//     ses destinations ;
//   - zoom sur un financeur composé, décomposé (« detailler », CSBM) : la
//     colonne des financeurs est détaillée, le financeur cède la place à ses
//     composantes (Sécurité sociale, État et collectivités) ;
//   - vue détaillée des offreurs (CSBM, version 0.31.2) : une famille d'un
//     seul type détaillé en catégories (« nature » du groupe de niveaux.js)
//     montre ces catégories, hors zoom sur une entité de la colonne ;
//   - vue détaillée des financeurs (CSBM, version 0.31.2) : régimes
//     d'assurance maladie, État et collectivités, familles de complémentaires,
//     comme dans les zooms (le niveau « assurance maladie » n'est pas affiché) ;
//   - niveaux des financeurs (src/financeurs.js, CSBM) : une composante
//     (régime, AME, famille de complémentaires…) s'affiche parmi celles de son
//     parent ; zoomée et décomposée, elle cède la place aux siennes ;
//   - modes de financement (src/remunerations.js) : dans la vue isolée d'un
//     offreur qui en a (« modes »), ou d'un de ses modes, une colonne des
//     modes s'insère entre les financeurs et l'offreur ; pas en ONDAM ;
//   - secteurs conventionnels (src/secteurs.js, version 0.54.0) : le zoom sur
//     un membre des médecins le montre par ses trois secteurs (chemin par
//     spécialité) ; la case cochée remplace le découpage des médecins
//     libéraux, des généralistes ou des spécialistes par leurs trois secteurs,
//     et le zoom sur un secteur (bande « bloc@secteur ») montre ses
//     composantes dans ce secteur (chemin par secteur). Une entité absente du
//     graphe est représentée par ses bandes, ou, pour une bande, par ses
//     composantes du même secteur ;
//   - intermédiaires (grossistes-répartiteurs, achats de biens médicaux des
//     établissements) : masqués, leurs flux passant au prorata des offreurs aux
//     destinations, sauf dans un zoom qui les affiche (« intermediaires »).

import { filtrerGraphe, contraintesDeLaVue } from './filtres.js';
import { listeFiltresVue, filtresDeLaVue } from './filtres-vues.js';
import { combiner } from './statut.js';
import { estIntermediaire, secteursActifs, secteursDuMembre, PERIMETRE_PROFESSIONS, PERIMETRE_ETABLISSEMENTS, estBlocMetier } from './etat.js';
import { niveauAffiche, filtreDe, noeudsDuFiltre, parentDansColonne, COLONNES_NIVEAUX } from './niveaux-colonnes.js';
import { estFamilleOffreurs, familleOffreurs, familleDuBloc, perimetreAvecFamilles, regrouperEnFamilles, nomFamille } from './familles-offreurs.js';

// Secteurs conventionnels : graphe à construire pour la vue (version 0.54.0).
// Renvoie { e (état équivalent pour le reste des options), secteurs }.
//   - bande zoomée (chemin par secteur) : le bloc de la bande, décomposé s'il
//     a des composantes, chaque bloc ventilé par secteur (le filtre de l'entité
//     garde les composantes du même secteur) ;
//   - famille ou type zoomé, case cochée : le bloc entier, ventilé ;
//   - membre zoomé (chemin par spécialité) : ventilé d'office.
function vueDesSecteurs(modele, e) {
  const SE = modele.SECTEURS;
  // « sansSecteurs » : graphe où un bloc ventilé figure entier (fiche, entité)
  if (!SE || e.sansSecteurs) return { e, secteurs: false };
  const b = e.isoler && !e.modes && (e.perimetre === 'csbm' || e.perimetre === 'dcsi') ? SE.bande(e.entite) : null;
  if (b) return { e: { ...e, entite: b.base, detailler: SE.decoupable(b.base), secteurs: false }, secteurs: true };
  if (secteursActifs(modele, e)) return { e: { ...e, detailler: false }, secteurs: true };
  return { e, secteurs: secteursDuMembre(modele, e) };
}

// Vue « Professions » (version 0.75.0) : options de la CSBM pour l'amont
// (sans filtre de destination ; une profession zoomée ne filtre pas l'amont
// par les règles des niveaux), puis le graphe des professions, zoomé sur le
// bloc isolé (décomposé) ou sur son parent (bloc isolé non décomposé).
function optionsDesProfessions(modele, e) {
  const metier = e.entite && estBlocMetier(modele, e.entite);
  const r = optionsDeLaVue(modele, { ...e, perimetre: 'csbm', activeGroup: null, ...(metier ? { entite: null, isoler: false, detailler: false, selection: null } : {}) });
  // filtre des métiers (version 0.91) : la colonne descend au niveau du métier choisi, ou de ses enfants (titre de la colonne)
  const M = modele.METIERS, fm = filtreDe(modele, e, 'dest');
  const niveauFiltre = !fm ? null : e.detail && e.detail.dest && M.enfantsDe(fm).length ? fm : M.parentDe(fm);
  const zoomMetier = metier && e.isoler ? (e.detailler ? e.entite : M.parentDe(e.entite)) : niveauFiltre;
  const { detailDest, ...opts } = r.opts;
  // titre de la colonne des métiers (version 0.80.0) : hors zoom sur un métier, chaque métier cède la place à ses enfants
  const detailMetiers = !!(e.detail && e.detail.dest) && !zoomMetier && !(metier && e.isoler);
  return { ...r, opts: { ...opts, perimetre: PERIMETRE_PROFESSIONS, ...(zoomMetier ? { zoomMetier } : {}), ...(detailMetiers ? { detailMetiers } : {}) }, detail: { ...r.detail, dest: detailMetiers } };
}

export function optionsDeLaVue(modele, e) {
  if (e.perimetre === PERIMETRE_PROFESSIONS) return optionsDesProfessions(modele, e);
  // colonne des offreurs (version 0.80.0 ; un seul cran depuis la 0.81) : familles, 10 blocs (« detail=off ») ;
  // le graphe n'est détaillé (types) que par le zoom sur un bloc, ou en interne (off: 2, tests)
  if (crans(modele, e)) e = { ...e, detail: { ...e.detail, off: typeof e.detail.off === 'number' && e.detail.off >= 2 } };
  const vs = vueDesSecteurs(modele, e);
  e = vs.e;
  const csbm = e.perimetre === 'csbm';
  // niveaux de détail des colonnes (version 0.70.0, src/niveaux-colonnes.js) :
  // celui de la vue (nœud filtré), plus un si la colonne est détaillée (bascule du titre)
  const niv = { fin: niveauAffiche(modele, e, 'fin'), off: niveauAffiche(modele, e, 'off'), dest: niveauAffiche(modele, e, 'dest') };
  const det = csbm ? { fin: niv.fin >= 2, off: niv.off >= 2, dest: niv.dest >= 2 }
    : { fin: false, off: e.perimetre === 'dcsi' && niv.off >= 2, dest: false };
  const forces = [];
  const N = modele.NIVEAUX;
  let detailMembres = null;
  if (csbm) {
    const ent = e.entite;
    if (ent && modele.AGG_ACTEUR_MAP[ent] && !det.off) { det.off = true; forces.push('off'); }
    // bloc de la vue détaillée choisi dans la vue d'ensemble (catégorie d'un
    // offreur, régime, famille de complémentaires) : la colonne est détaillée
    if (ent && !e.isoler && N && N.dansVueDetaillee(ent) && !det.off) { det.off = true; forces.push('off'); }
    if (ent && !e.isoler && modele.FINANCEURS_NIV && modele.FINANCEURS_NIV.dansVueDetaillee(ent) && !det.fin) { det.fin = true; forces.push('fin'); }
    if (ent && modele.DESTINATIONS.some(d => d.id === ent) && !det.dest) { det.dest = true; forces.push('dest'); }
    if (ent && modele.FIN_DETAIL.some(f => f.id === ent) && !det.fin) { det.fin = true; forces.push('fin'); }
    if (ent && e.isoler && e.detailler && modele.FINANCEURS.some(f => f.id === ent && f.composantes.length > 1)) det.fin = true;
    // zoom sur une famille de destinations, décomposée : ses destinations
    if (ent && e.isoler && e.detailler && N && (N.detailDe(ent, 'csbm') || {}).destinations) det.dest = true;
  } else if (e.perimetre === 'dcsi') {
    // en DCSi, un offreur détaillé n'est visible qu'en vue détaillée
    if (e.entite && modele.AGG_ACTEUR_MAP[e.entite]) { det.off = true; forces.push('off'); }
  }
  // vue isolée d'une entité de la colonne des offreurs : son niveau fixe celui de la colonne
  const ent = e.entite;
  const MO = modele.MODES;
  let modes = null;
  // « Par mode » et « Détailler » sont exclusifs : les modes l'emportent
  if (MO && e.isoler && ent && e.perimetre !== 'ondam' && (e.modes || MO.estMode(ent))) modes = MO.offreurDe(ent);
  if (modes) e = { ...e, detailler: false };
  const zoomOffreurs = !!(N && e.isoler && ent && e.perimetre !== 'ondam' && ((MO && MO.estMode(ent)) || N.niveauDe(ent) != null));
  if (N && e.isoler && ent && e.perimetre !== 'ondam' && MO && MO.estMode(ent)) {
    // un mode s'affiche avec son offreur, au niveau 1 (groupe commun de toute une famille : au niveau des blocs)
    det.off = !(MO.COMMUNS[modes] && estFamilleOffreurs(modele, modes));
  } else if (N && e.isoler && ent && e.perimetre !== 'ondam') {
    const niveau = N.niveauDe(ent);
    if (niveau === 2) { detailMembres = N.membre(ent).parent; det.off = true; }
    else if (niveau === 0 || niveau === 1) {
      const d = e.detailler ? N.detailDe(ent, e.perimetre) : null;
      if (d && d.parentMembres) detailMembres = d.parentMembres;
      // hôpitaux publics par mode : les CHU et les centres hospitaliers, chacun avec ses modes
      det.off = niveau === 1 || !!d || !!(modes && MO.COMMUNS[modes]);
      // zoom sur une famille décomposée en types, colonne détaillée (version
      // 0.70.0) : chaque type cède la place à son détail
      if (!detailMembres && niveau === 0 && d && e.detail && e.detail.off) {
        const types = modele.ACTEURS.filter(a => modele.AGG_ACTEUR_MAP[a.id] === ent && N.GROUPES[a.id]).map(a => a.id);
        if (types.length) detailMembres = types;
      }
    }
  }
  // niveaux de la colonne des financeurs (CSBM, version 0.26.0) : une
  // composante figure parmi celles de son parent ; zoomée, elle cède la place
  // aux siennes (« detailler »)
  const F = modele.FINANCEURS_NIV;
  let detailFinanceur = null;
  if (csbm && F && ent && !(!e.isoler && F.dansVueDetaillee(ent))) {
    if (F.estNoeud(ent)) {
      if (F.exigeDetailFin(ent) && !det.fin) { det.fin = true; forces.push('fin'); }
      detailFinanceur = e.isoler && e.detailler && F.aEnfants(ent) ? ent : F.parentDonnees(ent);
    } else if (e.isoler && e.detailler && (F.aEnfants(ent) || F.transparentsDe(ent).length)) {
      // financeur du diagramme dont un financeur détaillé est masqué (Sécurité
      // sociale, État et collectivités) : ses composantes apparaissent directement
      detailFinanceur = ent;
      if (F.exigeDetailFin(ent)) det.fin = true;
    }
    // zoom décomposé, colonne détaillée (version 0.70.0) : chaque composante
    // affichée cède la place aux siennes
    if (e.isoler && e.detailler && detailFinanceur === ent && e.detail && e.detail.fin) {
      const enfants = Object.keys(F.GROUPES).filter(id => !F.transparent(id) && parentDansColonne(modele, 'fin', id) === ent);
      if (enfants.length) detailFinanceur = [ent, ...enfants];
    }
  }
  // en DCSi, filtre sur une catégorie de la vue détaillée (ESPIC, CLCC, modes de transport) : elle doit figurer dans le graphe
  if (e.perimetre === 'dcsi' && N && !detailMembres && !zoomOffreurs && N.dansVueDetaillee(filtreDe(modele, e, 'off'))) detailMembres = N.offreursEnMembres();
  // vue détaillée des offreurs (version 0.31.2) : le type unique d'une famille
  // cède la place à ses catégories (ESPIC et CLCC, modes de transport), sauf
  // dans le zoom d'une entité de la colonne, qui en fixe le niveau
  if (csbm && N && det.off && !detailMembres && !zoomOffreurs) {
    const o = N.offreursEnMembres();
    if (o.length) detailMembres = o;
  }
  // vue détaillée des financeurs (version 0.31.2) : mêmes niveaux que les
  // zooms, régimes d'assurance maladie et familles de complémentaires
  if (csbm && F && det.fin && !detailFinanceur) {
    const r = F.racinesDetaillees();
    // niveau 3 : chaque composante décomposée à son tour (régimes, dispositifs, organismes)
    const r3 = niv.fin >= 3 ? Object.keys(F.GROUPES).filter(id => !r.includes(id) && !F.transparent(id)) : [];
    if (r.length) detailFinanceur = [...r, ...r3];
  }
  // niveau 3 des offreurs : chaque type cède la place à son détail, hors zoom
  // sur une entité de la colonne (qui en fixe le niveau)
  if (N && niv.off >= 3 && !zoomOffreurs && e.perimetre !== 'ondam') detailMembres = Object.keys(N.GROUPES);
  const intermediaires = csbm && (estIntermediaire(modele, ent) || !!(e.isoler && ent && e.intermediaires));
  const secteurs = !modes && vs.secteurs;
  return {
    opts: { perimetre: e.perimetre, detailFin: det.fin, detailOff: det.off, detailDest: det.dest, ...(detailMembres ? { detailMembres } : {}), ...(detailFinanceur ? { detailFinanceur } : {}), ...(modes ? { modes } : {}), ...(secteurs ? { secteurs: true } : {}), ...(csbm && !intermediaires ? { intermediaires: false } : {}) },
    detail: det, niveaux: niv, forces: [...new Set(forces)],
  };
}

// Bascules des titres de colonnes (version 0.70.0) : pour chaque colonne,
// { possible } s'il existe un niveau plus fin dans la vue (les options du
// graphe changent quand la colonne est détaillée), { detaille } si la colonne
// est détaillée et que cela change la vue.
export function bascules(modele, e) {
  // vue « Pathologies » (version 0.80.0) : seul le titre des groupes a un niveau plus fin (hors zoom)
  if (e.perimetre === 'pathologies') {
    const P = modele.PATHOLOGIES, { patho } = filtresDeLaVue(modele, e);
    const possible = !(e.isoler && e.entite && P && P.estNoeud(e.entite)) && !(patho && !P.aEnfants(patho));
    const d = !!(e.detail && e.detail.fin);
    return { fin: { possible, detaille: possible && d, suivant: !d }, off: { possible: false, detaille: false, suivant: false }, dest: { possible: false, detaille: false, suivant: false } };
  }
  // établissements (version 0.90) : aucun niveau plus fin
  if (e.perimetre === PERIMETRE_ETABLISSEMENTS) return Object.fromEntries(COLONNES_NIVEAUX.map(({ cle }) => [cle, { possible: false, detaille: false, suivant: false }]));
  const r = {};
  for (const { cle } of COLONNES_NIVEAUX) {
    const avec = JSON.stringify(optionsDeLaVue(modele, { ...e, detail: { ...e.detail, [cle]: true } }).opts);
    const sans = JSON.stringify(optionsDeLaVue(modele, { ...e, detail: { ...e.detail, [cle]: false } }).opts);
    r[cle] = { possible: avec !== sans, detaille: avec !== sans && !!(e.detail && e.detail[cle]) };
    r[cle].suivant = !r[cle].detaille;
  }
  // colonne des offreurs (retouche de l'auteur, 0.81) : un seul cran, familles ↔ 10 blocs ; le détail des
  // blocs passe par le zoom sur un bloc. Zoom sur une famille (déjà au niveau de ses blocs), bloc choisi,
  // filtre : titre inerte
  if (r.off && colonneMacro(modele, e) && !(e.isoler && estFamilleOffreurs(modele, e.entite))) {
    const d = !!(e.detail && e.detail.off);
    r.off = { possible: true, detaille: d, suivant: !d };
  } else if (r.off && crans(modele, e)) r.off = { possible: false, detaille: false, suivant: false };
  return r;
}

// Filtres actifs, compte tenu du périmètre (version 0.70.0 : un nœud par
// colonne, à n'importe quel niveau ; src/niveaux-colonnes.js).
export function filtresActifs(modele, e) {
  return {
    financeur: filtreDe(modele, e, 'fin'), offreur: filtreDe(modele, e, 'off'), destination: filtreDe(modele, e, 'dest'),
    entite: e.isoler && e.entite ? e.entite : null,
    // vues à part (version 0.91, src/filtres-vues.js) : [{ cle, id, titre, nom }]
    vue: listeFiltresVue(modele, e),
    noms: { offreur: e.perimetre === 'csbm' ? 'offreur' : e.perimetre === PERIMETRE_PROFESSIONS ? 'lieu d’exercice' : 'poste', destination: e.perimetre === PERIMETRE_PROFESSIONS ? 'métier' : 'destination' },
  };
}

// Contraintes des filtres de colonnes sur le graphe de la vue : nœuds couverts par chaque filtre.
function contraintesDesFiltres(modele, e, g, f) {
  return [['fin', f.financeur], ['off', f.offreur], ['dest', f.destination]].filter(([, id]) => id).map(([cle, id]) => noeudsDuFiltre(modele, e, cle, g, id));
}

// Nœuds du graphe qui représentent l'entité : elle-même, sinon ses descendants
// (types d'une famille en vue détaillée, membres d'un offreur détaillé) ; un
// membre sans montant cette année est représenté par les membres de son offreur.
export function noeudsDeLEntite(modele, g, id) {
  if (g.nodes[id] || !modele.NIVEAUX) return [id];
  // famille d'offreurs (version 0.80.0) : ses blocs affichés
  // (ou leurs types, membres et catégories, colonne détaillée)
  if (estFamilleOffreurs(modele, id)) {
    const f = familleOffreurs(modele, id), M = modele.AGG_ACTEUR_MAP;
    const blocDe = n => M[n.id] || (n.membreDe && (M[n.membreDe] || n.membreDe)) || n.id;
    const b = Object.values(g.nodes).filter(n => n.col === 1 && n.kind !== 'financeur' && n.kind !== 'dest' && f.blocs.includes(blocDe(n))).map(n => n.id);
    return b.length ? b : [id];
  }
  // bloc décomposé de la colonne des professions : ses descendants affichés
  if (estBlocMetier(modele, id)) { const d = modele.METIERS.descendants(id, g); return d.length ? d : [id]; }
  const N = modele.NIVEAUX;
  // bloc ventilé par secteur (version 0.53.0) : ses bandes ; bande du chemin
  // par secteur (version 0.54.0) : ses composantes dans le même secteur
  const SE = modele.SECTEURS;
  const bloc = x => (g.nodes[x] && g.nodes[x].secteurDe) || x;
  const bandes = Object.keys(g.nodes).filter(x => g.nodes[x].secteurDe === id);
  if (bandes.length) return bandes;
  const bd = SE && SE.bande(id);
  if (bd) {
    const ids = Object.keys(g.nodes).filter(x => g.nodes[x].secteur === bd.secteur && SE.descendDe(g.nodes[x].secteurDe, bd.base));
    return ids.length ? ids : [id];
  }
  const descend = x => { for (let y = N.parentDe(bloc(x), true); y; y = N.parentDe(y, true)) if (y === id) return true; return false; };
  const ids = Object.keys(g.nodes).filter(descend);
  if (!ids.length && N.estMembre(id)) return noeudsDeLEntite(modele, g, N.membre(id).parent);
  // composante de financeur sans montant cette année : représentée par son parent
  if (!ids.length && modele.FINANCEURS_NIV && modele.FINANCEURS_NIV.estNoeud(id)) return noeudsDeLEntite(modele, g, modele.FINANCEURS_NIV.parentDe(id));
  // mode sans montant cette année : représenté par son offreur
  if (!ids.length && modele.MODES && modele.MODES.estMode(id)) return noeudsDeLEntite(modele, g, modele.MODES.mode(id).parent);
  return ids.length ? ids : [id];
}

// Nœud de l'entité (libellé, montant, provenance) avant filtre : le sien, ou,
// si des descendants la représentent, leur somme ; null si elle est absente.
function noeudEntite(modele, base, baseEntite, id) {
  if (!id) return null;
  const n = base.nodes[id] || baseEntite.nodes[id];
  if (n) return n;
  // famille d'offreurs zoomée (version 0.80.0) : somme de ses blocs
  if (estFamilleOffreurs(modele, id)) {
    const f = familleOffreurs(modele, id), ns = noeudsDeLEntite(modele, base, id).map(x => base.nodes[x]).filter(Boolean);
    if (!ns.length) return null;
    return { id, ...nomFamille(f, ns), kind: 'acteur', col: 1, cat: ns[0].cat, color: f.couleur, famille: true, blocs: ns.map(x => x.id), value: ns.reduce((t, x) => t + x.value, 0), prov: combiner(...ns.map(x => x.prov)), synthese: true };
  }
  // bloc ventilé par secteur : somme de ses bandes ; bande du chemin par
  // secteur : somme de ses composantes du même secteur
  const SE = modele.SECTEURS;
  const bandes = SE && SE.estBande(id) ? noeudsDeLEntite(modele, base, id).map(x => base.nodes[x]).filter(Boolean)
    : Object.values(base.nodes).filter(x => x.secteurDe === id);
  if (bandes.length) {
    const b = bandes[0];
    const label = SE && SE.estBande(id) ? SE.libelleComplet(id) : b.libelleBloc, court = SE && SE.estBande(id) ? SE.libelleChemin(id) : b.courtBloc;
    return { id, label, court, kind: b.kind, col: b.col, cat: b.cat, group: b.group, value: bandes.reduce((s, x) => s + x.value, 0), prov: combiner(...bandes.map(x => x.prov)), synthese: true };
  }
  // bloc décomposé de la colonne des professions : somme de ses descendants
  if (estBlocMetier(modele, id)) {
    const ns = noeudsDeLEntite(modele, base, id).map(x => base.nodes[x]).filter(Boolean);
    if (!ns.length) return null;
    const M = modele.METIERS;
    return { id, label: M.libelle(id), court: M.court(id), kind: 'dest', col: 3, group: ns[0].group, metier: M.parseId(id), value: ns.reduce((t, x) => t + x.value, 0), prov: combiner(...ns.map(x => x.prov)), synthese: true };
  }
  if (!modele.NIVEAUX || modele.NIVEAUX.estMembre(id) || (modele.MODES && modele.MODES.estMode(id))) return null;
  if (modele.FINANCEURS_NIV && modele.FINANCEURS_NIV.estNoeud(id) && !noeudsDeLEntite(modele, base, id).some(x => base.nodes[x] && base.nodes[x].id !== modele.FINANCEURS_NIV.parentDe(id))) return null;
  const ns = noeudsDeLEntite(modele, base, id).map(x => base.nodes[x]).filter(Boolean);
  if (!ns.length) return null;
  return {
    id, label: modele.NIVEAUX.libelleDe(id), kind: ns[0].kind, col: ns[0].col, cat: ns[0].cat, group: ns[0].group,
    value: ns.reduce((s, x) => s + x.value, 0), prov: combiner(...ns.map(x => x.prov)), synthese: true,
  };
}

// Le zoom affiché passerait-il par des intermédiaires s'ils étaient montrés ?
// (en-tête « Intermédiaires » du diagramme). Mémorisé par modèle et par vue.
const memoIntermediaires = new WeakMap();
export function intermediairesPossibles(modele, e, annee = e.year) {
  if ((e.perimetre !== 'csbm' && e.perimetre !== PERIMETRE_PROFESSIONS) || !e.isoler || !e.entite) return false;
  if (estIntermediaire(modele, e.entite)) return true;
  const cle = JSON.stringify([annee, e.entite, e.detailler, e.modes, e.detail, e.activeFin, e.activeOff, e.activeGroup]);
  if (!memoIntermediaires.has(modele)) memoIntermediaires.set(modele, new Map());
  const memo = memoIntermediaires.get(modele);
  if (memo.has(cle)) return memo.get(cle);
  const { opts } = optionsDeLaVue(modele, { ...e, intermediaires: true });
  const base = modele.buildGraph(annee, opts);
  const f = filtresActifs(modele, e);
  const g = filtrerGraphe(base, contraintesDeLaVue(base, { filtres: contraintesDesFiltres(modele, e, base, f), entite: noeudsDeLEntite(modele, base, f.entite) }));
  const oui = Object.values(g.nodes).some(n => n.kind === 'interm');
  if (memo.size > 200) memo.clear();
  memo.set(cle, oui);
  return oui;
}

// Graphe de la vue : { base, baseEntite, graphe, entite, filtres, forces, opts, detail }.
// base : graphe complet de la vue ; graphe : graphe filtré (ou base) ;
// baseEntite : graphe où l'entité figure comme un nœud (base, sauf quand
// l'entité détaillée cède la place à ses descendants) ; entite : son nœud.
export function grapheDeLaVue(modele, e, annee = e.year) {
  if (e.perimetre === 'pathologies') return grapheDesPathologies(modele, e, annee);
  if (e.perimetre === PERIMETRE_ETABLISSEMENTS) return grapheDesEtablissements(modele, e, annee);
  const { opts, forces, detail, niveaux } = optionsDeLaVue(modele, e);
  const base = modele.buildGraph(annee, opts);
  const f = filtresActifs(modele, e);
  const actif = !!(f.financeur || f.offreur || f.destination || f.entite);
  const entites = f.entite ? noeudsDeLEntite(modele, base, f.entite) : null;
  const graphe = actif ? filtrerGraphe(base, contraintesDeLaVue(base, { filtres: contraintesDesFiltres(modele, e, base, f), entite: entites })) : base;
  // graphe où l'entité est un bloc : une bande du chemin par secteur figure
  // dans la vue de son parent ; un bloc décomposé ou ventilé, dans le graphe
  // sans décomposition ni ventilation
  const SE = modele.SECTEURS;
  const bandeE = e.entite && !base.nodes[e.entite] && SE && SE.bande(e.entite);
  const parentE = bandeE ? SE.parentParSecteur(e.entite) : null;
  const baseEntite = bandeE
    ? modele.buildGraph(annee, optionsDeLaVue(modele, { ...e, entite: parentE, secteurs: true, selection: null }).opts)
    : e.entite && !base.nodes[e.entite] && (e.detailler || opts.secteurs)
      ? modele.buildGraph(annee, optionsDeLaVue(modele, { ...e, detailler: false, secteurs: false, sansSecteurs: true }).opts) : base;
  const entite = noeudEntite(modele, base, baseEntite, e.entite);
  // familles d'offreurs (version 0.80.0) : colonne des offreurs à son premier niveau (ni détaillée, ni
  // filtrée sur un offreur, ni centrée sur un bloc de la colonne) : les blocs cèdent la place à leur famille
  if (familles(modele, e, opts)) {
    const r = regrouperEnFamilles.bind(null, modele);
    return { base: r(base), baseEntite: baseEntite === base ? r(base) : r(baseEntite), graphe: r(graphe), entite: entite && base.nodes[entite.id] && estFamilleOffreurs(modele, entite.id) ? entite : (e.entite && estFamilleOffreurs(modele, e.entite) ? r(base).nodes[e.entite] || entite : entite), filtres: f, filtre: actif, forces, opts, detail, niveaux, familles: true };
  }
  return { base, baseEntite, graphe, entite, filtres: f, filtre: actif, forces, opts, detail, niveaux };
}

// La vue montre-t-elle les familles d'offreurs (version 0.80.0) ? Périmètre concerné, colonne des
// offreurs non détaillée, sans filtre d'offreur, sans zoom ni sélection sur un bloc de la colonne
// (un zoom sur une famille montre ses blocs).
export function familles(modele, e, opts) {
  if (!colonneMacro(modele, e) || opts.detailOff || (e.detail && e.detail.off)) return false;
  return !(e.entite && estFamilleOffreurs(modele, e.entite) && e.isoler);
}

// La colonne des offreurs part-elle du niveau des familles (version 0.80.0) ?
// Périmètre concerné, sans filtre d'offreur, sans entité de la colonne autre
// qu'une famille (un bloc, un type, un membre, un mode ou une bande de secteur
// fixent le niveau de la colonne).
export function colonneMacro(modele, e) {
  if (!crans(modele, e) || filtreDe(modele, e, 'off')) return false;
  return !(e.entite && !estFamilleOffreurs(modele, e.entite) && dansLaColonne(modele, e.entite));
}
// La colonne des offreurs suit-elle ses crans (version 0.80.0) ? Dans les périmètres qui ont des
// familles, « detail=off » (cran des dix blocs) n'ajoute aucun niveau au-delà des blocs, quelle que soit
// la vue (sélection, filtre ou zoom sur un bloc compris).
export function crans(modele, e) {
  return perimetreAvecFamilles(modele, e.perimetre === PERIMETRE_PROFESSIONS ? 'professions' : e.perimetre);
}
function dansLaColonne(modele, id) {
  const N = modele.NIVEAUX, MO = modele.MODES;
  return !!((N && N.niveauDe(id) != null) || (MO && MO.estMode(id)) || modele.ACTEURS.some(a => a.id === id) || familleDuBloc(modele, id) || (modele.SECTEURS && modele.SECTEURS.bande(id)));
}

// Vue « Pathologies » (lot 5, version 0.46.0, src/pathologies.js) : le graphe
// de la cartographie ; un zoom n'affiche que les flux du bloc zoomé (sous-groupes
// d'un groupe, groupes vers un grand poste ou un poste). L'entité, même absente
// du dessin (groupe remplacé par ses sous-groupes), a son nœud (montant de
// l'année affichée). Année non publiée (2025) : la dernière année publiée.
function grapheDesPathologies(modele, e, annee) {
  const P = modele.PATHOLOGIES;
  const zoom = e.isoler && e.entite && P.estNoeud(e.entite) ? e.entite : null;
  // titre de la colonne des groupes (version 0.80.0) : hors zoom, les groupes cèdent la place à leurs enfants
  const detailGroupes = !zoom && !!(e.detail && e.detail.fin);
  const filtres = filtresDeLaVue(modele, e), filtree = Object.keys(filtres).length > 0;
  const opts = { perimetre: 'pathologies', ...(zoom ? { zoom } : {}), ...(detailGroupes ? { detailGroupes } : {}), ...(filtree ? { filtres } : {}) };
  const graphe = modele.buildGraph(annee, opts);
  const base = graphe; // graphe de la vue, zoom et filtres compris
  const entite = e.entite && P.estNoeud(e.entite) ? (graphe.nodes[e.entite] || P.noeudDe(e.entite, annee)) : null;
  return { base, baseEntite: base, graphe, entite, filtres: filtresActifs(modele, e), filtre: !!zoom || filtree, forces: [], opts, detail: { fin: detailGroupes, off: false, dest: false }, annee: graphe.year };
}

// Vue « Établissements » (version 0.90, src/etablissements-flux.js).
function grapheDesEtablissements(modele, e, annee) {
  const V = modele.ETABLISSEMENTS, zoom = e.isoler && V.estNoeud(e.entite) ? e.entite : null;
  const filtres = filtresDeLaVue(modele, e), filtree = Object.keys(filtres).length > 0;
  const opts = { perimetre: PERIMETRE_ETABLISSEMENTS, ...(zoom ? { zoom } : {}), ...(filtree ? { filtres } : {}) };
  const graphe = modele.buildGraph(annee, opts);
  const entite = V.estNoeud(e.entite) ? graphe.nodes[e.entite] || V.noeudDe(e.entite, annee) : null;
  return { base: graphe, baseEntite: graphe, graphe, entite, filtres: filtresActifs(modele, e), filtre: !!zoom || filtree, forces: [], opts, detail: { fin: false, off: false, dest: false }, annee: graphe.year };
}

// Statut du montant de la vue filtrée (version 0.91, même repère dans tous les périmètres) : celui du bloc, s'il
// est seul à filtrer ; sinon le plus faible des flux d'entrée de la vue.
export function statutVueFiltree(vue) {
  const f = vue.filtres, g = vue.graphe, ids = [f.financeur, f.offreur, f.destination, ...f.vue.map(x => x.id)].filter(Boolean);
  const n = ids.length === 1 && !f.entite ? g.nodes[ids[0]] : null;
  if (n && n.prov && Math.abs(n.value - g.total) < 1e-6) return n.prov.statut;
  const col0 = Math.min(...Object.values(g.nodes).map(x => x.col));
  const p = g.links.filter(l => g.nodes[l.a] && g.nodes[l.a].col === col0 && l.prov).map(l => l.prov);
  if (!p.length) return null;
  const s = combiner(...p).statut;
  return s === 'officiel' && ids.length + (f.entite ? 1 : 0) > 1 ? 'calcule' : s;
}

// Libellé des filtres actifs (« financeur : Ménages · destination : Salaires »).
export function libelleFiltres(modele, f, libelleEntite) {
  const parts = [];
  const lib = id => libelleNoeudFiltre(modele, id);
  if (f.financeur) parts.push('financeur : ' + lib(f.financeur));
  const noms = f.noms || { offreur: 'offreur', destination: 'destination' };
  if (f.offreur) parts.push(noms.offreur + ' : ' + lib(f.offreur));
  if (f.destination) parts.push(noms.destination + ' : ' + lib(f.destination));
  for (const x of f.vue || []) parts.push(x.nom + ' : ' + lib(x.id));
  if (f.entite) parts.push('flux de « ' + libelleEntite + ' »');
  return parts.join(' · ');
}

// Libellé court d'un nœud filtrable (puces des filtres actifs, version 0.70.0) :
// forme courte des données quand elle existe, sinon le libellé.
export function libelleCourtFiltre(modele, id) {
  if (estFamilleOffreurs(modele, id)) return familleOffreurs(modele, id).court;
  const x = [...modele.FINANCEURS, ...modele.FIN_DETAIL, ...modele.ACTEURS].find(n => n.id === id);
  if (x && (x.short || x.court)) return x.short || x.court;
  // vues à part : forme courte du bloc
  for (const V of [modele.PATHOLOGIES, modele.ETABLISSEMENTS]) if (V && V.estNoeud(id)) return V.courtDe(id);
  const F = modele.FINANCEURS_NIV, N = modele.NIVEAUX;
  const n = (F && F.estNoeud(id) && F.noeud(id)) || (N && N.estMembre(id) && N.membre(id));
  return (n && n.court) || libelleNoeudFiltre(modele, id);
}

// Libellé d'un nœud filtrable, à tout niveau.
export function libelleNoeudFiltre(modele, id) {
  const x = [...modele.FINANCEURS, ...modele.FIN_DETAIL, ...modele.AGG_ACTEURS, ...modele.ACTEURS, ...modele.AGG_DEST, ...modele.DESTINATIONS].find(n => n.id === id);
  if (x) return x.label;
  for (const V of [modele.PATHOLOGIES, modele.ETABLISSEMENTS]) if (V && V.estNoeud(id)) return V.libelleDe(id);
  if (modele.FINANCEURS_NIV && modele.FINANCEURS_NIV.estNoeud(id)) return modele.FINANCEURS_NIV.libelleDe(id);
  if (modele.NIVEAUX && modele.NIVEAUX.estMembre(id)) return modele.NIVEAUX.libelleDe(id);
  // bloc de la colonne des professions (version 0.75.0)
  if (modele.METIERS && modele.METIERS.estNoeud(id)) return modele.METIERS.libelle(id);
  // famille d'offreurs (version 0.80.0)
  if (estFamilleOffreurs(modele, id)) return familleOffreurs(modele, id).libelle;
  return id;
}

// Noms des références de la comparaison (version 0.72.0, règle de l'auteur) :
// l'agrégat sélectionné, entier (« la CSBM ») et, si un filtre de colonne est
// actif, filtré (« la CSBM filtrée », avec la liste des filtres). Un zoom ne
// change pas la référence. Articles et accords écrits dans la table, non
// déduits du nom. { le, de, a } : « la CSBM », « de la CSBM », « à la CSBM ».
export const ARTICLES_PERIMETRES = {
  csbm: { le: 'la CSBM', de: 'de la CSBM', a: 'à la CSBM', court: 'CSBM', accord: 'e', filtre: { le: 'la CSBM filtrée', de: 'de la CSBM filtrée', a: 'à la CSBM filtrée', court: 'CSBM filtrée' } },
  ondam: { le: 'l’ONDAM', de: 'de l’ONDAM', a: 'à l’ONDAM', court: 'ONDAM', filtre: { le: 'l’ONDAM filtré', de: 'de l’ONDAM filtré', a: 'à l’ONDAM filtré', court: 'ONDAM filtré' } },
  dcsi: { le: 'la DCSi', de: 'de la DCSi', a: 'à la DCSi', court: 'DCSi', accord: 'e', filtre: { le: 'la DCSi filtrée', de: 'de la DCSi filtrée', a: 'à la DCSi filtrée', court: 'DCSi filtrée' } },
  pathologies: { le: 'les dépenses remboursées par pathologie', de: 'des dépenses remboursées par pathologie', a: 'aux dépenses remboursées par pathologie', court: 'Dépenses remboursées par pathologie', accord: 'es',
    filtre: { le: 'les dépenses remboursées par pathologie filtrées', de: 'des dépenses remboursées par pathologie filtrées', a: 'aux dépenses remboursées par pathologie filtrées', court: 'Dépenses remboursées par pathologie filtrées' } },
  etablissements: { le: 'le financement des établissements', de: 'du financement des établissements', a: 'au financement des établissements', court: 'Financement des établissements', accord: 's',
    filtre: { le: 'le financement filtré', de: 'du financement filtré', a: 'au financement filtré', court: 'Financement filtré' } },
  // vue « Professionnels » : le total du diagramme est celui des rémunérations, non celui de la CSBM (corrigé en 0.94)
  professions: { le: 'les rémunérations', de: 'des rémunérations', a: 'aux rémunérations', court: 'Rémunérations', accord: 's',
    filtre: { le: 'les rémunérations filtrées', de: 'des rémunérations filtrées', a: 'aux rémunérations filtrées', court: 'Rémunérations filtrées' } },
};
export function nomsReferences(modele, e) {
  const t = ARTICLES_PERIMETRES[e.perimetre] || ARTICLES_PERIMETRES.csbm;
  const agregat = { le: t.le, de: t.de, a: t.a, court: t.court };
  const f = filtresActifs(modele, e);
  const ids = [f.financeur, f.offreur, f.destination, ...f.vue.map(x => x.id)].filter(Boolean);
  if (!ids.length) return { agregat, filtre: null };
  const filtres = ids.map(id => libelleCourtFiltre(modele, id)).join(' · ');
  return { agregat, filtre: { ...t.filtre, filtres, detail: `${t.filtre.court}\u00a0: ${filtres}` } };
}
