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
//     périmètre (totalPerimetre).

import { filtrerGraphe, contraintesDeLaVue } from './filtres.js';

export function optionsDeLaVue(modele, e) {
  const csbm = e.perimetre === 'csbm';
  const det = csbm ? { ...e.detail } : { fin: false, off: false, dest: false };
  const forces = [];
  if (csbm) {
    const ent = e.entite;
    if (ent && modele.AGG_ACTEUR_MAP[ent] && !det.off) { det.off = true; forces.push('off'); }
    if (ent && modele.DESTINATIONS.some(d => d.id === ent) && !det.dest) { det.dest = true; forces.push('dest'); }
    if (ent && modele.FIN_DETAIL.some(f => f.id === ent) && !det.fin) { det.fin = true; forces.push('fin'); }
    if (e.profession && !det.off) { det.off = true; forces.push('off'); }
  } else if (e.perimetre === 'dcsi') {
    // en DCSi, un offreur détaillé n'est visible qu'en vue détaillée
    if (e.entite && modele.AGG_ACTEUR_MAP[e.entite]) { det.off = true; forces.push('off'); }
  }
  return {
    opts: { perimetre: e.perimetre, detailFin: det.fin, detailOff: det.off, detailDest: det.dest },
    detail: det, forces: [...new Set(forces)],
  };
}

// Filtres actifs, compte tenu du périmètre.
export function filtresActifs(modele, e) {
  const prof = e.profession ? modele.PROFESSIONS.find(p => p.id === e.profession) : null;
  return {
    financeur: e.perimetre === 'ondam' ? null : e.activeFin || null,
    famille: e.perimetre === 'csbm' ? e.activeGroup || null : null,
    offreurs: prof && e.perimetre !== 'ondam' ? prof.actorIds : null,
    profession: prof,
    entite: e.isoler && e.entite ? e.entite : null,
  };
}

// Graphe de la vue : { base, graphe, filtres, forces, opts }.
// base : graphe complet de la vue ; graphe : graphe filtré (ou base).
export function grapheDeLaVue(modele, e, annee = e.year) {
  const { opts, forces, detail } = optionsDeLaVue(modele, e);
  const base = modele.buildGraph(annee, opts);
  const f = filtresActifs(modele, e);
  const actif = !!(f.financeur || f.famille || f.offreurs || f.entite);
  const graphe = actif ? filtrerGraphe(base, contraintesDeLaVue(base, modele, f)) : base;
  return { base, graphe, filtres: f, filtre: actif, forces, opts, detail };
}

// Libellé des filtres actifs (« Ménages · Salaires »).
export function libelleFiltres(modele, f, libelleEntite) {
  const parts = [];
  if (f.financeur) {
    const fin = modele.FINANCEURS.find(x => x.id === f.financeur);
    parts.push('financeur : ' + (fin ? fin.label : f.financeur));
  }
  if (f.famille) parts.push('destination : ' + (modele.GROUPS[f.famille] || {}).label);
  if (f.profession) parts.push('profession : ' + f.profession.label);
  if (f.entite) parts.push('flux de « ' + libelleEntite + ' »');
  return parts.join(' · ');
}
