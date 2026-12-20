// Sommaire des pages de documentation (version 0.72) : généré depuis les
// titres de la page, jamais écrit à la main. Deux niveaux (version 0.73) :
// chapitres (h2) et sections (h3). Arborescence commune (version 0.82) :
// Documentation → page → onglets → chapitres → sections ; dans un onglet né
// d'un chapitre (data-onglets="chapitres"), le h2 nomme l'onglet, le sommaire
// liste ses h3 (chapitres) et h4 (sections). Plus de rangée de lettres : le
// sommaire liste les vrais chapitres (sigles et termes du glossaire compris).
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
  if (s && s.querySelector('h2, h3, h4') === titre) return s;
  if (!titre.id) titre.id = identifiant(texteTitre(titre), pris);
  return titre;
}

// Titres retenus : dans <main>, hors h1, hors sommaires écrits à la main et
// hors contenu repliable (le détail des versions, par exemple).
export function titresDeLaPage(main) {
  return [...main.querySelectorAll('h2, h3, h4')].filter(e =>
    !e.closest('.sommaire, .doc-sommaire, .doc-bande, details, [hidden], noscript') && niveauDe(e) > 0);
}

// Niveau d'un titre dans le sommaire : 1 (chapitre), 2 (section), 0 (absent).
// Dans un onglet né d'un chapitre, le h2 est le nom de l'onglet (affiché dans
// la bande) : h3 et h4 montent d'un cran. Pendant une recherche qui affiche
// tous les onglets (glossaire), les h2 redeviennent des chapitres. Un h4 qui
// n'ouvre pas de section reste hors sommaire.
export function niveauDe(t) {
  // un h4 n'entre que s'il ouvre une section (les rubriques internes d'un écart, « Constat »…, restent hors sommaire)
  if (t.tagName === 'H4' && t.closest('section')?.querySelector('h2, h3, h4') !== t) return 0;
  const decale = t.closest('.onglet-chapitre') && document.body.dataset.rechercheTous !== 'oui';
  const n = { H2: 1, H3: 2, H4: 3 }[t.tagName] - (decale ? 1 : 0);
  return n >= 1 && n <= 2 ? n : 0;
}

// Arbre [{ titre, cible, enfants: [...] }] : une section se range sous le chapitre qui la précède.
export function arbre(titres, pris = new Set()) {
  const racine = [];
  let parent = null;
  for (const t of titres) {
    const noeud = { titre: t, texte: texteTitre(t), cible: cible(t, pris), enfants: [] };
    const niveau = niveauDe(t);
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
  let titres = titresDeLaPage(main);
  // onglet sans chapitre (h3) : son titre seul, pour que la colonne ne disparaisse pas d'un onglet à l'autre
  if (!titres.length) { const h2 = main.querySelector('.onglet-chapitre:not([hidden]) h2'); if (h2) titres = [h2]; }
  const noeuds = arbre(titres);
  if (!noeuds.length) return null;

  // Les sommaires écrits dans le HTML (lisibles sans JavaScript) font doublon.
  for (const s of main.querySelectorAll('nav.sommaire')) s.hidden = true;

  const liens = [];
  const ouvertsALaMain = new Set();
  let n = 0;
  const branche = (liste, niveau) => creer('ul', { class: 'doc-sommaire-niveau' + niveau }, liste.map(x => {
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

  // recherche dans la page (glossaire) : le sommaire est filtré par recherche-glossaire.js
  // pendant une recherche, les chapitres qui gardent des entrées sont dépliés ; ensuite, la lecture reprend la main
  document.addEventListener('sommaire:recherche', e => {
    const active = !!(e.detail && e.detail.active);
    nav.dataset.recherche = active ? 'oui' : 'non';
    for (const li of liste.querySelectorAll(':scope > li.a-enfants')) {
      if (active) deplier(li, [...li.querySelectorAll(':scope > ul > li')].some(x => !x.hidden));
    }
    if (!active) { courant = null; majCourant(); }
  }, { signal });
  const liste = branche(noeuds, 1);
  liste.id = 'doc-sommaire-liste';
  const courantTexte = creer('span', { class: 'doc-sommaire-courant' });
  const bouton = creer('button', { type: 'button', class: 'doc-sommaire-bouton', 'aria-expanded': 'false', 'aria-controls': 'doc-sommaire-liste' },
    creer('span', { class: 'doc-sommaire-mot' }, 'Sommaire'), courantTexte, creer('span', { class: 'doc-sommaire-fleche', 'aria-hidden': 'true' }, '▾'));
  // titre de la colonne : l'onglet affiché, sinon « Sur cette page »
  const onglet = document.body.dataset.rechercheTous === 'oui' ? null : document.querySelector('.doc-bande [role="tab"][aria-selected="true"]');
  const titreLarge = creer('p', { class: 'doc-sommaire-titre', 'aria-hidden': 'true' }, onglet ? onglet.textContent : 'Sur cette page');
  const nav = creer('nav', { class: 'doc-sommaire', 'aria-label': 'Sommaire de la page' }, bouton, titreLarge, liste);

  // Mise en page : le sommaire, puis le corps du texte, dans <main>.
  // La bande (titre et onglets, version 0.82) reste en tête de <main>, au-dessus des deux colonnes.
  const corps = creer('div', { class: 'doc-corps' });
  corps.append(...[...main.childNodes].filter(x => !(x.classList && x.classList.contains('doc-bande'))));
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
  const hauteurEntete = () => (document.querySelector('.doc-entete')?.offsetHeight || 0) + (document.querySelector('.doc-bande')?.offsetHeight || 0) + (large.matches ? 0 : bouton.offsetHeight + 1) + (document.querySelector('.glossaire-recherche')?.offsetHeight || 0); // la liste dépliée ne compte pas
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
    // (pendant une recherche, les chapitres restent dépliés selon leurs entrées retenues)
    if (nav.dataset.recherche !== 'oui') for (const li of liste.querySelectorAll(':scope > li.a-enfants')) deplier(li, li === liRacine || ouvertsALaMain.has(li));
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
