// « Explorer » : porte d'entrée de l'outil. Questions de lecture (chacune ouvre
// la vue qui y répond, avec un court texte), index des entités par type et
// recherche au clavier. Chaque ligne d'entité sélectionne l'entité et ouvre sa
// fiche dans le panneau. Pleinement utilisable au téléphone (liste, sans diagramme).

import { Component } from 'preact';
import { html } from './html.js';
import { Fenetre } from './fenetre.js';
import { fmt, pct } from '../format.js';
import { indexDesEntites, rechercher, TYPES, SOUS_TYPES_ORGANISMES } from '../index-entites.js';
import { md } from './organismes.js';
import { dePerimetre } from './fiche.js';
import { questions, parcoursGuides, allerEtape, etapeDeLaDemo, fenetreFlottante, variables } from './parcours.js';
import { reponseQuestion } from '../parcours.js';
import { rechercherQuestions } from '../questions.js';
import { lireSeuil, fluxAuDessus } from '../filtre-montant.js';

export class Explorer extends Component {
  constructor(props) {
    super(props);
    this.state = { requete: '', seuil: '' };
  }

  componentDidMount() { this.saisieDemo(); }
  componentWillUnmount() { clearTimeout(this.minuterie); }

  // Étape de la démo qui zoome sur « Explorer » : une recherche d'exemple est
  // saisie lettre à lettre, puis effacée, et la mise en évidence passe de la
  // recherche à la rubrique « Questions ». Un utilisateur qui tape lui-même
  // interrompt la séquence. Mouvement réduit : texte saisi d'un coup, sans suite.
  saisieDemo() {
    const { app } = this.props, etape = etapeDeLaDemo(app);
    if (!etape || !etape.saisie) return;
    const texte = etape.saisie;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { this.setState({ requete: texte }); return; }
    let i = 0;
    const frapper = () => {
      i += 1;
      this.setState({ requete: texte.slice(0, i) });
      if (i < texte.length) this.minuterie = setTimeout(frapper, 230);
      else if (etape.puis) {
        this.minuterie = setTimeout(() => {
          if (etapeDeLaDemo(app) !== etape) return;
          this.setState({ requete: '' });
          app.setState({ repereSuite: true });
        }, 3200);
      }
    };
    this.minuterie = setTimeout(frapper, 900);
  }

  index() {
    const { app } = this.props, { modele, donnees } = app.props, annee = app.state.year;
    if (!this.cache || this.cache.annee !== annee) this.cache = { annee, index: indexDesEntites(modele, donnees, annee) };
    return this.cache.index;
  }

  // Choisir une entité ferme « Explorer », la sélectionne et ouvre sa fiche
  // dans le panneau (un membre de niveau 2 ou un mode : dans le zoom de son
  // offreur) ; fermer la fiche garde la vue.
  ouvrir = e => this.props.app.ouvrirEtat(e.etat);

  onCle = ev => {
    if (ev.key === 'ArrowDown') {
      ev.preventDefault();
      const premier = this.liste && this.liste.querySelector('button');
      if (premier) premier.focus();
    } else if (ev.key === 'Enter') {
      const r = rechercher(this.index(), this.state.requete, 1);
      if (r.length) { ev.preventDefault(); this.ouvrir(r[0]); return; }
      const qs = rechercherQuestions([...parcoursGuides(this.props.app), ...questions(this.props.app)], this.state.requete, 1);
      if (qs.length) { ev.preventDefault(); allerEtape(this.props.app, qs[0].question, 0); }
    }
  };
  onCleListe = ev => {
    if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') return;
    const boutons = [...this.liste.querySelectorAll('button')];
    const i = boutons.indexOf(document.activeElement);
    if (i < 0) return;
    ev.preventDefault();
    if (ev.key === 'ArrowUp' && i === 0) { this.champ && this.champ.focus(); return; }
    const j = Math.max(0, Math.min(boutons.length - 1, i + (ev.key === 'ArrowDown' ? 1 : -1)));
    boutons[j].focus();
  };

  ligne(e, { type = false } = {}) {
    const { app } = this.props, M = app.props.modele;
    const libType = type ? (TYPES.find(t => t.id === e.type) || {}).libelle : null;
    const organisme = e.type === 'organismes';
    const part = organisme ? e.champCourt : e.part != null ? `${pct(e.part, 1)} ${e.partLibelle || dePerimetre(M.PERIMETRES[e.perimetre].libelle)}` : M.PERIMETRES[e.perimetre].libelle;
    return html`<li key=${e.type + e.id} class=${'hf-explorer-ligne' + (e.niveau ? ' sous' : '') + (e.niveau === 2 ? ' sous2' : '') + (e.niveau > 2 ? ' sous3' : '')}>
      <button type="button" data-entite=${e.id} onClick=${() => this.ouvrir(e)}>
        <span class="nom">${e.libelle}${libType ? html`<span class="type"> · ${libType}</span>` : null}</span>
        <span class="hf-num montant">${e.montant != null ? (organisme ? md(e.montant) : fmt(e.montant)) : '—'}</span>
        <span class=${organisme ? 'part champ' : 'hf-num part'}>${part}</span>
      </button>
    </li>`;
  }

  // Flux d'au moins le seuil saisi (milliards d'euros), pour l'année et le
  // périmètre affichés : chaque extrémité sélectionne son bloc.
  fluxSection(seuil) {
    const { app } = this.props, S = app.state, M = app.props.modele;
    const flux = fluxAuDessus(M, S.year, S.perimetre, seuil), MAX = 40;
    const lib = M.PERIMETRES[S.perimetre].libelle;
    return html`<section key="flux" class="hf-explorer-section" aria-labelledby="hf-ex-flux">
      <h3 id="hf-ex-flux">Flux d’au moins ${fmt(seuil)}</h3>
      <p class="hf-perspective-note" role="status">${flux.length
        ? `${flux.length} flux ${flux.length > 1 ? 'atteignent' : 'atteint'} ce montant en ${S.year}, périmètre ${lib}${flux.length > MAX ? ` ; les ${MAX} plus gros sont listés` : ''}. Choisissez un bloc pour le sélectionner : ses flux, celui-ci compris, sont mis en avant.`
        : `Aucun flux n’atteint ce montant en ${S.year}, périmètre ${lib}.`}</p>
      <ul class="hf-explorer-liste hf-explorer-flux">${flux.slice(0, MAX).map(f => html`<li key=${f.a + '>' + f.b} class="hf-explorer-ligne flux" data-flux=${f.a + '>' + f.b}>
        <span class="nom"><button type="button" data-flux-bloc=${f.a} onClick=${() => app.ouvrirEtat(f.etatA)}>${f.libelleA}</button>
          <span aria-hidden="true"> → </span><span class="hf-invisible"> vers </span>
          <button type="button" data-flux-bloc=${f.b} onClick=${() => app.ouvrirEtat(f.etatB)}>${f.libelleB}</button></span>
        <span class="hf-num montant">${fmt(f.valeur)}</span>
        <span class="hf-num part">${f.part != null ? `${pct(f.part, 1)} ${S.perimetre === 'pathologies' ? 'du total de la cartographie' : dePerimetre(lib)}` : ''}</span>
      </li>`)}</ul>
    </section>`;
  }

  render({ app, fermer }) {
    const index = this.index(), q = this.state.requete;
    const seuil = lireSeuil(this.state.seuil);
    const trouvees = q ? rechercherQuestions([...parcoursGuides(app), ...questions(app)], q, 3) : [];
    const S = app.state, M = app.props.modele;
    const resultats = q ? rechercher(index, q, 20) : null;
    const provisoire = M.YEARS[S.year] && M.YEARS[S.year].provisoire;
    return html`<${Fenetre} titreId="hf-explorer-titre" classe="large hf-explorer" fermer=${fermer} flottante=${fenetreFlottante(app)}>
      <div class="tete">
        <div class="tete-ligne">
          <div>
            <div class="nature"><span class="type">Points d’entrée · ${S.year}${provisoire ? ' (données provisoires)' : ''}</span></div>
            <h2 id="hf-explorer-titre">Explorer</h2>
          </div>
          <button type="button" class="hf-fermer" onClick=${fermer} aria-label="Fermer l’explorateur">×</button>
        </div>
        <div class="hf-recherche">
          <label for="hf-recherche-champ">Rechercher un financeur, une profession, un poste, une destination, un organisme ; ou choisir une question</label>
          <input id="hf-recherche-champ" type="search" data-focus-initial autocomplete="off" spellcheck="false"
            placeholder="kiné, mutuelles, CPAM, MSA, IJ, hôpital…" value=${q}
            aria-describedby="hf-recherche-etat" ref=${el => { this.champ = el; }}
            onInput=${ev => { clearTimeout(this.minuterie); this.setState({ requete: ev.target.value }); }} onKeyDown=${this.onCle} />
          <div id="hf-recherche-etat" class="hf-invisible" aria-live="polite">${resultats ? `${resultats.length + trouvees.length} résultat${resultats.length + trouvees.length > 1 ? 's' : ''}` : ''}</div>
        </div>
        <div class="hf-seuil">
          <label for="hf-seuil-champ">Flux d’au moins (Md€)</label>
          <input id="hf-seuil-champ" type="text" inputmode="decimal" autocomplete="off" spellcheck="false" placeholder="10" value=${this.state.seuil}
            aria-describedby="hf-seuil-aide" aria-invalid=${this.state.seuil && seuil == null ? 'true' : 'false'}
            onInput=${ev => { clearTimeout(this.minuterie); this.setState({ seuil: ev.target.value }); }} />
          <span id="hf-seuil-aide" class="hf-perspective-note">${this.state.seuil && seuil == null ? 'Saisissez un nombre, par exemple 10 ou 2,5.' : `Année ${S.year}, périmètre ${M.PERIMETRES[S.perimetre].libelle}.`}</span>
        </div>
      </div>
      <div class="corps" ref=${el => { this.liste = el; }} onKeyDown=${this.onCleListe}>
        ${resultats
          ? [resultats.length
              ? html`<ul class="hf-explorer-liste" aria-label="Résultats">${resultats.map(e => this.ligne(e, { type: true }))}</ul>`
              : trouvees.length ? null : html`<p class="texte">Aucune entité ne correspond à « ${q} ». Essayez un autre terme ou parcourez l’index ci-dessous en effaçant la recherche.</p>`,
            trouvees.length ? html`<section key="trouvees" class="hf-explorer-section" aria-labelledby="hf-ex-questions-trouvees">
              <h3 id="hf-ex-questions-trouvees">${trouvees.some(t => t.question.type === 'parcours') ? 'Questions et parcours qui correspondent' : trouvees.length > 1 ? 'Questions qui correspondent' : 'Question qui correspond'}</h3>
              <ul class="hf-explorer-liste">${trouvees.map(({ question: p }) => {
                const parcours = p.type === 'parcours';
                const reponse = parcours ? p.resume : reponseQuestion(p, variables(app));
                return html`<li key=${p.id} class="hf-explorer-ligne question" data-question-trouvee=${p.id}>
                  <button type="button" data-question=${p.id} onClick=${() => allerEtape(app, p, 0)}><span class="nom">${p.titre}</span>
                    ${reponse ? html`<span class="reponse">${reponse}</span>` : null}<span class="type">${parcours ? `Parcours en ${p.etapes.length} étapes` : 'Voir la vue qui répond'}</span></button>
                </li>`;
              })}</ul>
            </section>` : null]
          : seuil != null ? [this.fluxSection(seuil)]
          : [parcoursGuides(app).length ? html`<section key="parcours" class="hf-explorer-section" aria-labelledby="hf-ex-parcours">
              <h3 id="hf-ex-parcours">Parcours guidés</h3>
              <p class="hf-perspective-note">Quelques vues commentées, de l’une à l’autre, sur un sujet ; la carte de lecture se range à côté du diagramme.</p>
              <ul class="hf-explorer-liste">${parcoursGuides(app).map(p => html`<li key=${p.id} class="hf-explorer-ligne question">
                <button type="button" data-parcours=${p.id} onClick=${() => allerEtape(app, p, 0)}><span class="nom">${p.titre}</span><span class="type">${p.resume} (${p.etapes.length} étapes)</span></button>
              </li>`)}</ul>
            </section>` : null, html`<section key="questions" class="hf-explorer-section" aria-labelledby="hf-ex-questions">
              <h3 id="hf-ex-questions">Questions</h3>
              <p class="hf-perspective-note">Chaque question ouvre la vue qui y répond, avec une courte lecture. Une phrase tapée dans la recherche (« qui finance les hôpitaux publics ? ») retrouve la question et sa réponse.</p>
              <ul class="hf-explorer-liste">${questions(app).map(p => html`<li key=${p.id} class="hf-explorer-ligne question">
                <button type="button" data-question=${p.id} onClick=${() => allerEtape(app, p, 0)}><span class="nom">${p.titre}</span><span class="type">${p.resume}</span></button>
              </li>`)}</ul>
            </section>`, ...TYPES.map(t => {
            const lignes = index.filter(e => e.type === t.id);
            if (!lignes.length) return null;
            return html`<section key=${t.id} class="hf-explorer-section" aria-labelledby=${'hf-ex-' + t.id}>
              <h3 id=${'hf-ex-' + t.id}>${t.libelle}</h3>
              ${t.id === 'professions' ? html`<p class="hf-perspective-note">Exercice libéral et centres de santé : les professionnels salariés des établissements figurent dans les salaires hospitaliers (destinations).</p>` : null}
              ${t.id === 'organismes' ? html`<p class="hf-perspective-note">Chaque montant est dans le champ de sa source (nommé à droite), distinct de la CSBM : il n’est pas la part d’un nœud du diagramme. Un tiret signale un montant non publié pour l’année. Les parts et l’écart de champ sont dans les fiches.</p>` : null}
              ${t.id === 'organismes'
                ? SOUS_TYPES_ORGANISMES.map(st => html`<h4 key=${st.id}>${st.libelle}</h4><ul class="hf-explorer-liste">${lignes.filter(e => e.sousType === st.id).map(e => this.ligne(e))}</ul>`)
                : html`<ul class="hf-explorer-liste">${lignes.map(e => this.ligne(e))}</ul>`}
            </section>`;
          })]}
        <p class="hf-perspective-note">Montants de l’année ${S.year}, en milliards d’euros courants ; part du périmètre de rattachement (CSBM, sauf mention). Les destinations sont estimées (profils d’emploi des offreurs).</p>
      </div>
    <//>`;
  }
}
