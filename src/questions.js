// Catalogue de questions d'« Explorer » (version 0.45.0) : recherche par
// formulations et synonymes (data/parcours.json, « formulations »).
//
// Une phrase tapée comme on la dirait (« qui finance les hôpitaux publics ? »)
// retrouve la question dont une formulation contient ses mots significatifs :
// les mots-outils (articles, prépositions, mots interrogatifs) sont ignorés, la
// casse, les accents et la ponctuation aussi, et un mot en début de mot suffit
// (« complément » trouve « complémentaires »).
//
// Module sans dépendance au navigateur (testé par node --test).

import { normaliser } from './index-entites.js';

const MOTS_OUTILS = new Set(('a au aux avec ce ces cet cette comment combien dans de des du d elle en est et il je la le les leur leurs l ' +
  'ma mes mon ne nos notre nous on ou par pas pour qu que quel quelle quelles quels qui quoi sa se ses si son sont sur ta te tes ton tu un une vos votre vous y').split(' '));

// Mots significatifs d'un texte, normalisés.
export const motsSignificatifs = texte => normaliser(texte).split(' ').filter(m => m && !MOTS_OUTILS.has(m));

// Termes d'une question : son titre, puis ses formulations.
export const termesDeLaQuestion = q => [q.titre, ...(q.formulations || [])];

// Racine d'un mot : singulier et pluriel se confondent (« dépenses » et « dépense »).
const racine = m => (m.length > 3 ? m.replace(/[sx]$/, '') : m);

// Questions qui répondent à la requête : [{ question, score }] triées. Score :
// 3 si la requête est une formulation entière, 2 si elle en est le début, 1
// si tous ses mots significatifs figurent dans une formulation, 0,5 si les deux
// tiers au moins y figurent (une phrase naturelle a souvent un mot de plus :
// « combien coûte la santé en France ») ; à égalité, l'ordre du catalogue.
// Singulier et pluriel se confondent, et les nombres (« 2025 ») sont ignorés.
export function rechercherQuestions(questions, requete, limite = 3) {
  const mots = motsSignificatifs(requete);
  if (!mots.length) return [];
  const q = normaliser(requete);
  const utiles = mots.filter(m => !/^\d+$/.test(m)).map(racine);
  if (!utiles.length) return [];
  const res = [];
  questions.forEach((question, rang) => {
    let score = -1;
    for (const terme of termesDeLaQuestion(question)) {
      const t = normaliser(terme), significatifs = t.split(' ').map(racine);
      if (utiles.every(m => significatifs.some(w => w.startsWith(m)))) { score = Math.max(score, t === q ? 3 : t.startsWith(q) ? 2 : 1); continue; }
      if (utiles.length < 3) continue;
      const trouves = utiles.filter(m => significatifs.some(w => w.startsWith(m))).length;
      if (trouves >= Math.ceil(2 * utiles.length / 3)) score = Math.max(score, 0.5);
    }
    if (score >= 0) res.push({ question, score, rang });
  });
  res.sort((a, b) => b.score - a.score || a.rang - b.rang);
  return res.slice(0, limite).map(({ question, score }) => ({ question, score }));
}
