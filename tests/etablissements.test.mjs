// Établissements de santé : le périmètre « Établissements » (versions 0.78.0
// et 0.79.0) est supprimé en version 0.80.0 (doublon du zoom sur la famille
// « Établissements de santé ») ; sa fenêtre « i » devient celle d'un
// indicateur clé du bandeau : nombre d'établissements de la SAE par catégorie
// et territoire (données, cohérence, carte, courbe, tableau, navigateur).

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chargerTout, RACINE } from './aides.mjs';
import { SAUT, demarrer, ouvrir } from './navigateur.mjs';
import { donneesEtablissements, messageEtablissements, choixEtablissements } from '../src/carte.js';
import { FAMILLES } from '../src/etablissements.js';

const { modele } = await chargerTout();
const carte = JSON.parse(fs.readFileSync(path.join(RACINE, 'data/carte.json'), 'utf8'));
const proche = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;

test('ancien périmètre supprimé (version 0.80.0) : la famille « Établissements de santé » réunit les trois blocs hospitaliers', () => {
  assert.equal(modele.PERIMETRES.etablissements, undefined);
  assert.deepEqual([...FAMILLES].sort(), [...modele.FAMILLES_OFFREURS.familles.find(f => f.id === 'fam_etablissements').blocs].sort());
  for (const y of Object.keys(modele.YEARS)) assert.equal(modele.YEARS[y].etablissements, undefined, `${y} : plus de total de vue`);
});

test('données de la fenêtre « i » : nombre d’établissements par catégorie, cohérent entre niveaux', () => {
  const E = carte.etablissements;
  assert.deepEqual(E.annees, ['2021', '2022', '2023', '2024', '2025']);
  assert.equal(E.a_valider, undefined, 'validé par l’auteur (tri de la relecture, 0.81)');
  // séries par feuille ; catégories regroupées sommées (src/carte.js)
  const F = Object.keys(E.statut_des_feuilles);
  assert.deepEqual(F, ['chu_chr', 'ch', 'clcc', 'pnl_tarifs_publics_autres', 'pnl_tarifs_prives', 'lucratif']);
  const N1 = (f, niv, a) => E.indicateurs[f][niv].par_annee[a];
  const N = (cat, niv, a) => { const o = {}; for (const f of E.feuilles[cat]) for (const [k, v] of Object.entries(N1(f, niv, a))) o[k] = (o[k] || 0) + v; return o; };
  const somme = o => Object.values(o).reduce((t, v) => t + v, 0);
  for (const a of E.annees) {
    const fr = N('ensemble', 'france', a).FR;
    assert.ok(fr > 3500 && fr < 4500, `${a} : ${fr}`);
    // catégories = blocs du diagramme (secteur de financement) : publics, non lucratifs aux tarifs publics, privés aux tarifs privés
    assert.equal(N('public', 'france', a).FR + N('pnl_tarifs_publics', 'france', a).FR + N('tarifs_prives', 'france', a).FR, fr);
    assert.equal(N('pnl_tarifs_publics', 'france', a).FR, N1('clcc', 'france', a).FR + N1('pnl_tarifs_publics_autres', 'france', a).FR);
    // statuts juridiques : même total
    const st = s => F.filter(f => E.statut_des_feuilles[f] === s).reduce((t, f) => t + N1(f, 'france', a).FR, 0);
    assert.equal(st('public') + st('prive_non_lucratif') + st('prive_lucratif'), fr);
    // départements = régions ; France entière = départements + Saint-Pierre-et-Miquelon (au plus quelques unités)
    assert.equal(somme(N('ensemble', 'departements', a)), somme(N('ensemble', 'regions', a)));
    assert.ok(fr - somme(N('ensemble', 'departements', a)) >= 0 && fr - somme(N('ensemble', 'departements', a)) <= 3);
    assert.equal(Object.keys(N('ensemble', 'departements', a)).length, 101);
  }
  // 2024 : chiffres de l'étude sur le statut juridique (non lucratifs ex-DG 607, non lucratifs hors ex-DG 654)
  assert.equal(N('pnl_tarifs_publics', 'france', '2024').FR, 607);
  assert.equal(N1('pnl_tarifs_prives', 'france', '2024').FR, 654);
  // conforme à l'extrait de la SAE
  const lignes = fs.readFileSync(path.join(RACINE, 'sources/drees-sae/sae-etablissements-departements-2021-2025.csv'), 'utf8').trim().split('\n').slice(1).map(l => l.split(';'));
  const paris = lignes.filter(l => l[0] === '2025' && l[1] === '75' && ['chu_chr', 'ch'].includes(l[2])).reduce((t, l) => t + +l[3], 0);
  assert.equal(N('public', 'departements', '2025')['75'], paris);
  const cl = lignes.filter(l => l[0] === '2023' && l[2] === 'clcc').reduce((t, l) => t + +l[3], 0);
  assert.equal(N('clcc', 'france', '2023').FR, cl);
});

test('vues liées : choix, cercles, densité, courbe depuis zéro, tableau catégories × années, message', () => {
  const c = choixEtablissements(carte, { categorie: 'x', indicateur: 'y', niveau: 'z' }, 2024);
  assert.deepEqual([c.categorie, c.indicateur, c.niveau, c.fin, c.debut], ['ensemble', 'nombre', 'departements', 2024, 2021]);
  const d = donneesEtablissements(carte, {}, 2025);
  assert.equal(d.echelle.type, 'cercles');
  // filtre « Statut juridique » : privé non lucratif, réparti entre tarifs publics et tarifs privés
  const pnl = donneesEtablissements(carte, { statut: 'prive_non_lucratif' }, 2024);
  assert.equal(pnl.tableau.lignes.find(l => l.id === 'public').valeurs.at(-1), '0');
  assert.match(messageEtablissements(pnl), /\(statut privé non lucratif\)/);
  assert.ok(d.territoires.every(t => t.parts && t.parts.length === 3));
  assert.ok(d.territoires.filter(t => t.valeur != null).every(t => t.parts.reduce((s, p) => s + p.valeur, 0) === t.valeur), 'secteurs = total');
  assert.equal(d.tableau.lignes.length, 8);
  assert.deepEqual(d.tableau.annees.map(a => a.annee), [2021, 2022, 2023, 2024, 2025]);
  assert.ok(d.courbeDepuisZero);
  assert.match(messageEtablissements(d), /^Tous les établissements, fin 2025 : de .+ \(.+\) à .+ \(.+\) établissements, .+ en France entière$/);
  // lits et places pour 1 000 habitants (décision de l'auteur) : dégradé continu, population au 1er janvier N+1
  const dd = donneesEtablissements(carte, { indicateur: 'densite', categorie: 'tarifs_prives', niveau: 'regions', territoire: '11' }, 2025);
  assert.equal(dd.echelle.type, 'sequentiel');
  assert.ok(dd.france > 0.5 && dd.france < 3.5, `privés aux tarifs privés, lits et places pour 1 000 habitants : ${dd.france}`);
  assert.equal(dd.nomTerritoire, 'Île-de-France');
  assert.equal(dd.courbe.territoire.points.length, 5);
  assert.doesNotMatch(messageEtablissements(dd), /NaN|undefined|null/);
});

test('navigateur : case « Établissements », vue, fenêtre « i » (carte, courbe, tableau), à 1440 et 390 px', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');
  try {
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      await t.test(`${w} px`, async () => {
        const { page, journal, contexte } = await ouvrir(env, { viewport: { width: w, height: h }, volet: 'replie', reducedMotion: 'reduce' });
        // case « Établissements » (version 0.80.0, indicateur clé) : elle ouvre la fenêtre, la vue reste la CSBM
        await page.goto(env.adresse + '?annee=2025');
        await page.waitForSelector('[data-noeud]');
        const avant = await page.locator('[data-noeud]').evaluateAll(l => l.map(n => n.dataset.noeud).join());
        await page.locator('.hf-famille.indicateurs .hf-indicateur', { hasText: 'Établissements' }).click();
        await page.waitForFunction(() => new URLSearchParams(location.search).get('panneau') === 'info-etablissements');
        const m = await page.evaluate(() => ({
          debord: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          perimetre: new URLSearchParams(location.search).get('perimetre'),
        }));
        assert.equal(m.debord, 0);
        assert.equal(m.perimetre, null);
        assert.equal(await page.locator('[data-noeud]').evaluateAll(l => l.map(n => n.dataset.noeud).join()), avant, 'diagramme inchangé');
        // ancien lien du périmètre : vue CSBM, fenêtre ouverte sur la rubrique demandée
        await page.goto(env.adresse + '?perimetre=etablissements&annee=2025&panneau=info-etablissements&rubrique=capacites');
        await page.waitForSelector('.hf-carte-etab svg path');
        const e = await page.evaluate(() => ({
          debord: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          titre: document.querySelector('.hf-carte-etab figcaption').textContent,
          cercles: document.querySelectorAll('.hf-carte-etab .hf-carte-cercles > g').length,
          lignes: document.querySelectorAll('.hf-etab-table tbody tr').length,
          onglet: document.querySelector('[role="tab"][aria-selected="true"]').textContent,
        }));
        assert.equal(e.debord, 0);
        assert.match(e.titre, /^Tous les établissements, fin 2025/);
        assert.ok(e.cercles >= 100, `${e.cercles} cercles`);
        assert.equal(e.lignes, 8);
        assert.equal(e.onglet.trim(), 'Établissements');
        await page.locator('[data-etab-choix="categorie"]').selectOption('clcc');
        await page.locator('[data-etab-indicateur="capacites"]').click();
        await page.locator('[data-etab-choix="activite"]').selectOption('mco');
        assert.ok(await page.locator('[data-etab-capacites]').isVisible(), 'variables des lits et places');
        await page.locator('[data-etab-indicateur="densite"]').click();
        await page.locator('.hf-carte-etab .hf-carte-territoires path[data-territoire="69"]').click();
        assert.equal(await page.locator('.hf-carte-etab .hf-carte-territoire strong').textContent(), 'Rhône');
        assert.match(await page.locator('.hf-carte-etab figcaption').textContent(), /^Centres de lutte contre le cancer \(MCO\), fin 2025 : .+ lits et places pour 1 000 habitants/);
        if (w === 1440) {
          await page.addScriptTag({ path: AXE });
          const fautes = await page.evaluate(async () => (await window.axe.run(document.querySelector('.hf-carte-etab'), { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] }, resultTypes: ['violations'] })).violations.map(v => v.id));
          assert.deepEqual(fautes, []);
        }
        assert.deepEqual(journal.erreurs, []);
        await contexte.close();
      });
    }
  } finally { await env.fermer(); }
});

test('lits et places : variables de la SAE par activité, cohérence avec l’extrait, agrégats, cercles et densité', () => {
  const E = carte.etablissements, K = E.capacites;
  assert.deepEqual(K.activites.map(a => a.id), ['mco', 'smr', 'psy', 'usld']);
  assert.ok(K.activites.every(a => a.variables && a.variables.table && a.variables.lits));
  const lignes = fs.readFileSync(path.join(RACINE, 'sources/drees-sae/sae-lits-places-departements-2021-2025.csv'), 'utf8').trim().split('\n').slice(1).map(l => l.split(';'));
  const somme = f => lignes.filter(f).reduce((t, l) => t + +l[5], 0);
  for (const a of ['2021', '2025']) {
    const d = donneesEtablissements(carte, { indicateur: 'capacites', fin: +a, debut: 2021 }, +a);
    assert.equal(d.france, somme(l => l[0] === a), `${a} : France entière`);
    assert.ok(d.france > 400000 && d.france < 520000, `${a} : ${d.france} lits et places`);
    const psy = donneesEtablissements(carte, { indicateur: 'capacites', activite: 'psy', categorie: 'public', fin: +a, debut: 2021 }, +a);
    assert.equal(psy.france, somme(l => l[0] === a && l[3] === 'psy' && ['chu_chr', 'ch'].includes(l[2])), `${a} : psychiatrie publique`);
    // régions = somme de leurs départements ; secteurs = total
    const r = donneesEtablissements(carte, { indicateur: 'capacites', niveau: 'regions', fin: +a, debut: 2021 }, +a);
    const dep = donneesEtablissements(carte, { indicateur: 'capacites', fin: +a, debut: 2021 }, +a);
    assert.equal(r.territoires.reduce((t, x) => t + x.valeur, 0), dep.territoires.reduce((t, x) => t + x.valeur, 0));
    assert.ok(dep.territoires.every(t => t.parts.reduce((s, p) => s + p.valeur, 0) === t.valeur && t.lits + t.places === t.valeur));
  }
  const usld = donneesEtablissements(carte, { indicateur: 'capacites', activite: 'usld' }, 2025);
  assert.ok(usld.territoires.every(t => t.places === 0), 'USLD : pas de places');
  const c = donneesEtablissements(carte, { indicateur: 'capacites' }, 2025);
  assert.equal(c.echelle.type, 'cercles');
  assert.match(messageEtablissements(c), /^Tous les établissements \(toutes activités\), fin 2025 : de .+ lits et places, .+ en France entière$/);
  const dn = donneesEtablissements(carte, { indicateur: 'densite', activite: 'mco' }, 2025);
  assert.ok(dn.france > 2 && dn.france < 5, `MCO pour 1 000 habitants : ${dn.france}`);
  assert.match(messageEtablissements(dn), /\(MCO\), fin 2025 : .+ lits et places pour 1 000 habitants/);
});

// Version 0.83 (lot 2) : statut « Tous » visible, courbes des catégories, « Détailler par » type ou activité.
test('« Détailler par » : type ou activité, bascule quand un filtre est posé, absent pour le nombre d’établissements', () => {
  const carte = JSON.parse(fs.readFileSync(path.join(RACINE, 'data/carte.json'), 'utf8'));
  const d = ch => donneesEtablissements(carte, ch, 2024);
  const cas = [
    [{}, 'type', false], [{ indicateur: 'capacites' }, 'type', true], [{ indicateur: 'capacites', detail: 'activite' }, 'activite', true],
    [{ indicateur: 'densite', detail: 'activite' }, 'activite', true], [{ indicateur: 'capacites', categorie: 'public' }, 'activite', false],
    [{ indicateur: 'capacites', activite: 'mco', detail: 'activite' }, 'type', false], [{ indicateur: 'capacites', activite: 'mco', categorie: 'ch' }, null, false],
    [{ categorie: 'public' }, null, false],
  ];
  for (const [ch, attendu, libre] of cas) {
    const x = d(ch);
    assert.equal(x.detailEffectif, attendu, JSON.stringify(ch)); assert.equal(x.detailLibre, libre, JSON.stringify(ch));
  }
  // camemberts par activité : la somme des parts fait le total des lits et places
  const act = d({ indicateur: 'capacites', detail: 'activite' });
  for (const t of act.territoires.filter(x => x.valeur)) assert.equal(t.parts.reduce((s, p) => s + p.valeur, 0), t.valeur, t.nom);
  assert.deepEqual(act.territoires[0].parts.map(p => p.libelle), ['MCO', 'SMR', 'Psychiatrie', 'USLD']);
  // courbes : une par catégorie (ou activité), du territoire choisi
  const dens = d({ indicateur: 'densite', territoire: '75' });
  assert.deepEqual(dens.courbe.sous.map(s => s.id), ['public', 'pnl_tarifs_publics', 'tarifs_prives']);
  assert.equal(dens.territoires[0].parts, null, 'densité : dégradé, pas de camembert');
  // le statut juridique choisi ne se confond plus avec le statut de la donnée
  assert.equal(d({}).statutJuridique, 'tous');
  assert.equal(d({ statut: 'public' }).statutJuridique, 'public');
});

test('teintes des activités : contraste d’au moins 3:1 avec le fond de la carte, dans chaque habillage', () => {
  const css = fs.readFileSync(path.join(RACINE, 'assets/styles.css'), 'utf8');
  const lin = c => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const L = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); };
  const ratio = (a, b) => { const [x, y] = [L(a), L(b)].sort((p, q) => p - q); return (y + 0.05) / (x + 0.05); };
  const vars = sel => { const m = css.match(new RegExp(sel.replace(/[[\]"]/g, '\\$&') + ' \\{ (--act-[^}]+)\\}')); return Object.fromEntries([...m[1].matchAll(/--act-(\w+): (#[0-9a-f]{6})/g)].map(x => [x[1], x[2]])); };
  for (const [sel, fonds] of [['.hf-root', ['#efece3', '#ffffff', '#efefec']], ['.hf-root[data-style="editorial"]', ['#161d26']]]) {
    const v = vars(sel);
    assert.deepEqual(Object.keys(v), ['mco', 'smr', 'psy', 'usld']);
    for (const [k, c] of Object.entries(v)) for (const f of fonds) assert.ok(ratio(c, f) >= 3, `${sel} ${k} sur ${f} : ${ratio(c, f).toFixed(2)}`);
  }
});

test('navigateur : Capacités, statut « Tous » visible, courbes par catégorie, « Détailler par » retenu dans l’adresse', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal, contexte } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie', reducedMotion: 'reduce' });
    await page.goto(env.adresse + '?panneau=info-etablissements&rubrique=capacites');
    await page.waitForSelector('.hf-carte-etab svg path');
    const statut = page.locator('[data-etab-choix="statut"]');
    const affiche = () => statut.evaluate(s => (s.selectedIndex >= 0 ? s.options[s.selectedIndex].textContent : ''));
    assert.equal(await affiche(), 'Tous', 'statut « Tous » affiché');
    await statut.selectOption('public');
    assert.equal(await affiche(), 'Public');
    await statut.selectOption('tous');
    assert.equal(await affiche(), 'Tous');
    const series = () => page.locator('.hf-carte-courbe [data-serie]').evaluateAll(l => l.map(x => x.dataset.serie));
    assert.deepEqual(await series(), ['france', 'public', 'pnl_tarifs_publics', 'tarifs_prives'], 'Établissements : courbes des catégories');
    assert.equal(await page.locator('[data-etab-choix="detail"]').count(), 0, 'pas de détail par activité pour le nombre');
    await page.locator('[data-etab-indicateur="capacites"]').click();
    const detail = page.locator('[data-etab-choix="detail"]');
    assert.equal(await detail.inputValue(), 'type');
    await detail.selectOption('activite');
    assert.deepEqual(await series(), ['france', 'mco', 'smr', 'psy', 'usld']);
    assert.deepEqual(await page.locator('.hf-carte-statuts li').allTextContents(), ['MCO', 'SMR', 'Psychiatrie', 'USLD']);
    await page.waitForFunction(() => /detail-activite/.test(new URLSearchParams(location.search).get('carte') || ''));
    // l'adresse rouvre la même vue
    await page.reload();
    await page.waitForSelector('.hf-carte-etab svg path');
    assert.equal(await page.locator('[data-etab-choix="detail"]').inputValue(), 'activite');
    assert.equal(await page.locator('[data-etab-indicateur="capacites"]').getAttribute('aria-pressed'), 'true');
    // une activité filtrée : le détail passe au type, réglage figé
    await page.locator('[data-etab-choix="activite"]').selectOption('mco');
    assert.equal(await detail.inputValue(), 'type'); assert.ok(await detail.isDisabled());
    await page.locator('[data-etab-choix="categorie"]').selectOption('public');
    assert.equal(await detail.inputValue(), 'aucun');
    assert.deepEqual(await series(), ['france']);
    assert.deepEqual(journal.erreurs, []);
    await contexte.close();
  } finally { await env.fermer(); }
});

test('retours 0.83 : tableau par activité quand le détail est l’activité ; axe de la courbe commun en densité, à la mesure du territoire pour les nombres', () => {
  const carte = JSON.parse(fs.readFileSync(path.join(RACINE, 'data/carte.json'), 'utf8'));
  const d = ch => donneesEtablissements(carte, ch, 2024);
  const act = d({ indicateur: 'capacites', detail: 'activite' });
  assert.equal(act.tableau.detail, 'activite');
  assert.deepEqual(act.tableau.lignes.map(l => l.id), ['ensemble', 'mco', 'smr', 'psy', 'usld']);
  assert.equal(d({ indicateur: 'capacites' }).tableau.lignes.length, carte.etablissements.categories.length);
  // densité : axe commun à tous les territoires ; nombres (décision de l'auteur) : ceux du territoire, axe à sa mesure
  const a = d({ indicateur: 'densite', territoire: '75' }).courbe.bornes, b = d({ indicateur: 'densite', territoire: '48' }).courbe.bornes;
  assert.ok(a && a[0] === 0 && a[1] > 0); assert.deepEqual(a, b, 'densité : même axe pour Paris et la Lozère');
  assert.ok(d({ indicateur: 'densite' }).courbe.bornes, 'densité sans territoire : axe commun');
  for (const indicateur of ['nombre', 'capacites']) {
    const x = d({ indicateur, territoire: '48' });
    assert.equal(x.courbe.bornes, null, indicateur); assert.equal(x.courbe.nombresDuTerritoire, true, indicateur);
    assert.deepEqual(d({ indicateur }).courbe.bornes[0], 0, `${indicateur} sans territoire : axe commun depuis zéro`);
  }
});
