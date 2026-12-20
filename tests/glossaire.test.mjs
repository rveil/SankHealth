// Version 0.74 (décision de l'auteur) : glossaire (page générée depuis
// data/glossaire.json), sigles balisés dans les fiches, les fenêtres « i »,
// les panneaux et la documentation.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { RACINE, lireJson, lireTexte } from './aides.mjs';
import { SAUT, demarrer, ouvrir } from './navigateur.mjs';
import { chapitresGlossaire, pageGlossaire, titresDesPages, ordre } from '../src/documentation/glossaire.js';
import { indexSigles, decouperSigles, bulleSigle } from '../src/glossaire-sigles.js';

const G = lireJson('data/glossaire.json');
const SOURCES = lireJson('data/sources.json').sources;
const TEXTES = lireJson('data/textes.json');
const TELEPHONE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 };

// ---- Données ----

test('glossaire : forme des entrées, catégories, ancres uniques, entrées validées', () => {
  assert.deepEqual(G.categories.map(c => c.id), ['sigle', 'financement', 'outil']);
  const ids = G.entrees.map(e => e.id);
  assert.equal(new Set(ids).size, ids.length, 'identifiants uniques');
  for (const e of G.entrees) {
    assert.match(e.id, /^[a-z0-9]+(-[a-z0-9]+)*$/, e.id);
    assert.ok(G.categories.some(c => c.id === e.categorie), e.id);
    assert.ok(e.terme, e.id);
    // un sigle peut renvoyer à un terme (« voir ») au lieu de répéter sa définition (version 0.74, décision de l'auteur)
    if (e.voir) {
      assert.equal(e.origine, 'renvoi', e.id);
      assert.ok(G.entrees.some(x => x.id === e.voir && !x.voir), `${e.id} → ${e.voir}`);
      assert.ok(!e.definition, `${e.id} : pas de définition répétée`);
    } else {
      assert.ok(e.definition && /[.…]$/.test(e.definition), e.id);
      // une phrase ; les définitions rédigées par l'auteur peuvent être plus longues
      assert.ok(e.definition.length <= (e.origine === 'auteur' ? 400 : 240), `${e.id} : définition courte`);
    }
    if (e.categorie === 'sigle') assert.ok(e.forme, `${e.id} : forme développée du sigle`);
    assert.equal(e.a_valider, undefined, `${e.id} : validé par l’auteur`);
    assert.ok(['site', 'citation', 'auteur', 'renvoi'].includes(e.origine), e.id);
    if (e.origine === 'citation') assert.ok(e.citation, e.id);
    // aucun montant ni pourcentage écrit à la main ; pas de sigle de l'institution de l'auteur affiché
    const affiche = [e.terme, e.forme, e.definition, e.developpee].filter(Boolean).join(' ');
    assert.doesNotMatch(affiche, /\d+(,\d+)?\s?(%|€|Md€|M€)|milliards?|millions?/, e.id);
    assert.doesNotMatch(affiche, /Cnam/, e.id);
    // typographie : apostrophe courbe, espace insécable avant « : » et « ; »
    assert.doesNotMatch(affiche, /'| [:;?!]/, `${e.id} : typographie`);
  }
  for (const c of ['sigle', 'financement', 'outil']) assert.ok(G.entrees.filter(e => e.categorie === c).length >= 20, c);
});

test('glossaire : corrections de l’auteur (19 décembre 2026)', () => {
  const e = id => G.entrees.find(x => x.id === id);
  assert.equal(e('mep').forme, 'médecins à expertise particulière');
  assert.match(e('mep').developpee, /médecins à exercice particulier/);
  assert.equal(e('assurance-maladie').terme, 'Assurance Maladie, assurance maladie');
  assert.match(e('assurance-maladie').definition, /^Avec des majuscules, l’Assurance Maladie désigne l’organisme du régime général.*Sans majuscules, l’assurance maladie désigne la branche maladie/);
  assert.deepEqual(e('assurance-maladie').variantes, ['CNAM', 'CNAM-Maladie']);
  assert.equal(e('sld').voir, 'soins-de-longue-duree');
  assert.match(e('soins-de-longue-duree').definition, /\(sauf les unités hospitalières de soins de longue durée\)\.$/);
  assert.equal(e('soins-de-longue-duree').citation.page, 'annexe 1, p. 218 du PDF');
  assert.equal(e('oc').voir, 'organisme-complementaire');
  assert.match(e('optam').definition, /^Option ouverte aux médecins de secteur 2/);
  assert.match(e('puma').definition, /stable et régulière à la prise en charge de ses frais de santé\.$/);
  const h = lireTexte('glossaire.html');
  assert.doesNotMatch(h, /Définition provisoire|à valider par l’auteur/);
  // MEP (décision de l'auteur du 19 décembre 2026) : le site suit la DREES et data.ameli, « médecins à expertise
  // particulière » ; l'ancienne dénomination ne figure que dans le glossaire (définition développée) et la recherche
  for (const f of ['guide.html', 'lisez-moi.html', 'limites.html', 'data/textes.json', 'data/ecarts.json', 'data/secteurs.json', 'data/organismes.json', 'data/perspective.json', 'data/consommation.json', 'data/sources.json', 'data/parcours.json', 'outils/importer-organismes.mjs', 'outils/importer-secteurs.mjs']) {
    assert.doesNotMatch(lireTexte(f), /exercice particulier/, f);
  }
  assert.match(lireTexte('data/recherche.json'), /"exercice particulier", "expertise particulière"/);
});

// Version 0.74 (décision de l'auteur) : « l'assurance maladie », en minuscules, quand il s'agit de la branche,
// tous régimes ; « l'Assurance Maladie », avec majuscules, pour l'organisme (producteur des données, signataire).
const PASSAGES_ASSURANCE_MALADIE = [
  ["data/textes.json", "financés très majoritairement par l’Assurance Maladie via la tarification", "financés très majoritairement par l’assurance maladie via la tarification"],
  ["data/textes.json", "Le taux de prise en charge par l’Assurance Maladie varie", "Le taux de prise en charge par l’assurance maladie varie"],
  ["data/textes.json", "l’activité courante est financée majoritairement par l’Assurance Maladie", "l’activité courante est financée majoritairement par l’assurance maladie"],
  ["data/textes.json", "Financés très majoritairement par l’Assurance Maladie.", "Financés très majoritairement par l’assurance maladie."],
  ["data/textes.json", "faible reste à l’Assurance Maladie", "faible reste à l’assurance maladie"],
  ["data/textes.json", "celle de l’Assurance Maladie restant stable", "celle de l’assurance maladie restant stable"],
  ["data/textes.json", "Financement partagé entre l’Assurance Maladie, les complémentaires", "Financement partagé entre l’assurance maladie, les complémentaires"],
  ["data/textes.json", "Indemnités journalières versées par l’Assurance Maladie", "Indemnités journalières versées par l’assurance maladie"],
  ["data/textes.json", "Financement partagé entre l’Assurance Maladie (soins)", "Financement partagé entre l’assurance maladie (soins)"],
  ["data/textes.json", "L’Assurance Maladie prend en charge l’essentiel des tarifs conventionnels", "L’assurance maladie prend en charge l’essentiel des tarifs conventionnels"],
  ["data/textes.json", "l’ONDAM les seuls versements de l’Assurance Maladie", "l’ONDAM les seuls versements de l’assurance maladie"],
  ["data/textes.json", "sont attribués à l’Assurance Maladie", "sont attribués à l’assurance maladie"],
  ["data/textes.json", "des financements de l’Assurance Maladie au secteur ex-DG", "des financements de l’assurance maladie au secteur ex-DG"],
  ["data/parcours.json", "Quelles pathologies coûtent le plus à l’Assurance Maladie ?", "Quelles pathologies coûtent le plus à l’assurance maladie, tous régimes ?"],
  ["data/parcours.json", "remboursées par l’Assurance Maladie, tous régimes", "remboursées par l’assurance maladie, tous régimes"],
  ["src/interface/filtres-barre.js", "un seul financeur, l’Assurance Maladie", "un seul financeur, l’assurance maladie obligatoire"],
  ["data/glossaire.json", "reconnue par l’Assurance Maladie", "reconnue par l’assurance maladie"],
  ["data/glossaire.json", "Base ouverte des remboursements de l’Assurance Maladie, mois par mois", "Base ouverte des remboursements de l’assurance maladie, tous régimes, mois par mois"],
  ["data/glossaire.json", "réunit les remboursements de l’Assurance Maladie et les séjours hospitaliers", "réunit les remboursements de l’assurance maladie, tous régimes, et les séjours hospitaliers"],
];
test('assurance maladie : les dix-neuf passages au sens de la branche, tous régimes, en minuscules', () => {
  const R = PASSAGES_ASSURANCE_MALADIE;
  assert.equal(R.length, 19);
  for (const [f, avant, apres] of R) {
    const t = lireTexte(f).replace(/ \?/g, '\u00a0?');
    assert.ok(t.includes(apres.replace(/ \?/g, '\u00a0?')), `${f} : « ${apres} » absent`);
    assert.ok(!t.includes(avant.replace(/ \?/g, '\u00a0?')), `${f} : « ${avant} » encore présent`);
  }
  // les sens « organisme » gardent leurs majuscules
  assert.match(lireTexte('data/parcours.json'), /cartographie de l’Assurance Maladie/);
  assert.match(lireTexte('data/textes.json'), /honoraires recensés par l’Assurance Maladie/);
  assert.match(lireTexte('data/textes.json'), /accords avec l’Assurance Maladie/);
});

test('glossaire : citations tirées du registre des sources et retrouvées dans les extraits conservés', () => {
  const extraits = { drees_cns2026_panorama: 'sources/drees-etat/cns-2026-annexe1-extrait.txt', drees_es2026_a02: 'sources/drees-fiches/es-2026-annexe02-extrait.txt', plfss_2026_annexe6: 'sources/plfss/plfss-2026-annexe6-extrait.txt' };
  const aplatir = t => t.replace(/-\s*\n\s*/g, '').replace(/\s+/g, ' ').replace(/[’']/g, '’');
  for (const e of G.entrees.filter(x => x.citation)) {
    assert.ok(SOURCES[e.citation.source], `${e.id} : source ${e.citation.source} absente du registre`);
    assert.ok(e.citation.page, e.id);
    const f = extraits[e.citation.source];
    assert.ok(f, `${e.id} : extrait conservé de la source`);
    // l'extrait est mis en page sur deux colonnes : chaque mot de la citation s'y retrouve, et ses premiers mots se suivent
    const texte = aplatir(lireTexte(f)).replace(/\u00a0/g, ' ').toLowerCase();
    const cit = aplatir(e.citation.texte).replace(/\u00a0/g, ' ').toLowerCase();
    const brut = lireTexte(f).replace(/\u00a0/g, ' ').replace(/[’']/g, '’').toLowerCase();
    // un mot coupé en fin de ligne (« cou- / rants ») se retrouve par ses deux moitiés
    const present = m => texte.includes(m) || [...Array(m.length - 2).keys()].some(i => i >= 2 && brut.includes(m.slice(0, i) + '-\n') && brut.includes(m.slice(i)));
    for (const m of cit.match(/[\p{L}’-]{4,}/gu)) assert.ok(present(m), `${e.id} : « ${m} » absent de l’extrait`);
    assert.ok(texte.includes(cit.split(' ').slice(0, 3).join(' ')), `${e.id} : début de citation`);
  }
  assert.ok(G.entrees.filter(e => e.citation).length >= 5);
});

test('glossaire : renvois valides (entrées, pages et ancres existantes)', () => {
  const titres = titresDesPages(lireTexte, TEXTES);
  for (const e of G.entrees) for (const r of e.renvois || []) {
    if (r.startsWith('#')) { assert.ok(G.entrees.some(x => x.id === r.slice(1)), `${e.id} → ${r}`); continue; }
    const [page, ancre] = r.split('#');
    assert.ok(fs.existsSync(path.join(RACINE, page)), `${e.id} → ${page}`);
    if (ancre) assert.ok(titres[page] && titres[page].ancres[ancre], `${e.id} → ${r}`);
  }
});

// Sigles employés dans les textes affichés : données (hors références documentaires,
// identifiants et formulations de recherche) et pages de documentation.
const CLES_EXCLUES = new Set(['id', 'source', 'sources', 'url', 'cle', 'chemin', 'cible', 'parent', 'type', 'reference', 'zone', 'nomenclature', 'formulations', 'commande', 'controle', 'libelle_source']);
const FICHIERS = ['textes', 'parcours', 'organismes', 'contexte', 'ecarts', 'secteurs', 'nomenclature', 'perspective', 'pathologies'];
const PAGES = ['lisez-moi', 'guide', 'sources-et-methodes', 'limites', 'ecarts', 'a-propos', 'retours', 'index'];
// Faux positifs : noms propres, formats de fichier, licences, mots en capitales,
// codes de lignes de tableaux cités et éléments de sigles composés.
export const EXCLUSIONS = new Set([
  'AAA', 'AG2R', 'AXA', 'BTP', 'BY-SA', 'CC', 'CITATION', 'CSV', 'EUPL', 'GitHub', 'II', 'JOURNAL', 'JSON', 'JavaScript', 'LICENCES', 'LICENSE', 'LICENSES',
  'LISEZMOI', 'LMG', 'MIT', 'MPL', 'ODF', 'ODbL', 'PDF', 'PNG', 'SIL', 'SVG', 'SankHealth', 'SheetJS', 'UniHA', 'AT', 'MP', 'SNCF', 'MGEN',
]);
function siglesEmployes() {
  const RX = /(?<![\p{L}\p{N}_-])(?:[A-Z][A-Za-z]*[A-Z][A-Za-z0-9]*|[A-Z]{2,}[0-9]*)(?:-[A-Z][A-Za-z]*)?(?![\p{L}\p{N}_])/gu;
  const vus = new Map();
  const noter = (s, f) => { for (const m of String(s).matchAll(RX)) if (!vus.has(m[0])) vus.set(m[0], f); };
  const parcourir = (o, f) => {
    if (typeof o === 'string') noter(o, f);
    else if (Array.isArray(o)) o.forEach(x => parcourir(x, f));
    else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) if (!CLES_EXCLUES.has(k)) parcourir(v, f);
  };
  for (const f of FICHIERS) parcourir(lireJson(`data/${f}.json`), f);
  for (const p of PAGES) noter(lireTexte(p + '.html').replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, '').replace(/<[^>]+>/g, ' '), p);
  return vus;
}

test('glossaire : tout sigle employé dans les textes affichés a son entrée (liste d’exclusions explicite)', () => {
  const formes = new Set(G.entrees.flatMap(e => [...(e.categorie === 'sigle' ? [e.terme] : []), ...(e.variantes || [])]));
  const manquants = [...siglesEmployes()].filter(([s]) => !formes.has(s) && !EXCLUSIONS.has(s)).map(([s, f]) => `${s} (${f})`);
  assert.deepEqual(manquants, []);
  // couverture minimale demandée
  for (const s of ['CSBM', 'DCSi', 'ONDAM', 'LFSS', 'CCSS', 'DREES', 'Insee', 'PIB', 'OC', 'AMO', 'AMC', 'ESPIC', 'CLCC', 'CHU', 'CHR', 'MCO', 'SSR', 'HAD', 'IJ', 'AT-MP', 'AME', 'ROSP', 'Optam', 'CPTS', 'MSP', 'ACI', 'IDE', 'MK', 'CCAM', 'NGAP', 'SNDS', 'Open DAMIR', 'ATIH', 'IGAS', 'MSA', 'CARMF', 'URSSAF', 'MIG', 'MERRI', 'FIR', 'SHA', 'COFOG', 'IPC']) {
    assert.ok(formes.has(s), `${s} sans entrée`);
  }
  for (const t of ['reste à charge', 'dépassement d’honoraires', 'secteur 1', 'secteur 2', 'ticket modérateur', 'forfait', 'tarif conventionnel', 'euros courants', 'millésime', 'objectif voté', 'sous-objectif', 'soins de longue durée', 'prestations en espèces', 'importations',
    'officiel (statut)', 'calculé (statut)', 'estimé (statut)', 'non contrôlé', 'périmètre', 'vue', 'bloc', 'flux', 'colonne', 'aval', 'intermédiaires', 'modes de rémunération', 'prorata', 'écart non réparti', 'référence de comparaison', 'classes de couleur', 'zoom', 'filtre', 'fil d’Ariane', 'fiche']) {
    assert.ok(G.entrees.some(e => e.terme === t), `« ${t} » sans entrée`);
  }
  // les exclusions servent encore
  const employes = siglesEmployes();
  for (const x of EXCLUSIONS) assert.ok(employes.has(x) || ['AT', 'MP'].includes(x), `exclusion inutile : ${x}`);
});

// ---- Page ----

test('page « Glossaire » : générée depuis les données, trois chapitres, ordre alphabétique, ancres', () => {
  const h = lireTexte('glossaire.html');
  assert.equal(pageGlossaire(h, G, SOURCES, titresDesPages(lireTexte, TEXTES)), h, 'glossaire.html ne correspond pas aux données : lancer node outils/generer-glossaire.mjs');
  const chap = chapitresGlossaire(G);
  assert.deepEqual([...h.matchAll(/<section class="chapitre glossaire-chapitre" id="([^"]+)"[^>]*>\n<h2 id="[^"]+">([^<]+)<\/h2>/g)].map(m => m[2]), ['Sigles', 'Termes du financement', 'Vocabulaire de l’outil']);
  for (const c of chap) {
    const termes = c.entrees.map(e => e.terme);
    assert.deepEqual(termes, [...termes].sort((a, b) => ordre.compare(a, b)), c.id);
  }
  // ordre dans la page = ordre alphabétique de chaque chapitre
  const idsPage = [...h.matchAll(/<section class="entree[^"]*" id="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(idsPage, chap.flatMap(c => c.entrees.map(e => e.id)));
  const ancres = [...h.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  assert.equal(new Set(ancres).size, ancres.length, 'ancres uniques');
  for (const a of ['csbm', 'reste-a-charge', 'statut-estime']) assert.ok(ancres.includes(a), a);
  assert.doesNotMatch(h, /Cnam/);
  // onglet « Glossaire » après « Écarts », en tête de son groupe (versions 0.74.2 et 0.80), partout
  for (const p of ['lisez-moi', 'guide', 'sources-et-methodes', 'cartographie', 'limites', 'glossaire', 'plan-du-site', 'ecarts', 'versions', 'retours', 'a-propos']) {
    assert.match(lireTexte(p + '.html'), /<a href="ecarts\.html"( aria-current="page")?>Écarts<\/a><\/li><li class="doc-nav-groupe"><a href="glossaire\.html"( aria-current="page")?>Glossaire<\/a><\/li><li><a href="plan-du-site\.html"/, p);
  }
  assert.match(lireTexte('src/interface/pied.js'), /PAGES_DOC\.map/);
});

test('entrée « amont » (version 0.74.2) : vocabulaire de l’outil, renvois croisés avec « aval »', () => {
  const e = id => G.entrees.find(x => x.id === id);
  assert.equal(e('amont').categorie, 'outil');
  assert.match(e('amont').definition, /^Partie du diagramme qui va des financeurs aux offreurs/);
  assert.equal(e('amont').a_valider, undefined);
  assert.ok(e('amont').renvois.includes('#aval'));
  assert.ok(e('aval').renvois.includes('#amont'));
  const h = lireTexte('glossaire.html');
  assert.match(h, /<section class="entree" id="amont"[\s\S]*?<a href="#aval">aval<\/a>[\s\S]*?<\/section>/);
  assert.match(h, /<section class="entree" id="aval"[\s\S]*?<a href="#amont">amont<\/a>[\s\S]*?<\/section>/);
});

test('sigles : première occurrence par bloc, variantes, bornes de mot', () => {
  const index = indexSigles(G);
  const segs = decouperSigles('La CSBM et la DCSi ; encore la CSBM, la CNAM-Maladie et AT-MP, pas CSBMX ni ONDAMS.', index);
  const balises = segs.filter(s => s.entree).map(s => [s.texte, s.entree.id]);
  assert.deepEqual(balises, [['CSBM', 'csbm'], ['DCSi', 'dcsi'], ['CNAM-Maladie', 'assurance-maladie'], ['AT-MP', 'at-mp']]);
  assert.equal(segs.map(s => s.texte).join(''), 'La CSBM et la DCSi ; encore la CSBM, la CNAM-Maladie et AT-MP, pas CSBMX ni ONDAMS.');
  // un même bloc : une seule fois, d'un appel à l'autre
  const vus = new Set();
  decouperSigles('CSBM', index, vus);
  assert.equal(decouperSigles('la CSBM', index, vus).filter(s => s.entree).length, 0);
  // un sigle qui renvoie à un terme mène à ce terme
  const sld = decouperSigles('Les SLD et les OC.', index).filter(x => x.entree);
  assert.deepEqual(sld.map(x => [x.texte, x.entree.id]), [['SLD', 'soins-de-longue-duree'], ['OC', 'organisme-complementaire']]);
  assert.match(bulleSigle(sld[0].entree), /^SLD\u00a0: soins de longue durée\. Soins aux personnes âgées/);
  assert.match(bulleSigle(G.entrees.find(e => e.id === 'csbm')), /^CSBM\u00a0: consommation de soins et de biens médicaux\. /);
});

// ---- Navigateur ----

test('page « Glossaire » dans un navigateur : sommaire, recherche, accessibilité, téléphone, sans JavaScript', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');
  try {
    for (const [nom, opts] of [['ordinateur', { viewport: { width: 1440, height: 900 } }], ['téléphone', TELEPHONE]]) {
      const contexte = await env.navigateur.newContext(opts);
      const page = await contexte.newPage();
      const erreurs = [];
      page.on('pageerror', e => erreurs.push(e.message));
      await page.goto(env.adresse + 'glossaire.html');
      await page.waitForSelector('html[data-charge="oui"]');
      // onglets (version 0.81) : le sommaire reprend le chapitre de l'onglet affiché, puis ses entrées
      assert.deepEqual(await page.locator('[role="tab"]').allTextContents(), ['Sigles', 'Termes du financement', 'Vocabulaire de l’outil'], nom);
      assert.deepEqual(await page.locator('.doc-sommaire-niveau1 > li > a').allTextContents(), ['Sigles'], nom);
      const entreesOnglet = await page.locator('#sigle section.entree').count();
      assert.equal(await page.locator('.doc-sommaire-niveau2 a, .doc-sommaire-niveau3 a').count(), entreesOnglet, nom);
      // recherche à la frappe
      const champ = page.getByLabel('Rechercher dans le glossaire');
      await champ.fill('dépassement');
      const visibles = await page.locator('#glossaire section.entree:visible').evaluateAll(es => es.map(e => e.id));
      assert.ok(visibles.includes('depassement-d-honoraires') && visibles.length < 10, `${nom} : ${visibles}`);
      assert.match(await page.locator('#glossaire-etat').textContent(), /sur 161|sur \d+/);
      await champ.fill('cotisations recouvre');
      assert.deepEqual(await page.locator('#glossaire section.entree:visible').evaluateAll(es => es.map(e => e.id)), ['urssaf']);
      assert.equal(await page.locator('#outil').isVisible(), false, 'chapitre sans entrée masqué');
      // les deux graphies et le sigle de la caisse nationale mènent à l'entrée « Assurance Maladie, assurance maladie »
      for (const q of ['Assurance Maladie', 'cnam']) {
        await champ.fill(q);
        assert.ok((await page.locator('#glossaire section.entree:visible').evaluateAll(es => es.map(e => e.id))).includes('assurance-maladie'), `${nom} : ${q}`);
      }
      await champ.fill('xyzxyz');
      assert.match(await page.locator('#glossaire-etat').textContent(), /^Aucune entrée/);
      await champ.press('Escape');
      assert.equal(await page.locator('#glossaire section.entree:visible').count(), entreesOnglet, 'retour à l’onglet courant');
      // pas de débordement, accessibilité
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, nom);
      await page.addScriptTag({ path: AXE });
      const violations = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] }))
        .violations.map(v => `${v.id} : ${v.help} — ${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')}`));
      assert.deepEqual(violations, [], nom);
      assert.deepEqual(erreurs, []);
      await contexte.close();
    }
    // sans JavaScript : toutes les entrées se lisent, pas de champ de recherche inerte
    const sansJs = await env.navigateur.newContext({ viewport: { width: 1440, height: 900 }, javaScriptEnabled: false });
    const p2 = await sansJs.newPage();
    await p2.goto(env.adresse + 'glossaire.html');
    assert.equal(await p2.locator('#glossaire section.entree').count(), G.entrees.length);
    assert.equal(await p2.locator('input').count(), 0);
    await sansJs.close();
  } finally { await env.fermer(); }
});

test('infobulles des sigles : guide (survol et clavier) et fiche du diagramme', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const contexte = await env.navigateur.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await contexte.newPage();
    await page.goto(env.adresse + 'guide.html');
    await page.waitForSelector('html[data-charge="oui"]');
    const sigles = page.locator('main .sigle');
    assert.ok(await sigles.count() >= 20);
    // une seule fois par bloc de texte
    const doublons = await page.evaluate(() => {
      const r = [];
      for (const b of document.querySelectorAll('main p, main li, main dd')) {
        const vus = [...b.querySelectorAll(':scope > .sigle abbr, :scope > * > .sigle abbr')].map(a => a.textContent);
        const deja = new Set(); for (const v of vus) { if (deja.has(v)) r.push(v); deja.add(v); }
      }
      return r;
    });
    assert.deepEqual(doublons, []);
    // pas dans les titres ni le sommaire
    assert.equal(await page.locator('h1 .sigle, h2 .sigle, h3 .sigle, .doc-sommaire .sigle, .doc-nav .sigle').count(), 0);
    // lien vers l'entrée, bulle décrite pour les lecteurs d'écran, visible au survol et au focus
    const premier = sigles.first();
    const lien = premier.locator('a.sigle-lien');
    assert.match(await lien.getAttribute('href'), /^glossaire\.html#[a-z0-9-]+$/);
    const bulle = page.locator('#' + await lien.getAttribute('aria-describedby'));
    assert.equal(await bulle.getAttribute('role'), 'tooltip');
    assert.equal(await bulle.isVisible(), false);
    await premier.scrollIntoViewIfNeeded();
    await lien.hover();
    assert.equal(await bulle.isVisible(), true, 'bulle au survol');
    await page.mouse.move(0, 0);
    await lien.focus();
    assert.equal(await bulle.isVisible(), true, 'bulle au focus');
    // la bulle lue est la définition courte du glossaire
    const id = (await lien.getAttribute('href')).split('#')[1];
    assert.equal(await bulle.textContent(), bulleSigle(G.entrees.find(e => e.id === id)));
    // l'impression masque les bulles
    await page.emulateMedia({ media: 'print' });
    assert.equal(await page.locator('.sigle-bulle:visible').count(), 0);
    await contexte.close();
    // fiche du diagramme : la description porte ses sigles
    const { page: app, contexte: c2 } = await ouvrir(env, { viewport: { width: 1440, height: 900 } });
    await app.goto(env.adresse + 'index.html?entite=agg_es_pub');
    await app.waitForSelector('.hf-panneau .texte');
    const s = app.locator('.hf-panneau .texte .sigle').first();
    assert.ok(await app.locator('.hf-panneau .texte .sigle').count() >= 1, 'sigle balisé dans la fiche');
    const l = s.locator('a.sigle-lien');
    await l.hover();
    assert.equal(await app.locator('#' + await l.getAttribute('aria-describedby')).isVisible(), true);
    // le dessin n'en porte pas
    assert.equal(await app.locator('svg .sigle').count(), 0);
    await c2.close();
  } finally { await env.fermer(); }
});

// Version 0.74.2 (demande de l'auteur) : recherche collée sous le bandeau ; sommaire
// du glossaire en catégories toujours visibles, entrées regroupées par lettre.
test('glossaire : recherche collante, catégories toujours visibles, entrées par lettre', { skip: SAUT, timeout: 180000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [nom, opts] of [['ordinateur', { viewport: { width: 1440, height: 900 } }], ['téléphone', TELEPHONE]]) {
      const contexte = await env.navigateur.newContext(opts);
      const page = await contexte.newPage();
      await page.goto(env.adresse + 'glossaire.html');
      await page.waitForSelector('html[data-charge="oui"]');
      // regroupement par lettre : une rangée de lettres par catégorie, chaque entrée dans le groupe de son initiale
      const groupes = await page.locator('.doc-sommaire-lettre').evaluateAll(ls => ls.map(l => [l.dataset.lettre, [...l.querySelectorAll('a')].map(a => a.textContent)]));
      for (const [lettre, termes] of groupes) for (const terme of termes) assert.equal(terme.normalize('NFD').replace(/[\u0300-\u036f]/g, '').charAt(0).toUpperCase(), lettre, `${nom} : ${terme}`);
      // onglets (version 0.81) : les lettres de l'onglet affiché
      assert.equal(groupes.flatMap(g => g[1]).length, await page.locator('[role="tabpanel"]:not([hidden]) section.entree').count());
      assert.equal(await page.locator('.doc-sommaire-niveau1 > li').count(), 1);
      for (const li of await page.locator('.doc-sommaire-niveau1 > li').all()) assert.ok(await li.locator('.doc-sommaire-lettre-bouton').count() >= 5, nom);
      // à l'arrivée : aucune lettre dépliée
      assert.equal(await page.locator('.doc-sommaire-lettre:not([hidden])').count(), 0);
      // la recherche reste collée sous le bandeau (et la ligne du sommaire au téléphone) après défilement
      for (const id of ['ondam', 'reste-a-charge', 'zoom']) {
        // l'ancre affiche l'onglet de l'entrée (version 0.81), puis la lecture la suit
        await page.evaluate(i => { location.hash = '#' + i; }, id);
        await page.locator('#' + id).evaluate(e => e.scrollIntoView());
        await page.waitForFunction(i => document.querySelector('.doc-sommaire a[aria-current]')?.getAttribute('href') === '#' + i, id);
        const [entete, sommaire, recherche, cible] = await page.evaluate(i => [document.querySelector('.doc-entete'), document.querySelector('.doc-sommaire'), document.querySelector('.glossaire-recherche'), document.getElementById(i)].map(e => e.getBoundingClientRect()).map(r => [Math.round(r.top), Math.round(r.bottom), Math.round(r.height)]), id);
        assert.ok(Math.abs(entete[0]) <= 1, `${nom} : bandeau figé`);
        if (nom === 'téléphone') assert.ok(entete[2] <= 64, `${nom} : bandeau de ${entete[2]} px`);
        const dessous = nom === 'téléphone' ? sommaire[1] : entete[1];
        assert.ok(Math.abs(recherche[0] - dessous) <= 2, `${nom} : recherche collée (${recherche[0]} / ${dessous})`);
        assert.ok(cible[0] >= recherche[1] - 1, `${nom} : entrée ${id} visible sous la recherche`);
        // l'entrée en cours : sa catégorie et sa lettre dépliées, les autres lettres repliées
        const ouvertes = await page.locator('.doc-sommaire-lettre:not([hidden])').evaluateAll(ls => ls.map(l => [...l.querySelectorAll('a')].map(a => a.getAttribute('href'))));
        assert.equal(ouvertes.length, 1, `${nom} : une seule lettre dépliée`);
        assert.ok(ouvertes[0].includes('#' + id), `${nom} : lettre de ${id}`);
        // sur ordinateur, les trois catégories restent visibles dans la colonne
        if (nom === 'ordinateur') {
          const hauts = await page.locator('.doc-sommaire-niveau1 > li > a').evaluateAll(as => as.map(a => a.getBoundingClientRect().bottom));
          assert.ok(hauts.every(h => h > 0 && h < 900), `${nom} : catégories visibles (${hauts})`);
        }
      }
      // une lettre ouverte à la main
      if (nom === 'ordinateur') {
        await page.locator('#tab-sigle').click();
        const c = page.locator('.doc-sommaire-niveau1 > li').first().locator('.doc-sommaire-lettre-bouton[data-lettre="C"]');
        // chapitre unique de l'onglet, déplié d'office (version 0.81)
        assert.equal(await page.locator('.doc-sommaire-niveau1 > li').first().locator('.doc-sommaire-bascule').getAttribute('aria-expanded'), 'true');
        await c.click();
        assert.equal(await c.getAttribute('aria-expanded'), 'true');
        assert.equal(await page.locator('#' + await c.getAttribute('aria-controls')).isVisible(), true);
        assert.ok(await page.locator('#' + await c.getAttribute('aria-controls') + ' a', { hasText: 'CSBM' }).count() === 1);
      }
      // la recherche filtre aussi le sommaire : seules les lettres retenues restent
      await page.getByLabel('Rechercher dans le glossaire').fill('hôpital');
      const lettres = await page.locator('.doc-sommaire-lettre-bouton').evaluateAll(bs => bs.filter(b => !b.hidden).length);
      assert.ok(lettres >= 1 && lettres < 15, `${nom} : ${lettres} lettres`);
      await contexte.close();
    }
  } finally { await env.fermer(); }
});


// Version 0.81 (décision de l'auteur) : Glossaire en onglets (ses trois chapitres) ;
// la recherche bascule en vue « toutes les entrées » pendant la saisie, puis revient à l'onglet courant.
test('glossaire en onglets : recherche sur tous les onglets, retour à l’onglet courant, ancre d’entrée', { skip: SAUT, timeout: 90000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    const contexte = await env.navigateur.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await contexte.newPage();
    const erreurs = [];
    page.on('pageerror', e => erreurs.push(e.message));
    await page.goto(env.adresse + 'glossaire.html');
    await page.waitForSelector('html[data-charge="oui"]');
    const onglets = page.locator('[role="tab"]');
    assert.deepEqual(await onglets.allTextContents(), ['Sigles', 'Termes du financement', 'Vocabulaire de l’outil']);
    assert.equal(await page.locator('[role="tabpanel"]:not([hidden])').count(), 1);
    // sommaire par lettres conservé dans l'onglet
    assert.ok(await page.locator('.doc-sommaire-lettre-bouton').count() > 5);
    await page.locator('#tab-financement').click();
    const visibles = () => page.locator('section.entree:visible').count();
    const dansOnglet = await visibles();
    // saisie : tous les onglets, ligne d'onglets masquée, compteur annoncé
    await page.locator('#glossaire-champ').fill('a');
    assert.equal(await page.locator('.sm-onglets').isVisible(), false);
    assert.ok(await page.locator('[role="tabpanel"]:not([hidden])').count() >= 2, 'résultats de plusieurs onglets');
    assert.ok(await visibles() > dansOnglet);
    assert.match(await page.locator('#glossaire-etat[role="status"]').textContent(), /entrées sur \d+\./);
    assert.ok(await page.locator('.doc-sommaire-niveau1 > li:not([hidden])').count() >= 2, 'sommaire de tous les chapitres');
    // champ vidé (Échap) : retour à l'onglet courant
    await page.locator('#glossaire-champ').press('Escape');
    assert.equal(await page.locator('.sm-onglets').isVisible(), true);
    assert.equal(await page.locator('[role="tab"][aria-selected="true"]').textContent(), 'Termes du financement');
    assert.equal(await page.locator('[role="tabpanel"]:not([hidden])').count(), 1);
    assert.equal(await visibles(), dansOnglet);
    // ancre d'entrée : son onglet s'affiche
    await page.goto(env.adresse + 'glossaire.html#amont');
    await page.waitForSelector('html[data-charge="oui"]');
    assert.equal(await page.locator('[role="tab"][aria-selected="true"]').textContent(), 'Vocabulaire de l’outil');
    assert.equal(await page.locator('#amont').isVisible(), true);
    assert.deepEqual(erreurs, []);
    await contexte.close();
  } finally { await env.fermer(); }
});
