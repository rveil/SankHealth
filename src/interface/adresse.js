// État de l'application dans l'adresse et l'historique du navigateur (lot 3) :
// lecture de l'adresse à l'arrivée et au retour dans l'historique, écriture
// d'une entrée d'historique à chaque changement de vue, adresse de la vue
// affichée (lien partagé, intégration).

import { lireEtat, ecrireEtat, etatParDefaut, CHAMPS_ADRESSE, ONGLETS_CARTES, carteAffichee, champCarte, pyramideAffichee } from '../etat.js';
import { etatEtape } from '../parcours.js';
import { idsOrganismes } from '../organismes.js';
import { ouverturesDeLEtat } from './parcours.js';

// Identifiants des lectures guidées (démo, parcours, questions).
function idsParcours(donnees) { const P = donnees.parcours; return P ? P.parcours.map(p => p.id) : []; }

// État initial : celui de l'adresse, vue par défaut sinon.
export function etatDeLAdresse(app) {
  const M = app.props.modele;
  if (typeof location === 'undefined') return etatParDefaut(M);
  const e = lireEtat(location.search, M, idsParcours(app.props.donnees), idsOrganismes(app.props.donnees));
  // parcours : l'état de l'étape affichée est toujours appliqué, y compris
  // à l'ouverture d'un lien qui ne porte que « parcours » (et « etape »)
  if (e.parcours) {
    const p = app.props.donnees.parcours.parcours.find(x => x.id === e.parcours);
    const etape = etatEtape(M, p, Math.min(e.etape, p.etapes.length - 1), e);
    return { ...etape, panneau: e.panneau || etape.panneau, integre: e.integre };
  }
  return e;
}

// Précédent ou Suivant du navigateur : la vue de l'adresse est rétablie, sans
// écrire de nouvelle entrée d'historique.
export function restaurerLAdresse(app) {
  // fenêtre fermée par sa croix ou par Échap : l'historique recule sur la vue déjà affichée, rien à rétablir
  if (app.fenetreRefermee) {
    app.fenetreRefermee = false;
    const q = ecrireEtat(app.state, app.props.modele);
    if (q !== location.search.replace(/^\?/, '')) history.replaceState(null, '', q ? '?' + q : location.pathname);
    return;
  }
  app.restauration = true;
  const e = etatDeLAdresse(app);
  // réglages des cartes et de la pyramide que cette adresse n'affiche pas : gardés pour le retour sur leur page (0.89)
  const vue = carteAffichee(e), garde = {};
  for (const onglet of ONGLETS_CARTES) if (vue !== onglet) garde[champCarte(onglet)] = app.state[champCarte(onglet)];
  if (!pyramideAffichee(e)) garde.pyramide = app.state.pyramide;
  app.setState({ ...e, ...garde, ...ouverturesDeLEtat(app.props.donnees, e), repereSuite: false, hoverNode: null, yOver: {}, z: 1, px: 0, py: 0 }, () => { app.restauration = false; });
}

// Au montage : adresse complétée (état d'une étape de parcours), sans nouvelle entrée d'historique.
export function completerLAdresse(app) {
  if (typeof history === 'undefined') return;
  const q = ecrireEtat(app.state, app.props.modele);
  if (q !== location.search.replace(/^\?/, '')) history.replaceState(null, '', q ? '?' + q : location.pathname);
}

// Après un rendu : l'adresse suit les champs de l'état qui y sont écrits.
export function suivreLAdresse(app, prevState) {
  if (app.restauration || typeof history === 'undefined') return;
  const changes = CHAMPS_ADRESSE.filter(k => prevState[k] !== app.state[k]);
  if (!changes.length) return;
  const q = ecrireEtat(app.state, app.props.modele);
  if (q === location.search.replace(/^\?/, '')) return;
  const adresse = q ? '?' + q : location.pathname, marque = !!(history.state && history.state.fenetre);
  // fenêtre (version 0.95) : l'ouvrir ajoute une entrée d'historique marquée, pour que le bouton Retour du navigateur la
  // ferme ; la refermer autrement retire cette entrée ; aller de la fenêtre à une autre vue la remplace
  if (changes.includes('panneau') && !app.state.parcours && !prevState.parcours) {
    const seul = changes.every(k => k === 'panneau' || k === 'rubrique');
    if (!prevState.panneau && app.state.panneau && seul) { history.pushState({ fenetre: true }, '', adresse); return; }
    if (prevState.panneau && !app.state.panneau && marque) {
      if (seul) { app.fenetreRefermee = true; history.back(); } else history.replaceState(null, '', adresse);
      return;
    }
  }
  // changer de fenêtre, choisir une rubrique de la fenêtre « i », ou régler la période d'une évolution, ne
  // crée pas d'entrée d'historique : précédent et suivant parcourent les
  // vues (sélection, niveaux de zoom)
  // les réglages des cartes non plus (0.83)
  if (changes.every(k => k === 'panneau' || k === 'periode' || k === 'rubrique' || k === 'carteProfessions' || k === 'carteEtablissements' || k === 'pyramide')) history.replaceState(history.state, '', adresse);
  else history.pushState(null, '', adresse);
}

// Intégration (version 0.41.0) : adresse de la vue en mode intégrable, et sans (site complet).
export function adresseVue(app, integre) {
  const q = ecrireEtat({ ...app.state, integre, panneau: null, parcours: null, etape: 0, selection: null }, app.props.modele);
  return location.origin + location.pathname + (q ? '?' + q : '');
}
