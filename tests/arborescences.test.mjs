// Fenêtres des titres de colonnes (version 0.24.0, src/arborescences.js) :
// arborescences des financeurs, des offreurs et des destinations ; blocs qui
// rendent actifs les titres « Modes de financement » et « Intermédiaires ».
// Chaque bloc cliquable ouvre une vue où il figure.

import test from 'node:test';
import assert from 'node:assert/strict';
import { chargerTout } from './aides.mjs';
import { contenuColonne, COLONNES, colonneDuPanneau } from '../src/arborescences.js';
import { PANNEAUX, PANNEAUX_COLONNES, lireEtat, ecrireEtat, etatParDefaut } from '../src/etat.js';
import { grapheDeLaVue, intermediairesPossibles } from '../src/vue.js';
import { modesProposes, aDesComposantes } from '../src/navigation.js';
import { SAUT, demarrer, ouvrir, dessinAJour } from './navigateur.mjs';

const { modele: M } = await chargerTout();
const ANNEES = Object.keys(M.YEARS).map(Number);
const base = (perimetre, year = M.DEFAULT_YEAR) => ({ ...etatParDefaut(M), year, perimetre });
const tous = contenu => {
  const r = [];
  const parcourir = (n, parent) => { r.push({ n, parent }); n.enfants.forEach(e => parcourir(e, n)); };
  contenu.groupes.forEach(g => g.noeuds.forEach(n => parcourir(n, null)));
  return r;
};
const proche = (a, b, tol = 0.02) => Math.abs(a - b) <= tol;

test('colonnes : une fenêtre par titre, dans l’adresse', () => {
  assert.deepEqual(COLONNES.map(c => c.id), ['financeurs', 'modes', 'offreurs', 'intermediaires', 'destinations']);
  for (const p of PANNEAUX_COLONNES) {
    assert.ok(PANNEAUX.includes(p));
    assert.ok(colonneDuPanneau(p));
    const e = lireEtat('?panneau=' + p, M);
    assert.equal(e.panneau, p);
    assert.match(String(ecrireEtat(e, M)), new RegExp('panneau=' + p));
  }
  assert.equal(colonneDuPanneau('explorer'), null);
});

test('colonnes : contenu pour chaque année et chaque périmètre, sans erreur', () => {
  for (const y of ANNEES) for (const p of ['csbm', 'dcsi', 'ondam']) for (const c of COLONNES) {
    const r = contenuColonne(M, base(p, y), c.id);
    assert.ok(r && (r.vide || r.groupes.some(g => g.noeuds.length)), `${y} ${p} ${c.id}`);
  }
  assert.match(contenuColonne(M, base('dcsi'), 'destinations').vide, /CSBM/);
  assert.match(contenuColonne(M, base('ondam'), 'intermediaires').vide, /CSBM/);
  assert.match(contenuColonne(M, base('ondam'), 'modes').vide, /ONDAM/);
});

test('arborescences : niveaux, montants et blocs de la colonne (CSBM)', () => {
  const b = base('csbm');
  const g = M.buildGraph(b.year, { perimetre: 'csbm' });
  // financeurs : « Sécurité sociale, État et collectivités » se décompose en groupes de régimes
  // et État, puis en branches, régimes ou dispositifs (trois niveaux depuis la version 0.29.0)
  const fin = contenuColonne(M, b, 'financeurs');
  assert.deepEqual(fin.niveaux, ['financeur', 'groupe de régimes, État et collectivités locales ou famille de complémentaires', 'branche, régime, dispositif ou organisme']);
  const secu = fin.groupes[0].noeuds.find(n => n.id === 'secu');
  assert.deepEqual(secu.enfants.map(e => e.id), ['amo_rg', 'amo_msa', 'amo_rs', 'etat']);
  assert.equal(secu.niveaux, 3);
  assert.ok(proche(secu.enfants.reduce((s, e) => s + e.montant, 0), secu.montant));
  // offreurs (version 0.80.0) : les trois familles, puis chaque bloc du diagramme, trois niveaux pour les hôpitaux publics
  const off = contenuColonne(M, b, 'offreurs');
  assert.equal(off.niveaux.length, 4);
  const familles = off.groupes[0].noeuds;
  assert.deepEqual(familles.map(n => n.id), ['fam_etablissements', 'fam_ville', 'fam_biens']);
  const racines = familles.flatMap(f => f.enfants);
  assert.deepEqual(racines.map(n => n.id).sort(), Object.values(g.nodes).filter(n => n.col === 1).map(n => n.id).sort());
  for (const f of familles) assert.ok(proche(f.enfants.reduce((s, e) => s + e.montant, 0), f.montant), f.id);
  const hop = racines.find(n => n.id === 'agg_es_pub');
  assert.equal(hop.niveaux, 3);
  assert.deepEqual(hop.enfants.map(e => e.id), ['chu_chr', 'ch']);
  assert.ok(hop.enfants[0].enfants.length > 1 && hop.enfants[0].enfants.every(e => e.membre));
  assert.ok(racines.find(n => n.id === 'agg_biologie').niveaux === 1);
  // montants : les enfants (« Autres » compris) font le parent
  for (const { n } of tous(off)) if (n.enfants.length) assert.ok(proche(n.enfants.reduce((s, e) => s + e.montant, 0), n.montant, 0.05), n.id);
  // destinations : famille › destination
  const dest = contenuColonne(M, b, 'destinations');
  assert.deepEqual(dest.groupes[0].noeuds.map(n => n.id), M.AGG_DEST.filter(d => g.nodes[d.id]).map(d => d.id));
  for (const { n } of tous(dest)) if (n.enfants.length) assert.ok(proche(n.enfants.reduce((s, e) => s + e.montant, 0), n.montant, 0.05), n.id);
});

test('arborescences : chaque bloc s’ouvre zoomé, ou sélectionné dans le zoom de son parent', () => {
  for (const p of ['csbm', 'dcsi', 'ondam']) for (const c of ['financeurs', 'offreurs', 'destinations']) {
    const b = base(p);
    for (const { n, parent } of tous(contenuColonne(M, b, c))) {
      if (!n.etat) { assert.ok(n.membre, `${n.id} : seul « Autres » n’est pas cliquable`); continue; }
      const e = { ...b, ...n.etat };
      assert.equal(e.isoler, true, n.id);
      if (parent && aDesComposantes(M, parent.id, p) && !n.membre) {
        assert.equal(e.entite, parent.id, `${n.id} : zoom du parent`);
        assert.equal(e.selection, n.id);
      } else if (!parent) assert.equal(e.entite, n.id);
      // le bloc figure dans la vue ouverte
      const v = grapheDeLaVue(M, e);
      const id = e.selection || e.entite;
      assert.ok(v.graphe.nodes[id] || (!e.selection && v.entite), `${p} ${c} ${n.id} : présent dans la vue`);
      assert.equal(e.activeFin, null);
    }
  }
});

test('colonnes optionnelles : blocs qui rendent actifs leurs titres', () => {
  const b = base('csbm');
  // modes : chaque bloc cliquable a des modes, et s'ouvre avec eux
  const modes = contenuColonne(M, b, 'modes');
  const cliquables = tous(modes).filter(x => x.n.etat).map(x => x.n);
  assert.ok(cliquables.some(n => n.id === 'mg') && cliquables.some(n => n.id === 'agg_pharma'));
  for (const n of cliquables) {
    assert.ok(modesProposes(M, n.id, 'csbm'), n.id);
    assert.equal(n.etat.modes, true);
    assert.match(n.info, n.id === 'fam_etablissements' ? /^\d+ activités$/ : /^\d+ modes?$/);
    const v = grapheDeLaVue(M, { ...b, ...n.etat });
    assert.ok(Object.values(v.graphe.nodes).some(x => x.col === 0.5), `${n.id} : colonne des modes`);
  }
  // pas de modes : la famille des biens médicaux, une famille de plusieurs offreurs
  assert.ok(!cliquables.some(n => n.id === 'agg_biens' || n.id === 'agg_med'));
  // intermédiaires : chaque bloc s'ouvre avec eux, et ils y figurent
  const inter = contenuColonne(M, b, 'intermediaires');
  assert.deepEqual(inter.groupes.map(g => g.titre), ['Intermédiaires', 'Financeurs', 'Offreurs de soins', 'Destinations']);
  for (const { n } of tous(inter)) {
    if (!n.etat) continue;
    const e = { ...b, ...n.etat };
    assert.ok(intermediairesPossibles(M, e), n.id);
    const v = grapheDeLaVue(M, e);
    assert.ok(Object.values(v.graphe.nodes).some(x => x.kind === 'interm'), `${n.id} : intermédiaires affichés`);
  }
  assert.ok(!tous(inter).some(x => x.n.id === 'agg_med'), 'les médecins ne passent pas par eux');
  // ONDAM : postes rangés par sous-objectif
  const ondam = contenuColonne(M, base('ondam'), 'offreurs');
  assert.deepEqual(ondam.groupes.map(g => g.titre), M.SO.map(s => s.libelle).filter(l => ondam.groupes.some(g => g.titre === l)));
  assert.ok(ondam.groupes[0].noeuds.some(n => n.id === 'ij'));
  // DCSi : postes hors CSBM à part
  const dcsi = contenuColonne(M, base('dcsi'), 'offreurs');
  assert.deepEqual(dcsi.groupes.map(g => g.titre), ['Offreurs de soins (CSBM)', 'Postes hors CSBM']);
});

test('navigateur : boutons « i » des titres de colonnes, fenêtre, bloc ouvert zoomé avec sa fiche', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, contexte, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, volet: 'replie' });
    const parametres = () => new URL(page.url()).searchParams;
    // vue d'ensemble (version 0.71.0) : en-têtes des colonnes optionnelles et leur « ? » masqués
    assert.equal(await page.locator('[data-entete]').count(), 0);
    assert.deepEqual(await page.locator('[data-info]').evaluateAll(l => l.map(e => e.dataset.info)), ['financeurs', 'offreurs', 'destinations']);
    // un bloc qui se prête aux deux colonnes : leurs en-têtes apparaissent
    await page.goto(env.adresse + '?entite=agg_pharma');
    await page.waitForSelector('[data-entete="intermediaires"]');
    // cinq boutons, nommés, à droite des titres (CSBM), dans l'ordre de lecture avec les en-têtes
    const infos = page.locator('[data-info], [data-entete]');
    assert.deepEqual(await infos.evaluateAll(l => l.map(e => e.dataset.info || 'en-tête ' + e.dataset.entete)),
      ['financeurs', 'en-tête modes', 'modes', 'offreurs', 'en-tête intermediaires', 'intermediaires', 'destinations']);
    assert.equal(await page.locator('[data-info="offreurs"]').getAttribute('aria-label'), 'Arborescence des offreurs de soins');
    assert.equal(await page.locator('[data-info="modes"]').getAttribute('role'), 'button');
    // « i » pour les colonnes à arborescence, « ? » pour les colonnes optionnelles (version 0.30.0), au nom
    // accessible distinct de celui du bouton « ? » de l'aide des gestes
    assert.deepEqual(await page.locator('[data-info] text').evaluateAll(l => l.map(t => t.textContent)), ['i', '?', 'i', '?', 'i']);
    assert.equal(await page.locator('[data-info="modes"]').getAttribute('aria-label'), 'Comment afficher les modes de financement');
    assert.equal(await page.locator('[data-info="intermediaires"]').getAttribute('aria-label'), 'Comment afficher les intermédiaires');
    const aide = await page.locator('.hf-aide-bouton').getAttribute('aria-label');
    assert.ok(aide && !['Comment afficher les modes de financement', 'Comment afficher les intermédiaires'].includes(aide), 'noms distincts');
    // au clavier : Entrée ouvre la fenêtre (dans l'adresse), Échap la ferme et rend le focus au bouton
    await page.locator('[data-info="offreurs"]').focus();
    await page.keyboard.press('Enter');
    const fenetre = page.getByRole('dialog', { name: 'Offreurs de soins' });
    await fenetre.waitFor();
    assert.equal(parametres().get('panneau'), 'colonne-offreurs');
    assert.match(await fenetre.textContent(), /Jusqu’à quatre niveaux de zoom : famille d’offreurs › bloc/);
    assert.match(await fenetre.textContent(), /un clic passe des familles aux dix blocs/);
    await page.keyboard.press('Escape');
    await fenetre.waitFor({ state: 'detached' });
    await page.waitForFunction(() => document.activeElement && document.activeElement.dataset.info === 'offreurs');
    // un établissement (niveau 2) : sélectionné dans le zoom de son type, décomposé, fiche ouverte
    await page.locator('[data-info="offreurs"]').click();
    await fenetre.locator('[data-bloc="chu_aphp"]').click();
    await fenetre.waitFor({ state: 'detached' });
    await page.waitForSelector('[data-noeud="chu_aphp"]');
    await dessinAJour(page);
    const p = parametres();
    assert.deepEqual([p.get('entite'), p.get('isoler'), p.get('selection'), p.get('panneau')], ['chu_chr', '1', 'chu_aphp', null]);
    assert.equal((await page.locator('.hf-panneau h2').textContent()).trim(), 'AP-HP');
    await page.waitForFunction(() => document.activeElement && !!document.activeElement.closest('.hf-panneau'));
    // modes : l'offreur s'ouvre avec la colonne des modes ; un filtre est retiré
    await page.goto(env.adresse + '?financeur=menages&panneau=colonne-modes');
    const modes = page.getByRole('dialog', { name: 'Modes de financement' });
    await modes.waitFor();
    await modes.locator('[data-bloc="mg"]').click();
    await modes.waitFor({ state: 'detached' });
    await page.waitForSelector('[data-entete="modes"][aria-pressed="true"]');
    assert.deepEqual([parametres().get('entite'), parametres().get('modes'), parametres().get('financeur')], ['mg', '1', null]);
    // ONDAM : ni modes ni intermédiaires, donc ni leurs titres ni leurs boutons
    await page.goto(env.adresse + '?perimetre=ondam');
    await page.waitForSelector('[data-noeud]');
    assert.deepEqual(await page.locator('[data-info]').evaluateAll(l => l.map(e => e.dataset.info)), ['financeurs', 'offreurs']);
    assert.equal(await page.locator('[data-info="offreurs"]').getAttribute('aria-label'), 'Arborescence des postes de dépenses');
    assert.deepEqual(journal.erreurs, []);
    await contexte.close();
  } finally {
    await env.fermer();
  }
});
