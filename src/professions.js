// Périmètre « Professions » (version 0.75.0, lot 1) : affectation des
// destinations « Salaires » et « Revenus libéraux » du bloc d'emploi des
// ressources aux professions (data/professions.json).
//
// Chaque flux d'un offreur (ou d'un intermédiaire) vers une destination de
// salaires ou de revenus est affecté à une ou plusieurs sous-professions par la
// première règle qui s'applique : directement (« sous ») ou par une clé de
// répartition estimée (« cle »). Les montants sont ceux du diagramme de la
// CSBM : la somme des professions égale, année par année, celle des
// destinations « Salaires » et « Revenus libéraux ».

export const FAMILLES_REMUNERATION = ['salaires', 'revenus'];

export function creerProfessions(donnees) {
  const P = donnees.professions;
  if (!P) return null;
  const PROFESSIONS = [...P.professions].sort((a, b) => a.ordre - b.ordre);
  const SOUS = P.sous_professions;
  const sousParId = Object.fromEntries(SOUS.map(s => [s.id, s]));
  const professionParId = Object.fromEntries(PROFESSIONS.map(p => [p.id, p]));
  const familleDe = Object.fromEntries(donnees.emploi.destinations.map(d => [d.id, d.famille]));
  const estRemuneration = dest => FAMILLES_REMUNERATION.includes(familleDe[dest]);

  // Parts d'un flux (de → destination) par sous-profession : [{ sous, part }].
  function affecter(de, dest) {
    const r = P.regles.find(x => x.destination === dest && (!x.offreurs || x.offreurs.includes(de)));
    if (!r) return null;
    if (r.sous) return [{ sous: r.sous, part: 1 }];
    return Object.entries(P.cles[r.cle].valeurs).map(([sous, part]) => ({ sous, part }));
  }

  // Flux d'un graphe du modèle (destinations détaillées) vers les
  // sous-professions : [{ de, sous, profession, statut, value }]. Les flux de
  // rémunération sans règle sont renvoyés à part (« sansRegle »).
  function flux(graphe) {
    const res = [], sansRegle = [];
    for (const l of graphe.links) {
      if (!estRemuneration(l.b)) continue;
      const parts = affecter(l.a, l.b);
      if (!parts) { sansRegle.push(l); continue; }
      for (const { sous, part } of parts) {
        const s = sousParId[sous];
        res.push({ de: l.a, destination: l.b, sous, profession: s.profession, exercice: s.exercice, value: l.value * part });
      }
    }
    return { flux: res, sansRegle };
  }

  // Totaux par clé (« profession », « sous », « exercice ») d'une liste de flux.
  const totaux = (liste, cle = 'profession') => liste.reduce((t, f) => ({ ...t, [f[cle]]: (t[f[cle]] || 0) + f.value }), {});

  return { PROFESSIONS, SOUS, sousParId, professionParId, affecter, flux, totaux, estRemuneration, reperes: P.reperes || {}, cles: P.cles };
}
