// Texte descriptif d'un nœud (fiche) et sources associées, d'après
// data/textes.json. Partagé par la fiche et l'export des données.

import { SOURCES as SOURCES_ETABLISSEMENTS } from './etablissements-vue.js';

// Composition publiée d'un nœud (organismes.json, champ « composition » d'un
// organisme qui s'y rattache ; version 0.31.2 : 31 des 32 CHR sont des CHU),
// lue dans les données plutôt qu'écrite à la main.
const NB = '\u00a0';
function compositions(organismes, id) {
  if (!organismes || !id) return [];
  return organismes.organismes.filter(o => o.composition && (o.noeuds || []).includes(id)).map(o => o.composition);
}
export function texteComposition(c) {
  return `Presque tous les ${c.libelle_ensemble} sont des ${c.libelle_dont}${NB}: «${NB}${c.citation}${NB}» selon la DREES (${c.reference_courte}).`;
}

export function texteDuNoeud(modele, textes, n, organismes = null) {
  const t = texteBrut(modele, textes, n);
  const cs = n.kind === 'financeur' ? [] : compositions(organismes, n.id);
  if (!cs.length) return t;
  return { ...t, texte: [t.texte, ...cs.map(texteComposition)].filter(Boolean).join(' '), sources: [...new Set([...t.sources, ...cs.map(c => c.source)])] };
}

function texteBrut(modele, textes, n) {
  const T = textes.fiches;
  const defaut = { texte: '', sources: ['drees_cns'] };
  // composante d'un financeur (src/financeurs.js) : description de consommation.json
  const F = modele.FINANCEURS_NIV;
  if (n.kind === 'financeur' && F && F.estNoeud(n.id)) {
    const x = F.info(n.id, modele.DEFAULT_YEAR);
    // régimes sans bloc (part financée nulle), nommés dans la fiche de leur groupe
    const sb = F.sansBloc(n.id, modele.DEFAULT_YEAR);
    const minuscule = l => (/^.[a-zà-ÿ]/.test(l) ? l[0].toLowerCase() + l.slice(1) : l);
    const mention = sb ? ` ${sb.motif} ${sb.libelles.map(minuscule).join(', ')}.` : '';
    return { texte: (x.description || '') + mention, sources: [...new Set([...(x.sources.length ? x.sources : []), 'drees_cns'])] };
  }
  if (n.kind === 'financeur') return T.financeurs[n.id] || T.financeurs.secu;
  if (n.kind === 'dest') return T.familles[n.group] || defaut;
  if (n.kind === 'ecart') return T.noeuds[n.id] || defaut;
  // mode de financement : description de consommation.json (modes_remuneration)
  if (n.kind === 'mode' && modele.MODES && modele.MODES.estMode(n.id)) {
    const m = modele.MODES.mode(n.id);
    return { texte: m.description, sources: [m.financement.source, 'drees_cns'] };
  }
  return T.noeuds[n.id] || T.categories[n.cat] || defaut;
}

// Libellés des sources d'un nœud, dans l'ordre de la fiche.
export function sourcesDuNoeud(modele, donnees, n) {
  // vue « Pathologies » (version 0.46.0) : la cartographie et sa méthode d'affectation
  if (n && ['pathologie', 'grand_poste', 'poste'].includes(n.kind)) {
    return ['ameli_cartographie', 'ameli_cartographie_methode'].map(s => donnees.sources.sources[s]).filter(s => s && s.libelle).map(s => s.libelle);
  }
  // périmètre « Établissements » (version 0.90)
  if (n && n.kind === 'etablissement') return SOURCES_ETABLISSEMENTS.map(s => donnees.sources.sources[s]).filter(s => s && s.libelle).map(s => s.libelle);
  return texteDuNoeud(modele, donnees.textes, n, donnees.organismes).sources
    .map(s => donnees.sources.sources[s])
    .filter(s => s && s.libelle)
    .map(s => s.libelle);
}
