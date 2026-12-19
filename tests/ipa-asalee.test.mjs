// IPA libérales (sous-bloc de « Infirmiers (IDE) ») et repère Asalée
// (page « Écarts et incohérences »), décisions de l'auteur du 19 décembre 2026.
// Recherche : docs/recherche/ipa-asalee.md ; import : outils/importer-ipa.mjs.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout, lireJson, lireTexte } from './aides.mjs';
import { lireExtrait, construire, ANNEES, OFFREUR, MEMBRE } from '../outils/importer-ipa.mjs';
import { ecartsDuBloc } from '../src/ecarts.js';
import { PREFIXE_AUTRES } from '../src/niveaux.js';
import { mentionSerie, evolutionDeLaFiche } from '../src/evolution.js';
import { etatParDefaut } from '../src/etat.js';

const { donnees, modele } = await chargerTout();
const C = donnees.consommation, N = modele.NIVEAUX;
const somme = o => Object.values(o).reduce((s, x) => s + x, 0);
const groupe = () => C.detail_offreurs.find(g => g.offreur === OFFREUR);

test('IPA : groupe de consommation.json égal à celui que produit l’import', () => {
  assert.deepEqual(groupe(), construire(lireJson('data/consommation.json')), 'relancer node outils/importer-ipa.mjs --ecrire');
  const g = groupe();
  assert.equal(g.regle, 'montants');
  assert.deepEqual(g.membres.map(m => m.id), [MEMBRE]);
  assert.equal(g.libelle_autres, 'Autres soins infirmiers');
  const f = g.membres[0].financement;
  assert.equal(f.statut, 'estime');
  assert.equal(f.source, 'open_damir');
});

test('IPA : montant = dépense d’Open DAMIR en cabinet, Sécurité sociale mesurée, centres et établissements exclus', () => {
  const mes = lireExtrait();
  const f = groupe().membres[0].financement.par_annee;
  for (const a of ANNEES) {
    const m = mes[a], x = f[a];
    assert.ok(Math.abs(somme(x) - m.depense / 1e9) < 5e-6, `${a} : montant`);
    assert.ok(Math.abs(x.amo - m.ss / 1e9) < 1e-6, `${a} : Sécurité sociale mesurée`);
    for (const c of ['etat', 'amc', 'menages']) assert.ok(x[c] >= 0, `${a} ${c}`);
    // les forfaits des centres de santé et des établissements restent hors du sous-bloc
    assert.ok(m.centres > 0 && m.etablissements > 0, `${a} : hors champ mesuré`);
  }
  // la série croît d'année en année
  for (let i = 1; i < ANNEES.length; i++) assert.ok(somme(f[ANNEES[i]]) > somme(f[ANNEES[i - 1]]), String(ANNEES[i]));
  // méthode : écart de champ et IPA salariées signalés
  const meth = groupe().membres[0].financement.methode;
  assert.match(meth, /année de traitement au lieu de l’année de soins/);
  assert.match(meth, /IPA salariées/);
});

test('IPA : sous-bloc prélevé sur IDE, « Autres soins infirmiers » égal au reste, financeur par financeur', () => {
  for (const a of ANNEES) {
    const d = N.membresAnnee(OFFREUR, a);
    const fp = C.offreurs.find(o => o.id === OFFREUR).financement.par_annee[a];
    const ipa = d.membres.find(m => m.id === MEMBRE);
    assert.ok(ipa && d.autres && d.autres.id === PREFIXE_AUTRES + OFFREUR, String(a));
    for (const c of Object.keys(fp)) assert.ok(Math.abs(ipa.financement[c] + d.autres.financement[c] - fp[c]) < 1e-9, `${a} ${c}`);
    assert.ok(ipa.k > 0 && ipa.k < 0.01, `${a} : part faible de l’offreur`);
    assert.equal(ipa.prov.statut, 'estime');
  }
  // graphe détaillé : l'offreur cède la place à ses deux membres, montants conservés
  const g0 = modele.buildGraph(2025, { detailOff: true }), g = modele.buildGraph(2025, { detailOff: true, detailMembres: OFFREUR });
  assert.ok(!g.nodes[OFFREUR] && g.nodes[MEMBRE] && g.nodes[PREFIXE_AUTRES + OFFREUR]);
  assert.ok(Math.abs(g.nodes[MEMBRE].value + g.nodes[PREFIXE_AUTRES + OFFREUR].value - g0.nodes[OFFREUR].value) < 1e-9);
  assert.ok(Math.abs(g.total - g0.total) < 1e-9);
});

test('IPA : fiche (texte validé, sans montant), sources du registre, glossaire et recherche', () => {
  const t = donnees.textes.fiches.noeuds[MEMBRE];
  assert.equal(t.a_valider, undefined, "texte validé par l’auteur (0.75.0)");
  assert.doesNotMatch(t.texte, /\d[\d  ,.]*\s*(Md€|M€|€|%|milliards?|millions?)/);
  assert.match(t.texte, /IPA salariées/);
  for (const s of ['open_damir', 'jo_infirmiers_avenant7', 'jo_infirmiers_avenant9', 'cnam_charges_produits_2024']) {
    assert.ok(t.sources.includes(s), s);
    assert.ok(donnees.sources.sources[s], s);
  }
  // avenants cités par leur titre : ni adresse ni consultation inventées
  for (const s of ['jo_infirmiers_avenant7', 'jo_infirmiers_avenant9']) {
    assert.equal(donnees.sources.sources[s].url, null, s);
    assert.equal(donnees.sources.sources[s].date_consultation, null, s);
  }
  const G = lireJson('data/glossaire.json').entrees;
  assert.ok(G.some(e => e.id === 'ipa' && e.forme === 'infirmier en pratique avancée'));
  assert.ok(G.some(e => e.id === 'asalee'));
  assert.ok(donnees.recherche.synonymes.some(s => s.termes.includes('IPA') && s.entites.includes(MEMBRE)));
});

test('Asalée : repère sans prélèvement, point « Données non disponibles en ligne », renvoi des fiches', () => {
  const p = donnees.ecarts.points.find(x => x.id === 'asalee-financement');
  assert.equal(p.rubrique, 'non_disponible');
  assert.deepEqual(Object.keys(p.montants).sort(), ['proto_mg_2024', 'proto_ms_2024', 'v2021', 'v2022', 'v2023', 'v2024']);
  for (const k of ['v2021', 'v2022', 'v2023', 'v2024']) assert.equal(p.montants[k].statut, 'officiel', k);
  assert.equal(p.montants.v2024.source, 'igas_2024_asalee_page');
  assert.match(p.constat, /L\. 221-1, 9°/);
  // aucune mention de l'arrêt du financement (décision de l'auteur)
  assert.doesNotMatch(JSON.stringify(p), /cessation|liquidation|redressement/i);
  // renvoi depuis les fiches des généralistes et des infirmiers
  for (const b of ['mg', 'ide']) assert.ok(ecartsDuBloc(donnees, b).some(e => e.id === p.id), b);
  // aucun bloc ni montant Asalée dans le diagramme
  assert.ok(!C.offreurs.some(o => /asal/i.test(o.id)));
  assert.ok(!C.detail_offreurs.some(g => g.membres.some(m => /asal/i.test(m.id))));
  assert.doesNotMatch(lireTexte('ecarts.html'), /Asalée/);
});

test('onglet « Évolution » : la mention de série dit sa vraie source (Open DAMIR, parts, secteurs, centres)', () => {
  const ed = donnees.agregats.edition_drees;
  // IPA : mention du groupe (règle « montants »), lue dans les données
  assert.equal(groupe().serie, 'Série Open DAMIR (Assurance Maladie), année de traitement');
  assert.equal(mentionSerie(modele, donnees, MEMBRE), 'Série Open DAMIR (Assurance Maladie), année de traitement.');
  const ev = evolutionDeLaFiche(modele, donnees, etatParDefaut(modele), MEMBRE, null);
  assert.ok(ev.limites.includes('Série Open DAMIR (Assurance Maladie), année de traitement.'));
  assert.ok(!ev.limites.some(l => /Série de l’édition/.test(l)), 'pas de mention DREES seule pour IPA');
  // année de traitement : pas de puce « année provisoire » ; reste et offreurs : puce ordinaire
  assert.ok(ev.limites.includes('Année de traitement : les montants d’une année comprennent des soins des années précédentes.'));
  assert.ok(!ev.limites.some(l => /année provisoire/.test(l)));
  const evIde = evolutionDeLaFiche(modele, donnees, etatParDefaut(modele), OFFREUR, null);
  assert.ok(!evIde.limites.some(l => /^Année de traitement/.test(l)));
  if (modele.YEARS[ANNEES[ANNEES.length - 1]].provisoire) assert.ok(evIde.limites.some(l => /année provisoire/.test(l)));
  // reste : série de l'offreur moins les membres
  assert.match(mentionSerie(modele, donnees, PREFIXE_AUTRES + OFFREUR), /moins celle des membres détaillés.*Membres détaillés : série Open DAMIR/);
  // autres cas : parts d'autres sources, secteurs conventionnels, centres de santé (Open DAMIR), composantes de financeurs
  assert.match(mentionSerie(modele, donnees, 'chu_aphp'), /parts tirées d’autres sources/);
  assert.match(mentionSerie(modele, donnees, 'ramsay_sante'), /parts tirées d’autres sources/);
  assert.match(mentionSerie(modele, donnees, 'agg_med@s1'), /par secteur conventionnel/);
  assert.match(mentionSerie(modele, donnees, 'cds_infirmiers'), /Open DAMIR/);
  assert.match(mentionSerie(modele, donnees, 'amo_rg'), /Série du financeur/);
  // séries des comptes de la santé : mention par défaut
  for (const id of ['ide', 'ms', 'spec_orl', 'orthophonistes', 'secu', 'amc_mutuelles']) assert.equal(mentionSerie(modele, donnees, id), null, id);
  for (const id of [MEMBRE, 'chu_aphp', 'agg_med@s1', 'cds_infirmiers']) {
    const m = mentionSerie(modele, donnees, id);
    assert.doesNotMatch(m, /\d+(,\d+)?\s*(%|Md€|M€)/, id);
    if (id !== MEMBRE) assert.match(m, new RegExp('édition ' + ed), id);
  }
});
