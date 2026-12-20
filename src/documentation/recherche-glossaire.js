// Recherche dans la page « Glossaire » (version 0.74) : un champ, ajouté par
// le script (la page reste lisible sans JavaScript), filtre les entrées à la
// frappe sur leur terme, leur forme développée, leur définition courte et
// leurs variantes (attribut data-recherche, généré). Ni service externe, ni
// stockage.
const normaliser = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();

export function installerRecherche(zone, glossaire) {
  const entrees = [...document.querySelectorAll('#glossaire section.entree')];
  if (!zone || !entrees.length) return null;
  // variantes d'écriture (data/glossaire.json) reconnues sans figurer dans la page
  const variantes = new Map(((glossaire && glossaire.entrees) || []).map(e => [e.id, normaliser((e.variantes || []).join(' '))]));
  const texte = e => e.dataset.recherche + ' ' + (variantes.get(e.id) || '');
  const chapitres = [...document.querySelectorAll('#glossaire section.glossaire-chapitre')];
  const id = 'glossaire-champ';
  const label = document.createElement('label'); label.htmlFor = id; label.textContent = 'Rechercher dans le glossaire';
  const champ = document.createElement('input'); champ.type = 'search'; champ.id = id; champ.autocomplete = 'off'; champ.spellcheck = false;
  champ.setAttribute('aria-describedby', 'glossaire-etat');
  const etat = document.createElement('p'); etat.id = 'glossaire-etat'; etat.className = 'glossaire-etat'; etat.setAttribute('role', 'status');
  const total = entrees.length;
  const accorder = n => `${n} ${n > 1 ? 'entrées' : 'entrée'}`;
  etat.textContent = `${accorder(total)}.`;
  zone.className = 'glossaire-recherche';
  zone.append(label, champ, etat);
  function filtrer() {
    const mots = normaliser(champ.value).split(' ').filter(Boolean);
    let n = 0;
    for (const e of entrees) {
      const t = texte(e);
      const ok = mots.every(m => t.includes(m));
      e.hidden = !ok;
      if (ok) n++;
    }
    // chapitre sans résultat masqué pendant la recherche ; champ vide : les onglets (version 0.81) décident
    for (const c of chapitres) { if (mots.length) c.hidden = !c.querySelector('section.entree:not([hidden])'); else if (c.getAttribute('role') !== 'tabpanel') c.hidden = false; }
    etat.textContent = mots.length ? (n ? `${accorder(n)} sur ${total}.` : `Aucune entrée ne correspond à « ${champ.value.trim()} ».`) : `${accorder(total)}.`;
    // le sommaire suit : entrées et chapitres masqués avec elles
    for (const a of document.querySelectorAll('.doc-sommaire a[href^="#"]')) {
      const cible = document.getElementById(a.getAttribute('href').slice(1));
      if (cible) a.closest('li').hidden = !!cible.hidden;
    }
    // le sommaire déplie les lettres qui ont des entrées retenues (sommaire.js)
    document.dispatchEvent(new CustomEvent('sommaire:recherche', { detail: { active: mots.length > 0 } }));
  }
  champ.addEventListener('input', filtrer);
  // Échap vide le champ ; l'événement « input » prévient aussi les onglets (version 0.81)
  champ.addEventListener('keydown', e => { if (e.key === 'Escape' && champ.value) { champ.value = ''; champ.dispatchEvent(new Event('input')); } });
  return { champ, filtrer };
}
