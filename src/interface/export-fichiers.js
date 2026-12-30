// Écriture des fichiers d'un graphique ou d'un tableau (version 0.98) : CSV, classeur, JSON, image. Sans Preact :
// partagé par le bouton du diagramme et des fenêtres (src/interface/exporter.js) et par celui des pages de
// documentation (src/documentation/telecharger.js).

import { csvTableau, feuillesTableaux, jsonTableaux, nomFichierTableau, sourcesDe, fragment } from '../export-tableau.js';
import { telecharger, pngDepuisSvg } from './export-image.js';
import { dateLongue } from '../format.js';
import { SIGNATURE, LICENCES } from '../documentation/citation.js';

// Ce que l'application donne à tous les boutons : données du site et contexte de la vue (périmètre, année, bloc).
let fournisseur = () => ({ donnees: null, contexte: '' });
export const definirContexteExport = f => { fournisseur = f; };
const jour = () => new Date().toISOString().slice(0, 10);
const TYPES = { csv: 'text/csv;charset=utf-8', json: 'application/json;charset=utf-8', svg: 'image/svg+xml', png: 'image/png' };

const completer = (t, contexte, sources = []) => { const propres = (t.sources || []).filter(Boolean); return { ...t, contexte: t.contexte || contexte, sources: propres.length ? propres : sources }; };
async function classeur(feuilles) {
  const { construireClasseur } = await import('./export-classeur.js');
  return construireClasseur(feuilles);
}
export const signatureImage = site => `© ${SIGNATURE} · version ${site.version} · mise à jour le ${dateLongue(site.mise_a_jour)} · licence ${LICENCES.contenus}`;

// dansFiche : un tableau sans source propre prend celles de la fiche, et son contexte est le bloc.
export async function exporterTableau(t0, format, zone, dansFiche = false) {
  const { donnees, contexte, fiche } = fournisseur(), t = dansFiche && fiche ? completer({ ...t0, fichier: [t0.fichier, fiche.titre].filter(Boolean).join(' ') }, `${fiche.titre} · ${fiche.vue}`, fiche.sources) : completer(t0, contexte), infos = { titre: t.titre, adresse: location.href, date: jour() };
  const nom = nomFichierTableau(t, format);
  if (format === 'csv') return telecharger(csvTableau(t, donnees), nom, TYPES.csv);
  if (format === 'json') return telecharger(jsonTableaux([t], donnees, infos), nom, TYPES.json);
  if (format === 'xlsx') { const c = await classeur(feuillesTableaux([t], donnees, infos)); return telecharger(c, nom, c.type); }
  const { imageDeZone } = await import('./export-figure.js');
  // pied de l'image : quatre sources au plus, la liste entière est dans les données
  const toutes = sourcesDe(t, donnees).map(s => s.libelle), src = toutes.length > 4 ? [...toutes.slice(0, 3), `${toutes.length - 3} autres sources, citées dans les données`] : toutes;
  const image = await imageDeZone(zone, { surtitre: [t.sansTitre ? t.titre : null, t.contexte].filter(Boolean).join(' · '), pied: `${src.length ? `Source${src.length > 1 ? 's' : ''}\u00a0: ${src.join(' ; ')} · ` : ''}${location.href}`, signature: signatureImage(donnees.site) });
  return format === 'svg' ? telecharger(image.texte, nom, TYPES.svg) : telecharger(await pngDepuisSvg(image, 2), nom, TYPES.png);
}
// Tous les tableaux d'un ensemble (fiche agrandie, fiche d'un périmètre) : un onglet, ou un objet, par tableau.
// duBloc : la fiche est celle du bloc choisi, qui donne son contexte et ses sources aux tableaux sans source propre.
export async function exporterEnsemble(tableaux, titre, format, { duBloc = true } = {}) {
  const { donnees, contexte, fiche: choisie } = fournisseur(), fiche = duBloc ? choisie : null, infos = { titre, adresse: location.href, date: jour() }, liste = tableaux.map(t => completer(t, fiche ? `${titre} · ${fiche.vue}` : contexte, fiche ? fiche.sources : []));
  const nom = `sankhealth-fiche-${fragment(titre)}.${format}`;
  if (format === 'json') return telecharger(jsonTableaux(liste, donnees, infos), nom, TYPES.json);
  const c = await classeur(feuillesTableaux(liste, donnees, infos));
  return telecharger(c, nom, c.type);
}
