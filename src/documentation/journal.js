// Page « Versions » : le journal des versions (JOURNAL.md) lu tel quel et mis
// en forme, sans copie. Sous-ensemble de Markdown du journal : titres de
// version (« ## 0.24.0 — 7 décembre 2026 »), paragraphes, listes à puces,
// gras et code en ligne. Le titre et l'introduction du fichier ne sont pas
// repris (la page a les siens).
//
// Module sans dépendance au navigateur (testé par node --test).

// [{ version, date, id, blocs: [{ type: 'paragraphe', texte } | { type: 'liste', items }] }]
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
    const puce = /^[-*] (.*)$/.exec(ligne);
    if (puce) {
      if (!bloc || bloc.type !== 'liste') { bloc = { type: 'liste', items: [] }; v.blocs.push(bloc); }
      bloc.items.push(puce[1].trim());
    } else if (bloc && bloc.type === 'liste') bloc.items[bloc.items.length - 1] += ' ' + ligne.trim();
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
