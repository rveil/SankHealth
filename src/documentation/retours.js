// Page « Retours » : prépare un courriel à l'auteur (lien mailto), sans rien
// envoyer ni stocker. L'adresse est assemblée au moment de l'envoi, pour gêner
// les robots qui collectent les adresses dans les pages et les dépôts.
// La vue d'origine arrive par l'adresse (?depuis=…, lien du pied du diagramme).
import { chargerDonnees, lireParHttp } from '../donnees.js';

const PARTIES = ['raphael.veil', 'sankhealth', 'gmail.com'];
export const destinataire = () => `${PARTIES[0]}+${PARTIES[1]}${String.fromCharCode(64)}${PARTIES[2]}`;

// Libellé lisible de la vue d'origine à partir des paramètres du diagramme.
export function decrireVue(recherche) {
  if (!recherche) return '';
  const p = new URLSearchParams(recherche.startsWith('?') ? recherche : '?' + recherche);
  const morceaux = [];
  const perimetre = p.get('perimetre');
  morceaux.push(perimetre ? perimetre.toUpperCase() : 'CSBM');
  if (p.get('annee')) morceaux.push(p.get('annee'));
  if (p.get('entite')) morceaux.push('nœud ' + p.get('entite'));
  if (p.get('comparer')) morceaux.push('comparé à ' + p.get('comparer'));
  return morceaux.join(' · ');
}

// Objet et corps du courriel.
export function composer({ type, priorite, profil, message, vue, lien, version }) {
  const objet = `[SankHealth] ${type}${priorite ? ' — ' + priorite.replace(/\s*\(.*\)$/, '') : ''}`;
  const lignes = [
    `Type : ${type}`,
    `Importance : ${priorite || 'non précisée'}`,
    `Profil : ${profil || 'non précisé'}`,
    `Vue : ${vue || 'non précisée'}`,
    lien ? `Lien : ${lien}` : null,
    `Version du site : ${version || 'inconnue'}`,
    '',
    message.trim(),
  ].filter(l => l != null);
  return { objet, corps: lignes.join('\n') };
}

export const lienMailto = (adresse, { objet, corps }) =>
  `mailto:${adresse}?subject=${encodeURIComponent(objet)}&body=${encodeURIComponent(corps)}`;

if (typeof document !== 'undefined') {
  const form = document.getElementById('retour');
  const depuis = new URLSearchParams(location.search).get('depuis') || '';
  const champVue = document.getElementById('vue');
  if (champVue) champVue.value = decrireVue(depuis);
  const lien = depuis ? new URL('index.html' + (depuis.startsWith('?') ? depuis : '?' + depuis), location.href).href : '';
  let version = '';
  chargerDonnees(lireParHttp()).then(d => { version = d.site.version; }).catch(() => {});

  form?.addEventListener('submit', ev => {
    ev.preventDefault();
    const erreur = document.getElementById('erreur');
    const donnees = new FormData(form);
    const type = donnees.get('type');
    const message = String(donnees.get('message') || '');
    const manque = [!type && 'le type de retour', !message.trim() && 'votre message'].filter(Boolean);
    if (manque.length) {
      erreur.textContent = `Merci de préciser ${manque.join(' et ')}.`;
      erreur.hidden = false;
      (type ? document.getElementById('message') : form.querySelector('input[name="type"]')).focus();
      return;
    }
    erreur.hidden = true;
    const adresse = destinataire();
    const courriel = composer({ type, priorite: donnees.get('priorite'), profil: donnees.get('profil'), message, vue: champVue.value, lien, version });
    document.getElementById('repli-adresse').textContent = adresse;
    document.getElementById('repli-texte').textContent = `Objet : ${courriel.objet}\n\n${courriel.corps}`;
    document.getElementById('repli').hidden = false;
    location.href = lienMailto(adresse, courriel);
  });

  document.getElementById('copier')?.addEventListener('click', async () => {
    const etat = document.getElementById('copie-etat');
    try {
      await navigator.clipboard.writeText(`${document.getElementById('repli-adresse').textContent}\n\n${document.getElementById('repli-texte').textContent}`);
      etat.textContent = 'Texte copié.';
    } catch { etat.textContent = 'Copie impossible : sélectionnez le texte à la main.'; }
  });
}
