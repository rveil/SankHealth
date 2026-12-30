// Schéma des statuts et des tarifs (version 0.83, demande de l'auteur), dans la rubrique « Définition » de la
// fenêtre « Établissements » : tableau croisé du statut juridique (lignes) et de l'échelle tarifaire
// (colonnes), teinté aux couleurs des trois blocs du diagramme ; un cadre en pointillés entoure les ESPIC, à
// cheval sur les deux colonnes. Chaque zone et chaque titre est un bouton : au survol, au focus ou au
// toucher, ses zones ressortent et sa définition s'affiche sous le schéma. Nombres : src/etablissements.js.
import { Component } from 'preact';
import { html } from './html.js';
import { Exporter } from './exporter.js';
import { col } from '../export-tableau.js';
import { gabarit } from '../donnees.js';
import { fmtEntier } from '../format.js';
import { LIBELLES_STATUT } from '../statut.js';
import { schemaStatuts, zonesDe, couleursDesBlocs, ZONES_STATUTS } from '../etablissements.js';

const ZONES = Object.fromEntries(ZONES_STATUTS.map(z => [z.id, z]));

export class SchemaStatuts extends Component {
  constructor() { super(); this.state = { choisi: null, survol: null }; }
  render({ donnees, annee, textes, teinte }, { choisi, survol }) {
    const s = schemaStatuts(donnees, annee);
    if (!s || !textes) return null;
    const couleurs = couleursDesBlocs(teinte || '#2b6e9e');
    const actif = survol || choisi, zones = actif ? zonesDe(actif) : null;
    const nombre = id => fmtEntier(s.nombres[id]);
    const valeurs = { annee: s.annee, dotation: fmtEntier(s.lucratifsDotation), autres: fmtEntier(s.autresTarifs) };
    const definition = id => gabarit(textes.ensembles[id].definition, valeurs);
    const bouton = (id, classe) => {
      const t = textes.ensembles[id], z = ZONES[id], dedans = zones && zones.includes(id);
      return html`<button type="button" data-ensemble=${id} class=${classe + (dedans ? ' dedans' : zones && z ? ' dehors' : '') + (actif === id ? ' actif' : '')}
        style=${z ? `--bloc:${couleurs[z.bloc]}` : null} aria-pressed=${choisi === id ? 'true' : 'false'} aria-describedby="hf-statuts-definition"
        onMouseEnter=${() => this.setState({ survol: id })} onMouseLeave=${() => this.setState({ survol: null })}
        onFocus=${() => this.setState({ choisi: id })} onClick=${() => this.setState({ choisi: id })}>
        <span class="nom">${t.libelle}</span>${t.precision ? html` <span class="precision">${t.precision}</span>` : null}
        <span class="nombre hf-num">${nombre(id)}<span class="hf-invisible"> établissements</span></span></button>`;
    };
    const zone = id => bouton(id, 'zone'), titre = id => bouton(id, 'titre');
    const export_ = () => ({ id: 'etablissements-par-statut', titre: textes.titre, statut: s.statut, sources: s.sources || (s.source ? [s.source] : []), note: gabarit(textes.note, valeurs), colonnes: [col('annee', 'Année'), col('ensemble', 'Ensemble'), col('nombre', 'Nombre', 'établissements'), col('definition', 'Définition')], lignes: Object.keys(textes.ensembles).map(id => [s.annee, textes.ensembles[id].nom || textes.ensembles[id].libelle, s.nombres[id], definition(id)]) });
    return html`<figure class="hf-statuts" data-schema-statuts="" data-zone-export="">
      <figcaption class="avec-export"><span class="hf-graphique-titre">${textes.titre}</span><${Exporter} t=${export_} image=${true} nom="Établissements par statut et tarif" /></figcaption>
      <div class="hf-statuts-grille" role="group" aria-label=${textes.titre}>
        <div class="colonne-ex-dg">${titre('ex_dg')}</div>
        <div class="colonne-ex-oqn">${titre('ex_oqn')}</div>
        <div class="ligne">${titre('public')}</div>
        <div class="case">${zone('chu_chr')}${zone('ch')}</div>
        <div class="case vide">${textes.vide}</div>
        <div class="ligne">${titre('non_lucratif')}</div>
        <div class="deux">
          <div class=${'cadre-espic' + (actif === 'espic' ? ' actif' : '')}>${titre('espic')}
            <div class="case">${zone('clcc')}${zone('espic_dg')}</div>
            <div class="case">${zone('espic_oqn')}</div>
          </div>
          <div class="case">${zone('autres_dg')}</div>
          <div class="case">${zone('autres_oqn')}</div>
        </div>
        <div class="ligne">${titre('lucratif')}</div>
        <div class="case vide">${gabarit(textes.vide_lucratif, valeurs)}</div>
        <div class="case">${zone('cliniques')}</div>
      </div>
      <p class="hf-statuts-definition" id="hf-statuts-definition" aria-live="polite">${actif
        ? html`<strong>${textes.ensembles[actif].nom || textes.ensembles[actif].libelle}</strong> (${nombre(actif)} établissements). ${definition(actif)}`
        : textes.invite}</p>
      <ul class="hf-statuts-legende">${textes.legende.map(l => html`<li key=${l.bloc}><span class="hf-pastille-couleur" style=${`background:${couleurs[l.bloc]}`}></span> ${l.libelle}</li>`)}</ul>
      <details class="hf-statuts-details"><summary>Toutes les définitions</summary>
        <dl>${Object.keys(textes.ensembles).map(id => html`<dt key=${id}>${textes.ensembles[id].nom || textes.ensembles[id].libelle}</dt><dd>${definition(id)}</dd>`)}</dl></details>
      <p class="hf-graphique-note"><span class=${'hf-statut ' + s.statut}>${LIBELLES_STATUT[s.statut]}</span> ${gabarit(textes.note, valeurs)}</p>
      ${textes.a_valider ? html`<p class="a-valider">Schéma et définitions : textes provisoires, en attente de validation.</p>` : null}
    </figure>`;
  }
}
