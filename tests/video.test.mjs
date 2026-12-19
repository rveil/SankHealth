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

// Outils de fabrication (outils/video-commun.mjs) : découpage et sous-titres.
test('vidéo : découpage des plans et sous-titres tirés du texte de la voix', async () => {
  const { lireDecoupage, decouperTexte, sousTitresDuPlan, webVTT, dureesDesPlans, debitVideo, LONGUEUR_LIGNE } = await import('../outils/video-commun.mjs');
  const D = lireDecoupage();
  assert.ok(D.plans.length >= 4);
  assert.equal(D.plans.length, 10, 'dix plans : plan-1 à plan-10 (version 0.72.1, voix de l’auteur)');
  const ids = new Set();
  const actions = ['aller', 'aller_page', 'attendre', 'survoler', 'cliquer', 'defiler', 'saisir', 'curseur', 'choisir', 'carton', 'jusqua', 'cliquer_fond'];
  for (const p of D.plans) {
    assert.ok(p.id && !ids.has(p.id), `identifiant unique : ${p.id}`); ids.add(p.id);
    assert.ok(p.texte.trim() && p.duree_cible > 0, p.id);
    for (const a of p.actions) assert.equal(Object.keys(a).filter(k => actions.includes(k)).length, 1, `${p.id} : ${JSON.stringify(a)}`);
    // instants des actions : croissants, dans la durée de la voix
    const instants = p.actions.filter(a => 'jusqua' in a).map(a => a.jusqua);
    for (let i = 1; i < instants.length; i++) assert.ok(instants[i] > instants[i - 1], `${p.id} : instants croissants`);
    assert.ok(instants.every(t => t >= 0 && t < p.duree_cible), `${p.id} : instants dans la voix`);
    // typographie française du texte dit et sous-titré
    assert.doesNotMatch(p.texte, /'| [?!:;»]|« /, `${p.id} : apostrophe courbe et espaces insécables`);
    // aucun montant ni pourcentage dans la voix (version 0.71.1) : les chiffres se lisent à l'écran
    assert.doesNotMatch(p.texte, /\d|%|euros? par|milliards?|millions?/i, `${p.id} : pas de chiffre dans la voix`);
    // chaque sous-titre : une ou deux lignes d'au plus 42 caractères, le texte entier, dans l'ordre
    const blocs = decouperTexte(p.texte);
    for (const b of blocs) { assert.ok(b.length >= 1 && b.length <= 2); for (const l of b) assert.ok(l.length <= LONGUEUR_LIGNE, `${p.id} : « ${l} »`); }
    assert.equal(blocs.map(b => b.join(' ')).join(' '), p.texte.replace(/\s+/g, ' ').trim());
  }
  const total = D.plans.reduce((s, p) => s + p.duree_cible, 0);
  assert.ok(total >= 120 && total <= 180, `durée cible ${total} s`);
  assert.deepEqual(dureesDesPlans(D), D.plans.map(p => p.duree_cible));
  assert.equal(dureesDesPlans(D, D.plans.map(() => 10))[0], 10 + D.marge_s);
  // repères : continus, dans la durée de la voix
  const c = sousTitresDuPlan(D.plans[1].texte, 12, 30);
  assert.equal(c[0].debut, 12); assert.equal(c.at(-1).fin, 30);
  for (let i = 1; i < c.length; i++) assert.ok(Math.abs(c[i].debut - c[i - 1].fin) < 1e-9);
  const debuts = []; let t = 0;
  for (const p of D.plans) { debuts.push(t); t += p.duree_cible; }
  const vtt = webVTT(D, debuts, D.plans.map(p => p.duree_cible - D.marge_s));
  assert.match(vtt, /^WEBVTT\n/);
  assert.match(vtt, /\n1\n00:00:00\.000 --> 00:00:0\d\.\d{3}\n/);
  // débit : la vidéo et le son tiennent sous 15 Mo
  const kbps = debitVideo(total);
  assert.ok((kbps + 64) * total / 8 / 1024 < 15);
});
