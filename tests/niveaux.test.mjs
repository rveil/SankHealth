// Trois niveaux de détail des offreurs de soins (src/niveaux.js) : sommes
// conservées à chaque niveau, « Autres » égal au reste, plafond de nœuds,
// hiérarchie (fil d'Ariane), vues isolées et détaillées.
//
// Les jeux modifiés ci-dessous (part fictive de l'AP-HP, quatorze sous-postes) sont
// fictifs : ils servent à exercer le mécanisme, pas à décrire la réalité.

import test from 'node:test';
import { calculer as calculerEC } from '../outils/exercice-coordonne.mjs';
import assert from 'node:assert/strict';
import { chargerTout, chargerReference, ANNEES } from './aides.mjs';
import { creerModele } from '../src/modele.js';
import { MAX_NOEUDS, PREFIXE_AUTRES } from '../src/niveaux.js';
import { etatParDefaut } from '../src/etat.js';
import { grapheDeLaVue, noeudsDeLEntite } from '../src/vue.js';
import { montantEntite } from '../src/perspective.js';

const { donnees, modele } = await chargerTout();
const N = modele.NIVEAUX;
const DEF = etatParDefaut(modele);
const EPS = 1e-9;
const somme = xs => xs.reduce((s, x) => s + x, 0);
const entrees = (g, id) => somme(g.links.filter(l => l.b === id).map(l => l.value));
const sorties = (g, id) => somme(g.links.filter(l => l.a === id).map(l => l.value));
const PARENTS = Object.keys(N.GROUPES).filter(id => N.aMembres(id));

// Vérifie qu'un graphe détaillé (parent remplacé par ses membres) conserve
// tout ce que le graphe non détaillé faisait passer par le parent.
function verifierDetail(M, annee, parent, opts) {
  const g0 = M.buildGraph(annee, { ...opts, detailOff: true });
  const g = M.buildGraph(annee, { ...opts, detailOff: true, detailMembres: parent });
  const membres = Object.values(g.nodes).filter(n => n.membreDe === parent);
  const ctx = `${annee} ${opts.perimetre} fin=${+!!opts.detailFin} ${parent}`;
  assert.ok(!g.nodes[parent], `${ctx} : le parent cède la place à ses membres`);
  assert.ok(membres.length >= 1 && membres.length <= MAX_NOEUDS, `${ctx} : ${membres.length} membres`);
  assert.ok(Math.abs(g.total - g0.total) < 1e-6, `${ctx} : total`);
  // somme des membres = parent, en entrée, en sortie et par nœud amont
  assert.ok(Math.abs(somme(membres.map(n => n.value)) - g0.nodes[parent].value) < 1e-6, `${ctx} : montant`);
  assert.ok(Math.abs(somme(membres.map(n => entrees(g, n.id))) - entrees(g0, parent)) < 1e-6, `${ctx} : entrées`);
  assert.ok(Math.abs(somme(membres.map(n => sorties(g, n.id))) - sorties(g0, parent)) < 1e-6, `${ctx} : sorties`);
  for (const l0 of g0.links.filter(l => l.b === parent)) {
    const v = somme(g.links.filter(l => l.a === l0.a && membres.some(m => m.id === l.b)).map(l => l.value));
    assert.ok(Math.abs(v - l0.value) < 1e-6, `${ctx} : ${l0.a} → membres`);
  }
  for (const l0 of g0.links.filter(l => l.a === parent)) {
    const v = somme(g.links.filter(l => l.b === l0.b && membres.some(m => m.id === l.a)).map(l => l.value));
    assert.ok(Math.abs(v - l0.value) < 1e-6, `${ctx} : membres → ${l0.b}`);
  }
  // les autres nœuds sont inchangés ; aucun flux négatif
  for (const n of Object.values(g0.nodes)) if (n.id !== parent) assert.ok(Math.abs(g.nodes[n.id].value - n.value) < 1e-6, `${ctx} : ${n.id}`);
  for (const l of g.links) assert.ok(l.value > 0, `${ctx} : flux ${l.a} → ${l.b}`);
  // emplois des membres : profil du parent, hypothèse (statut estimé)
  for (const l of g.links.filter(l => membres.some(m => m.id === l.a))) assert.equal(l.prov.statut, 'estime', `${ctx} : ${l.a} → ${l.b}`);
  return { g, membres };
}

test('niveaux 0 et 1 : chaque famille est la somme de ses types', () => {
  for (const annee of ANNEES) for (const perimetre of ['csbm', 'dcsi']) {
    const g0 = modele.buildGraph(annee, { perimetre }), g1 = modele.buildGraph(annee, { perimetre, detailOff: true });
    for (const f of modele.AGG_ACTEURS) {
      const types = Object.keys(modele.AGG_ACTEUR_MAP).filter(id => modele.AGG_ACTEUR_MAP[id] === f.id);
      if (!g0.nodes[f.id]) continue;
      assert.ok(Math.abs(g0.nodes[f.id].value - somme(types.map(id => (g1.nodes[id] || { value: 0 }).value))) < 1e-6, `${annee} ${perimetre} ${f.id}`);
    }
  }
});

test('niveau 1 : catégories homogènes, AP-HP et autres établissements publics absorbés', () => {
  const ids = donnees.consommation.offreurs.map(o => o.id);
  for (const ancien of ['aphp', 'autres_pub']) assert.ok(!ids.includes(ancien), ancien);
  assert.deepEqual(Object.keys(modele.AGG_ACTEUR_MAP).filter(id => modele.AGG_ACTEUR_MAP[id] === 'agg_es_pub'), ['chu_chr', 'ch']);
  // les ESPIC forment leur propre famille, d'un seul offreur
  assert.deepEqual(Object.keys(modele.AGG_ACTEUR_MAP).filter(id => modele.AGG_ACTEUR_MAP[id] === 'agg_espic'), ['espic']);
  assert.equal(N.ancien('aphp').vers, 'chu_chr');
  assert.equal(N.ancien('autres_pub').vers, 'ch');
  // aucun offreur de niveau 1 n'est un organisme isolé : tous sont des types ou des professions
  for (const o of donnees.organismes.organismes.filter(x => x.type === 'etablissement')) assert.ok(!ids.includes(o.id), o.id);
});

test('niveau 2 : sommes conservées, toutes années, CSBM et DCSi, financeurs détaillés ou non', () => {
  assert.deepEqual(PARENTS.sort(), ['autres_ps', 'ch', 'chu_chr', 'cliniques', 'espic', 'ide', 'mg', 'ms', 'transports']);
  for (const annee of ANNEES) for (const parent of PARENTS) for (const perimetre of ['csbm', 'dcsi']) for (const detailFin of [false, true]) {
    if (perimetre === 'dcsi' && detailFin) continue;
    verifierDetail(modele, annee, parent, { perimetre, detailFin });
  }
});

test('niveau 2 : membres par parts (ATIH, DREES) et par sous-postes (DREES), statuts', () => {
  const d = N.membresAnnee('ch', 2022);
  assert.equal(d.membres.length, 4);
  assert.ok(Math.abs(somme(d.membres.map(m => m.k)) - 1) < 1e-9, 'les quatre tranches couvrent les centres hospitaliers');
  assert.equal(d.autres, null, 'sans reste, pas de nœud « Autres »');
  // part tirée d'un autre champ que la CSBM : estimée
  for (const m of d.membres) assert.equal(m.prov.statut, 'estime', m.id);
  // sous-postes DREES : publiés (officiel) ou sommés (calculé), sauf partage AMC / ménages estimé
  for (const m of N.membresAnnee('transports', 2023).membres) assert.equal(m.prov.statut, 'estime', m.id);
  // AP-HP (poids DREES) et CHU isolés (compte financier ÷ recettes des hôpitaux publics) rapportés à la somme des
  // poids de l'AP-HP et des autres CHR ; le reste forme « Autres CHU et CHR ». Autre champ que la CSBM : estimé
  const chr = N.membresAnnee('chu_chr', 2024);
  assert.deepEqual(chr.membres.map(m => m.id), ['chu_aphp', 'chu_hcl', 'chu_aphm', 'chu_lille', 'chu_bordeaux', 'chu_montpellier', 'chu_nice', 'chu_dijon']);
  assert.ok(Math.abs(chr.membres[0].k - 0.092 / (0.092 + 0.298)) < 1e-9, 'part de l’AP-HP dans les CHU et CHR : 9,2 / (9,2 + 29,8)');
  assert.ok(chr.autres && chr.autres.libelle === 'Autres CHU et CHR', 'reste nommé « Autres CHU et CHR »');
  assert.ok(Math.abs(somme(chr.membres.map(m => m.k)) + chr.autres.k - 1) < 1e-9, 'membres et reste couvrent les CHU et CHR');
  assert.ok(chr.autres.k > 0.4, 'les autres CHU et CHR restent la plus grosse composante');
  for (const m of chr.membres) assert.equal(m.prov.statut, 'estime', m.id);
  // 2021 : pas de total toutes activités publié pour le CHU de Dijon, laissé dans « Autres »
  assert.deepEqual(N.membresAnnee('chu_chr', 2021).absents, ['chu_dijon']);
  // 2025 : poids de 2024 reporté, signalé
  const chr25 = N.membresAnnee('chu_chr', 2025);
  assert.ok(chr25.membres.every(m => m.part.reportee && m.part.annee === 2024), 'poids 2024 reporté en 2025');
  // médecins spécialistes : montant observé dans le champ de l'offreur (calculé), détail par spécialité de 2021 à 2025
  const ms25 = N.membresAnnee('ms', 2025);
  assert.equal(ms25.membres.length, 11);
  assert.ok(ms25.autres && ms25.autres.k > 0 && ms25.autres.k < 0.2, 'autres spécialités : reste de l’offreur');
  for (const m of ms25.membres) assert.equal(m.prov.statut, 'calcule', m.id);
  const oph = ms25.membres.find(m => m.id === 'spec_ophtalmologie');
  // part de la fiche 12 (2 307 M€ sur le poste entier) appliquée à l'offreur diminué des centres de santé
  // et des structures territoriales (catégorie « Structures d’exercice coordonné »)
  const ret = calculerEC().retraits.ms['2025'], tot = f => f.amo + f.etat + f.amc + f.menages;
  const ms = tot(donnees.consommation.offreurs.find(o => o.id === 'ms').financement.par_annee['2025']);
  assert.ok(Math.abs(oph.valeur - 2.307 * ms / (ms + tot(ret))) < 2e-5, 'ophtalmologie 2025 : 2 307 M€ (fiche 12, tableau 2), hors structures d’exercice coordonné');
  // 2021 à 2024 : éditions antérieures de la fiche, structure ramenée au total de l'édition 2026 (calculé)
  for (const a of [2021, 2022, 2023, 2024]) {
    const d = N.membresAnnee('ms', a);
    assert.equal(d.membres.length, 11, `${a} : dix spécialités et imagerie`);
    assert.equal(d.absents.length, 0);
    assert.ok(d.autres && d.autres.k > 0.1 && d.autres.k < 0.2, `${a} : autres spécialités`);
  }
  // chirurgie orthopédique non isolée dans l'édition 2025 : part de 2023 reportée en 2024, signalée (estimé)
  const ortho24 = N.membresAnnee('ms', 2024).membres.find(m => m.id === 'spec_orthopedie');
  assert.ok(ortho24.part.reportee && ortho24.part.annee === 2023);
  assert.equal(ortho24.prov.statut, 'estime');
  for (const m of N.membresAnnee('ms', 2024).membres.filter(x => x.id !== 'spec_orthopedie')) assert.equal(m.prov.statut, 'calcule', m.id);
  // médecins généralistes : MEP en 2024 et 2025 (comptes de la santé), 2021 à 2023 (honoraires de l'Assurance Maladie, autre champ)
  const mg25 = N.membresAnnee('mg', 2025);
  assert.deepEqual(mg25.membres.map(m => m.id), ['mg_hors_mep', 'mg_mep']);
  assert.ok(Math.abs(somme(mg25.membres.map(m => m.k)) - 1) < 1e-9);
  const retMg = calculerEC().retraits.mg['2025'];
  const mg = tot(donnees.consommation.offreurs.find(o => o.id === 'mg').financement.par_annee['2025']);
  assert.ok(Math.abs(mg25.membres[1].valeur - 0.659 * mg / (mg + tot(retMg))) < 2e-5, 'MEP 2025 : 659 M€ (fiche 11, tableau 4), hors structures d’exercice coordonné');
  for (const m of mg25.membres) assert.equal(m.prov.statut, 'calcule', m.id);
  const mg23 = N.membresAnnee('mg', 2023);
  assert.deepEqual(mg23.membres.map(m => m.id), ['mg_hors_mep', 'mg_mep']);
  assert.equal(mg23.autres, null, 'les deux types couvrent l’offreur');
  for (const m of mg23.membres) {
    assert.equal(m.prov.statut, 'estime', `${m.id} : part d’un autre champ que la CSBM`);
    assert.equal(m.memeChamp, false);
    assert.match(m.champ, /Assurance Maladie/);
    assert.match(m.methode, /Hypothèse : la structure observée/);
  }
  // pas de niveau 2 en ONDAM, ni pour un offreur sans membres
  assert.equal(N.detailDe('ch', 'ondam'), null);
  assert.equal(N.detailDe('mk'), null);
  assert.equal(N.membresAnnee('mk', 2023), null);
  // cliniques privées : quatre groupes (chiffre d'affaires publié), autre champ que la CSBM : estimé ; le reste dans « Autres »
  const cli24 = N.membresAnnee('cliniques', 2024);
  assert.deepEqual(cli24.membres.map(m => m.id), ['ramsay_sante', 'elsan', 'vivalto_sante', 'almaviva_sante']);
  for (const m of cli24.membres) assert.equal(m.prov.statut, 'estime', m.id);
  assert.ok(cli24.autres && cli24.autres.k > 0.5, 'autres cliniques : plus de la moitié');
  // Vivalto Santé et Almaviva Santé : pas de montant publié avant 2023
  assert.deepEqual(N.membresAnnee('cliniques', 2022).absents, ['vivalto_sante', 'almaviva_sante']);
  // 2025 : parts de 2024 reportées (chiffre d'affaires des cliniques non encore publié)
  assert.ok(N.membresAnnee('cliniques', 2025).membres.every(m => m.part.reportee && m.part.annee === 2024));
});

// Jeu fictif : un membre « AP-HP » rattaché aux CHU et CHR, avec une part de
// 0,25 du champ ATIH (le dénominateur est la part de la catégorie « CHU »).
function avecMembreFictif() {
  const d = structuredClone(donnees);
  const g = d.consommation.detail_offreurs.find(x => x.offreur === 'chu_chr');
  g.membres = [{ id: 'chu_aphp', libelle: 'AP-HP (fictif)', court: 'AP-HP', organisme: 'aphp' }];
  g.denominateur = ['chu'];
  const o = d.organismes.organismes.find(x => x.id === 'aphp');
  o.parts = [{ valeur: 0.25, unite: 'part', annee: 2022, statut: 'officiel', source: 'atih_cf_2022', reference: 'valeur fictive (test)', date_controle: null }];
  return { d, M: creerModele(d) };
}

test('niveau 2 : « Autres » est le reste de l’offreur', () => {
  const { d, M } = avecMembreFictif();
  const chu = d.organismes.organismes.find(x => x.id === 'chu');
  for (const annee of ANNEES) {
    const x = M.NIVEAUX.membresAnnee('chu_chr', annee);
    const partChu = chu.parts.filter(p => p.annee <= annee).sort((a, b) => b.annee - a.annee)[0];
    if (annee < 2022) {
      // part du membre non disponible : tout l'offreur reste dans « Autres »
      assert.deepEqual(x.absents, ['chu_aphp'], `${annee} : membre absent`);
      assert.equal(x.membres.length, 0);
      assert.equal(x.autres.k, 1);
      continue;
    }
    const k = 0.25 / partChu.valeur;
    assert.ok(Math.abs(x.membres[0].k - k) < 1e-12, `${annee} : part`);
    assert.ok(Math.abs(x.autres.k - (1 - k)) < 1e-12, `${annee} : Autres = 1 - part`);
    assert.equal(x.membres[0].prov.statut, 'estime', 'champ ATIH appliqué à la CSBM : hypothèse');
    const { membres } = verifierDetail(M, annee, 'chu_chr', { perimetre: 'csbm' });
    assert.deepEqual(membres.map(n => n.id), ['chu_aphp', PREFIXE_AUTRES + 'chu_chr']);
    const v = M.YEARS[annee] && M.buildGraph(annee, { perimetre: 'csbm', detailOff: true }).nodes.chu_chr.value;
    assert.ok(Math.abs(membres[1].value - v * (1 - k)) < 1e-6, `${annee} : montant de « Autres »`);
  }
});

// Jeu fictif : quatorze sous-postes de poids décroissants pour les spécialistes.
function avecQuatorzeMembres() {
  const d = structuredClone(donnees);
  const g = d.consommation.detail_offreurs.find(x => x.offreur === 'ms');
  const parent = d.consommation.offreurs.find(o => o.id === 'ms');
  g.regle = 'postes'; delete g.meme_champ;
  const poids = Array.from({ length: 14 }, (_, i) => 14 - i), total = somme(poids);
  g.membres = poids.map((w, i) => ({
    id: 'ms_' + i, libelle: 'Sous-poste fictif ' + i, drees: { postes: ['p' + i] },
    financement: {
      statut: 'officiel', source: 'drees_cns', date_controle: null,
      par_annee: Object.fromEntries(Object.entries(parent.financement.par_annee).map(([a, f]) => [a, Object.fromEntries(Object.entries(f).map(([c, x]) => [c, x * w / total]))])),
    },
  }));
  return creerModele(d);
}

test(`niveau 2 : au plus ${MAX_NOEUDS} nœuds, « Autres » compris ; les plus petits membres y sont regroupés`, () => {
  const M = avecQuatorzeMembres();
  for (const annee of ANNEES) {
    const x = M.NIVEAUX.membresAnnee('ms', annee);
    assert.equal(x.membres.length, MAX_NOEUDS - 1);
    assert.deepEqual(x.autres.regroupes, ['ms_11', 'ms_12', 'ms_13']);
    assert.ok(Math.abs(x.autres.k - (3 + 2 + 1) / 105) < 1e-12, 'Autres = somme des membres regroupés');
    const { membres } = verifierDetail(M, annee, 'ms', { perimetre: 'csbm', detailFin: true });
    assert.equal(membres.length, MAX_NOEUDS);
  }
});

test('données de référence sans niveau 2 : le modèle reste construit', async () => {
  const { modele: R } = await chargerReference();
  assert.ok(R.NIVEAUX);
  for (const id of Object.keys(R.NIVEAUX.GROUPES)) assert.ok(R.AGG_ACTEUR_MAP[id], id);
});

test('hiérarchie : fil d’Ariane et détail de chaque niveau', () => {
  assert.deepEqual(N.chemin('ch_moins_20').map(c => c.id), ['agg_es_pub', 'ch', 'ch_moins_20']);
  assert.deepEqual(N.chemin('ch_moins_20').map(c => c.niveau), [0, 1, 2]);
  assert.deepEqual(N.chemin('ch').map(c => c.libelle), ['Hôpitaux publics', 'Centres hospitaliers']);
  // famille d'un seul offreur : pas de niveau distinct dans le fil d'Ariane
  assert.deepEqual(N.chemin('taxis').map(c => c.id), ['transports', 'taxis']);
  assert.deepEqual(N.chemin('amo').map(c => c.id), ['secu', 'amo']);
  assert.deepEqual(N.chemin('agg_es_pub').map(c => c.id), ['agg_es_pub']);
  assert.deepEqual(N.detailDe('agg_es_pub').ids, ['chu_chr', 'ch']);
  assert.deepEqual(N.chemin('clcc').map(c => c.id), ['espic', 'clcc'], 'famille ESPIC d’un seul offreur : pas de niveau distinct');
  assert.equal(N.detailDe('agg_espic').parentMembres, 'espic');
  assert.equal(N.detailDe('agg_transport').parentMembres, 'transports');
  assert.equal(N.detailDe('ch').parentMembres, 'ch');
  assert.equal(N.detailDe('ch_moins_20'), null);
  // depuis la version 0.26.0, les financeurs détaillés se décomposent aussi, en CSBM seulement
  assert.equal(N.detailDe('amo').financeur, 'amo');
  assert.equal(N.detailDe('amo', 'dcsi'), null);
  assert.equal(N.detailDe('menages'), null);
});

test('vues isolées : famille regroupée, détaillée par type, offreur détaillé, membre', () => {
  const vue = e => grapheDeLaVue(modele, { ...DEF, isoler: true, ...e });
  const col1 = v => Object.values(v.graphe.nodes).filter(n => n.col === 1).map(n => n.id).sort();
  // famille isolée : un seul nœud, même si les offreurs sont détaillés dans les réglages
  assert.deepEqual(col1(vue({ entite: 'agg_es_pub', detail: { fin: false, off: true, dest: false } })), ['agg_es_pub']);
  assert.deepEqual(col1(vue({ entite: 'agg_es_pub', detailler: true })), ['ch', 'chu_chr']);
  assert.deepEqual(col1(vue({ entite: 'agg_espic', detailler: true })), ['clcc', 'espic_hors_clcc']);
  assert.deepEqual(col1(vue({ entite: 'agg_transport', detailler: true })), ['ambulances_vsl', 'taxis']);
  const ch = vue({ entite: 'ch', detailler: true });
  assert.deepEqual(col1(ch), ['ch_20_70', 'ch_70_150', 'ch_moins_20', 'ch_plus_150']);
  assert.ok(Math.abs(ch.graphe.total - ch.entite.value) < 1e-6, 'total de la vue = montant de l’offreur');
  assert.equal(ch.baseEntite.nodes.ch.value, ch.entite.value);
  const m = vue({ entite: 'clcc' });
  assert.deepEqual(col1(m), ['clcc']);
  assert.ok(Math.abs(m.graphe.total - m.entite.value) < 1e-6);
  assert.ok(Math.abs(montantEntite(modele, DEF, 'clcc', DEF.year).valeur - m.entite.value) < 1e-9, 'montant de la fiche');
  // une famille absente du graphe est représentée par ses types
  const g = modele.buildGraph(DEF.year, { perimetre: 'csbm', detailOff: true });
  assert.deepEqual(noeudsDeLEntite(modele, g, 'agg_es_pub').sort(), ['ch', 'chu_chr']);
  // en ONDAM, pas de niveau 2
  assert.equal(vue({ perimetre: 'ondam', entite: 'ch', detailler: true }).opts.detailMembres, undefined);
  for (const l of ch.graphe.links) assert.ok(l.value > EPS);
});
