// Fiche d'un nœud : nature, statut de la donnée, montant de la vue affichée,
// part du périmètre, texte descriptif, écarts de répartition, principaux flux,
// sources.

import { html } from './html.js';
import { fmt, fmtPrecis, fmtFourchette, pct, pctFourchette } from '../format.js';
import { LIBELLES_STATUT } from '../statut.js';
import { texteDuNoeud } from '../fiches.js';
import { Fenetre } from './fenetre.js';

// « de la CSBM », « de l'ONDAM », « de la DCSi »
export function dePerimetre(libelle) {
  return /^[AEIOUYÉ]/i.test(libelle) ? `de l'${libelle}` : `de la ${libelle}`;
}

// Contenu de la fiche du nœud id dans le graphe affiché.
export function contenuFiche(app, id) {
  const { modele, donnees } = app.props;
  const g = app.graph;
  const n = g && g.nodes[id];
  if (!n) return null;
  const S = app.state;
  const texte = texteDuNoeud(modele, donnees.textes, n);
  let nature;
  if (n.kind === 'financeur') nature = 'Financeur';
  else if (n.kind === 'dest') nature = 'Destination · ' + modele.GROUPS[n.group].label;
  else if (n.kind === 'ecart') nature = n.id === modele.ID_ECART_ONDAM ? 'Écart d’arrondi de publication' : 'Écart de répartition';
  else nature = (n.kind === 'interm' ? 'Intermédiaire · ' : 'Poste · ') + (modele.CATS[n.cat] || {}).label;
  let role = texte.texte;
  if (n.kind === 'dest' && n.importPart) {
    const f = modele.IMPORTS_F && modele.IMPORTS_F[n.id];
    role += ' Part importée estimée ≈ ' + Math.round(n.importPart * 100) + ' %' + (f ? ` (fourchette : ${pctFourchette(f)})` : '') + '.';
  }

  // Montant et part : ceux de la vue affichée.
  const perim = modele.PERIMETRES[S.perimetre];
  const provisoire = modele.YEARS[S.year] && modele.YEARS[S.year].provisoire;
  const montantLibelle = `Montant · ${perim.libelle} ${S.year}${provisoire ? ' (données provisoires)' : ''}`;
  const partLibelle = 'Part ' + dePerimetre(perim.libelle);

  // Flux amont et aval (vue affichée)
  const ins = g.links.filter(l => l.b === id).sort((a, b) => b.value - a.value);
  const outs = g.links.filter(l => l.a === id).sort((a, b) => b.value - a.value);
  const mk = (l, dir) => {
    const autre = g.nodes[dir === 'in' ? l.a : l.b];
    return { label: (dir === 'in' ? '← ' : '→ ') + (autre ? autre.label : '?'), value: l.value < 0.1 ? fmtPrecis(l.value) : fmt(l.value), couleur: autre ? app.nodeColor(autre) : '#999' };
  };
  let flux, fluxTitre = 'Flux amont / aval';
  if (ins.length && outs.length) flux = ins.slice(0, 4).map(l => mk(l, 'in')).concat(outs.slice(0, 6).map(l => mk(l, 'out')));
  else if (outs.length) { flux = outs.slice(0, 9).map(l => mk(l, 'out')); fluxTitre = 'Flux aval (vers)'; }
  else { flux = ins.slice(0, 9).map(l => mk(l, 'in')); fluxTitre = 'Flux amont (depuis)'; }

  return {
    titre: n.label, nature, role, aValider: !!texte.a_valider,
    // méthode du montant (répartition estimée, somme de postes, report d'un montant négatif…)
    methode: S.perimetre !== 'ondam' && (n.kind === 'acteur') && modele.ACTEURS.find(a => a.id === n.id)
      ? modele.ACTEURS.find(a => a.id === n.id).methodeFin : null,
    statut: n.prov ? n.prov.statut : 'estime', controle: n.prov ? n.prov.controle : null,
    montant: fmt(n.value), montantLibelle,
    // Fourchette d'une estimation, quand les profils d'emploi en donnent une.
    fourchette: n.fourchette ? 'Estimation : ' + fmtFourchette(n.fourchette) : null,
    part: pct(n.value, g.totalPerimetre), partLibelle,
    ecarts: S.perimetre === 'csbm' ? ecartsDuNoeud(app, n) : null,
    flux, fluxTitre, couleur: app.nodeColor(n),
    sources: sourcesFiche(modele, n, texte, S.perimetre).map(s => ({ id: s, ...donnees.sources.sources[s] })).filter(s => s.libelle),
  };
}

// Sources de la fiche : celles du texte, puis, en vue CSBM, celles du profil
// d'emploi de l'offreur ou de l'intermédiaire (ou des offreurs regroupés).
function sourcesFiche(modele, n, texte, perimetre) {
  const liste = [...texte.sources];
  if (perimetre === 'csbm' && (n.kind === 'acteur' || n.kind === 'interm')) {
    const ids = modele.AGG_ACTEURS.some(a => a.id === n.id)
      ? Object.keys(modele.AGG_ACTEUR_MAP).filter(id => modele.AGG_ACTEUR_MAP[id] === n.id)
      : [n.id];
    for (const id of ids) for (const s of modele.sourcesEmploi(id)) if (!liste.includes(s)) liste.push(s);
  }
  return liste;
}

// Écarts de répartition concernant un nœud : le sien, ceux des offreurs qu'il
// regroupe, ou, pour un nœud d'écart, la liste de tous les contributeurs.
function ecartsDuNoeud(app, n) {
  const { modele } = app.props;
  const liste = modele.ecartsProfils(app.state.year);
  let concernes;
  if (n.kind === 'ecart') concernes = liste.filter(e => (n.id === modele.ID_NON_REPARTI ? e.ecart > 0 : e.ecart < 0));
  else concernes = liste.filter(e => e.id === n.id || e.regroupement === n.id);
  if (!concernes.length) return null;
  const ligne = e => {
    const part = (100 * e.part).toFixed(1).replace('.', ',') + ' %';
    return e.ecart > 0
      ? `${e.label} : profil à ${part}, ${fmtPrecis(e.ecart)} non répartis`
      : `${e.label} : profil à ${part}, ${fmtPrecis(-e.ecart)} d'emplois au-delà des recettes`;
  };
  if (concernes.length === 1 && concernes[0].id === n.id) {
    const e = concernes[0];
    const part = (100 * e.part).toFixed(1).replace('.', ',') + ' %';
    return {
      intro: e.ecart > 0
        ? `Le profil d'emploi de ce poste totalise ${part} de ses recettes : ${fmtPrecis(e.ecart)} ne sont répartis vers aucune destination (nœud « Non réparti »).`
        : `Le profil d'emploi de ce poste totalise ${part} de ses recettes : il attribue ${fmtPrecis(-e.ecart)} de plus que ce qu'il reçoit (nœud « Excédent de répartition »).`,
      lignes: [],
    };
  }
  return {
    intro: n.kind === 'ecart' ? 'Offreurs concernés :' : 'Les profils d\'emploi de certains offreurs regroupés ici ne totalisent pas 100 % :',
    lignes: concernes.map(ligne),
  };
}

export function Fiche({ fiche, fermer, app }) {
  if (!fiche) return null;
  const pastilleStatut = html`<span class=${'hf-statut ' + fiche.statut}>${LIBELLES_STATUT[fiche.statut]}</span>`;
  const pastilleControle = fiche.controle ? null : html`<span class="hf-statut controle" title="Valeur non encore confrontée à sa source">Non contrôlé</span>`;
  return html`<${Fenetre} titreId="hf-fiche-titre" fermer=${fermer}>
      <div class="tete">
        <div class="tete-ligne">
          <div>
            <div class="nature">
              <span class="point" style=${{ background: fiche.couleur }}></span>
              <span class="type">${fiche.nature}</span>
              ${pastilleStatut}${pastilleControle}
            </div>
            <h2 id="hf-fiche-titre">${fiche.titre}</h2>
          </div>
          <button type="button" class="hf-fermer" data-focus-initial onClick=${fermer} aria-label="Fermer la fiche">×</button>
        </div>
        <div class="chiffres">
          <div><div class="chiffre-libelle">${fiche.montantLibelle}</div><div class="chiffre montant hf-num">${fiche.montant}</div>
            ${fiche.fourchette ? html`<div class="chiffre-fourchette hf-num">${fiche.fourchette}</div>` : null}</div>
          <div><div class="chiffre-libelle">${fiche.partLibelle}</div><div class="chiffre hf-num">${fiche.part}</div></div>
        </div>
      </div>
      <div class="corps">
        <p class="texte">${fiche.role}</p>
        ${fiche.methode ? html`<p class="texte methode"><strong>Montant :</strong> ${fiche.methode}</p>` : null}
        ${fiche.aValider ? html`<p class="a-valider">Texte provisoire, en attente de validation.</p>` : null}
        ${fiche.ecarts ? html`<div class="ecart"><strong>Écart de répartition.</strong> ${fiche.ecarts.intro}
          ${fiche.ecarts.lignes.length ? html`<ul>${fiche.ecarts.lignes.map(l => html`<li>${l}</li>`)}</ul>` : null}</div>` : null}
        ${app ? html`<div class="hf-fiche-actions">
          <button type="button" class="hf-outil" onClick=${app.voirDansLeDiagramme}>Voir dans le diagramme</button>
          <button type="button" class="hf-outil" onClick=${() => app.setState({ panneau: null, isoler: true, hoverNode: null, yOver: {} })}>N’afficher que ses flux</button>
        </div>` : null}
        <div class="rubrique">${fiche.fluxTitre}</div>
        <div class="flux">
          ${fiche.flux.map(c => html`<div class="flux-ligne">
            <span class="flux-nom"><span class="flux-point" style=${{ background: c.couleur }}></span><span>${c.label}</span></span>
            <span class="flux-valeur hf-num">${c.value}</span>
          </div>`)}
        </div>
        <div class="rubrique">Sources</div>
        <div class="sources">
          ${fiche.sources.map(s => s.url
            ? html`<a href=${s.url} target="_blank" rel="noopener">↗ ${s.libelle}<span class="hf-invisible"> (nouvel onglet)</span></a>`
            : html`<span>${s.libelle}</span>`)}
        </div>
      </div>
  <//>`;
}
