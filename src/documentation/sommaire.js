// Sommaire des pages de documentation (version 0.72) : généré depuis les
// titres de la page, jamais écrit à la main. Deux niveaux (version 0.73) :
// chapitres (h2) et sections (h3).
// - Ordinateur (fenêtre de 1080 px et plus) : colonne collante à gauche, sous
//   le bandeau figé ; sections repliables ; la section lue est surlignée
//   (aria-current) et sa branche dépliée.
// - Largeurs étroites : une ligne fine sous le bandeau, bouton « Sommaire ▾ »
//   qui affiche la section en cours et déroule la liste.
// Rien n'est stocké dans le navigateur. Sans JavaScript, la page garde son
// contenu (et ses sommaires écrits dans le HTML, masqués ici s'ils font
// doublon). À l'impression, pas de sommaire (documentation.css).

const LARGE = '(min-width: 1080px)';

// Texte d'un titre, sans les pastilles de statut (« version en ligne »…).
function texteTitre(e) {
  const c = e.cloneNode(true);
  for (const x of c.querySelectorAll('.statut, .sommaire-exclu')) x.remove();
  return c.textContent.replace(/\s+/g, ' ').trim();
}

// Identifiant lisible tiré d'un texte, unique dans la page.
export function identifiant(texte, pris = new Set()) {
  const base = String(texte).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) || 'section';
  let id = base, n = 2;
  while (pris.has(id) || document.getElementById(id)) id = `${base}-${n++}`;
  pris.add(id);
  return id;
}

// Cible d'un titre : la section qu'il ouvre si elle a un identifiant (ancres
// historiques du guide et des écarts), sinon le titre lui-même.
function cible(titre, pris) {
  const s = titre.closest('section[id]:not([role="tabpanel"])'); // un onglet n'est pas la section de son premier titre
  if (s && s.querySelector('h2, h3') === titre) return s;
  if (!titre.id) titre.id = identifiant(texteTitre(titre), pris);
  return titre;
}

// Titres retenus : dans <main>, hors h1, hors sommaires écrits à la main et
// hors contenu repliable (le détail des versions, par exemple).
export function titresDeLaPage(main) {
  return [...main.querySelectorAll('h2, h3')].filter(e =>
    !e.closest('.sommaire, .doc-sommaire, details, [hidden], noscript'));
}

// Arbre [{ titre, cible, enfants: [...] }] : un h3 se range sous le h2 qui le précède.
export function arbre(titres, pris = new Set()) {
  const racine = [];
  let parent = null;
  for (const t of titres) {
    const noeud = { titre: t, texte: texteTitre(t), cible: cible(t, pris), enfants: [] };
    const niveau = t.tagName === 'H3' ? 2 : 1;
    if (niveau === 2 && parent) parent.enfants.push(noeud);
    else { racine.push(noeud); parent = noeud; }
  }
  return racine;
}

function creer(tag, attrs = {}, ...enfants) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) if (v != null) e.setAttribute(k, v);
  e.append(...enfants.flat().filter(x => x != null));
  return e;
}

// Sommaire en place (version 0.80) : reconstruit quand la partie lue de la page
// change (onglets de « Sources et méthodes ») ; ses écouteurs sont alors retirés.
let enPlace = null;
export function detruireSommaire() {
  if (!enPlace) return;
  const { main, nav, corps, controleur, io } = enPlace;
  controleur.abort();
  if (io) io.disconnect();
  main.append(...corps.childNodes);
  nav.remove(); corps.remove();
  main.classList.remove('avec-sommaire');
  enPlace = null;
}
export function reconstruireSommaire() {
  detruireSommaire();
  return construireSommaire();
}

export function construireSommaire() {
  const main = document.querySelector('main');
  if (!main || document.body.dataset.sommaire === 'non' || main.querySelector('.doc-sommaire')) return null;
  const controleur = new AbortController();
  const signal = controleur.signal;
  const noeuds = arbre(titresDeLaPage(main));
  if (!noeuds.length) return null;

  // Les sommaires écrits dans le HTML (lisibles sans JavaScript) font doublon.
  for (const s of main.querySelectorAll('nav.sommaire')) s.hidden = true;

  const liens = [];
  const ouvertsALaMain = new Set();
  let n = 0;
  // Longue liste de sections (les sigles du glossaire, version 0.74.2) : une rangée
  // de lettres cliquables, puis les entrées de chaque lettre, repliées sauf la
  // lettre en cours et celles ouvertes à la main.
  const lettresOuvertes = new Set();
  const lettreDe = t => { const c = String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().charAt(0).toUpperCase(); return /[A-Z]/.test(c) ? c : '#'; };
  const parLettres = (liste) => {
    const groupes = new Map();
    for (const x of liste) { const l = lettreDe(x.texte); if (!groupes.has(l)) groupes.set(l, []); groupes.get(l).push(x); }
    const ul = creer('ul', { class: 'doc-sommaire-niveau2 doc-sommaire-par-lettres' });
    const rangee = creer('div', { class: 'doc-sommaire-lettres', role: 'group', 'aria-label': 'Lettres' });
    ul.append(creer('li', { class: 'doc-sommaire-rangee' }, rangee));
    for (const [l, xs] of groupes) {
      const id = 'doc-sommaire-lettre-' + (++n);
      const b = creer('button', { type: 'button', class: 'doc-sommaire-lettre-bouton', 'data-lettre': l, 'aria-expanded': 'false', 'aria-controls': id, 'aria-label': `Lettre ${l} (${xs.length})` }, l);
      const li = creer('li', { class: 'doc-sommaire-lettre', id, 'data-lettre': l }, branche(xs, 3));
      li.hidden = true;
      b.addEventListener('click', () => {
        const ouvrir = b.getAttribute('aria-expanded') !== 'true';
        if (ouvrir) lettresOuvertes.add(id); else lettresOuvertes.delete(id);
        appliquerLettres();
      });
      rangee.append(b);
      ul.append(li);
    }
    return ul;
  };
  const SEUIL_LETTRES = 20;
  const branche = (liste, niveau) => (niveau === 2 && liste.length > SEUIL_LETTRES && document.body.dataset.sommaireLettres !== 'non') ? parLettres(liste) : creer('ul', { class: 'doc-sommaire-niveau' + niveau }, liste.map(x => {
    const a = creer('a', { href: '#' + x.cible.id }, x.texte);
    liens.push({ a, noeud: x });
    const li = creer('li', {}, a);
    if (x.enfants.length) {
      const id = 'doc-sommaire-branche-' + (++n);
      const bascule = creer('button', { type: 'button', class: 'doc-sommaire-bascule', 'aria-expanded': 'false', 'aria-controls': id, 'aria-label': 'Déplier : ' + x.texte });
      const sous = branche(x.enfants, 2);
      sous.id = id; sous.hidden = true;
      // un chapitre ouvert à la main reste ouvert jusqu'à ce que le lecteur le referme
      bascule.addEventListener('click', () => {
        const ouvrir = bascule.getAttribute('aria-expanded') !== 'true';
        if (ouvrir) ouvertsALaMain.add(li); else ouvertsALaMain.delete(li);
        deplier(li, ouvrir);
      });
      li.classList.add('a-enfants');
      li.prepend(bascule);
      li.append(sous);
    }
    return li;
  }));
  function deplier(li, ouvrir) {
    const b = li.querySelector(':scope > .doc-sommaire-bascule'), sous = li.querySelector(':scope > ul');
    if (!b) return;
    b.setAttribute('aria-expanded', String(ouvrir));
    b.setAttribute('aria-label', (ouvrir ? 'Replier : ' : 'Déplier : ') + li.querySelector(':scope > a').textContent);
    sous.hidden = !ouvrir;
  }

  let lettreCourante = null;
  // Lettres dépliées : la lettre en cours, celles ouvertes à la main ; pendant
  // une recherche dans la page, celles qui ont des entrées retenues.
  function appliquerLettres() {
    const recherche = nav && nav.dataset.recherche === 'oui';
    for (const li of liste.querySelectorAll('.doc-sommaire-lettre')) {
      const cle = li.id;
      const visibles = [...li.querySelectorAll('li')].some(x => !x.hidden);
      const ouvert = recherche ? visibles : (cle === lettreCourante || lettresOuvertes.has(cle));
      li.hidden = !ouvert;
      const b = liste.querySelector(`.doc-sommaire-lettre-bouton[aria-controls="${cle}"]`);
      b.setAttribute('aria-expanded', String(ouvert));
      b.hidden = recherche && !visibles;
      b.classList.toggle('courante', cle === lettreCourante);
    }
  }
  document.addEventListener('sommaire:recherche', e => { nav.dataset.recherche = e.detail && e.detail.active ? 'oui' : 'non'; appliquerLettres(); }, { signal });
  const liste = branche(noeuds, 1);
  liste.id = 'doc-sommaire-liste';
  const courantTexte = creer('span', { class: 'doc-sommaire-courant' });
  const bouton = creer('button', { type: 'button', class: 'doc-sommaire-bouton', 'aria-expanded': 'false', 'aria-controls': 'doc-sommaire-liste' },
    creer('span', { class: 'doc-sommaire-mot' }, 'Sommaire'), courantTexte, creer('span', { class: 'doc-sommaire-fleche', 'aria-hidden': 'true' }, '▾'));
  const titreLarge = creer('p', { class: 'doc-sommaire-titre', 'aria-hidden': 'true' }, 'Sur cette page');
  const nav = creer('nav', { class: 'doc-sommaire', 'aria-label': 'Sommaire de la page' }, bouton, titreLarge, liste);

  // Mise en page : le sommaire, puis le corps du texte, dans <main>.
  const corps = creer('div', { class: 'doc-corps' });
  corps.append(...main.childNodes);
  main.append(nav, corps);
  main.classList.add('avec-sommaire');

  const large = matchMedia(LARGE);
  const ouvrirMenu = ouvrir => {
    nav.classList.toggle('ouvert', ouvrir);
    bouton.setAttribute('aria-expanded', String(ouvrir));
  };
  const appliquerLargeur = () => {
    if (large.matches) { liste.hidden = false; ouvrirMenu(false); }
    else liste.hidden = !nav.classList.contains('ouvert');
  };
  bouton.addEventListener('click', () => { ouvrirMenu(!nav.classList.contains('ouvert')); appliquerLargeur(); if (!liste.hidden) {
    // la section en cours, visible dans la liste, reçoit le focus sans faire défiler la page
    const a = liste.querySelector('a[aria-current]');
    if (a) { liste.scrollTop = a.offsetTop - liste.clientHeight / 3; a.focus({ preventScroll: true }); }
  } });
  nav.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !large.matches && nav.classList.contains('ouvert')) { ouvrirMenu(false); appliquerLargeur(); bouton.focus(); }
  });
  document.addEventListener('click', e => { if (!large.matches && nav.classList.contains('ouvert') && !nav.contains(e.target)) { ouvrirMenu(false); appliquerLargeur(); } }, { signal });
  large.addEventListener?.('change', appliquerLargeur, { signal });
  appliquerLargeur();

  // Un lien suivi : l'ancre est mise à jour par le navigateur ; un contenu
  // replié qui contient la cible est ouvert ; au téléphone, le menu se ferme.
  liste.addEventListener('click', e => {
    const a = e.target.closest('a');
    if (!a) return;
    ouvrirDetails(document.getElementById(a.getAttribute('href').slice(1)));
    if (!large.matches) { ouvrirMenu(false); appliquerLargeur(); }
  });

  // Section en cours : le dernier titre passé sous le bandeau (plus un tiers
  // de la hauteur de lecture). Recalculée quand un titre franchit la bande
  // observée (IntersectionObserver), et à chaque changement d'ancre.
  let courant = null;
  const hauteurEntete = () => (document.querySelector('.doc-entete')?.offsetHeight || 0) + (large.matches ? 0 : bouton.offsetHeight + 1) + (document.querySelector('.glossaire-recherche')?.offsetHeight || 0); // la liste dépliée ne compte pas
  function majCourant() {
    const ligne = hauteurEntete() + Math.min(160, innerHeight / 4);
    let choisi = liens[0];
    for (const l of liens) if (l.noeud.cible.getBoundingClientRect().top <= ligne) choisi = l;
    // la cible de l'ancre (lien suivi), encore en haut de l'écran, l'emporte :
    // un chapitre choisi reste surligné même si sa première section suit de près
    const h = decodeURIComponent(location.hash.slice(1));
    const vise = h && liens.find(l => l.noeud.cible.id === h);
    if (vise) { const t = vise.noeud.cible.getBoundingClientRect().top; if (t >= -2 && t <= ligne) choisi = vise; }
    // en bas de page, le dernier titre visible l'emporte
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) {
      const visibles = liens.filter(l => l.noeud.cible.getBoundingClientRect().top < innerHeight);
      if (visibles.length) choisi = visibles[visibles.length - 1];
    }
    if (choisi === courant) return;
    courant = choisi;
    for (const l of liens) l.a.removeAttribute('aria-current');
    choisi.a.setAttribute('aria-current', 'location');
    const liRacine = choisi.a.closest('.doc-sommaire-niveau1 > li');
    // seul le chapitre en cours se déplie de lui-même ; ceux ouverts à la main restent ouverts
    for (const li of liste.querySelectorAll(':scope > li.a-enfants')) deplier(li, li === liRacine || ouvertsALaMain.has(li));
    // lettre de la section en cours dépliée (glossaire)
    const liLettre = choisi.a.closest('.doc-sommaire-lettre');
    lettreCourante = liLettre ? liLettre.id : null;
    appliquerLettres();
    // chapitre de la section en cours signalé ; au téléphone, « Chapitre › Section »
    for (const li of liste.querySelectorAll(':scope > li')) li.classList.toggle('chapitre-courant', li === liRacine);
    const chapitre = liRacine.querySelector(':scope > a').textContent;
    courantTexte.textContent = choisi.a.closest('li').parentElement !== liste ? `${chapitre} › ${choisi.a.textContent}` : chapitre;
    // la ligne surlignée reste visible dans la colonne
    if (large.matches) {
      const r = choisi.a.getBoundingClientRect(), n2 = nav.getBoundingClientRect();
      if (r.top < n2.top || r.bottom > n2.bottom) nav.scrollTop += r.top - n2.top - n2.height / 3;
    }
  }
  let io = null;
  if ('IntersectionObserver' in window) {
    io = new IntersectionObserver(majCourant, { rootMargin: `-${hauteurEntete()}px 0px -50% 0px`, threshold: [0, 1] });
    for (const l of liens) io.observe(l.noeud.cible);
  }
  addEventListener('scroll', () => { if (!('IntersectionObserver' in window)) majCourant(); }, { passive: true, signal });
  addEventListener('hashchange', () => { ouvrirDetails(document.getElementById(decodeURIComponent(location.hash.slice(1)))); requestAnimationFrame(majCourant); }, { signal });
  addEventListener('resize', majCourant, { signal });
  majCourant();
  enPlace = { main, nav, corps, controleur, io };
  return nav;
}

// Une ancre dans un contenu replié (details) : le contenu est ouvert.
export function ouvrirDetails(e) {
  let d = e ? e.closest('details') : null;
  while (d) { d.open = true; d = d.parentElement ? d.parentElement.closest('details') : null; }
}
