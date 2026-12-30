// Pyramide des âges (version 0.87) : hommes à gauche, femmes à droite, tranches d'âge au centre, les plus âgés en
// haut ; contour en pointillés de l'année de comparaison ; curseur des années et bouton de lecture qui les fait
// défiler. Le défilement ne part que sur demande et s'arrête à la dernière année ; ni le défilement ni le curseur
// en mouvement n'écrivent dans l'adresse : elle est mise à jour quand ils s'arrêtent.
import { Component } from 'preact';
import { html } from './html.js';
import { lireParHttp } from '../donnees.js';
import { donneesPyramide, messagePyramide, lecturePyramide, reperesPyramide, entier, MODES } from '../demographie.js';
import { gabarit } from '../donnees.js';
import { Figure } from './graphiques-contexte.js';
import { col } from '../export-tableau.js';

let promesse = null;
export const chargerDemographie = () => (promesse = promesse || lireParHttp()('demographie.json').catch(e => { promesse = null; throw e; }));
const PAS = 900; // une année, en millisecondes
const LIGNE = 26, HAUT = 24;

function dessin(d, L) {
  const etroit = L < 520, axe = etroit ? 82 : 116, marge = etroit ? 44 : 56;
  const c = L / 2, g = axe / 2, k = Math.max((L - axe) / 2 - marge, 20) / d.max;
  const n = d.tranches.length, H = HAUT + n * LIGNE + 4, rang = i => HAUT + (n - 1 - i) * LIGNE;
  const x = (sens, v) => c + sens * (g + v * k);
  const contour = (sens, valeurs) => 'M' + [...valeurs.keys()].reverse().map(i => `${x(sens, valeurs[i]).toFixed(1)} ${rang(i) - 1}V${rang(i) + LIGNE - 1}`).join('H').replace(/H(-?[\d.]+) (-?[\d.]+)V/g, 'H$1V');
  const libelle = t => (etroit ? t.replace(/ ans/, '').replace('Moins de', '<').replace(' ou plus', ' +') : t);
  const barres = (sens, valeurs, avant, classe, nom) => d.tranches.map((t, i) => {
    const v = valeurs[i];
    return html`<rect key=${classe + i} x=${Math.min(x(sens, 0), x(sens, v)).toFixed(1)} y=${rang(i) + 2} width=${Math.max(v * k, 0.5).toFixed(1)} height=${LIGNE - 6} rx="1" class=${classe}><title>${`${nom}, ${t.toLowerCase()} : ${entier(v)}${avant ? ` (${entier(avant[i])} en ${d.reference.annee})` : ''}`}</title></rect>`;
  });
  // valeurs par-dessus le contour, contre leur barre, dedans si elles y tiennent : au-delà du contour, elles se
  // liraient comme celles de l'année comparée ; un liseré les détache du pointillé
  const nombres = (sens, valeurs, avant, classe) => d.tranches.map((t, i) => {
    const v = valeurs[i], texte = entier(v), lt = 7 * texte.length + 12, dedans = v * k >= lt;
    // le pointillé passerait sur le nombre, au bout de la barre : il se range à son pied, côté des âges
    const pied = dedans && avant && avant[i] * k > v * k - lt && avant[i] * k < v * k + 2;
    return html`<text key=${'v' + classe + i} x=${(pied ? x(sens, 0) + sens * 5 : x(sens, v) + (dedans ? -sens : sens) * 5).toFixed(1)} y=${rang(i) + 16} class=${'g-petit g-halo' + (dedans ? ' g-sur-barre ' + classe : '')} text-anchor=${(sens < 0) === (dedans && !pied) ? 'start' : 'end'}>${texte}</text>`;
  });
  const traces = r => [contour(-1, r.h), contour(1, r.f)];
  const r = d.reference;
  return html`<svg class="hf-svg hf-pyramide-svg" width=${L} height=${H} viewBox=${`0 0 ${L} ${H}`} role="img" aria-labelledby="hf-pyramide-titre hf-pyramide-desc">
    <desc id="hf-pyramide-desc">${`Pyramide des âges, hommes à gauche, femmes à droite. ${d.tranches.map((t, i) => `${t} : ${entier(d.vue.h[i])} hommes, ${entier(d.vue.f[i])} femmes`).join(' ; ')}.`}</desc>
    <text x=${c - g} y="13" text-anchor="end" class="g-libelle g-gras g-texte-hommes">Hommes</text>
    <text x=${c + g} y="13" class="g-libelle g-gras g-texte-femmes">Femmes</text>
    ${barres(-1, d.vue.h, r && r.h, 'g-hommes', 'Hommes')}${barres(1, d.vue.f, r && r.f, 'g-femmes', 'Femmes')}
    ${r ? traces(r).flatMap((t, i) => [html`<path key=${'l' + i} d=${t} class="g-contour-lisere" />`, html`<path key=${'c' + i} d=${t} class="g-contour" />`]) : null}
    ${nombres(-1, d.vue.h, r && r.h, 'n-hommes')}${nombres(1, d.vue.f, r && r.f, 'n-femmes')}
    ${d.tranches.map((t, i) => html`<text key=${'t' + i} x=${c} y=${rang(i) + 16} class="g-libelle" text-anchor="middle">${libelle(t)}</text>`)}
  </svg>`;
}

export class Pyramide extends Component {
  constructor(props) { super(props); this.state = { donnees: null, erreur: null, annee: null, lecture: false }; }
  componentDidMount() { chargerDemographie().then(donnees => this.setState({ donnees }), e => this.setState({ erreur: e.message })); }
  componentWillUnmount() { clearInterval(this.minuteur); }
  // annee de l'état : année montrée par le défilement ou le curseur en mouvement, avant d'être écrite dans l'adresse
  vue() { const c = this.props.choix || {}; return donneesPyramide(this.state.donnees, this.state.annee != null ? { ...c, annee: this.state.annee } : c); }
  choisir(cle, valeur) {
    this.arreter(false);
    const c = { ...(this.props.choix || {}), [cle]: valeur };
    // une autre profession n'a ni les mêmes spécialités, ni les mêmes modes, ni les mêmes années
    if (cle === 'profession') { delete c.specialite; delete c.mode; delete c.annee; delete c.comparer; }
    this.props.onChoix(c);
  }
  arreter(garder = true) {
    clearInterval(this.minuteur); this.minuteur = null;
    const annee = this.state.annee;
    this.setState({ lecture: false, annee: null });
    if (garder && annee != null) this.props.onChoix({ ...(this.props.choix || {}), annee: String(annee) });
  }
  lire = () => {
    if (this.state.lecture) return this.arreter();
    const { annees, annee } = this.vue();
    // depuis la dernière année, le défilement repart de la première
    let i = annee === annees.at(-1) ? 0 : annees.indexOf(annee);
    this.setState({ lecture: true, annee: annees[i] });
    clearInterval(this.minuteur);
    this.minuteur = setInterval(() => { i++; this.setState({ annee: annees[i] }, () => { if (i >= annees.length - 1) this.arreter(); }); }, PAS);
  };
  render({ textes }, { donnees, erreur, lecture }) {
    if (erreur) return html`<p class="hf-graphique-note">Pyramide indisponible : ${erreur}</p>`;
    if (!donnees) return html`<p class="hf-graphique-note" aria-live="polite" data-chargement="">Chargement de la pyramide…</p>`;
    const d = this.vue(), r = d.reference, i = d.annees.indexOf(d.annee), plusieurs = d.annees.length > 1;
    const liste = (cle, libelle, valeur, options) => html`<label>${libelle} <select data-pyramide-choix=${cle} value=${valeur} onChange=${e => this.choisir(cle, e.target.value)}>${options.map(o => html`<option key=${o.id} value=${o.id}>${o.libelle}</option>`)}</select></label>`;
    const reglages = html`<div class="hf-carte-reglages" role="group" aria-label="Filtres de la pyramide">
      ${liste('profession', 'Profession', d.profession, d.professions)}
      ${d.specialites ? liste('specialite', 'Spécialité', d.specialite, d.specialites) : null}
      ${d.modes.length > 1 ? liste('mode', 'Mode d’exercice', d.mode, d.modes.map(m => ({ id: m, libelle: MODES[m] }))) : null}
      ${plusieurs ? liste('comparer', 'Comparer à', d.comparer == null ? 'aucune' : String(d.comparer), [{ id: 'aucune', libelle: 'aucune' }, ...d.annees.map(a => ({ id: String(a), libelle: String(a) }))]) : null}
    </div>`;
    const temps = plusieurs ? html`<div class="hf-pyramide-temps" role="group" aria-label="Année affichée">
      <button type="button" class="hf-puce" data-pyramide-lecture aria-pressed=${lecture ? 'true' : 'false'} onClick=${this.lire}><span aria-hidden="true">${lecture ? '❚❚' : '▶'}\u00a0</span>${lecture ? 'Pause' : 'Faire défiler les années'}</button>
      <input type="range" data-pyramide-annee min="0" max=${d.annees.length - 1} step="1" value=${i} aria-label="Année" aria-valuetext=${String(d.annee)}
        onInput=${e => { clearInterval(this.minuteur); this.setState({ lecture: false, annee: d.annees[+e.target.value] }); }} onChange=${() => this.arreter()} />
      <output class="hf-num" aria-hidden="true">${d.annee}</output>
    </div>` : null;
    const chiffres = html`<div class="hf-pyramide-chiffres">${reperesPyramide(d).map(x => html`<div key=${x.id} data-pyramide-chiffre=${x.id}><span class="chiffre-libelle">${x.libelle}</span> <strong class="hf-num">${x.valeur}</strong>${x.avant ? html` <span class="avant">(${x.avant})</span>` : null}${x.detail ? html`<span class="detail">${x.detail}</span>` : null}</div>`)}</div>`;
    const notes = [textes.note, plusieurs ? null : textes.une_annee, d.nonRenseigne ? gabarit(textes.non_renseigne, { part: d.nonRenseigne }) : null, ...d.ruptures].filter(Boolean).join(' ');
    const entetes = ['Tranche d’âge', `Hommes, ${d.annee}`, `Femmes, ${d.annee}`, ...(r ? [`Hommes, ${r.annee}`, `Femmes, ${r.annee}`] : [])];
    const ligne = (t, a, b) => [t, entier(a[0]), entier(a[1]), ...(b ? [entier(b[0]), entier(b[1])] : [])];
    const tableau = { entetes, lignes: [...d.tranches.map((t, j) => ligne(t, [d.vue.h[j], d.vue.f[j]], r && [r.h[j], r.f[j]])).reverse(), ligne('Ensemble', [d.vue.hommes, d.vue.femmes], r && [r.hommes, r.femmes])] };
    return html`<div class="hf-pyramide" data-pyramide=${d.profession} data-annee=${d.annee} data-a-valider=${textes.a_valider ? '' : null}>
      ${reglages}
      <${Figure} id="hf-pyramide" titre=${messagePyramide(d)} statut=${d.statut} lecture=${lecturePyramide(d, textes)} avant=${html`${chiffres}${temps}`} dessin=${L => dessin(d, L)} note=${notes} tableau=${tableau}
        donnees=${{ fichier: d.nom + ' ' + d.annee, contexte: `${d.nom}, ${MODES[d.mode].toLowerCase()}, ${d.annee}`, sources: [d.source], colonnes: [col('annee', 'Année'), col('tranche', 'Tranche d’âge'), col('hommes', 'Hommes', 'personnes'), col('femmes', 'Femmes', 'personnes')],
          lignes: [[d.annee, d.vue], ...(r ? [[r.annee, r]] : [])].flatMap(([a, x]) => [...d.tranches.map((t, j) => [a, t, x.h[j], x.f[j]]), [a, 'Ensemble', x.hommes, x.femmes]]) }} />
      ${textes.a_valider ? html`<p class="a-valider">Textes provisoires, en attente de validation.</p>` : null}
    </div>`;
  }
}
