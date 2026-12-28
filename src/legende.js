// Légende de la vue affichée : couleurs effectivement utilisées par les nœuds
// dessinés, regroupées par colonne, et symboles (estimation, écart de
// répartition) seulement s'ils sont présents.

import { elementsAffiches } from './export-csv.js';

export function legendeDeLaVue(graphe, modele, perimetre) {
  const { noeuds } = elementsAffiches(graphe, perimetre);
  // vue « Pathologies » (version 0.46.0) : groupes (couleur neutre), grands postes (couleurs propres)
  if (perimetre === 'pathologies') {
    const groupes = noeuds.find(n => n.kind === 'pathologie');
    const sections = [
      { id: 'groupes', titre: 'Groupes de pathologies', elements: groupes ? [{ libelle: 'Groupes, traitements et épisodes de soins', couleur: groupes.color }] : [] },
      { id: 'grands-postes', titre: 'Grands postes', elements: noeuds.filter(n => n.kind === 'grand_poste').map(n => ({ libelle: n.label, couleur: n.color })) },
    ];
    return { sections: sections.filter(s => s.elements.length), estimation: false, ecart: false };
  }
  // périmètre « Établissements » (version 0.90) : financeurs et secteurs tarifaires
  if (perimetre === 'etablissements') {
    const de = genre => noeuds.filter(n => n.genre === genre).map(n => ({ libelle: n.court || n.label, couleur: n.color }));
    const sections = [{ id: 'financeurs', titre: 'Financeurs', elements: de('financeur') }, { id: 'tarifs', titre: 'Secteurs tarifaires', elements: de('tarif') }];
    return { sections: sections.filter(s => s.elements.length), estimation: noeuds.some(n => n.prov && n.prov.statut === 'estime'), ecart: false };
  }
  const sections = [
    { id: 'financeurs', titre: 'Financeurs', elements: [] },
    { id: 'modes', titre: 'Modes de financement', elements: [] },
    { id: 'offreurs', titre: perimetre === 'professions' ? 'Lieu et mode d’exercice' : perimetre === 'csbm' ? 'Offreurs de soins' : 'Postes de dépenses', elements: [] },
    { id: 'intermediaires', titre: 'Intermédiaires', elements: [] },
    { id: 'destinations', titre: 'Destinations', elements: [] },
  ];
  const vus = new Set();
  const ajouter = (section, cle, libelle, couleur) => {
    if (vus.has(cle) || !couleur) return;
    vus.add(cle);
    section.elements.push({ libelle, couleur });
  };
  const financeurs = [...modele.FINANCEURS, ...modele.FIN_DETAIL];
  let estimation = false, ecart = false;
  for (const n of noeuds) {
    if (n.kind === 'ecart') { ecart = true; continue; }
    if (n.prov && n.prov.statut === 'estime') estimation = true;
    if (n.kind === 'financeur') {
      const f = financeurs.find(x => x.id === n.id);
      // mêmes noms que dans le diagramme (version 0.94)
      const court = perimetre === 'ondam' && modele.ONDAM_FINANCEUR ? modele.ONDAM_FINANCEUR.libelle : (f ? f.label : n.label);
      // composante d'un financeur (src/financeurs.js) : sa nuance, portée par le nœud
      ajouter(sections[0], 'f:' + n.id, court, f ? f.color : n.color);
    } else if (n.kind === 'dest') {
      const gr = modele.GROUPS[n.group];
      ajouter(sections[4], 'g:' + n.group, gr.label, gr.color);
    } else if (n.kind === 'mode') {
      const c = modele.CATS[n.cat];
      if (c) ajouter(sections[1], 'm:' + n.cat, 'Modes : ' + c.label.toLowerCase(), c.color);
    } else if (n.color) {
      ajouter(sections[n.col === 2 ? 3 : 2], 'n:' + n.id, n.label, n.color);
    } else {
      const c = modele.CATS[n.cat];
      if (c) ajouter(sections[n.col === 2 ? 3 : 2], 'c:' + n.cat, c.label, c.color);
    }
  }
  return { sections: sections.filter(s => s.elements.length), estimation, ecart };
}
