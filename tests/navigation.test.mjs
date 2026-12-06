// Lot 3 — navigation, dans un vrai navigateur (Playwright + Chromium, si
// disponibles) : état dans l'adresse, précédent/suivant, copie du lien, vue
// d'entité, filtres.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SAUT, demarrer, ouvrir, debordement } from './navigateur.mjs';

const AGREGATS = JSON.parse(fs.readFileSync(new URL('../data/agregats.json', import.meta.url), 'utf8'));
const DEF = String(AGREGATS.annee_par_defaut);

test('navigation : adresse, vue d’entité, filtres', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, contexte, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 } });
    const enfonce = async nom => (await page.getByRole('button', { name: nom, exact: true }).first().getAttribute('aria-pressed')) === 'true';
    const parametres = () => new URL(page.url()).searchParams;
    const fenetre = page.locator('.hf-fenetre');

    await t.test('l’adresse restaure l’état au chargement', async () => {
      await page.goto(env.adresse + '?annee=2023&perimetre=dcsi&financeur=menages&style=editorial');
      await page.waitForSelector('[data-noeud]');
      assert.ok(await enfonce('2023') && await enfonce('DCSi') && await enfonce('Éditorial'));
      assert.equal(await page.locator('.hf-root').getAttribute('data-style'), 'editorial');
      assert.match(await page.locator('.hf-filtre').textContent(), /Vue filtrée.*Ménages.*% de la DCSi 2023/s);
    });

    await t.test('un état invalide retombe sur la vue par défaut, sans erreur', async () => {
      await page.goto(env.adresse + '?annee=1900&perimetre=xyz&entite=%3Cb%3E&panneau=fiche&profession=zzz');
      await page.waitForSelector('[data-noeud]');
      assert.ok(await enfonce(DEF) && await enfonce('CSBM'));
      assert.equal(await fenetre.count(), 0);
      assert.equal(await page.locator('.hf-filtre').count(), 0);
    });

    await t.test('chaque réglage est écrit dans l’adresse ; précédent et suivant le restaurent', async () => {
      await page.goto(env.adresse);
      await page.waitForSelector('[data-noeud]');
      await page.getByRole('button', { name: 'ONDAM', exact: true }).click();
      assert.equal(parametres().get('perimetre'), 'ondam');
      await page.getByRole('button', { name: '2022', exact: true }).click();
      assert.equal(parametres().get('annee'), '2022');
      await page.goBack();
      await page.waitForFunction(() => !location.search.includes('annee'));
      assert.ok(await enfonce('ONDAM') && await enfonce(DEF));
      await page.goBack();
      await page.waitForFunction(() => location.search === '');
      assert.ok(await enfonce('CSBM'));
      await page.goForward();
      await page.waitForFunction(() => location.search.includes('ondam'));
      assert.ok(await enfonce('ONDAM'));
      await page.getByRole('button', { name: 'CSBM', exact: true }).click();
    });

    await t.test('vue d’entité : fiche, diagramme centré, sous-graphe, lien', async () => {
      await page.locator('[data-noeud="agg_pharma"]').click();
      await fenetre.waitFor();
      assert.equal(parametres().get('entite'), 'agg_pharma');
      assert.equal(parametres().get('panneau'), 'fiche');
      // précédent : la fiche se ferme ; suivant : elle revient
      await page.goBack();
      await fenetre.waitFor({ state: 'detached' });
      await page.goForward();
      await fenetre.waitFor();
      await page.getByRole('button', { name: 'Voir dans le diagramme' }).click();
      await fenetre.waitFor({ state: 'detached' });
      const bandeau = page.locator('.hf-entite');
      assert.match(await bandeau.textContent(), /Vue centrée sur « Pharmacies/);
      assert.equal(await page.locator('[data-noeud="agg_pharma"]').getAttribute('class'), 'hf-noeud entite');
      const tous = await page.locator('[data-noeud]').count();
      await bandeau.getByRole('button', { name: 'N’afficher que ses flux' }).click();
      assert.equal(parametres().get('isoler'), '1');
      const isoles = await page.locator('[data-noeud]').count();
      assert.ok(isoles < tous, `sous-graphe : ${isoles} nœuds sur ${tous}`);
      assert.ok(!(await page.locator('[data-noeud="agg_es_pub"]').count()), 'les hôpitaux ne sont pas dans le sous-graphe des pharmacies');
      assert.match(await page.locator('.hf-filtre').textContent(), /flux de « Pharmacies/);
      // le lien ouvert dans un autre onglet donne la même vue
      const autre = await contexte.newPage();
      await autre.goto(page.url());
      await autre.waitForSelector('[data-noeud]');
      assert.equal(await autre.locator('[data-noeud]').count(), isoles);
      await autre.close();
      await bandeau.getByRole('button', { name: 'Quitter la vue' }).click();
      assert.equal(parametres().get('entite'), null);
      assert.equal(await page.locator('[data-noeud]').count(), tous);
    });

    await t.test('une entité détaillée affiche la colonne détaillée', async () => {
      await page.goto(env.adresse + '?entite=sage_femmes&panneau=fiche');
      await fenetre.waitFor();
      assert.match(await fenetre.locator('h2').textContent(), /Sages-femmes/);
      await page.keyboard.press('Escape');
      await fenetre.waitFor({ state: 'detached' });
      assert.equal(parametres().get('entite'), null, 'fermer la fiche quitte la vue d’entité');
    });

    await t.test('copier le lien', async () => {
      await contexte.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: env.origine });
      await page.goto(env.adresse + '?perimetre=ondam');
      await page.waitForSelector('[data-noeud]');
      await page.getByRole('button', { name: 'Copier le lien' }).click();
      await page.getByRole('button', { name: 'Lien copié' }).waitFor();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), page.url());
    });

    await t.test('filtre profession : vue détaillée et total de la profession', async () => {
      await page.goto(env.adresse + '?profession=sages_femmes');
      await page.waitForSelector('[data-noeud="sage_femmes"]');
      assert.equal(await page.locator('[data-noeud="agg_paramed"]').count(), 0);
      const t1 = await page.locator('.hf-filtre').textContent();
      assert.match(t1, /profession : Sages-femmes/);
      assert.match(t1, /: \d,\d\s?Md€/, 'montant de la profession, pas du regroupement');
      assert.equal(await debordement(page), 0);
    });

    await t.test('explorer : index par type, recherche au clavier, vue d’entité', async () => {
      await page.goto(env.adresse);
      await page.waitForSelector('[data-noeud]');
      await page.locator('body').press('/');
      const champ = page.getByLabel(/Rechercher un financeur/);
      await champ.waitFor();
      assert.equal(await page.evaluate(() => document.activeElement.id), 'hf-recherche-champ', 'focus dans le champ');
      assert.equal(parametres().get('panneau'), 'explorer');
      for (const titre of ['Périmètres', 'Financeurs', 'Professions', 'Destinations (emploi des ressources)']) {
        assert.ok(await page.getByRole('heading', { name: titre, exact: true }).isVisible(), titre);
      }
      await champ.fill('mutuelles');
      assert.match(await page.locator('.hf-explorer-liste button').first().textContent(), /Organismes complémentaires/);
      assert.match(await page.locator('#hf-recherche-etat').textContent(), /résultat/);
      // flèche bas puis Entrée : ouvre la vue de l'entité
      await champ.press('ArrowDown');
      await page.keyboard.press('Enter');
      await page.locator('#hf-fiche-titre').waitFor();
      assert.equal(parametres().get('entite'), 'amc');
      assert.match(await page.locator('.hf-perspective').textContent(), /Évolution 2021-\d{4}/);
      await page.keyboard.press('Escape');
      // Entrée dans le champ ouvre le premier résultat
      await page.getByRole('button', { name: 'Explorer', exact: true }).click();
      await page.getByLabel(/Rechercher un financeur/).fill('IJ');
      await page.keyboard.press('Enter');
      await page.locator('#hf-fiche-titre').waitFor();
      assert.equal(parametres().get('perimetre'), 'ondam');
      assert.match(await page.locator('#hf-fiche-titre').textContent(), /Indemnités journalières/);
      await page.keyboard.press('Escape');
    });

    await t.test('fiche d’un périmètre', async () => {
      await page.goto(env.adresse + '?entite=perimetre.dcsi&panneau=fiche&perimetre=dcsi');
      await page.locator('#hf-fiche-titre').waitFor();
      assert.match(await page.locator('#hf-fiche-titre').textContent(), /Dépense courante de santé/);
      assert.match(await page.locator('.hf-fenetre').textContent(), /Financement \(publié\)/);
      await page.keyboard.press('Escape');
    });

    await t.test('comparaison d’années : bandeau, diagramme, tableau, adresse', async () => {
      await page.goto(env.adresse);
      await page.waitForSelector('[data-noeud]');
      await page.getByLabel('Comparer à').selectOption('2021');
      assert.equal(parametres().get('comparer'), '2021');
      const b = await page.locator('.hf-comparaison').textContent();
      assert.match(b, /Comparaison 2021 → \d{4}/);
      assert.match(b, /euros courants/);
      assert.ok(await page.locator('.hf-diagramme svg text', { hasText: /Md€ \([+−]\d/ }).count() > 0, 'écarts sur le diagramme');
      await page.getByRole('button', { name: 'Tableau des flux' }).click();
      assert.deepEqual(await page.locator('.hf-fenetre thead th').allTextContents(), ['Origine', 'Destination', 'Montant', '2021', 'Écart', 'Statut']);
      await page.keyboard.press('Escape');
      await page.getByLabel('Comparer à').selectOption('');
      assert.equal(await page.locator('.hf-comparaison').count(), 0);
    });

    await t.test('aucune requête hors origine, aucune erreur en console', () => {
      assert.deepEqual(journal.horsOrigine, []);
      assert.deepEqual(journal.erreurs, []);
    });
  } finally {
    await env.fermer();
  }
});
