// Fenêtre d'un titre de colonne (bouton « i » du diagramme, version 0.24.0) :
// arborescence de la colonne (financeurs, offreurs de soins ou postes,
// destinations), ou blocs qui rendent actif le titre d'une colonne
// optionnelle (modes de rémunération, intermédiaires). Contenu :
// src/arborescences.js. Un clic sur un bloc ferme la fenêtre et ouvre le bloc
// zoomé (ou sélectionné dans le zoom de son parent), sa fiche ouverte.

import { html } from './html.js';
import { Fenetre } from './fenetre.js';
import { contenuColonne, colonneDuPanneau } from '../arborescences.js';
import { fmt } from '../format.js';

const NIVEAUX_EN_LETTRES = ['', 'un', 'deux', 'trois', 'quatre'];

export function FenetreColonne({ app, fermer }) {
  const S = app.state, M = app.props.modele;
  const c = colonneDuPanneau(S.panneau);
  if (!c) return null;
  const contenu = contenuColonne(M, S, c.id);
  const postes = c.id === 'offreurs' && S.perimetre !== 'csbm';
  const titre = postes ? 'Postes de dépenses' : c.titre;
  const arbre = ['financeurs', 'offreurs', 'destinations'].includes(c.id);
  const provisoire = M.YEARS[S.year] && M.YEARS[S.year].provisoire;
  const n = contenu.niveaux.length;
  const ouvrir = noeud => app.ouvrirBloc(noeud.etat, noeud.id);

  // Détail d'un type (membres de niveau 2 : établissements, spécialités…) :
  // en pastilles, pour que la profondeur se lise d'un coup d'œil.
  const pastille = noeud => html`<li key=${noeud.id}>${noeud.etat
    ? html`<button type="button" class="hf-pastille" data-bloc=${noeud.id} onClick=${() => ouvrir(noeud)}>${noeud.libelle} <span class="hf-num montant">${fmt(noeud.montant)}</span></button>`
    : html`<span class="hf-pastille inactive">${noeud.libelle} <span class="hf-num montant">${fmt(noeud.montant)}</span></span>`}</li>`;
  const ligne = (noeud, niveau) => {
    const pastilles = noeud.enfants.length && noeud.enfants.every(e => e.membre);
    const contenuLigne = [
      html`<span class="nom">${noeud.libelle}${noeud.decoupage && noeud.decoupage !== 'par type' && noeud.enfants.length ? html`<span class="decoupage"> · ${noeud.decoupage}</span>` : null}</span>`,
      html`<span class="repere">${noeud.info || (arbre && niveau === 0 && noeud.niveaux > 1 ? `${noeud.niveaux} niveaux` : '')}</span>`,
      html`<span class="hf-num montant">${fmt(noeud.montant)}</span>`,
    ];
    return html`<li key=${noeud.id} class=${'hf-arbre-noeud niveau' + niveau}>
      ${noeud.etat
        ? html`<button type="button" class="hf-arbre-ligne" data-bloc=${noeud.id} onClick=${() => ouvrir(noeud)}>${contenuLigne}</button>`
        : html`<div class="hf-arbre-ligne inactive">${contenuLigne}</div>`}
      ${pastilles ? html`<ul class="hf-arbre hf-pastilles" aria-label=${noeud.libelle}>${noeud.enfants.map(pastille)}</ul>`
        : noeud.enfants.length ? html`<ul class="hf-arbre" aria-label=${noeud.libelle}>${noeud.enfants.map(e => ligne(e, niveau + 1))}</ul>` : null}
    </li>`;
  };

  return html`<${Fenetre} titreId="hf-colonne-titre" classe="large hf-colonne" fermer=${fermer}>
      <div class="tete">
        <div class="tete-ligne">
          <div>
            <div class="nature"><span class="type">${c.nature} · ${M.PERIMETRES[S.perimetre].libelle} ${S.year}${provisoire ? ' (données provisoires)' : ''}</span></div>
            <h2 id="hf-colonne-titre">${titre}</h2>
          </div>
          <button type="button" class="hf-fermer" data-focus-initial onClick=${fermer} aria-label=${`Fermer la fenêtre « ${titre} »`}>×</button>
        </div>
        ${arbre && n ? html`<p class="hf-colonne-niveaux">${n > 1
          ? html`Jusqu’à ${NIVEAUX_EN_LETTRES[n] || n} niveaux de zoom : ${contenu.niveaux.join(' › ')}.`
          : html`Un niveau : ${contenu.niveaux[0]}.`}</p>` : null}
        ${contenu.intro ? html`<p class="hf-perspective-note">${contenu.intro}</p>` : null}
      </div>
      <div class="corps">
        ${contenu.vide
          ? html`<p class="texte">${contenu.vide}</p>`
          : contenu.groupes.map((g, i) => html`<section key=${i} class="hf-explorer-section">
              ${g.titre ? html`<h3>${g.titre}</h3>` : null}
              ${g.note ? html`<p class="hf-perspective-note">${g.note}</p>` : null}
              <ul class="hf-arbre racine" aria-label=${g.titre || titre}>${g.noeuds.map(x => ligne(x, 0))}</ul>
            </section>`)}
        ${contenu.vide ? null : html`<p class="hf-perspective-note">${arbre
          ? 'Un clic ouvre le bloc dans le diagramme, sa fiche ouverte : zoomé s’il est au premier niveau, sinon sélectionné dans le zoom du niveau au-dessus.'
          : 'Un clic ouvre le zoom du bloc avec la colonne, sa fiche ouverte.'} Montants de l’année ${S.year}, sans filtre.</p>`}
      </div>
  <//>`;
}
