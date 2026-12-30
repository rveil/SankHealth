// Fenêtre d'un titre de colonne (bouton « i » du diagramme, version 0.24.0) :
// arborescence de la colonne (financeurs, offreurs de soins ou postes,
// destinations), ou blocs qui rendent actif le titre d'une colonne
// optionnelle (modes de financement, intermédiaires). Contenu :
// src/arborescences.js. Un clic sur un bloc ferme la fenêtre et ouvre le bloc
// zoomé (ou sélectionné dans le zoom de son parent), sa fiche ouverte. Le rendu
// de l'arbre (Arbre) sert aussi à l'onglet « Arborescences » d'« Explorer »
// (version 0.56.0).

import { html } from './html.js';
import { Exporter } from './exporter.js';
import { col, MD, montant } from '../export-tableau.js';
import { Fenetre } from './fenetre.js';
import { contenuColonne, colonneDuPanneau } from '../arborescences.js';
import { fmt } from '../format.js';

const NIVEAUX_EN_LETTRES = ['', 'un', 'deux', 'trois', 'quatre'];

// Arbre d'un groupe de blocs (version 0.56.0 : partagé par la fenêtre d'une
// colonne et l'onglet « Arborescences » d'« Explorer »). Nœud : { id,
// libelle, montant, etat (null : non cliquable), enfants, decoupage, info,
// niveaux, membre, texteMontant (montant déjà mis en forme), attr (attribut
// data-* du bouton) }. ouvrir(noeud) : ce que fait un clic.
export function Arbre({ noeuds, ouvrir, libelle, arbre = true }) {
  const montant = noeud => noeud.texteMontant != null ? noeud.texteMontant : fmt(noeud.montant);
  const attrs = noeud => (noeud.attr ? { [noeud.attr]: noeud.id } : { 'data-bloc': noeud.id });
  // Détail d'un type (membres de niveau 2 : établissements, spécialités…) :
  // en pastilles, pour que la profondeur se lise d'un coup d'œil.
  const pastille = noeud => html`<li key=${noeud.id}>${noeud.etat
    ? html`<button type="button" class="hf-pastille" ...${attrs(noeud)} onClick=${() => ouvrir(noeud)}>${noeud.libelle} <span class="hf-num montant">${montant(noeud)}</span></button>`
    : html`<span class="hf-pastille inactive">${noeud.libelle} <span class="hf-num montant">${montant(noeud)}</span></span>`}</li>`;
  const ligne = (noeud, niveau) => {
    const pastilles = noeud.enfants.length && noeud.enfants.every(e => e.membre);
    const contenuLigne = [
      html`<span class="nom">${noeud.libelle}${noeud.decoupage && noeud.decoupage !== 'par type' && noeud.enfants.length ? html`<span class="decoupage"> · ${noeud.decoupage}</span>` : null}</span>`,
      html`<span class="repere">${noeud.info || (arbre && niveau === 0 && noeud.niveaux > 1 ? `${noeud.niveaux} niveaux` : '')}</span>`,
      html`<span class="hf-num montant">${montant(noeud)}</span>`,
    ];
    return html`<li key=${noeud.id} class=${'hf-arbre-noeud niveau' + Math.min(niveau, 3)}>
      ${noeud.etat
        ? html`<button type="button" class="hf-arbre-ligne" ...${attrs(noeud)} onClick=${() => ouvrir(noeud)}>${contenuLigne}</button>`
        : html`<div class="hf-arbre-ligne inactive">${contenuLigne}</div>`}
      ${pastilles ? html`<ul class="hf-arbre hf-pastilles" aria-label=${noeud.libelle}>${noeud.enfants.map(pastille)}</ul>`
        : noeud.enfants.length ? html`<ul class="hf-arbre" aria-label=${noeud.libelle}>${noeud.enfants.map(e => ligne(e, niveau + 1))}</ul>` : null}
    </li>`;
  };
  return html`<ul class="hf-arbre racine" aria-label=${libelle}>${noeuds.map(x => ligne(x, 0))}</ul>`;
}

// Données d'une arborescence : une ligne par bloc, avec son niveau et son parent (version 0.98).
export const donneesArbre = (id, titre, groupes) => () => {
  const lignes = [];
  const suivre = (n, niveau, parent, g) => { lignes.push([g, niveau, n.id, n.libelle, parent, montant(n.montant)]); for (const e of n.enfants || []) suivre(e, niveau + 1, n.libelle, g); };
  for (const g of groupes) for (const n of g.noeuds) suivre(n, 1, '', g.titre || '');
  return { id: 'arborescence-' + id, titre, note: 'Montants sans filtre ; le montant d’un bloc comprend celui de ses composantes. Statut et sources de chaque montant : dans la fiche du bloc.', colonnes: [col('groupe', 'Groupe'), col('niveau', 'Niveau'), col('identifiant', 'Identifiant'), col('bloc', 'Bloc'), col('parent', 'Bloc parent'), col('montant', 'Montant', MD)], lignes };
};

// Titre d'une colonne : « Postes de dépenses » pour les offreurs hors CSBM.
export const titreColonne = (c, perimetre) => (perimetre === 'professions' && c.id === 'offreurs' ? 'Lieu et mode d’exercice' : perimetre === 'professions' && c.id === 'destinations' ? 'Métiers (tous modes d’exercice)' : c.id === 'offreurs' && perimetre !== 'csbm' ? 'Postes de dépenses' : c.titre);
// Phrase des niveaux de zoom d'une arborescence de colonne.
export function phraseNiveaux(contenu) {
  const n = contenu.niveaux.length;
  if (!n) return null;
  return n > 1 ? `Jusqu’à ${NIVEAUX_EN_LETTRES[n] || n} niveaux de zoom : ${contenu.niveaux.join(' › ')}.` : `Un niveau : ${contenu.niveaux[0]}.`;
}
export const estArbre = c => ['financeurs', 'offreurs', 'destinations'].includes(c.id);

export function FenetreColonne({ app, fermer }) {
  const S = app.state, M = app.props.modele;
  const c = colonneDuPanneau(S.panneau);
  if (!c) return null;
  const contenu = contenuColonne(M, S, c.id);
  const titre = titreColonne(c, S.perimetre);
  const arbre = estArbre(c);
  const provisoire = M.YEARS[S.year] && M.YEARS[S.year].provisoire;
  const ouvrir = noeud => app.ouvrirBloc(noeud.etat, noeud.id);
  const niveaux = arbre ? phraseNiveaux(contenu) : null;

  return html`<${Fenetre} titreId="hf-colonne-titre" classe="large hf-colonne" fermer=${fermer}>
      <div class="tete">
        <div class="tete-ligne">
          <div>
            <div class="nature"><span class="type">${c.nature} · ${M.PERIMETRES[S.perimetre].libelle} ${S.year}${provisoire ? ' (données provisoires)' : ''}</span></div>
            <h2 id="hf-colonne-titre">${titre}</h2>
          </div>
          ${contenu.vide ? null : html`<${Exporter} t=${donneesArbre(c.id, titre, contenu.groupes)} nom=${`Arborescence, ${titre}`} />`}
          <button type="button" class="hf-fermer" data-focus-initial onClick=${fermer} aria-label=${`Fermer la fenêtre « ${titre} »`}>×</button>
        </div>
        ${niveaux ? html`<p class="hf-colonne-niveaux">${niveaux}</p>` : null}
        ${contenu.intro ? html`<p class="hf-perspective-note">${contenu.intro}</p>` : null}
        <p class="hf-perspective-note" data-bascule-explication="">${arbre
          ? (c.id === 'offreurs' && contenu.niveaux[0] === 'famille d’offreurs'
            // familles d'offreurs (version 0.80.0 ; un seul cran depuis la 0.81)
            ? 'Le titre de la colonne, au-dessus du diagramme, est un bouton : un clic passe des familles aux dix blocs (chevron ⌄), un second revient aux familles (chevron ›). Le détail d’un bloc s’ouvre en zoomant sur lui ; dans un zoom, ou quand un bloc est choisi ou filtré, le titre est un titre simple.'
            : 'Le titre de la colonne, au-dessus du diagramme, est un bouton : un clic détaille la colonne d’un niveau par rapport à la vue affichée (chevron ⌄), un second clic revient au niveau précédent (chevron ›). Sans niveau plus fin dans la vue, c’est un titre simple : zoomez ou filtrez pour aller plus loin.')
          : 'L’en-tête de la colonne n’apparaît, au-dessus du diagramme, que dans les vues où elle peut s’afficher (sélection ou zoom d’un des blocs ci-dessous) : c’est un bouton, un clic l’insère (chevron ⌄), un second clic la retire (chevron ›). Ailleurs, la colonne et son en-tête sont masqués, et leur place revient aux libellés des autres colonnes.'}</p>
      </div>
      <div class="corps">
        ${contenu.vide
          ? html`<p class="texte">${contenu.vide}</p>`
          : contenu.groupes.map((g, i) => html`<section key=${i} class="hf-explorer-section">
              ${g.titre ? html`<h3>${g.titre}</h3>` : null}
              ${g.note ? html`<p class="hf-perspective-note">${g.note}</p>` : null}
              <${Arbre} noeuds=${g.noeuds} ouvrir=${ouvrir} libelle=${g.titre || titre} arbre=${arbre} />
            </section>`)}
        ${contenu.vide ? null : html`<p class="hf-perspective-note">${arbre
          ? 'Un clic ouvre le bloc dans le diagramme, sa fiche ouverte : zoomé s’il est au premier niveau, sinon sélectionné dans le zoom du niveau au-dessus.'
          : 'Un clic ouvre le zoom du bloc avec la colonne, sa fiche ouverte.'} Montants de l’année ${S.year}, sans filtre.</p>`}
      </div>
  <//>`;
}
