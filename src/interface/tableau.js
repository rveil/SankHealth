// Alternative textuelle du diagramme : tableau des flux de la vue affichée
// (origine, destination, montant, statut). Depuis la version 0.70.0, il
// s'affiche dans le cadre du diagramme, à la place du dessin (menu
// « Exporter », « Voir le tableau des flux » ; Échap ou « Revenir au
// diagramme » pour sortir ; adresse inchangée : « panneau=tableau »).

import { html } from './html.js';
import { fmt, fmtPrecis, fmtEcart, pctEcart } from '../format.js';
import { LIBELLES_STATUT } from '../statut.js';
import { elementsAffiches } from '../export-csv.js';
import { dePerimetre } from './fiche.js';
import { classeDuFlux, typeReference } from '../differentiel.js';

// Croissance d'un flux par rapport à la référence (inflation ou total), en toutes lettres (doublon de la couleur du diagramme).
const SENS = {
  total: { plus: 'Plus vite', moins: 'Moins vite', comme: 'Comme l’ensemble', aval: 'Aval : écart mécanique' },
  inflation: { plus: 'Plus vite que les prix', moins: 'Moins vite que les prix', comme: 'Comme les prix', aval: 'Aval : écart mécanique' },
};

export function TableauFlux({ app }) {
  const g = app.graph, S = app.state, M = app.props.modele;
  if (!g) return null;
  const perim = M.PERIMETRES[S.perimetre];
  // vue « Pathologies » (version 0.46.0) : année des données affichées, part du total de la cartographie
  const pathos = S.perimetre === 'pathologies';
  const annee = pathos ? g.year : S.year;
  const titreVue = pathos ? `${perim.nom_complet} ${annee}` : `${perim.libelle} ${S.year}${M.YEARS[S.year] && M.YEARS[S.year].provisoire ? ' (données provisoires)' : ''}`;
  const { flux } = elementsAffiches(g, S.perimetre);
  const lignes = flux.slice().sort((p, q) => g.nodes[p.a].col - g.nodes[q.a].col || q.value - p.value);
  const montant = v => (Math.abs(v) < 0.1 ? fmtPrecis(v) : fmt(v));
  const c = app.comparaison;
  const ecart = l => { const e = c && c.liens[l.a + '>' + l.b]; return e ? fmtEcart(e.ecart) + (e.pct != null ? ' (' + pctEcart(e.pct) + ')' : '') : '—'; };
  return html`<section class="hf-tableau-vue" id="hf-tableau-vue" aria-labelledby="hf-tableau-titre" tabindex="-1">
    <div class="tete">
      <div class="tete-ligne">
        <div>
          <div class="nature"><span class="type">Alternative textuelle du diagramme</span></div>
          <h2 id="hf-tableau-titre">Flux · ${titreVue}</h2>
        </div>
        <button type="button" class="hf-outil hf-retour-diagramme" onClick=${app.fermer}>Revenir au diagramme</button>
      </div>
    </div>
    <div class="corps">
      <p class="texte">${lignes.length} flux de la vue affichée, ${pathos ? 'des groupes de pathologies vers les postes' : 'du financement vers les destinations'}, par montant décroissant au sein de chaque colonne. Total ${g.filtre ? (pathos ? 'de la vue zoomée' : 'de la vue filtrée') : pathos ? 'de la cartographie' : dePerimetre(perim.libelle)} : ${fmt(g.total)}.${c ? ` Comparaison avec ${c.annee} : écarts en euros courants.` : ''}</p>
      <div class="hf-tableau-defile" tabindex="0" role="region" aria-labelledby="hf-tableau-titre">
        <table class="hf-tableau">
          <caption class="hf-invisible">${pathos ? 'Dépenses par pathologie' : 'Flux financiers'}, ${pathos ? annee : perim.libelle + ' ' + S.year}, en milliards d'euros</caption>
          <thead><tr><th scope="col">Origine</th><th scope="col">Destination</th><th scope="col" class="nombre">Montant</th>${c ? html`<th scope="col" class="nombre">${c.annee}</th><th scope="col" class="nombre">Écart</th><th scope="col">Sens</th>` : null}<th scope="col">Statut</th></tr></thead>
          <tbody>
            ${lignes.map(l => html`<tr key=${l.a + '>' + l.b}>
              <td>${g.nodes[l.a].label}</td>
              <td>${g.nodes[l.b].label}</td>
              <td class="nombre hf-num">${montant(l.value)}</td>
              ${c ? html`<td class="nombre hf-num">${c.liens[l.a + '>' + l.b] ? montant(c.liens[l.a + '>' + l.b].ref) : '—'}</td><td class="nombre hf-num">${ecart(l)}</td><td data-sens=${classeDuFlux(c, g, l)}>${SENS[typeReference(c)][classeDuFlux(c, g, l)]}</td>` : null}
              <td>${LIBELLES_STATUT[l.prov ? l.prov.statut : 'estime']}</td>
            </tr>`)}
          </tbody>
        </table>
      </div>
    </div>
  </section>`;
}

