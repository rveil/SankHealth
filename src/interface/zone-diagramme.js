// Zone du diagramme : bandeaux au-dessus du dessin (périmètre, vue filtrée,
// comparaison d'années, fil d'Ariane), scène (dessin, indice de glissement,
// carte de lecture et fiche), annonces aux lecteurs
// d'écran, légende et sources.

import { Fiabilite, adresseMethode } from './fiabilite.js';
import { html } from './html.js';
import { Fiche } from './fiche.js';
import { CarteParcours } from './parcours.js';
import { indicesPrix, inflationPeriode } from '../inflation.js';
import { modesCouleur } from './volets.js';
import { TableauFlux } from './tableau.js';
import { fmt, pct, fmtEcart, pctEcart } from '../format.js';
import { gabarit } from '../donnees.js';
import { LIBELLES_STATUT } from '../statut.js';
import { legendeDeLaVue } from '../legende.js';
import { blocSelectionne, cheminAffiche, zoomUtile, secteursProposes, retraitFiltre, SANS_FILTRES } from '../navigation.js';
import { secteursActifs } from '../etat.js';
import { libelleFiltres, libelleNoeudFiltre, libelleCourtFiltre, statutVueFiltree, ARTICLES_PERIMETRES } from '../vue.js';
import { titreFiltre } from './filtres-barre.js';
import { PRORATA } from '../filtres.js';
import { anneeStructure } from '../annee-structure.js';
import { limitesComparaison, ondamConstantCompare } from '../comparaison.js';
import { OPACITE as OPACITE_ECART, libellesEcart, typeReference, ORDRE_LEGENDE, SEUILS_POINTS, compterClasses } from '../differentiel.js';
import { couleurDuStyle } from './styles-dessin.js';
import { ligneSources } from '../sources-methodes.js';
import { ligneSourcesPathologies } from '../pathologies-vue.js';
import { ligneSourcesEtablissements, noteEtablissements } from '../etablissements-vue.js';
import { avecSigles } from './sigles.js';
import { MenuTelecharger, MenuPartager } from './partager.js';
import { SectionCouleurs } from './reglages-dessin.js';
import { gestesAide, texteAide, ListeGestes } from './aide.js';


// Légende des couleurs d'écart (comparaison d'années) : libellés selon la
// référence (src/differentiel.js, libellesEcart).

// Bandeau de périmètre (hors CSBM) ; vue « Pathologies » : champ, année affichée et rapprochement.
export function BandeauPerimetre({ bandeau, pathos }) {
  if (!bandeau) return null;
  return html`<div class=${'hf-bandeau' + (pathos ? ' hf-champ' : '')} data-bandeau=${pathos ? 'pathologies' : bandeau.perimetre || null}><strong>${bandeau.titre}</strong> · ${bandeau.note}
    ${bandeau.decalage ? html` <strong class="hf-decalage" role="status">${bandeau.decalage}</strong>` : null}
    ${bandeau.rapprochement ? html`<span class="hf-rapprochement"> ${bandeau.rapprochement} <span class="hf-statut calcule">Calculé</span></span>` : null}</div>`;
}

// Sous-titre du périmètre (version 0.78.0, design des rangées : docs/design-rangees.md) : entre le
// bandeau des périmètres et la barre d'outils, sur une ligne, dans le bleu de l'état de la vue ; nom
// du périmètre en gras et phrase courte (data/nomenclature.json, « sous_titre »). Le texte complet du
// bandeau de périmètre (montants, rapprochement, année affichée) est dans la rubrique « Définition »
// de la fenêtre « i » (version 0.79.0). À l'impression, le bandeau de périmètre reste (BandeauPerimetre).
export function SousTitrePerimetre({ app, bandeau }) {
  const S = app.state, perim = app.props.modele.PERIMETRES[S.perimetre];
  if (!perim || !perim.sous_titre) return null;
  // version 0.79.0 : le lien « Tout savoir sur ce périmètre » ouvre sa fenêtre sur la rubrique « Définition » ;
  // version 0.83 (demande de l'auteur) : plus de « i » dans la bande, chaque titre du bandeau a le sien
  const ouvrir = () => app.setState({ panneau: 'info-' + S.perimetre, rubrique: 'definition' });
  return html`<div class="hf-sous-titre" data-sous-titre=${S.perimetre}>
    <p class="hf-sous-titre-texte"><strong><span class="hf-sous-titre-lib">${perim.libelle}</span><span class="hf-sous-titre-nom"> — ${perim.nom_complet}</span></strong> · ${perim.sous_titre}${bandeau && bandeau.decalee ? html` <span class="hf-sous-titre-annee">· données ${bandeau.annee}</span>` : null}</p>
    <button type="button" class="hf-lien hf-sous-titre-fenetre" aria-haspopup="dialog" onClick=${ouvrir}><span class="hf-sous-titre-fenetre-texte">Tout savoir<span class="hf-sous-titre-fenetre-suite"> sur ce périmètre</span></span><span class="hf-invisible"> : ${perim.libelle}</span> <span aria-hidden="true">›</span></button>
  </div>`;
}

// Filtres actifs (version 0.70.0) : montant de la vue filtrée et son statut, en bref, puis une puce par
// filtre, avec sa croix. Version 0.80.0 (revue d'ergonomie, B1) : dans la barre d'outils, à droite de la
// section « Filtrer », sans les puces (chaque menu a sa croix) ; dans la bande du fil d'Ariane seulement
// quand les commandes sont masquées.
export function FiltresActifs({ app, filtres, dePerim, puces = true }) {
  const S = app.state, M = app.props.modele, vue = app.vue, g = app.graph;
  const ids = filtres ? [['fin', filtres.financeur], ['off', filtres.offreur], ['dest', filtres.destination], ...filtres.vue.map(f => [f.cle, f.id, f.titre])].filter(([, id]) => id) : [];
  if (!(vue && vue.filtre && ids.length)) return null;
  const statut = statutVueFiltree(vue);
  const libLong = libelleFiltres(M, { ...filtres, entite: null });
  // forme longue « Vue filtrée : 33 Md€, soit 13,0 % de la CSBM » ; forme courte
  // « 33 Md€ · 13,0 % de la CSBM » sous 1 280 px (dénominateur toujours explicite)
  const total = fmt(g ? g.total : 0), part = pct(g ? g.total : 0, g ? g.totalPerimetre : 1);
  return html`<div class="hf-filtre hf-filtres-actifs" role="status" data-nb-filtres=${ids.length}>
    <span class="hf-filtre-resume" title=${`Vue filtrée : ${total}, soit ${part} ${dePerim} ${app.anneeVue()}`}><strong class="hf-filtre-long">Vue filtrée</strong><span class="hf-invisible"> (${libLong})</span><span class="hf-filtre-long"> : </span><span class="hf-num">${total}</span><span class="hf-filtre-long">, soit </span><span class="hf-filtre-court" aria-hidden="true"> · </span><span class="hf-filtre-part"><span class="hf-num">${part}</span> ${dePerim}<span class="hf-invisible"> ${app.anneeVue()}</span></span>${statut ? html` <span class=${'hf-statut hf-filtre-statut ' + statut} title=${S.perimetre !== 'csbm' ? null : statut === 'officiel' ? 'Montant publié. Colonnes suivantes\u00a0: ' + PRORATA.charAt(0).toLowerCase() + PRORATA.slice(1) : PRORATA}>${LIBELLES_STATUT[statut]}</span>` : null}</span>
    ${ids.length > 1 ? html`<button type="button" class="hf-lien hf-filtres-effacer" onClick=${() => app.setState({ ...SANS_FILTRES, hoverNode: null })}>Tout retirer</button>` : null}
    ${puces ? html`<ul class="hf-puces-filtres" aria-label="Filtres actifs">
      ${ids.map(([cle, id, titreVue]) => {
        // libellé court dans la puce ; le libellé complet au survol et pour les lecteurs d'écran
        const lib = libelleNoeudFiltre(M, id), court = libelleCourtFiltre(M, id), titre = titreVue || titreFiltre(cle, S.perimetre);
        return html`<li key=${cle}><span class="hf-puce-filtre" data-puce-filtre=${cle} title=${`${titre} : ${lib}`}><span class="hf-invisible">${titre} : </span>${court !== lib ? html`<span aria-hidden="true">${court}</span><span class="hf-invisible">${lib}</span>` : lib}<button type="button" class="hf-puce-retirer" aria-label=${`Retirer le filtre ${titre} : ${lib}`} title="Retirer ce filtre"
          onClick=${() => app.setState({ ...retraitFiltre(S, cle), hoverNode: null })}>×</button></span></li>`;
      })}
    </ul>` : null}
  </div>`;
}

// Bandeau de la vue (version 0.70.0 : fil d'Ariane et vue filtrée réunis) :
// fil d'Ariane à gauche, filtres actifs à droite (sous le fil au téléphone).
export function BandeauVue({ app, filtres, fiche, dePerim }) {
  const ariane = FilAriane({ app, filtres, fiche });
  const actifs = app.commandesMasquees() ? FiltresActifs({ app, filtres, dePerim }) : null;
  // téléphone (version 0.71.0) : le bandeau et la bande de consigne partagent
  // une seule bande, de hauteur fixe (.hf-bandes) ; à l'arrivée, la consigne y
  // tient la place du fil d'Ariane, qui la remplace ensuite : le premier toucher
  // sur un bloc ne déplace pas le dessin (le second, au même endroit, zoome)
  if (!ariane && !actifs) return null;
  const isole = !!(filtres && filtres.entite);
  // commandes masquées : le fil d'Ariane rappelle en tête le périmètre et l'année
  const ctx = ariane && app.commandesMasquees() ? html`<span class="hf-contexte-vue">${contexteVue(app)}</span>` : null;
  return html`<div class=${'hf-bandeau hf-bandeau-vue' + (ariane ? ' hf-entite' : '') + (isole ? ' isole' : '')}>${ctx}${ariane}${actifs}</div>`;
}

// Bandeau de la comparaison d'années : écart total, limites, légende des couleurs.
export function BandeauComparaison({ app }) {
  if (!app.comparaison) return null;
  const S = app.state, M = app.props.modele, D = app.props.donnees;
  const pathos = S.perimetre === 'pathologies';
  // vue ONDAM entière : écart entre constats et évolution à périmètre constant (taux officiels)
  const k = ondamConstantCompare(D, app.comparaison, S.year, { perimetre: S.perimetre, filtre: !!(app.vue && app.vue.filtre) });
  // repère d'inflation (version 0.64.0) : inflation de la période, à côté de la croissance du total de la vue
  const de = app.comparaison.annee, a = app.anneeVue();
  const inflation = inflationPeriode(indicesPrix(D), de, a);
  const type = typeReference(app.comparaison);
  // références (version 0.72.0, règle de l'auteur) : l'inflation, l'agrégat entier (« la CSBM ») et,
  // avec un filtre actif, l'agrégat filtré (« la CSBM filtrée ») ; un zoom ne change pas la référence
  const C = app.comparaison, noms = C.noms, agregatPct = (C.agregat || C.total).pct;
  const filtrePct = C.agregatFiltre && noms.filtre ? C.agregatFiltre.pct : null;
  const choixRef = (val, libelle, taux, detail = null) => html`<button type="button" class="hf-ref-choix" data-reference=${val} aria-pressed=${type === val ? 'true' : 'false'}
    title=${detail} aria-label=${detail ? `${detail}${taux != null ? ' (' + pctEcart(taux) + ')' : ''}` : null}
    disabled=${val === 'inflation' && inflation == null} onClick=${() => app.setState({ reference: val })}>${libelle}${taux != null ? html` (<span class="hf-num">${pctEcart(taux)}</span>)` : null}</button>`;
  return html`<div class="hf-bandeau hf-comparaison">
    <div class="hf-ref" role="group" aria-label="Couleur des flux\u00a0: croissance comparée à">
      <span class="hf-ref-titre">Couleur des flux\u00a0: croissance comparée à</span>
      ${choixRef('inflation', 'l’inflation', inflation)}${choixRef('total', noms.agregat.le, agregatPct)}${noms.filtre && C.agregatFiltre ? choixRef('filtre', noms.filtre.le, filtrePct, noms.filtre.detail) : null}
    </div>
    <strong>Comparaison ${app.comparaison.annee} → ${app.anneeVue()}</strong> : ${fmt(app.graph.total)} contre ${fmt(app.comparaison.total.ref)}${app.comparaison.total.pct != null ? html` (<span class="hf-num">${fmtEcart(app.comparaison.total.ecart)}, ${pctEcart(app.comparaison.total.pct)}</span>)` : null}
    <button type="button" class="hf-lien hf-limites-bouton" aria-expanded=${S.limitesComparaison ? 'true' : 'false'} aria-controls="hf-comparaison-limites"
      onClick=${() => app.setState({ limitesComparaison: !S.limitesComparaison })}>Limites <span aria-hidden="true">${S.limitesComparaison ? '▾' : '▸'}</span></button>
    <span class=${'hf-comparaison-limites' + (S.limitesComparaison ? ' ouvert' : '')} id="hf-comparaison-limites">${k ? html` entre constats\u00a0; <span data-ondam-constant="">à périmètre constant (taux officiels de la Commission des comptes)\u00a0: <span class="hf-num">${pctEcart(k.pct)}</span> <span class=${'hf-statut ' + k.prov.statut}>${LIBELLES_STATUT[k.prov.statut]}</span></span>` : null} ; écart de chaque bloc entre parenthèses, dans le tableau des flux, la fiche et l’export CSV.
    <span class="hf-statut calcule">Calculé</span> ${pathos ? `Écarts en euros courants (sans correction de l’inflation) entre ${app.comparaison.annee} et ${app.anneeVue()}, série d’une même version de la cartographie des pathologies.` : S.perimetre === 'etablissements' ? `Écarts en euros courants entre ${app.comparaison.annee} et ${app.anneeVue()}, série des comptes de la santé (DREES). La structure du secteur ex-DG est estimée d’après des sources qui changent d’une année à l’autre (celle de 2022 est la moyenne de 2021 et de 2023) : une petite variation d’une activité ou d’un mode peut en venir.` : limitesComparaison(M, D, app.comparaison, S.year)}</span>
    <div class="hf-legende-ecart" role="group" aria-label=${`Couleur des flux : écart de croissance annuelle avec ${app.comparaison.reference.nom.le}, depuis ${app.comparaison.annee}`}>
      <${EchelleEcart} app=${app} />
      <span class="hf-legende-reperes">
        ${agregatPct != null ? html`<span data-croissance-total="">Total ${noms.agregat.de} : <span class="hf-num">${pctEcart(agregatPct)}</span></span>` : null}
        ${filtrePct != null ? html`<span data-croissance-filtre="" title=${noms.filtre.detail}>Total ${noms.filtre.de} : <span class="hf-num">${pctEcart(filtrePct)}</span></span>` : null}
        ${inflation != null ? html`<span data-inflation="" title="Indice des prix à la consommation (Insee), moyennes annuelles : référence de couleur seulement, les montants restent en euros courants.">Inflation ${de} → ${a} : <span class="hf-num">${pctEcart(inflation)}</span> (prix à la consommation, Insee)</span>` : null}
      </span>
    </div>
  </div>`;
}

// Légende du dégradé en échelle horizontale (version 0.72.0) : sept cases
// jointives, du bleu profond au rouge-orangé profond, les seuils sous les
// jonctions, « points par an » une fois ; les flux non comparés à part, s'il y en a. Les lecteurs
// d'écran lisent la liste complète des classes (masquée à l'écran).
export function EchelleEcart({ app }) {
  const c = app.comparaison, ref = c.reference, N = ref.nom, L = libellesEcart(ref);
  const gris = !!app.graph && compterClasses(c, app.graph).aval > 0;
  const [s1, s2, s3] = SEUILS_POINTS;
  const seuils = [-s3, -s2, -s1, s1, s2, s3].map(v => (v > 0 ? '+' : '−') + Math.abs(v).toLocaleString('fr-FR'));
  const cases = ['moins-3', 'moins-2', 'moins-1', 'comme', 'plus-1', 'plus-2', 'plus-3'];
  return html`<div class="hf-echelle-ecart" data-echelle="" title=${N.detail || null}>
    <span class="hf-echelle-bout gauche" aria-hidden="true">Moins vite que ${N.le}</span>
    <span class="hf-echelle-barre" aria-hidden="true">${cases.map(k => html`<span class="hf-echelle-case" data-case=${k} style=${{ background: app.couleurEcart(k), opacity: OPACITE_ECART[k] }}></span>`)}</span>
    <span class="hf-echelle-bout droite" aria-hidden="true">Plus vite</span>
    <span class="hf-echelle-seuils" aria-hidden="true">${seuils.map((t, i) => html`<span class="hf-num" style=${{ left: `${(100 * (i + 1)) / 7}%` }}>${t}</span>`)}</span>
    <span class="hf-echelle-unite" aria-hidden="true">points par an</span>
    ${gris ? html`<span class="hf-echelle-aval" aria-hidden="true"><span class="hf-trait-ecart" style=${{ background: app.couleurEcart('aval'), opacity: OPACITE_ECART.aval }}></span>Non comparé</span>` : null}
    <ul class="hf-invisible">
      ${ORDRE_LEGENDE.filter(k => k !== 'aval' || gris).map(k => html`<li data-classe=${k}><span class="hf-trait-ecart" style=${{ background: app.couleurEcart(k), opacity: OPACITE_ECART[k] }}></span>${L[k]}</li>`)}
    </ul>
  </div>`;
}

// Fil d'Ariane : chemin du bloc choisi (du bloc zoomé, puis la sélection
// intérieure), suivi du seul montant et du statut de la fiche. Dans le zoom
// sur les médecins libéraux (version 0.53.0), la case « Par secteur
// conventionnel » subdivise les blocs de médecins ; le fil le rappelle.
function FilAriane({ app, filtres, fiche }) {
  const S = app.state, M = app.props.modele, vue = app.vue, g = app.graph;
  const nEntite = S.entite && vue ? vue.entite : null;
  if (!nEntite) return null;
  const isole = !!(filtres && filtres.entite);
  const chemin = cheminAffiche(M, S.entite, g, S.perimetre);
  const interieure = isole && S.selection && fiche ? { id: S.selection, libelle: fiche.titre } : null;
  const montantAriane = fiche ? fiche.montant : fmt(nEntite.value);
  const statutAriane = fiche ? fiche.statut : nEntite.prov ? nEntite.prov.statut : 'estime';
  // case « Par secteur conventionnel » (versions 0.53.0 et 0.54.0) : cochée
  // dans le chemin par secteur ; « par secteur » suit le bloc zoomé quand ses
  // secteurs remplacent son découpage
  const caseSecteurs = isole && secteursProposes(M, S);
  const cocheeSecteurs = caseSecteurs && secteursActifs(M, S);
  const parSecteur = cocheeSecteurs && !M.SECTEURS.estBande(S.entite);
  // version 0.80.0 (revue d'ergonomie, M4) : la pastille « Zoom » distingue le zoom de la simple sélection
  return html`<div class="hf-bandeau-ariane">
    ${isole ? html`<span class="hf-pastille-zoom" aria-hidden="true" title="Le diagramme est zoomé : Échap ou un clic dans le vide remonte d’un cran"></span>` : null}
    <nav class="hf-ariane" aria-label=${isole ? 'Niveaux de zoom' : 'Bloc sélectionné'}>
      <ol>
        <li><button type="button" class="hf-lien" title="Revenir au diagramme complet, sans sélection" onClick=${app.vueEnsemble}>Vue d’ensemble</button></li>
        ${chemin.map((c, i) => i < chemin.length - 1
          // fil long (version 0.80.0, famille d'offreurs en tête) : au téléphone, les premiers niveaux se replient en « … »
          ? (replie => html`<li key=${c.id} class=${replie ? 'hf-ariane-replie' : null}><button type="button" class="hf-lien" title=${(isole ? 'Remonter à « ' : 'Sélectionner « ') + c.libelle + ' »'} onClick=${() => (isole ? app.remonter(c.id) : app.selectionner(c.id))}>${replie ? html`<span class="hf-ariane-long">${c.libelle}</span>` : c.libelle}</button></li>`)(chemin.length + (interieure ? 1 : 0) >= 3 && i < chemin.length + (interieure ? 1 : 0) - 2)
          : interieure
            ? html`<li key=${c.id}><button type="button" class="hf-lien" title=${'Revenir au zoom sur « ' + c.libelle + ' », sans sélection'} onClick=${app.deselectionner}>${c.libelle}</button></li>`
            : html`<li key=${c.id} aria-current="location">${c.libelle}</li>`)}
        ${interieure ? html`<li key=${'sel-' + interieure.id} aria-current="location">${interieure.libelle}</li>` : null}
      </ol>
    </nav>${parSecteur && !interieure ? html`<span class="hf-ariane-secteur"> par secteur</span>` : null}
    <span class="hf-ariane-montant"> : <span class="hf-num">${montantAriane}</span> <span class=${'hf-statut ' + statutAriane}>${LIBELLES_STATUT[statutAriane]}</span></span>
    ${caseSecteurs ? html`<label class="hf-case-secteurs" title="Remplace le découpage des médecins par leurs secteurs (secteur 1, secteur 2 Optam, secteur 2 hors Optam ; estimation)">
      <input type="checkbox" checked=${cocheeSecteurs} onChange=${app.basculerSecteurs} data-case="secteurs" /> Par secteur conventionnel</label>` : null}
  </div>`;
}

// Scène : le dessin, l'indice de glissement, la carte
// de lecture et la fiche ; puis l'aide et l'annonce aux lecteurs d'écran.
export function Scene({ app, diagramme, fiche, filtreFiche, ficheRepliee, dePerim, agrandie = false }) {
  const S = app.state, M = app.props.modele, D = app.props.donnees, g = app.graph;
  // version 0.74.1 (décision de l'auteur) : plus de vignette au survol d'un bloc ; la fiche et son onglet
  // « Évolution » portent ces informations, le nom accessible du bloc les donne au clavier
  const selId = blocSelectionne(S);
  const nSel = selId && g ? g.nodes[selId] || null : null;
  const zoomSel = !!selId && zoomUtile(M, S, g, selId);
  // annonce aux lecteurs d'écran : le focus reste sur le bloc sélectionné
  const annonce = nSel ? `« ${nSel.label} »${nSel.value != null ? ` (${fmt(nSel.value)})` : ''} sélectionné${zoomSel ? ' ; Entrée à nouveau pour zoomer' : ''}.${fiche ? ' Fiche ouverte.' : ''}` : '';
  const tableau = S.panneau === 'tableau' && !S.integre;
  // version 0.80.0 (revue d'ergonomie, B1 et M7) : dès 1 024 px, la colonne de la fiche est réservée, avec
  // un mode d'emploi tant que rien n'est sélectionné : le dessin ne se redessine pas à la sélection
  const accueil = !S.integre && !S.impression && !S.presentation;
  return html`<div class="hf-scene" onDblClick=${app.onDblClick}>
    <div class="hf-cadre">
    ${!S.integre && !S.impression && !tableau ? html`<button type="button" class="hf-evitement hf-alternative" onClick=${app.voirTableau}>Voir le tableau des flux, alternative textuelle du diagramme</button>` : null}
    <div class="hf-dessin">
    <div class="hf-diagramme" id="hf-diagramme" tabindex="-1" ref=${app.refConteneur} onPointerDownCapture=${app.onPointerCapture} style=${{ '--rapport': `${app.taille().W} / ${app.taille().H}` }}>
      ${diagramme}
      ${g && g.filtre && !Object.keys(g.nodes).length ? html`<p class="hf-vue-vide" role="status">Aucun montant pour cette combinaison de filtres.</p>` : null}
      ${(() => { const t = app.taille(); return t.Vw < t.W - 1 && S.px === 0 && S.py === 0 && S.z === 1 && !S.integre && !S.impression ? html`<p class="hf-indice-glisser" aria-hidden="true">Faites glisser pour voir la suite du diagramme →</p>` : null; })()}
    </div>
    ${!S.integre && !S.impression ? html`<div class="hf-zoom-flottant" role="toolbar" aria-label="Diffuser, afficher et naviguer" aria-orientation="vertical" hidden=${tableau}>
      <div class="hf-flottant-diffuser" role="group" aria-label="Diffuser">
        <${MenuTelecharger} app=${app} />
        <${MenuPartager} app=${app} />
      </div>
      <div class="hf-flottant-affichage" role="group" aria-label="Affichage">
        ${S.presentation
          ? html`<button type="button" class="hf-icone hf-plein-ecran" aria-pressed="true" aria-keyshortcuts="Escape" aria-label="Quitter le plein écran" title="Quitter le plein écran (Échap)" onClick=${() => app.basculerPresentation(false)}><span aria-hidden="true">⤡</span></button>`
          : html`<button type="button" class="hf-icone hf-plein-ecran" aria-keyshortcuts="P" aria-label="Plein écran" title="Diagramme en plein écran (touche P ; Échap pour sortir)" onClick=${() => app.basculerPresentation(true)}><span aria-hidden="true">⤢</span></button>`}
      ${(() => {
        // plein écran (version 0.72.2) : les commandes, masquées par défaut, s'affichent sans quitter le plein écran
        const masquees = S.presentation ? !S.commandesPresentation : !!S.barreMasquee;
        const libelle = masquees ? 'Afficher les commandes' : 'Masquer les commandes';
        return html`<button type="button" class="hf-icone hf-bascule-barre" aria-controls="hf-barre-outils" aria-expanded=${masquees ? 'false' : 'true'}
          aria-label=${libelle} title=${libelle}
          onClick=${() => app.setState(S.presentation ? { commandesPresentation: !S.commandesPresentation } : { barreMasquee: !S.barreMasquee })}><span aria-hidden="true">\u2630</span></button>`;
      })()}
      </div>
      <div class="hf-flottant-navigation" role="group" aria-label="Naviguer">
      <button type="button" class="hf-icone" aria-label="Zoom avant" title="Zoom avant" onClick=${() => app.zoomer(1.25)}><span aria-hidden="true">+</span></button>
      <button type="button" class="hf-icone" aria-label="Zoom arrière" title="Zoom arrière" onClick=${() => app.zoomer(1 / 1.25)}><span aria-hidden="true">−</span></button>
      <button type="button" class="hf-icone" aria-label="Recentrer le diagramme" title="Recentrer le diagramme" onClick=${app.recentrer}><span aria-hidden="true">⟲</span></button>
      <button type="button" class="hf-icone hf-aide-bouton" aria-label="Aide : gestes et raccourcis" title="Aide : gestes et raccourcis" onClick=${() => app.setState({ panneau: 'aide' })}><span aria-hidden="true">?</span></button>
      </div>
    </div>` : null}
    ${tableau ? html`<${TableauFlux} app=${app} />` : null}
    </div>
    </div>
    ${S.parcours || fiche || accueil ? html`<div class=${'hf-cote' + (S.parcours && fiche ? ' double' : '') + (!S.parcours && !fiche ? ' accueil' : '')}>
      ${S.parcours && !S.cartes ? html`<${CarteParcours} app=${app} />` : null}
      ${!fiche && !S.parcours ? html`<${PanneauAccueil} app=${app} />` : null}
      <${Fiche} fiche=${agrandie ? null : fiche} fermer=${app.fermerFiche} app=${app} indice=${app.survolTactile && zoomSel && fiche && fiche.id === selId ? 'Touchez à nouveau le bloc pour zoomer' : null}
        filtre=${filtreFiche ? filtreFiche.cle : null} repliee=${ficheRepliee} deplier=${() => app.setState({ ficheDepliee: !S.ficheDepliee })} />
    </div>` : null}
  </div>
  <p class="hf-aide hf-invisible" id="hf-diagramme-aide">${texteAide(D.textes)}</p>
  <p class="hf-invisible" role="status">${annonce}</p>
  <p class="hf-annonce-vue" role="status" id="hf-annonce-vue"></p>`;
}

// Mode d'emploi de la colonne de la fiche, tant que rien n'est sélectionné (version 0.80.0) : le périmètre
// affiché, son montant, et les gestes essentiels de l'aide (même source que la fenêtre « Aide »), avec un
// lien vers la liste entière ; masqué en deçà de 1 024 px (la fiche y est une feuille basse).
function PanneauAccueil({ app }) {
  const S = app.state, M = app.props.modele, T = app.props.donnees.textes, g = app.graph;
  const gestes = gestesAide(T, true);
  if (!gestes.length) return null;
  const perim = M.PERIMETRES[S.perimetre];
  const total = g ? (g.totalPerimetre != null ? g.totalPerimetre : g.total) : null;
  return html`<section class="hf-accueil" aria-labelledby="hf-accueil-titre">
    <p class="hf-accueil-vue">${perim.libelle} ${app.anneeVue()}${total != null ? html` : <strong class="hf-num">${fmt(total)}</strong>` : null}</p>
    <h2 id="hf-accueil-titre">${T.aide.titre_essentiel}</h2>
    <${ListeGestes} gestes=${gestes} classe="hf-accueil-gestes" />
    <button type="button" class="hf-lien hf-accueil-aide" onClick=${() => app.setState({ panneau: 'aide' })}>${T.aide.lien_complet}</button>
  </section>`;
}

// Note méthodologique de l'année et de l'édition affichées.
function noteMethodologique(app) {
  const D = app.props.donnees, Y = app.props.modele.YEARS[app.state.year];
  if (app.state.perimetre === 'etablissements') return noteEtablissements(app.props.modele, app.state.year);
  if (app.state.perimetre === 'pathologies' && D.pathologies) return `${D.pathologies.champ} ${D.pathologies.lecture} ${D.pathologies.methode_affectation}`;
  const structure = anneeStructure(D, app.state.year);
  const profils = structure === +app.state.year ? `structure de ${structure}` : `structure de ${structure}, appliquée à ${app.state.year}`;
  return gabarit(D.textes.note_methodologique, {
    annee: app.state.year, edition: D.agregats.edition_drees, provisoire: Y && Y.provisoire ? ' (provisoires)' : '', profils,
  });
}

// Consigne de lecture selon le périmètre (version 0.71.0).
const CONSIGNES = {
  csbm: 'qui paie → qui soigne → à quoi sert l’argent',
  dcsi: 'qui paie → quels postes de dépense',
  ondam: 'qui paie → quels sous-objectifs et postes',
  pathologies: 'pathologies → grands postes → postes de soins',
  etablissements: 'qui paie → quel secteur → quelle activité → quel mode',
  professions: 'qui paie → où et comment ils exercent → quel métier',
};
const NB = '\u00a0';

// Texte des sources de la vue affichée.
function texteSources(app) {
  const S = app.state, D = app.props.donnees;
  if (S.perimetre === 'etablissements') return ligneSourcesEtablissements(D);
  if (S.perimetre === 'pathologies') return ligneSourcesPathologies(D, app.anneeVue());
  if (app.vue && app.vue.opts && app.vue.opts.secteurs) return app.ligneSourcesSecteurs || (app.ligneSourcesSecteurs = ligneSources(D, 6, { secteurs: true }).texte);
  return app.ligneDesSources || (app.ligneDesSources = ligneSources(D).texte);
}

// Contenu de la légende de la vue affichée : statuts, écarts, couleur des
// flux (et, en comparaison, couleurs d'écart et référence), couleurs des nœuds.
function ContenuLegende({ app }) {
  const S = app.state, M = app.props.modele, g = app.graph;
  const STATUTS_DEF = app.props.donnees.textes.fiabilite.statuts;
  const pastille = c => html`<span class="pastille" style=${{ background: couleurDuStyle(c, app.styleDessin()) }}></span>`;
  const mode = modesCouleur(S.perimetre).find(m => m.id === S.colorMode);
  const legende = g ? legendeDeLaVue(g, M, S.perimetre) : { sections: [], estimation: false, ecart: false };
  const c = app.comparaison, type = c ? typeReference(c) : null;
  return html`
    <div class="section" data-legende="statuts">
      <span class="section-titre">Statut des montants${NB}:</span>
      <span class="elements">
        <span class="element"><span class="hf-statut officiel">${LIBELLES_STATUT.officiel}</span><span class="hf-legende-expl"> ${STATUTS_DEF.officiel}</span></span>
        <span class="element"><span class="hf-statut calcule">${LIBELLES_STATUT.calcule}</span><span class="hf-legende-expl"> ${STATUTS_DEF.calcule}</span></span>
        <span class="element"><span class="hachures"></span><span class="hf-statut estime">${LIBELLES_STATUT.estime}</span><span class="hf-legende-expl"> ${STATUTS_DEF.estime} (bloc hachuré)</span></span>
        <span class="element"><span class="hf-statut controle">Non contrôlé</span><span class="hf-legende-expl"> pas encore confronté à sa source</span></span>
      </span>
    </div>
    ${legende.ecart ? html`<div class="section" data-legende="ecarts">
      <span class="section-titre">Écarts${NB}:</span>
      <span class="elements"><span class="element"><span class="hachures ecart"></span>${S.perimetre === 'ondam' ? 'écart non réparti entre les postes' : 'écart de répartition, non réparti entre les blocs'}</span></span>
    </div>` : null}
    <div class="section" data-legende="flux">
      <span class="section-titre">Couleur des flux${NB}:</span>
      <span class="elements">${c ? html`
        <span class="element">croissance annuelle moyenne de chaque flux depuis ${c.annee}, comparée ${type === 'inflation' ? `à l’inflation (${pctEcart(c.reference.pct)} sur la période)` : `à celle ${c.reference.nom.de}${c.reference.nom.filtres ? ' (' + c.reference.nom.filtres + ')' : ''} (${pctEcart(c.reference.pct)} sur la période)`}</span>
        <span class="element hf-element-echelle"><${EchelleEcart} app=${app} /></span>`
        : html`<span class="element">${mode ? avecSigles(mode.desc) : 'couleur des blocs'}</span>`}</span>
    </div>
    ${legende.sections.map(sec => html`<div class="section" key=${sec.id}>
      <span class="section-titre">${sec.titre}${NB}:</span>
      <span class="elements">${sec.elements.map(e => html`<span class="element">${pastille(e.couleur)}${e.libelle}</span>`)}</span>
    </div>`)}`;
}

// Bande de consigne (version 0.71.0), au-dessus du diagramme : la consigne de
// lecture à gauche, les boutons « Légende » et « Sources » à droite, chacun
// ouvrant son panneau (state.panneauBande). Elle remplace le bandeau
// « Légende et sources » du pied. Version 0.78.0 : « Couleur des flux » et
// « Style » s'y placent entre les deux (comment lire) ; elle reste affichée
// commandes masquées.
// Contexte de la vue quand les commandes sont masquées : « CSBM 2025 », « CSBM 2025 comparée à 2021 ».
export function contexteVue(app) {
  const S = app.state, M = app.props.modele;
  const accord = (ARTICLES_PERIMETRES[S.perimetre] || {}).accord || '';
  return `${M.PERIMETRES[S.perimetre].libelle} ${app.anneeVue()}${app.comparaison ? ` comparé${accord} à ${app.comparaison.annee}` : ''}`;
}

export function BandeConsigne({ app }) {
  const S = app.state;
  if (S.integre) return null;
  const ouvert = S.panneauBande || null;
  // nom : nom accessible, quand le libellé est abrégé au téléphone (le fil d'Ariane partage la ligne)
  const bouton = (cle, libelle, nom = null) => html`<button type="button" class="hf-outil hf-bande-bouton" data-bande=${cle}
    aria-expanded=${ouvert === cle ? 'true' : 'false'} aria-controls=${'hf-panneau-' + cle} aria-label=${nom}
    onClick=${() => app.setState({ panneauBande: ouvert === cle ? null : cle })}>${libelle} <span aria-hidden="true">${ouvert === cle ? '▴' : '▾'}</span></button>`;
  return html`<div class="hf-consigne">
    <p class="hf-consigne-texte">${app.commandesMasquees() && !(S.entite && app.vue && app.vue.entite) ? html`<span class="hf-contexte-vue">${contexteVue(app)}</span>` : null}<span class="hf-consigne-long">Lire de gauche à droite${NB}: </span><span class="hf-consigne-coeur">${CONSIGNES[S.perimetre] || CONSIGNES.csbm}</span><span class="hf-consigne-long"> · <a href="lisez-moi.html">Comment lire ce diagramme</a></span></p>
    <div class="hf-consigne-boutons">${app.apparenceDansBarre() ? null : html`<${SectionCouleurs} app=${app} />`}${bouton('legende', 'Légende')}${bouton('sources', html`Sources<span class="hf-libelle-long"> et méthodes</span>`, 'Sources et méthodes')}</div>
    <div class="hf-bande-panneau hf-legende-panneau" id="hf-panneau-legende" role="region" aria-label="Légende de la vue" hidden=${ouvert !== 'legende'}>
      ${ouvert === 'legende' ? html`<${ContenuLegende} app=${app} />` : null}
    </div>
    <div class="hf-bande-panneau hf-sources-panneau" id="hf-panneau-sources" role="region" aria-label="Sources et méthodes de la vue" hidden=${ouvert !== 'sources'}>
      ${ouvert === 'sources' ? html`<${Fiabilite} app=${app} niveau="2" />
        <p class="hf-sources"><strong>Sources${NB}:</strong> ${avecSigles(texteSources(app).replace(/^Sources\s*:\s*/, ''))} · <a href=${adresseMethode(S.perimetre)}>Toutes les hypothèses et les sources de cette vue</a></p>` : null}
    </div>
  </div>`;
}

// Légende imprimée (version 0.71.0 : à l'écran, la bande de consigne et ses
// panneaux la remplacent ; elle ne s'affiche qu'à l'impression de la vue).
export function Legende({ app }) {
  return html`<section class="hf-legende" aria-hidden="true">
    <div class="hf-legende-detail"><${ContenuLegende} app=${app} /><p class="methodo">${avecSigles(noteMethodologique(app))}</p></div>
  </section>`;
}
