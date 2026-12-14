// Vidéo de présentation (version 0.69.0) : déclarée dans src/video.js ; tant
// qu'elle n'existe pas, ni bouton « Vidéo » ni fenêtre (« panneau=video »
// ignoré). Déclarée, chacun de ses fichiers doit exister dans le dépôt (aucun
// service externe), avec des sous-titres en français.

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { chargerTout, RACINE, lireTexte } from './aides.mjs';
import { VIDEO, videoDisponible } from '../src/video.js';
import { lireEtat, ecrireEtat } from '../src/etat.js';

const { modele } = await chargerTout();

test('vidéo : sans vidéo déclarée, pas de bouton ni de fenêtre', () => {
  const entete = lireTexte('src/interface/entete.js');
  assert.match(entete, /videoDisponible\(\) \? html`<button[^`]*hf-video-bouton/, 'le bouton dépend de la vidéo');
  if (!videoDisponible()) {
    assert.equal(lireEtat('?panneau=video', modele).panneau, null, '« panneau=video » ignoré');
  } else {
    assert.equal(lireEtat('?panneau=video', modele).panneau, 'video');
  }
});

test('vidéo déclarée : fichiers présents dans le dépôt, sous-titres WebVTT en français, sans lecture automatique', () => {
  const lecteur = lireTexte('src/interface/video.js');
  assert.doesNotMatch(lecteur, /autoplay/i, 'aucune lecture automatique');
  assert.match(lecteur, /<track kind="captions" srclang="fr"[^>]*default/);
  if (!VIDEO) return;
  for (const cle of ['webm', 'mp4', 'soustitres', 'affiche']) {
    if (!VIDEO[cle]) continue;
    assert.match(VIDEO[cle], /^assets\/video\/[\w.-]+$/, `${cle} : chemin relatif dans assets/video/`);
    assert.ok(fs.existsSync(path.join(RACINE, VIDEO[cle])), `${cle} : ${VIDEO[cle]} absent`);
  }
  assert.ok(VIDEO.soustitres, 'sous-titres obligatoires');
  assert.match(fs.readFileSync(path.join(RACINE, VIDEO.soustitres), 'utf8'), /^WEBVTT/);
});

test('« Thématiques » : panneau=parcours, et son autre nom panneau=thematiques', () => {
  assert.equal(lireEtat('?panneau=parcours', modele).panneau, 'parcours');
  assert.equal(lireEtat('?panneau=thematiques', modele).panneau, 'parcours');
  assert.equal(ecrireEtat(lireEtat('?panneau=thematiques', modele), modele), 'panneau=parcours');
});
