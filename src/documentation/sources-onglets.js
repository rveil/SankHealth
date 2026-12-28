// « Sources et méthodes » en sous-onglets (version 0.80, décision D6) : une page
// unique ; chaque onglet porte ses chapitres (h2) et sous-chapitres (h3), que le
// sommaire latéral reprend pour l'onglet affiché. Les chiffres sont rangés par
// onglet dans l'assembleur (ongletDe, ../sources-methodes.js). Les ancres
// historiques restent valables : une ancre dans un onglet masqué l'affiche.
// Sans JavaScript, tous les onglets restent visibles, l'un après l'autre.

import { el, rendreDerivees, rendreNonControlees, rendreVerifications } from './rendu.js';
import { ONGLETS_SOURCES, ONGLETS_CHIFFRES } from '../sources-methodes.js';
import { LIBELLES_STATUT, STATUTS } from '../statut.js';

const nombre = n => n.toLocaleString('fr-FR').replace(/\s/g, '\u202f');
const pluriel = (n, un, plusieurs) => `${nombre(n)}\u00a0${n > 1 ? plusieurs : un}`;

// Familles de valeurs dérivées (sous-chapitres) : préfixe du libellé (« Financement :
// … »), libellés lisibles des préfixes techniques, sinon une famille par fichier.
const PREFIXES = {
  'ecart champ': 'Écarts de champ', 'ecart champ assurance maladie': 'Écarts de champ avec l’Assurance Maladie',
  'ecart champ prestations oc': 'Écarts de champ des prestations des complémentaires', base: 'Bases de répartition',
  consolidation: 'Consolidation', 'total source assurance maladie': 'Totaux publiés par l’Assurance Maladie',
  'total source': 'Totaux publiés par la source', 'raccord editions': 'Raccords entre éditions',
  'poids appliques': 'Poids appliqués', 'Écart de champ': 'Écarts de champ', 'rapprochement assurance maladie': 'Rapprochements avec l’Assurance Maladie',
  'Écart de champ des modes de financement': 'Mode de financement', 'Explication de l’écart de champ des modes de financement': 'Mode de financement',
  'Lits des établissements de santé': 'Lits et places', 'Places des établissements de santé': 'Lits et places',
  Effectif: 'Effectifs et densités', 'Densité pour 100 000 habitants': 'Effectifs et densités', Densité: 'Effectifs et densités',
};
const CHEMINS = [
  ['reperes.activite_hospitaliere', 'Activité hospitalière'], ['secteurs', 'Secteurs conventionnels'],
  ['consommation.regroupements_offreurs', 'Repères des regroupements d’offreurs'], ['consommation.detail_offreurs', 'Financement du détail des offreurs'],
  ['consommation.ondam', 'Sous-objectifs de l’ONDAM'],
];
export function familleDe(d) {
  const i = d.libelle.indexOf(' : ');
  if (i > 0 && !/^[a-z_]+\.[a-z_]/.test(d.libelle)) {
    const p = d.libelle.slice(0, i).split(' — ')[0].replace(/^((Prescriptions|Dépassements d’honoraires) des médecins libéraux) \([^)]*\)$/, '$1');
    return PREFIXES[p] || p;
  }
  const c = CHEMINS.find(([prefixe]) => d.chemin.startsWith(prefixe + '.'));
  return c ? c[1] : (PREFIXES[d.libelle.split(' : ')[0]] || 'Autres valeurs');
}

// Valeurs regroupées par famille, de la plus fournie à la moins fournie.
export function grouperParFamille(liste) {
  const m = new Map();
  for (const d of liste) { const f = familleDe(d); if (!m.has(f)) m.set(f, []); m.get(f).push(d); }
  return [...m.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0], 'fr'));
}

const ancre = t => String(t).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// Tableaux repliés au-delà de ce nombre de lignes : les méthodes sont longues
// (plusieurs écrans pour dix lignes) ; à 0, chaque famille est repliée.
export const SEUIL_REPLI = 0;
const replier = (n, contenu) => (n > SEUIL_REPLI ? el('details', { class: 'sm-repli' }, el('summary', {}, n > 1 ? `Afficher les ${nombre(n)}\u00a0valeurs` : 'Afficher la valeur'), contenu) : contenu);

function decompteOnglet(d) {
  return el('p', { class: 'sm-decompte' }, `${pluriel(d.total, 'enregistrement chiffré', 'enregistrements chiffrés')}\u00a0: `,
    STATUTS.filter(s => d.parStatut[s]).map(s => `${nombre(d.parStatut[s])}\u00a0${LIBELLES_STATUT[s].toLowerCase()}${d.parStatut[s] > 1 ? 's' : ''}`).join(', '),
    ` ; ${nombre(d.controles)}\u00a0avec une date de contrôle.`);
}

// Hypothèses de la vue (version 0.96) : mêmes textes, mêmes montants que la fenêtre « Sources et méthodes » du diagramme
// (src/fiabilite.js). D'abord celles de la vue d'ensemble, étape par étape, avec les réserves propres à certaines
// années ; puis celles qui n'apparaissent qu'au zoom. h : hypothesesDuPerimetre ; T : textes « fiabilite ».
export function rendreHypotheses(id, h, T) {
  const ligne = x => el('li', {}, el('p', {}, x.texte), x.libelleMontant ? el('strong', {}, x.libelleMontant) : null, x.precision || x.effet ? el('p', { class: 'sm-precision' }, [x.precision, x.effet].filter(Boolean).join(' ')) : null);
  return [
    el('h2', { id: `${id}-hypotheses` }, 'Hypothèses et années'),
    el('p', {}, `Ce qu’il a fallu supposer pour estimer un flux que personne ne publie, et le montant qui en dépend en ${h.annee}\u00a0; un même euro peut dépendre de plusieurs hypothèses. Mêmes textes dans le diagramme, bouton «\u00a0Sources et méthodes\u00a0», où ils suivent la vue et le bloc choisis. `,
      el('a', { href: `./?perimetre=${h.perimetre}` }, 'Voir le diagramme'), '.'),
    h.etapes.map(e => {
      const reserves = e.annees.filter(a => a.reserve);
      return el('section', { class: 'sm-etape' }, el('h3', { id: `${id}-hypotheses-${e.id}` }, e.titre),
        e.convention ? el('p', {}, e.convention) : null,
        e.hypotheses.length ? el('ul', { class: 'sm-hypotheses' }, e.hypotheses.map(ligne)) : e.sans ? el('p', {}, e.sans) : null,
        reserves.length ? [el('p', {}, `Années à lire avec prudence\u00a0:`), el('ul', {}, reserves.map(a => el('li', {}, el('strong', {}, `${a.annee}\u00a0: `), a.reserve)))] : null);
    }),
    h.zoom.length ? el('section', { class: 'sm-etape' }, el('h3', { id: `${id}-hypotheses-zoom` }, 'Au zoom, ou avec un filtre'), el('ul', { class: 'sm-hypotheses' }, h.zoom.map(ligne))) : null,
  ];
}

// Contenu d'un onglet de chiffres : décompte, valeurs dérivées par famille,
// vérifications, valeurs non contrôlées.
export function rendreOngletChiffres(id, r, methode = null) {
  const derivees = r.derivees.filter(d => d.onglet === id);
  const verifs = r.verifications.filter(v => v.onglet === id);
  const nonCtrl = r.nonControlees.filter(v => v.onglet === id);
  const d = r.parOnglet[id] || { total: 0, parStatut: {}, controles: 0 };
  const familles = grouperParFamille(derivees);
  return [
    decompteOnglet(d),
    methode ? rendreHypotheses(id, methode.hypotheses, methode.textes) : null,
    el('h2', { id: `${id}-derivees` }, 'Valeurs calculées et estimées'),
    derivees.length
      ? [el('p', {}, `${pluriel(derivees.length, 'valeur', 'valeurs')}, en ${pluriel(familles.length, 'famille', 'familles')}. Une valeur calculée est déduite directement de chiffres officiels ; une valeur estimée est obtenue à l’aide d’une ou plusieurs hypothèses.`),
        familles.map(([f, l]) => el('section', { class: 'sm-famille', id: `${id}-${ancre(f)}`, 'aria-labelledby': `${id}-${ancre(f)}-titre` },
          el('h3', { id: `${id}-${ancre(f)}-titre` }, f, el('span', { class: 'sm-compte' }, ` (${l.length})`)),
          replier(l.length, rendreDerivees(l))))]
      : el('p', {}, 'Tous les chiffres de cet onglet sont officiels.'),
    el('h2', { id: `${id}-verifications` }, 'Chiffres vérifiés avec une autre source'),
    verifs.length ? replier(verifs.length, rendreVerifications(verifs, r.sources)) : el('p', {}, 'Aucun chiffre de cet onglet ne porte de source de vérification.'),
    el('h2', { id: `${id}-non-controlees` }, 'Valeurs non contrôlées'),
    rendreNonControlees(nonCtrl),
  ].flat(Infinity).filter(Boolean);
}

// Synthèse par onglet (onglet « Principes ») : nombre de valeurs dérivées et non
// contrôlées, avec un lien vers chaque onglet. Garde les ancres historiques.
export function rendreSyntheseOnglets(r, cle) {
  const listes = { derivees: r.derivees, 'non-controlees': r.nonControlees, verifications: r.verifications };
  const lignes = ONGLETS_CHIFFRES.map(id => {
    const o = ONGLETS_SOURCES.find(x => x.id === id);
    const n = listes[cle].filter(d => d.onglet === id).reduce((t, d) => t + (d.nb || 1), 0);
    return el('li', {}, el('a', { href: `#${id}-${cle}` }, o.libelle), `\u00a0: ${n}`);
  });
  return el('ul', { class: 'sm-synthese' }, lignes);
}

// Chapitres en onglets (version 0.81) : pour une page longue qui porte
// data-onglets="chapitres" (Guide, Écarts), chaque chapitre — section de premier
// niveau qui contient un h2 — devient un onglet, intitulé par ce h2. Le
// HTML reste lisible sans JavaScript ; les ancres ne changent pas (une ancre
// dans un onglet masqué l'affiche, voir installerOnglets).
export function chapitresEnOnglets(racine) {
  // section de premier niveau qui contient un h2 (le Guide range parfois son h2 dans une section interne)
  const chapitres = [...racine.querySelectorAll('section')].filter(s => s.querySelector('h2')
    && !s.parentElement.closest('section') && !s.closest('.sommaire, nav'));
  if (chapitres.length < 2) return null;
  const liste = document.createElement('div');
  liste.className = 'sm-onglets';
  liste.setAttribute('role', 'tablist');
  liste.setAttribute('aria-label', 'Chapitres de la page');
  chapitres.forEach((s, i) => {
    const h2 = s.querySelector('h2');
    const cle = s.id || h2.id;
    if (!s.id) s.id = 'onglet-' + cle;
    const b = document.createElement('button');
    b.type = 'button'; b.id = 'tab-' + cle; b.setAttribute('role', 'tab');
    b.setAttribute('aria-controls', s.id); b.setAttribute('aria-selected', String(i === 0));
    if (i) b.tabIndex = -1;
    b.textContent = h2.textContent.replace(/\s+/g, ' ').trim();
    liste.append(b);
    s.setAttribute('role', 'tabpanel'); s.setAttribute('aria-labelledby', b.id); s.tabIndex = 0;
    // le h2 nomme l'onglet : le sommaire part des h3 (chapitres) et h4 (sections), version 0.82
    s.classList.add('sm-panneau', 'onglet-chapitre');
  });
  chapitres[0].before(liste);
  return liste;
}

// Recherche d'une page en onglets (Glossaire, version 0.81) : dès qu'un mot est
// saisi, tous les onglets sont affichés (la recherche filtre leurs entrées, le
// sommaire reprend tous les chapitres) et la ligne d'onglets est masquée ; le
// champ vidé, l'onglet courant revient. recherche : { champ, filtrer }.
export function brancherRechercheOnglets(recherche, onglets, liste) {
  const panneaux = () => [...document.querySelectorAll('[role="tabpanel"]')];
  let courant = null;
  recherche.champ.addEventListener('input', () => {
    const actif = recherche.champ.value.trim() !== '';
    if (actif && courant == null) {
      courant = [...liste.querySelectorAll('[role="tab"]')].findIndex(b => b.getAttribute('aria-selected') === 'true');
      liste.hidden = true;
      document.body.dataset.rechercheTous = 'oui';
      // sommaire reconstruit sur toutes les entrées (rangée de lettres comprise), puis filtré
      const saisie = recherche.champ.value;
      recherche.champ.value = '';
      recherche.filtrer();
      for (const p of panneaux()) p.hidden = false;
      onglets.reconstruire();
      recherche.champ.value = saisie;
      recherche.filtrer();
    } else if (!actif && courant != null) {
      const i = courant; courant = null;
      liste.hidden = false;
      delete document.body.dataset.rechercheTous;
      recherche.filtrer();
      onglets.afficher(Math.max(0, i), { adresse: false });
    } else if (actif) recherche.filtrer();
  });
}

// Onglets : boutons (role="tab"), flèches gauche et droite, Début, Fin ; l'onglet
// affiché suit l'adresse (#onglet-<id>, ou l'ancre d'un élément qu'il contient).
export function installerOnglets({ surChangement } = {}) {
  const liste = document.querySelector('.sm-onglets');
  if (!liste) return null;
  const boutons = [...liste.querySelectorAll('[role="tab"]')];
  const panneaux = boutons.map(b => document.getElementById(b.getAttribute('aria-controls')));
  const afficher = (i, { focus = false, adresse = true } = {}) => {
    boutons.forEach((b, j) => {
      const choisi = i === j;
      b.setAttribute('aria-selected', String(choisi));
      b.tabIndex = choisi ? 0 : -1;
      panneaux[j].hidden = !choisi;
    });
    if (adresse) history.replaceState(null, '', '#' + panneaux[i].id);
    // le sommaire reconstruit déplace le contenu de la page : le focus est rendu à l'onglet ensuite
    if (surChangement) surChangement(panneaux[i]);
    if (focus) boutons[i].focus({ preventScroll: true });
  };
  boutons.forEach((b, i) => {
    b.addEventListener('click', () => { afficher(i, { focus: true }); scrollTo({ top: 0 }); });
    b.addEventListener('keydown', e => {
      const n = boutons.length;
      const cible = { ArrowRight: (i + 1) % n, ArrowLeft: (i - 1 + n) % n, Home: 0, End: n - 1 }[e.key];
      if (cible == null) return;
      e.preventDefault();
      afficher(cible, { focus: true });
    });
  });
  // ancre de l'adresse : l'onglet qui la contient est affiché (redirection des ancres historiques)
  const suivreAncre = () => {
    const id = decodeURIComponent(location.hash.slice(1));
    const cible = id && document.getElementById(id);
    const panneau = cible && (cible.matches('[role="tabpanel"]') ? cible : cible.closest('[role="tabpanel"]'));
    const i = panneau ? panneaux.indexOf(panneau) : -1;
    if (i < 0) return false;
    if (document.body.dataset.rechercheTous !== 'oui' && panneaux.some((x, j) => (j === i) === x.hidden)) afficher(i, { adresse: false });
    if (cible !== panneau) requestAnimationFrame(() => cible.scrollIntoView());
    return true;
  };
  addEventListener('hashchange', suivreAncre);
  if (!suivreAncre()) afficher(0, { adresse: false });
  return { afficher, suivreAncre, reconstruire: () => surChangement && surChangement(null) };
}
