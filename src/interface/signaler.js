// Lien « Signaler un problème » (version 0.74) : en bas de l'onglet « Sources »
// d'une fiche et des fenêtres « i » des tuiles. Au clic, il prépare le courriel
// « [Erreur] » prérempli (bloc et identifiant, année et périmètre, montant et
// statut, lien exact de la vue, puis une ligne pour un problème d'affichage avec
// le navigateur, la taille de la fenêtre et le style), adresse assemblée à ce moment-là
// (../contact.js) ; rien n'est envoyé ni stocké. Sans messagerie, son adresse
// de repli ouvre la page « Contacter l'auteur » avec les mêmes champs remplis.
import { html } from './html.js';
import { ecrireEtat } from '../etat.js';
import { destinataire, lienMailto, composerErreur } from '../contact.js';

export function champsErreur(app, { bloc, identifiant, montant, statut }) {
  const S = app.state, M = app.props.modele, D = app.props.donnees;
  const perim = M.PERIMETRES[S.perimetre];
  return {
    bloc, identifiant, montant, statut,
    annee: String(app.anneeVue ? app.anneeVue() : S.year), perimetre: perim ? perim.libelle : S.perimetre,
    vue: [perim ? perim.libelle : S.perimetre, app.anneeVue ? app.anneeVue() : S.year, bloc].filter(Boolean).join(' · '),
    lien: typeof location !== 'undefined' ? location.href : '',
    version: D.site ? D.site.version : '',
    // informations techniques, sous la ligne « Si c'est un problème d'affichage, dites-le ici »
    technique: typeof navigator !== 'undefined' ? { navigateur: navigator.userAgent, fenetre: `${innerWidth} × ${innerHeight} px`, style: S.theme } : null,
  };
}

export function LienSignaler({ app, ...bloc }) {
  if (!app) return null;
  const c = champsErreur(app, bloc);
  const etat = ecrireEtat(app.state, app.props.modele);
  const repli = 'retours.html?' + new URLSearchParams(Object.entries({ depuis: etat, bloc: c.bloc, identifiant: c.identifiant, annee: c.annee, perimetre: c.perimetre, montant: c.montant, statut: c.statut }).filter(([, v]) => v)).toString() + '#signaler-une-erreur';
  const ouvrir = ev => {
    ev.preventDefault();
    location.href = lienMailto(destinataire(), composerErreur(champsErreur(app, bloc)));
  };
  return html`<p class="hf-signaler"><a href=${repli} onClick=${ouvrir}>Signaler un problème${bloc.cible ? ' sur ' + bloc.cible : ''}</a><span class="hf-invisible"> (ouvre votre messagerie)</span></p>`;
}
