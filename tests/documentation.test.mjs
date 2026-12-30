// Documentation : pages présentes et reliées, liens internes, autonomie,
// signature, module « sources et méthodes », cohérence des versions.
// Les contrôles dans un navigateur (rendu, accessibilité, impression) sont
// exécutés si Playwright et Chromium sont disponibles.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { RACINE, lireJson, lireTexte, chargerTout } from './aides.mjs';
import { SAUT, demarrer, ouvrir, debordement, partager } from './navigateur.mjs';
import { listerEnregistrements } from '../src/donnees.js';
import { lireEtat, ecrireEtat } from '../src/etat.js';
import { idsOrganismes } from '../src/organismes.js';
import { fmt } from '../src/format.js';
import { STATUTS } from '../src/statut.js';
import { assemblerSourcesMethodes, valeursDocumentation, fourchettesAffichables, decrireChemin, FICHIERS_CHIFFRES, FICHIERS_HORS_DIAGRAMME, DESCRIPTEURS } from '../src/sources-methodes.js';
import { SIGNATURE, ADRESSE, citer } from '../src/documentation/citation.js';

// Décision de l'auteur (6 décembre 2026) : signature « Raphaël Veil » seule partout ;
// la mention suivante figure une seule fois, dans la page « À propos ».
const MENTION = 'Travail réalisé à titre personnel. Il n’engage aucune institution.';

import { PAGES_DOC } from '../src/documentation/pages.js';
const PAGES = PAGES_DOC.map(p => p.fichier);
const FICHIERS_AUTEUR = [...PAGES, 'README.md', 'CITATION.cff', 'JOURNAL.md', 'docs/mise-a-jour.md'];
const FICHIERS_DOC = [...FICHIERS_AUTEUR, 'assets/documentation.css', 'src/sources-methodes.js', 'src/documentation/page.js', 'src/documentation/rendu.js', 'src/documentation/citation.js', 'src/documentation/retours.js', 'src/documentation/sommaire.js', 'src/documentation/journal.js', 'data/etapes-versions.json', 'docs/retours.md'];

const ancres = html => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]));
const liens = html => [...html.matchAll(/<a\s[^>]*href="([^"]+)"/g)].map(m => m[1]);
const sansBalises = html => html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/g, ' ');

test('les sept pages existent, avec langue, titre hiérarchisé et feuille de style dédiée', () => {
  for (const p of PAGES) {
    const h = lireTexte(p);
    assert.match(h, /<html lang="fr">/, p);
    assert.match(h, /<meta name="viewport"/, p);
    assert.equal((h.match(/<h1[ >]/g) || []).length, 1, `${p} : un seul h1`);
    assert.match(h, /href="assets\/documentation\.css(\?v=[\d.]+)?"/, p);
    assert.match(h, /<title>[^<]+<\/title>/, p);
    // hiérarchie des titres : pas de saut de niveau
    let niveau = 1;
    for (const [, n] of h.matchAll(/<h([1-6])[ >]/g)) { assert.ok(+n <= niveau + 1, `${p} : saut de titre h${niveau} → h${n}`); niveau = +n; }
  }
});

test('navigation commune identique, retour au diagramme, pages reliées entre elles', () => {
  const navs = PAGES.map(p => lireTexte(p).match(/<nav class="doc-nav"[\s\S]*?<\/nav>/)[0].replace(/ aria-current="page"/, ''));
  for (const n of navs) assert.equal(n, navs[0]);
  for (const p of PAGES) {
    const h = lireTexte(p);
    assert.ok(liens(h).includes('index.html'), `${p} : retour au diagramme`);
    for (const q of PAGES) assert.ok(liens(h).includes(q), `${p} → ${q}`);
    assert.equal((h.match(/aria-current="page"/g) || []).length, 1, p);
    assert.match(h, new RegExp(`href="${p}" aria-current="page"`), p);
  }
});

const ANCRES_LIMITES = new Set([...lireJson('data/textes.json').limites.points.map(p => 'limite-' + p.id), ...lireJson('data/textes.json').limites.chapitres.map(c => c.id)]);
test('aucun lien interne cassé (fichier et ancre)', () => {
  const fautes = [];
  for (const p of PAGES) {
    const h = lireTexte(p);
    for (const href of liens(h)) {
      if (/^https?:/.test(href)) continue;
      const [fichier, ancre] = href.split('#').map((x, i) => (i === 0 ? x.split('?')[0] : x));
      const cible = fichier || p;
      if (!fs.existsSync(path.join(RACINE, cible))) { fautes.push(`${p} : ${href} (fichier absent)`); continue; }
      // les ancres des « Limites générales » sont générées depuis textes.json (points et chapitres, version 0.73)
      const generees = cible === 'limites.html' ? ANCRES_LIMITES : new Set();
      if (ancre && cible.endsWith('.html') && !ancres(lireTexte(cible)).has(ancre) && !generees.has(ancre)) fautes.push(`${p} : ${href} (ancre absente)`);
    }
    // ancres d'aria-labelledby
    for (const [, id] of h.matchAll(/aria-labelledby="([^"]+)"/g)) if (!ancres(h).has(id)) fautes.push(`${p} : aria-labelledby ${id}`);
  }
  assert.deepEqual(fautes, []);
});

test('les identifiants sont uniques dans chaque page', () => {
  for (const p of PAGES) {
    const ids = [...lireTexte(p).matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
    assert.deepEqual(ids.filter((x, i) => ids.indexOf(x) !== i), [], p);
  }
});

test('le guide : chaque fonctionnalité a la même structure et figure au sommaire', () => {
  const h = lireTexte('guide.html');
  const sections = [...h.matchAll(/<section class="fonctionnalite" id="([^"]+)"[\s\S]*?<\/section>/g)];
  assert.ok(sections.length >= 14);
  const sommaire = new Set(liens(h.match(/<nav class="sommaire"[\s\S]*?<\/nav>/)[0]).map(x => x.slice(1)));
  for (const [bloc, id] of sections) {
    assert.ok(sommaire.has(id), `${id} absent du sommaire`);
    assert.match(bloc, /À quoi ça sert/, id);
    assert.match(bloc, /À savoir/, id);
    // version 0.73 : une section est un h3 de son chapitre, ou le h2 d'un chapitre qui n'a qu'elle
    assert.match(bloc, /<h[23] id="[^"]+-titre">/, id);
  }
  // le sommaire écrit (lecture sans JavaScript) : les sections, et les chapitres qui en ont plusieurs
  const chapitres = [...h.matchAll(/<section class="chapitre" id="([^"]+)" aria-labelledby=/g)].map(m => m[1]);
  for (const c of chapitres) assert.ok(sommaire.has(c), `${c} absent du sommaire`);
  assert.equal(sommaire.size, sections.length + chapitres.length);
});

test('autonomie : aucune ressource d’un domaine tiers', () => {
  const fautes = [];
  const permis = /^https:\/\/(github\.com\/rveil\/SankHealth(\/|$)|drees\.solidarites-sante\.gouv\.fr\/article\/mentions-legales$|www\.insee\.fr\/fr\/information\/2008466$|www\.securite-sociale\.fr\/mentions-legales$)/;
  for (const p of PAGES) {
    const h = lireTexte(p);
    for (const [, balise] of h.matchAll(/<(?:script|link|img|iframe|source|video|audio)\b[^>]*>/g).map(m => [m[0], m[0]])) {
      if (/(?:src|href)\s*=\s*"(?:https?:)?\/\//.test(balise)) fautes.push(`${p} : ${balise}`);
    }
    for (const href of liens(h)) if (/^https?:/.test(href) && !permis.test(href)) fautes.push(`${p} : lien ${href}`);
    if (/\burl\(\s*["']?(?:https?:)?\/\//.test(h)) fautes.push(`${p} : url() externe`);
  }
  for (const f of ['assets/documentation.css', 'src/sources-methodes.js', ...fs.readdirSync(path.join(RACINE, 'src/documentation')).map(x => 'src/documentation/' + x)]) {
    const t = lireTexte(f).replace(new RegExp(ADRESSE.replace(/[.\/]/g, '\\$&'), 'g'), '');
    for (const [url] of t.matchAll(/https?:\/\/[^\s"'`)]+/g)) fautes.push(`${f} : ${url}`);
  }
  assert.deepEqual(fautes, []);
  // ressources locales présentes
  for (const p of PAGES) for (const [, r] of lireTexte(p).matchAll(/<(?:link|script)\b[^>]*(?:href|src)="([^"#]+)"/g)) assert.ok(fs.existsSync(path.join(RACINE, r.split('?')[0])), `${p} : ${r}`);
  for (const [, r] of lireTexte('assets/documentation.css').matchAll(/url\(\s*["']?([^"')]+)/g)) assert.ok(fs.existsSync(path.join(RACINE, 'assets', r)), r);
});

test('signature « Raphaël Veil » seule partout ; mention une seule fois, dans « À propos »', () => {
  assert.equal(SIGNATURE, 'Raphaël Veil');
  for (const f of [...PAGES, 'README.md', 'CITATION.cff']) assert.ok(lireTexte(f).includes(SIGNATURE), `${f} : signature`);
  // pied des pages de documentation : le nom seul
  for (const p of PAGES) {
    const pied = lireTexte(p).match(/<div class="doc-pied-interieur">\s*<p>([^<]*)<\/p>/)[1];
    assert.equal(pied, SIGNATURE, `${p} : pied`);
  }
  // la mention : dans « À propos » uniquement, une fois, sous le nom
  const fichiers = [...FICHIERS_DOC, 'data/textes.json', ...fs.readdirSync(path.join(RACINE, 'src/interface')).map(f => 'src/interface/' + f), 'src/legende.js', 'src/export-csv.js'];
  for (const f of fichiers) {
    const t = lireTexte(f);
    const n = t.split(MENTION).length - 1;
    assert.equal(n, f === 'a-propos.html' ? 1 : 0, `${f} : mention présente ${n} fois`);
    assert.ok(!/m[ée]decin\s+de\s+sant[ée]\s+publique/i.test(t), `${f} : titre de l’auteur`);
    assert.ok(!/titre\s+personnel|n.engage\s+aucune/i.test(t.replace(MENTION, '')), `${f} : formulation de la mention`);
  }
  const apropos = sansBalises(lireTexte('a-propos.html')).replace(/\s+/g, ' ');
  assert.ok(apropos.includes(SIGNATURE + ' ' + MENTION));
  assert.match(lireTexte('a-propos.html'), /<p class="signature-bloc">Raphaël Veil<\/p>\s*<p>Travail réalisé/);
});

test('aucune adresse électronique, aucune fonction ni employeur, aucun identifiant de modèle', () => {
  for (const f of FICHIERS_DOC) {
    const t = lireTexte(f);
    assert.ok(!/[\w.+-]+@[\w-]+\.[\w.-]+/.test(t), `${f} : adresse électronique`);
    assert.ok(!/\bCnam\b|sous-directeur|Resti-PS|Assistant IA/i.test(t.replace(/«[^»]*\bC[Nn][Aa][Mm]\b[^»]*»/g, '')), `${f} : fonction ou employeur`);
    assert.ok(!/claude|anthropic|sonnet|\bopus\b|haiku|\bfable\b|\bgpt\b/i.test(t), `${f} : identifiant de modèle`);
  }
  for (const [, hash, msg] of []) void hash, msg;
});

test('aucun montant écrit à la main dans les textes de la documentation', () => {
  // depuis la version 0.28.0, aussi le texte fixe de la page « Écarts et incohérences » (ses montants sont lus dans data/ecarts.json)
  for (const p of ['lisez-moi.html', 'guide.html', 'a-propos.html', 'ecarts.html', 'retours.html']) {
    const t = sansBalises(lireTexte(p));
    assert.ok(!/\d[\d  ,.]*\s*(Md€|M€|milliards?|millions?)/.test(t), `${p} : montant`);
    assert.ok(!/\d\s*%/.test(t.replace(/100\s*%/g, '')), `${p} : pourcentage écrit à la main`);
  }
});

// Même règle pour les textes lus dans data/textes.json (fiches, limites, note, aide,
// bandeau) : un montant ou un pourcentage s'y lit dans les données (gabarits {…}) ou
// s'énonce sans chiffre. « 100 % » (profil d'emploi complet, dispositif « 100 % santé ») est toléré.
test('aucun montant ni pourcentage écrit à la main dans data/textes.json', () => {
  const textes = [];
  const parcourir = (o, chemin) => {
    if (typeof o === 'string') textes.push([chemin, o]);
    else if (Array.isArray(o)) o.forEach((x, i) => parcourir(x, `${chemin}[${i}]`));
    else if (o && typeof o === 'object') for (const k of Object.keys(o)) if (k !== 'description') parcourir(o[k], chemin ? `${chemin}.${k}` : k);
  };
  parcourir(lireJson('data/textes.json'), '');
  assert.ok(textes.length > 100);
  for (const [chemin, t] of textes) {
    const sans = t.replace(/100[\s\u00a0]*%/g, '');
    assert.ok(!/\d[\d\s\u00a0,.]*[\s\u00a0]*(Md€|M€|k€|milliards?\s+d|millions?\s+d)/.test(sans), `${chemin} : montant écrit à la main`);
    assert.ok(!/\d[\s\u00a0]*%/.test(sans), `${chemin} : pourcentage écrit à la main`);
  }
});

test('versions : site.json, CITATION.cff, JOURNAL.md, composants tiers', () => {
  const site = lireJson('data/site.json');
  const cff = lireTexte('CITATION.cff');
  assert.match(cff, new RegExp(`^version: "${site.version.replace(/\./g, '\\.')}"$`, 'm'));
  assert.match(cff, new RegExp(`^date-released: "${site.mise_a_jour}"$`, 'm'));
  assert.match(cff, new RegExp(`^url: "${ADRESSE}"$`, 'm'));
  assert.match(lireTexte('JOURNAL.md'), new RegExp(`^## ${site.version.replace(/\./g, '\\.')} `, 'm'));
  assert.match(citer(site), new RegExp(`^Raphaël Veil, « Les flux financiers du système de santé français », version ${site.version.replace(/\./g, '\\.')}, mise à jour le \\d{1,2} \\p{L}+ \\d{4}, ${ADRESSE.replace(/[.?/]/g, '\\$&')}$`, 'u'));
  // composants tiers de la page « À propos » : mêmes versions que vendor/LISEZMOI.md et axe
  const vendor = lireTexte('vendor/LISEZMOI.md');
  const apropos = lireTexte('a-propos.html');
  for (const [, nom, version] of vendor.matchAll(/`(preact|htm)@([\d.]+)`/g)) assert.ok(apropos.includes(`${nom === 'htm' ? 'htm' : 'Preact'} ${version}`), `${nom} ${version}`);
  assert.ok(apropos.includes('axe-core ' + lireTexte('tests/outils/axe/LISEZMOI.md').match(/axe-core` ([\d.]+)/)[1]));
});

test('la page « Limites » : le texte du panneau est lu dans textes.json, non recopié', () => {
  const { limites } = lireJson('data/textes.json');
  for (const p of PAGES) {
    const t = lireTexte(p);
    assert.ok(!t.includes(limites.introduction.slice(0, 40)), p);
    for (const pt of limites.points) for (const x of [pt.texte, ...(pt.puces || [])]) assert.ok(!t.includes(x.slice(0, 40)), p);
  }
  assert.match(lireTexte('limites.html'), /id="limites-texte"/);
});

test('guide : chaque lien « Essayer » ouvre un état valide de l’application', async () => {
  const { modele, donnees } = await chargerTout();
  const parcours = donnees.parcours ? donnees.parcours.parcours.map(p => p.id) : [];
  const h = lireTexte('guide.html');
  const essais = [...h.matchAll(/<a class="essayer" href="([^"]+)"/g)].map(m => m[1].replace(/&amp;/g, '&'));
  assert.ok(essais.length >= 10);
  const vus = new Set();
  for (const href of essais) {
    assert.match(href, /^index\.html\?[^#]+$/, href);
    const q = href.split('?')[1];
    const attendu = [...new URLSearchParams(q)].map(([k, v]) => `${k}=${v}`).sort();
    // relu puis réécrit : aucun paramètre ignoré ni modifié
    const reecrit = [...new URLSearchParams(ecrireEtat(lireEtat(q, modele, parcours, idsOrganismes(donnees)), modele))].map(([k, v]) => `${k}=${v}`).sort();
    assert.deepEqual(reecrit, attendu, `lien « Essayer » invalide ou égal à la vue par défaut : ${href}`);
    vus.add(href);
  }
  assert.equal(vus.size, essais.length, 'liens « Essayer » distincts');
});

test('guide : la démo et les questions de data/parcours.json sont décrites, avec un lien « Essayer » chacune', () => {
  const g = lireTexte('guide.html');
  const section = (g.match(/<section class="fonctionnalite" id="demo".*?<\/section>/s) || [''])[0];
  const h = sansBalises(section).replace(/\s+/g, ' ');
  for (const terme of ['démo générale', 'Démo', 'Thèmes', 'Questions', 'Explorer', 'Suivant', 'Autres questions', '?demo', 'halo', 'À essayer', '?panneau=parcours']) assert.ok(h.includes(terme), `« ${terme} » absent de la section du guide`);
  // chaque démo ou parcours de data/parcours.json est nommé dans la section
  for (const p of lireJson('data/parcours.json').parcours.filter(x => x.type !== 'question')) assert.ok(h.includes(p.type === 'demo' ? 'démo générale' : p.titre), `« ${p.titre} » absent de la section du guide`);
  const lectures = lireJson('data/parcours.json').parcours;
  const ids = lectures.map(p => p.id);
  const essais = [...section.matchAll(/<a class="essayer" href="index\.html\?parcours=([a-z_-]+)&amp;etape=1"/g)].map(m => m[1]);
  assert.ok(essais.includes('demo'), 'lien « Essayer » de la démo');
  assert.ok(essais.some(id => lectures.find(p => p.id === id && p.type === 'question')), 'lien « Essayer » d’une question');
  for (const p of lectures.filter(x => x.type === 'parcours')) assert.ok(essais.includes(p.id), `lien « Essayer » du parcours ${p.id}`);
  for (const id of essais) assert.ok(ids.includes(id), `lecture inconnue : ${id}`);
  assert.ok(g.includes('<a href="#demo">Démo, parcours et questions</a>'), 'entrée du sommaire');
});

test('l’application renvoie aux pages de documentation et porte la signature', () => {
  const app = lireTexte('src/interface/pied.js');
  // pied du diagramme : toutes les pages, par la liste commune (version 0.80)
  assert.match(app, /PAGES_DOC\.map/);
  for (const p of PAGES) assert.ok(PAGES_DOC.some(x => x.fichier === p), `pied.js → ${p}`);
  assert.ok(lireTexte('src/interface/limites.js').includes('href="sources-et-methodes.html"'));
  const T = lireJson('data/textes.json').pied_de_page;
  assert.equal(T.signature, SIGNATURE);
  assert.equal(T.mention, undefined);
  assert.match(lireTexte('src/interface/pied.js'), /pied\.signature/);
  assert.match(lireTexte('src/interface/partager.js'), /signature, fond: P\.bg/, 'signature dans les exports d’image');
});

test('libellés des rapports : élision correcte', () => {
  const t = lireTexte('data/sources.json');
  assert.ok(!/rapport de [aeiouhéèêàâîôû]/i.test(t), 'rapport de + voyelle');
});

// ---- Module « sources et méthodes » ----

test('sources et méthodes : décompte, sources et listes cohérents avec les données', async () => {
  const { donnees } = await chargerTout();
  const r = assemblerSourcesMethodes(donnees);
  const brut = FICHIERS_CHIFFRES.flatMap(f => listerEnregistrements(donnees[f], f));
  assert.equal(r.decompte.total, brut.length);
  assert.equal(STATUTS.reduce((s, k) => s + r.decompte.parStatut[k], 0), brut.length);
  for (const s of STATUTS) assert.equal(r.decompte.parStatut[s], brut.filter(x => x.enr.statut === s).length);
  assert.equal(r.decompte.controles + r.decompte.nonControles, brut.length);
  assert.equal(r.nonControlees.length, brut.filter(x => !x.enr.date_controle).length);
  assert.equal(r.derivees.filter(d => !d.ratio).length, brut.filter(x => x.enr.statut !== 'officiel').length);
  assert.ok(r.derivees.every(d => d.statut !== 'officiel' && (d.methode || d.note)), 'méthode ou note pour chaque valeur dérivée');
  // le registre complet, chaque enregistrement rattaché à une source connue
  assert.equal(r.sources.length, Object.keys(donnees.sources.sources).length);
  assert.equal(r.sources.reduce((s, x) => s + x.enregistrements, 0), brut.length);
  for (const s of r.sources) {
    assert.equal(STATUTS.reduce((n, k) => n + s.parStatut[k], 0), s.enregistrements, s.id);
    assert.equal(s.chiffres.reduce((n, c) => n + c.nb, 0), s.enregistrements, s.id);
  }
  assert.deepEqual(r.sansChiffre.sort(), r.sources.filter(s => !s.enregistrements).map(s => s.id).sort());
  const drees = r.sources.find(s => s.id === 'drees_cns');
  assert.ok(drees.chiffres.some(c => c.libelle === 'CSBM' && c.annees.length === Object.keys(donnees.agregats.annees).length));
  assert.ok(r.nonControlees.every(v => v.chemin && v.libelle && v.statut));
});

test('sources et méthodes : jeu de données minimal construit à la main', () => {
  const enr = (extra = {}) => ({ valeur: 1, unite: 'Md€', annee: 2024, statut: 'officiel', source: 'a', reference: 'x', date_controle: '2026-01-01', ...extra });
  const donnees = {
    sources: { sources: { a: { libelle: 'A', organisme: 'Org', titre: 'Titre A', edition: 'E1', url: 'https://exemple.test/a', date_consultation: '2026-01-01' }, b: { libelle: 'B', organisme: 'Org B', titre: 'Titre B', url: null, date_consultation: null } } },
    site: { version: '1.0.0', mise_a_jour: '2026-01-02' },
    agregats: { annee_par_defaut: 2024, edition_drees: '2026', annees: { 2023: { csbm: enr({ annee: 2023, valeur: 10 }), dcsi: enr({ annee: 2023, valeur: 15 }), ondam: enr({ annee: 2023, valeur: 12 }) }, 2024: { donnees_provisoires: true, csbm: enr({ valeur: 20 }), dcsi: enr({ valeur: 30 }), ondam: enr({ valeur: 22 }) } } },
    consommation: { offreurs: [{ id: 'o', libelle: 'Offreur', financement: enr({ statut: 'estime', source: 'b', date_controle: null, methode: 'Part', fourchette: [1, 2] }) }], postes_hors_csbm: [], financeurs: [], financeurs_detail: [] },
    emploi: { annees_structure: { 2024: '2024', 2025: '2024' }, destinations: [{ id: 'd1', libelle: 'Salaires' }], profils: [{ id: 'p', libelle: 'Profil', annee: 2023, composantes: [enr({ unite: 'part', valeurs: { d1: 0.5 }, annee: 2023, statut: 'estime', source: 'b', date_controle: null, methode: 'M', fourchette: { d1: [0.4, 0.6] } })] }], blocs: {}, intermediaires: [] },
  };
  const r = assemblerSourcesMethodes(donnees);
  assert.deepEqual(r.decompte, { total: 8, parStatut: { officiel: 6, calcule: 0, estime: 2 }, controles: 6, nonControles: 2 });
  assert.deepEqual(r.nonControlees.map(v => v.libelle).sort(), ["Financement : Offreur", "Profil d'emploi : Profil (composante 1)"]);
  assert.equal(r.derivees.length, 2);
  assert.deepEqual(r.derivees.find(d => d.libelle.startsWith('Profil')).fourchettes, [{ cle: 'd1', libelle: 'Salaires', texte: '40 à 60\u00a0%' }]);
  assert.deepEqual(r.derivees.find(d => d.libelle.startsWith('Financement')).fourchettes.map(f => f.texte), ['1,0 à 2,0\u00a0Md€']);
  const a = r.sources.find(s => s.id === 'a');
  assert.equal(a.enregistrements, 6);
  assert.deepEqual(a.chiffres.find(c => c.libelle === 'CSBM').annees, ['2023', '2024']);
  assert.equal(r.sources.find(s => s.id === 'b').nonControles, 2);
  const v = valeursDocumentation(donnees, fmt);
  assert.equal(v.csbm, fmt(20));
  assert.equal(v.dcsi, fmt(30));
  assert.equal(v['ecart-dcsi-csbm'], fmt(10));
  assert.equal(v['annees-provisoires'], '2024');
  assert.equal(v['annee-structure'], '2024');
  assert.equal(v.version, '1.0.0');
  assert.deepEqual(fourchettesAffichables({ unite: 'Md€' }), []);
  assert.equal(decrireChemin('agregats.annees.2024.ij', donnees).libelle, 'Indemnités journalières des soins de ville');
});

test('valeurs de la note de lecture : lues dans les données', async () => {
  const { donnees } = await chargerTout();
  const v = valeursDocumentation(donnees, fmt);
  const Y = donnees.agregats.annees[donnees.agregats.annee_par_defaut];
  assert.equal(v.csbm, fmt(Y.csbm.valeur));
  assert.equal(v.dcsi, fmt(Y.dcsi.valeur));
  assert.equal(v.ondam, fmt(Y.ondam.valeur));
  // toutes les clés demandées par les pages existent
  for (const p of PAGES) for (const [, cle] of lireTexte(p).matchAll(/data-donnee="([^"]+)"/g)) assert.ok(cle in v || ['mise-a-jour-longue', 'citation'].includes(cle), `${p} : ${cle}`);
});

test('sources et méthodes : tous les fichiers de data/ à enregistrements chiffrés sont couverts, perspective comprise', async () => {
  const { donnees } = await chargerTout();
  const avecEnregistrements = fs.readdirSync(path.join(RACINE, 'data')).filter(f => f.endsWith('.json')).map(f => f.replace(/\.json$/, ''))
    .filter(f => listerEnregistrements(lireJson(`data/${f}.json`), f).length > 0);
  assert.ok(avecEnregistrements.includes('perspective'));
  assert.deepEqual(avecEnregistrements.filter(f => !FICHIERS_CHIFFRES.includes(f) && !FICHIERS_HORS_DIAGRAMME.includes(f)), [], 'fichier de data/ à enregistrements chiffrés absent de DESCRIPTEURS (src/sources-methodes.js)');
  assert.deepEqual(FICHIERS_HORS_DIAGRAMME, ['ecarts']);
  assert.deepEqual(FICHIERS_CHIFFRES, Object.keys(DESCRIPTEURS));
  // la perspective figure dans le décompte, le registre et les listes
  const r = assemblerSourcesMethodes(donnees);
  const persp = listerEnregistrements(donnees.perspective, 'perspective');
  assert.equal(persp.length, 6); // population, PIB, effectifs, honoraires et effectifs libéraux, IPC (version 0.64.0)
  for (const { enr } of persp) {
    const s = r.sources.find(x => x.id === enr.source);
    assert.ok(s && s.enregistrements >= 1 && s.chiffres.length >= 1, `source ${enr.source} sans chiffre`);
    assert.ok(!/^perspective/.test(s.chiffres[0].libelle), 'libellé lisible');
  }
  assert.ok(r.sources.find(x => x.id === donnees.perspective.population.source).chiffres.some(c => /Population/.test(c.libelle)));
  // ratios décrits une fois chacun, avec leur méthode
  const ratios = r.derivees.filter(d => d.ratio);
  assert.deepEqual(ratios.map(d => d.chemin), ['ratio.par_habitant', 'ratio.part_du_pib', 'ratio.repere_inflation', 'ratio.par_professionnel', 'ratio.honoraires_par_professionnel']);
  assert.ok(ratios.every(d => d.statut === 'calcule' && d.methode.length > 40));
  // un fichier absent des données est toléré
  const sans = { ...donnees }; delete sans.perspective;
  const r2 = assemblerSourcesMethodes(sans);
  assert.equal(r2.decompte.total, r.decompte.total - persp.length);
  assert.equal(r2.derivees.filter(d => d.ratio).length, 0);
});

// ---- Navigateur ----

test('pages dans un navigateur : chargement, aucune requête externe, pas de débordement, accessibilité, impression', { skip: SAUT, timeout: 240000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  const AXE = path.join(RACINE, 'tests/outils/axe/axe.min.js');
  try {
    for (const [nom, viewport] of [['ordinateur', { width: 1440, height: 900 }], ['téléphone', { width: 390, height: 844 }]]) {
      const contexte = await env.navigateur.newContext({ viewport });
      for (const p of PAGES) {
        await t.test(`${p} (${nom})`, async () => {
          const page = await contexte.newPage();
          const externes = [], erreurs = [];
          page.on('request', r => { const u = r.url(); if (!u.startsWith(env.origine + '/') && !u.startsWith('data:')) externes.push(u); });
          page.on('pageerror', e => erreurs.push(e.message));
          page.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') erreurs.push(m.text()); });
          await page.goto(env.adresse + p);
          await page.waitForSelector('html[data-charge="oui"]', { timeout: 20000 });
          assert.deepEqual(externes, []);
          assert.deepEqual(erreurs, []);
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), 0, 'débordement horizontal');
          assert.equal(await page.locator('[aria-busy="true"]').count(), 0);
          assert.equal(await page.locator('[data-donnee]').evaluateAll(es => es.filter(e => /^(—|…)$/.test(e.textContent.trim())).length), 0, 'valeur non remplie');
          const violations = await (async () => {
            await page.addScriptTag({ path: AXE });
            return page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'] }, resultTypes: ['violations'] }))
              .violations.map(v => `${v.id} : ${v.help} — ${v.nodes.slice(0, 3).map(n => n.target.join(' ')).join(' | ')}`));
          })();
          assert.deepEqual(violations, []);
          if (p === 'sources-et-methodes.html') {
            assert.ok(await page.locator('#registre tbody tr').count() >= 10);
            assert.ok(await page.locator('.sm-famille tbody tr').count() >= 10);
          }
          if (p === 'limites.html') assert.equal(await page.locator('#limites-texte section.limite-point h3').count(), lireJson('data/textes.json').limites.points.length);
          if (p === 'limites.html') assert.equal(await page.locator('#limites-texte section.limite-point > ul.limites-puces > li').count(), lireJson('data/textes.json').limites.points.reduce((n, x) => n + (x.puces || []).length, 0), 'puces des points');
          if (p === 'limites.html') assert.ok(await page.locator('#limites-texte a[href^="ecarts.html#"]').count() >= 1, 'renvoi vers les écarts');
          if (p === 'ecarts.html') assert.ok(await page.locator('#ecarts-texte section.ecart-point').count() >= 10);
          if (p === 'sources-et-methodes.html') assert.ok(await page.locator('#csbm-verifications ~ details tbody tr').count() >= 10);
          if (p === 'versions.html') {
            // le journal, de la plus récente à la plus ancienne version ; la version en ligne signalée
            const site = lireJson('data/site.json');
            assert.ok(await page.locator('#journal section.version').count() >= 20);
            // versions regroupées en étapes (0.72) : l'étape de la version en ligne est ouverte, les autres repliées
            const etapes = lireJson('data/etapes-versions.json').etapes;
            assert.equal(await page.locator('#journal section.etape').count(), etapes.length);
            assert.match(await page.locator('#journal section.version h4').first().textContent(), new RegExp(`^${site.version.replace(/\./g, '\\.')} — .*version en ligne`));
            assert.equal(await page.locator('#journal details.etape-detail[open]').count(), 1);
            assert.equal(await page.locator('#journal details[open] section.version h4', { hasText: 'version en ligne' }).count(), 1);
            assert.equal(await page.locator('#versions-sommaire a').count(), etapes.length);
            // le sommaire de la page liste les étapes, et elles seules
            assert.deepEqual(await page.locator('.doc-sommaire a').evaluateAll(as => as.map(a => a.getAttribute('href'))), etapes.map((_, i) => `#etape-${etapes.length - i}`));
          }
          if (nom === 'ordinateur' && p === 'lisez-moi.html') {
            const pdf = await page.pdf({ format: 'A4', preferCSSPageSize: true });
            const pages = (pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length;
            assert.ok(pages <= 2, `note de lecture imprimée sur ${pages} pages`);
          }
          await page.close();
        });
      }
      await contexte.close();
    }
  } finally { await env.fermer(); }
});

test('application : pied signé avec liens de documentation, signature dans les exports d’image', { skip: SAUT, timeout: 120000 }, async t => {
  const env = await demarrer(t);
  if (!env) return;
  try {
    for (const [nom, viewport] of [['ordinateur', { width: 1440, height: 900 }], ['téléphone', { width: 390, height: 844 }]]) {
      const { page, contexte, journal } = await ouvrir(env, { viewport });
      const pied = page.locator('.hf-pied');
      const texte = (await pied.textContent()).replace(/\s+/g, ' ');
      assert.ok(texte.includes(SIGNATURE), nom + ' : signature');
      assert.ok(!texte.includes(MENTION) && !/médecin|titre personnel/.test(texte), nom + ' : pied : le nom seul');
      assert.match(texte, /Version \d+\.\d+\.\d+/);
      // noms courts, dans l'ordre de la barre de la documentation, avec un filet avant chaque groupe (version 0.80)
      assert.deepEqual(await pied.locator('.hf-doc a').allTextContents(), PAGES_DOC.map(p => p.court), `${nom} : liens du pied`);
      assert.deepEqual(await pied.locator('.hf-doc a').evaluateAll(as => as.map(a => a.getAttribute('href').split('?')[0])), PAGES_DOC.map(p => p.fichier));
      assert.equal(await pied.locator('.hf-doc .hf-doc-filet').count(), PAGES_DOC.filter(p => p.groupe).length, `${nom} : filets`);
      assert.equal(await page.locator('.hf-consigne a[href="lisez-moi.html"]').count(), 1, 'lien « Comment lire ce diagramme » dans la bande de consigne (version 0.71.0)');
      assert.equal(await debordement(page), 0, nom + ' : débordement horizontal');
      // panneau « Limites », ouvert par la mention « Prototype » du pied : renvoi vers « Sources et méthodes »
      await page.getByRole('button', { name: /^Prototype/ }).click();
      assert.equal(await page.locator('.hf-fenetre a[href="sources-et-methodes.html"]').count(), 1);
      await page.keyboard.press('Escape');
      // exports : signature, version et date dans le pied de l'image
      if (nom === 'ordinateur') {
        const site = lireJson('data/site.json');
        const [telechargement] = await Promise.all([page.waitForEvent('download'), partager(page, /Image SVG/)]);
        const svg = fs.readFileSync(await telechargement.path(), 'utf8');
        assert.ok(svg.includes(`${SIGNATURE} · version ${site.version}`), 'signature dans le SVG');
        // mode présentation : le pied est masqué, rien ne déborde
        await page.keyboard.press('p');
        assert.equal(await pied.isVisible(), false);
        assert.equal(await debordement(page), 0);
        await page.keyboard.press('Escape');
      }
      assert.deepEqual(journal.erreurs, []);
      assert.deepEqual(journal.horsOrigine, []);
      await contexte.close();
    }
  } finally { await env.fermer(); }
});

test('page « Versions » : le journal régénéré, conforme à JOURNAL.md', async () => {
  const { analyserJournal, segments, idVersion, typographier } = await import('../src/documentation/journal.js');
  const site = lireJson('data/site.json');
  const v = analyserJournal(lireTexte('JOURNAL.md'));
  assert.equal(v[0].version, site.version, 'la plus récente d’abord');
  assert.ok(v.length >= 20);
  assert.ok(v.every(x => x.blocs.length > 0 && x.date), 'chaque version a une date et un contenu');
  assert.equal(new Set(v.map(x => x.id)).size, v.length, 'ancres uniques');
  assert.equal(typographier("l'auteur : « oui »"), 'l’auteur\u00a0: «\u00a0oui\u00a0»');
  assert.equal(idVersion('0.24.0'), 'v0-24-0');
  assert.equal(idVersion('Avant 0.1.0'), 'avant-0-1-0');
  assert.deepEqual(segments('**Tests** : `a.js` et texte'), [{ type: 'gras', texte: 'Tests' }, { type: 'texte', texte: ' : ' }, { type: 'code', texte: 'a.js' }, { type: 'texte', texte: ' et texte' }]);
  // la page est le journal régénéré (outils/generer-versions.mjs) : à jour à chaque version
  const { pageVersions } = await import('../src/documentation/journal.js');
  assert.equal(pageVersions(lireTexte('versions.html'), lireTexte('JOURNAL.md'), site.version, lireJson('data/etapes-versions.json').etapes, lireJson('data/themes-versions.json')), lireTexte('versions.html'),
    'versions.html ne correspond pas au journal : lancer node outils/generer-versions.mjs');
});

// Décision D8 (version 0.80) : l'acronyme de la caisse nationale n'apparaît que
// dans l'intitulé exact d'un document ou d'un compte cité entre guillemets
// (« CNAM-Maladie » de la Commission des comptes) ; ailleurs, « Assurance Maladie ».
// Les termes de recherche (synonymes, formulations) et les variantes du glossaire
// restent libres : ils servent à reconnaître ce que tape le lecteur.
test('acronyme de la caisse nationale : seulement dans un intitulé cité entre guillemets', () => {
  const LIBRES = new Set(['variantes', 'termes', 'formulations', 'synonymes']);
  const fautes = [];
  for (const f of fs.readdirSync(path.join(RACINE, 'data')).filter(x => x.endsWith('.json'))) {
    (function voir(v, cle, chemin) {
      if (LIBRES.has(cle)) return;
      if (Array.isArray(v)) return v.forEach((x, i) => voir(x, cle, chemin + '.' + i));
      if (v && typeof v === 'object') return Object.entries(v).forEach(([k, x]) => voir(x, k, chemin + '.' + k));
      if (typeof v !== 'string') return;
      for (const m of v.matchAll(/\bC[Nn][Aa][Mm]\b/g)) {
        const avant = v.slice(0, m.index);
        if (avant.split('«').length <= avant.split('»').length) fautes.push(`${chemin} : …${v.slice(Math.max(0, m.index - 40), m.index + 20)}…`);
      }
    })(lireJson('data/' + f), '', f);
  }
  assert.deepEqual(fautes, []);
});
