// Lecture par organisme (lot 5) dans la fiche : décomposition d'un nœud (financeur
// ou offreur) par organisme, et fiche d'un organisme (entité « org.<id> »).
//
// Règles d'affichage :
//   - le montant d'un organisme est donné dans son champ d'origine, nommé ;
//   - la part le rapporte au montant du nœud ; le montant rapporté est une
//     estimation, sauf pour les familles d'organismes complémentaires ;
//   - l'écart de champ entre le total de la source et le montant du nœud est
//     affiché sous le tableau, jamais réparti ;
//   - un organisme sans montant porte la mention « non publié à cette maille » ou
//     « source non consultée ».

import { html } from './html.js';
import { TitreExport, Exporter } from './exporter.js';
import { col, MD, montant, points, statutLisible } from '../export-tableau.js';
import { fmt, fmtPrecis, fmtEcart, pct, pctEcart } from '../format.js';
import { LIBELLES_STATUT } from '../statut.js';
import { LIBELLES_TYPE, PREFIXE_ORGANISME, ficheOrganisme } from '../organismes.js';
import { Courbe } from './courbe.js';
import { indicesPrix } from '../inflation.js';
import { regrouperVerifications } from '../sources-methodes.js';
import { listerEnregistrements } from '../donnees.js';
import { effectifsOffreur } from '../effectifs.js';

export const md = v => (v == null ? '—' : Math.abs(v) >= 1 ? fmt(v) : fmtPrecis(v));
const pastille = statut => statut ? html`<span class=${'hf-statut ' + statut}>${LIBELLES_STATUT[statut]}</span>` : null;

const LIBELLES_OBJET = {
  charges_nettes_branche_maladie: 'Charges nettes de la branche maladie du régime', cle_financement: 'Clé de financement du bloc du diagramme (prestations financées par le régime)', compte_cnam_maladie: 'Compte de la Cnam-Maladie (champ PUMa)', ij_hors_integration: 'Indemnités journalières des exploitants (IJ Amexa, MSA), hors CSBM',
  charges_regimes_agricoles: 'Charges des régimes agricoles', depenses_branche_autonomie: 'Dépenses de la branche autonomie',
  depenses_ame_executees: 'Dépenses d’AME exécutées (programme 183)', csbm_prestations: 'Prestations dans la CSBM',
  csbm_prestations_par_poste: 'Prestations dans la CSBM, par grand poste', comptes_oc: 'Comptes des organismes complémentaires (DREES)',
  comptes_oc_par_contrat: 'Comptes par type de contrat (DREES)', produits_assurance_maladie: 'Produits versés par l’assurance maladie (ATIH)',
  csbm_soins_hospitaliers_prives: 'Soins hospitaliers privés (CSBM)',
  soins_courants_ville: 'Soins courants en ville (comptes de la santé)',
  produits_totaux_compte_financier: 'Produits totaux du compte financier (toutes activités)', honoraires_liberaux_assurance_maladie: 'Honoraires des libéraux (Assurance Maladie), autre champ que le bloc', chiffre_affaires_france: 'Chiffre d’affaires France publié par le groupe', chiffre_affaires_groupe: 'Chiffre d’affaires du groupe (Canada compris)', recettes_plaquette_chiffres_cles: 'Recettes de la plaquette « chiffres clés » (somme des catégories)',
};
const LIBELLES_CLES = {
  puma: 'Charges de droit commun (PUMa)', specifique: 'Prestations spécifiques', gestion: 'dont charges de gestion', ij_hors_csbm: 'dont indemnités journalières (IJ Amexa), hors CSBM', dotation: 'Dotation d’équilibrage reçue du régime général', cle: 'Clé de financement', prestations_cnam: 'Prestations sociales nettes de la Cnam (tous régimes intégrés)', dotations_prestations: 'Dotations d’équilibrage versées, part des prestations', total: 'Total', charges_cnam: 'Charges nettes de la Cnam',
  puma_autres_regimes: 'dont charges PUMa des autres régimes', charges_nettes: 'Charges nettes', prestations_sociales_nettes: 'Prestations sociales nettes',
  charges_gestion_courante: 'Charges de gestion courante', depenses_branche_autonomie: 'Dépenses de la branche', droit_commun: 'AME de droit commun',
  soins_urgents: 'Soins urgents', total_ame: 'Total AME', csbm: 'CSBM, prestations de la famille', soins_hospitaliers: 'Soins hospitaliers',
  soins_courants_ville: 'Soins courants en ville', activites_techniques_auxiliaires: 'Biologie et transports', medicaments_ambulatoire: 'Médicaments en ambulatoire',
  dispositifs_medicaux: 'Dispositifs médicaux', cotisations: 'Cotisations collectées', autres_produits: 'Autres produits', prestations: 'Prestations',
  frais_gestion_sinistres: 'Frais de gestion des sinistres', frais_acquisition: 'Frais d’acquisition', frais_administration: 'Frais d’administration',
  autres_charges: 'Autres charges', resultat_technique: 'Résultat technique', prestations_individuel: 'Prestations, contrats individuels',
  prestations_collectif: 'Prestations, contrats collectifs', cotisations_individuel: 'Cotisations, contrats individuels', cotisations_collectif: 'Cotisations, contrats collectifs',
  produits_assurance_maladie: 'Produits versés par l’assurance maladie', produits_totaux: 'Produits totaux, toutes activités', honoraires_sans_depassement: 'Honoraires sans dépassement', depassements: 'Dépassements d’honoraires', chiffre_affaires_france: 'Chiffre d’affaires France', chiffre_affaires_groupe: 'Chiffre d’affaires du groupe', recettes_chiffres_cles: 'Recettes (plaquette)', amo: 'Sécurité sociale', etat: 'État et collectivités', amc: 'Organismes complémentaires', menages: 'Ménages',
};
const LIBELLES_DETAIL = { amo: 'Sécurité sociale (hors État et collectivités)', etat: 'État et collectivités' };
const LIBELLES_ECART = {
  ecart_champ: null, ecart_champ_prestations_oc: 'Prestations des comptes des organismes complémentaires (DREES) contre la CSBM',
  ecart_champ_assurance_maladie: 'Honoraires des médecins libéraux (Assurance Maladie, data.ameli.fr) contre la CSBM',
};

const libelleNoeud = (modele, id) => {
  const f = [...modele.FINANCEURS, ...modele.FIN_DETAIL].find(x => x.id === id);
  if (f) return f.label;
  const a = modele.ACTEURS.find(x => x.id === id);
  return a ? a.label : id;
};
const couleurNoeud = (modele, id) => {
  const f = [...modele.FINANCEURS, ...modele.FIN_DETAIL].find(x => x.id === id);
  if (f) return f.color;
  const a = modele.ACTEURS.find(x => x.id === id);
  return a ? (a.color || (modele.CATS[a.cat] || {}).color) : null;
};

// ---- Décomposition d'un nœud (rubrique de la fiche) ----

function Ecart({ e, groupe }) {
  const titre = LIBELLES_ECART[e.nom] || (groupe.ensemble ? groupe.ensemble.libelle : 'Total de la source');
  return html`<div class="ecart hf-ecart-champ" data-ecart=${e.nom}>
    <strong>Écart de champ.</strong> ${titre} : ${md(e.total_source)} contre ${md(e.montant_noeud)} pour ${(groupe.ensemble && groupe.ensemble.comparaison) || 'le bloc'}, soit ${fmtEcart(e.ecart)}
    ${pastille(e.statut)}. Cet écart n’est réparti entre aucun organisme.
    ${e.methode ? html`<details><summary>Méthode</summary><p class="hf-perspective-note">${e.methode}</p></details>` : null}
  </div>`;
}

function LigneOrganisme({ l, ouvrir, rang = 0 }) {
  // impression (version 0.75.0) : les trois premiers organismes (lignes triées par montant rapporté)
  return html`<tr class=${(l.inclusDansSomme ? '' : 'hors-somme') + (rang >= 3 ? ' hf-impression-masque' : '')} data-organisme=${l.id}>
    <th scope="row">
      <button type="button" class="hf-lien-organisme" onClick=${() => ouvrir(l.id)}>${l.court}</button>
      <span class="champ-court">${l.champCourt}</span>
      ${l.recouvre ? html`<span class="champ-court">Recouvre des lignes déjà comptées : non ajouté à la somme.</span>` : null}
      ${l.detailDe ? html`<span class="champ-court">Détaille une ligne déjà comptée (« ${l.detailDe} ») : non ajouté à la somme.</span>` : null}
      ${l.absence ? html`<span class="champ-court absence">${l.absence[0].toUpperCase() + l.absence.slice(1)}.</span>` : null}
      ${l.ecartChamp ? html`<span class="champ-court">Écart de champ : ${md(l.ecartChamp.total_source)} contre ${md(l.ecartChamp.montant_noeud)} pour le bloc (${fmtEcart(l.ecartChamp.ecart)}).</span>` : null}
      ${l.note ? html`<details class="champ-court"><summary>Ce que contient ce montant</summary>${l.note}</details>` : null}
    </th>
    <td data-label="Montant dans son champ" class="hf-num">${l.montantChamp ? md(l.montantChamp.valeur) : '—'}</td>
    <td data-label="Part" class="hf-num">${l.part ? pct(l.part.valeur, 1) + (l.part.reportee ? ` (part ${l.part.annee})` : '') : '—'}</td>
    <td data-label="Rapporté au bloc" class="hf-num">${l.montantRapporte ? md(l.montantRapporte.valeur) : '—'}</td>
    <td data-label="Statut">${l.statut ? pastille(l.statut) : '—'}</td>
  </tr>`;
}

function Groupe({ g, dec, ouvrir, plusieurs }) {
  const sommeRapportee = g.sommeRapportee, nm = g.montantNoeud;
  const titre = plusieurs && g.detail ? LIBELLES_DETAIL[g.detail] || g.detail : null;
  const donnees = () => ({ id: 'organismes', fichier: titre, titre: `Par organisme${titre ? ', ' + titre.toLowerCase() : ''}, ${dec.annee}`, sources: [...new Set(g.lignes.flatMap(l => l.sources || (l.source ? [l.source] : [])))],
    note: 'Chaque montant est dans le champ de sa source ; la part le rapporte au montant du bloc.', colonnes: [col('annee', 'Année'), col('organisme', 'Organisme'), col('champ', 'Champ de la mesure'), col('montant', 'Montant dans son champ', MD), col('part', 'Part', '%'), col('annee_part', 'Année de la part'), col('rapporte', 'Rapporté au bloc', MD), col('statut', 'Statut')],
    lignes: [...g.lignes.map(l => [dec.annee, l.libelle || l.court, l.champCourt, l.montantChamp ? montant(l.montantChamp.valeur) : null, l.part ? points(l.part.valeur) : null, l.part ? l.part.annee || dec.annee : null, l.montantRapporte ? montant(l.montantRapporte.valeur) : null, statutLisible(l.statut)]), ...(nm ? [[dec.annee, 'Montant du bloc', 'CSBM', null, null, null, montant(nm.valeur), statutLisible(nm.statut)]] : [])] });
  return html`<section class="hf-organismes-groupe" aria-label=${titre || 'Organismes'}>
    <div class="hf-titre-export">${titre ? html`<h4>${titre}</h4>` : html`<span></span>`}<${Exporter} t=${donnees} nom=${titre || 'Par organisme'} /></div>
    ${g.ensemble && g.ensemble.note ? html`<p class="hf-ensemble-note">${g.ensemble.note}</p>` : null}
    <table class="hf-organismes-table">
      <caption class="hf-invisible">Décomposition par organisme, ${dec.annee}${titre ? ' : ' + titre : ''}</caption>
      <thead><tr><th scope="col">Organisme et champ de la mesure</th><th scope="col">Montant dans son champ</th><th scope="col">Part</th><th scope="col">Rapporté au bloc</th><th scope="col">Statut</th></tr></thead>
      <tbody>${g.lignes.map((l, i) => html`<${LigneOrganisme} l=${l} ouvrir=${ouvrir} rang=${i} />`)}</tbody>
      <tfoot>
        ${sommeRapportee !== null ? html`<tr><th scope="row">Somme des montants rapportés</th><td></td><td></td><td class="hf-num">${md(sommeRapportee)}</td><td></td></tr>` : null}
        <tr><th scope="row">Montant du bloc (CSBM ${dec.annee})</th><td></td><td></td><td class="hf-num">${nm ? md(nm.valeur) : '—'}</td><td>${nm ? pastille(nm.statut) : null}</td></tr>
        ${g.ecartRepartition !== null && Math.abs(g.ecartRepartition) >= 0.0005 ? html`<tr class="ecart-repartition"><th scope="row">Écart de répartition (parts d’une autre année que le bloc)</th><td></td><td></td><td class="hf-num">${fmtEcart(g.ecartRepartition)}</td><td></td></tr>` : null}
      </tfoot>
    </table>
    ${g.ecartsChamp.map(e => html`<${Ecart} e=${e} groupe=${g} />`)}
  </section>`;
}

// Rubrique « Par organisme » : dec vient de decomposerEntite.
export function ParOrganisme({ dec, app }) {
  const ouvrir = id => app.ouvrirEntite(PREFIXE_ORGANISME + id, { perimetre: 'csbm' });
  return html`<div class="hf-organismes">
    <div class="rubrique">Par organisme · ${dec.annee}</div>
    <p class="hf-perspective-note hf-impression-masque">Décomposition établie sur le champ de la CSBM. Chaque montant est dans le champ de sa source, nommé sous le nom de l’organisme : ce n’est pas la part du bloc. La part (clé de répartition) le rapporte au montant du bloc ; sauf mention contraire, le montant rapporté est une estimation. Les champs ne coïncident pas : l’écart est affiché, jamais réparti.</p>
    ${dec.groupes.map(g => html`<${Groupe} g=${g} dec=${dec} ouvrir=${ouvrir} plusieurs=${dec.groupes.length > 1} />`)}
  </div>`;
}

// ---- Fiche d'un organisme ----

function Valeurs({ m }) {
  const v = m.valeurs || { valeur: m.valeur };
  return html`<div class="hf-organisme-mesure" data-objet=${m.objet}>
    <div class="hf-organisme-mesure-titre">${LIBELLES_OBJET[m.objet] || m.objet} ${pastille(m.statut)}</div>
    <dl class="hf-organisme-valeurs">
      ${Object.entries(v).map(([k, x]) => html`<div><dt>${LIBELLES_CLES[k] || k.replace(/_/g, ' ')}</dt><dd class="hf-num">${md(x)}</dd></div>`)}
    </dl>
    ${m.note ? html`<p class="hf-perspective-note">${m.note}</p>` : null}
  </div>`;
}

export function BlocOrganisme({ o, app, titre, sources = [] }) {
  const { modele } = app.props;
  const annees = o.annees;
  return html`<div class="hf-organisme">
    <div class="rubrique">Rattachement au diagramme</div>
    <p class="texte">${o.noeuds.length > 1 ? 'Se rattache aux blocs' : 'Se rattache au bloc'} ${o.noeuds.map((n, i) => html`${i ? ', ' : ''}<button type="button" class="hf-lien-organisme" onClick=${() => app.ouvrirEntite(n.entite, { perimetre: 'csbm' })}>« ${n.libelle} »</button>`)}${o.detail ? ` (${LIBELLES_DETAIL[o.detail] || o.detail})` : ''}. La lecture par organisme passe par les fiches : l’organisme n’est pas un bloc du diagramme${o.bloc ? '' : '.'}${o.bloc ? html`, mais sa part de la CSBM forme le bloc <button type="button" class="hf-lien-organisme" onClick=${() => app.ouvrirEntite(o.bloc.id)}>« ${o.bloc.libelle} »</button> de la colonne des financeurs.` : null}</p>
    ${o.sansPart && !o.absence ? html`<p class="hf-perspective-note">Aucune part n’est calculée pour cet organisme : son montant reste dans son champ d’origine et ne se rapporte pas au bloc (il recouvre le champ de plusieurs lignes ou le dépasse).</p>` : null}
    ${o.absence ? html`<p class="ecart"><strong>${o.absence[0].toUpperCase() + o.absence.slice(1)}.</strong> Aucun montant n’est inventé : ce que les sources lues ne donnent pas reste sans chiffre.</p>` : null}
    ${!o.absence && !o.mesures.length && !annees.some(a => a.montantChamp) && annees.some(a => a.part) ? html`<p class="hf-perspective-note">La source ne publie que le poids de l’organisme dans le champ nommé ci-dessus : aucun montant en milliards d’euros n’est donné par elle, et aucun n’est inventé.</p>` : null}
    ${annees.some(a => a.montantChamp || a.part) ? html`<${TitreExport} nom="Par année" t=${() => ({ id: 'organisme', titre: `${titre || 'Organisme'}, par année`, sources, colonnes: [col('annee', 'Année'), col('montant', 'Montant dans son champ', MD), col('part', 'Part', '%'), col('annee_part', 'Année de la part'), ...o.noeuds.map(n => col('rapporte_' + n.id, `Rapporté au bloc « ${n.libelle} »`, MD)), col('statut', 'Statut')], lignes: annees.map(a => [a.annee, a.montantChamp ? montant(a.montantChamp.valeur) : null, a.part ? points(a.part.valeur) : null, a.part ? a.part.annee : null, ...o.noeuds.map(n => { const r = a.rapportes.find(x => x.libelle === n.libelle) || (o.noeuds.length === 1 ? a.rapportes[0] : null); return r ? montant(r.valeur) : null; }), statutLisible(a.statut)]) })}>Par année<//>
    <table class="hf-organismes-table hf-organisme-annees">
      <caption class="hf-invisible">Montants et parts par année</caption>
      <thead><tr><th scope="col">Année</th><th scope="col">Montant dans son champ</th><th scope="col">Part</th><th scope="col">Rapporté au bloc</th><th scope="col">Statut</th></tr></thead>
      <tbody>${annees.map(a => html`<tr class=${a.annee === o.anneeCourante ? 'courante' : ''}>
        <th scope="row">${a.annee}</th>
        <td data-label="Montant dans son champ" class="hf-num">${a.montantChamp ? md(a.montantChamp.valeur) : '—'}</td>
        <td data-label="Part" class="hf-num">${a.part ? pct(a.part.valeur, 1) + (a.part.reportee ? ` (part ${a.part.annee})` : '') : '—'}</td>
        <td data-label="Rapporté au bloc" class="hf-num">${a.rapportes.length ? a.rapportes.map(r => html`<span class="rapporte">${o.noeuds.length > 1 ? r.libelle + ' : ' : ''}${md(r.valeur)}</span>`) : '—'}</td>
        <td data-label="Statut">${a.statut ? pastille(a.statut) : '—'}</td>
      </tr>`)}</tbody>
    </table>
    ${o.evolution ? html`<div class="hf-perspective-ligne" data-ratio="evolution-organisme">
      <dl class="hf-perspective-liste"><div class="hf-perspective-ligne"><dt>Évolution ${o.evolution.de}-${o.evolution.a}</dt><dd><span class="hf-courbe-export" data-zone-export=""><${Courbe} serie=${o.evolution.serie} indices=${app ? indicesPrix(app.props.donnees) : null} /><${Exporter} image=${true} nom=${`Évolution ${o.evolution.de}-${o.evolution.a}`} t=${() => ({ id: 'evolution', sansTitre: true, titre: `Évolution ${o.evolution.de}-${o.evolution.a}, euros courants`, statut: 'calcule', sources, colonnes: [col('annee', 'Année'), col('montant', 'Montant dans son champ', MD)], lignes: o.evolution.serie.map(p => [p.annee, montant(p.valeur)]) })} /></span>
        <span class="hf-num">${fmtEcart(o.evolution.md)}${o.evolution.pct != null ? ' (' + pctEcart(o.evolution.pct) + ')' : ''}</span>, dans son champ, en euros courants ${pastille('calcule')}</dd></div></dl>
    </div>` : null}` : null}
    ${o.mesures.length ? html`<div class="rubrique">Détail · ${o.anneeCourante}</div>${o.mesures.map(m => html`<${Valeurs} m=${m} />`)}` : null}
    ${o.ecartChamp ? html`<div class="ecart hf-ecart-champ" data-ecart="organisme"><strong>Écart de champ.</strong> ${md(o.ecartChamp.total_source)} dans le champ de l’organisme contre ${md(o.ecartChamp.montant_noeud)} pour le bloc, soit ${fmtEcart(o.ecartChamp.ecart)} ${pastille(o.ecartChamp.statut)}. Cet écart n’est pas réparti.
      ${o.ecartChamp.methode ? html`<details><summary>Méthode</summary><p class="hf-perspective-note">${o.ecartChamp.methode}</p></details>` : null}</div>` : null}
  </div>`;
}

// Contenu de la fiche de l'entité « org.<id> » (même forme que celui d'un nœud).
export function contenuFicheOrganisme(app, idEntite) {
  const { modele, donnees } = app.props, S = app.state;
  const id = idEntite.slice(PREFIXE_ORGANISME.length);
  const f = ficheOrganisme(donnees, id);
  if (!f) return null;
  const org = donnees.organismes.organismes.find(o => o.id === id);
  const anneeCourante = f.annees.some(a => a.annee === S.year) ? S.year : f.annees[f.annees.length - 1].annee;
  const courante = f.annees.find(a => a.annee === anneeCourante).noeuds;
  const l0 = courante[0];
  const noeuds = org.noeuds.map(n => ({ id: n, entite: org.noeud_detail && org.noeuds.length === 1 ? org.noeud_detail : n, libelle: libelleNoeud(modele, org.noeud_detail && org.noeuds.length === 1 ? org.noeud_detail : n) }));

  // Série du montant principal dans le champ de l'organisme
  const lignesAnnees = f.annees.map(a => {
    const n0 = a.noeuds[0];
    return {
      annee: a.annee, montantChamp: n0.montantChamp, part: n0.part, statut: n0.statut,
      rapportes: a.noeuds.filter(n => n.montantRapporte).map(n => ({ libelle: libelleNoeud(modele, org.noeud_detail && org.noeuds.length === 1 ? org.noeud_detail : n.noeud), valeur: n.montantRapporte.valeur })),
    };
  });
  const serie = lignesAnnees.filter(a => a.montantChamp).map(a => ({ annee: a.annee, valeur: a.montantChamp.valeur }));
  let evolution = null;
  if (serie.length > 1) {
    const d = serie[0], a = serie[serie.length - 1];
    evolution = { de: d.annee, a: a.annee, md: a.valeur - d.valeur, pct: d.valeur ? (a.valeur - d.valeur) / d.valeur : null, serie };
  }
  // onglet « Effectifs » (version 0.76.1 ; champ de l'organisme en 0.78.0) : établissement nommé, membre de niveau 2 qui le représente
  const membre = (donnees.consommation.detail_offreurs || []).flatMap(g => g.membres).find(m => m.organisme === id);
  const effectifs = membre ? effectifsOffreur(donnees, membre.id, S.year, 'organisme') : null;
  const sources = [...new Set([...f.annees.flatMap(a => a.noeuds.flatMap(n => n.sources)), ...(effectifs ? effectifs.sources : [])])];
  const part = l0.part ? pct(l0.part.valeur, 1) : '—';
  return {
    titre: org.libelle, nature: LIBELLES_TYPE[org.type], role: org.champ, aValider: false,
    methode: org.note || null, methodeEntete: org.note ? 'À noter :' : null,
    statut: l0.statut, controle: l0.controle,
    montant: l0.montantChamp ? md(l0.montantChamp.valeur) : '—',
    montantLibelle: `Montant · ${org.champ_court} · ${anneeCourante}`,
    fourchette: null, part, partLibelle: org.type === 'organisme_complementaire' && org.detail_de ? `Part de la famille « ${(donnees.organismes.organismes.find(x => x.id === org.detail_de) || {}).libelle || org.detail_de} »` : `Part du bloc « ${noeuds[0].libelle} »`,
    ecarts: null, flux: [], fluxTitre: '', perspective: null, effectifs,
    couleur: couleurNoeud(modele, org.noeud_detail || org.noeuds[0]) || 'var(--accent)',
    sources: sources.map(s => ({ id: s, ...donnees.sources.sources[s] })).filter(s => s.libelle),
    // sources de vérification des chiffres de l'organisme, toutes années (version 0.28.0)
    verifications: regrouperVerifications(donnees, listerEnregistrements(org).map(x => x.enr)),
    organisme: {
      noeuds, detail: org.noeud_detail || null, annees: lignesAnnees,
      // bloc de la colonne des financeurs qui reprend l'organisme (version 0.26.0)
      bloc: (() => { const F = modele.FINANCEURS_NIV, b = F && F.noeudDeLOrganisme(id); return b ? { id: b, libelle: F.libelleDe(b) } : null; })(), anneeCourante, evolution,
      mesures: l0.mesures, absence: l0.absence || null, ecartChamp: l0.ecartChamp || null, sansPart: !(org.parts || []).length,
    },
  };
}
