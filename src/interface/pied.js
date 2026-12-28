// Pied de la page : pied d'impression (sources, citation, adresse de la vue),
// pied du mode intégrable (lien vers le site complet, citation), pied du site
// (signature, documentation, version, limites).

import { PAGES_DOC } from '../documentation/pages.js';
import { CRAYON } from '../documentation/crayon.js';
import { html } from './html.js';
import { adresseVue } from './adresse.js';
import { dateLongue } from '../format.js';
import { ecrireEtat } from '../etat.js';
import { ligneSources } from '../sources-methodes.js';
import { TITRE as TITRE_SITE, citer } from '../documentation/citation.js';
import { ligneSourcesPathologies } from '../pathologies-vue.js';
import { ligneSourcesEtablissements } from '../etablissements-vue.js';

export function Pied({ app }) {
  const S = app.state, M = app.props.modele, D = app.props.donnees;
  const perim = M.PERIMETRES[S.perimetre];
  const site = D.site, pied = D.textes.pied_de_page;
  const adresseComplete = S.integre ? adresseVue(app, false) : null;
  return html`
    <div class="hf-impression-pied" aria-hidden="true">
      <p>${S.perimetre === 'etablissements' ? ligneSourcesEtablissements(D) + ' (voir «\u00a0Sources et méthodes\u00a0»).' : S.perimetre === 'pathologies' ? ligneSourcesPathologies(D, app.anneeVue()) + ' (voir «\u00a0Sources et méthodes\u00a0»).' : `${app.vue && app.vue.opts && app.vue.opts.secteurs ? ligneSources(D, 4, { secteurs: true }).texte : ligneSources(D, 4).texte} (voir «\u00a0Sources et méthodes\u00a0»)\u00a0; découpage de travail estimé (nœuds hachurés).`}</p>
      <p>${citer(site)} · adresse de la vue : ${location.href}</p>
    </div>
    ${S.integre ? html`<footer class="hf-integre-pied">
      <span class="titre">${TITRE_SITE} · ${perim.libelle} ${S.year}</span>
      <a href=${adresseComplete} target="_blank" rel="noopener">Voir le site complet</a>
      <span class="citation">Citation : ${citer(site)}.</span>
    </footer>` : null}

    <footer class="hf-pied">
      <span class="signature">${pied.signature}</span>
      <nav class="hf-doc" aria-label="Documentation">
        ${PAGES_DOC.map(p => html`${p.groupe ? html`<span class="hf-doc-filet" aria-hidden="true"></span>` : null}<a href=${p.fichier === 'retours.html' && ecrireEtat(S, M) ? 'retours.html?depuis=' + encodeURIComponent(ecrireEtat(S, M)) : p.fichier}>${p.court}</a>`)}
      </nav>
      <span class="infos">
        <span>Version ${site.version}</span>
        <span>Mise à jour : ${dateLongue(site.mise_a_jour)}</span>
        <button type="button" class="hf-lien prototype" title="Limites de cette version" onClick=${() => app.setState({ panneau: 'limites' })}>${pied.prototype}</button>
        <button type="button" class="edition-bouton" title="Mode éditeur (accès protégé)" aria-label="Mode éditeur (accès protégé)" dangerouslySetInnerHTML=${{ __html: CRAYON }}
          onClick=${() => import('../edition/acces.js').then(m => m.demander())}></button>
      </span>
    </footer>
  `;
}
