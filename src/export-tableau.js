// Export des données d'un graphique, d'une courbe, d'une carte ou d'un tableau (version 0.98, demande de l'auteur).
// Chaque élément chiffré du site décrit ses données sous une même forme, lue par trois formats : CSV (tableur réglé
// en français, comme l'export du diagramme), classeur Excel, JSON. Aucune dépendance au navigateur (testé sous Node).
//
// Tableau : { id, titre, contexte (bloc, périmètre), colonnes: [{ id, libelle, unite }], lignes: [[valeurs brutes]],
//             statut, sources: [identifiants du registre], note }.
// Les nombres sont bruts : milliards d’euros à l’euro près, pourcentages en points (78,64 et non 0,7864) ; l'unité est
// dans l'en-tête. Une valeur absente est vide, jamais zéro.

import { BOM, SEPARATEUR, champ } from './export-csv.js';
import { LIBELLES_STATUT } from './statut.js';
import { dateLongue } from './format.js';
import { textePublic } from './texte-public.js';
import { citer, TITRE, ADRESSE, MENTION_LICENCES } from './documentation/citation.js';

export const col = (id, libelle, unite = null) => ({ id, libelle, unite });
export const MD = 'Md€';
export const montant = v => (v == null || !Number.isFinite(v) ? null : Math.round(v * 1e6) / 1e6);
export const points = v => (v == null || !Number.isFinite(v) ? null : Math.round(v * 1e6) / 1e4);
export const statutLisible = s => LIBELLES_STATUT[s] || s || '';

const enTete = c => (c.unite ? `${c.libelle} (${c.unite})` : c.libelle);
const sansInsecable = t => String(t == null ? '' : t).replace(/[\u00a0\u202f]/g, ' ').replace(/\u00ad/g, '');
const valeur = v => (v == null ? null : typeof v === 'number' ? v : typeof v === 'boolean' ? (v ? 'oui' : 'non') : sansInsecable(textePublic(v)));
// Sources : identifiant du registre, ou libellé libre.
export function sourcesDe(t, donnees) {
  const registre = (donnees && donnees.sources && donnees.sources.sources) || {};
  return [...new Set((t.sources || []).filter(Boolean))].map(id => {
    const s = registre[id];
    return s ? { id, libelle: s.libelle || id, edition: s.edition || '', url: s.url || '' } : { id: '', libelle: sansInsecable(id), edition: '', url: '' };
  });
}

// ---- CSV : une ligne d'en-tête, les données, puis le statut et les sources répétés sur chaque ligne ----
export function csvTableau(t, donnees) {
  const src = sourcesDe(t, donnees).map(s => s.libelle).join(' | '), st = statutLisible(t.statut);
  const nombre = v => (typeof v === 'number' ? String(v).replace('.', ',') : v);
  const lignes = [[...t.colonnes.map(enTete), ...(t.statut ? ['Statut'] : []), ...(src ? ['Sources'] : [])],
    ...t.lignes.map(l => [...t.colonnes.map((_, i) => nombre(valeur(l[i]))), ...(t.statut ? [st] : []), ...(src ? [src] : [])])];
  return BOM + lignes.map(l => l.map(champ).join(SEPARATEUR)).join('\r\n') + '\r\n';
}

// ---- Classeur : « Lisez-moi », puis un onglet par tableau ----
// Nom d'onglet : 31 caractères au plus, sans caractère interdit, unique dans le classeur.
export function nomOnglet(nom, pris = new Set()) {
  const base = sansInsecable(nom).replace(/[\\/?*[\]:]/g, ' ').replace(/^'+|'+$/g, '').replace(/\s+/g, ' ').trim().slice(0, 31).trim() || 'Données';
  let n = base, i = 2;
  while (pris.has(n.toLowerCase())) { const s = ` (${i++})`; n = base.slice(0, 31 - s.length).trim() + s; }
  pris.add(n.toLowerCase());
  return n;
}
export function feuillesTableaux(tableaux, donnees, { titre, adresse = ADRESSE, date }) {
  const site = donnees.site, seul = tableaux.length === 1, pris = new Set(['lisez-moi', 'sources']);
  const sources = new Map(tableaux.flatMap(t => sourcesDe(t, donnees)).map(s => [s.id || s.libelle, s]));
  const onglets = tableaux.map(t => ({ t, nom: nomOnglet(seul ? 'Données' : t.onglet || t.titre, pris) }));
  const lisezMoi = [['Rubrique', 'Valeur'], ['Titre', sansInsecable(titre || tableaux[0].titre)]];
  for (const { t, nom } of onglets) {
    if (!seul) lisezMoi.push([`Onglet « ${nom} »`, sansInsecable(t.titre)]);
    if (seul && t.contexte) lisezMoi.push(['Contexte', sansInsecable(t.contexte)]);
    if (t.statut) lisezMoi.push([seul ? 'Statut' : `Statut, « ${nom} »`, statutLisible(t.statut)]);
    if (t.note) lisezMoi.push([seul ? 'À savoir' : `À savoir, « ${nom} »`, sansInsecable(textePublic(t.note))]);
  }
  lisezMoi.push(['Nombres', 'Valeurs brutes, dans l’unité de l’en-tête : montants en euros courants, pourcentages en points. Une case vide est une valeur non publiée ou sans objet.'],
    ['Adresse de la vue', adresse], ['Site', `${TITRE}, version ${site.version}, mise à jour le ${dateLongue(site.mise_a_jour)}`],
    ['Date de l’export', date], ['Citation recommandée', citer(site)], ['Licences', MENTION_LICENCES]);
  return [
    { nom: 'Lisez-moi', lignes: lisezMoi },
    ...onglets.map(({ t, nom }) => ({ nom, lignes: [t.colonnes.map(enTete), ...t.lignes.map(l => t.colonnes.map((_, i) => valeur(l[i])))] })),
    ...(sources.size ? [{ nom: 'Sources', lignes: [['Source', 'Édition', 'Adresse'], ...[...sources.values()].map(s => [s.libelle, s.edition, s.url])] }] : []),
  ];
}

// ---- JSON : colonnes décrites, une ligne par objet ----
const objet = (t, donnees) => ({
  id: t.id, titre: sansInsecable(t.titre), ...(t.contexte ? { contexte: sansInsecable(t.contexte) } : {}), ...(t.statut ? { statut: t.statut } : {}), ...(t.note ? { note: sansInsecable(textePublic(t.note)) } : {}),
  colonnes: t.colonnes.map(c => ({ id: c.id, libelle: sansInsecable(c.libelle), ...(c.unite ? { unite: c.unite } : {}) })),
  lignes: t.lignes.map(l => Object.fromEntries(t.colonnes.map((c, i) => [c.id, valeur(l[i])]))),
  sources: sourcesDe(t, donnees),
});
export const metadonnees = (donnees, { adresse = ADRESSE, date }) => ({ site: TITRE, version: donnees.site.version, mise_a_jour: donnees.site.mise_a_jour, date_export: date, adresse, citation: citer(donnees.site), licences: MENTION_LICENCES });
export function jsonTableaux(tableaux, donnees, { titre, adresse, date }) {
  const meta = metadonnees(donnees, { adresse, date });
  return JSON.stringify(tableaux.length === 1 ? { ...objet(tableaux[0], donnees), export: meta } : { titre: sansInsecable(titre), tableaux: tableaux.map(t => objet(t, donnees)), export: meta }, null, 2) + '\n';
}

// Objets à partir d'une feuille (en-têtes en première ligne) : JSON de la vue du diagramme.
export const cleDe = libelle => sansInsecable(libelle).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/\(%\)/g, ' pct').replace(/\([^)]*\)/g, ' ').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
export function objetsDeFeuille(lignes) {
  const cles = lignes[0].map(cleDe);
  return lignes.slice(1).map(l => Object.fromEntries(cles.map((c, i) => [c, valeur(l[i] === '' ? null : l[i])])));
}

// Nom de fichier : « sankhealth-<élément>-<contexte> », sans accent ni espace.
export const fragment = t => sansInsecable(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60).replace(/-$/, '');
export const nomFichierTableau = (t, ext) => `sankhealth-${[t.id, t.fichier].filter(Boolean).map(fragment).join('-')}.${ext}`;
