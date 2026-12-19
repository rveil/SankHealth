// Carte des densités de professionnels (fenêtre « i » du périmètre
// « Professions », version 0.75.0, lot 4) : choroplèthe sur un fond IGN
// embarqué (data/carte.json, lu à la demande), départements ou régions,
// profession, mode d'exercice et année au choix. Accessible : chaque
// territoire porte son nom et sa valeur (info-bulle, focus au clavier), la
// légende donne les bornes des classes, et un tableau équivalent, trié, suit
// la carte.

import { Component } from 'preact';
import { html } from './html.js';
import { lireParHttp } from '../donnees.js';
import { donneesCarte, messageCarte, formaterDensite, NIVEAUX, SANS_DONNEE } from '../carte.js';
import { LIBELLES_STATUT } from '../statut.js';

let promesse = null;
export const chargerCarte = () => (promesse = promesse || lireParHttp()('carte.json').catch(e => { promesse = null; throw e; }));

export class CarteProfessions extends Component {
  constructor(props) {
    super(props);
    this.state = { carte: null, erreur: null, choix: {}, survol: null };
  }
  componentDidMount() {
    chargerCarte().then(carte => this.setState({ carte }), e => this.setState({ erreur: e.message }));
  }
  choisir(cle, valeur) { this.setState(s => ({ choix: { ...s.choix, [cle]: valeur } })); }

  render({ annee, sources, textes = {} }, { carte, erreur, choix, survol }) {
    if (erreur) return html`<p class="hf-graphique-note">Carte indisponible : ${erreur}</p>`;
    if (!carte) return html`<p class="hf-graphique-note" aria-live="polite">Chargement de la carte…</p>`;
    const d = donneesCarte(carte, choix, annee);
    const fond = carte.fond, chemins = fond[d.niveau];
    const parCode = Object.fromEntries(d.territoires.map(t => [t.code, t]));
    const couleur = t => (t && t.classe != null ? d.classes[t.classe].couleur : SANS_DONNEE);
    const titre = t => `${t.nom} : ${formaterDensite(t.valeur)}${t.valeur != null ? ' pour 100 000 habitants' : ''}`;
    const s = survol && parCode[survol];
    const src = sources && sources[d.source];
    const idTitre = 'hf-carte-titre', idTableau = 'hf-carte-tableau';
    const chemin = (code, dd, cle) => {
      const t = parCode[code];
      return html`<path key=${cle} d=${dd} fill=${couleur(t)} class=${survol === code ? 'survol' : ''} data-territoire=${code}
        onMouseEnter=${() => this.setState({ survol: code })} onMouseLeave=${() => this.setState({ survol: null })}><title>${t ? titre(t) : code}</title></path>`;
    };
    return html`<figure class="hf-graphique hf-carte" data-carte=${d.niveau} aria-labelledby=${idTitre}>
      <figcaption class="hf-graphique-titre" id=${idTitre}>${messageCarte(d)}</figcaption>
      <div class="hf-carte-reglages">
        <label>Profession <select data-carte-choix="profession" value=${d.profession} onChange=${e => this.choisir('profession', e.target.value)}>
          ${carte.professions.map(p => html`<option key=${p.id} value=${p.id}>${p.libelle}</option>`)}</select></label>
        <label>Exercice <select data-carte-choix="exercice" value=${d.exercice} onChange=${e => this.choisir('exercice', e.target.value)}>
          ${d.exercices.map(x => html`<option key=${x} value=${x}>${d.libellesExercices[x]}</option>`)}</select></label>
        <label>Année <select data-carte-choix="annee" value=${String(d.annee)} onChange=${e => this.choisir('annee', +e.target.value)}>
          ${d.annees.map(a => html`<option key=${a} value=${String(a)}>${a}</option>`)}</select></label>
        <div class="hf-carte-niveaux" role="group" aria-label="Découpage">
          ${Object.entries(NIVEAUX).map(([k, l]) => html`<button type="button" key=${k} class="hf-puce" data-carte-niveau=${k} aria-pressed=${d.niveau === k ? 'true' : 'false'} onClick=${() => this.choisir('niveau', k)}>${l}</button>`)}
        </div>
      </div>
      <div class="hf-carte-dessin">
        <svg viewBox=${fond.cadre} role="img" aria-labelledby=${idTitre} aria-describedby=${idTableau} preserveAspectRatio="xMidYMid meet">
          <g class="hf-carte-territoires">${Object.entries(chemins).map(([code, t]) => chemin(code, t.d, code))}</g>
          ${d.niveau === 'departements' ? html`<g class="hf-carte-encart" aria-hidden="true">
            <rect x=${fond.encart_cadre.split(' ')[0]} y=${fond.encart_cadre.split(' ')[1]} width=${fond.encart_cadre.split(' ')[2]} height=${fond.encart_cadre.split(' ')[3]} rx="6" />
            ${Object.entries(fond.encart_paris).map(([code, t]) => chemin(code, t.d, 'encart-' + code))}
          </g>` : null}
        </svg>
        <p class="hf-carte-survol hf-num" aria-hidden="true">${s ? titre(s) : '\u00a0'}</p>
      </div>
      <ul class="hf-carte-legende" aria-label=${`Légende : ${d.unite}`}>
        ${d.classes.map((c, i) => html`<li key=${i}><span class="hf-pastille-couleur" style=${`background:${c.couleur}`}></span>${i === 0 ? `${formaterDensite(c.min)} à ` : 'jusqu’à '}${formaterDensite(c.max)}</li>`)}
        ${d.sansDonnee.length ? html`<li><span class="hf-pastille-couleur" style=${`background:${SANS_DONNEE}`}></span>non publié</li>` : null}
      </ul>
      ${d.niveau === 'departements' ? html`<p class="hf-graphique-note">${textes.encart || ''}</p>` : null}
      <details class="hf-carte-details">
        <summary>Tableau des valeurs (${NIVEAUX[d.niveau].toLowerCase()}, ${d.annee})</summary>
        <table class="hf-reperes-table hf-carte-table" id=${idTableau}>
          <caption>${d.libelle}, ${d.libelleExercice.toLowerCase()}, ${d.annee} : densité ${d.unite}, par ordre décroissant</caption>
          <thead><tr><th scope="col">${d.niveau === 'departements' ? 'Département' : 'Région'}</th><th scope="col">Densité</th></tr></thead>
          <tbody>
            ${d.tableau.map(t => html`<tr key=${t.code}><th scope="row">${t.nom}</th><td class="hf-num">${formaterDensite(t.valeur)}</td></tr>`)}
            ${d.france != null ? html`<tr class="annee-vue"><th scope="row">France entière</th><td class="hf-num">${formaterDensite(d.france)}</td></tr>` : null}
          </tbody>
        </table>
      </details>
      <p class="hf-graphique-note">
        <span class=${'hf-statut ' + (d.statut || '')}>${LIBELLES_STATUT[d.statut] || d.statut}</span>
        ${d.methode ? ' ' + d.methode : ''} Source : ${src ? src.libelle : d.source}. ${textes.lecture || ''}</p>
      ${textes.mise_en_garde ? html`<p class="hf-graphique-note hf-mise-en-garde">${textes.mise_en_garde}</p>` : null}
    </figure>`;
  }
}
