// Onglets par thème de la page « Versions » (version 0.99.2, demande de l'auteur) : les lignes du journal marquées
// d'un thème (data-theme, écrit par outils/generer-versions.mjs), recopiées dans l'onglet de ce thème, par étape puis
// par version. Rien n'est ajouté au journal : même texte, numéro de version en lien vers la version entière.

function el(nom, attributs = {}, ...enfants) {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(attributs)) if (v != null) e.setAttribute(k, v);
  e.append(...enfants);
  return e;
}
const compter = n => `${n}\u00a0changement${n > 1 ? 's' : ''}`;

export function remplirThemes(racine) {
  for (const onglet of racine.querySelectorAll('[data-theme-versions]')) {
    const code = onglet.dataset.themeVersions;
    let premiere = true;
    for (const etape of racine.querySelectorAll('#journal section.etape')) {
      const versions = [...etape.querySelectorAll('section.version')].map(v => ({ v, lignes: [...v.querySelectorAll(`[data-theme="${code}"]`)] })).filter(x => x.lignes.length);
      if (!versions.length) continue;
      const id = `${onglet.id}-${etape.id}`, titre = etape.querySelector('h3').cloneNode(true);
      titre.id = id + '-titre';
      const n = versions.reduce((s, x) => s + x.lignes.length, 0);
      onglet.append(el('section', { class: 'etape', id, 'aria-labelledby': titre.id }, titre,
        el('details', { class: 'etape-detail', open: premiere ? '' : null }, el('summary', {}, `${compter(n)}, dans ${versions.length}\u00a0version${versions.length > 1 ? 's' : ''}`),
          el('dl', { class: 'versions-lignes' }, ...versions.flatMap(({ v, lignes }) => {
            const [numero, date] = v.querySelector('h4').firstChild.textContent.split(' — ');
            const lien = el('a', { href: '#' + v.id, title: (date || '').trim() }, numero.trim());
            return [el('dt', {}, lien), el('dd', {}, el('ul', {}, ...lignes.map(l => { const li = el('li'); li.append(...l.cloneNode(true).childNodes); return li; })))];
          })))));
      premiere = false;
    }
    onglet.hidden = false;
  }
}
