// Page « Contacter l'auteur » (retours.html, version 0.74) : quatre formulaires
// (signaler un problème : un chiffre faux, un affichage ; soumettre une idée ;
// autres demandes) qui préparent chacun un courriel, sans rien envoyer ni stocker. L'adresse est assemblée au clic
// (../contact.js). La vue d'origine arrive par l'adresse : ?depuis=… (pied du
// diagramme), et, depuis une fiche, ?bloc=…&identifiant=…&annee=…&perimetre=…
// &montant=…&statut=…
import { chargerDonnees, lireParHttp } from '../donnees.js';
import { destinataire, lienMailto, composerErreur, composerBug, composerIdee, composerQuestion, decrireVue, lignesTechniques } from '../contact.js';

export { destinataire, lienMailto, decrireVue };

// Informations techniques du lecteur : navigateur, fenêtre, style du diagramme d'origine (?depuis=…).
export function technique(nav, fenetre, depuis) {
  const style = new URLSearchParams(String(depuis || '').replace(/^\?/, '')).get('style');
  return { navigateur: nav || '', fenetre: fenetre || '', style: style || 'Sobre (par défaut)' };
}

const COMPOSER = { erreur: composerErreur, bug: composerBug, idee: composerIdee, question: composerQuestion };
// Champs obligatoires de chaque formulaire : [nom, libellé dans le message d'erreur].
const REQUIS = { erreur: [['bloc', 'le bloc ou le chiffre concerné']], bug: [['probleme', 'ce qui s’affiche mal']], idee: [['faire', 'ce que vous voudriez faire']], question: [['message', 'votre message']] };

if (typeof document !== 'undefined') {
  const params = new URLSearchParams(location.search);
  const depuis = params.get('depuis') || '';
  const vue = decrireVue(depuis);
  const lien = depuis ? new URL('index.html' + (depuis.startsWith('?') ? depuis : '?' + depuis), location.href).href : '';
  for (const champ of document.querySelectorAll('input[name="vue"]')) champ.value = vue;
  // depuis une fiche : le formulaire « Signaler une erreur » arrive prérempli
  const erreur = document.getElementById('form-erreur');
  if (erreur) for (const k of ['bloc', 'annee', 'montant']) {
    const v = k === 'bloc' ? [params.get('bloc'), params.get('identifiant') && `(identifiant ${params.get('identifiant')})`].filter(Boolean).join(' ')
      : k === 'annee' ? [params.get('annee'), params.get('perimetre')].filter(Boolean).join(', ')
        : [params.get('montant'), params.get('statut') && `(statut : ${params.get('statut')})`].filter(Boolean).join(' ');
    if (v && erreur.elements[k]) erreur.elements[k].value = v;
  }
  let version = '';
  const tech = () => technique(navigator.userAgent, `${innerWidth} × ${innerHeight} px`, depuis);
  // informations techniques du courriel « Bug », montrées sur la page avant l'envoi
  const montrerTechnique = () => {
    const ul = document.getElementById('bug-technique');
    if (!ul) return;
    ul.textContent = '';
    for (const l of [...lignesTechniques(tech()), `Version du site : ${version || 'inconnue'}`, `Page d’origine : ${lien || 'non connue'}`]) { const li = document.createElement('li'); li.textContent = l; ul.append(li); }
  };
  montrerTechnique();
  addEventListener('resize', montrerTechnique);
  chargerDonnees(lireParHttp()).then(d => { version = d.site.version; montrerTechnique(); }).catch(() => {});

  for (const form of document.querySelectorAll('form[data-courriel]')) {
    const type = form.dataset.courriel;
    form.addEventListener('submit', ev => {
      ev.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      const alerte = form.querySelector('.erreur-formulaire');
      const manque = REQUIS[type].filter(([k]) => !String(d[k] || '').trim());
      if (manque.length) {
        alerte.textContent = `Merci de préciser ${manque.map(m => m[1]).join(' et ')}.`;
        alerte.hidden = false;
        form.elements[manque[0][0]].focus();
        return;
      }
      alerte.hidden = true;
      const profil = document.getElementById('profil');
      const courriel = COMPOSER[type]({ ...d, lien, version, profil: profil ? profil.value : '', technique: type === 'bug' ? tech() : null });
      const adresse = destinataire();
      const repli = form.querySelector('.repli');
      repli.querySelector('.repli-adresse').textContent = adresse;
      repli.querySelector('.repli-texte').textContent = `Objet : ${courriel.objet}\n\n${courriel.corps}`;
      repli.hidden = false;
      location.href = lienMailto(adresse, courriel);
    });
    form.querySelector('.copier')?.addEventListener('click', async () => {
      const etat = form.querySelector('.copie-etat');
      try {
        await navigator.clipboard.writeText(`${form.querySelector('.repli-adresse').textContent}\n\n${form.querySelector('.repli-texte').textContent}`);
        etat.textContent = 'Texte copié.';
      } catch { etat.textContent = 'Copie impossible : sélectionnez le texte à la main.'; }
    });
  }
}
