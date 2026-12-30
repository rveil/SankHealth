// Rendu des pages de documentation qui lisent les données : DOM natif, aucune
// dépendance. La logique d'assemblage est dans ../sources-methodes.js.

import { dateLongue } from '../format.js';
import { LIBELLES_STATUT, STATUTS } from '../statut.js';
import { col } from '../export-tableau.js';
import { boutonTelecharger } from './telecharger.js';
import { limitesParChapitre, ancreLimite } from '../limites-chapitres.js';

export function el(nom, attributs = {}, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(attributs)) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v; else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of enfants.flat()) if (c != null && c !== false) e.append(c);
  return e;
}

const statut = s => el('span', { class: 'statut ' + s }, LIBELLES_STATUT[s]);
const annees = a => (a.length > 2 ? `${a[0]} à ${a[a.length - 1]}` : a.join(', '));
const lien = (url, texte) => (url ? el('a', { href: url, rel: 'noopener' }, texte) : texte);
const pluriel = (n, un, plusieurs) => `${n} ${n > 1 ? plusieurs : un}`;
// Date de consultation d'une source ; les consultations antérieures entre parenthèses.
const consultee = s => {
  if (!s.dateConsultation) return 'non renseignée';
  const avant = (s.consultations || []).filter(d => d !== s.dateConsultation);
  return avant.length ? `${dateLongue(s.dateConsultation)} (aussi le ${avant.map(dateLongue).join(', le ')})` : dateLongue(s.dateConsultation);
};

// donnees (version 0.98) : { id, colonnes, lignes, sources, note } bruts, pour le bouton « Télécharger ».
function tableau(legende, entetes, lignes, classes = [], donnees = null) {
  const t = el('div', { class: 'defile', tabindex: '0', role: 'region', 'aria-label': legende }, el('table', {},
    el('caption', {}, legende),
    el('thead', {}, el('tr', {}, entetes.map((h, i) => el('th', { scope: 'col', class: classes[i] }, h)))),
    el('tbody', {}, lignes.map(l => el('tr', {}, l.map((c, i) => el('td', { class: classes[i] }, c)))))));
  return donnees ? el('div', { class: 'avec-telecharger' }, boutonTelecharger(() => ({ titre: legende, ...Object.fromEntries(Object.entries(donnees()).filter(([, v]) => v !== undefined)) }), { nom: legende }), t) : t;
}


export function rendreDecompte(d) {
  const lignes = STATUTS.map(s => [statut(s), String(d.parStatut[s])]);
  lignes.push(['Total', String(d.total)]);
  const t = tableau('Enregistrements chiffrés par statut', ['Statut', 'Enregistrements'], lignes, ['', 'nombre'],
    () => ({ id: 'decompte-par-statut', colonnes: [col('statut', 'Statut'), col('enregistrements', 'Enregistrements')], lignes: [...STATUTS.map(s => [LIBELLES_STATUT[s], d.parStatut[s]]), ['Total', d.total]] }));
  return [
    t,
    el('p', {}, `${d.controles} enregistrements sur ${d.total} portent une date de contrôle ; ${pluriel(d.nonControles, 'reste', 'restent')} à confronter à leur source (liste ci-dessous).`),
  ];
}

// Registre par organisme (version 0.73) : un organisme dont dépendent au moins
// SEUIL_ORGANISME chiffres du diagramme a sa sous-section (nom court de
// data/sources.json), de celui qui en porte le plus à celui qui en porte le
// moins ; les autres sont réunis dans « Autres organismes ». Rien n'est écrit
// à la main : la liste suit le registre.
export const SEUIL_ORGANISME = 20;
const ancre = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export function grouperParOrganisme(utilisees, seuil = SEUIL_ORGANISME) {
  const parOrg = new Map();
  for (const s of utilisees) {
    const g = parOrg.get(s.organisme) || { nom: s.organisme, titre: s.organismeCourt || s.organisme, sources: [], chiffres: 0 };
    g.sources.push(s); g.chiffres += s.enregistrements;
    parOrg.set(s.organisme, g);
  }
  const tous = [...parOrg.values()].sort((a, b) => b.chiffres - a.chiffres || a.titre.localeCompare(b.titre, 'fr'));
  const principaux = tous.filter(g => g.chiffres >= seuil).map(g => ({ ...g, id: 'sources-' + ancre(g.titre) }));
  const reste = tous.filter(g => g.chiffres < seuil);
  if (reste.length) principaux.push({ id: 'sources-autres-organismes', titre: 'Autres organismes', autres: true, sources: reste.flatMap(g => g.sources), chiffres: reste.reduce((n, g) => n + g.chiffres, 0) });
  return principaux;
}

const donneesRegistre = (id, sources) => ({ id: 'registre-' + id.replace(/^sources-/, ''), colonnes: [col('identifiant', 'Identifiant'), col('source', 'Source'), col('organisme', 'Organisme'), col('edition', 'Édition'), col('consultee', 'Consultée le'), col('adresse', 'Adresse'), col('chiffres', 'Source initiale de', 'chiffres'), ...STATUTS.map(s => col(s, LIBELLES_STATUT[s], 'chiffres')), col('verifie', 'Vérifie', 'chiffres'), col('ecarts', 'Écarts', 'points'), col('note', 'Note')],
  lignes: sources.map(s => [s.id, s.titre, s.organisme, s.edition || '', s.dateConsultation || '', s.url || '', s.enregistrements, ...STATUTS.map(k => (s.parStatut || {})[k] || 0), s.verifie || 0, s.ecarts || 0, s.note || '']) });
export function rendreRegistre(sources) {
  const utilisees = sources.filter(s => s.enregistrements > 0);
  const autres = sources.filter(s => s.enregistrements === 0);
  const nomSource = s => el('span', {}, el('strong', {}, lien(s.url, s.titre)), el('br'), s.organisme);
  const verifie = s => (s.verifie ? pluriel(s.verifie, 'chiffre', 'chiffres') : '—');
  const ecarts = s => (s.ecarts ? el('a', { href: 'ecarts.html' }, pluriel(s.ecarts, 'point', 'points')) : '—');
  const ligne = s => {
    const chiffres = el('details', {}, el('summary', {}, `${pluriel(s.chiffres.length, 'série', 'séries')}`),
      el('ul', {}, s.chiffres.map(c => el('li', {}, `${c.libelle}`, c.annees.length ? ` (${annees(c.annees)})` : '', ' ', statut(c.statut), c.nonControles ? ' · non contrôlé' : ''))));
    return [
      nomSource(s),
      s.edition || '—',
      consultee(s),
      el('span', {}, `${pluriel(s.enregistrements, 'chiffre', 'chiffres')} `, el('br'), STATUTS.filter(k => s.parStatut[k]).map(k => el('span', {}, statut(k), ` ${s.parStatut[k]} `))),
      verifie(s),
      ecarts(s),
      chiffres,
    ];
  };
  const entetes = ['Source', 'Édition', 'Consultée le', 'Source initiale de', 'Vérifie', 'Écarts', 'Chiffres qui en dépendent'];
  // une sous-section par organisme principal, puis les autres organismes (version 0.73)
  return [
    ...grouperParOrganisme(utilisees).map(g => el('section', { class: 'registre-organisme', id: g.id, 'aria-labelledby': g.id + '-titre' },
      el('h3', { id: g.id + '-titre' }, g.titre),
      el('p', { class: 'registre-resume' }, g.autres
        ? `Organismes dont dépendent moins de ${SEUIL_ORGANISME}\u00a0chiffres du diagramme\u00a0: ${pluriel(g.sources.length, 'source', 'sources')}, ${pluriel(g.chiffres, 'chiffre', 'chiffres')}.`
        : `${pluriel(g.sources.length, 'source', 'sources')}, ${pluriel(g.chiffres, 'chiffre', 'chiffres')} du diagramme.`),
      tableau(`Sources dont dépendent des chiffres du diagramme : ${g.titre}`, entetes, g.sources.map(ligne), ['', '', '', '', 'nombre', 'nombre', ''], () => donneesRegistre(g.id, g.sources)))),
    el('h3', { id: 'sources-citees' }, 'Autres sources\u00a0: vérifications, écarts et textes des fiches'),
    el('p', {}, 'Aucun chiffre du diagramme n’y est lu : elles servent à vérifier des chiffres lus ailleurs, à établir un écart, ou à étayer les textes des fiches. Plusieurs renvoient à une page d’accueil ou de rubrique, non à un document précis.'),
    tableau('Sources sans chiffre propre', ['Source', 'Édition', 'Consultée le', 'Vérifie', 'Écarts'],
      autres.map(s => [el('span', {}, el('strong', {}, lien(s.url, s.titre)), el('br'), s.organisme, s.note ? el('br') : null, s.note || null), s.edition || '—', consultee(s), verifie(s), ecarts(s)]),
      ['', '', '', 'nombre', 'nombre'], () => donneesRegistre('sources-citees', autres)),
  ];
}

// Source initiale et sources de vérification (version 0.28.0) : chaque chiffre
// lu dans une source, contrôlé ou rapproché avec d'autres.
export function rendreVerifications(verifications, sources) {
  const registre = Object.fromEntries(sources.map(s => [s.id, s]));
  const nom = id => (registre[id] ? lien(registre[id].url, registre[id].libelle) : id);
  if (!verifications.length) return el('p', {}, 'Aucun chiffre ne porte encore de source de vérification.');
  const n = verifications.reduce((t, v) => t + v.nb, 0);
  return [
    el('p', {}, `${pluriel(n, 'enregistrement porte', 'enregistrements portent')} au moins une source de vérification, regroupés ci-dessous par série.`),
    tableau('Chiffres vérifiés avec une autre source', ['Chiffre', 'Source initiale', 'Vérifié avec'], verifications.map(v => [
      el('span', {}, el('strong', {}, v.libelle), v.annees.length ? el('br') : null, v.annees.length ? annees(v.annees) : null, v.nb > 1 ? ` · ${v.nb} enregistrements` : ''),
      nom(v.source),
      el('ul', {}, v.verifications.map(x => el('li', {}, nom(x.source), x.controle ? `\u00a0: ${x.controle}` : ''))),
    ]), [], () => ({ id: 'chiffres-verifies', colonnes: [col('chiffre', 'Chiffre'), col('annees', 'Années'), col('enregistrements', 'Enregistrements'), col('source_initiale', 'Source initiale'), col('verifie_avec', 'Vérifié avec'), col('controle', 'Contrôle')], lignes: verifications.flatMap(v => v.verifications.map(x => [v.libelle, annees(v.annees), v.nb, (registre[v.source] || {}).libelle || v.source, (registre[x.source] || {}).libelle || x.source, x.controle || ''])) })),
  ];
}

// Page « Écarts et incohérences » (version 0.28.0) : rubriques et points lus dans data/ecarts.json.
export function rendreSommaireEcarts(e) {
  return el('ul', {}, e.rubriques.map(r => el('li', {}, el('a', { href: '#' + r.id }, `${r.titre} (${r.points.length})`),
    r.points.length ? el('ul', {}, r.points.map(p => el('li', {}, el('a', { href: '#' + p.id }, p.titre)))) : null)));
}

export function rendreEcarts(e) {
  const point = p => el('section', { class: 'ecart-point', id: p.id, 'aria-labelledby': p.id + '-titre' },
    el('h3', { id: p.id + '-titre' }, p.titre),
    el('p', { class: 'ecart-meta' }, `Relevé le ${p.dateLongue}`, p.blocs.length ? ` · blocs du diagramme\u00a0: ${p.blocs.map(b => b.libelle).join(', ')}` : ''),
    el('h4', {}, 'Constat'),
    el('p', {}, p.constat),
    p.montants.length ? tableau(`Montants\u00a0: ${p.titre}`, ['Montant', 'Valeur', 'Statut', 'Source et référence'], p.montants.map(m => [
      el('span', {}, m.libelle, m.methode ? el('br') : null, m.methode ? el('em', {}, m.methode) : null),
      m.texte,
      el('span', {}, statut(m.statut), m.controle ? '' : ' · non contrôlé'),
      el('span', {}, m.sourceLibelle, el('br'), m.reference),
    ]), ['', 'nombre', '', ''], () => ({ id: 'ecart', fichier: p.id, note: p.constat, sources: p.sources.map(s => s.id || s.libelle), colonnes: [col('montant', 'Montant'), col('valeur', 'Valeur'), col('unite', 'Unité'), col('statut', 'Statut'), col('source', 'Source'), col('reference', 'Référence'), col('methode', 'Méthode')], lignes: p.montants.map(m => [m.libelle, m.valeur, m.unite || '', LIBELLES_STATUT[m.statut], m.sourceLibelle, m.reference, m.methode || '']) })) : null,
    el('h4', {}, 'Hypothèses'),
    el('ul', {}, p.hypotheses.map(h => el('li', {}, h))),
    el('h4', {}, 'Vérification nécessaire'),
    el('p', {}, p.verification.texte),
    el('p', {}, el('strong', {}, 'Auprès de\u00a0: '), p.verification.aupres_de),
    el('h4', {}, 'Sources'),
    el('ul', {}, p.sources.map(s => el('li', {}, lien(s.url, s.libelle)))));
  return e.rubriques.map(r => el('section', { class: 'ecart-rubrique', 'aria-labelledby': r.id },
    el('h2', { id: r.id }, r.titre),
    el('p', {}, r.description),
    r.points.length ? r.points.map(point) : el('p', {}, 'Aucun point dans cette rubrique.')));
}

export function rendreDerivees(derivees, famille = '') {
  const ligne = d => [
    el('span', {}, el('strong', {}, d.libelle), d.annees.length ? el('br') : null, d.annees.length ? annees(d.annees) : null),
    statut(d.statut),
    d.reference ? d.reference : '—',
    el('span', {}, d.methode || '—', d.note ? el('br') : null, d.note ? el('em', {}, d.note) : null),
    d.fourchettes.length ? el('ul', {}, d.fourchettes.map(f => el('li', {}, f.libelle ? `${f.libelle} : ` : '', f.texte))) : '—',
  ];
  return tableau('Valeurs calculées et estimées', ['Valeur', 'Statut', 'Référence', 'Méthode', 'Fourchette'], derivees.map(ligne), [],
    () => ({ id: 'valeurs-derivees', fichier: famille, titre: famille ? `Valeurs calculées et estimées\u00a0: ${famille}` : undefined, colonnes: [col('valeur', 'Valeur'), col('annees', 'Années'), col('statut', 'Statut'), col('reference', 'Référence'), col('methode', 'Méthode'), col('note', 'Note'), col('fourchette', 'Fourchette')], lignes: derivees.map(d => [d.libelle, annees(d.annees), LIBELLES_STATUT[d.statut], d.reference || '', d.methode || '', d.note || '', d.fourchettes.map(f => (f.libelle ? `${f.libelle} : ` : '') + f.texte).join(' ; ')]) }));
}

export function rendreNonControlees(liste) {
  if (!liste.length) return el('p', {}, 'Toutes les valeurs ont une date de contrôle.');
  return tableau('Valeurs sans date de contrôle', ['Valeur', 'Statut', 'Source'],
    liste.map(v => [el('span', {}, v.libelle, v.annees.length ? ` (${annees(v.annees)})` : ''), statut(v.statut), v.source]), [], () => ({ id: 'valeurs-non-controlees', colonnes: [col('valeur', 'Valeur'), col('annees', 'Années'), col('statut', 'Statut'), col('source', 'Source')], lignes: liste.map(v => [v.libelle, annees(v.annees), LIBELLES_STATUT[v.statut], v.source]) }));
}

// Limites générales (version 0.73) : un chapitre (h2) par regroupement de
// data/textes.json, un point par section (h3) ; ancres « limite-<id> » inchangées.
export function rendreLimites(textes) {
  const L = textes.limites;
  const point = p => el('section', { class: 'limite-point', id: ancreLimite(p), 'aria-labelledby': ancreLimite(p) + '-titre' },
    el('h3', { id: ancreLimite(p) + '-titre' }, p.titre),
    el('p', {}, p.texte, p.renvoi ? [' Voir aussi\u00a0: ', el('a', { href: p.renvoi.page }, p.renvoi.libelle), '.'] : null),
    p.puces ? el('ul', { class: 'limites-puces' }, p.puces.map(x => el('li', {}, x))) : null);
  return [
    el('p', {}, L.introduction),
    ...limitesParChapitre(L).map(c => el('section', { class: 'limites-chapitre', id: c.id, 'aria-labelledby': c.id + '-titre' },
      el('h2', { id: c.id + '-titre' }, c.titre),
      c.introduction ? el('p', { class: 'chapitre-intro' }, c.introduction) : null,
      c.points.map(point))),
    L.a_valider ? el('p', { class: 'note provisoire' }, 'Ce texte est provisoire : il attend la validation de l’auteur.') : null,
  ];
}

