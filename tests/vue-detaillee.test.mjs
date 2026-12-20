// Vue détaillée de la vue d'ensemble (« Affichage > Détails », version 0.31.2) :
// mêmes niveaux que les zooms. Financeurs : régimes d'assurance maladie, État
// et collectivités, familles de complémentaires (le niveau « assurance
// maladie » n'est plus affiché) ; offreurs : une famille d'un seul type
// détaillé en catégories (« nature » du groupe) montre ces catégories.
// Totaux inchangés ; filtres, adresse, export CSV, légende et fiches cohérents.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout, ANNEES } from './aides.mjs';
import { creerModele } from '../src/modele.js';
import { etatParDefaut, lireEtat, ecrireEtat } from '../src/etat.js';
import { grapheDeLaVue, optionsDeLaVue, noeudsDeLEntite } from '../src/vue.js';
import { etatZoom, etatClicVide } from '../src/navigation.js';
import { lignesCsv } from '../src/export-csv.js';
import { legendeDeLaVue } from '../src/legende.js';
import { texteDuNoeud } from '../src/fiches.js';

const { donnees, modele } = await chargerTout();
const F = modele.FINANCEURS_NIV, N = modele.NIVEAUX;
const DEF = etatParDefaut(modele);
const somme = xs => xs.reduce((s, x) => s + x, 0);
const proche = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps * Math.max(1, Math.abs(b));
// version 0.80.0 : la vue détaillée des offreurs est le troisième cran de leur colonne (« off2 ») ;
// « blocs » demande le deuxième cran (les dix blocs, « off »)
const cranOff = o => (o === true ? 2 : o === 'blocs' ? true : o);
const vue = (detail, plus = {}, annee = DEF.year) => grapheDeLaVue(modele, { ...DEF, year: annee, detail: { fin: false, off: false, dest: false, ...detail, off: cranOff((detail || {}).off) }, ...plus });
const ids = (g, col) => Object.values(g.nodes).filter(n => n.col === col).map(n => n.id);
const entrant = (g, id) => somme(g.links.filter(l => l.b === id).map(l => l.value));
const sortant = (g, id) => somme(g.links.filter(l => l.a === id).map(l => l.value));

test('financeurs : régimes, État et collectivités, familles de complémentaires ; ménages inchangés', () => {
  for (const annee of ANNEES) {
    const g = vue({ fin: true }, {}, annee).graphe;
    const fins = ids(g, 0);
    for (const id of ['amo_rg', 'amo_msa', 'amo_rs', 'etat', 'amc_mutuelles', 'amc_ip', 'amc_ea', 'menages']) assert.ok(fins.includes(id), `${annee} ${id}`);
    for (const id of ['amo', 'secu', 'amc']) assert.ok(!fins.includes(id), `${annee} : ${id} n’est plus un bloc`);
    // chaque bloc relève d'un financeur du diagramme ; ses nuances viennent de lui
    for (const id of fins) assert.ok(F.racineDe(id), id);
    for (const id of ['amo_rg', 'amc_ip']) assert.ok(g.nodes[id].color && g.nodes[id].membreDeFinanceur, id);
  }
  // l'arborescence est celle des zooms : niveau 1 sous chaque financeur
  for (const id of ['amo_rg', 'amo_msa', 'amo_rs', 'amc_mutuelles', 'amc_ip', 'amc_ea']) assert.ok(F.dansVueDetaillee(id), id);
  for (const id of ['amo_rg_atmp', 'amo_msa_exploitants', 'etat_ame', 'amc_ip_btp']) assert.ok(!F.dansVueDetaillee(id), id);
});

test('offreurs : catégories d’une famille d’un seul type (ESPIC et CLCC, transports) ; organismes réservés au zoom', () => {
  assert.deepEqual(N.offreursEnMembres().sort(), ['espic', 'transports']);
  for (const annee of ANNEES) {
    const g = vue({ off: true }, {}, annee).graphe;
    const offs = ids(g, 1);
    for (const id of ['espic_hors_clcc', 'clcc', 'ambulances_vsl', 'taxis', 'cliniques', 'chu_chr', 'ch', 'mg', 'ms', 'autres_ps']) assert.ok(offs.includes(id), `${annee} ${id}`);
    for (const id of ['espic', 'transports', 'ramsay_sante', 'chu_aphp', 'ch_moins_20', 'mg_mep', 'orthophonistes']) assert.ok(!offs.includes(id), `${annee} ${id}`);
  }
  // sans vue détaillée, rien ne change
  const g0 = vue({ off: 'blocs' }).graphe;
  assert.ok(g0.nodes.agg_espic && g0.nodes.agg_transport && !g0.nodes.clcc);
});

test('« nature » des groupes : une donnée, pas une liste écrite dans le code', async () => {
  const { donnees: d0 } = await chargerTout();
  const d = structuredClone(d0);
  const grp = id => d.consommation.detail_offreurs.find(x => x.offreur === id);
  grp('cliniques').nature = 'categories';
  grp('espic').nature = 'organismes';
  const M = creerModele(d);
  assert.deepEqual(M.NIVEAUX.offreursEnMembres().sort(), ['cliniques', 'transports']);
  const g = grapheDeLaVue(M, { ...etatParDefaut(M), detail: { fin: false, off: 2, dest: false } }).graphe;
  assert.ok(g.nodes.espic && !g.nodes.cliniques && g.nodes.ramsay_sante);
  // une famille de plusieurs types garde ses types, même détaillés en catégories
  assert.ok(!M.NIVEAUX.offreursEnMembres().includes('mg'));
});

test('conservation : totaux, financeurs et offreurs inchangés par la vue détaillée', () => {
  for (const annee of ANNEES) {
    const g0 = vue({ off: true, dest: true }, {}, annee).graphe;
    for (const detail of [{ fin: true }, { off: true }, { fin: true, off: true }, { fin: true, off: true, dest: true }]) {
      const g = vue(detail, {}, annee).graphe;
      const g1 = vue({ ...detail, fin: false, off: true, dest: !!detail.dest }, {}, annee).graphe;
      const cle = `${annee} ${JSON.stringify(detail)}`;
      assert.ok(proche(somme(ids(g, 0).map(id => g.nodes[id].value)), modele.YEARS[annee].csbm, 1e-6), `${cle} : CSBM`);
      // chaque financeur du diagramme garde son montant
      for (const f of modele.FINANCEURS) {
        const v = somme(ids(g, 0).filter(id => F.racineDe(id) === f.id || modele.SECU_SET[id] && f.id === 'secu').map(id => g.nodes[id].value));
        assert.ok(proche(v, g0.nodes[f.id] ? g0.nodes[f.id].value : 0, 1e-6), `${cle} : ${f.id}`);
      }
      // chaque offreur reçoit autant (ses catégories en somme)
      for (const o of modele.ACTEURS.filter(a => g1.nodes[a.id] && g1.nodes[a.id].col === 1)) {
        const ns = noeudsDeLEntite(modele, g, o.id).filter(id => g.nodes[id]);
        if (!ns.length) continue;
        assert.ok(proche(somme(ns.map(id => entrant(g, id))), entrant(g1, o.id), 1e-6), `${cle} : ${o.id} reçu`);
        assert.ok(proche(somme(ns.map(id => sortant(g, id))), sortant(g1, o.id), 1e-6), `${cle} : ${o.id} versé`);
      }
    }
  }
});

test('filtres, adresse, zoom et Échap depuis la vue détaillée', () => {
  // filtre financeur : la Sécurité sociale couvre ses régimes et l'État
  const gs = vue({ fin: true }, { activeFin: 'secu' }).graphe;
  assert.deepEqual(ids(gs, 0).sort(), ['amo_msa', 'amo_rg', 'amo_rs', 'etat']);
  const gc = vue({ fin: true }, { activeFin: 'amc' }).graphe;
  assert.deepEqual(ids(gc, 0).sort(), ['amc_ea', 'amc_ip', 'amc_mutuelles']);
  // filtre d'un offreur (version 0.70.0 ; « profession » auparavant) : ses catégories, au niveau du nœud filtré
  const gp = vue({ off: false }, { activeOff: 'transports' }).graphe;
  assert.deepEqual(ids(gp, 1).sort(), ['ambulances_vsl', 'taxis']);
  // adresse : un bloc de la vue détaillée est sélectionné sans zoom ; la colonne est détaillée d'office
  const rt = q => ecrireEtat(lireEtat(q, modele), modele);
  for (const id of ['amo_rg', 'amc_mutuelles', 'clcc', 'taxis']) {
    assert.equal(rt('entite=' + id), 'entite=' + id, id);
    const v = grapheDeLaVue(modele, lireEtat('entite=' + id, modele));
    assert.ok(v.graphe.nodes[id], `${id} affiché`);
    assert.ok(v.forces.length === 1, `${id} : colonne détaillée d’office, signalée`);
  }
  assert.equal(rt('detail=fin&entite=amo'), 'detail=fin&entite=secu', 'ancien lien du niveau retiré');
  assert.equal(rt('entite=amo_rg_atmp'), 'entite=amo_rg_atmp&isoler=1', 'niveau inférieur : zoom');
  assert.equal(rt('entite=chu_hcl'), 'entite=chu_hcl&isoler=1', 'organisme : zoom');
  // zoom sur un bloc de la vue détaillée : son niveau suivant
  const suivant = { amo_rg: ['amo_rg_atmp', 'amo_rg_maladie'], amo_msa: ['amo_msa_exploitants'], amc_ip: ['amc_ip_btp'], etat: ['etat_ame'] };
  for (const [id, enfants] of Object.entries(suivant)) {
    const e = { ...DEF, detail: { fin: true, off: false, dest: false }, ...etatZoom(modele, DEF, id) };
    const g = grapheDeLaVue(modele, e).graphe;
    for (const x of enfants) assert.ok(g.nodes[x], `${id} → ${x}`);
    assert.ok(!g.nodes[id], `${id} décomposé`);
    // Échap ou clic dans le vide : un niveau plus haut, sans sélection (financeur du diagramme, ou vue d'ensemble)
    const haut = etatClicVide(modele, e);
    assert.ok(haut && haut.selection === null && haut.entite !== id, `${id} : Échap`);
  }
  const ez = { ...DEF, detail: { fin: false, off: true, dest: false }, ...etatZoom(modele, DEF, 'clcc') };
  assert.ok(grapheDeLaVue(modele, ez).graphe.nodes.clcc);
  // zoom sur un offreur : son propre niveau fixe la colonne (pas de catégories ailleurs)
  const oz = optionsDeLaVue(modele, { ...DEF, detail: { fin: false, off: true, dest: false }, ...etatZoom(modele, DEF, 'chu_chr') }).opts;
  assert.equal(oz.detailMembres, 'chu_chr');
});

test('export CSV, légende et fiches de la vue détaillée', () => {
  const v = vue({ fin: true, off: true });
  const lignes = lignesCsv({ graphe: v.graphe, modele, donnees, annee: DEF.year, perimetre: 'csbm' });
  for (const id of ['amo_rg', 'amc_ip', 'clcc', 'taxis']) assert.ok(lignes.some(l => l[0] === 'Nœud' && l[1] === id), id);
  assert.ok(!lignes.some(l => l[0] === 'Nœud' && ['amo', 'amc', 'espic', 'transports'].includes(l[1])));
  assert.ok(lignes.some(l => l[0] === 'Flux' && l[1].startsWith('amo_rg>')));
  const leg = legendeDeLaVue(v.graphe, modele, 'csbm');
  const fins = leg.sections.find(s => s.id === 'financeurs').elements;
  assert.equal(new Set(fins.map(e => e.couleur)).size, fins.length, 'une nuance par bloc');
  assert.ok(fins.length >= 8);
  // fiche « CHU et CHR » : composition des CHR lue dans les données (annexe 2 de la DREES)
  const C = donnees.organismes.organismes.find(o => o.id === 'autres_chr').composition;
  const t = texteDuNoeud(modele, donnees.textes, v.graphe.nodes.chu_chr, donnees.organismes);
  assert.ok(t.texte.includes(`« ${C.citation} »`) && t.sources.includes(C.source), t.texte);
  assert.ok(!texteDuNoeud(modele, donnees.textes, v.graphe.nodes.ch, donnees.organismes).texte.includes('CHR'), 'pas sur les centres hospitaliers');
});
