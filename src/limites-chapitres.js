// Limites regroupées par chapitre (version 0.73) : data/textes.json porte les
// points (limites.points, chacun avec son identifiant) et leur regroupement
// (limites.chapitres, liste ordonnée d'identifiants). La page « Limites
// générales » et le panneau « Limites » du diagramme suivent ce regroupement.
// Module sans dépendance au navigateur (testé par node --test).

export function limitesParChapitre(L) {
  const parId = new Map((L.points || []).map(p => [p.id, p]));
  const vus = new Set();
  const chapitres = (L.chapitres || []).map(c => ({
    ...c,
    points: c.points.map(id => {
      const p = parId.get(id);
      if (!p) throw new Error(`limites : point « ${id} » inconnu (chapitre ${c.id})`);
      if (vus.has(id)) throw new Error(`limites : point « ${id} » dans deux chapitres`);
      vus.add(id);
      return p;
    }),
  }));
  const oublies = [...parId.keys()].filter(id => !vus.has(id));
  if (oublies.length) throw new Error(`limites : points hors chapitre : ${oublies.join(', ')}`);
  return chapitres;
}

// Ancre d'un point dans la page « Limites générales » (inchangée depuis la 0.72).
export const ancreLimite = p => 'limite-' + p.id;
