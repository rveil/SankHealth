// Captures d'écran de la lecture par organisme (lot 5) : fiche d'un nœud avec sa
// décomposition, fiche d'un organisme, index « Explorer », en 1440 × 900 et 390 × 844.
// Nécessite Playwright et Chromium (non fournis par le dépôt).
//
// Usage : node outils/captures-organismes.mjs [dossier=docs/captures/lot-5]

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { creerServeur, PREFIXE } from './serveur.mjs';

const dossier = process.argv[2] || 'docs/captures/lot-5';
const { chromium } = createRequire(import.meta.url)('playwright');
fs.mkdirSync(dossier, { recursive: true });
const serveur = creerServeur();
await new Promise(r => serveur.listen(0, '127.0.0.1', r));
const adresse = `http://127.0.0.1:${serveur.address().port}${PREFIXE}`;
const navigateur = await chromium.launch();

const VUES = [
  ['fiche-securite-sociale', '?entite=secu&annee=2025', '.hf-organismes'],
  ['ecart-de-champ-securite-sociale', '?entite=secu&annee=2025', '.hf-organismes', '.hf-ecart-champ[data-ecart="ecart_champ"]'],
  ['fiche-complementaires', '?entite=amc&annee=2024', '.hf-organismes'],
  ['fiche-hopitaux-publics', '?entite=agg_es_pub&annee=2022', '.hf-organismes'],
  ['fiche-organisme-cnam', '?entite=org.cnam&annee=2024', '.hf-organisme'],
  ['fiche-organisme-sans-montant', '?entite=org.aphp', '.hf-organisme'],
  ['explorer-organismes', '?panneau=explorer', '.hf-explorer-section'],
];
for (const [largeur, hauteur, nom, mobile] of [[1440, 900, '1440', false], [390, 844, '390', true]]) {
  const contexte = await navigateur.newContext({ viewport: { width: largeur, height: hauteur }, deviceScaleFactor: 1, ...(mobile ? { hasTouch: true, isMobile: true } : {}) });
  const page = await contexte.newPage();
  page.on('pageerror', e => console.error('Erreur de page :', e.message));
  for (const [id, requete, attente, defiler] of VUES) {
    await page.goto(adresse + requete);
    // téléphone : la fiche s'ouvre repliée au bas de l'écran (version 0.22.0) ; on la déplie
    if (mobile && requete.includes('entite=')) await page.getByRole('button', { name: 'Déplier la fiche' }).tap();
    await page.waitForSelector(attente);
    // fait défiler le corps de la fenêtre jusqu'à la rubrique concernée
    const cible = defiler || (attente === '.hf-organisme' || attente === '.hf-organismes' ? attente : 'body');
    await page.evaluate(([sel, bloc]) => { const e = document.querySelector(sel); if (e && e.scrollIntoView) e.scrollIntoView({ block: bloc }); }, [cible, defiler ? 'center' : 'start']);
    await page.mouse.move(2, 2).catch(() => {});
    await page.waitForTimeout(300);
    const fichier = path.join(dossier, `${id}-${nom}.jpg`);
    await page.screenshot({ path: fichier, type: 'jpeg', quality: 80 });
    console.log(fichier);
  }
  await contexte.close();
}
await navigateur.close();
serveur.close();
