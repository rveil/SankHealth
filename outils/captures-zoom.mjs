// Captures d'écran de la navigation par zoom (versions 0.21.0 et 0.22.0), pour
// la revue : sélection avec la fiche dans le panneau latéral, zoom sur une
// famille, zoom sur un type avec ses organismes, « Explorer » puis panneau,
// démo avec la fiche sous la carte, téléphone (fiche repliée, puis dépliée),
// en-têtes « Modes de rémunération » et « Intermédiaires », fiche du bloc
// d'un filtre, tableaux empilés de la fiche. Échelle 2.
// Nécessite Playwright et Chromium (non fournis par le dépôt).
//
// Usage : node outils/captures-zoom.mjs [dossier=docs/captures/zoom]

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { creerServeur, PREFIXE } from './serveur.mjs';

const [dossier = 'docs/captures/zoom'] = process.argv.slice(2);
const { chromium } = createRequire(import.meta.url)('playwright');
fs.mkdirSync(dossier, { recursive: true });
const serveur = creerServeur();
await new Promise(r => serveur.listen(0, '127.0.0.1', r));
const adresse = `http://127.0.0.1:${serveur.address().port}${PREFIXE}`;
const navigateur = await chromium.launch();
const erreurs = [];

// Attend que le diagramme soit dessiné à la taille de sa zone (voir tests/navigateur.mjs).
const dessine = page => page.waitForFunction(() => {
  const svg = document.querySelector('.hf-diagramme svg'), zone = document.querySelector('.hf-diagramme');
  if (!svg || !zone) return false;
  const r = zone.getBoundingClientRect(), v = svg.viewBox.baseVal;
  return r.height > 0 && v.height > 0 && Math.abs(v.width / v.height - r.width / r.height) < 0.01;
});

async function capture(nom, requete, options, avant) {
  const page = await (await navigateur.newContext({ reducedMotion: 'reduce', ...options })).newPage();
  page.on('pageerror', e => erreurs.push(nom + ' : ' + e.message));
  page.on('console', m => { if (m.type() === 'error') erreurs.push(nom + ' : ' + m.text()); });
  await page.goto(adresse + requete);
  await page.waitForSelector('[data-noeud]');
  if (avant) await avant(page);
  await dessine(page);
  await page.waitForTimeout(400);
  const fichier = path.join(dossier, nom + '.jpg');
  await page.screenshot({ path: fichier, type: 'jpeg', quality: 82 });
  console.log(fichier);
  await page.context().close();
}

const ordi = { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 };
const telephone = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true };
try {
  // un premier clic sélectionne : bloc et flux mis en avant, fiche dans le panneau
  await capture('1-selection-panneau', '', ordi, async page => {
    await page.locator('[data-noeud="agg_es_pub"]').click();
    await page.locator('.hf-panneau').waitFor();
    await dessine(page);
    await page.locator('[data-noeud="agg_es_pub"]').hover();
  });
  // second clic : zoom sur la famille, décomposée par type
  await capture('2-zoom-famille', '?entite=agg_es_pub&isoler=1&detailler=1', ordi, page => page.mouse.move(2, 2));
  // zoom sur un type : ses organismes ; l'AP-HP sélectionnée dans le zoom
  await capture('3-zoom-type-organismes', '?entite=chu_chr&isoler=1&detailler=1&selection=chu_aphp', ordi, page => page.mouse.move(2, 2));
  // « Explorer » : recherche, puis l'entité choisie, sélectionnée, fiche dans le panneau
  await capture('4a-explorer-recherche', '', ordi, async page => {
    await page.getByRole('button', { name: 'Explorer', exact: true }).click();
    await page.getByLabel(/Rechercher un financeur/).fill('taxis');
  });
  await capture('4b-explorer-puis-panneau', '', ordi, async page => {
    await page.getByRole('button', { name: 'Explorer', exact: true }).click();
    await page.getByLabel(/Rechercher un financeur/).fill('taxis');
    await page.locator('.hf-explorer-liste [data-entite="taxis"]').click();
    await page.locator('.hf-panneau').waitFor();
    await page.mouse.move(2, 2);
  });
  // démo : la fiche se range sous la carte de lecture
  await capture('5-demo-fiche-sous-la-carte', '?demo=8', { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 }, page => page.locator('.hf-panneau').waitFor());
  // téléphone : zoom, fiche repliée au bas de l'écran, puis dépliée
  await capture('6a-telephone-fiche-repliee', '?entite=agg_es_pub&isoler=1&detailler=1', telephone, page => page.locator('.hf-panneau.repliee').waitFor());
  await capture('6b-telephone-fiche-depliee', '?entite=agg_es_pub&isoler=1&detailler=1', telephone, async page => {
    await page.getByRole('button', { name: 'Déplier la fiche' }).tap();
    await page.locator('.hf-panneau .corps').waitFor();
    await page.locator('.hf-entite').evaluate(e => e.scrollIntoView({ block: 'start' }));
  });
  await capture('7-telephone-demo', '?demo=8', telephone, page => page.locator('.hf-panneau').waitFor());
  // en-têtes des colonnes optionnelles : actifs dans le zoom sur les pharmacies, puis les intermédiaires affichés
  await capture('8-entetes-actifs-pharmacies', '?entite=agg_pharma&isoler=1', ordi, page => page.locator('[data-entete="intermediaires"]').hover());
  await capture('9-intermediaires-pharmacies', '?entite=agg_pharma&isoler=1&intermediaires=1', ordi, page => page.mouse.move(2, 2));
  await capture('10-intermediaires-hopitaux', '?entite=agg_es_pub&isoler=1&detailler=1&intermediaires=1', ordi, page => page.mouse.move(2, 2));
  // un filtre sélectionne son bloc : fiche des organismes complémentaires
  await capture('11-filtre-fiche', '?financeur=amc', ordi, page => page.mouse.move(2, 2));
  // fiche étroite : les lignes des tableaux s'empilent, sans défilement horizontal
  await capture('12-fiche-tableaux-empiles', '?entite=secu', ordi, async page => {
    await page.locator('.hf-organismes-table').first().evaluate(e => e.scrollIntoView({ block: 'start' }));
    await page.mouse.move(2, 2);
  });
  // version 0.23.0 : colonnes à place fixe ; en-têtes actifs sur un bloc
  // sélectionné hors zoom ; intermédiaires hors des flux directs ; M€
  await capture('13-colonnes-fixes', '', ordi, page => page.mouse.move(2, 2));
  await capture('14-entetes-selection', '?entite=agg_pharma', ordi, page => page.locator('[data-entete="intermediaires"]').hover());
  await capture('15-intermediaires-financeur', '?entite=secu&isoler=1&detailler=1&intermediaires=1', ordi, page => page.mouse.move(2, 2));
  await capture('16-montants-millions', '?profession=sages_femmes', ordi, page => page.mouse.move(2, 2));
  // version 0.24.0 : fenêtres des boutons « i » des titres de colonnes
  await capture('17-fenetre-offreurs', '?panneau=colonne-offreurs', ordi, page => page.getByRole('dialog').waitFor());
  await capture('18-fenetre-modes', '?panneau=colonne-modes', ordi, page => page.getByRole('dialog').waitFor());
} finally {
  await navigateur.close();
  serveur.close();
}
if (erreurs.length) { console.error(erreurs.join('\n')); process.exit(1); }
