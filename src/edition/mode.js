// Mode éditeur (version 0.85, demande de l'auteur) : « ?edition » dans l'adresse de n'importe quelle page
// pose un repère sur chaque composant (src/edition/composants.js) et ouvre un volet où préparer des demandes
// d'évolution, à copier puis à coller dans la conversation. Outil de l'auteur, sans lien depuis le site : il ne
// modifie rien, n'envoie rien et n'écrit rien dans le stockage du navigateur. La liste des demandes vit dans
// l'onglet (window.name, qui suit d'une page du site à l'autre et disparaît à la fermeture).
// Chargé à la demande par src/main.js et src/documentation/page.js ; aucune dépendance à l'application.
import { COMPOSANTS, ECRANS, texteDesDemandes } from './composants.js';
import { empreinteDe } from './calcul.js';

const PREFIXE = 'sankhealth-edition:';

const lire = () => { try { return { demandes: [], vise: null, ...JSON.parse(window.name.startsWith(PREFIXE) ? window.name.slice(PREFIXE.length) : '{}') }; } catch { return { demandes: [], vise: null }; } };
const ecrire = e => { window.name = PREFIXE + JSON.stringify({ demandes: e.demandes, vise: e.vise }); };

const CSS = `
#edition { position: fixed; inset: 0; z-index: 2147483000; pointer-events: none; font: 13px/1.45 system-ui, sans-serif; color: #1c2530; }
#edition * { box-sizing: border-box; }
#edition .ed-repere { position: absolute; pointer-events: auto; padding: 1px 5px; min-height: 18px; border: 1px solid #fff; border-radius: 4px; background: #a3195b; color: #fff; font: 700 11px/15px system-ui, sans-serif; cursor: pointer; }
#edition .ed-repere:hover, #edition .ed-repere:focus-visible, #edition .ed-repere.choisi { background: #1c2530; outline: 2px solid #a3195b; }
#edition .ed-cadre { position: absolute; border: 2px solid #a3195b; background: rgba(163, 25, 91, .08); border-radius: 4px; display: none; }
#edition .ed-volet { position: absolute; left: 12px; bottom: 12px; width: min(400px, calc(100vw - 24px)); max-height: min(70vh, 620px); display: flex; flex-direction: column; pointer-events: auto; background: #fff; border: 2px solid #a3195b; border-radius: 10px; box-shadow: 0 6px 30px rgba(0, 0, 0, .3); }
#edition .ed-volet.droite { left: auto; right: 12px; }
#edition .ed-tete { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; padding: 8px 10px; border-bottom: 1px solid #ddd; }
#edition .ed-tete strong { flex: 1 1 auto; }
#edition .ed-corps { overflow: auto; padding: 10px; }
#edition .ed-aide { flex: 1 0 100%; }
#edition .ed-reduit .ed-tete { border-bottom: 0; }
#edition .ed-reduit .ed-corps { display: none; }
#edition button.ed-b { font: 600 12px/1.3 system-ui, sans-serif; padding: 5px 9px; min-height: 28px; border: 1px solid #767676; border-radius: 6px; background: #fff; color: #1c2530; cursor: pointer; }
#edition button.ed-b:hover { background: #f3e6ec; }
#edition button.ed-b[aria-pressed="true"], #edition button.ed-b.plein { background: #a3195b; border-color: #a3195b; color: #fff; }
#edition button.ed-b:disabled { opacity: .5; cursor: default; }
#edition button:focus-visible, #edition textarea:focus-visible, #edition a:focus-visible { outline: 3px solid #1c6fd1; outline-offset: 1px; }
#edition input { width: 100%; margin: 0 0 6px; padding: 6px 8px; min-height: 34px; border: 1px solid #767676; border-radius: 6px; font: inherit; color: inherit; background: #fff; }
#edition textarea { width: 100%; min-height: 70px; margin: 6px 0; padding: 6px 8px; border: 1px solid #767676; border-radius: 6px; font: inherit; color: inherit; background: #fff; }
#edition p { margin: 0 0 8px; }
#edition .ed-gris { color: #555d65; font-size: 12px; overflow-wrap: anywhere; }
#edition ol, #edition ul { margin: 0 0 8px; padding: 0; list-style: none; }
#edition li { padding: 6px 0; border-top: 1px solid #eee; }
#edition li .ed-ligne { display: flex; gap: 6px; align-items: baseline; }
#edition li .ed-ligne > span { flex: 1 1 auto; min-width: 0; overflow-wrap: anywhere; }
#edition h2 { margin: 10px 0 2px; font: 700 12px/1.4 system-ui, sans-serif; text-transform: uppercase; letter-spacing: .05em; color: #a3195b; }
#edition a { color: #1c5ca8; }
@media (max-width: 600px) { #edition .ed-volet { left: 6px; right: 6px; bottom: 6px; width: auto; max-height: 55vh; } }
@media print { #edition { display: none; } }
`;

const el = (nom, attrs = {}, ...enfants) => {
  const e = document.createElement(nom);
  for (const [k, v] of Object.entries(attrs)) { if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (v === true) e.setAttribute(k, ''); else if (v != null && v !== false) e.setAttribute(k, v); }
  e.append(...enfants.flat().filter(x => x != null && x !== false));
  return e;
};

// Adresse de la vue, sans le paramètre du mode éditeur
export function vueCourante() {
  const p = new URLSearchParams(location.search); p.delete('edition');
  const page = location.pathname.split('/').pop() || 'index.html', q = p.toString();
  return page + (q ? '?' + q : '') + location.hash;
}

// Description courte d'un élément visé : son texte, puis de quoi le retrouver dans le code
export function decrire(e) {
  const bloc = e.closest('[data-noeud]');
  const x = bloc || e.closest('button, a, select, input, label, h1, h2, h3, h4, li, p, th, td, figcaption, summary, path[data-territoire]') || e;
  const texte = (x.getAttribute('aria-label') || x.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 90);
  const classe = typeof x.className === 'string' ? x.className.trim().split(/\s+/).filter(Boolean).slice(0, 2).map(c => '.' + c).join('') : '';
  const donnee = [...x.attributes].find(a => a.name.startsWith('data-') && a.value);
  return `${texte ? `«\u00a0${texte}\u00a0» ` : ''}(${x.tagName.toLowerCase()}${x.id ? '#' + x.id : ''}${classe}${donnee ? `[${donnee.name}="${donnee.value.slice(0, 40)}"]` : ''})`;
}

export function demarrer() {
  if (document.getElementById('edition')) return;
  const etat = { ...lire(), reperes: true, viser: false, vue: 'demandes', choisi: null, element: null, brouillon: '', modifie: null, reduit: true, droite: false, message: '', version: '' };
  const racine = el('div', { id: 'edition', 'data-edition': '' }), calque = el('div'), cadre = el('div', { class: 'ed-cadre' });
  const volet = el('section', { class: 'ed-volet', 'aria-label': 'Mode éditeur' });
  racine.append(el('style', {}, CSS), cadre, calque, volet);
  document.body.append(racine);
  ecrire(etat);
  fetch('data/site.json').then(r => r.json()).then(s => { etat.version = s.version; dessiner(); }).catch(() => {});

  // ---- Repères ----
  const visible = e => {
    const r = e.getBoundingClientRect();
    if (r.width < 2 || r.height < 2 || r.bottom < 0 || r.right < 0 || r.top > innerHeight || r.left > innerWidth) return null;
    const g = Math.max(0, r.left), d = Math.min(innerWidth, r.right), h = Math.max(0, r.top), b = Math.min(innerHeight, r.bottom);
    // recouvert par une fenêtre ou une page : pas de repère
    const libre = [[g + 5, h + 5], [(g + d) / 2, (h + b) / 2], [(g + d) / 2, h + 4], [g + 5, (h + b) / 2]].some(([x, y]) => { const t = dessous(x, y); return t && (e.contains(t) || t.contains(e)); });
    return libre ? { left: g, top: h, right: d, bottom: b } : null;
  };
  const dessous = (x, y) => document.elementsFromPoint(x, y).find(t => !racine.contains(t));
  const trouver = c => { for (const e of document.querySelectorAll(c.sel)) { const r = visible(e); if (r) return { e, r }; } return null; };
  let cle = '';
  function poser() {
    if (!etat.reperes) { calque.replaceChildren(); cle = ''; return; }
    const places = [], liste = [];
    for (const c of COMPOSANTS) {
      const t = trouver(c);
      if (!t) continue;
      const w = 12 + 7 * c.id.length;
      let x = Math.round(Math.min(t.r.left, innerWidth - w)), y = Math.round(Math.max(0, t.r.top - 10)); // à cheval sur le bord, pour laisser lire le texte
      while (places.some(p => Math.abs(p.y - y) < 18 && x < p.x + p.w && p.x < x + w)) x += 6;
      if (x + w > innerWidth) { x = Math.round(t.r.left); y += 19; }
      places.push({ x, y, w }); liste.push({ c, x, y });
    }
    const k = liste.map(l => `${l.c.id},${l.x},${l.y}`).join() + (etat.choisi ? etat.choisi.id : '');
    if (k === cle) return;
    cle = k;
    const actif = document.activeElement && calque.contains(document.activeElement) ? document.activeElement.dataset.repere : null;
    calque.replaceChildren(...liste.map(({ c, x, y }) => el('button', { type: 'button', class: 'ed-repere' + (etat.choisi && etat.choisi.id === c.id ? ' choisi' : ''), 'data-repere': c.id, style: `left:${x}px;top:${y}px`, title: `${c.ecran} › ${c.nom}`, 'aria-label': `${c.id}, ${c.nom}`,
      onclick: () => choisir(c, null), onmouseenter: () => encadrer(c), onmouseleave: () => encadrer(null) }, c.id.startsWith('I-') ? 'I' : c.id)));
    if (actif) { const b = calque.querySelector(`[data-repere="${actif}"]`); if (b) b.focus(); }
  }
  function encadrer(c, e = null) {
    const t = e ? { r: e.getBoundingClientRect() } : c && trouver(c);
    cadre.style.display = t ? 'block' : 'none';
    if (t) Object.assign(cadre.style, { left: t.r.left + 'px', top: t.r.top + 'px', width: t.r.right - t.r.left + 'px', height: t.r.bottom - t.r.top + 'px' });
  }
  function choisir(c, element) {
    Object.assign(etat, { choisi: c, element, vue: 'demandes', reduit: false, message: '' });
    dessiner(); poser();
    const z = volet.querySelector('textarea'); if (z) z.focus();
  }

  // ---- Viser un élément précis ----
  const composantDe = e => COMPOSANTS.map(c => ({ c, x: e.closest(c.sel) })).filter(o => o.x).sort((a, b) => (a.x.contains(b.x) ? 1 : -1))[0];
  const surVolet = ev => racine.contains(ev.target);
  const survol = ev => { if (etat.viser && !surVolet(ev)) encadrer(null, dessous(ev.clientX, ev.clientY)); };
  const bloquer = ev => { if (etat.viser && !surVolet(ev)) { ev.preventDefault(); ev.stopImmediatePropagation(); } };
  const viser = ev => {
    if (!etat.viser || surVolet(ev)) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    const e = dessous(ev.clientX, ev.clientY); if (!e) return;
    etat.viser = false; encadrer(null);
    const o = composantDe(e);
    choisir(o ? o.c : null, decrire(e));
  };
  const clavier = ev => { if (surVolet(ev)) ev.stopPropagation(); else if (ev.key === 'Escape' && etat.viser) { ev.stopImmediatePropagation(); etat.viser = false; encadrer(null); dessiner(); } };
  addEventListener('mousemove', survol, true); addEventListener('click', viser, true);
  for (const t of ['mousedown', 'mouseup', 'pointerdown', 'pointerup', 'dblclick']) addEventListener(t, bloquer, true);
  racine.addEventListener('keydown', ev => ev.stopPropagation());
  addEventListener('keydown', clavier, true);

  // ---- Volet ----
  const bouton = (texte, action, plus = {}) => el('button', { type: 'button', class: 'ed-b' + (plus.plein ? ' plein' : ''), 'aria-pressed': plus.presse == null ? null : String(plus.presse), disabled: !!plus.inactif, 'data-action': plus.nom, onclick: action }, texte);
  const garder = () => ecrire(etat);
  function ajouter() {
    const z = volet.querySelector('textarea'), texte = z ? z.value.trim() : '';
    if (!texte) { if (z) z.focus(); return; }
    const c = etat.choisi, avant = etat.modifie != null ? etat.demandes[etat.modifie] : null;
    const d = { id: c ? c.id : null, nom: c ? c.nom : null, ecran: c ? c.ecran : null, element: etat.element, texte, vue: avant ? avant.vue : vueCourante(), fenetre: avant ? avant.fenetre : `${innerWidth} × ${innerHeight}` };
    if (avant) etat.demandes[etat.modifie] = d; else etat.demandes.push(d);
    Object.assign(etat, { choisi: null, element: null, brouillon: '', modifie: null, message: avant ? 'Demande modifiée.' : 'Demande ajoutée.' });
    garder(); dessiner(); poser();
  }
  async function copier() {
    const texte = texteDesDemandes(etat.demandes, etat.version);
    let ok = false;
    try { await navigator.clipboard.writeText(texte); ok = true; } catch { /* presse-papiers refusé : zone de texte à copier */ }
    etat.vue = 'demandes'; etat.reduit = false;
    etat.message = ok ? 'Copié : colle la liste dans la conversation.' : '';
    dessiner();
    if (!ok) { const z = el('textarea', { 'aria-label': 'Demandes à copier', 'data-copie': '' }); z.value = texte; volet.querySelector('.ed-corps').prepend(el('p', {}, 'Copie ce texte (Ctrl+C) :'), z); z.focus(); z.select(); }
  }
  function quitter() {
    if (etat.demandes.length && !confirm(`Quitter le mode éditeur ? ${etat.demandes.length === 1 ? 'La demande préparée sera perdue.' : `Les ${etat.demandes.length} demandes préparées seront perdues.`}`)) return;
    window.name = ''; clearInterval(minuteur); racine.remove();
    removeEventListener('mousemove', survol, true); removeEventListener('click', viser, true); removeEventListener('keydown', clavier, true);
    for (const t of ['mousedown', 'mouseup', 'pointerdown', 'pointerup', 'dblclick']) removeEventListener(t, bloquer, true);
    const p = new URLSearchParams(location.search);
    if (p.has('edition')) history.replaceState(history.state, '', vueCourante());
  }
  // nouveau mot de passe : son empreinte se calcule ici, seule elle se recopie dans la conversation
  function motDePasse() {
    const champ = libelle => el('input', { type: 'password', autocomplete: 'new-password', 'aria-label': libelle, placeholder: libelle });
    const a = champ('Nouveau mot de passe'), b = champ('Le même, une seconde fois'), dit = el('p', { role: 'status' });
    const calculer = async () => {
      if (a.value.length < 8) { dit.textContent = 'Huit caractères au moins.'; return; }
      if (a.value !== b.value) { dit.textContent = 'Les deux saisies diffèrent.'; return; }
      dit.textContent = 'Calcul en cours…';
      const e = `Empreinte du mode éditeur : ${await empreinteDe(a.value)}`, z = el('textarea', { readonly: true, 'aria-label': 'Empreinte à copier', 'data-empreinte': '' });
      z.value = e; a.value = b.value = '';
      let copie = false; try { await navigator.clipboard.writeText(e); copie = true; } catch { /* à copier à la main */ }
      dit.replaceChildren(copie ? 'Copiée : colle-la dans la conversation. L’ancien mot de passe reste valable jusqu’à la prochaine publication.' : 'À copier et à coller dans la conversation :', z);
    };
    return [el('p', {}, 'Choisis un mot de passe : seule son empreinte est à transmettre, jamais le mot de passe.'), a, b, el('p', {}, bouton('Calculer l’empreinte', calculer, { plein: true, nom: 'empreinte' })), dit];
  }
  const aller = c => { etat.vise = c.id; garder(); const cible = new URL(c.vue, location.href); if (cible.href === location.href) location.reload(); else location.href = cible.href; };

  function saisie() {
    const c = etat.choisi;
    if (!c && !etat.element) return [el('p', {}, 'Clique un repère, ou vise un élément précis, puis écris ta demande.')];
    const z = el('textarea', { 'aria-label': 'Ta demande', placeholder: 'Ta demande', oninput: ev => { etat.brouillon = ev.target.value; }, onkeydown: ev => { if (ev.key === 'Enter' && (ev.ctrlKey || ev.metaKey)) ajouter(); } });
    z.value = etat.brouillon;
    return [el('p', {}, el('strong', { 'data-choisi': '' }, c ? `${c.id} · ${c.ecran} › ${c.nom}` : 'Hors repère')), etat.element ? el('p', { class: 'ed-gris' }, etat.element) : null, z,
      el('p', {}, bouton(etat.modifie != null ? 'Enregistrer' : 'Ajouter', ajouter, { plein: true, nom: 'ajouter' }), ' ', bouton('Annuler', () => { Object.assign(etat, { choisi: null, element: null, brouillon: '', modifie: null }); dessiner(); poser(); }))];
  }
  const liste = () => (etat.demandes.length ? [el('h2', {}, `Demandes préparées (${etat.demandes.length})`),
    el('ol', { 'data-demandes': '' }, etat.demandes.map((d, i) => el('li', {}, el('div', { class: 'ed-ligne' }, el('span', {}, el('strong', {}, `${i + 1}. ${d.id || 'Hors repère'}`), ` ${d.texte}`),
      bouton('Modifier', () => { Object.assign(etat, { choisi: COMPOSANTS.find(c => c.id === d.id) || null, element: d.element || (d.id ? null : ' '), brouillon: d.texte, modifie: i, message: '' }); dessiner(); poser(); volet.querySelector('textarea').focus(); }),
      bouton('Retirer', () => { etat.demandes.splice(i, 1); Object.assign(etat, { modifie: null, message: '' }); garder(); dessiner(); })))))]
    : []);
  const index = () => [el('p', { class: 'ed-gris' }, 'Tous les composants, par écran. « Aller » ouvre la vue et encadre le composant.'),
    ...ECRANS.flatMap(e => [el('h2', {}, e.titre), el('ul', {}, e.composants.map(c => el('li', {}, el('div', { class: 'ed-ligne' }, el('span', {}, el('strong', {}, c.id), ` ${c.nom}`, el('br'), el('span', { class: 'ed-gris' }, c.code.join(', '))), bouton('Aller', () => aller(c), { nom: 'aller-' + c.id })))))])];
  function dessiner() {
    volet.className = 'ed-volet' + (etat.reduit || etat.viser ? ' ed-reduit' : '') + (etat.droite ? ' droite' : '');
    const defile = volet.querySelector('.ed-corps') ? volet.querySelector('.ed-corps').scrollTop : 0, meme = volet.dataset.vue === etat.vue;
    volet.dataset.vue = etat.vue;
    volet.replaceChildren(
      el('div', { class: 'ed-tete' }, el('strong', {}, `Mode éditeur${etat.version ? ` · ${etat.version}` : ''}`),
        bouton('Repères', () => { etat.reperes = !etat.reperes; dessiner(); poser(); }, { presse: etat.reperes, nom: 'reperes' }),
        bouton('Viser', () => { etat.viser = !etat.viser; encadrer(null); dessiner(); }, { presse: etat.viser, nom: 'viser' }),
        bouton('Index', () => { etat.vue = etat.vue === 'index' ? 'demandes' : 'index'; etat.reduit = false; dessiner(); }, { presse: etat.vue === 'index', nom: 'index' }),
        bouton('Mot de passe', () => { etat.vue = etat.vue === 'mot' ? 'demandes' : 'mot'; etat.reduit = false; dessiner(); }, { presse: etat.vue === 'mot', nom: 'mot' }),
        bouton(etat.droite ? '⇤' : '⇥', () => { etat.droite = !etat.droite; dessiner(); }, { nom: 'cote' }),
        bouton(etat.reduit ? 'Déplier' : 'Réduire', () => { etat.reduit = !etat.reduit; dessiner(); }, { nom: 'reduire' }),
        bouton('Quitter', quitter, { nom: 'quitter' }),
        etat.demandes.length ? bouton(etat.demandes.length === 1 ? 'Copier ma demande' : `Copier mes ${etat.demandes.length} demandes`, copier, { plein: true, nom: 'copier' }) : null,
        etat.viser ? el('span', { class: 'ed-aide', role: 'status' }, 'Clique l’élément à viser dans la page (Échap pour annuler).') : etat.reduit ? el('span', { class: 'ed-aide' }, 'Clique un repère pour écrire une demande.') : null),
      el('div', { class: 'ed-corps' },
        ...(etat.vue === 'index' ? index() : etat.vue === 'mot' ? motDePasse() : [...saisie(), etat.message ? el('p', { role: 'status' }, etat.message) : null, ...liste(), el('p', { class: 'ed-gris' }, 'La liste vit dans cet onglet : copie-la avant de le fermer.')])));
    volet.querySelector('[data-action="cote"]').setAttribute('aria-label', etat.droite ? 'Mettre le volet à gauche' : 'Mettre le volet à droite');
    if (meme) volet.querySelector('.ed-corps').scrollTop = defile;
  }
  dessiner(); poser();
  const minuteur = setInterval(() => {
    poser();
    // composant demandé depuis l'index : choisi et encadré dès qu'il apparaît
    if (etat.vise) { const c = COMPOSANTS.find(x => x.id === etat.vise), t = c && trouver(c);
      if (c && !t) { const e = document.querySelector(c.sel); if (e) e.scrollIntoView({ block: 'center' }); } // hors de l'écran : la page défile
      if (!c || t) { etat.vise = null; garder(); if (t) { choisir(c, null); encadrer(c); setTimeout(() => encadrer(null), 2500); } } }
  }, 300);
}
