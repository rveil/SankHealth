// Bandeau enrichi (lot 6, version 0.47.0) : données de contexte, ligne « part
// du PIB · par habitant », schéma d'emboîtement, séries des graphiques des
// fenêtres « i », textes. Tests sans navigateur.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { chargerTout, lireJson, RACINE } from './aides.mjs';
import { construire, EXTRAITS } from '../outils/importer-contexte.mjs';
import {
  ligneContexte, emboitement, serieCsbm, squarifier, depensesPubliques, comparaisonInternationale,
  resteAChargeDeciles, balanceSante, tuileDuPanneau, PANNEAUX_INFO, evolutionOndam,
} from '../src/contexte.js';
import { PANNEAUX, lireEtat, ecrireEtat, etatParDefaut } from '../src/etat.js';
import { FICHIERS } from '../src/donnees.js';
import { FICHIERS_JSON } from '../src/export-donnees.js';

const { donnees: D, modele: M } = await chargerTout();
const ANNEES = Object.keys(M.YEARS);
const proche = (a, b, eps, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg} : ${a} contre ${b}`);
const empreinte = rel => crypto.createHash('sha256').update(fs.readFileSync(path.join(RACINE, rel))).digest('hex');

test('données de contexte : fichier chargé, exporté, égal à la lecture des extraits', () => {
  assert.ok(FICHIERS.includes('contexte') && FICHIERS_JSON.includes('contexte'));
  assert.deepEqual(lireJson('data/contexte.json'), construire(), 'data/contexte.json à régénérer : node outils/importer-contexte.mjs --ecrire');
  // extraits conservés tels que décrits dans leur LISEZMOI
  assert.equal(empreinte(EXTRAITS.cofog), 'cf995337540ddd3efeff16b9d9b79dbfa80c75c942f78aedf5231917961ff78e');
  assert.equal(empreinte(EXTRAITS.international), '1c079f0dbaafeaca4e702669c827456cd1afb302f29327a98c72aedb03b1359c');
  assert.equal(empreinte(EXTRAITS.fiche15), '84f04ef6b02a91bda246739c24b374373193a0c170832ab7d8eedc94a526f5c7');
  assert.equal(empreinte(EXTRAITS.deciles), '9e6af8e54023be51b455eb6b1f3fa6518df30b46fbe619e33135236c2a3cf1e3');
  assert.equal(empreinte(EXTRAITS.douanes), '1afa86af086ebddabbdd3583fb26bbfc33bbbb652d6af30baf2d6e5f46caf8db');
  assert.equal(empreinte(EXTRAITS.reperes), 'a2145b5fce9d0650f5228c8f7b7856a570e354541627c909da889e552d3bf42e');
});

test('COFOG : les dix fonctions totalisent la dépense publique, chaque année du site', () => {
  const X = D.contexte.cofog;
  assert.equal(X.fonctions.length, 10);
  for (const a of ANNEES) {
    const v = X.depenses.par_annee[a];
    proche(X.fonctions.reduce((s, f) => s + v[f.id], 0), v.total, 0.01, `somme des fonctions ${a}`);
    const d = depensesPubliques(M, D, a);
    assert.equal(d.annee, +a);
    assert.equal(d.sante, v.GF07);
    assert.equal(d.ondam, M.YEARS[a].ondam);
  }
});

test('comparaison internationale : la France de la fiche 29 égale la DCSi rapportée au PIB par le site', () => {
  const P = D.contexte.international.part_pib.par_annee;
  for (const a of ['2024', '2025']) {
    const site = 100 * M.YEARS[a].dcsi / D.perspective.pib.par_annee[a].france;
    proche(P[a].FR, site, 0.05, `France ${a}`);
  }
  const c = comparaisonInternationale(D);
  assert.equal(c.annee, 2025);
  assert.equal(c.precedente, 2024);
  assert.ok(c.provisoire);
  assert.deepEqual(c.lignes.map(l => l.id).sort(), ['DE', 'ES', 'FR', 'IT', 'NL', 'UE', 'UK', 'US']);
  // triées par valeur décroissante ; valeurs citées dans le texte de la fiche
  assert.ok(c.lignes.every((l, i) => i === 0 || c.lignes[i - 1].valeur >= l.valeur));
  for (const [id, v] of [['FR', 11.8], ['US', 17.6], ['DE', 12.7], ['UE', 10.5]]) proche(P['2025'][id], v, 0.05, id);
  // tableur de la DREES (lot 0.79) : valeurs officielles, retrouvées par l'ancienne lecture géométrique à 0,02 point près
  assert.equal(D.contexte.international.part_pib.statut, 'officiel');
  assert.match(D.contexte.international.part_pib.reference, /Partie 4 Comparaisons internationales/);
  proche(P['2024'].FR, 11.65, 1e-9, 'France 2024 (tableur)');
  const geo = fs.readFileSync(path.join(RACINE, 'sources/drees-etat/cns-2026-fiche29-graphique3.csv'), 'utf8').trim().split('\n').slice(1).map(l => l.split(';'));
  const code = Object.fromEntries(D.contexte.international.pays.map(p => [p.libelle, p.id]));
  for (const [, nom, a24, a25] of geo) for (const [a, v] of [['2024', a24], ['2025', a25]]) if (v) proche(P[a][code[nom]], Number(v.replace(',', '.')), 0.03, `${nom} ${a}`);
});

test('ligne de contexte : part du PIB et montant par habitant des trois agrégats', () => {
  for (const a of ANNEES) {
    for (const p of ['csbm', 'ondam', 'dcsi']) {
      const l = ligneContexte(M, D, p, a);
      proche(l.partPib, 100 * M.YEARS[a][p] / D.perspective.pib.par_annee[a].france, 1e-9, `${p} ${a} part du PIB`);
      proche(l.parHabitant, M.YEARS[a][p] * 1e9 / (D.perspective.population.par_annee[a].france * 1e6), 1e-6, `${p} ${a} par habitant`);
      assert.equal(l.statut, 'calcule');
      assert.equal(l.provisoire, (D.perspective.pib.provisoires || []).includes(a) || (D.perspective.population.provisoires || []).includes(a) || !!M.YEARS[a].provisoire, `${p} ${a} provisoire`);
      assert.match(l.texte, /^\d+,\d\u00a0% du PIB · \d[\d ]*\u00a0€\/hab\.$/u);
      assert.equal(`${l.pib} · ${l.habitant}`, l.texte);
    }
  }
  assert.equal(ligneContexte(M, D, 'pathologies', 2024), null);
});

test('emboîtement : chaque barre égale son agrégat ; partie commune identique ; aucun segment négatif', () => {
  let avecDepassement = 0, sansDepassement = 0;
  for (const a of ANNEES) {
    const e = emboitement(M, D, a);
    const Y = M.YEARS[a];
    const barre = id => e.barres.find(b => b.id === id);
    for (const [id, total] of [['dcsi', Y.dcsi], ['csbm', Y.csbm], ['ondam', Y.ondam]]) {
      const b = barre(id);
      assert.equal(b.total, total);
      proche(b.segments.reduce((s, x) => s + x.valeur, 0), total, 1e-6, `${a} ${id}`);
      for (const s of b.segments) assert.ok(s.valeur >= 0, `${a} ${id} ${s.id} : ${s.valeur}`);
    }
    // DCSi = CSBM + postes hors CSBM (comptes de la santé)
    assert.equal(barre('dcsi').segments[0].valeur, Y.csbm);
    // partie commune : même montant dans la CSBM et dans l'ONDAM
    assert.equal(barre('csbm').segments[0].valeur, barre('ondam').segments[0].valeur);
    // la CSBM financée par la Sécurité sociale et l'État couvre la partie commune
    const fc = D.agregats.annees[a].financement_csbm.valeurs;
    proche(barre('csbm').segments[0].valeur + barre('csbm').segments[1].valeur, fc.amo + fc.etat, 1e-9, `${a} Sécurité sociale et État`);
    // indemnités journalières : montant publié, hors DCSi
    const ij = barre('ondam').segments.find(s => s.id === 'ij');
    assert.equal(ij.valeur, D.agregats.annees[a].ij.valeur);
    assert.equal(ij.debut, Y.dcsi);
    // partie commune mesurée par la CSBM (version 0.47.2) : bornée au financement f110 hors
    // dépassement ; l'excédent des accords des maisons de santé et des CPTS est hors CSBM
    assert.ok(e.commun + e.depasse <= fc.amo + 1e-9, `${a} : partie commune ${e.commun} + dépassement ${e.depasse} > Sécurité sociale ${fc.amo}`);
    proche(e.commun, fc.amo - e.depasse, 1e-9, `${a} partie commune`);
    assert.ok(e.accords > 0, `${a} : excédent des accords attendu`);
    const hors = barre('ondam').segments.find(s => s.id === 'ondam_hors');
    assert.equal(hors.dont.valeur, e.accords);
    if (e.depasse > 0) { avecDepassement++; assert.ok(barre('csbm').segments[1].dont); } else sansDepassement++;
    assert.ok(e.echelle >= Y.dcsi + ij.valeur - 1e-9);
  }
  assert.ok(avecDepassement && sansDepassement, 'les deux cas (déficit hospitalier, établissements hors CSBM) sont présents');
});

test('évolution de l’ONDAM : entre constats (calculé) et taux officiel à périmètre constant (version 0.47.2)', () => {
  assert.equal(evolutionOndam(D, ANNEES[0]), null, 'pas d’année précédente');
  for (const a of ANNEES.slice(1)) {
    const e = evolutionOndam(D, a), A = D.agregats.annees;
    proche(e.constats, A[a].ondam.valeur / A[String(+a - 1)].ondam.valeur - 1, 1e-12, a);
    assert.equal(e.officiel, A[a].ondam_evolution.valeur);
    assert.equal(e.statut, 'calcule');
    assert.equal(e.statutOfficiel, 'officiel');
    assert.match(e.texte, /^[+−]\d+,\d\u00a0% entre constats$/u);
    assert.match(e.officielTexte, /à périmètre constant\) : [+−]?\d+,\d\u00a0%$/u);
    assert.match(e.titre, /changements de périmètre/);
  }
  // 2025 : +3,5 % entre constats, +3,4 % publié par la Commission des comptes (octobre 2026, p. 79)
  const e = evolutionOndam(D, '2025');
  assert.equal(e.texte, '+3,5\u00a0% entre constats');
  assert.equal(e.officielTexte, 'taux officiel (Commission des comptes, à périmètre constant) : +3,4\u00a0%');
});

test('graphique de la CSBM : financement publié et part du reste à charge', () => {
  const s = serieCsbm(M, D);
  assert.deepEqual(s.lignes.map(l => String(l.annee)), ANNEES);
  for (const l of s.lignes) {
    const A = D.agregats.annees[l.annee];
    proche(Object.values(l.valeurs).reduce((t, v) => t + v, 0), A.csbm.valeur, 1e-5, `financement ${l.annee}`);
    proche(l.racPart, M.YEARS[l.annee].fin.menages, 1e-9, `reste à charge ${l.annee}`);
  }
  assert.equal(s.prov.statut, 'officiel');
});

test('treemap : surfaces proportionnelles, dans le cadre, sans chevauchement', () => {
  const el = D.contexte.cofog.fonctions.map(f => ({ id: f.id, valeur: D.contexte.cofog.depenses.par_annee['2025'][f.id] }));
  for (const [L, H] of [[640, 300], [300, 220]]) {
    const t = squarifier(el, L, H);
    assert.equal(t.length, el.length);
    const total = el.reduce((s, e) => s + e.valeur, 0);
    for (const x of t) {
      proche(x.w * x.h, x.valeur / total * L * H, 1e-6, `surface ${x.id}`);
      assert.ok(x.x >= -1e-9 && x.y >= -1e-9 && x.x + x.w <= L + 1e-6 && x.y + x.h <= H + 1e-6, `cadre ${x.id}`);
    }
    for (let i = 0; i < t.length; i++) for (let j = i + 1; j < t.length; j++) {
      const a = t[i], b = t[j];
      const recouvrement = Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
      assert.ok(recouvrement < 1e-6, `${a.id} et ${b.id}`);
    }
  }
});

test('reste à charge par décile : valeurs publiées, une seule année, champ annoncé', () => {
  const r = resteAChargeDeciles(D);
  assert.equal(r.annee, 2023);
  assert.deepEqual(r.revenu.map(l => l.id), ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8', 'D9', 'D10', 'ensemble']);
  // étiquettes de la fiche 15 (graphique 1) : primes ; total = financement AMO + primes + reste à charge
  const X = D.contexte.deciles;
  // primes : tableur de la fiche 15 (lot 0.79), égal au dixième près aux étiquettes du PDF
  assert.equal(X.primes_revenu.valeurs.D10, 1.33);
  const etiquettes = fs.readFileSync(path.join(RACINE, EXTRAITS.deciles), 'utf8').trim().split('\n').slice(1).map(l => l.split(';'))
    .filter(l => l[0] === 'fiche 15' && l[1] === 'graphique 1' && l[3] === 'Primes');
  assert.equal(etiquettes.length, 11);
  for (const l of etiquettes) assert.equal(Math.round(X.primes_revenu.valeurs[l[2] === 'Ensemble' ? 'ensemble' : l[2]] * 10) / 10, Number(l[4].replace(',', '.')), l[2]);
  assert.equal(X.rac_amo_euros.valeurs.D1, 502);
  assert.equal(X.rac_amc_euros.valeurs.ensemble, 146);
  // fichier de données XLSX de la fiche 15 (lot 0.79) : valeurs officielles, à 0,01 point de l'ancienne lecture géométrique
  assert.equal(X.rac_amc_revenu.statut, 'officiel');
  assert.equal(X.rac_amc_revenu.valeurs.ensemble, 0.65);
  assert.equal(X.rac_amc_revenu.valeurs.D5, 0.71);
  assert.equal(X.rac_amc_revenu.fourchette, undefined);
  // le reste à charge relevé décroît en part du revenu du premier au dernier décile
  assert.ok(X.rac_amc_revenu.valeurs.D1 > X.rac_amc_revenu.valeurs.D10);
  assert.deepEqual(r.dispersion.map(l => l.id).slice(-2), ['top5', 'top1']);
  for (const k of ['rac_amo_euros', 'rac_amc_euros', 'primes_revenu', 'rac_amc_revenu', 'effort_total']) assert.match(X[k].note, /ménages ordinaires/);
});

test('balance commerciale : soldes par poste, pharmacie excédentaire chaque année, repères de 2000 et 2010', () => {
  const b = balanceSante(D);
  assert.equal(b.debut, 2011);
  assert.equal(b.fin, 2025);
  assert.deepEqual(b.lignes.filter(l => l.repere).map(l => l.annee), [2000, 2010]);
  assert.ok(b.pharmacieToujoursExcedentaire);
  const X = D.contexte.balance;
  for (const l of b.lignes.filter(x => !x.repere)) {
    const v = X.echanges.par_annee[l.annee];
    for (const p of X.postes) proche(l.postes[p.id], v[p.id + '_exportations'] - v[p.id + '_importations'], 1e-9, `${p.id} ${l.annee}`);
    proche(l.sante, Object.values(l.postes).reduce((s, x) => s + x, 0), 1e-9, `santé ${l.annee}`);
    assert.ok(l.postes.C26F < 0 && l.postes.C32B < 0, `dispositifs déficitaires ${l.annee}`);
  }
  // 2025 : valeurs de l'analyse annuelle des douanes (importations et exportations de la pharmacie)
  proche(X.echanges.par_annee['2025'].C21Z_importations, 38.4, 0.05, 'importations C21Z 2025');
  proche(X.echanges.par_annee['2025'].C21Z_exportations, 41.0, 0.05, 'exportations C21Z 2025');
  assert.equal(X.total.statut, 'calcule');
});

test('fenêtres « i » : panneaux de l’adresse, aller-retour par le lien', () => {
  for (const p of PANNEAUX_INFO) {
    assert.ok(PANNEAUX.includes(p));
    assert.ok(tuileDuPanneau(p));
    const e = lireEtat('?panneau=' + p, M);
    assert.equal(e.panneau, p);
    assert.match(ecrireEtat({ ...etatParDefaut(M), panneau: p }, M), new RegExp('panneau=' + p));
  }
  assert.equal(tuileDuPanneau('limites'), null);
  // onglet « 3 agrégats » de la fenêtre à onglets (version 0.72.0)
  assert.deepEqual(PANNEAUX_INFO.map(tuileDuPanneau), ['agregats', 'csbm', 'ondam', 'dcsi', 'pathologies', 'professions', 'etablissements', 'reste_a_charge', 'importations']);
});

test('textes des fenêtres : complets, sans chiffre écrit à la main, gabarits connus', () => {
  const T = D.textes.bandeau;
  const { description, ...textes } = T;
  void description;
  // dates admises (années à quatre chiffres, « 31 décembre », « 1er janvier ») ; aucun autre nombre :
  // ni montant, ni pourcentage, ni effectif écrit à la main
  const MOIS = 'janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre';
  const ESP = '[ \u00a0\u202f]';
  // références d'articles de loi admises aussi (« article L. 6161-5 », version 0.83)
  const sansDates = t => t
    .replace(new RegExp(`article${ESP}[LRD]\\.${ESP}\\d+(-\\d+)*`, 'gu'), '')
    .replace(new RegExp(`(?<![\\d,.])(1er|[12]?\\d|3[01])${ESP}(${MOIS})(?!\\p{L})`, 'gu'), '')
    .replace(new RegExp(`(?<![\\d,.])(19|20)\\d{2}(?!\\d|[,.]\\d|${ESP}*(%|€|Md|M€|millions?|milliards?))`, 'gu'), '');
  assert.ok(!/\d/.test(sansDates(JSON.stringify(textes))), 'chiffre écrit à la main dans textes.bandeau');
  for (const t of ['au 31 décembre', 'au 1er janvier 2024', 'depuis la base 2023.']) assert.ok(!/\d/.test(sansDates(t)), t);
  for (const t of ['12 %', '2023 Md€', '1 500 lits', 'environ 2 000', '31,5 Md€', '3 CHU', '2023,5']) assert.ok(/\d/.test(sansDates(t)), t);
  // gabarits remplis par l'interface et par les messages des graphiques (src/contexte.js, version 0.49.0)
  const GABARITS = new Set(['annee', 'rac_part', 'ondam', 'precedente', 'debut', 'fin',
    'proportion', 'rang', 'montant', 'part', 'code_sante', 'code_protection', 'maladie', 'code_maladie', 'montant_maladie',
    'valeur', 'n', 'ue', 'max', 'rang_max', 'dernier', 'avant', 'apres', 'groupe', 'facteur', 'moyenne', 'pharmacie', 'dispositifs',
    'sante', 'total', 'groupes', 'par_patient', 'personnes', 'commun', 'part_csbm', 'part_ondam', 'dotation', 'autres',
    'champ', 'mode', 'territoire', 'comparaison',
    'activite', 'activite_min', 'part_min', 'activites']); // pyramide des âges (0.87, src/demographie.js)
  for (const [k, t] of Object.entries(T.tuiles)) {
    for (const champ of ['nature', 'definition', 'usages']) assert.ok(typeof t[champ] === 'string' && t[champ].length > 20, `${k}.${champ}`);
    assert.ok(t.comprend.length && t.ne_comprend_pas.length, `${k} : champ`);
    assert.ok(t.graphique && t.graphique.titre && t.graphique.mise_en_garde, `${k} : graphique`);
    for (const [, nom] of JSON.stringify(t).matchAll(/\{(\w+)\}/g)) assert.ok(GABARITS.has(nom), `${k} : gabarit {${nom}}`);
    for (const champ of ['bulles', 'rapprochement']) if (t[champ]) assert.ok(t[champ].titre && t[champ].mise_en_garde, `${k}.${champ}`);
  }
  assert.deepEqual(Object.keys(T.tuiles), PANNEAUX_INFO.map(tuileDuPanneau).filter(t => t !== 'agregats'));
  // onglet « 3 agrégats » (version 0.72.0) : nature, titre et introduction
  for (const champ of ['nature', 'titre', 'introduction']) assert.ok(typeof T.agregats[champ] === 'string' && T.agregats[champ].length > 10, `agregats.${champ}`);
  // CSBM : la mise en garde demandée par l'auteur ; pathologies : mention ODbL de data.ameli
  assert.match(T.tuiles.csbm.graphique.mise_en_garde, /n’est pas la consommation des ménages/);
  assert.match(T.tuiles.pathologies.licence, /data\.ameli\.fr.*ODbL/);
});
