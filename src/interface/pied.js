// Pied de la page : pied d'impression (sources, citation, adresse de la vue),
// pied du mode intégrable (lien vers le site complet, citation), pied du site
// (signature, documentation, version, limites).

import { html } from './html.js';
import { adresseVue } from './adresse.js';
import { dateLongue } from '../format.js';
import { ecrireEtat } from '../etat.js';
import { ligneSources } from '../sources-methodes.js';
import { TITRE as TITRE_SITE, citer } from '../documentation/citation.js';
import { ligneSourcesPathologies } from '../pathologies-vue.js';

export function Pied({ app }) {
  const S = app.state, M = app.props.modele, D = app.props.donnees;
  const perim = M.PERIMETRES[S.perimetre];
  const site = D.site, pied = D.textes.pied_de_page;
  const adresseComplete = S.integre ? adresseVue(app, false) : null;
  return html`
    <div class="hf-impression-pied" aria-hidden="true">
      <p>${S.perimetre === 'pathologies' ? ligneSourcesPathologies(D, app.anneeVue()) + ' (voir «\u00a0Sources et méthodes\u00a0»).' : `${app.vue && app.vue.opts && app.vue.opts.secteurs ? ligneSources(D, 4, { secteurs: true }).texte : ligneSources(D, 4).texte} (voir «\u00a0Sources et méthodes\u00a0»)\u00a0; découpage de travail estimé (nœuds hachurés).`}</p>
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
        <a href="lisez-moi.html">Lisez-moi</a><a href="guide.html">Guide d’utilisation</a><a href="sources-et-methodes.html">Sources et méthodes</a><a href="limites.html">Limites générales</a><a href="ecarts.html">Écarts et incohérences</a><a href="glossaire.html">Glossaire</a><a href="versions.html">Versions</a><a href=${'retours.html' + (ecrireEtat(S, M) ? '?depuis=' + encodeURIComponent(ecrireEtat(S, M)) : '')}>Contacter l’auteur</a><a href="a-propos.html">À propos</a>
      </nav>
      <span class="infos">
        <span>Version ${site.version}</span>
        <span>Mise à jour : ${dateLongue(site.mise_a_jour)}</span>
        <button type="button" class="hf-lien prototype" title="Limites de cette version" onClick=${() => app.setState({ panneau: 'limites' })}>${pied.prototype}</button>
      </span>
    </footer>
  `;
}
