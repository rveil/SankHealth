// Vidéo de présentation (outils/video-demo.mjs) : fichiers servis par le site,
// poids raisonnable, sous-titres WebVTT fidèles aux textes de la démo.
//
// Les sous-titres reprennent les textes des étapes avec les montants de la
// version où la vidéo a été produite : le test compare les textes fixes des
// étapes, sans leurs gabarits (un changement de texte impose de refaire la
// vidéo, un changement de montant seul non ; docs/mise-a-jour.md § 6 demande de
// la refaire à chaque version qui change la démo ou ses données).

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { RACINE, lireJson } from './aides.mjs';

const V = lireJson('data/video.json');
const DEMO = lireJson('data/parcours.json').parcours.find(p => p.type === 'demo').etapes;
const publiee = !!V.fichier;
const SANS = publiee ? false : 'vidéo non produite (outils/video-demo.mjs)';
const lire = f => fs.readFileSync(path.join(RACINE, f));

// 00:01:02.500 → secondes
const secondes = h => { const [a, b, c] = h.split(':'); return +a * 3600 + +b * 60 + +c; };

test('data/video.json : description de la vidéo, ou absence assumée', () => {
  assert.ok(V.description);
  if (!publiee) { assert.equal(V.fichier, null); return; }
  for (const k of ['fichier', 'sous_titres', 'vignette', 'format', 'duree_s', 'poids_octets', 'etapes', 'annee', 'version', 'date']) assert.ok(V[k], k);
  for (const k of ['fichier', 'sous_titres', 'vignette']) {
    assert.match(V[k], /^assets\/video\/[a-z0-9-]+\.[a-z0-9]+$/, `${k} : chemin relatif dans le site`);
    assert.ok(fs.existsSync(path.join(RACINE, V[k])), `${k} : fichier présent`);
  }
  assert.equal(V.etapes, DEMO.length, 'une vidéo par état de la démo : nombre d’étapes');
  assert.match(V.version, /^\d+\.\d+\.\d+$/);
});

test('vidéo : conteneur reconnu, poids raisonnable, durée annoncée', { skip: SANS }, () => {
  const octets = lire(V.fichier);
  assert.equal(octets.length, V.poids_octets, 'poids annoncé');
  assert.ok(octets.length < 5 * 1024 * 1024, `${(octets.length / 1e6).toFixed(2)} Mo : moins de 5 Mo`);
  if (V.fichier.endsWith('.webm')) assert.deepEqual([...octets.subarray(0, 4)], [0x1a, 0x45, 0xdf, 0xa3], 'en-tête Matroska/WebM');
  else assert.equal(octets.subarray(4, 8).toString('latin1'), 'ftyp', 'en-tête MP4');
  assert.ok(V.duree_s >= 60 && V.duree_s <= 600, `durée ${V.duree_s} s`);
  const vignette = lire(V.vignette);
  assert.deepEqual([...vignette.subarray(0, 2)], [0xff, 0xd8], 'vignette JPEG');
  assert.ok(vignette.length < 200 * 1024);
});

test('sous-titres WebVTT : répliques ordonnées, dans la durée, une par texte d’étape', { skip: SANS }, () => {
  const vtt = lire(V.sous_titres).toString('utf8');
  assert.ok(vtt.startsWith('WEBVTT'), 'en-tête WebVTT');
  assert.doesNotMatch(vtt, /https?:\/\//, 'aucune adresse externe');
  const blocs = vtt.split(/\n\n+/).slice(1).filter(b => b.includes('-->'));
  const repliques = blocs.map(b => {
    const [ligne, ...texte] = b.trim().split('\n');
    const m = /^(\d\d:\d\d:\d\d\.\d{3}) --> (\d\d:\d\d:\d\d\.\d{3})$/.exec(ligne);
    assert.ok(m, `horodatage « ${ligne} »`);
    return { debut: secondes(m[1]), fin: secondes(m[2]), texte: texte.join(' ') };
  });
  assert.ok(repliques.length >= DEMO.length * 3, `${repliques.length} répliques`);
  let precedente = 0;
  for (const r of repliques) {
    assert.ok(r.fin > r.debut, 'durée positive');
    assert.ok(r.debut >= precedente - 0.001, 'répliques dans l’ordre, sans chevauchement');
    assert.ok(r.texte.length > 0 && r.texte.length <= 140, `réplique de ${r.texte.length} caractères`);
    precedente = r.fin;
  }
  assert.ok(precedente <= V.duree_s + 1, 'sous-titres dans la durée de la vidéo');
  // les textes fixes de chaque étape (hors montants, qui sont des gabarits) figurent dans les sous-titres, dans l'ordre des étapes
  const normaliser = t => t.replace(/\s+/g, ' ').trim();
  const tout = normaliser(repliques.map(r => r.texte).join(' '));
  let position = 0;
  for (const [i, e] of DEMO.entries()) {
    const segments = [e.titre, e.texte, `À essayer : ${e.commande}`].flatMap(t => t.split(/\{\w+\}/)).map(normaliser).filter(x => x.length >= 10);
    for (const segment of segments) {
      const trouve = tout.indexOf(segment, position);
      assert.ok(trouve >= 0, `étape ${i + 1} : « ${segment.slice(0, 50)}… » absent des sous-titres, ou dans le désordre : refaire la vidéo (node outils/video-demo.mjs)`);
      position = trouve;
    }
  }
});
