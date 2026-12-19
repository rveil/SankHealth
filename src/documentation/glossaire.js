// Page « Glossaire » (version 0.74) : HTML statique généré depuis
// data/glossaire.json par outils/generer-glossaire.mjs, lisible sans
// JavaScript. Un chapitre par catégorie (sigles, financement, outil), une
// section par entrée, en ordre alphabétique. Chaînes échappées.
// Module sans dépendance au navigateur (testé par node --test).

const echapper = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const ordre = new Intl.Collator('fr', { sensitivity: 'base', ignorePunctuation: true, numeric: true });
const normaliser = s => String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim();

// Chapitres : [{ id, titre, introduction, entrees triées }].
export function chapitresGlossaire(g) {
  return g.categories.map(c => ({
    ...c,
    entrees: g.entrees.filter(e => e.categorie === c.id).sort((a, b) => ordre.compare(a.terme, b.terme)),
  }));
}

// Libellé d'un renvoi : « #id » → terme de l'entrée ; « page.html#ancre » →
// « Page : titre » d'après les titres fournis (titres[page][ancre]).
export function libelleRenvoi(r, g, titres) {
  if (r.startsWith('#')) {
    const e = g.entrees.find(x => x.id === r.slice(1));
    if (!e) throw new Error(`glossaire : renvoi ${r} vers une entrée absente`);
    return e.terme;
  }
  const [page, ancre] = r.split('#');
  const p = titres[page];
  if (!p) throw new Error(`glossaire : renvoi ${r} vers une page inconnue`);
  if (!ancre) return p.titre;
  const t = p.ancres[ancre];
  if (!t) throw new Error(`glossaire : renvoi ${r} vers une ancre absente`);
  return `${p.titre} : ${t}`;
}

export function glossaireEnHtml(g, sources, titres) {
  const chapitres = chapitresGlossaire(g);
  const parId = new Map(g.entrees.map(x => [x.id, x]));
  const entree = e => {
    // variantes reconnues à la recherche : ajoutées par le script de la page (recherche-glossaire.js), pas écrites ici
    const recherche = normaliser([e.terme, e.forme, e.definition, e.developpee].filter(Boolean).join(' '));
    const cible = e.voir ? parId.get(e.voir) : null;
    if (e.voir && !cible) throw new Error(`glossaire : ${e.id} renvoie à ${e.voir}, absente`);
    const src = e.citation ? sources[e.citation.source] : null;
    if (e.citation && !src) throw new Error(`glossaire : source ${e.citation.source} absente du registre`);
    return [
      `<section class="entree${cible ? ' entree-renvoi' : ''}" id="${e.id}" aria-labelledby="${e.id}-titre" data-recherche="${echapper(recherche)}">`,
      `  <h3 id="${e.id}-titre">${echapper(e.terme)}${e.forme ? ` <span class="entree-forme sommaire-exclu">(${echapper(e.forme)})</span>` : ''}</h3>`,
      cible ? `  <p class="entree-definition">Voir : <a href="#${cible.id}">${echapper(cible.terme)}</a>.</p>` : `  <p class="entree-definition">${echapper(e.definition)}</p>`,
      e.developpee ? `  <p>${echapper(e.developpee)}</p>` : null,
      e.citation ? `  <blockquote class="entree-citation"><p>« ${echapper(e.citation.texte)} »</p><footer>Source : ${echapper(src.libelle)}, ${echapper(e.citation.page)} (voir le <a href="sources-et-methodes.html#sources">registre des sources</a>).</footer></blockquote>` : null,
      !cible && e.origine !== 'citation' && !e.citation ? `  <p class="entree-origine">Définition du site.</p>` : null,
      e.renvois && e.renvois.length ? `  <p class="entree-renvois">Voir aussi : ${e.renvois.map(r => `<a href="${echapper(r)}">${echapper(libelleRenvoi(r, g, titres))}</a>`).join(' ; ')}.</p>` : null,
      '</section>',
    ].filter(x => x != null).join('\n').replace(/ ([:;?!»])/g, '\u00a0$1').replace(/« /g, '«\u00a0');
  };
  const sommaire = '<ul>' + chapitres.map(c => `<li><a href="#${c.id}">${echapper(c.titre)}</a><ul>${c.entrees.map(e => `<li><a href="#${e.id}">${echapper(e.terme)}</a></li>`).join('')}</ul></li>`).join('') + '</ul>';
  const corps = chapitres.map(c => [
    `<section class="chapitre glossaire-chapitre" id="${c.id}" aria-labelledby="${c.id}-titre">`,
    `<h2 id="${c.id}-titre">${echapper(c.titre)}</h2>`,
    `<p class="chapitre-intro">${echapper(c.introduction)}</p>`,
    ...c.entrees.map(entree),
    '</section>',
  ].join('\n')).join('\n');
  return { sommaire, corps };
}

export const MARQUEURS = { sommaire: ['<!-- debut-sommaire -->', '<!-- fin-sommaire -->'], glossaire: ['<!-- debut-glossaire -->', '<!-- fin-glossaire -->'] };
export function pageGlossaire(page, g, sources, titres) {
  const { sommaire, corps } = glossaireEnHtml(g, sources, titres);
  let r = page;
  for (const [cle, contenu] of [['sommaire', sommaire], ['glossaire', corps]]) {
    const [a, b] = MARQUEURS[cle], i = r.indexOf(a), j = r.indexOf(b);
    if (i < 0 || j < i) throw new Error(`glossaire.html : marqueurs ${cle} absents`);
    r = r.slice(0, i + a.length) + '\n' + contenu + '\n' + r.slice(j);
  }
  return r;
}

// Titres des ancres des pages citées en renvoi (pour les libellés) : lus dans
// les pages statiques ; ceux des limites, générés, dans textes.json.
export function titresDesPages(lire, textes) {
  const PAGES = { 'lisez-moi.html': 'Lisez-moi', 'guide.html': 'Guide d’utilisation', 'sources-et-methodes.html': 'Sources et méthodes', 'limites.html': 'Limites générales', 'ecarts.html': 'Écarts et incohérences' };
  const r = {};
  for (const [page, titre] of Object.entries(PAGES)) {
    const h = lire(page), ancres = {};
    for (const m of h.matchAll(/<(h[23]) id="([^"]+)">([\s\S]*?)<\/\1>/g)) {
      const txt = m[3].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();
      ancres[m[2]] = txt; ancres[m[2].replace(/-titre$/, '')] = txt;
    }
    r[page] = { titre, ancres };
  }
  for (const p of textes.limites.points) r['limites.html'].ancres['limite-' + p.id] = p.titre;
  for (const c of textes.limites.chapitres) r['limites.html'].ancres[c.id] = c.titre;
  return r;
}
