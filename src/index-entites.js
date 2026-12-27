// Index des entités (« Explorer ») et recherche au clavier.
//
// L'index classe les entités par type — périmètres, financeurs, offreurs et
// postes, professions, intermédiaires, destinations — avec leur montant et leur
// part du périmètre de l'année. Chaque entrée porte l'état de l'outil qui ouvre
// sa vue d'entité (etat), donc un lien.
//
// La recherche porte sur les libellés et sur des synonymes courants tenus dans
// data/recherche.json ; elle ignore la casse, les accents et la ponctuation.
//
// Module sans dépendance au navigateur.

import { PREFIXE_PERIMETRE } from './perspective.js';
import { idEntiteOrganisme, mesuresAnnee } from './organismes.js';
import { offreurDeLaProfession } from './etat.js';
import { fmtVolume, volumeNomme } from './activite-vue.js';
import { familleOffreurs } from './familles-offreurs.js';

export const TYPES = [
  { id: 'perimetres', libelle: 'Périmètres' },
  { id: 'pathologies', libelle: 'Pathologies (dépenses remboursées par pathologie)' },
  { id: 'financeurs', libelle: 'Financeurs' },
  { id: 'offreurs', libelle: 'Offreurs de soins et postes de dépenses' },
  { id: 'modes', libelle: 'Modes de paiement (forfaits, contrats, exercice coordonné…)' },
  { id: 'professions', libelle: 'Métiers' },
  { id: 'activite', libelle: 'Établissements de santé (activité et capacités, en volumes)' },
  { id: 'intermediaires', libelle: 'Intermédiaires' },
  { id: 'destinations', libelle: 'Destinations (emploi des ressources)' },
  { id: 'organismes', libelle: 'Organismes (régimes, caisses, complémentaires, établissements)' },
];

// Sous-rubriques de la rubrique « Organismes » (type de l'organisme).
export const SOUS_TYPES_ORGANISMES = [
  { id: 'regime', libelle: 'Régimes d’assurance maladie obligatoire' },
  { id: 'caisse', libelle: 'Caisses et opérateurs' },
  { id: 'famille_complementaires', libelle: 'Organismes complémentaires, par famille' },
  { id: 'organisme_complementaire', libelle: 'Principaux organismes complémentaires' },
  { id: 'categorie_etablissements', libelle: 'Établissements de santé, par catégorie' },
  { id: 'etablissement', libelle: 'Établissements de santé' },
  { id: 'groupe_etablissements', libelle: 'Groupes de cliniques privées' },
  { id: 'specialite', libelle: 'Médecins, par spécialité ou mode d’exercice' },
];

export function normaliser(s) {
  return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
    .replace(/[’'`]/g, ' ').replace(/[^a-z0-9+]+/g, ' ').trim();
}

// Index de l'année : [{ type, id, libelle, montant, part, total, perimetre, niveau, etat, termes }].
export function indexDesEntites(modele, donnees, annee) {
  const Y = modele.YEARS[annee];
  const entrees = [];
  const synonymes = synonymesParEntite(donnees);
  const ajouter = (type, id, libelle, montant, perimetre, etat, niveau = 0, extra = {}) => {
    const total = Y[perimetre];
    entrees.push({
      type, id, libelle, montant, part: total ? montant / total : null, perimetre, niveau,
      etat: { year: annee, perimetre, entite: id, panneau: null, isoler: false, detailler: false, modes: false, secteurs: false, intermediaires: false, selection: null, ...etat },
      termes: [libelle, ...(synonymes[id] || [])].map(normaliser),
      ...extra,
    });
  };

  // Périmètres
  for (const p of ['csbm', 'dcsi', 'ondam']) {
    const P = modele.PERIMETRES[p];
    ajouter('perimetres', PREFIXE_PERIMETRE + p, `${P.libelle} — ${P.nom_complet}`, Y[p], p, {});
    entrees[entrees.length - 1].part = null;
  }

  // Pathologies (lot 5, version 0.46.0) : le périmètre, puis les groupes de
  // niveaux 1 et 2 ; montant de l'année affichée de la cartographie (2025 → 2024)
  const PA = modele.PATHOLOGIES;
  if (PA) {
    const gp = PA.graphe(annee), tot = gp.totalPerimetre;
    const P = modele.PERIMETRES.pathologies;
    const etat = entite => ({ year: annee, perimetre: 'pathologies', entite, panneau: null, isoler: false, detailler: false, modes: false, secteurs: false, intermediaires: false, selection: null });
    const partLibelle = 'du total de la cartographie';
    entrees.push({ type: 'perimetres', id: PREFIXE_PERIMETRE + 'pathologies', libelle: `${P.libelle} — ${P.nom_complet}`, montant: tot, part: null, perimetre: 'pathologies', niveau: 0,
      etat: { ...etat(PREFIXE_PERIMETRE + 'pathologies') }, termes: [`${P.libelle} ${P.nom_complet}`, ...(synonymes[PREFIXE_PERIMETRE + 'pathologies'] || [])].map(normaliser), partLibelle });
    const G = PA.donnees.groupes, valeur = g => PA.noeudDe(g.id, annee).value;
    const racines = G.filter(x => x.parent === null).sort((x, y) => !x.patients - !y.patients || valeur(y) - valeur(x));
    for (const g of racines.flatMap(r => [r, ...G.filter(x => x.parent === r.id).sort((x, y) => valeur(y) - valeur(x))])) {
      const n = PA.noeudDe(g.id, annee);
      const niveau = g.parent === null ? 0 : 1;
      // un sous-groupe s'ouvre sélectionné dans le zoom de son groupe
      entrees.push({ type: 'pathologies', id: g.id, libelle: g.court || g.libelle, montant: n.value, part: n.value / tot, perimetre: 'pathologies', niveau,
        etat: niveau ? { ...etat(g.parent), isoler: true, detailler: true, selection: g.id } : etat(g.id), termes: [g.libelle, g.court || '', ...(synonymes[g.id] || [])].filter(Boolean).map(normaliser), partLibelle });
    }
  }

  // Activité des établissements (version 0.90) : le périmètre, puis ses blocs, dans l'unité par défaut
  const AC = modele.ACTIVITE;
  if (AC) {
    const P = modele.PERIMETRES.etablissements, u = AC.unite(null), tot = AC.total(annee, u.id), partLibelle = u.de;
    const etat = entite => ({ year: annee, perimetre: 'etablissements', unite: null, entite, panneau: null, isoler: false, detailler: false, modes: false, secteurs: false, intermediaires: false, selection: null });
    const id0 = PREFIXE_PERIMETRE + 'etablissements';
    entrees.push({ type: 'perimetres', id: id0, libelle: `${P.libelle} — ${P.nom_complet}`, montant: tot, montantTexte: volumeNomme(tot, u), part: null, perimetre: 'etablissements', niveau: 0, etat: etat(id0),
      termes: [`${P.libelle} ${P.nom_complet}`, 'activité hospitalière', ...AC.UNITES.map(x => x.titre), ...(synonymes[id0] || [])].map(normaliser), partLibelle });
    // chaque catégorie sous son secteur tarifaire
    const parent = id => AC.noeud(id).tarif && `tar.${AC.noeud(id).tarif}`;
    for (const id of AC.ids().filter(x => !parent(x)).flatMap(x => [x, ...AC.ids().filter(y => parent(y) === x)])) {
      const n = AC.noeud(id), v = AC.valeurDe(id, annee, u.id);
      if (!(v > 0)) continue;
      entrees.push({ type: 'activite', id, libelle: n.libelle, montant: v, montantTexte: volumeNomme(v, u), montantCourt: fmtVolume(v), part: v / tot, perimetre: 'etablissements', niveau: n.type === 'categorie' ? 1 : 0, etat: etat(id),
        termes: [n.libelle, `${n.court} activité`, ...(synonymes[id] || [])].map(normaliser), partLibelle });
    }
  }

  // Graphe CSBM entièrement détaillé, et agrégé
  const det = modele.buildGraph(annee, { perimetre: 'csbm', detailFin: true, detailOff: true, detailDest: true });
  const agr = modele.buildGraph(annee, { perimetre: 'csbm' });

  // Financeurs (CSBM) : regroupés, puis le détail de « Sécurité sociale, État… »,
  // puis (version 0.26.0) leurs composantes, sélectionnées dans le zoom de leur parent
  const F = modele.FINANCEURS_NIV;
  const ajouterComposantes = (parent, niveau) => {
    const d = F && F.membresAnnee(parent, annee);
    if (d) for (const m of d.tous) {
      const v = F.montantAnnee(m.id, annee);
      if (!(v > 1e-9)) continue;
      const p = F.parentDe(m.id);
      ajouter('financeurs', m.id, m.libelle, v, 'csbm', { entite: p, isoler: true, detailler: true, selection: m.id }, niveau, { parent: p });
      ajouterComposantes(m.id, niveau + 1);
    }
  };
  for (const f of modele.FINANCEURS) {
    const n = agr.nodes[f.id];
    if (!n) continue;
    ajouter('financeurs', f.id, f.label, n.value, 'csbm', {});
    if (f.composantes.length > 1) for (const c of f.composantes) {
      // un financeur détaillé masqué (Sécurité sociale) n'a pas d'entrée : ses composantes sont au niveau 1
      if (F && F.transparent(c)) { ajouterComposantes(c, 1); continue; }
      const d = det.nodes[c];
      const fd = modele.FIN_DETAIL.find(x => x.id === c);
      if (d && fd) ajouter('financeurs', c, fd.label, d.value, 'csbm', {}, 1);
      ajouterComposantes(c, 2);
    } else ajouterComposantes(f.id, 1);
  }

  // Offreurs : regroupements, offreurs détaillés, puis leurs membres (niveau 2),
  // sélectionnés dans le zoom de leur offreur, décomposé
  const N = modele.NIVEAUX;
  const ajouterMembres = (parent, niveau) => {
    const d = N && N.membresAnnee(parent, annee);
    if (d) for (const m of d.membres) ajouter('offreurs', m.id, m.libelle, m.valeur, 'csbm', { entite: parent, isoler: true, detailler: true, selection: m.id }, niveau, { parent });
  };
  // familles d'offreurs (version 0.80.0) : sommes exactes de leurs blocs, au premier niveau de la colonne
  for (const f of (modele.FAMILLES_OFFREURS || { familles: [] }).familles) {
    const v = f.blocs.reduce((t, b) => t + (agr.nodes[b] ? agr.nodes[b].value : 0), 0);
    if (v > 1e-9) ajouter('offreurs', f.id, f.libelle, v, 'csbm', {}, 0, { termes: [f.libelle, f.court, 'famille d’offreurs', ...(synonymes[f.id] || [])].map(normaliser) });
  }
  for (const r of modele.AGG_ACTEURS) {
    const n = agr.nodes[r.id];
    if (!n) continue;
    ajouter('offreurs', r.id, r.label, n.value, 'csbm', {});
    const types = Object.keys(modele.AGG_ACTEUR_MAP).filter(id => modele.AGG_ACTEUR_MAP[id] === r.id);
    for (const a of modele.ACTEURS.filter(x => modele.AGG_ACTEUR_MAP[x.id] === r.id)) {
      const d = det.nodes[a.id];
      if (d && types.length > 1) ajouter('offreurs', a.id, a.label, d.value, 'csbm', {}, 1);
      if (d) ajouterMembres(a.id, types.length > 1 ? 2 : 1);
    }
  }
  // Postes hors CSBM : DCSi (soins de longue durée, prévention, gouvernance), ONDAM (IJ)
  const dcsi = modele.buildGraph(annee, { perimetre: 'dcsi' });
  const ondam = modele.buildGraph(annee, { perimetre: 'ondam' });
  for (const a of modele.ACTEURS.filter(x => x.horsCSBM)) {
    if (dcsi.nodes[a.id] && a.horsCSBM.includes('dcsi')) ajouter('offreurs', a.id, a.label + ' (hors CSBM)', dcsi.nodes[a.id].value, 'dcsi', {});
    else if (ondam.nodes[a.id]) ajouter('offreurs', a.id, a.label + ' (ONDAM)', ondam.nodes[a.id].value, 'ondam', {});
  }

  // Postes propres à la vue ONDAM (médico-social, FIR, autres prises en
  // charge) et financeurs propres à la DCSi (entreprises, médecine du travail)
  const presentsAvant = new Set(entrees.map(e => e.id));
  for (const n of Object.values(ondam.nodes).filter(x => x.kind === 'acteur' && !presentsAvant.has(x.id) && !modele.AGG_ACTEUR_MAP[x.id])) ajouter('offreurs', n.id, n.label + ' (ONDAM)', n.value, 'ondam', {});
  for (const n of Object.values(dcsi.nodes).filter(x => x.kind === 'financeur' && !presentsAvant.has(x.id))) ajouter('financeurs', n.id, n.label + ' (DCSi)', n.value, 'dcsi', {});

  // Nœuds d'écart de la vue ONDAM (versions 0.36.0 et 0.38.0) : part d'un
  // sous-objectif que la CSBM ne mesure pas, ou CSBM au-delà du sous-objectif
  for (const n of Object.values(ondam.nodes).filter(x => x.kind === 'ecart' && x.value > 1e-9)) ajouter('offreurs', n.id, n.label + ' (vue ONDAM)', n.value, 'ondam', {});

  // Secteurs conventionnels des médecins libéraux (versions 0.53.0 et
  // 0.54.0) : chaque secteur, sélectionné dans le zoom de la famille,
  // chemin par secteur (case cochée)
  const SE = modele.SECTEURS;
  if (SE) for (const f of SE.FAMILLES) {
    const v = SE.ventilation(f, annee);
    const n = agr.nodes[f];
    if (!v || !n) continue;
    for (const s of SE.SECTEURS) {
      const id = SE.idBande(f, s.id);
      if (v.montant[s.id] > 1e-9) ajouter('offreurs', id, `${s.libelle} (${n.label.toLowerCase()})`, v.montant[s.id], 'csbm', { entite: f, isoler: true, secteurs: true, selection: id }, 1);
    }
  }

  // Modes de paiement (version 0.15.0) : sous leur offreur, qui s'ouvre
  // zoomé par mode de paiement ; chaque mode y est sélectionné
  const MO = modele.MODES;
  // groupes communs (établissements, hôpitaux publics ; version 0.90) en tête
  const nomme = id => { const f = familleOffreurs(modele, id); return f ? { label: f.libelle, value: f.blocs.reduce((t, b) => t + (agr.nodes[b] ? agr.nodes[b].value : 0), 0) } : null; };
  if (MO) for (const o of [...Object.keys(MO.COMMUNS), ...Object.keys(MO.GROUPES).filter(x => !MO.COMMUNS[x])]) {
    const liste = MO.modesAnnee(o, annee);
    const n = det.nodes[o] || agr.nodes[o] || nomme(o);
    if (!liste || !n) continue;
    ajouter('modes', 'modes.' + o, n.label, n.value, 'csbm', { entite: o, isoler: true, modes: true });
    for (const m of liste) if (m.valeur > 1e-9) ajouter('modes', m.id, m.libelle, m.valeur, 'csbm', { entite: o, isoler: true, modes: true, selection: m.id }, 1, { offreur: o });
  }

  // Professions : vue de l'offreur correspondant, ou du regroupement qui les réunit exactement
  for (const p of modele.PROFESSIONS) {
    const ids = p.actorIds.filter(id => det.nodes[id]);
    if (!ids.length) continue;
    const montant = ids.reduce((s, id) => s + det.nodes[id].value, 0);
    let cible = ids.length === 1 ? ids[0] : null;
    if (!cible) {
      const r = modele.AGG_ACTEUR_MAP[ids[0]];
      const membres = Object.keys(modele.AGG_ACTEUR_MAP).filter(id => modele.AGG_ACTEUR_MAP[id] === r);
      if (r && membres.length === ids.length && membres.every(id => ids.includes(id))) cible = r;
    }
    const etat = cible ? { entite: cible } : { entite: null, panneau: null, activeOff: offreurDeLaProfession(modele, p.id) };
    ajouter('professions', 'profession.' + p.id, p.label, montant, 'csbm', etat, 0, { note: p.id === 'exercice_coordonne' ? 'Centres de santé, maisons de santé et CPTS (estimation, totaux de la DREES).' : 'Exercice libéral (comptes de la santé), hors structures d’exercice coordonné.' });
  }

  // Intermédiaires
  for (const n of Object.values(det.nodes).filter(x => x.kind === 'interm')) ajouter('intermediaires', n.id, n.label, n.value, 'csbm', {});

  // Destinations : regroupements, puis détail
  for (const d of modele.AGG_DEST) {
    const n = agr.nodes[d.id];
    if (!n) continue;
    ajouter('destinations', d.id, d.label, n.value, 'csbm', {});
    for (const x of modele.DESTINATIONS.filter(z => z.group === d.group)) {
      const m = det.nodes[x.id];
      if (m) ajouter('destinations', x.id, x.label, m.value, 'csbm', {}, 1);
    }
  }
  // Organismes (lot 5) : montant dans le champ propre de l'organisme, sans part du périmètre
  if (donnees.organismes) for (const o of donnees.organismes.organismes) {
    const id = idEntiteOrganisme(o.id);
    const mesure = mesuresAnnee(o, annee)[0];
    const valeurs = mesure && (mesure.valeurs || {});
    const montant = valeurs && o.principal.every(k => k in valeurs) ? o.principal.reduce((s, k) => s + valeurs[k], 0) : null;
    entrees.push({
      type: 'organismes', sousType: o.type, id, libelle: o.libelle, montant, part: null, perimetre: 'csbm', niveau: 0,
      etat: { year: annee, perimetre: 'csbm', entite: id, panneau: null, isoler: false, detailler: false, modes: false, secteurs: false, intermediaires: false, selection: null },
      termes: [o.libelle, o.court, ...(synonymes[id] || [])].map(normaliser),
      champCourt: o.champ_court,
    });
  }
  // Synonymes d'un offreur seul dans son regroupement : portés par le regroupement.
  const presents = new Set(entrees.map(e => e.id));
  for (const [id, termes] of Object.entries(synonymes)) {
    if (presents.has(id)) continue;
    const r = modele.AGG_ACTEUR_MAP[id];
    const e = r && entrees.find(x => x.id === r);
    if (e) e.termes.push(...termes.map(normaliser));
  }
  return entrees;
}

// Entrée de l'index qui porte les synonymes d'un identifiant (lui-même ou son regroupement).
export function entreeDe(index, modele, id) {
  return index.find(e => e.id === id) || index.find(e => e.id === modele.AGG_ACTEUR_MAP[id]) || null;
}

function synonymesParEntite(donnees) {
  const R = donnees.recherche;
  const r = {};
  if (!R) return r;
  for (const s of R.synonymes) for (const id of [].concat(s.entites)) (r[id] = r[id] || []).push(...s.termes);
  return r;
}

// Recherche : entrées dont un terme (libellé ou synonyme) contient chaque mot
// de la requête au début d'un mot. Classement : libellé commençant par la
// requête, puis synonyme exact, puis le reste ; à égalité, montant décroissant.
export function rechercher(index, requete, limite = 12) {
  const q = normaliser(requete);
  if (!q) return [];
  const mots = q.split(' ');
  const debutDeMot = (terme, mot) => (' ' + terme).includes(' ' + mot);
  const res = [];
  for (const e of index) {
    let score = -1;
    e.termes.forEach((t, i) => {
      if (!mots.every(m => debutDeMot(t, m))) return;
      let s = 1;
      if (t === q) s = i === 0 ? 5 : 4;
      else if (t.startsWith(q)) s = i === 0 ? 3 : 2;
      // un organisme ne passe pas devant un nœud du diagramme à correspondance égale
      if (e.type === 'organismes') s -= 1.5;
      score = Math.max(score, s);
    });
    if (score >= 0) res.push({ e, score });
  }
  res.sort((a, b) => b.score - a.score || (a.e.niveau - b.e.niveau) || (b.e.montant || 0) - (a.e.montant || 0));
  return res.slice(0, limite).map(r => r.e);
}
