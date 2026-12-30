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
import { Exporter, TitreExport, MenuEnsemble, BoutonImprimer, tableauxDe, exporterEnsemble } from './exporter.js';
import { col, MD, montant, points as pourcent } from '../export-tableau.js';
import { citer } from '../documentation/citation.js';
import { Fenetre } from './fenetre.js';
import { fmt, fmtFourchette, pct, fmtEntier, pctEcart } from '../format.js';
import { LIBELLES_STATUT, provenance } from '../statut.js';
import { gabarit } from '../donnees.js';
import {
  tuileDuPanneau, AGREGATS, ligneContexte, emboitement, serieCsbm, depensesPubliques, comparaisonInternationale,
  resteAChargeDeciles, balanceSante, points, evolutionOndam, messageCsbm, messageEmboitement, messageCofog,
  messageInternational, messagesDeciles, messageBalance, groupesPathologies, bullesPathologies,
} from '../contexte.js';
import { bandeauEtablissements } from '../etablissements-vue.js';
import { tuilePathologies, rapprochement, bandeauPathologies, SOURCES as SOURCES_PATHOLOGIES } from '../pathologies-vue.js';
import { remunerations, bandeauProfessions, SOURCES as SOURCES_PROFESSIONS } from '../professions-vue.js';
import { CarteProfessions, CarteEtablissements } from './carte.js';
import { champCarte } from '../etat.js';
import { serieOndamVote } from '../ondam-vote.js';
import { SerieOndamVote } from './ondam-vote.js';
import { Courbe } from './courbe.js';
import { Fiabilite } from './fiabilite.js';
import { SOURCES as SOURCES_ETABLISSEMENTS } from '../etablissements-vue.js';
import { Pictos } from './pictos.js';
import { Pyramide } from './pyramide.js';
import { fenetreFlottante } from './parcours.js';
import { indicesPrix, serieInflation, LIBELLE_REPERE } from '../inflation.js';
import { rubriquesDe, rubriqueAffichee } from '../rubriques-info.js';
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
import { GraphiquesActivite } from './graphiques-activite.js';
import { ActiviteHospitaliere } from './activite-hospitaliere.js';
import { LienSignaler } from './signaler.js';
import { caseEtablissements, FAMILLES as BLOCS_HOSPITALIERS } from '../etablissements.js';
import { SchemaStatuts } from './schema-statuts.js';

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
    c.brut = [montant(Y[tuile]), MD];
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
    c.brut = [montant(p.valeur), MD];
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
    c.brut = [montant(r.total), MD];
    c.statut = 'estime';
    c.remunerations = r;
    c.sources.push(A.csbm.source, ...SOURCES_PROFESSIONS, 'drees_demographie_ps', 'ign_admin_express');
  } else if (tuile === 'etablissements') {
    // indicateur clé (version 0.80.0, ancien périmètre) : nombre d'établissements de santé, lits et places (SAE)
    const e = caseEtablissements(D, S.year);
    if (!e) return null;
    c.titre = t.titre;
    c.montant = `${fmtEntier(e.nombre)} établissements`;
    c.brut = [e.nombre, 'établissements'];
    c.complement = `${fmtEntier(e.litsPlaces)} lits et places${e.decalee ? ` (SAE ${e.annee})` : ''}`;
    c.statut = e.statut;
    c.annee = e.annee;
    c.provisoire = false;
    c.etablissements = true;
    c.sources.push(...SOURCES_ETABLISSEMENTS, ...e.sources, 'ign_admin_express');
  } else if (tuile === 'reste_a_charge') {
    c.titre = t.titre;
    c.montant = points(100 * Y.fin.menages);
    c.brut = [pourcent(Y.fin.menages), '% de la CSBM'];
    c.complement = `${fmt(Y.csbm * Y.fin.menages)} payés par les ménages`;
    c.statut = provenance(A.financement_csbm).statut;
    c.graphique = resteAChargeDeciles(D);
    c.sources.push(A.financement_csbm.source, ...(c.graphique ? c.graphique.sources : []), ...[(racParPoste(D) || {}).source]);
  } else if (tuile === 'importations') {
    const imp = app.importationsDe(S.year);
    c.titre = t.titre;
    c.montant = '≈ ' + fmt(imp.valeur);
    c.brut = [montant(imp.valeur), MD];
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
  { titre: 'Par offreurs de soins', ids: ['professions', 'etablissements'] },
  { titre: 'Autres indicateurs clés', ids: ['reste_a_charge', 'importations'] },
];
export const ONGLETS_INFO = [
  { id: 'agregats', libelle: 'Pourquoi 3 agrégats\u00a0?' }, { id: 'csbm', libelle: 'CSBM' }, { id: 'ondam', libelle: 'ONDAM' }, { id: 'dcsi', libelle: 'DCSi' },
  { id: 'pathologies', libelle: 'Pathologies' }, { id: 'professions', libelle: 'Professionnels' }, { id: 'etablissements', libelle: 'Établissements' }, { id: 'reste_a_charge', libelle: 'Reste à charge' }, { id: 'importations', libelle: 'Importations' },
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
  const donnees = () => ({ id: 'remuneration-par-metier', titre: message, statut: 'estime', sources: SOURCES_PROFESSIONS, note: textes.lecture, colonnes: [col('annee', 'Année'), col('metier', 'Métier'), col('salaires', 'Salaires', MD), col('revenus_liberaux', 'Revenus libéraux', MD), col('total', 'Total', MD), col('part', 'Part', '%')], lignes: r.professions.map(p => [r.annee, p.libelle, montant(p.salarie), montant(p.liberal), montant(p.valeur), pourcent(p.valeur / r.total)]) });
  return html`<figure class="hf-graphique hf-barres-professions" data-zone-export="">
    <figcaption class="avec-export"><span class="hf-graphique-titre">${message}</span><${Exporter} t=${donnees} image=${true} nom="Rémunération par métier" /></figcaption>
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

// ---- Rubriques de la fenêtre (version 0.79.0 ; gabarit commun en 0.81) ----
// Sous les onglets des indicateurs, chaque fenêtre se range en rubriques (motif ARIA « tablist » de second
// niveau). Leur liste, leur ordre (gabarit Définition · Contexte · Chiffres clés · Évolution · Comparaisons ·
// Détail · Sources) et leurs noms sont déclarés dans src/rubriques-info.js ; RENDUS associe ici à chaque
// rubrique le composant qui la dessine, et reçoit { app, c, tuile } (c : contenuIndicateur). Pour ajouter une
// rubrique : la déclarer dans src/rubriques-info.js, écrire son composant et l'inscrire dans RENDUS.

const sourcesListe = sources => html`<div class="sources">
  ${sources.map(s => (s.url
    ? html`<a key=${s.id} href=${s.url} target="_blank" rel="noopener">↗ ${s.libelle}<span class="hf-invisible"> (nouvel onglet)</span></a>`
    : html`<span key=${s.id}>${s.libelle}</span>`))}
</div>`;

// Bandeau de l'année (montant, statut, part du PIB, évolution) : il ouvre « Chiffres clés », ou « Évolution »
// quand l'indicateur n'a pas de chiffres clés à montrer au-delà de lui.
const ChiffresAnnee = ({ c }) => html`<div class="chiffres hf-info-chiffres">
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
  </div>`;
export const rubriqueDuBandeau = tuile => { const l = rubriquesDe(tuile); return (l.find(r => r.place === 'chiffres') || l.find(r => r.place === 'evolution') || {}).id || null; };
const avecBandeau = (tuile, id, c, contenu) => html`${rubriqueDuBandeau(tuile) === id && c.montant ? html`<${ChiffresAnnee} c=${c} />` : null}${contenu}`;

// Définition : ce que c'est, comprend / ne comprend pas, dans le diagramme, à quoi il sert (toujours dans cet
// ordre, sans chiffre de l'année). « Dans le diagramme » : texte propre à la tuile (version 0.81), sinon la
// note du périmètre (l'ancien dépliant « En savoir plus » de la bande du sous-titre).
function RubriqueDefinition({ app, c, tuile }) {
  const t = c.textes, M = app.props.modele, D = app.props.donnees, S = app.state;
  const bandeau = M.PERIMETRES[tuile] ? bandeauDuPerimetre(M, D, tuile, S.year) : null;
  const dansLeDiagramme = t.dans_le_diagramme
    ? html`<p class="texte hf-info-perimetre" data-bandeau=${tuile} data-a-valider=${t.dans_le_diagramme_a_valider ? '' : null}>${avecSigles(gabarit(t.dans_le_diagramme, { montant: c.montant, annee: c.annee }))}</p>`
    : bandeau ? html`<p class="texte hf-info-perimetre" data-bandeau=${bandeau.perimetre || tuile}>${avecSigles(bandeau.note)}${bandeau.decalage ? html` <strong class="hf-decalage">${bandeau.decalage}</strong>` : null}${bandeau.rapprochement ? html` <span class="hf-rapprochement">${bandeau.rapprochement} <span class="hf-statut calcule">Calculé</span></span>` : null}</p>` : null;
  return html`${t.nature ? html`<p class="hf-info-nature">${t.nature}</p>` : null}
    <div class="rubrique">Définition</div>
    <p class="texte">${avecSigles(t.definition)}</p>
    ${t.schema_statuts ? html`<${SchemaStatuts} donnees=${D} annee=${S.year} textes=${t.schema_statuts} teinte=${couleursBlocs(app).agg_es_pub} />` : null}
    <div class="hf-champ">
      <div><div class="rubrique">Comprend</div><ul>${t.comprend.map(x => html`<li key=${x}>${avecSigles(x)}</li>`)}</ul></div>
      <div><div class="rubrique">Ne comprend pas</div><ul>${t.ne_comprend_pas.map(x => html`<li key=${x}>${avecSigles(x)}</li>`)}</ul></div>
    </div>
    ${dansLeDiagramme ? html`<div class="rubrique">Dans le diagramme</div>${dansLeDiagramme}` : null}
    <div class="rubrique">À quoi sert-il</div>
    <p class="texte">${avecSigles(t.usages)}</p>
    ${t.dans_le_diagramme_a_valider ? html`<p class="a-valider">« Dans le diagramme » : texte provisoire, en attente de validation.</p>` : null}`;
}

// Évolution : courbe en euros courants et, dessous, le tableau de ses chiffres (année, montant, évolution
// annuelle, repère d'inflation) ; décision de l'auteur, version 0.81.
function EvolutionSerie({ app, c, tuile }) {
  const M = app.props.modele, D = app.props.donnees;
  if (!c.serie || c.serie.length < 2) return null;
  const indices = indicesPrix(D), repere = indices ? serieInflation(c.serie, indices) : null;
  const nom = tuile === 'ondam' ? 'ONDAM réalisé' : M.PERIMETRES[tuile].libelle;
  const donnees = () => ({ id: 'evolution-' + tuile, titre: `${nom}, ${c.serie[0].annee}-${c.serie.at(-1).annee}, euros courants`, statut: statutDeLaSerie(c.serie), sources: [...c.sources.map(s => s.id), ...(repere ? ['insee_ipc'] : [])], colonnes: [col('annee', 'Année'), col('provisoire', 'Provisoire'), col('montant', 'Montant', MD), col('evolution', 'Évolution annuelle', '%'), ...(repere ? [col('repere_inflation', 'Si la dépense avait suivi l’inflation', MD)] : [])], lignes: c.serie.map((p, i) => [p.annee, !!p.provisoire, montant(p.valeur), i ? pourcent(p.valeur / c.serie[i - 1].valeur - 1) : null, ...(repere ? [repere[i] ? montant(repere[i].valeur) : null] : [])]) });
  return html`<div class="hf-evolution-agregat" data-evolution-agregat=${tuile} data-zone-export="">
      <${TitreExport} t=${donnees} image=${true} nom=${`Évolution, ${nom}`}>${nom}, ${c.serie[0].annee}-${c.serie.at(-1).annee}, euros courants<//>
      <${Courbe} serie=${c.serie} statut=${statutDeLaSerie(c.serie)} indices=${indices} large=${260} />
      <table class="hf-reperes-table hf-evolution-tableau" data-evolution-tableau=${tuile}>
        <caption class="hf-invisible">${nom}, montants par année, en euros courants</caption>
        <thead><tr><th scope="col">Année</th><th scope="col">Montant</th><th scope="col">Évolution annuelle</th>${repere ? html`<th scope="col">${LIBELLE_REPERE.charAt(0).toUpperCase() + LIBELLE_REPERE.slice(1)}</th>` : null}</tr></thead>
        <tbody>${c.serie.map((p, i) => html`<tr key=${p.annee} class=${String(p.annee) === String(app.state.year) ? 'annee-vue' : ''}>
          <th scope="row">${p.annee}${p.provisoire ? ' (prov.)' : ''}</th>
          <td class="hf-num">${fmt(p.valeur)}</td>
          <td class="hf-num">${i ? pctEcart(p.valeur / c.serie[i - 1].valeur - 1) : '—'}</td>
          ${repere ? html`<td class="hf-num">${repere[i] ? fmt(repere[i].valeur) : ''}</td>` : null}
        </tr>`)}</tbody>
      </table>
      <p class="hf-graphique-note">${pastille(statutDeLaSerie(c.serie))} Euros courants ; repère : indice des prix à la consommation (Insee).</p>
    </div>`;
}

// Rémunération (Professionnels) : barres par profession.
const BarresRemuneration = ({ app, c }) => (c.remunerations ? html`<${BarresProfessions} r=${c.remunerations} textes=${c.textes.graphique} groupes=${app.props.modele.GROUPS} />` : null);

// Cartes de l'offre de soins (0.83) : mêmes composants dans la fenêtre « i » et dans la page « Carte de l'offre
// de soins » (src/interface/page-cartes.js). Réglages portés par l'adresse : « carte=… » (src/etat.js).
export function proprietesCarte(app, onglet) {
  const D = app.props.donnees, S = app.state;
  const commun = { annee: S.year, sources: D.sources.sources, textes: D.textes.bandeau.tuiles[onglet].carte, choix: S[champCarte(onglet)], onChoix: choix => app.setState({ [champCarte(onglet)]: choix }) };
  if (onglet === 'professions') return { ...commun, couleurs: { salaires: app.nodeColor({ kind: 'dest', group: 'salaires' }), revenus: app.nodeColor({ kind: 'dest', group: 'revenus' }), ecart: k => app.couleurEcart(k) } };
  return { ...commun, couleurs: couleursBlocs(app) };
}
// « Agrandir » : la page des cartes, avec les réglages en cours ; « Retour au diagramme » rouvre la fenêtre
const BoutonAgrandir = ({ app, onglet }) => html`<button type="button" class="hf-puce hf-carte-agrandir" data-carte-agrandir=${onglet}
  title="Ouvrir la carte en pleine page, avec les réglages en cours" onClick=${() => app.setState(s => ({ cartes: onglet, retourCartes: s.cartes ? s.retourCartes : { panneau: s.panneau, rubrique: s.rubrique }, panneau: null }))}>Agrandir</button>`;

// Cartographie (Professionnels) : carte, courbe et tableau des effectifs et densités (données lues à la demande).
const CarteDemographie = ({ app }) => html`<div class="hf-carte-entete"><div class="rubrique">Où exercent les professionnels</div><${BoutonAgrandir} app=${app} onglet="professions" /></div>
  <${CarteProfessions} ...${proprietesCarte(app, 'professions')} />`;

// Capacités (Établissements) : carte, courbe et tableau de la SAE (données lues à la demande).
const CarteCapacites = ({ app }) => html`<div class="hf-carte-entete hf-carte-entete-seul"><${BoutonAgrandir} app=${app} onglet="etablissements" /></div>
  <${CarteEtablissements} ...${proprietesCarte(app, 'etablissements')} />`;
// couleurs des trois blocs hospitaliers du diagramme (carte et schéma des statuts)
function couleursBlocs(app) {
  return Object.fromEntries(BLOCS_HOSPITALIERS.map(id => { const a = app.props.modele.AGG_ACTEURS.find(x => x.id === id); return [id, a ? app.nodeColor({ kind: 'acteur', id, cat: a.cat }) : null]; }));
}

// Sources : licence, sources, signalement (« Méthode et sources » jusqu'à la version 0.80).
// périmètres dont la rubrique « Sources » commence par la fiabilité des chiffres, étape par étape (versions 0.91 et 0.96)
const PERIMETRES_FIABILITE = ['csbm', 'ondam', 'dcsi', 'pathologies', 'professions', 'etablissements'];
const RubriqueSources = ({ app, c, tuile }) => html`${c.textes.licence ? html`<p class="hf-graphique-note hf-licence">${c.textes.licence}</p>` : null}
  ${PERIMETRES_FIABILITE.includes(tuile) ? html`<${Fiabilite} app=${app} perimetre=${tuile} />` : null}
  <div class="rubrique">Sources</div>
  ${sourcesListe(c.sources)}
  ${c.montant ? html`<${LienSignaler} app=${app} bloc=${c.titre} identifiant=${'indicateur ' + tuile} montant=${c.montant} statut=${c.statut ? LIBELLES_STATUT[c.statut] || '' : ''} cible="cet indicateur" />` : null}`;

const D_ = app => app.props.donnees;
export const RENDUS = {
  agregats: {
    // texte, puis le schéma de recouvrement des trois agrégats (retour de l'auteur, 0.82)
    explication: ({ c }) => html`<p class="hf-info-nature">${c.textes.nature}</p><p class="texte">${c.textes.introduction}</p>
      <div data-schema=""><${SchemaEmboitement} e=${c.emboitement} textes=${c.textes.schema} message=${messageEmboitement(c.emboitement)} /></div>`,
  },
  csbm: {
    financement: ({ app, c, tuile }) => {
      const S = app.state, g = c.graphique, gt = c.textes.graphique, rac = g && g.lignes.find(l => String(l.annee) === String(S.year));
      return avecBandeau(tuile, 'financement', c, g ? html`<${GraphiqueCsbm} s=${g} annee=${S.year} message=${messageCsbm(g, S.year)} textes=${{ ...gt, mise_en_garde: gabarit(gt.mise_en_garde, { rac_part: rac ? points(100 * rac.racPart) : '', annee: S.year }) }} />` : null);
    },
    evolution: ({ app, c, tuile }) => avecBandeau(tuile, 'evolution', c, html`<${EvolutionSerie} app=${app} c=${c} tuile=${tuile} />`),
  },
  ondam: {
    depense_publique: ({ c }) => (c.graphique ? html`<${TreemapDepenses} d=${c.graphique} textes=${c.textes.graphique} message=${messageCofog(c.graphique)} />` : null),
    evolution: ({ app, c, tuile }) => avecBandeau(tuile, 'evolution', c, html`<${EvolutionSerie} app=${app} c=${c} tuile=${tuile} />`),
    vote: ({ app, c }) => (c.vote && c.vote.length ? html`<${SerieOndamVote} serie=${c.vote} annee=${app.state.year} textes=${D_(app).textes.ondam_vote} />` : null),
  },
  dcsi: {
    evolution: ({ app, c, tuile }) => avecBandeau(tuile, 'evolution', c, html`<${EvolutionSerie} app=${app} c=${c} tuile=${tuile} />`),
    international: ({ c }) => (c.graphique ? html`<${BarresPays} c=${c.graphique} textes=${c.textes.graphique} message=${messageInternational(c.graphique)} />` : null),
    par_habitant: ({ app }) => html`<div class="rubrique">Dépense par habitant, financement et soins de longue durée</div>
      <${ComparaisonsInternationales} c=${comparaisonsInternationales(D_(app), app.state.year)} sources=${D_(app).sources} />`,
  },
  pathologies: {
    repartition: ({ c, tuile }) => avecBandeau(tuile, 'repartition', c, c.graphique ? html`<${TreemapPathologies} g=${c.graphique.groupes} grandsPostes=${c.graphique.grandsPostes} textes=${c.textes.graphique} />` : null),
    rapprochement: ({ c }) => (c.graphique && c.graphique.r ? html`<${GraphiqueRapprochement} r=${c.graphique.r} annee=${c.graphique.annee} textes=${c.textes.rapprochement} />` : null),
    couts: ({ c }) => (c.graphique ? html`<${BullesPathologies} b=${c.graphique.bulles} textes=${c.textes.bulles} />` : null),
  },
  professions: {
    remuneration: ({ app, c, tuile }) => avecBandeau(tuile, 'remuneration', c, html`<${BarresRemuneration} app=${app} c=${c} />`),
    // pyramide des âges (0.87) ; la carte, « Démographie » jusqu'à la version 0.86, passe dans « Cartographie »
    demographie: ({ app }) => html`<${Pyramide} choix=${app.state.pyramide} onChoix=${pyramide => app.setState({ pyramide })} textes=${D_(app).textes.bandeau.tuiles.professions.pyramide} />`,
    cartographie: CarteDemographie,
  },
  reste_a_charge: {
    complementaire: ({ c, tuile }) => avecBandeau(tuile, 'complementaire', c, c.graphique ? html`<${GraphiquesDeciles} r=${c.graphique} textes=${c.textes.graphique} messages=${messagesDeciles(c.graphique)} parties=${['euros']} />` : null),
    distribution: ({ c }) => (c.graphique ? html`<${GraphiquesDeciles} r=${c.graphique} textes=${c.textes.graphique} messages=${messagesDeciles(c.graphique)} parties=${['revenu', 'dispersion']} />` : null),
    par_poste: ({ app }) => html`<${RacParPoste} r=${racParPoste(D_(app))} sources=${D_(app).sources} categories=${['ensemble', 'D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10']} />`,
  },
  importations: {
    ensemble_biens: ({ app, c }) => (c.graphique ? html`<${GraphiqueBalance} b=${c.graphique} annee=${app.state.year} textes=${c.textes.graphique} message=${messageBalance(c.graphique)} parties=${['total']} id="hf-g-balance-biens" />` : null),
    evolution: ({ app, c, tuile }) => avecBandeau(tuile, 'evolution', c, c.graphique ? html`<${GraphiqueBalance} b=${c.graphique} annee=${app.state.year} textes=${c.textes.graphique} message=${messageBalance(c.graphique)} parties=${['sante']} tableauOuvert=${true} />` : null),
  },
  etablissements: {
    capacites: ({ app, c, tuile }) => avecBandeau(tuile, 'capacites', c, html`<${CarteCapacites} app=${app} c=${c} />`),
    // graphiques (version 0.90, demande de l'auteur), puis les tableaux de la source, repliés
    activite: ({ app, c }) => html`<${GraphiquesActivite} donnees=${D_(app)} annee=${app.state.year} textes=${c.textes.activite} />
      <details class="hf-graphique-donnees hf-activite-tableaux"><summary>${c.textes.activite.tableaux}</summary>
        <${ActiviteHospitaliere} a=${activiteHospitaliere(D_(app), app.state.year)} sources=${D_(app).sources} />
      </details>`,
  },
};
const rendu = (tuile, id) => (id === 'definition' ? RubriqueDefinition : id === 'sources' ? RubriqueSources : (RENDUS[tuile] || {})[id]);

function RubriquesInfo({ app, tuile, actif }) {
  const liste = rubriquesDe(tuile);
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
    ${liste.map(o => html`<button type="button" role="tab" key=${o.id} id=${'hf-info-rubrique-' + o.id} class="hf-rubrique-onglet" data-info-rubrique=${o.id} data-gabarit=${o.place}
      aria-selected=${o.id === actif ? 'true' : 'false'} aria-controls="hf-info-panneau" tabindex=${o.id === actif ? '0' : '-1'} onClick=${() => choisir(o.id)}>${o.libelle}<${Pictos} visuels=${o.visuels} /></button>`)}
  </div>`;
}

// Bandeau de périmètre (montant de l'année, rapprochement, année affichée) : la rubrique
// « Définition » le reprend, et l'impression de la vue l'affiche sous le diagramme.
export function bandeauDuPerimetre(M, D, perimetre, annee) {
  const perim = M.PERIMETRES[perimetre], Y = M.YEARS[annee];
  if (!perim) return null;
  if (perimetre === 'pathologies') return bandeauPathologies(M, D, annee);
  if (perimetre === 'professions') return bandeauProfessions(M, annee);
  if (perimetre === 'etablissements') return bandeauEtablissements(M, annee);
  if (perimetre === 'csbm') return { perimetre, titre: perim.libelle + ' — ' + perim.nom_complet, note: perim.note };
  return { perimetre, titre: perim.libelle + ' — ' + perim.nom_complet, note: gabarit(perim.note, { montant: fmt(Y[perimetre]), annee }) };
}

// Contenu de « Pourquoi 3 agrégats ? » : textes, schéma d'emboîtement, sources.
function contenuAgregats(app) {
  const { modele: M, donnees: D } = app.props, S = app.state;
  const T = D.textes.bandeau, e = emboitement(M, D, S.year);
  const sources = [...new Set(e.sources.filter(Boolean))].map(id => ({ id, ...(D.sources.sources[id] || {}) })).filter(x => x.libelle);
  return { tuile: 'agregats', titre: T.agregats.titre, textes: { ...T.agregats, schema: T.schema }, emboitement: e, sources };
}

// ---- Toute la fiche : télécharger ou imprimer toutes ses rubriques (version 0.99, demande de l'auteur) ----
// Une seule rubrique est dessinée à l'écran : les autres le sont le temps de l'opération (state.infoEntiere), et on
// attend les données lues à la demande (cartes, pyramide des âges).
const pause = ms => new Promise(r => setTimeout(r, ms));
async function ficheEntiere(app, etat, action) {
  if (app.state.infoEntiere) return;
  await new Promise(r => app.setState({ infoEntiere: true, ...etat }, r));
  const boite = document.getElementById('hf-info-panneau');
  for (let i = 0; i < 150 && boite.isConnected && boite.querySelector('[data-chargement]'); i++) await pause(100);
  // les graphiques mesurent leur largeur, puis se redessinent
  await pause(250);
  if (boite.isConnected) await action(boite);
}
const imprimerFiche = app => ficheEntiere(app, { impression: 'indicateur' }, () => app.imprimer('indicateur'));
function essentielDe(c, titre) {
  const t = c.textes, l = [];
  if (c.brut) l.push([`${titre}, ${c.annee}${c.provisoire ? ' (provisoire)' : ''}`, ...c.brut]);
  if (c.complement) l.push(['Précision', c.complement, null]);
  if (c.contexte) l.push(['Part du PIB', Math.round(c.contexte.partPib * 1e4) / 1e4, '%'], ['Par habitant', Math.round(c.contexte.parHabitant), '€']);
  for (const [nom, texte] of [['Nature', t.nature], ['Présentation', t.introduction], ['Définition', t.definition], ['Comprend', (t.comprend || []).join(' ; ')], ['Ne comprend pas', (t.ne_comprend_pas || []).join(' ; ')], ['À quoi sert-il', t.usages]]) if (texte) l.push([nom, texte, null]);
  return { id: 'essentiel', onglet: 'Essentiel', titre: `${titre}, l’essentiel`, statut: c.statut, sources: c.sources.map(s => s.id), colonnes: [col('rubrique', 'Rubrique'), col('valeur', 'Valeur'), col('unite', 'Unité')], lignes: l };
}
async function exporterFiche(app, c, titre, format) {
  if (app.state.exportEnCours) return;
  app.setState({ exportEnCours: true });
  try {
    await ficheEntiere(app, {}, boite => exporterEnsemble([essentielDe(c, titre), ...tableauxDe(boite)], titre, format, { duBloc: false }));
  } catch (e) { console.warn('Export de la fiche impossible :', e); } finally { app.setState({ exportEnCours: false, infoEntiere: false }); }
}

export function FenetreIndicateur({ app, fermer }) {
  const S = app.state;
  const tuile = tuileDuPanneau(S.panneau);
  const c = tuile === 'agregats' ? contenuAgregats(app) : tuile ? contenuIndicateur(app, tuile) : null;
  if (!c) return null;
  const titreId = 'hf-indicateur-titre';
  const actif = rubriqueAffichee(tuile, S.rubrique);
  const imprimee = S.impression === 'indicateur', nom = ONGLETS_INFO.find(o => o.id === tuile).libelle.replace(/\s*\?$/, '');
  const rubriques = S.infoEntiere ? rubriquesDe(tuile) : rubriquesDe(tuile).filter(r => r.id === actif);
  // surtitre (décision de l'auteur, 0.81) : la famille du bandeau ; la nature ouvre « Définition »
  const famille = (GROUPES_ONGLETS.find(g => g.ids.includes(tuile)) || {}).titre;
  return html`<${Fenetre} titreId=${titreId} classe="large hf-indicateur-fenetre avec-rubriques" fermer=${fermer} flottante=${fenetreFlottante(app)}>
      <div class="tete">
        <div class="tete-ligne">
          <div>
            <div class="nature"><span class="type" data-surtitre="">${famille}</span></div>
            <h2 id=${titreId}>${c.titre}</h2>
          </div>
          <span class="hf-fiche-boutons">
            <${MenuEnsemble} choisir=${f => exporterFiche(app, c, nom, f)} enCours=${S.exportEnCours} />
            <${BoutonImprimer} onClick=${() => imprimerFiche(app)} />
            <button type="button" class="hf-fermer" data-focus-initial onClick=${fermer} aria-label=${`Fermer la fenêtre « ${c.titre} »`}>×</button>
          </span>
        </div>
        <${OngletsInfo} app=${app} actif=${tuile} />
        <${RubriquesInfo} app=${app} tuile=${tuile} actif=${actif} />
      </div>
      <div class="corps" id="hf-info-panneau" role="tabpanel" aria-labelledby=${'hf-info-rubrique-' + actif} tabindex="0" data-rubrique=${actif}>
        ${rubriques.map(r => { const R = rendu(tuile, r.id); return R ? html`<div key=${tuile + '-' + r.id} class="hf-info-rubrique" data-rubrique-contenu=${r.id} hidden=${r.id !== actif && !imprimee}>
          ${imprimee ? html`<h3 class="hf-onglet-titre-impression">${r.libelle}</h3>` : null}
          <${R} app=${app} c=${c} tuile=${tuile} />
        </div>` : null; })}
        ${imprimee ? html`<p class="hf-info-citation">${citer(app.props.donnees.site)} · adresse de la vue : ${location.href}</p>` : null}
      </div>
  <//>`;
}
