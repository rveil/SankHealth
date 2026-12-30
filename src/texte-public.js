// Notes de méthode et références des données (data/*.json), telles que le visiteur les lit (version 0.95.1, décision de
// l'auteur) : sans les repères internes du projet qu'elles gardent pour la maintenance — numéros de version, décisions
// de l'auteur, noms de fichiers et d'outils. Les données ne changent pas ; aucun chiffre ni aucune hypothèse n'est retiré.
//
// Module sans dépendance au navigateur.

const INTERNE = '(?:arbitrage|décision) de l’auteur|version 0\\.\\d';
const FICHIER = '(?:data|outils|src)/[\\w./-]*\\w';
const REGLES = [
  // parenthèse qui cite un outil ou un script
  [new RegExp(`\\s*\\((?:script )?(?:outils|src)/[^()]*\\)`, 'g'), ''],
  // parenthèse réduite à un repère interne : « (version 0.81) », « (arbitrage de l’auteur, version 0.36.0) »
  [new RegExp(`\\s*\\((?:${INTERNE})[^()]*\\)`, 'g'), ''],
  // repère interne en fin de parenthèse : « (… ; arbitrage de l’auteur, version 0.36.0) »
  [new RegExp(`\\s*[;,]\\s*(?:${INTERNE})[^();]*(?=[;)])`, 'g'), ''],
  [new RegExp(`\\s*[;,]\\s*(?:voir|import\\s*:|selon)\\s*${FICHIER}(?:, [^.;()]*)?`, 'g'), ''],
  [new RegExp(` selon ${FICHIER}`, 'g'), ''],
  [new RegExp(`\\(${FICHIER}, `, 'g'), '('],
  [new RegExp(` \\(${FICHIER}\\)`, 'g'), ''],
  // copie de travail d'une page ou d'un tableau : « , extrait sources/drees/fiche.csv »
  [/\s*[;,]\s*(?:extraits?|image|copie)\s*:?\s*sources\/[\w./-]*\w(?:\s*(?:et|,)\s*sources\/[\w./-]*\w)*/g, ''],
];
export const textePublic = t => (typeof t === 'string' ? REGLES.reduce((s, [r, x]) => s.replace(r, x), t) : t);
