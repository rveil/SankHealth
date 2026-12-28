// Fiabilité des chiffres d'un périmètre (version 0.93, demande de l'auteur) : une barre par année et par étape du
// diagramme, et l'hypothèse principale des estimations. Affichées dans le panneau « Sources » de la bande de
// consigne et dans la rubrique « Sources » des fenêtres « i ». Calcul : src/fiabilite.js.

import { html } from './html.js';
import { fiabiliteParAnnee, hypothesePrincipale, textesFiabilite, PARTS_FIABILITE } from '../fiabilite.js';

// onglet de « Sources et méthodes » du périmètre (src/sources-methodes.js, ONGLETS_SOURCES)
const ongletMethode = p => ['onglet', p === 'professions' ? 'professionnels' : p].join('-');

const Carre = ({ id }) => html`<span class=${'hf-fiabilite-carre ' + id} aria-hidden="true"></span>`;
const Barre = ({ parts }) => html`<span class="hf-fiabilite-barre" aria-hidden="true">${parts.filter(p => p.valeur > 0).map(p => html`<span key=${p.id} class=${'part ' + p.id} title=${`${p.pourcentage} ${p.libelle}`} style=${{ flexGrow: p.part }}></span>`)}</span>`;

// Part écrite à droite d'une barre (version 0.94, demande de l'auteur) : la plus grande des deux, publiée (ou calculée) ou
// estimée, dans la couleur de la barre.
function principale(parts) {
  const [publie, ...estimees] = parts, estime = estimees.reduce((s, p) => s + p.valeur, 0);
  return publie.valeur >= estime ? { id: 'publie', court: publie.court, pourcentage: publie.pourcentage } : { id: 'annee', court: estimees[0].court, pourcentage: 100 - publie.pourcent + '\u00a0%' };
}

// Barres : une colonne par étape, une ligne par année. Le contenu de chaque
// barre est lu en toutes lettres par les lecteurs d'écran.
export function BarresFiabilite({ app, perimetre, niveau = 3 }) {
  const { modele, donnees } = app.props, l = fiabiliteParAnnee(modele, donnees, perimetre);
  if (!l.length) return null;
  const T = donnees.textes.fiabilite, t = l.map(f => textesFiabilite(donnees, f));
  const presentes = PARTS_FIABILITE.filter((k, i) => i === 0 || l.some(f => f.etapes.some(e => e.parts[i].valeur > 0)));
  return html`<section class="hf-fiabilite" data-fiabilite=${perimetre} aria-label=${T.rubrique}>
    <${'h' + niveau} class="rubrique">${T.rubrique}<//>
    <div class="hf-fiabilite-etapes">${t[0].map((e, i) => html`<div class="etape" key=${e.id} data-etape=${e.id}>
      ${e.titre ? html`<p class="etape-titre">${e.titre}</p>` : null}
      <ul>${l.map((f, n) => html`<li key=${f.annee} class=${String(f.annee) === String(app.anneeVue()) ? 'annee-vue' : null}>
        <span class="annee hf-num">${f.annee}</span><${Barre} parts=${t[n][i].parts} />${(({ id, pourcentage, court }) => html`<span class=${'principale hf-num ' + id} aria-hidden="true">${pourcentage} ${court}</span>`)(principale(t[n][i].parts))}
        <span class="hf-invisible">${t[n][i].parts.filter((p, k) => k === 0 || p.valeur > 0).map(p => `${p.pourcentage} ${p.libelle}`).join(', ')}</span>
      </li>`)}</ul>
    </div>`)}</div>
    <p class="hf-fiabilite-legende">${presentes.map(k => html`<span key=${k}><${Carre} id=${k} />${T.parts[k]}</span>`)}</p>
    <p class="hf-fiabilite-lecture">${T.lecture}</p>
  </section>`;
}

export function HypothesePrincipale({ app, perimetre, niveau = 3 }) {
  const { modele, donnees } = app.props, T = donnees.textes.fiabilite;
  const h = hypothesePrincipale(modele, donnees, perimetre, app.anneeVue());
  if (!h) return null;
  return html`<section class="hf-hypothese" data-hypothese=${perimetre} aria-label=${T.hypothese}>
    <${'h' + niveau} class="rubrique">${T.hypothese}<//>
    <p class="texte">${h.texte}</p>
    <p class="portee">${[h.portee, h.reprise].filter(Boolean).join(' ')}${h.portee || h.reprise ? ' ' : ''}<a href=${`sources-et-methodes.html#${ongletMethode(perimetre)}`}>${T.methode}</a></p>
  </section>`;
}
