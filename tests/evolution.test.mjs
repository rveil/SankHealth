// Lot 2 — évolution des montants (version 0.43.0) : taux de croissance annuel
// moyen, limites, évolution absente en aval, différentiel visuel de la
// comparaison (couleurs accessibles), décomposition prix et volume égale à la
// source de la DREES.

import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { chargerTout, lireTexte, RACINE } from './aides.mjs';
import { SAUT, demarrer, ouvrir, dessinAJour, vueTableau, onglet } from './navigateur.mjs';
import { etatParDefaut, lireEtat, ecrireEtat } from '../src/etat.js';
import { grapheDeLaVue, ARTICLES_PERIMETRES, nomsReferences } from '../src/vue.js';
import { comparer } from '../src/comparaison.js';
import { evolution, evolutionMontree, montantEntite } from '../src/perspective.js';
import {
  ANNEE_DEBUT_DEFAUT, periodeParDefaut, periodeValide, ajusterPeriode, croissance, limitesEvolution, evolutionDeLaFiche, statutDeLaSerie,
} from '../src/evolution.js';
import { posteDuNoeud, decomposition } from '../src/volume-prix.js';
import {
  SEUIL_COMME_ENSEMBLE, COULEURS, OPACITE, classeEcart, classeDuFlux, fluxObserve, couleurVue, compterClasses, legendeTexte,
  referenceComparaison, tauxReference, libellesEcart, SEUILS_POINTS, CLASSES, ORDRE_LEGENDE, classeDesPoints, libelleClasse, pointsEcart, sensDe,
  ecartAnnuel, NOM_PRIX, NOM_ENSEMBLE,
} from '../src/differentiel.js';
import { contraste } from '../src/interface/contraste.js';
import { pctEcart } from '../src/format.js';
import { indicesPrix, inflationPeriode } from '../src/inflation.js';
import { construire, lireExtrait, EXTRAIT, CORRESPONDANCES, ANNEES } from '../outils/importer-volume-prix.mjs';

const { donnees, modele } = await chargerTout();
const E = etatParDefaut(modele);
const ANNEES_SITE = Object.keys(modele.YEARS).map(Number).sort();
const DERNIERE = ANNEES_SITE.at(-1);

// ---- taux de croissance annuel moyen ----

test('période par défaut : 2023 à la dernière année', () => {
  assert.equal(ANNEE_DEBUT_DEFAUT, 2023);
  assert.deepEqual(periodeParDefaut(ANNEES_SITE), { de: 2023, a: DERNIERE });
  // sans 2023 dans la série : la première année
  assert.deepEqual(periodeParDefaut([2024, 2025]), { de: 2024, a: 2025 });
  assert.deepEqual(periodeParDefaut([2021, 2022, 2025]), { de: 2021, a: 2025 });
  // 2023 est la dernière année : elle ne peut pas ouvrir la période
  assert.deepEqual(periodeParDefaut([2021, 2022, 2023]), { de: 2021, a: 2023 });
  assert.equal(periodeParDefaut([2025]), null);
});

test('période demandée : années de la série, début avant fin, sinon défaut', () => {
  assert.deepEqual(periodeValide(ANNEES_SITE, { de: 2022, a: 2024 }), { de: 2022, a: 2024 });
  assert.deepEqual(periodeValide(ANNEES_SITE, { de: 2024, a: 2022 }), periodeParDefaut(ANNEES_SITE));
  assert.deepEqual(periodeValide(ANNEES_SITE, { de: 2024, a: 2024 }), periodeParDefaut(ANNEES_SITE));
  assert.deepEqual(periodeValide(ANNEES_SITE, { de: 1999, a: 2024 }), periodeParDefaut(ANNEES_SITE));
  assert.deepEqual(periodeValide(ANNEES_SITE, null), periodeParDefaut(ANNEES_SITE));
});

test('réglage d’une borne : l’autre se déplace d’une année si la période devient vide', () => {
  const p = { de: 2023, a: 2025 };
  assert.deepEqual(ajusterPeriode(ANNEES_SITE, p, 'de', 2022), { de: 2022, a: 2025 });
  assert.deepEqual(ajusterPeriode(ANNEES_SITE, p, 'de', DERNIERE), { de: ANNEES_SITE.at(-2), a: DERNIERE }, 'la dernière année ne peut pas ouvrir la période');
  assert.deepEqual(ajusterPeriode(ANNEES_SITE, p, 'a', ANNEES_SITE[0]), { de: ANNEES_SITE[0], a: ANNEES_SITE[1] });
  assert.deepEqual(ajusterPeriode(ANNEES_SITE, p, 'a', 2022), { de: 2021, a: 2022 });
  assert.deepEqual(ajusterPeriode(ANNEES_SITE, { de: 2021, a: 2023 }, 'de', 2023), { de: 2023, a: 2024 });
});

test('taux de croissance annuel moyen recalculé à partir des montants de la série', () => {
  for (const id of ['secu', 'amc', 'menages', 'pharmacies', 'cliniques', 'perimetre.csbm', 'perimetre.ondam']) {
    const ev = evolution(modele, E, id);
    for (const [de, a] of [[2023, DERNIERE], [2021, DERNIERE], [2022, 2024], [2021, 2022]]) {
      const c = croissance(ev.serie, { de, a });
      const v0 = ev.serie.find(p => p.annee === de).valeur, v1 = ev.serie.find(p => p.annee === a).valeur;
      assert.ok(Math.abs(c.tcam - (Math.pow(v1 / v0, 1 / (a - de)) - 1)) < 1e-12, `${id} ${de}-${a}`);
      assert.ok(Math.abs((1 + c.tcam) ** (a - de) * v0 - v1) < 1e-9, `${id} ${de}-${a} : recomposé`);
      assert.ok(Math.abs(c.pct - (v1 / v0 - 1)) < 1e-12);
      assert.ok(Math.abs(c.md - (v1 - v0)) < 1e-12);
      assert.notEqual(c.prov.statut, 'officiel', 'un taux est calculé');
    }
  }
  // un an : le taux annuel moyen est la variation
  const s = evolution(modele, E, 'pharmacies').serie;
  const un = croissance(s, { de: 2022, a: 2023 });
  assert.ok(Math.abs(un.tcam - un.pct) < 1e-12);
  // pas de taux sur un montant nul, ni hors série
  assert.equal(croissance([{ annee: 2023, valeur: 0, prov: { statut: 'calcule', controle: null } }, { annee: 2025, valeur: 3, prov: { statut: 'calcule', controle: null } }], { de: 2023, a: 2025 }).tcam, null);
  assert.equal(croissance(s, { de: 2020, a: 2025 }), null);
  assert.equal(croissance(s, null), null);
});

test('limites du taux : euros courants, édition, année provisoire, crise de 2021-2022 ; aucun chiffre écrit', () => {
  const ev = evolution(modele, E, 'secu').serie;
  const defaut = limitesEvolution(donnees, croissance(ev, { de: 2023, a: DERNIERE }));
  const texte = defaut.join(' ');
  assert.match(texte, /uros courants/i);
  assert.match(texte, new RegExp('édition ' + donnees.agregats.edition_drees));
  assert.match(texte, /révise/);
  if (modele.YEARS[DERNIERE].provisoire) assert.match(texte, new RegExp(DERNIERE + ' est une année provisoire'));
  assert.doesNotMatch(texte, /crise/, 'depuis 2023 : pas de crise');
  assert.match(limitesEvolution(donnees, croissance(ev, { de: 2021, a: DERNIERE })).join(' '), /2021 et 2022, marquées par la crise sanitaire/);
  assert.match(limitesEvolution(donnees, croissance(ev, { de: 2022, a: DERNIERE })).join(' '), /l’année 2022, marquée par la crise/);
  // aucun pourcentage ni montant dans les limites
  for (const [de, a] of [[2021, DERNIERE], [2023, DERNIERE]]) assert.doesNotMatch(limitesEvolution(donnees, croissance(ev, { de, a })).join(' '), /\d+(,\d+)?\s*(%|Md€|M€)/);
});

test('la période se lit et s’écrit dans l’adresse', () => {
  const e = { ...E, entite: 'pharmacies', periode: { de: 2022, a: 2024 } };
  const q = ecrireEtat(e, modele);
  assert.match(q, /periode=2022-2024/);
  assert.deepEqual(lireEtat('?' + q, modele).periode, { de: 2022, a: 2024 });
  assert.equal(lireEtat('', modele).periode, null);
  for (const mauvais of ['2024-2022', '2022-2022', '1999-2024', '2022', 'abc', '2022-2030']) assert.equal(lireEtat('?periode=' + mauvais, modele).periode, null, mauvais);
  assert.doesNotMatch(ecrireEtat(E, modele), /periode/);
});

test('fiche : croissance sur la période choisie, prix et volume de la même période', () => {
  const b = evolutionDeLaFiche(modele, donnees, { ...E, periode: { de: 2022, a: 2024 } }, 'pharmacies', 34);
  assert.deepEqual(b.periode, { de: 2022, a: 2024 });
  assert.equal(b.croissance.de, 2022);
  assert.deepEqual(b.prixVolume.periode && [b.prixVolume.periode.de, b.prixVolume.periode.a], [2022, 2024]);
  assert.equal(statutDeLaSerie(b.serie), b.statut);
  const defaut = evolutionDeLaFiche(modele, donnees, E, 'pharmacies', 34);
  assert.deepEqual(defaut.periode, periodeParDefaut(ANNEES_SITE));
});

// ---- aval : évolution montrée avec réserve (version 0.93) ----

test('évolution : tous les blocs, aval compris, sauf les nœuds d’écart ; la série de l’aval est estimée et dit l’année reprise', () => {
  const vues = [E, { ...E, perimetre: 'ondam' }, { ...E, perimetre: 'dcsi' }, { ...E, detail: { fin: true, off: true, dest: true } }, { ...E, entite: 'pharmacies', isoler: true, intermediaires: true }];
  let aval = 0;
  for (const e of vues) {
    const g = grapheDeLaVue(modele, e).graphe;
    for (const n of Object.values(g.nodes)) {
      const attendu = n.kind !== 'ecart';
      assert.equal(evolutionMontree(n), attendu, `${e.perimetre} ${n.id} (${n.kind})`);
      if (['dest', 'interm', 'ecart'].includes(n.kind)) aval++;
    }
  }
  assert.ok(aval > 10, 'des nœuds d’aval ont été contrôlés');
  for (const id of ['agg_salaires', 'rev_pharma', 'met_infirmiers']) {
    const e = { ...E, year: DERNIERE, perimetre: id === 'met_infirmiers' ? 'professions' : 'csbm' }, f = evolutionDeLaFiche(modele, donnees, e, id, null, true);
    assert.equal(f.serie.length, ANNEES.length, id);
    assert.equal(f.statut, 'estime', id);
    assert.match(f.limites.join(' '), /estimée d’après les comptes.*2025 reprend la structure de 2024/s, id);
    assert.equal(f.prixVolume, null, id);
  }
});

// ---- différentiel visuel ----

test('classes : dégradé en 7 classes selon l’écart de croissance annuelle moyenne à la référence ; flux sans référence', () => {
  const g = grapheDeLaVue(modele, E).graphe;
  const fin = g.links.find(l => l.kind === 'fin');
  const e = pct => ({ ref: 1, ecart: pct, pct });
  const G = 0.06; // croissance de la référence sur un an
  const pt = p => G + p / 100;
  assert.equal(classeEcart(g, fin, e(pt(2)), G), 'plus-1');
  assert.equal(classeEcart(g, fin, e(pt(-2)), G), 'moins-1');
  assert.equal(classeEcart(g, fin, e(pt(4)), G), 'plus-2');
  assert.equal(classeEcart(g, fin, e(pt(-30)), G), 'moins-3');
  assert.equal(classeEcart(g, fin, e(G + SEUIL_COMME_ENSEMBLE / 2), G), 'comme');
  assert.equal(classeEcart(g, fin, e(G - SEUIL_COMME_ENSEMBLE / 2), G), 'comme');
  assert.equal(classeEcart(g, fin, e(G + SEUIL_COMME_ENSEMBLE + 1e-9), G), 'plus-1', 'au-delà du seuil');
  assert.equal(classeEcart(g, fin, e(G - SEUIL_COMME_ENSEMBLE - 1e-9), G), 'moins-1', 'au-delà du seuil');
  // total en baisse : un flux stable croît plus vite que lui
  assert.equal(classeEcart(g, fin, e(0), -0.05), 'plus-2');
  assert.equal(classeEcart(g, fin, { ref: 0, ecart: 3, pct: null }, G), 'plus-3', 'flux nouveau : le plus rapide');
  assert.equal(classeEcart(g, fin, { ref: 0, ecart: 0, pct: null }, G), 'comme');
  assert.equal(classeEcart(g, fin, e(0.1), null), 'comme', 'sans croissance du total, rien à comparer');
  assert.equal(classeEcart(g, fin, null, G), 'aval');
  // sur quatre ans, l'écart est ramené à l'année : +40 % contre +20 % fait environ 3,9 points par an
  const pa = ecartAnnuel(e(0.40), 0.20, 4);
  assert.ok(Math.abs(pa - 100 * (Math.pow(1.4, 0.25) - Math.pow(1.2, 0.25))) < 1e-9);
  assert.equal(classeEcart(g, fin, e(0.40), 0.20, 4), 'plus-2', `${pa.toFixed(2)} points par an`);
  assert.equal(classeEcart(g, fin, e(0.40), 0.20, 1), 'plus-3', 'sur un an : 20 points');
});

test('dégradé : attribution des classes aux seuils de 1, 3 et 6 points par an (borne basse incluse)', () => {
  assert.deepEqual(SEUILS_POINTS, [1, 3, 6]);
  const cas = [[0, 'comme'], [0.99, 'comme'], [-0.99, 'comme'], [1, 'plus-1'], [-1, 'moins-1'], [2.99, 'plus-1'], [3, 'plus-2'], [-3, 'moins-2'],
    [5.99, 'plus-2'], [6, 'plus-3'], [-6, 'moins-3'], [80, 'plus-3'], [-80, 'moins-3']];
  for (const [p, k] of cas) assert.equal(classeDesPoints(p), k, `${p} points par an`);
  // libellés : seuils en toutes lettres, « par an », référence nommée aux extrémités et dans le libellé complet
  const L = libellesEcart('inflation');
  assert.equal(L['plus-3'], 'Plus de 6 points par an au-dessus des prix');
  assert.equal(L['plus-2'], 'De 3 à 6 points par an au-dessus');
  assert.equal(L['moins-1'], 'De 1 à 3 points par an en dessous');
  assert.equal(L['moins-3'], 'Plus de 6 points par an en dessous des prix');
  assert.equal(L.comme, 'Comme les prix (moins de 1 point par an d’écart)');
  assert.equal(libelleClasse('plus-1', 'inflation'), 'De 1 à 3 points par an au-dessus des prix');
  assert.equal(libelleClasse('moins-2', 'total'), 'De 3 à 6 points par an en dessous de l’ensemble');
  const csbm = { type: 'total', pct: 0.1, nom: ARTICLES_PERIMETRES.csbm };
  assert.equal(libelleClasse('moins-2', csbm), 'De 3 à 6 points par an en dessous de la CSBM');
  assert.equal(libellesEcart(csbm).comme, 'Comme la CSBM (moins de 1 point par an d’écart)');
  assert.deepEqual(ORDRE_LEGENDE, ['plus-3', 'plus-2', 'plus-1', 'comme', 'moins-1', 'moins-2', 'moins-3', 'aval']);
  assert.equal(pointsEcart(7.25), '+7,3\u00a0points');
  assert.equal(pointsEcart(-0.4), '−0,4\u00a0point');
  assert.equal(pointsEcart(1.5, true), '+1,5\u00a0point par an');
});

test('différentiel : tous les flux sont colorés, sauf les écarts, et l’aval quand une année reprend la structure de l’autre', () => {
  let observes = 0, grises = 0;
  for (const e0 of [E, { ...E, perimetre: 'ondam' }, { ...E, perimetre: 'dcsi' }, { ...E, detail: { fin: true, off: true, dest: true } }, { ...E, entite: 'pharmacies', isoler: true, intermediaires: true }]) {
    const e = { ...e0, year: DERNIERE };
    const g = grapheDeLaVue(modele, e).graphe;
    // 2025 reprend la structure de 2024 : l'aval n'est comparé qu'aux autres années
    for (const [ref, gris] of [[2023, ['ecart']], [2024, ['interm', 'dest', 'ecart']]]) {
      const c = comparer(modele, g, e, ref);
      assert.equal(c.aval, ref !== 2024);
      for (const l of g.links) {
        const classe = classeDuFlux(c, g, l), ka = g.nodes[l.a].kind, kb = g.nodes[l.b].kind;
        if (gris.includes(ka) || gris.includes(kb)) { assert.equal(classe, 'aval', `${l.a}>${l.b}`); grises++; }
        else { assert.notEqual(classe, 'aval', `${l.a}>${l.b}`); assert.ok(fluxObserve(g, l, c.aval)); observes++; }
      }
    }
    const c = comparer(modele, g, e, 2023);
    const n = compterClasses(c, g);
    assert.equal(Object.values(n).reduce((a, b) => a + b, 0), g.links.length);
    assert.deepEqual(Object.keys(n).sort(), [...CLASSES, 'aval'].sort());
  }
  assert.ok(observes > 20 && grises > 20);
});

test('différentiel : la classe d’un flux suit sa croissance rapportée à celle du total de la vue', () => {
  for (const [annee, ref] of [[DERNIERE, 2021], [DERNIERE, 2023], [2023, 2022]]) {
    const e = { ...E, year: annee };
    const g = grapheDeLaVue(modele, e).graphe, c = comparer(modele, g, e, ref);
    const G = g.total / grapheDeLaVue(modele, e, ref).graphe.total - 1;
    assert.ok(Math.abs(c.total.pct - G) < 1e-9, 'croissance du total de la vue');
    const vues = new Set();
    for (const l of g.links.filter(x => fluxObserve(g, x))) {
      const x = c.liens[l.a + '>' + l.b], classe = classeDuFlux(c, g, l);
      vues.add(classe);
      if (x.pct == null) continue;
      assert.equal(classe, classeDesPoints(100 * (Math.pow(1 + x.pct, 1 / (annee - ref)) - Math.pow(1 + G, 1 / (annee - ref)))), `${l.a}>${l.b} ${ref}→${annee}`);
    }
    const sens = new Set([...vues].map(sensDe));
    assert.ok(sens.has('plus') && sens.has('moins'), `${ref}→${annee} : les deux sens présents (${[...vues]})`);
  }
});

test('couleurs d’écart : contraste d’au moins 3:1 sur le fond de chaque habillage, intensités voisines distinctes', () => {
  const FONDS = { clair: '#f4f2ec', sombre: '#10151c' };
  for (const [theme, fond] of Object.entries(FONDS)) {
    for (const classe of CLASSES) {
      // couleur vue à l'écran (trait à 72 % d'opacité sur le fond), non texte : 3:1 (WCAG 1.4.11)
      assert.ok(contraste(couleurVue(classe, theme, fond), fond) >= 3, `${theme} ${classe} : ${contraste(couleurVue(classe, theme, fond), fond).toFixed(2)}`);
    }
    // intensités voisines d'un même sens : luminances distinctes (au moins 1,3:1)
    for (const sens of ['plus', 'moins']) for (const [i, j] of [[1, 2], [2, 3]]) {
      const a = couleurVue(`${sens}-${i}`, theme, fond), b = couleurVue(`${sens}-${j}`, theme, fond);
      assert.ok(contraste(a, b) >= 1.3, `${theme} ${sens}-${i} contre ${sens}-${j} : ${contraste(a, b).toFixed(2)}`);
    }
    // intensités ordonnées : la luminance varie dans le même sens de 1 à 3 (foncé sur fond clair, profond sur fond sombre)
    const lum = h => contraste(h, '#000000');
    for (const sens of ['plus', 'moins']) {
      const [l1, l2, l3] = [1, 2, 3].map(i => lum(COULEURS[theme][`${sens}-${i}`]));
      assert.ok((l1 > l2 && l2 > l3), `${theme} ${sens} : ${[l1, l2, l3].map(x => x.toFixed(2))}`);
    }
    // extrêmes en teinte nette : rouge-orangé (rouge dominant, bleu faible) et bleu (bleu dominant)
    const rvb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
    const [r3, g3, b3] = rvb(COULEURS[theme]['plus-3']), [r4, g4, b4] = rvb(COULEURS[theme]['moins-3']);
    assert.ok(r3 > 2 * g3 && b3 < 0.5 * r3, theme + ' : rouge-orangé profond');
    assert.ok(b4 > 1.5 * r4 && b4 > g4, theme + ' : bleu profond');
    // l'aval est grisé : plus clair que tout flux coloré
    for (const classe of CLASSES) assert.ok(OPACITE.aval < OPACITE[classe]);
  }
  assert.match(legendeTexte('clair'), /plus vite.*seuils 1, 3 et 6 points par an.*moins vite.*comme l’ensemble.*non comparés grisés/);
  assert.match(legendeTexte('clair', 'inflation'), /plus vite que les prix.*moins vite.*comme les prix.*non comparés grisés/);
});

test('couleurs d’écart : variables de thème --comp-* de Sobre et Éditorial égales à la palette de repli', () => {
  const css = fs.readFileSync(path.join(RACINE, 'assets/styles.css'), 'utf8');
  const lire = sel => {
    const m = css.match(new RegExp(sel.replace(/[[\]".]/g, '\\$&') + ' \\{ (--comp-[^}]*)\\}'));
    assert.ok(m, sel);
    return Object.fromEntries([...m[1].matchAll(/--comp-([a-z0-9-]+): (#[0-9a-f]{6})/g)].map(x => [x[1], x[2]]));
  };
  assert.deepEqual(lire('.hf-root'), COULEURS.clair);
  assert.deepEqual(lire('.hf-root[data-style="editorial"]'), COULEURS.sombre);
});

test('référence nommée : l’agrégat entier (zoom compris) ou, avec un filtre, l’agrégat filtré ; adresse « reference=filtre »', () => {
  const ref = (q, inflation = 0.1) => {
    const e = { ...lireEtat(q, modele), year: DERNIERE };
    const g = grapheDeLaVue(modele, e).graphe, c = comparer(modele, g, e, 2021);
    return { e, c, noms: nomsReferences(modele, e), r: referenceComparaison(c, e.reference, inflation, nomsReferences(modele, e)) };
  };
  assert.deepEqual(Object.keys(ARTICLES_PERIMETRES).sort(), Object.keys(modele.PERIMETRES).sort(), 'un article par périmètre');
  // CSBM sans filtre : deux choix, la CSBM
  let x = ref('?comparer=2021&reference=total');
  assert.equal(x.noms.filtre, null);
  assert.equal(x.r.type, 'total'); assert.equal(x.r.nom.le, 'la CSBM');
  assert.ok(Math.abs(x.r.pct - x.c.total.pct) < 1e-12, 'vue entière : la croissance du total');
  assert.equal(ref('?perimetre=ondam&comparer=2021&reference=total').r.nom.de, 'de l’ONDAM');
  // zoom : la référence reste la CSBM entière
  x = ref('?entite=agg_med&isoler=1&comparer=2021&reference=total');
  const csbm = ref('?comparer=2021&reference=total');
  assert.equal(x.r.nom.le, 'la CSBM');
  assert.ok(Math.abs(x.r.pct - csbm.c.total.pct) < 1e-12, 'zoom : croissance de la CSBM entière');
  assert.ok(Math.abs(x.c.total.pct - x.r.pct) > 1e-4, 'différente de celle du bloc zoomé');
  // filtre unique : trois choix ; l'agrégat filtré, ses filtres en clair
  x = ref('?financeur=amc&comparer=2021&reference=filtre');
  assert.equal(x.r.type, 'filtre'); assert.equal(x.r.nom.le, 'la CSBM filtrée');
  assert.match(x.r.nom.detail, /^CSBM filtrée\u00a0: /);
  assert.ok(Math.abs(x.r.pct - x.c.total.pct) < 1e-12, 'filtre sans zoom : croissance de la vue filtrée');
  assert.ok(Math.abs(referenceComparaison(x.c, 'total', null, x.noms).pct - csbm.c.total.pct) < 1e-12, 'agrégat entier');
  // filtres multiples et zoom : l'agrégat filtré ignore le zoom
  x = ref('?financeur=amc&offreur=agg_med&comparer=2021&reference=filtre');
  assert.match(x.r.nom.detail, / · /, 'deux filtres listés');
  const z = ref('?financeur=amc&offreur=agg_med&entite=agg_med_spe&isoler=1&comparer=2021&reference=filtre');
  assert.ok(Math.abs(z.r.pct - x.r.pct) < 1e-12, 'zoom sans effet sur l’agrégat filtré');
  assert.equal(ref('?perimetre=ondam&offreur=agg_med&comparer=2021&reference=filtre').r.nom.le, 'l’ONDAM filtré');
  // retrait des filtres : retour à l'agrégat entier, dans l'adresse aussi
  x = ref('?comparer=2021&reference=filtre');
  assert.equal(x.r.type, 'total'); assert.equal(x.r.nom.le, 'la CSBM');
  assert.match(ecrireEtat(x.e, modele), /reference=total/);
  assert.match(ecrireEtat(lireEtat('?financeur=amc&comparer=2021&reference=filtre', modele), modele), /reference=filtre/);
  assert.match(ecrireEtat(lireEtat('?comparer=2021&reference=total', modele), modele), /reference=total/, 'anciennes adresses');
  assert.equal(libelleClasse('plus-3', ref('?financeur=amc&comparer=2021&reference=filtre').r), 'Plus de 6 points par an au-dessus de la CSBM filtrée');
});

test('référence de la comparaison : inflation par défaut, total de la vue sur demande (adresse « reference=total »)', () => {
  const e = { ...E, year: DERNIERE };
  const g = grapheDeLaVue(modele, e).graphe, c = comparer(modele, g, e, 2021);
  const inflation = inflationPeriode(indicesPrix(donnees), 2021, DERNIERE);
  assert.ok(inflation > 0, 'inflation de la période connue');
  assert.equal(c.n, DERNIERE - 2021, 'nombre d’années de la période');
  assert.deepEqual(referenceComparaison(c, 'inflation', inflation), { type: 'inflation', pct: inflation, nom: NOM_PRIX });
  assert.deepEqual(referenceComparaison(c, 'total', inflation), { type: 'total', pct: c.total.pct, nom: NOM_ENSEMBLE });
  assert.equal(referenceComparaison(c, 'total', inflation, { agregat: ARTICLES_PERIMETRES.ondam }).nom.le, 'l’ONDAM');
  assert.equal(referenceComparaison(c, 'inflation', null).type, 'total', 'sans indice : le total');
  // la classe suit l'écart à l'inflation
  c.reference = referenceComparaison(c, 'inflation', inflation);
  assert.equal(tauxReference(c), inflation);
  const vues = new Set();
  for (const l of g.links.filter(x => fluxObserve(g, x))) {
    const x = c.liens[l.a + '>' + l.b], classe = classeDuFlux(c, g, l);
    vues.add(classe);
    if (x.pct == null) continue;
    assert.equal(classe, classeDesPoints(ecartAnnuel(x, inflation, DERNIERE - 2021)), `${l.a}>${l.b}`);
  }
  assert.ok([...vues].some(v => sensDe(v) === 'plus') && [...vues].some(v => sensDe(v) === 'moins'), [...vues].join());
  assert.equal(libellesEcart('inflation').comme, 'Comme les prix (moins de 1 point par an d’écart)');
  assert.match(libellesEcart('total')['plus-3'], /de l’ensemble$/);
  assert.match(libellesEcart(c.reference)['plus-3'], /des prix$/);
  // adresse : la référence n'est écrite que hors défaut et pendant une comparaison
  assert.equal(lireEtat('?comparer=2021', modele).reference, 'inflation');
  assert.equal(lireEtat('?comparer=2021&reference=total', modele).reference, 'total');
  assert.match(ecrireEtat({ ...lireEtat('?comparer=2021&reference=total', modele) }, modele), /reference=total/);
  assert.doesNotMatch(ecrireEtat(lireEtat('?comparer=2021', modele), modele), /reference/);
  assert.doesNotMatch(ecrireEtat({ ...E, reference: 'total' }, modele), /reference/, 'sans comparaison, pas de référence');
});

// ---- décomposition prix et volume ----

test('prix et volume : l’extrait est celui qui a été téléchargé (empreinte SHA-256)', () => {
  const h = crypto.createHash('sha256').update(lireTexte(EXTRAIT)).digest('hex');
  assert.equal(h, '02b39564ccd843553f4a831ef1a3224b3d44c6ee47c95cb32e15519c89ef4149');
});

test('prix et volume : les données servies sont celles que l’importeur tire de l’extrait', () => {
  assert.deepEqual(donnees.consommation.volume_prix, JSON.parse(JSON.stringify(construire())));
});

test('prix et volume : décomposition égale à la source, poste par poste et année par année', () => {
  const table = lireExtrait();
  const V = donnees.consommation.volume_prix;
  assert.equal(V.postes.length, new Set(CORRESPONDANCES.map(c => c.poste)).size);
  for (const p of V.postes) {
    const s = table[p.poste];
    assert.equal(p.libelle, s.libelle, p.poste);
    for (const a of ANNEES) {
      assert.ok(Math.abs(p.valeur.par_annee[a].valeur - s.valeur[a] / 1e9) < 5e-7, `${p.poste} ${a} valeur`);
      for (const [cle, type] of [['valeur', 'tc_val'], ['volume', 'tc_vol'], ['prix', 'tc_prix']]) {
        assert.ok(Math.abs(p.croissance.par_annee[a][cle] * 100 - s[type][a]) < 1e-9, `${p.poste} ${a} ${type}`);
      }
      assert.equal(p.indices.par_annee[a].volume, s.vol_ch[a], `${p.poste} ${a} vol_ch`);
      assert.equal(p.indices.par_annee[a].prix, s.i_prix[a], `${p.poste} ${a} i_prix`);
    }
    for (const e of [p.valeur, p.croissance, p.indices]) {
      assert.equal(e.statut, 'officiel');
      assert.equal(e.source, 'drees_cns_volume_prix_2026');
      assert.ok(e.date_controle && e.reference.includes(p.poste));
    }
  }
});

test('prix et volume : la fiche reprend les taux de la source et en calcule ceux de la période', () => {
  const table = lireExtrait();
  const d = decomposition(donnees, 'pharmacies', { de: 2023, a: 2025 }, { provisoires: [2025] });
  const s = table.p31000;
  for (const r of d.parAnnee) {
    assert.ok(Math.abs(r.valeur * 100 - s.tc_val[r.annee]) < 1e-9);
    assert.ok(Math.abs(r.volume * 100 - s.tc_vol[r.annee]) < 1e-9);
    assert.ok(Math.abs(r.prix * 100 - s.tc_prix[r.annee]) < 1e-9);
  }
  assert.equal(d.parAnnee.find(r => r.annee === 2025).provisoire, true);
  const p = d.periode;
  assert.ok(Math.abs(p.volume - (s.vol_ch[2025] / s.vol_ch[2023] - 1)) < 1e-12);
  assert.ok(Math.abs(p.prix - (s.i_prix[2025] / s.i_prix[2023] - 1)) < 1e-12);
  assert.ok(Math.abs(p.valeur - (s.valeur[2025] / s.valeur[2023] - 1)) < 1e-6);
  assert.ok(Math.abs(p.volumeParAn - (Math.pow(1 + p.volume, 1 / 2) - 1)) < 1e-12);
  assert.equal(p.prov.statut, 'calcule');
  assert.equal(d.prov.statut, 'officiel');
  // valeur ≈ volume × prix, aux arrondis de la source près
  for (const id of CORRESPONDANCES.flatMap(c => c.noeuds)) {
    const q = decomposition(donnees, id, { de: 2021, a: 2025 }).periode;
    assert.ok(Math.abs((1 + q.volume) * (1 + q.prix) - (1 + q.valeur)) < 0.01, `${id} : écart de la période ${((1 + q.volume) * (1 + q.prix) - (1 + q.valeur)).toFixed(4)}`);
  }
});

test('prix et volume : le montant d’un nœud au champ identique est celui du poste, chaque année', () => {
  const V = donnees.consommation.volume_prix;
  let identiques = 0;
  for (const c of V.correspondances) {
    const poste = V.postes.find(p => p.poste === c.poste);
    for (const id of c.noeuds) {
      for (const a of ANNEES) {
        const y = modele.YEARS[a];
        // montant lu comme la fiche le lit : le nœud dans sa vue isolée (src/perspective.js)
        const n = montantEntite(modele, E, id, a);
        // « espic » est remplacé par ses membres dans certaines vues : sa décomposition ne s'affiche pas alors
        if (!n && c.champ !== 'identique') continue;
        const montant = n.valeur;
        const publie = poste.valeur.par_annee[a].valeur;
        if (c.champ === 'identique') { assert.ok(Math.abs(montant - publie) < 2e-6, `${id} ${a} : ${montant} contre ${publie}`); identiques++; }
        else assert.ok(montant <= publie + 2e-6, `${id} ${a} : le nœud ne dépasse pas le poste`);
      }
    }
    if (c.champ !== 'identique') assert.match(c.champ, /poste de la DREES/);
  }
  assert.ok(identiques > 40);
});

test('prix et volume : rien n’est estimé là où la DREES ne le publie pas', () => {
  const V = donnees.consommation.volume_prix;
  const publies = new Set(V.correspondances.flatMap(c => c.noeuds));
  // nœuds sans poste publié : composites (médecins spécialistes, autres auxiliaires, dentistes), exercice coordonné, regroupements, aval, financeurs
  for (const id of ['ms', 'autres_ps', 'dentistes', 'msp', 'cpts', 'cds_infirmiers', 'agg_med', 'agg_paramed', 'agg_biens', 'agg_exercice_coordonne', 'secu', 'amc', 'agg_salaires', 'grossistes', 'perimetre.ondam', 'perimetre.dcsi']) {
    assert.equal(publies.has(id), false, id);
    assert.equal(posteDuNoeud(donnees, id), null, id);
    assert.equal(decomposition(donnees, id, { de: 2023, a: 2025 }), null, id);
  }
  // un nœud d'aval ne figure dans aucune correspondance
  const g = grapheDeLaVue(modele, { ...E, intermediaires: true, isoler: true, entite: 'pharmacies' }).graphe;
  for (const n of Object.values(g.nodes)) if (['dest', 'interm', 'ecart'].includes(n.kind)) assert.equal(posteDuNoeud(donnees, n.id), null, n.id);
  // les médicaments au minimum
  assert.equal(posteDuNoeud(donnees, 'pharmacies').poste.poste, 'p31000');
  assert.equal(posteDuNoeud(donnees, 'agg_pharma').poste.poste, 'p31000');
  // chaque poste retenu est un poste de la nomenclature du jeu DREES (extrait)
  for (const p of V.postes) assert.ok(lireExtrait()[p.poste], p.poste);
});

test('prix et volume : un nœud dont le champ diffère le dit, avec les deux montants', () => {
  const mg = decomposition(donnees, 'mg', { de: 2023, a: DERNIERE }, { annee: DERNIERE, valeurNoeud: 11.3138 });
  assert.match(mg.champ, /centres de santé/);
  assert.equal(mg.montants.annee, DERNIERE);
  assert.ok(mg.montants.poste > mg.montants.noeud);
  assert.equal(decomposition(donnees, 'pharmacies', { de: 2023, a: DERNIERE }, { annee: DERNIERE, valeurNoeud: 34 }).champ, null);
  assert.match(decomposition(donnees, 'chu_chr', { de: 2023, a: DERNIERE }).champ, /hôpitaux publics et ceux des ESPIC/);
});

test('registre : la source du partage volume/prix est consultée à la date de contrôle des valeurs', () => {
  const s = donnees.sources.sources.drees_cns_volume_prix_2026;
  const v = donnees.consommation.volume_prix.postes[0].croissance;
  assert.ok(s.consultations.includes(v.date_controle));
  assert.equal(s.date_consultation, s.consultations.at(-1));
});

// ---- dans le navigateur ----

// fiche ouverte sur son onglet « Évolution » (version 0.71.0), s'il existe
async function fiche(page, env, requete) {
  await page.goto(env.adresse + requete);
  await page.locator('#hf-fiche-titre').waitFor();
  const o = page.locator('.hf-panneau [data-onglet="evolution"]');
  if (await o.count()) await o.click();
  await dessinAJour(page);
}

test('fiche dans le navigateur : sparkline, taux annuel moyen à 2023 par défaut, période réglable et partagée', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    await fiche(page, env, '?entite=pharmacies');
    const serie = evolution(modele, E, 'pharmacies').serie;
    // sparkline : série complète, dernière année provisoire distinguée, statut dans le nom accessible
    const courbe = page.locator('[data-ratio="evolution"] .hf-courbe');
    // points de la série (les points du repère d'inflation, version 0.64.0, sont dans leur groupe)
    assert.equal(await courbe.locator(':scope > circle').count(), serie.length);
    assert.equal(await courbe.locator('.hf-courbe-provisoire').count(), 1);
    assert.match(await courbe.getAttribute('aria-label'), /\(provisoire\).*statut : (officiel|calculé|estimation)/);
    assert.match(await page.locator('[data-ratio="evolution"]').textContent(), /Évolution 2021-2025/);
    // taux annuel moyen par défaut : 2023 à la dernière année
    const periode = page.locator('.hf-croissance');
    assert.equal(await periode.locator('select[data-borne="de"]').inputValue(), '2023');
    assert.equal(await periode.locator('select[data-borne="a"]').inputValue(), String(DERNIERE));
    const attendu = croissance(serie, { de: 2023, a: DERNIERE });
    const tcam = s => (s.tcam > 0 ? '+' : s.tcam < 0 ? '−' : '') + Math.abs(100 * s.tcam).toFixed(1).replace('.', ',') + ' %';
    assert.equal((await periode.locator('[data-tcam]').textContent()).replace(/\s*par an$/, ''), tcam(attendu));
    assert.match(await periode.textContent(), /Euros courants.*édition 2026.*provisoire/s);
    assert.match(await periode.textContent(), /Calculé/i);
    // période réglée : le taux est recalculé, l'adresse la porte
    await periode.locator('select[data-borne="de"]').selectOption('2021');
    const long = croissance(serie, { de: 2021, a: DERNIERE });
    assert.equal((await periode.locator('[data-tcam]').textContent()).replace(/\s*par an$/, ''), tcam(long));
    assert.equal(new URL(page.url()).searchParams.get('periode'), `2021-${DERNIERE}`);
    assert.match(await periode.textContent(), /crise sanitaire/);
    // la décomposition suit la période
    assert.match(await page.locator('.hf-prix-volume [data-periode] th').textContent(), new RegExp(`2021-${DERNIERE}`));
    // borne de fin ramenée au-dessus du début
    await periode.locator('select[data-borne="de"]').selectOption('2024');
    assert.equal(await periode.locator('select[data-borne="a"]').inputValue(), String(DERNIERE));
    // lien partagé : la période est restaurée
    await fiche(page, env, '?entite=pharmacies&periode=2022-2024');
    await page.locator('.hf-croissance').waitFor();
    assert.equal(await page.locator('.hf-croissance select[data-borne="de"]').inputValue(), '2022');
    assert.equal(await page.locator('.hf-croissance select[data-borne="a"]').inputValue(), '2024');
    assert.deepEqual(journal.erreurs, []);
  } finally { await env.fermer(); }
});

test('fiche dans le navigateur : décomposition prix et volume égale à la source, absente où elle n’est pas publiée', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    await fiche(page, env, '?entite=pharmacies');
    const table = lireExtrait().p31000;
    const bloc = page.locator('.hf-prix-volume');
    assert.match(await bloc.textContent(), /Médicaments en ambulatoire/);

    for (const a of ANNEES) {
      const cellules = await bloc.locator(`tr[data-annee="${a}"] td`).allTextContents();
      assert.deepEqual(cellules, [table.tc_val[a], table.tc_vol[a], table.tc_prix[a]].map(v => pctEcart(Math.round(v * 100) / 1e4 + Math.sign(v) * 1e-9)), `année ${a}`);
    }
    assert.match(await bloc.textContent(), /Partage volume\/prix/);
    assert.ok(await bloc.locator('a[href*="comptes_de_la_sante_partage_volume_prix"]').count());
    // champ différent : mention des deux montants
    await fiche(page, env, '?entite=mg');
    assert.match(await page.locator('.hf-prix-volume .hf-ecart-champ').textContent(), /Champ du poste.*centres de santé.*pour le poste.*pour ce bloc/s);
    // pas de poste publié : croissance sans décomposition
    for (const id of ['ms', 'secu', 'agg_paramed']) {
      await fiche(page, env, '?entite=' + id);
      assert.equal(await page.locator('.hf-croissance').count(), 1, id);
      assert.equal(await page.locator('.hf-prix-volume').count(), 0, id);
    }
    assert.deepEqual(journal.erreurs, []);
  } finally { await env.fermer(); }
});

test('aval dans le navigateur : courbe et croissance « Estimé », sans prix-volume ; aucune vignette au survol', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    for (const requete of ['?entite=agg_salaires', '?entite=agg_charges', '?entite=pharmacies&isoler=1&intermediaires=1&selection=grossistes', '?perimetre=professions&destination=met_infirmiers']) {
      await fiche(page, env, requete);
      await page.locator('.hf-panneau [data-onglet="evolution"]').click();
      const p = page.locator('[data-onglet-panneau="evolution"]');
      assert.equal(await p.locator('.hf-croissance').count(), 1, requete);
      assert.ok(await p.locator('.hf-courbe .hf-courbe-provisoire').count(), `${requete} : dernière année en pointillés`);
      assert.match(await p.textContent(), /Estimé.*2025 reprend la structure de 2024/s, requete);
      assert.equal(await p.locator('.hf-prix-volume').count(), 0, requete);
    }
    // version 0.74.1 : aucune vignette au survol d'un bloc (ni nom, ni montant, ni courbe) ; la fiche porte la série
    await page.goto(env.adresse + '?detail=off'); await page.waitForSelector('[data-noeud]'); await dessinAJour(page); // cran des dix blocs (version 0.80.0)
    for (const id of ['secu', 'agg_pharma', 'agg_salaires']) {
      await page.locator(`[data-noeud="${id}"]`).hover();
      await page.waitForTimeout(150);
      assert.equal(await page.locator('.hf-infobulle, .hf-diagramme .hf-courbe, [data-evolution-survol]').count(), 0, id);
      await page.mouse.move(2, 2);
    }
    assert.deepEqual(journal.erreurs, []);
  } finally { await env.fermer(); }
});

test('comparaison dans le navigateur : flux colorés selon l’écart, légende et mention ; aval grisé entre 2024 et 2025', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const style of ['sobre', 'editorial']) {
      const { page, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
      // au cran des dix blocs (version 0.80.0) : les écarts extrêmes y sont visibles
      await page.goto(env.adresse + `?annee=${DERNIERE}&comparer=2021&style=${style}&detail=off`);
      await page.waitForSelector('.hf-comparaison'); await dessinAJour(page);
      const theme = style === 'editorial' ? 'sombre' : 'clair', CLASSES_LEGENDE = ORDRE_LEGENDE.filter(k => k !== 'aval');
      // légende : sept classes, seuils en toutes lettres (aval comparé depuis la version 0.93)
      const legende = page.locator('.hf-comparaison .hf-legende-ecart li[data-classe]');
      assert.deepEqual(await legende.evaluateAll(l => l.map(x => x.dataset.classe)), CLASSES_LEGENDE);
      assert.match(await legende.first().textContent(), /^Plus de 6 points par an au-dessus des prix$/);
      // échelle horizontale : sept cases jointives du bleu profond au rouge-orangé profond, seuils sous les jonctions
      const echelle = page.locator('.hf-comparaison .hf-echelle-ecart');
      const cases = await echelle.locator('.hf-echelle-case').evaluateAll(l => l.map(x => [x.dataset.case, getComputedStyle(x).backgroundColor]));
      assert.deepEqual(cases.map(x => x[0]), ['moins-3', 'moins-2', 'moins-1', 'comme', 'plus-1', 'plus-2', 'plus-3']);
      assert.deepEqual(await echelle.locator('.hf-echelle-seuils span').allTextContents(), ['−6', '−3', '−1', '+1', '+3', '+6']);
      assert.equal(await echelle.locator('.hf-echelle-unite').textContent(), 'points par an');
      assert.equal(await echelle.locator('.hf-echelle-bout.gauche').textContent(), 'Moins vite que les prix');
      assert.equal(await echelle.locator('.hf-echelle-aval').count(), 0);
      const bx = await echelle.locator('.hf-echelle-case').evaluateAll(l => l.map(x => x.getBoundingClientRect()).map(r => [r.left, r.right]));
      for (let i = 1; i < bx.length; i++) assert.ok(Math.abs(bx[i][0] - bx[i - 1][1]) < 0.6, 'cases jointives');
      // pastilles de la légende : couleurs du thème (variables --comp-*)
      const hex0 = rvb => '#' + rvb.match(/\d+/g).slice(0, 3).map(v => (+v).toString(16).padStart(2, '0')).join('');
      assert.deepEqual(cases.map(x => hex0(x[1])), cases.map(x => COULEURS[theme][x[0]]));
      const pastilles = await legende.evaluateAll(l => l.map(x => getComputedStyle(x.querySelector('.hf-trait-ecart')).backgroundColor));
      assert.match(await page.locator('.hf-comparaison').textContent(), /son évolution se lit avec réserve\. 2025 reprend la structure de 2024/);
      // couleurs des flux dessinés : celles de la classe de chaque flux
      const e = { ...E, year: DERNIERE, detail: { fin: false, off: true, dest: false } };
      const g = grapheDeLaVue(modele, e).graphe, c = comparer(modele, g, e, 2021);
      c.reference = referenceComparaison(c, 'inflation', inflationPeriode(indicesPrix(donnees), 2021, DERNIERE));
      const attendus = new Set(g.links.map(l => COULEURS[theme][classeDuFlux(c, g, l)].toLowerCase()));
      const traits = await page.$$eval('.hf-diagramme svg > g > g[aria-hidden] > path', ps => ps.map(p => ({ c: getComputedStyle(p).stroke, o: +p.getAttribute('stroke-opacity') })));
      const hex = rvb => '#' + rvb.match(/\d+/g).slice(0, 3).map(v => (+v).toString(16).padStart(2, '0')).join('');
      assert.deepEqual(pastilles.map(hex), CLASSES_LEGENDE.map(k => COULEURS[theme][k]));
      const vus = new Set(traits.map(x => hex(x.c)));
      for (const v of vus) assert.ok(attendus.has(v), `couleur inattendue ${v}`);
      assert.ok(vus.has(COULEURS[theme]['plus-3']) && vus.has(COULEURS[theme]['moins-3']) && !vus.has(COULEURS[theme].aval), 'extrêmes présents, rien de grisé');
      // nom accessible d'un bloc : croissance, classe et écart en points (version 0.74.1 : plus de vignette au survol)
      const nom = await page.locator('[data-noeud="secu"]').getAttribute('aria-label');
      assert.match(nom, /croissance depuis 2021 .*point.* par an.*sur la période/, nom);
      // tableau des flux : la croissance comparée au total en toutes lettres, pas seulement en couleur
      await vueTableau(page);
      await page.locator('#hf-tableau-vue').waitFor();
      const sens = await page.locator('.hf-tableau td[data-sens]').evaluateAll(l => [...new Set(l.map(x => x.dataset.sens))]);
      assert.ok(sens.some(x => /^plus-/.test(x)) && sens.some(x => /^moins-/.test(x)) && !sens.includes('aval'), sens.join());
      assert.match(await page.locator('.hf-tableau td[data-sens="plus-3"]').first().textContent(), /^Plus de 6 points par an au-dessus des prix \((nouveau|\+\d+,\d\u00a0points? par an, [+−]?\d+,\d\u00a0points? sur la période)\)$/);
      await page.keyboard.press('Escape');
      // bascule de la référence : le total de la vue, écrit dans l'adresse ; légende adaptée
      await page.locator('.hf-ref-choix[data-reference="total"]').click();
      await page.waitForFunction(() => /reference=total/.test(location.search));
      assert.equal(await page.locator('.hf-ref-choix[data-reference="total"]').getAttribute('aria-pressed'), 'true');
      assert.match(await page.locator('.hf-ref-choix[data-reference="total"]').textContent(), /^la CSBM \(/);
      assert.match(await page.locator('.hf-comparaison .hf-legende-ecart').textContent(), /au-dessus de la CSBM/);
      assert.equal(await page.locator('.hf-comparaison .hf-echelle-bout.gauche').textContent(), 'Moins vite que la CSBM');
      // 2025 comparée à 2024, dont elle reprend la structure : aval estompé, dit dans la légende et la mention
      await page.goto(env.adresse + `?annee=${DERNIERE}&comparer=2024&style=${style}`);
      await page.waitForSelector('.hf-comparaison'); await dessinAJour(page);
      assert.match(await page.locator('.hf-comparaison .hf-echelle-aval').textContent(), /Non comparé/);
      assert.match(await page.locator('.hf-comparaison').textContent(), /flux grisés\) : 2025 reprend la structure de 2024/);
      assert.ok((await page.$$eval('.hf-diagramme svg > g > g[aria-hidden] > path', ps => ps.map(p => +p.getAttribute('stroke-opacity')))).includes(OPACITE.aval), 'aval estompé');
      // zoom : la référence reste l'agrégat entier, deux choix
      await page.goto(env.adresse + `?annee=${DERNIERE}&comparer=2021&reference=total&entite=agg_med&isoler=1&style=${style}`);
      await page.waitForSelector('.hf-comparaison');
      assert.match(await page.locator('.hf-ref-choix[data-reference="total"]').textContent(), /^la CSBM \(/);
      assert.equal(await page.locator('.hf-ref-choix').count(), 2);
      assert.equal(await page.locator('.hf-comparaison .hf-echelle-bout.gauche').textContent(), 'Moins vite que la CSBM');
      await page.goto(env.adresse + `?annee=${DERNIERE}&comparer=2021&reference=total&perimetre=ondam&style=${style}`);
      await page.waitForSelector('.hf-comparaison');
      assert.match(await page.locator('.hf-ref-choix[data-reference="total"]').textContent(), /^l’ONDAM \(/);
      // filtres : trois choix, l'agrégat filtré nomme ses filtres ; retrait des filtres : retour à l'agrégat
      await page.goto(env.adresse + `?annee=${DERNIERE}&comparer=2021&reference=filtre&financeur=amc&offreur=agg_med&style=${style}`);
      await page.waitForSelector('.hf-comparaison');
      assert.equal(await page.locator('.hf-ref-choix').count(), 3);
      const f = page.locator('.hf-ref-choix[data-reference="filtre"]');
      assert.match(await f.textContent(), /^la CSBM filtrée \(/);
      assert.equal(await f.getAttribute('aria-pressed'), 'true');
      assert.match(await f.getAttribute('aria-label'), /^CSBM filtrée\u00a0: .+ · .+ \(/);
      assert.equal(await page.locator('.hf-comparaison .hf-echelle-bout.gauche').textContent(), 'Moins vite que la CSBM filtrée');
      await page.goto(env.adresse + `?annee=${DERNIERE}&comparer=2021&reference=filtre&style=${style}`);
      await page.waitForSelector('.hf-comparaison');
      assert.equal(await page.locator('.hf-ref-choix[data-reference="total"]').getAttribute('aria-pressed'), 'true');
      await page.waitForFunction(() => /reference=total/.test(location.search));
      // menu « Couleur des flux » : « Comparaison »
      assert.match(await page.locator('[data-filtre="flux"] .hf-filtre-valeur').textContent(), /Comparaison/);
      // sans comparaison : plus de légende
      await page.goto(env.adresse + `?annee=${DERNIERE}&style=${style}`);
      await page.waitForSelector('[data-noeud]');
      assert.equal(await page.locator('.hf-legende-ecart').count(), 0);
      assert.deepEqual(journal.erreurs, []);
      await page.context().close();
    }
  } finally { await env.fermer(); }
});

// ---- accessibilité (axe-core, WCAG 2.1 AA) ----

const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');
async function axe(page) {
  await page.addScriptTag({ path: AXE });
  return page.evaluate(async () => {
    const res = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] });
    return res.violations.map(v => `${v.id} (${v.impact}) : ${v.help} — ${v.nodes.slice(0, 4).map(n => n.target.join(' ')).join(' | ')}`);
  });
}

test('accessibilité : comparaison colorée, fiche avec taux et décomposition, survol, dans les deux styles', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const style of ['sobre', 'editorial']) {
      const { page } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
      await page.goto(env.adresse + `?annee=${DERNIERE}&comparer=2021&style=${style}&detail=off`);
      await page.waitForSelector('.hf-comparaison'); await dessinAJour(page);
      await page.mouse.move(2, 2); await page.waitForTimeout(300);
      assert.deepEqual(await axe(page), [], `${style} : comparaison`);
      // survol d'un bloc (sans vignette, version 0.74.1)
      await page.locator('[data-noeud="agg_pharma"]').hover();
      await page.waitForTimeout(300);
      assert.deepEqual(await axe(page), [], `${style} : survol`);
      await page.mouse.move(2, 2);
      // fiche : taux, limites et tableau prix-volume
      await page.goto(env.adresse + `?entite=pharmacies&periode=2022-${DERNIERE}&style=${style}`);
      await onglet(page, 'evolution');
      await page.locator('.hf-prix-volume').waitFor(); await dessinAJour(page);
      await page.waitForTimeout(300);
      assert.deepEqual(await axe(page), [], `${style} : fiche`);
      await page.context().close();
    }
  } finally { await env.fermer(); }
});
