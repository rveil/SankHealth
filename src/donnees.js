// Chargement des données (data/*.json). « pathologies » : vue « Dépenses par
// pathologie » (lot 5, version 0.46.0) ; « contexte » : graphiques des
// fenêtres « i » du bandeau (lot 6, version 0.47.0) ; « secteurs » : médecins
// libéraux par secteur conventionnel (case du zoom, version 0.53.0).
//
// Le chargement est séparé de la lecture des fichiers : dans le navigateur, les
// fichiers sont lus par HTTP (lireParHttp) ; dans les tests, sur le disque.

export const FICHIERS = ['sources', 'agregats', 'consommation', 'emploi', 'nomenclature', 'textes', 'site', 'recherche', 'perspective', 'parcours', 'organismes', 'ecarts', 'pathologies', 'contexte', 'secteurs', 'revalorisations', 'glossaire', 'professions', 'effectifs', 'reperes', 'lexique'];

// lire(nomDeFichier) renvoie le contenu JSON analysé (ou une promesse).
export async function chargerDonnees(lire) {
  const contenus = await Promise.all(FICHIERS.map(nom => lire(nom + '.json')));
  return appliquerLexique(Object.fromEntries(FICHIERS.map((nom, i) => [nom, contenus[i]])));
}

// Lexique unique (data/lexique.json, version 0.80) : les formes grammaticales
// (« de », « le ») et les synonymes de chaque entité complètent la recherche
// (data/recherche.json : « noms_questions », « synonymes »). Les formes du
// lexique priment ; les synonymes s'ajoutent, sans doublon. Sans lexique ni
// recherche, les données sont rendues telles quelles.
export function appliquerLexique(donnees) {
  const L = donnees && donnees.lexique, R = donnees && donnees.recherche;
  if (!L || !R) return donnees;
  const noms = { ...(R.noms_questions || {}) };
  const synonymes = (R.synonymes || []).slice();
  for (const e of L.entites || []) {
    const ids = e.ids.filter(id => !id.includes('.'));
    if (!ids.length) continue;
    for (const id of ids) {
      if (e.formes) noms[id] = { ...e.formes };
      for (const [per, f] of Object.entries(e.formes_par_perimetre || {})) noms[`${id}@${per}`] = { ...f };
    }
    const deja = new Set(synonymes.filter(s => [].concat(s.entites).some(x => ids.includes(x))).flatMap(s => s.termes));
    const nouveaux = (e.synonymes || []).filter(t => !deja.has(t));
    if (nouveaux.length) synonymes.push({ termes: nouveaux, entites: ids, lexique: true });
  }
  donnees.recherche = { ...R, noms_questions: noms, synonymes };
  return donnees;
}

// Lecture par HTTP, relative à l'emplacement de ce module : fonctionne sous
// n'importe quel sous-chemin (GitHub Pages sert le site sous /SankHealth/).
// Les données sont demandées sous la version de ce module (« ?v=… », version 0.99.3) : jamais celles d'une autre version.
export function lireParHttp(base = new URL('../data/', import.meta.url)) {
  const { search } = new URL(import.meta.url);
  return async nom => {
    const adresse = new URL(nom, base);
    adresse.search = search;
    const reponse = await fetch(adresse);
    if (!reponse.ok) throw new Error(`Lecture impossible de data/${nom} (${reponse.status})`);
    return reponse.json();
  };
}

// Dates de consultation d'une source du registre (AAAA-MM-JJ, ordre croissant) :
// la liste « consultations » quand la source a été consultée plusieurs fois,
// sinon sa seule date_consultation. Un chiffre peut être daté de l'une d'elles.
export function datesConsultation(source) {
  if (!source) return [];
  if (Array.isArray(source.consultations)) return source.consultations.slice();
  return source.date_consultation ? [source.date_consultation] : [];
}

// Parcourt tous les enregistrements chiffrés d'une structure de données :
// tout objet qui porte un « statut ». Renvoie [{ chemin, enr }].
export function listerEnregistrements(objet, chemin = '') {
  const liste = [];
  (function parcourir(v, ch) {
    if (!v || typeof v !== 'object') return;
    if (!Array.isArray(v) && 'statut' in v) liste.push({ chemin: ch, enr: v });
    for (const [cle, x] of Object.entries(v)) parcourir(x, ch ? `${ch}.${cle}` : cle);
  })(objet, chemin);
  return liste;
}

// Remplace les {variables} d'un texte.
export function gabarit(texte, variables) {
  return texte.replace(/\{(\w+)\}/g, (m, nom) => (nom in variables ? variables[nom] : m));
}
