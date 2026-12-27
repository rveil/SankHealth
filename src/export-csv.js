// Export des données de la vue affichée en CSV, pour un tableur réglé en
// français : séparateur point-virgule, virgule décimale, UTF-8 avec BOM.
//
// Une ligne par nœud, puis une ligne par flux, de la vue affichée seulement
// (hors CSBM, l'aval masqué n'est pas exporté).

import { LIBELLES_STATUT } from './statut.js';
import { sourcesDuNoeud } from './fiches.js';
import { classeDuFlux, classeDesPoints, ecartEnPoints, ecartAnnuel, estNouveau, nAnnees, libelleClasse, tauxReference, typeReference, nomReference } from './differentiel.js';

export const BOM = '﻿';
export const SEPARATEUR = ';';
export const ENTETES = ['Type', 'Identifiant', 'Libellé', 'Colonne', 'Origine', 'Destination', 'Montant', 'Unité', 'Année', 'Périmètre', 'Statut', 'Contrôlé le', 'Sources', 'Données'];
const COLONNES = ['Financeurs', 'Offreurs de soins', 'Intermédiaires', 'Destinations'];
// vue « Pathologies » : groupes, grands postes, postes
export const COLONNES_PATHOLOGIES = ['Groupes de pathologies', 'Grands postes', 'Postes'];
// activité des établissements (version 0.90)
export const COLONNES_ACTIVITE = ['Activités', 'Secteurs tarifaires', 'Établissements'];
// colonne 0,5 : modes de paiement (vue isolée d'un offreur)
export const colonneDe = (c, perimetre) => (perimetre === 'pathologies' ? COLONNES_PATHOLOGIES[c] : perimetre === 'etablissements' ? COLONNES_ACTIVITE[c] : c === 0.5 ? 'Modes de paiement' : COLONNES[c]);

// Montant en Md€ au million près, virgule décimale.
export function nombreFr(v) {
  return v.toFixed(3).replace('.', ',').replace(/^-(0,000)$/, '$1');
}

function champ(v) {
  const s = v == null ? '' : String(v);
  return /[;"\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
}

// Nœuds et flux affichés : en vue ONDAM ou DCSi, seules les deux premières
// colonnes et les flux de financement sont dessinés.
export function elementsAffiches(graphe, perimetre) {
  // vue « Pathologies » (version 0.46.0) : tous les nœuds et flux sont dessinés
  const avecAval = perimetre === 'csbm' || ['pathologies', 'professions', 'etablissements'].includes(perimetre);
  const noeuds = Object.values(graphe.nodes)
    .filter(n => avecAval || n.col < 2)
    .sort((a, b) => a.col - b.col || (a.y != null && b.y != null ? a.y - b.y : 0));
  // hors CSBM : flux issus de la colonne des financeurs (dont l'écart d'arrondi de l'ONDAM)
  const flux = graphe.links.filter(l => avecAval || l.kind === 'fin' || (graphe.nodes[l.a] && graphe.nodes[l.a].col === 0));
  return { noeuds, flux };
}

// Lignes (tableaux de valeurs) de l'export.
export function lignesCsv({ graphe, modele, donnees, annee, perimetre, filtre = '', comparaison = null }) {
  const libPerimetre = modele.PERIMETRES[perimetre].libelle;
  const { noeuds, flux } = elementsAffiches(graphe, perimetre);
  const statut = p => LIBELLES_STATUT[p ? p.statut : 'estime'];
  const controle = p => (p && p.controle) || '';
  const sources = n => sourcesDuNoeud(modele, donnees, n);
  // colonne « Données » : année provisoire, vue filtrée (montants au prorata)
  const donneesAnnee = [modele.YEARS[annee] && modele.YEARS[annee].provisoire ? 'provisoires' : '', filtre].filter(Boolean).join(' ; ');
  // comparaison d'années : trois colonnes de plus (montant de référence, écarts)
  const c = comparaison;
  // et (version 0.72.0) écart à la référence en points et classe du dégradé
  const taux = tauxReference(c), type = typeReference(c), ref = c ? c.reference || type : type, n = nAnnees(c);
  const fr1 = v => (v == null ? '' : v.toFixed(1).replace('.', ','));
  // classe : celle du flux (dégradé, ou 'aval') ; pour un nœud, déduite de
  // l'écart ; '' pour un nœud d'écart (sans classe)
  const enPlus = (e, classe = null) => {
    if (!c) return [];
    const p = ecartEnPoints(e, taux), pa = ecartAnnuel(e, taux, n);
    const k = classe === null ? (estNouveau(e) ? 'plus-3' : pa != null ? classeDesPoints(pa) : '') : classe;
    return [e ? nombreFr(e.ref) : '', e ? nombreFr(e.ecart) : '', e && e.pct != null ? (100 * e.pct).toFixed(1).replace('.', ',') : '',
      k && k !== 'aval' ? fr1(p) : '', k && k !== 'aval' ? fr1(pa) : '', k ? libelleClasse(k, ref) + (estNouveau(e) && k !== 'aval' ? ' (nouveau)' : '') : ''];
  };
  const refTexte = type === 'inflation' ? `inflation ${c ? c.annee : ''}-${annee}` : 'croissance ' + nomReference(ref).de + (nomReference(ref).filtres ? ' : ' + nomReference(ref).filtres : '');
  // activité des établissements : volumes entiers, dans l'unité de la vue
  const volumes = perimetre === 'etablissements' && modele.ACTIVITE ? modele.ACTIVITE.unite(graphe.unite) : null;
  const nombre = volumes ? v => String(Math.round(v)) : nombreFr, unite = volumes ? volumes.nom : 'Md€';
  const lignes = [c ? [...ENTETES, `Montant ${c.annee}`, `Écart ${c.annee}-${annee} (Md€, euros courants)`, `Écart ${c.annee}-${annee} (%)`,
    `Écart à la référence (points, ${refTexte})`, 'Écart annuel moyen à la référence (points par an)', 'Classe de couleur'] : ENTETES];
  for (const n of noeuds) {
    lignes.push(['Nœud', n.id, n.label, colonneDe(n.col, perimetre), '', '', nombre(n.value), unite, annee, libPerimetre,
      statut(n.prov), controle(n.prov), sources(n).join(' ; '), donneesAnnee, ...enPlus(c && c.noeuds[n.id], n.kind === 'ecart' ? '' : null)]);
  }
  for (const l of flux) {
    const a = graphe.nodes[l.a], b = graphe.nodes[l.b];
    const src = [...new Set([...sources(a), ...sources(b)])];
    lignes.push(['Flux', l.a + '>' + l.b, a.label + ' → ' + b.label, '', a.label, b.label, nombre(l.value), unite, annee, libPerimetre,
      statut(l.prov), controle(l.prov), src.join(' ; '), donneesAnnee, ...enPlus(c && c.liens[l.a + '>' + l.b], c ? classeDuFlux(c, graphe, l) : null)]);
  }
  return lignes;
}

export function construireCsv(options) {
  return BOM + lignesCsv(options).map(l => l.map(champ).join(SEPARATEUR)).join('\r\n') + '\r\n';
}

// Lecture d'un CSV produit par construireCsv (pour les tests).
export function lireCsv(texte) {
  const lignes = [];
  let ligne = [], val = '', guillemets = false;
  const t = texte.replace(/^﻿/, '');
  for (let i = 0; i < t.length; i++) {
    const c = t[i];
    if (guillemets) {
      if (c === '"' && t[i + 1] === '"') { val += '"'; i++; }
      else if (c === '"') guillemets = false;
      else val += c;
    } else if (c === '"') guillemets = true;
    else if (c === SEPARATEUR) { ligne.push(val); val = ''; }
    else if (c === '\n') { ligne.push(val); lignes.push(ligne); ligne = []; val = ''; }
    else if (c !== '\r') val += c;
  }
  if (val || ligne.length) { ligne.push(val); lignes.push(ligne); }
  return lignes;
}
