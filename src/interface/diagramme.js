// Diagramme de Sankey (SVG). Portage du rendu du prototype d'origine, avec :
//   - hachures sur tous les nœuds dont le montant est estimé ;
//   - nœuds d'écart de répartition (gris hachuré, libellé en italique, montant
//     toujours affiché).

import { html } from './html.js';
import { computeGraph, linkPath, bracePath } from '../mise-en-page.js';
import { FAMILLES } from '../etablissements.js';
import { tableDesCouleurs } from './couleurs.js';
import { couleurDuStyle, contourNoeud } from './styles-dessin.js';
import { assurerContraste } from './contraste.js';
import { dePerimetre } from './fiche.js';
import { fmt, pct, tronquer, pctEcart } from '../format.js';
import { LIBELLES_STATUT } from '../statut.js';
import { grapheDeLaVue, nomsReferences } from '../vue.js';
import { comparer, cleFlux } from '../comparaison.js';
import { PART_DE as PART_ETABLISSEMENTS } from '../etablissements-vue.js';
import { descriptionEcart, descriptionEcartNoeud, referenceComparaison } from '../differentiel.js';
import { indicesPrix, inflationPeriode } from '../inflation.js';
import { reperesOndam, md1 } from '../ondam-vote.js';

const POLICE = "'Public Sans',sans-serif";
const PLANCHER_TEXTE = 10; // px à l'écran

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
  // vue « Pathologies » (version 0.46.0) : trois colonnes, groupes › grands postes › postes, tous les flux dessinés
  // (« pathos » : vue à part ; de même le périmètre « Établissements », version 0.90, en quatre colonnes)
  const etab = S.perimetre === 'etablissements';
  const pathos = S.perimetre === 'pathologies' || etab;
  // vue « Professions » (version 0.75.0) : la mise en page de la CSBM, colonne des professions à droite
  const metiers = S.perimetre === 'professions';
  const csbm = S.perimetre === 'csbm' || metiers;
  const ondamMode = !csbm && !pathos;
  const { W, H, Vw, Vh, e } = app.taille();
  // Plancher de lisibilité (version 0.48.0) : aucun texte du dessin ne passe
  // sous 10 px à l'écran. F agrandit tailles et interlignes quand le dessin
  // est réduit (e < 0,95) ; il vaut 1 sur grand écran. Au toucher, la zone
  // des titres de colonnes est assez haute pour des cibles de 44 px.
  const F = Math.max(1, PLANCHER_TEXTE / (10.5 * e));
  const tactile = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
  const padY = Math.round(tactile ? Math.max(26 * F, 46 / e) : 26 * F);
  // graphe de la vue : niveau de détail effectif, filtres (lot 3)
  const vue = grapheDeLaVue(modele, S);
  const det = vue.detail;
  // marge gauche : celle de la page (24 px, 16 px sur petit écran), convertie
  // en unités du dessin quand celui-ci est réduit, pour aligner le diagramme
  // sur les bandes au-dessus ; marge droite : la place des libellés de la
  // dernière colonne, et des accolades quand les destinations sont détaillées
  const padL = Math.min(60, (S.marge || 24) / e);
  // Colonnes à place fixe (version 0.23.0), affichées ou non : en CSBM, cinq
  // colonnes équidistantes (financeurs, modes de financement, offreurs,
  // intermédiaires, destinations) ; en DCSi, trois (financeurs, modes,
  // postes) ; en ONDAM, les postes et leurs sous-objectifs occupent toute la largeur (demande de l'auteur,
  // version 0.89 ; les postes étaient au tiers) : à droite des postes, la place de leurs libellés, celle de
  // l'accolade, puis le nom le plus long des sous-objectifs et les boutons flottants ; le reste va aux flux.
  // La marge droite ne dépend plus du détail des destinations.
  const ondam = (() => {
    if (!isOndam) return null;
    // petit écran : la partie visible du dessin, pour que les sous-objectifs restent à l'écran
    const libre = Math.min(W, Vw) - padL - 26 - 20 - Math.max(...modele.SO.map(so => largeurTexte(so.libelle, 14 * F, 700))) - 56 / e;
    const libelles = Math.min(250, Math.max(150, libre * 0.32));
    return { libelles, position: Math.max(1 / 3, (13 + libre - libelles) / (W - padL - 322 - 13)) };
  })();
  const positions = csbm ? { 0: 0, 0.5: 0.25, 1: 0.5, 2: 0.75, 3: 1 }
    : isOndam ? { 0: 0, 1: ondam.position } : etab ? { 0: 0, 1: 0.32, 2: 0.66, 3: 1 } : pathos ? { 0: 0, 1: 0.5, 2: 1 } : { 0: 0, 0.5: 0.5, 1: 1 };
  // place d'un nom et d'un montant par bloc : périmètre « Établissements », et zoom de la CSBM sur les établissements
  // de santé ou l'une de leurs familles (version 0.90.2)
  const aere = etab || (S.perimetre === 'csbm' && S.isoler && ['fam_etablissements', ...FAMILLES].includes(S.entite));
  const dims = { w: W, h: H, padL, padR: pathos ? 300 : 322, padY, nodeW: 13, gap: pathos ? 4 : 5, groupGap: isOndam ? 44 : 16, positions, intermediairesHorsFlux: !pathos, pasLibelle: 12 * F, pasNoeuds: aere ? 30 * F : 0, dansLeCadre: pathos || aere };
  const g = computeGraph(vue.graphe, dims, S.yOver, modele.GROUPS);
  app.vue = vue;
  app.graph = g;
  const style = app.styleDessin();
  app.couleurs = tableDesCouleurs(g, modele, c => couleurDuStyle(c, style));
  // comparaison d'années (lot 4 du lot 3) : écarts par nœud et par flux
  const comp = app.comparaison = S.comparer ? comparer(modele, g, S, S.comparer) : null;
  // référence : inflation de la période (par défaut) ou croissance du total de la vue
  if (comp) {
    comp.noms = nomsReferences(modele, S);
    comp.reference = referenceComparaison(comp, S.reference, inflationPeriode(indicesPrix(app.props.donnees), comp.annee, app.anneeVue()), comp.noms);
  }
  const ecartNoeud = n => (comp && comp.noeuds[n.id] && comp.noeuds[n.id].pct != null ? ' (' + pctEcart(comp.noeuds[n.id].pct) + ')' : '');
  const restriction = !g.filtre ? '' : vue.filtres.vue.length ? ', vue filtrée' : ', vue zoomée';
  const { z, px, py } = S;
  // nœud mis en avant : survolé, sinon l'entité choisie
  const hov = app.enAvant();
  const deLaVue = etab ? PART_ETABLISSEMENTS : pathos ? 'du total de la cartographie' : dePerimetre(modele.PERIMETRES[S.perimetre].libelle);
  // texte coloré sur le fond du diagramme : couleur ajustée au contraste AA
  const lisible = c => assurerContraste(c, P.bg, 4.5);

  // ----- flux -----
  const fluxDessine = l => !ondamMode || l.kind === 'fin' || (l.kind === 'ecart' && g.nodes[l.b] && g.nodes[l.b].col <= 1);
  const liens = g.links
    // aval masqué (ONDAM, DCSi) : flux de financement, et flux d'écart entre
    // financeurs et postes (vue ONDAM, version 0.36.0)
    .filter(l => fluxDessine(l))
    .sort((a, b) => app.linkOpacity(a) - app.linkOpacity(b))
    .map(l => html`<path key=${cleFlux(l)} d=${linkPath(l)} fill="none" stroke=${app.linkColor(l)}
      stroke-width=${l.width} stroke-opacity=${app.linkOpacity(l)} stroke-linecap="butt" style="transition: stroke-opacity .2s" data-classe=${comp ? app.classeEcart(l) : null}>${comp ? html`<title>${g.nodes[l.a].label} → ${g.nodes[l.b].label} : ${descriptionEcart(comp, g, l).texte}</title>` : null}</path>`);

  // ----- limite droite des libellés : colonne suivante, ou accolades -----
  const xAccoladesOndam = (() => {
    const col1 = Object.values(g.nodes).filter(n => n.col === 1);
    return isOndam && col1.length ? Math.max(...col1.map(n => n.x)) + 13 + ondam.libelles : dims.w / 2;
  })();
  const accoladesAval = !ondamMode && g.groups.some(gr => gr.count >= 2);
  // accolades par métier (version 0.88) : leurs blocs ont un libellé court, elles prennent plus de place
  const parMetier = g.groups.some(gr => gr.metier);
  const sousAccolade = n => parMetier && !!n.metier && g.groups.some(gr => gr.group === n.metier.profession && gr.count >= 2);
  // abscisse des accolades : juste après le plus long de ces libellés courts ; sinon, une place fixe à droite
  const courts = Object.values(g.nodes).filter(n => sousAccolade(n));
  const xAccolades = courts.length ? Math.max(...courts.map(n => n.x + n.w + 6 + largeurTexte(n.dansMetier || n.court, 11.5 * F, 600))) + 12 : dims.w - 148;
  // Secteurs conventionnels (version 0.54.0) : une vue ne montre qu'un
  // découpage. Les secteurs d'un même bloc (zoom sur une spécialité, case
  // cochée au zoom des médecins libéraux, des généralistes ou des
  // spécialistes) portent le nom de leur secteur ; les blocs d'un même secteur
  // (zoom sur un secteur), le nom de leur bloc. Le nom complet (« bloc —
  // secteur ») reste dans l'infobulle, la fiche et les exports.
  const freres = {};
  Object.values(g.nodes).forEach(n => { if (n.secteurDe) freres[n.secteurDe] = (freres[n.secteurDe] || 0) + 1; });
  const nomSecteur = n => freres[n.secteurDe] > 1;
  const colonnesPleines = [0, 0.5, 1, 2, 3].filter(c => Object.values(g.nodes).some(n => n.col === c));
  // jamais au-delà du bord du dessin (version 0.78.0 : un libellé long prend sa forme courte)
  const limiteDroite = n => Math.min(dims.w - 4, limiteColonne(n));
  const limiteColonne = n => {
    if (pathos) return n.col < (etab ? 3 : 2) ? g.colX(n.col + 1) - 4 : Infinity;
    if (isOndam) return n.col === 0 ? g.colX(1) - 4 : xAccoladesOndam - 4;
    if (ondamMode) return n.col === 0 ? g.colX(1) - 4 : Infinity;
    // colonne suivante qui a des nœuds (version 0.71.0 : une colonne optionnelle vide laisse sa place)
    if (n.col < 3) { const c = colonnesPleines.find(x => x > n.col); return c != null ? g.colX(c) - 4 : (accoladesAval ? xAccolades - 4 : Infinity); }
    return accoladesAval && (!parMetier || sousAccolade(n)) ? xAccolades - 4 : Infinity;
  };
  const financeursCourts = Object.fromEntries([...modele.FINANCEURS, ...modele.FIN_DETAIL].map(f => [f.id, f.short]));
  // vue ONDAM : le financeur est celui de l'objectif (régimes obligatoires), pas le financeur combiné de la CSBM
  if (isOndam && modele.ONDAM_FINANCEUR && modele.ONDAM_FINANCEUR.court) financeursCourts.secu = modele.ONDAM_FINANCEUR.court;

  // ----- nœuds et libellés -----
  // Un nœud assez haut porte son montant sous son libellé, si la place va
  // jusqu'au libellé du nœud suivant de sa colonne (version 0.23.0 : les
  // petits nœuds serrés, membres d'un offreur par exemple, ne superposent plus
  // leur montant au libellé voisin) ; sinon, son libellé seul, centré.
  const deuxLignes = {};
  const parColonne = {};
  Object.values(g.nodes).forEach(n => (parColonne[n.col] = parColonne[n.col] || []).push(n));
  Object.values(parColonne).forEach(arr => {
    arr.sort((a, b) => a.y - b.y);
    let hautSuivant = Infinity;
    for (let i = arr.length - 1; i >= 0; i--) {
      const n = arr[i], cy = n.y + n.h / 2;
      // établissements de santé : la mise en page réserve la place du montant, même sous un bloc très mince
      // métiers détaillés : le montant ne vient qu'au survol, le libellé reste centré sur son bloc
      deuxLignes[n.id] = !(parMetier && n.metier) && n.h > (aere ? 0 : n.col === 0.5 ? 24 : 9) * F && n.kind !== 'ecart' && cy + 13 * F <= hautSuivant;
      hautSuivant = (deuxLignes[n.id] ? cy - F : cy + 3 * F) - 10 * F;
    }
  });
  // Zone sensible des blocs (12 décembre 2026, constat 14 du contrôle de
  // l'affichage du 11 décembre) : un bloc fait 13 unités de large, soit 10 à
  // 13 px à l'écran. Un tracé transparent posé sur le bloc (un tracé et non un
  // rectangle : le bloc reste le seul rectangle du nœud) porte sa cible à 24 px
  // (44 px au toucher) : en largeur, de part et d'autre du bloc, sauf dans la
  // première colonne, alignée sur la marge de la page, où elle ne s'étend que
  // vers la droite, côté du libellé ; en hauteur, sans dépasser la moitié de
  // l'espace qui le sépare de ses voisins de colonne, ni sortir du dessin.
  const cible = (tactile ? 44 : 24) / (e * (S.z || 1));
  const zones = {};
  Object.values(parColonne).forEach(arr => arr.forEach((n, i) => {
    const avant = i > 0 ? (n.y - (arr[i - 1].y + arr[i - 1].h)) / 2 : Infinity, apres = i < arr.length - 1 ? (arr[i + 1].y - (n.y + n.h)) / 2 : Infinity;
    const dy = Math.max(0, (cible - n.h) / 2);
    const haut = Math.max(0, Math.min(dy, avant, n.y)), bas = Math.max(0, Math.min(dy, apres, dims.h - (n.y + n.h)));
    const ext = Math.max(0, cible - n.w), gauche = n.col === 0 ? 0 : ext / 2;
    zones[n.id] = { x: n.x - gauche, y: n.y - haut, w: n.w + ext, h: n.h + haut + bas };
  }));
  // Libellés serrés (petits nœuds d'une colonne détaillée) : un libellé qui
  // en chevaucherait un autre, d'un nœud plus important, n'est pas dessiné ;
  // il reste au survol, dans l'infobulle, la fiche et le tableau des flux.
  // Depuis la version 0.46.0, un nœud dont le libellé et le montant ne
  // tiennent pas garde son libellé seul s'il tient sur une ligne ; un montant
  // n'est jamais dessiné sans son libellé.
  const masque = {};
  // (bloc seul dans son sous-objectif, famille comprise depuis la version 0.94 : l'accolade porte déjà son nom et son montant)
  const parSO = {};
  if (isOndam) Object.values(g.nodes).forEach(n => { if (n.so) parSO[n.so] = (parSO[n.so] || 0) + 1; });
  const sansLibelle = n => isOndam && n.so && parSO[n.so] === 1 && n.kind !== 'ecart';
  Object.values(parColonne).forEach(arr => {
    const places = [];
    arr.filter(n => !sansLibelle(n)).sort((a, b) => (b.kind === 'ecart') - (a.kind === 'ecart') || b.value - a.value).forEach(n => {
      const cy = n.y + n.h / 2;
      const libre = (haut, bas) => !places.some(p => haut < p.bas - 0.5 && p.haut < bas - 0.5);
      if (deuxLignes[n.id] && libre(cy - 10.5 * F, cy + 13.5 * F)) places.push({ haut: cy - 10.5 * F, bas: cy + 13.5 * F });
      else if (libre(cy - 6.5 * F, cy + 5.5 * F)) { deuxLignes[n.id] = false; places.push({ haut: cy - 6.5 * F, bas: cy + 5.5 * F }); }
      else masque[n.id] = true;
    });
  });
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
    const de = descriptionEcartNoeud(comp, n);
    const nom = `${n.label} : ${fmt(n.value)}, ${pct(n.value, g.totalPerimetre)} ${deLaVue}, ${LIBELLES_STATUT[n.prov ? n.prov.statut : 'estime'].toLowerCase()}${de ? `, croissance depuis ${comp.annee}${de.pct != null ? ' ' + pctEcart(de.pct) : ''}, ${de.texte.charAt(0).toLowerCase() + de.texte.slice(1)}` : ''}`;
    // bloc sélectionné (dans un zoom : la sélection, à défaut le bloc zoomé) : contour marqué
    const entite = (S.isoler ? S.selection || S.entite : S.entite) === n.id;
    noeuds.push(html`<g key=${'n' + n.id} class=${'hf-noeud' + (entite ? ' entite' : '')} style="cursor: pointer; transition: opacity .2s" opacity=${dimv} data-noeud=${n.id} data-col=${n.col}
        tabindex="0" role="button" aria-label=${nom}
        onPointerEnter=${app.onNodeEnter(n.id)} onPointerLeave=${app.onNodeLeave(n.id)}
        onFocus=${app.onNodeFocus(n.id)} onBlur=${app.onNodeBlur(n.id)} onKeyDown=${app.onNodeKey(n.id)}
        onPointerDown=${app.onNodeDown(n.id)} onClick=${app.onNodeClick(n.id)}>
      <rect x=${n.x} y=${n.y} width=${n.w} height=${n.h} rx="2" fill=${fill} stroke=${contourNoeud(style, entite, P).stroke} stroke-width=${contourNoeud(style, entite, P).width} />
      ${estime ? html`<rect x=${n.x} y=${n.y} width=${n.w} height=${n.h} rx="2" fill="url(#hf-hatch)" opacity="0.5" pointer-events="none" />` : null}
      ${zones[n.id] ? html`<path class="hf-zone-noeud" d=${`M${zones[n.id].x},${zones[n.id].y}h${zones[n.id].w}v${zones[n.id].h}h${-zones[n.id].w}z`} fill="transparent" />` : null}
    </g>`);
    // un libellé se clique comme son bloc (sélection, puis zoom) : il ne compte pas comme un clic dans le vide du diagramme (version 0.45.0)
    const lc = { 'font-family': POLICE, 'paint-order': 'stroke', stroke: P.halo, 'stroke-width': 3, 'stroke-linejoin': 'round', style: 'cursor: pointer; transition: opacity .2s', opacity: dimv,
      onPointerDown: app.onNodeDown(n.id), onClick: app.onNodeClick(n.id) };
    const cy = n.y + n.h / 2, big = deuxLignes[n.id] || (parMetier && !!n.metier && hov === n.id);
    const taille = (n.col === 0 && !ecart ? 12.5 : 11.5) * F, poids = n.col === 0 && !ecart ? 700 : 600;
    // métier d'un seul bloc : son nom et son montant, sans accolade
    const seul = parMetier && !!n.metier && !sousAccolade(n);
    const txt0 = sousAccolade(n) && n.dansMetier ? n.dansMetier : seul && n.label.length > 30 ? n.metierLibelle : n.kind === 'dest' ? tronquer(n.metier && n.label.length > 30 ? n.court : n.label, 30) : n.secteurDe ? (nomSecteur(n) ? n.libelleBande : n.libelleBloc) : n.label;
    const xTexte = n.x + n.w + 6;
    // nœud d'écart (version 0.38.0) : libellé ajusté lui aussi, place du montant déduite
    const txt = ecart
      ? ajusterLibelle(txt0, taille, poids, limiteDroite(n) - xTexte - largeurTexte(' · ' + fmt(n.value), 10.5 * F, poids), n.court)
      : ajusterLibelle(txt0, taille, poids, limiteDroite(n) - xTexte, n.secteurDe ? (nomSecteur(n) ? n.courtBande : n.courtBloc) : financeursCourts[n.id] || n.court);
    // nœud d'écart : libellé et montant sur une seule ligne, pour rester dans
    // l'emprise du nœud (souvent placé en bas de colonne)
    const valeurEcart = ecart ? html`<tspan font-style="normal" font-size=${10.5 * F}>${' · ' + fmt(n.value)}</tspan>` : seul ? html`<tspan font-size=${10.5 * F} fill=${P.muted}>${'\u00a0\u00a0' + fmt(n.value)}</tspan>` : null;
    // vue ONDAM : un poste seul dans son sous-objectif n'est pas libellé, le
    // libellé du sous-objectif (accolade) suffit et ne doit pas le chevaucher
    const soSeul = sansLibelle(n) || (masque[n.id] && hov !== n.id);
    obstacles.push({ x0: n.x, x1: n.x + n.w, y0: n.y, y1: n.y + n.h });
    if (!soSeul) obstacles.push(boiteTexte(xTexte, big ? cy - F : cy + 3 * F, typeof txt === 'string' ? txt + (ecart || seul ? ' · ' + fmt(n.value) : '') : String(txt), taille, poids));
    if (!soSeul) libelles.push(html`<text key=${'l' + n.id} data-col=${n.col} data-libelle-de=${n.id} x=${xTexte} y=${big ? cy - F : cy + 3 * F} text-anchor="start"
      font-size=${taille} font-weight=${poids}
      font-style=${ecart ? 'italic' : null} fill=${ecart ? P.muted : P.ink} ...${lc}>${txt}${valeurEcart}</text>`);
    // montant du nœud : toujours si sa colonne est agrégée, au survol seulement
    // si elle est détaillée ; dans la vue isolée, toujours pour les offreurs et
    // les financeurs (composantes d'un financeur zoomé, version 0.26.0), et
    // pour les destinations (famille de destinations zoomée)
    const colDetailed = (n.kind === 'financeur' && det.fin && !vue.filtres.entite) || (n.kind === 'acteur' && det.off && !vue.filtres.entite) || (n.kind === 'dest' && det.dest && !vue.filtres.entite);
    const showVal = ecart || seul ? false : (!colDetailed || hov === n.id);
    // dernière colonne : le montant ne déborde pas sur l'accolade de sa famille
    const tientAvantAccolade = n.col !== 3 || xTexte + largeurTexte(fmt(n.value) + ecartNoeud(n), 10.5 * F, 600) <= limiteDroite(n);
    if (showVal && !soSeul && (big || hov === n.id) && (tientAvantAccolade || hov === n.id)) {
      obstacles.push(boiteTexte(n.x + n.w + 6, cy + 11 * F, fmt(n.value) + ecartNoeud(n), 10.5 * F, 600));
      libelles.push(html`<text key=${'v' + n.id} data-col=${n.col} data-montant-de=${n.id} x=${n.x + n.w + 6} y=${cy + 11 * F} text-anchor="start" font-size=${10.5 * F} font-weight="600" fill=${P.muted} ...${lc}>${fmt(n.value) + ecartNoeud(n)}</text>`);
    }
  });

  // ----- accolades : familles de destinations, ou sous-objectifs en vue ONDAM -----
  const accolades = [];
  // ONDAM voté (version 0.65.0 ; décision de l'auteur : pas de trait sur le
  // diagramme) : la ligne de montant de chaque accolade porte « voté … » ;
  // une zone transparente sur ses deux lignes de texte donne le nom
  // accessible et le survol (voté, loi, réalisé)
  const reperesVote = [];
  if (isOndam) {
    const col1 = Object.values(g.nodes).filter(n => n.col === 1);
    const xB = xAccoladesOndam;
    // montant voté : celui du sous-objectif entier, sans objet dans une vue filtrée ou zoomée (version 0.91)
    const votes = g.filtre ? {} : Object.fromEntries(reperesOndam(app.props.donnees, S.year).map(v => [v.cle, v]));
    const nomRepere = (app.props.donnees.textes.ondam_vote || {}).repere || 'ONDAM voté';
    modele.SO.forEach(so => {
      const arr = col1.filter(n => n.so === so.id);
      const v = votes[so.id];
      if (!arr.length || !v) return;
      const y0 = Math.min(...arr.map(n => n.y)), y1 = Math.max(...arr.map(n => n.y + n.h)), ym = (y0 + y1) / 2;
      const nom = `${nomRepere} (${v.initial.loi}), ${so.libelle} : ${md1(v.initial.valeur)} ; réalisé : ${md1(v.realise.valeur)}`;
      reperesVote.push(html`<g key=${'rv' + so.id} class="hf-repere-vote" data-repere-vote=${so.id} role="img" aria-label=${nom}>
        <title>${nom}</title>
        <rect x=${xB + 18} y=${ym - 16 * F} width=${Math.max(140, largeurTexte(so.libelle, 14 * F, 700)) + 4} height=${34 * F} fill="transparent" />
      </g>`);
    });
    modele.SO.forEach(so => {
      const arr = col1.filter(n => n.so === so.id).sort((a, b) => a.y - b.y);
      if (!arr.length) return;
      const y0 = Math.min(...arr.map(n => n.y)), y1 = Math.max(...arr.map(n => n.y + n.h));
      const total = arr.reduce((s, n) => s + n.value, 0);
      const col = app.nodeColor(arr[0]);
      const ym = (y0 + y1) / 2;
      accolades.push(html`<path key=${'ob' + so.id} d=${bracePath(xB, y0 + 1, y1 - 1, 11)} fill="none" stroke=${col} stroke-width="1.8" opacity="0.85" />`);
      accolades.push(html`<text key=${'obt' + so.id} x=${xB + 20} y=${ym - 2 * F} text-anchor="start" font-size=${14 * F} font-weight="700" fill=${lisible(col)} font-family=${POLICE}>${so.libelle}</text>`);
      accolades.push(html`<text key=${'obv' + so.id} x=${xB + 20} y=${ym + 14 * F} text-anchor="start" font-size=${12 * F} font-weight="600" fill=${P.muted} font-family=${POLICE}>${(arr.some(n => n.prov && n.prov.statut === 'estime') ? '≈ ' : '') + fmt(total)}${votes[so.id] ? html`<tspan font-weight="500"> · ${nomRepere.replace(/^ONDAM /, '')} ${fmt(votes[so.id].initial.valeur)}</tspan>` : null}</text>`);
    });
  } else {
    const xB = xAccolades;
    g.groups.forEach(gr => {
      if (gr.count < 2) return;
      const ym = (gr.y0 + gr.y1) / 2;
      if (gr.metier) {
        // nom et montant sur deux lignes, ou sur une seule quand le métier est trop mince
        const deux = gr.y1 - gr.y0 >= 24 * F, montant = fmt(gr.total);
        // montant sur la même ligne : seulement s'il tient avant le bord
        const tient = xB + 15 + largeurTexte(gr.label, 11.5 * F, 700) + largeurTexte('\u00a0\u00a0' + montant, 10.5 * F, 600) <= dims.w - 2;
        accolades.push(html`<path key=${'br' + gr.group} data-accolade=${gr.group} d=${bracePath(xB, gr.y0 + 1, gr.y1 - 1, 7)} fill="none" stroke=${P.muted} stroke-width="1.4" opacity="0.8" />`);
        accolades.push(html`<text key=${'brt' + gr.group} data-accolade-texte=${gr.group} x=${xB + 15} y=${deux ? ym - 3 * F : ym + 4 * F} text-anchor="start" font-size=${11.5 * F} font-weight="700" fill=${P.ink} font-family=${POLICE}>${gr.label}${deux || !tient ? null : html`<tspan font-size=${10.5 * F} font-weight="600" fill=${P.muted}>${'\u00a0\u00a0' + montant}</tspan>`}</text>`);
        if (deux) accolades.push(html`<text key=${'brv' + gr.group} data-accolade-texte=${gr.group} x=${xB + 15} y=${ym + 11 * F} text-anchor="start" font-size=${10.5 * F} font-weight="600" fill=${P.muted} font-family=${POLICE}>${montant}</text>`);
        return;
      }
      accolades.push(html`<path key=${'br' + gr.group} d=${bracePath(xB, gr.y0 + 1, gr.y1 - 1, 9)} fill="none" stroke=${gr.color} stroke-width="1.6" opacity="0.8" />`);
      accolades.push(html`<text key=${'brt' + gr.group} x=${xB + 16} y=${ym - 3 * F} text-anchor="start" font-size=${12.5 * F} font-weight="700" fill=${lisible(gr.color)} font-family=${POLICE}>${gr.label}</text>`);
      accolades.push(html`<text key=${'brv' + gr.group} x=${xB + 16} y=${ym + 11 * F} text-anchor="start" font-size=${10.5 * F} font-weight="600" fill=${P.muted} font-family=${POLICE}>${fmt(gr.total)}</text>`);
    });
  }

  // ----- titres de colonnes -----
  // vue « Professionnels » (version 0.78.0) : où et comment ils exercent, puis leur métier
  const col1Cap = metiers ? 'LIEU ET MODE D’EXERCICE' : csbm ? 'OFFREURS DE SOINS' : 'POSTES DE DÉPENSES';
  // Colonnes optionnelles (version 0.71.0) : masquées quand la vue ne s'y
  // prête pas ; leur place revient aux titres et aux libellés des autres colonnes
  const optionnelles = app.colonnesOptionnelles && !pathos ? app.colonnesOptionnelles() : null;
  const modesVisibles = !!optionnelles && !isOndam && optionnelles.modes.etat !== 'grise';
  const intermVisibles = !!optionnelles && !ondamMode && (optionnelles.intermediaires.etat !== 'grise' || Object.values(g.nodes).some(n => n.col === 2));
  const capT = etab ? ['FINANCEURS', 'SECTEURS TARIFAIRES', 'ACTIVITÉS', 'MODES DE FINANCEMENT'] : pathos ? ['GROUPES DE PATHOLOGIES', 'GRANDS POSTES', 'POSTES', ''] : ondamMode ? ['FINANCEURS', col1Cap, '', ''] : ['FINANCEURS', col1Cap, null, metiers ? 'MÉTIERS (TOUS MODES D’EXERCICE)' : 'DESTINATIONS'];
  const capCols = etab ? [0, 1, 2, 3] : pathos ? [0, 1, 2] : ondamMode ? [0, 1] : [0, 1, 3];
  const cap = (key, x, anchor, texte) => html`<text key=${key} x=${x} y=${13 * F} text-anchor=${anchor} font-size=${10.5 * F} font-weight="700" letter-spacing="0.1em" fill=${P.muted} font-family=${POLICE}>${texte}</text>`;
  // largeur d'un titre (lettres espacées de 0,1 em)
  const largeurTitre = t => largeurTexte(t, 10.5 * F, 700) + t.length * 1.05 * F;
  const INFO = 20 * F; // place du bouton « i » à droite d'un titre
  // chaque titre part du bord gauche de sa colonne de nœuds ; s'il manque de
  // place avant le titre suivant (petits écrans), sa forme courte
  const xSuivant = c => pathos ? (c < (etab ? 3 : 2) ? g.colX(c + 1) : etab ? Math.min(W, Vw) : Infinity)
    : c === 0 ? g.colX(isOndam || !modesVisibles ? 1 : 0.5) : c === 1 ? (isOndam ? xAccoladesOndam + 20 : ondamMode ? Infinity : g.colX(intermVisibles ? 2 : 3)) : metiers && app.taille ? app.taille().W : Infinity;
  const FORMES_TITRE = etab ? { 1: ['SECTEURS TARIFAIRES', 'SECTEURS'], 3: ['MODES DE FINANCEMENT', 'FINANCEMENT'] } : pathos ? { 0: ['GROUPES DE PATHOLOGIES', 'PATHOLOGIES'], 1: ['GRANDS POSTES', 'GRANDS P.'] }
    : metiers ? { 1: ['LIEU ET MODE D’EXERCICE', 'LIEU D’EXERCICE', 'EXERCICE'], 3: ['MÉTIERS (TOUS MODES D’EXERCICE)', 'MÉTIERS'] }
    : { 1: csbm ? ['OFFREURS DE SOINS', 'OFFREURS'] : ['POSTES DE DÉPENSES', 'POSTES'] };
  const texteTitre = c => (FORMES_TITRE[c] || [capT[c]]).find((f, i, l) => i === l.length - 1 || g.colX(c) + largeurTitre(f) + INFO + 8 <= xSuivant(c));
  const titresAffiches = Object.fromEntries(capCols.map(c => [c, capT[c] ? texteTitre(c) : capT[c]]));
  // titres simples : colonnes sans bascule (vue « Pathologies », ou si l'application n'en fournit pas)
  // vue « Pathologies » (version 0.80.0) : seul le titre des groupes peut être une bascule (niveau des sous-groupes)
  const avecBascule = c => !!(app.basculesColonnes && app.basculesColonnes() && (pathos ? c === 0 && app.basculesColonnes().fin.possible : { 0: 1, 1: 1, 3: 1 }[c]));
  const titres = capCols.filter(c => !avecBascule(c)).map(c => cap('cap' + c, g.colX(c), 'start', titresAffiches[c]));
  if (isOndam) titres.push(cap('capO', xAccoladesOndam + 20, 'start', 'SOUS-OBJECTIFS ONDAM'));
  // Boutons « i » (version 0.24.0), à droite du titre de chaque colonne : ils
  // ouvrent sa fenêtre (arborescence de la colonne, ou blocs qui rendent actif
  // le titre d'une colonne optionnelle). Hors de l'image exportée. Avec les
  // en-têtes des colonnes optionnelles, dans l'ordre de lecture (Tab). Depuis
  // la version 0.30.0, « ? » pour les colonnes optionnelles (modes de
  // rémunération, intermédiaires) : la fenêtre dit comment les afficher ; nom
  // accessible distinct de celui du bouton « ? » de l'aide des gestes.
  const infos = [];
  const info = (colonne, x, libelle, signe = 'i') => {
    if (!app.ouvrirColonne) return;
    const ouvrir = () => app.ouvrirColonne(colonne);
    const clavier = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ouvrir(); } };
    infos.push({ x, el: html`<g key=${'info' + colonne} class="hf-info-col" data-info=${colonne} role="button" tabindex="0" aria-label=${libelle}
        onClick=${ouvrir} onKeyDown=${clavier} style=${{ cursor: 'pointer' }}>
      <title>${libelle}</title>
      <rect x=${x + 9 - Math.max(9, (tactile ? 22 : 12) / e)} y="0" width=${2 * Math.max(9, (tactile ? 22 : 12) / e)} height=${padY - 2} fill="transparent" />
      <circle cx=${x + 9} cy=${9.5 * F} r=${6.5 * F} fill=${P.bg} stroke=${P.accent} stroke-width="1.2" />
      ${signe === 'i'
        ? html`<text x=${x + 9} y=${13 * F} text-anchor="middle" font-size=${10.5 * F} font-weight="700" font-style="italic" font-family="Georgia, 'Times New Roman', serif" fill=${P.accent}>i</text>`
        : html`<text x=${x + 9} y=${13 * F} text-anchor="middle" font-size=${10.5 * F} font-weight="700" fill=${P.accent}>${signe}</text>`}
    </g>` });
  };
  const LIBELLES_INFO = {
    financeurs: 'Arborescence des financeurs',
    offreurs: metiers ? 'Arborescence des lieux et modes d’exercice' : csbm ? 'Arborescence des offreurs de soins' : 'Arborescence des postes de dépenses',
    destinations: metiers ? 'Arborescence des métiers' : 'Arborescence des destinations',
    modes: 'Comment afficher les modes de financement',
    intermediaires: 'Comment afficher les intermédiaires',
  };
  const COLONNE_DU_TITRE = { 0: 'financeurs', 1: 'offreurs', 3: 'destinations' };
  // Titres-bascules (version 0.70.0) : le titre des colonnes Financeurs,
  // Offreurs de soins (ou Postes) et Destinations est un bouton qui détaille la
  // colonne d'un niveau par rapport à la vue (vue d'ensemble, zoom, vue
  // filtrée) ; second clic : retour. Chevron › au repos, ⌄ enfoncé, et la
  // titre simple sans niveau plus fin. Le « i » suit (version 0.70.0 : sans mention, le chevron suffit).
  const bascules = app.basculesColonnes ? app.basculesColonnes() : null;
  const CLE_DU_TITRE = { 0: 'fin', 1: 'off', 3: 'dest' };
  const OBJETS = pathos ? { fin: 'les groupes de pathologies' } : { fin: 'les financeurs', off: metiers ? 'les lieux et modes d’exercice' : csbm ? 'les offreurs de soins' : 'les postes', dest: metiers ? 'les métiers' : 'les destinations' };
  const OBJETS_DE = pathos ? { fin: 'des groupes de pathologies' } : { fin: 'des financeurs', off: metiers ? 'des lieux et modes d’exercice' : csbm ? 'des offreurs de soins' : 'des postes', dest: metiers ? 'des métiers' : 'des destinations' };
  // fin de chaque titre et de son « i » (les en-têtes des colonnes optionnelles commencent après)
  const finTitre = {};
  const pillules = [];
  capCols.forEach(c => {
    if (!capT[c] || (pathos && !avecBascule(c))) return;
    const cle = CLE_DU_TITRE[c], b = bascules && bascules[cle];
    // pas de niveau plus fin dans la vue : titre simple, non cliquable
    if (!b || !b.possible) {
      if (b) pillules.push({ x: g.colX(c), el: cap('cap' + c, g.colX(c), 'start', titresAffiches[c]) });
      info(COLONNE_DU_TITRE[c], g.colX(c) + largeurTitre(titresAffiches[c]) + 2, LIBELLES_INFO[COLONNE_DU_TITRE[c]]);
      finTitre[c] = g.colX(c) + largeurTitre(titresAffiches[c]) + 22 * F;
      return;
    }
    const plus = b.plus != null ? b.plus : !b.detaille;
    const texte = titresAffiches[c] + (plus ? ' \u203a' : ' \u2304');
    const x = g.colX(c), w = largeurTitre(texte) + 12, grise = false, enfonce = b.detaille;
    const libelle = !plus ? (b.plus != null ? `Revenir au premier niveau ${OBJETS_DE[cle]}` : `Revenir au niveau précédent ${OBJETS_DE[cle]}`) : `Détailler ${OBJETS[cle]} d’un niveau`;
    const titre = grise ? `Pas de niveau plus fin pour ${OBJETS[cle]} dans cette vue : zoomez ou filtrez` : libelle;
    const agir = () => app.basculerColonne(cle);
    const clavier = ev => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); if (!grise) agir(); } };
    pillules.push({ x, el: html`<g key=${'bascule' + cle} class=${'hf-entete-col hf-bascule-col ' + (grise ? 'grise' : enfonce ? 'enfonce' : 'actif')} data-bascule=${cle}
        role="button" tabindex=${grise ? '-1' : '0'} aria-disabled=${grise ? 'true' : 'false'} aria-pressed=${enfonce ? 'true' : 'false'} aria-label=${libelle}
        onClick=${grise ? null : agir} onKeyDown=${clavier} style=${{ cursor: grise ? 'default' : 'pointer' }}>
      <title>${titre}</title>
      <rect x=${x - 6} y="0" width=${w} height=${padY - 2} fill="transparent" />
      <rect data-entete-fond="" x=${x - 6} y="1" width=${w} height=${17 * F} rx=${8.5 * F} fill=${enfonce ? P.accent : grise ? 'none' : P.bg} stroke=${grise ? 'none' : P.accent} stroke-width="1.2" />
      <text x=${x} y=${13 * F} font-size=${10.5 * F} font-weight="700" letter-spacing="0.1em" font-family=${POLICE}
        fill=${enfonce ? P.surAccent : grise ? P.muted : P.accent}>${texte}</text>
    </g>` });
    const xi = x - 6 + w + 3 * F;
    if (!pathos) info(COLONNE_DU_TITRE[c], xi, LIBELLES_INFO[COLONNE_DU_TITRE[c]]);
    finTitre[c] = xi + 20 * F;
    // mention « détaillé » (version 0.71.0) : quand la colonne optionnelle voisine est masquée, s'il y a la place
    const libre = c === 0 ? !modesVisibles : c === 1 ? !intermVisibles : true;
    const lMention = largeurTexte('détaillé', 10 * F, 600) + 6;
    if (b.detaille && libre && finTitre[c] + lMention <= xSuivant(c) - 4) {
      pillules.push({ x: finTitre[c], el: html`<text key=${'detaille' + cle} data-detaille=${cle} x=${finTitre[c] + 2} y=${13 * F} font-size=${10 * F} font-weight="600" font-style="italic" fill=${P.muted} font-family=${POLICE} aria-hidden="true">détaillé</text>` });
      finTitre[c] += lMention;
    }
  });
  // Colonnes optionnelles (version 0.22.0) : leur titre est un bouton, enfoncé
  // quand la colonne est affichée ; depuis la version 0.71.0, il est masqué
  // quand la vue ne s'y prête pas (modesVisibles, intermVisibles).
  const entetes = [];
  // Version 0.70.0 : même forme que les titres-bascules (chevron › au repos,
  // ⌄ enfoncé, sans mention) ; colonne indisponible :
  // titre simple, non cliquable (la fenêtre « ? » dit pourquoi).
  const entete = ({ cle, x, formes, place, etat, libelle, titre, activer }) => {
    const grise = etat === 'grise', enfonce = etat === 'enfonce';
    const chevron = grise ? '' : enfonce ? ' \u2304' : ' \u203a';
    const texte = (formes.find(f => largeurTitre(f + chevron) + 12 + INFO <= place) || formes[formes.length - 1]) + chevron;
    const w = largeurTitre(texte) + 12;
    if (grise) {
      entetes.push({ x, el: html`<g key=${cle} class=${'hf-entete-col ' + etat} data-entete=${cle}>
        <title>${titre}</title>
        <text x=${x} y=${13 * F} font-size=${10.5 * F} font-weight="700" letter-spacing="0.1em" font-family=${POLICE} fill=${P.muted}>${texte}</text>
      </g>` });
      return x - 6 + w;
    }
    const clavier = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); activer(); } };
    entetes.push({ x, el: html`<g key=${cle} class=${'hf-entete-col ' + etat} data-entete=${cle} role="button" tabindex="0"
        aria-pressed=${enfonce ? 'true' : 'false'} aria-label=${libelle}
        onClick=${activer} onKeyDown=${clavier} style=${{ cursor: 'pointer' }}>
      <title>${titre}</title>
      <rect x=${x - 6} y="0" width=${w} height=${padY - 2} fill="transparent" />
      <rect data-entete-fond="" x=${x - 6} y="1" width=${w} height=${17 * F} rx=${8.5 * F} fill=${enfonce ? P.accent : P.bg} stroke=${P.accent} stroke-width="1.2" />
      <text x=${x} y=${13 * F} font-size=${10.5 * F} font-weight="700" letter-spacing="0.1em" font-family=${POLICE} fill=${enfonce ? P.surAccent : P.accent}>${texte}</text>
    </g>` });
    return x - 6 + w;
  };
  // « Modes de financement », entre les financeurs et les offreurs (hors ONDAM)
  if (modesVisibles) {
    const o = optionnelles.modes;
    const x = Math.max(g.colX(0.5), (finTitre[0] || 0) + 10), place = g.colX(1) - x - 8;
    const fin = entete({
      cle: 'modes', x, place, etat: o.etat, formes: ['MODES DE FINANCEMENT', 'FINANCEMENT', 'MODES'],
      libelle: 'Modes de financement', titre: o.titre, activer: o.activer,
    });
    info('modes', fin + 1, LIBELLES_INFO.modes, '?');
  }
  // « Intermédiaires », entre les offreurs et les destinations (CSBM)
  if (intermVisibles) {
    const o = optionnelles.intermediaires;
    const fin = entete({
      cle: 'intermediaires', x: Math.max(g.colX(2), (finTitre[1] || 0) + 10), place: g.colX(3) - Math.max(g.colX(2), (finTitre[1] || 0) + 10) - 8, etat: o.etat, formes: ['INTERMÉDIAIRES', 'INTERM.'],
      libelle: 'Intermédiaires', titre: o.titre, activer: o.activer,
    });
    info('intermediaires', fin + 1, LIBELLES_INFO.intermediaires, '?');
  }

  // ----- montants des flux : au survol d'un nœud, ou dans une vue filtrée -----
  const montants = [];
  let aMontrer = null;
  if (!isOndam) {
    if (hov) aMontrer = g.links.filter(l => (l.a === hov || l.b === hov) && fluxDessine(l));
    // vue filtrée : flux assez épais, hors financement (les financeurs portent déjà leur montant)
    else if (g.filtre) aMontrer = g.links.filter(l => fluxDessine(l) && (ondamMode || g.nodes[l.a].col > 0) && l.width >= 8);
  }
  if (aMontrer) {
    // les plus gros flux d'abord ; un montant qui recouvrirait un libellé, un
    // nœud ou un autre montant n'est pas affiché (il reste dans l'infobulle,
    // la fiche et le tableau des flux)
    const coupe = (a, b) => a.x0 < b.x1 + 1 && b.x0 < a.x1 + 1 && a.y0 < b.y1 + 1 && b.y0 < a.y1 + 1;
    aMontrer.slice().sort((p, q) => q.value - p.value).forEach(l => {
      if (l.width < 2 && !hov) return; // évite de surcharger une vue filtrée
      const mx = (l.sx + l.tx) / 2, my = (l.sy + l.ty) / 2;
      const b = boiteTexte(mx, my + 3 * F, fmt(l.value), 10.5 * F, 700, 'middle');
      if (obstacles.some(o => coupe(o, b))) return;
      obstacles.push(b);
      montants.push(html`<text key=${'c' + l.a + l.b} data-montant="" x=${mx} y=${my + 3 * F} text-anchor="middle" font-size=${10.5 * F} font-weight="700" fill=${P.ink}
        paint-order="stroke" stroke=${P.halo} stroke-width="3" stroke-linejoin="round" pointer-events="none">${fmt(l.value)}</text>`);
    });
  }

  return html`<svg width="100%" height="100%" viewBox=${`0 0 ${Vw} ${Vh}`} role="group"
      aria-label=${etab ? `Diagramme du financement des établissements de santé, ${g.year}${restriction}` : pathos ? `Diagramme des dépenses remboursées par pathologie, ${g.year}${restriction}` : `Diagramme des flux financiers, ${modele.PERIMETRES[S.perimetre].libelle} ${S.year}${g.filtre ? ', vue filtrée' : ''}`} aria-describedby="hf-diagramme-aide"
      style=${{ display: 'block', cursor: app.action && app.action.t === 'pan' ? 'grabbing' : 'grab' }}>
    <defs>
      <pattern id="hf-hatch" width="5" height="5" patternTransform="rotate(45)" patternUnits="userSpaceOnUse">
        <line x1="0" y1="0" x2="0" y2="5" stroke=${P.halo} stroke-width="1.4" />
      </pattern>
    </defs>
    <rect x="0" y="0" width=${Math.max(Vw, dims.w)} height=${Math.max(Vh, dims.h)} fill=${P.bg} onPointerDown=${app.onBgDown} onClick=${app.onBgClick} />
    <g transform=${`translate(${px},${py}) scale(${z})`}>
      <g opacity="0.96" aria-hidden="true">${liens}</g>
      <g>${noeuds}</g>
      <g aria-hidden="true">${accolades}</g>
      <g aria-hidden="true">${libelles}</g>
      <g aria-hidden="true">${montants}</g>
      <g aria-hidden="true">${titres}</g>
      <g>${[...pillules, ...entetes, ...infos].sort((a, b) => a.x - b.x).map(b => b.el)}</g>
      ${reperesVote.length ? html`<g class="hf-reperes-vote">${reperesVote}</g>` : null}
      ${infobulleAction(app, g, P, F)}
    </g>
  </svg>`;
}

// Infobulle d'action (version 0.80.0, revue d'ergonomie, B2/D3) : au survol d'un bloc (souris, stylet) et
// au focus clavier, une pastille discrète au-dessus du bloc dit ce que fera le prochain clic. Pas au
// toucher (la fiche porte l'indice), ni dans l'image exportée (calque marqué, retiré à l'export).
const ACTIONS = { fiche: 'Voir la fiche', zoom: 'Zoomer' };
function infobulleAction(app, g, P, F) {
  const S = app.state, id = S.hoverNode, n = id && g.nodes[id];
  if (!n || app.survolTactile || S.impression || S.integre || app.action || !app.actionDuClic) return null;
  const action = ACTIONS[app.actionDuClic(id)];
  if (!action) return null;
  const t = 10.5 * F, w = largeurTexte(action, t, 600) + 14, h = 18 * F;
  const dessus = n.y >= h + 6;
  const x = n.x + n.w / 2 - w / 2, y = dessus ? n.y - h - 4 : n.y + n.h + 4;
  return html`<g class="hf-infobulle-action" data-action-clic=${app.actionDuClic(id)} aria-hidden="true" pointer-events="none">
    <rect x=${x} y=${y} width=${w} height=${h} rx=${h / 2} fill=${P.ink} opacity="0.88" />
    <text x=${x + w / 2} y=${y + h / 2 + t * 0.36} text-anchor="middle" font-size=${t} font-weight="600" font-family=${POLICE} fill=${P.bg}>${action}</text>
  </g>`;
}
