// En-tête (titre ; boutons « Vidéo », « Démo », « Thèmes », « Explorer »,
// « Cartographie de l'offre », version 0.84) et bandeau des indicateurs :
// périmètres avec leur montant (le sélecteur), indicateurs clés, années.

import { html } from './html.js';
import { SurvolAnnees } from './fiabilite.js';
import { Puce } from './volets.js';
import { ligneContexte } from '../contexte.js';
import { fmt, fmtFourchette, fmtEntier as entier } from '../format.js';
import { comparaisonPossible } from '../etat.js';
import { tuilePathologies } from '../pathologies-vue.js';
import { tuileProfessions } from '../professions-vue.js';
import { ondamVote } from '../ondam-vote.js';
import { lancerDemo, quitterLecture, finDeLecture, lectureCourante } from './parcours.js';
import { tuileEtablissements } from '../etablissements-vue.js';
import { videoDisponible } from '../video.js';

const ESPACE = '\u00a0';

export function Entete({ app }) {
  // lecture en cours (version 0.86) : son bouton passe en bleu et porte une croix ; « Démo » la quitte
  const type = (lectureCourante(app) || {}).type, demo = type === 'demo', theme = type === 'parcours';
  const ouvrir = etat => app.setState({ ...finDeLecture(app), ...etat });
  return html`<header class=${'hf-entete' + (demo || theme ? ' en-lecture' : '')}>
    <div class="hf-titre">
      <h1>Les flux financiers du système de santé français : d’où vient l’argent, et <span class="hf-insecable">où va-t-il ?</span></h1>
      <p class="chapo">Survolez un bloc pour voir les flux et les montants, cliquez dessus pour ouvrir sa fiche détaillée, cliquez à nouveau pour zoomer et explorer son contenu.</p>
    </div>
    <div class="hf-entrees">
      ${videoDisponible() ? html`<button type="button" class="hf-outil hf-video-bouton" aria-haspopup="dialog" aria-label="Vidéo de présentation" title="Vidéo de présentation, sous-titrée" onClick=${() => ouvrir({ panneau: 'video' })}><span class="hf-video-long">Vidéo de présentation</span><span class="hf-video-court" aria-hidden="true">Vidéo</span></button>` : null}
      <button type="button" class="hf-outil hf-demo-bouton" aria-pressed=${demo ? 'true' : 'false'} title=${demo ? 'Démo en cours : cliquer pour la quitter' : 'Démo générale : l’outil en quelques vues commentées'} onClick=${() => (demo ? quitterLecture(app) : lancerDemo(app))}>Démo${demo ? html`<span class="hf-croix" aria-hidden="true">×</span>` : null}</button>
      <button type="button" class=${'hf-outil hf-thematiques-bouton' + (theme ? ' en-cours' : '')} aria-haspopup="dialog" title="Parcours thématiques : ONDAM, médecins, hôpital, pathologies, destinations, fonctionnalités" onClick=${() => ouvrir({ panneau: 'parcours' })}>Thèmes</button>
      <button type="button" class="hf-outil hf-explorer-bouton" aria-keyshortcuts="/" title="Explorer et rechercher (touche /)" onClick=${() => ouvrir({ panneau: 'explorer', ongletExplorer: null })}>Explorer</button>
      <button type="button" class="hf-outil hf-cartes-bouton" title="Cartographie de l’offre de soins : professionnels et établissements, par territoire" onClick=${() => ouvrir({ cartes: app.dernierOngletCartes || 'professions', panneau: null, retourCartes: null })}><span class="hf-cartes-long">Cartographie de l’offre</span><span class="hf-cartes-court">Cartes</span></button>
    </div>
  </header>`;
}

// bandeau : bandeau de périmètre de la vue (pour l'année de la vue « Pathologies »).
export function Bandeau({ app }) {
  const S = app.state, M = app.props.modele, D = app.props.donnees;
  const Y = M.YEARS[S.year];

  // Périmètres : les trois agrégats, avec leur montant, sont le sélecteur ;
  // depuis la version 0.46.0, une quatrième tuile ouvre la vue « Pathologies »
  // (total de la cartographie de l'année affichée)
  // Sous les trois agrégats : part du PIB et montant par habitant (lot 6,
  // version 0.47.0) ; chaque tuile a son bouton « i » (fenêtre explicative).
  const choixPerimetre = ['csbm', 'ondam', 'dcsi'].map(k => ({ id: k, libelle: M.PERIMETRES[k].libelle, value: fmt(Y[k]), sub: M.PERIMETRES[k].indicateur, ctx: ligneContexte(M, D, k, S.year) }));
  // ONDAM voté (loi de financement initiale) sous le réalisé (version 0.65.0)
  const vote = ondamVote(D, S.year);
  // une seule ligne, à la place du sous-titre, pour garder la hauteur du bandeau
  if (vote) { choixPerimetre[1].sub = `Réalisé · ${(D.textes.ondam_vote || {}).tuile || 'voté'} ${fmt(vote.initial.valeur)}`; choixPerimetre[1].vote = true; }
  if (M.PATHOLOGIES) {
    const t = tuilePathologies(M, S.year);
    choixPerimetre.push({ id: 'pathologies', libelle: M.PERIMETRES.pathologies.libelle, value: fmt(t.valeur), sub: t.sous });
  }
  // vue « Professions » (version 0.75.0) : salaires et revenus libéraux de la CSBM, par profession
  if (M.METIERS) {
    const t = tuileProfessions(M, S.year);
    choixPerimetre.push({ id: 'professions', libelle: M.PERIMETRES.professions.libelle, value: fmt(t.valeur), sub: t.sous });
  }
  // Indicateurs
  const imports = app.importationsDe(S.year);
  const kpis = [
    { id: 'reste_a_charge', label: 'Reste à charge', value: (Y.fin.menages * 100).toFixed(1).replace('.', ',') + ESPACE + '%', sub: fmt(Y.csbm * Y.fin.menages) + ' · ménages' },
    { id: 'importations', label: 'Importations', value: '≈ ' + fmt(imports.valeur), sub: imports.fourchette ? 'Estimation : ' + fmtFourchette(imports.fourchette) : 'Sorties du territoire (estim.)' },
  ];
  // Établissements (version 0.90) : de nouveau un périmètre, leur financement ; montant, puis nombre d'établissements (SAE)
  if (M.ETABLISSEMENTS) {
    const t = tuileEtablissements(M, D, S.year);
    choixPerimetre.push({ id: 'etablissements', libelle: M.PERIMETRES.etablissements.libelle, value: fmt(t.valeur), sub: t.sous });
  }

  // Bouton « i » d'une tuile : fenêtre explicative (src/interface/indicateur.js). Version 0.83 (demande
  // de l'auteur) : de nouveau après chaque titre du bandeau, et plus dans la bande du sous-titre
  const boutonInfo = (id, libelle) => S.integre ? null : html`<button type="button" class="hf-tuile-info" data-tuile=${id}
    aria-haspopup="dialog" aria-label=${`À propos : ${libelle}`} title=${`À propos : ${libelle} (définition, usages, champ, contexte)`}
    onClick=${() => app.setState({ panneau: 'info-' + id, rubrique: null })}>i</button>`;

  // tuile d'un périmètre (sélecteur, avec son montant)
  const tuile = k => html`<div class=${'hf-indicateur choix' + (S.perimetre === k.id ? ' actif' : '') + (k.ctx ? ' avec-contexte' : '')} key=${k.id}>
        <div class="libelle"><button type="button" class="hf-puce hf-choix" aria-pressed=${S.perimetre === k.id ? 'true' : 'false'} aria-describedby=${'hf-ind-' + k.id} onClick=${() => app.choisirPerimetre(k.id)}>${k.libelle}</button>${boutonInfo(k.id, k.libelle)}</div>
        <div id=${'hf-ind-' + k.id}>
          <div class="valeur hf-num">${k.value}</div>
          ${k.vote ? html`<div class="detail hf-vote hf-num" title=${`ONDAM réalisé (constat de la Commission des comptes) ; voté : objectif de la loi de financement de la sécurité sociale pour ${S.year}`}>${k.sub}</div>` : html`<div class="detail">${k.sub}</div>`}
          ${k.ctx ? html`<div class="detail hf-contexte hf-num" title=${k.ctx.titre}><span>${k.ctx.pib}</span><span>${k.ctx.habitant}</span><span class="hf-invisible"> (calculé${k.ctx.provisoire ? ', données provisoires' : ''})</span></div>` : null}
        </div>
      </div>`;
  const pathologies = choixPerimetre.find(k => k.id === 'pathologies');
  // famille « Par offreurs de soins » (version 0.90, demande de l'auteur ; « Par métier » jusque-là) :
  // Professionnels et Établissements
  const offreurs = choixPerimetre.filter(k => k.id === 'professions' || k.id === 'etablissements');

  // trois groupes (version 0.72.0, maquette A retenue par l'auteur) : agrégats
  // de dépense, finalités (pathologies), autres indicateurs ; au téléphone, un
  // ruban défilant (version 0.71.0), les intitulés au-dessus de leurs tuiles
  return html`<section class="hf-indicateurs" aria-label="Périmètre, indicateurs clés et année">
    <div class="hf-ruban">
    <div class="hf-famille agregats" role="group" aria-labelledby="hf-famille-agregats">
      <div class="hf-famille-intitule"><span id="hf-famille-agregats">Par agrégats de dépenses</span>${S.integre ? null : html` · <button type="button" class="hf-pourquoi" data-tuile="agregats" aria-haspopup="dialog"
        title="CSBM, ONDAM et DCSi : ce qu’ils ont en commun et ce qui les distingue" onClick=${() => app.setState({ panneau: 'info-agregats' })}>Pourquoi 3 agrégats\u00a0?</button>`}</div>
      <div class="hf-perimetres">${choixPerimetre.filter(k => !['pathologies', 'professions', 'etablissements'].includes(k.id)).map(tuile)}</div>
    </div>
    ${pathologies ? html`<div class="hf-famille finalites" role="group" aria-labelledby="hf-famille-finalites">
      <div class="hf-famille-intitule" id="hf-famille-finalites"><span class="hf-par">Par </span>finalités</div>
      <div class="hf-perimetres">${tuile(pathologies)}</div>
    </div>` : null}
    ${offreurs.length ? html`<div class="hf-famille offreurs" role="group" aria-labelledby="hf-famille-offreurs">
      <div class="hf-famille-intitule" id="hf-famille-offreurs"><span class="hf-par">Par </span>offreurs de soins</div>
      <div class="hf-perimetres">${offreurs.map(tuile)}</div>
    </div>` : null}
    <div class="hf-famille indicateurs" role="group" aria-labelledby="hf-famille-indicateurs">
      <div class="hf-famille-intitule" id="hf-famille-indicateurs">Autres indicateurs clés</div>
      <div class="hf-famille-tuiles">${kpis.map(k => html`<div class="hf-indicateur" key=${k.id} onClick=${e => { if (!S.integre && !e.target.closest('button')) app.setState({ panneau: 'info-' + k.id, rubrique: null }); }}>
        <div class="libelle"><span>${k.label}</span>${boutonInfo(k.id, k.label)}</div>
        <div class="valeur hf-num">${k.value}</div>
        <div class="detail">${k.sub}</div>
      </div>`)}</div>
    </div>
    </div>
  </section>`;
}


// Année et comparaison (version 0.78.0, décision de l'auteur) : au centre de la barre
// d'outils, entre les filtres et l'apparence ; puces au bureau, liste au téléphone.
export function Annees({ app, dePerim }) {
  const S = app.state, M = app.props.modele;
  const Y = M.YEARS[S.year];
  const pathos = S.perimetre === 'pathologies';
  const choisirAnnee = y => app.setState({ year: +y, yOver: {}, comparer: comparaisonPossible(M, S.perimetre, +y, S.comparer) ? S.comparer : null });
  const nonPubliee = y => pathos && M.PATHOLOGIES && !M.PATHOLOGIES.annees().includes(+y);
  const raison = y => `${y}\u00a0: pas encore publiée par la cartographie`;
  // année provisoire (retouche de l'auteur, 0.81) : « 2025 (prov.) » dans le bouton même, nom accessible
  // « 2025, données provisoires » ; plus de note à côté, qui décalait les boutons quand on choisissait 2025
  const prov = y => !!(M.YEARS[y] && M.YEARS[y].provisoire);
  const annees = Object.keys(M.YEARS).map(y => html`<${Puce} label=${prov(y) ? html`${y}<span class="hf-annee-prov"> (prov.)</span>` : y} actif=${String(S.year) === y} desactive=${nonPubliee(y)}
    titre=${nonPubliee(y) ? raison(y) : null} nom=${prov(y) ? `${y}, données provisoires` : null} annee=${y} onClick=${() => choisirAnnee(y)} />`);
  const decalee = pathos && M.PATHOLOGIES && !M.PATHOLOGIES.annees().includes(+S.year);
  const note = decalee ? `Pathologies : ${app.anneeVue()}` : '';
  void Y;
  return html`<div class="hf-annees" role="group" aria-labelledby="hf-titre-annee">
      <div class="libelle" id="hf-titre-annee">Année</div>
      <${SurvolAnnees} app=${app} dePerim=${dePerim}><div class="hf-puces">${annees}</div><//>
      ${S.integre ? null : html`<select class="hf-select hf-annee-liste" id="hf-annee" aria-labelledby="hf-titre-annee" value=${String(S.year)} onChange=${e => choisirAnnee(e.target.value)}>
        ${Object.keys(M.YEARS).map(y => html`<option value=${y} disabled=${nonPubliee(y)} aria-label=${nonPubliee(y) ? raison(y) : prov(y) ? `${y}, données provisoires` : null}>${y}${nonPubliee(y) ? ' (non publiée)' : M.YEARS[y].provisoire ? ' (prov.)' : ''}</option>`)}
      </select>`}
      ${S.integre ? null : html`<button type="button" class="hf-tuile-info hf-fiabilite-bouton" aria-haspopup="dialog" aria-label=${app.props.donnees.textes.fiabilite.bouton} title=${app.props.donnees.textes.fiabilite.bouton}
        onClick=${() => app.setState({ panneau: 'info-' + S.perimetre, rubrique: 'sources' })}>i</button>`}
      <div class=${'reglage-note' + (decalee ? ' decalee' : '') + (note ? '' : ' vide')}>${note || ESPACE}</div>
      <${Comparer} app=${app} />
    </div>`;
}

// Comparaison d'années (version 0.70.0) : « Comparer à : [année ▾] » sous les
// puces des années, dans la tuile Année (remplace le réglage du volet « Affichage »).
function Comparer({ app }) {
  const S = app.state, M = app.props.modele;
  const pathos = S.perimetre === 'pathologies';
  // vue « Pathologies » : toutes les années, celles que la cartographie ne publie pas grisées (version 0.72.1)
  const publiees = pathos ? M.PATHOLOGIES.annees().map(String) : Object.keys(M.YEARS);
  const annees = (pathos ? Object.keys(M.YEARS) : publiees).filter(y => +y !== +app.anneeVue());
  return html`<div class="hf-comparer">
    <label for="hf-comparer">Comparer à</label>
    <select class="hf-select" id="hf-comparer" value=${S.comparer == null ? '' : String(S.comparer)} onChange=${e => app.setState({ comparer: e.target.value ? +e.target.value : null })}>
      <option value="">aucune</option>
      ${annees.map(y => publiees.includes(y) ? html`<option value=${y}>${y}</option>` : html`<option value=${y} disabled aria-label=${`${y}\u00a0: pas encore publiée par la cartographie`}>${y} (non publiée)</option>`)}
    </select>
  </div>`;
}
