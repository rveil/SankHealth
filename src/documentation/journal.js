// Page « Versions » : le journal des versions (JOURNAL.md) lu tel quel et mis
// en forme, sans copie. Sous-ensemble de Markdown du journal : titres de
// version (« ## 0.24.0 — 7 décembre 2026 »), paragraphes, listes à puces,
// gras et code en ligne. Le titre et l'introduction du fichier ne sont pas
// repris (la page a les siens).
//
// Module sans dépendance au navigateur (testé par node --test).

// [{ version, date, id, blocs: [{ type: 'paragraphe', texte } | { type: 'liste', items: [{ texte, sous: [texte] }] }] }]
export function analyserJournal(texte) {
  const versions = [];
  let v = null, bloc = null;
  for (const ligne of String(texte).split(/\r?\n/)) {
    const t = /^## (.+?)\s+—\s+(.+)$/.exec(ligne);
    if (t) {
      v = { version: t[1].trim(), date: t[2].trim(), id: idVersion(t[1]), blocs: [] };
      versions.push(v);
      bloc = null;
      continue;
    }
    if (!v) continue;
    if (!ligne.trim()) { bloc = null; continue; }
    const puce = /^[-*] (.*)$/.exec(ligne), sousPuce = /^\s{2,}[-*] (.*)$/.exec(ligne);
    const dernier = () => bloc.items[bloc.items.length - 1];
    if (puce) {
      if (!bloc || bloc.type !== 'liste') { bloc = { type: 'liste', items: [] }; v.blocs.push(bloc); }
      bloc.items.push({ texte: puce[1].trim(), sous: [] });
    } else if (sousPuce && bloc && bloc.type === 'liste') dernier().sous.push(sousPuce[1].trim());
    else if (bloc && bloc.type === 'liste') {
      const d = dernier();
      if (d.sous.length) d.sous[d.sous.length - 1] += ' ' + ligne.trim(); else d.texte += ' ' + ligne.trim();
    }
    else if (bloc) bloc.texte += ' ' + ligne.trim();
    else { bloc = { type: 'paragraphe', texte: ligne.trim() }; v.blocs.push(bloc); }
  }
  return versions;
}

// Ancre d'une version : « v0-24-0 », « avant-0-1-0 ».
export function idVersion(version) {
  const s = String(version).trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return /^\d/.test(s) ? 'v' + s : s;
}

// Segments d'une ligne : [{ type: 'texte' | 'gras' | 'code', texte }].
export function segments(s) {
  const r = [];
  for (const m of String(s).split(/(\*\*[^*]+\*\*|`[^`]+`)/)) {
    if (!m) continue;
    if (m.length > 4 && m.startsWith('**') && m.endsWith('**')) r.push({ type: 'gras', texte: m.slice(2, -2) });
    else if (m.length > 2 && m.startsWith('`') && m.endsWith('`')) r.push({ type: 'code', texte: m.slice(1, -1) });
    else r.push({ type: 'texte', texte: m });
  }
  return r;
}

// Typographie française à l'affichage (le journal est écrit au clavier) :
// apostrophe courbe, espaces insécables dans les guillemets et avant : ; ? !
export function typographier(s) {
  return String(s).replace(/'/g, '’').replace(/« /g, '«\u00a0').replace(/ »/g, '\u00a0»').replace(/ ([:;?!])/g, '\u00a0$1');
}

// HTML statique de la page « Versions » (outils/generer-versions.mjs) :
// { sommaire, sections }, chaînes échappées. La version en ligne est signalée.
const echapper = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const enLigneHtml = s => segments(s).map(x => (x.type === 'gras' ? `<strong>${echapper(typographier(x.texte))}</strong>`
  : x.type === 'code' ? `<code>${echapper(x.texte)}</code>` : echapper(typographier(x.texte)))).join('');
export function journalEnHtml(versions, enLigne) {
  const sommaire = '<ul>' + versions.map(v => `<li><a href="#${v.id}">${echapper(v.version)}</a></li>`).join('') + '</ul>';
  const sections = versions.map(v => [
    `<section class="version" id="${v.id}" aria-labelledby="${v.id}-titre">`,
    `  <h2 id="${v.id}-titre">${echapper(v.version)} — ${echapper(typographier(v.date))}${v.version === enLigne ? ' <span class="statut officiel">version en ligne</span>' : ''}</h2>`,
    ...v.blocs.map(b => (b.type === 'liste'
      ? '  <ul>\n' + b.items.map(i => `    <li>${enLigneHtml(i.texte)}${i.sous.length ? '\n      <ul>\n' + i.sous.map(x => `        <li>${enLigneHtml(x)}</li>`).join('\n') + '\n      </ul>\n    ' : ''}</li>`).join('\n') + '\n  </ul>'
      : `  <p>${enLigneHtml(b.texte)}</p>`)),
    '</section>',
  ].join('\n')).join('\n');
  return { sommaire, sections };
}

// Page « Versions » régénérée : contenu entre les marqueurs remplacé.
export const MARQUEURS = { sommaire: ['<!-- debut-sommaire -->', '<!-- fin-sommaire -->'], journal: ['<!-- debut-journal -->', '<!-- fin-journal -->'] };
export function pageVersions(page, journal, enLigne) {
  const { sommaire, sections } = journalEnHtml(analyserJournal(journal), enLigne);
  let r = page;
  for (const [cle, contenu] of [['sommaire', sommaire], ['journal', sections]]) {
    const [a, b] = MARQUEURS[cle], i = r.indexOf(a), j = r.indexOf(b);
    if (i < 0 || j < i) throw new Error(`versions.html : marqueurs ${cle} absents`);
    r = r.slice(0, i + a.length) + '\n' + contenu + '\n' + r.slice(j);
  }
  return r;
}
