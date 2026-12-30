// Section « Diffuser » (version 0.71.0 ; « Partager », menu « Exporter », en
// 0.70.0) : menu « Télécharger » (image SVG et PNG, classeur Excel, CSV, jeu
// de données JSON, impression), menu « Partager » (lien de la vue, code
// d'intégration, tableau des flux), bouton « Plein écran » ; description de la vue (sous-titre des images, en-tête
// de l'impression).

import { html } from './html.js';
import { amontCsbm } from '../etat.js';
import { svgAutonome, pngDepuisSvg, telecharger } from './export-image.js';
import { construireClasseur } from './export-classeur.js';
import { adresseVue } from './adresse.js';
import { modesCouleur } from './volets.js';
import { fmt, dateLongue } from '../format.js';
import { construireCsv } from '../export-csv.js';
import { feuillesClasseur, construireJson, construireJsonVue } from '../export-donnees.js';
import { LigneFormats, signatureImage } from './exporter.js';
import { libelleFiltres, filtresActifs, grapheDeLaVue } from '../vue.js';
import { legendeTexte, typeReference } from '../differentiel.js';
import { ligneSources } from '../sources-methodes.js';
import { TITRE as TITRE_SITE } from '../documentation/citation.js';
import { ligneSourcesPathologies } from '../pathologies-vue.js';
import { ligneSourcesEtablissements } from '../etablissements-vue.js';

export async function copierLien(app) {
  let ok = false;
  try { await navigator.clipboard.writeText(location.href); ok = true; } catch { ok = false; }
  app.setState({ lienCopie: ok ? 'ok' : 'echec' });
  clearTimeout(app.minuterieLien);
  app.minuterieLien = setTimeout(() => app.setState({ lienCopie: null }), ok ? 2500 : 15000);
}

function nomFichier(app, ext) {
  const S = app.state, f = app.vue ? app.vue.filtres : {};
  const suffixe = [f.financeur, f.offreur, f.destination, ...(f.vue || []).map(x => x.id), S.isoler && S.entite, S.isoler && S.detailler && 'detail'].filter(Boolean).join('-');
  return `sankhealth-${S.perimetre}-${app.anneeVue()}${suffixe ? '-' + suffixe : ''}.${ext}`;
}
// Filtres actifs de la vue, en clair (vide hors vue filtrée).
function libelleFiltreVue(app) {
  const S = app.state, M = app.props.modele, vue = app.vue;
  if (S.perimetre === 'pathologies' || S.perimetre === 'etablissements') {
    const f = vue && vue.filtre ? filtresActifs(M, S) : null;
    return f ? [f.vue.length ? 'vue filtrée : ' + libelleFiltres(M, { vue: f.vue }) : '', f.entite && vue.entite ? 'zoom sur « ' + vue.entite.label + ' »' : ''].filter(Boolean).join(' ; ') : '';
  }
  return vue && vue.filtre ? 'vue filtrée : ' + libelleFiltres(M, filtresActifs(M, S), vue.entite ? vue.entite.label : '') + (S.isoler && S.detailler ? ' (détaillé)' : '') + (S.perimetre === 'csbm' ? ' ; aval au prorata' : '') : '';
}
// Périmètre, année, comparaison et filtres : sous-titre des images et en-tête de l'impression.
export function descriptionVue(app) {
  const S = app.state, M = app.props.modele, vue = app.vue;
  const f = vue && vue.filtre ? ' · vue filtrée (' + libelleFiltres(M, filtresActifs(M, S), vue.entite ? vue.entite.label : '') + (S.isoler && S.detailler ? ', détaillé' : '') + ', ' + fmt(app.graph.total) + ')' : '';
  const ent = vue && vue.entite && !vue.filtres.entite ? ' · centré sur « ' + vue.entite.label + ' »' : '';
  const comp = app.comparaison ? ` · comparé à ${app.comparaison.annee} (${legendeTexte(app.habillageEcart(), app.comparaison.reference || typeReference(app.comparaison))})` : '';
  // médecins par secteur conventionnel (version 0.53.0)
  const sec = vue && vue.opts && vue.opts.secteurs ? ' · médecins par secteur conventionnel (estimation)' : '';
  if (S.perimetre === 'etablissements') return `${M.PERIMETRES.etablissements.nom_complet} ${S.year}${M.YEARS[S.year] && M.YEARS[S.year].provisoire ? ' (données provisoires)' : ''}${comp}${f}${ent}`;
  if (S.perimetre === 'pathologies') return `${M.PERIMETRES.pathologies.nom_complet} ${app.anneeVue()}${comp}${f}${ent}`;
  return `${M.PERIMETRES[S.perimetre].libelle} ${S.year}${M.YEARS[S.year] && M.YEARS[S.year].provisoire ? ' (données provisoires)' : ''}${comp}${f}${sec}${ent}`;
}
// Réglages de la vue pour l'onglet « Lisez-moi » du classeur.
function reglagesLisibles(app) {
  const S = app.state, M = app.props.modele;
  // colonnes détaillées d'un niveau (titres-bascules, version 0.70.0)
  const b = app.basculesColonnes ? app.basculesColonnes() : null;
  const noms = { fin: 'financeurs', off: amontCsbm(S.perimetre) ? 'offreurs de soins' : 'postes', dest: S.perimetre === 'professions' ? 'professions' : 'destinations' };
  const details = b ? Object.keys(noms).filter(k => b[k] && b[k].detaille).map(k => noms[k]) : [];
  const mode = modesCouleur(S.perimetre).find(m => m.id === S.colorMode);
  const lignes = [['Niveau de détail', details.length ? 'détaillé d’un niveau : ' + details.join(', ') : 'niveau de la vue'], ['Couleurs', app.comparaison ? `croissance comparée à ${typeReference(app.comparaison) === 'inflation' ? 'l’inflation' : 'celle ' + app.comparaison.reference.nom.de} depuis ${app.comparaison.annee} (${legendeTexte(app.habillageEcart(), app.comparaison.reference || typeReference(app.comparaison))})` : mode ? mode.desc : S.colorMode]];
  if (S.entite) {
    const n = (app.graph && app.graph.nodes[S.entite]) || (app.vue && app.vue.entite);
    lignes.push([S.isoler ? 'Zoom sur' : 'Bloc sélectionné', n ? n.label : S.entite]);
  }
  if (app.vue && app.vue.opts && app.vue.opts.secteurs) lignes.push(['Médecins par secteur conventionnel', 'oui : secteur 1, secteur 2 Optam, secteur 2 hors Optam (ventilation estimée)']);
  const f = app.vue ? app.vue.filtres : null;
  if (f && (f.financeur || f.offreur || f.destination)) lignes.push(['Filtres', libelleFiltres(M, { ...f, entite: null })]);
  return lignes;
}
export function exporterCsv(app) {
  const S = app.state, { modele, donnees } = app.props;
  const csv = construireCsv({ graphe: app.graph, modele, donnees, annee: app.anneeVue(), perimetre: S.perimetre, filtre: libelleFiltreVue(app), comparaison: app.comparaison });
  telecharger(csv, nomFichier(app, 'csv'), 'text/csv;charset=utf-8');
}
// Classeur Excel : la bibliothèque est chargée au clic (src/interface/export-classeur.js).
const optionsVue = app => {
  const S = app.state, M = app.props.modele, D = app.props.donnees;
  return { graphe: app.graph, modele: M, donnees: D, annee: app.anneeVue(), perimetre: S.perimetre, filtre: libelleFiltreVue(app), comparaison: app.comparaison, reglages: reglagesLisibles(app), adresse: location.href, graphePourAnnee: a => grapheDeLaVue(M, S, a).graphe, date: new Date().toISOString().slice(0, 10) };
};
// JSON de la vue affichée (version 0.98) : blocs et flux ; le jeu complet du site est à part (exporterJson).
export function exporterJsonVue(app) { telecharger(construireJsonVue(optionsVue(app)), nomFichier(app, 'json'), 'application/json;charset=utf-8'); }
export async function exporterClasseur(app) {
  if (app.state.exportEnCours) return;
  app.setState({ exportEnCours: true, messageExport: 'Préparation du classeur…' });
  try {
    const feuilles = feuillesClasseur(optionsVue(app));
    const classeur = await construireClasseur(feuilles);
    telecharger(classeur, nomFichier(app, 'xlsx'), classeur.type);
    app.setState({ messageExport: null });
  } catch (erreur) {
    console.warn('Export du classeur impossible :', erreur);
    app.setState({ messageExport: 'Classeur impossible : la bibliothèque n’a pas pu être chargée (connexion nécessaire). Le CSV et le JSON restent disponibles.' });
  } finally {
    app.setState({ exportEnCours: false });
  }
}
// Jeu de données complet (JSON), indépendant de la vue : schéma dans docs/schema-export-json.md.
export function exporterJson(app) {
  const D = app.props.donnees;
  telecharger(construireJson(D, new Date().toISOString().slice(0, 10)), `sankhealth-donnees-${D.site.version}.json`, 'application/json;charset=utf-8');
}
export async function exporterImage(app, format) {
  const svg = app.conteneur && app.conteneur.querySelector('svg');
  if (!svg || app.state.exportEnCours) return;
  app.setState({ exportEnCours: true });
  try {
    const S = app.state, P = app.palette(), site = app.props.donnees.site, D = app.props.donnees;
    const legende = S.perimetre === 'etablissements' ? `${ligneSourcesEtablissements(D)} ; structure du secteur ex-DG estimée (blocs hachurés) · ${location.href}` : S.perimetre === 'pathologies'
      ? `${ligneSourcesPathologies(D, app.anneeVue())} · ${location.href}`
      : `${app.vue && app.vue.opts && app.vue.opts.secteurs ? ligneSources(D, 4, { secteurs: true }).texte : ligneSources(D, 4).texte} (voir «\u00a0Sources et méthodes\u00a0»)\u00a0; découpage de travail estimé (blocs hachurés)${app.vue && app.vue.opts && app.vue.opts.secteurs ? '\u00a0; médecins par secteur conventionnel\u00a0: ventilation estimée' : ''} · ${location.href}`;
    const signature = signatureImage(site);
    const image = await svgAutonome(svg, { titre: TITRE_SITE, sousTitre: descriptionVue(app), legende, signature, fond: P.bg, encre: P.muted, encreTitre: P.ink });
    if (format === 'svg') telecharger(image.texte, nomFichier(app, 'svg'), 'image/svg+xml');
    else telecharger(await pngDepuisSvg(image, 2), nomFichier(app, 'png'), 'image/png');
  } catch (erreur) {
    console.warn('Export impossible :', erreur);
  } finally {
    app.setState({ exportEnCours: false });
  }
}

// ---- Intégration (version 0.41.0) ----
function codeIntegration(app) {
  const S = app.state, M = app.props.modele;
  const titre = `${TITRE_SITE} — ${M.PERIMETRES[S.perimetre].libelle} ${app.anneeVue()}`.replace(/"/g, '&quot;');
  return `<iframe src="${adresseVue(app, true)}" title="${titre}" width="100%" height="640" style="border:0" loading="lazy"></iframe>`;
}
export async function copierCode(app) {
  let ok = false;
  try { await navigator.clipboard.writeText(codeIntegration(app)); ok = true; } catch { ok = false; }
  app.setState({ codeCopie: ok ? 'ok' : 'echec' });
  clearTimeout(app.minuterieCode);
  app.minuterieCode = setTimeout(() => app.setState({ codeCopie: null }), ok ? 2500 : 15000);
}

// Section « Diffuser » (version 0.71.0) : menus « Télécharger » (images,
// classeur, CSV, JSON, impression) et « Partager » (lien, code
// d'intégration, tableau des flux). Un seul menu ouvert à la fois
// (menuPartager : 'telecharger', 'partager' ou false).
// Version 0.78.0 : les deux menus rejoignent le groupe flottant du diagramme,
// en icônes (libellé accessible et infobulle), leur liste s'ouvrant vers la gauche.
const ICONES = {
  telecharger: html`<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false"><path d="M10 3v9m-4-4 4 4 4-4M4 15h12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  partager: html`<svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" focusable="false"><circle cx="5" cy="10" r="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="15" cy="5" r="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="15" cy="15" r="2.2" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="m7 9 6-3M7 11l6 3" stroke="currentColor" stroke-width="1.6"/></svg>`,
};
function Menu({ app, cle, libelle, etiquette, children }) {
  const S = app.state, ouvert = S.menuPartager === cle;
  return html`<div class="hf-menu" data-menu=${cle}>
    <button type="button" class="hf-icone hf-menu-bouton" data-menu-bouton=${cle} aria-expanded=${ouvert ? 'true' : 'false'} aria-controls=${'hf-menu-' + cle}
      aria-label=${libelle} title=${libelle}
      onClick=${() => app.setState({ menuPartager: ouvert ? false : cle })}>${ICONES[cle]}</button>
    <div class="hf-menu-liste" id=${'hf-menu-' + cle} role="group" aria-label=${etiquette} hidden=${!ouvert}><p class="hf-menu-titre" aria-hidden="true">${libelle}</p>${children}
      ${S.messageExport && ouvert ? html`<p class="hf-message-export" role="status">${S.messageExport}</p>` : null}
    </div>
  </div>`;
}

// Mêmes formats et même ordre que le bouton de chaque graphique et tableau (src/interface/exporter.js, version 0.98).
export function MenuTelecharger({ app }) {
  const S = app.state;
  const choisir = f => ({ png: () => exporterImage(app, 'png'), svg: () => exporterImage(app, 'svg'), xlsx: () => exporterClasseur(app), csv: () => exporterCsv(app), json: () => exporterJsonVue(app) }[f]());
  return html`<${Menu} app=${app} cle="telecharger" libelle="Télécharger" etiquette="Télécharger la vue">
    <${LigneFormats} titre="Image" formats=${['png', 'svg']} choisir=${choisir} enCours=${S.exportEnCours} />
    <${LigneFormats} titre="Données" formats=${['xlsx', 'csv', 'json']} choisir=${choisir} enCours=${S.exportEnCours} noms=${{ xlsx: 'Classeur Excel de la vue', csv: 'Données de la vue en CSV', json: 'Données de la vue en JSON' }}
      titres=${{ xlsx: 'Classeur à onglets : flux, blocs, séries, sources, écarts, Lisez-moi', csv: 'Blocs et flux de la vue, pour un tableur réglé en français', json: 'Blocs et flux de la vue' }} />
    <button type="button" class="hf-outil" onClick=${() => app.imprimer('vue')} title="Diagramme, bandeaux, légende et sources ; « Enregistrer en PDF » dans la fenêtre d’impression">Imprimer la vue</button>
    <button type="button" class="hf-outil" onClick=${() => exporterJson(app)} title="Toutes les années et tous les périmètres, avec statut, source et date de contrôle de chaque chiffre">Jeu de données complet en JSON</button>
  <//>`;
}

export function MenuPartager({ app }) {
  const S = app.state;
  return html`<${Menu} app=${app} cle="partager" libelle="Partager" etiquette="Partager la vue">
    <button type="button" class="hf-outil" onClick=${() => copierLien(app)} title="Copier l’adresse de la vue affichée">${S.lienCopie === 'ok' ? 'Lien copié' : 'Copier le lien'}</button>
    ${S.lienCopie === 'echec' ? html`<input class="hf-lien-copie" readonly value=${location.href} aria-label="Adresse de la vue à copier" onFocus=${e => e.target.select()} />` : null}
    <button type="button" class="hf-outil" onClick=${() => copierCode(app)} title="Code <iframe> du diagramme seul, dans la vue affichée">${S.codeCopie === 'ok' ? 'Code copié' : 'Copier le code d’intégration'}</button>
    ${S.codeCopie === 'echec' ? html`<textarea class="hf-lien-copie" readonly rows="4" aria-label="Code d’intégration à copier" onFocus=${e => e.target.select()}>${codeIntegration(app)}</textarea>` : null}
    <button type="button" class="hf-outil hf-voir-tableau" title="Alternative textuelle du diagramme : chaque flux de la vue, à la place du dessin" onClick=${() => app.voirTableau()}>Voir le tableau des flux</button>
  <//>`;
}
