// Périmètre « Établissements » (version 0.90) : éléments de l'interface calculés
// sans navigateur (testés sous Node) : bandeau du périmètre, fiches des blocs et
// du périmètre, ligne des sources. Aucun volume n'est écrit ici.

import { fmtEntier, pct, pctEcart, ESPACE_INSECABLE as NB } from './format.js';
import { PERIMETRE, PREFIXES, fmtVolume } from './activite.js';

export { PERIMETRE, fmtVolume };
const SOURCES = ['drees_sae_bases'];
const majuscule = t => t.charAt(0).toUpperCase() + t.slice(1);

// « 51,2 M de journées », « 366 589 séjours ».
export const volumeNomme = (v, u) => `${fmtVolume(v)}${v >= 999500 ? ` ${/^[aeiouyéh]/i.test(u.nom) ? 'd’' : 'de '}` : NB}${u.nom}`;
export const uniteAffichee = (modele, S) => modele.ACTIVITE.unite(S.unite);

// Même chose en bref, pour la ligne du périmètre : « HAD non publiée en 2022 ».
export function lacuneCourte(modele, annee, uniteId) {
  const V = modele.ACTIVITE, abs = V.absentes(annee, uniteId);
  return abs.length ? `sans ${abs.map(id => V.courtDe(id)).join(', ')}, non publié en ${V.annee(annee)}` : null;
}
// Ce que la source ne publie pas pour l'année, en une phrase (HAD avant 2023) ; null sinon.
export function lacune(modele, annee, uniteId) {
  const V = modele.ACTIVITE, abs = V.absentes(annee, uniteId);
  if (!abs.length) return null;
  const premiere = V.annees().find(a => !V.absentes(a, uniteId).length);
  return `${abs.map(id => V.libelleDe(id)).join(', ')} : non publié pour ${V.annee(annee)}${premiere ? `, à partir de ${premiere} seulement` : ''} ; le total ne le comprend pas.`;
}

export function bandeauActivite(modele, annee, uniteId) {
  const perim = modele.PERIMETRES[PERIMETRE], V = modele.ACTIVITE, u = V.unite(uniteId), a = V.annee(annee);
  const l = lacune(modele, a, u.id);
  return { perimetre: PERIMETRE, titre: perim.libelle + ' — ' + perim.nom_complet, note: perim.note.replace('{montant}', volumeNomme(V.total(a, u.id), u)).replace('{annee}', a) + (l ? ' ' + l : ''), annee: a, decalee: false, lacune: lacuneCourte(modele, a, u.id) };
}

const ligne = (id, libelle, texte, statut, extra = {}) => ({ id, libelle, texte, statut, ...extra });
const sources = donnees => SOURCES.map(s => ({ id: s, ...(donnees.sources.sources[s] || {}) })).filter(s => s.libelle);

function evolutionDe(modele, u, valeur) {
  const V = modele.ACTIVITE;
  const serie = V.annees().filter(a => !V.absentes(a, u.id).length || valeur.complet).map(a => ({ annee: a, valeur: valeur.de(a) })).filter(p => p.valeur > 0);
  if (serie.length < 2) return null;
  const d = serie[0], f = serie[serie.length - 1], e = f.valeur - d.valeur;
  return ligne('evolution', `Évolution ${d.annee}-${f.annee}`, `${e > 0 ? '+' : e < 0 ? '−' : ''}${fmtEntier(Math.abs(e))} ${u.nom} (${pctEcart(f.valeur / d.valeur - 1)})`, 'calcule', { serie, statutSerie: 'calcule', format: v => `${fmtEntier(v)} ${u.nom}` });
}

// Définition d'un bloc : celle de la nomenclature, ou celle, déjà publiée, du schéma des statuts et des tarifs.
function definitionDe(donnees, n) {
  const E = (((((donnees.textes || {}).bandeau || {}).tuiles || {}).etablissements || {}).schema_statuts || {}).ensembles || {};
  if (n.type === 'tarif') return (E[n.cle] || {}).definition || '';
  if (n.type === 'categorie') return n.texte || (E[n.definition] || {}).definition || '';
  return n.definition || '';
}

// Contenu de la fiche d'un bloc, au format du composant Fiche (src/interface/fiche.js).
export function contenuFicheActivite(modele, donnees, id, annee, uniteId, couleurDe = () => '#888') {
  const V = modele.ACTIVITE, n = V.noeud(id);
  if (!n) return null;
  const u = V.unite(uniteId), a = V.annee(annee), v = V.valeurDe(id, a, u.id), total = V.total(a, u.id);
  const activite = n.type === 'activite';
  const L = V.lignes(a, u.id).filter(l => l.act === id || l.tarif === id || l.cat === id);
  const statut = L.some(l => l.prov.statut === 'estime') ? 'estime' : 'calcule';
  const lignes = [];
  // l'ensemble des années publiées du bloc : une activité absente avant 2023 n'empêche pas sa propre série,
  // mais fausserait celle d'un secteur ou d'une catégorie
  const ev = evolutionDe(modele, u, { de: x => V.valeurDe(id, x, u.id), complet: activite });
  if (ev) lignes.push(ev);
  // le même bloc dans chaque unité
  for (const w of V.UNITES) {
    const x = V.valeurDe(id, a, w.id);
    if (x > 0) lignes.push(ligne('unite-' + w.id, w.libelle, `${fmtEntier(x)}, soit ${pct(x, V.total(a, w.id))} ${w.de}`, 'calcule'));
  }
  // part du secteur aux tarifs privés dans une activité
  const r = V.repartition(id, a, u.id);
  const genre = { activite: 'Activité', tarif: 'Secteur tarifaire', categorie: `Catégorie d’établissements · ${activite ? '' : V.libelleDe(PREFIXES.tarif + n.tarif)}` }[n.type];
  return {
    id, titre: V.libelleDe(id, u.id), aValider: !!V.donnees.a_valider, controle: L.map(l => l.prov.controle).filter(Boolean).sort()[0] || null, fourchette: null,
    nature: genre, role: definitionDe(donnees, n), statut, couleur: couleurDe(id), perimetre: PERIMETRE,
    montantLibelle: `${u.titre} · ${a}`, montant: v > 0 ? fmtVolume(v) : '—', montantNomme: v > 0 ? volumeNomme(v, u) : '—', partLibelle: `Part ${u.de}`, part: v > 0 ? pct(v, total) : '—',
    repartition: r.length > 1 ? { titre: activite ? 'Par catégorie d’établissements' : 'Par activité', lignes: r.map(l => ({ ...l, texte: fmtVolume(l.valeur), couleur: couleurDe(l.id) })) } : null,
    perspective: { lignes, financeurs: null, manques: v > 0 ? null : `Ce bloc n’a pas de volume publié dans cette unité en ${a}.`, tableau: null, bloc: null },
    methodeEntete: 'Lecture :', methode: `${u.description} Sommes des déclarations des établissements à la statistique annuelle (SAE), classées par le site selon leur statut et leur mode de tarification. Pour la médecine, chirurgie, obstétrique, les comptages de séjours de la SAE diffèrent de ceux que la DREES publie à partir du PMSI ; les journées concordent.`,
    precautions: [], flux: [], fluxTitre: '', sources: sources(donnees), verifications: [], ecartsSignales: [], questions: [], ecarts: null,
  };
}

// Fiche du périmètre (« Explorer », rubrique « Périmètres »).
export function fichePerimetreActivite(modele, donnees, annee, uniteId) {
  const V = modele.ACTIVITE, perim = modele.PERIMETRES[PERIMETRE], a = V.annee(annee), u = V.unite(uniteId);
  const b = bandeauActivite(modele, a, u.id);
  return {
    id: 'perimetre.' + PERIMETRE, titre: `${perim.nom_complet} (${perim.libelle})`, nature: 'Périmètre', role: b.note, aValider: !!perim.a_valider,
    methodeEntete: 'Lecture :', methode: V.UNITES.map(x => `${x.libelle} : ${x.description.charAt(0).toLowerCase() + x.description.slice(1)}`).join(' '),
    statut: 'calcule', controle: null, montant: fmtVolume(V.total(a, u.id)), montantNomme: volumeNomme(V.total(a, u.id), u), montantLibelle: `${u.titre} · ${a}`, fourchette: null, part: '—', partLibelle: 'Part',
    ecarts: null, perspective: null, flux: V.UNITES.map(x => ({ label: x.titre, value: fmtEntier(V.total(a, x.id)), couleur: 'var(--accent)' })), fluxTitre: `Totaux ${a}, par unité`, couleur: 'var(--accent)',
    sources: sources(donnees), verifications: [], ecartsSignales: [], questions: [], perimetre: PERIMETRE,
  };
}

export function ligneSourcesActivite(donnees) {
  const s = donnees.sources.sources[SOURCES[0]] || {};
  return `Sources${NB}: DREES, statistique annuelle des établissements de santé (SAE)${s.edition ? `, ${s.edition.split(',')[0].toLowerCase()}` : ''} ; classement par secteur tarifaire et catégorie : calcul du site`;
}
export const noteActivite = (modele, annee, uniteId) => { const u = modele.ACTIVITE.unite(uniteId), l = lacune(modele, annee, u.id); return `${u.titre}. ${majuscule(u.description)}${l ? ' ' + l : ''} Les unités ne s’additionnent pas entre elles.`; };
