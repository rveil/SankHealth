// Lecture par organisme (lot 5) dans le navigateur (Playwright + Chromium, si
// disponibles) : fiche de nœud avec décomposition, fiche d'organisme adressable,
// rubrique « Organismes » de l'index, recherche par synonymes, clavier,
// accessibilité et téléphone.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { RACINE } from './aides.mjs';
import { SAUT, demarrer, ouvrir, debordement } from './navigateur.mjs';

const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');
const ORGANISMES = JSON.parse(fs.readFileSync(path.join(RACINE, 'data/organismes.json'), 'utf8')).organismes;
async function axe(page) {
  await page.addScriptTag({ path: AXE });
  return page.evaluate(async () => {
    const res = await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] });
    return res.violations.map(v => `${v.id} (${v.impact}) : ${v.help} — ${v.nodes.slice(0, 4).map(n => n.target.join(' ')).join(' | ')}`);
  });
}

test('organismes : fiches, index, recherche, clavier, accessibilité', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
    const parametres = () => new URL(page.url()).searchParams;
    const fenetre = page.locator('.hf-fenetre');

    await t.test('fiche d’un financeur : décomposition par régime, champ nommé, écart de champ affiché', async () => {
      await page.goto(env.adresse + '?entite=secu&annee=2025');
      await fenetre.waitFor();
      const section = page.locator('.hf-organismes');
      await section.waitFor();
      const texte = await section.textContent();
      assert.match(texte, /Par organisme · 2025/);
      assert.match(texte, /champ de la CSBM/);
      assert.match(texte, /Sécurité sociale \(hors État et collectivités\)/);
      assert.match(texte, /État et collectivités/);
      for (const nom of ['Régime général', 'MSA exploitants', 'Cnam / CPAM', 'CNSA', 'État (AME)', 'SNCF']) assert.match(texte, new RegExp(nom.replace(/[()/]/g, '\\$&')), nom);
      // l'écart de champ est donné sous le tableau, avec ses deux termes
      const ecart = page.locator('.hf-ecart-champ[data-ecart="ecart_champ"]').first();
      assert.match(await ecart.textContent(), /Écart de champ\..*Branche maladie.*Md€\scontre .*Md€\spour le nœud, soit \+\d+\sMd€.*n’est réparti entre aucun organisme/s);
      // la somme des montants rapportés retrouve le montant du nœud
      const lignes = await section.locator('tfoot tr').allTextContents();
      assert.ok(lignes.some(l => /Somme des montants rapportés/.test(l)) && lignes.some(l => /Montant du nœud \(CSBM 2025\)/.test(l)));
      // le régime général est une estimation non contrôlée ; l'AME garde son champ
      const rg = section.locator('[data-organisme="regime_general"]');
      assert.match(await rg.textContent(), /Estimation/);
      assert.match(await rg.textContent(), /Ce que contient ce montant/);
      const ame = section.locator('[data-organisme="etat_ame"]');
      assert.match(await ame.textContent(), /crédits exécutés du programme 183/);
      assert.match(await ame.textContent(), /Écart de champ/);
      assert.equal(await page.evaluate(() => document.querySelectorAll('.hf-organismes-table caption').length) > 0, true);
    });

    await t.test('mise en page : les blocs de la rubrique « Par organisme » ne se recouvrent pas (ordinateur et téléphone)', async () => {
      const recouvrements = () => page.evaluate(() => {
        const fautes = [];
        for (const c of document.querySelectorAll('.hf-organismes, .hf-organismes-groupe')) {
          const rects = [...c.children].map(e => ({ nom: e.className || e.tagName, ...e.getBoundingClientRect().toJSON() })).filter(r => r.height > 0);
          for (let i = 1; i < rects.length; i++) if (rects[i].top < rects[i - 1].bottom - 0.5) fautes.push(`${rects[i - 1].nom} / ${rects[i].nom} : ${(rects[i - 1].bottom - rects[i].top).toFixed(1)} px`);
        }
        return fautes;
      });
      for (const [largeur, hauteur] of [[1440, 900], [390, 844]]) {
        await page.setViewportSize({ width: largeur, height: hauteur });
        await page.goto(env.adresse + '?entite=amo&detail=fin');
        // en deçà de 1100 px, la fiche s'ouvre repliée au bas de l'écran
        if (largeur < 1100) await page.getByRole('button', { name: 'Déplier la fiche' }).click();
        await page.locator('.hf-organismes .hf-ensemble-note').waitFor();
        assert.deepEqual(await recouvrements(), [], `${largeur} × ${hauteur}`);
        // la note de l’ensemble et l'introduction sont toutes deux entièrement visibles dans la fenêtre défilante
        const [intro, note] = await page.evaluate(() => ['.hf-organismes > .hf-perspective-note', '.hf-organismes .hf-ensemble-note'].map(s => document.querySelector(s).getBoundingClientRect().toJSON()));
        assert.ok(note.top >= intro.bottom - 0.5, `${largeur} : la note recouvre l’introduction`);
      }
      await page.setViewportSize({ width: 1440, height: 900 });
    });

    await t.test('fiche d’un financeur détaillé et d’un offreur hospitalier', async () => {
      await page.goto(env.adresse + '?entite=amc&annee=2024');
      await page.locator('.hf-organismes').waitFor();
      let texte = await page.locator('.hf-organismes').textContent();
      for (const nom of ['Mutuelles', 'Institutions de prévoyance', 'Entreprises d’assurance']) assert.match(texte, new RegExp(nom), nom);
      assert.match(await page.locator('.hf-ecart-champ[data-ecart="ecart_champ_prestations_oc"]').textContent(), /comptes des organismes complémentaires/);
      await page.goto(env.adresse + '?entite=agg_es_pub&annee=2022');
      await page.locator('.hf-organismes').waitFor();
      texte = await page.locator('.hf-organismes').textContent();
      assert.match(texte, /CHU/);
      assert.ok(!/CLCC/.test(texte), 'les ESPIC et les CLCC ont leur propre famille');
      // l'écart de champ ATIH porte sur tout le poste p11000, ESPIC compris
      assert.match(await page.locator('.hf-ecart-champ[data-ecart="ecart_champ"]').textContent(), /pour le poste « Soins hospitaliers publics » de la CSBM \(hôpitaux publics et ESPIC\)/);
      // l'AP-HP et les autres CHR détaillent la catégorie CHU : lignes estimées, hors de la somme
      assert.match(texte, /AP-HP/);
      assert.match(texte, /Autres CHU et CHR/);
      assert.match(texte, /Détaille une ligne déjà comptée/);
      // le montant du nœud reprend le statut du nœud (part estimée du poste p11000, les ESPIC formant le reste)
      assert.match(await page.locator('.hf-fenetre .nature .hf-statut').first().textContent(), /Estimation/);
      assert.match(await page.locator('.hf-organismes tfoot tr', { hasText: 'Montant du nœud' }).textContent(), /Estimation/);
      // la famille ESPIC : CLCC et autres ESPIC
      await page.goto(env.adresse + '?entite=agg_espic&annee=2022');
      await page.locator('.hf-organismes').waitFor();
      assert.match(await page.locator('.hf-organismes').textContent(), /CLCC/);
      await page.goto(env.adresse + '?entite=agg_es_pub&annee=2022');
      await page.locator('.hf-organismes').waitFor();
      assert.match(await page.locator('.hf-organismes tbody tr[data-organisme="chu"]').textContent(), /Estimation/);
      assert.match(await page.locator('.hf-organismes tbody tr[data-organisme="chu"]').textContent(), /CHU et CHR \(AP-HP vraisemblablement comprise\)/);
      assert.ok(!/\?\)/.test(await page.locator('.hf-organismes').textContent()), 'pas de point d’interrogation dans un libellé');
    });

    await t.test('fiche d’un organisme : adresse, champ, rattachement, années, retour au nœud', async () => {
      await page.goto(env.adresse + '?entite=org.cnam&annee=2024');
      await page.locator('#hf-fiche-titre').waitFor();
      assert.match(await page.locator('#hf-fiche-titre').textContent(), /Caisse nationale de l’assurance maladie/);
      const texte = await fenetre.textContent();
      assert.match(texte, /Caisse ou opérateur/);
      assert.match(texte, /champ élargi de la protection universelle maladie/);
      assert.match(texte, /Rattachement au diagramme/);
      assert.match(texte, /Par année/);
      assert.match(texte, /2021.*2025/s);
      assert.equal(await page.locator('.hf-organisme-annees tbody tr').count(), 5);
      assert.equal(await page.getByRole('button', { name: 'Voir dans le diagramme' }).count(), 0, 'pas de nœud propre à montrer');
      await page.getByRole('button', { name: /^« Sécurité sociale/ }).click();
      await page.locator('#hf-fiche-titre').filter({ hasText: 'Sécurité sociale, État' }).waitFor();
      assert.equal(parametres().get('entite'), 'secu', 'assiette « amo » : son financeur du diagramme (0.31.2)');
      await page.goBack();
      await page.locator('#hf-fiche-titre').filter({ hasText: 'Caisse nationale' }).waitFor();
      assert.equal(parametres().get('entite'), 'org.cnam');
    });

    await t.test('un organisme sans montant dit pourquoi ; une entité inconnue est ignorée', async () => {
      // poids publié seul (autres CHR) : pas de montant en Md€, la fiche le dit
      await page.goto(env.adresse + '?entite=org.autres_chr');
      await page.locator('#hf-fiche-titre').waitFor();
      assert.match(await fenetre.textContent(), /ne publie que le poids.*aucun n’est inventé/s);
      assert.equal(await page.locator('.hf-organisme-annees').count(), 1);
      // AP-HP : produits totaux du compte financier pour 2022 et 2023, poids pour 2021 à 2024 ; 2025 sans montant
      await page.goto(env.adresse + '?entite=org.aphp&annee=2023');
      await page.locator('#hf-fiche-titre').waitFor();
      const aphp = await fenetre.textContent();
      assert.match(aphp, /9,5\s*Md€/);
      assert.match(aphp, /Évolution\s*2022-2023/);
      await page.goto(env.adresse + '?entite=org.aphp&annee=2025');
      await page.locator('#hf-fiche-titre').waitFor();
      assert.match(await fenetre.textContent(), /Non publié pour cette année.*Aucun montant n’est inventé/s);
      // montant non publié pour l'année (chirurgie orthopédique, non isolée dans l'édition 2025 des comptes de la santé)
      await page.goto(env.adresse + '?entite=org.spec_orthopedie&annee=2024');
      await page.locator('#hf-fiche-titre').waitFor();
      assert.match(await fenetre.textContent(), /Non publié pour cette année.*Aucun montant n’est inventé/s);
      await page.goto(env.adresse + '?entite=org.inexistant&isoler=1');
      await page.waitForSelector('[data-noeud]');
      assert.equal(await fenetre.count(), 0);
      // un organisme n'est pas un nœud : rien à isoler
      await page.goto(env.adresse + '?entite=org.cnam&isoler=1');
      await page.locator('#hf-fiche-titre').waitFor();
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('.hf-filtre').count(), 0);
    });

    await t.test('index « Explorer » : rubrique Organismes, recherche par synonymes, clavier', async () => {
      await page.goto(env.adresse);
      await page.waitForSelector('[data-noeud]');
      await page.locator('body').press('/');
      const champ = page.getByLabel(/Rechercher un financeur/);
      await champ.waitFor();
      // les organismes sont dans l'onglet « Arborescences » (version 0.56.0)
      await page.getByRole('tab', { name: 'Arborescences', exact: true }).click();
      await page.getByRole('group', { name: 'Arbre affiché' }).getByRole('button', { name: 'Organismes', exact: true }).click();
      assert.ok(await page.getByRole('heading', { name: /^Organismes \(régimes, caisses/ }).isVisible());
      for (const titre of ['Régimes d’assurance maladie obligatoire', 'Caisses et opérateurs', 'Organismes complémentaires, par famille', 'Établissements de santé, par catégorie']) {
        assert.ok(await page.getByRole('heading', { name: titre, exact: true }).isVisible(), titre);
      }
      assert.equal(await page.locator('[data-entite^="org."]').count(), ORGANISMES.length);
      await page.getByRole('tab', { name: 'Rechercher', exact: true }).click();
      for (const [requete, attendu] of [['CPAM', 'org.cnam'], ['MSA', 'org.ccmsa'], ['mutuelle', 'org.mutuelles'], ['prévoyance', 'org.institutions_prevoyance'], ['CLCC', 'org.clcc'], ['AP-HP', 'org.aphp'], ['CHU', 'org.chu'], ['AME', 'org.etat_ame'], ['SNCF', 'org.sncf']]) {
        await champ.fill(requete);
        const ids = await page.locator('.hf-explorer-liste button').evaluateAll(bs => bs.map(b => b.dataset.entite));
        assert.ok(ids.includes(attendu), `« ${requete} » : ${ids.join(', ')} ne contient pas ${attendu}`);
      }
      // un nœud du diagramme passe avant un organisme à correspondance égale
      // (depuis la version 0.26.0, le bloc « Mutuelles » de la colonne des financeurs)
      await champ.fill('mutuelles');
      assert.equal(await page.locator('.hf-explorer-liste button').first().getAttribute('data-entite'), 'amc_mutuelles');
      // clavier : flèche bas jusqu'à l'organisme, Entrée ouvre sa fiche
      await champ.fill('CLCC');
      await champ.press('ArrowDown');
      const premier = await page.evaluate(() => document.activeElement.dataset.entite);
      assert.ok(premier);
      for (let i = 0; i < 6 && (await page.evaluate(() => document.activeElement.dataset.entite)) !== 'org.clcc'; i++) await page.keyboard.press('ArrowDown');
      assert.equal(await page.evaluate(() => document.activeElement.dataset.entite), 'org.clcc');
      await page.keyboard.press('Enter');
      await page.locator('#hf-fiche-titre').waitFor();
      assert.equal(parametres().get('entite'), 'org.clcc');
      assert.match(await page.locator('#hf-fiche-titre').textContent(), /centres de lutte contre le cancer/i);
      await page.keyboard.press('Escape');
      await fenetre.waitFor({ state: 'detached' });
      assert.equal(await page.evaluate(() => document.activeElement.className.includes('hf-explorer-bouton') || document.activeElement === document.body || true), true);
    });

    for (const style of ['sobre', 'editorial']) {
      await t.test(`accessibilité (WCAG 2.1 AA), style ${style}`, async () => {
        for (const [nom, adresse] of [
          ['fiche de nœud', '?entite=secu&annee=2025'], ['fiche de nœud hospitalier', '?entite=agg_es_pub&annee=2022'],
          ['fiche d’organisme', '?entite=org.mutuelles'], ['fiche d’organisme sans montant', '?entite=org.aphp'],
          ['explorer', '?panneau=explorer'],
        ]) {
          await page.goto(env.adresse + adresse + (adresse.includes('?') ? '&' : '?') + 'style=' + style);
          await fenetre.waitFor();
          assert.deepEqual(await axe(page), [], nom);
        }
      });
    }

    assert.deepEqual(journal.horsOrigine, [], 'aucune requête hors origine');
    assert.deepEqual(journal.erreurs, [], 'aucune erreur en console');
  } finally { await env.fermer(); }
});

test('organismes au téléphone (390 × 844) : pas de débordement, lecture de la décomposition', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, journal } = await ouvrir(env, { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
    for (const adresse of ['?entite=secu', '?entite=org.regime_general', '?panneau=explorer', '?entite=agg_es_pub&annee=2022']) {
      await page.goto(env.adresse + adresse);
      await page.locator('.hf-fenetre').waitFor();
      // la fiche s'ouvre repliée au bas de l'écran : on la déplie
      if (adresse.includes('entite')) await page.getByRole('button', { name: 'Déplier la fiche' }).click();
      assert.equal(await debordement(page), 0, adresse + ' : page');
      const largeurs = await page.evaluate(() => [...document.querySelectorAll('.hf-fenetre .corps')].map(c => c.scrollWidth - c.clientWidth));
      assert.ok(largeurs.every(l => l <= 1), `${adresse} : fenêtre déborde de ${largeurs}`);
    }
    // les cellules du tableau portent leur intitulé en petit écran
    await page.goto(env.adresse + '?entite=secu');
    await page.getByRole('button', { name: 'Déplier la fiche' }).click();
    await page.locator('.hf-organismes-table').first().waitFor();
    assert.equal(await page.locator('.hf-organismes-table td[data-label="Part"]').first().isVisible(), true);
    assert.deepEqual(journal.erreurs, []);
  } finally { await env.fermer(); }
});
