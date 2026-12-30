// Fenêtre « i » du périmètre « Professions » : vues liées (version 0.78.0).
// Barre de filtres (profession, mode d'exercice, indicateur, période), carte
// départements ou régions sur un fond IGN embarqué (data/carte.json, lu à la
// demande), courbe France entière (et territoire choisi en surimpression),
// tableau années × modes. Cliquer un territoire filtre la courbe et le
// tableau ; « France entière » revient à l'ensemble. Accessible : chaque
// territoire porte son nom et sa valeur (info-bulle, focus au clavier,
// Entrée pour le choisir), la légende donne les bornes des classes, et des
// tableaux équivalents suivent la carte et la courbe.

import { Component, createRef } from 'preact';
import { textePublic } from '../texte-public.js';
import { html } from './html.js';
import { lireParHttp } from '../donnees.js';
import { couleursDesBlocs } from '../etablissements.js';
import { donneesCarte, messageCarte, formaterValeur, couleurMode, interpoler, arretsSequentiels, arretsDivergents, centreDuChemin, rayon, dateSituation, NIVEAUX, INDICATEURS, donneesEtablissements, messageEtablissements, INDICATEURS_ETAB, DETAILS_ETAB, COULEURS_ACTIVITES, graduationsRondes, formaterGraduation } from '../carte.js';

// cercles de repère de la légende quand les cercles sont partagés en camemberts : gris neutre (0.83)
const REPERE_NEUTRE = 'var(--muted)';
// territoires sans valeur : hachures (le gris clair est le centre du dégradé de la tendance)
const SANS = 'url(#hf-carte-sans)';
// rayon du plus grand cercle, en unités du fond de carte
const RMAX = { departements: 56, regions: 110 };
// centres des territoires, calculés une fois par chemin
const CENTRES = new Map();
const centre = d => { if (!CENTRES.has(d)) CENTRES.set(d, centreDuChemin(d)); return CENTRES.get(d); };
import { LIBELLES_STATUT } from '../statut.js';
import { Exporter } from './exporter.js';
import { col, points } from '../export-tableau.js';

// Données de la carte (valeurs de l'année ou de la période, parts des camemberts) et de sa courbe (version 0.98).
const donneesDeLaCarte = (d, titre, id) => () => {
  const parts = (d.territoires.find(t => t.parts) || {}).parts || [], libelle = d.uniteNombre && d.indicateur === 'nombre' ? 'Nombre d’établissements' : (INDICATEURS_ETAB[d.indicateur] && d.uniteNombre ? INDICATEURS_ETAB[d.indicateur] : INDICATEURS[d.indicateur]) || 'Valeur';
  const france = d.france != null && !(d.indicateur === 'tendance' && d.reference === 'france') ? [['FR', 'France entière', d.france, ...parts.map(() => null)]] : [];
  return { id: id + '-carte', fichier: `${d.libelle} ${d.fin}`, titre, contexte: `${d.libelle}${d.libelleMode ? ', ' + d.libelleMode.toLowerCase() : ''}, ${d.indicateur === 'tendance' ? `${d.dateDebut} au ${d.dateFin}` : d.dateFin}`, statut: d.statut, sources: [d.source], note: d.methode,
    colonnes: [col('code', 'Code'), col('territoire', d.niveau === 'departements' ? 'Département' : 'Région'), col('valeur', libelle, d.unite), ...parts.map(p => col(p.id, p.libelle || (d.libellesModes || {})[p.id] || p.id, d.unite))],
    lignes: [...d.tableauCarte.map(t => [t.code, t.nom, t.valeur, ...parts.map(p => { const x = (t.parts || []).find(q => q.id === p.id); return x ? x.valeur : null; })]), ...france] };
};

let promesse = null;
export const chargerCarte = () => (promesse = promesse || lireParHttp()('carte.json').catch(e => { promesse = null; throw e; }));


// Courbe France entière (et territoire choisi), en SVG simple, avec tableau équivalent dans la figure parente.
function DessinCourbe({ d, couleurs, largeur: L = 420 }) {
  // sous-ensembles (0.83) : une courbe par mode d'exercice ou par catégorie, sous la courbe noire de l'ensemble ;
  // avec un territoire choisi, ce sont les siens. Densité : l'ensemble de la France entière en pointillé, pour
  // comparaison ; nombres (nombresDuTerritoire, src/carte.js) : le territoire seul, en vrais nombres
  const c = d.courbe, sous = (c.sous || []).filter(s => s.points.length);
  const avecT = !!(c.territoire && c.territoire.points.length), ens = c.nomEnsemble || 'Ensemble';
  const seulT = avecT && !!c.nombresDuTerritoire;
  const series = seulT ? [] : [{ id: 'france', nom: sous.length ? (avecT ? `France entière (${ens.toLowerCase()})` : ens) : 'France entière', points: c.france }];
  if (avecT) series.push({ id: 'territoire', nom: sous.length ? ens : c.territoire.nom, points: c.territoire.points });
  series.push(...sous.map(s => ({ ...s, sous: true })));
  const tous = series.flatMap(s => s.points);
  if (!tous.length) return html`<p class="hf-graphique-note">Aucune valeur publiée pour cette période.</p>`;
  const val = (s, p) => p.valeur;
  const vs = series.flatMap(s => s.points.map(p => val(s, p)));
  // L : largeur réelle en pixels (Courbe la mesure), pour que les étiquettes gardent la taille du texte de légende
  const H = Math.round(Math.min(280, Math.max(170, L * 0.42))), dr = 18, h = 12, b = 24;
  // axe : graduations rondes qui englobent les données (depuis zéro pour les nombres d'établissements)
  // bornes communes à tous les territoires (Professionnels, 0.81) : le territoire choisi ne change pas l'axe
  const [bmin, bmax] = c.bornes || [Math.min(...vs), Math.max(...vs)];
  const graduations = graduationsRondes(d.courbeDepuisZero ? 0 : Math.min(bmin, ...vs), Math.max(bmax, ...vs), seulT);
  const min = graduations[0], max = graduations[graduations.length - 1], pasGrad = graduations[1] - graduations[0];
  // marge gauche à la mesure des étiquettes (« 300 000 ») : 7 pixels par signe à 12 px
  const g = Math.max(36, 14 + 7 * Math.max(...graduations.map(v => formaterGraduation(v, pasGrad).length)));
  const a0 = d.debut, a1 = d.fin;
  const x = a => g + (a1 === a0 ? (L - g - dr) / 2 : (a - a0) * (L - g - dr) / (a1 - a0));
  const y = v => h + (max - v) * (H - h - b) / (max - min);
  const pasA = Math.max(1, Math.ceil((a1 - a0) / 7));
  const annees = []; for (let a = a0; a <= a1; a += pasA) annees.push(a);
  const coulDe = s => (s.sous ? couleurs[s.id] || 'var(--muted)' : s.id === 'france' || sous.length ? 'var(--ink)' : couleurs.mode);
  const tirets = s => s.id === 'france' && avecT;
  // l'ensemble, plus épais que ses sous-ensembles, se distingue même d'une teinte foncée
  const epaisseur = s => (s.sous ? 1.8 : sous.length && !tirets(s) ? 3 : s.id === 'france' ? 2 : 2.5);
  const unite = (c.indicateur === 'effectif' ? (d.uniteNombre || 'personnes') : (d.uniteDensite || 'pour 100 000 habitants')) + (d.situation === 'fin_annee' ? ', en fin d’année' : ', au 1er janvier');
  return html`<div class="hf-carte-courbe">
    <svg viewBox=${`0 0 ${L} ${H}`} role="img" aria-label=${`Courbe ${c.indicateur === 'effectif' ? 'des effectifs' : 'de la densité'} (${unite}), ${series.map(s => s.nom).join(' et ')}, de ${d.debut} à ${d.fin}`}>
      ${graduations.map(v => html`<g key=${v}><line x1=${g} x2=${L - dr} y1=${y(v)} y2=${y(v)} class="grille" /><text x=${g - 6} y=${y(v) + 4} text-anchor="end">${formaterGraduation(v, pasGrad)}</text></g>`)}
      ${annees.map(a => html`<text key=${a} x=${x(a)} y=${H - 8} text-anchor="middle">${a}</text>`)}
      ${d.ruptures.filter(r => r.annee > d.debut && r.annee <= d.fin).map(r => html`<line key=${'r' + r.annee} class="rupture" x1=${x(r.annee - 0.5)} x2=${x(r.annee - 0.5)} y1=${h} y2=${H - b}><title>${r.texte}</title></line>
        <text key=${'t' + r.annee} class="rupture-libelle" x=${x(r.annee - 0.5) - 5} y=${h + 8} text-anchor="end">rupture</text>`)}
      ${series.map(s => html`<g key=${s.id} data-serie=${s.id}>
        <polyline fill="none" stroke=${coulDe(s)} stroke-width=${epaisseur(s)} stroke-dasharray=${tirets(s) ? '5 3' : ''} points=${s.points.map(p => `${x(p.annee)},${y(val(s, p))}`).join(' ')} />
        ${s.points.map(p => html`<circle key=${p.annee} cx=${x(p.annee)} cy=${y(val(s, p))} r="3" fill=${coulDe(s)}><title>${s.sous && avecT ? `${c.territoire.nom}, ${s.nom.toLowerCase()}` : s.nom}, ${dateSituation(p.annee, d.situation)} : ${formaterValeur(p.valeur, c.indicateur)}</title></circle>`)}
      </g>`)}
    </svg>
    <ul class="hf-carte-legende" aria-hidden="true">
      ${series.map(s => html`<li key=${s.id}><span class="hf-trait" style=${`border-top:2.5px ${tirets(s) ? 'dashed' : 'solid'} ${coulDe(s)}`}></span>${s.nom}</li>`)}
      <li class="hf-carte-unite">${unite}</li>
    </ul>
  </div>`;
}

// La courbe se dessine à la largeur de son conteneur (fenêtre « i » ou page des cartes, 0.83) : une unité du
// dessin vaut un pixel, les étiquettes de l'axe gardent la taille du texte de légende
class Courbe extends Component {
  constructor(props) { super(props); this.ref = createRef(); this.state = { largeur: 420 }; }
  componentDidMount() {
    const mesurer = () => { const l = this.ref.current && Math.round(this.ref.current.clientWidth); if (l && Math.abs(l - this.state.largeur) > 2) this.setState({ largeur: Math.max(260, l) }); };
    mesurer();
    if (typeof ResizeObserver !== 'undefined') { this.obs = new ResizeObserver(mesurer); this.obs.observe(this.ref.current); }
  }
  componentWillUnmount() { if (this.obs) this.obs.disconnect(); }
  render(props, { largeur }) { return html`<div class="hf-carte-courbe-cadre" ref=${this.ref}><${DessinCourbe} ...${props} largeur=${largeur} /></div>`; }
}

export class CarteProfessions extends Component {
  constructor(props) {
    super(props);
    this.state = { carte: null, erreur: null, choix: {}, survol: null };
  }
  componentDidMount() {
    chargerCarte().then(carte => this.setState({ carte }), e => this.setState({ erreur: e.message }));
  }
  // réglages : dans l'adresse quand le parent les tient (props choix et onChoix, 0.83), sinon dans le composant
  choisir(cle, valeur) {
    const maj = avant => {
      const choix = { ...avant, [cle]: valeur };
      if (cle === 'niveau' || cle === 'profession') choix.territoire = null;
      return choix;
    };
    if (this.props.onChoix) this.props.onChoix(maj(this.props.choix || {}));
    else this.setState(s => ({ choix: maj(s.choix) }));
  }

  render({ annee, sources, textes = {}, couleurs = {}, onChoix, choix: choixParent }, { carte, erreur, choix: choixPropre, survol }) {
    const choix = onChoix ? choixParent || {} : choixPropre;
    if (erreur) return html`<p class="hf-graphique-note">Carte indisponible : ${erreur}</p>`;
    if (!carte) return html`<p class="hf-graphique-note" aria-live="polite" data-chargement="">Chargement de la carte…</p>`;
    const d = donneesCarte(carte, choix, annee);
    const fond = carte.fond, chemins = fond[d.niveau];
    const parCode = Object.fromEntries(d.territoires.map(t => [t.code, t]));
    const base = couleurMode(d.mode, { salaires: couleurs.salaires || '#2b6e9e', revenus: couleurs.revenus || '#3a9b5c' });
    // dégradé continu borné aux centiles (densité, tendance) ; effectif : fond neutre et cercles proportionnels
    const cercles = d.echelle.type === 'cercles';
    // tendance : à droite, pas de courbe mais le tableau des évolutions, année par année (demande de l'auteur, 0.84)
    const tendance = d.indicateur === 'tendance';
    const arrets = d.echelle.type === 'divergent' ? arretsDivergents(couleurs.ecart) : arretsSequentiels(base);
    const couleurDe = t => (!t || t.valeur == null ? (cercles ? 'var(--bg2)' : SANS) : cercles ? 'var(--bg2)' : interpoler(arrets, t.position));
    const titre = t => `${t.nom} : ${formaterValeur(t.valeur, d.format)}${t.valeur != null && d.indicateur === 'densite' ? ' pour 100 000 habitants' : ''}${t.valeur != null && d.format === 'ecart' ? ' (écart à la France entière)' : ''}${t.valeur != null && t.parts ? ` (${texteParts(t.parts)})` : ''}`;
    // camemberts du mode « Ensemble » (0.83) : les couleurs des modes, comme sur la carte en mode seul
    const couleursModes = Object.fromEntries(d.modes.filter(m => m !== 'ensemble').map(m => [m, couleurMode(m, { salaires: couleurs.salaires || '#2b6e9e', revenus: couleurs.revenus || '#3a9b5c' })]));
    const s = survol && parCode[survol];
    const src = sources && sources[d.source];
    const idTitre = 'hf-carte-titre', idTableau = 'hf-carte-tableau';
    const choisirTerritoire = code => this.choisir('territoire', d.territoire === code ? null : code);
    const chemin = (code, dd, cle) => {
      const t = parCode[code];
      return html`<path key=${cle} d=${dd} fill=${couleurDe(t)} class=${(survol === code ? 'survol ' : '') + (d.territoire === code ? 'choisi' : '')} data-territoire=${code}
        tabindex="0" role="button" aria-pressed=${d.territoire === code ? 'true' : 'false'} aria-label=${t ? titre(t) : code}
        onClick=${() => choisirTerritoire(code)} onKeyDown=${e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choisirTerritoire(code); } }}
        onMouseEnter=${() => this.setState({ survol: code })} onMouseLeave=${() => this.setState({ survol: null })}
        onFocus=${() => this.setState({ survol: code })} onBlur=${() => this.setState({ survol: null })}><title>${t ? titre(t) : code}</title></path>`;
    };
    const anneesAvant = d.annees.filter(a => a < d.fin);
    const ruptures = d.ruptures.filter(r => r.annee == null || (r.annee > d.debut && r.annee <= d.fin));
    return html`<figure class="hf-graphique hf-carte" data-carte=${d.niveau} data-indicateur=${d.indicateur} aria-labelledby=${idTitre} data-zone-export="">
      <div class="hf-carte-reglages" role="group" aria-label="Filtres de la carte, de la courbe et du tableau">
        <label>Profession <select data-carte-choix="profession" value=${d.profession} onChange=${e => this.choisir('profession', e.target.value)}>
          ${carte.professions.map(p => html`<option key=${p.id} value=${p.id}>${p.libelle}</option>`)}</select></label>
        <label>Mode d’exercice <select data-carte-choix="mode" value=${d.mode} onChange=${e => this.choisir('mode', e.target.value)}>
          ${d.modes.map(x => html`<option key=${x} value=${x}>${d.libellesModes[x]}</option>`)}</select></label>
        <div class="hf-carte-niveaux" role="group" aria-label="Indicateur">
          ${Object.entries(INDICATEURS).map(([k, l]) => html`<button type="button" key=${k} class="hf-puce" data-carte-indicateur=${k} aria-pressed=${d.indicateur === k ? 'true' : 'false'} onClick=${() => this.choisir('indicateur', k)}>${l}</button>`)}
        </div>
        <label>Période <select data-carte-choix="debut" aria-label="Début de la période" value=${String(d.debut)} onChange=${e => this.choisir('debut', +e.target.value)}>
          ${(anneesAvant.length ? anneesAvant : [d.fin]).map(a => html`<option key=${a} value=${String(a)}>${dateSituation(a, d.situation, true)}</option>`)}</select>
          au <select data-carte-choix="fin" aria-label="Fin de la période" value=${String(d.fin)} onChange=${e => this.choisir('fin', +e.target.value)}>
          ${d.annees.filter(a => a > d.annees[0] || d.annees.length === 1).map(a => html`<option key=${a} value=${String(a)}>${dateSituation(a, d.situation, true)}</option>`)}</select></label>
        ${d.indicateur === 'tendance' ? html`<label class="hf-carte-reference"><input type="checkbox" data-carte-choix="reference" checked=${d.reference === 'france'} onChange=${e => this.choisir('reference', e.target.checked ? 'france' : 'absolue')} /> par rapport à l’évolution France entière</label>` : null}
      </div>
      <figcaption class="avec-export"><span class="hf-graphique-titre" id=${idTitre}>${messageCarte(d)}</span><${Exporter} t=${donneesDeLaCarte(d, messageCarte(d), 'professionnels')} image=${true} nom="Carte des professionnels" /></figcaption>
      <div class="hf-carte-vues">
        <div class="hf-carte-gauche">
          <div class="hf-carte-niveaux" role="group" aria-label="Découpage">
            ${Object.entries(NIVEAUX).map(([k, l]) => html`<button type="button" key=${k} class="hf-puce" data-carte-niveau=${k} aria-pressed=${d.niveau === k ? 'true' : 'false'} onClick=${() => this.choisir('niveau', k)}>${l}</button>`)}
          </div>
          <div class="hf-carte-dessin">
            <svg viewBox=${fond.cadre} role="group" aria-labelledby=${idTitre} aria-describedby=${idTableau} preserveAspectRatio="xMidYMid meet">
              <g class="hf-carte-territoires">${Object.entries(chemins).map(([code, t]) => chemin(code, t.d, code))}</g>
              ${d.niveau === 'departements' ? html`<g class="hf-carte-encart">
                <rect x=${fond.encart_cadre.split(' ')[0]} y=${fond.encart_cadre.split(' ')[1]} width=${fond.encart_cadre.split(' ')[2]} height=${fond.encart_cadre.split(' ')[3]} rx="6" aria-hidden="true" />
                ${Object.entries(fond.encart_paris).map(([code, t]) => html`<path key=${'encart-' + code} d=${t.d} fill=${couleurDe(parCode[code])} aria-hidden="true" class=${d.territoire === code ? 'choisi' : ''} onClick=${() => choisirTerritoire(code)}
                  onMouseEnter=${() => this.setState({ survol: code })} onMouseLeave=${() => this.setState({ survol: null })}><title>${parCode[code] ? titre(parCode[code]) : code}</title></path>`)}
              </g>` : null}
              ${cercles ? (() => {
                // surface proportionnelle à l'effectif ; Paris et la petite couronne dans l'encart agrandi
                const rmax = RMAX[d.niveau];
                const encart = d.niveau === 'departements' ? fond.encart_paris : {};
                const liste = d.territoires.filter(t => t.valeur > 0).map(t => ({ t, c: centre((encart[t.code] || chemins[t.code]).d), r: rayon(t.valeur, d.echelle.max, rmax) })).filter(x => x.c).sort((a, b) => b.r - a.r);
                return html`<g class="hf-carte-cercles" aria-hidden="true">${liste.map(x => html`<g key=${x.t.code} class=${(survol === x.t.code ? 'survol ' : '') + (d.territoire === x.t.code ? 'choisi' : '')}>
                  ${x.t.parts ? html`<${Secteurs} cx=${x.c.x} cy=${x.c.y} r=${x.r} parts=${x.t.parts} couleurs=${couleursModes} />` : null}
                  <circle cx=${x.c.x} cy=${x.c.y} r=${x.r} fill=${x.t.parts ? 'none' : base} /></g>`)}</g>`;
              })() : null}
              <defs><pattern id="hf-carte-sans" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#ffffff" /><line x1="0" y1="0" x2="0" y2="8" stroke="#8a8a8a" stroke-width="2.5" /></pattern></defs>
            </svg>
            <p class="hf-carte-survol hf-num" aria-hidden="true">${s ? titre(s) : tendance && d.territoire && parCode[d.territoire] ? titre(parCode[d.territoire]) : '\u00a0'}</p>
          </div>
          ${cercles ? html`<div class="hf-carte-legende hf-carte-legende-cercles" role="img" aria-label=${`Légende : cercles de surface proportionnelle à l’effectif (${d.echelle.reperes.map(v => formaterValeur(v, 'effectif')).join(', ')} personnes)${d.territoires.some(t => t.parts) ? `, partagés entre ${Object.keys(couleursModes).map(m => d.libellesModes[m].toLowerCase()).join(' et ')}` : ''}`}>
              ${(() => {
                // même échelle que la carte : largeur du fond, cercles de repère côte à côte
                const [, , lf] = fond.cadre.split(' ').map(Number), rmax = RMAX[d.niveau];
                const rs = d.echelle.reperes.map(v => rayon(v, d.echelle.max, rmax)), h = 2 * Math.max(...rs) + 50;
                let x = 4;
                return html`<svg viewBox=${`0 0 ${lf} ${h}`} width="100%" aria-hidden="true">${d.echelle.reperes.map((v, i) => { const r = rs[i], cx = x + r; x += 2 * r + 170; return html`<g key=${v}><circle cx=${cx} cy=${h - 4 - r} r=${r} fill=${d.territoires.some(t => t.parts) ? REPERE_NEUTRE : base} /><text x=${cx + r + 8} y=${h - 4 - r + 10} text-anchor="start">${formaterValeur(v, 'effectif')}</text></g>`; })}</svg>`;
              })()}
              <span class="hf-carte-unite">personnes (surface du cercle proportionnelle à l’effectif)</span>
              ${d.territoires.some(t => t.parts) ? html`<${LegendeParts} parts=${Object.entries(couleursModes).map(([id, couleur]) => ({ id, libelle: d.libellesModes[id], couleur }))} />` : null}
            </div>`
          : html`<div class="hf-carte-legende hf-carte-legende-continue" data-echelle=${d.echelle.type} role="img"
              aria-label=${`Légende : ${d.unite}, dégradé continu de ${d.echelle.graduations[0].texte} à ${d.echelle.graduations[2].texte} ; au-delà, la couleur sature`}>
              <span class="hf-carte-barre" aria-hidden="true" style=${`background:linear-gradient(to right, ${arrets.join(', ')})`}></span>
              <span class="hf-carte-graduations hf-num" aria-hidden="true">${d.echelle.graduations.map((g, i) => html`<span key=${i}>${i === 0 ? '≤ ' : i === 2 ? '≥ ' : ''}${g.texte}</span>`)}</span>
              ${d.sansDonnee.length ? html`<span class="hf-carte-sans" aria-hidden="true"><svg width="14" height="10"><rect width="14" height="10" fill=${SANS} stroke="var(--line)" /></svg> non publié</span>` : null}
            </div>`}
          ${!cercles ? html`<p class="hf-graphique-note">${textes.bornes || ''}</p>` : null}
          ${d.indicateur === 'tendance' && textes.tendance ? html`<p class="hf-graphique-note">${textes.tendance}</p>` : null}
          ${d.niveau === 'departements' ? html`<p class="hf-graphique-note">${textes.encart || ''}</p>` : null}
        </div>
        <div class="hf-carte-droite" data-zone-export="">
          <div class="hf-carte-territoire">
            <strong>${d.nomTerritoire}</strong>
            <${Exporter} image=${true} nom=${`${d.libelle}, ${d.nomTerritoire}`} t=${() => (tendance ? { id: 'professionnels-evolution', contexte: d.libelle, fichier: `${d.libelle} ${d.nomTerritoire}`, titre: `${d.libelle}, ${d.nomTerritoire} : densité et son évolution`, statut: 'calcule', sources: [d.source], colonnes: [col('annee', 'Année'), col('densite', 'Densité', 'pour 100 000 habitants'), col('annuelle', 'Évolution sur un an', '%'), col('cumulee', `Évolution cumulée depuis ${d.debut}`, '%')], lignes: d.evolutions.lignes.map(l => [l.annee, l.brut, ...l.bruts.map(points)]) }
              : { id: 'professionnels', contexte: d.libelle, fichier: `${d.libelle} ${d.nomTerritoire}`, titre: `${d.libelle}, ${d.nomTerritoire} : ${d.tableau.indicateur === 'effectif' ? 'effectifs' : 'densité'} par mode d’exercice`, statut: d.statut, sources: [d.source], note: d.methode, colonnes: [col('annee', 'Année'), ...d.tableau.modes.map(m => col(m.id, m.libelle, d.tableau.indicateur === 'effectif' ? 'personnes' : 'pour 100 000 habitants'))], lignes: d.tableau.lignes.map(l => [l.annee, ...l.bruts]) })} />
            ${d.territoire ? html`<button type="button" class="hf-puce" data-carte-france onClick=${() => this.choisir('territoire', null)}>France entière</button>` : html`<span class="hf-graphique-note">${(tendance ? textes.choisir_tendance : textes.choisir) || ''}</span>`}
          </div>
          ${tendance ? html`<table class="hf-reperes-table hf-carte-table hf-carte-modes" data-carte-evolutions>
            <caption>${d.libelle}, ${d.nomTerritoire} : densité pour 100 000 habitants (${d.libelleMode.toLowerCase()}) et son évolution</caption>
            <thead><tr><th scope="col">${d.situation === 'fin_annee' ? 'Situation' : 'Au'}</th><th scope="col">Densité</th><th scope="col">Sur un an</th><th scope="col">Cumulée depuis ${d.debut}</th></tr></thead>
            <tbody>${d.evolutions.lignes.map(l => html`<tr key=${l.annee}><th scope="row">${l.date}</th><td class="hf-num">${l.densite}</td><td class="hf-num">${l.annuelle}</td><td class="hf-num">${l.cumulee}</td></tr>`)}</tbody>
            <tfoot><tr class="annee-vue"><th scope="row" colspan="2">Évolution annuelle moyenne</th><td class="hf-num" colspan="2">${d.evolutions.moyenne}</td></tr></tfoot>
          </table>
          <p class="hf-graphique-note"><span class="hf-statut calcule">Calculé</span> Évolutions calculées sur les densités publiées, arrondies à une décimale.</p>` : html`<${Courbe} d=${d} couleurs=${{ mode: base, ...couleursModes }} />
          <table class="hf-reperes-table hf-carte-table hf-carte-modes">
            <caption>${d.libelle}, ${d.nomTerritoire} : ${d.tableau.indicateur === 'effectif' ? 'effectifs' : 'densité pour 100 000 habitants'} par mode d’exercice</caption>
            <thead><tr><th scope="col">${d.situation === 'fin_annee' ? 'Situation' : 'Au'}</th>${d.tableau.modes.map(m => html`<th scope="col" key=${m.id}>${m.libelle}</th>`)}</tr></thead>
            <tbody>${d.tableau.lignes.map(l => html`<tr key=${l.annee}><th scope="row">${l.date}</th>${l.valeurs.map((v, i) => html`<td class="hf-num" key=${i}>${v}</td>`)}</tr>`)}</tbody>
          </table>`}
        </div>
      </div>
      ${ruptures.length ? html`<ul class="hf-graphique-note hf-carte-ruptures">${ruptures.map((r, i) => html`<li key=${i}>${r.texte}</li>`)}</ul>` : null}
      <details class="hf-carte-details">
        <summary>Tableau des valeurs de la carte (${NIVEAUX[d.niveau].toLowerCase()})</summary>
        <table class="hf-reperes-table hf-carte-table" id=${idTableau}>
          <caption>${d.libelle}, ${d.libelleMode.toLowerCase()}, ${d.indicateur === 'tendance' ? `du ${dateSituation(d.debut, d.situation)} au ${dateSituation(d.fin, d.situation)}` : d.dateFin} : ${d.unite}, par ordre décroissant</caption>
          <thead><tr><th scope="col">${d.niveau === 'departements' ? 'Département' : 'Région'}</th><th scope="col">${INDICATEURS[d.indicateur]}</th></tr></thead>
          <tbody>
            ${d.tableauCarte.map(t => html`<tr key=${t.code}><th scope="row">${t.nom}</th><td class="hf-num">${formaterValeur(t.valeur, d.format)}</td></tr>`)}
            ${d.france != null && !(d.indicateur === 'tendance' && d.reference === 'france') ? html`<tr class="annee-vue"><th scope="row">France entière</th><td class="hf-num">${formaterValeur(d.france, d.indicateur)}</td></tr>` : null}
          </tbody>
        </table>
      </details>
      <p class="hf-graphique-note">
        <span class=${'hf-statut ' + (d.statut || '')}>${LIBELLES_STATUT[d.statut] || d.statut}</span>
        ${d.methode ? ' ' + textePublic(d.methode) : ''} Source : ${src ? src.libelle : d.source}. ${textes.lecture || ''}</p>
      ${textes.mise_en_garde ? html`<p class="hf-graphique-note hf-mise-en-garde">${textes.mise_en_garde}</p>` : null}
    </figure>`;
  }
}

// Fenêtre « i » du périmètre « Établissements » (version 0.78.0, lot 2) : mêmes vues liées que
// « Professionnels ». Filtres (catégorie, indicateur, période), carte des départements ou des
// régions en cercles proportionnels colorés par catégorie (« Tous » : secteurs des trois statuts),
// ou en aplat pour 100 000 habitants ; courbe France entière et territoire choisi ; tableau
// catégories × années.
function Secteurs({ cx, cy, r, parts, couleurs }) {
  const total = parts.reduce((t, p) => t + (p.valeur || 0), 0);
  if (!total) return null;
  let a0 = -Math.PI / 2;
  return parts.filter(p => p.valeur > 0).map(p => {
    const a1 = a0 + 2 * Math.PI * p.valeur / total;
    const [x0, y0, x1, y1] = [cx + r * Math.cos(a0), cy + r * Math.sin(a0), cx + r * Math.cos(a1), cy + r * Math.sin(a1)];
    const d = p.valeur === total ? null : `M${cx},${cy} L${x0},${y0} A${r},${r} 0 ${a1 - a0 > Math.PI ? 1 : 0} 1 ${x1},${y1} Z`;
    a0 = a1;
    return d ? html`<path key=${p.id} d=${d} fill=${couleurs[p.id]} />` : html`<circle key=${p.id} class="part" cx=${cx} cy=${cy} r=${r} fill=${couleurs[p.id]} />`;
  });
}

// Légende des parts d'un camembert (établissements par statut, professionnels par mode d'exercice).
const LegendeParts = ({ parts }) => html`<ul class="hf-carte-statuts" aria-hidden="true">${parts.map(p => html`<li key=${p.id}><span class="hf-pastille-couleur" style=${`background:${p.couleur}`}></span>${p.libelle}</li>`)}</ul>`;
// Valeurs des parts, pour l'info-bulle et le nom accessible : « libéral ou mixte 1 234, soit 45 % ; salarié … »
export const texteParts = parts => {
  const total = parts.reduce((t, p) => t + (p.valeur || 0), 0);
  // « Libéral ou mixte » → « libéral ou mixte » ; les sigles (MCO, SMR) restent en capitales
  const minusc = x => (/^.[a-zà-ÿ]/.test(x) ? x.charAt(0).toLowerCase() + x.slice(1) : x);
  return parts.map(p => `${minusc(p.libelle)} ${formaterValeur(p.valeur, 'effectif')}${total && p.valeur != null ? `, soit ${Math.round(100 * p.valeur / total)}\u00a0%` : ''}`).join(' ; ');
};

export class CarteEtablissements extends Component {
  constructor(props) {
    super(props);
    this.state = { carte: null, erreur: null, choix: {}, survol: null };
  }
  componentDidMount() {
    chargerCarte().then(carte => this.setState({ carte }), e => this.setState({ erreur: e.message }));
  }
  // réglages : dans l'adresse quand le parent les tient (props choix et onChoix, 0.83), sinon dans le composant
  choisir(cle, valeur) {
    const maj = avant => {
      const choix = { ...avant, [cle]: valeur };
      if (cle === 'niveau') choix.territoire = null;
      // ancien filtre « Statut juridique » (adresses de la 0.83) : la liste des types le remplace
      if (cle === 'categorie') choix.statut = null;
      return choix;
    };
    if (this.props.onChoix) this.props.onChoix(maj(this.props.choix || {}));
    else this.setState(s => ({ choix: maj(s.choix) }));
  }

  render({ annee, sources, textes = {}, couleurs = {}, onChoix, choix: choixParent }, { carte, erreur, choix: choixPropre, survol }) {
    const choix = onChoix ? choixParent || {} : choixPropre;
    if (erreur) return html`<p class="hf-graphique-note">Carte indisponible : ${erreur}</p>`;
    if (!carte) return html`<p class="hf-graphique-note" aria-live="polite" data-chargement="">Chargement de la carte…</p>`;
    if (!carte.etablissements) return null;
    const d = donneesEtablissements(carte, choix, annee);
    const fond = carte.fond, chemins = fond[d.niveau];
    const parCode = Object.fromEntries(d.territoires.map(t => [t.code, t]));
    // la teinte hospitalière du diagramme ; parts des camemberts et courbes (0.83) : sous-types en deux ou trois
    // intensités bien séparées, lisibles en niveaux de gris, dans l'ordre de la liste (0.84) ; activités en quatre teintes
    const teinte = couleurs.agg_es_pub || '#2b6e9e', couleurBase = teinte;
    const blocs = couleursDesBlocs(teinte), intensites = d.sousEnsembles.length === 2 ? [blocs.agg_es_pub, blocs.agg_es_priv] : [blocs.agg_es_pub, blocs.agg_espic, blocs.agg_es_priv];
    const couleursParts = d.detailEffectif === 'type' ? Object.fromEntries(d.sousEnsembles.map((x, i) => [x.id, intensites[i]])) : COULEURS_ACTIVITES;
    const avecParts = d.territoires.some(t => t.parts);
    const cercles = d.echelle.type === 'cercles';
    const arrets = arretsSequentiels(couleurBase);
    const couleurDe = t => (cercles ? 'var(--bg2)' : !t || t.valeur == null ? SANS : interpoler(arrets, t.position));
    const titre = t => (t.valeur == null ? `${t.nom} : non publié`
      : d.indicateur === 'nombre' ? `${t.nom} : ${formaterValeur(t.valeur, 'effectif')} établissement${t.valeur > 1 ? 's' : ''}`
      : `${t.nom} : ${formaterValeur(t.valeur, d.format)} ${d.indicateur === 'densite' ? 'lits et places pour 1 000 habitants' : 'lits et places'} (${formaterValeur(t.lits, 'effectif')} lits, ${formaterValeur(t.places, 'effectif')} places)`)
      + (t.valeur != null && t.parts ? ` ; ${texteParts(t.parts)}` : '');
    const s = survol && parCode[survol];
    const src = sources && sources[d.source];
    const idTitre = 'hf-etab-titre', idTableau = 'hf-etab-tableau';
    const choisirTerritoire = code => this.choisir('territoire', d.territoire === code ? null : code);
    const chemin = (code, dd) => {
      const t = parCode[code];
      return html`<path key=${code} d=${dd} fill=${couleurDe(t)} class=${(survol === code ? 'survol ' : '') + (d.territoire === code ? 'choisi' : '')} data-territoire=${code}
        tabindex="0" role="button" aria-pressed=${d.territoire === code ? 'true' : 'false'} aria-label=${t ? titre(t) : code}
        onClick=${() => choisirTerritoire(code)} onKeyDown=${e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); choisirTerritoire(code); } }}
        onMouseEnter=${() => this.setState({ survol: code })} onMouseLeave=${() => this.setState({ survol: null })}
        onFocus=${() => this.setState({ survol: code })} onBlur=${() => this.setState({ survol: null })}><title>${t ? titre(t) : code}</title></path>`;
    };
    const anneesAvant = d.annees.filter(a => a < d.fin);
    const rmax = RMAX[d.niveau] * 0.8;
    return html`<figure class="hf-graphique hf-carte hf-carte-etab" data-carte=${d.niveau} data-indicateur=${d.indicateur === 'nombre' ? 'effectif' : 'densite'} aria-labelledby=${idTitre} data-zone-export="">
      <div class="hf-carte-reglages" role="group" aria-label="Filtres de la carte, de la courbe et du tableau">
        <label>Type d’établissement <select data-etab-choix="categorie" value=${d.categorie} onChange=${e => this.choisir('categorie', e.target.value)}>
          ${d.types.filter(k => !k.bloc).map(k => html`<option key=${k.id} value=${k.id}>${'\u00a0'.repeat(4 * Math.max(0, k.niveau - 1))}${k.liste || k.libelle}</option>`)}
          <optgroup label="Bloc du diagramme">${d.types.filter(k => k.bloc).map(k => html`<option key=${k.id} value=${k.id}>${k.libelle}</option>`)}</optgroup></select></label>
        <div class="hf-carte-niveaux" role="group" aria-label="Indicateur">
          ${Object.entries(INDICATEURS_ETAB).map(([k, l]) => html`<button type="button" key=${k} class="hf-puce" data-etab-indicateur=${k} aria-pressed=${d.indicateur === k ? 'true' : 'false'} onClick=${() => this.choisir('indicateur', k)}>${l}</button>`)}
        </div>
        <div class="hf-carte-reglages-groupe">
        ${d.indicateur !== 'nombre' && d.activites.length ? html`<label>Activité <select data-etab-choix="activite" value=${d.activite} onChange=${e => this.choisir('activite', e.target.value)}>
          <option value="toutes">Toutes</option>${d.activites.map(a => html`<option key=${a.id} value=${a.id}>${a.libelle}</option>`)}</select></label>` : null}
        ${d.indicateur !== 'nombre' && d.activites.length ? html`<label title=${d.detailLibre ? '' : d.detailEffectif ? 'Un seul détail possible avec les réglages choisis' : 'Type et activité choisis : pas de détail'}>Détailler par
          <select data-etab-choix="detail" value=${d.detailEffectif || 'aucun'} disabled=${!d.detailLibre} onChange=${e => this.choisir('detail', e.target.value)}>
          ${Object.entries(DETAILS_ETAB).map(([k, l]) => html`<option key=${k} value=${k}>${l}</option>`)}${d.detailEffectif ? null : html`<option value="aucun">Aucun détail</option>`}</select></label>` : null}
        <label>Période <select data-etab-choix="debut" aria-label="Début de la période" value=${String(d.debut)} onChange=${e => this.choisir('debut', +e.target.value)}>
          ${(anneesAvant.length ? anneesAvant : [d.fin]).map(a => html`<option key=${a} value=${String(a)}>${dateSituation(a, d.situation, true)}</option>`)}</select>
          à <select data-etab-choix="fin" aria-label="Fin de la période" value=${String(d.fin)} onChange=${e => this.choisir('fin', +e.target.value)}>
          ${d.annees.filter(a => a > d.annees[0] || d.annees.length === 1).map(a => html`<option key=${a} value=${String(a)}>${dateSituation(a, d.situation, true)}</option>`)}</select></label>
        </div>
      </div>
      <figcaption class="avec-export"><span class="hf-graphique-titre" id=${idTitre}>${messageEtablissements(d)}</span><${Exporter} t=${donneesDeLaCarte(d, messageEtablissements(d), 'etablissements')} image=${true} nom="Carte des établissements" /></figcaption>
      <div class="hf-carte-vues">
        <div class="hf-carte-gauche">
          <div class="hf-carte-niveaux" role="group" aria-label="Découpage">
            ${Object.entries(NIVEAUX).map(([k, l]) => html`<button type="button" key=${k} class="hf-puce" data-etab-niveau=${k} aria-pressed=${d.niveau === k ? 'true' : 'false'} onClick=${() => this.choisir('niveau', k)}>${l}</button>`)}
          </div>
          <div class="hf-carte-dessin">
            <svg viewBox=${fond.cadre} role="group" aria-labelledby=${idTitre} aria-describedby=${idTableau} preserveAspectRatio="xMidYMid meet">
              <g class="hf-carte-territoires">${Object.entries(chemins).map(([code, t]) => chemin(code, t.d))}</g>
              ${d.niveau === 'departements' ? html`<g class="hf-carte-encart">
                <rect x=${fond.encart_cadre.split(' ')[0]} y=${fond.encart_cadre.split(' ')[1]} width=${fond.encart_cadre.split(' ')[2]} height=${fond.encart_cadre.split(' ')[3]} rx="6" aria-hidden="true" />
                ${Object.entries(fond.encart_paris).map(([code, t]) => html`<path key=${'encart-' + code} d=${t.d} fill=${couleurDe(parCode[code])} aria-hidden="true" class=${d.territoire === code ? 'choisi' : ''} onClick=${() => choisirTerritoire(code)}
                  onMouseEnter=${() => this.setState({ survol: code })} onMouseLeave=${() => this.setState({ survol: null })}><title>${parCode[code] ? titre(parCode[code]) : code}</title></path>`)}
              </g>` : null}
              ${cercles ? (() => {
                const encart = d.niveau === 'departements' ? fond.encart_paris : {};
                const liste = d.territoires.filter(t => t.valeur > 0).map(t => ({ t, c: centre((encart[t.code] || chemins[t.code]).d), r: rayon(t.valeur, d.echelle.max, rmax) })).filter(x => x.c).sort((a, b) => b.r - a.r);
                return html`<g class="hf-carte-cercles" aria-hidden="true">${liste.map(x => html`<g key=${x.t.code} class=${(survol === x.t.code ? 'survol ' : '') + (d.territoire === x.t.code ? 'choisi' : '')}>
                  ${x.t.parts ? html`<${Secteurs} cx=${x.c.x} cy=${x.c.y} r=${x.r} parts=${x.t.parts} couleurs=${couleursParts} />` : null}
                  <circle cx=${x.c.x} cy=${x.c.y} r=${x.r} fill=${x.t.parts ? 'none' : couleurBase} /></g>`)}</g>`;
              })() : null}
              <defs><pattern id="hf-carte-sans" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#ffffff" /><line x1="0" y1="0" x2="0" y2="8" stroke="#8a8a8a" stroke-width="2.5" /></pattern></defs>
            </svg>
            <p class="hf-carte-survol hf-num" aria-hidden="true">${s ? titre(s) : '\u00a0'}</p>
          </div>
          ${cercles ? html`<div class="hf-carte-legende hf-carte-legende-cercles" role="img" aria-label=${`Légende : cercles de surface proportionnelle au nombre ${d.indicateur === 'nombre' ? 'd’établissements' : 'de lits et places'} (${d.echelle.reperes.join(', ')})${avecParts ? `, partagés ${d.detailEffectif === 'activite' ? 'par activité' : `par type : ${d.sousEnsembles.map(x => x.long).join(', ')}`}` : ''}`}>
              ${(() => {
                const [, , lf] = fond.cadre.split(' ').map(Number);
                const rs = d.echelle.reperes.map(v => rayon(v, d.echelle.max, rmax)), h = 2 * Math.max(...rs) + 50;
                let x = 4;
                return html`<svg viewBox=${`0 0 ${lf} ${h}`} width="100%" aria-hidden="true">${d.echelle.reperes.map((v, i) => { const r = rs[i], cx = x + r; x += 2 * r + 170; return html`<g key=${v}><circle cx=${cx} cy=${h - 4 - r} r=${r} fill=${avecParts ? REPERE_NEUTRE : couleurBase} /><text x=${cx + r + 8} y=${h - 4 - r + 10} text-anchor="start">${formaterValeur(v, 'effectif')}</text></g>`; })}</svg>`;
              })()}
              <span class="hf-carte-unite">${d.indicateur === 'nombre' ? 'établissements' : `lits et places, ${d.libelleActivite}`} (surface du cercle proportionnelle au nombre)</span>
              ${avecParts ? html`<${LegendeParts} parts=${d.sousEnsembles.map(x => ({ id: x.id, libelle: x.long, couleur: couleursParts[x.id] }))} />` : null}
            </div>`
          : html`<div class="hf-carte-legende hf-carte-legende-continue" data-echelle="sequentiel" role="img"
              aria-label=${`Légende : ${d.unite}, dégradé continu de ${d.echelle.graduations[0].texte} à ${d.echelle.graduations[2].texte} ; au-delà, la couleur sature`}>
              <span class="hf-carte-barre" aria-hidden="true" style=${`background:linear-gradient(to right, ${arrets.join(', ')})`}></span>
              <span class="hf-carte-graduations hf-num" aria-hidden="true">${d.echelle.graduations.map((g, i) => html`<span key=${i}>${i === 0 ? '≤ ' : i === 2 ? '≥ ' : ''}${g.texte}</span>`)}</span>
            </div>`}
          ${!cercles ? html`<p class="hf-graphique-note">${textes.bornes || ''}</p>` : null}
          ${textes.categories ? html`<p class="hf-graphique-note" data-etab-categories>${textes.categories}</p>` : null}
          ${d.indicateur !== 'nombre' && textes.capacites ? html`<p class="hf-graphique-note" data-etab-capacites>${textes.capacites}</p>` : null}
          ${d.niveau === 'departements' ? html`<p class="hf-graphique-note">${textes.encart || ''}</p>` : null}
        </div>
        <div class="hf-carte-droite" data-zone-export="">
          <div class="hf-carte-territoire">
            <strong>${d.nomTerritoire}</strong>
            <${Exporter} image=${true} nom=${d.nomTerritoire} t=${() => ({ id: 'etablissements', contexte: `${d.libelle}${d.libelleActivite && d.indicateur !== 'nombre' ? ', ' + d.libelleActivite : ''}`, fichier: `${d.libelle} ${d.nomTerritoire}`, titre: `${d.libelle}, ${d.nomTerritoire} : ${d.unite}, en fin d’année`, statut: d.statut, sources: [d.source], note: d.methode, colonnes: [col('type', d.tableau.detail === 'activite' ? 'Activité' : 'Type'), ...d.tableau.annees.map(x => col(String(x.annee), String(x.annee), d.unite))], lignes: d.tableau.lignes.map(l => [l.libelle, ...l.bruts]) })} />
            ${d.territoire ? html`<button type="button" class="hf-puce" data-carte-france onClick=${() => this.choisir('territoire', null)}>France entière</button>` : html`<span class="hf-graphique-note">${textes.choisir || ''}</span>`}
          </div>
          <${Courbe} d=${d} couleurs=${{ mode: couleurBase, ...couleursParts }} />
          <div class="hf-carte-tableau-defile">
          <table class="hf-reperes-table hf-carte-table hf-carte-modes hf-etab-table">
            <caption>${d.nomTerritoire} : ${d.indicateur === 'nombre' ? 'nombre d’établissements' : d.indicateur === 'capacites' ? `lits et places (${d.libelleActivite})` : `lits et places pour 1 000 habitants (${d.libelleActivite})`} par ${d.tableau.detail === 'activite' ? 'activité' : 'type'}, en fin d’année</caption>
            <thead><tr><th scope="col">${d.tableau.detail === 'activite' ? 'Activité' : 'Type'}</th>${d.tableau.annees.map(a => html`<th scope="col" key=${a.annee}>${a.annee}</th>`)}</tr></thead>
            <tbody>${d.tableau.lignes.map(l => html`<tr key=${l.id} class=${'niveau-' + l.niveau + (l.id === d.categorie ? ' annee-vue' : '')}><th scope="row" title=${l.court ? l.libelle : null}>${l.court ? html`<span aria-hidden="true">${l.court}</span><span class="hf-invisible">${l.libelle}</span>` : l.libelle}</th>${l.valeurs.map((v, i) => html`<td class="hf-num" key=${i}>${v}</td>`)}</tr>`)}</tbody>
          </table>
          </div>
        </div>
      </div>
      <details class="hf-carte-details">
        <summary>Tableau des valeurs de la carte (${NIVEAUX[d.niveau].toLowerCase()})</summary>
        <table class="hf-reperes-table hf-carte-table" id=${idTableau}>
          <caption>${d.libelle}, ${d.dateFin} : ${d.unite}, par ordre décroissant</caption>
          <thead><tr><th scope="col">${d.niveau === 'departements' ? 'Département' : 'Région'}</th><th scope="col">${INDICATEURS_ETAB[d.indicateur]}</th></tr></thead>
          <tbody>
            ${d.tableauCarte.map(t => html`<tr key=${t.code}><th scope="row">${t.nom}</th><td class="hf-num">${formaterValeur(t.valeur, d.format)}</td></tr>`)}
            ${d.france != null ? html`<tr class="annee-vue"><th scope="row">France entière</th><td class="hf-num">${formaterValeur(d.france, d.format)}</td></tr>` : null}
          </tbody>
        </table>
      </details>
      <p class="hf-graphique-note">
        <span class=${'hf-statut ' + (d.statut || '')}>${LIBELLES_STATUT[d.statut] || d.statut}</span>
        ${d.methode ? ' ' + textePublic(d.methode) : ''} Source : ${src ? src.libelle : d.source}. ${textes.lecture || ''}</p>
      ${textes.mise_en_garde ? html`<p class="hf-graphique-note hf-mise-en-garde">${textes.mise_en_garde}</p>` : null}
    </figure>`;
  }
}
