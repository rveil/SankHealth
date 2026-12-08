// Rendu des pages de documentation qui lisent les données : DOM natif, aucune
// dépendance. La logique d'assemblage est dans ../sources-methodes.js.

import { dateLongue } from '../format.js';
import { LIBELLES_STATUT, STATUTS } from '../statut.js';
import { segments, typographier } from './journal.js';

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
const segmentsDom = s => segments(s).map(x => (x.type === 'gras' ? el('strong', {}, typographier(x.texte)) : x.type === 'code' ? el('code', {}, x.texte) : typographier(x.texte)));
const annees = a => (a.length > 2 ? `${a[0]} à ${a[a.length - 1]}` : a.join(', '));
const lien = (url, texte) => (url ? el('a', { href: url, rel: 'noopener' }, texte) : texte);
const pluriel = (n, un, plusieurs) => `${n} ${n > 1 ? plusieurs : un}`;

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
  const citees = sources.filter(s => s.enregistrements === 0);
  const ligne = s => {
    const chiffres = el('details', {}, el('summary', {}, `${pluriel(s.chiffres.length, 'série', 'séries')}`),
      el('ul', {}, s.chiffres.map(c => el('li', {}, `${c.libelle}`, c.annees.length ? ` (${annees(c.annees)})` : '', ' ', statut(c.statut), c.nonControles ? ' · non contrôlé' : ''))));
    return [
      el('span', {}, el('strong', {}, lien(s.url, s.titre)), el('br'), s.organisme),
      s.edition || '—',
      s.dateConsultation ? dateLongue(s.dateConsultation) : 'non renseignée',
      el('span', {}, STATUTS.filter(k => s.parStatut[k]).map(k => el('span', {}, statut(k), ` ${s.parStatut[k]} `))),
      chiffres,
    ];
  };
  return [
    tableau('Sources dont dépendent des chiffres du diagramme', ['Source', 'Édition', 'Consultée le', 'Enregistrements', 'Chiffres qui en dépendent'], utilisees.map(ligne)),
    el('h3', { id: 'sources-citees' }, 'Sources citées dans les fiches'),
    el('p', {}, 'Aucun chiffre du diagramme n’en dépend directement : elles étayent les textes des fiches. Plusieurs renvoient à une page d’accueil ou de rubrique, non à un document précis.'),
    tableau('Sources citées dans les fiches seulement', ['Source', 'Édition', 'Consultée le'],
      citees.map(s => [el('span', {}, el('strong', {}, lien(s.url, s.titre)), el('br'), s.organisme, s.note ? el('br') : null, s.note || null), s.edition || '—', s.dateConsultation ? dateLongue(s.dateConsultation) : 'non renseignée'])),
  ];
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

export function rendreLimites(textes) {
  const L = textes.limites;
  return [
    el('p', {}, L.introduction),
    el('ul', {}, L.points.map(p => el('li', {}, el('strong', {}, p.titre + '. '), p.texte))),
    L.a_valider ? el('p', { class: 'note provisoire' }, 'Ce texte est provisoire : il attend la validation de l’auteur.') : null,
  ];
}

// Page « Versions » : sommaire des versions et une section par version
// (journal analysé par ../documentation/journal.js). La version en ligne est
// signalée.
export function rendreJournal(versions, enLigne) {
  const enLigneAussi = v => (v.version === enLigne ? el('span', { class: 'statut officiel' }, 'version en ligne') : null);
  const ligne = s => segmentsDom(s);
  const sommaire = el('ul', {}, versions.map(v => el('li', {}, el('a', { href: '#' + v.id }, v.version))));
  const sections = versions.map(v => el('section', { class: 'version', id: v.id, 'aria-labelledby': v.id + '-titre' },
    el('h2', { id: v.id + '-titre' }, `${v.version} — ${v.date} `, enLigneAussi(v)),
    v.blocs.map(b => (b.type === 'liste' ? el('ul', {}, b.items.map(i => el('li', {}, ligne(i)))) : el('p', {}, ligne(b.texte)))),
  ));
  return { sommaire, sections };
}
