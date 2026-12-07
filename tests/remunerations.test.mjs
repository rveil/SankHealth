// Modes de rémunération (version 0.15.0) : transcription des valeurs dans
// l'extrait de l'ouvrage des comptes de la santé, données servies identiques à
// l'import, conservation des sommes (toutes années, CSBM et DCSi, financeurs
// détaillés ou non, offreur détaillé ou non), vue de chaque offreur et de
// chaque mode, adresse ; dans un navigateur, commande, fiche, téléphone et
// accessibilité (WCAG 2.1 AA).

import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import path from 'node:path';
import { chargerTout, lireTexte, lireJson, RACINE, ANNEES } from './aides.mjs';
import { SAUT, demarrer, ouvrir, dessinAJour, debordement } from './navigateur.mjs';
import { OFFREURS, LACUNES, EXTRAIT, construire } from '../outils/importer-remunerations.mjs';
import { lireExtrait } from '../outils/importer-drees.mjs';
import { lireEtat, ecrireEtat } from '../src/etat.js';
import { grapheDeLaVue } from '../src/vue.js';
import { indexDesEntites, rechercher } from '../src/index-entites.js';

const { donnees, modele } = await chargerTout();
const MO = modele.MODES;
const EMPREINTE = '16202851173f71f77f21796f5964baa58f9f55347d878d99cf3c05a3daefad81';
const PRES = 1e-9;

const somme = arr => arr.reduce((s, x) => s + x, 0);
const entrees = (g, id) => somme(g.links.filter(l => l.b === id).map(l => l.value));
const sorties = (g, id) => somme(g.links.filter(l => l.a === id).map(l => l.value));

function pagesDe() {
  const pages = {};
  const morceaux = lireTexte(EXTRAIT).split(/===== Page (\d+) du PDF =====\n/).slice(1);
  for (let i = 0; i < morceaux.length; i += 2) pages[Number(morceaux[i])] = morceaux[i + 1];
  return pages;
}
const fmtM = v => String(v).replace(/^-/, '-').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

test('extrait de l’ouvrage : empreinte, référencée dans le LISEZMOI', () => {
  const h = crypto.createHash('sha256').update(lireTexte(EXTRAIT)).digest('hex');
  assert.equal(h, EMPREINTE);
  assert.ok(lireTexte('sources/drees-fiches/LISEZMOI.md').includes(EMPREINTE));
});

test('transcription : chaque valeur figure, dans l’ordre des années, sur sa ligne et à sa page', () => {
  const pages = pagesDe();
  const lignes = OFFREURS.flatMap(d => [
    ...(d.totaux || [d.total]).map(l => ({ d, l, quoi: 'total' })),
    ...d.modes.flatMap(m => m.lignes.map(l => ({ d, l, quoi: m.id }))),
    ...(d.controles || []).flatMap(c => c.lignes.map(l => ({ d, l, quoi: c.libelle }))),
  ]);
  for (const { d, l, quoi } of lignes) {
    const texte = pages[l.page];
    assert.ok(texte, `${d.offreur} ${quoi} : page ${l.page} absente de l’extrait`);
    const suite = l.v.map(fmtM).map(x => x.replace(/ /g, '\\s')).join('\\s+');
    const re = new RegExp(`(^|\\s)${suite}(\\s|$)`);
    // le libellé peut commencer sur la ligne des montants ou sur la précédente (libellé coupé)
    const ls = texte.split('\n');
    const ok = ls.some((ligne, i) => re.test(ligne) && (ligne.includes(l.motif) || (i > 0 && ls[i - 1].includes(l.motif) && !/\d/.test(ls[i - 1]))));
    assert.ok(ok, `${d.offreur} ${quoi} : « ${l.motif} » ${l.v.join(' ')} introuvable p. ${l.page}`);
  }
});

test('données servies identiques à l’import ; source au registre', () => {
  const { groupes, lacunes } = construire(lireExtrait(), donnees.consommation);
  assert.deepEqual(donnees.consommation.modes_remuneration, { groupes, lacunes });
  const s = donnees.sources.sources.drees_cns_2026_ouvrage;
  assert.ok(s && s.url && s.date_consultation === '2026-12-07');
});

test('chaque offreur a des modes (douze au plus) ou une lacune documentée ; aucun offreur n’a les deux', () => {
  const avec = new Set(Object.keys(MO.GROUPES)), sans = new Set(LACUNES.flatMap(l => l.offreurs));
  for (const o of donnees.consommation.offreurs) {
    assert.ok(avec.has(o.id) !== sans.has(o.id), `${o.id} : modes ou lacune, exclusivement`);
    if (avec.has(o.id)) assert.ok(MO.GROUPES[o.id].modes.length <= 12, `${o.id} : ${MO.GROUPES[o.id].modes.length} modes`);
  }
});

test('la somme des modes égale l’offreur, financeur par financeur, chaque année ; flux positifs', () => {
  for (const g of donnees.consommation.modes_remuneration.groupes) {
    const o = donnees.consommation.offreurs.find(x => x.id === g.offreur);
    for (const a of ANNEES) {
      for (const f of ['amo', 'etat', 'amc', 'menages']) {
        const s = somme(g.modes.map(m => m.financement.par_annee[a][f]));
        assert.ok(Math.abs(s - (o.financement.par_annee[a][f] || 0)) < 2e-6, `${g.offreur} ${a} ${f} : ${s}`);
        for (const m of g.modes) assert.ok(m.financement.par_annee[a][f] >= 0, `${g.offreur}.${m.id} ${a} ${f} négatif`);
      }
      // contrats et cotisations : versés par l'Assurance maladie
      for (const m of g.modes.filter(x => x.regle === 'amo')) {
        const x = m.financement.par_annee[a];
        assert.equal(x.etat + x.amc + x.menages, 0, `${g.offreur}.${m.id} ${a}`);
      }
    }
  }
});

test('insertion des modes : sommes conservées, toutes années, CSBM et DCSi, financeurs détaillés ou non, offreur détaillé ou non', () => {
  for (const o of Object.keys(MO.GROUPES)) for (const annee of ANNEES) for (const perimetre of ['csbm', 'dcsi']) for (const detailFin of [false, true]) {
    for (const membres of [false, true]) {
      if (membres && !modele.NIVEAUX.aMembres(o)) continue;
      const opts = { perimetre, detailOff: true, detailFin, ...(membres ? { detailMembres: o } : {}) };
      const ctx = `${o} ${annee} ${perimetre} fin=${+detailFin} membres=${+membres}`;
      const sans = modele.buildGraph(annee, opts), avec = modele.buildGraph(annee, { ...opts, modes: o });
      // nœuds inchangés (financeurs, offreurs, membres, aval)
      for (const n of Object.values(sans.nodes)) {
        assert.ok(avec.nodes[n.id], `${ctx} : ${n.id} absent`);
        assert.ok(Math.abs(avec.nodes[n.id].value - n.value) < PRES, `${ctx} : ${n.id} ${avec.nodes[n.id].value} ≠ ${n.value}`);
        assert.equal(avec.nodes[n.id].prov.statut, n.prov.statut, `${ctx} : statut de ${n.id}`);
      }
      // chaque mode : entrées = sorties = son financement de l'année
      const liste = MO.modesAnnee(o, annee);
      for (const m of liste) {
        const n = avec.nodes[m.id];
        if (m.valeur < 1e-6) continue;
        assert.ok(n, `${ctx} : mode ${m.id} absent`);
        assert.ok(Math.abs(entrees(avec, m.id) - m.valeur) < 1e-6 && Math.abs(sorties(avec, m.id) - m.valeur) < 1e-6, `${ctx} : ${m.id}`);
      }
      // financeur par financeur : flux vers les modes = flux vers l'offreur sans les modes
      const cibles = MO.cibles(sans, o);
      for (const f of Object.values(sans.nodes).filter(n => n.kind === 'financeur')) {
        const avant = somme(sans.links.filter(l => l.a === f.id && cibles.includes(l.b)).map(l => l.value));
        const apres = somme(avec.links.filter(l => l.a === f.id && avec.nodes[l.b].kind === 'mode').map(l => l.value));
        assert.ok(Math.abs(avant - apres) < PRES, `${ctx} : ${f.id} ${apres} ≠ ${avant}`);
      }
      for (const t of cibles) assert.ok(Math.abs(entrees(avec, t) - entrees(sans, t)) < PRES, `${ctx} : entrées de ${t}`);
      assert.ok(avec.links.every(l => l.value > 0), `${ctx} : flux positifs`);
    }
  }
});

test('vues isolées : offreur, famille d’un seul offreur et mode, par mode de rémunération ; pas de modes pour un membre', () => {
  const total = g => somme(Object.values(g.nodes).filter(n => n.col === 0).map(n => n.value));
  for (const a of [2021, 2025]) {
    for (const [entite, offreur] of [['mg', 'mg'], ['agg_pharma', 'pharmacies'], ['cliniques', 'cliniques'], ['mode.mg.structures', 'mg'], ['mode.transports.garde', 'transports']]) {
      if (!modele.NIVEAUX.estMembre(entite) && !MO.estMode(entite) && !modele.buildGraph(a, { perimetre: 'csbm', detailOff: true }).nodes[entite] && !modele.AGG_ACTEURS.some(x => x.id === entite)) continue;
      const e = { ...lireEtat('', modele), year: a, entite, isoler: true, modes: true };
      const v = grapheDeLaVue(modele, e, a);
      assert.equal(v.opts.modes, offreur, `${entite} ${a}`);
      assert.ok(Object.values(v.graphe.nodes).some(n => n.kind === 'mode'), `${entite} ${a} : modes affichés`);
      const sansModes = grapheDeLaVue(modele, { ...e, modes: false, entite: MO.estMode(entite) ? offreur : entite }, a);
      if (!MO.estMode(entite)) assert.ok(Math.abs(total(v.graphe) - total(sansModes.graphe)) < 1e-6, `${entite} ${a} : total de la vue`);
    }
  }
  // membre de niveau 2 : pas de modes ; « Par mode » l'emporte sur « Détailler »
  assert.ok(!MO.modesPossibles('spec_ophtalmologie'));
  const det = grapheDeLaVue(modele, { ...lireEtat('', modele), entite: 'ms', isoler: true, detailler: true, modes: true });
  assert.equal(det.opts.modes, 'ms');
  assert.ok(!det.opts.detailMembres && !Object.values(det.graphe.nodes).some(n => n.membreDe));
  // ONDAM : pas de modes ; offreur sans modes : commande sans effet
  const ondam = grapheDeLaVue(modele, { ...lireEtat('', modele), perimetre: 'ondam', entite: 'agg_med', isoler: true, modes: true });
  assert.ok(!ondam.opts.modes);
  const ch = grapheDeLaVue(modele, { ...lireEtat('', modele), entite: 'ch', isoler: true, modes: true });
  assert.ok(!ch.opts.modes && !Object.values(ch.graphe.nodes).some(n => n.kind === 'mode'));
  // vue par défaut inchangée
  const defaut = grapheDeLaVue(modele, lireEtat('', modele));
  assert.ok(!Object.values(defaut.graphe.nodes).some(n => n.kind === 'mode'));
});

test('adresse : modes=1, mode adressable, valeurs invalides ramenées à la vue par défaut', () => {
  const lire = q => lireEtat(q, modele);
  const allerRetour = q => ecrireEtat(lire(q), modele);
  assert.equal(allerRetour('entite=mg&isoler=1&modes=1'), 'entite=mg&isoler=1&modes=1');
  assert.equal(allerRetour('entite=mode.mg.structures'), 'entite=mode.mg.structures&isoler=1&modes=1');
  assert.equal(allerRetour('entite=mode.mg.structures&perimetre=ondam'), 'perimetre=ondam&entite=mg');
  assert.equal(allerRetour('entite=mg&modes=1'), 'entite=mg', 'sans isolement');
  assert.equal(allerRetour('entite=ch&isoler=1&modes=1'), 'entite=ch&isoler=1', 'offreur sans modes');
  assert.equal(allerRetour('entite=agg_med&isoler=1&modes=1'), 'entite=agg_med&isoler=1', 'famille de plusieurs offreurs');
  assert.equal(allerRetour('entite=mode.mg.inconnu&isoler=1&modes=1'), '', 'mode inconnu');
  assert.equal(allerRetour('entite=mg&isoler=1&modes=oui'), 'entite=mg&isoler=1');
  assert.equal(allerRetour('entite=agg_pharma&isoler=1&modes=1&perimetre=dcsi'), 'perimetre=dcsi&entite=agg_pharma&isoler=1&modes=1');
  assert.equal(allerRetour('entite=ms&isoler=1&detailler=1&modes=1'), 'entite=ms&isoler=1&modes=1', '« Par mode » l’emporte sur « Détailler »');
  assert.equal(allerRetour('entite=spec_ophtalmologie&modes=1'), 'entite=spec_ophtalmologie&isoler=1', 'membre : pas de modes');
});

test('recherche : ACI, MSP, CPTS, Asalée, ROSP, GHS mènent aux modes ; chaque entité citée existe', () => {
  const index = indexDesEntites(modele, donnees, 2025);
  for (const [q, id] of [['ACI', 'mode.mg.structures'], ['CPTS', 'mode.mg.structures'], ['Asalée', 'mode.mg.protocoles'], ['ROSP', 'mode.mg.rosp'], ['GHS', 'mode.cliniques.mco'], ['forfait patientèle', 'mode.mg.fmt'], ['PDSA', 'mode.mg.pds']]) {
    assert.ok(rechercher(index, q).some(e => e.id === id), `« ${q} » → ${id}`);
  }
  for (const s of donnees.recherche.synonymes) for (const id of [].concat(s.entites)) if (id.startsWith('mode.')) assert.ok(MO.estMode(id), id);
  const e = index.find(x => x.id === 'mode.mg.structures');
  assert.equal(ecrireEtat({ ...lireEtat('', modele), ...e.etat }, modele), 'entite=mode.mg.structures&isoler=1&modes=1&panneau=fiche');
});

test('navigateur : commande, colonne des modes, fiche, téléphone, accessibilité', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');
  const axe = async page => {
    await page.addScriptTag({ path: AXE });
    return page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] }))
      .violations.map(v => `${v.id} : ${v.help} — ${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')}`));
  };
  try {
    const { page, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie', reducedMotion: 'reduce' });
    await t.test('page d’arrivée sans colonne des modes', async () => {
      assert.equal(await page.locator('[data-col="0.5"]').count(), 0);
    });
    await t.test('« Par mode de rémunération » insère la colonne, l’adresse la porte', async () => {
      await page.goto(env.adresse + '?entite=mg');
      await page.waitForSelector('[data-noeud]');
      const bouton = page.getByRole('button', { name: 'Par mode de rémunération' }).first();
      await bouton.click();
      await page.waitForSelector('[data-noeud^="mode.mg."]');
      await dessinAJour(page);
      assert.equal(await page.locator('g[data-noeud^="mode.mg."]').count(), 11);
      assert.match(page.url(), /modes=1/);
      assert.match(page.url(), /isoler=1/);
      assert.equal(await page.locator('svg text', { hasText: 'MODES DE RÉMUNÉRATION' }).count(), 1);
      assert.equal(await bouton.getAttribute('aria-pressed'), 'true');
    });
    await t.test('fiche d’un mode : description, méthode, retour à l’offreur', async () => {
      await page.locator('[data-noeud="mode.mg.structures"]').click();
      const fiche = page.locator('.hf-fenetre');
      await fiche.waitFor();
      assert.match(await fiche.textContent(), /ACI MSP, ACI CPTS/);
      assert.match(await fiche.textContent(), /Mode de rémunération/i);
      assert.deepEqual(await axe(page), []);
      await page.keyboard.press('Escape');
      await page.goBack();
      await page.waitForSelector('[data-noeud^="mode.mg."]');
    });
    await t.test('accessibilité de la vue par mode (WCAG 2.1 AA), dans les deux styles', async () => {
      await page.mouse.move(2, 2);
      assert.deepEqual(await axe(page), []);
      await page.goto(env.adresse + '?entite=cliniques&isoler=1&modes=1&style=editorial');
      await page.waitForSelector('[data-noeud^="mode.cliniques."]');
      await page.mouse.move(2, 2);
      assert.deepEqual(await axe(page), []);
    });
    await t.test('fiche d’un offreur : rubrique des modes, lacune pour un hôpital', async () => {
      await page.goto(env.adresse + '?entite=mg&panneau=fiche');
      await page.locator('.hf-modes [data-mode="mode.mg.structures"]').waitFor();
      await page.goto(env.adresse + '?entite=ch&panneau=fiche');
      await page.locator('.hf-modes').waitFor();
      assert.match(await page.locator('.hf-modes').textContent(), /coût de production/);
    });
    assert.deepEqual(journal.erreurs, []);
    assert.deepEqual(journal.horsOrigine, []);
    await page.context().close();

    await t.test('téléphone (390 × 844) : sans débordement, modes dessinés', async () => {
      const { page: tel, journal: j } = await ouvrir(env, { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, volet: 'replie' });
      await tel.goto(env.adresse + '?entite=mg&isoler=1&modes=1');
      await tel.waitForSelector('[data-noeud^="mode.mg."]');
      await dessinAJour(tel);
      assert.equal(await debordement(tel), 0);
      assert.deepEqual(j.erreurs, []);
      await tel.context().close();
    });
  } finally {
    await env.fermer();
  }
});
