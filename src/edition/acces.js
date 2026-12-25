// Accès au mode éditeur (version 0.88, demande de l'auteur) : bouton discret au pied des pages, ou « ?edition » dans
// l'adresse ; un mot de passe est demandé dans les deux cas. Le site est statique et son code est public : ce mot
// de passe écarte les curieux, il ne protège aucun secret (le mode ne modifie rien et n'envoie rien). Il n'est
// écrit nulle part : src/edition/empreinte.js n'en garde qu'une empreinte (PBKDF2, SHA-256, sel), calculée par
// « Mot de passe », dans le volet du mode éditeur. Rien n'est écrit dans le stockage du navigateur : le mot de
// passe est redemandé dans chaque nouvel onglet.
import { EMPREINTE } from './empreinte.js';

const enTexte = octets => [...new Uint8Array(octets)].map(x => x.toString(16).padStart(2, '0')).join('');
const enOctets = t => Uint8Array.from(t.match(/../g).map(x => parseInt(x, 16)));

async function deriver(mot, sel, tours) {
  const cle = await crypto.subtle.importKey('raw', new TextEncoder().encode(mot.normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
  return enTexte(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enOctets(sel), iterations: tours }, cle, 256));
}
// empreinte d'un nouveau mot de passe : « sel.tours.valeur », à recopier dans src/edition/empreinte.js
export async function empreinteDe(mot, tours = 600000) {
  const sel = enTexte(crypto.getRandomValues(new Uint8Array(16)));
  return `${sel}.${tours}.${await deriver(mot, sel, tours)}`;
}
export async function verifier(mot) {
  const [sel, tours, valeur] = EMPREINTE.split('.');
  return await deriver(mot, sel, +tours) === valeur;
}

const CSS = `
#edition-acces { width: min(340px, calc(100vw - 32px)); padding: 18px; border: 2px solid #a3195b; border-radius: 10px; background: #fff; color: #1c2530; font: 14px/1.45 system-ui, sans-serif; }
#edition-acces::backdrop { background: rgba(16, 21, 28, .5); }
#edition-acces label { display: block; font-weight: 700; margin-bottom: 6px; }
#edition-acces input { width: 100%; box-sizing: border-box; padding: 8px 10px; min-height: 40px; font: inherit; color: inherit; background: #fff; border: 1px solid #767676; border-radius: 6px; }
#edition-acces p { margin: 8px 0 0; min-height: 1.45em; color: #a3195b; }
#edition-acces div { display: flex; justify-content: flex-end; gap: 8px; margin-top: 8px; }
#edition-acces button { font: 600 13px/1.3 system-ui, sans-serif; min-height: 36px; padding: 6px 14px; border: 1px solid #767676; border-radius: 6px; background: #fff; color: #1c2530; cursor: pointer; }
#edition-acces button[type="submit"] { background: #a3195b; border-color: #a3195b; color: #fff; }
#edition-acces button:disabled { opacity: .55; }
#edition-acces :is(input, button):focus-visible { outline: 3px solid #1c6fd1; outline-offset: 1px; }
`;

// Demande le mot de passe, puis ouvre le mode éditeur
export function demander() {
  if (document.getElementById('edition') || document.getElementById('edition-acces')) return;
  const d = document.createElement('dialog');
  d.id = 'edition-acces';
  d.setAttribute('aria-label', 'Accès au mode éditeur');
  d.innerHTML = `<style>${CSS}</style><form method="dialog"><label for="edition-mot">Mot de passe du mode éditeur</label>
    <input id="edition-mot" type="password" autocomplete="current-password" required aria-describedby="edition-refus">
    <p id="edition-refus" role="alert"></p><div><button type="button">Annuler</button><button type="submit">Ouvrir</button></div></form>`;
  const champ = d.querySelector('input'), refus = d.querySelector('p'), ouvrir = d.querySelector('[type="submit"]');
  d.querySelector('[type="button"]').addEventListener('click', () => d.close());
  // les raccourcis du site ne réagissent pas à la saisie
  for (const t of ['keydown', 'keyup', 'keypress']) d.addEventListener(t, e => e.stopPropagation());
  d.addEventListener('close', () => d.remove());
  d.querySelector('form').addEventListener('submit', async e => {
    e.preventDefault();
    ouvrir.disabled = true; refus.textContent = '';
    let ok = false;
    try { ok = await verifier(champ.value); } catch { refus.textContent = 'Vérification impossible dans ce navigateur.'; ouvrir.disabled = false; return; }
    if (ok) { d.close(); (await import('./mode.js')).demarrer(); return; }
    await new Promise(r => setTimeout(r, 500));
    refus.textContent = 'Mot de passe incorrect.'; ouvrir.disabled = false; champ.select();
  });
  document.body.append(d);
  d.showModal();
  champ.focus();
}
