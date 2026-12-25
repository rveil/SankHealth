// Empreinte d'un mot de passe du mode éditeur (version 0.88) : calcul et vérification, partagés par la demande
// d'accès (acces.js) et le volet (mode.js).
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
