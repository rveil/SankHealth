// Cohérence entre les pages et le site (version 0.97.1, revue demandée par l'auteur) : un texte écrit avant une vue,
// un onglet ou un bouton doit suivre leur évolution. Les listes viennent des déclarations du site.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { RACINE, lireTexte } from './aides.mjs';

const json = f => JSON.parse(lireTexte(`data/${f}.json`));
const espaces = s => s.replace(/\\u00a0|\\u202f|[\u00a0\u202f]/g, ' ').replace(/&nbsp;/g, ' ').replace(/’/g, "'").replace(/\s+/g, ' ');
const plat = s => espaces(s.replace(/<!--[\s\S]*?-->/g, '').replace(/<[^>]+>/g, ''));
const section = (page, id) => { const t = lireTexte(page), i = t.search(new RegExp(`<h[23][^>]* id="${id}`)); assert.ok(i >= 0, `${page}#${id}`); return plat(t.slice(i, i + 1 + t.slice(i + 1).search(/<h[23][ >]/))); };
const tableau = (fichier, nom) => { const s = lireTexte(fichier).split(`export const ${nom} = [`)[1].split('\n];')[0]; return [...s.matchAll(/libelle: '([^']+)'/g)].map(m => m[1]); };
const NOMBRES = ['zéro', 'un', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix'];
const vues = json('nomenclature').perimetres.map(p => p.libelle);
const entree = id => plat(json('glossaire').entrees.find(e => e.id === id).definition);

test('vues : le Lisez-moi, le Guide et le Glossaire les nomment toutes', () => {
  const textes = { 'Lisez-moi': section('lisez-moi.html', 'vues'), Guide: section('guide.html', 'perimetre'), Glossaire: entree('perimetre') };
  for (const [nom, t] of Object.entries(textes)) for (const v of vues) assert.ok(t.includes(v), `${nom} : vue ${v}`);
  assert.match(textes['Lisez-moi'], new RegExp(`${NOMBRES[vues.length]} vues`, 'i'));
  assert.match(textes.Guide, new RegExp(`les ${NOMBRES[vues.length]} vues`));
});

test('onglets de la fiche et arbres d’Explorer : nombre et noms annoncés', () => {
  const onglets = tableau('src/interface/fiche.js', 'ONGLETS'), arbres = tableau('src/interface/explorer.js', 'ARBRES');
  const guide = plat(lireTexte('guide.html'));
  const o = guide.match(/La fiche se range en (\S+) onglets :([\s\S]*?)Un onglet n'apparaît/);
  assert.equal(o[1], NOMBRES[onglets.length]);
  for (const x of onglets) assert.ok(o[2].includes(`« ${plat(x)} »`), `Guide : onglet ${x}`);
  const puces = guide.match(/un seul à la fois \(([^;]*);/)[1];
  for (const a of arbres) assert.ok(puces.includes(plat(a)), `Guide : arbre ${a}`);
  assert.match(plat(lireTexte('data/parcours.json')), new RegExp(`${NOMBRES[arbres.length]} arbres`));
});

test('statuts : mêmes définitions dans le panneau, le Lisez-moi et le Glossaire', () => {
  const T = json('textes').fiabilite.statuts, lisezMoi = section('lisez-moi.html', 'statuts');
  for (const s of ['officiel', 'calcule', 'estime']) {
    assert.ok(lisezMoi.includes(plat(T[s])), `Lisez-moi : ${s}`);
    assert.ok(entree('statut-' + s).includes(plat(T[s])), `Glossaire : ${s}`);
  }
});

// Noms cités entre guillemets : chacun existe dans l'interface ou dans ses données. Restent hors contrôle les exemples
// de saisie, les paramètres d'adresse, les noms de fichiers et les renvois aux rubriques du Guide.
const EXEMPLES = [/=|\?demo/, /^sankhealth-/, /comparée? à/i, /^Comparaison \d/, /^\d/, /…/, /^non publié à cette maille$|^source non consultée$/, /^D'où vient l'argent/, /^Couleur des flux :/];
test('noms cités dans le Guide, le Lisez-moi et les parcours : ils existent dans le site', () => {
  const fichiers = d => fs.readdirSync(path.join(RACINE, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? fichiers(`${d}/${e.name}`) : e.name.endsWith('.js') ? [`${d}/${e.name}`] : []);
  const valeurs = o => typeof o === 'string' ? [o] : o && typeof o === 'object' ? Object.entries(o).flatMap(([k, v]) => k === 'description' ? [] : valeurs(v)) : [];
  const parcours = json('parcours').parcours;
  const code = fichiers('src').map(f => lireTexte(f).replace(/^\s*\/\/.*$/gm, '')).join(' ');
  const donnees = ['nomenclature', 'consommation', 'emploi', 'pathologies', 'organismes', 'effectifs', 'professions', 'secteurs', 'textes'].flatMap(f => valeurs(json(f))).join(' ');
  const rubriques = [...lireTexte('guide.html').matchAll(/<h[23][^>]*>(.*?)<\/h[23]>/g)].map(m => m[1]).join(' | ');
  // le code garde ses balises : des noms y sont des attributs (title, aria-label)
  const connu = espaces([code, plat(code), donnees, rubriques, parcours.map(p => p.titre).join(' | ')].join(' ')).toLowerCase();
  const cites = [['Guide', lireTexte('guide.html')], ['Lisez-moi', lireTexte('lisez-moi.html')], ['parcours', valeurs(parcours).join('\n')]];
  const inconnus = [];
  for (const [nom, t] of cites) for (const [, brut] of plat(t).matchAll(/« ([^«»]{2,80}?) »/g)) {
    if (EXEMPLES.some(r => r.test(brut)) || /^\{.*\}$/.test(brut)) continue;
    if (!brut.split(' › ').every(x => connu.includes(x.toLowerCase()))) inconnus.push(`${nom} : « ${brut} »`);
  }
  assert.deepEqual([...new Set(inconnus)], []);
});

test('anciens noms : ni « nœud » ni « tuile » dans les textes lus par le public', () => {
  const T = json('textes'); delete T.description;
  const textes = { guide: lireTexte('guide.html'), 'lisez-moi': lireTexte('lisez-moi.html'), limites: JSON.stringify(T.limites), aide: JSON.stringify(T.aide), fiches: JSON.stringify(T.fiches.noeuds), parcours: lireTexte('data/parcours.json') };
  for (const [nom, t] of Object.entries(textes)) assert.deepEqual([...plat(t).matchAll(/.{0,30}(?:nœud|tuile|En savoir plus|mode présentation|quatre périmètres).{0,20}/gi)].map(m => m[0]).filter(x => !/onglet|classeur|nœuds et les flux/.test(x)), [], nom);
});
