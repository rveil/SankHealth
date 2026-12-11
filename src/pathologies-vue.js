// Vue « Pathologies » (lot 5, version 0.46.0) : éléments de l'interface
// calculés sans navigateur (testés sous Node) : tuile du bandeau du haut,
// bandeau de champ (avec le rapprochement), contenu des fiches des blocs et
// du périmètre, libellés des colonnes et de la part.
//
// Aucun montant n'est écrit ici : tous sont lus dans data/pathologies.json et
// data/agregats.json, puis mis en forme (src/format.js).

import { fmt, fmtEcart, pctEcart, pct, fmtEuros } from './format.js';
import {
  PERIMETRE, anneePathologies, montantGroupe, montantsParPoste, montantsParGrandPoste, patientsGroupe, fichePathologie,
  rapprochementPathologies, niveau, enfants,
} from './pathologies.js';

export { PERIMETRE };
export const PART_DE = 'du total de la cartographie';
export const COLONNES = ['Groupes de pathologies', 'Grands postes', 'Postes'];
export const SOURCES = ['ameli_cartographie', 'ameli_cartographie_methode'];

// Année affichée pour une année demandée (2025 → 2024, dernière publiée).
export const anneeAffichee = (modele, annee) => anneePathologies(modele.PATHOLOGIES.donnees, annee);

// Tuile du bandeau du haut : montant total de l'année affichée.
export function tuilePathologies(modele, annee) {
  const P = modele.PATHOLOGIES.donnees, { annee: a, decalee } = anneeAffichee(modele, annee);
  return { valeur: montantGroupe(P, P.total.id, a), annee: a, decalee, sous: modele.PERIMETRES[PERIMETRE].indicateur + (decalee ? ` · ${a}` : '') };
}

// Rapprochement en une phrase (bandeau) et en lignes (fiche du périmètre).
export function rapprochement(modele, donnees, annee) {
  const P = modele.PATHOLOGIES.donnees, { annee: a } = anneeAffichee(modele, annee);
  if (!donnees.agregats.annees[a]) return null;
  const r = rapprochementPathologies(P, donnees.agregats, a);
  const minuscule = t => (/^[A-Z]{2}/.test(t) ? t : t.charAt(0).toLowerCase() + t.slice(1));
  const horsPostes = r.ondam.hors_champ.postes.map(x => minuscule(P.postes.find(y => y.id === x.id).court)).join(', ');
  const phrase = `Rapprochement ${a} : champ de l’ONDAM ${fmt(r.ondam.cartographie)}, contre ${fmt(r.ondam.ondam)} réalisés (${pctEcart(r.ondam.ecart_part)}) ; soins ${fmt(r.csbm.cartographie)}, contre ${fmt(r.csbm.csbm_secu)} de CSBM financée par la Sécurité sociale (${pctEcart(r.csbm.ecart_part)}) ; hors ONDAM ${fmt(r.ondam.hors_champ.total)} (${horsPostes}).`;
  return { annee: a, r, phrase };
}

// Bandeau de champ, permanent dans la vue.
export function bandeauPathologies(modele, donnees, annee) {
  const perim = modele.PERIMETRES[PERIMETRE];
  const t = tuilePathologies(modele, annee);
  const note = perim.note.replace('{montant}', fmt(t.valeur)).replace('{annee}', t.annee);
  const decalage = t.decalee ? `Année ${annee} non publiée : la vue montre ${t.annee}, dernière année de la cartographie.` : null;
  const rap = rapprochement(modele, donnees, annee);
  return { titre: perim.libelle + ' — ' + perim.nom_complet, note, decalage, rapprochement: rap ? rap.phrase : null, annee: t.annee, decalee: t.decalee };
}

// Ligne de mise en perspective (format de la fiche).
const ligne = (id, libelle, texte, statut, extra = {}) => ({ id, libelle, texte, statut, ...extra });
const sources = donnees => SOURCES.map(s => ({ id: s, ...(donnees.sources.sources[s] || {}) })).filter(s => s.libelle);
const prov = P => ({ statut: 'officiel', controle: P.total.total.date_controle });

// Contenu de la fiche d'un bloc de la vue (groupe, grand poste, poste), au
// format du composant Fiche (src/interface/fiche.js) ; couleur : celle du nœud.
export function contenuFichePathologie(modele, donnees, id, annee, couleur = '#888') {
  const V = modele.PATHOLOGIES, P = V.donnees;
  if (!V.estNoeud(id)) return null;
  const { annee: a, decalee } = anneeAffichee(modele, annee);
  const total = montantGroupe(P, P.total.id, a);
  const libAnnee = `${a}${decalee ? ' (dernière année publiée)' : ''}`;
  const base = {
    id, titre: V.libelleDe(id), aValider: false, controle: prov(P).controle, fourchette: null,
    montantLibelle: `Montant · ${libAnnee}`, partLibelle: 'Part ' + PART_DE, couleur,
    sources: sources(donnees), verifications: [], ecartsSignales: [], questions: [], ecarts: null, perimetre: PERIMETRE,
  };
  const evolutionDe = serie => {
    const s = Object.entries(serie).map(([an, v]) => ({ annee: +an, valeur: v }));
    const d = s[0], f = s[s.length - 1];
    return ligne('evolution', `Évolution ${d.annee}-${f.annee}`, `${fmtEcart(f.valeur - d.valeur)} (${pctEcart(f.valeur / d.valeur - 1)}), en euros courants ; série d’une même version de la cartographie`, 'calcule',
      { serie: s, statutSerie: 'officiel' });
  };
  const versPostes = parPoste => Object.entries(parPoste).filter(([, v]) => v > 1e-9).sort((x, y) => y[1] - x[1]).slice(0, 8)
    .map(([x, v]) => ({ label: '→ ' + V.libelleDe('poste.' + x), value: fmt(v), couleur: null, id: 'poste.' + x }));

  if (V.estGroupe(id)) {
    const f = fichePathologie(P, id, a);
    const g = V.groupe(id), sousGroupes = enfants(P, id);
    const courant = !g.patients;
    const lignes = [evolutionDe(f.serie)];
    if (f.patients) {
      lignes.push(ligne('patients', 'Patients', `${f.patients.toLocaleString('fr-FR')} patients en ${a}`, 'officiel',
        { note: 'Une même personne compte dans chacun de ses groupes : les effectifs ne s’additionnent pas.' }));
      lignes.push(ligne('par-patient', 'Dépense affectée par patient', `≈ ${fmtEuros(f.parPatient)} par patient en ${a}`, 'calcule',
        { note: 'Dépense affectée à ce groupe, divisée par ses patients ; ce n’est pas la dépense totale de ces patients, dont une part est affectée à leurs autres pathologies et aux soins courants.' }));
    }
    const gp = Object.entries(f.grandsPostes).map(([k, v]) => `${P.grands_postes.find(x => x.id === k).libelle.toLowerCase()} ${pct(v, f.montant)}`).join(', ');
    lignes.push(ligne('grands-postes', 'Répartition', gp, 'calcule'));
    return {
      ...base, nature: courant ? 'Soins courants · cartographie des pathologies' : `Groupe de pathologies · niveau ${niveau(P, id)}`,
      role: courant
        ? 'Part de dépense retranchée à chaque personne, avant toute affectation, au titre de la consommation courante de soins : forfait par poste, âge et sexe sur les soins de ville (hors transports et sages-femmes) et les indemnités journalières maladie et AT-MP. Ce n’est pas un groupe de patients.'
        : `Dépenses remboursées affectées à ce groupe par la méthode de l’Assurance Maladie : séjours hospitaliers rattachés à ses diagnostics, autres soins de ses patients partagés au prorata entre leurs pathologies.${sousGroupes.length ? ` ${sousGroupes.length} sous-groupes : « Zoomer » les affiche.` : ''}`,
      methodeEntete: 'Lecture :', methode: P.lecture,
      statut: 'officiel', montant: fmt(f.montant), part: pct(f.montant, total),
      perspective: { lignes, financeurs: null, manques: null, tableau: null, bloc: null },
      flux: versPostes(f.postes), fluxTitre: 'Principaux postes',
    };
  }

  if (V.estGrandPoste(id)) {
    const gp = V.grandPoste(id), m = montantsParGrandPoste(P, P.total.id, a)[gp.id];
    const serie = Object.fromEntries(V.annees().map(an => [an, montantsParGrandPoste(P, P.total.id, an)[gp.id]]));
    const parPoste = Object.fromEntries(Object.entries(montantsParPoste(P, P.total.id, a)).filter(([x]) => P.postes.find(y => y.id === x).grand_poste === gp.id));
    return {
      ...base, nature: 'Grand poste · cartographie des pathologies',
      role: `Dépenses remboursées de ce grand poste, affectées aux groupes de pathologies. ${gp.id === 'especes' ? 'Les indemnités journalières maladie et AT-MP relèvent de l’ONDAM ; l’invalidité, les rentes AT-MP et les indemnités journalières maternité, non.' : 'Dans le champ de l’ONDAM.'}`,
      methode: null, statut: 'officiel', montant: fmt(m), part: pct(m, total),
      perspective: { lignes: [evolutionDe(serie)], financeurs: null, manques: null, tableau: null, bloc: null },
      flux: versPostes(parPoste), fluxTitre: 'Postes',
    };
  }

  // poste (regroupement de postes de la cartographie)
  const x = V.poste(id), parPoste = montantsParPoste(P, P.total.id, a), m = parPoste[x.id];
  const composantes = x.composantes.map(c => P.postes_cnam.find(y => y.id === c));
  const serie = Object.fromEntries(V.annees().map(an => [an, montantsParPoste(P, P.total.id, an)[x.id]]));
  const modes = [...new Set(composantes.map(c => c.affectation))];
  const directe = x.grand_poste === 'hopital' ? 'affectation directe (chaque séjour est rattaché à une seule pathologie d’après ses diagnostics)' : 'affectation directe, par convention, à la maternité';
  const affectation = modes.map(md => (md === 'directe' ? directe : 'affectation au prorata (la dépense d’une personne qui a plusieurs pathologies est partagée selon les dépenses moyennes des personnes qui n’en ont qu’une)')).join(' ; ');
  const courant = composantes.some(c => c.soins_courants) ? ' Un forfait de consommation courante de soins est d’abord retranché (groupe « soins courants »).' : '';
  const precautions = composantes.filter(c => c.precaution).map(c => c.precaution);
  const groupes = P.groupes.filter(g => g.parent === null).map(g => [g.id, montantsParPoste(P, g.id, a)[x.id]])
    .filter(([, v]) => v > 1e-9).sort((p, q) => q[1] - p[1]).slice(0, 9)
    .map(([g, v]) => ({ label: '← ' + V.courtDe(g), value: fmt(v), couleur: null, id: g }));
  const ondam = x.ondam === 'so_ville' ? 'sous-objectif « soins de ville » de l’ONDAM' : x.ondam === 'so_etab' ? 'sous-objectif « établissements de santé » de l’ONDAM' : 'hors du champ de l’ONDAM';
  return {
    ...base, nature: `Poste · ${P.grands_postes.find(g => g.id === x.grand_poste).libelle}`,
    role: `Postes de la cartographie : ${composantes.map(c => c.libelle.replace(/ rembours(é|ée|és|ées)$/, '')).join(' ; ')}. Rattachement : ${ondam}.`,
    methodeEntete: 'Affectation :', methode: affectation + '.' + courant,
    precautions,
    statut: x.composantes.length > 1 ? 'calcule' : 'officiel', montant: fmt(m), part: pct(m, total),
    perspective: { lignes: [evolutionDe(serie)], financeurs: null, manques: null, tableau: null, bloc: null },
    flux: groupes, fluxTitre: 'Principaux groupes de pathologies (niveau 1)',
  };
}

// Fiche du périmètre « Pathologies » (« Explorer », rubrique « Périmètres ») :
// champ, lecture, méthode et rapprochement.
export function fichePerimetrePathologies(modele, donnees, annee) {
  const P = modele.PATHOLOGIES.donnees, perim = modele.PERIMETRES[PERIMETRE];
  const t = tuilePathologies(modele, annee), rap = rapprochement(modele, donnees, annee);
  const lignes = [];
  if (rap) {
    const { r } = rap;
    lignes.push({ label: 'Cartographie, champ de l’ONDAM', value: fmt(r.ondam.cartographie) });
    lignes.push({ label: 'ONDAM réalisé', value: fmt(r.ondam.ondam) });
    lignes.push({ label: 'Écart', value: `${fmtEcart(r.ondam.ecart)} (${pctEcart(r.ondam.ecart_part)})` });
    lignes.push({ label: 'Hors du champ de l’ONDAM', value: fmt(r.ondam.hors_champ.total) });
    lignes.push({ label: 'Soins de ville et hospitalisations', value: fmt(r.csbm.cartographie) });
    lignes.push({ label: 'CSBM financée par la Sécurité sociale', value: fmt(r.csbm.csbm_secu) });
    lignes.push({ label: 'Écart', value: `${fmtEcart(r.csbm.ecart)} (${pctEcart(r.csbm.ecart_part)})` });
  }
  return {
    id: 'perimetre.' + PERIMETRE, titre: perim.nom_complet + ' (' + perim.libelle + ')', nature: 'Périmètre',
    role: `${P.champ} ${P.lecture}`, aValider: false, methodeEntete: 'Méthode :', methode: P.methode_affectation,
    statut: 'officiel', controle: P.total.total.date_controle,
    montant: fmt(t.valeur), montantLibelle: `Montant · ${t.annee}${t.decalee ? ' (dernière année publiée)' : ''}`, fourchette: null,
    part: '—', partLibelle: 'Part', ecarts: null, perspective: null,
    flux: lignes.map(l => ({ ...l, couleur: 'var(--accent)' })), fluxTitre: rap ? `Rapprochement ${rap.annee} (calculé)` : '', couleur: 'var(--accent)',
    sources: [...sources(donnees), ...(rap ? [donnees.agregats.annees[rap.annee].ondam.source, donnees.agregats.annees[rap.annee].financement_csbm.source] : [])]
      .map(s => (typeof s === 'string' ? { id: s, ...(donnees.sources.sources[s] || {}) } : s)).filter(s => s.libelle),
    verifications: [], ecartsSignales: [], questions: [], perimetre: PERIMETRE,
  };
}

// Patients d'un bloc (null hors groupe) : pour l'infobulle.
export const patientsDe = (modele, id, annee) => (modele.PATHOLOGIES.estGroupe(id) ? patientsGroupe(modele.PATHOLOGIES.donnees, id, anneeAffichee(modele, annee).annee) : null);

// Ligne « Sources » de la vue (légende, images exportées, impression) : la
// cartographie et sa méthode, puis les sources du rapprochement, d'après le registre.
export function ligneSourcesPathologies(donnees, annee) {
  const R = donnees.sources.sources, O = donnees.sources.organismes || {};
  const Y = donnees.agregats.annees[annee];
  const rap = Y ? [...new Set([Y.ondam.source, Y.financement_csbm.source])].map(s => R[s]).filter(Boolean).map(s => (O[s.organisme] || {}).court || s.organisme) : [];
  const cartographie = SOURCES.map(s => R[s]).filter(Boolean).map(s => s.titre).join(' ; ');
  return `Sources\u00a0: Assurance Maladie, data.ameli.fr (${cartographie})${rap.length ? ` ; rapprochement\u00a0: ${[...new Set(rap)].join(', ')}` : ''}`;
}
