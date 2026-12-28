// Lectures guidées : la démo générale et les parcours thématiques (plusieurs
// étapes : la démo par le bouton « Démo », les parcours par « Thèmes »
// depuis la version 0.69.0), et
// les questions d'« Explorer » (une étape). La carte de lecture n'est pas
// modale : le diagramme reste visible et manipulable. Une lecture dont les
// étapes désignent une commande (« cible » : la démo, le parcours des
// fonctionnalités) la met en évidence par un halo.

import { Component } from 'preact';
import { html } from './html.js';
import { trouver, ouverturesDe } from './reperes.js';
import { gabarit } from '../donnees.js';
import { variablesParcours, texteEtape, etatEtape } from '../parcours.js';
import { DEMO } from '../etat.js';
import { Fenetre } from './fenetre.js';

// Variables des gabarits, mises en cache par année.
export function variables(app) {
  const { modele, donnees } = app.props, annee = app.state.year;
  if (!app.cacheParcours || app.cacheParcours.annee !== annee) app.cacheParcours = { annee, v: variablesParcours(modele, donnees, annee) };
  return app.cacheParcours.v;
}

export const lectures = app => (app.props.donnees.parcours ? app.props.donnees.parcours.parcours : []);
export const questions = app => lectures(app).filter(p => p.type === 'question');
export const parcoursGuides = app => lectures(app).filter(p => p.type === 'parcours');
export const lectureCourante = app => lectures(app).find(p => p.id === app.state.parcours) || null;

// Lecture qui met en évidence ses commandes (halo) : la démo générale, ou un
// parcours dont une étape désigne une commande.
export const avecReperes = p => !!p && (p.type === 'demo' || p.etapes.some(e => e.cible));
// Étape en cours d'une lecture à repères (null pour une question, un parcours
// sans repère ou hors lecture).
export function etapeDeLaDemo(app) {
  const p = lectureCourante(app);
  return avecReperes(p) ? p.etapes[Math.min(app.state.etape || 0, p.etapes.length - 1)] : null;
}
// Fenêtre ouverte par l'étape elle-même (fenêtre « i », version 0.86) : flottante, elle ne masque pas la carte
// de lecture ; celle que le lecteur ouvre est modale. La fiche, panneau non modal, cohabite avec la carte.
export const fenetreFlottante = app => { const e = etapeDeLaDemo(app); return !!(e && e.etat.panneau && app.state.panneau === e.etat.panneau); };

// Volets et menu que l'étape d'un état ouvre pour montrer sa commande ; les
// autres sont refermés. Vide hors de la démo.
export function ouverturesDeLEtat(donnees, etat) {
  const p = etat.parcours && donnees.parcours && donnees.parcours.parcours.find(x => x.id === etat.parcours);
  if (!avecReperes(p)) return {};
  return ouverturesDe(p.etapes[Math.min(etat.etape || 0, p.etapes.length - 1)].cible);
}

export function allerEtape(app, parcours, i) {
  const e = etatEtape(app.props.modele, parcours, i, app.state), etape = parcours.etapes[i];
  // la vue « Pathologies » impose une année publiée : l'année d'avant revient à l'étape suivante (version 0.95), comme
  // au changement de périmètre (choisirPerimetre)
  if (e.perimetre === 'pathologies') { if (e.year !== app.state.year) app.anneeAvantPathologies = { avant: app.state.year, forcee: e.year }; }
  else if (app.anneeAvantPathologies) {
    if (!etape.etat.year && app.state.year === app.anneeAvantPathologies.forcee) e.year = app.anneeAvantPathologies.avant;
    app.anneeAvantPathologies = null;
  }
  app.setState({ ...e, ...(avecReperes(parcours) ? ouverturesDeLEtat(app.props.donnees, e) : { menuPartager: false }), repereSuite: false, hoverNode: null, yOver: {}, z: 1, px: 0, py: 0 });
}
// Lance une lecture de plusieurs étapes (démo générale ou parcours) depuis la
// bouton « Démo » ou de la fenêtre « Thèmes ».
export function lancerLecture(app, p) {
  if (!p) return;
  // volets dans l'état où le lecteur les avait laissés : la lecture les ouvre et les referme, puis les rend
  if (!app.state.parcours) app.voletsAvantDemo = { filtresOuverts: app.state.filtresOuverts };
  allerEtape(app, p, 0);
}
export const lancerDemo = app => lancerLecture(app, lectures(app).find(x => x.id === DEMO));
// Étape précédente ou suivante de la lecture en cours (flèches du clavier).
export function avancer(app, pas) {
  const p = lectureCourante(app);
  if (!p) return false;
  const i = Math.min(app.state.etape || 0, p.etapes.length - 1) + pas;
  if (i < 0 || i >= p.etapes.length) return false;
  allerEtape(app, p, i);
  return true;
}

// Quitter la lecture en cours (bouton « × », « Terminer », Échap). Quitter la
// démo (ou un parcours à repères) referme ce qu'elle a ouvert (fenêtre, menu)
// et rend les volets comme ils étaient ; une question ou un autre parcours
// laisse la vue affichée. Le focus revient au bouton (« Démo » ou « Thèmes ») qui a lancé
// la lecture (version 0.48.0).
export function quitterLecture(app) {
  const p = lectureCourante(app);
  const demo = avecReperes(p);
  app.setState({ parcours: null, etape: 0, ...(!demo ? {} : { panneau: null, menuPartager: false, ...(app.voletsAvantDemo || { filtresOuverts: false }) }) },
    () => {
      // le bouton qui a lancé la lecture : « Démo » ou « Thèmes » (version 0.69.0)
      const ou = !p || p.type === 'question' ? null : p.type === 'demo' ? '.hf-demo-bouton' : '.hf-thematiques-bouton';
      const bouton = ou && document.querySelector(ou);
      const actif = document.activeElement;
      if (bouton && (!actif || actif === document.body || actif.closest('.hf-carte-parcours') || !actif.isConnected)) bouton.focus();
    });
}

// Ouvrir « Explorer », « Thèmes », la cartographie ou la vidéo met fin à la lecture en cours (version 0.86,
// demande de l'auteur) : la vue affichée reste, les volets sont rendus comme ils étaient.
export const finDeLecture = app => (app.state.parcours ? { parcours: null, etape: 0, menuPartager: false, ...(avecReperes(lectureCourante(app)) ? app.voletsAvantDemo || { filtresOuverts: false } : {}) } : {});

export function CarteParcours({ app }) {
  const S = app.state, p = lectureCourante(app);
  if (!p) return null;
  const question = p.type === 'question', demo = p.type === 'demo';
  const i = Math.min(S.etape || 0, p.etapes.length - 1), etape = p.etapes[i], v = variables(app);
  const texte = texteEtape(etape, v);
  const quitter = () => quitterLecture(app);
  const etiquette = question ? 'Question' : `${demo ? p.titre : 'Parcours · ' + p.titre} · étape ${i + 1} sur ${p.etapes.length}`;
  // (la démo générale porte son propre titre, « Démo générale »)
  // Version 0.72.0 : « Précédent » et « Suivant » dans un pied fixe ; seul le texte défile au-dessus.
  return html`<section class=${'hf-carte-parcours' + (question ? '' : ' guidee')} aria-labelledby="hf-carte-parcours-titre" aria-live="polite">
    <div class="hf-carte-tete">
      <span class="type">${etiquette}</span>
      <button type="button" class="hf-fermer petit" onClick=${quitter} aria-label=${question ? 'Fermer la question' : demo ? 'Quitter la démo' : 'Quitter le parcours'}>×</button>
    </div>
    ${question ? null : html`<div class="hf-carte-avancee" aria-hidden="true"><span style=${`width:${100 * (i + 1) / p.etapes.length}%`}></span></div>`}
    <div class="hf-carte-texte" tabindex="0">
      <h2 id="hf-carte-parcours-titre">${question ? p.titre : gabarit(etape.titre, v)}</h2>
      <p>${texte || 'Les données nécessaires à cette lecture ne sont pas disponibles pour l’année affichée.'}</p>
      ${etape.liens ? html`<p class="hf-liens-etape">${etape.liens.map((l, k) => html`${k ? ' · ' : ''}<a href=${l.href}>${l.texte}</a>`)}</p>` : null}
      ${etape.commande ? html`<p class="hf-commande"><strong>À essayer :</strong> ${gabarit(etape.commande, v)}</p>` : null}
    </div>
    ${question
      ? html`<div class="hf-carte-actions">
          <button type="button" class="hf-outil" onClick=${() => app.setState({ parcours: null, etape: 0, panneau: 'explorer', ongletExplorer: 'questions' })}>Autres questions</button>
          <button type="button" class="hf-outil suivant" onClick=${quitter}>Fermer</button>
        </div>`
      : html`<div class="hf-carte-actions">
          <button type="button" class="hf-outil" disabled=${i === 0} onClick=${() => allerEtape(app, p, i - 1)}>← Précédent</button>
          ${i < p.etapes.length - 1
            ? html`<button type="button" class="hf-outil suivant" onClick=${() => allerEtape(app, p, i + 1)}>Suivant →</button>`
            : html`<button type="button" class="hf-outil suivant" onClick=${quitter}>Terminer</button>`}
        </div>`}
  </section>`;
}

// Fenêtre « Thèmes » (version 0.56.0 sous le nom « Parcours » ; depuis la
// version 0.69.0, la démo générale a son propre bouton et n'y figure plus) :
// choix d'un parcours thématique. Chaque ligne lance la lecture à sa première
// étape ; la fenêtre se ferme (la fenêtre ouverte est celle de l'étape).
export function FenetreParcours({ app, fermer }) {
  const liste = lectures(app).filter(p => p.type === 'parcours');
  const ligne = p => html`<li key=${p.id} class="hf-parcours-ligne">
    <button type="button" data-parcours=${p.id} onClick=${() => lancerLecture(app, p)}>
      <span class="nom">${p.titre}</span><span class="etapes">${p.etapes.length} étapes</span>
      <span class="resume">${p.resume}</span>
    </button>
  </li>`;
  return html`<${Fenetre} titreId="hf-parcours-titre" classe="hf-fenetre-parcours" fermer=${fermer}>
    <div class="tete">
      <div class="tete-ligne">
        <div>
          <div class="nature"><span class="type">Lectures guidées · ${app.state.year}</span></div>
          <h2 id="hf-parcours-titre">Parcours thématiques</h2>
        </div>
        <button type="button" class="hf-fermer" onClick=${fermer} aria-label="Fermer la fenêtre « Parcours thématiques »">×</button>
      </div>
      <p class="hf-perspective-note">Quelques vues commentées sur un sujet, de l’une à l’autre ; la carte de lecture se range à côté du diagramme, qui reste utilisable. Les flèches du clavier changent d’étape. La démo générale a son bouton, « Démo ».</p>
    </div>
    <div class="corps">
      <ul class="hf-parcours-liste" aria-labelledby="hf-parcours-titre">${liste.map(ligne)}</ul>
    </div>
  <//>`;
}

// hauteur de la pastille et de sa pointe au-dessus de la commande, oscillation comprise
const PLACE = 44;
// La pastille recouvre-t-elle une commande (bouton, lien, liste, case) autre que la commande désignée ?
const COMMANDES = 'button, a[href], select, input, [role="button"], [role="tab"]';
function recouvreCommande(p, cible) {
  if (!p) return false;
  // zone balayée par la pastille animée : elle oscille de 6 px, et la mesure tombe à un moment quelconque de
  // l'oscillation ; 6 px de part et d'autre couvrent toutes ses positions (version 0.83)
  const b = p.getBoundingClientRect();
  const r = { left: b.left, right: b.right, top: b.top - 6, bottom: b.bottom + 6 };
  if (r.left < 2 || r.right > innerWidth - 2) return true;
  // points répartis sur la pastille (4 colonnes, 3 rangées) : une petite commande ne passe pas entre eux
  for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
    const px = r.left + 2 + (r.right - r.left - 4) * i / 3, py = r.top + 2 + (r.bottom - r.top - 4) * j / 2;
    for (const e of document.elementsFromPoint(px, py)) {
      const c = e.closest(COMMANDES);
      if (c && c !== cible && !cible.contains(c) && !c.contains(cible)) return true;
      // ce qui est sous une fenêtre ou sous la page des cartes n'est ni visible ni atteignable
      if (e.matches('.hf-fenetre, .hf-page-cartes')) break;
    }
  }
  return false;
}

// Halo animé autour de la commande de l'étape, et flèche qui la désigne. Calque
// décoratif (masqué aux lecteurs d'écran : la commande est dite par le texte de
// l'étape) qui ne capte aucun clic : la commande reste utilisable. Il suit la
// commande à chaque image (redessin du diagramme, ouverture d'un volet,
// fenêtre déplacée) et disparaît si elle n'est pas affichée.
export class Repere extends Component {
  componentDidMount() { this.boucle(); }
  componentWillUnmount() { cancelAnimationFrame(this.image); }
  boucle = () => { this.placer(); this.image = requestAnimationFrame(this.boucle); };
  placer() {
    const b = this.boite, el = trouver(this.props.cible);
    if (!b) return;
    if (!el) { b.style.display = 'none'; this.vue = null; this.cle = null; return; }
    const carte = document.querySelector('.hf-carte-parcours');
    const bas = carte && getComputedStyle(carte).position === 'fixed' ? carte.getBoundingClientRect().top : innerHeight;
    let r = el.getBoundingClientRect();
    // Une commande hors de l'écran (page qui défile, téléphone) est ramenée dans
    // la partie visible, pendant la seconde et demie qui suit son apparition : le
    // temps que la mise en page se stabilise (diagramme redessiné, bandeau ajouté).
    // Ensuite, le lecteur reste maître du défilement.
    if (this.vue !== el) { this.vue = el; this.depuis = performance.now(); }
    const boite = el.closest('.hf-fenetre');
    // haut de la partie visible : sous la fiche repliée, fixée en haut de l'écran pendant une lecture (téléphone)
    const fiche = document.querySelector('.hf-root.avec-parcours .hf-fenetre.hf-panneau');
    const fr = fiche && getComputedStyle(fiche).position === 'fixed' ? fiche.getBoundingClientRect() : null;
    const hautVisible = fr && fr.top < innerHeight / 3 && !el.closest('.hf-panneau') ? fr.bottom : 0;
    if (performance.now() - this.depuis < 1500 && !boite && (r.bottom > bas - 8 || r.top < hautVisible)) {
      scrollBy({ top: r.top - Math.max(hautVisible + 8, Math.min(120, bas / 3)), behavior: 'auto' });
      r = el.getBoundingClientRect();
    }
    // commande dans le ruban des tuiles du téléphone (version 0.71.0) : le ruban
    // défile horizontalement jusqu'à elle, pendant le même délai
    const ruban = el.closest('.hf-ruban');
    if (performance.now() - this.depuis < 1500 && ruban && ruban.scrollWidth > ruban.clientWidth) {
      const c = ruban.getBoundingClientRect();
      if (r.left < c.left || r.right > c.right) { ruban.scrollLeft += r.left - c.left - Math.max(8, (c.width - r.width) / 2); r = el.getBoundingClientRect(); }
    }
    // commande dans une fenêtre ou dans la fiche qui défile (rubrique
    // « Croissance annuelle moyenne », version 0.56.0) : la fenêtre défile
    // jusqu'à elle, pendant le même délai
    if (performance.now() - this.depuis < 1500 && boite) {
      // sous l'en-tête collant de la fenêtre (titre de la fiche), s'il y en a un
      const c = boite.getBoundingClientRect(), tete = boite.querySelector(':scope > .tete');
      const haut = tete && getComputedStyle(tete).position === 'sticky' ? Math.min(tete.getBoundingClientRect().bottom, c.bottom - r.height) : c.top;
      if (r.bottom > c.bottom - 4 || r.top < haut) { boite.scrollTop += r.top - haut - Math.max(4, (c.bottom - haut - r.height) / 3); r = el.getBoundingClientRect(); }
    }
    const x = Math.round(r.left) - 5, y = Math.round(r.top) - 5, w = Math.round(r.width) + 10, h = Math.round(r.height) + 10;
    const cle = [x, y, w, h, bas].join();
    // même position de la commande : la pastille reste où elle est, sauf si la page a changé autour
    // d'elle (diagramme redessiné, bandeau ajouté) et qu'elle recouvre désormais une commande
    if (cle === this.cle) {
      this.images = (this.images || 0) + 1;
      if (this.images % 20 || !recouvreCommande(b.querySelector('.hf-fleche-texte'), el)) return;
    }
    this.cle = cle;
    b.style.display = 'block';
    b.style.transform = `translate(${x}px, ${y}px)`;
    b.style.width = w + 'px'; b.style.height = h + 'px';
    // flèche sous la commande, ou au-dessus s'il n'y a pas la place
    const haut = y + h + 54 > bas && y > PLACE;
    b.classList.toggle('haut', haut);
    const cx = x + w / 2;
    const base = Math.min(Math.max(cx, 56), innerWidth - 56) - cx;
    b.style.setProperty('--decalage', base + 'px');
    // version 0.80.0 (revue d'ergonomie, M6) : la pastille ne recouvre jamais une autre commande ; on essaie
    // l'autre côté, puis des décalages horizontaux croissants
    // essais : l'autre côté, des décalages horizontaux croissants, puis la pastille éloignée de la commande
    // (--ecart), toujours reliée à elle par sa pointe
    const essais = [];
    for (const e of [0, 28, 56]) {
      for (const d of [0, 48, -48, 96, -96, 144, -144, 200, -200]) essais.push([haut, d, e]);
      if (y > PLACE + e) for (const d of [0, 48, -48, 96, -96, 144, -144]) essais.push([!haut, d, e]);
    }
    for (const [cote, d, e] of essais) {
      b.classList.toggle('haut', cote);
      b.style.setProperty('--decalage', base + d + 'px');
      b.style.setProperty('--ecart', e + 'px');
      if (!recouvreCommande(b.querySelector('.hf-fleche-texte'), el)) return;
    }
    b.classList.toggle('haut', haut);
    b.style.setProperty('--decalage', base + 'px');
    b.style.setProperty('--ecart', '0px');
  }
  render() {
    return html`<div class="hf-repere" aria-hidden="true" ref=${el => { this.boite = el; }}>
      <span class="hf-halo"></span><span class="hf-fleche"><span class="hf-fleche-texte">À essayer</span></span>
    </div>`;
  }
}
