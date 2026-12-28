// Vue « Professions » (version 0.75.0) : éléments de l'interface calculés
// sans navigateur (testés sous Node) : tuile du bandeau, bandeau de champ,
// montants par profession pour la fenêtre « i ».
//
// Aucun montant n'est écrit ici : tous viennent du modèle (destinations
// « Salaires » et « Revenus libéraux » de la CSBM, src/professions.js).

import { fmt, pct } from './format.js';
import { PERIMETRE } from './professions.js';
import { encartElement } from './encarts.js';

export { PERIMETRE };
export const SOURCES = ['drees_effectifs_hosp_series', 'drees_demographie_ps', 'insee_bts_series', 'insee_esane_2021', 'insee_esane_2022', 'insee_esane_2023', 'insee_esane_2024', 'drees_es2026_conso', 'drees_es2026_effectifs'];

// Rémunération de l'année : salaires et revenus libéraux de la CSBM, par profession.
export function remunerations(modele, annee) {
  const M = modele.METIERS;
  const g = modele.buildGraph(annee, { perimetre: PERIMETRE });
  // part salariée et part libérale de chaque profession
  const { flux } = M.flux(modele.buildGraph(annee, { perimetre: 'csbm', detailDest: true, detailOff: true }));
  const parts = {};
  for (const f of flux) { const x = parts[f.profession] = parts[f.profession] || { salarie: 0, liberal: 0 }; x[f.exercice] += f.value; }
  const profs = M.PROFESSIONS.map(p => {
    const n = g.nodes[M.PREFIXE + p.id];
    return { id: p.id, noeud: M.PREFIXE + p.id, libelle: p.libelle, court: p.court, valeur: n ? n.value : 0, prov: n ? n.prov : null, ...(parts[p.id] || { salarie: 0, liberal: 0 }) };
  }).filter(p => p.valeur > 0);
  const total = profs.reduce((t, p) => t + p.valeur, 0);
  return { annee, total, csbm: modele.YEARS[annee].csbm, professions: profs };
}

// Tuile du bandeau : rémunération totale de l'année.
export function tuileProfessions(modele, annee) {
  const r = remunerations(modele, annee);
  return { valeur: r.total, sous: modele.PERIMETRES[PERIMETRE].indicateur };
}

// Bandeau de champ, permanent dans la vue.
export function bandeauProfessions(modele, annee) {
  const perim = modele.PERIMETRES[PERIMETRE];
  const r = remunerations(modele, annee);
  const note = perim.note.replace('{montant}', fmt(r.total)).replace('{annee}', annee).replace('{part}', pct(r.total, r.csbm));
  return { perimetre: PERIMETRE, titre: perim.libelle + ' — ' + perim.nom_complet, note, part: pct(r.total, r.csbm) };
}

// Montant du périmètre (fiche du périmètre, gabarits « {montant} »).
export const montantPerimetre = (modele, annee) => remunerations(modele, annee).total;

// ---- Fiche d'un bloc de la colonne des professions (version 0.75.0, lot 3) ----
// Nature, rôle (data/textes.json, « professions »), méthode des clés de
// répartition qui l'alimentent, repères (effectifs, revenus et salaires
// moyens publiés) et sources. Les lignes suivent le format de la fiche.
const SOURCES_CLES = { hospitaliers_medicaux: ['drees_es2026_effectifs', 'drees_demographie_ps'], cliniques: ['drees_effectifs_hosp_series', 'drees_es2026_effectifs'], officines: ['drees_demographie_ps', 'insee_esane_2023', 'insee_bts_series'], laboratoires: ['drees_demographie_ps', 'insee_esane_2023', 'insee_bts_series'] };
const nf = n => Math.round(n).toLocaleString('fr-FR');
const anneeCles = M => String(Math.max(...Object.values(M.cles).map(c => +c.annee || 0)));

export function ficheMetier(modele, donnees, id) {
  const M = modele.METIERS, T = (donnees.textes || {}).professions || {};
  const x = M.parseId(id);
  if (!x) return null;
  const prof = M.professionParId[x.profession];
  // sous-professions couvertes par le bloc
  const sous = M.SOUS.filter(s => s.profession === x.profession && (x.type === 'profession' || s.exercice === x.exercice) && (x.type !== 'sous' || s.id === x.sous));
  const ids = new Set(sous.map(s => s.id));
  const cles = Object.entries(M.cles).filter(([, c]) => Object.keys(c.valeurs).some(s => ids.has(s)));
  const exercices = [...new Set(sous.map(s => s.exercice))];
  const nature = x.type === 'profession' ? `Profession · ${exercices.length > 1 ? 'salariés et libéraux' : exercices[0] === 'salarie' ? 'salariés' : 'libéraux'}`
    : x.type === 'exercice' ? `${prof.libelle} · ${x.exercice === 'salarie' ? 'salariés' : 'libéraux'}`
      : `${prof.libelle} · ${x.exercice === 'salarie' ? 'salariés' : 'libéraux'} · sous-profession`;
  const roleProf = (T.roles || {})[x.profession] || '';
  const roleEx = exercices.length === 1 ? ((T.exercice || {})[exercices[0]] || '') : '';
  const role = x.type === 'profession' ? [roleProf, roleEx].filter(Boolean).join(' ') : [`${M.libelle(id)}.`, roleEx].filter(Boolean).join(' ');
  const methode = cles.length ? cles.map(([, c]) => c.methode).join(' ') : null;

  // repères de la profession, filtrés par exercice
  const R = M.reperes[x.profession] || {};
  const lignes = [];
  const sources = new Set(cles.flatMap(([k]) => SOURCES_CLES[k] || []));
  const voit = ex => exercices.includes(ex);
  const derniere = v => { const a = Math.max(...Object.keys(v).map(Number)); return { annee: a, valeur: v[a] }; };
  if (R.effectifs && x.type !== 'sous') {
    const e = R.effectifs, parts = [];
    let texte;
    if (e.total && x.type === 'profession') {
      const t = derniere(e.total.valeurs);
      if (e.liberal) parts.push(`${nf(e.liberal.valeurs[t.annee])} libéraux ou mixtes`);
      if (e.salarie) parts.push(`${nf(e.salarie.valeurs[t.annee])} salariés`);
      texte = `${nf(t.valeur)} en activité au 1er janvier ${t.annee}${parts.length ? ` (${parts.join(', ')})` : ''}`;
    } else {
      const ex = exercices.filter(z => e[z]);
      texte = ex.map(z => { const d = derniere(e[z].valeurs); return `${nf(d.valeur)} ${z === 'salarie' ? 'salariés' : 'libéraux'} en ${d.annee}`; }).join(' ; ');
    }
    if (texte) {
      const src = [e.total, e.liberal, e.salarie].filter(Boolean);
      lignes.push({ id: 'effectifs', libelle: 'Effectifs', texte, statut: 'officiel', note: src[0].reference.replace(/ \(extrait [^)]*\)/, '') + '. Personnes et non équivalents temps plein ; un professionnel mixte compte une fois.' });
      src.forEach(r => sources.add(r.source));
    }
  }
  if (voit('liberal')) {
    for (const [cle, r] of Object.entries(R.revenu_liberal || {})) {
      if (x.type === 'sous' && !((cle === 'generalistes') === (x.sous === 'med_generalistes'))) continue;
      const d = derniere(r.valeurs);
      // version 0.81 : revenu « une fois les charges fiscales et sociales déduites » (DREES), alors que le
      // montant du bloc est compté avant cotisations personnelles : encart de champ
      lignes.push({ id: 'revenu-' + cle, libelle: cle === 'generalistes' ? 'Revenu libéral moyen (généralistes)' : 'Revenu libéral moyen', texte: `${nf(d.valeur)} € par an en ${d.annee}, après charges et cotisations sociales, avant impôt sur le revenu`, statut: 'officiel', note: r.reference.replace(/ \(extrait [^)]*\)/, '') + '. Professionnels conventionnés de 70 ans ou moins, installés avant l’année ; revenu net des charges fiscales et sociales, CSG non déductible et CRDS comprises.',
        encart: encartElement(donnees, 'metier_liberal', 'professions', 'drees_revenu_liberal', 'revenu_liberal_moyen') });
      sources.add(r.source);
    }
    for (const [cle, r] of Object.entries(R.rnai || {})) {
      if (x.type === 'sous' && !((cle === 'generalistes' && x.sous === 'med_generalistes') || (cle === 'specialistes' && x.sous === 'med_specialistes'))) continue;
      if (x.type !== 'sous' && cle !== 'ensemble') continue;
      const d = derniere(r.valeurs);
      lignes.push({ id: 'rnai-' + cle, libelle: 'Revenu d’activité indépendante moyen', texte: `${nf(d.valeur)} € par an en ${d.annee} (CARMF)`, statut: 'officiel', note: r.reference.replace(/ \(chiffres[^)]*\)/, '').replace(/ ; extrait.*$/, '') + '. Assiette des cotisations sociales : bénéfices, rémunérations de gérance et primes Madelin.',
        encart: encartElement(donnees, 'metier_liberal', 'professions', 'carmf_rnai', 'rnai') });
      sources.add(r.source);
    }
  }
  if (voit('salarie') && R.salaire_hospitalier && (x.type !== 'sous' || /hospitali/.test(x.sous))) {
    const r = R.salaire_hospitalier, d = derniere(r.valeurs);
    lignes.push({ id: 'salaire', libelle: 'Salaire hospitalier moyen', texte: `${nf(d.valeur)} € net par mois en équivalent temps plein en ${d.annee}`, statut: 'officiel', note: r.reference.replace(/, p\. \d+ du PDF$/, '') + '.' });
    sources.add(r.source);
  }
  return { nature, role, aValider: !!T.a_valider || !!prof.a_valider, methode, lignes, sources: [...sources], evolution: T.evolution ? T.evolution.replace('{annee}', anneeCles(M)) : null };
}
