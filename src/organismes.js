// Lecture par organisme (lot 5) : décomposition d'un nœud du diagramme
// (financeur ou offreur) par organisme, pour une année.
//
// Sans dépendance au navigateur. Les données sont celles de data/organismes.json
// (`organismes`), data/consommation.json (`consommation`) et data/agregats.json
// (`agregats`) :  donnees = { organismes, consommation, agregats }.
//
// Règles :
//   - le montant d'un organisme est donné dans son champ d'origine (`mesures`) ;
//   - pour le rapporter au nœud, on applique sa part (clé de répartition) au
//     montant du nœud : le résultat (`montantRapporte`) est une estimation, sauf
//     pour les familles d'organismes complémentaires, dont la part est tirée du
//     même champ que le nœud ;
//   - l'écart de champ entre le total de la source et le montant du nœud est
//     rendu tel quel (`ecartChamp`), jamais absorbé dans les parts ;
//   - le statut d'une ligne combine, au plus faible, ceux de ses montants, de sa
//     part et du nœud (src/statut.js).

import { provenance, combiner, HYPOTHESE } from './statut.js';

// Une entité « organisme » se désigne par « org.<id> » dans l'adresse (entite=org.cnam).
export const PREFIXE_ORGANISME = 'org.';
export const estOrganisme = id => typeof id === 'string' && id.startsWith(PREFIXE_ORGANISME);
export const idEntiteOrganisme = id => PREFIXE_ORGANISME + id;
export function idsOrganismes(donnees) {
  return donnees && donnees.organismes ? donnees.organismes.organismes.map(o => idEntiteOrganisme(o.id)) : [];
}

// Nœuds du diagramme qui désignent un financeur détaillé ou un regroupement :
// « amo » et « etat » sont les composantes du financeur « secu » ; « agg_es_pub »
// regroupe les offreurs hospitaliers publics (CHU et CHR, centres hospitaliers) ; les
// familles d'un seul offreur (ESPIC, cliniques) renvoient à cet offreur.
export const ALIAS_NOEUDS = { amo: { noeud: 'secu', detail: 'amo' }, etat: { noeud: 'secu', detail: 'etat' }, agg_espic: { noeud: 'espic', detail: null }, agg_es_priv: { noeud: 'cliniques', detail: null } };
export const BLOC_HOSPITALIER = 'agg_es_pub';

export const LIBELLES_TYPE = {
  regime: 'Régime d’assurance maladie obligatoire',
  caisse: 'Caisse ou opérateur',
  famille_complementaires: 'Famille d’organismes complémentaires',
  categorie_etablissements: 'Catégorie d’établissements',
  etablissement: 'Établissement de santé',
  groupe_etablissements: 'Groupe de cliniques privées',
  specialite: 'Spécialité ou mode d’exercice médical',
  organisme_complementaire: 'Organisme complémentaire',
};

const somme = (liste, f = x => x) => liste.reduce((t, x) => t + f(x), 0);
const arrondi = x => Math.round(x * 1e9) / 1e9;

// Enregistrement d'une année : une liste d'enregistrements annuels, ou un
// enregistrement par_annee, ou un enregistrement à valeur unique.
function enregistrementAnnee(enr, annee) {
  if (!enr) return null;
  if (enr.par_annee) {
    const v = enr.par_annee[annee];
    if (v === undefined) return null;
    const { par_annee, ...meta } = enr;
    return { ...meta, annee, valeurs: v };
  }
  return enr.annee === annee ? enr : null;
}

// Les mesures de l'organisme pour l'année : [{ objet, valeurs | valeur, unite, statut, source, reference, date_controle, … }].
export function mesuresAnnee(organisme, annee) {
  return [...(organisme.mesures || []), ...(organisme.comptes_oc || [])]
    .map(m => enregistrementAnnee(m, annee)).filter(Boolean);
}

// Part de l'organisme pour l'année ; à défaut, la part de l'année la plus
// récente qui n'est pas postérieure, signalée par `anneePart` (hypothèse : la
// structure de cette année vaut pour l'année demandée).
export function partAnnee(organisme, annee) {
  const parts = (organisme.parts || []).map(p => {
    if (p.par_annee) return Object.entries(p.par_annee).map(([a, v]) => ({ ...p, annee: +a, valeur: v.part, par_annee: undefined }));
    return [p];
  }).flat();
  const exacte = parts.find(p => p.annee === annee);
  if (exacte) return { ...exacte, anneePart: annee, reportee: false };
  const anterieures = parts.filter(p => p.annee < annee).sort((a, b) => b.annee - a.annee);
  const p = anterieures[0];
  return p ? { ...p, anneePart: p.annee, reportee: true } : null;
}

// Montant du nœud pour l'année : { valeur, unite, statut, controle, sources, reference }.
// `detail` précise le financeur détaillé du financeur « secu » : 'amo', 'etat' ou aucun (somme).
export function montantNoeud(donnees, noeud, annee, detail = null) {
  const { consommation: C, agregats: A } = donnees;
  const financeur = C.financeurs.find(f => f.id === noeud);
  if (financeur) {
    const fin = A.annees[annee] && A.annees[annee].financement_csbm;
    if (!fin) return null;
    const cles = detail ? [detail] : financeur.composantes;
    return { valeur: arrondi(somme(cles, c => fin.valeurs[c] || 0)), unite: 'Md€', ...provenance(fin), sources: [fin.source], reference: fin.reference, cles };
  }
  const offreur = C.offreurs.find(o => o.id === noeud);
  if (!offreur) return null;
  const par = offreur.financement.par_annee[annee];
  if (!par) return null;
  return { valeur: arrondi(somme(Object.values(par))), unite: 'Md€', ...provenance(offreur.financement), sources: [offreur.financement.source], reference: offreur.financement.reference, cles: Object.keys(par) };
}

// Part de l'offreur dans le poste « Soins hospitaliers publics » : poids de consommation.json.
function poidsOffreur(C, id) {
  const o = C.offreurs.find(x => x.id === id);
  return o && o.drees && o.drees.poids ? o.drees.poids.valeur : null;
}

// Montants du poste hospitalier public (somme des offreurs qui se partagent le poste p11000) ;
// membres : ceux de ces offreurs qui forment la famille « agg_es_pub » (les ESPIC ont leur propre famille).
function blocHopital(donnees, annee) {
  const { consommation: C } = donnees;
  const offreurs = C.offreurs.filter(o => o.drees && o.drees.poids);
  const ids = offreurs.map(o => o.id);
  const montants = ids.map(id => montantNoeud(donnees, id, annee));
  if (montants.some(m => !m)) return null;
  // La somme des offreurs qui se partagent le poste est le poste p11000 publié par la DREES : elle est officielle,
  // même si le partage entre ses offreurs est estimé ; la somme d'une partie d'entre eux reste estimée.
  const controle = combiner(...montants.map(m => ({ statut: m.statut, controle: m.controle }))).controle;
  const membres = offreurs.filter(o => o.regroupement === BLOC_HOSPITALIER).map(o => o.id);
  const mMembres = montants.filter((m, i) => membres.includes(ids[i]));
  const provMembres = membres.length === ids.length ? { statut: 'officiel', controle } : combiner(...mMembres.map(m => ({ statut: m.statut, controle: m.controle })));
  return {
    ids, valeur: arrondi(somme(montants, m => m.valeur)), provenance: { statut: 'officiel', controle },
    membres, valeurMembres: arrondi(somme(mMembres, m => m.valeur)), provenanceMembres: provMembres,
  };
}

// Montant principal de l'organisme dans son champ : somme des clés `principal` de sa première
// mesure de l'année, ou null (non publié pour cette année).
export function montantPrincipal(organisme, mesures) {
  const m = mesures[0];
  if (!m || !m.valeurs || !(organisme.principal || []).every(k => k in m.valeurs)) return null;
  return { valeur: arrondi(somme(organisme.principal, k => m.valeurs[k])), unite: m.unite, statut: m.statut, controle: m.date_controle || null, source: m.source, objet: m.objet };
}

function ligne(donnees, organisme, noeud, annee, detail, nm, bloc) {
  const { consommation: C } = donnees;
  const mesures = mesuresAnnee(organisme, annee);
  const part = partAnnee(organisme, annee);
  // une part d'une autre source que les autres années de l'organisme porte meme_champ: false
  const memeChamp = (organisme.type === 'famille_complementaires' || organisme.meme_champ === true) && !(part && part.meme_champ === false);
  let rapporte = null;
  if (part && nm) {
    let base = nm.valeur, fraction = 1, provBase = { statut: nm.statut, controle: nm.controle };
    // organisme complémentaire (version 0.29.0) : sa part est celle de sa famille, appliquée au montant de la famille
    const famille = organisme.detail_de && donnees.organismes.organismes.find(x => x.id === organisme.detail_de && x.type === 'famille_complementaires');
    const mf = famille && montantPrincipal(famille, mesuresAnnee(famille, annee));
    if (mf) { base = mf.valeur; provBase = { statut: mf.statut, controle: mf.controle }; }
    if ((organisme.type === 'categorie_etablissements' || organisme.type === 'etablissement') && bloc && organisme.noeuds.every(n => bloc.ids.includes(n))) {
      // la part se lit sur l'ensemble du poste hospitalier public. Version 0.93 : la part de chaque offreur dans ce
      // poste change chaque année (ESPIC : part publiée) ; la part de l'organisme est donc rapportée au poids de ses
      // offreurs dans la même source (ATIH 2022), puis appliquée à leur montant de l'année
      const poids = organisme.noeuds.map(n => poidsOffreur(C, n)), montants = organisme.noeuds.map(n => montantNoeud(donnees, n, annee).valeur);
      base = poids.every(w => w !== null) ? somme(montants) / somme(poids) : bloc.valeur; provBase = bloc.provenance;
      fraction = noeud === BLOC_HOSPITALIER ? 1 : montantNoeud(donnees, noeud, annee).valeur / somme(montants);
    }
    const provs = [provBase, provenance(part)];
    if (!memeChamp || part.reportee) provs.push(HYPOTHESE);
    const prov = combiner(...provs);
    rapporte = {
      valeur: arrondi(part.valeur * base * fraction), unite: 'Md€', statut: prov.statut, controle: prov.controle,
      methode: memeChamp
        ? 'Part de l’organisme dans le champ de la CSBM × montant du nœud : même champ que le nœud.'
        : 'Part (clé de répartition) × montant du nœud : hypothèse que la structure observée dans le champ de la source vaut pour le champ du nœud.',
      ...(fraction !== 1 ? { fraction } : {}),
    };
  }
  const provs = [...mesures.map(provenance), part && provenance(part), rapporte && { statut: rapporte.statut, controle: rapporte.controle }].filter(Boolean);
  const prov = provs.length ? combiner(...provs) : { statut: null, controle: null };
  const sources = [...new Set([...mesures.map(m => m.source), part && part.source, ...(nm ? nm.sources : [])].filter(Boolean))];
  return {
    id: organisme.id, libelle: organisme.libelle, court: organisme.court, type: organisme.type, champ: organisme.champ, champCourt: organisme.champ_court,
    montantChamp: montantPrincipal(organisme, mesures),
    ...(organisme.note ? { note: organisme.note } : {}),
    mesures, part: part ? { valeur: part.valeur, statut: part.statut, annee: part.anneePart, reportee: part.reportee, source: part.source, reference: part.reference, methode: part.methode, ...(part.meme_champ === false ? { memeChamp: false, champCourt: part.champ_court || null } : {}) } : null,
    montantRapporte: rapporte,
    // écart de champ propre à l'organisme (par exemple l'AME : crédits exécutés / financement de la CSBM par l'État)
    ...(organisme.ecart_champ && enregistrementAnnee(organisme.ecart_champ, annee) ? { ecartChamp: { ...enregistrementAnnee(organisme.ecart_champ, annee).valeurs, statut: organisme.ecart_champ.statut, source: organisme.ecart_champ.source, reference: organisme.ecart_champ.reference, methode: organisme.ecart_champ.methode } } : {}),
    // une ligne qui en recouvre d'autres (caisse, famille de lignes) n'entre pas dans la somme
    inclusDansSomme: Boolean(rapporte) && !organisme.regimes && !organisme.detail_de,
    ...(organisme.regimes ? { recouvre: organisme.regimes } : {}),
    // un organisme qui détaille une catégorie déjà comptée (AP-HP dans « CHU et CHR ») n'entre pas dans la somme
    ...(organisme.detail_de ? { detailDe: ((donnees.organismes.organismes.find(x => x.id === organisme.detail_de) || {}).court) || organisme.detail_de } : {}),
    ...(organisme.absence ? { absence: organisme.absence } : {}),
    ...(!organisme.absence && !mesures.length && (organisme.mesures || []).length ? { absence: 'non publié pour cette année dans les sources lues' } : {}),
    statut: prov.statut, controle: prov.controle, sources,
  };
}

// Enregistrements d'écart de champ de l'ensemble, pour l'année.
function ecartsDe(ensemble, annee) {
  const res = [];
  for (const [cle, enr] of Object.entries(ensemble)) {
    if (!cle.startsWith('ecart_champ')) continue;
    const e = enregistrementAnnee(Array.isArray(enr) ? enr.find(x => x.annee === annee) : enr, annee);
    if (!e) continue;
    res.push({ nom: cle, ...e.valeurs ? { ...e.valeurs } : {}, statut: e.statut, source: e.source, reference: e.reference, methode: e.methode, controle: e.date_controle || null });
  }
  return res;
}

// Décomposition d'un nœud par organisme.
// Renvoie { noeud, annee, groupes: [{ detail, montantNoeud, lignes, ensemble, ecartsChamp, sommeRapportee, ecartRepartition }] }.
// Un groupe par financeur détaillé rattaché (« secu » : amo, etat) ; un seul groupe pour les autres nœuds.
export function decomposerNoeud(donnees, noeud, annee) {
  const O = donnees.organismes;
  const bloc = blocHopital(donnees, annee);
  const regroupement = noeud === BLOC_HOSPITALIER;
  const organismes = O.organismes.filter(o => regroupement ? bloc && o.noeuds.some(n => bloc.membres.includes(n)) : o.noeuds.includes(noeud));
  const details = [...new Set(organismes.map(o => o.noeud_detail || null))];
  const groupes = details.map(detail => {
    const nm = regroupement
      ? bloc && { valeur: bloc.valeurMembres, unite: 'Md€', statut: bloc.provenanceMembres.statut, controle: bloc.provenanceMembres.controle, sources: ['drees_cns'], reference: `Somme du financement des offreurs hospitaliers publics (${bloc.membres.join(', ')}) : part estimée du poste p11000 de la CSBM, dont les ESPIC forment le reste.`, cles: bloc.membres }
      : montantNoeud(donnees, noeud, annee, detail);
    const lignes = organismes.filter(o => (o.noeud_detail || null) === detail).map(o => ligne(donnees, o, noeud, annee, detail, nm, bloc))
      .sort((a, b) => (b.montantRapporte ? b.montantRapporte.valeur : -1) - (a.montantRapporte ? a.montantRapporte.valeur : -1));
    const ensemble = (regroupement ? O.ensembles.find(e => e.id === 'hopitaux_publics') : O.ensembles.find(e => e.noeuds.includes(noeud) && (!e.noeud_detail || e.noeud_detail === detail))) || null;
    const entrants = lignes.filter(l => l.inclusDansSomme);
    const sommeRapportee = entrants.length ? arrondi(somme(entrants, l => l.montantRapporte.valeur)) : null;
    return {
      detail, montantNoeud: nm, lignes, ensemble: ensemble && { id: ensemble.id, libelle: ensemble.libelle, champ: ensemble.champ, note: ensemble.note || null, comparaison: ensemble.comparaison || null },
      ecartsChamp: ensemble ? ecartsDe(ensemble, annee) : [],
      sommeRapportee,
      // écart entre la somme des montants rapportés et le montant du nœud : nul pour les clés qui totalisent 100 %, affiché sinon
      ecartRepartition: sommeRapportee !== null && nm ? arrondi(sommeRapportee - nm.valeur) : null,
    };
  });
  return { noeud, annee, groupes };
}

// Décomposition d'un nœud du diagramme, par son identifiant dans le graphe : « amo » et « etat »
// ne donnent que le groupe correspondant du financeur « secu » ; « agg_es_pub » regroupe les
// offreurs hospitaliers publics. Renvoie null si aucun organisme ne s'y rattache.
export function decomposerEntite(donnees, id, annee) {
  if (!donnees || !donnees.organismes) return null;
  const alias = ALIAS_NOEUDS[id];
  const d = decomposerNoeud(donnees, alias ? alias.noeud : id, annee);
  if (alias) d.groupes = d.groupes.filter(g => g.detail === alias.detail);
  d.groupes = d.groupes.filter(g => g.lignes.length);
  return d.groupes.length ? d : null;
}

// Nœuds auxquels se rattachent des organismes : [{ noeud, organismes: n }].
export function noeudsAvecOrganismes(donnees) {
  const n = {};
  for (const o of donnees.organismes.organismes) for (const id of o.noeuds) n[id] = (n[id] || 0) + 1;
  return Object.entries(n).map(([noeud, nombre]) => ({ noeud, organismes: nombre }));
}

// Années couvertes : celles des agrégats officiels.
export const anneesDeLaLecture = donnees => Object.keys(donnees.agregats.annees).map(Number).sort();

// Fiche d'un organisme : ses lignes pour chaque année, rapportées à chacun de ses nœuds.
export function ficheOrganisme(donnees, id, annees = anneesDeLaLecture(donnees)) {
  const organisme = donnees.organismes.organismes.find(o => o.id === id);
  if (!organisme) return null;
  return {
    organisme: { id: organisme.id, libelle: organisme.libelle, court: organisme.court, type: organisme.type, champ: organisme.champ, noeuds: organisme.noeuds, noeud_detail: organisme.noeud_detail || null },
    annees: annees.map(annee => {
      const bloc = blocHopital(donnees, annee);
      return {
        annee,
        noeuds: organisme.noeuds.map(noeud => {
          const nm = montantNoeud(donnees, noeud, annee, organisme.noeud_detail || null);
          return { noeud, ...ligne(donnees, organisme, noeud, annee, organisme.noeud_detail || null, nm, bloc) };
        }),
      };
    }),
  };
}
