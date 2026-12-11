// Dépenses par pathologie (lot 5) : traçabilité de data/pathologies.json
// (extrait conservé de la cartographie de la Cnam), validité des
// enregistrements, additivité des montants, regroupement des postes, graphe de
// la vue, fiche d'un groupe et rapprochement avec l'ONDAM et la CSBM.

import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { lireJson, lireTexte, RACINE } from './aides.mjs';
import { listerEnregistrements, datesConsultation } from '../src/donnees.js';
import { STATUTS } from '../src/statut.js';
import { assemblerSourcesMethodes } from '../src/sources-methodes.js';
import { lireExtrait, construire, EXTRAIT, ANNEES, POSTES_CNAM, CODE_TOTAL } from '../outils/importer-pathologies.mjs';
import {
  anneesPathologies, anneePathologies, groupe, racines, enfants, lignee, niveau, montantsCnam, montantsParPoste,
  montantsParGrandPoste, montantGroupe, patientsGroupe, groupesAffiches, grapheParPathologie, fichePathologie,
  rapprochementPathologies,
} from '../src/pathologies.js';

const EMPREINTE = '681354f5911ae492b27b5ae38f907b358a5c60a306827ed9c559a702337569c6';
const P = lireJson('data/pathologies.json');
const agregats = lireJson('data/agregats.json');
const REGISTRE = lireJson('data/sources.json').sources;
const lignes = lireExtrait();
const TOL = 1e-4; // Md€ (100 k€) : arrondi au millier d'euros de 27 postes
const proche = (a, b, tol = TOL) => Math.abs(a - b) <= tol;

// ---- Extrait et import ----

test('l’extrait est celui qui a été produit depuis l’export téléchargé (empreinte SHA-256)', () => {
  const h = crypto.createHash('sha256').update(lireTexte(EXTRAIT)).digest('hex');
  assert.equal(h, EMPREINTE);
});

test('l’extrait couvre 2021 à 2024, 80 codes par année, 31 lignes de poste par code', () => {
  assert.deepEqual([...new Set(lignes.map(l => Number(l.annee)))].sort(), ANNEES);
  for (const a of ANNEES) {
    const an = lignes.filter(l => Number(l.annee) === a);
    const codes = new Set(an.map(l => l.top));
    assert.equal(codes.size, 80, `${a} : codes`);
    for (const c of codes) assert.equal(an.filter(l => l.top === c).length, 31, `${a} ${c}`);
  }
});

test('les données servies sont celles que l’import recalcule depuis l’extrait', () => {
  assert.deepEqual(construire(lignes), P, 'data/pathologies.json : relancer node outils/importer-pathologies.mjs --ecrire');
});

test('montants repris de l’extrait, au millier d’euros près ; patients repris tels quels', () => {
  for (const l of lignes) {
    const g = groupe(P, l.top);
    const poste = POSTES_CNAM.find(p => p.libelle === l.dep_niv_2);
    if (poste) assert.ok(proche(g.montants.par_annee[l.annee][poste.id], Number(l.montant) / 1e9, 5.01e-7), `${l.top} ${l.annee} ${poste.id}`);
    else if (l.dep_niv_2 === 'Total des dépenses remboursées') {
      assert.ok(proche(g.total.par_annee[l.annee].total, Number(l.montant) / 1e9, 5.01e-7), `${l.top} ${l.annee} total`);
      if (l.ntop !== '') assert.equal(g.patients.par_annee[l.annee].patients, Number(l.ntop), `${l.top} ${l.annee} patients`);
      else assert.equal(g.patients, undefined, `${l.top} : sans effectif`);
    }
  }
});

// ---- Validité des enregistrements (règles de tests/donnees.test.mjs) ----

test('chaque enregistrement est officiel, sourcé, référencé et contrôlé à une date de consultation de sa source', () => {
  const enr = listerEnregistrements(P, 'pathologies');
  assert.equal(enr.length, 80 * 3 - 1, 'montants, total et patients de 80 codes, sans effectif pour les soins courants');
  for (const { chemin, enr: e } of enr) {
    assert.ok(STATUTS.includes(e.statut) && e.statut === 'officiel', chemin);
    assert.equal(e.annee, null, chemin);
    assert.ok(['Md€', 'personnes'].includes(e.unite), chemin);
    assert.ok(e.source in REGISTRE, `${chemin} : source`);
    assert.ok(e.reference.length > 20, `${chemin} : référence`);
    assert.ok(datesConsultation(REGISTRE[e.source]).includes(e.date_controle), `${chemin} : date de contrôle`);
    assert.deepEqual(Object.keys(e.par_annee).map(Number), ANNEES, `${chemin} : années`);
    for (const o of Object.values(e.par_annee)) for (const v of Object.values(o)) assert.ok(Number.isFinite(v) && v >= 0, `${chemin} : valeur`);
  }
});

test('tout nombre figure dans un enregistrement, hors rangs d’affichage', () => {
  (function parcourir(v, chemin, dansEnr) {
    if (typeof v === 'number') return assert.ok(dansEnr || chemin.endsWith('.ordre'), `${chemin} : nombre hors enregistrement`);
    if (!v || typeof v !== 'object') return;
    const enr = dansEnr || (!Array.isArray(v) && 'statut' in v);
    for (const [k, x] of Object.entries(v)) parcourir(x, `${chemin}.${k}`, enr);
  })(P, 'pathologies', false);
});

test('aucun montant écrit dans les textes du fichier', () => {
  for (const cle of ['description', 'champ', 'lecture', 'methode_affectation']) assert.ok(!/\d+[,.]\d+\s*(Md|M)€|\d\s*%/.test(P[cle]), cle);
  for (const t of Object.values(P.rapprochement)) assert.ok(!/\d+[,.]\d+\s*(Md|M)€|\d\s*%/.test(t));
});

test('la page « Sources et méthodes » sait décrire les chiffres de la cartographie', () => {
  const donnees = { sources: lireJson('data/sources.json'), pathologies: P };
  const r = assemblerSourcesMethodes(donnees);
  const s = r.sources.find(x => x.id === 'ameli_cartographie');
  assert.ok(s && s.enregistrements === 80 * 3 - 1, 'chiffres rattachés à la source');
  assert.ok(s.chiffres.some(c => /Patients : Diabète/.test(c.libelle)), 'libellé lisible');
});

// ---- Arborescence ----

test('arborescence : 17 groupes de niveau 1 et les soins courants ; 38 de niveau 2 ; 23 de niveau 3', () => {
  assert.equal(racines(P).length, 18);
  assert.equal(racines(P).filter(g => !g.patients).map(g => g.id).join(), 'top_SoiCour');
  const parNiveau = n => P.groupes.filter(g => niveau(P, g.id) === n).length;
  assert.deepEqual([parNiveau(1), parNiveau(2), parNiveau(3)], [18, 38, 23]);
  assert.deepEqual(lignee(P, 'CAN_SEI_ACT'), ['CAN_CAT_CAT', 'CAN_SEI_CAT', 'CAN_SEI_ACT']);
  assert.deepEqual(enfants(P, 'DIA_CAT_CAT'), []);
  assert.throws(() => groupe(P, 'INCONNU'));
});

// ---- Additivité (calculée sur les données servies) ----

test('additivité : groupes de niveau 1 = total ; enfants = parent ; postes = total publié du groupe, chaque année', () => {
  for (const a of ANNEES) {
    const total = montantGroupe(P, CODE_TOTAL, a);
    assert.ok(proche(total, P.total.total.par_annee[a].total), `${a} : total`);
    assert.ok(proche(racines(P).reduce((t, g) => t + montantGroupe(P, g.id, a), 0), total), `${a} : niveau 1`);
    for (const g of [...P.groupes, P.total]) {
      assert.ok(proche(montantGroupe(P, g.id, a), g.total.par_annee[a].total), `${a} ${g.id} : postes`);
      const e = enfants(P, g.id);
      if (!e.length) continue;
      const cnam = montantsCnam(P, g.id, a);
      for (const x of P.postes_cnam) assert.ok(proche(e.reduce((t, c) => t + montantsCnam(P, c.id, a)[x.id], 0), cnam[x.id]), `${a} ${g.id} ${x.id} : enfants`);
    }
  }
});

test('patients non additifs : plus de présences dans les groupes de niveau 1 que de personnes', () => {
  for (const a of ANNEES) {
    const presences = racines(P).reduce((t, g) => t + (patientsGroupe(P, g.id, a) || 0), 0);
    assert.ok(presences > 1.2 * patientsGroupe(P, CODE_TOTAL, a), `${a}`);
  }
  assert.equal(patientsGroupe(P, 'top_SoiCour', 2024), null);
});

test('grands postes : égaux aux lignes de total publiées de l’extrait', () => {
  const lib = { ville: 'Total soins de ville remboursés', hopital: 'Total hospitalisations (tous secteurs) remboursées', especes: 'Total prestations en espèces remboursées' };
  for (const l of lignes.filter(x => Object.values(lib).includes(x.dep_niv_2))) {
    const gp = Object.keys(lib).find(k => lib[k] === l.dep_niv_2);
    assert.ok(proche(montantsParGrandPoste(P, l.top, l.annee)[gp], Number(l.montant) / 1e9), `${l.top} ${l.annee} ${gp}`);
  }
});

// ---- Regroupement des postes ----

test('regroupement : 27 postes de la Cnam en 18 postes, chacun une fois, dans son grand poste', () => {
  assert.equal(P.postes_cnam.length, 27);
  assert.equal(P.postes.length, 18);
  const vus = P.postes.flatMap(x => x.composantes);
  assert.deepEqual([...vus].sort(), P.postes_cnam.map(x => x.id).sort());
  for (const x of P.postes) for (const c of x.composantes) assert.equal(P.postes_cnam.find(y => y.id === c).grand_poste, x.grand_poste, x.id);
  for (const x of P.postes) {
    assert.equal(x.csbm, x.grand_poste !== 'especes', x.id);
    assert.ok(x.ondam === null || ['so_ville', 'so_etab'].includes(x.ondam), x.id);
  }
  for (const a of ANNEES) assert.ok(proche(Object.values(montantsParPoste(P, 'DIA_CAT_CAT', a)).reduce((t, v) => t + v, 0), montantGroupe(P, 'DIA_CAT_CAT', a)));
});

// ---- Années ----

test('années : 2021 à 2024 ; une année non publiée s’affiche à la dernière année qui la précède', () => {
  assert.deepEqual(anneesPathologies(P), ANNEES);
  assert.deepEqual(anneePathologies(P, 2024), { annee: 2024, decalee: false });
  assert.deepEqual(anneePathologies(P, 2025), { annee: 2024, decalee: true });
  assert.deepEqual(anneePathologies(P, 2019), { annee: 2021, decalee: true });
  assert.throws(() => montantsCnam(P, 'DIA_CAT_CAT', 2025));
});

// ---- Graphe ----

function conservation(g) {
  const entrant = id => g.links.filter(l => l.b === id).reduce((t, l) => t + l.value, 0);
  const sortant = id => g.links.filter(l => l.a === id).reduce((t, l) => t + l.value, 0);
  for (const n of g.nodes) {
    if (n.colonne === 0) assert.ok(proche(sortant(n.id), n.valeur, 1e-9), n.id);
    if (n.colonne === 1) assert.ok(proche(entrant(n.id), sortant(n.id), TOL) && proche(entrant(n.id), n.valeur, TOL), n.id);
    if (n.colonne === 2) assert.ok(proche(entrant(n.id), n.valeur, 1e-9), n.id);
  }
  const c0 = g.nodes.filter(n => n.colonne === 0).reduce((t, n) => t + n.valeur, 0);
  const c2 = g.nodes.filter(n => n.colonne === 2).reduce((t, n) => t + n.valeur, 0);
  assert.ok(proche(c0, g.total) && proche(c2, g.total), 'colonnes = total');
  assert.ok(g.links.every(l => l.value > 0), 'flux positifs');
  assert.equal(new Set(g.nodes.map(n => n.id)).size, g.nodes.length, 'identifiants uniques');
}

test('graphe : 18 groupes › 3 grands postes › 18 postes, conservé, soins courants en dernier', () => {
  for (const a of ANNEES) {
    const g = grapheParPathologie(P, a);
    conservation(g);
    assert.deepEqual([0, 1, 2].map(c => g.nodes.filter(n => n.colonne === c).length), [18, 3, 18]);
    const c0 = g.nodes.filter(n => n.colonne === 0);
    assert.equal(c0[c0.length - 1].ref, 'top_SoiCour');
    for (let i = 1; i < c0.length - 1; i++) assert.ok(c0[i - 1].valeur >= c0[i].valeur, 'tri décroissant');
  }
});

test('graphe déplié : niveau 2 puis niveau 3, toujours conservé', () => {
  assert.equal(groupesAffiches(P, 'CAN_CAT_CAT').length, 18 - 1 + 5);
  assert.equal(groupesAffiches(P, 'CAN_SEI_CAT').length, 18 - 1 + 5 - 1 + 2);
  assert.equal(groupesAffiches(P, 'DIA_CAT_CAT').length, 18, 'groupe sans subdivision : inchangé');
  for (const deplie of ['CAN_CAT_CAT', 'CAN_SEI_CAT', 'CAN_SEI_ACT', 'MCV_CAT_CAT', 'DIA_CAT_CAT']) {
    const g = grapheParPathologie(P, 2024, { deplie });
    conservation(g);
    assert.ok(proche(g.total, grapheParPathologie(P, 2024).total));
  }
  const g = grapheParPathologie(P, 2024, { deplie: 'CAN_SEI_CAT' });
  assert.ok(g.nodes.some(n => n.ref === 'CAN_SEI_ACT') && g.nodes.some(n => n.ref === 'CAN_SEI_SUR') && !g.nodes.some(n => n.ref === 'CAN_CAT_CAT'));
});

// ---- Fiche ----

test('fiche du diabète en 2024 : montant, patients, dépense affectée par patient (moyenne publiée par la Cnam)', () => {
  const f = fichePathologie(P, 'DIA_CAT_CAT', 2024);
  const l = lignes.find(x => x.top === 'DIA_CAT_CAT' && x.annee === '2024' && x.dep_niv_2 === 'Total des dépenses remboursées');
  assert.ok(proche(f.montant, Number(l.montant) / 1e9));
  assert.equal(f.patients, Number(l.ntop));
  // montant_moy de l'export complet (écarté de l'extrait) : 2 572 € ; recalculé à l'euro près
  assert.equal(Math.round(f.parPatient), Math.round(Number(l.montant) / Number(l.ntop)));
  assert.ok(f.part > 0.05 && f.part < 0.06);
  assert.equal(f.niveau, 1);
  assert.deepEqual(Object.keys(f.serie).map(Number), ANNEES);
  assert.ok(f.grandsPostes.ville > f.grandsPostes.hopital + f.grandsPostes.especes, 'surtout des soins de ville');
  const sc = fichePathologie(P, 'top_SoiCour', 2024);
  assert.equal(sc.patients, null);
  assert.equal(sc.parPatient, null);
});

// ---- Rapprochement ----

test('rapprochement 2024 avec l’ONDAM et la CSBM : écarts égaux à la somme de leurs termes', () => {
  const r = rapprochementPathologies(P, agregats, 2024);
  const A = agregats.annees[2024];
  // ONDAM : champ + hors champ = total ; blocs = champ ; écart = champ − ONDAM
  assert.ok(proche(r.ondam.cartographie + r.ondam.hors_champ.total, r.total));
  assert.ok(proche(r.ondam.blocs.reduce((t, b) => t + b.cartographie, 0), r.ondam.cartographie));
  assert.ok(proche(r.ondam.blocs.reduce((t, b) => t + b.ondam, 0) + r.ondam.arrondi_sous_objectifs, A.ondam.valeur));
  assert.equal(r.ondam.ondam, A.ondam.valeur);
  assert.ok(proche(r.ondam.ecart, r.ondam.cartographie - A.ondam.valeur));
  assert.deepEqual(r.ondam.hors_champ.postes.map(x => x.id), ['invalidite', 'rentes_atmp', 'ij_maternite']);
  assert.ok(r.ondam.blocs.filter(b => !['so_ville', 'so_etab'].includes(b.id)).every(b => b.cartographie === 0), 'médico-social, FIR, autres : absents de la cartographie');
  // CSBM : soins = ville + hôpital
  const gp = montantsParGrandPoste(P, CODE_TOTAL, 2024);
  assert.ok(proche(r.csbm.cartographie, gp.ville + gp.hopital));
  assert.ok(proche(r.csbm.hors_champ, gp.especes));
  assert.equal(r.csbm.csbm_secu, A.financement_csbm.valeurs.amo);
  // ordres de grandeur de la note de faisabilité (docs/recherche/pathologies.md, § 7)
  assert.ok(r.ondam.ecart_part < -0.2 && r.ondam.ecart_part > -0.25);
  assert.ok(r.csbm.ecart_part < -0.05 && r.csbm.ecart_part > -0.1);
});

test('rapprochement possible chaque année publiée par les deux sources', () => {
  for (const a of ANNEES.filter(x => String(x) in agregats.annees)) {
    const r = rapprochementPathologies(P, agregats, a);
    assert.ok(r.ondam.cartographie > 0 && r.ondam.ecart < 0 && r.csbm.ecart < 0, String(a));
  }
  assert.throws(() => rapprochementPathologies(P, agregats, 2015));
});

// ---- Module pur ----

test('le module de calcul ne dépend pas du navigateur', () => {
  const src = lireTexte('src/pathologies.js');
  assert.ok(!/\b(window|document|fetch|localStorage|navigator)\b/.test(src.replace(/\/\/.*$/gm, '')));
  assert.ok(!/^import /m.test(src), 'sans import');
});

// ---- Méthode d'affectation de l'Assurance Maladie (avril 2026, sources/ameli-cartographie/) ----

test('postes : mode d’affectation et retrait des soins courants conformes à la méthode (annexe 1, étape 3)', () => {
  for (const x of P.postes_cnam) {
    assert.ok(['directe', 'proratisation'].includes(x.affectation), x.id);
    const sejour = x.grand_poste === 'hopital' && x.id !== 'externes_public';
    assert.equal(x.affectation === 'directe', sejour || x.id === 'ij_maternite', `${x.id} : affectation`);
    const courant = (x.grand_poste === 'ville' && !['transports', 'sages_femmes'].includes(x.id)) || x.id === 'ij_maladie';
    assert.equal(x.soins_courants, courant, `${x.id} : soins courants`);
  }
  assert.deepEqual(P.postes_cnam.filter(x => x.precaution).map(x => x.id).sort(), ['psy_prive', 'psy_public', 'ssr_prive', 'ssr_public']);
});

test('données conformes à la méthode : soins courants sur les seuls postes concernés ; IJ maternité affectées à la maternité', () => {
  for (const a of ANNEES) {
    const sc = montantsCnam(P, 'top_SoiCour', a);
    for (const x of P.postes_cnam) if (!x.soins_courants) assert.equal(sc[x.id], 0, `${a} soins courants ${x.id}`);
    assert.ok(P.postes_cnam.filter(x => x.soins_courants).every(x => sc[x.id] > 0), `${a} : soins courants positifs`);
    const ijm = montantsCnam(P, CODE_TOTAL, a).ij_maternite;
    assert.ok(ijm > 0 && proche(montantsCnam(P, 'MAT_CAT_INC', a).ij_maternite, ijm, 1e-9), `${a} : IJ maternité`);
    for (const g of racines(P).filter(x => x.id !== 'MAT_CAT_INC')) assert.equal(montantsCnam(P, g.id, a).ij_maternite, 0, `${a} ${g.id}`);
  }
});

test('textes lus par le lecteur : règle d’affectation confirmée, sans « Cnam »', () => {
  const textes = [P.champ, P.lecture, P.methode_affectation, ...Object.values(P.rapprochement),
    ...P.postes.map(x => x.libelle + x.court), ...P.postes_cnam.map(x => x.precaution || ''), ...P.groupes.map(g => g.libelle + (g.court || ''))];
  for (const t of textes) assert.ok(!/\bCnam\b/.test(t), t.slice(0, 60));
  assert.ok(!/suppos/i.test(P.methode_affectation));
  assert.match(P.methode_affectation, /proratis/);
  assert.ok(REGISTRE.ameli_cartographie_methode && /ameli_cartographie_methode/.test(REGISTRE.ameli_cartographie.note));
});

test('le document de méthode conservé est celui fourni par l’auteur (empreinte SHA-256)', () => {
  const h = crypto.createHash('sha256').update(fs.readFileSync(path.join(RACINE, 'sources/ameli-cartographie/2026-methode-affectation-depenses-cartographie.pdf'))).digest('hex');
  assert.equal(h, '9d9bd43c2c9d964a6c8939846743d32d06b7e4c204b1589c650c8f081b9e34ff');
  assert.match(lireTexte('sources/ameli-cartographie/LISEZMOI.md'), new RegExp(h));
});
