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
import { fmt, fmtFourchette, pct } from '../format.js';
import { LIBELLES_STATUT, provenance } from '../statut.js';
import { gabarit } from '../donnees.js';
import {
  tuileDuPanneau, AGREGATS, ligneContexte, emboitement, serieCsbm, depensesPubliques, comparaisonInternationale,
  resteAChargeDeciles, balanceSante, points, evolutionOndam, messageCsbm, messageEmboitement, messageCofog,
  messageInternational, messagesDeciles, messageBalance, groupesPathologies, bullesPathologies,
} from '../contexte.js';
import { tuilePathologies, rapprochement, SOURCES as SOURCES_PATHOLOGIES } from '../pathologies-vue.js';
import { remunerations, SOURCES as SOURCES_PROFESSIONS } from '../professions-vue.js';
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
import { LienSignaler } from './signaler.js';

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
    if (tuile === 'dcsi') { c.graphique = comparaisonInternationale(D); if (c.graphique) c.sources.push(...c.graphique.sources); }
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
    // soins des établissements de santé (version 0.78.0) : mêmes montants que les blocs hospitaliers de la CSBM
    const perim = M.PERIMETRES.etablissements;
    if (!perim) return null;
    c.titre = `${perim.libelle} — ${perim.nom_complet}`;
    c.montant = fmt(Y.etablissements);
    c.statut = 'estime';
    c.etablissements = true;
    c.sources.push(A.csbm.source, 'drees_sae_bases', 'drees_demographie_ps', 'ign_admin_express');
  } else if (tuile === 'reste_a_charge') {
    c.titre = t.titre;
    c.montant = points(100 * Y.fin.menages);
    c.complement = `${fmt(Y.csbm * Y.fin.menages)} payés par les ménages`;
    c.statut = provenance(A.financement_csbm).statut;
    c.graphique = resteAChargeDeciles(D);
    c.sources.push(A.financement_csbm.source, ...(c.graphique ? c.graphique.sources : []));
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
  { titre: 'Par offreur de soins', ids: ['professions', 'etablissements'] },
  { titre: 'Autres indicateurs clés', ids: ['reste_a_charge', 'importations'] },
];
export const ONGLETS_INFO = [
  { id: 'agregats', libelle: 'Pourquoi 3 agrégats\u00a0?' }, { id: 'csbm', libelle: 'CSBM' }, { id: 'ondam', libelle: 'ONDAM' }, { id: 'dcsi', libelle: 'DCSi' },
  { id: 'pathologies', libelle: 'Pathologies' }, { id: 'professions', libelle: 'Professionnels' }, { id: 'etablissements', libelle: 'Établissements' }, { id: 'reste_a_charge', libelle: 'Reste à charge' }, { id: 'importations', libelle: 'Importations' },
];

// Rangée d'onglets : flèches gauche et droite, Début et Fin (sélection automatique, le focus suit).
function OngletsInfo({ app, actif }) {
  const onglets = ONGLETS_INFO.filter(o => (o.id !== 'pathologies' || app.props.modele.PATHOLOGIES) && (o.id !== 'professions' || app.props.modele.METIERS));
  const choisir = (id, apres) => app.setState({ panneau: 'info-' + id }, apres);
  const clavier = e => {
    const i = onglets.findIndex(o => o.id === actif), n = onglets.length;
    const j = { ArrowRight: i + 1, ArrowLeft: i - 1 + n, Home: 0, End: n - 1 }[e.key];
    if (j == null) return;
    e.preventDefault(); e.stopPropagation();
    const cible = onglets[j % n];
    choisir(cible.id, () => { const b = document.getElementById('hf-info-onglet-' + cible.id); if (b) b.focus(); });
  };
  // onglets regroupés comme le bandeau, séparés d'un filet fin (version 0.72.0)
  const groupe = id => GROUPES_ONGLETS.findIndex(g => g.ids.includes(id));
  return html`<div class="hf-info-onglets" role="tablist" aria-label="Indicateurs du bandeau" onKeyDown=${clavier}>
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

// Maquettes 0.79 (temporaire) : rubriques de la fenêtre en sous-onglets, selon la tuile.
const maquette079 = () => (typeof document !== 'undefined' ? document.documentElement.dataset.maquette || null : null);
export function rubriquesInfo(tuile) {
  const fin = { id: 'sources', libelle: 'Méthode et sources' }, def = { id: 'definition', libelle: 'Définition' };
  if (tuile === 'professions') return [def, { id: 'remuneration', libelle: 'Rémunération' }, { id: 'demographie', libelle: 'Démographie' }, fin];
  if (tuile === 'etablissements') return [def, { id: 'capacites', libelle: 'Établissements et capacités' }, fin];
  if (AGREGATS.includes(tuile)) return [def, { id: 'donnees', libelle: 'Évolution et contexte' }, fin];
  return [def, { id: 'donnees', libelle: 'Données' }, fin];
}
// première rubrique de données (lien « Données et cartes » de la bande du sous-titre)
export const rubriqueDonnees = tuile => rubriquesInfo(tuile)[1].id;
function SousOngletsInfo({ app, tuile, actif }) {
  const liste = rubriquesInfo(tuile);
  const choisir = (id, apres) => app.setState({ sousOngletInfo: { tuile, id } }, apres);
  const clavier = e => {
    const i = liste.findIndex(o => o.id === actif), n = liste.length;
    const j = { ArrowRight: i + 1, ArrowLeft: i - 1 + n, Home: 0, End: n - 1 }[e.key];
    if (j == null) return;
    e.preventDefault(); e.stopPropagation();
    const cible = liste[j % n];
    choisir(cible.id, () => { const b = document.getElementById('hf-info-sous-' + cible.id); if (b) b.focus(); });
  };
  return html`<div class="hf-info-sous-onglets" role="tablist" aria-label="Rubriques" onKeyDown=${clavier}>
    ${liste.map(o => html`<button type="button" role="tab" key=${o.id} id=${'hf-info-sous-' + o.id} class="hf-sous-onglet" data-info-rubrique=${o.id}
      aria-selected=${o.id === actif ? 'true' : 'false'} aria-controls="hf-info-panneau" tabindex=${o.id === actif ? '0' : '-1'} onClick=${() => choisir(o.id)}>${o.libelle}</button>`)}
  </div>`;
}

export function FenetreIndicateur({ app, fermer }) {
  const S = app.state, M = app.props.modele;
  const tuile = tuileDuPanneau(S.panneau);
  if (tuile === 'agregats') {
    return html`<${Fenetre} titreId="hf-indicateur-titre" classe="large hf-indicateur-fenetre" fermer=${fermer}><${ContenuAgregats} app=${app} fermer=${fermer} /><//>`;
  }
  const c = tuile ? contenuIndicateur(app, tuile) : null;
  if (!c) return null;
  const t = c.textes, titreId = 'hf-indicateur-titre';
  const g = c.graphique, gt = t.graphique;
  const maq = maquette079();
  const rubrique = maq ? (S.sousOngletInfo && S.sousOngletInfo.tuile === tuile && rubriquesInfo(tuile).some(x => x.id === S.sousOngletInfo.id) ? S.sousOngletInfo.id : 'definition') : null;
  const voir = (...ids) => !maq || ids.includes(rubrique);
  // graphique propre à la tuile, avec son titre-message (calculé), puis le schéma commun des agrégats
  let graphique = null;
  if (g && tuile === 'csbm') {
    const rac = g.lignes.find(l => String(l.annee) === String(S.year));
    graphique = html`<${GraphiqueCsbm} s=${g} annee=${S.year} message=${messageCsbm(g, S.year)} textes=${{ ...gt, mise_en_garde: gabarit(gt.mise_en_garde, { rac_part: rac ? points(100 * rac.racPart) : '', annee: S.year }) }} />`;
  } else if (g && tuile === 'ondam') graphique = html`<${TreemapDepenses} d=${g} textes=${gt} message=${messageCofog(g)} />`;
  else if (g && tuile === 'dcsi') graphique = html`<${BarresPays} c=${g} textes=${gt} message=${messageInternational(g)} />`;
  else if (g && tuile === 'reste_a_charge') graphique = html`<${GraphiquesDeciles} r=${g} textes=${gt} messages=${messagesDeciles(g)} />`;
  else if (g && tuile === 'importations') graphique = html`<${GraphiqueBalance} b=${g} annee=${S.year} textes=${gt} message=${messageBalance(g)} />`;
  else if (g && tuile === 'pathologies') {
    graphique = html`<${TreemapPathologies} g=${g.groupes} grandsPostes=${g.grandsPostes} textes=${gt} />
      <${BullesPathologies} b=${g.bulles} textes=${t.bulles} />
      ${g.r ? html`<${GraphiqueRapprochement} r=${g.r} annee=${g.annee} textes=${t.rapprochement} />` : null}`;
  }
  else if (tuile === 'professions' && c.remunerations) {
    // carte des densités (lot 4) : données lues à la demande
    graphique = html`${voir('remuneration') ? html`<${BarresProfessions} r=${c.remunerations} textes=${gt} groupes=${app.props.modele.GROUPS} />` : null}
      ${voir('demographie') ? html`<div class="rubrique">Où exercent les professionnels</div>
      <${CarteProfessions} annee=${S.year} sources=${app.props.donnees.sources.sources} textes=${t.carte}
        couleurs=${{ salaires: app.nodeColor({ kind: 'dest', group: 'salaires' }), revenus: app.nodeColor({ kind: 'dest', group: 'revenus' }), ecart: k => app.couleurEcart(k) }} />` : null}`;
  } else if (tuile === 'etablissements' && c.etablissements) {
    // carte, courbe et tableau des établissements de santé (SAE), données lues à la demande
    const M = app.props.modele, famille = id => { const a = M.AGG_ACTEURS.find(x => x.id === id); return a ? app.nodeColor({ kind: 'acteur', id, cat: a.cat }) : null; };
    graphique = html`<${CarteEtablissements} annee=${S.year} sources=${app.props.donnees.sources.sources} textes=${t.carte}
      couleurs=${Object.fromEntries(['agg_es_pub', 'agg_espic', 'agg_es_priv'].map(id => [id, famille(id)]))} />`;
  }

  return html`<${Fenetre} titreId=${titreId} classe="large hf-indicateur-fenetre" fermer=${fermer}>
      <div class="tete">
        <div class="tete-ligne">
          <div>
            <div class="nature"><span class="type">${t.nature}</span></div>
            <h2 id=${titreId}>${c.titre}</h2>
          </div>
          <button type="button" class="hf-fermer" data-focus-initial onClick=${fermer} aria-label=${`Fermer la fenêtre « ${c.titre} »`}>×</button>
        </div>
        <${OngletsInfo} app=${app} actif=${tuile} />
        ${maq ? html`<${SousOngletsInfo} app=${app} tuile=${tuile} actif=${rubrique} />` : null}
      </div>
      <div class="corps" id="hf-info-panneau" role="tabpanel" aria-labelledby=${maq ? 'hf-info-sous-' + rubrique : 'hf-info-onglet-' + tuile} tabindex="0" data-rubrique=${rubrique}>
        ${voir('definition') ? html`<div class="chiffres hf-info-chiffres">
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
        <div class="rubrique">Définition</div>
        <p class="texte">${avecSigles(t.definition)}</p>
        <div class="rubrique">À quoi sert-il</div>
        <p class="texte">${avecSigles(t.usages)}</p>
        <div class="hf-champ">
          <div><div class="rubrique">Comprend</div><ul>${t.comprend.map(x => html`<li key=${x}>${avecSigles(x)}</li>`)}</ul></div>
          <div><div class="rubrique">Ne comprend pas</div><ul>${t.ne_comprend_pas.map(x => html`<li key=${x}>${avecSigles(x)}</li>`)}</ul></div>
        </div>` : null}
        ${voir('donnees') && c.serie && c.serie.length > 1 ? html`<div class="hf-evolution-agregat" data-evolution-agregat=${tuile}>
          <div class="rubrique">${tuile === 'ondam' ? 'ONDAM réalisé' : M.PERIMETRES[tuile].libelle}, ${c.serie[0].annee}-${c.serie.at(-1).annee}, euros courants</div>
          <${Courbe} serie=${c.serie} statut=${statutDeLaSerie(c.serie)} indices=${indicesPrix(app.props.donnees)} large=${260} />
        </div>` : null}
        ${voir('donnees') && c.vote && c.vote.length ? html`<${SerieOndamVote} serie=${c.vote} annee=${S.year} textes=${app.props.donnees.textes.ondam_vote} />` : null}
        ${voir('donnees', 'remuneration', 'demographie', 'capacites') ? graphique : null}
        ${voir('sources') ? html`${t.licence ? html`<p class="hf-graphique-note hf-licence">${t.licence}</p>` : null}
        <div class="rubrique">Sources</div>
        <div class="sources">
          ${c.sources.map(s => (s.url
            ? html`<a key=${s.id} href=${s.url} target="_blank" rel="noopener">↗ ${s.libelle}<span class="hf-invisible"> (nouvel onglet)</span></a>`
            : html`<span key=${s.id}>${s.libelle}</span>`))}
        </div>
        <${LienSignaler} app=${app} bloc=${c.titre} identifiant=${'indicateur ' + tuile} montant=${c.montant} statut=${c.statut ? LIBELLES_STATUT[c.statut] || '' : ''} cible="cet indicateur" />` : null}
      </div>
  <//>`;
}
