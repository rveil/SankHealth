// Rendu des pages de documentation qui lisent les données : DOM natif, aucune
// dépendance. La logique d'assemblage est dans ../sources-methodes.js.

import { dateLongue } from '../format.js';
import { LIBELLES_STATUT, STATUTS } from '../statut.js';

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

function tableau(legende, entetes, lignes, classes = []) {
  return el('div', { class: 'defile', tabindex: '0', role: 'region', 'aria-label': legende }, el('table', {},
    el('caption', {}, legende),
    el('thead', {}, el('tr', {}, entetes.map((h, i) => el('th', { scope: 'col', class: classes[i] }, h)))),
    el('tbody', {}, lignes.map(l => el('tr', {}, l.map((c, i) => el('td', { class: classes[i] }, c)))))));
}

export function rendreDecompte(d) {
  const lignes = STATUTS.map(s => [statut(s), String(d.parStatut[s])]);
  lignes.push(['Total', String(d.total)]);
  const t = tableau('Enregistrements chiffrés par statut', ['Statut', 'Enregistrements'], lignes, ['', 'nombre']);
  return [
    t,
    el('p', {}, `${d.controles} enregistrements sur ${d.total} portent une date de contrôle ; ${pluriel(d.nonControles, 'reste', 'restent')} à confronter à leur source (liste ci-dessous).`),
  ];
}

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
  return [
    tableau('Sources dont dépendent des chiffres du diagramme', ['Source', 'Édition', 'Consultée le', 'Source initiale de', 'Vérifie', 'Écarts', 'Chiffres qui en dépendent'], utilisees.map(ligne), ['', '', '', '', 'nombre', 'nombre', '']),
    el('h3', { id: 'sources-citees' }, 'Autres sources\u00a0: vérifications, écarts et textes des fiches'),
    el('p', {}, 'Aucun chiffre du diagramme n’y est lu : elles servent à vérifier des chiffres lus ailleurs, à établir un écart, ou à étayer les textes des fiches. Plusieurs renvoient à une page d’accueil ou de rubrique, non à un document précis.'),
    tableau('Sources sans chiffre propre', ['Source', 'Édition', 'Consultée le', 'Vérifie', 'Écarts'],
      autres.map(s => [el('span', {}, el('strong', {}, lien(s.url, s.titre)), el('br'), s.organisme, s.note ? el('br') : null, s.note || null), s.edition || '—', consultee(s), verifie(s), ecarts(s)]),
      ['', '', '', 'nombre', 'nombre']),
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
    ])),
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
    ]), ['', 'nombre', '', '']) : null,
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

export function rendreDerivees(derivees) {
  const ligne = d => [
    el('span', {}, el('strong', {}, d.libelle), d.annees.length ? el('br') : null, d.annees.length ? annees(d.annees) : null),
    statut(d.statut),
    d.reference ? d.reference : '—',
    el('span', {}, d.methode || '—', d.note ? el('br') : null, d.note ? el('em', {}, d.note) : null),
    d.fourchettes.length ? el('ul', {}, d.fourchettes.map(f => el('li', {}, f.libelle ? `${f.libelle} : ` : '', f.texte))) : '—',
  ];
  return tableau('Valeurs calculées et estimées', ['Valeur', 'Statut', 'Référence', 'Méthode', 'Fourchette'], derivees.map(ligne));
}

export function rendreNonControlees(liste) {
  if (!liste.length) return el('p', {}, 'Toutes les valeurs ont une date de contrôle.');
  return tableau('Valeurs sans date de contrôle', ['Valeur', 'Statut', 'Source'],
    liste.map(v => [el('span', {}, v.libelle, v.annees.length ? ` (${annees(v.annees)})` : ''), statut(v.statut), v.source]));
}

// Ancre d'un point des limites (sommaire de la page, version 0.72) : « limite-filtres ».
export const idLimite = titre => 'limite-' + String(titre).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function rendreLimites(textes) {
  const L = textes.limites;
  return [
    el('p', {}, L.introduction),
    el('ul', {}, L.points.map(p => el('li', { id: idLimite(p.titre), 'data-sommaire': p.titre }, el('strong', {}, p.titre + '. '), p.texte, p.puces ? el('ul', { class: 'limites-puces' }, p.puces.map(x => el('li', {}, x))) : null, p.renvoi ? [' Voir aussi\u00a0: ', el('a', { href: p.renvoi.page }, p.renvoi.libelle), '.'] : null))),
    L.a_valider ? el('p', { class: 'note provisoire' }, 'Ce texte est provisoire : il attend la validation de l’auteur.') : null,
  ];
}

