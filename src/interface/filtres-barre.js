// Filtres (version 0.70.0) : un menu par colonne (« Financeurs », « Offreurs
// de soins » ou « Postes », « Destinations »), qui propose l'arborescence
// complète de la colonne (src/arborescences.js, mêmes arbres que les fenêtres
// « i » et « Explorer ») ; on choisit un nœud, à n'importe quel niveau, ou
// « Tous ». Section « Filtrer » de la barre d'outils, toujours visible sur
// ordinateur et tablette ; au téléphone, repliée derrière « Filtres (n) ».
// Le même menu sert au choix des couleurs des flux (src/interface/reglages-dessin.js).
//
// Menu : bouton qui ouvre une liste d'options (role="listbox"), arborescence
// indentée ; flèches, Origine, Fin, Entrée, Échap, recherche par frappe (les
// premières lettres d'un libellé).

import { Component } from 'preact';
import { html } from './html.js';
import { fmt } from '../format.js';
import { filtrePossible, CHAMP_FILTRE, COLONNES_NIVEAUX } from '../niveaux-colonnes.js';
import { contenuColonne } from '../arborescences.js';
import { libelleNoeudFiltre, libelleCourtFiltre, grapheDeLaVue } from '../vue.js';
import { COLONNES_FILTRES_VUES, optionsFiltreVue, changerFiltreVue } from '../filtres-vues.js';

// Intitulés courts des menus, affichés sur les écrans moyens pour garder la
// barre d'outils sur une ligne (version 0.72.0) ; le nom accessible garde l'intitulé complet.
// « Style » : intitulé masqué sur ces écrans, la valeur (« Éditorial », « Daltonisme ») suffit.
const TITRES_COURTS = { 'Offreurs de soins': 'Offreurs', 'Lieu et mode d’exercice': 'Exercice', 'Couleur des flux': 'Couleurs', Style: '', 'Secteurs tarifaires': 'Secteurs', 'Modes de financement': 'Modes' };

// Libellé du menu d'une colonne dans le périmètre.
export const titreFiltre = (cle, perimetre) => {
  const c = COLONNES_NIVEAUX.find(x => x.cle === cle);
  // vue « Professionnels » (version 0.78.0) : colonne du milieu « Lieu et mode d'exercice »
  if (perimetre === 'professions' && cle === 'off') return 'Lieu et mode d’exercice';
  if (perimetre === 'professions' && cle === 'dest') return 'Métiers';
  return !['csbm', 'professions'].includes(perimetre) && c.titreHorsCsbm ? c.titreHorsCsbm : c.titre;
};

// Options d'un menu : [{ id, libelle, montant, profondeur, parent, groupe }], « Tous » en tête. Version 0.91 :
// montants de la vue une fois l'option choisie, zoom et autres filtres compris ; un bloc sans montant dans
// cette vue n'est pas proposé (jusque-là, l'arborescence entière, dont des choix qui vidaient le diagramme).
export function optionsDuFiltre(modele, etat, cle) {
  if (COLONNES_FILTRES_VUES[etat.perimetre]) return optionsFiltreVue(modele, etat, etat.year, cle);
  const c = COLONNES_NIVEAUX.find(x => x.cle === cle);
  const a = contenuColonne(modele, { year: etat.year, perimetre: etat.perimetre }, c.colonne) || { groupes: [] };
  const opts = [{ id: '', libelle: 'Tous', profondeur: 0 }];
  const ajouter = (n, p, parent, groupe) => {
    if (!n.etat) return;
    const montant = grapheDeLaVue(modele, { ...etat, [CHAMP_FILTRE[cle]]: n.id }).graphe.total;
    if (!(montant > 1e-9)) return;
    opts.push({ id: n.id, libelle: n.libelle, montant, profondeur: p, parent, groupe });
    for (const x of n.enfants) ajouter(x, p + 1, n.libelle, groupe);
  };
  for (const g of a.groupes) for (const n of g.noeuds) ajouter(n, 1, null, g.titre);
  return opts;
}

const sansAccents = t => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

export class MenuFiltre extends Component {
  constructor(props) {
    super(props);
    this.state = { ouvert: false, actif: 0 };
    this.frappe = ''; this.dernierFrappe = 0;
    this.refBouton = null; this.refListe = null;
  }
  componentDidUpdate(_, avant) {
    if (this.state.ouvert && !avant.ouvert && this.refListe) {
      this.refListe.focus();
      this.defiler();
    }
    if (this.state.ouvert && avant.ouvert && avant.actif !== this.state.actif) this.defiler();
  }
  componentWillUnmount() { document.removeEventListener('pointerdown', this.dehors, true); }
  defiler() {
    const el = this.refListe && this.refListe.querySelector(`[data-index="${this.state.actif}"]`);
    if (el && el.scrollIntoView) el.scrollIntoView({ block: 'nearest' });
  }
  dehors = e => { if (this.racine && !this.racine.contains(e.target)) this.fermer(false); };
  ouvrir = () => {
    const opts = this.options();
    const i = Math.max(0, opts.findIndex(o => o.id === (this.props.valeur || '')));
    this.setState({ ouvert: true, actif: i });
    document.addEventListener('pointerdown', this.dehors, true);
  };
  fermer = (rendreFocus = true) => {
    document.removeEventListener('pointerdown', this.dehors, true);
    this.setState({ ouvert: false });
    if (rendreFocus && this.refBouton) this.refBouton.focus();
  };
  // options : celles du menu (prop « options », menu « Flux » des couleurs), sinon l'arborescence de la colonne
  options() { return this.props.options || optionsDuFiltre(this.props.app.props.modele, this.props.app.state, this.props.cle); }
  choisir = o => { this.fermer(); this.props.choisir(o.id || null); };
  clavier = e => {
    // les touches du menu ne servent pas aux raccourcis de la page (« p », « / », flèches de la démo)
    if (e.key !== 'Tab') e.stopPropagation();
    const opts = this.options(), n = opts.length;
    const aller = i => { e.preventDefault(); this.setState({ actif: Math.max(0, Math.min(n - 1, i)) }); };
    if (e.key === 'ArrowDown') return aller(this.state.actif + 1);
    if (e.key === 'ArrowUp') return aller(this.state.actif - 1);
    if (e.key === 'Home') return aller(0);
    if (e.key === 'End') return aller(n - 1);
    if (e.key === 'PageDown') return aller(this.state.actif + 10);
    if (e.key === 'PageUp') return aller(this.state.actif - 10);
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); return this.choisir(opts[this.state.actif]); }
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); return this.fermer(); }
    if (e.key === 'Tab') return this.fermer(false);
    // recherche par frappe : début d'un libellé (sans accents), à partir de l'option suivante
    if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const t = Date.now();
      this.frappe = (t - this.dernierFrappe > 700 ? '' : this.frappe) + sansAccents(e.key);
      this.dernierFrappe = t;
      const depart = this.frappe.length === 1 ? this.state.actif + 1 : this.state.actif;
      for (let k = 0; k < n; k++) {
        const i = (depart + k) % n;
        if (sansAccents(opts[i].libelle).startsWith(this.frappe)) return aller(i);
      }
    }
  };
  render({ app, cle, valeur, titre, inactif, raison, options, retirable = true, aide }) {
    const id = 'hf-filtre-' + cle;
    const opts = this.state.ouvert ? this.options() : null;
    const choisi = options ? (options.find(o => o.id === (valeur || '')) || options[0]).libelle : valeur ? libelleNoeudFiltre(app.props.modele, valeur) : 'Tous';
    // libellé affiché (version 0.72.0, barre sur une ligne) : nom court des données, sinon le nom sans sa
    // précision entre parenthèses ; le nom complet reste au survol et dans le nom accessible
    // (menus à options : forme courte de l'option, « court », s'il y en a une)
    const option = options ? options.find(o => o.id === (valeur || '')) : null;
    const court = !options && valeur ? libelleCourtFiltre(app.props.modele, valeur).replace(/\s*\([^)]*\)$/, '') : (option && option.court) || choisi;
    let groupe = null;
    return html`<div class=${'hf-filtre-menu' + (valeur && retirable ? ' actif' : '')} data-filtre=${cle} ref=${r => { this.racine = r; }}>
      <button type="button" class="hf-outil hf-filtre-bouton" id=${id + '-bouton'} ref=${r => { this.refBouton = r; }}
        aria-haspopup="listbox" aria-expanded=${this.state.ouvert ? 'true' : 'false'} aria-controls=${id + '-liste'}
        disabled=${!!inactif} title=${inactif ? raison : `${aide || titre} : ${choisi}`}
        onClick=${() => (this.state.ouvert ? this.fermer() : this.ouvrir())}>
        ${titre in TITRES_COURTS ? html`<span class="hf-filtre-titre"><span class="hf-titre-long">${titre}</span><span class="hf-titre-court" aria-hidden="true">${TITRES_COURTS[titre]}</span></span>` : html`<span class="hf-filtre-titre">${titre}</span>`}<span class="hf-invisible"> : </span>
        ${inactif || court === choisi ? html`<span class="hf-filtre-valeur">${inactif ? '—' : choisi}</span>` : html`<span class="hf-filtre-valeur" aria-hidden="true">${court}</span><span class="hf-invisible">${choisi}</span>`} <span aria-hidden="true">▾</span>
      </button>
      ${valeur && !inactif && retirable ? html`<button type="button" class="hf-filtre-retirer" aria-label=${`Retirer le filtre ${titre} : ${choisi}`} title="Retirer ce filtre"
        onClick=${() => this.props.choisir(null)}>×</button>` : null}
      ${opts ? html`<ul class="hf-filtre-liste" id=${id + '-liste'} role="listbox" tabindex="0" aria-label=${titre}
          aria-activedescendant=${`${id}-o${this.state.actif}`} ref=${r => { this.refListe = r; }} onKeyDown=${this.clavier}>
        ${opts.map((o, i) => {
          const entete = o.groupe && o.groupe !== groupe ? (groupe = o.groupe) : null;
          return html`${entete ? html`<li role="presentation" class="hf-filtre-groupe" key=${'g' + i}>${entete}</li>` : null}
          <li role="option" key=${o.id || 'tous'} id=${`${id}-o${i}`} data-index=${i} data-option=${o.id}
            aria-selected=${(valeur || '') === o.id ? 'true' : 'false'}
            class=${'hf-filtre-option' + (i === this.state.actif ? ' actif' : '') + (o.profondeur ? ' p' + Math.min(o.profondeur, 3) : ' tous')}
            onPointerMove=${() => this.state.actif !== i && this.setState({ actif: i })} onClick=${() => this.choisir(o)}>
            <span class="hf-filtre-lib">${o.libelle}${o.parent ? html`<span class="hf-invisible">, dans « ${o.parent} »</span>` : null}</span>
            ${o.montant != null ? html`<span class="hf-filtre-montant hf-num">${fmt(o.montant)}</span>` : null}
          </li>`;
        })}
      </ul>` : null}
    </div>`;
  }
}

// Section « Filtrer » de la barre d'outils (version 0.70.0) : trois menus,
// chacun avec la croix de son filtre (vues à part, version 0.91 : un par colonne utile). Au téléphone, repliée
// derrière « Filtres (n) » (bouton de la barre d'outils, src/interface/outils.js).
export function nombreDeFiltres(filtres) {
  return filtres ? [filtres.financeur, filtres.offreur, filtres.destination, ...filtres.vue].filter(Boolean).length : 0;
}
export function SectionFiltrer({ app, filtres }) {
  const S = app.state;
  const aPart = COLONNES_FILTRES_VUES[S.perimetre];
  const valeurs = { fin: filtres && filtres.financeur, off: filtres && filtres.offreur, dest: filtres && filtres.destination };
  return html`<div class=${'hf-outils-section hf-section-filtrer' + (S.filtresOuverts ? ' ouverte' : '')} id="hf-filtres" role="group" aria-labelledby="hf-titre-filtrer">
    <span class="hf-section-titre" id="hf-titre-filtrer">Filtrer</span>
    ${aPart ? aPart.map(c => html`<${MenuFiltre} key=${c.cle} app=${app} cle=${c.cle} titre=${c.titre} valeur=${((filtres && filtres.vue.find(f => f.cle === c.cle)) || {}).id || null}
        choisir=${id => app.filtrer(c.cle, changerFiltreVue(S, c.cle, id))} />`)
      // colonnes sans filtre dans ce périmètre : pas de menu (version 0.91 ; ils étaient grisés)
      : COLONNES_NIVEAUX.filter(c => filtrePossible(S.perimetre, c.cle)).map(c => html`<${MenuFiltre} key=${c.cle} app=${app} cle=${c.cle} valeur=${valeurs[c.cle]} titre=${titreFiltre(c.cle, S.perimetre)}
          choisir=${id => app.filtrer(c.cle, { [CHAMP_FILTRE[c.cle]]: id })} />`)}
  </div>`;
}
