// Graphiques des fenêtres « i » du bandeau (lot 6, version 0.47.0 ; langage
// commun depuis la version 0.49.0) : financement de la CSBM ; schéma
// d'emboîtement de la CSBM, de l'ONDAM et de la DCSi ; dépenses publiques par
// fonction (treemap à deux niveaux) ; DCSi par pays ; primes et reste à charge
// par décile ; solde des échanges de produits de santé ; pathologies (treemap,
// bulles, rapprochement).
//
// Langage commun : un titre qui énonce le message clé (calculé par
// src/contexte.js, gabarits de data/textes.json), un graphique simple à
// étiquettes directes, une couleur pour l'élément du message et du gris pour le
// reste, aucune tuile ni segment sans libellé (regroupement « Autres » ou
// annotation sous la barre), le statut, la source et un tableau des données
// dépliable (« Voir les données »).
//
// Chaque graphique est une figure : SVG titré et décrit (role="img"). Le SVG est
// dessiné à la largeur mesurée de la fenêtre (unités du viewBox = pixels) : les
// textes gardent leur taille, du grand écran au téléphone.

import { Component } from 'preact';
import { html } from './html.js';
import { fmt, pctEcart } from '../format.js';
import { LIBELLES_STATUT } from '../statut.js';
import { Exporter } from './exporter.js';
import { col, MD, montant, points as pc } from '../export-tableau.js';
import {
  points, solde, treemapLisible, trancher, largeurTexte, remplir, PAS_LIGNE,
} from '../contexte.js';

const nb = (v, d = 1) => v.toFixed(d).replace('.', ',');
const pastille = statut => statut ? html`<span class=${'hf-statut ' + statut}>${LIBELLES_STATUT[statut]}</span>` : null;
const ESPACE = ' ';
const LARGEUR_MIN = 280;
const ETROIT = 520;

// Ordinaux en exposant (« 2e » → 2<sup>e</sup>) dans les titres.
export function exposants(t) {
  const morceaux = [], re = /\b(\d+)(er|e)\b/g;
  let i = 0, m;
  while ((m = re.exec(t))) { morceaux.push(t.slice(i, m.index), m[1], html`<sup>${m[2]}</sup>`); i = m.index + m[0].length; }
  morceaux.push(t.slice(i));
  return morceaux;
}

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

// Figure commune : titre-message, lecture et statut, SVG, légende éventuelle, note, tableau.
export function Figure({ id, titre, statut, lecture, legende, dessin, avant, apres, tableau, note, classe, ouvert = false, donnees = null }) {
  // « Télécharger » (version 0.98) : données brutes de la figure, décrites par « donnees »
  const exporter = donnees ? () => ({ id: id.replace(/^hf-(g-)?/, ''), titre, statut, note, ...donnees }) : null;
  return html`<figure class=${'hf-graphique' + (classe ? ' ' + classe : '')} aria-labelledby=${id + '-titre'} data-zone-export="">
    <figcaption class=${exporter ? 'avec-export' : null}>
      <span class="hf-graphique-titre" id=${id + '-titre'}>${exposants(titre)}</span>${exporter ? html`<${Exporter} t=${exporter} image=${true} nom=${titre} />` : null}
      ${lecture || statut ? html`<span class="hf-graphique-lecture">${lecture} ${pastille(statut)}</span>` : null}
    </figcaption>
    ${avant || null}
    <${Mesure} dessin=${dessin} />
    ${legende && legende.length ? html`<ul class="hf-graphique-legende" aria-hidden="true">${legende.map(l => html`<li key=${l.classe + l.libelle}><span class=${'pastille ' + l.classe}></span>${l.libelle}</li>`)}</ul>` : null}
    ${apres || null}
    ${note ? html`<p class="hf-graphique-note">${note}</p>` : null}
    ${tableau ? html`<details class="hf-graphique-donnees" open=${ouvert}>
      <summary>Voir les données</summary>
      <div class="hf-graphique-tableau" tabindex="0" role="region" aria-label=${'Données : ' + titre}><table>
        <caption class="hf-invisible">${titre}</caption>
        <thead><tr>${tableau.entetes.map((e, i) => html`<th scope="col" class=${i ? 'nombre' : ''}>${e}</th>`)}</tr></thead>
        <tbody>${tableau.lignes.map(l => html`<tr>${l.map((c, i) => (i ? html`<td class="nombre">${c}</td>` : html`<th scope="row">${c}</th>`))}</tr>`)}</tbody>
      </table></div>
    </details>` : null}
  </figure>`;
}
export const svgDe = (id, L, H, desc, contenu, decrit = true) => html`<svg class="hf-svg" width=${L} height=${H} viewBox=${`0 0 ${L} ${H}`} role="img"
  aria-labelledby=${id + '-titre' + (decrit ? ' ' + id + '-desc' : '')}>${decrit ? html`<desc id=${id + '-desc'}>${desc}</desc>` : null}${contenu}</svg>`;

// Barre horizontale segmentée, à étiquettes directes : dans le segment si le
// libellé y tient ; sinon, sous la barre, dans l'ordre des segments, chaque
// libellé précédé d'une pastille de la couleur du segment (retour à la ligne si
// besoin, aucun trait qui croise). `segs` : [{ id, x, w, classe, texte, titre, fort, motif }].
const LIGNE_NOTE = 15;
function barreEtiquetee({ segs, y, h, L, x0 = 0, gras = false }) {
  const dehors = [];
  const rects = segs.map(s => {
    const lt = largeurTexte(s.texte, 11.5, gras || s.fort);
    const dedans = s.texte && lt + 10 <= s.w;
    if (s.texte && !dedans) dehors.push(s);
    return html`<g key=${s.id}>
      <rect x=${s.x.toFixed(1)} y=${y} width=${Math.max(s.w - 1.5, 0.6).toFixed(1)} height=${h} class=${s.classe} style=${s.motif ? { fill: s.motif } : null}><title>${s.titre}</title></rect>
      ${dedans ? html`<text x=${(s.x + 5).toFixed(1)} y=${y + h / 2 + 4} class=${'g-etiquette' + (s.fort ? ' g-sur-fort' : '') + (gras || s.fort ? '' : ' g-normal')}>${s.texte}</text>` : null}
    </g>`;
  });
  let cx = x0, ligne = 0;
  const notes = dehors.map(s => {
    const lt = largeurTexte(s.texte, 11.5, false) + 14;
    if (cx > x0 && cx + lt > L) { cx = x0; ligne++; }
    const nx = cx, ny = y + h + 15 + ligne * LIGNE_NOTE;
    cx += lt + 10;
    return html`<g key=${'n' + s.id}>
      <rect x=${nx} y=${ny - 9} width="9" height="9" rx="1.5" class=${s.classe} style=${s.motif ? { fill: s.motif } : null} />
      <text x=${nx + 13} y=${ny} class=${'g-libelle g-halo' + (s.fort ? ' g-gras' : '')}>${s.texte}</text>
    </g>`;
  });
  return { contenu: html`${rects}${notes}`, hauteur: h + (dehors.length ? 6 + (ligne + 1) * LIGNE_NOTE : 0) };
}

// Étiquette d'une tuile de treemap : nom sur une ou deux lignes, puis montant
// (src/contexte.js, etiquetteTuile) ; `pastille` : fond clair derrière le texte.
function texteTuile(t, { fort = false, pastille: fond = false, gras = true } = {}) {
  const e = t.etiquette;
  if (!e) return null;
  const lignes = e.map((l, i) => ({ l, montant: e.length > 1 && i === e.length - 1 }));
  const larg = Math.max(...lignes.map(x => largeurTexte(x.l, x.montant ? 11 : 11.5, !x.montant))) + 8;
  const sur = fort && !fond ? ' g-sur-fort' : '';
  return html`${fond ? html`<rect x=${(t.x + 3).toFixed(1)} y=${(t.y + 3).toFixed(1)} width=${Math.min(larg, t.w - 6).toFixed(1)} height=${lignes.length * PAS_LIGNE + 4} rx="3" class="g-fond-etiquette" />` : null}
    ${lignes.map((x, i) => html`<text key=${i} x=${(t.x + 6).toFixed(1)} y=${(t.y + 16 + i * PAS_LIGNE).toFixed(1)} class=${(x.montant ? 'g-montant' : 'g-etiquette' + (gras ? '' : ' g-normal')) + sur}>${x.l}</text>`)}`;
}

// ---- Financement de la CSBM -----------------------------------------------------

const CLASSES_FIN = { amo: 'g-accent', etat: 'g-accent-2', amc: 'g-neutre-2', menages: 'g-neutre-1' };
const COURTS_FIN = { amo: 'Sécurité sociale', etat: 'État', amc: 'Complémentaires', menages: 'Ménages' };
export function GraphiqueCsbm({ s, textes, annee, message, id = 'hf-g-csbm' }) {
  const actif = l => String(l.annee) === String(annee);
  const dessin = L => {
    const G = 40, R = L < ETROIT ? 62 : 68, W = L - G - R;
    let y = 4;
    const lignes = s.lignes.map(l => {
      const a = actif(l), h = a ? 30 : 16;
      let x = G;
      const segs = s.financeurs.map(f => {
        const v = l.valeurs[f.id], w = v / l.total * W, part = points(100 * v / l.total);
        const seg = {
          id: f.id, x, w, classe: CLASSES_FIN[f.id], fort: f.id === 'amo', titre: `${f.libelle} ${l.annee} : ${fmt(v)} (${part})`,
          texte: f.id === 'amo' ? (a ? `${COURTS_FIN.amo} ${part}` : part) : (a ? `${COURTS_FIN[f.id]} ${part}` : ''),
        };
        x += w;
        return seg;
      });
      const b = barreEtiquetee({ segs, y, h, L: L - 2, x0: G, gras: a });
      const g = html`<g key=${l.annee}>
        <text x=${G - 8} y=${y + h / 2 + 4} class=${'g-libelle' + (a ? ' g-gras' : '')} text-anchor="end">${l.annee}${l.provisoire ? '*' : ''}</text>
        ${b.contenu}
        <text x=${L - 2} y=${y + h / 2 + 4} class=${a ? 'g-libelle g-gras' : 'g-petit'} text-anchor="end">${fmt(l.total)}</text>
      </g>`;
      y += b.hauteur + 8;
      return g;
    });
    return svgDe(id, L, y, textes.lecture, lignes);
  };
  const provisoires = s.lignes.filter(l => l.provisoire).map(l => l.annee);
  return html`<${Figure} id=${id} titre=${remplir(textes.titre, message)} statut=${s.prov.statut} lecture=${textes.lecture} dessin=${dessin}
    note=${(provisoires.length ? `* ${provisoires.join(', ')} : données provisoires. ` : '') + textes.mise_en_garde}
    tableau=${{ entetes: ['Année', ...s.financeurs.map(f => f.libelle), 'CSBM', 'Part de la Sécurité sociale', 'Reste à charge'], lignes: s.lignes.map(l => [String(l.annee), ...s.financeurs.map(f => fmt(l.valeurs[f.id])), fmt(l.total), points(100 * l.valeurs.amo / l.total), points(100 * l.racPart)]) }}
    donnees=${{ id: 'financement-csbm', sources: s.sources, colonnes: [col('annee', 'Année'), col('provisoire', 'Provisoire'), ...s.financeurs.map(f => col(f.id, f.libelle, MD)), col('csbm', 'CSBM', MD), col('part_secu', 'Part de la Sécurité sociale', '%'), col('part_menages', 'Reste à charge', '%')],
      lignes: s.lignes.map(l => [l.annee, !!l.provisoire, ...s.financeurs.map(f => montant(l.valeurs[f.id])), montant(l.total), pc(l.valeurs.amo / l.total), pc(l.racPart)]) }} />`;
}

// ---- Schéma d'emboîtement -----------------------------------------------------

const CLASSES_EMB = { commun: 'g-accent', csbm: 'g-neutre-3', 'secu-hors': 'g-neutre-3', amc: 'g-neutre-3', menages: 'g-neutre-3', 'hors-csbm': 'g-neutre-2', 'ondam-hors': 'g-neutre-2', ij: 'g-neutre-1' };
const COURTS_EMB = {
  commun: 'En commun', secu_hors: 'Sécu. hors ONDAM', amc: 'Complémentaires', menages: 'Ménages', sld: 'Longue durée', prevention: 'Prévention',
  gestion: 'Gouvernance', mediso: 'Médico-social', ondam_hors: 'Autres hors CSBM', ij: 'IJ',
};
export function SchemaEmboitement({ e, textes, message, id = 'hf-emb' }) {
  const dessin = L => {
    const G = L < ETROIT ? 50 : 70, D = 6, larg = L - G - D, H = 24;
    const x = v => G + v / e.echelle * larg;
    const motif = `url(#${id}-hachures)`;
    let y = 22;
    const barres = e.barres.map(b => {
      const segs = [];
      for (const s of b.segments) {
        if (b.id === 'dcsi' && s.id === 'csbm') {
          // la CSBM dans la DCSi : sa partie commune avec l'ONDAM, puis le reste
          segs.push({ id: 'commun', x: x(0), w: x(e.commun) - x(0), classe: 'g-accent', fort: true, texte: `CSBM ${fmt(s.valeur)}`, titre: `CSBM : ${fmt(s.valeur)}, dont en commun avec l’ONDAM ${fmt(e.commun)}` });
          segs.push({ id: 'csbm-reste', x: x(e.commun), w: x(s.valeur) - x(e.commun), classe: 'g-neutre-3', texte: '', titre: `CSBM hors ONDAM : ${fmt(s.valeur - e.commun)}` });
          continue;
        }
        segs.push({
          id: s.id, x: x(s.debut), w: x(s.debut + s.valeur) - x(s.debut), classe: CLASSES_EMB[s.classe], fort: s.classe === 'commun',
          motif: s.classe === 'ondam-hors' ? motif : null,
          texte: `${COURTS_EMB[s.id] || s.libelle} ${fmt(s.valeur)}`, titre: `${s.libelle} : ${fmt(s.valeur)}${s.dont ? ` (${s.dont.libelle} ${fmt(s.dont.valeur)})` : ''}`,
        });
      }
      const r = barreEtiquetee({ segs, y, h: H, L: L - 2, x0: G });
      const g = html`<g key=${b.id}>
        <text x=${G - 8} y=${y + 11} class="g-libelle g-gras" text-anchor="end">${b.libelle}</text>
        <text x=${G - 8} y=${y + 23} class="g-petit" text-anchor="end">${fmt(b.total)}</text>
        ${r.contenu}
      </g>`;
      y += r.hauteur + 12;
      return g;
    });
    const reperes = [['fin de la CSBM', e.repere.csbm], ['fin de la DCSi', e.repere.dcsi]];
    return svgDe(id, L, y - 4, textes.lecture, html`
      <defs><pattern id=${id + '-hachures'} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" class="g-hachures-fond" /><line x1="0" y1="0" x2="0" y2="6" class="g-hachures-trait" /></pattern></defs>
      ${reperes.map(([t, v]) => html`<g key=${t}><line x1=${x(v)} x2=${x(v)} y1="14" y2=${y - 8} class="g-repere" /><text x=${x(v) - 3} y="11" class="g-petit" text-anchor="end">${L < ETROIT ? t.replace('fin de la ', '') : t}</text></g>`)}
      <line x1=${x(e.commun)} x2=${x(e.commun)} y1="18" y2=${y - 8} class="g-repere g-repere-fort" />
      ${barres}`);
  };
  const tableau = {
    entetes: ['Barre', 'Segment', 'Montant'],
    lignes: e.barres.flatMap(b => [
      ...b.segments.map(s => [b.libelle, s.libelle, fmt(s.valeur)]),
      ...b.segments.filter(s => s.dont).map(s => [b.libelle, s.dont.libelle, fmt(s.dont.valeur)]),
      [b.libelle, 'Total', fmt(b.total)],
    ]),
  };
  return html`<${Figure} id=${id} titre=${remplir(textes.titre, message)} statut="calcule" lecture=${textes.lecture}
    dessin=${dessin} tableau=${tableau}
    legende=${[{ classe: 'g-accent', libelle: 'En commun (CSBM financée par l’ONDAM)' }, { classe: 'g-hachures', libelle: 'ONDAM hors CSBM' }]}
    donnees=${{ id: 'trois-agregats', sources: e.sources, colonnes: [col('annee', 'Année'), col('agregat', 'Barre'), col('segment', 'Segment'), col('montant', 'Montant', MD)],
      lignes: e.barres.flatMap(b => [...b.segments.flatMap(s => [[e.annee, b.libelle, s.libelle, montant(s.valeur)], ...(s.dont ? [[e.annee, b.libelle, 'dont ' + s.dont.libelle, montant(s.dont.valeur)]] : [])]), [e.annee, b.libelle, 'Total', montant(b.total)]]) }}
    note=${textes.mise_en_garde + (e.provisoire ? ` Données ${e.annee} provisoires.` : '') + ' ' + textes.source} />`;
}

// ---- Dépenses publiques par fonction (treemap à deux niveaux) ---------------------

// Couleur d'une tuile : la santé en couleur, la maladie et l'invalidité (10.1)
// en couleur claire, le reste en gris.
const classeCofog = t => {
  const ref = t.id.startsWith('GF07') ? 'sante' : t.id === 'GF1001' ? 'maladie' : 'autre';
  return { sante: 'g-accent', maladie: 'g-accent-3', autre: 'g-neutre-3' }[ref];
};
export function TreemapDepenses({ d, textes, message, id = 'hf-g-cofog' }) {
  const enfants = parent => d.sousFonctions.filter(f => f.parent === parent && f.valeur > 0)
    .map(f => ({ id: f.id, valeur: f.valeur, noms: [f.court, f.abrege, f.id.startsWith('GF07') || f.id === 'GF1001' ? f.code : null].filter(Boolean), libelle: `${f.code} ${f.libelle}` }));
  const elements = d.fonctions.map(f => {
    const e = enfants(f.id);
    return { id: f.id, valeur: f.valeur, noms: [f.court], libelle: f.libelle, enfants: e.length ? e : null };
  });
  const options = {
    montant: v => fmt(v),
    autres: (membres, parent) => (parent ? [`${membres.length} autres`, 'Autres'] : [`${membres.length} autres fonctions`, `${membres.length} autres`, 'Autres']),
  };
  const dessin = L => {
    const H = Math.round(L < ETROIT ? L * 1.15 : Math.min(420, Math.max(300, L * 0.5)));
    const tuiles = treemapLisible(elements, L, H, options);
    return svgDe(id, L, H, textes.lecture, tuiles.map(t => {
      if (t.groupe) {
        return html`<g key=${t.id}>
          <rect x=${(t.x + 1).toFixed(1)} y=${(t.y + 1).toFixed(1)} width=${Math.max(t.w - 2, 0.5).toFixed(1)} height=${Math.max(t.h - 2, 0.5).toFixed(1)} class="g-groupe"><title>${t.source.libelle} : ${fmt(t.valeur)}</title></rect>
          ${t.etiquette ? html`<text x=${(t.x + 6).toFixed(1)} y=${(t.y + 15).toFixed(1)} class="g-etiquette">${t.etiquette[0]}</text>` : null}
        </g>`;
      }
      const classe = t.membres ? 'g-neutre-3' : classeCofog(t);
      const fort = classe === 'g-accent';
      const titre = t.membres ? `${t.membres.map(m => `${m.libelle || m.noms[0]} ${fmt(m.valeur)}`).join(' ; ')}` : `${t.source.libelle} : ${fmt(t.valeur)} (${points(100 * t.valeur / d.total)})`;
      return html`<g key=${t.id}>
        <rect x=${(t.x + 1).toFixed(1)} y=${(t.y + 1).toFixed(1)} width=${Math.max(t.w - 2, 0.5).toFixed(1)} height=${Math.max(t.h - 2, 0.5).toFixed(1)} class=${classe}><title>${titre}</title></rect>
        ${texteTuile(t, { fort })}
      </g>`;
    }));
  };
  const encadre = html`<div class="hf-encadre">
    <p class="hf-encadre-titre">${textes.encadre_titre}</p>
    <p>${remplir(textes.encadre, message)}</p>
    <p>${remplir(textes.mise_en_garde, { ...message, ondam: d.ondam != null ? `${fmt(d.ondam)} en ${d.annee}` : 'réalisé' })}</p>
  </div>`;
  const lignesTableau = d.fonctions.slice().sort((a, b) => b.valeur - a.valeur).flatMap(f => [
    [f.libelle, fmt(f.valeur), points(100 * f.part)],
    ...d.sousFonctions.filter(s => s.parent === f.id).map(s => [`dont ${s.code} ${s.libelle}`, fmt(s.valeur), points(100 * s.part)]),
  ]);
  return html`<${Figure} id=${id} titre=${remplir(textes.titre, message)} statut=${d.prov.statut} lecture=${textes.lecture} dessin=${dessin}
    legende=${[{ classe: 'g-accent', libelle: `Santé (${message.code_sante})` }, { classe: 'g-accent-3', libelle: `${message.maladie} (${message.code_maladie}, protection sociale)` }]}
    apres=${encadre}
    note=${`Total : ${fmt(d.total)}${d.provisoire ? ` (${d.annee} provisoire)` : ''}${d.decalee ? ` ; ${d.annee}, dernière année publiée` : ''}. Les petites fonctions sont regroupées dans « Autres » quand leur libellé ne tient pas : voir les données.`}
    tableau=${{ entetes: ['Fonction', 'Montant', 'Part'], lignes: [...lignesTableau, ['Total', fmt(d.total), points(100)], ['ONDAM (champ différent)', d.ondam != null ? fmt(d.ondam) : '—', '—']] }}
    donnees=${{ id: 'depenses-publiques-par-fonction', sources: d.sources, colonnes: [col('annee', 'Année'), col('code', 'Code'), col('fonction', 'Fonction'), col('niveau', 'Niveau'), col('montant', 'Montant', MD), col('part', 'Part', '%')],
      lignes: [...d.fonctions.slice().sort((a, b) => b.valeur - a.valeur).flatMap(f => [[d.annee, f.id, f.libelle, 1, montant(f.valeur), pc(f.part)], ...d.sousFonctions.filter(s => s.parent === f.id).map(s => [d.annee, s.code, s.libelle, 2, montant(s.valeur), pc(s.part)])]), [d.annee, '', 'Total', 0, montant(d.total), 100]] }} />`;
}

// ---- DCSi par pays ----------------------------------------------------------------

export function BarresPays({ c, textes, message, id = 'hf-g-pays' }) {
  const lecture = remplir(textes.lecture, { annee: c.annee, precedente: c.precedente });
  const dessin = L => {
    const G = L < ETROIT ? 92 : 130, pas = 26, H = c.lignes.length * pas + 24;
    const max = Math.ceil(Math.max(...c.lignes.map(l => Math.max(l.valeur, l.precedente || 0))) / 2) * 2;
    const x = v => G + v / max * (L - G - 44);
    return svgDe(id, L, H, lecture, html`${c.lignes.map((l, i) => {
      const y = 4 + i * pas, fr = l.id === 'FR', ue = l.id === 'UE';
      return html`<g key=${l.id}>
        <text x=${G - 8} y=${y + 13} class=${'g-libelle' + (fr || ue ? ' g-gras' : '')} text-anchor="end">${ue ? (L < ETROIT ? 'Moyenne UE' : 'Union européenne') : l.libelle}</text>
        <rect x=${G} y=${y} width=${(x(l.valeur) - G).toFixed(1)} height="18" class=${fr ? 'g-accent' : ue ? 'g-neutre-1' : 'g-neutre-3'}><title>${l.libelle} ${c.annee} : ${points(l.valeur)} du PIB</title></rect>
        ${l.precedente != null ? html`<circle cx=${x(l.precedente).toFixed(1)} cy=${y + 9} r="3.5" class="g-point-creux"><title>${l.libelle} ${c.precedente} : ${points(l.precedente)}</title></circle>` : null}
        <text x=${(x(Math.max(l.valeur, l.precedente || 0)) + 7).toFixed(1)} y=${y + 13} class=${'g-libelle' + (fr ? ' g-gras' : '')}>${nb(l.valeur)}</text>
      </g>`;
    })}
    <circle cx=${G + 4} cy=${H - 7} r="3.5" class="g-point-creux" /><text x=${G + 12} y=${H - 3} class="g-petit">${c.precedente} · valeurs en % du PIB</text>`);
  };
  return html`<${Figure} id=${id} titre=${remplir(textes.titre, message)} statut=${c.prov.statut} lecture=${lecture} dessin=${dessin}
    note=${remplir(textes.mise_en_garde, { annee: c.annee })}
    tableau=${{ entetes: ['Pays', `${c.annee}${c.provisoire ? ' (provisoire)' : ''}`, String(c.precedente)], lignes: c.lignes.map(l => [l.libelle, points(l.valeur, 2), l.precedente != null ? points(l.precedente, 2) : '—']) }}
    donnees=${{ id: 'dcsi-part-du-pib', sources: c.sources, colonnes: [col('pays', 'Pays'), col('part_' + c.annee, `DCSi ${c.annee}`, '% du PIB'), col('part_' + c.precedente, `DCSi ${c.precedente}`, '% du PIB')], lignes: c.lignes.map(l => [l.libelle, l.valeur, l.precedente]) }} />`;
}

// ---- Reste à charge par décile ----------------------------------------------------

const libDecile = (l, L) => (l.id === 'ensemble' ? (L < ETROIT ? 'Ens.' : 'Ensemble') : l.libelle);
// Abscisses : dix déciles, puis « Ensemble » séparé par un vide.
const colonnes = (n, L, G = 2) => {
  const pas = (L - G - 2) / (n + 0.6);
  return { pas, cx: i => G + (i + (i === n - 1 ? 0.6 : 0)) * pas + pas / 2 };
};
// parties (fenêtre « i », 0.81) : figures à afficher, parmi revenu, euros et dispersion
export function GraphiquesDeciles({ r, textes, messages, id = 'hf-g-deciles', parties = ['revenu', 'euros', 'dispersion'] }) {
  const n = r.revenu.length, M = messages;
  // 1. primes et reste à charge après complémentaire, en % du revenu
  const dessin1 = L => {
    const H = 196, B = 172, { pas, cx } = colonnes(n, L), bw = Math.min(34, pas * 0.68);
    const max = Math.max(...r.revenu.map(l => l.primes + l.rac)), hh = v => v / max * (B - 26);
    return svgDe(id, L, H, textes.lecture, r.revenu.map((l, i) => {
      const bx = cx(i) - bw / 2, hr = hh(l.rac), hp = hh(l.primes), ens = l.id === 'ensemble';
      const mis = l.id === M.revenu.max_id || l.id === M.revenu.dernier_id;
      return html`<g key=${l.id}>
        <rect x=${bx.toFixed(1)} y=${(B - hr).toFixed(1)} width=${bw.toFixed(1)} height=${hr.toFixed(1)} class="g-menages"><title>${l.libelle} : reste à charge ${points(l.rac, 2)}</title></rect>
        <rect x=${bx.toFixed(1)} y=${(B - hr - hp).toFixed(1)} width=${bw.toFixed(1)} height=${Math.max(hp - 1.5, 0.4).toFixed(1)} class=${ens ? 'g-neutre-1' : 'g-neutre-2'}><title>${l.libelle} : primes ${points(l.primes)}</title></rect>
        <text x=${cx(i).toFixed(1)} y=${(B - hr - hp - 5).toFixed(1)} class=${mis ? 'g-libelle g-gras' : 'g-petit'} text-anchor="middle">${nb(l.primes + l.rac)}</text>
        <text x=${cx(i).toFixed(1)} y=${B + 16} class=${'g-libelle' + (ens ? ' g-gras' : '')} text-anchor="middle">${libDecile(l, L)}</text>
      </g>`;
    }));
  };
  // 2. reste à charge par personne, avant et après complémentaire (euros)
  const dessin2 = L => {
    const H = 196, B = 172, { pas, cx } = colonnes(n, L), bw = Math.min(15, pas * 0.34);
    const maxE = Math.max(...r.euros.map(l => l.avantAmc)), he = v => v / maxE * (B - 26);
    return svgDe(id + '-e', L, H, '', r.euros.map((l, i) => {
      const c = cx(i), ens = l.id === 'ensemble', lab = ens || i === 0 || i === n - 2;
      return html`<g key=${l.id}>
        <rect x=${(c - bw - 1).toFixed(1)} y=${(B - he(l.avantAmc)).toFixed(1)} width=${bw.toFixed(1)} height=${he(l.avantAmc).toFixed(1)} class="g-neutre-2"><title>${l.libelle} : ${l.avantAmc} € avant complémentaire</title></rect>
        <rect x=${(c + 1).toFixed(1)} y=${(B - he(l.apresAmc)).toFixed(1)} width=${bw.toFixed(1)} height=${he(l.apresAmc).toFixed(1)} class="g-menages"><title>${l.libelle} : ${l.apresAmc} € après complémentaire</title></rect>
        ${lab ? html`<text x=${(c - bw / 2 - 1).toFixed(1)} y=${(B - he(l.avantAmc) - 4).toFixed(1)} class="g-petit" text-anchor="middle">${l.avantAmc}</text>
          <text x=${(c + bw / 2 + 1).toFixed(1)} y=${(B - he(l.apresAmc) - 4).toFixed(1)} class="g-petit g-gras" text-anchor="middle">${l.apresAmc}</text>` : null}
        <text x=${c.toFixed(1)} y=${B + 16} class=${'g-libelle' + (ens ? ' g-gras' : '')} text-anchor="middle">${libDecile(l, L)}</text>
      </g>`;
    }), false);
  };
  // 3. dispersion : effort total par dixième de taux d'effort
  const dessin3 = L => {
    const G = L < ETROIT ? 128 : 160, pas = 20, H = r.dispersion.length * pas + 6;
    const maxD = Math.max(...r.dispersion.map(l => l.valeur)), w = v => v / maxD * (L - G - 40);
    return svgDe(id + '-d', L, H, textes.lecture_dispersion, r.dispersion.map((l, i) => {
      const fort = /top/.test(l.id), ens = l.id === 'ensemble';
      return html`<g key=${l.id}>
        <text x=${G - 8} y=${4 + i * pas + 11} class=${'g-libelle' + (fort || ens ? ' g-gras' : '')} text-anchor="end">${l.libelle}</text>
        <rect x=${G} y=${4 + i * pas} width=${w(l.valeur).toFixed(1)} height="14" class=${fort ? 'g-menages' : ens ? 'g-neutre-1' : 'g-neutre-3'}><title>${l.libelle} : ${points(l.valeur)}</title></rect>
        <text x=${(G + w(l.valeur) + 5).toFixed(1)} y=${4 + i * pas + 11} class=${'g-libelle' + (fort ? ' g-gras' : '')}>${nb(l.valeur)}</text>
      </g>`;
    }));
  };
  const avecAnnee = m => ({ ...m, annee: r.annee });
  return html`<div class="hf-graphiques">
    ${parties.includes('revenu') ? html`<${Figure} id=${id} titre=${remplir(textes.titre, avecAnnee(M.revenu))} statut=${r.prov.revenu.statut} lecture=${textes.lecture} dessin=${dessin1}
      legende=${[{ classe: 'g-menages', libelle: 'Reste à charge après complémentaire' }, { classe: 'g-neutre-2', libelle: 'Primes des complémentaires' }]}
      note=${'Reste à charge en part du revenu lu sur le graphique publié (non étiqueté), au centième de point près. ' + textes.mise_en_garde}
      tableau=${{ entetes: ['Dixième de niveau de vie', 'Primes', 'Reste à charge', 'Total'], lignes: r.revenu.map(l => [l.libelle, points(l.primes), points(l.rac, 2), points(l.primes + l.rac)]) }}
      donnees=${{ id: 'reste-a-charge-revenu', sources: r.sources, colonnes: [col('dixieme', 'Dixième de niveau de vie'), col('primes', 'Primes', '% du revenu'), col('reste_a_charge', 'Reste à charge', '% du revenu'), col('total', 'Total', '% du revenu')], lignes: r.revenu.map(l => [l.libelle, l.primes, l.rac, montant(l.primes + l.rac)]) }} />` : null}
    ${parties.includes('euros') ? html`<${Figure} id=${id + '-e'} titre=${remplir(textes.titre_euros, avecAnnee(M.euros))} statut=${r.prov.euros.statut} lecture=${textes.lecture_euros} dessin=${dessin2}
      legende=${[{ classe: 'g-neutre-2', libelle: 'Avant complémentaire (après assurance maladie obligatoire)' }, { classe: 'g-menages', libelle: 'Après complémentaire' }]}
      tableau=${{ entetes: ['Dixième de niveau de vie', 'Avant complémentaire', 'Après complémentaire'], lignes: r.euros.map(l => [l.libelle, `${l.avantAmc}${ESPACE}€`, `${l.apresAmc}${ESPACE}€`]) }}
      donnees=${{ id: 'reste-a-charge-euros', sources: r.sources, colonnes: [col('dixieme', 'Dixième de niveau de vie'), col('avant', 'Avant complémentaire', '€ par personne'), col('apres', 'Après complémentaire', '€ par personne')], lignes: r.euros.map(l => [l.libelle, l.avantAmc, l.apresAmc]) }} />` : null}
    ${M.dispersion && parties.includes('dispersion') ? html`<${Figure} id=${id + '-d'} titre=${remplir(textes.titre_dispersion, avecAnnee(M.dispersion))} statut=${r.prov.dispersion.statut} lecture=${textes.lecture_dispersion} dessin=${dessin3}
      tableau=${{ entetes: ['Dixième de taux d’effort', 'Effort total'], lignes: r.dispersion.map(l => [l.libelle, points(l.valeur)]) }}
      donnees=${{ id: 'reste-a-charge-dispersion', sources: r.sources, colonnes: [col('dixieme', 'Dixième de taux d’effort'), col('effort', 'Effort total', '% du revenu')], lignes: r.dispersion.map(l => [l.libelle, l.valeur]) }} />` : null}
  </div>`;
}

// ---- Échanges extérieurs de produits de santé --------------------------------------

const CLASSES_POSTES = { C21Z: 'g-neutre-2', C26F: 'g-accent-2', C32B: 'g-accent' };
const COURTS_POSTES = { C21Z: 'Pharmacie', C26F: 'Électromédical', C32B: 'Instruments, optique' };
// Position des barres : les repères (2000, 2010) sont séparés de la série par un vide.
const positions = (lignes, L, G, D = 4) => {
  const n = lignes.length + 1, pas = (L - G - D) / n;
  return { pas, xs: lignes.map((l, i) => G + (i + (l.repere ? 0 : 1)) * pas + pas * 0.18), bw: Math.min(22, pas * 0.64) };
};
const etiquetteAnnee = (l, actif, pas) => l.repere || actif || (pas > 30 ? true : l.annee % (pas > 18 ? 2 : 4) === 1);
// Ordonnée du libellé d'une année : 2000 et 2010, côte à côte, décalés quand la place manque.
const yAnnee = (l, pas, H) => (l.repere && pas < 36 && l.annee === 2000 ? H - 15 : H - 4);
const anneeCourte = (l, actif, pas) => (pas > 30 || l.repere || actif ? l.annee : String(l.annee).slice(2));
// parties (fenêtre « i », 0.81) : « sante » (évolution du solde, tableau ouvert) et « total » (ensemble des biens)
export function GraphiqueBalance({ b, textes, annee, message, id = 'hf-g-balance', parties = ['sante', 'total'], tableauOuvert = false }) {
  const lignes = b.lignes;
  const large = L => L >= 600;
  // panneau 1 : soldes par poste (barres empilées autour de zéro) et solde santé (ligne)
  const dessin1 = L => {
    const R = large(L) ? 170 : 6, H = 240, Z = 112, G = 30;
    const haut = Math.max(...lignes.map(l => Object.values(l.postes).filter(v => v > 0).reduce((s, v) => s + v, 0)));
    const bas = Math.max(...lignes.map(l => -Object.values(l.postes).filter(v => v < 0).reduce((s, v) => s + v, 0)));
    const k = (Z - 18) / Math.max(haut, bas);
    const { xs, bw, pas } = positions(lignes, L, G, R);
    const grad = [-6, -3, 0, 3, 6].filter(v => Math.abs(v) <= Math.max(haut, bas) + 1);
    const serie = lignes.filter(l => !l.repere);
    const iDebut = message.debut ? lignes.findIndex(l => l.annee === message.debut) : -1;
    const centre = i => xs[i] + bw / 2;
    const ligneSante = serie.map(l => { const i = lignes.indexOf(l); return `${centre(i).toFixed(1)},${(Z - l.sante * k).toFixed(1)}`; }).join(' ');
    const fin = lignes.length - 1, dernier = lignes[fin];
    // étiquettes directes à droite (grand écran) : postes et solde santé de la dernière année
    let cumH = Z, cumB = Z;
    const etiquettes = b.postes.map(p => {
      const v = dernier.postes[p.id], h = Math.abs(v) * k, y = v >= 0 ? (cumH -= h) + h / 2 : (cumB += h) - h / 2;
      return { id: p.id, y, texte: `${COURTS_POSTES[p.id] || p.court} ${solde(v)}` };
    });
    etiquettes.push({ id: 'sante', y: Z - dernier.sante * k, texte: `Solde santé ${solde(dernier.sante)}`, fort: true });
    // écarter les étiquettes qui se chevauchent
    etiquettes.sort((a, c) => a.y - c.y);
    for (let i = 1; i < etiquettes.length; i++) if (etiquettes[i].y - etiquettes[i - 1].y < 13) etiquettes[i].y = etiquettes[i - 1].y + 13;
    return svgDe(id, L, H, textes.lecture, html`
      ${iDebut >= 0 ? html`<rect x=${(xs[iDebut] - pas * 0.16).toFixed(1)} y="2" width=${(xs[fin] + bw - xs[iDebut] + pas * 0.32).toFixed(1)} height=${H - 26} class="g-bande" />
        <text x=${(xs[iDebut] - pas * 0.1).toFixed(1)} y="12" class="g-petit">solde santé négatif</text>` : null}
      ${grad.map(v => html`<g key=${v}><line x1=${G} x2=${L - R} y1=${Z - v * k} y2=${Z - v * k} class=${v === 0 ? 'g-zero' : 'g-grille'} /><text x=${G - 4} y=${Z - v * k + 3} class="g-petit" text-anchor="end">${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v)}</text></g>`)}
      ${lignes.map((l, i) => {
        let h0 = Z, b0 = Z;
        const rects = b.postes.map(p => {
          const v = l.postes[p.id], h = Math.abs(v) * k;
          const y = v >= 0 ? (h0 -= h) : b0;
          if (v < 0) b0 += h;
          return html`<rect key=${p.id} x=${xs[i].toFixed(1)} y=${y.toFixed(1)} width=${bw.toFixed(1)} height=${Math.max(h - 1, 0.4).toFixed(1)} class=${CLASSES_POSTES[p.id]}><title>${p.court} ${l.annee} : ${solde(v)}</title></rect>`;
        });
        const actif = String(l.annee) === String(annee);
        return html`<g key=${l.annee}>
          ${rects}
          ${l.repere ? html`<circle cx=${centre(i).toFixed(1)} cy=${(Z - l.sante * k).toFixed(1)} r="3.5" class="g-point"><title>Ensemble des produits de santé ${l.annee} : ${solde(l.sante)}</title></circle>` : null}
          ${etiquetteAnnee(l, actif, pas) ? html`<text x=${centre(i).toFixed(1)} y=${yAnnee(l, pas, H)} class=${'g-petit' + (actif ? ' g-gras' : '')} text-anchor="middle">${anneeCourte(l, actif, pas)}</text>` : null}
        </g>`;
      })}
      <polyline points=${ligneSante} class="g-ligne" />
      ${serie.map(l => { const i = lignes.indexOf(l); return html`<circle key=${'p' + l.annee} cx=${centre(i).toFixed(1)} cy=${(Z - l.sante * k).toFixed(1)} r="3.5" class="g-point"><title>Ensemble des produits de santé ${l.annee} : ${solde(l.sante)}</title></circle>`; })}
      ${large(L) ? etiquettes.map(e => html`<text key=${e.id} x=${L - R + 8} y=${(e.y + 4).toFixed(1)} class=${'g-libelle' + (e.fort ? ' g-gras' : '')}>${e.texte}</text>`) : null}
      <text x="2" y=${Z - Math.max(...grad) * k - 10} class="g-petit">Md€</text>`);
  };
  // panneau 2 : solde de l'ensemble des biens (échelle propre)
  const dessin2 = L => {
    const H = 150, G = 30, minT = Math.min(...lignes.map(l => l.total)), kt = (H - 50) / -minT;
    const { xs, bw, pas } = positions(lignes, L, G);
    return svgDe(id + '-t', L, H, '', html`
      <line x1=${G} x2=${L - 2} y1="16" y2="16" class="g-zero" /><text x=${G - 4} y="19" class="g-petit" text-anchor="end">0</text>
      ${lignes.map((l, i) => {
        const h = -l.total * kt, actif = String(l.annee) === String(annee);
        return html`<g key=${l.annee}>
          <rect x=${xs[i].toFixed(1)} y="16" width=${bw.toFixed(1)} height=${Math.max(h, 0.4).toFixed(1)} class=${actif ? 'g-neutre-1' : 'g-neutre-3'}><title>Ensemble des biens ${l.annee} : ${solde(l.total)}</title></rect>
          ${etiquetteAnnee(l, actif, pas) ? html`<text x=${(xs[i] + bw / 2).toFixed(1)} y=${yAnnee(l, pas, H)} class=${'g-petit' + (actif ? ' g-gras' : '')} text-anchor="middle">${anneeCourte(l, actif, pas)}</text>` : null}
          ${actif || l.total === minT ? html`<text x=${(xs[i] + bw / 2).toFixed(1)} y=${(16 + h + 12).toFixed(1)} class="g-petit" text-anchor="middle">${(l.total < 0 ? '−' : '') + nb(Math.abs(l.total), 0)}</text>` : null}
        </g>`;
      })}
      <text x=${L - 2} y="10" class="g-petit" text-anchor="end">Md€</text>`, false);
  };
  const titre = message.debut ? remplir(textes.titre, message) : remplir(textes.titre_repli, message);
  const legende = [...b.postes.map(p => ({ classe: CLASSES_POSTES[p.id], libelle: `${p.court} (${p.nomenclature})` })), { classe: 'g-point-legende', libelle: 'Solde de l’ensemble des produits de santé' }];
  const donneesBalance = { id: 'echanges-produits-de-sante', sources: b.sources, colonnes: [col('annee', 'Année'), ...b.postes.map(p => col(p.id, p.court, MD)), col('sante', 'Ensemble santé', MD), col('total', 'Ensemble des biens', MD)], lignes: b.lignes.map(l => [l.annee, ...b.postes.map(p => montant(l.postes[p.id])), montant(l.sante), montant(l.total)]) };
  return html`<div class="hf-graphiques">
    ${parties.includes('sante') ? html`<${Figure} id=${id} titre=${titre} statut=${b.prov.statut} ouvert=${tableauOuvert} lecture=${remplir(textes.lecture, { debut: b.debut, fin: b.fin })} dessin=${dessin1}
      legende=${legende}
      note=${`2000 et 2010 : repères de l’analyse annuelle des douanes ; ${b.debut} à ${b.fin} : séries annuelles. ` + textes.mise_en_garde}
      tableau=${{ entetes: ['Année', ...b.postes.map(p => p.court), 'Ensemble santé', 'Ensemble des biens'], lignes: b.lignes.map(l => [String(l.annee), ...b.postes.map(p => solde(l.postes[p.id])), solde(l.sante), solde(l.total)]) }} donnees=${donneesBalance} />` : null}
    ${parties.includes('total') ? html`<${Figure} id=${id + '-t'} titre=${remplir(textes.titre_total, message)} statut=${b.prov.statut} dessin=${dessin2} classe=${parties.includes('sante') ? 'hf-graphique-second' : ''}
      lecture=${textes.lecture_total} donnees=${donneesBalance} />` : null}
  </div>`;
}

// ---- Pathologies : treemap des groupes, par grand poste ----------------------------

// Couleurs des groupes (version 0.50.1) : une teinte par groupe identifié, qui suit
// le groupe d'un graphique à l'autre ; dix teintes (variables --g-cat-*, choisies
// au validateur de palette, libellés directs en relais). Traitements chroniques et
// épisodes de soins reprennent, hachurée, la teinte de la pathologie apparentée.
// Groupe absent de la table (hospitalisations ponctuelles, sans pathologie
// repérée, soins courants, autres affections de longue durée) : gris.
export const COULEURS_GROUPES = {
  CAN_CAT_CAT: { teinte: 'violet' }, MCV_CAT_CAT: { teinte: 'rouge' }, PSY_CAT_CAT: { teinte: 'bleu' }, DIA_CAT_CAT: { teinte: 'orange' },
  NEU_CAT_CAT: { teinte: 'turquoise' }, IRV_CAT_CAT: { teinte: 'jaune' }, RES_CAT_EXC: { teinte: 'vert' }, MAT_CAT_INC: { teinte: 'rose' },
  IRT_CAT_CAT: { teinte: 'marine' }, MFP_CAT_EXC: { teinte: 'brun' },
  TFC_CAT_EXC: { teinte: 'rouge', motif: true }, TPS_CAT_EXC: { teinte: 'bleu', motif: true },
  TAA_CAT_EXC: { teinte: 'jaune', motif: true }, INF_COV_HOS: { teinte: 'vert', motif: true },
};
const TEINTES = ['1', '2', '3'];
const PARTS_TEINTE = { 1: 100, 2: 60, 3: 32 };
// Remplissage d'une bande : teinte du groupe, éclaircie vers le fond (2 : ville,
// 3 : prestations en espèces), hachurée s'il y a lieu ; gris sinon.
function remplissage(idGroupe, niveau, motifs, idFig) {
  const c = COULEURS_GROUPES[idGroupe];
  if (!c) return { classe: `g-neutre-${niveau}`, style: null };
  const base = `var(--g-cat-${c.teinte})`;
  const fill = niveau === 1 ? base : `color-mix(in oklab, ${base} ${PARTS_TEINTE[niveau]}%, var(--panel))`;
  if (!c.motif) return { classe: '', style: { fill } };
  const idMotif = `${idFig}-m-${c.teinte}-${niveau}`;
  motifs.set(idMotif, fill);
  return { classe: '', style: { fill: `url(#${idMotif})` } };
}
const defsMotifs = motifs => html`<defs>${[...motifs].map(([idm, fill]) => html`<pattern key=${idm} id=${idm} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
  <rect width="6" height="6" style=${{ fill }} /><line x1="0" y1="0" x2="0" y2="6" class="g-motif-trait" /></pattern>`)}</defs>`;

export function TreemapPathologies({ g, grandsPostes, textes, id = 'hf-g-patho-carte' }) {
  // ordre des bandes : hospitalisations, soins de ville, prestations en espèces (du plus foncé au plus clair)
  const ordre = ['hopital', 'ville', 'especes'].filter(x => grandsPostes.some(gp => gp.id === x));
  const libGp = Object.fromEntries(grandsPostes.map(gp => [gp.id, gp.libelle]));
  const elements = g.groupes.map(x => ({ id: x.id, valeur: x.valeur, noms: [x.libelle, x.abrege], libelle: x.libelle, grandsPostes: x.grandsPostes }));
  const options = { montant: v => fmt(v), autres: membres => [`${membres.length} autres groupes`, `${membres.length} autres`, 'Autres'] };
  // téléphone : barres horizontales, une par groupe (le treemap y regrouperait trop de groupes)
  const barres = L => {
    const max = g.groupes[0].valeur, PAS = 36, motifs = new Map();
    const lignes = g.groupes.map((x, i) => {
      const y = i * PAS, tete = g.tete.includes(x.id), w = x.valeur / max * (L - 4);
      const bandes = trancher({ x: 1, y: y + 17, w, h: 13 }, ordre.map((o, j) => ({ id: o, valeur: x.grandsPostes[o], ...remplissage(x.id, j + 1, motifs, id) })));
      return html`<g key=${x.id}>
        <text x="0" y=${y + 12} class=${'g-libelle' + (tete ? ' g-gras' : '')}>${x.abrege} · ${fmt(x.valeur)}</text>
        ${bandes.map(b => html`<rect key=${b.id} x=${b.x.toFixed(1)} y=${b.y} width=${Math.max(b.w - 1, 0.3).toFixed(1)} height=${b.h} class=${b.classe} style=${b.style}><title>${x.libelle} — ${libGp[b.id]} : ${fmt(b.valeur)}</title></rect>`)}
        ${tete ? html`<rect x="0" y=${y + 16} width=${(w + 1).toFixed(1)} height="15" class="g-contour-fort" />` : null}
      </g>`;
    });
    return svgDe(id, L, g.groupes.length * PAS + 2, textes.lecture, html`${defsMotifs(motifs)}${lignes}`);
  };
  const dessin = L => {
    if (L < ETROIT) return barres(L);
    const H = Math.round(Math.min(560, Math.max(320, L * 0.66)));
    const tuiles = treemapLisible(elements, L, H, options), motifs = new Map();
    const contenu = tuiles.map(t => {
      const membres = t.membres || [t.source];
      const gp = Object.fromEntries(ordre.map(o => [o, membres.reduce((s, m) => s + m.grandsPostes[o], 0)]));
      const tete = !t.membres && g.tete.includes(t.id);
      const r = { x: t.x + 1, y: t.y + 1, w: Math.max(t.w - 2, 0.5), h: Math.max(t.h - 2, 0.5) };
      const bandes = trancher(r, ordre.map((o, i) => ({ id: o, valeur: gp[o], ...remplissage(t.membres ? null : t.id, i + 1, motifs, id) })));
      const nom = t.membres ? t.membres.map(m => `${m.libelle} ${fmt(m.valeur)}`).join(' ; ') : t.source.libelle;
      return html`<g key=${t.id}>
        ${bandes.map(b => html`<rect key=${b.id} x=${b.x.toFixed(1)} y=${b.y.toFixed(1)} width=${Math.max(b.w - (r.w >= r.h ? 1 : 0), 0.3).toFixed(1)} height=${Math.max(b.h - (r.w >= r.h ? 0 : 1), 0.3).toFixed(1)} class=${b.classe} style=${b.style}><title>${nom} — ${libGp[b.id]} : ${fmt(b.valeur)}</title></rect>`)}
        ${tete ? html`<rect x=${(r.x + 1.25).toFixed(1)} y=${(r.y + 1.25).toFixed(1)} width=${Math.max(r.w - 3.5, 0.5).toFixed(1)} height=${Math.max(r.h - 2.5, 0.5).toFixed(1)} class="g-contour-fort" />` : null}
        ${texteTuile(t, { pastille: true, gras: tete })}
      </g>`;
    });
    return svgDe(id, L, H, textes.lecture, html`${defsMotifs(motifs)}${contenu}`);
  };
  const legende = [
    ...ordre.map((o, i) => ({ classe: `g-neutre-${TEINTES[i]}`, libelle: libGp[o] })),
    { classe: 'g-motif', libelle: 'Hachures : traitement ou épisode, teinte de la pathologie apparentée' },
    { classe: 'g-contour-legende', libelle: 'Contour épais : les trois pathologies du titre' },
  ];
  return html`<${Figure} id=${id} titre=${remplir(textes.titre, g.message)} statut="officiel" lecture=${textes.lecture} dessin=${dessin}
    legende=${legende} note=${textes.mise_en_garde}
    tableau=${{ entetes: ['Groupe', 'Dépense', 'Part', ...ordre.map(o => libGp[o])], lignes: g.groupes.map(x => [x.libelle, fmt(x.valeur), points(100 * x.valeur / g.total), ...ordre.map(o => fmt(x.grandsPostes[o]))]) }}
    donnees=${{ id: 'pathologies', sources: ['ameli_cartographie'], colonnes: [col('groupe', 'Groupe'), col('depense', 'Dépense', MD), col('part', 'Part', '%'), ...ordre.map(o => col(o, libGp[o], MD))], lignes: g.groupes.map(x => [x.libelle, montant(x.valeur), pc(x.valeur / g.total), ...ordre.map(o => montant(x.grandsPostes[o]))]) }} />`;
}

// ---- Pathologies : bulles (patients, dépense par patient, dépense totale) -----------

const lnAxe = v => Math.log10(v);
const formatPatients = v => (v >= 1e6 ? `${v / 1e6} M` : `${v / 1e3} k`);
const fmtEurosEntier = v => `${Math.round(v / 10) * 10}`.replace(/\B(?=(\d{3})+(?!\d))/g, ESPACE) + ESPACE + '€';
const formatEuros = v => (v >= 1000 ? `${(v / 1000).toString().replace('.', ',')} k€` : `${v} €`);
const graduations = (min, max) => [1, 3].flatMap(m => [1e2, 1e3, 1e4, 1e5, 1e6, 1e7, 1e8].map(p => m * p)).filter(v => v >= min && v <= max).sort((a, b) => a - b);
export function BullesPathologies({ b, textes, id = 'hf-g-patho-bulles' }) {
  const P = b.points;
  const mis = id_ => !!(b.max && id_ === b.max.id);
  const dessin = L => {
    const G = 46, D = 10, H = Math.round(L < ETROIT ? L * 1.05 : 380), B = H - 30;
    const xmin = Math.min(...P.map(p => p.patients)) / 1.6, xmax = Math.max(...P.map(p => p.patients)) * 1.6;
    const ymin = Math.min(...P.map(p => p.parPatient)) / 1.6, ymax = Math.max(...P.map(p => p.parPatient)) * 1.6;
    const x = v => G + (lnAxe(v) - lnAxe(xmin)) / (lnAxe(xmax) - lnAxe(xmin)) * (L - G - D);
    const y = v => B - (lnAxe(v) - lnAxe(ymin)) / (lnAxe(ymax) - lnAxe(ymin)) * (B - 8);
    const rMax = L < ETROIT ? 18 : 26, vMax = Math.max(...P.map(p => p.valeur)), motifs = new Map();
    const remplis = Object.fromEntries(P.map(p => [p.id, remplissage(p.id, 1, motifs, id)]));
    const rayon = v => Math.max(Math.sqrt(v / vMax) * rMax, 2.5);
    // ligne de la dépense moyenne par personne (dépense de la cartographie / effectif total)
    const moy = b.moyenne && b.moyenne > ymin && b.moyenne < ymax ? { y: y(b.moyenne), texte: `moyenne par personne\u00a0: ${fmtEurosEntier(b.moyenne)}` } : null;
    // libellés : ceux du message d'abord, puis du plus gros au plus petit, sans chevauchement
    const boites = P.map(p => ({ x0: x(p.patients) - rayon(p.valeur), x1: x(p.patients) + rayon(p.valeur), y0: y(p.parPatient) - rayon(p.valeur), y1: y(p.parPatient) + rayon(p.valeur) }));
    const libelles = moy ? [{ id: 'moyenne', boite: { x0: L - D - largeurTexte(moy.texte, 11) - 2, x1: L - D, y0: moy.y - 14, y1: moy.y - 1 }, sansTexte: true }] : [];
    const recouvre = (a, c) => a.x0 < c.x1 && c.x0 < a.x1 && a.y0 < c.y1 && c.y0 < a.y1;
    const ordre = P.slice().sort((p, q) => (mis(q.id) - mis(p.id)) || q.valeur - p.valeur);
    for (const p of ordre) {
      const t = p.abrege, lt = largeurTexte(t, mis(p.id) ? 11.5 : 11, mis(p.id)), cx = x(p.patients), cy = y(p.parPatient), r = rayon(p.valeur);
      // positions essayées : à droite, à gauche, au-dessus, au-dessous, puis en
      // diagonale et plus loin (avec un trait de rappel)
      const essais = [];
      for (const d of [4, 16, 30]) {
        const k = r + d, kd = (r + d) * 0.72;
        essais.push(
          { x: cx + k, y: cy + 4, a: 'start' }, { x: cx - k, y: cy + 4, a: 'end' },
          { x: cx, y: cy - k - 1, a: 'middle' }, { x: cx, y: cy + k + 9, a: 'middle' },
          { x: cx + kd, y: cy - kd, a: 'start' }, { x: cx - kd, y: cy - kd, a: 'end' },
          { x: cx + kd, y: cy + kd + 8, a: 'start' }, { x: cx - kd, y: cy + kd + 8, a: 'end' },
        );
      }
      for (const e of [...essais, ...essais.map(x => ({ ...x, survol: true }))]) {
        const x0 = e.a === 'start' ? e.x : e.a === 'end' ? e.x - lt : e.x - lt / 2;
        const boite = { x0, x1: x0 + lt, y0: e.y - 10, y1: e.y + 3 };
        if (boite.x0 < G + 2 || boite.x1 > L - 2 || boite.y0 < 16 || boite.y1 > B - 2) continue;
        if (libelles.some(l => recouvre(l.boite, boite)) || (!e.survol && boites.some((bb, i) => P[i] !== p && recouvre(bb, boite)))) continue;
        const loin = Math.hypot((e.a === 'start' ? x0 : e.a === 'end' ? x0 + lt : e.x) - cx, e.y - 4 - cy) > r + 14;
        libelles.push({ id: p.id, ...e, boite, texte: t, fort: mis(p.id), rappel: loin ? { x: e.a === 'start' ? x0 - 1 : e.a === 'end' ? x0 + lt + 1 : e.x, y: e.y - 4, cx, cy, r } : null });
        break;
      }
    }
    const gx = graduations(xmin, xmax), gy = graduations(ymin, ymax);
    return svgDe(id, L, H, textes.lecture, html`
      ${gx.map(v => html`<g key=${'x' + v}><line x1=${x(v)} x2=${x(v)} y1="4" y2=${B} class="g-grille" /><text x=${x(v)} y=${B + 14} class="g-petit" text-anchor="middle">${formatPatients(v)}</text></g>`)}
      ${gy.map(v => html`<g key=${'y' + v}><line x1=${G} x2=${L - D} y1=${y(v)} y2=${y(v)} class="g-grille" /><text x=${G - 4} y=${y(v) + 3} class="g-petit" text-anchor="end">${formatEuros(v)}</text></g>`)}
      <text x=${L - D} y=${H - 2} class="g-petit" text-anchor="end">patients (échelle logarithmique) →</text>
      <text x=${G + 4} y="12" class="g-petit">↑ dépense par patient</text>
      ${moy ? html`<line x1=${G} x2=${L - D} y1=${moy.y.toFixed(1)} y2=${moy.y.toFixed(1)} class="g-iso" /><text x=${L - D} y=${(moy.y - 4).toFixed(1)} class="g-petit g-encre g-halo" text-anchor="end">${moy.texte}</text>` : null}
      ${defsMotifs(motifs)}
      ${P.slice().sort((p, q) => q.valeur - p.valeur).map(p => { const f = remplis[p.id]; return html`<circle key=${p.id} cx=${x(p.patients).toFixed(1)} cy=${y(p.parPatient).toFixed(1)} r=${rayon(p.valeur).toFixed(1)} class=${'g-bulle ' + (COULEURS_GROUPES[p.id] ? '' : 'g-neutre-2') + (mis(p.id) ? ' g-bulle-forte' : '')} style=${f.style}><title>${p.libelle} : ${fmt(p.valeur)} ; ${p.patients.toLocaleString('fr-FR')} patients ; ${Math.round(p.parPatient).toLocaleString('fr-FR')} € par patient</title></circle>`; })}
      ${libelles.filter(l => l.rappel && !l.sansTexte).map(l => { const q = l.rappel, d = Math.hypot(q.x - q.cx, q.y - q.cy) || 1; return html`<line key=${'r' + l.id} x1=${(q.cx + (q.x - q.cx) / d * q.r).toFixed(1)} y1=${(q.cy + (q.y - q.cy) / d * q.r).toFixed(1)} x2=${q.x.toFixed(1)} y2=${q.y.toFixed(1)} class="g-renvoi" />`; })}
      ${libelles.filter(l => !l.sansTexte).map(l => html`<text key=${'l' + l.id} x=${l.x.toFixed(1)} y=${l.y.toFixed(1)} text-anchor=${l.a} class=${'g-halo ' + (l.fort ? 'g-etiquette' : 'g-petit g-encre')}>${l.texte}</text>`)}`);
  };
  const m = b.message;
  return html`<${Figure} id=${id} titre=${m ? remplir(textes.titre, m) : textes.titre_repli} statut="calcule" lecture=${m ? remplir(textes.lecture, m) : textes.lecture_repli} dessin=${dessin}
    note=${textes.mise_en_garde}
    tableau=${{ entetes: ['Groupe', 'Patients', 'Dépense par patient', 'Dépense'], lignes: [
      ...P.slice().sort((p, q) => q.valeur - p.valeur).map(p => [p.libelle, p.patients.toLocaleString('fr-FR'), `${Math.round(p.parPatient).toLocaleString('fr-FR')}${ESPACE}€`, fmt(p.valeur)]),
      ...(b.moyenne ? [['Ensemble de la cartographie (dépense moyenne par personne)', b.personnes.toLocaleString('fr-FR'), `${Math.round(b.moyenne).toLocaleString('fr-FR')}${ESPACE}€`, fmt(b.moyenne * b.personnes / 1e9)]] : []),
    ] }}
    donnees=${{ id: 'pathologies-cout-par-patient', sources: ['ameli_cartographie'], colonnes: [col('groupe', 'Groupe'), col('patients', 'Patients', 'personnes'), col('par_patient', 'Dépense par patient', '€'), col('depense', 'Dépense', MD)], lignes: [
      ...P.slice().sort((p, q) => q.valeur - p.valeur).map(p => [p.libelle, p.patients, Math.round(p.parPatient), montant(p.valeur)]),
      ...(b.moyenne ? [['Ensemble de la cartographie (dépense moyenne par personne)', b.personnes, Math.round(b.moyenne), montant(b.moyenne * b.personnes / 1e9)]] : [])] }} />`;
}

// ---- Pathologies : rapprochement avec l'ONDAM et la CSBM ---------------------------

export function GraphiqueRapprochement({ r, annee, textes, id = 'hf-g-patho' }) {
  const paires = [
    { libelle: 'Champ de l’ONDAM', a: ['Cartographie', r.ondam.cartographie], b: ['ONDAM réalisé', r.ondam.ondam], ecart: r.ondam.ecart_part },
    { libelle: 'Soins', a: ['Cartographie', r.csbm.cartographie], b: ['CSBM, part Sécurité sociale', r.csbm.csbm_secu], ecart: r.csbm.ecart_part },
  ];
  const dessin = L => {
    const max = Math.max(...paires.flatMap(p => [p.a[1], p.b[1]]));
    // grand écran : libellés à gauche des barres ; téléphone : au-dessus
    const etroit = L < ETROIT, G = etroit ? 0 : 200, pas = etroit ? 36 : 23, haut = etroit ? 16 : 0;
    const x = v => v / max * (L - G - 112);
    const H = paires.length * (2 * pas + 14);
    return svgDe(id, L, H, textes.lecture, paires.map((p, i) => {
      const y = 2 + i * (2 * pas + 14);
      return html`<g key=${p.libelle}>${[p.a, p.b].map(([lib, v], j) => html`<g key=${lib}>
        <text x=${etroit ? 0 : G - 8} y=${y + j * pas + (etroit ? 11 : 13)} class=${'g-libelle' + (j ? '' : ' g-gras')} text-anchor=${etroit ? 'start' : 'end'}>${j ? lib : `${p.libelle} : cartographie`}</text>
        <rect x=${G} y=${y + j * pas + haut} width=${x(v).toFixed(1)} height="17" class=${j ? 'g-neutre-2' : 'g-accent'}><title>${j ? lib : 'Cartographie'} : ${fmt(v)}</title></rect>
        <text x=${(G + x(v) + 5).toFixed(1)} y=${y + j * pas + haut + 13} class=${'g-libelle' + (j ? '' : ' g-gras')}>${fmt(v)}${j ? '' : ` (${pctEcart(p.ecart)})`}</text>
      </g>`)}</g>`;
    }));
  };
  const message = { part: points(100 * r.ondam.cartographie / r.ondam.ondam, 0), annee };
  return html`<${Figure} id=${id} titre=${remplir(textes.titre, message)} statut="calcule" lecture=${textes.lecture} dessin=${dessin}
    note=${textes.mise_en_garde}
    tableau=${{ entetes: ['Rapprochement', 'Cartographie', 'Référence', 'Écart'], lignes: paires.map(p => [p.libelle, fmt(p.a[1]), `${fmt(p.b[1])} (${p.b[0]})`, pctEcart(p.ecart)]) }}
    donnees=${{ id: 'pathologies-rapprochement', sources: ['ameli_cartographie', ...(r.ondam.sources || []), ...(r.csbm.sources || [])], colonnes: [col('annee', 'Année'), col('champ', 'Rapprochement'), col('cartographie', 'Cartographie', MD), col('reference', 'Référence'), col('montant_reference', 'Montant de la référence', MD), col('ecart', 'Écart', '%')], lignes: paires.map(p => [annee, p.libelle, montant(p.a[1]), p.b[0], montant(p.b[1]), pc(p.ecart)]) }} />`;
}

