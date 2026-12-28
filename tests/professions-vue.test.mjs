// Périmètre « Professions » (version 0.75.0, lot 2) : la vue. Graphe de la
// vue (financeurs → offreurs → professions, total de la CSBM), zoom
// (profession › salariés ou libéraux › sous-professions), adresse, chemin du
// fil d'Ariane, export ; dans un navigateur, à 1440 et 390 px : case « Professions »
// du groupe « Par offreurs de soins », colonne « PROFESSIONS », zoom au clic, aucun
// débordement, aucune erreur, accessibilité (axe).

import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { chargerTout, RACINE } from './aides.mjs';
import { SAUT, demarrer, ouvrir, dessinAJour } from './navigateur.mjs';
import { lireEtat, ecrireEtat, detaillable } from '../src/etat.js';
import { cheminDe } from '../src/navigation.js';
import { grapheDeLaVue } from '../src/vue.js';
import { lignesCsv } from '../src/export-csv.js';
import { remunerations, tuileProfessions, bandeauProfessions, ficheMetier } from '../src/professions-vue.js';

const { donnees, modele } = await chargerTout();
const M = modele.METIERS;
const colonne = g => Object.values(g.nodes).filter(n => n.col === 3);
const somme = l => l.reduce((t, n) => t + n.value, 0);

// Vue restreinte (décision de l'auteur, 2026-12-19) : le diagramme ne montre que
// la rémunération. L'ancien test « total de la CSBM » est retiré : la colonne
// n'a plus de bloc « Autres emplois » et le total n'est plus celui de la CSBM.
test('graphe de la vue (restreinte) : total = Salaires + Revenus libéraux, flux amont = ce total, chaque année', () => {
  for (const y of Object.keys(modele.YEARS).map(Number)) {
    const v = grapheDeLaVue(modele, lireEtat(`?perimetre=professions&annee=${y}`, modele));
    const g = v.graphe, c = colonne(g);
    const csbm = modele.buildGraph(y, { perimetre: 'csbm' }).nodes;
    const rem = csbm.agg_salaires.value + csbm.agg_revenus.value;
    assert.ok(Math.abs(somme(c) - rem) < 1e-6, `${y} : colonne = rémunérations`);
    assert.ok(Math.abs(g.total - rem) < 1e-6, `${y} : total du diagramme`);
    assert.ok(Math.abs(modele.YEARS[y].professions - rem) < 1e-6, `${y} : YEARS.professions`);
    assert.ok(modele.YEARS[y].professions < modele.YEARS[y].csbm);
    // flux amont : financeurs → offreurs = offreurs → professions = total
    const depuis = col => g.links.filter(l => g.nodes[l.a] && g.nodes[l.a].col === col).reduce((t, l) => t + l.value, 0);
    assert.ok(Math.abs(depuis(0) - rem) < 1e-6, `${y} : flux des financeurs`);
    assert.ok(Math.abs(g.links.filter(l => g.nodes[l.b] && g.nodes[l.b].col === 3).reduce((t, l) => t + l.value, 0) - rem) < 1e-6, `${y} : flux vers les professions`);
    // chaque nœud amont : entrées = sorties
    for (const n of Object.values(g.nodes).filter(n => n.col === 1)) {
      const e = g.links.filter(l => l.b === n.id).reduce((t, l) => t + l.value, 0), s = g.links.filter(l => l.a === n.id).reduce((t, l) => t + l.value, 0);
      assert.ok(Math.abs(e - s) < 1e-6, `${y} : ${n.id} équilibré`);
    }
    assert.equal(c.length, M.PROFESSIONS.length);
    assert.ok(!g.nodes.met_autres_emplois);
    assert.ok(Math.abs(remunerations(modele, y).total - rem) < 1e-9);
  }
  const t = tuileProfessions(modele, 2024), b = bandeauProfessions(modele, 2024);
  assert.ok(t.valeur > 0 && /Rémunération par métier/.test(t.sous));
  assert.ok(Math.abs(t.valeur - modele.YEARS[2024].professions) < 1e-9);
  assert.ok(!/\{|NaN|undefined/.test(b.note), b.note);
  assert.match(b.note, /soit \d+(,\d)?\s%\sde la CSBM/);
});

test('zoom : profession › salariés ou libéraux › sous-professions ; entité absente des autres périmètres', () => {
  const z1 = grapheDeLaVue(modele, lireEtat('?perimetre=professions&entite=met_medecins&isoler=1', modele));
  assert.deepEqual(colonne(z1.graphe).map(n => n.id).sort(), ['met_medecins@liberal', 'met_medecins@salarie']);
  assert.ok(Math.abs(z1.entite.value - somme(colonne(z1.graphe))) < 1e-9);
  const z2 = grapheDeLaVue(modele, lireEtat('?perimetre=professions&entite=met_medecins%40salarie&isoler=1', modele));
  assert.deepEqual(colonne(z2.graphe).map(n => n.id).sort(), ['met_med_cliniques', 'met_med_hospitaliers', 'met_med_internes']);
  // une profession d'un seul exercice : ses sous-professions directement
  const z3 = grapheDeLaVue(modele, lireEtat('?perimetre=professions&entite=met_aides_soignants&isoler=1', modele));
  assert.deepEqual(colonne(z3.graphe).map(n => n.id).sort(), ['met_as_cliniques', 'met_as_hospitaliers']);
  // zoom sur un offreur : ses flux par profession
  const off = grapheDeLaVue(modele, lireEtat('?perimetre=professions&entite=chu_chr&isoler=1', modele));
  assert.ok(colonne(off.graphe).some(n => n.id === 'met_infirmiers'));
  assert.ok(Math.abs(somme(colonne(off.graphe)) - off.entite.value) < 1e-6);
  // adresse : aller-retour ; un bloc de professions n'existe que dans sa vue, une destination pas dans la sienne
  const e = lireEtat('?perimetre=professions&entite=met_infirmiers%40salarie&isoler=1', modele);
  assert.equal(e.entite, 'met_infirmiers@salarie');
  assert.equal(e.detailler, true);
  assert.equal(lireEtat(ecrireEtat(e, modele), modele).entite, 'met_infirmiers@salarie');
  assert.equal(lireEtat('?perimetre=csbm&entite=met_medecins', modele).entite, null);
  assert.equal(lireEtat('?perimetre=professions&entite=sal_ide', modele).entite, null);
  assert.equal(detaillable(modele, 'met_kines', 'professions'), false, 'un seul exercice, une sous-profession');
  assert.deepEqual(cheminDe(modele, 'met_med_internes').map(c => c.id), ['met_medecins', 'met_medecins@salarie', 'met_med_internes']);
});

test('IDE à deux niveaux (IPA, version 0.75.0) : IPA + autres soins infirmiers = IDE, répartis vers les professions', () => {
  for (const y of Object.keys(modele.YEARS).map(Number)) {
    const g = grapheDeLaVue(modele, lireEtat(`?perimetre=professions&annee=${y}&entite=ide&isoler=1`, modele)).graphe;
    const membres = Object.values(g.nodes).filter(n => n.col === 1);
    const met = colonne(g);
    assert.ok(membres.length >= 1, `${y} : membres de l'offreur`);
    assert.ok(Math.abs(somme(membres) - somme(met)) < 1e-6, `${y} : membres = professions`);
    for (const m of membres) {
      const sortants = g.links.filter(l => l.a === m.id).reduce((t, l) => t + l.value, 0);
      assert.ok(Math.abs(sortants - m.value) < 1e-6, `${y} : ${m.id} réparti`);
      assert.ok(g.links.some(l => l.a === m.id && l.b === 'met_infirmiers'), `${y} : ${m.id} → infirmiers`);
    }
  }
});

test('export CSV de la vue : nœuds et flux, colonne « Professions »', () => {
  const v = grapheDeLaVue(modele, lireEtat('?perimetre=professions&annee=2024', modele));
  const csv = lignesCsv({ graphe: v.graphe, modele, donnees, annee: 2024, perimetre: 'professions' });
  const noeuds = csv.filter(l => l[0] === 'Nœud');
  assert.ok(noeuds.some(l => l.includes('Médecins')));
  assert.ok(csv.filter(l => l[0] === 'Flux').length > 20);
});

test('fiche des professions (lot 3) : nature, texte, repères publiés, sources', () => {
  const T = donnees.textes.professions;
  assert.equal(T.a_valider, undefined, 'validé par l’auteur (relecture de la 0.82)');
  // aucun montant ni pourcentage écrit à la main
  assert.doesNotMatch(JSON.stringify([T.roles, T.exercice, T.evolution]), /\d/);
  assert.match(ficheMetier(modele, donnees, 'met_medecins').evolution, /Chaque année a ses effectifs.*ceux de 20\d\d\./);
  for (const p of M.PROFESSIONS) assert.ok(T.roles[p.id], `rôle de ${p.id}`);
  const ids = M.ids();
  for (const id of ids) {
    const f = ficheMetier(modele, donnees, id);
    assert.ok(f && f.nature && f.role, id);
    assert.ok(!f.aValider, `${id} : validé par l’auteur`);
    for (const s of f.sources) assert.ok(donnees.sources.sources[s], `${id} : source ${s}`);
    for (const l of f.lignes) assert.doesNotMatch(l.texte + l.note, /NaN|undefined/, id);
  }
  const med = ficheMetier(modele, donnees, 'met_medecins');
  assert.match(med.nature, /salariés et libéraux/);
  assert.deepEqual(med.lignes.map(l => l.id), ['effectifs', 'revenu-generalistes', 'revenu-ensemble', 'rnai-ensemble', 'salaire'].filter(x => med.lignes.some(l => l.id === x)));
  assert.ok(med.lignes.some(l => l.id === 'effectifs') && med.lignes.some(l => l.id.startsWith('rnai')) && med.lignes.some(l => l.id === 'salaire'));
  assert.ok(med.sources.includes('carmf_rnai') && med.sources.includes('drees_demographie_ps'));
  // salariés : ni revenu libéral, ni CARMF
  const sal = ficheMetier(modele, donnees, 'met_medecins@salarie');
  assert.ok(!sal.lignes.some(l => /revenu|rnai/.test(l.id)));
  assert.ok(sal.methode);
  assert.equal(ficheMetier(modele, donnees, 'met_autres_emplois'), null);
  assert.ok(!('autres_emplois' in T.roles));
});

test('navigateur : case « Professions », colonne, zoom au clic, à 1440 et 390 px', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');
  try {
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      await t.test(`${w} px`, async () => {
        const { page, journal, contexte } = await ouvrir(env, { viewport: { width: w, height: h }, volet: 'replie', reducedMotion: 'reduce' });
        await page.goto(env.adresse);
        await page.waitForSelector('[data-noeud]');
        // la case « Professions » du groupe « Par offreurs de soins » ouvre la vue
        await page.locator('.hf-famille.offreurs .hf-choix', { hasText: 'Professionnels' }).click();
        await page.waitForSelector('[data-noeud="met_medecins"]');
        await dessinAJour(page);
        assert.match(page.url(), /perimetre=professions/);
        const m = await page.evaluate(() => ({
          debord: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          titres: [...document.querySelectorAll('.hf-diagramme svg text, .hf-diagramme button')].map(x => x.textContent).join(' '),
        }));
        assert.equal(m.debord, 0, 'débordement horizontal');
        // version 0.78.0 : vue « Professionnels », colonnes « Lieu et mode d'exercice » et « Métiers (tous modes d'exercice) »
        // version 0.79.0 : sous-titre dans la bande ; texte du périmètre dans la rubrique « Définition » de sa fenêtre
        assert.match(await page.locator('.hf-sous-titre-texte').textContent(), /^Professionnels — Rémunération des professionnels de la CSBM, par métier/);
        await page.locator('.hf-indicateur.choix.actif .hf-tuile-info').click();
        await page.getByRole('dialog').waitFor();
        const bandeau = await page.locator('[data-bandeau="professions"]').textContent();
        assert.match(bandeau, /^Salaires bruts et revenus libéraux avant cotisations/);
        assert.doesNotMatch(bandeau, /NaN/);
        await page.keyboard.press('Escape');
        await page.getByRole('dialog').waitFor({ state: 'detached' });
        assert.match(m.titres, /MÉTIERS/);
        assert.match(m.titres, /EXERCICE/);
        assert.match(await page.locator('.hf-consigne-texte').textContent(), /qui paie → où et comment ils exercent → quel métier/);
        // clic : sélection (fiche), second clic : zoom sur les salariés et les libéraux
        // (clavier : au téléphone, la colonne est hors de l'écran tant qu'on ne fait pas glisser le dessin)
        const bloc = page.locator('[data-noeud="met_medecins"]').first();
        await bloc.focus();
        await page.keyboard.press('Enter');
        // fiche du bloc sélectionné : nature et repères publiés
        if (w === 1440) {
          await page.waitForSelector('.hf-reperes-metier [data-repere-metier="effectifs"]');
          const f = await page.evaluate(() => document.querySelector('.hf-fenetre').textContent);
          assert.match(f, /Profession · salariés et libéraux/);
          assert.match(f, /Repères publiés/);
          assert.doesNotMatch(f, /NaN|undefined/);
        }
        await page.locator('[data-noeud="met_medecins"]').first().focus();
        await page.keyboard.press('Enter');
        await page.waitForSelector('[data-noeud="met_medecins@salarie"]');
        assert.match(decodeURIComponent(page.url()), /entite=met_medecins&isoler=1/);
        if (w === 1440) {
          await page.addScriptTag({ path: AXE });
          const fautes = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa'] }, resultTypes: ['violations'] })).violations.map(v => v.id));
          assert.deepEqual(fautes, []);
        }
        assert.deepEqual(journal.erreurs, []);
        await contexte.close();
      });
    }
  } finally { await env.fermer(); }
});

// Constat de l'auteur (25 décembre 2026) : colonne des métiers détaillée, les accolades « Salaires » et
// « Revenus libéraux » couvraient toute la colonne et leurs libellés se superposaient. Une accolade par métier.
test('navigateur : colonnes de droite détaillées, aucun libellé superposé ; une accolade et un montant par métier', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t); if (!env) return;
  try {
    for (const viewport of [{ width: 1440, height: 826 }, { width: 1920, height: 1000 }]) {
      const { page, journal, contexte } = await ouvrir(env, { viewport, volet: 'replie' });
      for (const q of ['perimetre=professions&detail=dest', 'perimetre=professions&detail=dest&annee=2021', 'perimetre=professions&detail=dest,off&annee=2024&comparer=2021', 'detail=dest', 'perimetre=dcsi&detail=dest']) {
        await page.goto(env.adresse + '?' + q);
        await page.waitForSelector('[data-noeud]');
        const m = await page.evaluate(async () => {
          await document.fonts.ready; await new Promise(r => setTimeout(r, 400));
          const svg = document.querySelector('.hf-diagramme svg'), L = svg.getBoundingClientRect();
          const T = [...svg.querySelectorAll('text')].map(e => ({ t: e.textContent, r: e.getBoundingClientRect() })).filter(x => x.r.width && x.r.left > L.left + L.width * 0.55);
          const chocs = [];
          // deux lignes d'un même libellé se touchent : 3 px de recouvrement admis
          for (let i = 0; i < T.length; i++) for (let j = i + 1; j < T.length; j++) {
            const [a, b] = [T[i].r, T[j].r];
            if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 5) chocs.push(`${T[i].t} / ${T[j].t}`);
          }
          const col3 = [...svg.querySelectorAll('[data-noeud][data-col="3"]')].map(n => n.dataset.noeud), lib = id => svg.querySelector(`[data-libelle-de="${CSS.escape(id)}"]`);
          const dehors = [...svg.querySelectorAll('[data-noeud] rect, [data-accolade-texte], [data-libelle-de]')].filter(e => { const r = e.getBoundingClientRect(); return r.bottom > L.bottom + 1 || r.right > L.right + 1; }).map(e => e.textContent || e.parentNode.dataset.noeud);
          return { dehors, chocs, sansLibelle: col3.filter(id => !lib(id)), coupes: col3.filter(id => lib(id) && /…/.test(lib(id).textContent)), accolades: [...svg.querySelectorAll('path[data-accolade]')].map(x => x.dataset.accolade), textes: [...svg.querySelectorAll('[data-accolade-texte]')].map(x => x.textContent).join(' | ') };
        });
        assert.deepEqual(m.chocs, [], `${viewport.width} px, ${q}`);
        if (!q.includes('professions')) { assert.deepEqual(m.accolades, []); continue; }
        assert.deepEqual(m.coupes, [], `${viewport.width} px, ${q} : noms entiers`);
        // sous le bandeau de comparaison, le dessin est bas : un très petit bloc peut n'avoir son nom qu'au survol
        if (!q.includes('comparer')) assert.deepEqual(m.sansLibelle, [], `${viewport.width} px, ${q} : chaque bloc a son nom`);
        assert.deepEqual(m.dehors, [], `${viewport.width} px, ${q} : rien hors du dessin`);
        assert.ok(m.accolades.length >= 9 && new Set(m.accolades).size === m.accolades.length, m.accolades.join());
        assert.ok(['medecins', 'infirmiers', 'administratifs'].every(x => m.accolades.includes(x)) && !m.accolades.includes('salaires'));
        assert.match(m.textes, /Médecins.*Md€.*Infirmiers.*Md€/);
      }
      assert.deepEqual(journal.erreurs, []);
      await contexte.close();
    }
  } finally { await env.fermer(); }
});
