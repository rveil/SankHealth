// Diagramme de Sankey (SVG). Portage du rendu du prototype d'origine, avec :
//   - hachures sur tous les nœuds dont le montant est estimé ;
//   - nœuds d'écart de répartition (gris hachuré, libellé en italique, montant
//     toujours affiché).

import { html } from './html.js';
import { computeGraph, linkPath, bracePath } from '../mise-en-page.js';
import { tableDesCouleurs } from './couleurs.js';
import { assurerContraste } from './contraste.js';
import { dePerimetre } from './fiche.js';
import { fmt, pct, tronquer, pctEcart } from '../format.js';
import { LIBELLES_STATUT } from '../statut.js';
import { grapheDeLaVue } from '../vue.js';
import { comparer } from '../comparaison.js';

const POLICE = "'Public Sans',sans-serif";

// Mesure d'un texte (canevas hors écran) et ajustement d'un libellé à la place
// disponible jusqu'à la colonne suivante : forme courte s'il en existe une,
// sinon troncature avec points de suspension. Le nom complet reste dans le nom
// accessible du nœud, l'infobulle et la fiche.
let toile = null;
function largeurTexte(texte, taille, poids) {
  if (!toile) toile = document.createElement('canvas').getContext('2d');
  toile.font = `${poids} ${taille}px 'Public Sans', sans-serif`;
  return toile.measureText(texte).width;
}
export function ajusterLibelle(texte, taille, poids, largeurMax, court) {
  if (!(largeurMax < Infinity) || largeurTexte(texte, taille, poids) <= largeurMax) return texte;
  if (court && largeurTexte(court, taille, poids) <= largeurMax) return court;
  const base = court && court.length < texte.length ? court : texte;
  let n = base.length - 1;
  while (n > 1 && largeurTexte(base.slice(0, n).trimEnd() + '…', taille, poids) > largeurMax) n--;
  return base.slice(0, n).trimEnd() + '…';
}

export function rendreDiagramme(app) {
  const { modele } = app.props;
  const S = app.state, P = app.palette();
  const isOndam = S.perimetre === 'ondam';
  const ondamMode = S.perimetre !== 'csbm';
  const { W, H } = app.taille();
  // graphe de la vue : niveau de détail effectif, filtres (lot 3)
  const vue = grapheDeLaVue(modele, S);
  const det = vue.detail;
  // marge gauche : celle de la page (24 px, 16 px sur petit écran), convertie
  // en unités du dessin quand celui-ci est réduit, pour aligner le diagramme
  // sur les bandes au-dessus ; marge droite : la place des libellés de la
  // dernière colonne, et des accolades quand les destinations sont détaillées
  const padL = Math.min(60, (S.marge || 24) * (S.Wc > 0 ? W / S.Wc : 1));
  const dims = { w: W, h: H, padL, padR: ondamMode || det.dest ? 322 : 200, padY: 26, nodeW: 13, gap: 5, groupGap: isOndam ? 44 : 16 };
  const g = computeGraph(vue.graphe, dims, S.yOver, modele.GROUPS);
  app.vue = vue;
  app.graph = g;
  app.couleurs = tableDesCouleurs(g, modele);
  // comparaison d'années (lot 4 du lot 3) : écarts par nœud et par flux
  const comp = app.comparaison = S.comparer ? comparer(modele, g, S, S.comparer) : null;
  const ecartNoeud = n => (comp && comp.noeuds[n.id] && comp.noeuds[n.id].pct != null ? ' (' + pctEcart(comp.noeuds[n.id].pct) + ')' : '');
  const { z, px, py } = S;
  // nœud mis en avant : survolé, sinon l'entité choisie
  const hov = app.enAvant();
  const deLaVue = dePerimetre(modele.PERIMETRES[S.perimetre].libelle);
  // texte coloré sur le fond du diagramme : couleur ajustée au contraste AA
  const lisible = c => assurerContraste(c, P.bg, 4.5);

  // ----- flux -----
  const liens = g.links
    .filter(l => !ondamMode || l.kind === 'fin')
    .sort((a, b) => app.linkOpacity(a) - app.linkOpacity(b))
    .map(l => html`<path key=${l.a + '>' + l.b} d=${linkPath(l)} fill="none" stroke=${app.linkColor(l)}
      stroke-width=${l.width} stroke-opacity=${app.linkOpacity(l)} stroke-linecap="butt" style="transition: stroke-opacity .2s" />`);

  // ----- limite droite des libellés : colonne suivante, ou accolades -----
  const xAccoladesOndam = (() => {
    const col1 = Object.values(g.nodes).filter(n => n.col === 1);
    return col1.length ? Math.max(...col1.map(n => n.x)) + 150 : dims.w / 2;
  })();
  const accoladesAval = !ondamMode && g.groups.some(gr => gr.count >= 2);
  const limiteDroite = n => {
    if (isOndam) return n.col === 0 ? g.colX(1) - 4 : xAccoladesOndam - 4;
    if (ondamMode) return n.col === 0 ? g.colX(1) - 4 : Infinity;
    if (n.col < 3) return g.colX(g.suivante ? g.suivante(n.col) : n.col + 1) - 4;
    return accoladesAval ? dims.w - 148 - 4 : Infinity;
  };
  const financeursCourts = Object.fromEntries([...modele.FINANCEURS, ...modele.FIN_DETAIL].map(f => [f.id, f.short]));

  // ----- nœuds et libellés -----
  const noeuds = [], libelles = [];
  // emprises des libellés et des nœuds (unités du diagramme) : un montant de
  // flux qui en recouvrirait une n'est pas affiché
  const obstacles = [];
  const boiteTexte = (x, y, texte, taille, poids, ancre = 'start') => {
    const w = largeurTexte(texte, taille, poids), x0 = ancre === 'middle' ? x - w / 2 : x;
    return { x0, x1: x0 + w, y0: y - taille * 0.8, y1: y + taille * 0.25 };
  };
  // ordre du document (et de tabulation) : colonne par colonne, de haut en bas
  Object.values(g.nodes).sort((a, b) => a.col - b.col || a.y - b.y).forEach(n => {
    if (ondamMode && n.col >= 2) return;
    const dimv = app.nodeDim(n), fill = app.nodeColor(n), ecart = n.kind === 'ecart';
    const estime = ecart || (n.prov && n.prov.statut === 'estime');
    const nom = `${n.label} : ${fmt(n.value)}, ${pct(n.value, g.totalPerimetre)} ${deLaVue}, ${LIBELLES_STATUT[n.prov ? n.prov.statut : 'estime'].toLowerCase()}`;
    // bloc sélectionné (dans un zoom : la sélection, à défaut le bloc zoomé) : contour marqué
    const entite = (S.isoler ? S.selection || S.entite : S.entite) === n.id;
    noeuds.push(html`<g key=${'n' + n.id} class=${'hf-noeud' + (entite ? ' entite' : '')} style="cursor: pointer; transition: opacity .2s" opacity=${dimv} data-noeud=${n.id} data-col=${n.col}
        tabindex="0" role="button" aria-label=${nom}
        onPointerEnter=${app.onNodeEnter(n.id)} onPointerLeave=${app.onNodeLeave(n.id)}
        onFocus=${app.onNodeFocus(n.id)} onBlur=${app.onNodeBlur(n.id)} onKeyDown=${app.onNodeKey(n.id)}
        onPointerDown=${app.onNodeDown(n.id)} onClick=${app.onNodeClick(n.id)}>
      <rect x=${n.x} y=${n.y} width=${n.w} height=${n.h} rx="2" fill=${fill} stroke=${entite ? P.ink : P.halo} stroke-width=${entite ? 2 : 0.7} />
      ${estime ? html`<rect x=${n.x} y=${n.y} width=${n.w} height=${n.h} rx="2" fill="url(#hf-hatch)" opacity="0.5" pointer-events="none" />` : null}
    </g>`);
    const lc = { 'font-family': POLICE, 'paint-order': 'stroke', stroke: P.halo, 'stroke-width': 3, 'stroke-linejoin': 'round', 'pointer-events': 'none', style: 'transition: opacity .2s', opacity: dimv };
    const cy = n.y + n.h / 2, big = n.h > (n.col === 0.5 ? 24 : 9) && !ecart;
    const taille = n.col === 0 && !ecart ? 12.5 : 11.5, poids = n.col === 0 && !ecart ? 700 : 600;
    const txt0 = n.kind === 'dest' ? tronquer(n.label, 30) : n.label;
    const xTexte = n.x + n.w + 6;
    const txt = ecart ? txt0 : ajusterLibelle(txt0, taille, poids, limiteDroite(n) - xTexte, financeursCourts[n.id] || n.court);
    // nœud d'écart : libellé et montant sur une seule ligne, pour rester dans
    // l'emprise du nœud (souvent placé en bas de colonne)
    const valeurEcart = ecart ? html`<tspan font-style="normal" font-size="10.5">${' · ' + fmt(n.value)}</tspan>` : null;
    // vue ONDAM : un poste seul dans son sous-objectif n'est pas libellé, le
    // libellé du sous-objectif (accolade) suffit et ne doit pas le chevaucher
    const soSeul = isOndam && n.so && (modele.SO.find(so => so.id === n.so) || { postes: [] }).postes.length === 1;
    obstacles.push({ x0: n.x, x1: n.x + n.w, y0: n.y, y1: n.y + n.h });
    if (!soSeul) obstacles.push(boiteTexte(xTexte, big ? cy - 1 : cy + 3, typeof txt === 'string' ? txt + (ecart ? ' · ' + fmt(n.value) : '') : String(txt), taille, poids));
    if (!soSeul) libelles.push(html`<text key=${'l' + n.id} data-col=${n.col} x=${xTexte} y=${big ? cy - 1 : cy + 3} text-anchor="start"
      font-size=${taille} font-weight=${poids}
      font-style=${ecart ? 'italic' : null} fill=${ecart ? P.muted : P.ink} ...${lc}>${txt}${valeurEcart}</text>`);
    // montant du nœud : toujours si sa colonne est agrégée, au survol seulement
    // si elle est détaillée ; dans la vue isolée, toujours pour les offreurs
    const colDetailed = (n.kind === 'financeur' && det.fin) || (n.kind === 'acteur' && det.off && !vue.filtres.entite) || (n.kind === 'dest' && det.dest);
    const showVal = isOndam || ecart ? false : (!colDetailed || hov === n.id);
    if (showVal && (big || hov === n.id)) {
      obstacles.push(boiteTexte(n.x + n.w + 6, cy + 11, fmt(n.value) + ecartNoeud(n), 10.5, 600));
      libelles.push(html`<text key=${'v' + n.id} data-col=${n.col} x=${n.x + n.w + 6} y=${cy + 11} text-anchor="start" font-size="10.5" font-weight="600" fill=${P.muted} ...${lc}>${fmt(n.value) + ecartNoeud(n)}</text>`);
    }
  });

  // ----- accolades : familles de destinations, ou sous-objectifs en vue ONDAM -----
  const accolades = [];
  if (isOndam) {
    const col1 = Object.values(g.nodes).filter(n => n.col === 1);
    const xB = xAccoladesOndam;
    modele.SO.forEach(so => {
      const arr = col1.filter(n => n.so === so.id).sort((a, b) => a.y - b.y);
      if (!arr.length) return;
      const y0 = Math.min(...arr.map(n => n.y)), y1 = Math.max(...arr.map(n => n.y + n.h));
      const total = arr.reduce((s, n) => s + n.value, 0);
      const col = app.nodeColor(arr[0]);
      const ym = (y0 + y1) / 2;
      accolades.push(html`<path key=${'ob' + so.id} d=${bracePath(xB, y0 + 1, y1 - 1, 11)} fill="none" stroke=${col} stroke-width="1.8" opacity="0.85" />`);
      accolades.push(html`<text key=${'obt' + so.id} x=${xB + 20} y=${ym - 2} text-anchor="start" font-size="14" font-weight="700" fill=${lisible(col)} font-family=${POLICE}>${so.libelle}</text>`);
      accolades.push(html`<text key=${'obv' + so.id} x=${xB + 20} y=${ym + 14} text-anchor="start" font-size="12" font-weight="600" fill=${P.muted} font-family=${POLICE}>${'≈ ' + fmt(total)}</text>`);
    });
  } else {
    const xB = dims.w - 148;
    g.groups.forEach(gr => {
      if (gr.count < 2) return;
      const ym = (gr.y0 + gr.y1) / 2;
      accolades.push(html`<path key=${'br' + gr.group} d=${bracePath(xB, gr.y0 + 1, gr.y1 - 1, 9)} fill="none" stroke=${gr.color} stroke-width="1.6" opacity="0.8" />`);
      accolades.push(html`<text key=${'brt' + gr.group} x=${xB + 16} y=${ym - 3} text-anchor="start" font-size="12.5" font-weight="700" fill=${lisible(gr.color)} font-family=${POLICE}>${gr.label}</text>`);
      accolades.push(html`<text key=${'brv' + gr.group} x=${xB + 16} y=${ym + 11} text-anchor="start" font-size="10.5" font-weight="600" fill=${P.muted} font-family=${POLICE}>${fmt(gr.total)}</text>`);
    });
  }

  // ----- titres de colonnes -----
  const col1Cap = S.perimetre === 'csbm' ? 'OFFREURS DE SOINS' : 'POSTES DE DÉPENSES';
  const capT = ondamMode ? ['FINANCEURS', col1Cap, '', ''] : ['FINANCEURS', col1Cap, null, 'DESTINATIONS'];
  const capCols = ondamMode ? [0, 1] : [0, 1, 3];
  const cap = (key, x, anchor, texte) => html`<text key=${key} x=${x} y="13" text-anchor=${anchor} font-size="10.5" font-weight="700" letter-spacing="0.1em" fill=${P.muted} font-family=${POLICE}>${texte}</text>`;
  // chaque titre part du bord gauche de sa colonne de nœuds
  const titres = capCols.map(c => cap('cap' + c, g.colX(c), 'start', capT[c]));
  if (isOndam) titres.push(cap('capO', g.colX(1) + 170, 'start', 'SOUS-OBJECTIFS ONDAM'));
  // largeur d'un titre (lettres espacées de 0,1 em)
  const largeurTitre = t => largeurTexte(t, 10.5, 700) + t.length * 1.05;
  // Colonnes optionnelles (version 0.22.0) : leur titre est un bouton, grisé
  // quand la vue ne s'y prête pas, enfoncé quand la colonne est affichée.
  const entetes = [];
  const entete = ({ cle, x, formes, place, etat, libelle, titre, activer }) => {
    const texte = formes.find(f => largeurTitre(f) + 12 <= place) || formes[formes.length - 1];
    const w = largeurTitre(texte) + 12, grise = etat === 'grise', enfonce = etat === 'enfonce';
    const clavier = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (!grise) activer(); } };
    entetes.push(html`<g key=${cle} class=${'hf-entete-col ' + etat} data-entete=${cle} role="button" tabindex=${grise ? '-1' : '0'}
        aria-disabled=${grise ? 'true' : 'false'} aria-pressed=${enfonce ? 'true' : 'false'} aria-label=${libelle}
        onClick=${grise ? null : activer} onKeyDown=${clavier} style=${{ cursor: grise ? 'default' : 'pointer' }}>
      <title>${titre}</title>
      <rect data-entete-fond="" x=${x - 6} y="1" width=${w} height="17" rx="8.5" fill=${enfonce ? P.accent : grise ? 'none' : P.bg}
        stroke=${grise ? 'none' : P.accent} stroke-width="1.2" />
      <text x=${x} y="13" font-size="10.5" font-weight="700" letter-spacing="0.1em" font-family=${POLICE}
        fill=${enfonce ? P.surAccent : grise ? P.muted : P.accent} opacity=${grise ? 0.5 : 1}>${texte}</text>
    </g>`);
  };
  // « Modes de rémunération », entre les financeurs et les offreurs (hors ONDAM)
  const optionnelles = app.colonnesOptionnelles ? app.colonnesOptionnelles() : null;
  if (!isOndam && optionnelles) {
    const o = optionnelles.modes;
    const x = g.avecModes ? g.colX(0.5) : Math.max(g.colX(0) + largeurTitre(capT[0]) + 20, (g.colX(0) + g.colX(1)) / 2 - 60);
    const place = g.colX(1) - x - 8;
    entete({
      cle: 'modes', x, place, etat: o.etat, formes: ['MODES DE RÉMUNÉRATION', 'RÉMUNÉRATION', 'MODES'],
      libelle: 'Modes de rémunération', titre: o.titre, activer: o.activer,
    });
  }
  // « Intermédiaires », entre les offreurs et les destinations (CSBM)
  if (!ondamMode && optionnelles) {
    const o = optionnelles.intermediaires;
    entete({
      cle: 'intermediaires', x: g.colX(2), place: g.colX(3) - g.colX(2) - 8, etat: o.etat, formes: ['INTERMÉDIAIRES', 'INTERM.'],
      libelle: 'Intermédiaires', titre: o.titre, activer: o.activer,
    });
  }

  // ----- montants des flux : au survol d'un nœud, ou dans une vue filtrée -----
  const montants = [];
  let aMontrer = null;
  if (!isOndam) {
    if (hov) aMontrer = g.links.filter(l => (l.a === hov || l.b === hov) && (!ondamMode || l.kind === 'fin'));
    // vue filtrée : flux assez épais, hors financement (les financeurs portent déjà leur montant)
    else if (g.filtre) aMontrer = g.links.filter(l => (!ondamMode || l.kind === 'fin') && (ondamMode || g.nodes[l.a].col > 0) && l.width >= 8);
  }
  if (aMontrer) {
    // les plus gros flux d'abord ; un montant qui recouvrirait un libellé, un
    // nœud ou un autre montant n'est pas affiché (il reste dans l'infobulle,
    // la fiche et le tableau des flux)
    const coupe = (a, b) => a.x0 < b.x1 + 1 && b.x0 < a.x1 + 1 && a.y0 < b.y1 + 1 && b.y0 < a.y1 + 1;
    aMontrer.slice().sort((p, q) => q.value - p.value).forEach(l => {
      if (l.width < 2 && !hov) return; // évite de surcharger une vue filtrée
      const mx = (l.sx + l.tx) / 2, my = (l.sy + l.ty) / 2;
      const b = boiteTexte(mx, my + 3, fmt(l.value), 10.5, 700, 'middle');
      if (obstacles.some(o => coupe(o, b))) return;
      obstacles.push(b);
      montants.push(html`<text key=${'c' + l.a + l.b} data-montant="" x=${mx} y=${my + 3} text-anchor="middle" font-size="10.5" font-weight="700" fill=${P.ink}
        paint-order="stroke" stroke=${P.halo} stroke-width="3" stroke-linejoin="round" pointer-events="none">${fmt(l.value)}</text>`);
    });
  }

  return html`<svg width="100%" height="100%" viewBox=${`0 0 ${dims.w} ${dims.h}`} role="group"
      aria-label=${`Diagramme des flux financiers, ${modele.PERIMETRES[S.perimetre].libelle} ${S.year}${g.filtre ? ', vue filtrée' : ''}`} aria-describedby="hf-diagramme-aide"
      style=${{ display: 'block', cursor: app.action && app.action.t === 'pan' ? 'grabbing' : 'grab' }}>
    <defs>
      <pattern id="hf-hatch" width="5" height="5" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
        <line x1="0" y1="0" x2="0" y2="5" stroke=${P.halo} stroke-width="1.4" />
      </pattern>
    </defs>
    <rect x="0" y="0" width=${dims.w} height=${dims.h} fill=${P.bg} onPointerDown=${app.onBgDown} onClick=${app.onBgClick} />
    <g transform=${`translate(${px},${py}) scale(${z})`}>
      <g opacity="0.96" aria-hidden="true">${liens}</g>
      <g>${noeuds}</g>
      <g aria-hidden="true">${accolades}</g>
      <g aria-hidden="true">${libelles}</g>
      <g aria-hidden="true">${montants}</g>
      <g aria-hidden="true">${titres}</g>
      <g>${entetes}</g>
    </g>
  </svg>`;
}
