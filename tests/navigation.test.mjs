// Lot 3 — navigation, dans un vrai navigateur (Playwright + Chromium, si
// disponibles) : état dans l'adresse, précédent/suivant, copie du lien, vue
// d'entité, filtres.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SAUT, demarrer, ouvrir, debordement, partager, dessinAJour, vueTableau } from './navigateur.mjs';

const AGREGATS = JSON.parse(fs.readFileSync(new URL('../data/agregats.json', import.meta.url), 'utf8'));
const DEF = String(AGREGATS.annee_par_defaut);
const ETAPES = JSON.parse(fs.readFileSync(new URL('../data/parcours.json', import.meta.url), 'utf8')).parcours.find(p => p.type === 'demo').etapes.length;

test('navigation : adresse, vue d’entité, filtres', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const { page, contexte, journal } = await ouvrir(env, { viewport: { width: 1440, height: 900 } });
    // année provisoire (0.81) : nom accessible « 2025, données provisoires »
    const enfonce = async nom => (await page.getByRole('button', { name: new RegExp(`^${nom}(, données provisoires)?$`) }).first().getAttribute('aria-pressed')) === 'true';
    const parametres = () => new URL(page.url()).searchParams;
    // fenêtres (tableau, limites, « Explorer », aide) : le panneau de la fiche n'en est pas une
    const fenetre = page.locator('.hf-fenetre:not(.hf-panneau)');

    await t.test('l’adresse restaure l’état au chargement', async () => {
      await page.goto(env.adresse + '?annee=2023&perimetre=dcsi&financeur=menages&style=editorial');
      await page.waitForSelector('[data-noeud]');
      // l'année : puces, ou liste quand un filtre est actif (barre chargée, version 0.78.0)
      assert.ok((await page.locator('#hf-annee').inputValue()) === '2023' && await enfonce('DCSi') && (await page.locator('[data-filtre="style"] .hf-filtre-valeur').textContent()).trim() === 'Éditorial');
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

    await t.test('sélection : bloc mis en avant, fiche dans le panneau latéral, adresse ; la croix désélectionne', async () => {
      const panneau = page.locator('.hf-panneau');
      // au cran des dix blocs (version 0.80.0)
      await page.goto(env.adresse + '?detail=off');
      await page.waitForSelector('[data-noeud="agg_pharma"]');
      await page.locator('[data-noeud="agg_pharma"]').click();
      await panneau.waitFor();
      assert.equal(parametres().get('entite'), 'agg_pharma');
      assert.equal(parametres().get('panneau'), null, 'la fiche suit la sélection, hors de l’adresse');
      assert.equal(parametres().get('isoler'), null, 'un premier clic sélectionne, sans zoomer');
      // panneau non modal, à droite du diagramme, qui reste visible
      assert.equal(await page.locator('.hf-voile').count(), 0);
      assert.equal(await page.getByRole('dialog').count(), 0);
      assert.equal(await page.getByRole('region', { name: /Pharmacies/ }).count(), 1, 'région nommée');
      await dessinAJour(page);
      const [d, f] = [await page.locator('.hf-diagramme').boundingBox(), await panneau.boundingBox()];
      assert.ok(d.x + d.width <= f.x + 0.5 && d.width > 700, `diagramme à gauche du panneau (${d.x + d.width} ; ${f.x})`);
      // fil d'Ariane allégé : le bloc, son montant et son statut ; ni « Zoomer » ni « Désélectionner » dans le bandeau
      const bandeau = page.locator('.hf-entite');
      // version 0.80.0 : la famille d'offreurs précède le bloc
      assert.match(await bandeau.textContent(), /^Vue d’ensembleBiens médicauxPharmacies \/ médicaments\s:\s[\d,]+\sMd€ Officiel$/);
      assert.equal(await bandeau.locator('[aria-current="location"]').textContent(), 'Pharmacies / médicaments');
      assert.deepEqual(await bandeau.getByRole('button').allTextContents(), ['Vue d’ensemble', 'Biens médicaux']);
      assert.equal(await page.locator('[data-noeud="agg_pharma"]').getAttribute('class'), 'hf-noeud entite');
      assert.equal(await panneau.getByRole('button', { name: 'Zoomer' }).count(), 0, 'plus de « Zoomer » dans la fiche (0.71.0) : second clic sur le bloc');
      // précédent : la sélection est quittée ; suivant : elle revient
      await page.goBack();
      await panneau.waitFor({ state: 'detached' });
      assert.equal(parametres().get('entite'), null);
      await page.goForward();
      await panneau.waitFor();
      // la croix ferme la fiche et quitte la sélection
      await page.getByRole('button', { name: 'Fermer la fiche et revenir à la vue d’ensemble' }).click();
      await panneau.waitFor({ state: 'detached' });
      assert.equal(parametres().get('entite'), null);
      assert.equal(await page.locator('.hf-entite').count(), 0);
      // version 0.80.0 (revue d'ergonomie, M9) : le focus revient au bloc de la fiche
      await page.waitForFunction(() => document.activeElement && document.activeElement.dataset.noeud === 'agg_pharma');
      // Échap aussi ; un ancien lien « panneau=fiche » ouvre la sélection, sans fenêtre
      await page.goto(env.adresse + '?entite=agg_pharma&panneau=fiche');
      await panneau.waitFor();
      assert.equal(await fenetre.count(), 0, 'aucune fenêtre');
      await page.keyboard.press('Escape');
      await panneau.waitFor({ state: 'detached' });
      assert.equal(parametres().get('entite'), null);
    });

    await t.test('zoom : second clic, sous-graphe, en-têtes des colonnes optionnelles, lien ; « Vue d’ensemble »', async () => {
      const bandeau = page.locator('.hf-entite');
      const entete = cle => page.locator(`[data-entete="${cle}"]`);
      await page.goto(env.adresse + '?detail=off'); // cran des dix blocs (version 0.80.0)
      await page.waitForSelector('[data-noeud]');
      const tous = await page.locator('[data-noeud]').count();
      // vue d'ensemble : les deux en-têtes optionnels sont masqués (version 0.71.0), sans intermédiaires
      assert.equal(await entete('modes').count(), 0);
      assert.equal(await entete('intermediaires').count(), 0);
      assert.equal(await page.locator('[data-noeud="grossistes"]').count(), 0, 'intermédiaires masqués par défaut');
      await page.locator('[data-noeud="agg_pharma"]').click();
      assert.equal(await entete('modes').getAttribute('role'), 'button', 'un offreur qui a des modes, sélectionné');
      assert.equal(await entete('intermediaires').getAttribute('role'), 'button', 'un bloc dont les flux passent par eux, sélectionné');
      assert.match(await entete('intermediaires').locator('title').textContent(), /^Zoomer sur « Pharmacies/);
      await page.locator('[data-noeud="agg_pharma"]').click();
      await page.waitForFunction(() => new URLSearchParams(location.search).get('isoler') === '1');
      await dessinAJour(page);
      const isoles = await page.locator('[data-noeud]').count();
      assert.ok(isoles < tous, `sous-graphe : ${isoles} nœuds sur ${tous}`);
      assert.ok(!(await page.locator('[data-noeud="agg_es_pub"]').count()), 'les hôpitaux ne sont pas dans le zoom sur les pharmacies');
      // zoom : un seul bandeau (celui de l'entité), sans bandeau « Vue filtrée » ; sans composantes, ses flux seuls (pas de modes d'office)
      assert.match(await bandeau.textContent(), /Vue d’ensemble.*Pharmacies.*Md€/s);
      assert.equal(await page.locator('.hf-filtre').count(), 0);
      assert.equal(await page.getByLabel('Décomposer').count(), 0, 'plus de sélecteur « Décomposer »');
      assert.equal(parametres().get('modes'), null, 'pas de modes d’office');
      assert.ok(await page.locator('[data-noeud="agg_pharma"]').count(), 'flux seuls : le bloc lui-même');
      assert.equal(await page.locator('.hf-panneau').getByRole('button', { name: 'Zoomer' }).count(), 0, 'pas de « Zoomer » sur le bloc déjà zoomé');
      // en-tête « Intermédiaires » : les grossistes-répartiteurs, sur demande ; un second clic les retire
      assert.equal(await entete('intermediaires').getAttribute('aria-pressed'), 'false');
      await entete('intermediaires').click();
      await page.waitForSelector('[data-noeud="grossistes"]');
      assert.equal(parametres().get('intermediaires'), '1');
      assert.equal(await entete('intermediaires').getAttribute('aria-pressed'), 'true');
      await entete('intermediaires').click();
      await page.waitForFunction(() => !location.search.includes('intermediaires'));
      // en-tête « Modes de rémunération » : la colonne des modes ; un second clic la retire
      await entete('modes').click();
      await page.waitForSelector('[data-col="0.5"]');
      assert.equal(parametres().get('modes'), '1');
      assert.equal(await entete('modes').getAttribute('aria-pressed'), 'true');
      await entete('modes').click();
      await page.waitForFunction(() => !location.search.includes('modes'));
      // le lien ouvert dans un autre onglet donne la même vue
      const n = await page.locator('[data-noeud]').count();
      const autre = await contexte.newPage();
      await autre.goto(page.url());
      await autre.waitForSelector('[data-noeud]');
      assert.equal(await autre.locator('[data-noeud]').count(), n);
      await autre.close();
      // « Vue d'ensemble » : ni zoom ni sélection
      await bandeau.getByRole('button', { name: 'Vue d’ensemble' }).click();
      await page.waitForFunction(() => !location.search.includes('entite'));
      assert.equal(await page.locator('[data-noeud]').count(), tous);
      assert.equal(await page.locator('.hf-entite').count(), 0);
    });

    // Trois niveaux de détail des offreurs : famille › type › membre.
    await t.test('niveaux : zoom décomposé, sélection dans le zoom, fil d’Ariane, Échap, membre, anciens liens, Explorer', async () => {
      const bandeau = page.locator('.hf-entite');
      const panneau = page.locator('.hf-panneau');
      const colonne1 = () => page.locator('[data-noeud][data-col="1"]').evaluateAll(ns => ns.map(n => n.dataset.noeud).sort());
      // ancien lien d'une vue isolée : le zoom est décomposé d'office
      await page.goto(env.adresse + '?entite=ch&isoler=1');
      await page.waitForSelector('[data-noeud="ch_moins_20"]');
      await dessinAJour(page);
      assert.match(await bandeau.textContent(), /^Vue d’ensembleÉtablissements de santéHôpitaux publicsCentres hospitaliers\s:\s[\d,]+\sMd€ Estimé$/);
      assert.equal(await page.locator('.hf-bandeau').count(), 1, 'zoom : un seul bandeau');
      assert.equal(await page.getByLabel('Décomposer').count(), 0);
      assert.equal(await page.locator('[data-entete="modes"]').getAttribute('role'), 'button', 'les modes, par l’en-tête du diagramme');
      assert.equal(parametres().get('detailler'), '1');
      assert.deepEqual(await colonne1(), ['ch_20_70', 'ch_70_150', 'ch_moins_20', 'ch_plus_150']);
      assert.equal(await bandeau.locator('[aria-current="location"]').textContent(), 'Centres hospitaliers');
      // un membre : un clic le sélectionne dans le zoom (fiche de niveau 2), un second zoome sur lui
      await page.locator('[data-noeud="ch_70_150"]').click();
      await panneau.locator('#hf-fiche-titre', { hasText: /70 à 150/ }).waitFor();
      assert.equal(parametres().get('entite'), 'ch');
      assert.equal(parametres().get('selection'), 'ch_70_150');
      assert.equal(parametres().get('detailler'), '1');
      assert.deepEqual(await colonne1(), ['ch_20_70', 'ch_70_150', 'ch_moins_20', 'ch_plus_150'], 'la sélection garde le zoom');
      assert.match(await panneau.textContent(), /Niveau 2 · Centres hospitaliers.*appliquée au montant de l’offreur.*Emplois : faute de profil propre/s);
      assert.deepEqual(await bandeau.locator('.hf-ariane li').allTextContents(), ['Vue d’ensemble', 'Établissements de santé', 'Hôpitaux publics', 'Centres hospitaliers', 'Centres hospitaliers de 70 à 150 M€ de produits'], 'la sélection, dernier élément du fil');
      await page.locator('[data-noeud="ch_70_150"]').click();
      await page.waitForFunction(() => new URLSearchParams(location.search).get('entite') === 'ch_70_150');
      assert.deepEqual(await colonne1(), ['ch_70_150']);
      assert.equal(parametres().get('selection'), null);
      assert.deepEqual(await bandeau.locator('.hf-ariane li').allTextContents(), ['Vue d’ensemble', 'Établissements de santé', 'Hôpitaux publics', 'Centres hospitaliers', 'Centres hospitaliers de 70 à 150 M€ de produits']);
      // remonter d'un niveau : l'offreur, décomposé, le membre quitté sélectionné
      await bandeau.getByRole('button', { name: 'Centres hospitaliers', exact: true }).click();
      await page.waitForSelector('[data-noeud="ch_moins_20"]');
      assert.equal(parametres().get('entite'), 'ch');
      assert.equal(parametres().get('detailler'), '1');
      assert.equal(parametres().get('selection'), 'ch_70_150');
      // Échap (comme un clic dans le vide), pas à pas : la sélection dans le zoom, un niveau de zoom
      // (la famille, par type, avec la fiche du niveau au-dessus), puis la vue d'ensemble
      await page.locator('body').click({ position: { x: 5, y: 5 } });
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !location.search.includes('selection'));
      assert.equal(parametres().get('entite'), 'ch');
      assert.match(await panneau.locator('#hf-fiche-titre').textContent(), /^Centres hospitaliers$/, 'la fiche du bloc zoomé');
      await page.keyboard.press('Escape');
      await page.waitForSelector('[data-noeud="chu_chr"]');
      assert.equal(parametres().get('entite'), 'agg_es_pub');
      assert.equal(parametres().get('isoler'), '1');
      assert.equal(parametres().get('selection'), null, 'la fiche du niveau au-dessus, sans sélection');
      assert.match(await panneau.locator('#hf-fiche-titre').textContent(), /^Hôpitaux publics$/);
      assert.deepEqual(await colonne1(), ['ch', 'chu_chr']);
      // version 0.80.0 : la famille d'offreurs, puis la vue d'ensemble
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => new URLSearchParams(location.search).get('entite') === 'fam_etablissements');
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !location.search.includes('entite'));
      await panneau.waitFor({ state: 'detached' });
      // précédent et suivant parcourent les niveaux
      await page.goBack();
      await page.waitForFunction(() => new URLSearchParams(location.search).get('entite') === 'fam_etablissements' && location.search.includes('isoler'));
      await page.goBack();
      await page.waitForFunction(() => new URLSearchParams(location.search).get('entite') === 'agg_es_pub' && location.search.includes('isoler'));
      await page.goBack();
      await page.waitForFunction(() => new URLSearchParams(location.search).get('entite') === 'ch' && !location.search.includes('selection'));
      await page.goBack();
      await page.waitForFunction(() => new URLSearchParams(location.search).get('selection') === 'ch_70_150');
      await page.goForward();
      await page.waitForFunction(() => new URLSearchParams(location.search).get('entite') === 'ch' && !location.search.includes('selection'));
      await page.goForward();
      await page.waitForFunction(() => new URLSearchParams(location.search).get('entite') === 'agg_es_pub' && location.search.includes('isoler'));
      await page.goForward();
      await page.waitForFunction(() => new URLSearchParams(location.search).get('entite') === 'fam_etablissements');
      await page.goForward();
      await page.waitForFunction(() => !location.search.includes('entite'));
      // ancien lien d'un membre : zoom sur ses flux ; Échap remonte à son offreur décomposé
      await page.goto(env.adresse + '?entite=chu_hcl');
      await page.waitForSelector('[data-noeud="chu_hcl"]');
      assert.equal(parametres().get('isoler'), '1', 'un membre n’existe que dans un zoom');
      await page.keyboard.press('Escape');
      await page.waitForSelector('[data-noeud="chu_aphp"]');
      assert.equal(parametres().get('entite'), 'chu_chr');
      assert.equal(parametres().get('selection'), null, 'la fiche de l’offreur, sans sélection');
      // catégorie de la vue détaillée (CLCC, version 0.31.2) : sélectionnée sans zoom
      await page.goto(env.adresse + '?entite=clcc');
      await page.waitForSelector('[data-noeud="clcc"]');
      assert.equal(parametres().get('isoler'), null);
      await page.waitForSelector('[data-noeud="taxis"]');
      // anciens liens (version 0.8.0) : la composante qui reprend l'AP-HP (depuis la version 0.10.0), l'offreur qui absorbe les autres établissements publics
      await page.goto(env.adresse + '?entite=aphp&isoler=1');
      await page.waitForSelector('[data-noeud="chu_aphp"]');
      assert.equal(parametres().get('entite'), 'chu_aphp');
      assert.deepEqual(await colonne1(), ['chu_aphp']);
      await page.goto(env.adresse + '?entite=autres_pub&isoler=1');
      await page.waitForSelector('[data-noeud="ch_moins_20"]');
      assert.equal(parametres().get('entite'), 'ch');
      // Explorer : un membre est sélectionné dans le zoom décomposé de son offreur, sa fiche dans le panneau
      await page.locator('body').press('/');
      await page.getByLabel(/Rechercher un financeur/).fill('taxis');
      await page.locator('.hf-explorer-liste [data-entite="taxis"]').click();
      await page.waitForSelector('[data-noeud="taxis"]');
      assert.equal(parametres().get('entite'), 'transports');
      assert.equal(parametres().get('detailler'), '1');
      assert.equal(parametres().get('selection'), 'taxis');
      assert.deepEqual(await colonne1(), ['ambulances_vsl', 'taxis']);
      assert.match(await panneau.locator('#hf-fiche-titre').textContent(), /Taxis/);
      assert.equal(await page.getByRole('dialog').count(), 0, 'Explorer est fermé');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'hf-fiche-titre', 'le focus passe au panneau');
      // Échap quitte la sélection et garde le zoom, dont la fiche s'affiche
      await page.keyboard.press('Escape');
      await page.waitForFunction(() => !location.search.includes('selection'));
      assert.equal(parametres().get('entite'), 'transports');
      assert.deepEqual(await colonne1(), ['ambulances_vsl', 'taxis']);
      assert.match(await panneau.locator('#hf-fiche-titre').textContent(), /Transporteurs sanitaires/);
      assert.equal(await debordement(page), 0);
    });

    await t.test('double-clic et clavier : zoom direct, Entrée puis Entrée', async () => {
      await page.goto(env.adresse + '?detail=off'); // cran des dix blocs (version 0.80.0)
      await page.waitForSelector('[data-noeud]');
      await page.locator('[data-noeud="agg_es_pub"]').dblclick();
      await page.waitForSelector('[data-noeud="chu_chr"]');
      assert.equal(parametres().get('entite'), 'agg_es_pub');
      assert.equal(parametres().get('detailler'), '1');
      await page.waitForTimeout(700);
      await page.locator('[data-noeud="chu_chr"]').dblclick();
      await page.waitForSelector('[data-noeud="chu_aphp"]');
      assert.equal(parametres().get('entite'), 'chu_chr', 'un double-clic zoome d’un seul niveau');
      // clavier : Entrée sélectionne, Entrée à nouveau zoome ; le focus suit
      await page.goto(env.adresse + '?detail=off');
      await page.waitForSelector('[data-noeud]');
      await page.locator('[data-noeud="agg_es_pub"]').focus();
      await page.keyboard.press('Enter');
      await page.waitForFunction(() => new URLSearchParams(location.search).get('entite') === 'agg_es_pub');
      assert.equal(await page.evaluate(() => document.activeElement.dataset.noeud), 'agg_es_pub', 'le focus reste sur le bloc');
      assert.match(await page.locator('p[role="status"].hf-invisible').textContent(), /sélectionné ; Entrée à nouveau pour zoomer/);
      await page.keyboard.press('Enter');
      await page.waitForSelector('[data-noeud="chu_chr"]');
      assert.equal(parametres().get('isoler'), '1');
      assert.equal(await page.evaluate(() => document.activeElement.dataset.col), '1', 'le focus passe à la décomposition');
    });

    await t.test('une entité détaillée affiche la colonne détaillée et sa fiche ; Échap la désélectionne', async () => {
      const panneau = page.locator('.hf-panneau');
      await page.goto(env.adresse + '?entite=sage_femmes');
      await panneau.waitFor();
      assert.match(await panneau.locator('h2').textContent(), /Sages-femmes/);
      assert.equal(await page.locator('[data-noeud="sage_femmes"]').count(), 1);
      await page.keyboard.press('Escape');
      await panneau.waitFor({ state: 'detached' });
      assert.equal(parametres().get('entite'), null);
    });

    await t.test('copier le lien', async () => {
      await contexte.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: env.origine });
      await page.goto(env.adresse + '?perimetre=ondam');
      await page.waitForSelector('[data-noeud]');
      await partager(page, 'Copier le lien');
      await page.getByRole('button', { name: 'Lien copié' }).waitFor();
      assert.equal(await page.evaluate(() => navigator.clipboard.readText()), page.url());
    });

    await t.test('ancienne adresse « profession » : filtre de l’offreur, vue détaillée et total', async () => {
      await page.goto(env.adresse + '?profession=sages_femmes');
      await page.waitForSelector('[data-noeud="sage_femmes"]');
      assert.equal(await page.locator('[data-noeud="agg_paramed"]').count(), 0);
      const t1 = await page.locator('.hf-filtre').textContent();
      assert.match(t1, /offreur : Sages-femmes/);
      assert.match(t1, /: \d{3}\s?M€/, 'montant de la profession (sous 1 Md€, en millions), pas du regroupement');
      assert.equal(await debordement(page), 0);
    });

    await t.test('explorer : onglets, arborescences, recherche au clavier, vue d’entité', async () => {
      await page.goto(env.adresse);
      await page.waitForSelector('[data-noeud]');
      await page.locator('body').press('/');
      const champ = page.getByLabel(/Rechercher un financeur/);
      await champ.waitFor();
      assert.equal(await page.evaluate(() => document.activeElement.id), 'hf-recherche-champ', 'focus dans le champ');
      assert.equal(parametres().get('panneau'), 'explorer');
      // onglets (version 0.56.0) : flèches du clavier, les arbres dans « Arborescences »
      const onglet = nom => page.getByRole('tab', { name: nom, exact: true });
      assert.equal(await onglet('Rechercher').getAttribute('aria-selected'), 'true');
      await onglet('Rechercher').focus();
      await page.keyboard.press('ArrowRight');
      assert.equal(await onglet('Arborescences').getAttribute('aria-selected'), 'true');
      assert.equal(await page.evaluate(() => document.activeElement.id), 'hf-onglet-arborescences', 'le focus suit l’onglet');
      assert.equal(await page.getByRole('tabpanel').getAttribute('aria-labelledby'), 'hf-onglet-arborescences');
      // une rangée de huit puces (boutons à bascule) et un seul arbre à la fois (version 0.59.0) ; Financeurs par défaut
      const puces = page.getByRole('group', { name: 'Arbre affiché' }).getByRole('button');
      assert.deepEqual(await puces.allTextContents(), ['Périmètres', 'Financeurs', 'Modes', 'Offreurs', 'Intermédiaires', 'Destinations', 'Pathologies', 'Métiers']);
      const puce = nom => page.getByRole('group', { name: 'Arbre affiché' }).getByRole('button', { name: nom, exact: true });
      assert.equal(await puce('Financeurs').getAttribute('aria-pressed'), 'true');
      assert.equal(await page.getByRole('heading', { level: 3 }).count(), 1, 'un seul arbre');
      for (const [nom, titre] of [['Périmètres', 'Périmètres'], ['Modes', 'Modes de rémunération'], ['Offreurs', 'Offreurs de soins'], ['Intermédiaires', 'Intermédiaires'], ['Destinations', 'Destinations'], ['Métiers', 'Métiers'], ['Financeurs', 'Financeurs']]) {
        await puce(nom).click();
        assert.equal(await puce(nom).getAttribute('aria-pressed'), 'true', nom);
        assert.equal(await page.getByRole('heading', { level: 3 }).textContent(), titre);
      }
      // le choix tient d'un onglet à l'autre tant qu'« Explorer » est ouvert
      await puce('Destinations').click();
      await onglet('Questions').click();
      await onglet('Arborescences').click();
      assert.equal(await puce('Destinations').getAttribute('aria-pressed'), 'true');
      await onglet('Arborescences').focus();
      await page.keyboard.press('End');
      assert.equal(await onglet('Questions').getAttribute('aria-selected'), 'true');
      await page.keyboard.press('ArrowRight');
      assert.equal(await onglet('Rechercher').getAttribute('aria-selected'), 'true', 'les flèches bouclent');
      assert.equal(await onglet('Arborescences').getAttribute('tabindex'), '-1', 'seul l’onglet actif est dans l’ordre de tabulation');
      await champ.fill('complémentaires');
      assert.match(await page.locator('.hf-explorer-liste button').first().textContent(), /Organismes complémentaires/);
      assert.match(await page.locator('#hf-recherche-etat').textContent(), /résultat/);
      // flèche bas puis Entrée : ouvre la vue de l'entité
      await champ.press('ArrowDown');
      await page.keyboard.press('Enter');
      await page.locator('#hf-fiche-titre').waitFor();
      assert.equal(parametres().get('entite'), 'amc');
      assert.match(await page.locator('[data-ratio="evolution"]').textContent(), /Évolution 2021-\d{4}/);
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
      await vueTableau(page);
      assert.deepEqual(await page.locator('#hf-tableau-vue thead th').allTextContents(), ['Origine', 'Destination', 'Montant', '2021', 'Écart', 'Sens', 'Statut']);
      await page.keyboard.press('Escape');
      await page.getByLabel('Comparer à').selectOption('');
      assert.equal(await page.locator('.hf-comparaison').count(), 0);
    });

    // Relecture de supervision : un montant de flux ne recouvre ni un libellé
    // de nœud, ni un nœud, ni un autre montant.
    await t.test('montants des flux : aucun recouvrement', async () => {
      for (const q of ['?entite=mg&detail=off&isoler=1', '?financeur=amc', '?entite=agg_es_pub', '?profession=medecins']) {
        await page.goto(env.adresse + q);
        await page.waitForSelector('[data-noeud]');
        await page.mouse.move(2, 2);
        const r = await page.evaluate(() => {
          const svg = document.querySelector('.hf-diagramme svg');
          const b = el => el.getBoundingClientRect();
          const coupe = (p, q) => p.left < q.right - 1 && q.left < p.right - 1 && p.top < q.bottom - 1 && q.top < p.bottom - 1;
          const montants = [...svg.querySelectorAll('text[data-montant]')].map(t => ({ t: t.textContent, r: b(t) }));
          const libelles = [...svg.querySelectorAll('text[data-col]')].filter(t => t.textContent.trim()).map(t => ({ t: t.textContent, r: b(t) }));
          const noeuds = [...svg.querySelectorAll('[data-noeud] rect:first-child')].map(x => ({ t: x.parentElement.dataset.noeud, r: b(x) }));
          const fautes = [];
          montants.forEach((m, i) => {
            for (const l of [...libelles, ...noeuds]) if (coupe(m.r, l.r)) fautes.push(`« ${m.t} » sur « ${l.t} »`);
            for (const n of montants.slice(i + 1)) if (coupe(m.r, n.r)) fautes.push(`« ${m.t} » sur « ${n.t} »`);
          });
          return { n: montants.length, fautes };
        });
        assert.deepEqual(r.fautes, [], q);
        assert.ok(r.n > 0, `${q} : des montants restent affichés`);
      }
    });

    await t.test('téléphone : le lien d’une vue d’entité montre son montant sans défilement', async () => {
      const { page: tel, contexte: ctel } = await ouvrir(env, { volet: 'replie', viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
      await tel.goto(env.adresse + '?entite=mk');
      await tel.waitForSelector('[data-noeud]');
      const bandeau = tel.locator('.hf-entite');
      assert.match(await bandeau.textContent(), /Masseurs-kinés.*\d+,\d\s?Md€\s(Officiel|Calculé|Estimé)$/s);
      const r = await bandeau.boundingBox();
      assert.ok(r.y + r.height <= 844, `bandeau visible sans défilement (bas à ${r.y + r.height})`);
      assert.equal(await debordement(tel), 0);
      await ctel.close();
    });

    await t.test('démo : bouton « Démo », étapes, flèches du clavier, lien, montants injectés', async () => {
      await page.goto(env.adresse);
      await page.waitForSelector('[data-noeud]');
      await page.getByRole('button', { name: 'Démo', exact: true }).click();
      const carte = page.locator('.hf-carte-parcours');
      await carte.waitFor();
      assert.match(await carte.textContent(), new RegExp(`étape 1 sur ${ETAPES}.*CSBM.*\\d+\\s?Md€`, 's'));
      assert.equal(parametres().get('parcours'), 'demo');
      assert.equal(parametres().get('etape'), '1');
      // la carte se range à côté du diagramme, sans le recouvrir
      const [d, c] = [await page.locator('.hf-diagramme').boundingBox(), await carte.boundingBox()];
      assert.ok(c.x >= d.x + d.width - 0.5, `carte à droite du diagramme (${d.x + d.width} ; ${c.x})`);
      await carte.getByRole('button', { name: 'Suivant →' }).click();
      assert.equal(parametres().get('etape'), '2');
      assert.equal(parametres().get('couleurs'), 'amont', 'l’étape fixe l’état de l’outil');
      assert.doesNotMatch(await carte.textContent(), /\{\w+\}/, 'aucun gabarit non résolu');
      // flèches du clavier : étape suivante, étape précédente
      await page.locator('body').click({ position: { x: 5, y: 5 } });
      await page.keyboard.press('ArrowRight');
      await page.waitForFunction(() => new URLSearchParams(location.search).get('etape') === '3');
      assert.equal(parametres().get('entite'), 'agg_es_pub');
      await page.keyboard.press('ArrowLeft');
      await page.waitForFunction(() => new URLSearchParams(location.search).get('etape') === '2');
      // le lien d'une étape rouvre la même étape
      const autre = await contexte.newPage();
      await autre.goto(page.url());
      await autre.locator('.hf-carte-parcours').waitFor();
      assert.match(await autre.locator('.hf-carte-parcours').textContent(), new RegExp(`étape 2 sur ${ETAPES}`));
      await autre.close();
      await page.goBack();
      await page.waitForFunction(() => new URLSearchParams(location.search).get('etape') === '3');
      await carte.getByRole('button', { name: 'Quitter la démo' }).click();
      assert.equal(await carte.count(), 0);
      assert.equal(parametres().get('parcours'), null);
      // dernière étape : retour à la vue par défaut, « Terminer » ferme la carte
      await page.goto(env.adresse + '?demo=' + ETAPES);
      await carte.waitFor();
      assert.match(await carte.textContent(), new RegExp(`étape ${ETAPES} sur ${ETAPES}`));
      await carte.getByRole('button', { name: 'Terminer' }).click();
      assert.equal(await carte.count(), 0);
      assert.equal(page.url(), env.adresse, 'vue par défaut');
    });

    await t.test('questions d’« Explorer » : vue, carte, retour aux questions', async () => {
      await page.goto(env.adresse);
      await page.waitForSelector('[data-noeud]');
      await page.getByRole('button', { name: 'Explorer', exact: true }).click();
      await page.getByRole('tab', { name: 'Questions' }).click();
      const questions = page.locator('[data-question]');
      assert.ok(await questions.count() >= 6);
      await page.locator('[data-question="reste-a-charge"]').click();
      await fenetre.waitFor({ state: 'detached' });
      const carte = page.locator('.hf-carte-parcours');
      await carte.waitFor();
      assert.match(await carte.textContent(), /^\s*Question.*Que reste-t-il à la charge des ménages\s\?.*\d+\s?Md€/s);
      assert.doesNotMatch(await carte.textContent(), /étape/);
      assert.equal(parametres().get('parcours'), 'reste-a-charge');
      assert.equal(parametres().get('financeur'), 'menages');
      assert.match(await page.locator('.hf-filtre').textContent(), /Vue filtrée/);
      await carte.getByRole('button', { name: 'Autres questions' }).click();
      await fenetre.waitFor();
      assert.equal(await carte.count(), 0);
      assert.equal(await page.getByRole('tab', { name: 'Questions' }).getAttribute('aria-selected'), 'true', '« Autres questions » rouvre l’onglet « Questions »');
      await page.locator('[data-question="arrets-de-travail"]').click();
      await carte.waitFor();
      assert.equal(parametres().get('perimetre'), 'ondam');
      assert.equal(parametres().get('entite'), 'ij');
      assert.equal(parametres().get('financeur'), null, 'une question repart de la vue par défaut');
      await carte.getByRole('button', { name: 'Fermer la question' }).click();
      assert.equal(await carte.count(), 0);
      assert.equal(parametres().get('parcours'), null);
    });

    // Un lien qui ne porte que la lecture applique l'état de l'étape affichée ;
    // les liens des anciens parcours par profil de lecteur ouvrent la démo.
    await t.test('démo : lien direct, raccourci « ?demo », anciens liens de parcours', async () => {
      for (const [q, etape, entite] of [['?parcours=demo&etape=3', '3', 'agg_es_pub'], ['?demo=3', '3', 'agg_es_pub']]) {
        await page.goto(env.adresse + q);
        await page.locator('.hf-carte-parcours').waitFor();
        assert.match(await page.locator('.hf-carte-parcours').textContent(), new RegExp('étape ' + etape + ' sur'));
        assert.equal(parametres().get('entite'), entite, `${q} : adresse complétée`);
        assert.equal(parametres().get('parcours'), 'demo');
        assert.equal(parametres().get('etape'), etape);
        assert.equal(await page.locator(`[data-noeud="${entite}"]`).getAttribute('class'), 'hf-noeud entite', `${q} : entité mise en avant`);
        assert.match(await page.locator('.hf-entite').textContent(), /Hôpitaux publics\s:\s[\d,]+\sMd€/);
      }
      for (const q of ['?parcours=decideur&etape=3', '?parcours=professionnel', '?parcours=grand_public&etape=2', '?demo']) {
        await page.goto(env.adresse + q);
        await page.locator('.hf-carte-parcours').waitFor();
        assert.match(await page.locator('.hf-carte-parcours').textContent(), new RegExp(`Démo générale · étape 1 sur ${ETAPES}`), q);
        assert.equal(parametres().get('parcours'), 'demo', q);
      }
      // précédent : revient à l'adresse précédente, sans entrée ajoutée par la complétion
      await page.goto(env.adresse + '?demo=3');
      await page.locator('.hf-carte-parcours').waitFor();
      await page.goto(env.adresse + '?demo=' + (1 + JSON.parse(fs.readFileSync(new URL('../data/parcours.json', import.meta.url), 'utf8')).parcours.find(p => p.type === 'demo').etapes.findIndex(e => e.etat.comparer)));
      await page.waitForFunction(() => new URLSearchParams(location.search).has('comparer'));
      await page.goBack();
      await page.waitForFunction(() => new URLSearchParams(location.search).get('etape') === '3');
      assert.equal(parametres().get('entite'), 'agg_es_pub');
    });

    await t.test('aucune requête hors origine, aucune erreur en console', () => {
      assert.deepEqual(journal.horsOrigine, []);
      assert.deepEqual(journal.erreurs, []);
    });
  } finally {
    await env.fermer();
  }
});
