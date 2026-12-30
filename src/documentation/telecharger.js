// Bouton « Télécharger » des tableaux et du diagramme des pages de documentation (version 0.98) : mêmes formats, mêmes
// fichiers que dans le diagramme (src/interface/export-fichiers.js), en DOM natif.

import { exporterTableau } from '../interface/export-fichiers.js';

function el(nom, attributs = {}, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(attributs)) e.setAttribute(k, v);
  e.append(...enfants);
  return e;
}
const FORMATS = { png: ['PNG', 'Image PNG'], svg: ['SVG', 'Image SVG'], xlsx: ['Excel', 'Classeur Excel'], csv: ['CSV', 'Données en CSV'], json: ['JSON', 'Données en JSON'] };

// t : fonction qui décrit les données (src/export-tableau.js) ; zone : élément à dessiner, si une image est proposée.
export function boutonTelecharger(t, { nom, zone = null }) {
  const icone = el('span', { 'aria-hidden': 'true' }, '\u2913');
  const bouton = el('button', { type: 'button', class: 'tele-bouton', 'aria-expanded': 'false', 'aria-label': `Télécharger\u00a0: ${nom}` }, icone, ' Télécharger');
  const menu = el('span', { class: 'tele-menu', role: 'group', 'aria-label': `Télécharger\u00a0: ${nom}` });
  menu.hidden = true;
  const boite = el('span', { class: 'telecharger hf-export', 'data-export': '' }, bouton, menu);
  const dehors = e => { if (!boite.contains(e.target)) ouvrir(false); };
  const ouvrir = oui => { menu.hidden = !oui; bouton.setAttribute('aria-expanded', String(oui)); document[oui ? 'addEventListener' : 'removeEventListener']('pointerdown', dehors, true); };
  bouton.addEventListener('click', () => ouvrir(menu.hidden));
  boite.addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { e.stopPropagation(); ouvrir(false); bouton.focus(); } });
  const etat = el('span', { role: 'status', class: 'tele-etat' });
  const ligne = (titre, formats) => el('span', { class: 'tele-ligne', role: 'group', 'aria-label': titre }, el('span', { class: 'tele-nom', 'aria-hidden': 'true' }, titre), ...formats.map(f => {
    const b = el('button', { type: 'button', 'data-format': f, 'aria-label': FORMATS[f][1], title: FORMATS[f][1] }, FORMATS[f][0]);
    b.addEventListener('click', async () => {
      etat.textContent = '';
      try { await exporterTableau(t(), f, zone); } catch (erreur) { console.warn('Export impossible :', erreur); etat.textContent = 'Export impossible. Essayez un autre format.'; }
    });
    return b;
  }));
  if (zone) menu.append(ligne('Image', ['png', 'svg']));
  menu.append(ligne('Données', ['xlsx', 'csv', 'json']), etat);
  return boite;
}
