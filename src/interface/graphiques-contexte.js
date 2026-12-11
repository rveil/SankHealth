// Graphiques des fenêtres « i » du bandeau (lot 6, version 0.47.0) : schéma
// d'emboîtement de la CSBM, de l'ONDAM et de la DCSi ; financement de la CSBM ;
// dépenses publiques par fonction ; DCSi par pays ; primes et reste à charge
// par décile ; solde des échanges de produits de santé ; rapprochement de la
// cartographie des pathologies.
//
// Chaque graphique est une figure : SVG titré et décrit (role="img"), légende
// en texte et tableau des données dépliable (« Voir les données »), pour les
// lecteurs d'écran et la vérification. Le SVG est dessiné à la largeur mesurée
// de la fenêtre (unités du viewBox = pixels) : les textes gardent leur taille,
// du grand écran au téléphone. Les données viennent de src/contexte.js.

import { Component } from 'preact';
import { html } from './html.js';
import { fmt, pctEcart } from '../format.js';
import { LIBELLES_STATUT } from '../statut.js';
import { points, solde, squarifier } from '../contexte.js';

const nb = (v, d = 1) => v.toFixed(d).replace('.', ',');
const pastille = statut => statut ? html`<span class=${'hf-statut ' + statut}>${LIBELLES_STATUT[statut]}</span>` : null;
const ESPACE = ' ';
const LARGEUR_MIN = 280;

// Cadre mesuré : dessine le SVG à la largeur disponible, redessiné quand elle change.
class Mesure extends Component {
  constructor() { super(); this.state = { l: 0 }; }
  componentDidMount() {
    this.maj = () => {
      const l = this.el ? Math.round(this.el.clientWidth) : 0;
      if (l && Math.abs(l - this.state.l) > 2) this.setState({ l });
    };
    this.maj();
    if (typeof ResizeObserver === 'function' && this.el) { this.ro = new ResizeObserver(this.maj); this.ro.observe(this.el); }
  }
  componentWillUnmount() { if (this.ro) this.ro.disconnect(); }
  render({ dessin }) {
    return html`<div class="hf-svg-cadre" ref=${el => { this.el = el; }}>${this.state.l ? dessin(Math.max(this.state.l, LARGEUR_MIN)) : null}</div>`;
  }
}

// Figure commune : titre, SVG, légende, note, tableau des données.
function Figure({ id, titre, statut, lecture, legende, dessin, apres, tableau, note, classe }) {
  return html`<figure class=${'hf-graphique' + (classe ? ' ' + classe : '')} aria-labelledby=${id + '-titre'}>
    <figcaption>
      <span class="hf-graphique-titre" id=${id + '-titre'}>${titre}</span> ${pastille(statut)}
      ${lecture ? html`<span class="hf-graphique-lecture">${lecture}</span>` : null}
    </figcaption>
    <${Mesure} dessin=${dessin} />
    ${apres || null}
    ${legende && legende.length ? html`<ul class="hf-graphique-legende" aria-hidden="true">${legende.map(l => html`<li key=${l.classe + l.libelle}><span class=${'pastille ' + l.classe}></span>${l.libelle}</li>`)}</ul>` : null}
    ${note ? html`<p class="hf-graphique-note">${note}</p>` : null}
    ${tableau ? html`<details class="hf-graphique-donnees">
      <summary>Voir les données</summary>
      <div class="hf-graphique-tableau"><table>
        <caption class="hf-invisible">${titre}</caption>
        <thead><tr>${tableau.entetes.map((e, i) => html`<th scope="col" class=${i ? 'nombre' : ''}>${e}</th>`)}</tr></thead>
        <tbody>${tableau.lignes.map(l => html`<tr>${l.map((c, i) => (i ? html`<td class="nombre">${c}</td>` : html`<th scope="row">${c}</th>`))}</tr>`)}</tbody>
      </table></div>
    </details>` : null}
  </figure>`;
}
const svgDe = (id, L, H, desc, contenu, decrit = true) => html`<svg class="hf-svg" width=${L} height=${H} viewBox=${`0 0 ${L} ${H}`} role="img"
  aria-labelledby=${id + '-titre' + (decrit ? ' ' + id + '-desc' : '')}>${decrit ? html`<desc id=${id + '-desc'}>${desc}</desc>` : null}${contenu}</svg>`;

// ---- Schéma d'emboîtement -----------------------------------------------------

const CLASSES_EMB = { csbm: 'g-secu', commun: 'g-secu', 'secu-hors': 'g-secu-clair', amc: 'g-amc', menages: 'g-menages', 'hors-csbm': 'g-gris', 'ondam-hors': 'g-hachures', ij: 'g-ij' };
const etiquetteDedans = (s, lw) => (`${s.libelle} · ${fmt(s.valeur)}`.length * 6.6 + 12 < lw);
export function SchemaEmboitement({ e, textes, id = 'hf-emb' }) {
  const dessin = L => {
    const G = L < 420 ? 58 : 84, D = 6, larg = L - G - D, H = 24, PAS = 38, haut = 22 + e.barres.length * PAS;
    const x = v => G + v / e.echelle * larg;
    const reperes = [['fin de la CSBM', e.repere.csbm, 'end'], ['fin de la DCSi', e.repere.dcsi, 'end']];
    return svgDe(id, L, haut, textes.lecture, html`
      <defs><pattern id=${id + '-hachures'} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" class="g-hachures-fond" /><line x1="0" y1="0" x2="0" y2="6" class="g-hachures-trait" /></pattern></defs>
      ${reperes.map(([t, v]) => html`<g key=${t}><line x1=${x(v)} x2=${x(v)} y1="14" y2=${haut - 2} class="g-repere" /><text x=${x(v) - 3} y="11" class="g-petit" text-anchor="end">${L < 420 ? t.replace('fin de la ', '') : t}</text></g>`)}
      <line x1=${x(e.commun)} x2=${x(e.commun)} y1=${22 + PAS - 6} y2=${haut - 2} class="g-repere" />
      ${e.barres.map((b, i) => {
        const y = 22 + i * PAS;
        return html`<g key=${b.id}>
          <text x=${G - 8} y=${y + 11} class="g-libelle g-gras" text-anchor="end">${b.libelle}</text>
          <text x=${G - 8} y=${y + 23} class="g-petit" text-anchor="end">${fmt(b.total)}</text>
          ${b.segments.map(s => {
            const lw = s.valeur / e.echelle * larg;
            return html`<g key=${s.id}>
              <rect x=${x(s.debut).toFixed(1)} y=${y} width=${Math.max(lw - 1, 0.5).toFixed(1)} height=${H} class=${CLASSES_EMB[s.classe]} style=${s.classe === 'ondam-hors' ? { fill: `url(#${id}-hachures)` } : null}><title>${s.libelle} : ${fmt(s.valeur)}</title></rect>
              ${etiquetteDedans(s, lw) ? html`<text x=${(x(s.debut) + 6).toFixed(1)} y=${y + 16} class=${'g-etiquette' + (['csbm', 'commun'].includes(s.classe) ? ' g-clair' : '')}>${s.libelle} · ${fmt(s.valeur)}</text>` : null}
            </g>`;
          })}
        </g>`;
      })}`);
  };
  // légende en texte, barre par barre : tous les segments, avec leur montant
  const apres = html`<ul class="hf-emb-legende">${e.barres.map(b => html`<li key=${b.id}><strong>${b.libelle}</strong>${' : '}
    ${b.segments.map((s, i) => html`<span key=${s.id} class="hf-emb-element"><span class=${'pastille ' + CLASSES_EMB[s.classe]}></span>${s.libelle} ${fmt(s.valeur)}${s.dont ? ` (${s.dont.libelle} ${fmt(s.dont.valeur)})` : ''}${i < b.segments.length - 1 ? ' ;' : ''}</span>`)}</li>`)}</ul>`;
  const tableau = {
    entetes: ['Barre', 'Segment', 'Montant'],
    lignes: e.barres.flatMap(b => [
      ...b.segments.map(s => [b.libelle, s.libelle, fmt(s.valeur)]),
      ...b.segments.filter(s => s.dont).map(s => [b.libelle, s.dont.libelle, fmt(s.dont.valeur)]),
      [b.libelle, 'Total', fmt(b.total)],
    ]),
  };
  return html`<${Figure} id=${id} titre=${textes.titre.replace('{annee}', e.annee)} statut="calcule" lecture=${textes.lecture}
    dessin=${dessin} apres=${apres} tableau=${tableau}
    note=${textes.mise_en_garde + (e.provisoire ? ` Données ${e.annee} provisoires.` : '') + ' ' + textes.source} />`;
}

// ---- Financement de la CSBM -----------------------------------------------------

const CLASSES_FIN = { amo: 'g-secu', etat: 'g-secu-clair', amc: 'g-amc', menages: 'g-menages' };
export function GraphiqueCsbm({ s, textes, annee, id = 'hf-g-csbm' }) {
  const dessin = L => {
    const H = 200, B = 172, max = Math.max(...s.lignes.map(l => l.total)), n = s.lignes.length;
    const pas = (L - 8) / n, bw = Math.min(64, pas * 0.5);
    return svgDe(id, L, H, textes.lecture, s.lignes.map((l, i) => {
      const bx = 4 + i * pas + (pas - bw) / 2 - (L < 420 ? 8 : 0);
      let y = B;
      const rects = s.financeurs.map(f => {
        const h = l.valeurs[f.id] / max * (B - 30); y -= h;
        return html`<rect key=${f.id} x=${bx.toFixed(1)} y=${y.toFixed(1)} width=${bw.toFixed(1)} height=${Math.max(h - 0.8, 0.4).toFixed(1)} class=${CLASSES_FIN[f.id]}><title>${f.libelle} ${l.annee} : ${fmt(l.valeurs[f.id])}</title></rect>`;
      });
      const hm = l.valeurs.menages / max * (B - 30), actif = String(l.annee) === String(annee);
      return html`<g key=${l.annee}>
        ${rects}
        <text x=${(bx + bw / 2).toFixed(1)} y=${(y - 5).toFixed(1)} class=${'g-petit' + (actif ? ' g-gras' : '')} text-anchor="middle">${fmt(l.total)}</text>
        <text x=${(bx + bw + 3).toFixed(1)} y=${(B - hm / 2 + 4).toFixed(1)} class="g-petit g-menages-texte">${nb(100 * l.racPart)}</text>
        <text x=${(bx + bw / 2).toFixed(1)} y=${B + 16} class=${'g-libelle' + (actif ? ' g-gras' : '')} text-anchor="middle">${l.annee}${l.provisoire ? '*' : ''}</text>
      </g>`;
    }));
  };
  const provisoires = s.lignes.filter(l => l.provisoire).map(l => l.annee);
  return html`<${Figure} id=${id} titre=${textes.titre} statut=${s.prov.statut} lecture=${textes.lecture} dessin=${dessin}
    legende=${s.financeurs.map(f => ({ classe: CLASSES_FIN[f.id], libelle: f.libelle }))}
    note=${(provisoires.length ? `* ${provisoires.join(', ')} : données provisoires. ` : '') + textes.mise_en_garde}
    tableau=${{ entetes: ['Année', ...s.financeurs.map(f => f.libelle), 'CSBM', 'Reste à charge'], lignes: s.lignes.map(l => [String(l.annee), ...s.financeurs.map(f => fmt(l.valeurs[f.id])), fmt(l.total), points(100 * l.racPart)]) }} />`;
}

// ---- Dépenses publiques par fonction (treemap) ------------------------------------

export function TreemapDepenses({ d, textes, id = 'hf-g-cofog' }) {
  const dessin = L => {
    const H = Math.round(Math.min(320, Math.max(220, L * 0.5)));
    const tuiles = squarifier(d.fonctions.map(f => ({ ...f })), L, H);
    return svgDe(id, L, H, textes.lecture, tuiles.map(t => {
      const sante = t.id === 'GF07';
      const nom = t.court.length * 6.6 + 10 < t.w && t.h > 34;
      return html`<g key=${t.id}>
        <rect x=${t.x.toFixed(1)} y=${t.y.toFixed(1)} width=${Math.max(t.w - 1.5, 0.5).toFixed(1)} height=${Math.max(t.h - 1.5, 0.5).toFixed(1)} class=${sante ? 'g-secu' : t.id === 'GF10' ? 'g-gris' : 'g-fond'}><title>${t.libelle} : ${fmt(t.valeur)} (${points(100 * t.part)})</title></rect>
        ${nom ? html`<text x=${(t.x + 6).toFixed(1)} y=${(t.y + 16).toFixed(1)} class=${'g-etiquette' + (sante ? ' g-clair' : '')}>${t.court}</text>
          <text x=${(t.x + 6).toFixed(1)} y=${(t.y + 30).toFixed(1)} class=${'g-montant' + (sante ? ' g-clair' : '')}>${fmt(t.valeur)}</text>` : null}
      </g>`;
    }));
  };
  const titre = textes.titre.replace('{annee}', d.annee);
  return html`<${Figure} id=${id} titre=${titre} statut=${d.prov.statut} lecture=${textes.lecture} dessin=${dessin}
    note=${`Total : ${fmt(d.total)}${d.provisoire ? ` (${d.annee} provisoire)` : ''}${d.decalee ? ` ; ${d.annee}, dernière année publiée` : ''}. Petites fonctions sans étiquette : voir les données. ` + textes.mise_en_garde.replace('{ondam}', d.ondam != null ? fmt(d.ondam) + ' en ' + d.annee : 'réalisé')}
    tableau=${{ entetes: ['Fonction', 'Montant', 'Part'], lignes: [...d.fonctions.slice().sort((a, b) => b.valeur - a.valeur).map(f => [f.libelle, fmt(f.valeur), points(100 * f.part)]), ['Total', fmt(d.total), points(100)], ['ONDAM (champ différent)', d.ondam != null ? fmt(d.ondam) : '—', '—']] }} />`;
}

// ---- DCSi par pays ----------------------------------------------------------------

export function BarresPays({ c, textes, id = 'hf-g-pays' }) {
  const lecture = textes.lecture.replace(/\{annee\}/g, c.annee).replace('{precedente}', c.precedente);
  const dessin = L => {
    const G = L < 420 ? 104 : 130, pas = 25, H = c.lignes.length * pas + 22;
    const max = Math.ceil(Math.max(...c.lignes.map(l => Math.max(l.valeur, l.precedente || 0))) / 2) * 2;
    const x = v => G + v / max * (L - G - 40);
    return svgDe(id, L, H, lecture, html`${c.lignes.map((l, i) => {
      const y = 4 + i * pas, mis = l.id === 'FR' ? 'g-secu' : l.id === 'UE' ? 'g-secu-clair' : 'g-fond';
      return html`<g key=${l.id}>
        <text x=${G - 8} y=${y + 13} class=${'g-libelle' + (l.id === 'FR' || l.id === 'UE' ? ' g-gras' : '')} text-anchor="end">${l.id === 'UE' ? (L < 420 ? 'UE' : 'Union européenne') : l.libelle}</text>
        <rect x=${G} y=${y} width=${(x(l.valeur) - G).toFixed(1)} height="18" class=${mis}><title>${l.libelle} ${c.annee} : ${points(l.valeur)} du PIB</title></rect>
        ${l.precedente != null ? html`<line x1=${x(l.precedente).toFixed(1)} x2=${x(l.precedente).toFixed(1)} y1=${y - 2} y2=${y + 20} class="g-trait"><title>${l.libelle} ${c.precedente} : ${points(l.precedente)}</title></line>` : null}
        <text x=${(x(Math.max(l.valeur, l.precedente || 0)) + 5).toFixed(1)} y=${y + 13} class="g-petit">${nb(l.valeur)}</text>
      </g>`;
    })}<text x=${G} y=${H - 3} class="g-petit">en % du PIB</text>`);
  };
  return html`<${Figure} id=${id} titre=${textes.titre.replace('{annee}', c.annee)} statut=${c.prov.statut} lecture=${lecture} dessin=${dessin}
    note=${textes.mise_en_garde.replace(/\{annee\}/g, c.annee)}
    tableau=${{ entetes: ['Pays', `${c.annee}${c.provisoire ? ' (provisoire)' : ''}`, String(c.precedente)], lignes: c.lignes.map(l => [l.libelle, points(l.valeur, 2), l.precedente != null ? points(l.precedente, 2) : '—']) }} />`;
}

// ---- Reste à charge par décile ----------------------------------------------------

const libDecile = (l, L) => (l.id === 'ensemble' ? (L < 420 ? 'Ens.' : 'Ensemble') : l.libelle);
export function GraphiquesDeciles({ r, textes, id = 'hf-g-deciles' }) {
  const n = r.revenu.length;
  // 1. primes et reste à charge après complémentaire, en % du revenu
  const dessin1 = L => {
    const H = 184, B = 160, pas = (L - 4) / n, bw = Math.min(30, pas * 0.6);
    const max = Math.max(...r.revenu.map(l => l.primes + l.rac));
    const hh = v => v / max * (B - 24);
    return svgDe(id, L, H, textes.lecture, r.revenu.map((l, i) => {
      const bx = 2 + i * pas + (pas - bw) / 2, hr = hh(l.rac), hp = hh(l.primes), ens = l.id === 'ensemble';
      return html`<g key=${l.id}>
        <rect x=${bx.toFixed(1)} y=${(B - hr).toFixed(1)} width=${bw.toFixed(1)} height=${hr.toFixed(1)} class="g-menages"><title>${l.libelle} : reste à charge ${points(l.rac, 2)}</title></rect>
        <rect x=${bx.toFixed(1)} y=${(B - hr - hp).toFixed(1)} width=${bw.toFixed(1)} height=${Math.max(hp - 0.8, 0.4).toFixed(1)} class="g-amc"><title>${l.libelle} : primes ${points(l.primes)}</title></rect>
        <text x=${(bx + bw / 2).toFixed(1)} y=${(B - hr - hp - 5).toFixed(1)} class="g-petit" text-anchor="middle">${nb(l.primes + l.rac)}</text>
        <text x=${(bx + bw / 2).toFixed(1)} y=${B + 16} class=${'g-libelle' + (ens ? ' g-gras' : '')} text-anchor="middle">${libDecile(l, L)}</text>
      </g>`;
    }));
  };
  // 2. reste à charge par personne, avant et après complémentaire (euros)
  const dessin2 = L => {
    const H = 184, B = 160, pas = (L - 4) / n, bw = Math.min(14, pas * 0.32);
    const maxE = Math.max(...r.euros.map(l => l.avantAmc)), he = v => v / maxE * (B - 24);
    return svgDe(id + '-e', L, H, '', r.euros.map((l, i) => {
      const cx = 2 + i * pas + pas / 2, ens = l.id === 'ensemble';
      return html`<g key=${l.id}>
        <rect x=${(cx - bw - 1).toFixed(1)} y=${(B - he(l.avantAmc)).toFixed(1)} width=${bw.toFixed(1)} height=${he(l.avantAmc).toFixed(1)} class="g-gris"><title>${l.libelle} : ${l.avantAmc} € avant complémentaire</title></rect>
        <rect x=${(cx + 1).toFixed(1)} y=${(B - he(l.apresAmc)).toFixed(1)} width=${bw.toFixed(1)} height=${he(l.apresAmc).toFixed(1)} class="g-menages"><title>${l.libelle} : ${l.apresAmc} € après complémentaire</title></rect>
        ${pas > 34 ? html`<text x=${cx.toFixed(1)} y=${(B - he(l.avantAmc) - 5).toFixed(1)} class="g-petit" text-anchor="middle">${l.avantAmc}</text>` : null}
        <text x=${cx.toFixed(1)} y=${B + 16} class=${'g-libelle' + (ens ? ' g-gras' : '')} text-anchor="middle">${libDecile(l, L)}</text>
      </g>`;
    }), false);
  };
  // 3. dispersion : effort total par dixième de taux d'effort
  const dessin3 = L => {
    const G = L < 420 ? 128 : 160, pas = 19, H = r.dispersion.length * pas + 6;
    const maxD = Math.max(...r.dispersion.map(l => l.valeur)), w = v => v / maxD * (L - G - 40);
    return svgDe(id + '-d', L, H, textes.lecture_dispersion, r.dispersion.map((l, i) => html`<g key=${l.id}>
      <text x=${G - 8} y=${4 + i * pas + 11} class=${'g-libelle' + (l.id === 'ensemble' ? ' g-gras' : '')} text-anchor="end">${l.libelle}</text>
      <rect x=${G} y=${4 + i * pas} width=${w(l.valeur).toFixed(1)} height="13" class=${/top/.test(l.id) ? 'g-menages' : 'g-fond'}><title>${l.libelle} : ${points(l.valeur)}</title></rect>
      <text x=${(G + w(l.valeur) + 5).toFixed(1)} y=${4 + i * pas + 11} class="g-petit">${nb(l.valeur)}</text>
    </g>`));
  };
  return html`<div class="hf-graphiques">
    <${Figure} id=${id} titre=${textes.titre.replace('{annee}', r.annee)} statut=${r.prov.revenu.statut} lecture=${textes.lecture} dessin=${dessin1}
      legende=${[{ classe: 'g-amc', libelle: 'Primes des complémentaires' }, { classe: 'g-menages', libelle: 'Reste à charge après complémentaire' }]}
      note=${'Reste à charge en part du revenu lu sur le graphique publié (non étiqueté), au centième de point près. ' + textes.mise_en_garde}
      tableau=${{ entetes: ['Dixième de niveau de vie', 'Primes', 'Reste à charge', 'Total'], lignes: r.revenu.map(l => [l.libelle, points(l.primes), points(l.rac, 2), points(l.primes + l.rac)]) }} />
    <${Figure} id=${id + '-e'} titre=${textes.titre_euros.replace('{annee}', r.annee)} statut=${r.prov.euros.statut} dessin=${dessin2}
      legende=${[{ classe: 'g-gris', libelle: 'Avant complémentaire (après assurance maladie obligatoire)' }, { classe: 'g-menages', libelle: 'Après complémentaire' }]}
      tableau=${{ entetes: ['Dixième de niveau de vie', 'Avant complémentaire', 'Après complémentaire'], lignes: r.euros.map(l => [l.libelle, `${l.avantAmc}${ESPACE}€`, `${l.apresAmc}${ESPACE}€`]) }} />
    <${Figure} id=${id + '-d'} titre=${textes.titre_dispersion.replace('{annee}', r.annee)} statut=${r.prov.dispersion.statut} lecture=${textes.lecture_dispersion} dessin=${dessin3}
      tableau=${{ entetes: ['Dixième de taux d’effort', 'Effort total'], lignes: r.dispersion.map(l => [l.libelle, points(l.valeur)]) }} />
  </div>`;
}

// ---- Échanges extérieurs de produits de santé --------------------------------------

const CLASSES_POSTES = { C21Z: 'g-secu', C26F: 'g-amc', C32B: 'g-ij' };
// Position des barres : les repères (2000, 2010) sont séparés de la série par un vide.
const positions = (lignes, L, G) => {
  const n = lignes.length + 1, pas = (L - G - 4) / n;
  return { pas, xs: lignes.map((l, i) => G + (i + (l.repere ? 0 : 1)) * pas + pas * 0.2), bw: Math.min(22, pas * 0.6) };
};
const etiquetteAnnee = (l, i, actif, pas) => l.repere || actif || (pas > 30 ? true : l.annee % (pas > 18 ? 2 : 4) === 1);
// Ordonnée du libellé d'une année : 2000 et 2010, côte à côte, décalés quand la place manque.
const yAnnee = (l, pas, H) => (l.repere && pas < 36 && l.annee === 2000 ? H - 15 : H - 4);
export function GraphiqueBalance({ b, textes, annee, id = 'hf-g-balance' }) {
  const lignes = b.lignes;
  // panneau 1 : soldes des produits de santé (barres empilées autour de zéro)
  const dessin1 = L => {
    const H = 226, Z = 104, G = 30;
    const haut = Math.max(...lignes.map(l => Object.values(l.postes).filter(v => v > 0).reduce((s, v) => s + v, 0)));
    const bas = Math.max(...lignes.map(l => -Object.values(l.postes).filter(v => v < 0).reduce((s, v) => s + v, 0)));
    const k = (Z - 16) / Math.max(haut, bas);
    const { xs, bw, pas } = positions(lignes, L, G);
    const grad = [-6, -3, 0, 3, 6].filter(v => Math.abs(v) <= Math.max(haut, bas) + 1);
    return svgDe(id, L, H, textes.lecture, html`
      ${grad.map(v => html`<g key=${v}><line x1=${G} x2=${L - 2} y1=${Z - v * k} y2=${Z - v * k} class=${v === 0 ? 'g-zero' : 'g-grille'} /><text x=${G - 4} y=${Z - v * k + 3} class="g-petit" text-anchor="end">${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)}</text></g>`)}
      ${lignes.map((l, i) => {
        let h0 = Z, b0 = Z;
        const rects = b.postes.map(p => {
          const v = l.postes[p.id], h = Math.abs(v) * k;
          const y = v >= 0 ? (h0 -= h) : b0;
          if (v < 0) b0 += h;
          return html`<rect key=${p.id} x=${xs[i].toFixed(1)} y=${y.toFixed(1)} width=${bw.toFixed(1)} height=${Math.max(h, 0.4).toFixed(1)} class=${CLASSES_POSTES[p.id]}><title>${p.court} ${l.annee} : ${solde(v)}</title></rect>`;
        });
        const actif = String(l.annee) === String(annee);
        return html`<g key=${l.annee}>
          ${rects}
          <circle cx=${(xs[i] + bw / 2).toFixed(1)} cy=${(Z - l.sante * k).toFixed(1)} r="3" class="g-point"><title>Ensemble des produits de santé ${l.annee} : ${solde(l.sante)}</title></circle>
          ${etiquetteAnnee(l, i, actif, pas) ? html`<text x=${(xs[i] + bw / 2).toFixed(1)} y=${yAnnee(l, pas, H)} class=${'g-petit' + (actif ? ' g-gras' : '')} text-anchor="middle">${pas > 30 || l.repere || actif ? l.annee : String(l.annee).slice(2)}</text>` : null}
        </g>`;
      })}
      <text x=${L - 2} y="10" class="g-petit" text-anchor="end">Md€</text>`);
  };
  // panneau 2 : solde de l'ensemble des biens, à côté (échelle propre)
  const dessin2 = L => {
    const H = 226, G = 30, minT = Math.min(...lignes.map(l => l.total)), kt = (H - 56) / -minT;
    const { xs, bw, pas } = positions(lignes, L, G);
    return svgDe(id + '-t', L, H, '', html`
      <line x1=${G} x2=${L - 2} y1="16" y2="16" class="g-zero" /><text x=${G - 4} y="19" class="g-petit" text-anchor="end">0</text>
      ${lignes.map((l, i) => {
        const h = -l.total * kt, actif = String(l.annee) === String(annee);
        return html`<g key=${l.annee}>
          <rect x=${xs[i].toFixed(1)} y="16" width=${bw.toFixed(1)} height=${Math.max(h, 0.4).toFixed(1)} class=${actif ? 'g-secu' : 'g-fond'}><title>Ensemble des biens ${l.annee} : ${solde(l.total)}</title></rect>
          ${etiquetteAnnee(l, i, actif, pas) ? html`<text x=${(xs[i] + bw / 2).toFixed(1)} y=${yAnnee(l, pas, H)} class=${'g-petit' + (actif ? ' g-gras' : '')} text-anchor="middle">${pas > 30 || l.repere || actif ? l.annee : String(l.annee).slice(2)}</text>` : null}
          ${actif || l.total === minT ? html`<text x=${(xs[i] + bw / 2).toFixed(1)} y=${(16 + h + 12).toFixed(1)} class="g-petit" text-anchor="middle">${(l.total < 0 ? '−' : '') + nb(Math.abs(l.total), 0)}</text>` : null}
        </g>`;
      })}
      <text x=${L - 2} y="10" class="g-petit" text-anchor="end">Md€</text>`, false);
  };
  const titre = textes.titre.replace('{debut}', b.debut).replace('{fin}', b.fin);
  return html`<div class="hf-graphiques hf-graphiques-cote">
    <${Figure} id=${id} titre=${titre} statut=${b.prov.statut} lecture=${textes.lecture} dessin=${dessin1}
      legende=${[...b.postes.map(p => ({ classe: CLASSES_POSTES[p.id], libelle: `${p.court} (${p.nomenclature})` })), { classe: 'g-point-legende', libelle: 'Ensemble des produits de santé' }]}
      note=${`2000 et 2010 : repères de l’analyse annuelle des douanes ; ${b.debut} à ${b.fin} : séries annuelles. ` + textes.mise_en_garde}
      tableau=${{ entetes: ['Année', ...b.postes.map(p => p.court), 'Ensemble santé', 'Ensemble des biens'], lignes: b.lignes.map(l => [String(l.annee), ...b.postes.map(p => solde(l.postes[p.id])), solde(l.sante), solde(l.total)]) }} />
    <${Figure} id=${id + '-t'} titre="Solde de l’ensemble des biens, même période" statut=${b.prov.statut} dessin=${dessin2} classe="hf-graphique-second"
      note="Échelle propre, bien plus grande que celle des produits de santé ; importations CAF, exportations FAB, hors matériel militaire et données sous le seuil." />
  </div>`;
}

// ---- Pathologies : rapprochement avec l'ONDAM et la CSBM ---------------------------

export function GraphiqueRapprochement({ r, annee, textes, id = 'hf-g-patho' }) {
  const paires = [
    { libelle: 'Champ de l’ONDAM', a: ['Cartographie', r.ondam.cartographie], b: ['ONDAM réalisé', r.ondam.ondam], ecart: r.ondam.ecart_part },
    { libelle: 'Soins', a: ['Cartographie', r.csbm.cartographie], b: ['CSBM, part Sécurité sociale', r.csbm.csbm_secu], ecart: r.csbm.ecart_part },
  ];
  const dessin = L => {
    const max = Math.max(...paires.flatMap(p => [p.a[1], p.b[1]]));
    const G = L < 420 ? 150 : 200, pas = 23;
    const x = v => v / max * (L - G - 112);
    const H = paires.length * (2 * pas + 14);
    return svgDe(id, L, H, textes.lecture, paires.map((p, i) => {
      const y = 2 + i * (2 * pas + 14);
      return html`<g key=${p.libelle}>${[p.a, p.b].map(([lib, v], j) => html`<g key=${lib}>
        <text x=${G - 8} y=${y + j * pas + 13} class=${'g-libelle' + (j ? '' : ' g-gras')} text-anchor="end">${j ? lib : p.libelle}</text>
        <rect x=${G} y=${y + j * pas} width=${x(v).toFixed(1)} height="17" class=${j ? 'g-secu' : 'g-gris'}><title>${j ? lib : 'Cartographie'} : ${fmt(v)}</title></rect>
        <text x=${(G + x(v) + 5).toFixed(1)} y=${y + j * pas + 13} class="g-petit">${fmt(v)}${j ? ` (${pctEcart(p.ecart)})` : ''}</text>
      </g>`)}</g>`;
    }));
  };
  return html`<${Figure} id=${id} titre=${textes.titre.replace('{annee}', annee)} statut="calcule" lecture=${textes.lecture} dessin=${dessin}
    legende=${[{ classe: 'g-gris', libelle: 'Cartographie des pathologies' }, { classe: 'g-secu', libelle: 'Agrégat de référence (écart de la cartographie entre parenthèses)' }]}
    note=${textes.mise_en_garde}
    tableau=${{ entetes: ['Rapprochement', 'Cartographie', 'Référence', 'Écart'], lignes: paires.map(p => [p.libelle, fmt(p.a[1]), `${fmt(p.b[1])} (${p.b[0]})`, pctEcart(p.ecart)]) }} />`;
}
