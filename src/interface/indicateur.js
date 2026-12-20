// Fenêtre « i » des tuiles du bandeau (lot 6, version 0.47.0) : nature,
// montant et contexte de l'année, définition, usages, champ (ce que
// l'indicateur comprend et ne comprend pas), graphique de contexte et sources.
// Même mécanisme que « Limites » (Fenetre : focus piégé, Échap, retour au
// bouton « i »). Depuis la version 0.72.0, une seule fenêtre à onglets (motif
// ARIA « tablist ») : « Pourquoi 3 agrégats ? » (schéma commun de la CSBM, de l'ONDAM et
// de la DCSi, qui n'est plus qu'à cet endroit), puis une entrée par tuile ; le
// « i » d'une tuile, ou le lien « Pourquoi 3 agrégats ? », l'ouvre sur
// l'onglet voulu (state.panneau « info-<onglet> », dans l'adresse).
//
// Textes : data/textes.json, clé « bandeau » (aucun chiffre écrit à la main ;
// gabarits remplis ici). Chiffres : src/contexte.js et src/pathologies-vue.js.

import { html } from './html.js';
import { Fenetre } from './fenetre.js';
import { fmt, fmtFourchette, pct, fmtEntier } from '../format.js';
import { LIBELLES_STATUT, provenance } from '../statut.js';
import { gabarit } from '../donnees.js';
import {
  tuileDuPanneau, AGREGATS, ligneContexte, emboitement, serieCsbm, depensesPubliques, comparaisonInternationale,
  resteAChargeDeciles, balanceSante, points, evolutionOndam, messageCsbm, messageEmboitement, messageCofog,
  messageInternational, messagesDeciles, messageBalance, groupesPathologies, bullesPathologies,
} from '../contexte.js';
import { tuilePathologies, rapprochement, bandeauPathologies, SOURCES as SOURCES_PATHOLOGIES } from '../pathologies-vue.js';
import { remunerations, bandeauProfessions, SOURCES as SOURCES_PROFESSIONS } from '../professions-vue.js';
import { CarteProfessions, CarteEtablissements } from './carte.js';
import { serieOndamVote } from '../ondam-vote.js';
import { SerieOndamVote } from './ondam-vote.js';
import { Courbe } from './courbe.js';
import { indicesPrix } from '../inflation.js';
import { statutDeLaSerie } from '../evolution.js';
import {
  SchemaEmboitement, GraphiqueCsbm, TreemapDepenses, BarresPays, GraphiquesDeciles, GraphiqueBalance, GraphiqueRapprochement,
  TreemapPathologies, BullesPathologies,
} from './graphiques-contexte.js';
import { avecSigles } from './sigles.js';
import { racParPoste } from '../reperes-financeurs.js';
import { RacParPoste } from './reperes-financeurs.js';
import { comparaisonsInternationales } from '../international.js';
import { ComparaisonsInternationales } from './comparaisons-internationales.js';
import { activiteHospitaliere } from '../activite-hospitaliere.js';
import { ActiviteHospitaliere } from './activite-hospitaliere.js';
import { LienSignaler } from './signaler.js';
import { caseEtablissements } from '../etablissements.js';

const pastille = statut => statut ? html`<span class=${'hf-statut ' + statut}>${LIBELLES_STATUT[statut]}</span>` : null;

// Montant, statut et sources de la tuile pour l'année affichée.
export function contenuIndicateur(app, tuile) {
  const { modele: M, donnees: D } = app.props, S = app.state;
  const T = D.textes.bandeau, t = T.tuiles[tuile];
  if (!t) return null;
  const Y = M.YEARS[S.year], A = D.agregats.annees[S.year];
  const c = { tuile, textes: t, schema: T.schema, annee: S.year, provisoire: !!Y.provisoire, sources: [] };
  if (AGREGATS.includes(tuile)) {
    const perim = M.PERIMETRES[tuile];
    c.titre = `${perim.libelle} — ${perim.nom_complet}`;
    c.montant = fmt(Y[tuile]);
    c.statut = provenance(A[tuile]).statut;
    c.contexte = ligneContexte(M, D, tuile, S.year);
    c.sources.push(A[tuile].source, ...(c.contexte ? c.contexte.sources : []));
    // série du total en euros courants, pour la courbe et son repère d'inflation (version 0.66.0)
    c.serie = Object.keys(M.YEARS).sort().filter(a => D.agregats.annees[a] && D.agregats.annees[a][tuile])
      .map(a => ({ annee: +a, valeur: M.YEARS[a][tuile], provisoire: !!M.YEARS[a].provisoire, prov: provenance(D.agregats.annees[a][tuile]) }));
    if (D.perspective && D.perspective.ipc) c.sources.push(D.perspective.ipc.source);
    if (tuile === 'csbm') { c.graphique = serieCsbm(M, D); c.sources.push(...c.graphique.sources); }
    if (tuile === 'ondam') {
      c.graphique = depensesPubliques(M, D, S.year); if (c.graphique) c.sources.push(...c.graphique.sources);
      // évolution entre constats, avec le taux officiel à périmètre constant (version 0.47.2)
      c.evolution = evolutionOndam(D, S.year); if (c.evolution) c.sources.push(...c.evolution.sources);
      // ONDAM voté, rectifié et réalisé, toutes les années (version 0.65.0)
      c.vote = serieOndamVote(D); c.sources.push(...c.vote.flatMap(v => v.sources));
    }
    if (tuile === 'dcsi') { c.graphique = comparaisonInternationale(D); if (c.graphique) c.sources.push(...c.graphique.sources); const ci = comparaisonsInternationales(D, S.year); if (ci) c.sources.push(...ci.colonnes.map(x => x.source)); }
  } else if (tuile === 'pathologies') {
    if (!M.PATHOLOGIES) return null;
    const p = tuilePathologies(M, S.year), perim = M.PERIMETRES.pathologies;
    c.titre = `${perim.libelle} — ${perim.nom_complet}`;
    c.montant = fmt(p.valeur);
    c.annee = p.annee;
    c.decalee = p.decalee;
    c.provisoire = false;
    c.statut = 'officiel';
    const rap = rapprochement(M, D, S.year), P = M.PATHOLOGIES.donnees;
    c.graphique = { r: rap ? rap.r : null, annee: p.annee, groupes: groupesPathologies(P, p.annee), bulles: bullesPathologies(P, p.annee), grandsPostes: P.grands_postes };
    c.sources.push(...SOURCES_PATHOLOGIES, A.ondam.source, 'drees_cns');
  } else if (tuile === 'professions') {
    if (!M.METIERS) return null;
    const r = remunerations(M, S.year), perim = M.PERIMETRES.professions;
    c.titre = `${perim.libelle} — ${perim.nom_complet}`;
    c.montant = fmt(r.total);
    c.statut = 'estime';
    c.remunerations = r;
    c.sources.push(A.csbm.source, ...SOURCES_PROFESSIONS, 'drees_demographie_ps', 'ign_admin_express');
  } else if (tuile === 'etablissements') {
    // indicateur clé (version 0.80.0, ancien périmètre) : nombre d'établissements de santé, lits et places (SAE)
    const e = caseEtablissements(D, S.year);
    if (!e) return null;
    c.titre = t.titre;
    c.montant = `${fmtEntier(e.nombre)} établissements`;
    c.complement = `${fmtEntier(e.litsPlaces)} lits et places${e.decalee ? ` (SAE ${e.annee})` : ''}`;
    c.statut = e.statut;
    c.annee = e.annee;
    c.provisoire = false;
    c.etablissements = true;
    c.sources.push(...e.sources, 'ign_admin_express');
  } else if (tuile === 'reste_a_charge') {
    c.titre = t.titre;
    c.montant = points(100 * Y.fin.menages);
    c.complement = `${fmt(Y.csbm * Y.fin.menages)} payés par les ménages`;
    c.statut = provenance(A.financement_csbm).statut;
    c.graphique = resteAChargeDeciles(D);
    c.sources.push(A.financement_csbm.source, ...(c.graphique ? c.graphique.sources : []), ...[(racParPoste(D) || {}).source]);
  } else if (tuile === 'importations') {
    const imp = app.importationsDe(S.year);
    c.titre = t.titre;
    c.montant = '≈ ' + fmt(imp.valeur);
    c.complement = imp.fourchette ? `Fourchette : ${fmtFourchette(imp.fourchette)}` : '';
    c.statut = 'estime';
    c.graphique = balanceSante(D);
    const pi = D.emploi.parts_importees || {};
    c.sources.push(pi.source, ...(pi.composantes || []).map(x => x.source), ...(c.graphique ? c.graphique.sources : []));
  }
  c.sources = [...new Set(c.sources.filter(Boolean))].map(id => ({ id, ...(D.sources.sources[id] || {}) })).filter(s => s.libelle);
  return c;
}

// Onglets de la fenêtre (version 0.72.0), dans l'ordre du bandeau.
// Groupes du bandeau (interface/entete.js), repris par les onglets.
export const GROUPES_ONGLETS = [
  { titre: 'Par agrégats de dépenses', ids: ['agregats', 'csbm', 'ondam', 'dcsi'] },
  { titre: 'Par finalités', ids: ['pathologies'] },
  { titre: 'Par métier', ids: ['professions'] },
  { titre: 'Autres indicateurs clés', ids: ['reste_a_charge', 'importations', 'etablissements'] },
];
export const ONGLETS_INFO = [
  { id: 'agregats', libelle: 'Pourquoi 3 agrégats\u00a0?' }, { id: 'csbm', libelle: 'CSBM' }, { id: 'ondam', libelle: 'ONDAM' }, { id: 'dcsi', libelle: 'DCSi' },
  { id: 'pathologies', libelle: 'Pathologies' }, { id: 'professions', libelle: 'Professionnels' }, { id: 'reste_a_charge', libelle: 'Reste à charge' }, { id: 'importations', libelle: 'Importations' }, { id: 'etablissements', libelle: 'Établissements' },
];

// Rangée d'onglets : flèches gauche et droite, Début et Fin (sélection automatique, le focus suit).
function OngletsInfo({ app, actif }) {
  const onglets = ONGLETS_INFO.filter(o => (o.id !== 'pathologies' || app.props.modele.PATHOLOGIES) && (o.id !== 'professions' || app.props.modele.METIERS));
  const choisir = (id, apres) => app.setState({ panneau: 'info-' + id, rubrique: null }, apres);
  const clavier = e => {
    const i = onglets.findIndex(o => o.id === actif), n = onglets.length;
    // version 0.79.0 : colonne verticale dès 900 px ; flèches haut et bas comme gauche et droite
    const j = { ArrowRight: i + 1, ArrowDown: i + 1, ArrowLeft: i - 1 + n, ArrowUp: i - 1 + n, Home: 0, End: n - 1 }[e.key];
    if (j == null) return;
    e.preventDefault(); e.stopPropagation();
    const cible = onglets[j % n];
    choisir(cible.id, () => { const b = document.getElementById('hf-info-onglet-' + cible.id); if (b) b.focus(); });
  };
  // onglets regroupés comme le bandeau, séparés d'un filet fin (version 0.72.0)
  const groupe = id => GROUPES_ONGLETS.findIndex(g => g.ids.includes(id));
  const vertical = typeof matchMedia === 'function' && matchMedia('(min-width: 900px)').matches;
  return html`<div class="hf-info-onglets" role="tablist" aria-label="Indicateurs du bandeau" aria-orientation=${vertical ? 'vertical' : 'horizontal'} onKeyDown=${clavier}>
    ${onglets.map((o, i) => html`${i && groupe(o.id) !== groupe(onglets[i - 1].id) ? html`<span class="hf-onglets-sep" aria-hidden="true"></span>` : null}<button type="button" role="tab" key=${o.id} id=${'hf-info-onglet-' + o.id} class="hf-onglet" data-info-onglet=${o.id}
      aria-selected=${o.id === actif ? 'true' : 'false'} aria-controls="hf-info-panneau" tabindex=${o.id === actif ? '0' : '-1'}
      onClick=${() => choisir(o.id)} title=${GROUPES_ONGLETS[groupe(o.id)].titre}>${o.libelle}</button>`)}
  </div>`;
}

// Vue « Professions » (version 0.75.0) : rémunération par profession, salaires
// et revenus libéraux, en barres horizontales ; chaque ligne se lit aussi en
// texte (montant total et ses deux parts).
function BarresProfessions({ r, textes, groupes }) {
  const max = Math.max(...r.professions.map(p => p.valeur));
  const premier = [...r.professions].sort((a, b) => b.valeur - a.valeur)[0];
  const message = gabarit(textes.titre, { groupe: premier.libelle, part: pct(premier.valeur, r.total), annee: r.annee });
  const cs = (groupes.salaires || {}).color, cl = (groupes.revenus || {}).color;
  return html`<figure class="hf-graphique hf-barres-professions">
    <figcaption class="hf-graphique-titre">${message}</figcaption>
    <ul class="hf-barres-liste">
      ${r.professions.map(p => html`<li key=${p.id}>
        <span class="nom">${p.libelle}</span>
        <span class="barre" aria-hidden="true"><span style=${`width:${100 * p.salarie / max}%;background:${cs}`}></span><span style=${`width:${100 * p.liberal / max}%;background:${cl}`}></span></span>
        <span class="hf-num valeur">${fmt(p.valeur)}<span class="hf-invisible"> (salaires ${fmt(p.salarie)}, revenus libéraux ${fmt(p.liberal)})</span></span>
      </li>`)}
    </ul>
    <p class="hf-graphique-note"><span class="hf-pastille-couleur" style=${`background:${cs}`}></span> Salaires · <span class="hf-pastille-couleur" style=${`background:${cl}`}></span> Revenus libéraux</p>
    ${textes.lecture ? html`<p class="hf-graphique-note">${textes.lecture}</p>` : null}
    ${textes.mise_en_garde ? html`<p class="hf-graphique-note hf-mise-en-garde">${textes.mise_en_garde}</p>` : null}
  </figure>`;
}

// Onglet « Pourquoi 3 agrégats ? » : schéma d'emboîtement de la CSBM, de l'ONDAM et de la DCSi, et sa lecture.
function ContenuAgregats({ app, fermer }) {
  const { modele: M, donnees: D } = app.props, S = app.state;
  const T = D.textes.bandeau, e = emboitement(M, D, S.year), titreId = 'hf-indicateur-titre';
  const sources = [...new Set(e.sources.filter(Boolean))].map(id => ({ id, ...(D.sources.sources[id] || {}) })).filter(x => x.libelle);
  return html`
      <div class="tete">
        <div class="tete-ligne">
          <div>
            <div class="nature"><span class="type">${T.agregats.nature}</span></div>
            <h2 id=${titreId}>${T.agregats.titre}</h2>
          </div>
          <button type="button" class="hf-fermer" data-focus-initial onClick=${fermer} aria-label=${`Fermer la fenêtre « ${T.agregats.titre} »`}>×</button>
        </div>
        <${OngletsInfo} app=${app} actif="agregats" />
      </div>
      <div class="corps" id="hf-info-panneau" role="tabpanel" aria-labelledby="hf-info-onglet-agregats" tabindex="0">
        <p class="texte">${T.agregats.introduction}</p>
        <${SchemaEmboitement} e=${e} textes=${T.schema} message=${messageEmboitement(e)} />
        <div class="rubrique">Sources</div>
        <div class="sources">
          ${sources.map(x => (x.url
            ? html`<a key=${x.id} href=${x.url} target="_blank" rel="noopener">↗ ${x.libelle}<span class="hf-invisible"> (nouvel onglet)</span></a>`
            : html`<span key=${x.id}>${x.libelle}</span>`))}
        </div>
      </div>`;
}

// ---- Rubriques de la fenêtre (version 0.79.0) ----
// Sous les onglets des indicateurs, chaque fenêtre se range en rubriques (motif ARIA « tablist »
// de second niveau). Les rubriques sont DÉCLARATIVES : RUBRIQUES_INFO associe à chaque tuile la
// liste ordonnée de ses rubriques { id, libelle, rendu }, où « rendu » est un composant qui reçoit
// { app, c, tuile } (c : contenuIndicateur, déjà calculé : textes, montant, statut, graphique,
// sources…). Pour ajouter une rubrique (par exemple l'international en DCSi), écrire son
// composant puis l'insérer avant « Méthode et sources » :
//   RUBRIQUES_INFO.dcsi.splice(-1, 0, { id: 'international', libelle: 'International', rendu: MonComposant });
// ou, plus lisiblement, l'ajouter dans la déclaration ci-dessous. L'identifiant sert dans
// l'adresse (« rubrique=international ») et dans data-info-rubrique ; la première rubrique est
// celle d'ouverture. Les sources du composant s'ajoutent dans contenuIndicateur (c.sources),
// pour figurer dans « Méthode et sources ».

const sourcesListe = sources => html`<div class="sources">
  ${sources.map(s => (s.url
    ? html`<a key=${s.id} href=${s.url} target="_blank" rel="noopener">↗ ${s.libelle}<span class="hf-invisible"> (nouvel onglet)</span></a>`
    : html`<span key=${s.id}>${s.libelle}</span>`))}
</div>`;

// Définition : chiffres de l'année, texte du périmètre dans le diagramme (l'ancien dépliant
// « En savoir plus » de la bande du sous-titre), définition, usages, champ.
function RubriqueDefinition({ app, c, tuile }) {
  const t = c.textes, M = app.props.modele, D = app.props.donnees, S = app.state;
  const bandeau = M.PERIMETRES[tuile] ? bandeauDuPerimetre(M, D, tuile, S.year) : null;
  return html`<div class="chiffres hf-info-chiffres">
      <div>
        <div class="chiffre-libelle">${c.annee}${c.provisoire ? ' (provisoire)' : ''}${c.decalee ? ' (dernière année publiée)' : ''}</div>
        <div class="chiffre montant hf-num">${c.montant}</div>
        <div class="chiffre-fourchette">${pastille(c.statut)} ${c.complement || ''}</div>
      </div>
      ${c.contexte ? html`<div>
        <div class="chiffre-libelle">Part du PIB · par habitant</div>
        <div class="chiffre hf-num">${c.contexte.texte}</div>
        <div class="chiffre-fourchette">${pastille(c.contexte.statut)}${c.contexte.provisoire ? ' données provisoires' : ''}</div>
      </div>` : null}
      ${c.evolution ? html`<div class="hf-evolution-ondam" title=${c.evolution.titre}>
        <div class="chiffre-libelle">Évolution ${c.evolution.precedente}-${c.evolution.annee}</div>
        <div class="chiffre hf-num">${c.evolution.texte}</div>
        <div class="chiffre-fourchette">${pastille(c.evolution.statut)} ${c.evolution.officielTexte}</div>
      </div>` : null}
    </div>
    ${bandeau ? html`<div class="rubrique">Dans le diagramme</div>
    <p class="texte hf-info-perimetre" data-bandeau=${bandeau.perimetre || tuile}>${avecSigles(bandeau.note)}${bandeau.decalage ? html` <strong class="hf-decalage">${bandeau.decalage}</strong>` : null}${bandeau.rapprochement ? html` <span class="hf-rapprochement">${bandeau.rapprochement} <span class="hf-statut calcule">Calculé</span></span>` : null}</p>` : null}
    <div class="rubrique">Définition</div>
    <p class="texte">${avecSigles(t.definition)}</p>
    <div class="rubrique">À quoi sert-il</div>
    <p class="texte">${avecSigles(t.usages)}</p>
    <div class="hf-champ">
      <div><div class="rubrique">Comprend</div><ul>${t.comprend.map(x => html`<li key=${x}>${avecSigles(x)}</li>`)}</ul></div>
      <div><div class="rubrique">Ne comprend pas</div><ul>${t.ne_comprend_pas.map(x => html`<li key=${x}>${avecSigles(x)}</li>`)}</ul></div>
    </div>`;
}

// Évolution et contexte (agrégats) : courbe en euros courants, ONDAM voté, graphique de contexte.
function RubriqueEvolution({ app, c, tuile }) {
  const S = app.state, M = app.props.modele, D = app.props.donnees, g = c.graphique, gt = c.textes.graphique;
  let graphique = null;
  if (g && tuile === 'csbm') {
    const rac = g.lignes.find(l => String(l.annee) === String(S.year));
    graphique = html`<${GraphiqueCsbm} s=${g} annee=${S.year} message=${messageCsbm(g, S.year)} textes=${{ ...gt, mise_en_garde: gabarit(gt.mise_en_garde, { rac_part: rac ? points(100 * rac.racPart) : '', annee: S.year }) }} />`;
  } else if (g && tuile === 'ondam') graphique = html`<${TreemapDepenses} d=${g} textes=${gt} message=${messageCofog(g)} />`;
  // DCSi : les comparaisons internationales sont dans la rubrique « International » (lot 0.79)
  return html`${c.serie && c.serie.length > 1 ? html`<div class="hf-evolution-agregat" data-evolution-agregat=${tuile}>
      <div class="rubrique">${tuile === 'ondam' ? 'ONDAM réalisé' : M.PERIMETRES[tuile].libelle}, ${c.serie[0].annee}-${c.serie.at(-1).annee}, euros courants</div>
      <${Courbe} serie=${c.serie} statut=${statutDeLaSerie(c.serie)} indices=${indicesPrix(D)} large=${260} />
    </div>` : null}
    ${c.vote && c.vote.length ? html`<${SerieOndamVote} serie=${c.vote} annee=${S.year} textes=${D.textes.ondam_vote} />` : null}
    ${graphique}`;
}

// Données (pathologies, reste à charge, importations) : graphiques de contexte.
function RubriqueDonnees({ app, c, tuile }) {
  const S = app.state, g = c.graphique, t = c.textes, gt = t.graphique;
  if (!g) return null;
  if (tuile === 'reste_a_charge') return html`<${GraphiquesDeciles} r=${g} textes=${gt} messages=${messagesDeciles(g)} />`;
  if (tuile === 'importations') return html`<${GraphiqueBalance} b=${g} annee=${S.year} textes=${gt} message=${messageBalance(g)} />`;
  if (tuile === 'pathologies') return html`<${TreemapPathologies} g=${g.groupes} grandsPostes=${g.grandsPostes} textes=${gt} />
      <${BullesPathologies} b=${g.bulles} textes=${t.bulles} />
      ${g.r ? html`<${GraphiqueRapprochement} r=${g.r} annee=${g.annee} textes=${t.rapprochement} />` : null}`;
  return null;
}

// Rémunération (Professionnels) : barres par profession.
const RubriqueRemuneration = ({ app, c }) => (c.remunerations ? html`<${BarresProfessions} r=${c.remunerations} textes=${c.textes.graphique} groupes=${app.props.modele.GROUPS} />` : null);

// Démographie (Professionnels) : carte, courbe et tableau des effectifs et densités (données lues à la demande).
const RubriqueDemographie = ({ app, c }) => html`<div class="rubrique">Où exercent les professionnels</div>
  <${CarteProfessions} annee=${app.state.year} sources=${app.props.donnees.sources.sources} textes=${c.textes.carte}
    couleurs=${{ salaires: app.nodeColor({ kind: 'dest', group: 'salaires' }), revenus: app.nodeColor({ kind: 'dest', group: 'revenus' }), ecart: k => app.couleurEcart(k) }} />`;

// Établissements et capacités : carte, courbe et tableau de la SAE (données lues à la demande).
function RubriqueCapacites({ app, c }) {
  const M = app.props.modele, famille = id => { const a = M.AGG_ACTEURS.find(x => x.id === id); return a ? app.nodeColor({ kind: 'acteur', id, cat: a.cat }) : null; };
  return html`<${CarteEtablissements} annee=${app.state.year} sources=${app.props.donnees.sources.sources} textes=${c.textes.carte}
    couleurs=${Object.fromEntries(['agg_es_pub', 'agg_espic', 'agg_es_priv'].map(id => [id, famille(id)]))} />`;
}

// International (DCSi, lot 0.79) : part du PIB par pays, puis tableau par pays de la fiche 29 (et 30) de la DREES.
function RubriqueInternational({ app, c }) {
  const g = c.graphique, D = app.props.donnees;
  return html`${g ? html`<${BarresPays} c=${g} textes=${c.textes.graphique} message=${messageInternational(g)} />` : null}
    <div class="rubrique">Dépense par habitant, financement et soins de longue durée</div>
    <${ComparaisonsInternationales} c=${comparaisonsInternationales(D, app.state.year)} sources=${D.sources} />`;
}

// Reste à charge par poste et niveau de vie (lot 0.79) : DREES, La complémentaire santé, fiche 14, graphique 6.
const RubriqueRacParPoste = ({ app }) => html`<${RacParPoste} r=${racParPoste(app.props.donnees)} sources=${app.props.donnees.sources}
  categories=${['ensemble', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10']} />`;

// Activité hospitalière (Établissements, lot 0.79) : SAE, par discipline et famille d'établissements.
const RubriqueActivite = ({ app }) => html`<div class="rubrique">Activité hospitalière par catégorie d’établissements</div>
  <${ActiviteHospitaliere} a=${activiteHospitaliere(app.props.donnees, app.state.year)} sources=${app.props.donnees.sources} />`;

// Méthode et sources : licence, sources, signalement.
const RubriqueSources = ({ app, c, tuile }) => html`${c.textes.licence ? html`<p class="hf-graphique-note hf-licence">${c.textes.licence}</p>` : null}
  <div class="rubrique">Sources</div>
  ${sourcesListe(c.sources)}
  <${LienSignaler} app=${app} bloc=${c.titre} identifiant=${'indicateur ' + tuile} montant=${c.montant} statut=${c.statut ? LIBELLES_STATUT[c.statut] || '' : ''} cible="cet indicateur" />`;

const DEFINITION = { id: 'definition', libelle: 'Définition', rendu: RubriqueDefinition };
const SOURCES_RUBRIQUE = { id: 'sources', libelle: 'Méthode et sources', rendu: RubriqueSources };
export const RUBRIQUES_INFO = {
  csbm: [DEFINITION, { id: 'donnees', libelle: 'Évolution et contexte', rendu: RubriqueEvolution }, SOURCES_RUBRIQUE],
  ondam: [DEFINITION, { id: 'donnees', libelle: 'Évolution et contexte', rendu: RubriqueEvolution }, SOURCES_RUBRIQUE],
  dcsi: [DEFINITION, { id: 'donnees', libelle: 'Évolution et contexte', rendu: RubriqueEvolution }, { id: 'international', libelle: 'International', rendu: RubriqueInternational }, SOURCES_RUBRIQUE],
  pathologies: [DEFINITION, { id: 'donnees', libelle: 'Données', rendu: RubriqueDonnees }, SOURCES_RUBRIQUE],
  professions: [DEFINITION, { id: 'remuneration', libelle: 'Rémunération', rendu: RubriqueRemuneration }, { id: 'demographie', libelle: 'Démographie', rendu: RubriqueDemographie }, SOURCES_RUBRIQUE],
  etablissements: [DEFINITION, { id: 'capacites', libelle: 'Établissements et capacités', rendu: RubriqueCapacites }, { id: 'activite', libelle: 'Activité', rendu: RubriqueActivite }, SOURCES_RUBRIQUE],
  reste_a_charge: [DEFINITION, { id: 'donnees', libelle: 'Données', rendu: RubriqueDonnees }, { id: 'par_poste', libelle: 'Par poste et niveau de vie', rendu: RubriqueRacParPoste }, SOURCES_RUBRIQUE],
  importations: [DEFINITION, { id: 'donnees', libelle: 'Données', rendu: RubriqueDonnees }, SOURCES_RUBRIQUE],
};
export const rubriquesInfo = tuile => RUBRIQUES_INFO[tuile] || [DEFINITION, SOURCES_RUBRIQUE];
// rubrique affichée : celle de l'état si la tuile l'a, sinon la première
export const rubriqueActive = (tuile, id) => (rubriquesInfo(tuile).some(r => r.id === id) ? id : rubriquesInfo(tuile)[0].id);
// première rubrique de données (après « Définition »)
export const rubriqueDonnees = tuile => (rubriquesInfo(tuile)[1] || rubriquesInfo(tuile)[0]).id;

function RubriquesInfo({ app, tuile, actif }) {
  const liste = rubriquesInfo(tuile);
  const choisir = (id, apres) => app.setState({ rubrique: id }, apres);
  const clavier = e => {
    const i = liste.findIndex(o => o.id === actif), n = liste.length;
    const j = { ArrowRight: i + 1, ArrowLeft: i - 1 + n, Home: 0, End: n - 1 }[e.key];
    if (j == null) return;
    e.preventDefault(); e.stopPropagation();
    const cible = liste[j % n];
    choisir(cible.id, () => { const b = document.getElementById('hf-info-rubrique-' + cible.id); if (b) b.focus(); });
  };
  return html`<div class="hf-info-rubriques" role="tablist" aria-label="Rubriques" onKeyDown=${clavier}>
    ${liste.map(o => html`<button type="button" role="tab" key=${o.id} id=${'hf-info-rubrique-' + o.id} class="hf-rubrique-onglet" data-info-rubrique=${o.id}
      aria-selected=${o.id === actif ? 'true' : 'false'} aria-controls="hf-info-panneau" tabindex=${o.id === actif ? '0' : '-1'} onClick=${() => choisir(o.id)}>${o.libelle}</button>`)}
  </div>`;
}

// Bandeau de périmètre (montant de l'année, rapprochement, année affichée) : la rubrique
// « Définition » le reprend, et l'impression de la vue l'affiche sous le diagramme.
export function bandeauDuPerimetre(M, D, perimetre, annee) {
  const perim = M.PERIMETRES[perimetre], Y = M.YEARS[annee];
  if (!perim) return null;
  if (perimetre === 'pathologies') return bandeauPathologies(M, D, annee);
  if (perimetre === 'professions') return bandeauProfessions(M, annee);
  if (perimetre === 'csbm') return { perimetre, titre: perim.libelle + ' — ' + perim.nom_complet, note: perim.note };
  return { perimetre, titre: perim.libelle + ' — ' + perim.nom_complet, note: gabarit(perim.note, { montant: fmt(Y[perimetre]), annee }) };
}

export function FenetreIndicateur({ app, fermer }) {
  const S = app.state;
  const tuile = tuileDuPanneau(S.panneau);
  if (tuile === 'agregats') {
    return html`<${Fenetre} titreId="hf-indicateur-titre" classe="large hf-indicateur-fenetre" fermer=${fermer}><${ContenuAgregats} app=${app} fermer=${fermer} /><//>`;
  }
  const c = tuile ? contenuIndicateur(app, tuile) : null;
  if (!c) return null;
  const titreId = 'hf-indicateur-titre';
  const actif = rubriqueActive(tuile, S.rubrique);
  const R = rubriquesInfo(tuile).find(r => r.id === actif);
  return html`<${Fenetre} titreId=${titreId} classe="large hf-indicateur-fenetre avec-rubriques" fermer=${fermer}>
      <div class="tete">
        <div class="tete-ligne">
          <div>
            <div class="nature"><span class="type">${c.textes.nature}</span></div>
            <h2 id=${titreId}>${c.titre}</h2>
          </div>
          <button type="button" class="hf-fermer" data-focus-initial onClick=${fermer} aria-label=${`Fermer la fenêtre « ${c.titre} »`}>×</button>
        </div>
        <${OngletsInfo} app=${app} actif=${tuile} />
        <${RubriquesInfo} app=${app} tuile=${tuile} actif=${actif} />
      </div>
      <div class="corps" id="hf-info-panneau" role="tabpanel" aria-labelledby=${'hf-info-rubrique-' + actif} tabindex="0" data-rubrique=${actif}>
        <${R.rendu} app=${app} c=${c} tuile=${tuile} />
      </div>
  <//>`;
}
